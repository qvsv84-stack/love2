/* Phần dùng chung, phải nạp trước các file khác. Gọi qua window.Chung. */
window.Chung = (() => {
'use strict';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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
/* CSS và khung ký của phiếu; id là tiền tố, vd. 'dnp' */
function phieuCss(id) {
if (!document.querySelector('meta[name=viewport]'))
  document.head.insertAdjacentHTML('beforeend', '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');
document.head.insertAdjacentHTML('beforeend', `<style>
#${id}{position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + var(--th,0px));bottom:0;z-index:20;overflow-y:auto;overscroll-behavior:contain;background:var(--bg,#eef1f5);color:var(--tx,#111);font:16px system-ui,sans-serif}
#${id} *{box-sizing:border-box}
#${id} .wrap{max-width:1100px;margin:auto;padding:12px 12px 0}
#${id} .seg{display:flex;gap:8px;margin-bottom:12px}
#${id} button{min-height:48px;border:0;border-radius:12px;padding:0 14px;font:600 16px system-ui;background:var(--card,#fff);color:var(--tx,#123);cursor:pointer}
#${id} .seg button{flex:1}#${id} button.on,#${id} footer .pri{background:var(--pri,#0b4f8a);color:var(--prit,#fff)}
#${id} section{background:var(--card,#fff);border-radius:14px;padding:6px 14px 14px;margin-bottom:12px}
#${id} label{display:block;font-weight:600;font-size:15px;color:inherit;margin:10px 0 4px}
#${id} input,#${id} textarea{width:100%;min-width:0;min-height:48px;font:16px system-ui;padding:10px;border:1px solid var(--line,#99a);border-radius:10px;background:var(--card,#fff);color:var(--tx,#111)}
#${id} input[type=date]{-webkit-appearance:none;appearance:none}
#${id} .row{display:flex;gap:8px}#${id} .row>*{flex:1;min-width:0}
#${id} .chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}#${id} .chips button{min-height:44px;min-width:44px;background:var(--chip,#e6eef7);font-weight:500}
#${id} canvas{display:block;width:100%;height:auto;margin-bottom:12px;box-shadow:0 2px 12px #0003}
#${id} footer{position:sticky;bottom:0;display:flex;justify-content:center;gap:8px;margin:0 -12px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--card,#fff)}
#${id} footer button{flex:1;max-width:240px;background:var(--chip,#e6eef7)}
#${id} [hidden]{display:none!important}
#${id} button[data-ky]{background:var(--chip,#e6eef7)}
#${id}_pad{position:fixed;inset:0;z-index:5;background:#0008;display:flex;align-items:flex-end;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none}
#${id}_pad>div{width:100%;max-width:640px;background:var(--card,#fff);border-radius:16px 16px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom))}
#${id} #${id}_sig{touch-action:none;background:#fff;border:2px dashed #789;border-radius:10px;box-shadow:none;margin:10px 0}
#${id} #${id}_nhoL{display:flex;align-items:center;gap:10px;min-height:44px;margin:0 0 8px}#${id} #${id}_nho{width:24px;height:24px;min-height:0;flex:none}
#${id}_pad .row button{background:var(--chip,#e6eef7)}#${id} #${id}_pad .pri{background:var(--pri,#0b4f8a);color:var(--prit,#fff)}
#${id}_msg{color:#a0001c;background:#ffe9ec;border-radius:10px;padding:10px;font-weight:600}#${id}_msg:empty{display:none}
@media(max-width:799px){#${id}:not(.view) .pv,#${id}.view .fm{display:none}}
@media(min-width:800px){#${id} .seg{display:none}#${id} main{display:grid;grid-template-columns:380px 1fr;gap:16px;align-items:start}#${id} .pv{position:sticky;top:12px}}
</style>`);
}
const phieuO = id => ({
  f: (k, label, type = 'text', extra = '') => `<label for="${id}_${k}">${label}</label><input id="${id}_${k}" type="${type}" ${extra}>`,
  chips: (k, list) => `<div class="chips" data-for="${k}">${list.map(v => `<button type="button">${v}</button>`).join('')}</div>`
});
/* Gắn khung ký và trả về công cụ vẽ, ký, xuất của một phiếu */
function phieu({ id, root, draw }) {
  root.insertAdjacentHTML('beforeend', `<div id="${id}_pad" hidden><div><b id="${id}_ptit"></b>
  <canvas id="${id}_sig" width="900" height="460" aria-label="Vùng ký"></canvas>
  <label id="${id}_nhoL"><input type="checkbox" id="${id}_nho">Nhớ chữ ký này trên máy</label>
  <div class="row"><button type="button" data-sig="huy">Huỷ</button><button type="button" data-sig="xoa">Xoá nét</button><button type="button" class="pri" data-sig="xong">Xong</button></div></div></div>`);
  document.body.appendChild(root);
  const $ = k => root.querySelector(`#${id}_${k}`);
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
  const sc = $('sig'), g = sc.getContext('2d');
  let box = null, last = null;
  const pos = e => { const r = sc.getBoundingClientRect(); return [(e.clientX - r.left) * sc.width / r.width, (e.clientY - r.top) * sc.height / r.height]; };
  const clearPad = () => { g.clearRect(0, 0, sc.width, sc.height); box = last = null; };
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
  function tab(v) {
    root.className = v;
    root.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === v));
  }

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
    const download = () => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    };
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] }))
      navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') download(); });
    else download();
  }
  /* thêm nút vào menu của app chính */
  function ganTab(icon, ten, khiMo) {
    const printCss = document.createElement('style'); // chỉ bật khi đang ở tab này
    printCss.textContent = `@page{size:A4 portrait;margin:0}
    @media print{html,body{background:#fff!important;padding:0!important}body>*:not(#${id}){display:none!important}#${id}{position:static!important;overflow:visible!important;background:#fff!important}#${id} .wrap{padding:0!important;max-width:none!important}#${id} .seg,#${id} footer,#${id} .fm,#${id}_msg{display:none!important}#${id} main,#${id} .pv{display:block!important}#${id} canvas{width:209mm!important;margin:0!important;box-shadow:none!important}}`;
    document.head.appendChild(printCss);
    const hostNav = document.getElementById('nav');
    if (hostNav) {
      const btn = document.createElement('button');
      btn.id = 'nv-' + id; btn.type = 'button'; btn.setAttribute('role', 'tab'); btn.setAttribute('aria-selected', 'false');
      btn.innerHTML = `<span class="nav-icon">${icon}</span><span>${ten}</span>`;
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
        active(true); select(btn); khiMo();
        hostNav.classList.remove('open');
        document.getElementById('menuBtn')?.setAttribute('aria-expanded', 'false');
      }, true);
    }
  }
  return { $, cv, c, T, dots, wrap, img, clearPad, sigData, tab, xuat, ganTab };
}
return { esc, ls, toast, loadZip, iso, today, ms, vn, trim, phieuCss, phieuO, phieu };
})();
