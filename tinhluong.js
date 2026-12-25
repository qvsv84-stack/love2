/* TÍNH LƯƠNG – chỉ có logic, không có giao diện.
   Danh sách người: lấy 100% từ tab Bảng công (BangCong.get), tách người giống hệt tab đó.
   Hồ sơ lương: mức lương theo người, dùng cho mọi tháng.
   Điều chỉnh : thưởng, khấu trừ, đã chi... theo từng tháng. */
(()=>{
const HOSO=['loai','luongChuan','donvi','dgTC','dgCN','dgLe','pcBHYT','pcKhac','cd','bhxh'];
const THANG=['kpi','kd','thuongKhac','cltv','thue','dongphuc','ktKhac','phat','daTT','giu','luongTay'];
const K1='luong_hoso_v1',K2='luong_thang_v1',OLD='luong-nhanvan-cs2-2026-11';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}};
let hoso=read(K1),thang=read(K2);
const write=()=>{try{localStorage.setItem(K1,JSON.stringify(hoso));localStorage.setItem(K2,JSON.stringify(thang));return true}catch(e){return false}};
const norm=s=>String(s||'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
// mã kiểu "Thời vụ", "TV", "0", "-" không phải mã nhân viên
const coMa=mnv=>!!norm(mnv)&&!/^(thời vụ|tv|0|x|-+)$/.test(norm(mnv));
const keyOf=(mnv,ten)=>coMa(mnv)?'M:'+norm(mnv):'N:'+norm(ten);
const macDinh=tv=>tv
  ?{luongChuan:350000,donvi:1,dgTC:0,dgCN:0,dgLe:0,pcBHYT:0,pcKhac:0,cd:0,bhxh:0}
  :{luongChuan:5980000,donvi:25,dgTC:23000,dgCN:0,dgLe:23000,pcBHYT:105000,pcKhac:0,cd:30000,bhxh:0};

/* SỐ LIỆU GỐC: chỉ để điền sẵn mức lương, KHÔNG quyết định ai có trong bảng lương */
const SEED_THANG='2026-11';
const ZERO=Object.fromEntries(THANG.map(k=>[k,0]));
const chinhThuc=(mnv,ten,them)=>({mnv,ten,...ZERO,...macDinh(false),kpi:500000,...them});
const thoiVu=(ten,donGia,daChi)=>({mnv:'',ten,...ZERO,...macDinh(true),luongChuan:donGia,daTT:daChi,luongTay:daChi});
const SEED=[
  ...`SKO1849 Nguyễn Thị Thùy
SKO1847 Lê Thị Thủy
SKO1848 Trần Thị Hiên
SKO1850 Trần Thị Hạnh Nguyên
SKO2165 Châu Thị Ngọc Tuyến
SKO1853 Lưu Thị Nụ
SKO1854 Trần Thị Huệ
SKO1855 Dương Thị Thu Hà
SKO1856 Trần Thị Thu Mai
SKO1857 Đinh Thị Tuyết Lan
SKO2309 Đặng Thị Thu
SKO1711 Lâm Ngọc Huệ
SKO1860 Nguyễn Thị Ngọc Thu
SKO2163 Phạm Thị Vân
SKO1863 Nguyễn Thị Kim Huấn
SKO1866 Hồ Thị Yến
SKO2160 Trần Thị Định
SKO2045 Đàm Thị Nga
SKO2264 Đinh Thị Duyên
SKO2485 Trần Thị Cúc
SKO2469 Đặng Thị Tuyết`.split('\n').map(l=>{const i=l.indexOf(' ');return chinhThuc(l.slice(0,i),l.slice(i+1))}),
  chinhThuc('SKO2589','Nguyễn Thành Luận',{pcBHYT:0}),
  chinhThuc('SKO2795','Lê Nguyễn Tiến Lợi',{luongChuan:10000000,dgTC:0,dgLe:50000,pcBHYT:0,pcKhac:500000,cd:50000,kpi:3363350}),
  chinhThuc('SKO2926','La Thị Kiều Duyên',{pcBHYT:0}),
  thoiVu('Huỳnh Thanh Tuấn',350000,1050000),
  thoiVu('Nguyễn Thị Thanh Phụng',440000,11700000),
  thoiVu('La Quang Hải',440000,12700000),
  thoiVu('Nguyễn Thị Thu Trang',350000,2450000),
  thoiVu('Vũ Thị Thảo',350000,700000),
  thoiVu('Phan Thị Chi',350000,2800000)
];
// số liệu đã sửa trên bản tính lương cũ (nếu có) được ưu tiên hơn số gốc
const seed=new Map();SEED.forEach(e=>seed.set(keyOf(e.mnv,e.ten),e));
(read(OLD).emps||[]).forEach(e=>seed.set(keyOf(e.mnv,e.ten),{...e,luongTay:e.tt==='Thời vụ'?e.luongTay:0}));
const seedTen=new Map([...seed.values()].map(e=>[norm(e.ten),e]));
const pick=(o,ks)=>ks.reduce((a,k)=>(o&&o[k]!=null&&(a[k]=o[k]),a),{});
// cột BHYT / Đồng phục / Vi phạm của bảng công: số nhỏ hiểu là nghìn đồng
const tien=v=>Math.abs(v)<10000?v*1000:v;

// Tách người GIỐNG HỆT tab Bảng công: các dòng liền nhau cùng Mã NV + Họ tên là một người
function gom(rows,days){
  const list=[];let truoc=null,a=null;
  rows.forEach(r=>{
    const nhom=String(r.D??'')+'|'+String(r.E??'').trim();
    if(nhom!==truoc){
      truoc=nhom;
      list.push(a={mnv:r.D||'',ten:r.E||'',cv:r.F||'',ttGoc:r.G||'',congThuong:0,congLe:0,phep:0,gioTC:0,gioCN:0,gioLe:0,
        bang:{},ngay:{'Thường':Array(days).fill(0),'Tăng ca thường':Array(days).fill(0)}});
    }
    const gio=r.J==='Giờ',loai=norm(r.I);
    const o=gio?(/lễ/.test(loai)?'gioLe':/cn|chủ nhật/.test(loai)?'gioCN':'gioTC'):(/lễ/.test(loai)?'congLe':'congThuong');
    r.d.slice(0,days).forEach((v,i)=>{if(v){a[o]+=v;a.ngay[gio?'Tăng ca thường':'Thường'][i]+=v}});
    a[gio?'gioLe':'congLe']+=r.AQ||0;
    a[o]+=r.AR||0; if(!gio)a.phep+=r.AR||0;
    [['AT','pcBHYT'],['AU','dongphuc'],['AV','phat']].forEach(([c,f])=>{if(r[c]!=null&&r[c]!=='')a.bang[f]=(a.bang[f]||0)+tien(+r[c])});
  });
  // key: khoá lưu riêng từng người; cu: khoá kiểu cũ, chỉ dùng khi không ai trùng
  const dem={},lan={};
  list.forEach(e=>{const k=keyOf(e.mnv,e.ten);dem[k]=(dem[k]||0)+1});
  list.forEach(e=>{
    const k='P:'+norm(e.mnv)+'|'+norm(e.ten),cu=keyOf(e.mnv,e.ten);
    lan[k]=(lan[k]||0)+1;
    e.key=lan[k]>1?k+'#'+lan[k]:k;
    e.cu=dem[cu]===1?cu:null;
    e.trung=coMa(e.mnv)&&dem[cu]>1;
  });
  return list;
}

function build(){
  const {rows,meta,fn}=window.BangCong.get();
  const ym=meta.y+'-'+String(meta.m).padStart(2,'0'),days=new Date(meta.y,meta.m,0).getDate();
  const emps=gom(rows,days).map((a,i)=>{
    const s=(a.cu&&seed.get(a.cu))||seedTen.get(norm(a.ten)),luu=hoso[a.key]||hoso[a.cu];
    const tvAuto=/thời vụ/.test(norm(a.ttGoc))||!coMa(a.mnv);
    const loai=(luu&&luu.loai)||'';
    const tv=loai?loai==='Thời vụ':tvAuto;
    const p={...macDinh(tv),...pick(s,HOSO),...pick(luu,HOSO)};
    const t=thang[ym]||{};
    const m={...ZERO,kpi:tv?0:500000,
      ...(ym===SEED_THANG?pick(s,THANG):{}),...pick(t[a.key]||t[a.cu],THANG)};
    const e={...a,...p,...m,...a.bang,loai,tvAuto,id:i+1,moi:!s&&!luu,tt:tv?'Thời vụ':(/thời vụ/i.test(a.ttGoc)?'CT':a.ttGoc||'CT')};
    e.coCong=e.congThuong+e.congLe+e.gioTC+e.gioCN+e.gioLe>0;
    // không có công trong tháng thì không tự cộng KPI, phụ cấp, công đoàn
    if(!e.coCong)e.kpi=e.pcBHYT=e.cd=0;
    return e;
  });
  return {meta:{thang:meta.m,nam:meta.y,congTrinh:meta.name||'',ym,days,fn:fn||''},emps};
}

function calc(e){
  const r1000=x=>Math.round(x/1000)*1000;
  const rate=e.luongChuan/(e.donvi||1),khoan=e.tt==='Thời vụ'&&e.luongTay>0;
  const xCong=khoan?e.luongTay:e.congThuong*rate,xLe=e.congLe*rate;
  const xTC=e.gioTC*e.dgTC+e.gioCN*e.dgCN+e.gioLe*e.dgLe;
  const xPC=e.pcKhac*(e.congThuong+e.congLe)/(e.donvi||1);
  const luongCong=r1000(xCong),luongLe=r1000(xLe),luongTC=r1000(xTC),pcTyLe=r1000(xPC);
  const tongPC=e.pcBHYT+pcTyLe,thuong=e.kpi+e.kd+e.thuongKhac+e.cltv;
  const tongLuong=r1000(xCong+xLe+xTC+e.pcBHYT+xPC+thuong);
  const adj=tongLuong-(luongCong+luongLe+luongTC+tongPC+r1000(thuong));
  const khauTru=e.bhxh+e.cd+e.thue+e.dongphuc+e.ktKhac+e.phat;
  const thucLinh=tongLuong-khauTru;
  return {rate,khoan,luongCong,luongLe,luongTC,pcTyLe,tongPC,thuong,tongLuong,khauTru,thucLinh,conChi:thucLinh-e.daTT-e.giu,adj};
}

function canhBao({meta,emps}){
  const out=[],add=(t,f)=>{const l=emps.filter(f).map(e=>e.ten||e.mnv||'(chưa có tên)');if(l.length)out.push({t,l})};
  add('Trùng mã nhân viên, hãy kiểm tra bảng công (một người bị tách 2 chỗ sẽ tính KPI, công đoàn 2 lần)',e=>e.trung);
  add('Chưa có hồ sơ lương, đang dùng mức mặc định',e=>e.moi);
  add('Có giờ tăng ca nhưng đơn giá bằng 0',e=>(e.gioTC&&!e.dgTC)||(e.gioCN&&!e.dgCN)||(e.gioLe&&!e.dgLe));
  add('Số công lớn hơn số ngày trong tháng',e=>e.congThuong+e.congLe>meta.days);
  add('Không có công trong tháng',e=>!e.coCong);
  add('Đang dùng lương khoán nhập tay (không theo công)',e=>calc(e).khoan);
  add('Đã chi nhiều hơn thực lĩnh',e=>calc(e).conChi<0);
  return out;
}

function saveEmp(ym,e){
  const t=thang[ym]=thang[ym]||{};
  const cuH=hoso[e.key]||hoso[e.cu],cuM=t[e.key]||t[e.cu];
  const h=pick(e,HOSO),m=pick(e,THANG);
  // ô không được ghi (lấy từ bảng công, hoặc tháng không có công) thì giữ giá trị đã lưu trước đó
  const giu=(moi,cu,k)=>{if(cu&&cu[k]!=null)moi[k]=cu[k];else delete moi[k]};
  Object.keys(e.bang).forEach(k=>k==='pcBHYT'?giu(h,cuH,k):giu(m,cuM,k));
  if(!e.coCong){giu(m,cuM,'kpi');['pcBHYT','cd'].forEach(k=>giu(h,cuH,k))}
  hoso[e.key]=h;t[e.key]=m;
  if(e.cu){hoso[e.cu]=h;t[e.cu]=m}
  return write();
}
function resetThang(ym){thang[ym]={};return write()}

window.TinhLuong={build,calc,canhBao,saveEmp,resetThang};
})();
