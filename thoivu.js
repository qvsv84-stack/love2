/* Lí lịch trích ngang nhân viên thời vụ - A4 dọc, chạy offline.
   Dùng: <script src="thoivu.js"></script> */
(fn => document.body ? fn() : addEventListener('DOMContentLoaded', fn))(() => {
'use strict';
const KEY = 'tvu.v1', S = 8; // 8 px/mm (~200 dpi)
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
const iso = t => new Date(t).toISOString().slice(0, 10);
const today = () => { const n = new Date(); return iso(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); };
const ms = s => Date.parse(s + 'T00:00:00Z');
const vn = s => s ? s.split('-').reverse().join('/') : '';
const blankForm = () => ({ ngay: today(), ten: '', sinh: '', sdt: '', cccd: '', ngaycap: '', noicap: '', diachi: '', vaolam: today(), lydo: '', luong: '', gio: '', songay: '', thanhtoan: '', stk: '', bank: '', uqStk: '', uqTen: '', uqBank: '', uqSdt: '', kyNV: '', kyGS: '' });
const d = Object.assign({ noi: 'Hồ Chí Minh', congtrinh: 'Đại học KHXH và NV', tuyendung: 'Lê Nguyễn Tiến Lợi', sdtTD: '' }, blankForm(), load());
if (!d.ten) d.ngay = today();
const other = () => { try { return JSON.parse(localStorage.getItem('dnp.v1')) || {}; } catch { return {}; } }; // dùng chung logo, chữ ký với đơn nghỉ phép
const saved = () => d.kyLuu ?? other().kyLuu ?? '';

if (!document.querySelector('meta[name=viewport]'))
  document.head.insertAdjacentHTML('beforeend', '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');
document.head.insertAdjacentHTML('beforeend', `<style>
#tvu{position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + var(--th,0px));bottom:0;z-index:20;overflow-y:auto;overscroll-behavior:contain;background:var(--bg,#eef1f5);color:var(--tx,#111);font:16px system-ui,sans-serif}
#tvu *{box-sizing:border-box}
#tvu .wrap{max-width:1100px;margin:auto;padding:12px 12px 0}
#tvu .seg{display:flex;gap:8px;margin-bottom:12px}
#tvu button{min-height:48px;border:0;border-radius:12px;padding:0 14px;font:600 16px system-ui;background:var(--card,#fff);color:var(--tx,#123);cursor:pointer}
#tvu .seg button{flex:1}#tvu button.on,#tvu footer .pri{background:var(--pri,#0b4f8a);color:var(--prit,#fff)}
#tvu section{background:var(--card,#fff);border-radius:14px;padding:6px 14px 14px;margin-bottom:12px}
#tvu label{display:block;font-weight:600;font-size:15px;color:inherit;margin:10px 0 4px}
#tvu input,#tvu textarea{width:100%;min-width:0;min-height:48px;font:16px system-ui;padding:10px;border:1px solid var(--line,#99a);border-radius:10px;background:var(--card,#fff);color:var(--tx,#111)}
#tvu input[type=date]{-webkit-appearance:none;appearance:none}
#tvu .row{display:flex;gap:8px}#tvu .row>*{flex:1;min-width:0}
#tvu .chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}#tvu .chips button{min-height:44px;min-width:44px;background:var(--chip,#e6eef7);font-weight:500}
#tvu canvas{display:block;width:100%;height:auto;margin-bottom:12px;box-shadow:0 2px 12px #0003}
#tvu footer{position:sticky;bottom:0;display:flex;justify-content:center;gap:8px;margin:0 -12px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--card,#fff)}
#tvu footer button{flex:1;max-width:240px;background:var(--chip,#e6eef7)}
#tvu [hidden]{display:none!important}
#tvu button[data-ky]{background:var(--chip,#e6eef7)}
#tvu_pad{position:fixed;inset:0;z-index:5;background:#0008;display:flex;align-items:flex-end;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none}
#tvu_pad>div{width:100%;max-width:640px;background:var(--card,#fff);border-radius:16px 16px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom))}
#tvu #tvu_sig{touch-action:none;background:#fff;border:2px dashed #789;border-radius:10px;box-shadow:none;margin:10px 0}
#tvu #tvu_nhoL{display:flex;align-items:center;gap:10px;min-height:44px;margin:0 0 8px}#tvu #tvu_nho{width:24px;height:24px;min-height:0;flex:none}
#tvu_pad .row button{background:var(--chip,#e6eef7)}#tvu #tvu_pad .pri{background:var(--pri,#0b4f8a);color:var(--prit,#fff)}
#tvu_msg{color:#a0001c;background:#ffe9ec;border-radius:10px;padding:10px;font-weight:600}#tvu_msg:empty{display:none}
@media(max-width:799px){#tvu:not(.view) .pv,#tvu.view .fm{display:none}}
@media(min-width:800px){#tvu .seg{display:none}#tvu main{display:grid;grid-template-columns:380px 1fr;gap:16px;align-items:start}#tvu .pv{position:sticky;top:12px}}
</style>`);

const f = (id, label, type = 'text', extra = '') => `<label for="tvu_${id}">${label}</label><input id="tvu_${id}" type="${type}" ${extra}>`;
const chips = (id, list) => `<div class="chips" data-for="${id}">${list.map(v => `<button type="button">${v}</button>`).join('')}</div>`;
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
root.insertAdjacentHTML('beforeend', `<div id="tvu_pad" hidden><div><b id="tvu_ptit"></b>
<canvas id="tvu_sig" width="900" height="460" aria-label="Vùng ký"></canvas>
<label id="tvu_nhoL"><input type="checkbox" id="tvu_nho">Nhớ chữ ký này trên máy</label>
<div class="row"><button type="button" data-sig="huy">Huỷ</button><button type="button" data-sig="xoa">Xoá nét</button><button type="button" class="pri" data-sig="xong">Xong</button></div></div></div>`);
document.body.appendChild(root);

const $ = id => root.querySelector('#tvu_' + id);
const ids = Object.keys(d).filter(k => !['kyNV', 'kyGS', 'kyLuu', 'logo'].includes(k));
const cv = root.querySelector('canvas'), c = cv.getContext('2d');
let logo = null;

/* ---------- Vẽ đơn (đơn vị mm; lề trái 30, phải 15, trên 20) ---------- */
function T(s, x, y, { pt = 13.5, b, i, al = 'left', max, u } = {}) {
  c.font = `${i ? 'italic ' : ''}${b ? 'bold ' : ''}${pt * .3528 * S}px "Times New Roman",Tinos,"Liberation Serif",serif`;
  c.textAlign = al;
  c.fillText(s, x * S, y * S, max && max * S);
  const w = c.measureText(s).width / S;
  if (u) c.fillRect(x * S, (y + 1) * S, w * S, 2);
  return max ? Math.min(w, max) : w;
}
function dots(x1, x2, y) {
  c.setLineDash([3, 7]); c.lineWidth = 3; c.beginPath();
  c.moveTo(x1 * S, (y + 1.2) * S); c.lineTo(x2 * S, (y + 1.2) * S); c.stroke(); c.setLineDash([]);
}
function wrap(s, width) {
  const out = []; let line = '';
  for (const w of s.split(/\s+/).filter(Boolean)) {
    const t = line ? line + ' ' + w : w;
    if (line && c.measureText(t).width > width * S) { out.push(line); line = w; } else line = t;
  }
  return line ? [...out, line] : out;
}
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
const cache = {};
function img(src) {
  if (!src) return null;
  if (!cache[src]) { cache[src] = new Image(); cache[src].onload = draw; cache[src].src = src; }
  return cache[src].complete && cache[src].naturalWidth ? cache[src] : null;
}
const sc = root.querySelector('#tvu_sig'), g = sc.getContext('2d');
let who = '', box = null, last = null;
const pos = e => { const r = sc.getBoundingClientRect(); return [(e.clientX - r.left) * sc.width / r.width, (e.clientY - r.top) * sc.height / r.height]; };
const clearPad = () => { g.clearRect(0, 0, sc.width, sc.height); box = null; };
function stroke(a, b) {
  g.strokeStyle = '#14247a'; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round';
  g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
  for (const [x, y] of [a, b]) box = box ? [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)] : [x, y, x, y];
}
sc.onpointerdown = e => { e.preventDefault(); sc.setPointerCapture(e.pointerId); last = pos(e); stroke(last, [last[0] + .1, last[1]]); };
sc.onpointermove = e => { if (!last) return; const p = pos(e); stroke(last, p); last = p; };
sc.onpointerup = sc.onpointercancel = () => { last = null; };
function sigData() { // cắt sát nét ký
  if (!box) return '';
  const x = Math.max(0, box[0] - 8), y = Math.max(0, box[1] - 8), o = document.createElement('canvas');
  o.width = Math.ceil(Math.min(sc.width, box[2] + 8) - x); o.height = Math.ceil(Math.min(sc.height, box[3] + 8) - y);
  o.getContext('2d').drawImage(sc, x, y, o.width, o.height, 0, 0, o.width, o.height);
  return o.toDataURL();
}
function openPad(k) {
  who = k; clearPad(); last = null;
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
  [['kyNV', 'Nhân viên'], ['kyGS', 'Người tuyển']].forEach(([k, n]) => { root.querySelector(`[data-ky=${k}]`).textContent = d[k] ? `✓ ${n} đã ký` : `✍️ ${n} ký`; });
  $('dungky').hidden = !saved() || !!d.kyGS;
  draw(); save();
}
function set(k, v, typing) {
  if (String(d[k]) !== String(v) && ['ten', 'cccd', 'stk', 'uqStk', 'luong', 'gio', 'songay', 'vaolam'].includes(k)) d.kyNV = d.kyGS = ''; // đổi nội dung chính thì ký lại
  d[k] = v;
  if ((k === 'vaolam' || k === 'songay') && (!d.thanhtoan || d.thanhtoan.startsWith('Thứ 4 hàng tuần ('))) d.thanhtoan = payDay();
  refresh(typing ? k : null);
}
function tab(v) {
  root.className = v;
  root.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === v));
}

/* ---------- Logo: tự cắt viền trắng / trong suốt ---------- */
function trim(im) {
  const k = Math.min(1, 600 / Math.max(im.width, im.height)), a = document.createElement('canvas');
  const W = a.width = Math.round(im.width * k) || 1, H = a.height = Math.round(im.height * k) || 1;
  const g = a.getContext('2d'); g.drawImage(im, 0, 0, W, H);
  const p = g.getImageData(0, 0, W, H).data;
  let l = W, t = H, r = -1, b = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (p[i + 3] > 20 && p[i] + p[i + 1] + p[i + 2] < 690) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
  }
  if (r < 0) return a.toDataURL();
  const o = document.createElement('canvas'); o.width = r - l + 1; o.height = b - t + 1;
  o.getContext('2d').drawImage(a, l, t, o.width, o.height, 0, 0, o.width, o.height);
  return o.toDataURL();
}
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
function makePDF(jpg) {
  const parts = [], off = []; let len = 0;
  const add = x => { const u = typeof x === 'string' ? new TextEncoder().encode(x) : x; parts.push(u); len += u.length; };
  const content = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
  add('%PDF-1.4\n');
  [['<</Type/Catalog/Pages 2 0 R>>'], ['<</Type/Pages/Kids[3 0 R]/Count 1>>'],
    ['<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>'],
    [`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`, jpg, '\nendstream'],
    [`<</Length ${content.length}>>stream\n${content}\nendstream`]
  ].forEach((o, i) => { off.push(len); add(`${i + 1} 0 obj\n`); o.forEach(add); add('\nendobj\n'); });
  const start = len;
  add(`xref\n0 6\n0000000000 65535 f \n${off.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${start}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
function out(act) {
  const err = check();
  if (err) { tab(''); $('msg').textContent = err; root.scrollTop = 0; return; }
  draw();
  if (act === 'in') return print();
  const pdf = act === 'pdf', type = pdf ? 'image/jpeg' : 'image/png';
  const bytes = Uint8Array.from(atob(cv.toDataURL(type, .95).split(',')[1]), ch => ch.charCodeAt(0));
  const blob = pdf ? makePDF(bytes) : new Blob([bytes], { type });
  const slug = d.ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^a-zA-Z0-9]/g, '');
  const file = new File([blob], `ThoiVu_${slug}_${vn(d.vaolam).replace(/\//g, '-')}.${act}`, { type: blob.type });
  const download = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] }))
    navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') download(); });
  else download();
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
const printCss = document.createElement('style'); // chỉ bật khi đang ở tab này
printCss.textContent = `@page{size:A4 portrait;margin:0}
@media print{html,body{background:#fff!important;padding:0!important}body>*:not(#tvu){display:none!important}#tvu{position:static!important;overflow:visible!important;background:#fff!important}#tvu .wrap{padding:0!important;max-width:none!important}#tvu .seg,#tvu footer,#tvu .fm,#tvu_msg{display:none!important}#tvu main,#tvu .pv{display:block!important}#tvu canvas{width:209mm!important;margin:0!important;box-shadow:none!important}}`;
document.head.appendChild(printCss);
const hostNav = document.getElementById('nav');
if (hostNav) {
  const btn = document.createElement('button');
  btn.id = 'nv-tvu'; btn.type = 'button'; btn.setAttribute('role', 'tab'); btn.setAttribute('aria-selected', 'false');
  btn.innerHTML = '<span class="nav-icon">🧾</span><span>Thời vụ</span>';
  hostNav.appendChild(btn);
  const select = b => hostNav.querySelectorAll('[role=tab]').forEach(t => t.setAttribute('aria-selected', String(t === b)));
  const active = on => { root.hidden = !on; printCss.disabled = !on; };
  active(false);
  // Bắt ở window (capture) để tabs.js không nhận nút này
  addEventListener('click', e => {
    const t = e.target.closest?.('#nav [role=tab]');
    if (!t) return;
    if (t !== btn) { active(false); setTimeout(() => select(t)); return; }
    e.stopPropagation();
    active(true); select(btn); showLogo();
    hostNav.classList.remove('open');
    document.getElementById('menuBtn')?.setAttribute('aria-expanded', 'false');
  }, true);
}
showLogo();
});
