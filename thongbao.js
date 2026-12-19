/* Tự kiểm tra API (/api/bookings, /api/classes) và link Google Sheet; báo khi dữ liệu đổi.
   Chạy độc lập, không sửa dữ liệu của các tab khác. Chỉ có link Sheet được đồng bộ giữa các máy (khoá wt-cfg).
   Bản 6: fix nhận dạng trường camelCase tiếng Việt (trangThai, tinhTrang, thoiGian, nguoiMuon…),
           fix race condition khi kiểm tra song song, giữ gid cho Sheet /d/e/, lưu giờ kiểm tra qua reload,
           retry khi lỗi mạng, hiển thị trạng thái phòng theo ngày. */
(()=>{
const EVERY=120000;
const LR=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const LW=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const hm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())+' '+pad(d.getDate())+'/'+pad(d.getMonth()+1)};

let cfg=LR('wt-cfg',{sheet:''}),notif=LR('wt-notif',false),base=LR('wt-base',{}),log=LR('wt-log',[]),unseen=LR('wt-unseen',0);
const st={};
/* nạp lại giờ kiểm tra gần nhất từ phiên trước để panel không trống */
const savedLast=LR('wt-last',{});
Object.keys(savedLast).forEach(id=>{st[id]={t:savedLast[id],stale:true}});
const saveLast=()=>{const m=LR('wt-last',{});for(const id in st)if(st[id]&&st[id].t&&!st[id].e)m[id]=st[id].t;LW('wt-last',m)};

/* ---------- chuẩn hoá link Sheet ---------- */
function sheetUrl(u){
  u=(u||'').trim();if(!u)return '';
  if(/[?&](output|format)=csv(&|$)/.test(u))return u; /* link CSV trực tiếp */
  const gidM=u.match(/[#&?]gid=(\d+)/);
  if(/\/d\/e\//.test(u)){
    const b=u.replace(/\/(pubhtml|pub|preview)(?:[?#].*)?$/,'').replace(/\/$/,'')+'/pub';
    return b+'?output=csv'+(gidM&&!b.includes('gid=')?'&gid='+gidM[1]:'');
  }
  const m=u.match(/\/spreadsheets\/d\/([\w-]+)/);if(!m)return '';
  return 'https://docs.google.com/spreadsheets/d/'+m[1]+'/gviz/tq?tqx=out:csv'+(gidM?'&gid='+gidM[1]:'');
}
const SRC=()=>[
  {id:'bk',name:'Lịch mượn phòng (API)',url:'/api/bookings',kind:'json'},
  {id:'cl',name:'Lịch học (API, 7 ngày tới)',url:'/api/classes?from='+today()+'&days=7',kind:'json'},
  ...(sheetUrl(cfg.sheet)?[{id:'gs',name:'Google Sheet',url:sheetUrl(cfg.sheet),kind:'csv'}]:[])
];

/* ---------- định dạng ngày giờ ---------- */
const TH=['CN','T2','T3','T4','T5','T6','T7'];
const dmy=(d,m,y)=>pad(d)+'/'+pad(m)+'/'+y;
const wd=(d,m,y)=>TH[new Date(y,m-1,d).getDay()];
const noTone=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
/* Các dạng chuẩn hoá của tên trường: giữ bản có "_" + bản compact bỏ mọi dấu phân cách.
   → trangThai → ['trang_thai','trangthai']; "Trạng Thái" → ['trang_thai','trangthai'] */
const tkForms=k=>{
  const s=noTone(k.replace(/([a-z0-9])([A-Z])/g,'$1_$2'));
  const c=s.replace(/[\s_\-.]+/g,'');
  return s===c?[s]:[s,c];
};
function dt(v,mdy){
  v=String(v==null?'':v).trim();let m;
  if(/^\d{12,13}$/.test(v)||/^\d{10}$/.test(v)){const x=new Date(v.length===10?+v*1000:+v);return {d:dmy(x.getDate(),x.getMonth()+1,x.getFullYear()),t:pad(x.getHours())+':'+pad(x.getMinutes()),w:TH[x.getDay()]}}
  if(m=v.match(/^Date\((\d{4}),(\d{1,2}),(\d{1,2})(?:,(\d{1,2}),(\d{1,2}))?/))return mk(+m[3],+m[2]+1,+m[1],m[4],m[5]);
  if(m=v.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?\s*(Z|[+-]\d{2}:?\d{2})?)?$/)){
    if(m[6]){const x=new Date(v);if(!isNaN(x))return {d:dmy(x.getDate(),x.getMonth()+1,x.getFullYear()),t:pad(x.getHours())+':'+pad(x.getMinutes()),w:TH[x.getDay()]}}
    return mk(+m[3],+m[2],+m[1],m[4],m[5])}
  if(m=v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::\d{2})?(?:\s*([AP]M))?)?$/i)){
    let a=+m[1],b=+m[2],h=m[4];
    if(m[6]&&h!=null){h=+h%12+(/p/i.test(m[6])?12:0)}
    return mdy?mk(b,a,+m[3],h,m[5]):mk(a,b,+m[3],h,m[5])}
  return null;
  function mk(d,mo,y,h,mi){if(mo<1||mo>12||d<1||d>31)return null;return {d:dmy(d,mo,y),t:h!=null&&!(+h===0&&+mi===0)?pad(+h)+':'+pad(+mi):'',w:wd(d,mo,y)}}
}
const fmtDT=(x,wk)=>(wk?x.w+' ':'')+x.d+(x.t?' '+x.t:'');
function isMDY(vals){let a=0,b=0;for(const v of vals){const m=String(v).match(/^(\d{1,2})\/(\d{1,2})\/\d{4}/);if(!m)continue;if(+m[1]>12)a++;if(+m[2]>12)b++}return b>0&&a===0}

/* ---------- nhận dạng vai trò trường ---------- */
const ROLES=[
 ['phong',/(^|[._])(phong|room|maphong|tenphong|diadiem|location|place|venue)([._]|$)/],
 ['bd',/(^|[._])(start|begin|from|tu|batdau|bd|gio_?bd|giobd|giobatdau|thoigianbatdau|starttime|start_?time)([._]|$)/],
 ['kt',/(^|[._])(end|to|den|ketthuc|kt|gio_?kt|giokt|gioketthuc|thoigianketthuc|endtime|end_?time)([._]|$)/],
 ['ngay',/(^|[._])(ngay|date|day|ngayhoc|ngaymuon|ngaysudung)([._]|$)/],
 ['gio',/(^|[._])(gio|time|tiet|ca|shift|session|thoigian|khunggio|slot|period)([._]|$)/],
 ['tt',/(^|[._])(trangthai|status|state|tinhtrang)([._]|$)/],
 ['dv',/(^|[._])(donvi|unit|department|khoa|nguoimuon|nguoidangky|requester|owner|giangvien|gv|teacher|lecturer|nguoi|user)([._]|$)/],
 ['cap',/(^|[._])(capacity|suc_?chua|seats)([._]|$)/],
 ['toa',/(^|[._])(block|building|toa|khu)([._]|$)/],
 ['gc',/(^|[._])(note|ghi_?chu|remark)([._]|$)/],
 ['ma',/(^|[._])(booking_?code|ma_?phieu|ma_?dat|code|ma)([._]|$)/],
 ['lop',/(^|[._])(lop|class|classname|tenlop|malop|monhoc|tenmonhoc|mon|hocphan|tenhp|mahp|subject|course|mucdich|noidung|sukien|event|purpose|title|tieude|ten|name)([._]|$)/]
];
function mapFields(raw){
  const used=new Set(),g={},ks=Object.keys(raw);
  for(const[r,re]of ROLES){
    const k=ks.find(k=>!used.has(k)&&raw[k]!==''&&!/^[0-9a-f]{24}$/i.test(raw[k])&&tkForms(k).some(f=>re.test(f)));
    if(k){used.add(k);g[r]=raw[k]}}
  if(!g.phong&&(g.cap||g.toa)&&raw.id)g.phong=raw.id;
  if(!g.phong&&!g.bd&&!g.gio&&!g.ngay)return null;
  const A=g.bd&&dt(g.bd),B=g.kt&&dt(g.kt),D=g.ngay&&dt(g.ngay);let tm='';
  const day=D||A;
  if(A&&A.t){tm=(day?fmtDT({d:day.d,w:day.w,t:''},1)+' ':'')+A.t+(B&&B.t?'–'+B.t:'')}
  else if(day){tm=fmtDT({d:day.d,w:day.w,t:''},1);if(g.bd&&!dt(g.bd))tm+=' '+g.bd+(g.kt&&!dt(g.kt)?'–'+g.kt:'')}
  else tm=[g.bd,g.kt].filter(Boolean).join('–');
  if(g.gio&&!/\d{1,2}:\d{2}/.test(tm)&&!dt(g.gio)){
    const gs=String(g.gio).trim();
    const x=/^\d+\s*[-–]\s*\d+$/.test(gs)||/^\d+$/.test(gs)?'Tiết '+gs
      :gs.replace(/^(ca|shift|session)[-_ ]?(\d+)$/i,(_,a,n)=>'Ca '+n);
    tm=(tm?tm+' · ':'')+x}
  if(B&&!B.t&&B.d!==(day&&day.d))tm+=(tm?' → ':'')+fmtDT(B,1);
  const o={};
  if(g.ma)o['Mã']=g.ma;if(g.lop)o['Lớp']=g.lop;if(g.phong)o['Phòng']=g.phong;if(tm)o['Thời gian']=tm.trim();
  if(g.tt)o['Trạng thái']=({approved:'Đã duyệt',pending:'Chờ duyệt',rejected:'Từ chối',cancelled:'Đã huỷ',canceled:'Đã huỷ',completed:'Hoàn tất',confirmed:'Đã xác nhận',available:'Trống',free:'Trống',busy:'Đã duyệt',occupied:'Đang dùng'})[String(g.tt).toLowerCase()]||g.tt;
  if(g.dv)o['Đơn vị']=g.dv;if(g.toa)o['Toà']=g.toa;if(g.cap)o['Sức chứa']=g.cap+' chỗ';if(g.gc)o['Ghi chú']=g.gc;
  return Object.keys(o).length>=2?o:null;
}
const isM=d=>'Mã' in d||'Lớp' in d||'Thời gian' in d||'Toà' in d||'Phòng' in d||'Trạng thái' in d;
function show(d){
  if(isM(d)){const t=[d['Mã'],d['Lớp']].filter(Boolean).join(' · ');
    const rest=[t&&d['Phòng']?'Phòng '+d['Phòng']:'',d['Thời gian'],d['Toà']&&'Toà '+d['Toà'],d['Sức chứa'],d['Trạng thái'],d['Đơn vị'],d['Ghi chú']].filter(Boolean).join(' · ');
    return {a:t||(d['Phòng']?'Phòng '+d['Phòng']:'(không tên)'),b:rest}}
  return {a:lab(d),b:pairs(d).map(f=>f[0]+': '+f[1]).join(' | ')}
}
const raws={};
/* trường metadata tự đổi mỗi lần gọi: bỏ qua để không báo giả */
const VOL=/(^|[._])(updated|created|modified|deleted|fetched|generated|cached|timestamp|ts)(_?at|_?on|_?date|_?time)?$/i;
const cut=v=>{v=v==null?'':String(v).trim();return v.length>80?v.slice(0,79)+'…':v};
function flat(o,p,out){
  if(o&&typeof o==='object'&&!Array.isArray(o)){for(const k in o)flat(o[k],p?p+'.'+k:k,out)}
  else if(!VOL.test(p))out[p||'giá trị']=cut(Array.isArray(o)?JSON.stringify(o):o);
  return out}
function csv(t){
  if(t.charCodeAt(0)===0xFEFF)t=t.slice(1); /* bỏ BOM */
  const rows=[];let r=[],c='',q=false;
  for(let i=0;i<t.length;i++){const ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}
    else if(ch==='"')q=true;else if(ch===',')r.push(c),c='';
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);rows.push(r);r=[];c=''}
    else c+=ch}
  if(c||r.length){r.push(c);rows.push(r)}return rows}
const lab=d=>isM(d)?[d['Mã'],d['Lớp'],d['Phòng']&&'Phòng '+d['Phòng'],d['Thời gian']].filter(Boolean).join(' · ').slice(0,90):Object.values(d).filter(x=>x!=='').slice(0,3).join(' · ').slice(0,60)||'(trống)';
const IDS=['id','ID','Id','_id','bookingId','booking_id','maPhieu','code'];
/* đọc dữ liệu → {map, useId, mapped, raw}; KHÔNG dùng biến toàn cục để tránh race khi chạy song song */
function itemsOf(text,kind){
  let it,raw='',mappedFlag=false;
  if(kind==='csv'){
    const rows=csv(text).filter(r=>r.some(x=>x.trim()!=='')),hd=rows.shift()||[];
    const names=hd.map((x,i)=>x.trim()||'Cột '+(i+1));
    const us=names.map((_,i)=>isMDY(rows.map(r=>r[i]||'')));
    it=rows.map(r=>{const d={};r.forEach((x,i)=>{const t=dt(x,us[i]);d[names[i]||'Cột '+(i+1)]=cut(t?t.d+(t.t?' '+t.t:''):x)});return{s:Object.values(d).join('\u0001'),d}});
  }else{
    const j=JSON.parse(text);let arr;
    if(Array.isArray(j))arr=j;
    else if(j&&typeof j==='object'){
      const ks=Object.keys(j).filter(k=>Array.isArray(j[k]));
      arr=ks.length?ks.map(k=>j[k]).sort((a,b)=>b.length-a.length)[0]:Object.keys(j).filter(k=>!VOL.test(k)).map(k=>({[k]:j[k]}));
    }else arr=[j];
    raw='CẤU TRÚC: '+(Array.isArray(j)?'mảng '+j.length+' mục':j&&typeof j==='object'?Object.keys(j).map(k=>k+' = '+(Array.isArray(j[k])?'mảng '+j[k].length+' mục':typeof j[k]==='object'&&j[k]?'đối tượng {'+Object.keys(j[k]).slice(0,8).join(', ')+'}':JSON.stringify(j[k]).slice(0,40))).join('; '):typeof j)+'\n\n'+JSON.stringify(Array.isArray(j)||!j||typeof j!=='object'?arr.slice(0,2):Object.fromEntries(Object.keys(j).slice(0,12).map(k=>[k,Array.isArray(j[k])?j[k].slice(0,1):j[k]])),null,1).slice(0,2600);
    let nm=0;
    it=arr.map(o=>{const f=flat(o,'',{}),m=mapFields(f);if(m)nm++;const d=m||f;return{s:JSON.stringify(d),d,o}});
    if(nm*2<it.length)it=arr.map(o=>{const d=flat(o,'',{});return{s:JSON.stringify(d),d,o}});
    else mappedFlag=true;
  }
  const map={},seen={};let useId=false;
  const idf=kind==='json'&&it.length&&IDS.find(f=>it.every(x=>x.o&&typeof x.o==='object'&&x.o[f]!=null));
  if(idf){const ids=it.map(x=>String(x.o[idf]));useId=new Set(ids).size===ids.length;if(useId)it.forEach((x,i)=>{map[ids[i]]={h:hash(x.s),d:x.d}})}
  if(!useId)it.forEach(x=>{const h=hash(x.s);seen[h]=(seen[h]||0)+1;map[h+'#'+seen[h]]={h,d:x.d}});
  return {map,useId,mapped:mappedFlag,raw};
}
function fdiff(o,n){const f=[];for(const k of new Set([...Object.keys(o),...Object.keys(n)]))if((o[k]||'')!==(n[k]||''))f.push([k,o[k]||'',n[k]||'']);return f}
const pairs=d=>Object.entries(d).filter(x=>x[1]!=='').slice(0,4);
function diff(old,cur,useId){
  const A=[],R=[],ch=[];
  for(const k in cur){if(!(k in old))A.push(cur[k].d);else if(old[k].h!==cur[k].h)ch.push({k:'c',l:lab(cur[k].d),f:fdiff(old[k].d,cur[k].d)})}
  for(const k in old)if(!(k in cur))R.push(old[k].d);
  if(!useId&&A.length&&R.length){
    const sc=[];R.forEach((r,i)=>A.forEach((a,j)=>{let s=0;for(const k in a)if(a[k]!==''&&a[k]===r[k])s++;const n=Math.max(pairs(a).length,pairs(r).length,1);if(s*2>=n&&s>0)sc.push([s,i,j])}));
    sc.sort((x,y)=>y[0]-x[0]);const ur=new Set(),ua=new Set();
    for(const[,i,j]of sc){if(ur.has(i)||ua.has(j))continue;ur.add(i);ua.add(j);ch.push({k:'c',l:lab(A[j]),f:fdiff(R[i],A[j])})}
    for(let i=R.length-1;i>=0;i--)if(ur.has(i))R.splice(i,1);
    for(let j=A.length-1;j>=0;j--)if(ua.has(j))A.splice(j,1);
  }
  A.forEach(d=>ch.push({k:'a',l:lab(d),f:pairs(d)}));
  R.forEach(d=>ch.push({k:'r',l:lab(d),f:pairs(d)}));
  return ch;
}
function msg(ch){const n=k=>ch.filter(x=>x.k===k).length,p=[];if(n('a'))p.push('+'+n('a')+' mới');if(n('c'))p.push(n('c')+' đổi');if(n('r'))p.push(n('r')+' bị xoá');return p.join(', ')}
const brief=c=>c.k==='c'?c.l+' — '+(c.f[0]?c.f[0][0]+': '+(c.f[0][1]||'trống')+' → '+(c.f[0][2]||'trống'):'nội dung đổi'):(c.k==='a'?'Mới: ':'Xoá: ')+c.l;
const mapped={};

/* ---------- kiểm tra ---------- */
async function fetchRetry(url,opts,tries=2){
  let last;
  for(let i=0;i<tries;i++){
    try{return await fetch(url,opts)}catch(e){last=e;if(i<tries-1)await new Promise(r=>setTimeout(r,2500))}
  }
  throw last;
}
async function check(s){
  const ac=new AbortController(),to=setTimeout(()=>ac.abort(),20000);
  try{
    const r=await fetchRetry(s.url,{cache:'no-store',signal:ac.signal});
    if(!r.ok)throw new Error('HTTP '+r.status);
    const tx=await r.text(),th=hash(tx),old=base[s.id];
    if(s.kind==='csv'&&/^\s*<(!doctype|html)/i.test(tx))throw new Error('Sheet chưa chia sẻ công khai (Bất kỳ ai có link đều xem được)');
    st[s.id]={t:Date.now()};
    if(old&&old.th===th)return; /* nội dung y hệt: khỏi so sánh */
    const cur=itemsOf(tx,s.kind);
    mapped[s.id]=cur.mapped;if(cur.raw)raws[s.id]=cur.raw;
    if(old&&old.v===2&&old.u===cur.useId){
      const ch=diff(old.m,cur.map,cur.useId);
      if(ch.length){
        chg++;const m=msg(ch);log.unshift({t:Date.now(),n:s.name,m,ch:ch.slice(0,15),more:Math.max(0,ch.length-15)});log=log.slice(0,20);
        if(sh.hidden)unseen++;
        LW('wt-log',log);LW('wt-unseen',unseen);alert_(s.name+': '+m+'\n'+brief(ch[0])+(ch.length>1?'\n…và '+(ch.length-1)+' mục nữa':''),'');badge();draw()}
    }
    base[s.id]={v:2,th,m:cur.map,u:cur.useId};LW('wt-base',base);
  }catch(e){
    st[s.id]={t:Date.now(),e:e.name==='AbortError'?'quá thời gian chờ':(e.message||String(e))};
    if(s.kind==='csv'&&/Failed to fetch|NetworkError/i.test(e.message||''))st[s.id].e='Không tải được Sheet (kiểm tra mạng hoặc quyền chia sẻ)';
  }finally{clearTimeout(to)}
}
let busy=false,last=0,chg=0;
async function run(){
  if(busy)return;if(!navigator.onLine){toast('Đang ngoại tuyến, chưa kiểm tra được');return}
  busy=true;last=Date.now();draw();
  try{await Promise.all(SRC().map(check))}finally{busy=false;saveLast();draw()}
}

/* ---------- thông báo ---------- */
function toast(t){document.querySelectorAll('.toast').forEach(x=>x.remove());const e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.style.whiteSpace='pre-line';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),7000)}
function alert_(t,ex){
  toast('🔔 '+t);
  if(notif&&document.hidden&&window.Notification&&Notification.permission==='granted'){
    try{const n=new Notification('Bảng công',{body:t+(ex?'\n'+ex:''),tag:'wt-notify'});
      n.onclick=()=>{window.focus();try{sh.hidden=false;draw()}catch(e){}}
    }catch(e){}
  }
}

/* ---------- giao diện ---------- */
const css=document.createElement('style');
css.textContent='#nav .wbtn{flex:0 0 34px;padding:7px 0;font-size:16px;position:relative}#nav .wbtn b{position:absolute;right:-1px;top:-3px;min-width:16px;height:16px;border-radius:8px;background:#dc2626;color:#fff;font-size:11px;line-height:16px;padding:0 3px;font-weight:700}#wtS .it{padding:9px 0;border-top:1px solid var(--line);font-size:16px;line-height:1.45}#wtS .it:first-child{border-top:0}#wtS .mut{font-size:14px}#wtS .fl{font-size:15px;margin:2px 0 0 18px;word-break:break-word}#wtS .ok{color:var(--pri)}#wtS .no{color:var(--cn)}#wtS s{color:var(--mut)}#wtS summary{min-height:44px;display:flex;align-items:center;cursor:pointer}#wtS .er{color:var(--cn)}#wtS .btn{min-height:46px;font-size:16px}';
document.head.appendChild(css);
const nav=document.getElementById('nav')||document.body;
const bt=document.createElement('button');bt.type='button';bt.className='wbtn';bt.setAttribute('aria-label','Thông báo thay đổi dữ liệu');nav.appendChild(bt);
function badge(){bt.innerHTML='🔔'+(unseen>0?'<b>'+(unseen>9?'9+':unseen)+'</b>':'')}
const sh=document.createElement('div');sh.id='wtS';sh.className='sheet';sh.hidden=true;document.body.appendChild(sh);
function draw(){
  if(sh.hidden)return;
  const keep=(sh.querySelector('#wtUrl')||{}).value;
  const src=SRC();
  sh.innerHTML='<div class="hd row"><b style="font-size:17px">Thông báo thay đổi</b><span class="mut" style="margin-left:6px">bản 6</span><span class="sp"></span><button class="btn" id="wtX" type="button">Đóng</button></div>'
  +'<div class="sec"><h3>Đang theo dõi</h3>'+src.map(s=>{const x=st[s.id],bs=base[s.id],it=bs?Object.values(bs.m):[];
    return '<details class="it"><summary><span><b>'+esc(s.name)+'</b><br><span class="mut'+(x&&x.e?' er':'')+'">'+(busy&&!x?'Đang kiểm tra…':x?(x.e?'Lỗi: '+esc(x.e):'Đã kiểm tra '+hm(x.t)+(x.stale?' (phiên trước)':'')+' · '+it.length+' mục'):bs?'Chưa kiểm tra lần này · '+it.length+' mục':'Chưa có dữ liệu')+'</span></span></summary>'
    +(s.kind==='json'&&bs&&!mapped[s.id]&&it.length?'<div class="fl er">Chưa nhận dạng được cột lớp/phòng/thời gian, đang hiện dữ liệu thô.</div>':'')+(raws[s.id]?'<div class="fl"><button class="btn s wtRaw" data-i="'+s.id+'" type="button">Xem dữ liệu thô (2 mục đầu)</button></div>':'')+(it.length?it.slice(0,60).map(o=>{const v=show(o.d);return '<div class="fl" style="margin-left:0"><b>'+esc(v.a)+'</b><div class="fl mut" style="margin-left:0">'+esc(v.b)+'</div></div>'}).join('')+(it.length>60?'<div class="fl mut">…và '+(it.length-60)+' mục nữa</div>':''):'<div class="fl mut">Chưa có dữ liệu.</div>')+'</details>'}).join('')
  +'<p class="mut">Tự kiểm tra mỗi 2 phút khi app đang mở. Lần đầu chỉ ghi nhận, từ lần sau mới báo khi có thay đổi.</p>'
  +'<button class="btn p" id="wtNow" type="button" style="width:100%">Kiểm tra ngay</button></div>'
  +'<div class="sec"><h3>Link Google Sheet</h3><input class="in" id="wtUrl" type="url" inputmode="url" placeholder="Dán link Google Sheet" value="'+esc(keep!=null?keep:cfg.sheet||'')+'">'
  +'<p class="mut">Sheet phải để chế độ “Bất kỳ ai có đường liên kết đều xem được”. Để trống = không theo dõi.</p>'
  +'<button class="btn p" id="wtSave" type="button" style="width:100%">Lưu link</button></div>'
  +'<div class="sec"><h3>Thông báo của máy</h3><button class="btn" id="wtN" type="button" style="width:100%">'+(notif?'Đang BẬT — chạm để tắt':'Đang TẮT — chạm để bật')+'</button>'
  +'<p class="mut">Chỉ báo khi app đang chạy ngầm. App đóng hẳn thì không báo được; mở lại sẽ kiểm tra ngay.</p></div>'
  +'<div class="sec"><h3>Lịch sử thay đổi</h3>'+(log.length?log.map((l,i)=>'<details class="it"'+(i===0?' open':'')+'><summary><span><b>'+esc(l.n)+'</b>: '+esc(l.m)+'<br><span class="mut">'+hm(l.t)+'</span></span></summary>'+l.ch.map(c=>c.k==='c'?'<div class="fl"><b>✎ '+esc(c.l)+'</b>'+c.f.map(f=>'<div class="fl" style="margin-left:14px">'+esc(f[0])+': <s>'+esc(f[1]||'trống')+'</s> → <b>'+esc(f[2]||'trống')+'</b></div>').join('')+'</div>':'<div class="fl '+(c.k==='a'?'ok':'no')+'"><b>'+(c.k==='a'?'＋ Mới: ':'－ Đã xoá: ')+esc(c.l)+'</b></div>').join('')+(l.more?'<div class="fl mut">…và '+l.more+' mục nữa</div>':'')+'</details>').join(''):'<div class="mut">Chưa có thay đổi nào.</div>')
  +'<button class="btn" id="wtClr" type="button" style="width:100%;margin-top:8px">Xoá lịch sử</button></div>';
  sh.querySelectorAll('.wtRaw').forEach(b=>b.onclick=e=>{e.preventDefault();const id=b.dataset.i,n=b.nextElementSibling;if(n)n.remove();else{const p=document.createElement('pre');p.style.cssText='white-space:pre-wrap;word-break:break-all;font-size:13px;background:var(--bg);padding:8px;border-radius:8px;margin:6px 0';p.textContent=raws[id];b.parentNode.appendChild(p)}});
  sh.querySelector('#wtX').onclick=()=>{sh.hidden=true};
  sh.querySelector('#wtNow').onclick=async e=>{e.target.disabled=true;const c=chg;await run();toast(chg>c?'Có thay đổi mới, xem ở Lịch sử':'Đã kiểm tra: chưa có thay đổi');draw()};
  sh.querySelector('#wtSave').onclick=()=>{const v=sh.querySelector('#wtUrl').value.trim();
    if(v&&!sheetUrl(v)){toast('Link không đúng dạng Google Sheet');return}
    cfg={sheet:v};LW('wt-cfg',cfg);delete base.gs;delete st.gs;delete mapped.gs;delete raws.gs;LW('wt-base',base);toast(v?'Đã lưu, đang kiểm tra…':'Đã tắt theo dõi Sheet');draw();run()};
  sh.querySelector('#wtN').onclick=async()=>{
    if(notif){notif=false;LW('wt-notif',false);draw();return}
    if(!window.Notification){toast('Máy này không hỗ trợ thông báo hệ thống (iPhone: cần thêm app vào Màn hình chính)');return}
    try{const p=await Notification.requestPermission();notif=p==='granted';LW('wt-notif',notif);if(!notif)toast('Chưa được cấp quyền thông báo')}catch(e){toast('Không bật được thông báo')}
    draw()};
  sh.querySelector('#wtClr').onclick=()=>{log=[];LW('wt-log',log);draw()};
}
bt.onclick=async()=>{
  sh.hidden=false;sh.scrollTop=0;unseen=0;LW('wt-unseen',0);badge();
  for(const k in st)delete st[k];
  const sl=LR('wt-last',{});Object.keys(sl).forEach(id=>{st[id]={t:sl[id],stale:true}});
  draw();
  const c=chg;await run();
  if(!sh.hidden)toast(chg>c?'Có thay đổi mới, xem ở Lịch sử':'Đã kiểm tra: chưa có thay đổi');
};

badge();
setInterval(()=>{if(!document.hidden&&Date.now()-last>=EVERY)run()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>=30000)run()});
addEventListener('online',()=>run());
setTimeout(run,2500);
})();