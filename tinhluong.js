/* TÍNH LƯƠNG – chỉ có logic, không có giao diện.
   Chấm công : lấy từ tab Bảng công (BangCong.get), không lưu bản sao.
   Hồ sơ lương: mức lương theo người, dùng cho mọi tháng.
   Điều chỉnh : thưởng, khấu trừ, đã chi... theo từng tháng. */
(()=>{
const SEED_THANG='2026-11';
const SEED=[{"mnv":"SKO1849","ten":"Nguyễn Thị Thùy","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO1847","ten":"Lê Thị Thủy","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO1848","ten":"Trần Thị Hiên","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO1850","ten":"Trần Thị Hạnh Nguyên","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO2165","ten":"Châu Thị Ngọc Tuyến","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO1853","ten":"Lưu Thị Nụ","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO1854","ten":"Trần Thị Huệ","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO1855","ten":"Dương Thị Thu Hà","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO1856","ten":"Trần Thị Thu Mai","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO1857","ten":"Đinh Thị Tuyết Lan","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO2309","ten":"Đặng Thị Thu","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO1711","ten":"Lâm Ngọc Huệ","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO1860","ten":"Nguyễn Thị Ngọc Thu","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO2163","ten":"Phạm Thị Vân","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO1863","ten":"Nguyễn Thị Kim Huấn","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO1866","ten":"Hồ Thị Yến","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO2160","ten":"Trần Thị Định","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO2045","ten":"Đàm Thị Nga","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO2264","ten":"Đinh Thị Duyên","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO2485","ten":"Trần Thị Cúc","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO2469","ten":"Đặng Thị Tuyết","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":105000,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO2589","ten":"Nguyễn Thành Luận","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":0,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO2795","ten":"Lê Nguyễn Tiến Lợi","luongChuan":10000000,"dgTC":0,"dgCN":0,"dgLe":50000,"pcBHYT":0,"pcKhac":500000,"cd":50000,"bhxh":0,"kpi":3363350,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"SKO2926","ten":"La Thị Kiều Duyên","luongChuan":5980000,"dgTC":23000,"dgCN":0,"dgLe":23000,"pcBHYT":0,"pcKhac":0,"cd":30000,"bhxh":0,"kpi":500000,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":0,"giu":0,"donvi":25,"luongTay":0},{"mnv":"","ten":"Huỳnh Thanh Tuấn","luongChuan":350000,"dgTC":0,"dgCN":0,"dgLe":0,"pcBHYT":0,"pcKhac":0,"cd":0,"bhxh":0,"kpi":0,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":1050000,"giu":0,"donvi":1,"luongTay":1050000},{"mnv":"","ten":"Nguyễn Thị Thanh Phụng","luongChuan":440000,"dgTC":0,"dgCN":0,"dgLe":0,"pcBHYT":0,"pcKhac":0,"cd":0,"bhxh":0,"kpi":0,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":11700000,"giu":0,"donvi":1,"luongTay":11700000},{"mnv":"","ten":"La Quang Hải","luongChuan":440000,"dgTC":0,"dgCN":0,"dgLe":0,"pcBHYT":0,"pcKhac":0,"cd":0,"bhxh":0,"kpi":0,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":12700000,"giu":0,"donvi":1,"luongTay":12700000},{"mnv":"","ten":"Nguyễn Thị Thu Trang","luongChuan":350000,"dgTC":0,"dgCN":0,"dgLe":0,"pcBHYT":0,"pcKhac":0,"cd":0,"bhxh":0,"kpi":0,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":2450000,"giu":0,"donvi":1,"luongTay":2450000},{"mnv":"","ten":"Vũ Thị Thảo","luongChuan":350000,"dgTC":0,"dgCN":0,"dgLe":0,"pcBHYT":0,"pcKhac":0,"cd":0,"bhxh":0,"kpi":0,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":700000,"giu":0,"donvi":1,"luongTay":700000},{"mnv":"","ten":"Phan Thị Chi","luongChuan":350000,"dgTC":0,"dgCN":0,"dgLe":0,"pcBHYT":0,"pcKhac":0,"cd":0,"bhxh":0,"kpi":0,"kd":0,"thuongKhac":0,"cltv":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"daTT":2800000,"giu":0,"donvi":1,"luongTay":2800000}];
const HOSO=['loai','luongChuan','donvi','dgTC','dgCN','dgLe','pcBHYT','pcKhac','cd','bhxh'];
const THANG=['kpi','kd','thuongKhac','cltv','thue','dongphuc','ktKhac','phat','daTT','giu','luongTay'];
const K1='luong_hoso_v1',K2='luong_thang_v1',OLD='luong-nhanvan-cs2-2026-11';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}};
let hoso=read(K1),thang=read(K2);
const write=()=>{try{localStorage.setItem(K1,JSON.stringify(hoso));localStorage.setItem(K2,JSON.stringify(thang));return true}catch(e){return false}};
const norm=s=>String(s||'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
const keyOf=(mnv,ten)=>norm(mnv)?'M:'+norm(mnv):'N:'+norm(ten);
// số liệu đã sửa trên bản tính lương cũ (nếu có) được ưu tiên hơn số gốc
const seed=new Map();SEED.forEach(e=>seed.set(keyOf(e.mnv,e.ten),e));
(read(OLD).emps||[]).forEach(e=>seed.set(keyOf(e.mnv,e.ten),{...e,luongTay:e.tt==='Thời vụ'?e.luongTay:0}));
const pick=(o,ks)=>ks.reduce((a,k)=>(o&&o[k]!=null&&(a[k]=o[k]),a),{});
const macDinh=tv=>tv
  ?{luongChuan:350000,donvi:1,dgTC:0,dgCN:0,dgLe:0,pcBHYT:0,pcKhac:0,cd:0,bhxh:0}
  :{luongChuan:5980000,donvi:25,dgTC:23000,dgCN:0,dgLe:23000,pcBHYT:105000,pcKhac:0,cd:30000,bhxh:0};
// cột BHYT / Đồng phục / Vi phạm của bảng công: số nhỏ hiểu là nghìn đồng
const tien=v=>Math.abs(v)<10000?v*1000:v;

function gom(rows,days){
  const map=new Map();
  rows.forEach(r=>{
    if(!String(r.D||'').trim()&&!String(r.E||'').trim())return;
    const key=keyOf(r.D,r.E);
    let a=map.get(key);
    if(!a)map.set(key,a={key,mnv:r.D||'',ten:r.E||'',cv:r.F||'',ttGoc:r.G||'',congThuong:0,congLe:0,phep:0,gioTC:0,gioCN:0,gioLe:0,
      bang:{},ngay:{'Thường':Array(days).fill(0),'Tăng ca thường':Array(days).fill(0)}});
    const gio=r.J==='Giờ',loai=norm(r.I);
    const o=gio?(/lễ/.test(loai)?'gioLe':/cn|chủ nhật/.test(loai)?'gioCN':'gioTC'):(/lễ/.test(loai)?'congLe':'congThuong');
    r.d.slice(0,days).forEach((v,i)=>{if(v){a[o]+=v;a.ngay[gio?'Tăng ca thường':'Thường'][i]+=v}});
    a[gio?'gioLe':'congLe']+=r.AQ||0;
    a[o]+=r.AR||0; if(!gio)a.phep+=r.AR||0;
    [['AT','pcBHYT'],['AU','dongphuc'],['AV','phat']].forEach(([c,f])=>{if(r[c]!=null&&r[c]!=='')a.bang[f]=(a.bang[f]||0)+tien(+r[c])});
  });
  return [...map.values()];
}

function build(){
  const {rows,meta,fn}=window.BangCong.get();
  const ym=meta.y+'-'+String(meta.m).padStart(2,'0'),days=new Date(meta.y,meta.m,0).getDate();
  const emps=gom(rows,days).map((a,i)=>{
    const s=seed.get(a.key),luu=hoso[a.key];
    const tvAuto=/thời vụ/.test(norm(a.ttGoc))||!norm(a.mnv);
    const loai=(luu&&luu.loai)||'';
    const tv=loai?loai==='Thời vụ':tvAuto;
    const p={...macDinh(tv),...pick(s,HOSO),...pick(luu,HOSO)};
    const m={...Object.fromEntries(THANG.map(k=>[k,0])),kpi:tv?0:500000,
      ...(ym===SEED_THANG?pick(s,THANG):{}),...pick((thang[ym]||{})[a.key],THANG)};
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
  const out=[],add=(t,f)=>{const l=emps.filter(f).map(e=>e.ten||e.mnv);if(l.length)out.push({t,l})};
  add('Chưa có hồ sơ lương, đang dùng mức mặc định',e=>e.moi);
  add('Có giờ tăng ca nhưng đơn giá bằng 0',e=>(e.gioTC&&!e.dgTC)||(e.gioCN&&!e.dgCN)||(e.gioLe&&!e.dgLe));
  add('Số công lớn hơn số ngày trong tháng',e=>e.congThuong+e.congLe>meta.days);
  add('Không có công trong tháng',e=>!e.coCong);
  add('Đang dùng lương khoán nhập tay (không theo công)',e=>calc(e).khoan);
  add('Đã chi nhiều hơn thực lĩnh',e=>calc(e).conChi<0);
  return out;
}

function saveEmp(ym,e){
  hoso[e.key]=pick(e,HOSO);
  const m=pick(e,THANG);
  // giá trị lấy từ bảng công thì không ghi đè
  Object.keys(e.bang).forEach(k=>{if(k==='pcBHYT')delete hoso[e.key][k];else delete m[k]});
  if(!e.coCong){delete m.kpi;['pcBHYT','cd'].forEach(k=>delete hoso[e.key][k])}
  (thang[ym]=thang[ym]||{})[e.key]=m;
  return write();
}
function resetThang(ym){thang[ym]={};return write()}

window.TinhLuong={build,calc,canhBao,saveEmp,resetThang};
})();
