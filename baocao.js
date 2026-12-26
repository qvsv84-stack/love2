/* baocao.js – màn hình "Báo cáo tuần" (A4 ngang). Tự thêm mục menu, không sửa tabs.js */
(() => {
const KEY='bcTuanSkyOne';
const X=[21.6,32.8,74.4,99.6,124.4,148.6,172.4,196.1,219.8,271.6], Y=[48.1,57.8,70.2,82.8,95.9];
const DAYS=['Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7','Đã hoàn thành'];
const JOBS=['Lau quạt','Quét mạng nhện','Lau kính'];
const CELLS=JOBS.flatMap((_,i)=>DAYS.map((_,c)=>`r${i}c${c}`));
let data={name:Chung.toi};
try{Object.assign(data,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}};

/* ---- tuần ---- */
const two=n=>String(n).padStart(2,'0');
const fmt=d=>`${two(d.getDate())}/${two(d.getMonth()+1)}/${two(d.getFullYear()%100)}`;
const parse=s=>{const m=/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(s||'');return m?new Date(2000+m[3]%100,m[2]-1,+m[1]):null};
const plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
function setWeek(d){
  const mon=plus(d,-((d.getDay()+6)%7));
  let off=(new Date(mon.getFullYear(),mon.getMonth(),1).getDay()+6)%7; if(off===6)off=-1;
  data.from=fmt(mon); data.to=fmt(plus(mon,5)); data.week=String(Math.ceil((mon.getDate()+off)/7));
}
if(!parse(data.from)){const w=data.week;setWeek(new Date());if(w)data.week=w}
const grab=()=>Object.fromEntries([...CELLS,'week'].filter(k=>data[k]).map(k=>[k,data[k]]));
const put=o=>{CELLS.forEach(k=>delete data[k]);Object.assign(data,o)};
function goWeek(d){ // mỗi tuần lưu riêng
  (data.hist=data.hist||{})[data.from]=grab();
  setWeek(d); put(data.hist[data.from]||{}); save(); fill();
}

/* ---- vẽ tờ A4 ---- */
function paint(cv,S,hint){
  cv.width=Math.round(297*S); cv.height=Math.round(210*S);
  const g=cv.getContext('2d');
  const font=(mm,b)=>g.font=`${b?'bold ':''}${mm*S}px "Times New Roman",Tinos,"Liberation Serif",serif`;
  const text=(s,x,y,mm,b,al='center',max)=>{font(mm,b);g.textAlign=al;g.fillText(s,x*S,y*S,max&&max*S)};
  const line=(a,b,c,d,dash)=>{g.setLineDash(dash?[.3*S,.8*S]:[]);g.beginPath();g.moveTo(a*S,b*S);g.lineTo(c*S,d*S);g.stroke()};
  g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);
  g.fillStyle=g.strokeStyle='#000';g.lineWidth=.3*S;
  const title='KẾ HOẠCH VÀ BÁO CÁO CÔNG VIỆC ĐỊNH KỲ HÀNG TUẦN';
  font(10,true);text(title,147,24,10*175*S/g.measureText(title).width,true);
  text('Tuần: '+(data.week||'......'),148.5,32.5,6,true);
  text('Từ ngày:',108.5,40.5,5.6,false,'left');text('-',156.5,40.5,5.6);
  text(data.from,140.5,40.3,5.8,true);text(data.to,173,40.3,5.8,true);
  Y.forEach(y=>line(X[0],y,X[9],y));X.forEach(x=>line(x,Y[0],x,Y[4]));
  ['STT','Nội dung công việc',...DAYS].forEach((h,i)=>text(h,(X[i]+X[i+1])/2,54.7,5.2,true,'center',X[i+1]-X[i]-1.5));
  JOBS.forEach((j,i)=>{
    text(i+1,(X[0]+X[1])/2,Y[i+2]-2,5.2);text(j,X[1]+1,Y[i+2]-2,5.4,false,'left',X[2]-X[1]-2);
    DAYS.forEach((_,c)=>{
      const v=(data[`r${i}c${c}`]||'').trim(); if(!v)return;
      const x=X[c+2],w=X[c+3]-x,h=Y[i+2]-Y[i+1];let mm=6.4,ls;
      for(;;mm-=.2){
        font(mm,true);ls=[];
        v.split('\n').forEach(p=>{let cur='';p.split(' ').forEach(word=>{const t=cur?cur+' '+word:word;
          if(cur&&g.measureText(t).width>(w-2)*S){ls.push(cur);cur=word}else cur=t});ls.push(cur)});
        if(mm<=2.6||(ls.length*mm*1.05<=h-.8&&ls.every(l=>g.measureText(l).width<=(w-2)*S)))break;
      }
      const top=Y[i+1]+(h-ls.length*mm*1.05)/2;
      ls.forEach((l,n)=>text(l,x+w/2,top+mm*.86+n*mm*1.05,mm,true,'center',w-2));
    });
  });
  text('Giám sát Khu Vực Sky one',61,113,5.6,true);
  text('Đại diện Trường',137,112,5.6,true);
  text('Giám sát Sky one',223,111.5,5.6,true);
  if(data.sig&&sigImg.complete&&sigImg.width)g.drawImage(sigImg,197*S,113*S,53*S,22*S);
  text(data.name||'',223,141.5,6,true,'center',60);
}

/* ---- giao diện (dùng lại class .sec .btn .in của app) ---- */
document.head.insertAdjacentHTML('beforeend',`<style>
#bct{position:fixed;left:0;right:0;bottom:0;top:calc(env(safe-area-inset-top,0px) + var(--th));z-index:20;background:var(--bg);overflow-y:auto;overscroll-behavior:contain}
#bct .wrap{max-width:1400px;margin:auto;padding:12px 12px 0}
#bct .sec{margin:0 0 12px}
#bct .days{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:12px}
#bct .days button{min-height:52px;padding:0;border:1px solid var(--line);border-radius:10px;background:var(--bg);font-weight:700}
#bct .days .has{background:var(--chip);border-color:var(--pri);color:var(--pri)}
#bct .days [aria-pressed=true]{background:var(--pri);color:var(--prit)}
#bct .job{margin-bottom:12px}
#bct .job label{font-size:16px;font-weight:700;color:var(--tx)}
#bct textarea{font-size:18px;font-weight:600;resize:none}
#bct .sug{display:flex;gap:6px;overflow-x:auto;margin-top:6px}
#bct .pv{overflow:auto;margin-bottom:12px;box-shadow:0 2px 12px #0003}
#bct .pv canvas{display:block;width:100%;cursor:zoom-in}
#bct .pv.zoom canvas{width:280%;cursor:zoom-out}
#bct .bar{position:sticky;bottom:0;display:flex;justify-content:center;gap:8px;padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));background:var(--card);border-top:1px solid var(--line)}
#bct .bar .btn{flex:1;max-width:240px;padding:10px 8px}
${Chung.haiCotCss('#bct')}
#bctSig canvas{width:100%;margin:10px 0;background:#fff;border:2px dashed var(--line);border-radius:10px;touch-action:none}
#nav.bct-on>button[role=tab][aria-selected=true]:not(#nv-bct){background:transparent;color:var(--tx);box-shadow:none}
#nav>#nv-bct.on{background:var(--chip);color:var(--pri)}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="bct" hidden><div class="wrap">
<div class="seg"><button type="button" data-tab="" class="on">Điền báo cáo</button><button type="button" data-tab="view">Xem báo cáo</button></div>
<main><div class="fm">
<div class="sec"><div class="row"><button class="btn" data-w="-7" aria-label="Tuần trước">‹</button><b id="bctRange" style="flex:1;text-align:center;font-size:18px"></b><button class="btn" data-w="7" aria-label="Tuần sau">›</button></div>
<div class="g2" style="margin-top:10px"><div><label for="bctDate">Chọn ngày trong tuần</label><input type="date" id="bctDate" class="in"></div>
<div><label for="bctWeek">Tuần số</label><input id="bctWeek" class="in" inputmode="numeric"></div></div></div>
<div class="sec"><div class="days"></div><div id="bctJobs"></div>
<button class="btn p" id="bctNext" style="width:100%">Ngày tiếp theo</button>
<button class="btn" id="bctCopy" style="width:100%;margin-top:8px">Chép nội dung tuần trước</button></div>
<div class="sec"><label for="bctName">Tên Giám sát Sky one</label><input id="bctName" class="in">
<button class="btn d" id="bctClear" style="width:100%;margin-top:10px">Xoá nội dung tuần này</button></div></div>
<div class="pv"><canvas aria-label="Xem trước báo cáo" title="Chạm để phóng to"></canvas></div></main></div>
<div class="bar"><button class="btn" id="bctSign"></button><button class="btn p" id="bctPdf">Xuất PDF</button><button class="btn" id="bctPng">Xuất ảnh</button></div></div>
<div id="bctSig" class="modal" hidden><div><b>Ký vào khung trắng</b><canvas width="1060" height="440"></canvas>
<div class="row"><button class="btn" data-a="redo" style="flex:1">Ký lại</button><button class="btn d" data-a="del">Bỏ ký</button><button class="btn" data-a="close">Đóng</button><button class="btn p" data-a="ok" style="flex:1">Dùng</button></div></div></div>`);
const $=id=>document.getElementById(id), root=$('bct'), modal=$('bctSig'), jobs=$('bctJobs');
const pv=root.querySelector('.pv canvas'), days=root.querySelector('.days');
const sigImg=new Image(); sigImg.onload=()=>draw(); if(data.sig)sigImg.src=data.sig;
let day=(new Date().getDay()+6)%7; if(day>5)day=0;
let raf; const draw=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>paint(pv,6))};
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const used=i=>[...new Set([data,...Object.values(data.hist||{})].flatMap(o=>DAYS.slice(0,6).map((_,c)=>o[`r${i}c${c}`])).filter(Boolean))].slice(0,8);
function chips(){
  days.innerHTML=DAYS.map((d,c)=>`<button data-d="${c}" aria-label="${d}" aria-pressed="${c===day}" class="${JOBS.some((_,i)=>data[`r${i}c${c}`])?'has':''}">${c<6?'T'+(c+2):'✔'}</button>`).join('');
}
function renderDay(){
  chips();
  jobs.innerHTML=`<p style="margin:0 0 8px;font-weight:800;font-size:19px">${DAYS[day]}</p>`+JOBS.map((j,i)=>`<div class="job"><label for="bct${i}">${j}</label>
<textarea class="in" rows="2" id="bct${i}" data-k="r${i}c${day}">${esc(data[`r${i}c${day}`])}</textarea>
<div class="sug">${day<6?used(i).map(v=>`<button class="btn s" data-s="${i}" data-v="${esc(v)}">${esc(v)}</button>`).join(''):''}</div></div>`).join('');
  $('bctNext').hidden=day===6;
}
function fill(){
  const d=parse(data.from);
  $('bctDate').value=`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`;
  $('bctWeek').value=data.week||''; $('bctName').value=data.name||'';
  $('bctRange').textContent=`${data.from} – ${data.to}`;
  $('bctSign').textContent=data.sig?'✓ Đã ký':'Ký tên';
  renderDay(); draw();
}
function setCell(k,v){if(v.trim())data[k]=v;else delete data[k];save();chips();draw()}

root.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.k)setCell(t.dataset.k,t.value);
  else if(t.id==='bctWeek'||t.id==='bctName'){data[t.id==='bctWeek'?'week':'name']=t.value;save();draw()}});
$('bctDate').onchange=e=>{const [y,m,d]=e.target.value.split('-').map(Number);if(y)goWeek(new Date(y,m-1,d))};
root.addEventListener('click',e=>{const b=e.target.closest('button');
  if(e.target===pv)return pv.parentNode.classList.toggle('zoom');
  if(!b)return;
  if('tab' in b.dataset){Chung.chuyenXem(root,b.dataset.tab);root.scrollTop=0}
  else if(b.dataset.w)goWeek(plus(parse(data.from),+b.dataset.w));
  else if(b.dataset.d){day=+b.dataset.d;renderDay()}
  else if(b.dataset.s){const t=$('bct'+b.dataset.s);t.value=b.dataset.v;setCell(t.dataset.k,t.value)}
});
$('bctNext').onclick=()=>{day=Math.min(6,day+1);renderDay();days.scrollIntoView({block:'nearest'})};
$('bctCopy').onclick=()=>{
  const old=(data.hist||{})[fmt(plus(parse(data.from),-7))];
  if(!old||!CELLS.some(k=>old[k]))return alert('Tuần trước chưa có nội dung.');
  if(CELLS.some(k=>data[k])&&!confirm('Ghi đè nội dung tuần này?'))return;
  const w=data.week;put(old);data.week=w;save();fill();
};
$('bctClear').onclick=()=>{if(confirm('Xoá nội dung các ô của tuần này?')){put({});save();fill()}};

/* ---- ký tên ---- */
const pad=modal.querySelector('canvas'),p=pad.getContext('2d');let last=null,inked=false;
const pos=e=>{const b=pad.getBoundingClientRect();return[(e.clientX-b.left)*pad.width/b.width,(e.clientY-b.top)*pad.height/b.height]};
const wipe=()=>{p.clearRect(0,0,pad.width,pad.height);inked=false};
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);last=pos(e)};
pad.onpointermove=e=>{if(!last)return;const n=pos(e);p.strokeStyle='#14258c';p.lineWidth=8;p.lineCap=p.lineJoin='round';p.beginPath();p.moveTo(...last);p.lineTo(...n);p.stroke();last=n;inked=true};
pad.onpointerup=pad.onpointercancel=()=>last=null;
$('bctSign').onclick=()=>{wipe();if(data.sig){p.drawImage(sigImg,0,0);inked=true}modal.hidden=false};
modal.onclick=e=>{const a=e.target.dataset.a;if(!a)return;
  if(a==='redo')return wipe();
  if(a==='del'){delete data.sig}
  if(a==='ok'&&inked){data.sig=pad.toDataURL();sigImg.src=data.sig}
  modal.hidden=true;save();fill();
};

/* ---- xuất ---- */
function render(type){const c=document.createElement('canvas');paint(c,11.811);
  return{w:c.width,h:c.height,b:Uint8Array.from(atob(c.toDataURL(type,.95).split(',')[1]),x=>x.charCodeAt(0))}}
function pdf({w,h,b:img}){
  const parts=[],off=[];let len=0;
  const add=b=>{if(typeof b==='string')b=new TextEncoder().encode(b);parts.push(b);len+=b.length};
  const obj=(n,d,s)=>{off[n]=len;add(`${n} 0 obj\n${d}`);if(s){add('\nstream\n');add(s);add('\nendstream')}add('\nendobj\n')};
  const c='q 841.89 0 0 595.28 0 0 cm /I Do Q';
  add('%PDF-1.4\n');
  obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');
  obj(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 841.89 595.28]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>');
  obj(4,`<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>`,img);
  obj(5,`<</Length ${c.length}>>`,c);
  const x=len;
  add('xref\n0 6\n0000000000 65535 f \n'+off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'});
}
async function share(blob,ext){
  const name=`bao-cao-tuan-${data.from.replace(/\//g,'-')}.${ext}`,file=new File([blob],name,{type:blob.type});
  if(/iPhone|iPad|Android/.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
}
$('bctPdf').onclick=()=>share(pdf(render('image/jpeg')),'pdf');
$('bctPng').onclick=()=>share(new Blob([render('image/png').b],{type:'image/png'}),'png');

/* ---- gắn vào menu ---- */
const nav=$('nav'),btn=document.createElement('button');
btn.id='nv-bct';btn.type='button';btn.setAttribute('role','tab');btn.setAttribute('aria-selected','false');
btn.innerHTML='<span class="nav-icon">'+Chung.icon('baocao')+'</span><span>Báo cáo tuần</span>';
nav.append(btn);
const show=on=>{root.hidden=!on;btn.classList.toggle('on',on);nav.classList.toggle('bct-on',on)};
btn.addEventListener('click',e=>{e.stopImmediatePropagation();nav.classList.remove('open');
  $('menuBtn').setAttribute('aria-expanded','false');$('pageTitle').textContent='Báo cáo tuần';show(true);fill()});
// bắt ở window (capture) vì các tab tự chèn khác chặn sự kiện trước khi tới nav; Phiếu NS chỉ mở đè lên nên giữ nguyên
addEventListener('click',e=>{const t=e.target.closest?.('#nav [role=tab]');if(t&&t!==btn&&t.id!=='ttns-btn')show(false)},true);
})();
