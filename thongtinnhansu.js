/* Phiếu thông tin nhân sự Sky One. Gắn: <script src="thongtinnhansu.js"></script> trước </body> */
(function () {
'use strict';
if (window.ThongTinNhanSu) return;
const KEY = 'ttns';
const GT=['Nam','Nữ'], HN=['Độc thân','Đã kết hôn','Khác'], NHA=['Nhà riêng','Nhà Thuê','Ở cùng người thân'],
  HT=['Toàn thời gian','Bán Thời gian','Thời vụ'], TK=['Đã có','Chưa có'],
  BH=['Đã từng tham gia','Chưa từng tham gia','Đang tham gia','Đang hưởng chế độ hưu trí','Khác'],
  DP=['Sử dụng đồng phục cũ','Cấp mới từ kho tổng','Cấp mới từ kho dự phòng tại công trình'],
  THE=['Cấp mới từ kho tổng','Cấp mới từ kho dự phòng tại công trình'];
const FORM=[
['I. Thông tin cá nhân',[['ten','Họ và tên'],['gt','Giới tính',GT],['ns','Ngày sinh','date'],['cccd','Số CCCD','numeric'],['ngaycap','Ngày cấp','date'],['noicap','Nơi cấp']]],
['II. Thông tin liên hệ',[['thuongtru','Địa chỉ thường trú'],['choo','Chỗ ở hiện tại'],['sdt','Số điện thoại','tel'],['zalo','Zalo','tel'],['khan','Người liên hệ khi khẩn cấp'],['qh','Quan hệ'],['sdtkhan','SĐT người liên hệ','tel']]],
['III. Thông tin gia đình',[['hn','Tình trạng hôn nhân',HN],['hnkhac','Hôn nhân khác (ghi rõ)'],['phuthuoc','Số người phụ thuộc'],['nha','Nhà ở hiện nay',NHA]]],
['IV. Thông tin công việc',[['ct','Công trình đang làm việc'],['cd','Chức danh'],['batdau','Ngày bắt đầu làm việc','date'],['ht','Hình thức làm việc',HT]]],
['V. Hồ sơ và chế độ',[['tk','Số tài khoản ngân hàng',TK],['tentk','Tên tài khoản'],['stk','Số tài khoản','numeric'],['nh','Ngân hàng'],['cn','Chi nhánh'],['bh','Bảo hiểm xã hội',BH],['bhcty','Đang tham gia tại công ty'],['bhkhac','BHXH khác (ghi rõ)'],['mst','Mã số thuế TNCN','numeric']]],
['VI. Xác nhận',[['noi','Nơi ký'],['ngayky','Ngày ký','date'],['kynld','Người lao động ký','sign']]],
['Giám sát xác nhận',[['dp','Cấp đồng phục',DP],['size','Size số'],['dpngay','Thời điểm cấp đồng phục','date'],['the','Cấp thẻ tên',THE],['thengay','Thời điểm cấp thẻ','date'],['gs','Tên giám sát'],['kygs','Giám sát ký','sign']]]];

let data={gs:Chung.toi}, root, pages=[], cho=0, lan=0; // cho: còn thay đổi chưa vẽ lên tờ xem trước
try{Object.assign(data,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){toast('Máy đầy bộ nhớ, chưa lưu được')}clearTimeout(cho);cho=setTimeout(ve,150)};
const dmy=v=>v?v.split('-').reverse().join('/'):'';
const $=s=>root.querySelector(s);
function toast(m){const t=root&&$('.toast');if(!t)return;t.textContent=m;t.hidden=false;clearTimeout(t.h);t.h=setTimeout(()=>t.hidden=true,2500)}

/* ===== Vẽ A4: đơn vị pt, lề trái 30mm, phải 15mm, trên/dưới 20mm, Times 13pt ===== */
const W=595.28,H=841.89,L=85,R=W-42.5,SC=1654/W;
let c;
const font=(s,st)=>c.font=(st||'')+' '+s+'px "Times New Roman","Liberation Serif",serif';
function T(t,x,y,s=13,st='',al='left',max){font(s,st);while(max&&s>6&&c.measureText(t).width>max)font(s-=.5,st);c.textAlign=al;c.fillStyle='#000';c.fillText(t,x,y);return c.measureText(t).width}
function line(x1,x2,y,dash){c.beginPath();c.setLineDash(dash||[]);c.lineWidth=dash?1:.8;c.lineCap=dash?'round':'butt';c.moveTo(x1,y);c.lineTo(x2,y);c.stroke();c.setLineDash([])}
function F(label,val,x,x2,y){const w=T(label,x,y),a=x+w+4;line(a,x2,y+2,[.1,3]);if(val){T(String(val),a+3,y-1.5,13,'bold','left',x2-a-5)}}
function box(x,y,on,label){c.lineWidth=.9;c.strokeRect(x,y-9,9,9);if(on){c.lineWidth=1.8;c.beginPath();c.moveTo(x+1.5,y-5);c.lineTo(x+4,y-2);c.lineTo(x+9.5,y-11);c.stroke()}T(label,x+14,y)}
const head=(t,y)=>T(t,L,y,13,'bold');
const img=src=>new Promise(r=>{if(!src)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});

const giay=[0,1].map(()=>document.createElement('canvas')); // dùng lại canvas khi vẽ liên tục
async function render(){
  const n0=++lan;
  const [anh,s1,s2]=await Promise.all([img(data.anh),img(data.kynld),img(data.kygs)]);
  if(n0!==lan)return pages; // đã có lần vẽ mới hơn
  const d=data,mk=i=>{const k=giay[i];k.width=1654;k.height=2339;c=k.getContext('2d');c.scale(SC,SC);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.strokeStyle='#000';return k};
  const p1=mk(0);let y=70;
  font(11.5,'bold');const a='CÔNG TY TNHH DỊCH VỤ SKY ONE',b='CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM';
  const x1=L+c.measureText(a).width/2,x2=R-c.measureText(b).width/2;
  T(a,x1,y,11.5,'bold','center');T(b,x2,y,11.5,'bold','center');
  T('Độc lập – Tự do – Hạnh phúc',x2,y+16,12.5,'bold','center');
  T('-----***-----',x1,y+16,12,'bold','center');T('-----***-----',x2,y+31,12,'bold','center');
  T('PHIẾU THÔNG TIN NHÂN SỰ',(L+R)/2,y=142,16,'bold','center');
  head('I. THÔNG TIN CÁ NHÂN',y=174);
  c.lineWidth=.8;c.strokeRect(L,186,85,113);
  if(anh){const k=Math.max(85/anh.width,113/anh.height),sw=85/k,sh=113/k;c.drawImage(anh,(anh.width-sw)/2,(anh.height-sh)/2,sw,sh,L,186,85,113)}else T('Hình 3x4',L+42.5,246,12,'bold','center');
  const X=L+98;y=199;
  F('Họ và tên:',(d.ten||'').toUpperCase(),X,R,y);F('Giới tính:',d.gt,X,R,y+=23);F('Ngày sinh:',dmy(d.ns),X,R,y+=23);
  F('Số CCCD:',d.cccd,X,X+200,y+=23);F('Ngày cấp:',dmy(d.ngaycap),X+204,R,y);F('Nơi cấp:',d.noicap,X,R,y+=23);
  const n=23;head('II. THÔNG TIN LIÊN HỆ',y=324);
  F('1. Địa chỉ thường trú:',d.thuongtru,L,R,y+=n);F('2. Chỗ ở hiện tại:',d.choo,L,R,y+=n);
  F('3. Số điện thoại:',d.sdt,L,L+250,y+=n);F('Zalo:',d.zalo,L+255,R,y);
  F('4. Người liên hệ khi khẩn cấp:',d.khan,L,R,y+=n);
  F('5. Quan hệ:',d.qh,L,L+250,y+=n);F('Số điện thoại:',d.sdtkhan,L+255,R,y);
  head('III. THÔNG TIN GIA ĐÌNH',y+=26);
  T('1. Tình trạng hôn nhân:',L,y+=n);box(L+140,y,d.hn===HN[0],HN[0]);box(L+235,y,d.hn===HN[1],HN[1]);box(L+345,y,d.hn===HN[2],'');F('Khác:',d.hn===HN[2]?d.hnkhac:'',L+359,R,y);
  F('2. Số người phụ thuộc:',d.phuthuoc,L,R,y+=n);
  T('3. Nhà ở hiện nay:',L,y+=n);NHA.forEach((v,i)=>box(L+[125,225,325][i],y,d.nha===v,v));
  head('IV. THÔNG TIN CÔNG VIỆC',y+=26);
  F('1. Công trình đang làm việc:',d.ct,L,R,y+=n);F('2. Chức danh:',d.cd,L,R,y+=n);
  F('3. Ngày bắt đầu làm việc:',dmy(d.batdau)||'',L,L+280,y+=n);
  T('4. Hình thức làm việc:',L,y+=n);HT.forEach((v,i)=>box(L+[140,255,370][i],y,d.ht===v,v));
  head('V. HỒ SƠ VÀ CHẾ ĐỘ',y+=26);
  T('1. Số tài khoản ngân hàng:',L,y+=n);TK.forEach((v,i)=>box(L+[180,300][i],y,d.tk===v,v));
  T('1',(L+R)/2,H-30,12,'','center');

  const p2=mk(1);y=70;const m=20;
  F('Tên tài khoản:',(d.tentk||'').toUpperCase(),L,L+240,y);F('Số tài khoản:',d.stk,L+245,R,y);
  F('Ngân hàng:',d.nh,L,L+240,y+=m);F('Chi nhánh:',d.cn,L+245,R,y);
  T('2. Bảo hiểm xã hội:',L,y+=m);
  BH.forEach((v,i)=>{y+=m;const on=d.bh===v;if(i===2){box(L,y,on,'');F('Đang tham gia (tại công ty:',on?d.bhcty:'',L+14,R-5,y);T(')',R,y,13,'','right')}else if(i===4){box(L,y,on,'');F('Khác (Ghi rõ:',on?d.bhkhac:'',L+14,R-5,y);T(')',R,y,13,'','right')}else box(L,y,on,v)});
  F('3. Mã số thuế thu nhập cá nhân:',d.mst,L,R,y+=m);
  head('VI. XÁC NHẬN',y+=24);
  T('Tôi xác nhận các thông tin trên là đúng sự thật và chịu hoàn toàn trách nhiệm',L+28,y+=m,13,'','left',R-L-28);
  T('về các nội dung đã cung cấp.',L,y+=17);
  const g=d.ngayky?d.ngayky.split('-'):['.......','.....','.....'],cx=R-100;
  T(`${d.noi||'..................'}, ngày ${g[2]} tháng ${g[1]} năm ${g[0]}`,cx,y+=m,13,'italic','center',200);
  const sign=(title,im,name)=>{T(title,cx,y+=17,13,'bold','center');T('(Ký, ghi rõ họ tên)',cx,y+=15,13,'italic','center');if(im)c.drawImage(im,cx-60,y+4,120,48);y+=68;if(name)T(name,cx,y,13,'bold','center',200)};
  sign('Người lao động',s1,d.ten);
  line(L+80,R-80,y+=14);
  T('NỘI DUNG GIÁM SÁT XÁC NHẬN',(L+R)/2,y+=20,13,'bold','center');
  const item=(label,on,size,date)=>{y+=m;box(L+8,y,on,'');T(label,L+22,y,13,'','left',size===undefined?270:208);if(size!==undefined)F('Size số:',size,L+236,L+322,y);if(date!==undefined)F('Thời điểm cấp:',date,L+328,R,y)};
  head('1. Cấp đồng phục:',y+=m);
  DP.forEach((v,i)=>{const on=d.dp===v;item(v,on,i?(on?d.size:''):undefined,i?(on?dmy(d.dpngay):''):undefined)});
  head('2. Cấp thẻ tên:',y+=24);
  THE.forEach(v=>{const on=d.the===v;item(v,on,undefined,on?dmy(d.thengay):'')});
  y+=6;sign('Giám sát',s2,d.gs);
  T('2',(L+R)/2,H-30,12,'','center');
  return pages=[p1,p2];
}

/* ===== Giao diện ===== */
const CSS=`:host{all:initial}*{box-sizing:border-box;font-family:system-ui,sans-serif}[hidden]{display:none!important}
.app{--line:#dfe4eb;--card:#fff;--tx:#111;--mut:#5c6878;position:fixed;inset:0;z-index:99999;background:#f4f6f9;color:#111;display:flex;flex-direction:column}
header,footer{display:flex;gap:8px;padding:10px;background:#fff;align-items:center}header{padding-top:calc(10px + env(safe-area-inset-top))}footer{padding-bottom:calc(10px + env(safe-area-inset-bottom))}
header{border-bottom:1px solid #dfe4eb}footer{border-top:1px solid #dfe4eb;justify-content:center}header b{flex:1;font-size:18px;text-align:center}button,.file{min-height:46px;padding:0 14px;border:1px solid #c3ccd8;border-radius:10px;background:#fff;color:#111;font-size:16px;font-weight:600}
footer button{flex:1;max-width:280px}.main{background:#1d5fa8;border-color:#1d5fa8;color:#fff}
.cuon{flex:1;overflow:auto}.wrap{max-width:1100px;margin:auto;padding:12px 12px 0}section,.pv,.seg{max-width:640px;margin:0 auto 12px}section{background:#fff;border:1px solid #dfe4eb;border-radius:12px;padding:4px 16px 16px}h3{font-size:17px;margin:10px 0}
label,.lb{display:block;font-size:15px;font-weight:600;margin:12px 0 5px}input[type=text],input[type=tel],input[type=date]{width:100%;min-width:0;height:46px;font-size:16px;padding:0 10px;border:1px solid #c3ccd8;border-radius:8px;background:#fff;color:#111;-webkit-appearance:none}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chips button[aria-pressed=true]{background:#1d5fa8;color:#fff;border-color:#1d5fa8}
.file{display:inline-flex;align-items:center}.sig{display:block;width:100%;height:140px;border:2px dashed #c3ccd8;border-radius:8px;touch-action:none}
.pv canvas{display:block;width:100%;margin-bottom:12px;box-shadow:0 1px 6px #0004}
.toast{position:fixed;left:16px;right:16px;bottom:90px;background:#111;color:#fff;padding:12px;border-radius:10px;text-align:center}
${Chung.haiCotCss('.app')}
@media(min-width:800px){section,.pv{max-width:none}.pv{max-height:calc(100vh - 158px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));overflow-y:auto}}`;

function field([k,label,type]){
  const w=document.createElement('div');
  w.innerHTML=`<div class="lb">${label}</div>`;
  if(Array.isArray(type)){
    const g=document.createElement('div');g.className='chips';
    type.forEach(v=>{const b=document.createElement('button');b.type='button';b.textContent=v;b.setAttribute('aria-pressed',data[k]===v);
      b.onclick=()=>{data[k]=data[k]===v?'':v;[...g.children].forEach(x=>x.setAttribute('aria-pressed',x.textContent===data[k]));save()};g.append(b)});
    w.append(g);
  }else if(type==='sign'){
    const s=document.createElement('canvas');s.className='sig';s.width=600;s.height=240;const x=s.getContext('2d');let on=false;
    img(data[k]).then(i=>i&&x.drawImage(i,0,0));
    const pt=e=>{const r=s.getBoundingClientRect();return[(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*240/r.height]};
    s.onpointerdown=e=>{on=true;s.setPointerCapture(e.pointerId);x.lineWidth=5;x.lineCap='round';x.strokeStyle='#0a1f6b';x.beginPath();x.moveTo(...pt(e))};
    s.onpointermove=e=>{if(on){x.lineTo(...pt(e));x.stroke()}};
    s.onpointerup=s.onpointercancel=()=>{if(on){on=false;data[k]=s.toDataURL();save()}};
    const del=document.createElement('button');del.type='button';del.textContent='Xoá chữ ký';del.onclick=()=>{x.clearRect(0,0,600,240);delete data[k];save()};
    w.append(s,del);
  }else{
    const i=document.createElement('input');i.type=type==='date'||type==='tel'?type:'text';if(type==='numeric')i.inputMode='numeric';
    i.name=k;i.value=data[k]||'';i.oninput=i.onchange=()=>{data[k]=i.value;save()};w.append(i);
  }
  return w;
}
function build(){
  const main=$('.fm');main.textContent='';
  const ph=document.createElement('section');ph.innerHTML='<h3>Ảnh 3x4</h3><label class="file">Chọn ảnh<input type="file" accept="image/*" hidden></label> <span></span>';
  const st=ph.querySelector('span'),mark=()=>st.textContent=data.anh?'Đã có ảnh':'';mark();
  ph.querySelector('input').onchange=async e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),i=await img(u);URL.revokeObjectURL(u);if(!i)return toast('Không đọc được ảnh này');
    const k=Math.min(1,600/i.height),cv=document.createElement('canvas');cv.width=i.width*k;cv.height=i.height*k;cv.getContext('2d').drawImage(i,0,0,cv.width,cv.height);data.anh=cv.toDataURL('image/jpeg',.85);save();mark()};
  main.append(ph);
  FORM.forEach(([t,fs])=>{const s=document.createElement('section');s.innerHTML=`<h3>${t}</h3>`;fs.forEach(f=>s.append(field(f)));main.append(s)});
}
async function ve(){clearTimeout(cho);cho=cho||1;const n=lan+1;await render();if(n===lan)cho=0}
function view(v){Chung.chuyenXem($('.app'),v);$('.cuon').scrollTop=0}
function exportPNG(){ /* đồng bộ để iPhone còn cho mở bảng Chia sẻ */
  const ten=(data.ten||'moi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').replace(/\W+/g,'_');
  const files=pages.map((p,i)=>{const b=atob(p.toDataURL('image/png').split(',')[1]);return new File([Uint8Array.from(b,x=>x.charCodeAt(0))],`PhieuNhanSu_${ten}_trang${i+1}.png`,{type:'image/png'})});
  const dl=()=>files.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},i*400));
  if(navigator.canShare&&navigator.canShare({files}))navigator.share({files}).catch(e=>{if(e.name!=='AbortError')dl()});else dl();
}
async function open(){
  if(!root){
    const h=document.createElement('div');h.id='ttns-host';document.body.append(h);root=h.attachShadow({mode:'open'});
    root.innerHTML=`<style>${CSS}</style><div class="app"><header><button class="x">Đóng</button><b>Phiếu nhân sự</b><button class="new">Phiếu mới</button></header>
<div class="cuon"><div class="wrap"><div class="seg"><button type="button" data-tab="" class="on">Điền phiếu</button><button type="button" data-tab="view">Xem phiếu</button></div>
<main><div class="fm"></div><div class="pv" aria-label="Xem trước phiếu"></div></main></div></div><footer><button class="main png">Lưu ảnh PNG</button></footer><div class="toast" hidden></div></div>`;
    $('.x').onclick=()=>h.style.display='none';
    $('.pv').append(...giay);root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>view(b.dataset.tab));
    $('.png').onclick=async()=>{if(cho)await ve();exportPNG()};
    $('.new').onclick=()=>{if(!confirm('Xoá phiếu đang nhập để làm phiếu mới?'))return;data={gs:data.gs,kygs:data.kygs,noi:data.noi,ct:data.ct};save();build();view('')};
    build();ve();
  }
  root.host.style.display='';
}

/* ===== Gắn nút vào thanh tab của trang chính ===== */
function attach(){
  if(document.getElementById('ttns-btn'))return true;
  const ref=[...document.querySelectorAll('button,a,[role=tab],.tab')].find(e=>/^\W*nhân sự$/i.test(e.textContent.trim()));
  if(!ref)return false;
  const b=ref.cloneNode(false);['onclick','href','data-tab','data-page','data-target','aria-selected'].forEach(a=>b.removeAttribute(a));
  b.classList.remove('active','on','selected','act','cur');b.id='ttns-btn';b.innerHTML='<span class="nav-icon">'+Chung.icon('nguoi')+'</span><span>Phiếu nhân sự</span>';
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open()});ref.parentNode.append(b);return true;
}
function init(){
  let n=0;const t=setInterval(()=>{if(attach())clearInterval(t);else if(++n>10){clearInterval(t);
    const b=document.createElement('button');b.id='ttns-btn';b.textContent='Phiếu nhân sự';b.onclick=open;
    b.style.cssText='position:fixed;right:12px;bottom:80px;z-index:9999;padding:14px 16px;font:600 16px system-ui;border:0;border-radius:30px;background:#1d5fa8;color:#fff';document.body.append(b)}},200);
}
window.ThongTinNhanSu={open,render};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
