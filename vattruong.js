/* Vật tư trường cấp: mỗi ngày một bảng STT, tên, số lượng và một chữ ký tay trên màn hình (chưa ký thì để trống). A4 dọc, nhiều ngày chung một trang nếu đủ chỗ.
   Dữ liệu: khoá vat-tu-truong-v1 = {ngay: [{d: 'yyyy-mm-dd', ten, m: [{n, q}], ky?: {w, h, d}}]}, ky là nét ký dạng vector, xếp theo ngày, sync.js tự đẩy lên Supabase. */
(() => {
'use strict';
const KEY = 'vat-tu-truong-v1', TEN = 'Lê Nguyễn Tiến Lợi', VAI = 'Tổ trưởng / Giám sát Sky One';
const { esc, icon, toast, today, vn, ms, doc } = Chung, { font, wrap, bytes, makePDF, deliver } = Chung.giay;
const root = document.getElementById('vtt'), nut = document.getElementById('nv-vtt');
const thu = d => new Intl.DateTimeFormat('vi-VN', { weekday: 'long', timeZone: 'UTC' }).format(ms(d));
const coChu = m => m.n.trim() || m.q.trim();

/* ===== Dữ liệu ===== */
const S = { ngay: [], ...doc(KEY) };
let nay = moi(), daLuu = localStorage.getItem(KEY) || '';
const thang = () => { const [y, m] = today().split('-'), cuoi = new Date(Date.UTC(+y, +m, 0)).getUTCDate(); return { tu: `${y}-${m}-01`, den: `${y}-${m}-${cuoi}` }; };
let loc = thang(); // khoảng ngày đang xem, dùng cho cả danh sách lẫn trang A4
function moi() { return { d: today(), ten: TEN, m: [] }; }
/* chỉ lưu ngày đã có vật tư, bỏ dòng trống; không đổi thì không ghi (tránh đè dữ liệu trên mạng) */
function luu() {
  if (!S.ngay.includes(nay)) S.ngay.push(nay);
  S.ngay.sort((a, b) => a.d < b.d ? -1 : 1);
  const v = JSON.stringify({ ngay: S.ngay.map(x => ({ d: x.d, ten: x.ten, m: x.m.filter(coChu), ...(x.ky && { ky: x.ky }) })).filter(x => x.m.length) });
  if (v === daLuu || (!daLuu && v === '{"ngay":[]}')) return;
  try { localStorage.setItem(KEY, v); daLuu = v; } catch (e) { toast('Máy hết chỗ lưu, chưa lưu được.'); }
}
const coDo = () => S.ngay.filter(x => x.m.some(coChu));
const dangLoc = () => coDo().filter(x => (!loc.tu || x.d >= loc.tu) && (!loc.den || x.d <= loc.den));
function moRong(d) { if (loc.tu && d < loc.tu) loc.tu = d; if (loc.den && d > loc.den) loc.den = d; } // phiếu đang sửa luôn nằm trong khoảng xem
function mo(x) { nay = x; hoi = null; moRong(x.d); ve(); const p = $('vttXem'); p.scrollTop = trangNay && trang[trangNay] ? trang[trangNay].offsetTop - p.offsetTop : 0; }
const moNgay = d => mo(S.ngay.find(x => x.d === d) || { ...moi(), d });

/* ===== Trang A4: đơn vị 0,1 mm; lề trên 20, dưới 20, trái 30, phải 15 ===== */
const W = 2100, H = 2970, L = 300, R = 1950, T = 200, B = 2770, PT = 13, LH = PT * 3.528 * 1.25, COT = [150, 1150, 350];
const DAU = 110, KY = 450, CACH = 70; // chiều cao tiêu đề trang, phần ngày và chữ ký, khoảng cách giữa hai ngày
let trangNay = 0; // trang có ngày đang sửa
function xep(ds) {
  const trang = []; let y = B;
  const put = f => trang[trang.length - 1].push(f);
  const chu = (s, x, yy, st = '', al = 'center', pt = PT, max) => put(c => { font(c, pt, st); c.textAlign = al; c.fillText(s, x, yy, max); });
  const sangTrang = () => { trang.push([]); chu('VẬT TƯ TRƯỜNG CẤP', (L + R) / 2, T, 'bold', 'center', 15); y = T + DAU; };
  const dong = (o, st = '') => {
    const cao = Math.max(...o.map(a => a.length)) * LH + 20; let x = L; const y0 = y;
    o.forEach((a, i) => {
      const xx = x, w = COT[i], giua = st || i !== 1;
      put(c => c.strokeRect(xx, y0, w, cao));
      a.forEach((s, k) => chu(s, giua ? xx + w / 2 : xx + 18, y0 + (cao - a.length * LH) / 2 + k * LH + 3, st, giua ? 'center' : 'left'));
      x += w;
    });
    y += cao;
  };
  const cao = o => Math.max(...o.map(a => a.length)) * LH + 20;
  const dauBang = [['STT'], ['Tên vật tư'], ['Số lượng']];
  ds.forEach(x => {
    const hang = x.m.filter(coChu).map((m, i) => [[String(i + 1)], wrap(m.n.trim(), COT[1] - 36, PT), wrap(m.q.trim(), COT[2] - 30, PT)]);
    const tong = cao(dauBang) + hang.reduce((t, o) => t + cao(o), 0) + KY;
    const dauTrang = !trang.length || y === T + DAU;
    if (!trang.length || (!dauTrang && y + CACH + tong > B)) sangTrang(); // không đủ chỗ: nguyên ngày sang trang mới
    else if (!dauTrang) y += CACH;
    if (x === nay) trangNay = trang.length - 1;
    dong(dauBang, 'bold');
    hang.forEach((o, i) => { // một ngày dài hơn cả trang thì mới cắt; dòng cuối luôn đi cùng chữ ký
      if (y + cao(o) + (i === hang.length - 1 ? KY : 0) > B) { sangTrang(); dong(dauBang, 'bold'); }
      dong(o);
    });
    const [nam, th, ng] = x.d.split('-'), g = R - 380;
    y += 30; chu(`Ngày ${ng} tháng ${th} năm ${nam}`, g, y, 'italic');
    y += 65; chu(VAI, g, y, 'bold');
    const ky = x.ky, yk = y + 52; // khung chữ ký 60 x 22 mm giữa chức danh và tên
    if (ky) put(c => {
      const k = Math.min(600 / ky.w, 220 / ky.h, .8);
      c.save(); c.translate(g - ky.w * k / 2, yk + (220 - ky.h * k) / 2); c.scale(k, k);
      c.strokeStyle = '#14247a'; c.lineWidth = 7; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(ky.d)); c.restore();
    });
    y += 285; chu(x.ten, g, y, 'bold', 'center', PT, 760);
    y += 70;
  });
  return trang;
}
function veTrang(ops, i, n, dpi, cv = document.createElement('canvas')) {
  cv.width = Math.round(210 / 25.4 * dpi); cv.height = Math.round(297 / 25.4 * dpi);
  const c = cv.getContext('2d');
  c.scale(cv.width / W, cv.height / H);
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  c.fillStyle = c.strokeStyle = '#000'; c.lineWidth = 2.5; c.textBaseline = 'top';
  ops.forEach(f => f(c));
  if (n > 1) { font(c, 11); c.textAlign = 'center'; c.fillText(`Trang ${i + 1}/${n}`, W / 2, 2840); }
  return cv;
}

/* ===== Giao diện ===== */
document.head.insertAdjacentHTML('beforeend', `<style>
#vtt{max-width:1100px;margin:auto;padding:12px 12px 96px}
#vtt .sec{margin:0 0 10px;padding:6px 12px}
#vtt .vh{display:flex;align-items:center;gap:8px;min-height:48px}
#vtt .vn{position:relative;margin:0;color:var(--tx);flex:1;min-width:0;display:flex;align-items:center;gap:8px;min-height:44px;font-size:17px;font-weight:700;cursor:pointer}#vtt .vn .ic{color:var(--pri)}
#vtt .vn input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}#vtt .vn:focus-within{outline:3px solid var(--pri);outline-offset:-2px;border-radius:8px}
#vtt .vd{display:grid;grid-template-columns:28px minmax(0,1fr) 64px 32px;align-items:center;border-top:1px solid var(--line)}
#vtt .vd.dau{border:0;font-size:13px;font-weight:600;color:var(--mut)}
#vtt .vd>span{text-align:center;color:var(--mut);white-space:nowrap;font-variant-numeric:tabular-nums}#vtt .vd.dau>:nth-child(2){text-align:left;padding-left:8px}
#vtt .vd input,#vttTen{width:100%;min-width:0;height:44px;padding:0 8px;border:0;border-radius:6px;background:none;color:var(--tx);font:inherit}#vtt .vd input[data-f=q]{text-align:center;padding:0 2px;border-left:1px solid var(--line);border-right:1px solid var(--line);border-radius:0}
#vtt .vd input:focus,#vttTen:focus{outline:2px solid var(--pri);outline-offset:-2px}
#vtt .vx{width:32px;height:44px;padding:0;border:0;background:none;color:var(--mut);display:grid;place-items:center;cursor:pointer}#vtt .vd:last-child .vx{visibility:hidden}
#vtt .vk{display:flex;align-items:center;gap:8px;border-top:1px solid var(--line);padding:6px 0 2px}#vtt .vk label{flex:1;min-width:0;font-size:13px;color:var(--mut)}#vttTen{display:block;height:36px;font-size:16px;font-weight:600}#vtt .vk label span{padding-left:8px}
#vttKy{flex:none;width:112px;height:52px;padding:4px;border:1px dashed var(--line2);border-radius:10px;background:var(--chip);color:var(--pri);font-weight:600;cursor:pointer}#vttKy.co{background:#fff;border-style:solid}#vttKy svg:not(.ic){display:block;width:100%;height:100%}
#vtt summary{display:flex;align-items:center;gap:8px;min-height:44px;font-weight:700;cursor:pointer;list-style:none}#vtt summary::-webkit-details-marker{display:none}#vtt summary .mut{margin-left:auto;font-weight:400}
#vtt summary::before{content:'';width:7px;height:7px;margin:0 3px;border:solid var(--mut);border-width:0 2px 2px 0;transform:rotate(-45deg);flex:none}#vtt details[open]>summary::before{transform:rotate(45deg)}
#vtt .vl{display:flex;align-items:center;gap:6px}#vtt .vl .in{flex:1;min-width:0;width:0;min-height:44px;padding:6px 8px;-webkit-appearance:none;appearance:none}
#vtt .vc{display:flex;gap:6px;margin:6px 0}#vtt .vc button{flex:1;min-height:44px;padding:0 6px;border:0;border-radius:10px;background:var(--chip);color:var(--pri);font-size:14px;font-weight:600;cursor:pointer}
#vttDs button{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:4px 8px;border:0;border-top:1px solid var(--line);background:none;text-align:left;cursor:pointer}
#vttDs button>span:first-child{flex:1;min-width:0}#vttDs [aria-current]{background:var(--chip);border-radius:10px}
#vttXoa{width:100%;margin:6px 0}
#vttXem canvas{display:block;width:100%;margin-bottom:12px;box-shadow:0 2px 12px #0003}#vttIn{display:none}
#vttBar{position:fixed;left:var(--sw);right:0;bottom:var(--bb);z-index:8;display:flex;gap:8px;justify-content:center;background:var(--card);border-top:1px solid var(--line);padding:10px 12px}
#vttBar .btn{flex:1;max-width:200px;padding:0 8px}
${Chung.khungKyCss('vtt')}
${Chung.haiCotCss('#vtt')}
@media(max-width:799px){#vtt .seg{margin-bottom:8px;padding:3px}}
@media(min-width:800px){#vtt .pv{--tr:calc(env(safe-area-inset-top,0px) + var(--th) + 12px);top:var(--tr);max-height:calc(100vh - var(--tr) - var(--bb) - 81px);overflow-y:auto}}
</style>`);
root.innerHTML = `<div class="seg"><button type="button" data-tab="" class="on">Nhập vật tư</button><button type="button" data-tab="view">Xem A4</button></div>
<main><div class="fm"><div class="sec" id="vttSua"></div>
<details class="sec" id="vttTra"><summary>Tra lại theo ngày<span class="mut" id="vttDem"></span></summary>
<div class="vl"><input class="in" type="date" id="vttTu" aria-label="Từ ngày"><span class="mut">đến</span><input class="in" type="date" id="vttDen" aria-label="Đến ngày"></div>
<div class="vc"><button type="button" data-loc="nay">Hôm nay</button><button type="button" data-loc="thang">Tháng này</button><button type="button" data-loc="het">Tất cả</button></div>
<div id="vttDs"></div><button type="button" class="btn s d" id="vttXoa" data-a="xoangay"></button></details></div>
<div class="pv" id="vttXem" aria-label="Xem trước trang A4"></div></main>
<div id="vttBar"><button type="button" class="btn p" data-a="luu">Lưu</button><button type="button" class="btn" data-a="in">In</button><button type="button" class="btn" data-a="png">Ảnh</button><button type="button" class="btn" data-a="pdf">PDF</button></div>
<div id="vttIn"></div>`;
const $ = id => document.getElementById(id);
const { $: P, clearPad, hienPad, sigNet } = Chung.khungKy({ id: 'vtt', root, khiKy });
P('nhoL').hidden = true;

const hang = (m, i) => `<div class="vd" data-i="${i}"><span>${i + 1}</span><input data-f="n" value="${esc(m.n)}" list="vttDm" autocomplete="off" enterkeyhint="next" placeholder="Tên vật tư" aria-label="Tên vật tư ${i + 1}"><input data-f="q" value="${esc(m.q)}" inputmode="decimal" autocomplete="off" enterkeyhint="next" aria-label="Số lượng ${i + 1}"><button type="button" class="vx" data-a="xoadong" aria-label="Xoá dòng ${i + 1}">${icon('dong')}</button></div>`;
const themDong = () => { if (!nay.m.length || coChu(nay.m[nay.m.length - 1])) { nay.m.push({ n: '', q: '' }); return true; } }; // luôn có sẵn một dòng trống cuối bảng
function goiY() { // tên đã dùng ở tab này và ở tab Vật tư
  const v = doc('de-xuat-vat-tu-v1');
  return [...new Set([...S.ngay.flatMap(x => x.m), ...(v.gia || []), ...(v.items || [])].map(m => (m.n || '').trim()).filter(Boolean))];
}
function veSua() {
  themDong();
  $('vttSua').innerHTML = `<div class="vh"><label class="vn">${icon('lich')}<span>${esc(thu(nay.d))}, ${vn(nay.d)}</span><input type="date" id="vttNgay" value="${nay.d}" aria-label="Ngày tháng năm, chạm để đổi"></label><button type="button" class="btn s" data-a="them">${icon('them')}Ngày</button></div>
<div class="vd dau"><span>STT</span><span>Tên vật tư</span><span>Số lượng</span><span></span></div><div id="vttHang">${nay.m.map(hang).join('')}</div>
<div class="vk"><label><span>${VAI}</span><input id="vttTen" value="${esc(nay.ten)}" autocomplete="off" autocapitalize="words"></label><button type="button" id="vttKy" data-a="ky"></button></div>
<datalist id="vttDm">${goiY().map(n => `<option value="${esc(n)}">`).join('')}</datalist>`;
  veKy();
}
function veKy() {
  const b = $('vttKy'), k = nay.ky;
  b.classList.toggle('co', !!k); b.setAttribute('aria-label', k ? 'Đã ký, chạm để ký lại' : 'Ký tay');
  b.innerHTML = k ? `<svg viewBox="0 0 ${+k.w} ${+k.h}" fill="none" stroke="#14247a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="${esc(k.d)}"/></svg>` : 'Ký tay';
}
function khiKy(a) {
  if (a === 'xoa') return clearPad();
  if (a === 'xong') { const k = sigNet(); if (k) nay.ky = k; else delete nay.ky; luu(); veKy(); veDs(); veXem(); } // để trống rồi bấm Xong: bỏ chữ ký
  moKhung(false);
}
/* data-editing: đang ký thì sync.js không tự tải lại trang */
function moKhung(on) { hienPad(on); document.body.toggleAttribute('data-editing', on); if (on) document.body.dataset.editing = '1'; }
let hoi = null; // nút xoá ngày: bấm lần hai mới xoá
function veDs() {
  $('vttTu').value = loc.tu; $('vttDen').value = loc.den;
  const ds = dangLoc().reverse();
  $('vttDem').textContent = ds.length + ' ngày';
  $('vttXoa').hidden = !nay.m.some(coChu); if (!hoi) $('vttXoa').textContent = `Xoá ngày ${vn(nay.d)}`;
  $('vttDs').innerHTML = ds.map(x => `<button type="button" data-ngay="${x.d}"${x === nay ? ' aria-current="true"' : ''}><span><b>${vn(x.d)}</b> ${esc(thu(x.d))}</span><span class="mut">${x.m.filter(coChu).length} món · ${x.ky ? 'đã ký' : 'chưa ký'}</span></button>`).join('')
    || '<p class="mut" style="margin:4px 0">Chưa có ngày nào trong khoảng này.</p>';
}
const TOIDA = 12, trang = []; // xem trước tối đa 12 trang để iPhone không hết bộ nhớ; dùng lại canvas
let cho = 0;
function veXem() {
  clearTimeout(cho);
  trangNay = 0; const ops = xep(dangLoc()), n = ops.length;
  trang.length = Math.min(trang.length, n, TOIDA);
  const cvs = ops.slice(0, TOIDA).map((o, i) => trang[i] = veTrang(o, i, n, 150, trang[i]));
  const p = document.createElement('p'); p.className = 'mut'; p.style.margin = '0 0 8px';
  p.textContent = !n ? 'Nhập vật tư để xem trang A4.' : `${dangLoc().length} ngày, ${n} trang A4` + (n > TOIDA ? `. Đang hiện ${TOIDA} trang đầu, bản in và PDF có đủ.` : '');
  $('vttXem').replaceChildren(p, ...cvs);
}
function ve() { veSua(); veDs(); veXem(); }
/* vẽ lại sau một chút: rời ô nhập bằng cách chạm nút khác thì nút đó không bị thay giữa chừng */
function doi() { luu(); clearTimeout(cho); cho = setTimeout(() => { veDs(); veXem(); }, 250); }

/* ===== In, xuất file: vẽ từng trang một ở 200 dpi ===== */
function anh(loai) {
  const ops = xep(dangLoc()), cv = document.createElement('canvas');
  return ops.map((o, i) => { veTrang(o, i, ops.length, 200, cv); return { w: cv.width, h: cv.height, url: cv.toDataURL(loai, .95) }; });
}
const inCss = document.createElement('style');
inCss.textContent = `@page{size:A4 portrait;margin:0}@media print{html,body{margin:0!important;padding:0!important;background:#fff!important}body>*:not(#vtt),#vtt>*:not(#vttIn){display:none!important}#vtt{display:block!important;max-width:none!important;margin:0!important;padding:0!important}#vttIn{display:block!important}#vttIn img{display:block;width:210mm;height:296.5mm;break-after:page}#vttIn img:last-child{break-after:auto}}`;
document.head.append(inCss); inCss.disabled = true;
async function inRa() {
  const im = anh('image/jpeg').map(a => Object.assign(new Image(), { src: a.url }));
  $('vttIn').replaceChildren(...im);
  await Promise.all(im.map(i => i.decode().catch(() => {})));
  inCss.disabled = false; // tắt ở lần chạm sau: iPhone báo in xong trước khi chụp trang
  addEventListener('pointerdown', () => { inCss.disabled = true; $('vttIn').replaceChildren(); }, { once: true, capture: true });
  print();
}
function xuat(a) {
  const ds = dangLoc();
  if (!ds.length) return toast('Chưa có vật tư nào trong khoảng ngày đang xem.');
  if (a === 'in') return inRa();
  const g = d => vn(d).replace(/\//g, '-'), dau = ds[0].d, cuoi = ds[ds.length - 1].d;
  const ten = 'Vat-tu-truong-cap_' + g(dau) + (cuoi === dau ? '' : '_' + g(cuoi));
  if (a === 'pdf') return deliver([new File([makePDF(anh('image/jpeg').map(p => ({ w: p.w, h: p.h, jpg: bytes(p.url) })))], ten + '.pdf', { type: 'application/pdf' })]);
  const t = anh('image/png');
  deliver(t.map((p, i) => new File([bytes(p.url)], ten + (t.length > 1 ? '_trang-' + (i + 1) : '') + '.png', { type: 'image/png' })));
}
async function luuMang(b) { // đã tự lưu khi gõ; nút này đẩy lên mạng ngay và báo kết quả
  if (!nay.m.some(coChu)) return toast('Chưa nhập vật tư nào.');
  luu(); b.disabled = true; b.textContent = 'Đang lưu…';
  let ok = false; try { ok = navigator.onLine && await DongBo.dayHet(); } catch (e) {}
  b.disabled = false; b.textContent = 'Lưu';
  toast(ok ? `Đã lưu ngày ${vn(nay.d)} lên mạng` : navigator.onLine ? 'Đã lưu trên máy, chưa lên mạng được. Xem biểu tượng đám mây.' : 'Đang mất mạng. Đã lưu trên máy, có mạng sẽ tự đẩy lên.', { ms: 3200 });
}

/* ===== Thao tác ===== */
root.addEventListener('input', e => {
  const t = e.target, f = t.dataset.f;
  if (f) {
    nay.m[t.closest('.vd').dataset.i][f] = t.value;
    if (themDong()) $('vttHang').insertAdjacentHTML('beforeend', hang(nay.m[nay.m.length - 1], nay.m.length - 1));
  } else if (t.id === 'vttTen') nay.ten = t.value;
  else return;
  doi();
});
root.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'vttTu' || t.id === 'vttDen') { loc[t.id === 'vttTu' ? 'tu' : 'den'] = t.value; veDs(); veXem(); }
  else if (t.id === 'vttTen') {
    if (!t.value.trim()) t.value = nay.ten = TEN;
    if (nay.ky) { delete nay.ky; veKy(); toast('Đã đổi tên người ký, vui lòng ký lại.', { ms: 3200 }); }
    doi();
  }
  else if (t.id === 'vttNgay') {
    const d = t.value, cu = nay.d;
    if (!d || d === cu) { t.value = cu; return; }
    const co = S.ngay.find(x => x !== nay && x.d === d && x.m.some(coChu));
    if (!nay.m.some(coChu)) return moNgay(d);
    if (co) { // mỗi ngày chỉ một phiếu, một chữ ký
      if (confirm(`Ngày ${vn(d)} đã có vật tư.\n\nOK = mở ngày đó\nHuỷ = giữ nguyên`)) return mo(co);
      t.value = cu; return;
    }
    S.ngay = S.ngay.filter(x => x === nay || x.d !== d);
    nay.d = d; moRong(d); luu(); ve(); toast(`Đã đổi ngày ${vn(cu)} thành ${vn(d)}`);
  }
});
root.addEventListener('click', e => { if (e.target.id === 'vttNgay') try { e.target.showPicker(); } catch (x) {} }); // máy tính: chạm chữ ngày là mở lịch
root.addEventListener('keydown', e => { // Enter: tên, số lượng, rồi dòng sau
  const f = e.target.dataset.f; if (e.key !== 'Enter' || !f || e.isComposing) return;
  e.preventDefault();
  (f === 'n' ? e.target.nextElementSibling : e.target.closest('.vd').nextElementSibling?.querySelector('[data-f=n]'))?.focus();
});
root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const { a, loc: l, ngay } = b.dataset;
  if ('tab' in b.dataset) { Chung.chuyenXem(root, b.dataset.tab); scrollTo(0, 0); }
  else if (ngay) { moNgay(ngay); scrollTo(0, 0); }
  else if (l) {
    loc = l === 'nay' ? { tu: today(), den: today() } : l === 'thang' ? thang() : { tu: '', den: '' };
    if (l === 'nay' && nay.d !== today()) moNgay(today()); else { veDs(); veXem(); }
  }
  else if (a === 'xoadong') { nay.m.splice(b.closest('.vd').dataset.i, 1); veSua(); doi(); }
  else if (a === 'xoangay') {
    if (hoi !== b) { hoi = b; b.textContent = 'Bấm lần nữa'; setTimeout(() => { if (hoi === b) { hoi = null; veDs(); } }, 2500); return; }
    hoi = null; const d = nay.d; nay.m = []; luu(); S.ngay = S.ngay.filter(x => x !== nay); nay = moi();
    moNgay(today()); toast(`Đã xoá ngày ${vn(d)}`);
  }
  else if (a === 'them') { // bảng trống ở ngày gần nhất chưa có phiếu, muốn ngày khác thì chọn lại ở ô ngày
    let d = today(); while (S.ngay.some(x => x.d === d && x.m.some(coChu))) d = Chung.iso(ms(d) - 864e5);
    moNgay(d); Chung.chuyenXem(root, ''); scrollTo(0, 0);
  }
  else if (a === 'ky') {
    if (!nay.m.some(coChu)) return toast('Nhập vật tư trước rồi ký.');
    clearPad(); P('ptit').textContent = `${nay.ten} ký ngày ${vn(nay.d)}`; moKhung(true);
  }
  else if (a === 'luu') luuMang(b);
  else if (a) xuat(a);
});

/* ===== Gắn vào menu: tabs.js ẩn hiện #vtt và gọi open() ===== */
document.getElementById('nv-vt')?.after(nut);
let fontXong = false;
function open() {
  if (!nay.m.some(coChu)) moNgay(today()); else ve(); // mở lại sau nửa đêm thì phiếu trống theo ngày mới
  if (!fontXong) Promise.all(['', 'bold', 'italic'].map(s => document.fonts.load(`${s} 40px Tinos`, 'Vật tư trường cấp'))).then(() => { fontXong = true; if (!root.hidden) veXem(); }).catch(() => {});
}
window.VatTuTruong = { open };
if (!root.hidden) open();
})();
