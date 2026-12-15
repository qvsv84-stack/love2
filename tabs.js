/* ---- Tab Lịch phòng + Nhân viên (iframe) ---- */
(function(){
const T={bc:{b:document.getElementById('nv-bc'),v:document.getElementById('app')},
  lich:{b:document.getElementById('nv-lich'),v:document.getElementById('lich'),src:'lich.html'},
  ns:{b:document.getElementById('nv-ns'),v:document.getElementById('ns'),src:'ns.html'},
  hr:{b:document.getElementById('nv-hr'),v:document.getElementById('hr')},
  cd:{b:document.getElementById('nv-cd'),v:document.getElementById('cd')}};
const ld=document.getElementById('ld');let cur='',bcY=0;
function prep(o){if(!o.src||o.v.dataset.ok)return;o.v.dataset.ok='1';o.v.onload=()=>{o.v.classList.add('ready');if(!o.v.hidden)ld.hidden=true};o.v.src=o.src}
function show(t){
  if(!T[t])t='bc';if(t===cur)return;if(cur==='bc')bcY=window.scrollY;const first=!cur;cur=t;
  for(const k in T){const o=T[k],on=k===t;if(on)prep(o);o.v.hidden=!on;o.b.setAttribute('aria-selected',String(on))}
  ld.hidden=!T[t].src||T[t].v.classList.contains('ready');
  if(t==='bc'&&!first){const a=T.bc.v;a.classList.remove('enter');void a.offsetWidth;a.classList.add('enter');setTimeout(()=>a.classList.remove('enter'),700);window.scrollTo(0,bcY)}
  if(t!=='bc'){['ed','st','pop','hrPs'].forEach(i=>{const e=document.getElementById(i);if(e)e.hidden=true});window.scrollTo(0,0)}
  try{localStorage.setItem('bc_tab',t)}catch(e){}
}
for(const k in T){T[k].b.onclick=()=>show(k);T[k].b.onpointerdown=()=>prep(T[k])}
addEventListener('load',()=>setTimeout(()=>prep(T.ns),800));
let t='bc';try{t=localStorage.getItem('bc_tab')||'bc'}catch(e){}
show(t);
})();
