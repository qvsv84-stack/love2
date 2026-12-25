/* Đơn đăng kí nghỉ phép - A4 dọc, chạy offline.
   Dùng: <script src="dangkynghiphep.js"></script> */
(fn => document.body ? fn() : addEventListener('DOMContentLoaded', fn))(() => {
'use strict';
const KEY = 'dnp.v1', S = 8; // 8 px/mm (~200 dpi)
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
const iso = t => new Date(t).toISOString().slice(0, 10);
const today = () => { const n = new Date(); return iso(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); };
const ms = s => Date.parse(s + 'T00:00:00Z');
const vn = s => s ? s.split('-').reverse().join('/') : '';
const blankForm = () => ({ ngay: today(), ten: '', chucvu: 'Nhân viên', tu: '', den: '', songay: '', lydo: '', bangiao: '', kyNV: '', kyGS: '' });
const d = Object.assign({ noi: 'Hồ Chí Minh', giamsat: 'Lê Nguyễn Tiến Lợi', logo: '', kyLuu: '' }, blankForm(), load());
if (!d.ten) d.ngay = today();

if (!document.querySelector('meta[name=viewport]'))
  document.head.insertAdjacentHTML('beforeend', '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');
document.head.insertAdjacentHTML('beforeend', `<style>
#dnp{position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + var(--th,0px));bottom:0;z-index:20;overflow-y:auto;overscroll-behavior:contain;background:var(--bg,#eef1f5);color:var(--tx,#111);font:16px system-ui,sans-serif}
#dnp *{box-sizing:border-box}
#dnp .wrap{max-width:1100px;margin:auto;padding:12px 12px 0}
#dnp .seg{display:flex;gap:8px;margin-bottom:12px}
#dnp button{min-height:48px;border:0;border-radius:12px;padding:0 14px;font:600 16px system-ui;background:var(--card,#fff);color:var(--tx,#123);cursor:pointer}
#dnp .seg button{flex:1}#dnp button.on,#dnp footer .pri{background:var(--pri,#0b4f8a);color:var(--prit,#fff)}
#dnp section{background:var(--card,#fff);border-radius:14px;padding:6px 14px 14px;margin-bottom:12px}
#dnp label{display:block;font-weight:600;font-size:15px;color:inherit;margin:10px 0 4px}
#dnp input,#dnp textarea{width:100%;min-width:0;min-height:48px;font:16px system-ui;padding:10px;border:1px solid var(--line,#99a);border-radius:10px;background:var(--card,#fff);color:var(--tx,#111)}
#dnp input[type=date]{-webkit-appearance:none;appearance:none}
#dnp .row{display:flex;gap:8px}#dnp .row>*{flex:1;min-width:0}
#dnp .chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}#dnp .chips button{min-height:44px;min-width:44px;background:var(--chip,#e6eef7);font-weight:500}
#dnp canvas{display:block;width:100%;height:auto;margin-bottom:12px;box-shadow:0 2px 12px #0003}
#dnp footer{position:sticky;bottom:0;display:flex;justify-content:center;gap:8px;margin:0 -12px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--card,#fff)}
#dnp footer button{flex:1;max-width:240px;background:var(--chip,#e6eef7)}
#dnp [hidden]{display:none!important}
#dnp button[data-ky]{background:var(--chip,#e6eef7)}
#dnp_pad{position:fixed;inset:0;z-index:5;background:#0008;display:flex;align-items:flex-end;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none}
#dnp_pad>div{width:100%;max-width:640px;background:var(--card,#fff);border-radius:16px 16px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom))}
#dnp #dnp_sig{touch-action:none;background:#fff;border:2px dashed #789;border-radius:10px;box-shadow:none;margin:10px 0}
#dnp #dnp_nhoL{display:flex;align-items:center;gap:10px;min-height:44px;margin:0 0 8px}#dnp #dnp_nho{width:24px;height:24px;min-height:0;flex:none}
#dnp_pad .row button{background:var(--chip,#e6eef7)}#dnp #dnp_pad .pri{background:var(--pri,#0b4f8a);color:var(--prit,#fff)}
#dnp_msg{color:#a0001c;background:#ffe9ec;border-radius:10px;padding:10px;font-weight:600}#dnp_msg:empty{display:none}
@media(max-width:799px){#dnp:not(.view) .pv,#dnp.view .fm{display:none}}
@media(min-width:800px){#dnp .seg{display:none}#dnp main{display:grid;grid-template-columns:380px 1fr;gap:16px;align-items:start}#dnp .pv{position:sticky;top:12px}}
</style>`);

const f = (id, label, type = 'text', extra = '') => `<label for="dnp_${id}">${label}</label><input id="dnp_${id}" type="${type}" ${extra}>`;
const chips = (id, list) => `<div class="chips" data-for="${id}">${list.map(v => `<button type="button">${v}</button>`).join('')}</div>`;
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
root.insertAdjacentHTML('beforeend', `<div id="dnp_pad" hidden><div><b id="dnp_ptit"></b>
<canvas id="dnp_sig" width="900" height="460" aria-label="Vùng ký"></canvas>
<label id="dnp_nhoL"><input type="checkbox" id="dnp_nho">Nhớ chữ ký này trên máy</label>
<div class="row"><button type="button" data-sig="huy">Huỷ</button><button type="button" data-sig="xoa">Xoá nét</button><button type="button" class="pri" data-sig="xong">Xong</button></div></div></div>`);
document.body.appendChild(root);

const $ = id => root.querySelector('#dnp_' + id);
const ids = ['ten', 'chucvu', 'tu', 'den', 'songay', 'lydo', 'bangiao', 'noi', 'ngay', 'giamsat'];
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
const cache = {};
function img(src) {
  if (!src) return null;
  if (!cache[src]) { cache[src] = new Image(); cache[src].onload = draw; cache[src].src = src; }
  return cache[src].complete && cache[src].naturalWidth ? cache[src] : null;
}
const sc = root.querySelector('#dnp_sig'), g = sc.getContext('2d');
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
  [['kyNV', 'Người làm đơn'], ['kyGS', 'Giám sát']].forEach(([k, n]) => { root.querySelector(`[data-ky=${k}]`).textContent = d[k] ? `✓ ${n} đã ký` : `✍️ ${n} ký`; });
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
  const file = new File([blob], `DonNghiPhep_${slug}_${vn(d.tu).replace(/\//g, '-')}.${act}`, { type: blob.type });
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
  else if (b.id === 'dnp_moi') { if (confirm('Xoá nội dung để viết đơn mới?')) { Object.assign(d, blankForm()); refresh(); root.scrollTop = 0; } }
  else if (b.dataset.ky) openPad(b.dataset.ky);
  else if (b.dataset.sig) padAction(b.dataset.sig);
  else if (b.id === 'dnp_dungky') { d.kyGS = d.kyLuu; refresh(); }
  else if (b.dataset.act) out(b.dataset.act);
});
/* ---------- Gắn thành tab trong menu của app chính ---------- */
const printCss = document.createElement('style'); // chỉ bật khi đang ở tab này
printCss.textContent = `@page{size:A4 portrait;margin:0}
@media print{html,body{background:#fff!important;padding:0!important}body>*:not(#dnp){display:none!important}#dnp{position:static!important;overflow:visible!important;background:#fff!important}#dnp .wrap{padding:0!important;max-width:none!important}#dnp .seg,#dnp footer,#dnp .fm,#dnp_msg{display:none!important}#dnp main,#dnp .pv{display:block!important}#dnp canvas{width:209mm!important;margin:0!important;box-shadow:none!important}}`;
document.head.appendChild(printCss);
const hostNav = document.getElementById('nav');
if (hostNav) {
  const btn = document.createElement('button');
  btn.id = 'nv-dnp'; btn.type = 'button'; btn.setAttribute('role', 'tab'); btn.setAttribute('aria-selected', 'false');
  btn.innerHTML = '<span class="nav-icon">📝</span><span>Đơn nghỉ phép</span>';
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
    active(true); select(btn); refresh();
    hostNav.classList.remove('open');
    document.getElementById('menuBtn')?.setAttribute('aria-expanded', 'false');
  }, true);
}
showLogo();
});
