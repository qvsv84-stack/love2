/* ---- Tab "Ca đêm": chọn người trực ca tối theo ngày + thông báo LỊCH HỌC TỐI ---- */
(()=>{
const KEY='cd-ca',root=document.getElementById('cd');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const NS=()=>window.NhanSu;
const people=()=>NS()?NS().people():[];
function toast(t){document.querySelectorAll('.toast').forEach(x=>x.remove());const e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2400)}
let data={};try{const x=JSON.parse(ls(KEY));if(x&&x.d&&typeof x.d==='object')data=x.d}catch(e){}
function saveD(){try{localStorage.setItem(KEY,JSON.stringify({v:1,d:data}));return true}catch(e){toast('Máy không cho lưu ca đêm');return false}}
const pad=n=>String(n).padStart(2,'0');
const iso=(y,m,d)=>y+'-'+pad(m)+'-'+pad(d);
const WD=['CN','T2','T3','T4','T5','T6','T7'];
const dowOf=s=>new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10)).getDay();
const lab=s=>WD[dowOf(s)]+' '+s.slice(8,10)+'/'+s.slice(5,7);
const shift=(s,n)=>{const d=new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10)+n);return iso(d.getFullYear(),d.getMonth()+1,d.getDate())};
const T0=new Date(),today=iso(T0.getFullYear(),T0.getMonth()+1,T0.getDate());
let vy=T0.getFullYear(),vm=T0.getMonth()+1,nd=today,sel=new Set(),genId=0;
/* người trực ca đêm của một ngày: [{name,p}] (p = hồ sơ trong tab Nhân sự, null nếu đã bị xoá) */
function staffOf(s){return (data[s]||[]).map(e=>{const l=people(),p=l.find(x=>x.id===e.id)||l.find(x=>x.name===e.name)||null;return {name:p?p.name:e.name,p}})}
const wordsOf=n=>String(n).replace(/[()]/g,' ').replace(/\s+/g,' ').trim().split(' ');
function shorts(names){
  const cnt={};names.forEach(n=>{const w=wordsOf(n);if(w.length>1){const k=w[w.length-1];cnt[k]=(cnt[k]||0)+1}});
  const out={};names.forEach(n=>{const w=wordsOf(n);out[n]=cnt[w[w.length-1]]>1?w.slice(-2).join(' '):w[w.length-1]});return out}

async function build(s){
  const api=NS();if(!api)throw new Error('chưa nạp được tab Nhân sự');
  const ev=await api.eveningRooms(s),night=staffOf(s);
  /* tên có thể là "Hiếu_Ý", "Cô Hiếu + Cô Ý (choàng)", "Hiếu (choàng)": tách thành từng người, bỏ "cô" và ghi chú trong ngoặc */
  const kk=n=>n.normalize('NFC').toLowerCase(),uniq=a=>{const m=new Map();a.forEach(n=>{if(!m.has(kk(n)))m.set(kk(n),n)});return [...m.values()]};
  const pn=n=>uniq(String(n).replace(/\([^)]*\)/g,' ').split(/[+&,\/_;]|\s+và\s+/i).map(x=>x.replace(/^\s*(?:cô|chị)\s+/i,'').replace(/\s+/g,' ').trim()).filter(Boolean));
  const items=ev.rooms.map(room=>{
    const day=api.dayOwners(room);
    let ns=night.filter(n=>n.p&&api.covers(n.p,room));if(!ns.length)ns=night;
    return {room,dn:uniq(day.flatMap(p=>pn(p.name))),nn:uniq(ns.flatMap(n=>pn(n.name)))}
  }).filter(x=>!(x.dn.length&&x.nn.length&&x.nn.every(n=>x.dn.some(d=>kk(d)===kk(n)))));
  const allN=uniq(night.flatMap(n=>pn(n.name)));
  const sh=shorts(uniq([...items.flatMap(x=>x.dn),...allN]));
  const co=a=>a.map(n=>'cô '+sh[n]).join(' & ');
  const grp=new Map();
  items.forEach(x=>{const k=x.dn.map(kk).join('|');if(!grp.has(k))grp.set(k,{dn:x.dn,rs:[]});grp.get(k).rs.push(x.room)});
  const head='LỊCH HỌC TỐI '+lab(s);
  const lines=[...grp.values()].map(g=>g.dn.length?co(g.dn)+': '+g.rs.join(', '):'Chưa rõ cô trực ngày: '+g.rs.join(', '));
  const out=[head];
  if(lines.length){if(allN.length)out.push('Ca tối: '+co(allN));out.push('Các cô ca ngày nhớ để cửa lớp sẵn:','',...lines)}
  else out.push('Không có phòng nào cần hỗ trợ mở cửa.');
  const text=out.join('\n');
  const info=[ev.rooms.length+' phòng học tối'];
  if(!ev.apiOk)info.push('⚠ không tải được lịch lớp (API), chỉ dùng lịch phát sinh');
  if(!night.length)info.push('⚠ ngày này chưa chọn người ca đêm');
  return {text,info:info.join(' · ')};
}
async function gen(){
  const my=++genId,tx=root.querySelector('#cdTx'),inf=root.querySelector('#cdInf');if(!tx)return;
  tx.value='Đang lấy lịch lớp…';inf.textContent='';
  let r;try{r=await build(nd)}catch(e){r={text:'',info:'Lỗi: '+(e&&e.message||e)}}
  if(my!==genId)return;tx.value=r.text;inf.textContent=r.info}

function calHtml(){
  const n=new Date(vy,vm,0).getDate(),off=(new Date(vy,vm-1,1).getDay()+6)%7;
  let h=['T2','T3','T4','T5','T6','T7','CN'].map(w=>`<div class="w${w==='CN'?' cn':''}">${w}</div>`).join('')+'<div></div>'.repeat(off);
  const sh=shorts([...new Set(Array.from({length:n},(_,i)=>staffOf(iso(vy,vm,i+1))).flat().map(x=>x.name))]);
  for(let i=1;i<=n;i++){const s=iso(vy,vm,i),st=staffOf(s),cn=new Date(vy,vm-1,i).getDay()===0;
    h+=`<button type="button" class="dy${cn?' cn':''}${st.length?' v':''}${sel.has(s)?' sel':''}${s===today?' today':''}" data-c="day" data-s="${s}"><b>${i}</b>${st.map(x=>`<em>${esc(sh[x.name])}</em>`).join('')}</button>`}
  return `<div class="cal">${h}</div>`}
function drawCal(){
  root.querySelector('#cdCal').innerHTML=calHtml();
  root.querySelector('#cdMon').textContent='T'+vm+'/'+vy;
  const k=sel.size,b=root.querySelector('[data-c="assign"]');
  root.querySelector('#cdSel').textContent=k?'Đã chọn '+k+' ngày':'Chạm vào ngày để chọn (được nhiều ngày)';
  b.disabled=!k;b.textContent=k?'👤 Chọn người ca đêm ('+k+' ngày)':'👤 Chọn người ca đêm'}
function render(g){
  root.innerHTML=`<div class="top"><div class="row"><div><h1>Ca đêm</h1><div class="sub">Ca tối 17h–21h · tối đa 2 người</div></div><span class="sp"></span><button type="button" class="btn s" data-c="prev" aria-label="Tháng trước">‹</button><b id="cdMon"></b><button type="button" class="btn s" data-c="next" aria-label="Tháng sau">›</button></div></div>
  <div class="sec"><div id="cdCal"></div>
   <div class="row" style="margin-top:10px;flex-wrap:wrap"><span class="mut sp" id="cdSel"></span><button type="button" class="btn s" data-c="all">Cả tháng</button><button type="button" class="btn s" data-c="none">Bỏ chọn</button></div>
   <button type="button" class="btn p" data-c="assign" style="width:100%;margin-top:8px"></button></div>
  <div class="sec"><h3>Thông báo lịch học tối</h3>
   <div class="row"><button type="button" class="btn" data-c="dprev" aria-label="Ngày trước">‹</button><input class="in" type="date" id="cdDate" value="${nd}"><button type="button" class="btn" data-c="dnext" aria-label="Ngày sau">›</button></div>
   <textarea class="in" id="cdTx" rows="8" style="margin-top:8px" aria-label="Nội dung thông báo"></textarea>
   <div class="mut" id="cdInf" style="margin:6px 0"></div>
   <div class="row" style="flex-wrap:wrap"><button type="button" class="btn p" data-c="copy">Chép</button><button type="button" class="btn" data-c="share">Chia sẻ</button><button type="button" class="btn" data-c="regen">🔄 Cập nhật lịch</button></div></div>`;
  drawCal();if(g)gen()}

function openAssign(){
  const days=[...sel].sort(),ids=days.map(s=>(staffOf(s).map(x=>x.p&&x.p.id).filter(Boolean)).join(','));
  let pick=ids.every(v=>v===ids[0])&&ids[0]?ids[0].split(','):[],fq='';
  const m=document.createElement('div');m.className='modal';m.id='cdM';document.body.appendChild(m);
  const close=()=>m.remove();
  const lst=()=>people().slice().sort((a,b)=>wordsOf(a.name).slice(-1)[0].localeCompare(wordsOf(b.name).slice(-1)[0],'vi')||a.name.localeCompare(b.name,'vi'))
    .filter(p=>!fq||p.name.toLowerCase().includes(fq.toLowerCase()));
  const drawL=()=>{m.querySelector('#cdL').innerHTML=lst().map(p=>`<button type="button" class="btn pk${pick.includes(p.id)?' p':''}" data-id="${esc(p.id)}">${pick.includes(p.id)?'✓ ':''}${esc(p.name)}</button>`).join('')||'<p class="mut">Không có nhân viên nào. Hãy thêm ở tab Nhân sự.</p>';
    m.querySelector('#cdN').textContent='Đã chọn '+pick.length+'/2'};
  m.innerHTML=`<div style="max-height:88vh;overflow-y:auto"><div class="row"><b class="sp">Ca đêm: ${days.length>3?days.length+' ngày':days.map(lab).join(', ')}</b><button type="button" class="btn s" data-m="x">Đóng</button></div>
   <input class="in" id="cdQ" type="search" placeholder="Tìm tên nhân viên" style="margin:10px 0" autocomplete="off">
   <div class="mut" id="cdN" style="margin-bottom:6px"></div><div id="cdL"></div>
   <div class="row" style="margin-top:6px"><button type="button" class="btn sp" data-m="x">Huỷ</button><button type="button" class="btn p sp" data-m="ok">Lưu</button></div>
   <div class="mut" style="margin-top:6px">Lưu khi chưa chọn ai = xoá ca đêm của các ngày đã chọn.</div></div>`;
  drawL();
  m.addEventListener('input',e=>{if(e.target.id==='cdQ'){fq=e.target.value;drawL()}});
  m.addEventListener('click',e=>{
    if(e.target===m)return close();
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.id){const i=pick.indexOf(b.dataset.id);if(i>=0)pick.splice(i,1);else if(pick.length>=2)return toast('Tối đa 2 người mỗi ca đêm');else pick.push(b.dataset.id);drawL()}
    else if(b.dataset.m==='x')close();
    else if(b.dataset.m==='ok'){
      const l=people(),es=pick.map(id=>{const p=l.find(x=>x.id===id);return p?{id:p.id,name:p.name}:null}).filter(Boolean);
      days.forEach(s=>{if(es.length)data[s]=es.map(x=>({...x}));else delete data[s]});
      const ok=saveD();close();sel.clear();drawCal();if(days.includes(nd))gen();
      if(ok)toast(es.length?'Đã lưu ca đêm cho '+days.length+' ngày':'Đã xoá ca đêm')}});
}
root.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const k=b.dataset.c;
  if(k==='day'){const s=b.dataset.s;sel.has(s)?sel.delete(s):sel.add(s);drawCal()}
  else if(k==='prev'||k==='next'){vm+=k==='next'?1:-1;if(vm<1){vm=12;vy--}if(vm>12){vm=1;vy++}sel.clear();drawCal()}
  else if(k==='all'){for(let i=1,n=new Date(vy,vm,0).getDate();i<=n;i++)sel.add(iso(vy,vm,i));drawCal()}
  else if(k==='none'){sel.clear();drawCal()}
  else if(k==='assign'){if(sel.size)openAssign()}
  else if(k==='dprev'||k==='dnext'){nd=shift(nd,k==='dnext'?1:-1);root.querySelector('#cdDate').value=nd;gen()}
  else if(k==='regen'){if(NS())NS().refreshEvening();gen()}
  else if(k==='copy'){const t=root.querySelector('#cdTx').value;
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).catch(()=>{const x=root.querySelector('#cdTx');x.select();x.setSelectionRange(0,t.length);return document.execCommand('copy')?0:Promise.reject()}).then(()=>toast('Đã chép thông báo'),()=>toast('Nhấn giữ vào ô thông báo để chép'))}
  else if(k==='share'){const t=root.querySelector('#cdTx').value;
    if(navigator.share)navigator.share({text:t}).catch(()=>{});else toast('Máy không hỗ trợ chia sẻ, hãy bấm Chép')}});
root.addEventListener('change',e=>{if(e.target.id==='cdDate'&&/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)){nd=e.target.value;gen()}});
document.getElementById('nv-cd').addEventListener('click',()=>render(true));
new MutationObserver(()=>{const t=root.querySelector('#cdTx');if(!root.hidden&&t&&!t.value)gen()}).observe(root,{attributes:true,attributeFilter:['hidden']});
render(false);
})();
