/* ---- Chuyển tab: Bảng công, Lịch phòng, Nhân viên, Nhân sự, TKB, Lương, Ca đêm ---- */
(function(){
const el=id=>document.getElementById(id);
const T={bc:{b:el('nv-bc'),v:el('app')},
  lich:{b:el('nv-lich'),v:el('lich'),src:'lich.html'},
  ns:{b:el('nv-ns'),v:el('ns'),src:'ns.html'},
  hr:{b:el('nv-hr'),v:el('hr')},
  tk:{b:el('nv-tk'),v:el('tk'),open:()=>window.TkbTab&&window.TkbTab.open()},
  luong:{b:el('nv-luong'),v:el('luong'),open:()=>window.LuongTab&&window.LuongTab.open()},
  cd:{b:el('nv-cd'),v:el('cd')},
  cc:{b:el('nv-cc'),v:el('cc')}, /* camera tự bật/tắt theo tab: chamcong.js */
  vtt:{b:el('nv-vtt'),v:el('vtt'),open:()=>window.VatTuTruong&&window.VatTuTruong.open()}};
const ld=el('ld');let cur='',bcY=0;
function prep(o){if(!o.src||o.v.dataset.ok)return;o.v.dataset.ok='1';o.v.onload=()=>{o.v.classList.add('ready');if(!o.v.hidden)ld.hidden=true};o.v.src=o.src}
function show(t){
  if(!T[t]||T[t].b.hidden)t='bc';if(t===cur)return;if(cur==='bc')bcY=window.scrollY;const first=!cur;cur=t;
  for(const k in T){const o=T[k],on=k===t;if(on){prep(o);if(o.open)o.open()}o.v.hidden=!on;o.b.setAttribute('aria-selected',String(on))}
  try{const b=T[t].b,n=b.parentNode;n.scrollLeft=b.offsetLeft-(n.clientWidth-b.offsetWidth)/2}catch(e){}
  ld.hidden=!T[t].src||T[t].v.classList.contains('ready');
  if(t==='bc'&&!first){const a=T.bc.v;a.classList.remove('enter');void a.offsetWidth;a.classList.add('enter');setTimeout(()=>a.classList.remove('enter'),700);window.scrollTo(0,bcY)}
  if(t!=='bc'){['ed','st','pop','hrEd','hrPs'].forEach(i=>{const e=el(i);if(e)e.hidden=true});window.scrollTo(0,0)}
  try{localStorage.setItem('bc_tab',t)}catch(e){}
}
for(const k in T){T[k].b.onclick=()=>show(k);T[k].b.onpointerdown=()=>prep(T[k])}
addEventListener('load',()=>setTimeout(()=>prep(T.ns),800));
let t='bc';try{t=localStorage.getItem('bc_tab')||'bc'}catch(e){}
show(t);
})();
