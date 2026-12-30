/* Đăng nhập, phân quyền và bảng Tài khoản. Nạp ngay sau chung.js.
   Quyền thật do Supabase (RLS) quyết định; ở đây chỉ ẩn/hiện giao diện cho đúng vai trò.
   localStorage là bản đệm để dùng khi mất mạng, bị xoá khi đăng xuất. */
(()=>{
const {esc,toast,icon}=Chung,root=document.documentElement,$=(s,o=document)=>o.querySelector(s);
const KEY='sb_publishable_jgRKlQFfL09zN_uU3P6SnQ_F_1UAJx9',DIRECT='https://cjswxglxyyqrcfbyyjer.supabase.co';
const CHUNG=['bc1','ns-hr','ns-tkb','ns-ps','cd-ca','ds-toa-nha','zonesText','wt-cfg','goc'];        /* bảng app_store */
const LUONG=['luong_goc','luong_hoso_v1','luong_thang_v1','luong-nhanvan-cs2-2026-11'];                      /* app_store, chỉ Quản lý */
const RIENG=['bcTuanSkyOne','dnp.v1','tvu.v1','de-xuat-vat-tu-v1','ttns','vat-tu-truong-v1'];                       /* bảng bieu_mau, riêng từng người */
const TEN={'goc':'Danh sách gốc','luong_goc':'Mức lương gốc','bc1':'Bảng công','ns-hr':'Nhân sự','ns-tkb':'Thời khóa biểu','ns-ps':'Lịch phát sinh','cd-ca':'Ca đêm','ds-toa-nha':'Nhân viên các toà',
  'zonesText':'Khu vực','wt-cfg':'Link Google Sheet','luong_hoso_v1':'Hồ sơ lương','luong_thang_v1':'Lương theo tháng','luong-nhanvan-cs2-2026-11':'Bảng lương cũ',
  'bcTuanSkyOne':'Báo cáo tuần','dnp.v1':'Đơn nghỉ phép','tvu.v1':'Thời vụ','de-xuat-vat-tu-v1':'Vật tư','ttns':'Phiếu nhân sự','vat-tu-truong-v1':'Vật tư trường cấp'};
const VAI={quan_ly:'Quản lý',giam_sat:'Giám sát'};
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const sb=supabase.createClient(location.origin+'/sb',KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'sb-auth'}});
/* Vercel không chuyển tiếp WebSocket nên Realtime nối thẳng, dùng cùng phiên đăng nhập */
const rt=supabase.createClient(DIRECT,KEY,{accessToken:async()=>{const {data}=await sb.auth.getSession();return data.session?data.session.access_token:null}});
let me=null;try{me=JSON.parse(get('sb-me'))}catch(e){}
let mo=!!me&&!get('sb-khoa');

/* ---------- màn hình đăng nhập ---------- */
const dn=document.createElement('div');dn.id='dn';
dn.innerHTML=`<form><img src="icon-192.png" width="64" height="64" alt=""><h1>Sky One</h1><p class="mut">Đăng nhập để tiếp tục</p>
<label for="dnE">Email</label><input class="in" id="dnE" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" required>
<label for="dnP">Mật khẩu</label><input class="in" id="dnP" type="password" autocomplete="current-password" required>
<label class="dnh"><input type="checkbox" id="dnH"> Hiện mật khẩu</label>
<p class="er" role="alert" hidden></p><button class="btn p" type="submit">Đăng nhập</button>
<p class="mut">Quên mật khẩu hoặc chưa có tài khoản: liên hệ Quản lý.</p></form><p class="dnt">Đang tải dữ liệu…</p>`;
document.body.appendChild(dn);
const bao=t=>{const e=$('.er',dn);e.textContent=t||'';e.hidden=!t};
$('#dnH').onchange=e=>{$('#dnP').type=e.target.checked?'text':'password'};
function khoa(t){mo=false;set('sb-khoa','1');root.classList.remove('cho');root.classList.add('khoa');if(me)$('#dnE').value=me.email||'';bao(t)}
/* chặn các tab ghi lại dữ liệu lúc rời trang rồi xoá sạch bản đệm */
function xoaMay(){window.__sbReloading=true;mo=false;const t=get('bc_tab');try{localStorage.clear()}catch(e){}if(t)set('bc_tab',t)}
const loi=e=>{const m=String(e&&(e.message||e.code)||'Máy chủ không trả lời.');
  return /invalid login/i.test(m)?'Email hoặc mật khẩu không đúng.':/fetch|network|load failed/i.test(m)?'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'
    :/rate|too many/i.test(m)?'Thử quá nhiều lần. Vui lòng đợi ít phút.':/not confirmed/i.test(m)?'Tài khoản chưa được xác nhận email.':/different from the old/i.test(m)?'Mật khẩu mới phải khác mật khẩu cũ.':/reauth|recent/i.test(m)?'Hãy đăng xuất, đăng nhập lại rồi đổi mật khẩu.':m};
const hoSo=id=>sb.from('thanh_vien').select('user_id,email,ho_ten,vai_tro,hoat_dong').eq('user_id',id).maybeSingle();

$('form',dn).onsubmit=async e=>{
  e.preventDefault();const nut=$('button',dn);if(nut.disabled)return;nut.disabled=true;bao('');
  try{
    const r=await sb.auth.signInWithPassword({email:$('#dnE').value.trim(),password:$('#dnP').value});if(r.error)throw r.error;
    const h=await hoSo(r.data.user.id);if(h.error){await sb.auth.signOut({scope:'local'});throw h.error}
    if(!h.data||!h.data.hoat_dong){await sb.auth.signOut({scope:'local'});throw Error('Tài khoản này chưa được cấp quyền dùng app.')}
    if(!nhanMay(h.data)){await sb.auth.signOut({scope:'local'});throw Error('Đã huỷ đăng nhập, dữ liệu trên máy còn nguyên.')}
    window.__sbReloading=true;location.reload();
  }catch(x){bao(loi(x));nut.disabled=false}
};
/* máy đang giữ dữ liệu của ai? */
function nhanMay(m){
  const auth=get('sb-auth');
  if(me&&me.user_id!==m.user_id){
    if(!confirm('Máy này còn dữ liệu của '+me.ho_ten+'. Phần chưa đồng bộ của người đó sẽ mất.\n\nOK = xoá và tiếp tục'))return false;
    xoaMay();if(auth)set('sb-auth',auth);
  }else if(m.vai_tro!=='quan_ly'&&LUONG.some(k=>get(k)!==null)){
    if(!me&&!confirm('Máy này còn dữ liệu lương. Nếu chưa chắc đã đồng bộ, hãy để Quản lý đăng nhập trên máy này trước.\n\nOK = xoá dữ liệu lương khỏi máy và tiếp tục'))return false;
    LUONG.forEach(k=>localStorage.removeItem(k));
  }
  set('sb-me',JSON.stringify(m));localStorage.removeItem('sb-khoa');return true;
}

/* ---------- kiểm tra phiên và quyền: lúc mở app, mỗi phút, khi đồng bộ lỗi ---------- */
let dangXem=false;
async function kiemTra(){
  if(!mo||dangXem||!navigator.onLine)return;dangXem=true;
  try{
    const s=await sb.auth.getSession();
    if(!s.data.session){if(!s.error||(s.error.status>=400&&s.error.status<500))khoa('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');return}
    const h=await hoSo(me.user_id);if(h.error)return;
    if(!h.data||!h.data.hoat_dong){xoaMay();await sb.auth.signOut({scope:'local'}).catch(()=>{});try{sessionStorage.setItem('sb-tin','Tài khoản đã bị khoá. Liên hệ Quản lý.')}catch(e){}location.reload();return}
    if(h.data.vai_tro!==me.vai_tro){if(h.data.vai_tro!=='quan_ly')LUONG.forEach(k=>localStorage.removeItem(k));set('sb-me',JSON.stringify(h.data));window.__sbReloading=true;location.reload();return}
    if(h.data.ho_ten!==me.ho_ten){me=h.data;set('sb-me',JSON.stringify(me));veNut()}
  }catch(e){}finally{dangXem=false}
}
async function dangXuat(){
  const ok=!window.DongBo||await DongBo.dayHet();
  if(!ok&&!confirm('Còn dữ liệu chưa đồng bộ lên mạng. Đăng xuất bây giờ sẽ mất phần đó.\n\nOK = vẫn đăng xuất'))return;
  xoaMay();await sb.auth.signOut({scope:'local'}).catch(()=>{});try{localStorage.removeItem('sb-auth')}catch(e){}location.reload();
}

/* ---------- nút trong menu và bảng Tài khoản ---------- */
const nut=document.createElement('button');nut.type='button';nut.id='accBtn';
const veNut=()=>{nut.innerHTML=icon('nguoi')+`<span><b>${esc(me.ho_ten)}</b><small>${VAI[me.vai_tro]}</small></span>`};
const sh=document.createElement('div');sh.id='acc';sh.className='sheet';sh.hidden=true;document.body.appendChild(sh);
const ngay=t=>new Date(t).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
let ds=[];
function ve(){
  const ql=me.vai_tro==='quan_ly';
  sh.innerHTML=`<div class="hd row"><b style="font-size:17px">Tài khoản</b><span class="sp"></span><button class="btn s" data-k="dong">Đóng</button></div>
<div class="sec"><h3>${esc(me.ho_ten)}</h3><p class="mut">${esc(me.email)} · ${VAI[me.vai_tro]}</p><button class="btn d" data-k="xuat" style="width:100%">Đăng xuất</button></div>
<form class="sec" data-f="mk"><h3>Đổi mật khẩu</h3><label for="mk1">Mật khẩu mới (ít nhất 8 ký tự)</label><input class="in" id="mk1" type="password" minlength="8" autocomplete="new-password" required>
<label for="mk2" style="margin-top:8px">Nhập lại</label><input class="in" id="mk2" type="password" minlength="8" autocomplete="new-password" required><button class="btn p" style="width:100%;margin-top:10px">Đổi mật khẩu</button></form>
${ql?`<div class="sec"><h3>Người dùng app</h3><div id="accDs" class="mut">Đang tải…</div></div>
<form class="sec" data-f="them"><h3>Thêm người dùng</h3><label for="tvT">Họ và tên</label><input class="in" id="tvT" maxlength="100" required>
<label for="tvE" style="margin-top:8px">Email đăng nhập</label><input class="in" id="tvE" type="email" autocomplete="off" required>
<label for="tvP" style="margin-top:8px">Mật khẩu ban đầu (ít nhất 8 ký tự)</label><input class="in" id="tvP" type="text" minlength="8" autocomplete="off" required>
<label for="tvV" style="margin-top:8px">Vai trò</label><select class="in" id="tvV"><option value="giam_sat">Giám sát: mọi tab trừ Lương</option><option value="quan_ly">Quản lý: tất cả</option></select>
<button class="btn p" style="width:100%;margin-top:10px">Tạo tài khoản</button></form>
<div class="sec"><h3>Lịch sử thay đổi</h3><p class="mut">Khôi phục sẽ thay dữ liệu hiện tại trên mọi máy. Bản hiện tại cũng được lưu vào lịch sử.</p><div id="accLs"></div><button class="btn" data-k="ls" style="width:100%">Xem lịch sử</button></div>
<div class="sec"><h3>Sao lưu</h3><p class="mut">Tải toàn bộ dữ liệu chung về máy, gồm cả lương. Hãy cất file ở nơi an toàn.</p><button class="btn" data-k="sl" style="width:100%">Tải bản sao lưu</button></div>`:''}`;
  if(ql)taiDs();
}
async function taiDs(){
  const r=await sb.from('thanh_vien').select('user_id,email,ho_ten,vai_tro,hoat_dong').order('created_at');const o=$('#accDs');if(!o)return;
  if(r.error){o.textContent=loi(r.error);return}
  ds=r.data;o.className='';o.innerHTML=ds.map(x=>`<div class="tv"><div><b>${esc(x.ho_ten)}</b>${x.hoat_dong?'':' <span class="er">Đã khoá</span>'}<br><span class="mut">${esc(x.email)} · ${VAI[x.vai_tro]}</span></div>${x.user_id===me.user_id?'<span class="mut">Bạn</span>':`<div class="row" style="flex-wrap:wrap">
<button class="btn s" data-k="vai" data-id="${x.user_id}">${x.vai_tro==='quan_ly'?'Chuyển Giám sát':'Chuyển Quản lý'}</button><button class="btn s" data-k="dmk" data-id="${x.user_id}">Đặt mật khẩu</button><button class="btn s${x.hoat_dong?' d':''}" data-k="tat" data-id="${x.user_id}">${x.hoat_dong?'Khoá':'Mở khoá'}</button></div>`}</div>`).join('');
}
async function goi(body){
  const r=await sb.functions.invoke('tai-khoan',{body});if(!r.error)return r.data;
  let m='';try{m=(await r.error.context.json()).loi}catch(e){}
  throw Error(m||(r.error.context&&r.error.context.status===404?'Chức năng này chưa được cài trên máy chủ.':loi(r.error)));
}
let lsId=null;
async function lichSu(){
  let q=sb.from('app_store_history').select('id,k,saved_at,saved_by,nhan').order('id',{ascending:false}).limit(30);if(lsId)q=q.lt('id',lsId);
  const r=await q;if(r.error)throw r.error;const ai=id=>(ds.find(x=>x.user_id===id)||{}).ho_ten||'';
  $('#accLs').insertAdjacentHTML('beforeend',r.data.map(x=>`<div class="tv"><div><b>${esc(TEN[x.k]||x.k)}${x.nhan?' '+esc(x.nhan):''}</b><br><span class="mut">Bản trước lúc ${ngay(x.saved_at)}${ai(x.saved_by)?' · '+esc(ai(x.saved_by))+' lưu':''}</span></div><button class="btn s" data-k="kp" data-id="${x.id}">Khôi phục</button></div>`).join('')||'<p class="mut">Không còn bản nào.</p>');
  if(r.data.length)lsId=r.data[r.data.length-1].id;const b=$('[data-k=ls]',sh);b.textContent='Xem thêm';b.hidden=r.data.length<30;
}
async function khoiPhuc(id){
  const r=await sb.from('app_store_history').select('k,v').eq('id',id).single();if(r.error)throw r.error;
  if(!confirm('Khôi phục "'+(TEN[r.data.k]||r.data.k)+'" về bản này?'))return;
  if(!await DongBo.dayHet())throw Error('Máy này còn dữ liệu chưa đồng bộ, chưa khôi phục được.');
  const w=await sb.from('app_store').update({v:r.data.v}).eq('k',r.data.k).select('k');if(w.error)throw w.error;
  if(!w.data.length)throw Error('Không khôi phục được: không tìm thấy mục này.');
  sh.hidden=true;toast('Đã khôi phục');DongBo.chay();
}
async function saoLuu(){
  const r=await sb.from('app_store').select('k,v,updated_at');if(r.error)throw r.error;
  const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify({luc:new Date().toISOString(),du_lieu:r.data})],{type:'application/json'}));
  a.href=u;a.download='skyone-sao-luu-'+new Date().toLocaleDateString('sv')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);
}
async function lam(b,fn){if(b.disabled)return;b.disabled=true;try{await fn()}catch(e){toast(loi(e))}finally{b.disabled=false}}
sh.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k,x=ds.find(y=>y.user_id===b.dataset.id);
  if(k==='dong')sh.hidden=true;
  else if(k==='xuat')lam(b,dangXuat);
  else if(k==='ls')lam(b,lichSu);
  else if(k==='kp')lam(b,()=>khoiPhuc(+b.dataset.id));
  else if(k==='sl')lam(b,saoLuu);
  else if(k==='vai'){const v=x.vai_tro==='quan_ly'?'giam_sat':'quan_ly';if(confirm('Chuyển '+x.ho_ten+' thành '+VAI[v]+'?'))lam(b,async()=>{await goi({viec:'sua',user_id:x.user_id,vai_tro:v});await taiDs()})}
  else if(k==='tat'){if(confirm((x.hoat_dong?'Khoá ':'Mở khoá ')+x.ho_ten+'?'))lam(b,async()=>{await goi({viec:'sua',user_id:x.user_id,hoat_dong:!x.hoat_dong});await taiDs()})}
  else if(k==='dmk'){const m=prompt('Mật khẩu mới cho '+x.ho_ten+' (ít nhất 8 ký tự):');if(m)lam(b,async()=>{await goi({viec:'mat_khau',user_id:x.user_id,mat_khau:m});toast('Đã đặt mật khẩu mới')})}
});
sh.addEventListener('submit',e=>{e.preventDefault();const f=e.target,b=$('button.p',f);
  if(f.dataset.f==='mk')lam(b,async()=>{if($('#mk1').value!==$('#mk2').value)throw Error('Hai mật khẩu chưa giống nhau.');const r=await sb.auth.updateUser({password:$('#mk1').value});if(r.error)throw r.error;f.reset();toast('Đã đổi mật khẩu')});
  else lam(b,async()=>{await goi({viec:'tao',ho_ten:$('#tvT').value.trim(),email:$('#tvE').value.trim(),mat_khau:$('#tvP').value,vai_tro:$('#tvV').value});f.reset();toast('Đã tạo tài khoản');await taiDs()});
});
nut.onclick=()=>{$('#menuClose').click();lsId=null;ve();sh.hidden=false;sh.scrollTop=0};

/* ---------- khởi động ---------- */
window.TaiKhoan={sb,rt,TEN,RIENG,kiemTra,dangMo:()=>mo,chiDoc:k=>k==='goc'&&me.vai_tro!=='quan_ly',KEYS:me?[...CHUNG,...(me.vai_tro==='quan_ly'?LUONG:[]),...RIENG]:[]};
if(me){veNut();$('#nav').appendChild(nut);
  if(me.vai_tro!=='quan_ly')document.querySelectorAll('#nv-luong,#quick [data-go=nv-luong]').forEach(b=>{b.hidden=true})}
if(mo){root.classList.remove('khoa');
  if((!get('sb-base2')||!get('goc'))&&navigator.onLine){root.classList.add('cho');const x=()=>root.classList.remove('cho');addEventListener('sb-xong',()=>{if(!window.__sbReloading)x()});setTimeout(x,12000)}
  kiemTra();setInterval(()=>{if(!document.hidden)kiemTra()},60000)}
else{let t='';try{t=sessionStorage.getItem('sb-tin')||'';sessionStorage.removeItem('sb-tin')}catch(e){}if(me)khoa(t||'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');else bao(t)}
})();
