/* ---- Tab "Nhân sự" ---- */
(()=>{
const KEY='ns-hr',root=document.getElementById('hr'),ed=document.getElementById('hrEd'),file=document.getElementById('hrFile');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const low=s=>String(s??'').normalize('NFC').toLowerCase();
const plain=s=>low(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const squash=s=>plain(s).replace(/[^a-z0-9]/g,'');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const chg=()=>{try{dispatchEvent(new Event('ns-change'))}catch(e){}};
function source(){return JSON.parse(JSON.stringify(NHANVIEN))}
function stored(){try{const x=JSON.parse(ls(KEY));if(x&&Array.isArray(x.list))return x.list}catch(e){}return null}
let list=stored()||source(),q='',fb='',draft=null;
/* tên so sánh: bỏ ghi chú trong ngoặc, thường hoá — "Đàm Thị Nga ( choàng )" và "Đàm Thị Nga" tính là 1 người */
const uname=n=>low(String(n).replace(/\([^)]*\)/g,' ').replace(/[()]/g,' ').replace(/\s+/g,' ').trim());
const gv=n=>String(n).trim().split(/\s+/).pop();
/* sửa dữ liệu cũ: "( Hồ Thị Yến" + "Trần Thị Hiên )" là 2 người làm chung 1 khu vực, gộp vào đúng người */
function fixBroken(l){let ch=false;
  for(let i=l.length-1;i>=0;i--){const p=l[i];if(!/^\s*\(|\)\s*$/.test(p.name)||/\(.*\)/.test(p.name))continue;
    const nm=String(p.name).replace(/[()]/g,' ').replace(/\s+/g,' ').trim(),o=l.find(x=>x!==p&&low(x.name)===low(nm));
    if(o){p.as.forEach(a=>{if(!o.as.some(z=>z.b===a.b&&z.f===a.f&&z.r===a.r))o.as.push({...a})});l.splice(i,1)}else p.name=nm;
    ch=true}
  return ch}
if(fixBroken(list))save();
function save(){try{localStorage.setItem(KEY,JSON.stringify({v:1,list}));chg();return true}catch(e){toast('Máy không cho lưu, hãy bấm Sao lưu');return false}}
function toast(t){document.querySelectorAll('.toast').forEach(x=>x.remove());const e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2400)}
const prefix=b=>String(b).split(/\s*\+\s*/)[0].split('.')[0].trim();
function rooms(a){
  const out=[],pre=prefix(a.b),full=n=>pre?pre+'-'+n:n;
  String(a.r||'').replace(/(\d)\s*(?:-|–|→|đến)\s*(?=\d)/g,'$1-').split(/[,;\n]+/).forEach(part=>{
    part=part.trim();if(!part)return;
    const words=/^([A-Za-z0-9.\-–]+\s+)+[A-Za-z0-9.\-–]+$/.test(part)&&part.split(/\s+/).every(w=>/\d{3}/.test(w))?part.split(/\s+/):[part];
    words.forEach(t=>{
      let m=/^(\d{3,4})-(\d{3,4})$/.exec(t),p=null;
      if(!m){const k=/^([A-Za-z][A-Za-z0-9.]*)[-.](\d{3,4})-(\d{3,4})$/.exec(t);if(k){p=k[1].toUpperCase();m=[t,k[2],k[3]]}}
      if(m&&+m[2]>=+m[1]&&+m[2]-+m[1]<100){for(let i=+m[1];i<=+m[2];i++){const n=String(i).padStart(m[1].length,'0');out.push(p?p+'-'+n:full(n))}}
      else if(/^\d{3,4}$/.test(t))out.push(full(t));
      else out.push(/\d/.test(t)?t.toUpperCase():t);
    });
  });
  return [...new Set(out)];
}
const floorsOf=f=>(plain(f).match(/tret|\d+/g)||[]).map(x=>x==='tret'?0:+x);
const floorText=f=>!String(f).trim()?'Toàn khu vực':/^[\d\s,+\-–và]+$/.test(f)?'Tầng '+f:/^trệt$/i.test(f.trim())?'Tầng trệt':f;
function guess(text){
  const m=/^\s*([a-z]\d?)\s*[-. ]\s*(\d{3,4})\s*$/i.exec(text);if(!m)return null;
  const pre=m[1].toUpperCase(),num=m[2],code=pre+'-'+num,fl=num.length===4?+num.slice(0,2):+num[0];
  let zone='';
  (ls('zonesText')||'').split('\n').forEach(l=>{const z=/^\s*([^:=]+?)\s*[:=](.*)$/.exec(l);if(z&&z[2].toUpperCase().split(/[\s,;]+/).includes(code))zone=z[1].toUpperCase()});
  if(!zone&&pre==='B4'){const n=+num.slice(-2);if(n>=1&&n<=10)zone='B4.1';else if(n>=11&&n<=20)zone='B4.2'}
  const ok=a=>(zone?a.b.toUpperCase()===zone:prefix(a.b).toUpperCase()===pre)&&(!String(a.f).trim()||floorsOf(a.f).includes(fl));
  return {code,fl,ok};
}
function search(){
  const text=q.trim();if(!text)return {items:list.map(p=>({p}))};
  const sq=squash(text),isRoom=/\d{3}/.test(sq)&&!/^[0+]\d*$/.test(text.replace(/[\s.]/g,''));
  const roomHit=r=>isRoom&&squash(r).includes(sq);
  const run=norm=>{const n=norm(text);return list.filter(p=>(' '+norm(p.name)).includes(' '+n)||p.as.some(a=>norm(a.b).includes(n)||rooms(a).some(r=>roomHit(r)||norm(r).includes(n)))||(/^[\d\s.+]{4,}$/.test(text)&&p.phone.replace(/\D/g,'').includes(text.replace(/\D/g,''))))};
  let r=run(low);if(!r.length)r=run(plain);
  if(!r.length&&isRoom)r=list.filter(p=>p.as.some(a=>rooms(a).some(roomHit)));
  if(r.length)return {items:r.map(p=>{const o=isRoom?p.as.filter(a=>rooms(a).some(roomHit)):[];return o.length?{p,only:o}:{p}}),hit:x=>roomHit(x)||(sq.length>1&&squash(x)===sq)};
  const g=guess(text);
  if(g){const items=list.filter(p=>p.as.some(g.ok)).map(p=>({p,only:p.as.filter(g.ok)}));
    if(items.length)return {items,note:`Chưa ai được gán phòng ${g.code}. Gợi ý theo ${g.fl?'tầng '+g.fl:'tầng trệt'}:`}}
  return {items:[]};
}
const tel=s=>String(s).replace(/[^\d+]/g,'');
const zalo=s=>tel(s).replace(/^\+?84/,'0').replace(/\+/g,'');
function areaHtml(a,hit){const rs=rooms(a);
  return `<div class="hra"><span class="hrb">${esc(a.b)||'Chưa có toà'}</span><span>${esc(floorText(a.f))}</span></div>`
    +(rs.length?`<div class="hrr">${rs.map(r=>`<i${hit&&hit(r)?' class="hit"':''}>${esc(r)}</i>`).join('')}</div>`:`<div class="mut" style="margin-top:4px">Chưa nhập phòng học</div>`)}
function phoneHtml(p){const t=tel(p.phone);
  return `<div class="hrp">`+(t?`<b>📞 ${esc(p.phone)}</b><button class="btn s" data-h="copy" data-id="${p.id}">Chép</button><a class="btn s p" href="tel:${esc(t)}">Gọi SIM</a><a class="btn s zl" href="https://zalo.me/${esc(zalo(p.phone))}" target="_blank" rel="noopener">Zalo</a>`
    :`<span class="mut" style="flex:1">Chưa có số điện thoại</span><button class="btn s" data-h="edit" data-id="${p.id}">＋ Thêm SĐT</button>`)+`</div>`}
function card(p,as,hit){
  return `<div class="hrc"><div class="row"><div class="nm">${esc(p.name)}</div>${canImg(p)?`<button class="btn s" data-h="img" data-id="${p.id}">🖼 Ảnh TKB</button>`:''}${canImg(p)&&canCopy()?`<button class="btn s" data-h="cpimg" data-id="${p.id}">📋 Chép ảnh</button>`:''}<button class="btn s" data-h="edit" data-id="${p.id}">✏️ Sửa</button></div>`
    +as.map(a=>areaHtml(a,hit)).join('')+phoneHtml(p)+`</div>`}
/* nhiều người làm chung 1 khu vực: gộp thành 1 thẻ, tiêu đề "A và B", khu vực hiện 1 lần */
function cardShared(u,hit){
  const n=u.ps.map(p=>p.name),title=n.slice(0,-1).join(', ')+' và '+n[n.length-1];
  return `<div class="hrc"><div class="nm">${esc(title)}</div>`+u.as.map(a=>areaHtml(a,hit)).join('')
    +u.ps.map(p=>{const t=tel(p.phone);
      return `<div class="hrp"><b style="flex-basis:100%;white-space:normal">${esc(p.name)}${t?' · 📞 '+esc(p.phone):''}</b>`
        +(t?`<button class="btn s" data-h="copy" data-id="${p.id}">Chép</button><a class="btn s p" href="tel:${esc(t)}">Gọi SIM</a><a class="btn s zl" href="https://zalo.me/${esc(zalo(p.phone))}" target="_blank" rel="noopener">Zalo</a>`:`<button class="btn s" data-h="edit" data-id="${p.id}">＋ SĐT</button>`)
        +`<button class="btn s" data-h="edit" data-id="${p.id}">✏️ Sửa</button>`+(canImg(p)?`<button class="btn s" data-h="img" data-id="${p.id}">🖼 Ảnh</button>`:'')+(canImg(p)&&canCopy()?`<button class="btn s" data-h="cpimg" data-id="${p.id}">📋 Chép</button>`:'')+`</div>`}).join('')+`</div>`}
const akey=a=>(String(a.f).trim()||String(a.r).trim())?[a.b,String(a.f).trim(),String(a.r).trim()].join('|'):'';
function units(items){ /* khu vực có từ 2 người trở lên (tính trên cả danh sách) -> 1 thẻ chung */
  const by=new Map();
  list.forEach(p=>p.as.forEach(a=>{const k=akey(a);if(!k)return;if(!by.has(k))by.set(k,{as:[a],ps:[]});const u=by.get(k);if(!u.ps.some(x=>uname(x.name)===uname(p.name)))u.ps.push(p)}));
  const out=[],used=new Set();
  items.forEach(({p,only})=>{const all=only||p.as,as=[];
    all.forEach(a=>{const k=akey(a),u=by.get(k);if(u&&u.ps.length>1){if(!used.has(k)){used.add(k);out.push(u)}}else as.push(a)});
    if(as.length||!all.length)out.push({ps:[p],as})});
  return out}
const buildings=()=>[...new Set(list.flatMap(p=>p.as.map(a=>a.b)).filter(Boolean))];
function drawList(){
  const res=search(),inB=a=>!fb||a.b===fb;let h='';
  const items=res.items.filter(({p})=>!fb||p.as.some(inB));
  if(res.note&&items.length)h+=`<p class="mut">${esc(res.note)}</p>`;
  if(!items.length)h=`<div class="empty" style="margin:20px 0">${list.length?'Không tìm thấy. Thử gõ tên, toà hoặc mã phòng (vd: B5-101).':'Chưa có nhân viên nào.'}</div>`;
  else{const us=units(items);
    if(q.trim())h+=`<p class="mut">${items.length} kết quả</p>`+us.map(u=>u.ps.length>1?cardShared(u,res.hit):card(u.ps[0],u.as,res.hit)).join('');
    else (fb?[fb]:[...buildings(),'']).forEach(b=>{
      const g=us.filter(u=>b?u.as.some(a=>a.b===b):!u.as.some(a=>a.b));if(!g.length)return;
      const fl=u=>{const f=u.as.filter(a=>a.b===b).flatMap(a=>floorsOf(a.f));return f.length?Math.min(...f):99};
      const ot=g.filter(u=>u.ps.length<2);g.filter(u=>u.ps.length>1).forEach(sh=>{let i=ot.findIndex(u=>fl(u)>fl(sh));if(i<0)i=ot.length;ot.splice(i,0,sh)});
      const n=new Set(g.flatMap(u=>u.ps.map(p=>uname(p.name)))).size;
      h+=`<div class="hrh">${esc(b)||'Chưa phân toà'}<span>${n} người</span></div>`+ot.map(u=>u.ps.length>1?cardShared(u):card(u.ps[0],u.as.filter(a=>a.b===b))).join('')})}
  root.querySelector('#hrList').innerHTML=h;
}
function render(){
  const bs=buildings();if(fb&&!bs.includes(fb))fb='';
  const np=list.filter(p=>tel(p.phone)).length;
  root.innerHTML=`<div class="top"><div class="row"><div><h1>Nhân sự</h1><div class="sub">${new Set(list.map(p=>uname(p.name))).size} người · ${bs.length} khu · ${np} có SĐT</div></div><span class="sp"></span><button class="btn s" data-h="backup">Sao lưu</button><button class="btn s" data-h="restore">Khôi phục</button></div>
   <div class="hrbar"><button class="btn s p" data-h="tkb">📅 Nạp TKB</button><button class="btn s" data-h="imgall"${tkb?'':' disabled'}>🖼 Xuất ảnh</button><button class="btn s" data-h="ps">➕ Phát sinh${ps.length?' ('+ps.length+')':''}</button></div>
   <div class="mut" style="margin-top:6px">${tkb?`TKB tuần ${esc(tkb.from)} – ${esc(tkb.to)} · ${Object.keys(tkb.rooms).length} phòng`:'Chưa nạp thời khoá biểu — nạp file Excel để xuất ảnh'}</div>
   <input class="srch" id="hrQ" type="search" placeholder="Tìm tên, phòng (B5-101), toà, SĐT" value="${esc(q)}">
   <div class="hrf">${['',...bs].map(b=>`<button class="tab${b===fb?' on':''}" data-h="fb" data-b="${esc(b)}">${esc(b)||'Tất cả'}</button>`).join('')}</div></div>
   <div id="hrList"></div><button class="btn p fab" data-h="add">＋ Thêm nhân viên</button>`;
  drawList();
}
function open(p){
  draft=p?JSON.parse(JSON.stringify(p)):{id:uid(),name:'',phone:'',as:[{b:fb,f:'',r:''}]};
  draft.isNew=!p;if(!draft.as.length)draft.as.push({b:'',f:'',r:''});
  draft.snap=JSON.stringify([draft.name,draft.phone,draft.as]);
  drawEd();ed.classList.remove('out');ed.hidden=false;ed.scrollTop=0;
}
function drawEd(){
  const d=draft;
  ed.innerHTML=`<div class="hd row"><button class="btn s" data-x="cancel">Huỷ</button><b class="sp" style="text-align:center">${d.isNew?'Thêm nhân viên':'Sửa nhân viên'}</b><button class="btn s p" data-x="save">Lưu</button></div>
  <div class="sec"><label>Tên nhân viên</label><input class="in" data-k="name" value="${esc(d.name)}" autocomplete="off">
  <label style="margin-top:10px">Số điện thoại</label><input class="in" data-k="phone" type="tel" inputmode="tel" value="${esc(d.phone)}" autocomplete="off"></div>
  ${d.as.map((a,i)=>`<div class="sec"><div class="row"><h3 class="sp" style="margin:0">Khu vực ${i+1}</h3>${d.as.length>1?`<button class="btn s d" data-x="dela" data-i="${i}">Bỏ</button>`:''}</div>
   <div class="g2" style="margin-top:8px"><div><label>Toà nhà</label><input class="in" data-a="b" data-i="${i}" list="hrB" value="${esc(a.b)}"></div><div><label>Tầng</label><input class="in" data-a="f" data-i="${i}" value="${esc(a.f)}" placeholder="vd: Trệt, 1, 2"></div></div>
   <label style="margin-top:10px">Phòng học phụ trách</label><textarea class="in" rows="3" data-a="r" data-i="${i}" placeholder="vd: 101, 102, 201-205">${esc(a.r)}</textarea>
   <div class="mut" data-pv="${i}"></div>
   <label style="margin-top:10px">Làm chung với (tuỳ chọn)</label><select class="in" data-a="co" data-i="${i}"><option value="">Làm một mình</option>${list.filter(o=>o.id!==d.id).slice().sort((x,y)=>x.name.localeCompare(y.name,'vi')).map(o=>`<option value="${esc(o.id)}"${a.co===o.id?' selected':''}>${esc(o.name)}</option>`).join('')}</select></div>`).join('')}
  <datalist id="hrB">${buildings().map(b=>`<option value="${esc(b)}">`).join('')}</datalist>
  <div style="margin:10px 14px;display:grid;gap:8px"><button class="btn" data-x="adda">＋ Thêm khu vực khác</button>${d.isNew?'':'<button class="btn d" data-x="del">Xoá nhân viên này</button>'}</div><div style="height:40px"></div>`;
  d.as.forEach((a,i)=>preview(i));
}
function preview(i){const r=rooms(draft.as[i]);ed.querySelector(`[data-pv="${i}"]`).textContent=r.length?`${r.length} phòng: ${r.join(', ')}`:'Cách nhau bằng dấu phẩy; dùng 201-205 để nhập cả dãy.'}
function close(){ed.hidden=true;draft=null}
ed.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.k)draft[t.dataset.k]=t.value;
  else if(t.dataset.a){const i=+t.dataset.i;draft.as[i][t.dataset.a]=t.value;preview(i)}});
ed.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b)return;const k=b.dataset.x;
  if(k==='cancel'){if(JSON.stringify([draft.name,draft.phone,draft.as])===draft.snap||confirm('Bỏ các thay đổi chưa lưu?'))close()}
  else if(k==='adda'){draft.as.push({b:'',f:'',r:''});drawEd()}
  else if(k==='dela'){draft.as.splice(+b.dataset.i,1);drawEd()}
  else if(k==='del'){if(!confirm('Xoá '+draft.name+'?'))return;list=list.filter(p=>p.id!==draft.id);save();close();render()}
  else if(k==='save'){const name=draft.name.trim();if(!name)return toast('Hãy nhập tên nhân viên');
    const p={id:draft.id,name,phone:draft.phone.trim(),as:draft.as.map(a=>({b:a.b.trim(),f:a.f.trim(),r:a.r.trim()})).filter(a=>a.b||a.f||a.r)};
    const i=list.findIndex(x=>x.id===p.id);if(i<0)list.push(p);else list[i]=p;
    draft.as.forEach(a=>{if(!a.co)return;const o=list.find(x=>x.id===a.co),n={b:a.b.trim(),f:a.f.trim(),r:a.r.trim()};
      if(o&&(n.b||n.f||n.r)&&!o.as.some(z=>z.b===n.b&&z.f===n.f&&z.r===n.r))o.as.push(n)});
    const ok=save();close();render();if(ok)toast('Đã lưu '+name)}});
const PKEY='ns-ps',psEl=document.getElementById('hrPs');
let ps=[];try{const x=JSON.parse(ls(PKEY));if(Array.isArray(x))ps=x}catch(e){}
function savePs(){try{localStorage.setItem(PKEY,JSON.stringify(ps))}catch(e){toast('Máy không cho lưu lịch phát sinh')}chg()}
const CA=['Sáng','Chiều','Tối'];
const dm=x=>String(x.d).padStart(2,'0')+'/'+String(x.m).padStart(2,'0');
const wd=x=>{const n=new Date(x.y,x.m-1,x.d).getDay();return n?'T'+(n+1):'CN'};
const hm=(h,m)=>String(h).padStart(2,'0')+':'+(m||'00');
function parsePs(line){
  let t=plain(line).replace(/[\u2010-\u2015\u2212]/g,'-').replace(/\s+/g,' ').trim();
  const hours=[];
  t=t.replace(/(\d{1,2}) ?[:hg] ?(\d{2})? ?(?:-|den) ?(\d{1,2}) ?[:hg] ?(\d{2})?/g,(_,a,b,c,d)=>{hours.push(hm(a,b),hm(c,d));return ' '});
  const D=/(\d{1,2}) ?\/ ?(\d{1,2})(?: ?\/ ?(\d{4}|\d{2}))?/.exec(t);
  if(!D)return {err:'thiếu ngày (vd: 8/12)'};
  const head=t.slice(0,D.index).replace(/ngay/g,'').replace(/[^a-z0-9]/g,'');
  const H=/^(sang|chieu|toi|s|c)?(?:(?:thu|t)([2-7]))?$|^(sang|chieu|toi|s|c)([2-7])?$/.exec(head);
  if(!head||!H)return {err:'đầu dòng phải là ST5 (sáng), CT5 (chiều), TOI5 (tối) hoặc T5 (cả ngày); chỉ từ thứ 2 đến thứ 7'};
  const buoi=H[1]||H[3],cas=buoi?[buoi[0]==='s'?0:buoi[0]==='c'?1:2]:[0,1],d=+D[1],m=+D[2];
  let y=D[3]?(+D[3]<100?2000+ +D[3]:+D[3]):0;
  if(!y){const now=new Date();y=tkb?+tkb.from.slice(-4):now.getFullYear();
    const ref=tkb?+tkb.from.slice(3,5):now.getMonth()+1;if(ref-m>6)y++;else if(m-ref>6)y--}
  const dt=new Date(y,m-1,d);if(dt.getMonth()!==m-1||dt.getDate()!==d)return {err:'ngày '+d+'/'+m+' không tồn tại'};
  const rest=t.slice(D.index+D[0].length),found=[];let pre='';
  const left=rest.replace(/([a-z]\d?) ?[-. ] ?(\d{3,4})(?!\d)|([a-z]\d)(\d{3})(?!\d)|(\d{3,4})(?!\d)/g,(all,a,b,c,e,f)=>{
    if(a||c){pre=(a||c).toUpperCase();found.push(pre+'-'+(b||e))}else if(pre)found.push(pre+'-'+f);else return all;return ' '});
  if(!found.length||/\d/.test(left))return {err:'chưa đọc được phòng (vd: B4-001)'};
  const thu=H[2]||H[4],want=thu?'T'+thu:'',real=wd({d,m,y});
  if(real==='CN')return {err:d+'/'+m+' là chủ nhật — lịch phát sinh chỉ từ thứ 2 đến thứ 7'};
  const warn=want&&want!==real?`${dm({d,m})} là ${real}, không phải ${want} — đã lấy theo ngày`:'';
  return {items:found.flatMap(room=>cas.map(ca=>({ca,d,m,y,room,s:hours[0]||'',e:hours[1]||''}))),warn};
}
function owners(x){
  const w=x.who&&list.find(p=>p.id===x.who);if(w)return {ps:[w],how:'chọn tay'};
  let r=list.filter(p=>p.as.some(a=>rooms(a).includes(x.room)));if(r.length)return {ps:r,how:'đang phụ trách phòng'};
  const g=guess(x.room);if(g){r=list.filter(p=>p.as.some(g.ok));
    if(!r.length){const pre=x.room.split('-')[0];r=list.filter(p=>p.as.some(a=>prefix(a.b).toUpperCase()===pre&&floorsOf(a.f).includes(g.fl)))}
    if(r.length===1)return {ps:r,how:'gợi ý theo toà + tầng'}}
  return {ps:[],how:''};
}
const inWeek=x=>!!tkb&&tkb.days.some(d=>d.d===dm(x))&&(String(x.y)===tkb.from.slice(-4)||String(x.y)===tkb.to.slice(-4));
const extraOf=p=>ps.filter(x=>x.ca<2&&inWeek(x)&&owners(x).ps.some(o=>o.id===p.id));

/* ===== Lịch phát sinh từ Google Sheet (ghi rõ từng phòng, không viết tắt) ===== */
const GS_ID='1oCAxPegFUCRXXWEeOsRaEX6VGScy5UXfjO78bGn-Zl4';
function csvRows(t){const R=[];let r=[],c='',q=false;
  for(let i=0;i<t.length;i++){const ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}
    else if(ch==='"')q=true;
    else if(ch===','||ch==='\t'){r.push(c);c=''}
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);R.push(r);r=[];c=''}
    else c+=ch}
  if(c!==''||r.length){r.push(c);R.push(r)}return R}
function gsDate(txt,i){ /* ô ngày có thể là m/d/yy (kiểu Mỹ) hoặc d/m/yy: chọn cách khớp đúng thứ của cột */
  const m=/(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{2,4})/.exec(txt||'');if(!m)return null;
  const a=+m[1],b=+m[2];let y=+m[3];if(y<100)y+=2000;
  const want=(i+1)%7; /* cột 0 = thứ 2 -> getDay()=1 ... cột 6 = CN -> 0 */
  for(const [mo,d] of [[a,b],[b,a]]){const dt=new Date(y,mo-1,d);
    if(dt.getMonth()===mo-1&&dt.getDate()===d&&dt.getDay()===want)return {d,m:mo,y}}
  return null}
function parseGs(text){
  const R=csvRows(text);
  const hi=R.findIndex(r=>plain(r[0]||'').trim()==='ngay');
  if(hi<0)return {err:'không thấy dòng "Ngày" trong bảng'};
  const days=[];for(let i=0;i<7;i++){const dd=gsDate(R[hi][i+1],i);days.push(dd)}
  if(!days.some(Boolean))return {err:'không đọc được ngày ở dòng "Ngày"'};
  const items=[];let skipCN=0,bad=[];
  for(const r of R.slice(hi+1)){
    const k=plain(r[0]||'').trim();const ca=k==='sang'?0:k==='chieu'?1:k==='toi'?2:-1;if(ca<0)continue;
    for(let i=0;i<7;i++){const cell=(r[i+1]||'').trim();if(!cell)continue;
      const dd=days[i];if(!dd){bad.push(cell);continue}
      for(const part of cell.split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean)){
        const m=/^([A-Za-z]\d?)\s*[-. ]?\s*(\d{3,4})$/.exec(part);
        if(!m){bad.push(part);continue}
        if(i===6){skipCN++;continue}
        items.push({ca,d:dd.d,m:dd.m,y:dd.y,room:m[1].toUpperCase()+'-'+m[2],s:'',e:''})}}}
  return {items,skipCN,bad}}
function applyGs(res){
  const key=x=>[x.room,x.ca,x.d,x.m,x.y].join('|');
  const oldGs=new Map(ps.filter(x=>x.src==='gs').map(x=>[key(x),x]));
  const manual=new Set(ps.filter(x=>x.src!=='gs').map(key));
  ps=ps.filter(x=>x.src!=='gs');let n=0;const seen=new Set();
  for(const x of res.items){const k=key(x);if(seen.has(k)||manual.has(k))continue;seen.add(k);
    const o=oldGs.get(k);ps.push({id:o?o.id:uid(),who:o?o.who:'',src:'gs',...x});if(!o)n++}
  savePs();return {n,total:seen.size,removed:[...oldGs.keys()].filter(k=>!seen.has(k)).length}}
async function fetchGs(){
  const urls=[`https://docs.google.com/spreadsheets/d/${GS_ID}/export?format=csv`,`https://docs.google.com/spreadsheets/d/${GS_ID}/gviz/tq?tqx=out:csv`];
  let last='';
  for(const u of urls){try{const r=await fetch(u+(u.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'});
      if(!r.ok){last='HTTP '+r.status;continue}
      const t=await r.text();if(/^\s*<(!doctype|html)/i.test(t)){last='cần đăng nhập';continue}return t}
    catch(e){last='không kết nối được'}}
  throw new Error(last||'lỗi không rõ')}
async function syncGs(silent,quiet){
  try{const t=await fetchGs(),res=parseGs(t);
    if(res.err)throw new Error(res.err);
    const a=applyGs(res);
    if(!quiet&&(!silent||a.n||a.removed))toast(`Google Sheet: ${a.total} buổi phát sinh`+(a.n?`, mới ${a.n}`:'')+(a.removed?`, bỏ ${a.removed} buổi đã xoá`:'')+(res.skipCN?` · bỏ ${res.skipCN} phòng chủ nhật`:'')+(res.bad.length?` · ${res.bad.length} ô chưa đọc được`:''));
    return true}
  catch(e){if(!quiet)toast('Không đọc được Google Sheet ('+(e&&e.message||e)+') — dùng lịch phát sinh đã lưu');return false}}
const PH='ST3-8/12-B4-001\nCT5-10/12-B5-101, 102\nT6-11/12-B4-002';
function drawPs(text){
  const sorted=[...ps].sort((a,b)=>a.y-b.y||a.m-b.m||a.d-b.d||a.ca-b.ca||a.room.localeCompare(b.room));
  psEl.innerHTML=`<div class="hd row"><button class="btn s" data-s="close">Đóng</button><b class="sp" style="text-align:center">Lịch phát sinh</b></div>
  <div class="sec"><button class="btn p" data-s="gs" style="width:100%;margin-bottom:8px">🔄 Lấy lịch từ Google Sheet</button><button class="btn p" data-s="paste" style="width:100%;margin-bottom:8px">📋 Dán lịch vừa chép</button><button class="btn p" data-s="img" style="width:100%;margin-bottom:10px">📷 Đọc lịch học tối từ ảnh</button><label>Hoặc gõ tay, mỗi dòng một lịch</label><textarea class="in" id="psIn" rows="4" autocapitalize="characters" autocomplete="off" placeholder="${PH}">${esc(text||'')}</textarea>
  <div class="mut" style="margin:6px 0">ST5 = sáng thứ 5 · CT5 = chiều thứ 5 · TOI5 = tối thứ 5 · T5 = cả ngày. Chỉ thứ 2–7. Có thể thêm giờ ở cuối: 7:30-11:00</div>
  <div class="mut" id="psPv" style="white-space:pre-line;margin-bottom:8px"></div><button class="btn p" data-s="add" style="width:100%">＋ Thêm vào lịch</button></div>
  ${sorted.map(x=>{const o=owners(x),who=o.ps.map(p=>p.name).join(', ');
    return `<div class="sec"><div class="row"><b class="sp">${CA[x.ca]||'Chiều'} ${wd(x)} · ${dm(x)} · ${esc(x.room)}</b><button class="btn s d" data-s="del" data-id="${x.id}">Xoá</button></div>
    <div class="mut">${x.s?x.s+' – '+x.e+' · ':''}${who?esc(who)+' ('+o.how+')':'<b style="color:var(--cn)">Chưa ai nhận — hãy chọn người bên dưới</b>'}${tkb&&!inWeek(x)?' · ngoài tuần TKB đang nạp':''}</div>
    <select class="in" data-id="${x.id}" aria-label="Người nhận phòng ${esc(x.room)}"><option value="">Tự động chọn người</option>${list.map(p=>`<option value="${p.id}"${p.id===x.who?' selected':''}>${esc(p.name)}</option>`).join('')}</select></div>`}).join('')}
  <div style="height:40px"></div>`;
  previewPs();
}
function readPs(){return psEl.querySelector('#psIn').value.split(/[\n;]+/).map(l=>l.trim()).filter(Boolean).map(l=>({l,...parsePs(l)}))}
function previewPs(){const pv=psEl.querySelector('#psPv');if(!pv)return;
  pv.textContent=readPs().map(r=>r.err?`✗ ${r.l}: ${r.err}`:r.items.map(x=>`✓ ${CA[x.ca]||'Chiều'} ${wd(x)} ${dm(x)}/${x.y} · ${x.room}${x.s?' · '+x.s+'–'+x.e:''}`).join('\n')+(r.warn?'\n⚠ '+r.warn:'')).join('\n');
}
function openPs(){drawPs();psEl.classList.remove('out');psEl.hidden=false;psEl.scrollTop=0}
psEl.addEventListener('input',e=>{if(e.target.id==='psIn')previewPs()});
psEl.addEventListener('change',e=>{if(e.target.tagName!=='SELECT')return;const x=ps.find(v=>v.id===e.target.dataset.id);x.who=e.target.value;savePs();drawPs(psEl.querySelector('#psIn').value)});
psEl.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const k=b.dataset.s;
  if(k==='close'){psEl.hidden=true;render()}
  else if(k==='del'){ps=ps.filter(x=>x.id!==b.dataset.id);savePs();drawPs(psEl.querySelector('#psIn').value)}
  else if(k==='add')addPs();
  else if(k==='paste')pastePs();
  else if(k==='img')psImg.click();
  else if(k==='gs'){syncGs(false).then(()=>drawPs(psEl.querySelector('#psIn').value))}});
function addPs(){const rs=readPs();if(!rs.length)return toast('Hãy nhập lịch phát sinh');
  let n=0;rs.forEach(r=>(r.items||[]).forEach(x=>{const old=ps.find(v=>v.room===x.room&&v.ca===x.ca&&v.d===x.d&&v.m===x.m&&v.y===x.y);
    if(old){if(x.s){old.s=x.s;old.e=x.e}}else{ps.push({id:uid(),who:'',...x});n++}}));
  const warn=rs.map(r=>r.warn).filter(Boolean)[0],bad=rs.filter(r=>r.err);
  savePs();drawPs(bad.map(r=>r.l).join('\n'));
  toast((n?'Đã thêm '+n+' buổi phát sinh':rs.some(r=>r.items)?'Lịch này đã có rồi':'Chưa đọc được dòng nào')+(bad.length&&n?`, còn ${bad.length} dòng lỗi`:'')+(warn?'. '+warn:''))}
async function pastePs(){
  const box=psEl.querySelector('#psIn');let t='';
  try{t=await navigator.clipboard.readText()}catch(e){box.focus();return toast('Máy chưa cho dán tự động: nhấn giữ ô bên dưới, chọn Dán')}
  if(!t.trim())return toast('Chưa chép nội dung nào');
  if(/\t/.test(t)&&/(^|\n)\s*ng[àa]y\s*\t/i.test(t)){const res=parseGs(t);if(!res.err){const a=applyGs(res);drawPs(box.value);return toast('Đã dán từ Google Sheet: '+a.total+' buổi phát sinh')}}
  box.value=[box.value.trim(),t.trim()].filter(Boolean).join('\n');addPs()}
/* ===== Đọc lịch học tối từ ảnh (cần mạng, gọi /api/doc-lich) ===== */
const psImg=document.createElement('input');psImg.type='file';psImg.accept='image/*';psImg.hidden=true;document.body.appendChild(psImg);
async function shrink(f){
  const url=URL.createObjectURL(f);
  try{const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('không mở được ảnh'));i.src=url});
    const k=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg',.9).split(',')[1]}
  finally{URL.revokeObjectURL(url)}}
function isEvening(t){ /* "11 - 14" = tiết 11–14 (tối); "17:30-21:00" = giờ; không rõ thì coi là tối */
  t=String(t||'');let m=/(\d{1,2})\s*[:h]\s*\d{0,2}\s*[-–]\s*(\d{1,2})\s*[:h]/i.exec(t);
  if(m)return +m[2]>17;
  m=/^\s*(\d{1,2})\s*[-–]\s*(\d{1,2})\s*$/.exec(t);
  return m?+m[1]>=11:true}
function importImgRows(rows){
  const s={n:0,dup:0,onl:0,cn:0,nt:0,bad:0,warn:0},seen=new Set();
  rows.forEach(r=>{
    const D=/(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})/.exec(String((r&&r.date)||''));if(!D){s.bad++;return}
    const d=+D[1],m=+D[2],y=+D[3],dt=new Date(y,m-1,d);if(dt.getMonth()!==m-1||dt.getDate()!==d){s.bad++;return}
    const R=/([A-Za-z]\d?)\s*[-. ]?\s*(\d{3,4})(?!\d)/.exec(String(r.room||'').replace(/\(.*?\)/g,' '));
    if(!R){s.onl++;return}
    if(dt.getDay()===0){s.cn++;return}
    if(!isEvening(r.time)){s.nt++;return}
    const th=String(r.thu||'').replace(/\D/g,'');if(th&&+th!==dt.getDay()+1)s.warn++;
    const room=R[1].toUpperCase()+'-'+R[2],k=[room,d,m,y].join('|');
    if(seen.has(k)||ps.some(v=>v.ca===2&&v.room===room&&v.d===d&&v.m===m&&v.y===y)){s.dup++;return}
    seen.add(k);ps.push({id:uid(),who:'',src:'img',ca:2,d,m,y,room,s:'',e:''});s.n++});
  return s}
psImg.addEventListener('change',async()=>{const f=psImg.files[0];psImg.value='';if(!f)return;
  toast('Đang đọc ảnh…');
  try{const b64=await shrink(f);
    const r=await fetch('/api/doc-lich-anh',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image:b64,media_type:'image/jpeg'})});
    const raw=await r.text();let data=null;try{data=JSON.parse(raw)}catch(_){}
    if(!r.ok)throw new Error((data&&data.error)||'máy chủ báo lỗi HTTP '+r.status+(data?'':' — chưa có api/doc-lich-anh.js trên Vercel?'));
    if(!data)throw new Error('/api/doc-lich-anh không trả về JSON — chưa thêm api/doc-lich-anh.js hoặc chưa deploy lại');
    if(!Array.isArray(data.rows))throw new Error('chưa có hàm api/doc-lich-anh.js trên Vercel (máy chủ trả về nội dung khác, khoá: '+Object.keys(data).slice(0,4).join(',')+'). Thêm file vào thư mục api/ rồi deploy lại');
    if(!data.rows.length)throw new Error('AI không thấy dòng nào trong ảnh, hãy chụp rõ và cắt sát bảng');
    const s=importImgRows(data.rows);savePs();
    if(!psEl.hidden){const b=psEl.querySelector('#psIn');drawPs(b?b.value:'')}
    const skip=[s.dup&&s.dup+' đã có',s.onl&&s.onl+' online/không phòng',s.cn&&s.cn+' chủ nhật',s.nt&&s.nt+' không phải tối',s.bad&&s.bad+' lỗi ngày'].filter(Boolean).join(', ');
    toast(`Đọc ảnh: thêm ${s.n} buổi tối`+(skip?'; bỏ '+skip:'')+(s.warn?`; ${s.warn} dòng lệch thứ`:''))}
  catch(e){toast('Không đọc được ảnh: '+(e&&e.message||e)+(navigator.onLine===false?' (cần có mạng)':''))}});
const TKEY='ns-tkb';
let tkb=null;try{const x=JSON.parse(ls(TKEY));if(x&&x.v===2&&x.rooms&&Array.isArray(x.days))tkb=x}catch(e){}
let zipP=null;
function needZip(){
  if(typeof JSZip!=='undefined')return Promise.resolve();
  return zipP||(zipP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    s.onload=()=>ok();s.onerror=()=>{s.remove();zipP=null;no(new Error('Chưa tải được thư viện đọc Excel, hãy bật mạng'))};document.head.appendChild(s)}));
}
const colN=s=>[...s].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0);
async function parseTkb(buf,fname){
  await needZip();
  const X=s=>new DOMParser().parseFromString(s,'text/xml'),zip=await JSZip.loadAsync(buf);
  const sf=zip.file('xl/sharedStrings.xml');
  const sst=sf?[...X(await sf.async('string')).getElementsByTagName('si')].map(si=>[...si.getElementsByTagName('t')].map(t=>t.textContent).join('')):[];
  const wb=X(await zip.file('xl/workbook.xml').async('string')),rel=X(await zip.file('xl/_rels/workbook.xml.rels').async('string'));
  const sh=wb.getElementsByTagName('sheet')[0],rid=[...sh.attributes].find(a=>a.localName==='id').value;
  let tg=[...rel.getElementsByTagName('Relationship')].find(r=>r.getAttribute('Id')===rid).getAttribute('Target');
  tg=tg.startsWith('/')?tg.slice(1):'xl/'+tg;
  const doc=X(await zip.file(tg).async('string')),g={};
  for(const c of doc.getElementsByTagName('c')){
    const m=/^([A-Z]+)(\d+)$/.exec(c.getAttribute('r')),t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0];let s='';
    if(t==='s'&&v)s=sst[+v.textContent]||'';else if(t==='inlineStr')s=[...c.getElementsByTagName('t')].map(x=>x.textContent).join('');else if(v)s=v.textContent;
    if(s!=='')(g[+m[2]]||(g[+m[2]]={}))[colN(m[1])]=s}
  const rows=Object.keys(g).map(Number).sort((a,b)=>a-b);
  const hr=rows.find(r=>g[r][1]&&plain(g[r][1]).trim()==='phong');
  if(!hr)throw new Error('Không thấy dòng tiêu đề "PHÒNG" — đây có phải file thời khoá biểu phòng?');
  const days=[];
  for(const c of Object.keys(g[hr]).map(Number).sort((a,b)=>a-b)){
    const m=/(Thứ\s*(\d)|Chủ\s*nhật)[^(]*\((\d{2})\/(\d{2})\/(\d{4})\)/i.exec(g[hr][c]);
    if(m)days.push({c,l:m[2]?'T'+m[2]:'CN',d:m[3]+'/'+m[4],y:m[5]})}
  if(!days.length)throw new Error('Không đọc được các cột ngày trong file');
  const out={};
  const cellOf=txt=>{if(!txt)return null;const st=[],en=[];
    String(txt).replace(/Thời gian:\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/g,(_,a,b,c,d)=>{st.push(a.padStart(2,'0')+':'+b);en.push(c.padStart(2,'0')+':'+d)});
    if(!st.length)return null;st.sort();en.sort();
    return {s:st[0],e:en[en.length-1],t:/(^|\n)\s*\*\s*THI\b/i.test(txt)?'thi':/(^|\n)\s*\*\s*Sự kiện\s*:/i.test(txt)?'sk':'hoc'}};
  rows.filter(r=>r>hr).forEach(r=>{
    const m=/^\s*([A-Za-z]\d*)\s*-\s*(\d+)/.exec(String(g[r][1]||'').split('\n')[0]);if(!m)return;
    out[m[1].toUpperCase()+'-'+m[2]]=days.map(d=>[cellOf(g[r][d.c]),cellOf(g[r][d.c+1])])});
  if(!Object.keys(out).length)throw new Error('Không có phòng nào trong file');
  return {v:2,name:fname||'',from:days[0].d+'/'+days[0].y,to:days[days.length-1].d+'/'+days[days.length-1].y,days:days.map(d=>({l:d.l,d:d.d,y:d.y})),rooms:out};
}
const hasRooms=p=>p.as.some(a=>rooms(a).length);
const canImg=p=>hasRooms(p)||extraOf(p).length>0;
/* ============================================================
   API classes: phát hiện phòng có lớp TỐI trong tuần
   ============================================================ */
let _wkMap=null,_wkKey='';
async function getWeekMap(){
  if(!tkb) return null;
  const key = tkb.from+'|'+tkb.to;
  if(_wkKey===key && _wkMap) return _wkMap;
  const [dd,mm,yyyy] = tkb.from.split('/').map(Number);
  const d = new Date(yyyy,mm-1,dd);
  const dow = d.getDay();
  d.setDate(d.getDate() - (dow===0 ? 6 : dow-1));
  const monday = new Date(d);
  const fmtISO = dt => `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
  const monISO = fmtISO(monday);
  try {
    const r = await fetch(`/api/classes?from=${monISO}&days=7&t=${Date.now()}`, {cache:'no-store'});
    if(r.ok){
      const data = await r.json();
      if(Array.isArray(data?.slots) && data.slots.length > 0){
        _wkKey = key; _wkMap = buildClassMap(data);
        console.log(`[TKB] days=7 OK: ${data.slots.length} slot, ${Object.keys(_wkMap).length} phòng`);
        return _wkMap;
      }
    }
  } catch(e){ console.warn('[TKB] days=7 lỗi:', e); }
  console.log('[TKB] fallback sang fetch từng ngày…');
  const days = Array.from({length:7},(_,i)=>{
    const dt = new Date(monday); dt.setDate(dt.getDate()+i);
    return fmtISO(dt);
  });
  const roomMap = {}, slots = []; let okCount = 0;
  await Promise.all(days.map(async iso=>{
    try{
      const r = await fetch(`/api/classes?from=${iso}&days=1&t=${Date.now()}`,{cache:'no-store'});
      if(!r.ok){ console.warn('[TKB] '+iso+' HTTP '+r.status); return; }
      const data = await r.json();
      (data.rooms||[]).forEach(rm=>{ roomMap[rm.id]=rm; });
      (data.slots||[]).forEach(s=>{ slots.push(s); });
      okCount++;
    }catch(e){ console.warn('[TKB] '+iso+' lỗi:', e); }
  }));
  console.log(`[TKB] fallback: ${okCount}/7 ngày, ${slots.length} slot`);
  _wkKey = key;
  _wkMap = buildClassMap({rooms:Object.values(roomMap), slots});
  return _wkMap;
}
function apiRoomKey(room){
  if(!room) return '';
  const nm = String(room.name||'').trim();
  const m = /([A-Za-z]\d+(?:\.\d+)?)[\s\-.]+(\d{2,4})/.exec(nm);
  if(m) return (m[1]+'-'+m[2]).toUpperCase().replace(/\s+/g,'');
  const block = String(room.block||'').toUpperCase().trim();
  let id = String(room.id||'').toUpperCase().trim();
  if(!block) return id;
  if(id === block || id.startsWith(block+'-')) return id;
  if(/^\d+$/.test(id)) id = id.padStart(3,'0');
  return block+'-'+id;
}
function buildClassMap(data){
  const map = {}; if(!data) return map;
  const rm = {}; (data.rooms||[]).forEach(r=>{ rm[r.id]=r; });
  const A0=12,A1=17,E0=17,E1=21;
  (data.slots||[]).forEach(s=>{
    if(/REJECT|DENY|^CANCELL?ED$/i.test(s.status||'')) return;
    const room = rm[s.room_id], key = room ? apiRoomKey(room) : String(s.room_id||'').toUpperCase();
    if(!key) return;
    const st = new Date(new Date(s.starts_at).getTime() + 252e5);
    const en = new Date(new Date(s.ends_at).getTime()   + 252e5);
    if(isNaN(st.getTime()) || isNaN(en.getTime())) return;
    const sH = st.getUTCHours()+st.getUTCMinutes()/60;
    const eH = en.getUTCHours()+en.getUTCMinutes()/60;
    const hasA = sH<A1 && eH>A0;
    const hasE = sH<E1 && eH>E0;
    if(!hasA && !hasE) return;
    const iso = st.toISOString().slice(0,10);
    map[key] = map[key]||{};
    map[key][iso] = map[key][iso]||{a:0,e:0};
    if(hasA) map[key][iso].a += 1;
    if(hasE) map[key][iso].e += 1;
  });
  return map;
}
const CC={bg:'#f2efe8',navy:'#1f2a44',ink:'#111827',muted:'#4b5266',line:'#ddd7c9',amT:'#fff4d6',amD:'#92400e',blT:'#e6efff',blD:'#1e40af',thiD:'#b42318',skD:'#6d28d9',white:'#fff'};
const FNT='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}

/* ============================================================
   makePng — ảnh TKB lớn, rõ cho người lớn tuổi
   - Có lớp chiều + API báo có tối → nền hồng + viền hồng
   - Không có lớp chiều nhưng API báo có tối → nền trắng + viền hồng
   ============================================================ */
async function makePng(p, weekMap){
  const gs = p.as.map(a=>({a,rs:rooms(a)})).filter(x=>x.rs.length);
  const extra = extraOf(p);
  const rs = [...new Set([...gs.flatMap(x=>x.rs), ...extra.map(x=>x.room)])];
  if(extra.length) rs.sort((a,b)=>a.localeCompare(b,'vi',{numeric:true}));

  const [fD, fM, fY] = tkb.from.split('/').map(Number);
  const toY = +(tkb.to.split('/')[2]);
  const dayISOs = tkb.days.map(dd=>{
    const [d,m] = dd.d.split('/').map(Number);
    const y = (m < fM) ? toY : fY;
    return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  });

  const eveningMap = {}; let anyEvening = false;
  if(weekMap){
    rs.forEach(r=>{
      dayISOs.forEach((iso, idx)=>{
        const day = weekMap[r]?.[iso];
        if(day && day.e > 0){
          (eveningMap[r] = eveningMap[r]||{})[idx] = day;
          anyEvening = true;
        }
      });
    });
  }

  const psAt=(r,d,si)=>extra.find(x=>x.room===r&&x.ca===si&&dm(x)===d.d);
  const days = tkb.days.map((d,i)=>({...d,i})).filter(d=>{
    if(d.l !== 'CN') return true;
    return rs.some(r=>{
      const c = tkb.rooms[r];
      if(c && (c[d.i][0] || c[d.i][1])) return true;
      if(eveningMap[r]?.[d.i]) return true;
      return false;
    }) || extra.some(x=>dm(x)===d.d);
  });

  const M=20, ROOMW=170, CW=150, H1=110, H2=72, RH=140, HEAD=130;
  const FOOT = M;

  const PW=ROOMW+days.length*2*CW, W=PW+2*M, bodyH=H1+H2+rs.length*RH, H=HEAD+bodyH+FOOT;
  const same = new Set(rs.map(r=>r.split('-')[0])).size===1;
  const heads=[...new Set((gs.length?gs:p.as.map(a=>({a}))).map(x=>x.a.b).filter(Boolean))].join(' + ');
  const flo = gs.length===1&&gs[0].a.f ? ' · '+floorText(gs[0].a.f) : '';

  const cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const ctx=cv.getContext('2d');ctx.textBaseline='alphabetic';
  ctx.fillStyle=CC.bg;ctx.fillRect(0,0,W,H);

  /* Header */
  ctx.fillStyle=CC.navy;ctx.fillRect(0,0,W,HEAD-20);
  const nm = p.name.replace(/[()]/g,' ').replace(/\s+/g,' ').trim();
  /* Tiêu đề đúng 1 dòng, tự thu nhỏ cho vừa */
  const dmy=s=>s.split('/').slice(0,2).join('/');
  const head=[nm,heads?'Toà '+heads+flo:'',dmy(tkb.from)+' – '+dmy(tkb.to)].filter(Boolean).join('  ·  ');
  let tf=60;ctx.font='800 '+tf+'px '+FNT;
  while(tf>28&&ctx.measureText(head).width>PW-20){tf-=2;ctx.font='800 '+tf+'px '+FNT}
  ctx.fillStyle='#fff';ctx.textBaseline='middle';ctx.fillText(head, M+10, (HEAD-20)/2, PW-20);ctx.textBaseline='alphabetic';

  const x0=M, y0=HEAD, xd=x0+ROOMW;
  ctx.fillStyle=CC.white;ctx.fillRect(x0,y0,PW,bodyH);

  /* Cột PHÒNG */
  ctx.fillStyle='#eceff6';ctx.fillRect(x0,y0,ROOMW,H1+H2);
  ctx.fillStyle=CC.ink;ctx.font='800 32px '+FNT;ctx.textAlign='center';
  ctx.fillText('PHÒNG', x0+ROOMW/2, y0+(H1+H2)/2+12);

  /* Header ngày */
  days.forEach((d,k)=>{
    const dx=xd+k*2*CW;
    ctx.fillStyle='#eceff6';ctx.fillRect(dx,y0,2*CW,H1);
    ctx.fillStyle=d.l==='CN'?'#b42318':CC.ink;ctx.font='800 42px '+FNT;
    ctx.fillText(d.l, dx+CW, y0+52);
    ctx.fillStyle=CC.muted;ctx.font='700 30px '+FNT;
    ctx.fillText(d.d, dx+CW, y0+92);
    ctx.fillStyle=CC.amT;ctx.fillRect(dx,y0+H1,CW,H2);
    ctx.fillStyle=CC.blT;ctx.fillRect(dx+CW,y0+H1,CW,H2);
    ctx.font='800 32px '+FNT;ctx.fillStyle=CC.amD;
    ctx.fillText('Sáng', dx+CW/2, y0+H1+48);
    ctx.fillStyle=CC.blD;
    ctx.fillText('Chiều', dx+CW+CW/2, y0+H1+48);
  });

  /* Hàng phòng */
  rs.forEach((r,i)=>{
    const ry=y0+H1+H2+i*RH;
    ctx.fillStyle='#eceff6';ctx.fillRect(x0,ry,ROOMW,RH);
    ctx.textAlign='center';ctx.fillStyle=CC.ink;
    ctx.font='800 '+(same?72:38)+'px '+FNT;
    ctx.fillText(same?r.replace(/^.*?-/,''):r, x0+ROOMW/2, ry+RH/2+(same?24:12));

    days.forEach((d,k)=>{
      const cells=(tkb.rooms[r]||[])[d.i]||[null,null];
      const evInfo = eveningMap[r]?.[d.i];
      const hasEv = !!evInfo;

      for(let si=0;si<2;si++){
        const cell=cells[si], x=psAt(r,d,si);
        const has = !!cell || !!x;          /* lịch gốc (Excel) hoặc phát sinh (Google Sheet) hiển thị như nhau */
        const ev = si===1 && hasEv;         /* lịch tối từ API, chèn vào ô buổi chiều */
        if(!has && !ev) continue;
        const cx=xd+(k*2+si)*CW;
        /* Sáng: nền trắng · Chiều: nền xanh dịu */
        ctx.fillStyle = si ? CC.blT : '#ffffff';
        ctx.fillRect(cx+1, ry+1, CW-2, RH-2);
        ctx.textAlign='center';ctx.fillStyle=CC.ink;ctx.font='800 40px '+FNT;
        if(si===0){
          ctx.fillText('SÁNG', cx+CW/2, ry+RH/2+14);
        } else if(has && ev){
          ctx.fillText('CHIỀU', cx+CW/2, ry+RH/4+14);
          ctx.fillText('TỐI', cx+CW/2, ry+RH*3/4+14);
        } else if(ev){
          ctx.fillText('TỐI', cx+CW/2, ry+RH/2+14);
        } else {
          ctx.fillText('CHIỀU', cx+CW/2, ry+RH/2+14);
        }
        if(cell && cell.t !== 'hoc'){
          const bl = cell.t==='thi' ? 'THI' : 'SK';
          ctx.font='800 16px '+FNT;
          const bw = ctx.measureText(bl).width+10;
          const bx = cx+CW-8-bw, by = ry+6;
          ctx.fillStyle = cell.t==='thi' ? CC.thiD : CC.skD;
          rr(ctx,bx,by,bw,24,4);ctx.fill();
          ctx.fillStyle='#fff';ctx.fillText(bl, bx+bw/2, by+17);
        }
      }
    });
  });

  /* Lưới */
  ctx.textAlign='left';ctx.fillStyle=CC.line;
  for(let i=0;i<=rs.length;i++) ctx.fillRect(x0, y0+H1+H2+i*RH-1, PW, 2);
  days.forEach((d,k)=> ctx.fillRect(xd+(k*2+1)*CW-1, y0+H1, 2, H2+rs.length*RH));
  ctx.fillRect(x0, y0+H1-1, PW, 2);
  ctx.fillStyle=CC.ink;
  for(let k=0;k<=days.length;k++) ctx.fillRect(xd+k*2*CW-1, y0, 3, bodyH);
  ctx.fillRect(x0-1, y0, 3, bodyH);
  ctx.fillRect(x0, y0-1, PW, 3);
  ctx.fillRect(x0, y0+bodyH-1, PW, 3);
  ctx.fillRect(x0, y0+H1+H2-1, PW, 3);

  return await new Promise(res=>cv.toBlob(res,'image/png'));
}

const fileName=p=>'TKB '+p.name.replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trim()+' '+tkb.from.replace(/\//g,'-')+'.png';
async function deliver(files){
  let d=null;try{d=await claude.use('downloads')}catch(e){}
  if(d){for(const f of files)await d.save({filename:f.name,data:new Uint8Array(await f.arrayBuffer())});return}
  if(navigator.canShare&&navigator.canShare({files})){try{await navigator.share({files});return}catch(e){if(e&&e.name==='AbortError')return}}
  for(const f of files){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);await new Promise(r=>setTimeout(r,350))}
}
async function exportImgs(who){
  if(!tkb){toast('Hãy nạp file thời khoá biểu (Excel) trước');tkFile.click();return}
  toast('Đang kiểm tra lịch phát sinh trên Google Sheet…');await syncGs(true);
  who=who.filter(canImg);if(!who.length)return toast('Chưa có nhân viên nào được gán phòng học');
  const cached = _wkKey===tkb.from+'|'+tkb.to && _wkMap;
  if(!cached) toast('Đang tải lịch lớp tuần…');
  const weekMap = await getWeekMap();
  const nRooms = Object.keys(weekMap||{}).length;
  if(nRooms === 0) toast('⚠ API không trả lịch tuần — ảnh chưa có lịch tối');
  toast('Đang tạo '+who.length+' ảnh…');
  try{
    const fs=[];
    for(const p of who){
      const blob = await makePng(p, weekMap);
      fs.push(new File([blob], fileName(p), {type:'image/png'}));
    }
    await deliver(fs);
  } catch(e){ toast('Không tạo được ảnh: '+(e&&e.message||e)); }
}
/* Chép ảnh vào bộ nhớ tạm để dán thẳng (Ctrl+V) vào Zalo PC, Messenger... mà không cần bảng chia sẻ */
const canCopy=()=>!!(window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write);
function copyImg(p){
  if(!canCopy())return toast('Trình duyệt này chưa cho chép ảnh, hãy dùng nút Ảnh');
  if(!tkb){toast('Hãy nạp file thời khoá biểu (Excel) trước');tkFile.click();return}
  if(!canImg(p))return toast('Chưa có phòng học cho '+p.name);
  toast('Đang tạo ảnh…');
  /* đưa Promise vào ClipboardItem ngay trong lúc bấm nút: Safari/Chrome mới cho phép ghi sau khi tạo xong ảnh */
  const mk=(async()=>{await syncGs(true,true);return makePng(p,await getWeekMap())})();
  navigator.clipboard.write([new ClipboardItem({'image/png':mk})])
    .then(()=>toast('Đã chép ảnh. Mở Zalo rồi nhấn Ctrl+V (điện thoại: giữ ô chat › Dán)'))
    .catch(async e=>{try{const b=await mk;toast('Máy không cho chép ảnh, đang tải ảnh về…');await deliver([new File([b],fileName(p),{type:'image/png'})])}catch(x){toast('Không chép được ảnh: '+(x&&x.message||x))}});
}
async function loadTkb(f){
  try{const t=await parseTkb(await f.arrayBuffer(),f.name);tkb=t;
    try{localStorage.setItem(TKEY,JSON.stringify(t))}catch(e){}
    list=[...list.filter(hasRooms),...list.filter(p=>!hasRooms(p))];save();
    const all=new Set(list.flatMap(p=>p.as.flatMap(a=>rooms(a))));const miss=[...all].filter(r=>!t.rooms[r]).length;
    render();toast(`Đã nạp TKB ${t.from} – ${t.to}: ${Object.keys(t.rooms).length} phòng`+(miss?`; ${miss} phòng của nhân viên không có trong file`:''))}
  catch(e){toast('Không đọc được file: '+(e&&e.message||e))}
}
const tkFile=document.getElementById('hrTkb');
tkFile.addEventListener('change',async()=>{const f=tkFile.files[0];tkFile.value='';if(f)await loadTkb(f)});
['dragover','drop'].forEach(n=>root.addEventListener(n,e=>{const f=e.dataTransfer&&e.dataTransfer.files[0];if(!f&&n==='dragover')return;e.preventDefault();if(n==='drop'&&f&&/\.xlsx$/i.test(f.name))loadTkb(f)}));
async function copy(t){
  try{await navigator.clipboard.writeText(t)}catch(e){
    const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.appendChild(x);x.select();x.setSelectionRange(0,t.length);
    const ok=document.execCommand('copy');x.remove();if(!ok)return prompt('Nhấn giữ để chép:',t)}
  toast('Đã chép '+t);
}
async function backup(){
  const name='nhan-su-sao-luu.json',text=JSON.stringify({v:1,list,ps},null,1),f=new File([text],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
file.addEventListener('change',async()=>{const f=file.files[0];file.value='';if(!f)return;
  try{const x=JSON.parse(await f.text());
    if(!Array.isArray(x.list)||!x.list.every(p=>p&&typeof p.name==='string'&&Array.isArray(p.as)))throw new Error('invalid backup format');
    if(!confirm(`Thay danh sách hiện tại bằng bản sao lưu (${x.list.length} người)?`))return;
    const ids={};
    list=x.list.map(p=>({id:ids[p.id]=uid(),name:p.name,phone:String(p.phone||''),as:p.as.map(a=>({b:String(a.b||''),f:String(a.f||''),r:String(a.r||'')}))}));
    if(Array.isArray(x.ps)){ps=x.ps.map(v=>({...v,id:uid(),who:ids[v.who]||''}));savePs()}
    save();q='';fb='';render();toast('Đã khôi phục')}catch(e){toast('File sao lưu không hợp lệ')}});
root.addEventListener('input',e=>{if(e.target.id==='hrQ'){q=e.target.value;drawList()}});
root.addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b)return;const k=b.dataset.h,p=list.find(x=>x.id===b.dataset.id);
  if(k==='add')open();else if(k==='edit')open(p);else if(k==='copy')copy(p.phone);else if(k==='backup')backup();else if(k==='tkb')tkFile.click();else if(k==='ps')openPs();else if(k==='img')exportImgs([p]);else if(k==='cpimg')copyImg(p);else if(k==='imgall')exportImgs(list);else if(k==='restore')file.click();
  else if(k==='fb'){fb=b.dataset.b;const x=root.querySelector('.hrf').scrollLeft;render();root.querySelector('.hrf').scrollLeft=x}});
/* ===== Cung cấp dữ liệu cho tab Ca đêm ===== */
const _evC={};
async function eveningRooms(iso){
  const [y,m,d]=iso.split('-').map(Number),set=new Set();let apiOk=true;
  ps.filter(x=>x.y===y&&x.m===m&&x.d===d&&(x.ca===2||(x.ca===1&&x.e&&x.e>'17:00'))).forEach(x=>set.add(x.room));
  if(!_evC[iso]){try{const r=await fetch(`/api/classes?from=${iso}&days=1&t=${Date.now()}`,{cache:'no-store'});
    if(!r.ok)throw new Error('HTTP '+r.status);_evC[iso]=buildClassMap(await r.json())}catch(e){apiOk=false}}
  const mp=_evC[iso]||{};for(const r in mp)if(mp[r][iso]&&mp[r][iso].e>0)set.add(r);
  return {rooms:[...set].sort((a,b)=>a.localeCompare(b,'vi',{numeric:true})),apiOk};
}
const covers=(p,room)=>{if(p.as.some(a=>rooms(a).includes(room)))return true;const g=guess(room);return !!g&&p.as.some(g.ok)};
window.NhanSu={cpImg:copyImg,canCopy,uname,tkb:()=>tkb,ps:()=>ps,rooms,owners,floorText,syncGs,weekMap:getWeekMap,resetWeek:()=>{_wkMap=null;_wkKey=''},img:p=>exportImgs([p]),canImg,people:()=>list,eveningRooms,dayOwners:room=>owners({room}).ps,covers,refreshEvening:()=>{for(const k in _evC)delete _evC[k]}};
document.getElementById('nv-hr').addEventListener('click',()=>{if(!stored())list=source();render()});
render();
})();
