/* Đồng bộ localStorage <-> Supabase (bảng app_store, không đăng nhập).
   - Sửa trên máy: đẩy lên sau ~1,2 giây.
   - Máy khác sửa: nhận trong tối đa 3 giây (hỏi nhẹ k + updated_at), tức thì nếu Realtime chạy được.
   - Máy vẫn là bản chính khi mất mạng; không ghi đè khi cả hai cùng sửa (hỏi người dùng).
   - Trang chỉ tự tải lại khi người dùng đang rảnh (không mở bảng sửa, không gõ chữ). */
(()=>{
const KEYS=['bc1','ns-hr','ns-tkb','ns-ps','cd-ca','ds-toa-nha','zonesText','luong_hoso_v1','luong_thang_v1','wt-cfg'];
const IS=new Set(KEYS),BK='sb-base2';
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const set=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
/* chỉ nhớ dấu vân tay của bản đã đồng bộ, không nhân đôi dữ liệu (bc1 chứa cả file Excel) */
const hash=s=>{if(s==null)return null;let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)+'.'+s.length};
let base={};try{base=JSON.parse(get(BK))||{}}catch(e){}
(()=>{const o=get('sb-base');if(o===null)return;
  try{const x=JSON.parse(o)||{};for(const k in x)if(!(k in base)&&typeof x[k]==='string')base[k]=hash(x[k])}catch(e){}
  try{localStorage.removeItem('sb-base')}catch(e){}set(BK,JSON.stringify(base))})();
const saveBase=()=>set(BK,JSON.stringify(base));

/* ---------- nút trạng thái (nằm trong thanh tab, không che nội dung) ---------- */
const LAB={ok:'Đã đồng bộ',sync:'Đang đồng bộ…',wait:'Chờ đồng bộ',off:'Ngoại tuyến',err:'Lỗi đồng bộ',conf:'Máy và mạng khác nhau, chạm để chọn bản giữ',new:'Có bản mới, sẽ tự cập nhật khi bạn sửa xong'};
const b=document.createElement('button');b.type='button';b.id='sbBtn';b.className='sbtn';b.textContent='☁';
(document.getElementById('nav')||document.body).appendChild(b);
let state='',detail='';
const show=(s,t)=>{state=s;detail=t||'';b.dataset.s=s;const x=LAB[s]+(t?' ('+t+')':'');b.title=x;b.setAttribute('aria-label',x)};
function toast(t){document.querySelectorAll('.toast').forEach(x=>x.remove());const e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2600)}
show('sync');
try{if(sessionStorage.getItem('sb-note')){sessionStorage.removeItem('sb-note');toast('Đã cập nhật dữ liệu từ máy khác')}}catch(e){}

/* ---------- kết nối ---------- */
let sb=null,mod=null,rt=false;
async function init(){
  if(sb)return true;
  try{mod=await import('./supabase.js?v=4');sb=mod.supabase;listen();return true}
  catch(e){show('off','không nạp được supabase.js');return false}
}
function listen(){ /* Realtime chỉ để báo "có thay đổi"; nếu không chạy (vd. qua /sb của Vercel) thì dùng hỏi 3 giây/lần */
  try{const c=mod.realtime||sb;if(!c.channel)return; /* kết nối thẳng tới Supabase vì Vercel không chuyển tiếp WebSocket */
    c.channel('app_store_rt').on('postgres_changes',{event:'*',schema:'public',table:'app_store'},()=>sync()).subscribe(s=>{rt=s==='SUBSCRIBED'})}
  catch(e){rt=false}
}

/* ---------- có đang sửa dở không (kể cả trong các khung iframe) ---------- */
const typing=d=>{try{return /^(INPUT|TEXTAREA|SELECT)$/.test(d.activeElement&&d.activeElement.tagName)}catch(e){return false}};
function editing(){
  if(typing(document)||document.querySelector('.sheet:not([hidden]),.modal:not([hidden])'))return true;
  for(const f of document.querySelectorAll('iframe')){
    try{const d=f.contentDocument;if(d&&(typing(d)||d.querySelector('.mask.show')||(d.body&&d.body.dataset.editing)))return true}catch(e){}
  }
  return false;
}
const justReloaded=()=>{try{return Date.now()-(+sessionStorage.getItem('sb-rl')||0)<8000}catch(e){return false}};

/* ---------- bản trên mạng (chỉ tải giá trị của khoá nào đã đổi) ---------- */
const remoteVal={},stamp={};
async function pullRemote(){
  const r=await sb.from('app_store').select('k,updated_at');if(r.error)throw r.error;
  const seen=new Set(),need=[];
  r.data.forEach(x=>{if(!IS.has(x.k))return;seen.add(x.k);if(stamp[x.k]!==x.updated_at||!(x.k in remoteVal))need.push(x.k)});
  KEYS.forEach(k=>{if(!seen.has(k)){remoteVal[k]=null;delete stamp[k]}});
  if(need.length){const v=await sb.from('app_store').select('k,v,updated_at').in('k',need);if(v.error)throw v.error;
    v.data.forEach(x=>{remoteVal[x.k]=x.v;stamp[x.k]=x.updated_at})}
}

/* ---------- một vòng đồng bộ ---------- */
let busy=false,queued=null,last=0;
async function sync(o){
  o=o||{};
  if(busy){queued=queued||{};queued.ask=queued.ask||o.ask;return}
  if(!(await init()))return;
  if(!navigator.onLine){show('off');return}
  busy=true;last=Date.now();
  try{await cycle(o)}catch(e){show('err',e&&e.message||String(e))}
  finally{busy=false;if(queued){const q=queued;queued=null;sync(q)}}
}
async function cycle(o){
  dispatchEvent(new Event('sb-flush')); /* các tab ghi nốt dữ liệu đang chờ lưu */
  await pullRemote();
  const up=[],down=[],both=[],lv={};
  for(const k of KEYS){
    const l=get(k),c=remoteVal[k]==null?null:remoteVal[k],h=base[k];lv[k]=l;
    if(l===c){if(l===null)delete base[k];else base[k]=hash(l);continue}
    if(c===null)up.push(k);
    else if(l===null||hash(l)===h)down.push(k);
    else if(hash(c)===h)up.push(k);
    else both.push(k);
  }
  let conflict=[];
  if(both.length){
    if(o.ask&&!editing()){
      const takeNet=confirm('Dữ liệu trên máy này khác trên mạng ('+both.join(', ')+').\n\nOK = lấy bản TRÊN MẠNG\nHuỷ = giữ bản TRÊN MÁY');
      both.forEach(k=>{if(takeNet){set('sb-bak:'+k,lv[k]);down.push(k)}else up.push(k)});
    }else conflict=both;
  }
  /* đẩy bản trên máy lên mạng */
  if(up.length){
    const rows=up.map(k=>({k,v:lv[k],updated_at:new Date().toISOString()}));
    const w=await sb.from('app_store').upsert(rows,{onConflict:'k'}).select('k,updated_at');if(w.error)throw w.error;
    rows.forEach(r=>{base[r.k]=hash(r.v);remoteVal[r.k]=r.v});
    (w.data||[]).forEach(x=>{stamp[x.k]=x.updated_at});
  }
  /* nhận bản từ mạng về máy: chỉ khi đang rảnh */
  let applied=0,waitDown=false;
  if(down.length){
    if(editing()||justReloaded())waitDown=true;
    else{
      dispatchEvent(new Event('sb-flush'));
      for(const k of down){
        if(get(k)!==lv[k])continue; /* vừa đổi trong lúc đồng bộ, để vòng sau */
        if(set(k,remoteVal[k])){base[k]=hash(remoteVal[k]);applied++}
      }
    }
  }
  saveBase();
  if(applied){try{sessionStorage.setItem('sb-rl',String(Date.now()));sessionStorage.setItem('sb-note','1')}catch(e){}
    window.__sbReloading=true;location.reload();return}
  if(conflict.length)show('conf',conflict.join(', '));
  else if(waitDown)show('new');
  else show('ok');
}

/* ---------- khi nào đồng bộ ---------- */
let dt=0;const dirty=()=>{clearTimeout(dt);dt=setTimeout(()=>sync(),1200)};
try{ /* ghi localStorage từ trang chính */
  const P=Storage.prototype,si=P.setItem;
  P.setItem=function(k){const r=si.apply(this,arguments);if(this===localStorage&&IS.has(k))dirty();return r};
}catch(e){}
addEventListener('storage',e=>{if(!e.key||IS.has(e.key))dirty()}); /* ghi từ các khung iframe */
b.onclick=async()=>{show('sync');await sync({ask:true});toast(LAB[state]+(detail?': '+detail:''))};
addEventListener('online',()=>sync({ask:true}));
addEventListener('offline',()=>show('off'));
document.addEventListener('visibilitychange',()=>sync({ask:!document.hidden}));
setInterval(()=>{if(!document.hidden&&Date.now()-last>=(rt?20000:3000))sync()},1000);
sync({ask:true});
})();
