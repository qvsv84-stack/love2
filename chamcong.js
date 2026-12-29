/* Tab Chấm công: chụp ảnh có dấu giờ, ngày, địa chỉ. Nạp sau tabs.js (tabs.js ẩn/hiện #cc).
   - Ảnh chỉ nằm trên máy người chụp, không gửi lên mạng.
   - Giờ lấy theo máy chủ (múi giờ Việt Nam), mất mạng thì theo máy. Vị trí lấy từ GPS, không gửi đi đâu.
   - Dòng "Cam kết ngày giờ" chỉ in khi giờ và ngày là tự động, sửa tay thì ghi "nhập thủ công"; "100% Chân thực" cần thêm GPS xác nhận địa chỉ. */
(() => {
'use strict';
const { icon, ls, toast } = Chung, $ = s => root.querySelector(s);
const root = document.getElementById('cc'), nut = document.getElementById('nv-cc');
const KEY = 'cc.v1', R = 1920; // dấu được đo trên ảnh mẫu 1920x2560
const CONG_TRINH = { ten: 'Đại Học Quốc Gia Thành Phố Hồ Chí Minh - Trường Đại Học Khoa Học Xã hội Và Nhân văn, P. Linh Xuân, Thành Phố Hồ Chí Minh', lat: 10.872, lng: 106.802, m: 1000 };
/* sang: nâng vùng tối, tp: tương phản, net: độ nét, khoi: tương phản vùng, mau: màu; css: bản gần đúng cho khung ngắm */
const LOC = {
  net: { ten: 'Rõ nét', sang: .46, tp: .12, net: .8, khoi: .18, mau: .22, css: 'brightness(1.06) contrast(1.06) saturate(1.12)' },
  tuoi: { ten: 'Tươi sáng', sang: .6, tp: .1, net: .6, khoi: .12, mau: .3, css: 'brightness(1.13) contrast(1.02) saturate(1.18)' },
  ruc: { ten: 'Rực rỡ', sang: .38, tp: .26, net: .85, khoi: .26, mau: .55, css: 'brightness(1.05) contrast(1.12) saturate(1.4)' },
  goc: { ten: 'Gốc', css: 'none' }
};
const doc = (() => { try { return JSON.parse(ls(KEY)) || {}; } catch (e) { return {}; } })();
const cd = { ten: doc.ten || 'SkyOne', dc: doc.dc || '', loc: LOC[doc.loc] ? doc.loc : 'net', gio: '', ngay: '' }; // gio, ngay sửa tay: chỉ giữ tới khi tải lại trang
const luu = () => { try { localStorage.setItem(KEY, JSON.stringify({ ten: cd.ten, dc: cd.dc, loc: cd.loc })); } catch (e) {} };

/* ---------- giao diện ---------- */
const F = (ten, w, f, uni) => `@font-face{font-family:"${ten}";font-weight:${w};font-display:block;src:url(vendor/fonts/${f}-${w}-normal.woff2) format("woff2");unicode-range:${uni}}`;
const LT = 'U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122', VI = 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB';
document.head.insertAdjacentHTML('beforeend', `<style>
${F('CC Gio', 400, 'bebas-neue-latin', LT)}
${[400, 700].map(w => ['Roboto Condensed', 'Roboto'].map(t => { const f = t.toLowerCase().replace(' ', '-'); return F('CC ' + t, w, f + '-latin', LT) + F('CC ' + t, w, f + '-vietnamese', VI); }).join('')).join('')}
#cc{position:fixed;left:var(--sw);right:0;top:calc(env(safe-area-inset-top,0px) + var(--th));bottom:var(--bb);z-index:4;display:flex;flex-direction:column;background:#0b0e12;color:#fff;user-select:none;-webkit-user-select:none}
#cc .san{flex:1;min-height:0;display:grid;place-items:center;container-type:size;overflow:hidden}
#cc .khung{--tl:.75;position:relative;aspect-ratio:var(--tl);width:min(100%,calc((100vh - 330px)*var(--tl)));width:min(100cqw,calc(100cqh*var(--tl)));background:#161b22;overflow:hidden}
#cc .khung>*{position:absolute;inset:0;width:100%;height:100%}
#cc video{object-fit:cover}#cc video.guong{transform:scaleX(-1)}
#cc .chop{background:#fff;opacity:0;pointer-events:none}#cc .chop.on{animation:ccChop .35s}@keyframes ccChop{from{opacity:.9}}
#cc .loi{display:grid;place-content:center;justify-items:center;gap:12px;padding:24px;text-align:center;font-size:16px;background:#161b22}
#cc .loi .btn{background:#fff;color:#18222f;border:0}
#cc .bao{min-height:24px;padding:4px 12px 0;text-align:center;font-size:13px;line-height:20px;color:#ffc531}
#cc .loc{display:flex;justify-content:safe center;gap:6px;overflow-x:auto;padding:4px 12px;scrollbar-width:none}
#cc .loc button{flex:none;min-height:44px;padding:0 14px;border:0;border-radius:22px;background:transparent;color:#c5ccd6;font-size:15px;font-weight:600;cursor:pointer}
#cc .loc [aria-pressed=true]{background:#2a323d;color:#ffc531}
#cc .dk{display:grid;grid-template-columns:1fr 1fr 76px 1fr 1fr;align-items:center;justify-items:center;max-width:480px;width:100%;margin:0 auto;padding:4px 8px 14px}
#cc .dk button{width:52px;height:52px;padding:0;border:0;border-radius:50%;background:#2a323d;color:#fff;display:grid;place-items:center;cursor:pointer}
#cc .dk button .ic{width:24px;height:24px}#cc .dk button:disabled{opacity:.4}#cc .dk [aria-pressed=true]{background:#ffc531;color:#18222f}
#cc .dk .chup{grid-column:3;width:72px;height:72px;background:#fff;border:5px solid #0b0e12;box-shadow:0 0 0 3px #fff}
#cc .dk .chup:active{background:#ffc531}
#cc .kq{display:flex;gap:8px;max-width:480px;width:100%;margin:0 auto;padding:8px 12px 18px}
#cc .kq .btn{flex:1;padding:10px 8px;background:#2a323d;color:#fff;border:0}#cc .kq .btn.p{background:#ffc531;color:#18222f}#cc .kq .btn.i{flex:none;width:48px}
@media(max-height:480px) and (orientation:landscape){#cc .dk .chup{width:56px;height:56px}#cc .dk{padding-bottom:6px}#cc .bao:empty{display:none}}
#ccCd .g2>*{min-width:0}#ccCd label{margin-top:14px}#ccCd p{margin:8px 0 0}#ccCd textarea{resize:vertical;min-height:96px}
</style>`);
root.innerHTML = `<div class="san"><div class="khung"><video playsinline muted autoplay></video><canvas class="dau"></canvas><canvas class="anh" role="img" aria-label="Ảnh vừa chụp" hidden></canvas><div class="chop"></div>
<div class="loi" hidden><span></span><button class="btn" type="button" data-a="lai">Thử lại</button></div></div></div>
<div class="bao" role="status"></div>
<div class="loc" role="group" aria-label="Bộ lọc ảnh">${Object.entries(LOC).map(([k, o]) => `<button type="button" data-loc="${k}">${o.ten}</button>`).join('')}</div>
<div class="dk"><button type="button" data-a="cd" aria-label="Cài đặt dấu trên ảnh">${icon('caidat')}</button><button type="button" data-a="den" aria-label="Đèn" aria-pressed="false" disabled>${icon('den')}</button>
<button type="button" class="chup" data-a="chup" aria-label="Chụp ảnh"></button>
<button type="button" data-a="doi" aria-label="Đổi camera trước, sau">${icon('lamoi')}</button><button type="button" data-a="may" aria-label="Chụp bằng máy ảnh của điện thoại">${icon('mayanh')}</button></div>
<div class="kq" hidden><button type="button" class="btn i" data-a="cd" aria-label="Cài đặt dấu trên ảnh">${icon('caidat')}</button><button type="button" class="btn" data-a="bo">Chụp lại</button><button type="button" class="btn" data-a="gui">Gửi</button><button type="button" class="btn p" data-a="luu">Lưu ảnh</button></div>
<input type="file" accept="image/*" capture="environment" hidden>`;
const bang = document.createElement('div'); bang.id = 'ccCd'; bang.className = 'sheet'; bang.hidden = true;
bang.innerHTML = `<div class="hd row"><b style="font-size:17px">Cài đặt dấu trên ảnh</b><span class="sp"></span><button class="btn s" type="button" data-b="dong">Xong</button></div>
<div class="sec"><h3>Tên thương hiệu</h3><input class="in" id="ccTen" maxlength="24" aria-label="Tên thương hiệu" autocomplete="off"></div>
<div class="sec"><h3>Giờ và ngày</h3><p class="mut">Để trống thì lấy đúng lúc chụp.</p>
<div class="g2"><div><label for="ccGio">Giờ</label><input class="in" id="ccGio" type="time"></div><div><label for="ccNgay">Ngày</label><input class="in" id="ccNgay" type="date"></div></div>
<p class="mut">Khi sửa tay, dòng cam kết đổi thành “Thời gian nhập thủ công” và ảnh không có dòng “100% Chân thực”. Giờ sửa tay tự xoá khi mở lại app.</p></div>
<div class="sec"><h3>Địa chỉ</h3><textarea class="in" id="ccDc" rows="3" maxlength="200" aria-label="Địa chỉ"></textarea>
<p class="mut">Để trống thì lấy theo GPS. Khi sửa tay, ảnh không in dòng “100% Chân thực”.</p></div>
<div class="sec"><button class="btn" type="button" data-b="xoa" style="width:100%">Về mặc định</button></div>`;
document.body.appendChild(bang);
const video = $('video'), khung = $('.khung'), dau = $('.dau'), anh = $('.anh'), tep = $('input');

/* ---------- giờ và vị trí ---------- */
let lech = 0, coMang = false, viTri = null, lucVT = 0, lucGio = 0;
async function layGio() { // độ lệch giữa đồng hồ máy và máy chủ; đường dẫn /sb không qua bộ nhớ đệm
  lucGio = Date.now();
  try {
    const a = Date.now(), r = await fetch('/sb/auth/v1/health?t=' + a, { method: 'HEAD', cache: 'no-store' }), b = Date.now(), d = Date.parse(r.headers.get('date'));
    if (!d || b - a > 8000) throw 0;
    const l = d + 500 - (a + b) / 2; lech = Math.abs(l) < 2000 ? 0 : l; coMang = true; // tiêu đề Date chỉ chính xác tới giây
  } catch (e) { coMang = false; }
  veDau();
}
function layViTri() {
  lucVT = Date.now();
  navigator.geolocation?.getCurrentPosition(p => { viTri = { lat: p.coords.latitude, lng: p.coords.longitude, sai: p.coords.accuracy }; veDau(); },
    () => { viTri = null; veDau(); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
}
function cachM(a, b) {
  const k = Math.PI / 180, x = (b.lng - a.lng) * k * Math.cos((a.lat + b.lat) / 2 * k), y = (b.lat - a.lat) * k;
  return Math.hypot(x, y) * 6371000;
}
function diaChi(v) {
  if (cd.dc) return { chu: cd.dc, that: false };
  if (!v) return { chu: CONG_TRINH.ten, that: false };
  if (cachM(v, CONG_TRINH) <= CONG_TRINH.m + Math.min(v.sai || 0, 500)) return { chu: CONG_TRINH.ten, that: true };
  return { chu: `Toạ độ ${v.lat.toFixed(5)}, ${v.lng.toFixed(5)}`, that: true };
}
const THU = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
/* nội dung dấu cho một thời điểm và vị trí */
function noiDung(luc, v) {
  const vn = new Date(luc + 7 * 36e5).toISOString(), gio = cd.gio || vn.slice(11, 16), ngay = cd.ngay || vn.slice(0, 10), [y, m, d] = ngay.split('-').map(Number), dc = diaChi(v);
  return { gio, ngay, chuNgay: `${THU[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${d} Tháng ${m}, ${y}`, dc: dc.chu, ten: cd.ten, tay: cd.gio || cd.ngay ? cd.dc ? 'Thời gian, địa điểm nhập thủ công' : 'Thời gian nhập thủ công' : '', that: !cd.gio && !cd.ngay && dc.that };
}

/* ---------- vẽ dấu ---------- */
const RC = '"CC Roboto Condensed","Roboto Condensed","Arial Narrow",sans-serif', RB = '"CC Roboto",Roboto,sans-serif';
const napFont = Promise.all([['400 99px "CC Gio"', '0'], ...[400, 700].flatMap(w => ['CC Roboto Condensed', 'CC Roboto'].map(f => [`${w} 99px "${f}"`, 'aệđ']))].map(([f, t]) => document.fonts.load(f, t))).catch(() => {});
function ngat(c, s, rong) {
  const ra = []; let d = '';
  for (const w of s.split(/\s+/).filter(Boolean)) { const t = d ? d + ' ' + w : w; if (d && c.measureText(t).width > rong) { ra.push(d); d = w; } else d = t; }
  if (d) ra.push(d);
  return ra;
}
const tachTen = t => { // SkyOne -> Sky + One, "Sky One" -> Sky + One; không tách được thì chia đôi
  const m = t.match(/^(.*\S)(\s+\S+)$/u) || t.match(/^(.+)(\p{Lu}[^\p{Lu}]*)$/u);
  return m ? [m[1], m[2]] : [t.slice(0, Math.ceil(t.length / 2)), t.slice(Math.ceil(t.length / 2))];
};
function hopTron(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
/* W, H là cỡ ảnh; mọi số bên dưới là px trên ảnh mẫu, tính từ góc dưới trái (chữ bên phải: từ góc dưới phải) */
function ve(c, W, H, n) {
  const k = Math.min(W, H) / R, w = W / k;
  c.save(); c.scale(k, k); c.translate(0, H / k - 2560); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  const bong = (a = .4, b = 5) => { c.shadowColor = `rgba(0,0,0,${a})`; c.shadowBlur = b * k; c.shadowOffsetX = c.shadowOffsetY = 1.5 * k; };
  c.font = `400 62.4px ${RC}`;
  let dong = ngat(c, n.dc, 1235); if (dong.length > 5) { dong = dong.slice(0, 5); dong[4] += '…'; }
  const len = (3 - dong.length) * 73.5; // ít dòng hơn thì cả khối hạ xuống
  // ô giờ
  c.save(); c.translate(0, len);
  hopTron(c, 27, 1934, 326, 133, 15); c.fillStyle = 'rgba(255,255,255,.97)'; c.fill(); c.clip();
  c.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) for (const chieu of [1, -1]) { // vân chìm
    c.strokeStyle = chieu > 0 ? 'rgba(110,150,235,.34)' : 'rgba(200,140,205,.34)'; c.beginPath();
    for (let x = 0; x <= 336; x += 8) { const y = 1890 + i * 9 + chieu * (x - 168) * .16 + Math.sin(x / 52 + i * .16 * chieu) * 15; x ? c.lineTo(27 + x, y) : c.moveTo(27, y); }
    c.stroke();
  }
  const g = c.createLinearGradient(0, 1959, 0, 2046); [[0, '#0b55cf'], [.3, '#0a46ad'], [.58, '#06266b'], [.8, '#010308'], [1, '#000']].forEach(a => g.addColorStop(...a));
  c.fillStyle = g; c.font = '400 121px "CC Gio","Arial Narrow",sans-serif';
  const chu = [...n.gio], rong = chu.map(x => c.measureText(x).width + 7.1); let x = 190 - (rong.reduce((a, b) => a + b, 0) - 7.1) / 2 - 3.5;
  chu.forEach((t, i) => { c.fillText(t, x, 2045); x += rong[i]; });
  c.restore();
  // vạch vàng, ngày, địa chỉ
  c.fillStyle = '#ffc02e'; c.fillRect(27, 2109 + len, 14, 321 - len);
  bong(); c.fillStyle = '#fff';
  c.font = `700 62.1px ${RC}`; c.fillText(n.chuNgay, 78, 2163 + len);
  c.font = `400 62.4px ${RC}`; dong.forEach((t, i) => c.fillText(t, 76, 2272 + len + i * 73.5));
  bong(.25, 4); c.globalAlpha = .66; c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineJoin = c.lineCap = 'round'; c.beginPath();
  if (n.tay) { c.arc(71, 2486, 25, 0, 7); c.moveTo(71, 2484); c.lineTo(71, 2498); c.moveTo(71, 2473); c.lineTo(71, 2473.5); c.stroke(); } // chữ i
  else {
    c.moveTo(71, 2459); c.quadraticCurveTo(81, 2468, 95, 2469); c.lineTo(95, 2486); c.quadraticCurveTo(94, 2504, 71, 2513); c.quadraticCurveTo(48, 2504, 47, 2486); c.lineTo(47, 2469); c.quadraticCurveTo(61, 2468, 71, 2459); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(60, 2486); c.lineTo(68, 2494); c.lineTo(83, 2478); c.stroke();
  }
  c.font = `400 53.3px ${RC}`; c.fillText(n.tay || 'Cam kết ngày giờ chân thực bởi ' + n.ten, 117, 2503, 1100); c.globalAlpha = 1;
  // tên góc phải
  bong(.35, 5); let co = 57.5; c.font = `700 ${co}px ${RB}`;
  const [a, b] = tachTen(n.ten); let ra = c.measureText(a).width, rb = c.measureText(b).width;
  if (ra + rb > 560) { const h = 560 / (ra + rb); co *= h; ra *= h; rb *= h; c.font = `700 ${co}px ${RB}`; }
  const y = n.that ? 2475 : 2503;
  c.fillStyle = '#ffc02e'; c.fillText(a, w - 28 - ra - rb, y); c.fillStyle = '#fff'; c.fillText(b, w - 28 - rb, y);
  if (n.that) { c.globalAlpha = .85; c.textAlign = 'right'; c.font = `400 36.5px ${RB}`; c.fillText('100% Chân thực', w - 28, 2523); }
  c.restore();
}

/* ---------- làm đẹp ảnh: nâng vùng tối, tương phản theo vùng, độ nét, màu (giữ màu da) ---------- */
function lamDep(cv, o) {
  if (!o.net) return;
  const W = cv.width, H = cv.height, c = cv.getContext('2d', { willReadFrequently: true }), im = c.getImageData(0, 0, W, H), p = im.data, N = W * H;
  const Y = new Float32Array(N); for (let i = 0, j = 0; i < N; i++, j += 4) Y[i] = (p[j] * .299 + p[j + 1] * .587 + p[j + 2] * .114) / 255;
  // độ sáng trung bình theo vùng, ở cỡ 1/B
  const B = 16, w = Math.ceil(W / B), h = Math.ceil(H / B); let nen = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let yy = y * B; yy < Math.min(H, y * B + B); yy += 2) for (let xx = x * B; xx < Math.min(W, x * B + B); xx += 2) { s += Y[yy * W + xx]; n++; } nen[y * w + x] = s / n; }
  // mức đen, trắng: chỉ kéo nhẹ để ảnh mờ sương trong lại
  const xep = Float32Array.from(nen).sort(), den = Math.min(xep[xep.length * .01 | 0] * .6, .06), trang = Math.max(xep[Math.min(xep.length - 1, xep.length * .995 | 0)], .86);
  for (let l = 0; l < 2; l++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const m = new Float32Array(w * h), r = 4;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let t = -r; t <= r; t++) s += nen[Math.min(h - 1, Math.max(0, y + t * dy)) * w + Math.min(w - 1, Math.max(0, x + t * dx))]; m[y * w + x] = s / (2 * r + 1); }
    nen = m;
  }
  const cong = new Float32Array(1025); for (let i = 0; i <= 1024; i++) { const t = i / 1024; cong[i] = t + o.tp * (t * t * (3 - 2 * t) - t); }
  for (let y = 0; y < H; y++) {
    const fy = Math.min(h - 1, Math.max(0, (y + .5) / B - .5)), y0 = fy | 0, y1 = Math.min(h - 1, y0 + 1), ty = fy - y0, tr = y ? -W : 0, du = y < H - 1 ? W : 0;
    for (let x = 0; x < W; x++) {
      const i = y * W + x, j = i * 4, Y0 = Y[i], fx = Math.min(w - 1, Math.max(0, (x + .5) / B - .5)), x0 = fx | 0, x1 = Math.min(w - 1, x0 + 1), tx = fx - x0;
      const v = (nen[y0 * w + x0] * (1 - tx) + nen[y0 * w + x1] * tx) * (1 - ty) + (nen[y1 * w + x0] * (1 - tx) + nen[y1 * w + x1] * tx) * ty;
      let t = Math.min(1, Math.max(0, (Y0 - den) / (trang - den)));
      const r = p[j] / 255, g = p[j + 1] / 255, b = p[j + 2] / 255, ma = Math.max(r, g, b), sac = ma ? (ma - Math.min(r, g, b)) / ma : 0;
      const da = r > g && g > b && sac > .12 && sac < .7 ? 1 : 0, lech = Y0 - v; // da: tông màu da, làm nhẹ tay để mặt không tối và gắt
      t += (o.sang * (1 - v) * (1 - v) + da * .12) * t * (1 - t) + o.khoi * (lech < 0 ? lech * (da ? .2 : .6) : lech) * 4 * t * (1 - t);
      t = cong[Math.min(1024, Math.max(0, t * 1024 | 0))];
      const L = x ? -1 : 0, P = x < W - 1 ? 1 : 0;
      const mo = (Y0 * 4 + 2 * (Y[i + L] + Y[i + P] + Y[i + tr] + Y[i + du]) + Y[i + tr + L] + Y[i + tr + P] + Y[i + du + L] + Y[i + du + P]) / 16;
      const e = Y0 - mo, ae = Math.abs(e); t += o.net * (da ? .9 : 1.6) * Math.max(-.1, Math.min(.1, e * ae / (ae + .012))); // bỏ qua nhiễu hạt
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const tl = (t + .02) / (Y0 + .02), q = Math.min(1.9, tl < 1 ? (tl + 1) / 2 : tl) * (1 + o.mau * (1 - sac) * (da ? .9 : 1));
      p[j] = (t + (r - Y0) * q) * 255; p[j + 1] = (t + (g - Y0) * q) * 255; p[j + 2] = (t + (b - Y0) * q) * 255;
    }
  }
  c.putImageData(im, 0, 0);
}

/* ---------- camera ---------- */
let luong = null, dangMo = false, huong = 'environment', chup = null, dangChup = false;
const trk = () => luong && luong.getVideoTracks()[0];
const loi = t => { $('.loi').hidden = !t; $('.loi span').textContent = t || ''; };
function dungCam() { if (luong) luong.getTracks().forEach(t => t.stop()); luong = null; video.srcObject = null; const d = $('[data-a=den]'); d.disabled = true; d.setAttribute('aria-pressed', 'false'); }
async function moCam() {
  if (luong || dangMo || chup) return;
  dangMo = true; loi('');
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw { name: 'NotSupportedError' };
    const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: huong }, width: { ideal: 2560 }, height: { ideal: 1920 }, aspectRatio: { ideal: 4 / 3 } } });
    luong = s; dangMo = false;
    if (!dangXem() || chup) return dungCam();
    video.srcObject = s; const t = trk(); video.classList.toggle('guong', (t.getSettings?.().facingMode || (matchMedia('(pointer:fine)').matches ? 'user' : huong)) === 'user');
    t.onended = () => { if (trk() === t) { dungCam(); loi('Camera đã bị tắt.'); } };
    $('[data-a=den]').disabled = !t.getCapabilities?.().torch;
    await video.play().catch(() => {});
  } catch (e) {
    dungCam();
    loi({ NotAllowedError: 'App chưa được phép dùng camera. Hãy cho phép Camera trong cài đặt trình duyệt của trang này rồi thử lại.', NotFoundError: 'Máy này không có camera.', NotReadableError: 'Camera đang được app khác dùng. Hãy tắt app đó rồi thử lại.' }[e?.name] || 'Không mở được camera.');
  } finally { dangMo = false; }
}
const tiLe = () => { const a = chup ? chup.goc.width / chup.goc.height : video.videoWidth > video.videoHeight ? 4 / 3 : .75; khung.style.setProperty('--tl', a); return a; };
video.addEventListener('loadedmetadata', () => { tiLe(); veDau(true); });
video.addEventListener('resize', () => { tiLe(); veDau(true); });

/* cắt giữa theo khung 3:4 (hoặc 4:3), cạnh ngắn 1440–1920 px */
function cat(ng, w, h) {
  const ngang = w > h, tl = ngang ? 4 / 3 : .75, sw = Math.min(w, h * tl), sh = sw / tl, ngan = Math.round(Math.min(1920, Math.max(1440, Math.min(sw, sh))) / 6) * 6, dai = ngan * 4 / 3;
  const o = document.createElement('canvas'); o.width = ngang ? dai : ngan; o.height = ngang ? ngan : dai;
  const c = o.getContext('2d', { willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.drawImage(ng, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, o.width, o.height);
  return o;
}
const hetGio = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('cham')), ms))]);
async function bam() {
  if (dangChup || !luong || !video.videoWidth) return;
  dangChup = true; const luc = Date.now() + lech, v = viTri, chop = $('.chop'); chop.classList.remove('on'); void chop.offsetWidth; chop.classList.add('on');
  let goc = cat(video, video.videoWidth, video.videoHeight); // khung hình đúng lúc bấm, dùng khi máy không chụp được ảnh nét hơn
  try {
    if (window.ImageCapture) {
      const b = await hetGio(new ImageCapture(trk()).takePhoto(), 4000), im = await createImageBitmap(b);
      if (im.width > im.height === video.videoWidth > video.videoHeight && im.width * im.height > video.videoWidth * video.videoHeight) goc = cat(im, im.width, im.height);
      im.close();
    }
  } catch (e) {}
  dangChup = false; if (dangXem()) xong(goc, luc, v);
}
async function tuMayAnh(f) { // máy ảnh của điện thoại cho ảnh đẹp nhất
  const luc = f.lastModified || 0;
  if (Math.abs(Date.now() - luc) > 5 * 6e4) return toast('Chỉ nhận ảnh vừa chụp, không nhận ảnh cũ.', { ms: 3200 });
  const im = new Image(), u = URL.createObjectURL(f);
  try { im.src = u; await im.decode(); xong(cat(im, im.naturalWidth, im.naturalHeight), luc + lech, viTri); }
  catch (e) { toast('Không đọc được ảnh, hãy chụp lại.'); } finally { URL.revokeObjectURL(u); }
}
async function xong(goc, luc, v) {
  chup = { goc, luc, v, dep: {} }; dungCam(); loi(''); tiLe();
  await napFont; veAnh(); hien();
}
let lan = 0;
function veAnh() {
  if (!chup) return;
  const s = chup, l = ++lan; let dep = s.dep[cd.loc];
  if (!dep) { dep = document.createElement('canvas'); dep.width = s.goc.width; dep.height = s.goc.height; dep.getContext('2d', { willReadFrequently: true }).drawImage(s.goc, 0, 0); lamDep(dep, LOC[cd.loc]); s.dep = { [cd.loc]: dep }; } // chỉ giữ bản lọc cuối để đỡ tốn bộ nhớ
  anh.width = dep.width; anh.height = dep.height;
  const c = anh.getContext('2d'), n = noiDung(s.luc, s.v); c.drawImage(dep, 0, 0); ve(c, anh.width, anh.height, n);
  s.tep = null; root.querySelectorAll('[data-a=luu],[data-a=gui]').forEach(b => { b.disabled = true; });
  anh.toBlob(b => { // có sẵn tệp trước khi bấm: iPhone chỉ cho mở bảng Chia sẻ ngay trong cú chạm
    if (l !== lan || chup !== s) return;
    if (!b) return toast('Máy không tạo được ảnh, hãy chụp lại.');
    s.tep = new File([b], `ChamCong_${n.ngay.split('-').reverse().join('-')}_${n.gio.replace(':', '')}.jpg`, { type: 'image/jpeg' });
    root.querySelectorAll('[data-a=luu],[data-a=gui]').forEach(x => { x.disabled = false; });
  }, 'image/jpeg', .93);
}
const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function xuat(gui) {
  const f = chup?.tep; if (!f) return;
  const tai = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6000); toast('Đã lưu ảnh'); };
  if ((gui || ios) && navigator.canShare?.({ files: [f] })) navigator.share({ files: [f] }).catch(e => { if (e.name !== 'AbortError') tai(); }); // iPhone: chọn "Lưu hình ảnh"
  else tai();
}

/* ---------- hiển thị ---------- */
let daVe = '';
function veDau(ep) { // dấu trên khung ngắm, chỉ vẽ lại khi nội dung đổi
  if (!hoatDong) return;
  if (!chup) {
    const n = noiDung(Date.now() + lech, viTri), k = JSON.stringify(n), tl = tiLe();
    if (ep || k !== daVe) { daVe = k; dau.width = tl > 1 ? 1440 : 1080; dau.height = tl > 1 ? 1080 : 1440; ve(dau.getContext('2d'), dau.width, dau.height, n); }
  }
  const v = chup ? chup.v : viTri;
  $('.bao').textContent = [cd.gio || cd.ngay ? 'Giờ, ngày đang sửa tay' : !coMang && !chup ? 'Chưa có mạng, đang dùng giờ của máy' : '', cd.dc ? 'Địa chỉ đang sửa tay' : !v ? 'Chưa có GPS, địa chỉ là mặc định' : ''].filter(Boolean).join(' · ');
}
function hien() {
  const co = !!chup;
  anh.hidden = !co; dau.hidden = video.hidden = co; $('.dk').hidden = co; $('.kq').hidden = !co;
  root.querySelectorAll('[data-loc]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.loc === cd.loc)));
  video.style.filter = LOC[cd.loc].css; veDau(true);
}
let hoatDong = false;
/* tab đang mở và không bị biểu mẫu khác phủ lên (vài tab không đổi trạng thái của nút này) */
function dangXem() {
  if (root.hidden || document.hidden || nut.getAttribute('aria-selected') !== 'true' || !TaiKhoan.dangMo()) return false;
  if (!bang.hidden) return true;
  const r = root.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('body>*');
  return !e || e === root || ['nav', 'topbar', 'acc'].includes(e.id) || e.classList.contains('toast');
}
function xet() {
  const on = dangXem();
  if (on !== hoatDong) {
    hoatDong = on; document.body.toggleAttribute('data-editing', on || !!chup); // đang chụp hoặc còn ảnh chưa lưu: sync.js không tự tải lại trang
    if (on) { hien(); napFont.then(() => veDau(true)); layGio(); layViTri(); moCam(); } else { dungCam(); if (root.hidden || !document.hidden) bang.hidden = true; }
  } else if (on) {
    veDau();
    if (Date.now() - lucGio > (coMang ? 3e5 : 2e4)) layGio();
    if (Date.now() - lucVT > 12e4) layViTri();
  }
}
new MutationObserver(() => setTimeout(xet, 30)).observe(nut, { attributes: true, attributeFilter: ['aria-selected'] });
addEventListener('click', e => { if (e.target.closest?.('#nav')) setTimeout(xet, 60); }, true);
document.addEventListener('visibilitychange', xet);
setInterval(xet, 1000);

/* ---------- thao tác ---------- */
if (!matchMedia('(pointer:coarse)').matches) $('[data-a=may]').style.visibility = 'hidden'; // máy tính chỉ mở được tệp có sẵn
root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.loc) { cd.loc = b.dataset.loc; luu(); hien(); if (chup) { root.classList.add('busy'); setTimeout(() => { veAnh(); root.classList.remove('busy'); }, 30); } return; }
  const a = b.dataset.a;
  if (a === 'chup') bam();
  else if (a === 'lai') moCam();
  else if (a === 'doi') { if (dangMo || dangChup) return; huong = huong === 'user' ? 'environment' : 'user'; dungCam(); moCam(); }
  else if (a === 'den') { const on = b.getAttribute('aria-pressed') !== 'true'; trk()?.applyConstraints({ advanced: [{ torch: on }] }).then(() => b.setAttribute('aria-pressed', String(on))).catch(() => toast('Không bật được đèn.')); }
  else if (a === 'may') { tep.value = ''; tep.click(); }
  else if (a === 'bo') { chup = null; lan++; anh.width = anh.height = 1; hien(); moCam(); }
  else if (a === 'luu') xuat(false);
  else if (a === 'gui') xuat(true);
  else if (a === 'cd') { bang.querySelector('#ccTen').value = cd.ten; bang.querySelector('#ccGio').value = cd.gio; bang.querySelector('#ccNgay').value = cd.ngay; const d = bang.querySelector('#ccDc'); d.value = cd.dc; d.placeholder = diaChi(chup ? chup.v : viTri).chu; bang.hidden = false; bang.scrollTop = 0; }
});
tep.onchange = () => { if (tep.files[0]) tuMayAnh(tep.files[0]); };
bang.addEventListener('input', e => {
  const v = e.target.value.trim(), k = { ccTen: 'ten', ccGio: 'gio', ccNgay: 'ngay', ccDc: 'dc' }[e.target.id]; if (!k) return;
  cd[k] = k === 'ten' ? v || 'SkyOne' : v;
});
bang.addEventListener('click', e => {
  const b = e.target.closest('[data-b]')?.dataset.b; if (!b) return;
  if (b === 'xoa') Object.assign(cd, { ten: 'SkyOne', gio: '', ngay: '', dc: '' });
  bang.hidden = true; luu(); veDau(true); veAnh();
});
xet();
})();
