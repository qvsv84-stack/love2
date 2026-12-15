/* Tab Lương: giao diện (CSS, BODY) + code tính lương (app) chạy trong khung riêng */
(()=>{
const CSS=`
:root{
  --bg:#f5f3ee; --card:#ffffff; --ink:#1c2430; --mute:#667085; --line:#e4e0d6;
  --green:#166534; --green-soft:#e6f2e9; --red:#b42318; --red-soft:#fdecea;
  --amber:#fff3bf; --accent:#166534; --shadow:0 1px 2px rgba(20,30,40,.06),0 4px 14px rgba(20,30,40,.05);
}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]){--bg:#14171c;--card:#1d2229;--ink:#eef1f4;--mute:#9aa4b2;--line:#2d343d;--green:#6fcf8f;--green-soft:#1c2f23;--red:#ff8a80;--red-soft:#33201f;--amber:#3a3417;--accent:#6fcf8f;--shadow:none}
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
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .btn.primary{color:#0b1a10}}
.btn.danger{color:var(--red)}
.btn.sm{padding:6px 10px;min-height:36px;font-size:14px}
.tabs{display:flex;gap:4px;background:var(--line);padding:4px;border-radius:12px;position:sticky;top:0;z-index:5;margin:6px 0 14px}
.tabs button{flex:1;border:0;background:transparent;padding:10px 8px;border-radius:9px;font-weight:600;color:var(--mute);min-height:44px}
.tabs button.on{background:var(--card);color:var(--ink);box-shadow:var(--shadow)}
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
tfoot td.name{z-index:3}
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
  <button data-tab="phieu">Phiếu lương &amp; xuất PNG</button>
</div>

<section id="tab-bang">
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
  <div class="hint">Bấm vào một dòng để xem hoặc sửa số liệu. Đơn vị: đồng. Mọi thay đổi được lưu tự động trên máy này.</div>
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
const RAW = {"meta":{"thang":11,"nam":2026,"congTrinh":"Đại học Nhân văn CS2"},"emps":[{"stt":3,"mnv":"SKO1849","ten":"Nguyễn Thị Thùy","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":209,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":4807,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":11392,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":11362,"daTT":0,"giu":0,"conChi":11362,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,12,12,12,12,12,12,0,4,4,4,4,4,9,0,9,9,9,9,9,9,0,9,0,9,9,9,9,0,9]}},{"stt":5,"mnv":"SKO1847","ten":"Lê Thị Thủy","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":224,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":5152,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":11737,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":11707,"daTT":0,"giu":0,"conChi":11707,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[8,20,13,13,13,13,13,8,13,13,1,1,1,1,8,2,6,2,6,2,2,8,3,0,11,8,13,11,0,11]}},{"stt":7,"mnv":"SKO1848","ten":"Trần Thị Hiên","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":23,"congLe":1,"gioTC":123,"gioCN":0,"gioLe":0,"luongThuong":5502,"luongLe":239,"luongTC":2829,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":9175,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":9145,"daTT":0,"giu":0,"conChi":9145,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,0],"Tăng ca thường":[0,13,8,8,8,8,8,0,8,5,8,8,8,0,0,0,0,5,5,5,5,8,5,0,0,0,0,0,0,0]}},{"stt":9,"mnv":"SKO1850","ten":"Trần Thị Hạnh Nguyên","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":310,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":7130,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":13715,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":13685,"daTT":0,"giu":0,"conChi":13685,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[8,16,16,8,8,8,8,8,8,14,19,19,19,19,8,15,15,0,0,0,2,0,17,0,17,17,17,17,0,7]}},{"stt":11,"mnv":"SKO2165","ten":"Châu Thị Ngọc Tuyến","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":10,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":230,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":6815,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":6785,"daTT":0,"giu":0,"conChi":6785,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,0,5]}},{"stt":13,"mnv":"SKO1853","ten":"Lưu Thị Nụ","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":44,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":1012,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":7597,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":7567,"daTT":0,"giu":0,"conChi":7567,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,1,1,1,1,11,11,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1]}},{"stt":15,"mnv":"SKO1854","ten":"Trần Thị Huệ","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":104,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":2392,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":8977,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":8947,"daTT":0,"giu":0,"conChi":8947,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,4,4,4,4,4,4,0,4,4,4,4,4,4,0,4,4,4,4,4,4,0,4,0,4,4,4,4,8,4]}},{"stt":17,"mnv":"SKO1855","ten":"Dương Thị Thu Hà","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":0,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":0,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":6585,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":6555,"daTT":0,"giu":0,"conChi":6555,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},{"stt":19,"mnv":"SKO1856","ten":"Trần Thị Thu Mai","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":21,"congLe":1,"gioTC":10,"gioCN":0,"gioLe":0,"luongThuong":5023,"luongLe":239,"luongTC":230,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":6097,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":6067,"daTT":0,"giu":0,"conChi":6067,"ngay":{"Thường":[0,1,1,1,1,1,1,0,0,0,0,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,5,0,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},{"stt":21,"mnv":"SKO1857","ten":"Đinh Thị Tuyết Lan","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":48,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":1104,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":7689,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":7659,"daTT":0,"giu":0,"conChi":7659,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,2,2,2,2,2,2,0,2,2,2,2,2,2,0,2,2,2,2,2,2,0,2,0,2,2,2,2,0,2]}},{"stt":23,"mnv":"SKO2309","ten":"Đặng Thị Thu","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":22,"congLe":1,"gioTC":54,"gioCN":0,"gioLe":0,"luongThuong":5262,"luongLe":239,"luongTC":1242,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":7349,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":7319,"daTT":0,"giu":0,"conChi":7319,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,0,0,0,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,2,2,2,2,2,2,0,2,7,7,2,2,0,0,0,2,2,2,2,2,0,2,0,2,2,2,2,0,2]}},{"stt":25,"mnv":"SKO1711","ten":"Lâm Ngọc Huệ","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":16,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":368,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":6953,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":6923,"daTT":0,"giu":0,"conChi":6923,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,0,0,0,0,0,0,0,0,0,0,0,4,4,8,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},{"stt":27,"mnv":"SKO1860","ten":"Nguyễn Thị Ngọc Thu","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":20,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":460,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":7045,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":7015,"daTT":0,"giu":0,"conChi":7015,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,0,0,0,0,0,0,0,10,0,0,0,0,5,0,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},{"stt":29,"mnv":"SKO2163","ten":"Phạm Thị Vân","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":0,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":0,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":6585,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":6555,"daTT":0,"giu":0,"conChi":6555,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},{"stt":31,"mnv":"SKO1863","ten":"Nguyễn Thị Kim Huấn","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":216,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":4968,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":11553,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":11523,"daTT":0,"giu":0,"conChi":11523,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,12,12,12,12,12,12,0,8,8,8,8,8,8,0,8,8,8,8,8,8,0,8,0,8,8,8,8,0,8]}},{"stt":33,"mnv":"SKO1866","ten":"Hồ Thị Yến","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":301,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":6923,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":13508,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":13478,"daTT":0,"giu":0,"conChi":13478,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,15,15,15,15,15,15,0,15,20,20,20,20,20,0,20,20,5,5,5,5,0,5,0,5,5,5,8,0,8]}},{"stt":35,"mnv":"SKO2160","ten":"Trần Thị Định","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":48,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":1104,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":7689,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":7659,"daTT":0,"giu":0,"conChi":7659,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,2,2,2,2,2,2,0,2,2,2,2,2,2,0,2,2,2,2,2,2,0,2,0,2,2,2,2,0,2]}},{"stt":37,"mnv":"SKO2045","ten":"Đàm Thị Nga","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":16,"congLe":1,"gioTC":10,"gioCN":0,"gioLe":0,"luongThuong":3827,"luongLe":239,"luongTC":230,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":4901,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":4871,"daTT":0,"giu":0,"conChi":4871,"ngay":{"Thường":[0,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,0,5]}},{"stt":39,"mnv":"SKO2264","ten":"Đinh Thị Duyên","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":0,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":0,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":6585,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":6555,"daTT":0,"giu":0,"conChi":6555,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},{"stt":41,"mnv":"SKO2485","ten":"Trần Thị Cúc","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":24,"congLe":1,"gioTC":130,"gioCN":0,"gioLe":0,"luongThuong":5741,"luongLe":239,"luongTC":2990,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":9575,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":9545,"daTT":0,"giu":0,"conChi":9545,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,10,0,20,20,20,20,5,5,0,5,0,5,5,5,5,0,5]}},{"stt":43,"mnv":"SKO2469","ten":"Đặng Thị Tuyết","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":105,"pcKhac":0,"congThuong":19,"congLe":1,"gioTC":0,"gioCN":0,"gioLe":0,"luongThuong":4545,"luongLe":239,"luongTC":0,"pcKhacT":0,"tongPC":105,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":5389,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":5359,"daTT":0,"giu":0,"conChi":5359,"ngay":{"Thường":[0,1,1,1,1,0,0,0,1,1,1,1,1,1,0,0,1,1,1,1,1,0,1,0,1,1,1,0,0,0],"Tăng ca thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},{"stt":45,"mnv":"SKO2589","ten":"Nguyễn Thành Luận","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":0,"pcKhac":0,"congThuong":11,"congLe":0,"gioTC":27,"gioCN":0,"gioLe":0,"luongThuong":2631,"luongLe":0,"luongTC":621,"pcKhacT":0,"tongPC":0,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":3752,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":3722,"daTT":0,"giu":0,"conChi":3722,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"Tăng ca thường":[0,2,2,2,2,2,2,0,2,2,2,2,2,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},{"stt":47,"mnv":"SKO2795","ten":"Lê Nguyễn Tiến Lợi","cv":"Giám sát tập sự","tt":"CT","donvi":25,"luongChuan":10000,"dgTC":0,"dgCN":0,"dgLe":50,"pcBHYT":0,"pcKhac":500,"congThuong":17,"congLe":1,"gioTC":0,"gioCN":0,"gioLe":0,"luongThuong":6800,"luongLe":400,"luongTC":0,"pcKhacT":360,"tongPC":360,"kpi":3363.35,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":10923,"bhxh":0,"cd":50,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":10873,"daTT":0,"giu":0,"conChi":10873,"ngay":{"Thường":[0,1,1,1,1,1,1,0,1,1,1,0,1,1,0,0,0,0,0,0,0,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},{"stt":49,"mnv":"SKO2926","ten":"La Thị Kiều Duyên","cv":"Vệ sinh","tt":"CT","donvi":25,"luongChuan":5980,"dgTC":23,"dgCN":0,"dgLe":23,"pcBHYT":0,"pcKhac":0,"congThuong":12,"congLe":0,"gioTC":24,"gioCN":0,"gioLe":0,"luongThuong":2870,"luongLe":0,"luongTC":552,"pcKhacT":0,"tongPC":0,"kpi":500,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":3922,"bhxh":0,"cd":30,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":3892,"daTT":0,"giu":0,"conChi":3892,"ngay":{"Thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,0,1,0,1,1,1,1,0,1],"Tăng ca thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,0,2,0,2,2,2,2,0,2]}},{"stt":null,"mnv":null,"ten":"Huỳnh Thanh Tuấn","cv":"Vệ sinh","tt":"Thời vụ","donvi":1,"luongChuan":350,"dgTC":0,"dgCN":0,"dgLe":0,"pcBHYT":0,"pcKhac":0,"congThuong":3,"congLe":0,"gioTC":0,"gioCN":0,"gioLe":0,"luongThuong":1050,"luongLe":0,"luongTC":0,"pcKhacT":0,"tongPC":0,"kpi":0,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":1050,"bhxh":0,"cd":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":1050,"daTT":1050,"giu":0,"conChi":0,"ngay":{"Thường":[0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},{"stt":null,"mnv":null,"ten":"Nguyễn Thị Thanh Phụng","cv":"Vệ sinh","tt":"Thời vụ","donvi":1,"luongChuan":440,"dgTC":0,"dgCN":0,"dgLe":0,"pcBHYT":0,"pcKhac":0,"congThuong":20,"congLe":0,"gioTC":0,"gioCN":0,"gioLe":0,"luongThuong":11700,"luongLe":0,"luongTC":0,"pcKhacT":0,"tongPC":0,"kpi":0,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":11700,"bhxh":0,"cd":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":11700,"daTT":11700,"giu":0,"conChi":0,"ngay":{"Thường":[0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1]}},{"stt":null,"mnv":null,"ten":"La Quang Hải","cv":"Vệ sinh","tt":"Thời vụ","donvi":1,"luongChuan":440,"dgTC":0,"dgCN":0,"dgLe":0,"pcBHYT":0,"pcKhac":0,"congThuong":20,"congLe":0,"gioTC":0,"gioCN":0,"gioLe":0,"luongThuong":12700,"luongLe":0,"luongTC":0,"pcKhacT":0,"tongPC":0,"kpi":0,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":12700,"bhxh":0,"cd":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":12700,"daTT":12700,"giu":0,"conChi":0,"ngay":{"Thường":[0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1]}},{"stt":null,"mnv":null,"ten":"Nguyễn Thị Thu Trang","cv":"Vệ sinh","tt":"Thời vụ","donvi":1,"luongChuan":350,"dgTC":0,"dgCN":0,"dgLe":0,"pcBHYT":0,"pcKhac":0,"congThuong":7,"congLe":0,"gioTC":0,"gioCN":0,"gioLe":0,"luongThuong":2450,"luongLe":0,"luongTC":0,"pcKhacT":0,"tongPC":0,"kpi":0,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":2450,"bhxh":0,"cd":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":2450,"daTT":2450,"giu":0,"conChi":0,"ngay":{"Thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,1,1,1,1,0,1]}},{"stt":null,"mnv":null,"ten":"Vũ Thị Thảo","cv":"Vệ sinh","tt":"Thời vụ","donvi":1,"luongChuan":350,"dgTC":0,"dgCN":0,"dgLe":0,"pcBHYT":0,"pcKhac":0,"congThuong":2,"congLe":0,"gioTC":0,"gioCN":0,"gioLe":0,"luongThuong":700,"luongLe":0,"luongTC":0,"pcKhacT":0,"tongPC":0,"kpi":0,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":700,"bhxh":0,"cd":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":700,"daTT":700,"giu":0,"conChi":0,"ngay":{"Thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0]}},{"stt":null,"mnv":null,"ten":"Phan Thị Chi","cv":"Vệ sinh","tt":"Thời vụ","donvi":1,"luongChuan":350,"dgTC":0,"dgCN":0,"dgLe":0,"pcBHYT":0,"pcKhac":0,"congThuong":8,"congLe":0,"gioTC":0,"gioCN":0,"gioLe":0,"luongThuong":2800,"luongLe":0,"luongTC":0,"pcKhacT":0,"tongPC":0,"kpi":0,"kd":0,"thuongKhac":0,"cltv":0,"tongLuong":2800,"bhxh":0,"cd":0,"thue":0,"dongphuc":0,"ktKhac":0,"phat":0,"thucLinh":2800,"daTT":2800,"giu":0,"conChi":0,"ngay":{"Thường":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,1,0,1,1,1,1,0,1]}}]};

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

/* ---------- dữ liệu ---------- */
const MONEY=['luongChuan','dgTC','dgCN','dgLe','pcBHYT','pcKhac','luongTay','kpi','kd','thuongKhac','cltv','bhxh','cd','thue','dongphuc','ktKhac','phat','daTT','giu'];
const META0={thang:RAW.meta.thang,nam:RAW.meta.nam,congTrinh:RAW.meta.congTrinh};
let uid=1;
function fromRaw(r){
  const e={id:uid++,mnv:r.mnv||'',ten:r.ten,cv:r.cv,tt:r.tt,donvi:r.donvi||25,
    congThuong:r.congThuong,congLe:r.congLe,gioTC:r.gioTC,gioCN:r.gioCN,gioLe:r.gioLe,
    luongChuan:r.luongChuan*1000,dgTC:r.dgTC*1000,dgCN:r.dgCN*1000,dgLe:r.dgLe*1000,
    pcBHYT:r.pcBHYT*1000,pcKhac:r.pcKhac*1000,luongTay:r.luongThuong*1000,
    kpi:Math.round(r.kpi*1000),kd:r.kd*1000,thuongKhac:r.thuongKhac*1000,cltv:r.cltv*1000,
    bhxh:r.bhxh*1000,cd:r.cd*1000,thue:r.thue*1000,dongphuc:r.dongphuc*1000,ktKhac:r.ktKhac*1000,phat:r.phat*1000,
    daTT:r.daTT*1000,giu:r.giu*1000,
    ngay:r.ngay||{}};
  return e;
}
function freshState(){return {meta:{...META0},emps:RAW.emps.map(fromRaw)}}
const KEY='luong-nhanvan-cs2-2026-11';
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.emps&&s.meta){uid=Math.max(0,...s.emps.map(e=>e.id))+1;return s}}catch(_){}return null}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(_){}}
let state=load()||freshState();

/* ---------- công thức tính lương (khớp file Excel) ---------- */
function calc(e){
  const rate=e.luongChuan/(e.donvi||1);
  const tv=e.tt==='Thời vụ';
  // giá trị chính xác (giống cách Excel cộng rồi mới làm tròn đến nghìn đồng)
  const xCong=tv?e.luongTay:e.congThuong*rate, xLe=e.congLe*rate;
  const xTC=e.gioTC*e.dgTC+e.gioCN*e.dgCN+e.gioLe*e.dgLe;
  const xPC=e.pcKhac*(e.congThuong+e.congLe)/(e.donvi||1);
  const luongCong=r1000(xCong), luongLe=r1000(xLe), luongTC=r1000(xTC), pcTyLe=r1000(xPC);
  const tongPC=e.pcBHYT+pcTyLe;
  const thuong=e.kpi+e.kd+e.thuongKhac+e.cltv;
  const tongLuong=r1000(xCong+xLe+xTC+e.pcBHYT+xPC+thuong);
  // chênh lệch làm tròn (tối đa vài nghìn đồng) dồn vào dòng lương ngày công trên phiếu để các dòng cộng đúng tổng
  const adj=tongLuong-(luongCong+luongLe+luongTC+tongPC+r1000(thuong));
  const khauTru=e.bhxh+e.cd+e.thue+e.dongphuc+e.ktKhac+e.phat;
  const thucLinh=tongLuong-khauTru;
  const conChi=thucLinh-e.daTT-e.giu;
  return {rate,luongCong,luongLe,luongTC,pcTyLe,tongPC,thuong,tongLuong,khauTru,thucLinh,conChi,adj};
}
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
  $('#sub').textContent=m.congTrinh;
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
 ['Chấm công',[['congThuong','Công thường (ngày)','n'],['congLe','Công lễ (ngày)','n'],['gioTC','Giờ tăng ca thường','n'],['gioCN','Giờ tăng ca Chủ nhật','n'],['gioLe','Giờ tăng ca lễ','n']]],
 ['Mức lương',[['luongChuan','Lương chuẩn (đ)','m'],['donvi','Công chuẩn trong tháng','n'],['dgTC','Đơn giá tăng ca thường (đ/giờ)','m'],['dgCN','Đơn giá tăng ca CN (đ/giờ)','m'],['dgLe','Đơn giá tăng ca lễ (đ/giờ)','m'],['luongTay','Lương công nhập tay (chỉ Thời vụ)','m','tv']]],
 ['Phụ cấp',[['pcBHYT','Phụ cấp BHYT (đ)','m'],['pcKhac','Phụ cấp khác theo tỷ lệ công (đ)','m']]],
 ['Thưởng',[['kpi','Thưởng KPI (đ)','m'],['kd','Thưởng KD (đ)','m'],['thuongKhac','Thưởng khác (đ)','m'],['cltv','Chênh lệch tăng vùng (đ)','m']]],
 ['Khấu trừ',[['bhxh','BHXH 10,5% (đ)','m'],['cd','Công đoàn (đ)','m'],['thue','Thuế TNCN (đ)','m'],['dongphuc','Đồng phục (đ)','m'],['ktKhac','Khấu trừ khác (đ)','m'],['phat','Phạt vi phạm (đ)','m']]],
 ['Thanh toán',[['daTT','Đã thanh toán (đ)','m'],['giu','Giữ lương (đ)','m']]]
];
let draft=null;
function openEdit(id,keepDraft){
  const orig=state.emps.find(x=>x.id===id); if(!orig)return;
  curId=id; draft=keepDraft||JSON.parse(JSON.stringify(orig));
  const e=draft;
  let h=`<div class="top"><div><h2>${esc(e.ten)}</h2><div class="sub">${esc(e.mnv||'Chưa có mã')} · ${esc(e.cv)} · ${esc(e.tt)}</div></div><button class="btn sm" id="eClose">Đóng</button></div>
  <div class="sec"><h3>Thông tin</h3><div class="fields">
    <div class="field full"><label>Họ tên</label><input data-k="ten" value="${esc(e.ten)}"></div>
    <div class="field"><label>Mã nhân viên</label><input data-k="mnv" value="${esc(e.mnv)}"></div>
    <div class="field"><label>Chức vụ</label><input data-k="cv" value="${esc(e.cv)}"></div>
    <div class="field"><label>Tình trạng</label><select data-k="tt">${['CT','TV','Tăng cường','Thời vụ'].map(x=>`<option ${x===e.tt?'selected':''}>${x}</option>`).join('')}</select></div>
  </div></div>`;
  GROUPS.forEach(([name,fs])=>{
    h+=`<div class="sec"><h3>${name}</h3><div class="fields">`+fs.map(([k,l,t,only])=>{
      if(only==='tv'&&e.tt!=='Thời vụ')return '';
      return `<div class="field"><label>${l}</label><input data-k="${k}" data-t="${t}" type="number" inputmode="decimal" step="any" value="${e[k]}"></div>`}).join('')+`</div></div>`;
  });
  h+=`<div class="sec"><h3>Kết quả tính</h3><div class="res" id="eRes"></div></div>`;
  const d=e.ngay||{}; if(d['Thường']){
    const tc=d['Tăng ca thường']||[];
    h+=`<div class="sec"><h3>Chấm công gốc tháng ${state.meta.thang} (tham khảo)</h3><div class="cal">`+d['Thường'].map((v,i)=>{
      const wd=new Date(state.meta.nam,state.meta.thang-1,i+1).getDay(), cn=wd===0;
      return `<div class="${v?'w':''} ${cn?'cn':''}"><span class="d">${i+1}${cn?' CN':''}</span><br>${v?v:'·'}${tc[i]?`<br><span class="d">+${tc[i]}g</span>`:''}</div>`}).join('')+`</div></div>`;
  }
  h+=`<div class="sheetbtns"><button class="btn primary" id="eSave">Lưu</button><button class="btn" id="ePaid">Đã trả đủ</button><button class="btn" id="ePng">Xuất PNG</button><button class="btn danger" id="eDel">Xoá</button></div>`;
  $('#editSheet').innerHTML=h; $('#editMask').classList.add('show');
  const upd=()=>{
    const c=calc(draft);
    $('#eRes').innerHTML=`<span>Lương công</span><b>${fmt(c.luongCong)}</b><span>Lương lễ</span><b>${fmt(c.luongLe)}</b><span>Tăng ca</span><b>${fmt(c.luongTC)}</b><span>Phụ cấp</span><b>${fmt(c.tongPC)}</b><span>Thưởng</span><b>${fmt(c.thuong)}</b><span>Tổng lương</span><b>${fmt(c.tongLuong)}</b><span>Khấu trừ</span><b>${fmt(c.khauTru)}</b><span class="big">Thực lĩnh</span><b class="big">${fmt(c.thucLinh)}</b><span>Còn phải chi</span><b class="${c.conChi>0?'owe':'ok'}">${fmt(c.conChi)}</b>`;
  };
  $('#editSheet').oninput=ev=>{const k=ev.target.dataset.k;if(!k)return;draft[k]=ev.target.dataset.t?num(ev.target.value):ev.target.value;if(k==='tt')return;upd()};
  $('#editSheet').onchange=ev=>{if(ev.target.dataset.k==='tt'){draft.tt=ev.target.value;openEdit(id,draft)}};
  upd();
  $('#eClose').onclick=closeEdit;
  $('#eSave').onclick=()=>{const i=state.emps.findIndex(x=>x.id===id);state.emps[i]=draft;save();closeEdit();refresh();toast('Đã lưu')};
  $('#ePaid').onclick=()=>{draft.daTT=calc(draft).thucLinh-draft.giu;const i=state.emps.findIndex(x=>x.id===id);state.emps[i]=draft;save();closeEdit();refresh();toast('Đã đánh dấu trả đủ')};
  $('#ePng').onclick=()=>{const i=state.emps.findIndex(x=>x.id===id);state.emps[i]=draft;save();closeEdit();refresh();exportOne(id)};
  $('#eDel').onclick=ev=>arm(ev.currentTarget,()=>{state.emps=state.emps.filter(x=>x.id!==id);save();closeEdit();refresh();toast('Đã xoá')});
}
function closeEdit(){$('#editMask').classList.remove('show');draft=null}
$('#editMask').addEventListener('click',ev=>{if(ev.target.id==='editMask')closeEdit()});

/* ---------- cài đặt ---------- */
$('#btnSet').onclick=()=>{
  const m=state.meta;
  $('#setSheet').innerHTML=`<div class="top"><div><h2>Cài đặt</h2></div><button class="btn sm" id="sClose">Đóng</button></div>
  <div class="sec"><div class="fields">
   <div class="field"><label>Tháng</label><input id="sM" type="number" value="${m.thang}"></div>
   <div class="field"><label>Năm</label><input id="sY" type="number" value="${m.nam}"></div>
   <div class="field full"><label>Tên công trình</label><input id="sC" value="${esc(m.congTrinh)}"></div></div></div>
  <div class="sheetbtns"><button class="btn primary" id="sSave">Lưu</button></div>
  <div class="sec" style="margin-top:12px"><h3>Nhân viên</h3><button class="btn" id="sAdd" style="width:100%">Thêm nhân viên mới</button></div>
  <div class="sec"><h3>Dữ liệu</h3><button class="btn danger" id="sReset" style="width:100%">Khôi phục số liệu gốc từ file Excel</button><div class="hint">Xoá mọi chỉnh sửa và trở về đúng số liệu trong file Excel ban đầu.</div></div>`;
  $('#setMask').classList.add('show');
  $('#sClose').onclick=()=>$('#setMask').classList.remove('show');
  $('#sSave').onclick=()=>{state.meta={thang:num($('#sM').value)||m.thang,nam:num($('#sY').value)||m.nam,congTrinh:$('#sC').value.trim()||m.congTrinh};save();$('#setMask').classList.remove('show');refresh();toast('Đã lưu')};
  $('#sAdd').onclick=()=>{
    const e=fromRaw({mnv:'',ten:'Nhân viên mới',cv:'Vệ sinh',tt:'CT',donvi:25,luongChuan:5980,dgTC:23,dgCN:0,dgLe:23,pcBHYT:105,pcKhac:0,congThuong:0,congLe:0,gioTC:0,gioCN:0,gioLe:0,luongThuong:0,kpi:500,kd:0,thuongKhac:0,cltv:0,bhxh:0,cd:30,thue:0,dongphuc:0,ktKhac:0,phat:0,daTT:0,giu:0});
    state.emps.push(e);save();$('#setMask').classList.remove('show');refresh();openEdit(e.id)};
  $('#sReset').onclick=ev=>arm(ev.currentTarget,()=>{state=freshState();save();curId=state.emps[0].id;$('#setMask').classList.remove('show');refresh();toast('Đã khôi phục số liệu gốc')});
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
$('#expSum').onclick=()=>showImage(sumCanvas(),`Bang luong tong hop T${state.meta.thang}-${state.meta.nam}.png`,'Bảng tổng hợp tháng '+state.meta.thang);
$('#expAll').onclick=async()=>{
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
  const e=state.emps.find(x=>x.id===curId);if(!e)return;
  const cv=payCanvas(e);const box=document.querySelector('.preview');
  cv.id='psCanvas';cv.style.cssText='width:100%;height:auto;display:block;border-radius:8px;border:1px solid var(--line)';
  box.innerHTML='';box.appendChild(cv);
}
$('#psSel').onchange=()=>{curId=+$('#psSel').value;renderPsTab()};
function step(d){const i=state.emps.findIndex(e=>e.id===curId);const j=(i+d+state.emps.length)%state.emps.length;curId=state.emps[j].id;renderPsTab()}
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
function refresh(){renderHead();renderStats();renderTable();if(!$('#tab-phieu').classList.contains('hidden'))renderPsTab()}
refresh();
}
const page=()=>'<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>'+CSS+'</style></head><body>'+BODY+'<script>('+app+')()<\/script></body></html>';
const btn=document.getElementById('nv-luong'),fr=document.getElementById('luong'),nav=document.getElementById('nav');
const select=b=>nav.querySelectorAll('[role=tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));
const theme=()=>{try{const t=document.documentElement.dataset.theme,r=fr.contentDocument.documentElement;t?r.dataset.theme=t:delete r.dataset.theme}catch(e){}};
fr.addEventListener('load',()=>{theme();fr.classList.add('ready')});
new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
// bắt ở pha capture để tabs.js không xử lý nút Lương
document.addEventListener('click',e=>{
  const b=e.target.closest('#nav [role=tab]');if(!b)return;
  if(b===btn){e.stopPropagation();if(!fr.srcdoc)fr.srcdoc=page();fr.hidden=false;select(btn)}
  else if(!fr.hidden){fr.hidden=true;setTimeout(()=>select(b),0)}
},true);
})();
