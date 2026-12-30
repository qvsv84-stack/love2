/* Đồng bộ localStorage <-> Supabase, sau khi đăng nhập (taikhoan.js).
   - Dữ liệu chung: bảng app_store. Biểu mẫu riêng từng người: bảng bieu_mau.
   - Sửa trên máy: đẩy lên sau ~1,2 giây.
   - Máy khác sửa: nhận trong tối đa 3 giây (hỏi nhẹ k + updated_at), tức thì nếu Realtime chạy được.
   - Máy vẫn là bản chính khi mất mạng; không ghi đè khi cả hai cùng sửa (hỏi người dùng).
   - Trang chỉ tự tải lại khi người dùng đang rảnh (không mở bảng sửa, không gõ chữ). */
(()=>{
const TK=window.TaiKhoan,KEYS=TK.KEYS,TEN=TK.TEN,bang=k=>TK.RIENG.includes(k)?'bieu_mau':'app_store';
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
const b=document.createElement('button');b.type='button';b.id='sbBtn';b.className='sbtn';b.innerHTML=Chung.icon('may');
(document.getElementById('nav')||document.body).appendChild(b);
let state='',detail='';
const show=(s,t)=>{state=s;detail=t||'';b.dataset.s=s;const x=LAB[s]+(t?' ('+t+')':'');b.title=x;b.setAttribute('aria-label',x)};
const toast=t=>Chung.toast(t,{ms:2600});
show('sync');
try{if(sessionStorage.getItem('sb-note')){sessionStorage.removeItem('sb-note');toast('Đã cập nhật dữ liệu từ máy khác')}}catch(e){}

/* ---------- kết nối ---------- */
const sb=TK.sb;let rt=false,nghe=false;
function listen(){ /* Realtime chỉ để báo "có thay đổi"; nếu không chạy thì hỏi 3 giây/lần */
  if(nghe)return;nghe=true;
  try{TK.rt.channel('app_store_rt').on('postgres_changes',{event:'*',schema:'public',table:'app_store'},()=>sync()).subscribe(s=>{rt=s==='SUBSCRIBED'})}
  catch(e){rt=false}
}

/* ---------- có đang sửa dở không (kể cả trong các khung iframe) ---------- */
const typing=d=>{try{return /^(INPUT|TEXTAREA|SELECT)$/.test(d.activeElement&&d.activeElement.tagName)}catch(e){return false}};
function editing(){
  if(typing(document)||'editing' in document.body.dataset||document.querySelector('.sheet:not([hidden]),.modal:not([hidden])'))return true;
  for(const f of document.querySelectorAll('iframe')){
    try{const d=f.contentDocument;if(d&&(typing(d)||d.querySelector('.mask.show')||(d.body&&d.body.dataset.editing)))return true}catch(e){}
  }
  return false;
}
const justReloaded=()=>{try{return Date.now()-(+sessionStorage.getItem('sb-rl')||0)<8000}catch(e){return false}};

/* ---------- bản trên mạng (chỉ tải giá trị của khoá nào đã đổi) ---------- */
const remoteVal={},stamp={};
async function pullRemote(){
  await Promise.all(['app_store','bieu_mau'].map(async t=>{
    const ks=KEYS.filter(k=>bang(k)===t),r=await sb.from(t).select('k,updated_at').in('k',ks);if(r.error)throw r.error;
    const seen=new Set(),need=[];
    r.data.forEach(x=>{seen.add(x.k);if(stamp[x.k]!==x.updated_at||!(x.k in remoteVal))need.push(x.k)});
    ks.forEach(k=>{if(!seen.has(k)){remoteVal[k]=null;delete stamp[k]}});
    if(need.length){const v=await sb.from(t).select('k,v,updated_at').in('k',need);if(v.error)throw v.error;
      v.data.forEach(x=>{remoteVal[x.k]=x.v;stamp[x.k]=x.updated_at})}
  }));
}
/* chỉ ghi khi bản trên mạng vẫn là bản mình vừa xem; người khác vừa ghi trước thì trả false để so lại */
async function ghi(k,v){
  const t=sb.from(bang(k)),r=await(stamp[k]?t.update({v}).eq('k',k).eq('updated_at',stamp[k]):t.insert({k,v})).select('k,updated_at');
  if(r.error&&r.error.code!=='23505')throw r.error;
  if(r.error||!r.data.length){delete stamp[k];delete remoteVal[k];return false}
  base[k]=hash(v);remoteVal[k]=v;stamp[k]=r.data[0].updated_at;return true;
}

/* ---------- một vòng đồng bộ ---------- */
let busy=false,queued=null,last=0;
async function sync(o){
  o=o||{};
  if(busy){queued=queued||{};queued.ask=queued.ask||o.ask;return}
  if(!TK.dangMo())return;
  listen();
  if(!navigator.onLine){show('off');return}
  busy=true;last=Date.now();
  try{await cycle(o)}catch(e){show('err',e&&(e.message||e.code)||'máy chủ không trả lời');TK.kiemTra()}
  finally{busy=false;dispatchEvent(new Event('sb-xong'));if(queued){const q=queued;queued=null;sync(q)}}
}
async function cycle(o){
  dispatchEvent(new Event('sb-flush')); /* các tab ghi nốt dữ liệu đang chờ lưu */
  await pullRemote();
  const up=[],down=[],both=[],lv={};
  for(const k of KEYS){
    const l=get(k),c=remoteVal[k]==null?null:remoteVal[k],h=base[k];lv[k]=l;
    if(l===c){if(l===null)delete base[k];else base[k]=hash(l);continue}
    if(TK.chiDoc(k)){if(c!==null)down.push(k);continue} /* không có quyền ghi: chỉ nhận về */
    if(c===null)up.push(k);
    else if(l===null||hash(l)===h)down.push(k);
    else if(hash(c)===h)up.push(k);
    else both.push(k);
  }
  let conflict=[];const tuChoi=[];
  if(both.length){
    if(o.ask&&!editing()){
      const takeNet=confirm('Dữ liệu trên máy này khác trên mạng ('+both.map(k=>TEN[k]||k).join(', ')+').\n\nOK = lấy bản TRÊN MẠNG\nHuỷ = giữ bản TRÊN MÁY');
      both.forEach(k=>{if(takeNet){set('sb-bak:'+k,lv[k]);down.push(k)}else up.push(k)});
    }else conflict=both;
  }
  /* đẩy bản trên máy lên mạng */
  if(up.length){
    for(const k of up){
      try{if(!await ghi(k,lv[k])){queued=queued||{};queued.ask=queued.ask||o.ask}}
      catch(e){if(!/^(22|23|42)/.test(e&&e.code||''))throw e;tuChoi.push((TEN[k]||k)+': '+e.message)} /* máy chủ từ chối riêng khoá này: các khoá khác vẫn đồng bộ tiếp */
    }
    saveBase();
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
  if(tuChoi.length)show('err',tuChoi.join('; '));
  else if(conflict.length)show('conf',conflict.map(k=>TEN[k]||k).join(', '));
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
setInterval(()=>{if(!document.hidden&&TK.dangMo()&&Date.now()-last>=(rt?20000:3000))sync()},1000);
/* cho taikhoan.js: đẩy hết dữ liệu trên máy lên mạng, trả về true nếu không còn gì chờ */
const conLai=()=>KEYS.some(k=>{const l=get(k);return l!==null&&hash(l)!==base[k]});
window.DongBo={chay:()=>sync(),dayHet:async()=>{
  for(let i=0;i<20;i++){while(busy)await new Promise(r=>setTimeout(r,100));await sync();if(!busy&&!queued)break}
  return !conLai()}};
sync({ask:true});
})();
