/* ---- Tab "TKB": lịch của từng nhân viên, tự cập nhật theo Excel TKB + Google Sheet + API lịch lớp + lịch phát sinh ---- */
(()=>{
const root=document.getElementById('tk');if(!root)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const pl=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase();
const sq=s=>pl(s).replace(/[^a-z0-9]/g,'');
const NS=()=>window.NhanSu;
const pad=n=>String(n).padStart(2,'0');
const isoOf=(y,m,d)=>y+'-'+pad(m)+'-'+pad(d);
const cmp=(a,b)=>a.localeCompare(b,'vi',{numeric:true});
function toast(t){document.querySelectorAll('.toast').forEach(x=>x.remove());const e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2400)}
const T0=new Date(),today=isoOf(T0.getFullYear(),T0.getMonth()+1,T0.getDate());
const AK='tk-api'; /* bản API gần nhất tải được, để mất mạng vẫn xem được lịch tối */
let cache=null;try{const x=JSON.parse(ls(AK));if(x&&x.key&&x.map&&typeof x.map==='object')cache=x}catch(e){}
const CK='tk-chg',SK='tk-snap'; /* CK: thay đổi chưa xem; SK: ảnh chụp dữ liệu API/Google Sheet lần cập nhật trước */
let chg=null;try{const x=JSON.parse(ls(CK));if(x&&x.key&&x.items)chg=x}catch(e){}
const saveChg=()=>{try{localStorage.setItem(CK,JSON.stringify(chg))}catch(e){}};
let sel='',mode='day',q='',fb='',busy=false,lastRef=0;
const st={gs:'',api:'',at:0};

/* ===== Gom dữ liệu: nhân viên -> phòng -> từng ngày (Sáng / Chiều / Tối) ===== */
function model(){
  const api=NS();if(!api||!api.tkb)return null;
  const tk=api.tkb();if(!tk)return {tk:null};
  const people=api.people(),ps=api.ps(),key=tk.from+'|'+tk.to,wm=cache&&cache.key===key?cache.map:{};
  const days=tk.days.map(d=>({...d,iso:d.y+'-'+d.d.slice(3,5)+'-'+d.d.slice(0,2)})),idx={};
  days.forEach((d,i)=>{idx[d.iso]=i});
  const pin=[];ps.forEach(x=>{const i=idx[isoOf(x.y,x.m,x.d)];if(i!=null)pin.push({x,i,ids:api.owners(x).ps.map(p=>p.id)})});
  const cg=chg&&chg.key===key?chg.items:{},per=[];
  people.forEach(p=>{
    const rs=new Set();p.as.forEach(a=>api.rooms(a).forEach(r=>rs.add(r)));
    const mine=pin.filter(v=>v.ids.includes(p.id));mine.forEach(v=>rs.add(v.x.room));
    if(!rs.size)return; /* người không có phòng (giám sát, ca đêm...) không có TKB phòng */
    const rooms=[...rs].sort(cmp).map(r=>{
      const cells=days.map((d,i)=>{
        const c=(tk.rooms[r]||[])[i]||[null,null],o={S:c[0]?{...c[0]}:null,C:c[1]?{...c[1]}:null,T:null},e=wm[r]&&wm[r][d.iso];
        if(e&&e.e>0)o.T={api:1,e:e.e,src:'api'};return o});
      mine.filter(v=>v.x.room===r).forEach(v=>{const o=cells[v.i],x=v.x,c={s:x.s,e:x.e,t:'hoc',src:x.src==='gs'?'gs':''};
        if(x.ca===0){if(!o.S)o.S=c}
        else if(x.ca===1){if(!o.C)o.C=c;if(x.e&&x.e>'17:00'&&!o.T)o.T=c}
        else if(!o.T)o.T=c});
      const ch=days.map(d=>['S','C','T'].map(k=>cg[r+'|'+d.iso+'|'+k]).filter(Boolean));
      return {r,cells,ch}
    }).filter(z=>z.cells.some(c=>c.S||c.C||c.T)||z.ch.some(a=>a.length));
    per.push({p,rooms})});
  /* phòng có nhiều người làm chung: gộp 1 thẻ cho cả nhóm */
  const un=api.uname,own=new Map(),grp=new Map(),rows=[];
  per.forEach(x=>x.rooms.forEach(z=>{if(!own.has(z.r))own.set(z.r,new Map());own.get(z.r).set(un(x.p.name),x.p)}));
  per.forEach(x=>{const keep=[];
    x.rooms.forEach(z=>{const o=own.get(z.r);if(o.size<2){keep.push(z);return}
      const k=[...o.keys()].sort().join('|');if(!grp.has(k))grp.set(k,{ps:[...o.values()],rooms:new Map()});if(!grp.get(k).rooms.has(z.r))grp.get(k).rooms.set(z.r,z)});
    if(keep.length||!x.rooms.length)rows.push({ps:[x.p],rooms:keep})});
  grp.forEach(g=>rows.push({ps:g.ps,rooms:[...g.rooms.values()].sort((a,b)=>cmp(a.r,b.r))}));
  return {tk,days,rows,ps,nApi:Object.keys(wm).length};
}
const has=(z,i)=>{const c=z.cells[i];return !!(c.S||c.C||c.T||z.ch[i].length)};

/* ===== Phát hiện thay đổi từ Google Sheet / API so với lần cập nhật trước ===== */
const sigOf=c=>c.api?'api'+(c.e||''):(c.s||'')+'-'+(c.e||'')+'|'+(c.t||'');
function flat(M){const m={};
  M.rows.forEach(r=>r.rooms.forEach(z=>z.cells.forEach((c,i)=>['S','C','T'].forEach(k=>{const x=c[k];if(x&&x.src)m[z.r+'|'+M.days[i].iso+'|'+k]={src:x.src,sig:sigOf(x)}}))));return m}
function detect(){
  const M=model();if(!M||!M.tk)return;
  const key=M.tk.from+'|'+M.tk.to,now=flat(M),ok={gs:st.gs==='ok',api:st.api==='ok'};
  let snap=null;try{snap=JSON.parse(ls(SK))}catch(e){}
  if(!chg||chg.key!==key)chg={key,items:{}};
  if(snap&&snap.key===key&&snap.m){ /* chưa có ảnh chụp cũ hoặc sang tuần mới: chỉ ghi mốc, không báo */
    const old=snap.m,add=(id,type,o,n)=>{const [room,iso,ca]=id.split('|'),pv=chg.items[id];
      if(pv&&pv.type==='add'&&type==='del'){delete chg.items[id];return}
      chg.items[id]={room,iso,ca,type,src:(n||o).src,old:o&&o.sig,new:n&&n.sig,at:Date.now()}};
    for(const id in now){const o=old[id];if(!o)add(id,'add',null,now[id]);else if(o.sig!==now[id].sig)add(id,'chg',o,now[id])}
    for(const id in old)if(!now[id]){if(ok[old[id].src])add(id,'del',old[id],null);else now[id]=old[id]} /* nguồn đang lỗi: giữ mốc cũ, không báo huỷ nhầm */
  }
  saveChg();try{localStorage.setItem(SK,JSON.stringify({key,m:now}))}catch(e){}
}
const chList=()=>chg?Object.values(chg.items):[];

/* ===== Vẽ ===== */
function ca(k,c){
  const lab=k==='S'?'Sáng':k==='C'?'Chiều':'Tối',tm=c.s&&c.e?c.s+'–'+c.e:'',mk=c.t==='thi'?'THI':c.t==='sk'?'SK':'';
  return `<span class="ca ${k.toLowerCase()}">${lab}${tm?`<small>${esc(tm)}</small>`:''}${mk?`<em>${mk}</em>`:''}</span>`}
const SRC={gs:'Google Sheet',api:'API'};
function chTxt(x){const L={S:'Sáng',C:'Chiều',T:'Tối'}[x.ca],f=s=>{const m=/^(.*)-(.*)\|/.exec(s||'');return m&&m[1]&&m[2]?' '+m[1]+'–'+m[2]:''};
  return (x.type==='add'?'MỚI: '+L+f(x.new):x.type==='del'?'ĐÃ HUỶ: '+L+f(x.old):'ĐỔI: '+L+(f(x.old)&&f(x.new)?f(x.old)+' →'+f(x.new):''))+' ('+(SRC[x.src]||'')+')'}
function roomRow(z,i){
  const c=z.cells[i],ct=c.C&&c.T,ch=z.ch[i];
  return `<div class="tkr${ct?' ct':''}${ch.length?' nw':''}"><b class="rm">${esc(z.r)}</b><span class="cas">${c.S?ca('S',c.S):''}${c.C?ca('C',c.C):''}${c.T?ca('T',c.T):''}</span>${ct?'<span class="tkn">Có cả chiều và tối: để cửa cho ca tối</span>':''}${ch.map(x=>`<span class="tkn2">🔔 ${esc(chTxt(x))}</span>`).join('')}</div>`}
function card(M,r,idxs){
  const ps=r.ps,n=ps.map(p=>p.name),title=n.length>1?n.slice(0,-1).join(', ')+' và '+n[n.length-1]:n[0],heads=[...new Set(ps.flatMap(p=>p.as.map(a=>a.b)).filter(Boolean))].join(' + '),multi=idxs.length>1;let any=false;
  const nch=idxs.reduce((a,i)=>a+r.rooms.reduce((b,z)=>b+z.ch[i].length,0),0);
  let h=`<div class="tkc${nch?' nwc':''}"><div class="row"><div class="nm">${esc(title)}</div>${nch?`<span class="tkx">🔔 ${nch} thay đổi</span>`:''}${ps.length<2&&heads?`<span class="hrb">${esc(heads)}</span>`:''}${ps.filter(p=>NS().canImg(p)).map(p=>`<button type="button" class="btn s" data-t="img" data-id="${esc(p.id)}">🖼 ${ps.length>1?esc(p.name.split(' ').pop()):'Ảnh'}</button>`).join('')}${NS().canCopy&&NS().canCopy()?ps.filter(p=>NS().canImg(p)).map(p=>`<button type="button" class="btn s" data-t="cp" data-id="${esc(p.id)}">📋 ${ps.length>1?esc(p.name.split(' ').pop()):'Chép'}</button>`).join(''):''}</div>`;
  idxs.forEach(i=>{const rr=r.rooms.filter(z=>has(z,i));if(!rr.length)return;any=true;
    if(multi)h+=`<div class="tkw">${esc(M.days[i].l)} ${esc(M.days[i].d)}${M.days[i].iso===today?' · Hôm nay':''}</div>`;
    h+=rr.map(z=>roomRow(z,i)).join('')});
  if(!any)h+='<div class="mut" style="margin-top:6px">Không có lịch</div>';
  return h+'</div>'}
function night(iso){
  try{const x=JSON.parse(ls('cd-ca')),e=x&&x.d&&x.d[iso];
    if(Array.isArray(e)&&e.length)return `<div class="tkc"><b>Ca đêm 17h–21h:</b> ${e.map(v=>esc(v.name)).join(', ')}</div>`}catch(e){}
  return ''}
const uq=a=>{const u=NS().uname||(x=>String(x).toLowerCase());return new Set(a.flatMap(r=>r.ps).map(p=>u(p.name))).size};
const hhmm=t=>pad(t.getHours())+':'+pad(t.getMinutes());
function drawSt(M){
  const el=root.querySelector('#tkSt');if(!el)return;
  el.textContent=busy?'Đang cập nhật…':!navigator.onLine?'Ngoại tuyến · đang dùng dữ liệu đã lưu trên máy'
    :st.at?'Đã cập nhật '+hhmm(new Date(st.at))+(st.gs==='err'?' · ⚠ không đọc được Google Sheet':'')+(st.api==='err'?' · ⚠ API chưa trả lịch tối':''):'Đang dùng dữ liệu đã lưu trên máy';
  const s=root.querySelector('#tkSrc');if(!s)return;
  if(!M||!M.tk){s.hidden=true;return}s.hidden=false;
  const g=M.ps.filter(x=>x.src==='gs').length,o=M.ps.length-g;
  s.innerHTML=`<h3>Nguồn dữ liệu</h3><div class="mut" style="line-height:1.7">Excel TKB: ${esc(M.tk.name||'đã nạp')} · tuần ${esc(M.tk.from)} – ${esc(M.tk.to)} · ${Object.keys(M.tk.rooms).length} phòng<br>Google Sheet: ${g} buổi phát sinh${st.gs==='ok'?' · vừa cập nhật':st.gs==='err'?' · lỗi, dùng bản đã lưu':''}<br>API lịch lớp: ${M.nApi} phòng có lịch${st.api==='err'?' · lỗi, dùng bản đã lưu':''}<br>Phát sinh nhập tay / đọc ảnh: ${o} buổi<br>Tự cập nhật mỗi 60 giây khi mở tab này, và ngay khi sửa bên Nhân sự.</div>`}
function draw(){
  const M=model(),sub=root.querySelector('#tkSub'),dEl=root.querySelector('#tkDays'),bEl=root.querySelector('#tkB'),L=root.querySelector('#tkList');
  root.querySelector('#tkMode').textContent=mode==='day'?'Cả tuần':'Theo ngày';
  if(!M||!M.tk){sub.textContent='Chưa nạp TKB';dEl.hidden=true;bEl.innerHTML='';
    L.innerHTML='<div class="empty">Chưa có thời khoá biểu.<br>Vào tab <b>Nhân sự</b> → <b>📅 Nạp TKB</b> (file Excel), tab này sẽ tự hiện lịch từng người.</div>';drawSt(M);return}
  const {tk,days,rows}=M;
  if(!days.some(d=>d.iso===sel))sel=(days.find(d=>d.iso===today)||days[0]).iso;
  sub.textContent='Tuần '+tk.from.slice(0,5)+' – '+tk.to.slice(0,5)+' · '+uq(rows)+' người';
  dEl.hidden=mode!=='day';
  const cl=chList(),cd=new Set(cl.map(x=>x.iso));
  dEl.innerHTML=days.map(d=>`<button type="button" class="${d.iso===sel?'on ':''}${d.iso===today?'td ':''}${d.l==='CN'?'cn ':''}${cd.has(d.iso)?'ch':''}" data-t="day" data-d="${d.iso}"><b>${esc(d.l)}</b><span>${esc(d.d.slice(0,2))}</span></button>`).join('');
  const bs=[...new Set(rows.flatMap(r=>r.ps.flatMap(p=>p.as.map(a=>a.b))).filter(Boolean))];if(fb&&!bs.includes(fb))fb='';
  bEl.innerHTML=['',...bs].map(b=>`<button type="button" class="tab${b===fb?' on':''}" data-t="fb" data-b="${esc(b)}">${esc(b)||'Tất cả'}</button>`).join('');
  const qq=pl(q).trim(),qs=sq(q);
  const fl=rows.filter(r=>(!fb||r.ps.some(p=>p.as.some(a=>a.b===fb)))&&(!qq||r.ps.some(p=>pl(p.name).includes(qq)||p.as.some(a=>pl(a.b).includes(qq)))||(qs&&r.rooms.some(z=>sq(z.r).includes(qs)))));
  let h=cl.length?`<div class="tkb"><span>🔔 ${cl.length} thay đổi mới · Google Sheet ${cl.filter(x=>x.src==='gs').length} · API ${cl.filter(x=>x.src==='api').length}</span><button type="button" class="btn s" data-t="seen">Đã xem</button></div>`:'';
  if(mode==='day'){
    const di=days.findIndex(d=>d.iso===sel),d=days[di],act=fl.filter(r=>r.rooms.some(z=>has(z,di))),aid=new Set(act.flatMap(r=>r.ps.map(p=>p.id))),idle=[...new Map(fl.flatMap(r=>r.ps).filter(p=>!aid.has(p.id)).map(p=>[NS().uname(p.name),p.name])).values()];
    h+=night(d.iso)+`<div class="hrh">${esc(d.l)} ${esc(d.d)}${d.iso===today?' · Hôm nay':''}<span>${uq(act)} người có lịch</span></div>`
      +(act.map(r=>card(M,r,[di])).join('')||'<div class="empty" style="margin:10px 0">Không có ai có lịch ngày này.</div>')
      +(idle.length?`<p class="mut">Không có lịch: ${idle.map(esc).join(', ')}</p>`:'');
  }else h+=fl.map(r=>card(M,r,days.map((_,i)=>i))).join('')||'<div class="empty" style="margin:10px 0">Không tìm thấy.</div>';
  L.innerHTML=h;drawSt(M);
}

/* ===== Cập nhật: Google Sheet + API (im lặng, không làm phiền khi đang gõ) ===== */
async function refresh(manual){
  const api=NS();if(!api||!api.syncGs||busy)return;
  busy=true;lastRef=Date.now();drawSt(null);
  try{
    if(navigator.onLine){
      st.gs=(await api.syncGs(true,true))?'ok':'err';
      const tk=api.tkb();
      if(tk){api.resetWeek();
        try{const m=await api.weekMap();
          if(m&&Object.keys(m).length){cache={key:tk.from+'|'+tk.to,map:m,at:Date.now()};try{localStorage.setItem(AK,JSON.stringify(cache))}catch(e){}st.api='ok'}
          else st.api='err'}
        catch(e){st.api='err'}}
      st.at=Date.now();try{detect()}catch(e){}
    }else{st.gs=st.api='off'}
  }finally{busy=false;if(!root.hidden)draw()}
  if(manual)toast(!navigator.onLine?'Đang ngoại tuyến, dùng dữ liệu đã lưu':st.gs==='err'||st.api==='err'?'Cập nhật xong, nhưng có nguồn bị lỗi (xem dòng trạng thái)':'Đã cập nhật lịch mới nhất');
}

root.innerHTML=`<div class="top"><div class="row"><div><h1>TKB nhân viên</h1><div class="sub" id="tkSub"></div></div><span class="sp"></span><button type="button" class="btn s" id="tkMode" data-t="mode"></button><button type="button" class="btn s p" data-t="ref" aria-label="Cập nhật ngay">🔄</button></div><div class="tkd" id="tkDays"></div></div>
<div id="tkSt" class="mut" style="padding:6px 14px 0"></div>
<div style="padding:0 14px"><input class="srch" id="tkQ" type="search" placeholder="Tìm tên, phòng (B5-101), toà" autocomplete="off" style="margin:8px 0;width:100%"><div class="hrf" id="tkB"></div></div>
<div id="tkList"></div><div class="sec" id="tkSrc" hidden></div>`;
root.addEventListener('input',e=>{if(e.target.id==='tkQ'){q=e.target.value;draw()}});
root.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;const k=b.dataset.t;
  if(k==='day'){sel=b.dataset.d;draw()}
  else if(k==='fb'){fb=b.dataset.b;draw()}
  else if(k==='mode'){mode=mode==='day'?'week':'day';draw();window.scrollTo(0,0)}
  else if(k==='seen'){if(chg){chg.items={};saveChg()}draw()}
  else if(k==='ref')refresh(true);
  else if(k==='cp'){const p=NS().people().find(x=>x.id===b.dataset.id);if(p)NS().cpImg(p)}
  else if(k==='img'){const p=NS().people().find(x=>x.id===b.dataset.id);if(p)NS().img(p)}});
addEventListener('ns-change',()=>{if(!root.hidden)draw()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!root.hidden)refresh()});
addEventListener('online',()=>{if(!root.hidden)refresh()});
addEventListener('offline',()=>{if(!root.hidden)draw()});
setInterval(()=>{if(!root.hidden&&!document.hidden&&Date.now()-lastRef>=60000)refresh()},5000);
window.TkbTab={open(){draw();if(Date.now()-lastRef>20000)refresh()}};
})();
