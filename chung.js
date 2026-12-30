/* Phần dùng chung, phải nạp trước các file khác. Gọi qua window.Chung. */
window.Chung = (() => {
'use strict';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* biểu tượng nét mảnh, dùng: Chung.icon('ten') */
const ICONS = {
  bang: '<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 2.5h6v3H9zM8 11h8M8 15.5h5"/>',
  luong: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  dem: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.500 10.500z"/>',
  nguoi: '<circle cx="9" cy="8" r="3.5"/><path d="M2.500 20c.5-3.700 3-5.500 6.500-5.500s6 1.800 6.500 5.500M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.900c2 .7 3.200 2.400 3.500 5.100"/>',
  toa: '<path d="M4 21V5l9-2.500V21M13 9l7 2v10M2.500 21h19M7.500 8.500h2M7.500 12.500h2M7.500 16.500h2M16.500 14v0M16.500 17.500v0"/>',
  lich: '<rect x="3.500" y="5" width="17" height="16" rx="2"/><path d="M3.500 10h17M8 2.500V7M16 2.500V7"/>',
  gio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.200l3.300 2"/>',
  baocao: '<path d="M4 20.500h16M7 17v-5M12 17V6M17 17V9.500"/>',
  don: '<path d="M6 2.500h8L19 7.500V21.500H6zM14 2.500v5h5M9 13h7M9 17h5"/>',
  hoso: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16c.4-1.600 1.500-2.300 3-2.300s2.600.7 3 2.300M14.500 10H18M14.500 14H18"/>',
  hop: '<path d="M12 2.500l8.500 4.700v9.600L12 21.500l-8.500-4.700V7.200zM3.500 7.200L12 12l8.500-4.800M12 12v9.500"/>',
  may: '<path d="M7 18.500a4.500 4.500 0 0 1-.6-8.960A6 6 0 0 1 18 10.500a4 4 0 0 1-.5 8z"/>',
  chuong: '<path d="M6 9.500a6 6 0 0 1 12 0c0 5.500 2.200 7 2.200 7H3.800S6 15 6 9.500zM10 20a2.200 2.200 0 0 0 4 0"/>',
  dong: '<path d="M6 6l12 12M18 6L6 18"/>',
  caidat: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  sua: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM14 6.500l3.500 3.500"/>',
  anh: '<rect x="3" y="4.500" width="18" height="15" rx="2"/><circle cx="8.500" cy="10" r="1.600"/><path d="M4 17.500l5-4.500 3.500 3 3-2.500 5 4"/>',
  mayanh: '<path d="M4.500 7.500H8L9.500 5h5L16 7.500h3.500a1.500 1.500 0 0 1 1.500 1.500v9a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 18V9a1.500 1.500 0 0 1 1.500-1.500z"/><circle cx="12" cy="13" r="3.500"/>',
  den: '<path d="M13 2.500L5 13.500h6l-1 8 8-11h-6z"/>',
  chep: '<rect x="8.500" y="8.500" width="12" height="12" rx="2"/><path d="M15.500 8.500v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
  taifile: '<path d="M12 15.500V3.500M7.500 8L12 3.500 16.500 8M4 15.500v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  them: '<path d="M12 5v14M5 12h14"/>',
  lamoi: '<path d="M20 11.500A8 8 0 1 0 18 17M20 5v6.500h-6.500"/>',
  goi: '<path d="M5 3.500h3.500l1.700 4.300-2.200 1.700a12 12 0 0 0 6.500 6.500l1.700-2.200 4.300 1.700V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5.500a2 2 0 0 1 2-2z"/>'
};
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(ICONS).map(([k, p]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</symbol>`).join('')}</svg>`);
const icon = k => `<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`;
document.querySelectorAll('[data-ic]').forEach(e => { e.innerHTML = icon(e.dataset.ic); });
const ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
/* báo nhanh ở cuối màn hình; ms = thời gian hiện, mo = mờ dần trước khi tắt, dong = giữ xuống dòng */
function toast(t, { ms = 2400, mo, dong } = {}) {
  document.querySelectorAll('.toast').forEach(x => x.remove());
  const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status');
  if (dong) e.style.whiteSpace = 'pre-line';
  e.textContent = t; document.body.appendChild(e);
  if (mo) setTimeout(() => e.classList.add('out'), ms);
  setTimeout(() => e.remove(), mo ? ms + 300 : ms);
}
/* lưu tệp về máy. iPhone, iPad: app mở từ Màn hình chính không có chỗ xem tệp tải về nên mở bảng Chia sẻ
   (Lưu hình ảnh, Lưu vào Tệp, Zalo…). Bảng này chỉ mở được ngay sau một cú chạm: chờ lâu quá thì hiện nút để chạm lại.
   Trả về false khi người dùng huỷ. */
const laIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function taiVe(f) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function luuTep(files) {
  if (laIOS && navigator.canShare?.({ files })) {
    try { await navigator.share({ files }); return true; }
    catch (e) { if (e.name === 'AbortError') return false; if (e.name === 'NotAllowedError') return hoiLuu(files); }
  }
  for (const [i, f] of files.entries()) { if (i) await new Promise(r => setTimeout(r, 350)); taiVe(f); }
  return true;
}
function hoiLuu(files) {
  return new Promise(xong => {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="in" role="dialog" aria-modal="true" aria-label="Lưu tệp"><b style="font-size:18px">${files.length > 1 ? files.length + ' tệp' : 'Tệp'} đã sẵn sàng</b><p class="mut" style="margin:4px 0 14px;overflow-wrap:anywhere">${esc(files.length > 1 ? 'Chạm nút dưới để chọn nơi lưu hoặc gửi.' : files[0].name)}</p><div class="row"><button class="btn" type="button" data-l="0" style="flex:1">Đóng</button><button class="btn p" type="button" data-l="1" style="flex:2">Lưu hoặc gửi</button></div></div>`;
    const dong = kq => { m.remove(); xong(kq); };
    m.addEventListener('click', async e => {
      const b = e.target.closest('[data-l]'); if (!b) { if (e.target === m) dong(false); return; }
      if (b.dataset.l === '0') return dong(false);
      try { await navigator.share({ files }); dong(true); }
      catch (x) { if (x.name === 'AbortError') return; files.forEach(taiVe); dong(true); } // huỷ thì giữ nút để chọn lại
    });
    document.body.appendChild(m); m.querySelector('.p').focus();
  });
}
/* thư viện đọc/ghi Excel: chỉ tải một lần, lỗi mạng thì lần sau tải lại */
let zipP = null;
function loadZip(loi = 'chưa tải được thư viện, hãy bật mạng') {
  if (typeof JSZip !== 'undefined') return Promise.resolve();
  zipP = zipP || new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    s.onload = () => ok(); s.onerror = () => { s.remove(); zipP = null; no(); };
    document.head.appendChild(s);
  });
  return zipP.catch(() => { throw new Error(loi); });
}

/* ===== Phiếu A4 (đơn nghỉ phép, thời vụ) ===== */
const S = 8; // 8 px/mm (~200 dpi)
const iso = t => new Date(t).toISOString().slice(0, 10);
const today = () => { const n = new Date(); return iso(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); };
const ms = s => Date.parse(s + 'T00:00:00Z');
const vn = s => s ? s.split('-').reverse().join('/') : '';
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
/* Bố cục "điền bên trái, xem trước bên phải": từ 800px hiện song song, điện thoại chuyển bằng hai nút .seg.
   Dùng cho mọi biểu mẫu; p là bộ chọn CSS của khung ngoài, bên trong có .seg và main > .fm + .pv */
const haiCotCss = p => `${p} .seg{display:flex;gap:4px;margin-bottom:12px;padding:4px;background:var(--line);border-radius:12px}
${p} .seg button{flex:1;min-height:44px;border:0;border-radius:9px;background:transparent;color:var(--mut);font-size:15px;font-weight:600;cursor:pointer}
${p} .seg button.on{background:var(--card);color:var(--tx);box-shadow:0 1px 3px #0002}
@media(max-width:799px){${p}:not(.view) .pv,${p}.view .fm{display:none}}
@media(min-width:800px){${p} .seg{display:none}${p} main{display:grid;grid-template-columns:380px minmax(0,1fr);gap:16px;align-items:start}${p} .pv{position:sticky;top:12px}}`;
/* điện thoại: v = '' (điền) hoặc 'view' (xem) */
function chuyenXem(khung, v) {
  khung.classList.toggle('view', v === 'view');
  khung.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === v));
}
/* CSS khung ký; id là tiền tố, vd. 'dnp' */
const khungKyCss = id => `/* khung ký nằm ngoài khung cuộn #id: Safari trên iPhone cắt phần tử fixed theo khung cuộn chứa nó, làm mất hàng nút */
#${id}_pad{position:fixed;inset:0;z-index:45;background:#0008;color:var(--tx,#111);font:16px system-ui,sans-serif;display:flex;align-items:flex-end;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none}
#${id}_pad[hidden],#${id}_pad [hidden]{display:none!important}
#${id}_pad *{box-sizing:border-box}
#${id}_pad>div{width:100%;max-width:640px;max-height:100%;overflow-y:auto;background:var(--card,#fff);border-radius:16px 16px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px))}
#${id}_sig{--cao:calc(100vh - 200px - env(safe-area-inset-bottom,0px));display:block;width:min(100%,var(--cao)*900/460);height:auto;margin:10px auto;touch-action:none;background:#fff;border:2px dashed #789;border-radius:10px}
@supports(height:100dvh){#${id}_sig{--cao:calc(100dvh - 200px - env(safe-area-inset-bottom,0px))}}
#${id}_nhoL{display:flex;align-items:center;gap:10px;min-height:44px;margin:0 0 8px;font-weight:600;font-size:14px;color:var(--mut)}#${id}_nho{width:24px;height:24px;flex:none}
#${id}_pad .row{display:flex;gap:8px}
#${id}_pad button{flex:1;min-width:0;min-height:48px;border:0;border-radius:10px;padding:0 14px;font:600 15px system-ui;background:var(--chip,#e6eef7);color:var(--tx,#123);cursor:pointer}
#${id}_pad .pri{background:var(--pri,#0b4f8a);color:var(--prit,#fff)}
`;
/* CSS của phiếu, gồm cả khung ký */
function phieuCss(id) {
if (!document.querySelector('meta[name=viewport]'))
  document.head.insertAdjacentHTML('beforeend', '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');
document.head.insertAdjacentHTML('beforeend', `<style>
#${id}{position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + var(--th,0px));bottom:0;z-index:20;overflow-y:auto;overscroll-behavior:contain;background:var(--bg,#eef1f5);color:var(--tx,#111);font:16px system-ui,sans-serif}
#${id} *{box-sizing:border-box}
#${id} .wrap{max-width:1100px;margin:auto;padding:12px 12px 0}
#${id} button{min-height:48px;border:0;border-radius:10px;padding:0 14px;font:600 15px system-ui;background:var(--card,#fff);color:var(--tx,#123);cursor:pointer}
#${id} footer .pri{background:var(--pri,#0b4f8a);color:var(--prit,#fff)}
#${id} section{background:var(--card,#fff);border:1px solid var(--line,#dfe4eb);border-radius:12px;padding:6px 16px 16px;margin-bottom:12px}
#${id} label{display:block;font-weight:600;font-size:15px;color:var(--mut);font-size:14px;margin:12px 0 4px}
#${id} input,#${id} textarea{width:100%;min-width:0;min-height:48px;font:16px system-ui;padding:10px;border:1px solid var(--line2,#99a);border-radius:10px;background:var(--card,#fff);color:var(--tx,#111)}
#${id} input[type=date]{-webkit-appearance:none;appearance:none}
#${id} .row{display:flex;gap:8px}#${id} .row>*{flex:1;min-width:0}
#${id} .chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}#${id} .chips button{min-height:44px;min-width:44px;background:var(--chip,#e6eef7);color:var(--pri);font-weight:600;font-size:14px}
#${id} canvas{display:block;width:100%;height:auto;margin-bottom:12px;box-shadow:0 2px 12px #0003}
#${id} footer{position:sticky;bottom:0;display:flex;justify-content:center;gap:8px;margin:0 -12px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--card,#fff);border-top:1px solid var(--line)}
#${id} footer button{flex:1;max-width:240px;background:var(--chip,#e6eef7)}
#${id} [hidden]{display:none!important}
#${id} button[data-ky]{background:var(--chip,#e6eef7)}
${khungKyCss(id)}#${id}_msg{color:#a0001c;background:#ffe9ec;border-radius:10px;padding:10px;font-weight:600}#${id}_msg:empty{display:none}
${haiCotCss('#' + id)}
</style>`);
}
const phieuO = id => ({
  f: (k, label, type = 'text', extra = '') => `<label for="${id}_${k}">${label}</label><input id="${id}_${k}" type="${type}" ${extra}>`,
  chips: (k, list) => `<div class="chips" data-for="${k}">${list.map(v => `<button type="button">${v}</button>`).join('')}</div>`
});
/* Khung ký tay, đặt ngay sau root; khiKy(nút) nhận 'huy' | 'xoa' | 'xong'.
   sigData(): ảnh PNG; sigNet(): nét ký dạng vector {w, h, d}, nhẹ khoảng 1 KB, dùng khi phải lưu nhiều chữ ký */
function khungKy({ id, root, khiKy }) {
  root.insertAdjacentHTML('afterend', `<div id="${id}_pad" role="dialog" aria-modal="true" aria-labelledby="${id}_ptit" hidden><div><b id="${id}_ptit"></b>
  <canvas id="${id}_sig" width="900" height="460" aria-label="Vùng ký"></canvas>
  <label id="${id}_nhoL"><input type="checkbox" id="${id}_nho">Nhớ chữ ký này trên máy</label>
  <div class="row"><button type="button" data-sig="huy">Huỷ</button><button type="button" data-sig="xoa">Xoá nét</button><button type="button" class="pri" data-sig="xong">Xong</button></div></div></div>`);
  const $ = k => document.getElementById(`${id}_${k}`);
  const pad = $('pad');
  const hienPad = on => { if (on) document.activeElement?.blur(); pad.hidden = !on; }; // blur: cất bàn phím để không che nút
  pad.addEventListener('input', e => e.stopPropagation());
  pad.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-sig]'); if (b) khiKy(b.dataset.sig); });
  const sc = $('sig'), g = sc.getContext('2d');
  let box = null, last = null, nets = [];
  const pos = e => { const r = sc.getBoundingClientRect(); return [(e.clientX - r.left) * sc.width / r.width, (e.clientY - r.top) * sc.height / r.height]; };
  const clearPad = () => { g.clearRect(0, 0, sc.width, sc.height); box = last = null; nets = []; };
  function stroke(a, b) {
    g.strokeStyle = '#14247a'; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
    for (const [x, y] of [a, b]) box = box ? [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)] : [x, y, x, y];
  }
  sc.onpointerdown = e => { e.preventDefault(); sc.setPointerCapture(e.pointerId); last = pos(e); nets.push([last]); stroke(last, [last[0] + .1, last[1]]); };
  sc.onpointermove = e => { if (!last) return; const p = pos(e); stroke(last, p); last = p;
    const n = nets[nets.length - 1], q = n[n.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= 4) n.push(p); };
  sc.onpointerup = sc.onpointercancel = () => { last = null; };
  function sigData() { // cắt sát nét ký
    if (!box) return '';
    const x = Math.max(0, box[0] - 8), y = Math.max(0, box[1] - 8), o = document.createElement('canvas');
    o.width = Math.ceil(Math.min(sc.width, box[2] + 8) - x); o.height = Math.ceil(Math.min(sc.height, box[3] + 8) - y);
    o.getContext('2d').drawImage(sc, x, y, o.width, o.height, 0, 0, o.width, o.height);
    return o.toDataURL();
  }
  function sigNet() {
    if (!box) return null;
    const x = Math.round(box[0]) - 6, y = Math.round(box[1]) - 6;
    return { w: Math.round(box[2]) + 6 - x, h: Math.round(box[3]) + 6 - y,
      d: nets.map(n => n.map(([a, b], i) => `${i ? 'L' : 'M'}${Math.round(a) - x} ${Math.round(b) - y}`).join('') + (n.length < 2 ? 'l1 0' : '')).join('') };
  }
  return { $, clearPad, hienPad, sigData, sigNet };
}
/* Gắn khung ký và trả về công cụ vẽ, ký, xuất của một phiếu; khiKy(nút) nhận 'huy' | 'xoa' | 'xong' */
function phieu({ id, root, draw, khiKy }) {
  document.body.appendChild(root);
  const { $, clearPad, hienPad, sigData } = khungKy({ id, root, khiKy });
  const cv = root.querySelector('canvas'), c = cv.getContext('2d');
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
  const cache = {};
  function img(src) {
    if (!src) return null;
    if (!cache[src]) { cache[src] = new Image(); cache[src].onload = draw; cache[src].src = src; }
    return cache[src].complete && cache[src].naturalWidth ? cache[src] : null;
  }
  const tab = v => chuyenXem(root, v);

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
  /* tải về hoặc mở bảng Chia sẻ; act: pdf | png */
  function xuat(act, loai, ten, ngay) {
    const pdf = act === 'pdf', type = pdf ? 'image/jpeg' : 'image/png';
    const bytes = Uint8Array.from(atob(cv.toDataURL(type, .95).split(',')[1]), ch => ch.charCodeAt(0));
    const blob = pdf ? makePDF(bytes) : new Blob([bytes], { type });
    const slug = ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^a-zA-Z0-9]/g, '');
    const file = new File([blob], `${loai}_${slug}_${vn(ngay).replace(/\//g, '-')}.${act}`, { type: blob.type });
    const download = () => luuTep([file]);
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] }))
      navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') download(); });
    else download();
  }
  /* thêm nút vào menu của app chính */
  function ganTab(bieuTuong, ten, khiMo) {
    const printCss = document.createElement('style'); // chỉ bật khi đang ở tab này
    printCss.textContent = `@page{size:A4 portrait;margin:0}
    @media print{html,body{background:#fff!important;padding:0!important}body>*:not(#${id}){display:none!important}#${id}{position:static!important;overflow:visible!important;background:#fff!important}#${id} .wrap{padding:0!important;max-width:none!important}#${id} .seg,#${id} footer,#${id} .fm,#${id}_msg{display:none!important}#${id} main,#${id} .pv{display:block!important}#${id} canvas{width:209mm!important;margin:0!important;box-shadow:none!important}}`;
    document.head.appendChild(printCss);
    const hostNav = document.getElementById('nav');
    if (hostNav) {
      const btn = document.createElement('button');
      btn.id = 'nv-' + id; btn.type = 'button'; btn.setAttribute('role', 'tab'); btn.setAttribute('aria-selected', 'false');
      btn.innerHTML = `<span class="nav-icon">${icon(bieuTuong)}</span><span>${ten}</span>`;
      hostNav.appendChild(btn);
      const select = b => hostNav.querySelectorAll('[role=tab]').forEach(t => t.setAttribute('aria-selected', String(t === b)));
      const active = on => { root.hidden = !on; if (!on) hienPad(false); printCss.disabled = !on; };
      active(false);
      // Bắt ở window (capture) để tabs.js không nhận nút này
      addEventListener('click', e => {
        const t = e.target.closest?.('#nav [role=tab]');
        if (!t) return;
        if (t !== btn) { active(false); setTimeout(() => select(t)); return; }
        e.stopPropagation();
        active(true); select(btn); khiMo();
        hostNav.classList.remove('open');
        document.getElementById('menuBtn')?.setAttribute('aria-expanded', 'false');
      }, true);
    }
  }
  return { $, cv, c, T, dots, wrap, img, clearPad, hienPad, sigData, tab, xuat, ganTab };
}
/* ===== Giấy A4 nhiều trang vẽ bằng canvas, đơn vị 0,1 mm (vật tư, vật tư trường cấp) ===== */
const giay = (() => {
const FONT = '"Times New Roman", Tinos, "Liberation Serif", serif';
const probe = document.createElement('canvas').getContext('2d');
const font = (c, pt, st='') => c.font = `${st} ${pt*3.528}px ${FONT}`;
function wrap(text, width, pt, st='') {
  font(probe, pt, st);
  const out = [];
  String(text).split('\n').forEach(par => {
    let line = '';
    par.split(/\s+/).forEach(word => {
      const t = line ? line + ' ' + word : word;
      if (probe.measureText(t).width <= width) { line = t; return; }
      if (line) out.push(line);
      line = '';
      for (const ch of word) {
        if (probe.measureText(line + ch).width > width) { out.push(line); line = ''; }
        line += ch;
      }
    });
    out.push(line);
  });
  return out;
}
const bytes = url => Uint8Array.from(atob(url.split(',')[1]), ch => ch.charCodeAt(0));
/* trang: [{w, h, jpg}], mỗi ảnh JPEG phủ kín một trang A4 dọc */
function makePDF(trang) {
  const enc = new TextEncoder(), parts = [], off = [];
  let len = 0;
  const add = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
  const obj = (id, dict, stream) => {
    off[id] = len; add(`${id} 0 obj\n${dict}\n`);
    if (stream) { add('stream\n'); add(stream); add('\nendstream\n'); }
    add('endobj\n');
  };
  add('%PDF-1.4\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R>>');
  obj(2, `<</Type/Pages/Count ${trang.length}/Kids[${trang.map((_, i) => `${3+i*3} 0 R`).join(' ')}]>>`);
  trang.forEach(({w, h, jpg}, i) => {
    const p = 3+i*3, draw = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
    obj(p, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${p+2} 0 R>>>>/Contents ${p+1} 0 R>>`);
    obj(p+1, `<</Length ${draw.length}>>`, draw);
    obj(p+2, `<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`, jpg);
  });
  const x = len, n = off.length;
  add(`xref\n0 ${n}\n0000000000 65535 f \n` + off.slice(1).map(o => String(o).padStart(10,'0') + ' 00000 n \n').join(''));
  add(`trailer\n<</Size ${n}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, {type: 'application/pdf'});
}
async function deliver(files) {
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({files})) {
    try { await navigator.share({files}); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  await luuTep(files);
}
return {probe, font, wrap, bytes, makePDF, deliver};
})();
/* dữ liệu gốc (tên, mức lương) nằm trên Supabase, không viết trong mã */
const doc = k => { try { return JSON.parse(ls(k)) || {}; } catch (e) { return {}; } };
const goc = doc('goc'), toi = doc('sb-me').ho_ten || '';
return { esc, ls, icon, doc, goc, toi, toast, luuTep, loadZip, iso, today, ms, vn, trim, haiCotCss, chuyenXem, phieuCss, phieuO, phieu, khungKyCss, khungKy, giay };
})();
