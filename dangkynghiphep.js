/* Đơn đăng kí nghỉ phép - A4 dọc, chạy offline.
   Dùng: <script src="dangkynghiphep.js"></script> */
(fn => document.body ? fn() : addEventListener('DOMContentLoaded', fn))(() => {
'use strict';
const KEY = 'dnp.v1', S = 8; // 8 px/mm, giống chung.js
const { iso, today, ms, vn, trim } = Chung;
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
let daLuu = ''; // chỉ ghi khi nội dung đổi, để đơn trống lúc mở trang không đè đơn thật trên mạng
const save = () => { const v = JSON.stringify(d); if (v === daLuu) return; daLuu = v; try { localStorage.setItem(KEY, v); } catch {} };
const blankForm = () => ({ ngay: today(), ten: '', chucvu: 'Nhân viên', tu: '', den: '', songay: '', lydo: '', bangiao: '', kyNV: '', kyGS: '' });
const d = Object.assign({ noi: 'Hồ Chí Minh', giamsat: Chung.toi, logo: '', kyLuu: '' }, blankForm(), load());
daLuu = JSON.stringify(d);
if (!d.ten) d.ngay = today();

Chung.phieuCss('dnp');
const { f, chips } = Chung.phieuO('dnp');
const root = document.createElement('div');
root.id = 'dnp';
root.innerHTML = `
<div class="wrap"><div class="seg"><button data-tab="" class="on">Điền đơn</button><button data-tab="view">Xem đơn</button></div>
<p id="dnp_msg" role="alert"></p>
<main><div class="fm">
<section>${f('ten', 'Họ và tên', 'text', 'autocapitalize="words"')}
${f('chucvu', 'Chức vụ')}${chips('chucvu', ['Nhân viên', 'Tổ trưởng', 'Giám sát'])}</section>
<section><div class="row"><div>${f('tu', 'Từ ngày', 'date')}</div><div>${f('den', 'Đến ngày', 'date')}</div></div>
${f('songay', 'Số ngày nghỉ', 'number', 'min="0.5" step="0.5" inputmode="decimal"')}${chips('songay', [1, 2, 3, 5, 6])}
<label for="dnp_lydo">Lí do nghỉ</label><textarea id="dnp_lydo" rows="2" maxlength="180"></textarea>
${chips('lydo', ['Nghỉ về quê có việc', 'Nghỉ việc gia đình', 'Nghỉ khám bệnh'])}
${f('bangiao', 'Bàn giao công việc cho')}</section>
<section><label>Chữ ký tay</label>
<div class="row"><button type="button" data-ky="kyNV"></button><button type="button" data-ky="kyGS"></button></div>
<div class="chips"><button type="button" id="dnp_dungky">Chèn chữ ký giám sát đã lưu</button></div></section>
<section><div class="row"><div>${f('noi', 'Nơi lập')}</div><div>${f('ngay', 'Ngày làm đơn', 'date')}</div></div>
${f('giamsat', 'Tổ trưởng / Giám sát')}
<label for="dnp_file">Logo công ty</label><input id="dnp_file" type="file" accept="image/*">
<div class="chips"><button id="dnp_moi" type="button">Viết đơn mới</button></div></section></div>
<div class="pv"><canvas width="1680" height="2376" aria-label="Xem trước đơn"></canvas></div></main>
<footer><button class="pri" data-act="pdf">Lưu PDF</button><button data-act="png">Lưu ảnh</button><button data-act="in">In</button></footer></div>`;
const { $, cv, c, T, dots, wrap, img, clearPad, sigData, tab, xuat, ganTab } = Chung.phieu({ id: 'dnp', root, draw });
const ids = ['ten', 'chucvu', 'tu', 'den', 'songay', 'lydo', 'bangiao', 'noi', 'ngay', 'giamsat'];
let logo = null;

/* ---------- Vẽ đơn (đơn vị mm; lề trái 30, phải 15, trên 20) ---------- */
function draw() {
  c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
  c.fillStyle = c.strokeStyle = '#000';
  if (logo) { // khung logo 36x25mm, giữ đúng tỉ lệ ảnh
    const k = Math.min(36 / logo.width, 25 / logo.height), w = logo.width * k, h = logo.height * k;
    c.drawImage(logo, (54 - w / 2) * S, (33 - h / 2) * S, w * S, h * S);
  }
  const C = { al: 'center' };
  T('CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM', 140, 25, { ...C, pt: 12.5, b: 1, max: 108 });
  T('Độc lập - Tự do - Hạnh phúc', 140, 31.5, { ...C, b: 1 });
  T('--------------o0o--------------', 140, 37.5, C);
  const [y, m, day] = d.ngay ? d.ngay.split('-') : ['......', '....', '....'];
  T(`${d.noi || '..........'}, ngày ${day} tháng ${m} năm ${y}`, 140, 46, { ...C, i: 1, pt: 13, max: 108 });
  T('ĐĂNG KÍ NGHỈ PHÉP', 112.5, 62, { ...C, pt: 16, b: 1 });
  T('Kính gửi:', 30, 75, { b: 1, u: 1 });
  ['- Tổng Giám Đốc Công ty TNHH Dịch vụ Sky One', '- Phòng Nhân sự', '- Phòng Điều hành']
    .forEach((s, k) => T(s, 52, 75 + k * 8, { b: 1 }));
  let x;
  const blank = (v, w, yy) => { dots(x, x + w, yy); T(v, x + w / 2, yy, { al: 'center', b: 1, max: w - 1 }); x += w + 1; };
  const txt = (s, yy) => { x += T(s, x, yy) + 1; };
  const row = (label, val, yy) => { T(label, 30, yy); dots(64, 195, yy); T(val, 66, yy, { b: 1, max: 127 }); };
  row('Họ và tên:', d.ten, 105);
  row('Chức vụ:', d.chucvu, 114);
  T('Xin nghỉ:', 30, 123); x = 64;
  blank(d.songay ? String(d.songay).padStart(2, '0').replace('.', ',') : '', 12, 123);
  txt('ngày. Từ ngày', 123); blank(vn(d.tu), 29, 123);
  txt('đến ngày', 123); blank(vn(d.den), 195 - x, 123);
  T('Lí do nghỉ:', 30, 132);
  T('', 0, 0, { b: 1 });
  const L = wrap(d.lydo, 127);
  if (L.length > 3) L.splice(2, L.length, L.slice(2).join(' '));
  [0, 1, 2].forEach(k => { dots(64, 195, 132 + k * 9); if (L[k]) T(L[k], 66, 132 + k * 9, { b: 1, max: 127 }); });
  T('Cam kết:', 30, 163, { b: 1, u: 1 });
  x = 30; txt('1. Có sự cố trong ngày bàn giao cho:', 172); blank(d.bangiao, 173 - x, 172); txt('giải quyết.', 172);
  T('', 0, 0);
  wrap('2. Nếu để xảy ra bất cứ vấn đề gì ở công việc mà tôi đang quản lý. Tôi xin chịu mọi hình thức kỷ luật công ty đưa ra.', 164)
    .forEach((s, k) => T(s, 30, 181 + k * 8, { max: 165 }));
  [['NGƯỜI ĐĂNG KÝ', d.ten, d.kyNV], ['TỔ TRƯỞNG/ GIÁM SÁT', d.giamsat, d.kyGS], ['GIÁM ĐỐC ĐIỀU HÀNH', '']].forEach(([h, n, ky], k) => {
    const cx = 57.5 + k * 55;
    T(h, cx, 206, { ...C, b: 1, pt: 12, max: 53 });
    const im = img(ky);
    if (im) { const r = Math.min(48 / im.width, 22 / im.height, .1), w = im.width * r, hh = im.height * r; c.drawImage(im, (cx - w / 2) * S, (221 - hh / 2) * S, w * S, hh * S); }
    T(n, cx, 236, { ...C, b: 1, max: 53 });
  });
}

/* ---------- Chữ ký tay ---------- */
let who = '';
function openPad(k) {
  who = k; clearPad();
  $('ptit').textContent = k === 'kyNV' ? 'Người làm đơn ký vào khung' : 'Tổ trưởng / Giám sát ký vào khung';
  $('nhoL').hidden = k !== 'kyGS'; $('nho').checked = !!d.kyLuu;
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
const dateError = () => d.tu && d.den && d.den < d.tu
  ? `Đến ngày (${vn(d.den)}) đang trước Từ ngày (${vn(d.tu)}). Kiểm tra lại tháng, năm.` : '';
function check() {
  const miss = [['ten', 'họ tên'], ['chucvu', 'chức vụ'], ['tu', 'từ ngày'], ['den', 'đến ngày'], ['songay', 'số ngày'], ['lydo', 'lí do']]
    .filter(([k]) => !String(d[k]).trim()).map(a => a[1]);
  return dateError() || (miss.length ? 'Còn thiếu: ' + miss.join(', ') + '.' : '');
}
function refresh(active) {
  ids.forEach(k => { if (k !== active) $(k).value = d[k]; });
  $('msg').textContent = dateError();
  [['kyNV', 'Người làm đơn'], ['kyGS', 'Giám sát']].forEach(([k, n]) => { root.querySelector(`[data-ky=${k}]`).textContent = d[k] ? `✓ ${n} đã ký` : `${n} ký`; });
  $('dungky').hidden = !d.kyLuu || !!d.kyGS;
  draw(); save();
}
function set(k, v, typing) {
  if (String(d[k]) !== String(v)) { // nội dung đổi thì phải ký lại
    if (k === 'ten') d.kyNV = '';
    if (['ten', 'tu', 'den', 'songay', 'lydo'].includes(k)) d.kyGS = '';
  }
  d[k] = v;
  // Số ngày <-> Đến ngày tự tính (ngày theo lịch)
  if ((k === 'songay' || k === 'tu') && d.tu && +d.songay > 0) d.den = iso(ms(d.tu) + (Math.ceil(d.songay) - 1) * 864e5);
  else if ((k === 'den' || k === 'tu') && d.tu && d.den) d.songay = d.den >= d.tu ? (ms(d.den) - ms(d.tu)) / 864e5 + 1 : '';
  refresh(typing ? k : null);
}
/* ---------- Logo: tự cắt viền trắng / trong suốt ---------- */
function showLogo() {
  if (!d.logo) return refresh();
  const im = new Image(); im.onload = () => { logo = im; refresh(); }; im.src = d.logo;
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
  xuat(act, 'DonNghiPhep', d.ten, d.tu);
}

root.addEventListener('input', e => { e.stopPropagation(); const k = e.target.id.slice(4); if (ids.includes(k)) set(k, e.target.value, true); });
root.addEventListener('click', e => {
  e.stopPropagation();
  const b = e.target.closest('button'); if (!b) return;
  if (b.parentNode.dataset.for) set(b.parentNode.dataset.for, b.textContent);
  else if ('tab' in b.dataset) tab(b.dataset.tab);
  else if (b.id === 'dnp_moi') { if (confirm('Xoá nội dung để viết đơn mới?')) { Object.assign(d, blankForm()); refresh(); root.scrollTop = 0; } }
  else if (b.dataset.ky) openPad(b.dataset.ky);
  else if (b.dataset.sig) padAction(b.dataset.sig);
  else if (b.id === 'dnp_dungky') { d.kyGS = d.kyLuu; refresh(); }
  else if (b.dataset.act) out(b.dataset.act);
});
/* ---------- Gắn thành tab trong menu của app chính ---------- */
ganTab('don', 'Đơn nghỉ phép', refresh);
showLogo();
});
