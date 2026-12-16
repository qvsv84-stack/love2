/* Đồng bộ localStorage <-> Supabase (bảng app_store, không đăng nhập). Máy vẫn là bản chính khi mất mạng. */
(()=>{
const KEYS=['bc1','ns-hr','ns-tkb','ns-ps','cd-ca','ds-toa-nha','zonesText'];
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const set=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
let sb=null,busy=false,state='';
const b=document.createElement('button');b.type='button';b.className='btn';b.id='sbBtn';
b.style.cssText='position:fixed;left:12px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:8;min-height:44px;box-shadow:0 4px 14px rgba(0,0,0,.25)';
document.body.appendChild(b);
const show=s=>{state=s;b.textContent='☁ '+s};show('Đang nối…');
async function init(){
  if(sb)return true;
  try{sb=(await import('./supabase.js?t='+Date.now())).supabase;return true}
  catch(e){show('Ngoại tuyến');return false}
}
const editing=()=>!!document.querySelector('.sheet:not([hidden]),.modal:not([hidden])')||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement&&document.activeElement.tagName);
async function sync(pull){
  if(busy||!(await init()))return;
  if(!navigator.onLine){show('Ngoại tuyến');return}
  busy=true;
  try{
    const r=await sb.from('app_store').select('k,v');if(r.error)throw r.error;
    const remote={};r.data.forEach(x=>remote[x.k]=x.v);
    const MK='sb-base';let base={};try{base=JSON.parse(get(MK))||{}}catch(e){}
    const up=[],down=[],both=[];
    for(const k of KEYS){
      const l=get(k),c=k in remote?remote[k]:null;
      if(l===c){if(l!==null)base[k]=l;continue}
      if(c===null)up.push(k);
      else if(l===null||l===base[k])down.push(k);
      else if(c===base[k])up.push(k);
      else both.push(k);
    }
    /* cả máy và mạng cùng đổi: hỏi người dùng, không tự ghi đè */
    if(both.length&&pull&&!editing())(confirm('Dữ liệu trên máy này khác trên mạng ('+both.join(', ')+').\n\nOK = lấy bản TRÊN MẠNG\nHuỷ = giữ bản TRÊN MÁY')?down:up).push(...both);
    if(up.length){const w=await sb.from('app_store').upsert(up.map(k=>({k,v:get(k),updated_at:new Date().toISOString()})),{onConflict:'k'});if(w.error)throw w.error;up.forEach(k=>base[k]=get(k))}
    let changed=false;
    if(pull&&!editing())for(const k of down){const old=get(k);if(old!==null)set('sb-bak:'+k,old);if(set(k,remote[k])){base[k]=remote[k];changed=true}}
    set(MK,JSON.stringify(base));
    if(changed){location.reload();return}
    const wait=KEYS.some(k=>(get(k)!==null||k in remote)&&get(k)!==base[k]);
    show(wait?'Chờ đồng bộ':'Đã lưu');
  }catch(e){show('Lỗi lưu');b.title=e&&e.message||String(e)}
  finally{busy=false}
}
/* chạm nút = đồng bộ ngay */
b.onclick=async()=>{await sync(true);if(state!=='Đã lưu')alert('Chưa đồng bộ được: '+(b.title||state))};
addEventListener('online',()=>sync(true));
document.addEventListener('visibilitychange',()=>sync(!document.hidden));
setInterval(()=>{if(!document.hidden)sync(false)},15000);
sync(true);
})();
