/* Tự kiểm tra API (/api/bookings, /api/classes) và link Google Sheet; báo khi dữ liệu đổi.
   Chạy độc lập, không sửa dữ liệu của các tab khác. Chỉ có link Sheet được đồng bộ giữa các máy (khoá wt-cfg). */
(()=>{
const EVERY=120000; /* kiểm tra mỗi 2 phút khi đang mở app */
const LR=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const LW=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const hm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())+' '+pad(d.getDate())+'/'+pad(d.getMonth()+1)};

let cfg=LR('wt-cfg',{sheet:''}),notif=LR('wt-notif',false),base=LR('wt-base',{}),log=LR('wt-log',[]),unseen=LR('wt-unseen',0);
const st={}; /* trạng thái từng nguồn: {t:giờ kiểm tra, e:lỗi} */

function sheetUrl(u){
  u=(u||'').trim();if(!u)return '';
  if(/\/d\/e\//.test(u))return /output=csv/.test(u)?u:u.replace(/\/pubhtml.*$|\/pub.*$/,'/pub')+'?output=csv';
  const m=u.match(/\/spreadsheets\/d\/([\w-]+)/);if(!m)return '';
  const g=u.match(/[#&?]gid=(\d+)/);
  return 'https://docs.google.com/spreadsheets/d/'+m[1]+'/gviz/tq?tqx=out:csv'+(g?'&gid='+g[1]:'');
}
const SRC=()=>[
  {id:'bk',name:'Lịch mượn phòng (API)',url:'/api/bookings',kind:'json'},
  {id:'cl',name:'Lịch học (API, 7 ngày tới)',url:'/api/classes?from='+today()+'&days=7',kind:'json'},
  ...(sheetUrl(cfg.sheet)?[{id:'gs',name:'Google Sheet',url:sheetUrl(cfg.sheet),kind:'csv'}]:[])
];

/* ---------- đọc dữ liệu thành danh sách mục {k,h,l} ---------- */
function csv(t){const rows=[];let r=[],c='',q=false;
  for(let i=0;i<t.length;i++){const ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}
    else if(ch==='"')q=true;else if(ch===',')r.push(c),c='';
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);rows.push(r);r=[];c=''}
    else c+=ch}
  if(c||r.length){r.push(c);rows.push(r)}return rows}
const lab=a=>a.filter(x=>x!==''&&x!=null&&typeof x!=='object').slice(0,3).join(' · ').slice(0,50);
const IDS=['id','ID','Id','_id','bookingId','booking_id','maPhieu','code'];
function stable(o){return JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,x)=>(a[x]=v[x],a),{}):v)}
function itemsOf(text,kind){
  let arr,mk;
  if(kind==='csv'){arr=csv(text).filter(r=>r.some(x=>x.trim()!==''));mk=r=>({s:r.join('\u0001'),l:lab(r.map(x=>x.trim()))})}
  else{
    const j=JSON.parse(text);
    if(Array.isArray(j))arr=j;
    else if(j&&typeof j==='object'){const ks=Object.keys(j).filter(k=>Array.isArray(j[k]));
      arr=ks.length?ks.flatMap(k=>j[k]):Object.keys(j).filter(k=>!/^(updated|fetched|generated|cached|now|timestamp|ts)/i.test(k)).map(k=>({_k:k,v:j[k]}))}
    else arr=[j];
    mk=o=>({s:stable(o),l:o&&typeof o==='object'?lab(Object.values(o)):String(o).slice(0,50),o})}
  const it=arr.map(mk);
  const idf=kind==='json'&&it.length&&IDS.find(f=>it.every(x=>x.o&&typeof x.o==='object'&&x.o[f]!=null));
  const map={},seen={};let useId=false;
  if(idf){const ids=it.map(x=>String(x.o[idf]));useId=new Set(ids).size===ids.length;if(useId)it.forEach((x,i)=>{map[ids[i]]={h:hash(x.s),l:x.l}})}
  if(!useId)it.forEach(x=>{const h=hash(x.s);seen[h]=(seen[h]||0)+1;map[h+'#'+seen[h]]={h,l:x.l}});
  return {map,useId};
}
function diff(old,cur,useId){
  let a=[],r=0,c=0;
  for(const k in cur){if(!(k in old))a.push(cur[k].l);else if(old[k]!==cur[k].h)c++}
  for(const k in old)if(!(k in cur))r++;
  if(!useId){const m=Math.min(a.length,r);c=m;r-=m;a=a.slice(m)} /* không có mã: một dòng sửa = 1 xoá + 1 thêm */
  return {a,r,c};
}
function msg(d){const p=[];if(d.a.length)p.push('+'+d.a.length+' mới');if(d.c)p.push(d.c+' đổi');if(d.r)p.push(d.r+' bị xoá');return p.join(', ')}

/* ---------- kiểm tra một nguồn ---------- */
async function check(s){
  const ac=new AbortController(),to=setTimeout(()=>ac.abort(),20000);
  try{
    const r=await fetch(s.url,{cache:'no-store',signal:ac.signal});
    if(!r.ok)throw new Error('HTTP '+r.status);
    const tx=await r.text();
    if(s.kind==='csv'&&/^\s*<(!doctype|html)/i.test(tx))throw new Error('Sheet chưa chia sẻ công khai (Bất kỳ ai có link đều xem được)');
    const cur=itemsOf(tx,s.kind),old=base[s.id];
    const flat={};for(const k in cur.map)flat[k]=cur.map[k].h;
    st[s.id]={t:Date.now()};
    if(old&&old.u===cur.useId){
      const d=diff(old.m,cur.map,cur.useId);
      if(d.a.length||d.r||d.c){
        const m=msg(d);log.unshift({t:Date.now(),n:s.name,m,x:d.a.slice(0,3)});log=log.slice(0,30);if(sh.hidden)unseen++;
        LW('wt-log',log);LW('wt-unseen',unseen);alert_(s.name+': '+m,d.a[0]);badge();draw()}
    }
    base[s.id]={m:flat,u:cur.useId};LW('wt-base',base);
  }catch(e){st[s.id]={t:Date.now(),e:e.name==='AbortError'?'quá thời gian chờ':(e.message||String(e))}}
  finally{clearTimeout(to)}
}
let busy=false,last=0;
async function run(){
  if(busy||!navigator.onLine)return;busy=true;last=Date.now();
  try{for(const s of SRC())await check(s)}finally{busy=false;draw()}
}

/* ---------- thông báo ---------- */
function toast(t){document.querySelectorAll('.toast').forEach(x=>x.remove());const e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),7000)}
function alert_(t,ex){
  toast('🔔 '+t);
  if(notif&&document.hidden&&window.Notification&&Notification.permission==='granted'){try{new Notification('Bảng công',{body:t+(ex?'\n'+ex:'')})}catch(e){}}
}

/* ---------- giao diện ---------- */
const css=document.createElement('style');
css.textContent='#nav .wbtn{flex:0 0 34px;padding:7px 0;font-size:16px;position:relative}#nav .wbtn b{position:absolute;right:-1px;top:-3px;min-width:16px;height:16px;border-radius:8px;background:#dc2626;color:#fff;font-size:11px;line-height:16px;padding:0 3px;font-weight:700}#wtS .it{padding:9px 0;border-top:1px solid var(--line);font-size:16px;line-height:1.45}#wtS .it:first-child{border-top:0}#wtS .mut{font-size:14px}#wtS .er{color:var(--cn)}#wtS .btn{min-height:46px;font-size:16px}';
document.head.appendChild(css);
const nav=document.getElementById('nav')||document.body;
const bt=document.createElement('button');bt.type='button';bt.className='wbtn';bt.setAttribute('aria-label','Thông báo thay đổi dữ liệu');nav.appendChild(bt);
function badge(){bt.innerHTML='🔔'+(unseen>0?'<b>'+(unseen>9?'9+':unseen)+'</b>':'')}
const sh=document.createElement('div');sh.id='wtS';sh.className='sheet';sh.hidden=true;document.body.appendChild(sh);
function draw(){
  if(sh.hidden)return;
  const keep=(sh.querySelector('#wtUrl')||{}).value;
  const src=SRC();
  sh.innerHTML='<div class="hd row"><b style="font-size:17px">Thông báo thay đổi</b><span class="sp"></span><button class="btn" id="wtX" type="button">Đóng</button></div>'
  +'<div class="sec"><h3>Đang theo dõi</h3>'+src.map(s=>{const x=st[s.id];return '<div class="it"><b>'+esc(s.name)+'</b><div class="mut'+(x&&x.e?' er':'')+'">'+(x?(x.e?'Lỗi: '+esc(x.e):'Đã kiểm tra lúc '+hm(x.t)):'Chưa kiểm tra')+'</div></div>'}).join('')
  +'<p class="mut">Tự kiểm tra mỗi 2 phút khi app đang mở. Lần đầu chỉ ghi nhận, từ lần sau mới báo khi có thay đổi.</p>'
  +'<button class="btn p" id="wtNow" type="button" style="width:100%">Kiểm tra ngay</button></div>'
  +'<div class="sec"><h3>Link Google Sheet</h3><input class="in" id="wtUrl" type="url" inputmode="url" placeholder="Dán link Google Sheet" value="'+esc(keep!=null?keep:cfg.sheet||'')+'">'
  +'<p class="mut">Sheet phải để chế độ “Bất kỳ ai có đường liên kết đều xem được”. Để trống = không theo dõi.</p>'
  +'<button class="btn p" id="wtSave" type="button" style="width:100%">Lưu link</button></div>'
  +'<div class="sec"><h3>Thông báo của máy</h3><button class="btn" id="wtN" type="button" style="width:100%">'+(notif?'Đang BẬT — chạm để tắt':'Đang TẮT — chạm để bật')+'</button>'
  +'<p class="mut">Chỉ báo khi app đang chạy ngầm. App đóng hẳn thì không báo được; mở lại sẽ kiểm tra ngay.</p></div>'
  +'<div class="sec"><h3>Lịch sử thay đổi</h3>'+(log.length?log.map(l=>'<div class="it"><b>'+esc(l.n)+'</b>: '+esc(l.m)+'<div class="mut">'+hm(l.t)+(l.x&&l.x.length?' · '+esc(l.x.join(' | ')):'')+'</div></div>').join(''):'<div class="mut">Chưa có thay đổi nào.</div>')
  +'<button class="btn" id="wtClr" type="button" style="width:100%;margin-top:8px">Xoá lịch sử</button></div>';
  sh.querySelector('#wtX').onclick=()=>{sh.hidden=true};
  sh.querySelector('#wtNow').onclick=async e=>{e.target.disabled=true;await run();draw()};
  sh.querySelector('#wtSave').onclick=()=>{const v=sh.querySelector('#wtUrl').value.trim();
    if(v&&!sheetUrl(v)){toast('Link không đúng dạng Google Sheet');return}
    cfg={sheet:v};LW('wt-cfg',cfg);delete base.gs;delete st.gs;LW('wt-base',base);toast(v?'Đã lưu, đang kiểm tra…':'Đã tắt theo dõi Sheet');draw();run()};
  sh.querySelector('#wtN').onclick=async()=>{
    if(notif){notif=false;LW('wt-notif',false);draw();return}
    if(!window.Notification){toast('Máy này không hỗ trợ thông báo hệ thống (iPhone: cần thêm app vào Màn hình chính)');return}
    try{const p=await Notification.requestPermission();notif=p==='granted';LW('wt-notif',notif);if(!notif)toast('Chưa được cấp quyền thông báo')}catch(e){toast('Không bật được thông báo')}
    draw()};
  sh.querySelector('#wtClr').onclick=()=>{log=[];LW('wt-log',log);draw()};
}
bt.onclick=()=>{sh.hidden=false;sh.scrollTop=0;unseen=0;LW('wt-unseen',0);badge();draw()};

badge();
setInterval(()=>{if(!document.hidden&&Date.now()-last>=EVERY)run()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>=30000)run()});
addEventListener('online',()=>run());
setTimeout(run,2500);
})();
