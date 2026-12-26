/* Lí lịch trích ngang nhân viên thời vụ - A4 dọc, chạy offline.
   Dùng: <script src="thoivu.js"></script> */
(fn => document.body ? fn() : addEventListener('DOMContentLoaded', fn))(() => {
'use strict';
const KEY = 'tvu.v1', S = 8; // 8 px/mm, giống chung.js
const { iso, today, ms, vn, trim } = Chung;
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
let daLuu = ''; // chỉ ghi khi nội dung đổi, để đơn trống lúc mở trang không đè đơn thật trên mạng
const save = () => { const v = JSON.stringify(d); if (v === daLuu) return; daLuu = v; try { localStorage.setItem(KEY, v); } catch {} };
const blankForm = () => ({ ngay: today(), ten: '', sinh: '', sdt: '', cccd: '', ngaycap: '', noicap: '', diachi: '', vaolam: today(), lydo: '', luong: '', gio: '', songay: '', thanhtoan: '', stk: '', bank: '', uqStk: '', uqTen: '', uqBank: '', uqSdt: '', kyNV: '', kyGS: '' });
const d = Object.assign({ noi: 'Hồ Chí Minh', congtrinh: 'Đại học KHXH và NV', tuyendung: Chung.toi, sdtTD: '' }, blankForm(), load());
daLuu = JSON.stringify(d);
if (!d.ten) d.ngay = today();
const other = () => { try { return JSON.parse(localStorage.getItem('dnp.v1')) || {}; } catch { return {}; } }; // dùng chung logo, chữ ký với đơn nghỉ phép
const saved = () => d.kyLuu ?? other().kyLuu ?? '';

Chung.phieuCss('tvu');
const { f, chips } = Chung.phieuO('tvu');
const root = document.createElement('div');
root.id = 'tvu';
root.innerHTML = `
<div class="wrap"><div class="seg"><button data-tab="" class="on">Điền đơn</button><button data-tab="view">Xem đơn</button></div>
<p id="tvu_msg" role="alert"></p>
<main><div class="fm">
<section>${f('congtrinh', 'Công trình')}
<div class="row"><div>${f('tuyendung', 'Người tuyển dụng')}</div><div>${f('sdtTD', 'SĐT người tuyển', 'tel')}</div></div></section>
<section>${f('ten', 'Họ và tên nhân viên', 'text', 'autocapitalize="words"')}
<div class="row"><div>${f('sinh', 'Ngày sinh', 'date')}</div><div>${f('sdt', 'Số điện thoại', 'tel')}</div></div>
${f('cccd', 'Số CCCD', 'text', 'inputmode="numeric" maxlength="15"')}
<div class="row"><div>${f('ngaycap', 'Ngày cấp', 'date')}</div><div>${f('noicap', 'Nơi cấp')}</div></div>
${f('diachi', 'Địa chỉ thường trú')}</section>
<section><div class="row"><div>${f('vaolam', 'Ngày vào làm', 'date')}</div><div>${f('songay', 'Số ngày (khoảng)', 'number', 'min="1" inputmode="numeric"')}</div></div>${chips('songay', [1, 2, 3, 5, 15])}
${f('gio', 'Giờ làm mỗi ngày', 'number', 'min="1" max="24" inputmode="decimal"')}${chips('gio', [8, 10, 12])}
${f('lydo', 'Lý do sử dụng thời vụ')}${chips('lydo', ['Thiếu nhân sự', 'Thiếu vị trí giám sát hỗ trợ', 'Thay người nghỉ phép'])}
${f('luong', 'Mức lương (có thể để trống)')}</section>
<section>${f('stk', 'Số tài khoản chính chủ', 'text', 'inputmode="numeric"')}${f('bank', 'Ngân hàng', 'text', 'list="tvu_banks"')}
${f('thanhtoan', 'Thời gian thanh toán lương')}
<details><summary style="padding:12px 0;font-weight:600">Nhận qua tài khoản ủy quyền</summary>${f('uqStk', 'STK ủy quyền', 'text', 'inputmode="numeric"')}${f('uqTen', 'Tên tài khoản')}${f('uqBank', 'Ngân hàng ủy quyền', 'text', 'list="tvu_banks"')}${f('uqSdt', 'SĐT người được ủy quyền', 'tel')}</details>
<datalist id="tvu_banks">${['Vietcombank', 'VietinBank', 'BIDV', 'Agribank', 'MB Bank', 'Techcombank', 'ACB', 'Sacombank', 'TPBank', 'VPBank'].map(b => `<option value="${b}">`).join('')}</datalist></section>
<section><label>Chữ ký tay</label>
<div class="row"><button type="button" data-ky="kyNV"></button><button type="button" data-ky="kyGS"></button></div>
<div class="chips"><button type="button" id="tvu_dungky">Chèn chữ ký người tuyển dụng đã lưu</button></div></section>
<section><div class="row"><div>${f('noi', 'Nơi lập')}</div><div>${f('ngay', 'Ngày lập', 'date')}</div></div>
<label for="tvu_file">Logo công ty</label><input id="tvu_file" type="file" accept="image/*">
<div class="chips"><button id="tvu_moi" type="button">Viết đơn mới</button></div></section></div>
<div class="pv"><canvas width="1680" height="2376" aria-label="Xem trước đơn"></canvas></div></main>
<footer><button class="pri" data-act="pdf">Lưu PDF</button><button data-act="png">Lưu ảnh</button><button data-act="in">In</button></footer></div>`;
const { $, cv, c, T, dots, wrap, img, clearPad, sigData, tab, xuat, ganTab } = Chung.phieu({ id: 'tvu', root, draw });
const ids = Object.keys(d).filter(k => !['kyNV', 'kyGS', 'kyLuu', 'logo'].includes(k));
let logo = null;

/* ---------- Vẽ đơn (đơn vị mm; lề trái 30, phải 15, trên 20) ---------- */
function draw() {
  c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
  c.fillStyle = c.strokeStyle = '#000';
  if (logo) { const k = Math.min(36 / logo.width, 24 / logo.height), w = logo.width * k, h = logo.height * k; c.drawImage(logo, (54 - w / 2) * S, (30 - h / 2) * S, w * S, h * S); }
  const C = { al: 'center' }, P = { pt: 13 }, B = { pt: 13, b: 1 };
  T('CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM', 140, 23, { ...C, pt: 12.5, b: 1, max: 108 });
  T('Độc lập - Tự do - Hạnh phúc', 140, 29, { ...C, ...B });
  T('—— o0o ——', 140, 34.5, { ...C, ...P });
  const [y, m, day] = d.ngay ? d.ngay.split('-') : ['......', '....', '....'];
  T(`${d.noi || '..........'}, ngày ${day} tháng ${m} năm ${y}`, 140, 41, { ...C, ...P, i: 1, max: 108 });
  T('LÍ LỊCH TRÍCH NGANG NHÂN VIÊN THỜI VỤ', 112.5, 52, { ...C, pt: 14, b: 1 });
  T(`CÔNG TRÌNH: ${d.congtrinh || '........................'}`, 112.5, 60, { ...C, ...B, max: 165 });
  let x;
  const row = (yy, ...parts) => { x = 30; parts.forEach(([label, val, end, o = P]) => {
    x += T(label, x, yy, o) + 1; dots(x, end, yy); T(val, x + 1, yy, { ...B, max: end - x - 2 }); x = end + 1;
  }); };
  const head = (s, yy) => T(s, 30, yy, B);
  const para = (s, px, yy, w) => { T('', 0, 0, P); wrap(s, w).forEach((t, k) => T(t, px, yy + k * 6, { ...P, max: w })); };
  row(68, ['Người chịu trách nhiệm tuyển dụng:', d.tuyendung, 155, B], ['SĐT:', d.sdtTD, 195, B]);
  head('1.  Thông tin nhân viên thời vụ:', 76);
  row(83, ['Họ và tên:', d.ten, 130], ['Ngày sinh:', vn(d.sinh), 195]);
  row(90, ['Số điện thoại:', d.sdt, 195]);
  row(97, ['CCCD:', d.cccd, 84], ['Ngày cấp:', vn(d.ngaycap), 130], ['Nơi cấp:', d.noicap, 195]);
  row(104, ['Địa chỉ thường trú:', d.diachi, 195]);
  row(111, ['Ngày vào làm việc:', vn(d.vaolam), 195]);
  row(118, ['Lý do sử dụng thời vụ:', d.lydo, 195]);
  head('2.  Chế độ:', 125);
  row(132, ['Mức lương:', d.luong, 100]);
  row(139, ['Thời gian làm việc:', d.gio, 100]); T('h/ngày', x, 139, P);
  row(146, ['Số ngày làm việc (khoảng):', d.songay, 105]); T('ngày', x, 146, P);
  head('3.  Thanh toán chế độ:', 153);
  row(160, ['Thỏa thuận thời gian thanh toán lương:', d.thanhtoan, 195]);
  row(167, ['ATM chính chủ: STK:', d.stk, 135], ['Ngân hàng:', d.bank, 195]);
  row(174, ['ATM ủy quyền: STK:', d.uqStk, 135], ['Tên TK:', d.uqTen, 195]);
  row(181, ['Ngân hàng:', d.uqBank, 195]);
  row(188, ['Số điện thoại người được ủy quyền:', d.uqSdt, 195]);
  para('Tôi cam kết sẽ chịu trách nhiệm trong mọi trường hợp sai sót khi công ty thanh toán qua số tài khoản ủy quyền trên.', 30, 195, 165);
  head('4.  Cam kết:', 208);
  [['Trong thời gian làm việc chấp hành đúng quy định, quy chế của công ty', 214],
    ['Hoàn thành tốt nhiệm vụ công việc và tuân thủ sự hướng dẫn, chỉ đạo của giám sát/ tổ trưởng tại công trình.', 220],
    ['Trường hợp vi phạm sẽ chịu hoàn toàn trách nhiệm.', 232]].forEach(([t, yy]) => { T('-', 31, yy, P); para(t, 38, yy, 157); });
  head('5.', 238);
  para('Công ty chỉ chi trả mức lương thời vụ trong vòng 15 ngày. Sau 15 ngày nếu nhân viên tiếp tục làm việc tại công ty yêu cầu ký hợp đồng lao động.', 38, 238, 157);
  [['NGƯỜI TUYỂN DỤNG', d.tuyendung, d.kyGS, 70], ['NHÂN VIÊN THỜI VỤ', d.ten, d.kyNV, 160]].forEach(([h, n, ky, cx]) => {
    T(h, cx, 252, { ...C, ...B });
    const im = img(ky);
    if (im) { const r = Math.min(50 / im.width, 19 / im.height, .1), w = im.width * r, hh = im.height * r; c.drawImage(im, (cx - w / 2) * S, (264 - hh / 2) * S, w * S, hh * S); }
    T(n, cx, 278, { ...C, ...B, max: 70 });
  });
}

/* ---------- Chữ ký tay ---------- */
let who = '';
function openPad(k) {
  who = k; clearPad();
  $('ptit').textContent = k === 'kyNV' ? 'Nhân viên thời vụ ký vào khung' : 'Người tuyển dụng ký vào khung';
  $('nhoL').hidden = k !== 'kyGS'; $('nho').checked = !!saved();
  $('pad').hidden = false;
}
function padAction(a) {
  if (a === 'xoa') return clearPad();
  if (a === 'xong') {
    d[who] = sigData();
    if (who === 'kyGS' && d.kyGS) d.kyLuu = $('nho').checked ? d.kyGS : '';
  }
  $('pad').hidden = true; refresh();
}

/* ---------- Dữ liệu ---------- */
const num = v => String(v).replace(/\D/g, '');
function formatError() {
  if (d.cccd && num(d.cccd).length !== 12) return `CCCD phải đủ 12 số (đang có ${num(d.cccd).length}).`;
  if (d.sdt && num(d.sdt).length !== 10) return 'Số điện thoại nhân viên phải đủ 10 số.';
  return '';
}
function warn() {
  const w = [formatError()];
  if (d.sinh && d.vaolam && `${+d.sinh.slice(0, 4) + 18}${d.sinh.slice(4)}` > d.vaolam) w.push('Nhân viên chưa đủ 18 tuổi, kiểm tra quy định lao động chưa thành niên.');
  if (+d.songay > 15) w.push('Trên 15 ngày: phải ký hợp đồng lao động.');
  return w.filter(Boolean).join(' ');
}
function check() {
  const miss = [['ten', 'họ tên'], ['sinh', 'ngày sinh'], ['sdt', 'số điện thoại'], ['cccd', 'CCCD'], ['ngaycap', 'ngày cấp'], ['noicap', 'nơi cấp'], ['diachi', 'địa chỉ'], ['vaolam', 'ngày vào làm'], ['songay', 'số ngày'], ['lydo', 'lý do']]
    .filter(([k]) => !String(d[k]).trim()).map(a => a[1]);
  if (!(d.stk && d.bank) && !(d.uqStk && d.uqTen && d.uqBank && d.uqSdt)) miss.push('tài khoản nhận lương');
  return miss.length ? 'Còn thiếu: ' + miss.join(', ') + '.' : formatError();
}
function payDay() { // Thứ 4 đầu tiên sau ngày làm cuối
  if (!d.vaolam || !(+d.songay > 0)) return '';
  const end = ms(d.vaolam) + (Math.ceil(d.songay) - 1) * 864e5;
  const t = iso(end + (((3 - new Date(end).getUTCDay() + 7) % 7) || 7) * 864e5);
  return `Thứ 4 hàng tuần (${vn(t).slice(0, 6)}${t.slice(2, 4)})`;
}
function refresh(active) {
  ids.forEach(k => { if (k !== active) $(k).value = d[k]; });
  $('msg').textContent = warn();
  [['kyNV', 'Nhân viên'], ['kyGS', 'Người tuyển']].forEach(([k, n]) => { root.querySelector(`[data-ky=${k}]`).textContent = d[k] ? `✓ ${n} đã ký` : `${n} ký`; });
  $('dungky').hidden = !saved() || !!d.kyGS;
  draw(); save();
}
function set(k, v, typing) {
  if (String(d[k]) !== String(v) && ['ten', 'cccd', 'stk', 'uqStk', 'luong', 'gio', 'songay', 'vaolam'].includes(k)) d.kyNV = d.kyGS = ''; // đổi nội dung chính thì ký lại
  d[k] = v;
  if ((k === 'vaolam' || k === 'songay') && (!d.thanhtoan || d.thanhtoan.startsWith('Thứ 4 hàng tuần ('))) d.thanhtoan = payDay();
  refresh(typing ? k : null);
}
/* ---------- Logo: tự cắt viền trắng / trong suốt ---------- */
function showLogo() {
  const src = d.logo || other().logo; if (!src) return refresh();
  const im = new Image(); im.onload = () => { logo = im; refresh(); }; im.src = src;
}
$('file').onchange = e => {
  const file = e.target.files[0]; if (!file) return;
  const url = URL.createObjectURL(file), im = new Image();
  im.onload = () => { d.logo = trim(im); URL.revokeObjectURL(url); showLogo(); };
  im.onerror = () => { $('msg').textContent = 'Không đọc được ảnh logo, hãy chọn ảnh PNG hoặc JPG.'; };
  im.src = url;
};

/* ---------- Xuất ---------- */
function out(act) {
  const err = check();
  if (err) { tab(''); $('msg').textContent = err; root.scrollTop = 0; return; }
  draw();
  if (act === 'in') return print();
  xuat(act, 'ThoiVu', d.ten, d.vaolam);
}

root.addEventListener('input', e => { e.stopPropagation(); const k = e.target.id.slice(4); if (ids.includes(k)) set(k, e.target.value, true); });
root.addEventListener('click', e => {
  e.stopPropagation();
  const b = e.target.closest('button'); if (!b) return;
  if (b.parentNode.dataset.for) set(b.parentNode.dataset.for, b.textContent);
  else if ('tab' in b.dataset) tab(b.dataset.tab);
  else if (b.id === 'tvu_moi') { if (confirm('Xoá nội dung để viết đơn mới?')) { Object.assign(d, blankForm()); refresh(); root.scrollTop = 0; } }
  else if (b.dataset.ky) openPad(b.dataset.ky);
  else if (b.dataset.sig) padAction(b.dataset.sig);
  else if (b.id === 'tvu_dungky') { d.kyGS = saved(); refresh(); }
  else if (b.dataset.act) out(b.dataset.act);
});
/* ---------- Gắn thành tab trong menu của app chính ---------- */
ganTab('hoso', 'Thời vụ', showLogo);
showLogo();
});
