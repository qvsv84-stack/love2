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
/* Tab Lương: giao diện (CSS, BODY) + code tính lương (app) chạy trong khung riêng */
(()=>{
const CSS=`
:root{
  --bg:#f4f6f9; --card:#ffffff; --ink:#18222f; --mute:#5c6878; --line:#dfe4eb;
  --green:#18703c; --green-soft:#e7f0fa; --red:#c62828; --red-soft:#fdecea;
  --amber:#fff3bf; --accent:#1d5fa8; --shadow:0 0 0 1px #dfe4eb;
}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]){--bg:#10151c;--card:#19212b;--ink:#e6ebf2;--mute:#98a5b5;--line:#2a3542;--green:#6fcf8f;--green-soft:#1c3148;--red:#ff8a80;--red-soft:#33201f;--amber:#3a3417;--accent:#7db8f0;--shadow:0 0 0 1px #2a3542}
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;background:var(--bg);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;font-size:16px;line-height:1.4}
body{padding:0 16px calc(32px + env(safe-area-inset-bottom));max-width:1200px;margin:0 auto}
button{font:inherit;cursor:pointer}
header{padding:calc(14px + env(safe-area-inset-top)) 0 8px;display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
h1{font-size:20px;margin:0;font-weight:700;letter-spacing:-.01em}
.sub{color:var(--mute);font-size:14px;margin-top:2px}
.btn{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:10px 14px;font-weight:600;min-height:44px}
.btn.primary{background:var(--accent);border-color:var(--accent);color:#fff}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .btn.primary,:root:not([data-theme="light"]) .btn.primary small{color:#08203a}}
.btn.danger{color:var(--red)}
.btn.sm{padding:6px 10px;min-height:36px;font-size:14px}
.tabs{display:flex;gap:4px;background:var(--line);padding:4px;border-radius:12px;position:sticky;top:0;z-index:5;margin:6px 0 14px}
.tabs button{flex:1;border:0;background:transparent;padding:10px 8px;border-radius:9px;font-weight:600;color:var(--mute);min-height:44px}
.tabs button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 3px #0002}
.stats{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:14px}
@media(min-width:720px){.stats{grid-template-columns:repeat(4,1fr)}}
.stat{background:var(--card);border-radius:14px;padding:12px 14px;box-shadow:var(--shadow)}
.stat .k{font-size:13px;color:var(--mute)}
.stat .v{font-size:22px;font-weight:700;font-variant-numeric:tabular-nums;margin-top:2px;letter-spacing:-.01em}
.stat .v small{font-size:13px;font-weight:600;color:var(--mute)}
.stat.hl .v{color:var(--accent)}
.stat.warn .v{color:var(--red)}
.tools{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.tools input,.tools select,.field input,.field select{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:10px 12px;min-height:44px}
.tools input[type=search]{flex:1;min-width:160px}
.wrap{background:var(--card);border-radius:14px;box-shadow:var(--shadow);overflow:auto;max-height:68vh;-webkit-overflow-scrolling:touch}
table{border-collapse:separate;border-spacing:0;width:100%;font-size:14px;font-variant-numeric:tabular-nums}
th,td{padding:10px 12px;white-space:nowrap;border-bottom:1px solid var(--line);text-align:right}
th{position:sticky;top:0;background:var(--card);z-index:2;font-size:12px;color:var(--mute);font-weight:600;text-transform:none;border-bottom:2px solid var(--line)}
td.n,th.n{text-align:left}
td.name,th.name{position:sticky;left:0;background:var(--card);z-index:1;text-align:left;font-weight:600;min-width:170px;border-right:1px solid var(--line)}
th.name{z-index:3}
tbody tr{cursor:pointer}
tbody tr:hover td{background:var(--green-soft)}
tbody tr:hover td.name{background:var(--green-soft)}
tfoot td{position:sticky;bottom:0;background:var(--green-soft);font-weight:700;border-top:2px solid var(--line);z-index:2}
tfoot td.name{z-index:3;background:var(--green-soft)}
@media(min-width:720px) and (max-width:1130px){table{font-size:13px}th,td{padding:10px 6px}td.name,th.name{min-width:0}}
.tag{display:inline-block;font-size:11px;font-weight:700;padding:2px 7px;border-radius:99px;background:var(--line);color:var(--mute);margin-left:6px;vertical-align:1px}
.ok{color:var(--green);font-weight:700}
.owe{color:var(--red);font-weight:700}
.hint{color:var(--mute);font-size:13px;margin:10px 2px}
/* payslip tab */
.psbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
.psbar select{flex:1;min-width:200px;font:inherit;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:10px 12px;min-height:44px}
.psgrid{display:grid;gap:16px;grid-template-columns:1fr}
@media(min-width:900px){.psgrid{grid-template-columns:minmax(0,520px) 1fr;align-items:start}}
.preview{background:var(--card);border-radius:14px;padding:10px;box-shadow:var(--shadow)}
.preview canvas{width:100%;height:auto;display:block;border-radius:8px;border:1px solid var(--line)}
.actions{display:flex;flex-direction:column;gap:10px}
.actions .btn{text-align:left;padding:14px 16px;font-size:16px}
.actions .btn small{display:block;font-weight:400;color:var(--mute);font-size:13px;margin-top:2px}
.actions .btn.primary small{color:rgba(255,255,255,.85)}
/* sheet */
.mask{position:fixed;inset:0;background:rgba(10,15,20,.5);display:none;z-index:20;align-items:flex-end;justify-content:center}
.mask.show{display:flex}
.sheet{background:var(--bg);width:100%;max-width:640px;max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px 16px calc(20px + env(safe-area-inset-bottom))}
@media(min-width:700px){.mask{align-items:center}.sheet{border-radius:18px}}
.sheet h2{margin:0 0 2px;font-size:19px}
.sheet .top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px}
.sec{background:var(--card);border-radius:14px;padding:12px 14px;margin-bottom:10px;box-shadow:var(--shadow)}
.sec h3{margin:0 0 8px;font-size:13px;color:var(--mute);text-transform:uppercase;letter-spacing:.04em}
.fields{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.field label{display:block;font-size:13px;color:var(--mute);margin-bottom:3px}
.field input,.field select{width:100%}
.field.full{grid-column:1/-1}
.res{display:grid;grid-template-columns:1fr auto;gap:4px 12px;font-variant-numeric:tabular-nums}
.res b{text-align:right}
.res .big{font-size:18px}
.sheetbtns{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;position:sticky;bottom:calc(-20px - env(safe-area-inset-bottom));background:var(--bg);padding:10px 0 calc(20px + env(safe-area-inset-bottom));box-shadow:0 -8px 12px -8px rgba(0,0,0,.15)}
.sheetbtns .btn{flex:1;min-width:120px}
.cal{display:grid;grid-template-columns:repeat(10,1fr);gap:3px;font-size:11px;text-align:center}
.cal div{border-radius:6px;padding:3px 0;background:var(--bg)}
.cal .d{color:var(--mute);font-size:10px}
.cal .w{background:var(--green-soft);font-weight:700}
.cal .cn{color:var(--red)}
/* image viewer */
.viewer .sheet{max-width:720px}
.viewer img{width:100%;border-radius:10px;border:1px solid var(--line);display:block}
.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.gal .it{background:var(--card);border-radius:12px;padding:8px;box-shadow:var(--shadow);font-size:13px}
.gal img{width:100%;border-radius:8px;border:1px solid var(--line);display:block;margin-bottom:6px}
.toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#1c2430;color:#fff;padding:10px 16px;border-radius:99px;font-size:14px;z-index:40;opacity:0;pointer-events:none;transition:opacity .2s}
.toast.show{opacity:1}
.hidden{display:none!important}
`;
const BODY=`
<header>
  <div>
    <h1 id="ttl">Bảng lương</h1>
    <div class="sub" id="sub"></div>
  </div>
  <button class="btn sm" id="btnSet">Cài đặt</button>
</header>

<div class="tabs" role="tablist">
  <button class="on" data-tab="bang">Bảng lương</button>
  <button data-tab="phieu">Phiếu lương</button>
</div>

<section id="tab-bang">
  <div id="warn"></div>
  <div class="stats" id="stats"></div>
  <div class="tools">
    <input type="search" id="q" placeholder="Tìm tên hoặc mã nhân viên">
    <select id="flt">
      <option value="all">Tất cả</option>
      <option value="ct">Chính thức</option>
      <option value="tv">Thời vụ</option>
      <option value="owe">Còn phải chi</option>
    </select>
  </div>
  <div class="wrap"><table id="tbl"></table></div>
  <div class="hint">Bấm vào một dòng để xem hoặc sửa số liệu. Đơn vị: đồng. Công và giờ lấy từ tab Bảng công; muốn sửa thì sửa bên đó.</div>
</section>

<section id="tab-phieu" class="hidden">
  <div class="psbar">
    <button class="btn" id="prev" aria-label="Người trước">‹</button>
    <select id="psSel"></select>
    <button class="btn" id="next" aria-label="Người sau">›</button>
  </div>
  <div class="psgrid">
    <div class="preview"><canvas id="psCanvas"></canvas></div>
    <div class="actions">
      <button class="btn primary" id="expOne">Xuất PNG phiếu lương này<small>Chữ to, dễ đọc cho người lớn tuổi</small></button>
      <button class="btn" id="expAll">Xuất PNG tất cả phiếu lương<small>Mỗi nhân viên một ảnh</small></button>
      <button class="btn" id="expSum">Xuất PNG bảng tổng hợp<small>Một ảnh: tên và số tiền thực nhận của tất cả</small></button>
      <button class="btn" id="editThis">Sửa số liệu người này</button>
    </div>
  </div>
</section>

<!-- edit sheet -->
<div class="mask" id="editMask"><div class="sheet" id="editSheet"></div></div>
<!-- settings -->
<div class="mask" id="setMask"><div class="sheet" id="setSheet"></div></div>
<!-- viewer -->
<div class="mask viewer" id="viewMask"><div class="sheet" id="viewSheet"></div></div>
<div class="toast" id="toast"></div>

`;
function app(){
/* ---------- tiện ích ---------- */
const $ = s => document.querySelector(s);
const FF = '"Helvetica Neue", Helvetica, Arial, "Segoe UI", Roboto, sans-serif';
const r1000 = x => Math.round(x/1000)*1000;
const fmt = n => { n=Math.round(n||0); const s=String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.'); return (n<0?'-':'')+s; };
const esc = s => String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num = v => { const x=parseFloat(String(v).replace(',','.')); return isFinite(x)?x:0; };
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),2200)}
function slug(s){return String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9 ._-]/g,'').trim()}

/* đọc số tiền thành chữ */
function docSo(n){
  n=Math.round(n); if(n===0) return 'Không đồng';
  const dv=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'];
  const tri=(x,full)=>{
    const h=Math.floor(x/100), t=Math.floor(x%100/10), u=x%10; let s=[];
    if(full||h>0) s.push(dv[h]+' trăm');
    if(t===0){ if(u>0&&(full||h>0)) s.push('lẻ'); }
    else if(t===1) s.push('mười'); else s.push(dv[t]+' mươi');
    if(u>0){ if(u===1&&t>1) s.push('mốt'); else if(u===5&&t>0) s.push('lăm'); else s.push(dv[u]); }
    return s.join(' ');
  };
  const units=['',' nghìn',' triệu',' tỷ'];
  const g=[]; let x=Math.abs(n); while(x>0){g.push(x%1000);x=Math.floor(x/1000)}
  let out=[], started=false;
  for(let i=g.length-1;i>=0;i--){
    if(g[i]===0){ continue; }
    out.push(tri(g[i],started)+units[i]); started=true;
  }
  let s=out.join(' ').replace(/\s+/g,' ').trim();
  return (n<0?'Âm ':'')+s.charAt(0).toUpperCase()+s.slice(1)+' đồng';
}

function arm(btn,fn){if(btn.dataset.armed){delete btn.dataset.armed;return fn()}const o=btn.textContent;btn.dataset.armed='1';btn.textContent='Chạm lại để xác nhận';setTimeout(()=>{delete btn.dataset.armed;btn.textContent=o},3000)}

/* ---------- dữ liệu: dựng từ tab Bảng công ---------- */
const TL=parent.TinhLuong;
let state=TL.build();

const calc=e=>TL.calc(e);
function totals(list){
  const t={n:list.length,cong:0,le:0,gio:0,luongCong:0,luongLe:0,luongTC:0,tongPC:0,thuong:0,tongLuong:0,khauTru:0,thucLinh:0,daTT:0,giu:0,conChi:0};
  list.forEach(e=>{const c=calc(e);t.cong+=e.congThuong;t.le+=e.congLe;t.gio+=e.gioTC+e.gioCN+e.gioLe;
    t.luongCong+=c.luongCong;t.luongLe+=c.luongLe;t.luongTC+=c.luongTC;t.tongPC+=c.tongPC;t.thuong+=c.thuong;
    t.tongLuong+=c.tongLuong;t.khauTru+=c.khauTru;t.thucLinh+=c.thucLinh;t.daTT+=e.daTT;t.giu+=e.giu;t.conChi+=c.conChi});
  return t;
}

/* ---------- giao diện: bảng lương ---------- */
let curId=state.emps[0]?.id;
function renderHead(){
  const m=state.meta;
  $('#ttl').textContent=`Bảng lương tháng ${m.thang}/${m.nam}`;
  $('#sub').textContent=[m.congTrinh,m.fn?'Nguồn: '+m.fn:''].filter(Boolean).join(' · ');
  document.title=`Bảng lương T${m.thang}/${m.nam} - ${m.congTrinh}`;
}
function filtered(){
  const q=$('#q').value.trim().toLowerCase(), f=$('#flt').value;
  return state.emps.filter(e=>{
    if(q&&!(e.ten.toLowerCase().includes(q)||(e.mnv||'').toLowerCase().includes(q)))return false;
    if(f==='ct'&&e.tt==='Thời vụ')return false;
    if(f==='tv'&&e.tt!=='Thời vụ')return false;
    if(f==='owe'&&calc(e).conChi<=0)return false;
    return true;
  });
}
function renderWarn(){
  const w=TL.canhBao(state);
  $('#warn').innerHTML=!state.emps.length
    ?'<div class="sec">Chưa có dữ liệu. Sang tab <b>Bảng công</b> và bấm <b>Mở file</b> để nhập Excel.</div>'
    :w.length?`<details class="sec"><summary><b>Cần kiểm tra (${w.length})</b></summary>${w.map(x=>`<p class="hint"><b>${x.t}</b>: ${x.l.map(esc).join(', ')}</p>`).join('')}</details>`:'';
}
function renderStats(){
  const t=totals(state.emps);
  $('#stats').innerHTML=
   `<div class="stat"><div class="k">Số nhân viên</div><div class="v">${t.n} <small>người</small></div></div>
    <div class="stat"><div class="k">Tổng lương</div><div class="v">${fmt(t.tongLuong)}</div></div>
    <div class="stat hl"><div class="k">Tổng thực lĩnh</div><div class="v">${fmt(t.thucLinh)}</div></div>
    <div class="stat ${t.conChi>0?'warn':''}"><div class="k">Còn phải chi</div><div class="v">${fmt(t.conChi)}</div></div>`;
}
function renderTable(){
  const list=filtered(); const t=totals(list);
  let h=`<thead><tr><th class="n">#</th><th class="name">Họ tên</th><th>Công</th><th>Lễ</th><th>Giờ tăng ca</th><th>Lương công</th><th>Lương lễ</th><th>Tăng ca</th><th>Phụ cấp</th><th>Thưởng</th><th>Tổng lương</th><th>Khấu trừ</th><th>Thực lĩnh</th><th>Đã chi</th><th>Còn phải chi</th></tr></thead><tbody>`;
  list.forEach((e,i)=>{
    const c=calc(e);
    h+=`<tr data-id="${e.id}"><td class="n">${i+1}</td><td class="name">${esc(e.ten)}${e.tt==='Thời vụ'?'<span class="tag">Thời vụ</span>':''}${e.cv!=='Vệ sinh'?`<span class="tag">${esc(e.cv)}</span>`:''}</td>
    <td>${e.congThuong}</td><td>${e.congLe||''}</td><td>${(e.gioTC+e.gioCN+e.gioLe)||''}</td>
    <td>${fmt(c.luongCong)}</td><td>${c.luongLe?fmt(c.luongLe):''}</td><td>${c.luongTC?fmt(c.luongTC):''}</td><td>${c.tongPC?fmt(c.tongPC):''}</td><td>${c.thuong?fmt(c.thuong):''}</td>
    <td><b>${fmt(c.tongLuong)}</b></td><td>${c.khauTru?fmt(c.khauTru):''}</td><td><b>${fmt(c.thucLinh)}</b></td><td>${e.daTT?fmt(e.daTT):''}</td>
    <td>${c.conChi>0?`<span class="owe">${fmt(c.conChi)}</span>`:`<span class="ok">Đã xong</span>`}</td></tr>`;
  });
  h+=`</tbody><tfoot><tr><td class="n"></td><td class="name">Tổng (${list.length} người)</td><td>${t.cong}</td><td>${t.le}</td><td>${t.gio}</td><td>${fmt(t.luongCong)}</td><td>${fmt(t.luongLe)}</td><td>${fmt(t.luongTC)}</td><td>${fmt(t.tongPC)}</td><td>${fmt(t.thuong)}</td><td>${fmt(t.tongLuong)}</td><td>${fmt(t.khauTru)}</td><td>${fmt(t.thucLinh)}</td><td>${fmt(t.daTT)}</td><td>${fmt(t.conChi)}</td></tr></tfoot>`;
  $('#tbl').innerHTML=h;
  $('#tbl tbody').onclick=ev=>{const tr=ev.target.closest('tr');if(tr)openEdit(+tr.dataset.id)};
}

/* ---------- sửa nhân viên ---------- */
const GROUPS=[
 ['Mức lương (dùng cho mọi tháng)',[['luongChuan','Lương chuẩn (đ); thời vụ: tiền 1 ngày'],['donvi','Công chuẩn trong tháng'],['dgTC','Tăng ca thường (đ/giờ)'],['dgCN','Tăng ca CN (đ/giờ)'],['dgLe','Tăng ca lễ (đ/giờ)'],['pcBHYT','Phụ cấp BHYT (đ)'],['pcKhac','Phụ cấp khác theo tỷ lệ công (đ)'],['bhxh','BHXH (đ)'],['cd','Công đoàn (đ)']]],
 ['Thưởng tháng này',[['kpi','Thưởng KPI (đ)'],['kd','Thưởng KD (đ)'],['thuongKhac','Thưởng khác (đ)'],['cltv','Chênh lệch tăng vùng (đ)'],['luongTay','Lương khoán, 0 = tính theo công (đ)','tv']]],
 ['Khấu trừ tháng này',[['thue','Thuế TNCN (đ)'],['dongphuc','Đồng phục (đ)'],['ktKhac','Khấu trừ khác (đ)'],['phat','Phạt vi phạm (đ)']]],
 ['Thanh toán',[['daTT','Đã thanh toán (đ)'],['giu','Giữ lương (đ)']]]
];
let draft=null;
function openEdit(id,keepDraft){
  const orig=state.emps.find(x=>x.id===id); if(!orig)return;
  curId=id; draft=keepDraft||JSON.parse(JSON.stringify(orig));
  const e=draft;
  let h=`<div class="top"><div><h2>${esc(e.ten)}</h2><div class="sub">${esc(e.mnv||'Chưa có mã')} · ${esc(e.cv)} · ${esc(e.tt)}</div></div><button class="btn sm" id="eClose">Đóng</button></div>
  <div class="sec"><h3>Chấm công (từ Bảng công)</h3><div class="res">${[['Công thường',e.congThuong],['trong đó phép năm',e.phep],['Công lễ',e.congLe],['Giờ tăng ca thường',e.gioTC],['Giờ tăng ca CN',e.gioCN],['Giờ tăng ca lễ',e.gioLe]].map(([l,v])=>`<span>${l}</span><b>${+v.toFixed(2)}</b>`).join('')}</div></div>
  <div class="sec"><div class="fields"><div class="field full"><label>Loại tính lương</label><select data-k="loai">${[['','Tự động theo bảng công'],['CT','Theo tháng'],['Thời vụ','Thời vụ (theo ngày)']].map(([v,l])=>`<option value="${v}" ${v===e.loai?'selected':''}>${l}</option>`).join('')}</select></div></div></div>`;
  GROUPS.forEach(([name,fs])=>{
    h+=`<div class="sec"><h3>${name}</h3><div class="fields">`+fs.map(([k,l,only])=>{
      if(only==='tv'&&e.tt!=='Thời vụ')return '';
      const bc=k in e.bang;
      return `<div class="field"><label>${l}${bc?' · từ bảng công':''}</label><input data-k="${k}" data-t="n" type="number" inputmode="decimal" step="any" value="${e[k]}" ${bc?'disabled':''}></div>`}).join('')+`</div></div>`;
  });
  h+=`<div class="sec"><h3>Kết quả tính</h3><div class="res" id="eRes"></div></div>`;
  const d=e.ngay||{}; if(d['Thường']){
    const tc=d['Tăng ca thường']||[];
    h+=`<div class="sec"><h3>Chi tiết ngày · tháng ${state.meta.thang}</h3><div class="cal">`+d['Thường'].map((v,i)=>{
      const wd=new Date(state.meta.nam,state.meta.thang-1,i+1).getDay(), cn=wd===0;
      return `<div class="${v?'w':''} ${cn?'cn':''}"><span class="d">${i+1}${cn?' CN':''}</span><br>${v?v:'·'}${tc[i]?`<br><span class="d">+${tc[i]}g</span>`:''}</div>`}).join('')+`</div></div>`;
  }
  h+=`<div class="sheetbtns"><button class="btn primary" id="eSave">Lưu</button><button class="btn" id="ePaid">Đã trả đủ</button><button class="btn" id="ePng">Xuất PNG</button></div>`;
  $('#editSheet').innerHTML=h; $('#editMask').classList.add('show');
  const upd=()=>{
    const c=calc(draft);
    $('#eRes').innerHTML=`<span>Lương công</span><b>${fmt(c.luongCong)}</b><span>Lương lễ</span><b>${fmt(c.luongLe)}</b><span>Tăng ca</span><b>${fmt(c.luongTC)}</b><span>Phụ cấp</span><b>${fmt(c.tongPC)}</b><span>Thưởng</span><b>${fmt(c.thuong)}</b><span>Tổng lương</span><b>${fmt(c.tongLuong)}</b><span>Khấu trừ</span><b>${fmt(c.khauTru)}</b><span class="big">Thực lĩnh</span><b class="big">${fmt(c.thucLinh)}</b><span>Còn phải chi</span><b class="${c.conChi>0?'owe':'ok'}">${fmt(c.conChi)}</b>`;
  };
  $('#editSheet').oninput=ev=>{const k=ev.target.dataset.k;if(!k)return;draft[k]=ev.target.dataset.t?num(ev.target.value):ev.target.value;if(k==='loai')return;upd()};
  $('#editSheet').onchange=ev=>{if(ev.target.dataset.k==='loai'){const v=ev.target.value;draft.loai=v;draft.tt=(v?v==='Thời vụ':draft.tvAuto)?'Thời vụ':'CT';openEdit(id,draft)}};
  upd();
  $('#eClose').onclick=closeEdit;
  const commit=()=>{const ok=TL.saveEmp(state.meta.ym,draft);closeEdit();refresh();return ok};
  const done=m=>toast(commit()?m:'Không lưu được trên máy này');
  $('#eSave').onclick=()=>done('Đã lưu');
  $('#ePaid').onclick=()=>{draft.daTT=calc(draft).thucLinh-draft.giu;done('Đã đánh dấu trả đủ')};
  $('#ePng').onclick=()=>{commit();exportOne(id)};
}
function closeEdit(){$('#editMask').classList.remove('show');draft=null}
$('#editMask').addEventListener('click',ev=>{if(ev.target.id==='editMask')closeEdit()});

/* ---------- cài đặt ---------- */
$('#btnSet').onclick=()=>{
  $('#setSheet').innerHTML=`<div class="top"><div><h2>Cài đặt</h2></div><button class="btn sm" id="sClose">Đóng</button></div>
  <div class="sec">Tháng, năm, tên công trình và danh sách nhân viên lấy theo tab <b>Bảng công</b>.</div>
  <div class="sec"><button class="btn danger" id="sReset" style="width:100%">Xoá điều chỉnh của tháng ${state.meta.thang}/${state.meta.nam}</button><div class="hint">Xoá thưởng, khấu trừ, đã chi đã nhập cho tháng này. Mức lương vẫn giữ.</div></div>`;
  $('#setMask').classList.add('show');
  $('#sClose').onclick=()=>$('#setMask').classList.remove('show');
  $('#sReset').onclick=ev=>arm(ev.currentTarget,()=>{TL.resetThang(state.meta.ym);$('#setMask').classList.remove('show');refresh();toast('Đã xoá')});
};
$('#setMask').addEventListener('click',ev=>{if(ev.target.id==='setMask')$('#setMask').classList.remove('show')});

/* ---------- vẽ phiếu lương PNG (chữ to cho người lớn tuổi) ---------- */
function rrect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function fit(ctx,text,weight,max,min,maxW){let s=max;while(s>min){ctx.font=`${weight} ${s}px ${FF}`;if(ctx.measureText(text).width<=maxW)break;s-=2}ctx.font=`${weight} ${s}px ${FF}`;return s}
function wrap(ctx,text,maxW){const w=text.split(' ');const lines=[];let l='';w.forEach(x=>{const t=l?l+' '+x:x;if(ctx.measureText(t).width>maxW&&l){lines.push(l);l=x}else l=t});if(l)lines.push(l);return lines}
const W=1080,PAD=48;
function drawPayslip(ctx,e,meta){
  const c=calc(e); let y=0;
  const INK='#111827',MUTE='#4b5563',LINE='#cfd4da';
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,6000);
  // đầu phiếu
  ctx.fillStyle='#14532d';ctx.fillRect(0,0,W,200);
  ctx.fillStyle='#fff';ctx.textBaseline='alphabetic';ctx.textAlign='center';
  ctx.font=`800 62px ${FF}`;ctx.fillText(`PHIẾU LƯƠNG THÁNG ${meta.thang}/${meta.nam}`,W/2,100);
  fit(ctx,meta.congTrinh,'500',38,24,W-2*PAD);ctx.fillStyle='#d1fae5';ctx.fillText(meta.congTrinh,W/2,156);
  y=200+56; ctx.textAlign='left';
  // tên
  ctx.fillStyle=MUTE;ctx.font=`500 34px ${FF}`;ctx.fillText('Họ và tên',PAD,y);
  y+=82; ctx.fillStyle=INK;fit(ctx,e.ten,'800',80,44,W-2*PAD);ctx.fillText(e.ten,PAD,y);
  y+=48; ctx.fillStyle=MUTE;ctx.font=`500 32px ${FF}`;ctx.fillText([e.mnv?'Mã: '+e.mnv:'',e.cv,e.tt==='Thời vụ'?'Thời vụ':''].filter(Boolean).join('   ·   '),PAD,y);
  y+=40;
  // ô chấm công
  const tiles=[[e.congThuong,'ngày đi làm']];
  if(e.congLe)tiles.push([e.congLe,'ngày lễ']);
  const gio=e.gioTC+e.gioCN+e.gioLe; if(gio)tiles.push([gio,'giờ làm thêm']);
  const gap=20,tw=(W-2*PAD-gap*(tiles.length-1))/tiles.length;
  tiles.forEach((t,i)=>{
    const x=PAD+i*(tw+gap);
    ctx.fillStyle='#eef6f0';rrect(ctx,x,y,tw,170,22);ctx.fill();
    ctx.fillStyle='#14532d';ctx.textAlign='center';ctx.font=`800 92px ${FF}`;ctx.fillText(String(+t[0].toFixed(2)),x+tw/2,y+100);
    ctx.fillStyle=INK;ctx.font=`600 34px ${FF}`;ctx.fillText(t[1],x+tw/2,y+148);
  });
  ctx.textAlign='left'; y+=170+44;
  // phần: tiền được nhận
  const band=(title,bg,fg)=>{ctx.fillStyle=bg;rrect(ctx,PAD,y,W-2*PAD,72,16);ctx.fill();ctx.fillStyle=fg;ctx.font=`800 38px ${FF}`;ctx.fillText(title,PAD+24,y+49);y+=72+6};
  const row=(label,val,o={})=>{
    const h=o.h||88; ctx.fillStyle=o.color||INK;ctx.textAlign='left';
    ctx.font=`${o.bold?800:600} ${o.size||42}px ${FF}`;ctx.fillText(label,PAD+8,y+h-30);
    ctx.textAlign='right';ctx.font=`800 ${(o.size||42)+6}px ${FF}`;ctx.fillText(val,W-PAD-8,y+h-30);ctx.textAlign='left';
    if(o.top){ctx.fillStyle=INK;ctx.fillRect(PAD,y,W-2*PAD,4)}
    else if(!o.noline){ctx.fillStyle=LINE;ctx.fillRect(PAD,y+h-2,W-2*PAD,2)}
    y+=h;
  };
  band('TIỀN ĐƯỢC NHẬN','#dcefe1','#14532d');
  const inc=[[e.tt==='Thời vụ'?'Tiền công đi làm':'Tiền lương ngày đi làm',c.luongCong+c.adj],['Tiền ngày lễ',c.luongLe],['Tiền làm thêm giờ',c.luongTC],['Phụ cấp',c.tongPC],['Tiền thưởng',r1000(c.thuong)]];
  inc.forEach(([l,v])=>{if(v)row(l,fmt(v)+' đ')});
  row('Cộng tiền được nhận',fmt(c.tongLuong)+' đ',{bold:true,top:true,color:'#14532d'});
  if(c.khauTru){
    y+=22; band('TIỀN BỊ TRỪ','#fde4e1','#991b1b');
    [['Bảo hiểm xã hội',e.bhxh],['Công đoàn',e.cd],['Thuế thu nhập',e.thue],['Tiền đồng phục',e.dongphuc],['Khoản trừ khác',e.ktKhac],['Tiền phạt',e.phat]].forEach(([l,v])=>{if(v)row(l,'- '+fmt(v)+' đ',{color:'#991b1b'})});
    row('Cộng tiền bị trừ','- '+fmt(c.khauTru)+' đ',{bold:true,top:true,color:'#991b1b'});
  }
  y+=34;
  // ô kết quả lớn
  const words=docSo(c.thucLinh);
  ctx.font=`600 38px ${FF}`;const wl=wrap(ctx,words,W-2*PAD-80);
  const bh=60+120+30+wl.length*52+44;
  ctx.fillStyle='#fff3bf';rrect(ctx,PAD,y,W-2*PAD,bh,28);ctx.fill();
  ctx.lineWidth=7;ctx.strokeStyle='#111827';rrect(ctx,PAD,y,W-2*PAD,bh,28);ctx.stroke();
  ctx.textAlign='center';ctx.fillStyle=INK;ctx.font=`800 44px ${FF}`;ctx.fillText('SỐ TIỀN BẠN NHẬN',W/2,y+72);
  const amt=fmt(c.thucLinh)+' đ';fit(ctx,amt,'900',132,70,W-2*PAD-60);ctx.fillStyle='#14532d';ctx.fillText(amt,W/2,y+72+30+104);
  ctx.fillStyle=INK;ctx.font=`600 38px ${FF}`;wl.forEach((t,i)=>ctx.fillText(t,W/2,y+72+30+104+60+i*52));
  ctx.textAlign='left';y+=bh+30;
  // đã nhận / còn lại
  if(e.daTT>0||e.giu>0){
    if(e.daTT>0)row('Đã nhận trước',fmt(e.daTT)+' đ',{size:40});
    if(e.giu>0)row('Lương giữ lại',fmt(e.giu)+' đ',{size:40});
    if(c.conChi>0)row('Còn được nhận',fmt(c.conChi)+' đ',{bold:true,size:44,color:'#14532d',noline:true});
    else{y+=10;ctx.fillStyle='#14532d';rrect(ctx,PAD,y,W-2*PAD,84,20);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font=`800 44px ${FF}`;ctx.fillText('ĐÃ NHẬN ĐỦ TIỀN',W/2,y+58);ctx.textAlign='left';y+=84+24}
  }
  y+=34; ctx.fillStyle=MUTE;ctx.font=`500 30px ${FF}`;ctx.textAlign='center';ctx.fillText('Nếu có thắc mắc, xin hỏi người quản lý.',W/2,y);ctx.textAlign='left';
  y+=56;
  return y;
}
function drawSummary(ctx,list,meta){
  const INK='#111827';let y=0;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,W,9000);
  ctx.fillStyle='#14532d';ctx.fillRect(0,0,W,190);ctx.fillStyle='#fff';ctx.textAlign='center';
  ctx.font=`800 58px ${FF}`;ctx.fillText(`BẢNG LƯƠNG THÁNG ${meta.thang}/${meta.nam}`,W/2,92);
  fit(ctx,meta.congTrinh,'500',36,22,W-2*PAD);ctx.fillStyle='#d1fae5';ctx.fillText(meta.congTrinh,W/2,148);
  y=190;ctx.textAlign='left';
  ctx.fillStyle='#dcefe1';ctx.fillRect(0,y,W,64);ctx.fillStyle='#14532d';ctx.font=`800 30px ${FF}`;
  ctx.fillText('STT',PAD-8,y+43);ctx.fillText('Họ và tên',PAD+80,y+43);ctx.textAlign='right';ctx.fillText('Ngày công',690,y+43);ctx.fillText('Thực nhận (đ)',W-PAD,y+43);ctx.textAlign='left';
  y+=64;
  list.forEach((e,i)=>{
    const c=calc(e),h=84;
    if(i%2){ctx.fillStyle='#f3f4f6';ctx.fillRect(0,y,W,h)}
    ctx.fillStyle='#4b5563';ctx.font=`600 32px ${FF}`;ctx.fillText(String(i+1),PAD-8,y+55);
    ctx.fillStyle=INK;fit(ctx,e.ten,'700',38,24,450);ctx.fillText(e.ten,PAD+80,y+56);
    ctx.font=`600 36px ${FF}`;ctx.textAlign='right';ctx.fillText(String(+(e.congThuong+e.congLe).toFixed(2)),690,y+56);
    ctx.font=`800 42px ${FF}`;ctx.fillText(fmt(c.thucLinh),W-PAD,y+57);ctx.textAlign='left';
    ctx.fillStyle='#d1d5db';ctx.fillRect(0,y+h-1,W,1);
    y+=h;
  });
  const t=totals(list);
  ctx.fillStyle='#fff3bf';ctx.fillRect(0,y,W,110);ctx.fillStyle=INK;ctx.fillRect(0,y,W,5);
  ctx.font=`800 40px ${FF}`;ctx.fillText(`TỔNG ${list.length} NGƯỜI`,PAD,y+68);ctx.textAlign='right';ctx.font=`900 50px ${FF}`;ctx.fillText(fmt(t.thucLinh)+' đ',W-PAD,y+72);ctx.textAlign='left';
  y+=110;return y+10;
}
function makeCanvas(drawFn,scaleWanted=2){
  const m=document.createElement('canvas');m.width=W;m.height=10;
  const H=Math.ceil(drawFn(m.getContext('2d')));
  let s=scaleWanted;while(W*s*H*s>14e6&&s>1)s-=.25;
  const cv=document.createElement('canvas');cv.width=Math.round(W*s);cv.height=Math.round(H*s);
  const ctx=cv.getContext('2d');ctx.scale(s,s);
  // vẽ lại với canvas cao đúng cỡ: cắt nền theo H
  drawFn(ctx);
  return cv;
}
const payCanvas=e=>makeCanvas(ctx=>drawPayslip(ctx,e,state.meta));
const sumCanvas=()=>makeCanvas(ctx=>drawSummary(ctx,state.emps,state.meta));
const toBlob=cv=>new Promise(r=>cv.toBlob(r,'image/png'));

/* ---------- xuất & chia sẻ ---------- */
const fileName=e=>`Phieu luong T${state.meta.thang}-${state.meta.nam} - ${slug(e.ten)}.png`;
async function download(blob,name){
  // Trong trang claude.ai thì lưu qua quyền tải file của trang (giống tab Bảng công)
  let win=window;try{if(!win.claude&&parent.claude)win=parent}catch(_){}
  let d=null;try{d=await win.claude.use('downloads')}catch(_){}
  if(d){try{await d.save({filename:name,data:new win.Uint8Array(await blob.arrayBuffer())})}catch(e){if(!e||e.code!=='declined')toast('Lỗi lưu ảnh: '+(e&&e.message||e))}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},4000)
}
async function share(blob,name){
  const f=new File([blob],name,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:name});return}catch(err){if(err&&err.name==='AbortError')return}}
  download(blob,name);
}
async function showImage(cv,name,title){
  const blob=await toBlob(cv);const url=URL.createObjectURL(blob);
  $('#viewSheet').innerHTML=`<div class="top"><div><h2>${esc(title)}</h2><div class="sub">Trên iPhone: nhấn giữ vào ảnh rồi chọn “Lưu vào Ảnh”</div></div><button class="btn sm" id="vClose">Đóng</button></div>
   <img src="${url}" alt="${esc(title)}"><div class="sheetbtns"><button class="btn primary" id="vSave">Lưu ảnh PNG</button><button class="btn" id="vShare">Chia sẻ / Lưu vào Ảnh</button></div>`;
  $('#viewMask').classList.add('show');
  $('#vClose').onclick=()=>{$('#viewMask').classList.remove('show')};
  $('#vSave').onclick=()=>download(blob,name);
  $('#vShare').onclick=()=>share(blob,name);
}
function exportOne(id){const e=state.emps.find(x=>x.id===id);if(!e)return;showImage(payCanvas(e),fileName(e),'Phiếu lương - '+e.ten)}
$('#expOne').onclick=()=>exportOne(curId);
$('#expSum').onclick=()=>state.emps.length&&showImage(sumCanvas(),`Bang luong tong hop T${state.meta.thang}-${state.meta.nam}.png`,'Bảng tổng hợp tháng '+state.meta.thang);
$('#expAll').onclick=async()=>{
  if(!state.emps.length)return;
  const items=[];
  for(const e of state.emps){const cv=payCanvas(e);const blob=await toBlob(cv);items.push({e,blob,url:URL.createObjectURL(blob),name:fileName(e)})}
  $('#viewSheet').innerHTML=`<div class="top"><div><h2>${items.length} phiếu lương</h2><div class="sub">Bấm “Lưu” dưới từng phiếu, hoặc tải tất cả cùng lúc (máy tính)</div></div><button class="btn sm" id="vClose">Đóng</button></div>
   <div class="sheetbtns" style="position:static;margin:0 0 12px"><button class="btn primary" id="vAll">Tải tất cả ${items.length} ảnh</button></div>
   <div class="gal">${items.map((it,i)=>`<div class="it"><img src="${it.url}" alt=""><div style="font-weight:600;margin-bottom:6px">${esc(it.e.ten)}</div><button class="btn sm" data-i="${i}" style="width:100%">Lưu</button></div>`).join('')}</div>`;
  $('#viewMask').classList.add('show');
  $('#vClose').onclick=()=>$('#viewMask').classList.remove('show');
  $('#vAll').onclick=async()=>{for(const it of items){download(it.blob,it.name);await new Promise(r=>setTimeout(r,350))}};
  $('#viewSheet').querySelector('.gal').onclick=ev=>{const b=ev.target.closest('button[data-i]');if(b){const it=items[+b.dataset.i];share(it.blob,it.name)}};
};
$('#viewMask').addEventListener('click',ev=>{if(ev.target.id==='viewMask')$('#viewMask').classList.remove('show')});

/* ---------- tab phiếu lương ---------- */
function renderPsTab(){
  const sel=$('#psSel');
  sel.innerHTML=state.emps.map((e,i)=>`<option value="${e.id}">${i+1}. ${esc(e.ten)}</option>`).join('');
  if(!state.emps.find(e=>e.id===curId))curId=state.emps[0]?.id;
  sel.value=curId;
  const e=state.emps.find(x=>x.id===curId);if(!e){document.querySelector('.preview').innerHTML='';return}
  const cv=payCanvas(e);const box=document.querySelector('.preview');
  cv.id='psCanvas';cv.style.cssText='width:100%;height:auto;display:block;border-radius:8px;border:1px solid var(--line)';
  box.innerHTML='';box.appendChild(cv);
}
$('#psSel').onchange=()=>{curId=+$('#psSel').value;renderPsTab()};
function step(d){if(!state.emps.length)return;const i=state.emps.findIndex(e=>e.id===curId);const j=(i+d+state.emps.length)%state.emps.length;curId=state.emps[j].id;renderPsTab()}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#editThis').onclick=()=>openEdit(curId);

/* ---------- điều khiển chung ---------- */
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));
  $('#tab-bang').classList.toggle('hidden',b.dataset.tab!=='bang');
  $('#tab-phieu').classList.toggle('hidden',b.dataset.tab!=='phieu');
  if(b.dataset.tab==='phieu')renderPsTab();
});
$('#q').oninput=renderTable;$('#flt').onchange=renderTable;
function refresh(){state=TL.build();if(!state.emps.some(e=>e.id===curId))curId=state.emps[0]?.id;renderWarn();renderHead();renderStats();renderTable();if(!$('#tab-phieu').classList.contains('hidden'))renderPsTab()}
refresh();
window.reload=refresh;
}
const page=()=>'<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>'+CSS+'</style></head><body>'+BODY+'<script>('+app+')()<\/script></body></html>';
const fr=document.getElementById('luong');
const theme=()=>{try{const t=document.documentElement.dataset.theme,r=fr.contentDocument.documentElement;t?r.dataset.theme=t:delete r.dataset.theme}catch(e){}};
fr.addEventListener('load',()=>{theme();fr.classList.add('ready')});
new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
addEventListener('bangcong',()=>fr.contentWindow&&fr.contentWindow.reload&&fr.contentWindow.reload());
// tabs.js gọi open() mỗi khi mở tab Lương: lần đầu dựng khung, các lần sau tính lại từ Bảng công
window.LuongTab={open(){if(!fr.srcdoc)fr.srcdoc=page();else if(fr.contentWindow&&fr.contentWindow.reload)fr.contentWindow.reload()}};
})();
