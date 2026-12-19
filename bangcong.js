(()=>{
const NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main',RNS='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CN=n=>{let s='';while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s};
const CI=s=>[...s].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0);
const xml=s=>new DOMParser().parseFromString(s,'text/xml');
const num=v=>typeof v==='number'?v:(typeof v==='string'&&v.trim()!==''&&!isNaN(v)?+v:null);
const str=v=>v==null?'':String(v);
const fmt=n=>(Math.round(n*100)/100).toLocaleString('vi-VN');
const rd=n=>String(Math.round(n*1e6)/1e6);
let S={rows:[],meta:{name:'',code:'',m:new Date().getMonth()+1,y:new Date().getFullYear()},setup:{F:[],G:[],H:[],I:[]},fn:'',b64:'',sp:'',sn:''};
let ed=null,q='',tmr;
const dm=()=>new Date(S.meta.y,S.meta.m,0).getDate();
const ap=r=>r.d.reduce((a,v)=>a+(v||0),0);
const asum=r=>ap(r)+(r.AQ||0)+(r.AR||0);
const key=r=>str(r.D)+'|'+str(r.E).trim();
function toast(t){document.querySelectorAll('.toast').forEach(x=>x.remove());const e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.classList.add('out'),2400);setTimeout(()=>e.remove(),2700)}
let zipP=null;
function loadZip(){
  if(typeof JSZip!=='undefined')return Promise.resolve();
  return zipP||(zipP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    s.onload=()=>ok();s.onerror=()=>{s.remove();zipP=null;no(new Error('chưa tải được thư viện, hãy bật mạng'))};document.head.appendChild(s)}));
}
const idle=window.requestIdleCallback||(f=>setTimeout(f,300));
addEventListener('load',()=>idle(()=>loadZip().catch(()=>{})));
const timers=new WeakMap();
function openEl(el){clearTimeout(timers.get(el));el.classList.remove('out');el.hidden=false}
function closeEl(el){el.classList.add('out');clearTimeout(timers.get(el));timers.set(el,setTimeout(()=>{el.hidden=true;el.classList.remove('out')},210))}
function enter(){const a=$('#app');a.classList.remove('enter');void a.offsetWidth;a.classList.add('enter');clearTimeout(timers.get(a));timers.set(a,setTimeout(()=>a.classList.remove('enter'),700))}
async function busy(btn,fn){if(btn.classList.contains('busy'))return;const o=btn.textContent;btn.classList.add('busy');btn.textContent='Đang xuất…';await new Promise(r=>setTimeout(r,60));try{await fn()}finally{if(btn.isConnected){btn.classList.remove('busy');btn.textContent=o}}}
let pend=false;
function flush(){clearTimeout(tmr);if(!pend)return;pend=false;try{localStorage.setItem('bc1',JSON.stringify(S))}catch(e){}}
function save(){pend=true;clearTimeout(tmr);tmr=setTimeout(flush,400)}
// ghi nốt khi rời trang / ẩn tab / sync.js yêu cầu (trừ lúc sync đang nạp bản mới từ mạng)
addEventListener('sb-flush',flush);
addEventListener('pagehide',()=>{if(!window.__sbReloading)flush()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!window.__sbReloading)flush()});
try{const j=localStorage.getItem('bc1');if(j)S=Object.assign(S,JSON.parse(j))}catch(e){}
async function parse(buf,fn){
  await loadZip();
  const zip=await JSZip.loadAsync(buf);
  const ss=zip.file('xl/sharedStrings.xml');let sst=[];
  if(ss)sst=[...xml(await ss.async('string')).getElementsByTagName('si')].map(si=>[...si.getElementsByTagName('t')].map(t=>t.textContent).join(''));
  const val=c=>{if(!c)return '';const t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0];
    if(t==='inlineStr')return [...c.getElementsByTagName('t')].map(x=>x.textContent).join('');
    if(!v)return '';if(t==='s')return sst[+v.textContent]??'';if(t==='str'||t==='e'||t==='b')return v.textContent;
    const n=parseFloat(v.textContent);return isNaN(n)?v.textContent:n};
  const wb=xml(await zip.file('xl/workbook.xml').async('string'));
  const rel=xml(await zip.file('xl/_rels/workbook.xml.rels').async('string'));
  const tg={};[...rel.getElementsByTagName('Relationship')].forEach(r=>tg[r.getAttribute('Id')]=r.getAttribute('Target'));
  let cs=null,setup=null;
  for(const sh of wb.getElementsByTagName('sheet')){
    const name=sh.getAttribute('name');let p=tg[sh.getAttributeNS(RNS,'id')];p=p.startsWith('/')?p.slice(1):'xl/'+p;
    const doc=xml(await zip.file(p).async('string'));
    const cells={};for(const c of doc.getElementsByTagName('c'))cells[c.getAttribute('r')]=c;
    if(name==='Setup')setup={cells};
    else if(!cs&&str(val(cells.A5))==='Mã công trình'&&str(val(cells.E5))==='Họ tên')cs={name,p,doc,cells};
  }
  if(!cs)throw new Error('không thấy sheet bảng công (có ô A5 "Mã công trình")');
  const rows=[];
  for(const re of cs.doc.getElementsByTagName('row')){
    const r=+re.getAttribute('r');if(r<9)continue;
    const m={},st={};
    for(const c of re.children){const col=CI(c.getAttribute('r').replace(/\d+/g,''));st[col]=c.getAttribute('s');m[col]=val(c)}
    if(!str(m[4])&&!str(m[5]))continue;
    rows.push({D:str(m[4]),E:str(m[5]),F:str(m[6]),G:str(m[7]),H:str(m[8]),I:str(m[9]),J:str(m[10])||'Công',
      d:Array.from({length:31},(_,i)=>num(m[11+i])),AQ:num(m[43]),AR:num(m[44]),AT:num(m[46]),AU:num(m[47]),AV:num(m[48]),AW:str(m[49]),st});
  }
  const lst={F:[],G:[],H:[],I:[]};
  if(setup){const map={F:'A',G:'F',H:'D',I:'H'};
    for(const k in map)for(let r=3;r<40;r++){const v=str(val(setup.cells[map[k]+r])).trim();if(v&&!lst[k].includes(v))lst[k].push(v)}}
  const c=cs.cells;
  S={rows,setup:lst,fn,sp:cs.p,sn:cs.name,
    b64:btoa(Array.from(new Uint8Array(buf),b=>String.fromCharCode(b)).join('')),
    meta:{name:str(val(c.B2)),code:str(val(c.B3)),m:num(val(c.V1))||1,y:num(val(c.Z1))||new Date().getFullYear()}};
  save();render();enter();
  dispatchEvent(new Event('bangcong'));
}
function rowXml(r,o,stt,N){
  const s=c=>o.st[c]!=null&&o.st[c]!==''?` s="${o.st[c]}"`:'';
  const ref=c=>CN(c)+r;
  const T=(c,v)=>v===''||v==null?`<c r="${ref(c)}"${s(c)}/>`:`<c r="${ref(c)}"${s(c)} t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
  const V=(c,v)=>v==null?`<c r="${ref(c)}"${s(c)}/>`:`<c r="${ref(c)}"${s(c)}><v>${rd(v)}</v></c>`;
  const P=ap(o);let x=`<row r="${r}">`;
  x+=`<c r="A${r}"${s(1)} t="str"><f>$B$3</f><v>${esc(S.meta.code)}</v></c>`;
  x+=`<c r="B${r}"${s(2)} t="str"><f>$B$2</f><v>${esc(S.meta.name)}</v></c>`;
  x+=stt?`<c r="C${r}"${s(3)}><f>IF(D${r}="","",SUBTOTAL(3,D$8:$D${r}))</f><v>${stt}</v></c>`:`<c r="C${r}"${s(3)} t="str"><f>IF(D${r}="","",SUBTOTAL(3,D$8:$D${r}))</f><v></v></c>`;
  x+=T(4,o.D)+T(5,o.E)+T(6,o.F)+T(7,o.G)+T(8,o.H)+T(9,o.I)+T(10,o.J);
  for(let i=0;i<31;i++)x+=V(11+i,o.d[i]);
  x+=`<c r="AP${r}"${s(42)}><f>SUM(K${r}:AO${r})</f><v>${rd(P)}</v></c>`+V(43,o.AQ)+V(44,o.AR);
  x+=`<c r="AS${r}"${s(45)}><f>AP${r}+AQ${r}+AR${r}</f><v>${rd(asum(o))}</v></c>`;
  return x+V(46,o.AT)+V(47,o.AU)+V(48,o.AV)+T(49,o.AW)+'</row>';
}
function normalizeRows(){
  const rows=S.rows,out=[],hasD=r=>r.d.some(v=>v!=null)||[r.AQ,r.AR,r.AT,r.AU,r.AV].some(v=>v!=null)||!!r.AW;
  let i=0;
  while(i<rows.length){
    let j=i;while(j+1<rows.length&&key(rows[j+1])===key(rows[i]))j++;
    const g=rows.slice(i,j+1),k2=r=>r.I+'|'+r.J,dk=new Set(g.filter(hasD).map(k2)),se=new Set();
    const keep=g.filter(r=>{if(hasD(r))return true;const k=k2(r);if(dk.has(k)||se.has(k))return false;se.add(k);return true});
    const p=g[0],mkr=(jj,ii)=>({...blank(jj,ii),D:p.D,E:p.E,F:p.F,G:p.G,H:p.H});
    if(!keep.some(r=>r.J==='Công'))keep.unshift(mkr('Công','Thường'));
    if(!keep.some(r=>r.J==='Giờ'))keep.push(mkr('Giờ','Tăng ca thường'));
    out.push(...keep);i=j+1;
  }
  if(out.length!==rows.length||out.some((r,n)=>r!==rows[n])){S.rows=out;save()}
}
async function build(){
  await loadZip();
  normalizeRows();
  const zip=await JSZip.loadAsync(S.b64,{base64:true});
  const doc=xml(await zip.file(S.sp).async('string'));
  const rows=S.rows,N=8+Math.max(rows.length,1),dim=dm(),{m,y}=S.meta;
  const sd=doc.getElementsByTagName('sheetData')[0];
  const rowEl=r=>[...sd.children].find(e=>e.getAttribute('r')==r);
  const cell=(r,col)=>{const re=rowEl(r),rf=CN(col)+r;let c=[...re.children].find(e=>e.getAttribute('r')===rf);
    if(!c){c=doc.createElementNS(NS,'c');c.setAttribute('r',rf);const nx=[...re.children].find(e=>CI(e.getAttribute('r').replace(/\d+/g,''))>col);re.insertBefore(c,nx||null)}return c};
  const mk=(n,t)=>{const e=doc.createElementNS(NS,n);if(t!=null)e.textContent=t;return e};
  const setC=(c,o)=>{while(c.firstChild)c.removeChild(c.firstChild);c.removeAttribute('t');
    if(o.i!=null){c.setAttribute('t','inlineStr');const is=mk('is'),t=mk('t',o.i);t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');is.appendChild(t);c.appendChild(is);return}
    if(o.f)c.appendChild(mk('f',o.f));
    if(o.v!=null){if(typeof o.v==='string')c.setAttribute('t','str');c.appendChild(mk('v',typeof o.v==='number'?rd(o.v):o.v))}};
  const setV=(c,v)=>{[...c.getElementsByTagName('v')].forEach(x=>c.removeChild(x));c.removeAttribute('t');
    if(typeof v==='string')c.setAttribute('t','str');c.appendChild(mk('v',typeof v==='number'?rd(v):v))};
  setC(cell(2,2),{i:S.meta.name});setC(cell(3,2),{i:S.meta.code});
  setC(cell(1,22),{v:m});setC(cell(1,26),{v:y});
  for(let i=0;i<31;i++){
    const ok=i<dim;
    setV(cell(5,11+i),ok?Math.round((Date.UTC(y,m-1,i+1)-Date.UTC(1899,11,30))/864e5):'');
    setV(cell(6,11+i),ok?['CN','T2','T3','T4','T5','T6','T7'][new Date(y,m-1,i+1).getDay()]:'');
  }
  const R=`$J$9:$J$${N}`;
  for(let i=0;i<31;i++){let a=0,b=0;rows.forEach(r=>{if(r.J==='Công')a+=r.d[i]||0;else if(r.J==='Giờ')b+=r.d[i]||0});
    const L=CN(11+i),col=11+i;
    setC(cell(7,col),{f:`SUMIFS(${L}$9:${L}$${N},${R},"Công")`,v:a});
    setC(cell(8,col),{f:`SUMIFS(${L}$9:${L}$${N},${R},"Giờ")`,v:b});
    setC(cell(3,col),{f:`${L}7+${L}8/8`,v:a+b/8});}
  const fn={42:r=>ap(r),43:r=>r.AQ||0,44:r=>r.AR||0,45:asum};
  for(const col of [42,43,44,45]){const L=CN(col);let a=0,b=0;
    rows.forEach(r=>{if(r.J==='Công')a+=fn[col](r);else if(r.J==='Giờ')b+=fn[col](r)});
    setC(cell(7,col),{f:`SUMIFS(${L}$9:${L}$${N},${R},"Công")`,v:a});
    setC(cell(8,col),{f:`SUMIFS(${L}$9:${L}$${N},${R},"Giờ")`,v:b});
    if(col===42)setC(cell(3,42),{f:'AP7+AP8/8',v:a+b/8});}
  [[46,'AT'],[47,'AU'],[48,'AV']].forEach(([col,L])=>setC(cell(7,col),{f:`SUM(${L}9:${L}${N})`,v:rows.reduce((a,r)=>a+(r[L]||0),0)}));
  [...sd.children].filter(e=>+e.getAttribute('r')>=9).forEach(e=>sd.removeChild(e));
  let stt=0,x='';rows.forEach((r,i)=>{if(r.D)stt++;x+=rowXml(9+i,r,r.D?stt:0,N)});
  const frag=xml(`<sheetData xmlns="${NS}">${x}</sheetData>`);
  [...frag.documentElement.children].forEach(e=>sd.appendChild(doc.importNode(e,true)));
  let st=await zip.file('xl/styles.xml').async('string');
  const dn=(st.match(/<dxf>/g)||[]).length;
  st=st.replace(/<dxfs count="\d+"/,`<dxfs count="${dn+1}"`).replace('</dxfs>','<dxf><fill><patternFill patternType="solid"><bgColor rgb="FFFEE2E2"/></patternFill></fill></dxf></dxfs>');
  let s=new XMLSerializer().serializeToString(doc);
  s='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n'+s.replace(/^<\?xml[^>]*\?>\s*/,'');
  s=s.replace(/<dimension ref="A1:AW\d+"/,`<dimension ref="A1:AW${N}"`)
    .replace(/(<autoFilter ref="A5:AW)\d+"/,`$1${N}"`)
    .replace(/sqref="J9:J\d+"/,`sqref="J9:J${N}"`)
    .replace(/<xm:sqref>F9:F10 F13:F\d+<\/xm:sqref>/,`<xm:sqref>F9:F${N}</xm:sqref>`)
    .replace(/<xm:sqref>I9:I\d+<\/xm:sqref>/,`<xm:sqref>I9:I${N}</xm:sqref>`)
    .replace(/<conditionalFormatting sqref="K9:AO\d+"><cfRule type="expression" dxfId="\d+" priority="9999">.*?<\/conditionalFormatting>/g,'')
    .replace('<dataValidations',`<conditionalFormatting sqref="K9:AO${N}"><cfRule type="expression" dxfId="${dn}" priority="9999"><formula>K$6="CN"</formula></cfRule></conditionalFormatting><dataValidations`);
  zip.file(S.sp,s);
  zip.file('xl/styles.xml',st);
  let w=await zip.file('xl/workbook.xml').async('string');
  w=w.replace(/<calcPr ([^>]*?)\/>/,(m,x)=>'<calcPr '+x.replace(/\s*fullCalcOnLoad="[^"]*"/g,'')+' fullCalcOnLoad="1"/>').replace(new RegExp(`('${S.sn.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}'!\\$A\\$5:\\$AW\\$)\\d+`),`$1${N}`);
  zip.file('xl/workbook.xml',w);
  zip.remove('xl/calcChain.xml');
  const rl=zip.file('xl/_rels/workbook.xml.rels');if(rl)zip.file('xl/_rels/workbook.xml.rels',(await rl.async('string')).replace(/<Relationship [^>]*calcChain[^>]*\/>/,''));
  const ct=zip.file('[Content_Types].xml');if(ct)zip.file('[Content_Types].xml',(await ct.async('string')).replace(/<Override [^>]*calcChain[^>]*\/>/,''));
  return zip.generateAsync({type:'uint8array',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
async function saveOut(name,data,mime){
  let d=null;try{d=await claude.use('downloads')}catch(e){}
  if(d){await d.save({filename:name,data});return}
  const blob=new Blob([data],{type:mime}),file=new File([blob],name,{type:mime});
  if(mime==='image/png'&&navigator.canShare&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file]});return}catch(e){if(e&&e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function sheetPng(u8){
  const z=await JSZip.loadAsync(u8);
  const ssx=z.file('xl/sharedStrings.xml');
  const sst=ssx?[...xml(await ssx.async('string')).getElementsByTagName('si')].map(si=>[...si.getElementsByTagName('t')].map(t=>t.textContent).join('')):[];
  const doc=xml(await z.file(S.sp).async('string'));
  const NC=49,cells={};let maxR=0;
  for(const c of doc.getElementsByTagName('c')){
    const m=/^([A-Z]+)(\d+)$/.exec(c.getAttribute('r')),col=CI(m[1]),r=+m[2];if(col>NC)continue;
    const t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0];let tx='',isn=false;
    if(t==='inlineStr')tx=[...c.getElementsByTagName('t')].map(x=>x.textContent).join('');
    else if(v){tx=v.textContent;if(t==='s')tx=sst[+tx]??'';else if(!t&&tx!==''&&!isNaN(+tx))isn=true}
    if(isn){const n=+tx;tx=(r===5&&col>=11&&col<=41)?String(new Date(Date.UTC(1899,11,30)+n*864e5).getUTCDate()):String(Math.round(n*100)/100)}
    if(tx!==''){cells[r+','+col]=tx;if(r>maxR)maxR=r}
  }
  const merges={},inM=new Set();
  for(const mc of doc.getElementsByTagName('mergeCell')){
    const [p,q]=mc.getAttribute('ref').split(':'),a=/^([A-Z]+)(\d+)$/.exec(p),b=/^([A-Z]+)(\d+)$/.exec(q);
    const c1=CI(a[1]),r1=+a[2],c2=CI(b[1]),r2=+b[2];merges[r1+','+c1]={c2,r2};
    for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++)if(r!==r1||c!==c1)inM.add(r+','+c)}
  const cv=document.createElement('canvas'),cx=cv.getContext('2d'),F=(w,sz)=>`${w} ${sz}px -apple-system,"Segoe UI",Roboto,Arial,sans-serif`;
  const mw=(t,f)=>{cx.font=f;return cx.measureText(t).width};
  const W=[0];
  for(let c=1;c<=NC;c++){let w=c<=4?28:c===5?140:c<=10?88:c<=41?30:c===49?120:80;
    if(c<=10||c>=42)for(let r=9;r<=maxR;r++){const t=cells[r+','+c];if(t)w=Math.max(w,mw(t,F('',13))+14)}
    if(c<=10||c>=42)for(const r of [5]){const t=cells[r+','+c];if(t)w=Math.max(w,Math.max(...t.split(/\s+/).map(x=>mw(x,F('bold',13))))+14)}
    W[c]=Math.ceil(w)}
  const wrap=(t,mx,f)=>{const ws=t.split(/\s+/),ls=[];let cur='';
    for(const w of ws){const n=cur?cur+' '+w:w;if(cur&&mw(n,f)>mx){ls.push(cur);cur=w}else cur=n}if(cur)ls.push(cur);return ls};
  let hh=2;for(let c=1;c<=NC;c++){const t=cells['5,'+c];const mg=merges['5,'+c];if(t&&mg&&mg.r2===6)hh=Math.max(hh,wrap(t,W[c]-8,F('bold',13)).length)}
  const H=[0];for(let r=1;r<=maxR;r++)H[r]=r===1?30:(r===2||r===3)?24:r===4?8:(r===5||r===6)?Math.max(22,Math.ceil((hh*16+8)/2)):22;
  const xs=[0];for(let c=1;c<=NC;c++)xs[c]=xs[c-1]+W[c];
  const ys=[0];for(let r=1;r<=maxR;r++)ys[r]=ys[r-1]+H[r];
  const TW=xs[NC],TH=ys[maxR],sc=Math.min(2,Math.sqrt(12e6/(TW*TH)));
  cv.width=Math.round(TW*sc);cv.height=Math.round(TH*sc);cx.scale(sc,sc);
  cx.fillStyle='#fff';cx.fillRect(0,0,TW,TH);
  const cn=c=>cells['6,'+c]==='CN';
  const L=c=>xs[c-1],R=c=>xs[c];
  cx.textBaseline='middle';
  for(let r=1;r<=maxR;r++)for(let c=1;c<=NC;c++){
    const k=r+','+c;if(inM.has(k))continue;
    const mg=merges[k],c2=mg?mg.c2:c,r2=mg?mg.r2:r,x=L(c),y=ys[r-1],w=R(c2)-x,h=ys[r2]-y,t=cells[k]||'';
    const tbl=r>=5;let fill=null;
    if(r===5||r===6)fill=cn(c)&&c>=11&&c<=41?'#fecaca':'#dbe4f0';
    else if(r===7||r===8)fill='#fff2cc';
    else if(r>=9&&c>=11&&c<=41&&cn(c))fill='#fee2e2';
    if(fill){cx.fillStyle=fill;cx.fillRect(x,y,w,h)}
    if(tbl){cx.strokeStyle='#b8c0cc';cx.lineWidth=.8;cx.strokeRect(x+.4,y+.4,w-.8,h-.8)}
    if(!t||(c===1&&(r===7||r===8)))continue;
    const hdr=r===5||r===6||r===1,bold=hdr||r===7||r===8||(r===1);
    const f=F(bold?'bold':'',r===1?(c===13?17:15):13);
    cx.font=f;cx.fillStyle=(r===6&&cn(c))?'#b91c1c':'#1c2430';
    const left=!hdr&&(c===2||(c>=5&&c<=10)||c===49||((r<=3||r===7||r===8)&&c<=2));
    if(mg&&r2>r||(hdr&&w<mw(t,f)+8&&r>=5)){
      const ls=wrap(t,w-8,f),lh=16,y0=y+h/2-(ls.length-1)*lh/2;cx.textAlign='center';ls.forEach((l,i)=>cx.fillText(l,x+w/2,y0+i*lh))}
    else if(left){cx.textAlign='left';cx.fillText(t,x+5,y+h/2)}
    else{cx.textAlign='center';cx.fillText(t,x+w/2,y+h/2)}
  }
  for(const r of [7,8]){const t=cells[r+',1'];if(t){cx.font=F('bold',13);cx.fillStyle='#1c2430';cx.textAlign='left';cx.fillText(t,5,ys[r-1]+H[r]/2)}}
  const blob=await new Promise(res=>cv.toBlob(res,'image/png'));
  return new Uint8Array(await blob.arrayBuffer());
}
async function exportPng(){
  try{
    const data=await build();const png=await sheetPng(data);
    const name=(S.fn||'bang-cong.xlsx').replace(/^\d{4}_\d{1,2}/,S.meta.y+'_'+String(S.meta.m).padStart(2,'0')).replace(/\.xlsx?$/i,'')+'.png';
    await saveOut(name,png,'image/png');render();toast('Đã xuất '+name);
  }catch(e){if(!e||e.code!=='declined')toast('Lỗi xuất PNG: '+(e&&e.message||e))}
}
async function exportX(){
  try{
    const data=await build();
    const name=(S.fn||'bang-cong.xlsx').replace(/^\d{4}_\d{1,2}/,S.meta.y+'_'+String(S.meta.m).padStart(2,'0'));
    let d=null;try{d=await claude.use('downloads')}catch(e){}
    if(d)await d.save({filename:name,data});
    else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download=name;a.click()}
    render();toast('Đã xuất '+name);
  }catch(e){if(!e||e.code!=='declined')toast('Lỗi xuất file: '+(e&&e.message||e))}
}
function groups(){const g=[];S.rows.forEach((r,i)=>{const l=g[g.length-1];if(l&&key(S.rows[l.a])===key(r))l.b=i;else g.push({a:i,b:i})});return g}
function listHtml(gs){
  const ql=q.toLowerCase();let h='';
  gs.forEach(g=>{const r=S.rows[g.a];if(ql&&!(r.E+' '+r.D).toLowerCase().includes(ql))return;
    let c=0,t=0;for(let i=g.a;i<=g.b;i++){const x=S.rows[i];if(x.J==='Giờ')t+=ap(x);else c+=ap(x)}
    h+=`<div class="pc" data-i="${g.a}"><div><div class="n">${esc(r.E)||'(chưa có tên)'}</div><div class="m">${esc(r.D)||'Thời vụ'} · ${esc(r.F)} · ${esc(r.G)}</div></div><span class="sp"></span><div class="t"><b>${fmt(c)}</b> công<br>${fmt(t)} giờ</div></div>`});
  return h;
}
function render(){
  const m=S.meta;let tc=0,tg=0;S.rows.forEach(r=>{if(r.J==='Giờ')tg+=ap(r);else tc+=ap(r)});
  let h=`<div class="top"><div class="row"><div><h1>Công T${m.m}/${m.y}</h1><div class="sub">${esc(m.name)||'Chưa mở file'} · ${esc(m.code)}</div></div><span class="sp"></span>`+
   (S.rows.length||S.b64?`<button class="btn s" data-a="set">⚙</button>`:'')+`<button class="btn s" data-a="open">Mở file</button><button class="btn s" data-a="png"${S.b64?'':' disabled'}>PNG</button><button class="btn p s" data-a="exp"${S.b64?'':' disabled'}>Xuất xlsx</button></div></div>`;
  if(!S.b64){h+=`<div class="empty"><p><b>Chọn file Excel bảng công (.xlsx)</b></p><p>App đọc sheet bảng công, cho sửa/thêm, rồi xuất lại đúng mẫu gửi kế toán.</p><button class="btn p" data-a="open">Chọn file</button></div>`}
  else{
    const gs=groups();
    h+=`<div class="stats"><div class="stat"><b>${gs.length}</b><span>Nhân sự</span></div><div class="stat"><b>${fmt(tc)}</b><span>Tổng công</span></div><div class="stat"><b>${fmt(tg)}</b><span>Tổng giờ TC</span></div></div>
    <input class="srch" id="q" placeholder="Tìm tên hoặc mã nhân viên" value="${esc(q)}"><div id="list">${listHtml(gs)}`;
    h+=`</div><button class="btn p fab" data-a="add">＋ Thêm nhân viên</button>`;
  }
  $('#app').innerHTML=h;
}
$('#app').addEventListener('click',e=>{
  const a=e.target.closest('[data-a]'),p=e.target.closest('.pc[data-i]');
  if(p)return openEd(+p.dataset.i);
  if(!a)return;const k=a.dataset.a;
  if(k==='open')$('#file').click();else if(k==='exp')busy(a,exportX);else if(k==='png')busy(a,exportPng);else if(k==='set')openSet();else if(k==='add')addPerson();
});
$('#app').addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;$('#list').innerHTML=listHtml(groups())}});
$('#file').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{await parse(await f.arrayBuffer(),f.name);toast('Đã mở '+f.name)}catch(err){toast('Không đọc được file: '+err.message)}});
function tpl(j){const r=S.rows.find(x=>x.J===j)||S.rows[0];return r?{...r.st}:{}}
const blank=(j,i)=>({D:'',E:'',F:'',G:'CT',H:'Không',I:i,J:j,d:Array(31).fill(null),AQ:null,AR:null,AT:null,AU:null,AV:null,AW:'',st:tpl(j)});
function addPerson(){
  const a=S.rows.length;S.rows.push(blank('Công','Thường'),blank('Giờ','Tăng ca thường'));
  ed={a,b:a+1,cur:0,isNew:true};showEd();
}
function openEd(i){const k=key(S.rows[i]);let a=i,b=i;
  while(a>0&&key(S.rows[a-1])===k)a--;while(b<S.rows.length-1&&key(S.rows[b+1])===k)b++;
  ed={a,b,cur:0};showEd()}
const opts=(id,l)=>`<datalist id="${id}">${l.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`;
function showEd(){
  const r0=S.rows[ed.a],el=$('#ed');
  el.innerHTML=`<div class="hd row"><button class="btn s" data-e="close">← Xong</button><b class="sp" id="etitle" style="text-align:center">${esc(r0.E)||'Nhân viên mới'}</b><button class="btn s d" data-e="delp">Xóa NV</button></div>
  <div class="sec"><h3>Thông tin</h3><div class="g2">
   <div><label>Mã NV</label><input class="in" data-p="D" value="${esc(r0.D)}"></div>
   <div><label>Họ tên</label><input class="in" data-p="E" value="${esc(r0.E)}"></div>
   <div><label>Chức vụ</label><input class="in" data-p="F" list="lF" value="${esc(r0.F)}"></div>
   <div><label>Tình trạng</label><input class="in" data-p="G" list="lG" value="${esc(r0.G)}"></div>
   <div><label>Ca làm việc</label><input class="in" data-p="H" list="lH" value="${esc(r0.H)}"></div></div>
   ${opts('lF',S.setup.F)}${opts('lG',S.setup.G)}${opts('lH',S.setup.H)}</div>
  <div id="erows"></div>`;
  openEl(el);el.scrollTop=0;drawRows();
}
function drawRows(){
  const sx=$('#erows .tabs')?.scrollLeft||0;
  const r=S.rows[ed.a+ed.cur],dl=['Thường','Tăng ca thường','Tăng ca CN','Tăng ca lễ'];
  let tabs='';for(let i=ed.a;i<=ed.b;i++){const x=S.rows[i];tabs+=`<button class="tab${i-ed.a===ed.cur?' on':''}" data-e="tab" data-i="${i-ed.a}">${esc(x.J)} · ${esc(x.I)}</button>`}
  const ti=S.setup.I.length?S.setup.I:dl;
  $('#erows').innerHTML=`<div class="sec"><h3>Dòng công</h3><div class="tabs">${tabs}<button class="tab" data-e="addrow">＋ Thêm dòng</button></div>
   <div class="g2" style="margin-top:8px"><div><label>Thời gian</label><select class="in" data-r="I">${[...new Set([...ti,r.I])].map(x=>`<option${x===r.I?' selected':''}>${esc(x)}</option>`).join('')}</select></div>
   <div><label>Đơn vị</label><select class="in" data-r="J"><option${r.J==='Công'?' selected':''}>Công</option><option${r.J==='Giờ'?' selected':''}>Giờ</option></select></div></div></div>
  <div class="sec"><h3>Chấm công · T${S.meta.m}/${S.meta.y}</h3><div id="egrid"></div>
   <div class="row" style="margin-top:10px"><input class="in" id="fv" type="number" step="any" inputmode="decimal" value="${r.J==='Giờ'?8:1}" style="width:70px"><button class="btn s" data-e="f6">Điền T2–T7</button><button class="btn s" data-e="fall">Cả tháng</button><button class="btn s d" data-e="fclr">Xóa hết</button></div>
   <div class="tot"><div>Thực tế<b id="tap"></b></div><div>Tính lương<b id="tas"></b></div></div></div>
  <div class="sec"><h3>Khác (dòng này)</h3><div class="g2">
   ${[['AQ','Công/giờ lễ'],['AR','Phép năm'],['AT','BHYT'],['AU','Đồng phục'],['AV','Vi phạm']].map(([k,l])=>`<div><label>${l}</label><input class="in" type="number" step="any" inputmode="decimal" data-r="${k}" value="${r[k]??''}"></div>`).join('')}
   <div><label>Ghi chú</label><input class="in" data-r="AW" value="${esc(r.AW)}"></div></div>
   ${ed.b>ed.a?`<button class="btn d s" style="margin-top:10px" data-e="delr">Xóa dòng này</button>`:''}</div><div style="height:30px"></div>`;
  $('#erows .tabs').scrollLeft=sx;
  drawGrid();
}
function drawGrid(){
  const r=S.rows[ed.a+ed.cur],{m,y}=S.meta,n=dm(),off=(new Date(y,m-1,1).getDay()+6)%7;
  let h=['T2','T3','T4','T5','T6','T7','CN'].map(w=>`<div class="w${w==='CN'?' cn':''}">${w}</div>`).join('')+'<div></div>'.repeat(off);
  for(let i=0;i<n;i++){const cn=new Date(y,m-1,i+1).getDay()===0,v=r.d[i];
    h+=`<button class="dy${cn?' cn':''}${v!=null?' v':''}" data-e="day" data-i="${i}"><i>${i+1}</i><b>${v!=null?esc(rd(v)):''}</b></button>`}
  $('#egrid').innerHTML=`<div class="cal">${h}</div>`;sums();
}
function sums(){const r=S.rows[ed.a+ed.cur];$('#tap').textContent=fmt(ap(r));$('#tas').textContent=fmt(asum(r))}
function closeEd(){
  const r=S.rows[ed.a];
  if(ed.isNew&&!r.E&&!r.D&&S.rows.slice(ed.a,ed.b+1).every(x=>!ap(x)))S.rows.splice(ed.a,ed.b-ed.a+1);
  closeEl($('#ed'));ed=null;save();render();
}
let armed=null;
function arm(btn,label,fn){const id=btn.dataset.e||btn.dataset.s;if(armed===id){armed=null;return fn()}armed=id;const o=btn.textContent;btn.textContent=label;setTimeout(()=>{armed=null;if(btn.isConnected)btn.textContent=o},3000)}
$('#ed').addEventListener('click',e=>{
  const b=e.target.closest('[data-e]');if(!b)return;const k=b.dataset.e,r=S.rows[ed.a+ed.cur],n=dm();
  if(k==='close')closeEd();
  else if(k==='tab'){ed.cur=+b.dataset.i;drawRows()}
  else if(k==='addrow'){const j=r.J==='Công'?'Giờ':'Công';const x={...blank(j,j==='Giờ'?'Tăng ca thường':'Thường'),D:r.D,E:r.E,F:r.F,G:r.G,H:r.H,st:{...r.st}};
    S.rows.splice(ed.b+1,0,x);ed.b++;ed.cur=ed.b-ed.a;save();drawRows()}
  else if(k==='delr')arm(b,'Chạm lại để xóa',()=>{S.rows.splice(ed.a+ed.cur,1);ed.b--;ed.cur=0;save();drawRows()});
  else if(k==='delp')arm(b,'Chạm lại để xóa',()=>{S.rows.splice(ed.a,ed.b-ed.a+1);closeEl($('#ed'));ed=null;save();render();toast('Đã xóa nhân viên')});
  else if(k==='day')openPop(+b.dataset.i);
  else if(k==='fclr'){r.d=Array(31).fill(null);save();drawGrid()}
  else if(k==='f6'||k==='fall'){const v=num($('#fv').value);if(v==null)return toast('Nhập giá trị cần điền');
    for(let i=0;i<n;i++)if(k==='fall'||new Date(S.meta.y,S.meta.m-1,i+1).getDay()!==0)r.d[i]=v;save();drawGrid()}
});
$('#ed').addEventListener('input',e=>{
  const t=e.target,r=S.rows[ed.a+ed.cur];
  if(t.dataset.p){for(let i=ed.a;i<=ed.b;i++)S.rows[i][t.dataset.p]=t.value;if(t.dataset.p==='E')$('#etitle').textContent=t.value||'Nhân viên mới'}
  else if(t.dataset.r){const f=t.dataset.r;r[f]=['AQ','AR','AT','AU','AV'].includes(f)?num(t.value):t.value;
    if(f==='J'||f==='I'){drawRows();return}sums()}
  save();
});
let pd=0;
function openPop(i){pd=i;drawPop()}
function drawPop(){
  const r=S.rows[ed.a+ed.cur],{m,y}=S.meta,w=['CN','T2','T3','T4','T5','T6','T7'][new Date(y,m-1,pd+1).getDay()];
  const ch=r.J==='Giờ'?[1,2,3,4,6,8]:[1,0.5,0];
  const p=$('#pop'),fresh=p.hidden||p.classList.contains('out');
  p.innerHTML=`<div${fresh?' class="in"':''}><div class="row"><b>Ngày ${pd+1}/${m} (${w}) · ${esc(r.J)}</b><span class="sp"></span><button class="btn s" data-q="x">Đóng</button></div>
   <div class="chips">${ch.map(v=>`<button class="btn" data-q="v" data-v="${v}">${v}</button>`).join('')}<button class="btn d" data-q="v" data-v="">Xóa</button></div>
   <div class="row"><button class="btn" data-q="prev">‹</button><input class="in" id="pv" type="number" step="any" inputmode="decimal" placeholder="Số khác" value="${r.d[pd]??''}"><button class="btn p" data-q="ok">Lưu</button><button class="btn" data-q="next">›</button></div></div>`;
  openEl(p);
}
$('#pop').addEventListener('click',e=>{
  if(e.target.id==='pop'){closeEl($('#pop'));return}
  const b=e.target.closest('[data-q]');if(!b)return;const k=b.dataset.q,r=S.rows[ed.a+ed.cur],n=dm();
  const put=v=>{r.d[pd]=v;save();drawGrid()};
  if(k==='x')closeEl($('#pop'));
  else if(k==='v'){put(b.dataset.v===''?null:+b.dataset.v);closeEl($('#pop'))}
  else if(k==='ok'){put(num($('#pv').value));closeEl($('#pop'))}
  else{put(num($('#pv').value));pd=Math.min(n-1,Math.max(0,pd+(k==='next'?1:-1)));drawPop();$('#pv').focus()}
});
function openSet(){
  const m=S.meta,el=$('#st');
  el.innerHTML=`<div class="hd row"><button class="btn s" data-s="x">← Xong</button><b class="sp" style="text-align:center">Thông tin bảng công</b></div>
  <div class="sec"><div class="g2"><div><label>Tên công trình</label><input class="in" data-m="name" value="${esc(m.name)}"></div><div><label>Mã công trình</label><input class="in" data-m="code" value="${esc(m.code)}"></div>
  <div><label>Tháng</label><select class="in" data-m="m">${Array.from({length:12},(_,i)=>`<option${i+1===m.m?' selected':''}>${i+1}</option>`).join('')}</select></div>
  <div><label>Năm</label><input class="in" type="number" data-m="y" value="${m.y}"></div></div>
  <p class="sub">Đổi tháng/năm sẽ cập nhật ngày và thứ; ngày không có trong tháng mới sẽ bị xóa số liệu.</p>
  <button class="btn d s" data-s="reset">Xóa dữ liệu đã lưu trên máy</button></div>`;
  openEl(el);
}
$('#st').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;
  if(b.dataset.s==='x'){closeEl($('#st'));save();render()}
  else arm(b,'Chạm lại để xóa',()=>{try{localStorage.removeItem('bc1')}catch(e){}S.b64='';S.rows=[];closeEl($('#st'));render();enter()})});
$('#st').addEventListener('input',e=>{const f=e.target.dataset.m;if(!f)return;const m=S.meta;
  if(f==='m'||f==='y'){const v=+e.target.value;if(!v||(f==='y'&&v<2000))return;m[f]=v;const n=dm();
    let cut=false;S.rows.forEach(r=>{for(let i=n;i<31;i++)if(r.d[i]!=null){r.d[i]=null;cut=true}});if(cut)toast('Đã xóa số liệu ngày ngoài tháng')}
  else m[f]=e.target.value;save()});
window.BangCong={get:()=>({rows:S.rows,meta:S.meta,fn:S.fn})};
render();enter();
})();
