(() => {
'use strict';
const LOGO = 'data:image/png;base64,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', SIGN = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAANwAAAB5CAYAAABSi0/cAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAANGSURBVHhe7dZRjqMwEEDB3P/Su9JokTwsEAOmadtV0nxMQhLH7ify+QOE+awfAJ4jOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOAgkOGjk8/n8/B05fhY4tET2LbRF3VXAL2ciK51/BUzq7N1sy/VXwiTuRlZq8y4woJahLdq+G3Suxc/GI8+8K3Tk6chKz38CJBQZWSn20+BFb0VWeu+TIUCGyEo5VgENZYuslG9FcEHmyEq5VwcHeoms1M9K4Z/eIiv1uWqm0+PdbEvfq2doo0RWGuebMIzRIiuN+a3ozoh3sy1jfztSmyWy0jzflNeVgc0UWWnOb00Ykf1mB2hOYPvsCE2IrI7d4TKRnWenOE1o19kxqoisDbvHLpG1Zyf5j9CeY0f5IbIYdndiIotnpycjsnfZ9UmILAcnMDB3s3ycxGBElptTGYDI+uGEOiWyPjmtjoisf06uAyIbh1NMyt1sTE4zEZGNz8m+TGRzGfaUsw9y5rXxnOFOfB1apqFer435DHXy62HOMthCYzHEBGwN8/r/aCJjS9fTsDfQW49FERpHupyKo4Hee/xpR2uCRVcT8m2oj557grsZZ3UxKTVD/e35lmrWA1tST03tYNdc00LtemBP2umpHeza667ys5GWUk5R7XDXXneF0HhCummqHfDa684SGU9KNVm1g1573RlCI0KaCasd9trravjZSLSuJq1VGELjLd1MXIs4RMbbupi+u5EIjSxST+HdUO6+HlpLO413YrnzWnhSyqm8EssS2ZXXQpR003k2GKHRkzRTejYaodGjFNN6Jhqh0bNXp/ZMOEJjBK9Nb204QmMkr0xxTTxCY0Sh01wTkNAYWdhUf4tIaMwgZLq/RSQ0ZvH4lB+FJDRm89i0H8V09ByM7JGp34tJaMyu6fTvBbX3OMymWQVbQS2hbT0HM2pSwjooocG220WUUQkNjt0qYwlLaFDnciHr2IDvLpXijgbXnC5GaHDdqXLEBvdU1SM0aONrRWKDdg5LEhq0tVuU2KA9VUEgwUEgwUEgwUEgwUEgwUEgwUEgwUGgv44R5J7LlD9pAAAAAElFTkSuQmCC', KEY = 'de-xuat-vat-tu-v1';
const DEF = {
  title: 'ĐỀ XUẤT DỤNG CỤ HÓA CHẤT',
  to: 'Tổng giám đốc Công ty TNHH Dịch vụ Sky One\nPhòng điều hành\nPhòng vật tư',
  name: Chung.toi, role: 'Giám sát', staff: '31', phone: '',
  content: 'Đề xuất vật tư cấp cho tháng 1 tại công trình: KHXH và NV cơ sở 2, cụ thể như sau:',
  closing: 'Kính mong Ban Giám đốc và Phòng vật tư xét duyệt. Xin chân thành cảm ơn!',
  date: '', sign: true,
  items: `Nước tẩy nhà tắm|Chai|15
Nước lau sàn 3,8kg|Can|5
Chổi dừa loại tốt|Cây|5
Chổi cỏ|Cây|15
Cây lau nhà 45cm|Cây|3
Cây lau nhà 60cm|Cây|5
Ky hốt rác cán dài|Cái|10
Nước rửa chén 3,8kg|Can|1
Bột giặt A-On|Túi|30
Miếng rửa chén - XANH|Cái|30
Nước lau kính 4,5L|Can|1
Miếng lau nhà 60cm|Cái|10|5 trắng, 5 xanh
Khăn lau microfiber|Cái|50
Găng tay cao su size L|Đôi|25|Màu hồng
Cây cào nước|Cây|5|Màu đen
Cây lau kính|Bộ|10
Bình xịt thơm loại lớn|Chai|25|Bắt buộc có theo yêu cầu trường
Bàn chà để chà tải|Cái|15`.split('\n').map(l => { const [n,u,q,g=''] = l.split('|'); return {n,u,q,g}; })
};
const clone = o => JSON.parse(JSON.stringify(o));
/* S.gia: bảng giá [{n, u, p}], chỉ để tính tiền trên màn hình, không in lên phiếu. Nằm chung khoá với phiếu để được đồng bộ sau đăng nhập. */
let S = {...clone(DEF), gia: []};
try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.items) S = {...S, ...v}; } catch (e) {}

const N = VatTuNhanh, dong = n => Math.round(n).toLocaleString('vi-VN');
const danhMuc = () => S.gia.length ? S.gia : DEF.items; // chưa nạp giá thì vẫn lập nhanh được bằng danh sách mẫu
const giaCua = n => { const k = N.khoa(n); return k && S.gia.find(x => N.khoa(x.n) === k)?.p || 0; };
function tongTien() {
  let t = 0, thieu = 0;
  S.items.forEach(it => { const p = giaCua(it.n); if (p) t += p * N.so(it.q); else thieu++; });
  return {t, thieu};
}

/* ===== Vẽ trang A4: đơn vị 0,1 mm; lề trên 20, dưới 20, trái 30, phải 15 ===== */
const W = 2100, H = 2970, L = 300, R = 1950, T = 200, B = 2770, CW = R - L, DPI = 200;
const FONT = '"Times New Roman", Tinos, "Liberation Serif", serif';
const img = src => Object.assign(new Image(), {src});
const logo = img(LOGO), sign = img(SIGN);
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

function layout(pt, pad) {
  const lh = pt * 3.528 * 1.25, pages = [[]];
  let y = T;
  const put = fn => pages[pages.length-1].push(fn);
  const newPage = () => { pages.push([]); y = T; };
  const text = (s, x, yy, size=pt, st='', align='left') => put(c => {
    font(c, size, st); c.textAlign = align; c.fillText(s, x, yy);
  });
  const rule = (x1, x2, yy) => put(c => { c.beginPath(); c.moveTo(x1, yy); c.lineTo(x2, yy); c.stroke(); });
  const para = (s, x, width, st='', indent=0) => wrap(s, width-indent, pt, st).forEach((l, i) => {
    text(l, x + (i ? 0 : indent), y, pt, st); y += lh;
  });

  const lx = L, mid = (L + 260 + R) / 2;
  put(c => logo.naturalWidth && c.drawImage(logo, lx, T, 260, 260*logo.naturalHeight/logo.naturalWidth));
  text('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', mid, y, 13, 'bold', 'center'); y += 62;
  text('Độc lập - Tự do - Hạnh phúc', mid, y, 14, 'bold', 'center'); y += 62;
  font(probe, 14, 'bold');
  const half = probe.measureText('Độc lập - Tự do - Hạnh phúc').width / 2;
  rule(mid-half, mid+half, y); y += 100;
  wrap(S.title.toUpperCase(), CW, 14, 'bold').forEach(l => { text(l, (L+R)/2, y, 14, 'bold', 'center'); y += 65; });
  y += 25;
  text('Kính gửi:', L+125, y, pt, 'bold italic');
  S.to.split('\n').filter(Boolean).forEach(t => para('- ' + t, L+370, CW-370));
  y += 15;
  const two = (a, b) => {
    const y0 = y; para(a, L, 1000); const y1 = y;
    y = y0; para(b, L+1030, CW-1030); y = Math.max(y, y1);
  };
  two('Họ tên người đề xuất: ' + S.name, 'Chức vụ: ' + S.role);
  two('Số lượng nhân viên tại công trình: ' + S.staff, 'SĐT người nhận: ' + S.phone);
  para('Nội dung: ' + S.content, L, CW);
  y += 10;

  const cols = [120, 640, 170, 190, 530];
  const row = (cells, head) => {
    const st = head ? 'bold' : '';
    const lines = cells.map((v, i) => wrap(v, cols[i]-30, pt, st));
    const h = Math.max(...lines.map(a => a.length)) * lh + pad*2;
    if (!head && y + h > B) { newPage(); row(['STT','Nội dung','ĐVT','Số lượng','Ghi chú'], true); }
    let x = L; const y0 = y;
    lines.forEach((a, i) => {
      const w = cols[i], xx = x, center = head || i === 0 || i === 2 || i === 3;
      put(c => c.strokeRect(xx, y0, w, h));
      a.forEach((l, k) => text(l, center ? xx+w/2 : xx+15, y0 + (h - a.length*lh)/2 + k*lh + 3, pt, st, center ? 'center' : 'left'));
      x += w;
    });
    y += h;
  };
  row(['STT','Nội dung','ĐVT','Số lượng','Ghi chú'], true);
  S.items.forEach((it, i) => row([i+1, it.n, it.u, it.q, it.g], false));

  const tail = wrap(S.closing, CW-125, pt).length * lh + 500;
  if (y + tail > B) newPage(); else y += 25;
  para(S.closing, L, CW, '', 125);
  y += 15;
  const d = S.date.split('-');
  text(d.length === 3 ? `Ngày ${d[2]} tháng ${d[1]} năm ${d[0]}` : 'Ngày ...... tháng ...... năm ........', R-275, y, pt, 'italic', 'center');
  y += 70;
  ['Người lập biểu', 'Giám sát vùng', 'Giám đốc Điều hành'].forEach((t, i) => text(t, L + CW*(i*2+1)/6, y, pt, 'bold', 'center'));
  y += 75;
  const sy = y, cx = L + CW/6;
  if (S.sign) put(c => sign.naturalWidth && c.drawImage(sign, cx-120, sy, 240, 240*sign.naturalHeight/sign.naturalWidth));
  y += 190;
  text(S.name, cx, y, pt, 'bold', 'center');
  return pages;
}

/* Thử thu gọn dần để vừa 1 trang (cỡ chữ không dưới 12), nếu vẫn dài thì sang trang */
const trang = []; // dùng lại canvas: vẽ lại liên tục khi gõ mà không tốn thêm bộ nhớ
function render() {
  let pages;
  for (const [pt, pad] of [[13,10],[13,5],[12.5,3],[12,2]]) {
    pages = layout(pt, pad);
    if (pages.length === 1) break;
  }
  return pages.map((ops, n) => {
    const cv = trang[n] = trang[n] || document.createElement('canvas');
    cv.width = Math.round(210/25.4*DPI); cv.height = Math.round(297/25.4*DPI);
    const c = cv.getContext('2d');
    c.scale(cv.width/W, cv.height/H);
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    c.fillStyle = c.strokeStyle = '#000'; c.lineWidth = 2.5; c.textBaseline = 'top';
    ops.forEach(f => f(c));
    if (n) { font(c, 13); c.textAlign = 'center'; c.fillText(n+1, W/2, 90); }
    return cv;
  });
}

/* ===== Xuất file ===== */
const bytes = url => Uint8Array.from(atob(url.split(',')[1]), ch => ch.charCodeAt(0));
function makePDF(canvases) {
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
  obj(2, `<</Type/Pages/Count ${canvases.length}/Kids[${canvases.map((_, i) => `${3+i*3} 0 R`).join(' ')}]>>`);
  canvases.forEach((cv, i) => {
    const p = 3+i*3, jpg = bytes(cv.toDataURL('image/jpeg', .95)), draw = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
    obj(p, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${p+2} 0 R>>>>/Contents ${p+1} 0 R>>`);
    obj(p+1, `<</Length ${draw.length}>>`, draw);
    obj(p+2, `<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`, jpg);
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
  files.forEach(f => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f); a.download = f.name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  });
}
function exportAs(type) {
  const cvs = render(), base = 'De-xuat-vat-tu';
  if (type === 'pdf') return deliver([new File([makePDF(cvs)], base + '.pdf', {type: 'application/pdf'})]);
  deliver(cvs.map((cv, i) => new File([bytes(cv.toDataURL('image/png'))], `${base}${cvs.length > 1 ? '-trang-' + (i+1) : ''}.png`, {type: 'image/png'})));
}

/* ===== Màn hình "Đề xuất vật tư" trong app ===== */
const nav = document.getElementById('nav');
if (!nav) return;
document.head.insertAdjacentHTML('beforeend', `<link id="vtFont" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Tinos:ital,wght@0,400;0,700;1,400;1,700&display=swap">
<style>
#vt{max-width:1100px;margin:auto;padding:12px 12px 0;padding-bottom:calc(96px + env(safe-area-inset-bottom,0px))}
#vt .sec{margin:0 0 10px;padding:10px 12px}#vt .sec label{margin-bottom:10px}#vt textarea{resize:vertical}
#vt .row{gap:6px}#vt .q{text-align:center;padding:4px;min-width:0}#vt .u{width:76px;flex:none}
#vt .vtw{display:block;width:100%;margin:8px 0 0}#vt .mut,#vt .wa{font-size:14px;margin:0}#vt .wa{color:var(--warn)}
#vt summary{min-height:44px;display:flex;align-items:center;gap:8px;cursor:pointer;list-style:none}#vt summary::-webkit-details-marker{display:none}
#vt summary::before{content:'';width:7px;height:7px;margin:0 3px;border:solid var(--mut);border-width:0 2px 2px 0;transform:rotate(-45deg);flex:none}#vt details[open]>summary::before{transform:rotate(45deg)}
#vt .vtf{padding:0 12px}#vt .vtf details+details{border-top:1px solid var(--line)}#vt .vtf details[open]{padding-bottom:12px}
#vt .vtc{display:flex;flex-wrap:wrap;gap:6px}#vt .vtc button{min-height:44px;padding:0 12px;border:0;border-radius:10px;background:var(--chip);color:var(--pri);font-size:14px;font-weight:600;cursor:pointer}
#vt .vtk{border-top:1px solid var(--line);padding:6px 0}#vt .vtk select{flex:1;min-width:0}#vt .vtk .q{flex:none;width:56px}#vtKqT{margin:6px 0 0}
#vt .vtl{padding:0 12px}#vt .vti+.vti,#vt .vtp{border-top:1px solid var(--line)}#vt .vti,#vt .vtp{padding:5px 0}
#vt .vtn{flex:1;min-width:0;min-height:44px;padding:0;border:0;background:none;text-align:left;cursor:pointer;line-height:1.3;overflow-wrap:anywhere}
#vt .vtn span{display:block;font-size:13px;color:var(--mut)}#vt .vtn span.wa{color:var(--warn)}#vt .vti b,#vt .vtp b{font-weight:600}
#vt .vts{display:flex;flex:none;border:1px solid var(--line2);border-radius:10px;overflow:hidden}
#vt .vts button{width:40px;min-height:44px;border:0;background:var(--chip);color:var(--pri);font-size:20px;cursor:pointer}#vt .vts .q{width:46px;min-height:44px;border:0;border-radius:0}
#vt .vtm{display:grid;gap:6px;padding:6px 0 8px}#vt .vtm .row .in:not(.u){flex:1;min-width:0}#vt .vtm .btn{flex:1}
#vtView canvas{display:block;width:100%;margin-bottom:12px;box-shadow:0 2px 12px #0003}
#vtBar{position:fixed;left:0;right:0;bottom:0;z-index:8;display:flex;gap:8px;align-items:center;justify-content:center;background:var(--card);border-top:1px solid var(--line);padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px))}
#vtTong{flex:1;min-width:0;max-width:700px;padding:0;border:0;background:none;text-align:left;line-height:1.25;cursor:pointer}#vtTong b{display:block;font-size:19px;font-variant-numeric:tabular-nums;white-space:nowrap}#vtTong span{display:block;font-size:13px;color:var(--mut)}#vtTong .wa{color:var(--warn)}
#vtBar .btn{flex:none;padding:0 14px}
${Chung.haiCotCss('#vt')}
@media(min-width:800px){#vt .pv{--tr:calc(env(safe-area-inset-top,0px) + var(--th) + 12px);top:var(--tr);max-height:calc(100vh - var(--tr) - var(--bb) - 81px);overflow-y:auto}}
</style>`);

const tab = document.createElement('button');
tab.id = 'nv-vt'; tab.type = 'button'; tab.setAttribute('role', 'tab'); tab.setAttribute('aria-selected', 'false');
tab.innerHTML = '<span class="nav-icon">' + Chung.icon('hop') + '</span><span>Vật tư</span>';
nav.append(tab);

const root = document.createElement('div');
root.id = 'vt'; root.hidden = true;
root.innerHTML = `<div class="seg"><button type="button" data-tab="" class="on">Điền phiếu</button><button type="button" data-tab="view">Xem phiếu</button></div>
<main><div id="vtEdit" class="fm"></div><div id="vtView" class="pv" aria-label="Xem trước phiếu"></div></main>
<div id="vtBar"><button type="button" id="vtTong" aria-live="polite"></button><button type="button" class="btn" data-export="png" aria-label="Xuất ảnh PNG">Ảnh</button><button type="button" class="btn p" data-export="pdf" aria-label="Xuất PDF">PDF</button></div>`;
(document.getElementById('app') || nav).after(root);

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} clearTimeout(cho); cho = setTimeout(preview, 120); };
const field = (k, t, type='text') => `<label>${t}${type === 'area' ? `<textarea class="in" rows="3" data-k="${k}">${esc(S[k])}</textarea>` : `<input class="in" type="${type}" data-k="${k}" value="${esc(S[k])}">`}</label>`;
/* ----- Lập nhanh: gõ hoặc dán, app tự nhận món ----- */
let nhanh = '', kq = [], suaKq = {}, cu = null; // suaKq: chỗ người dùng sửa trên kết quả, nhớ theo dòng đã gõ; cu: danh sách trước khi thay
try { nhanh = sessionStorage.getItem('vt-nhanh') || ''; } catch (e) {}
const hoaDau = s => s.charAt(0).toUpperCase() + s.slice(1);
function docNhanh() {
  try { sessionStorage.setItem('vt-nhanh', nhanh); } catch (e) {}
  const dem = {};
  kq = N.doc(nhanh, danhMuc()).map(x => {
    const id = x.goc + '#' + (dem[x.goc] = (dem[x.goc] || 0) + 1), s = suaKq[id] || {};
    return {...x, id, nghi: x.nghi && !('chon' in s), q: s.q ?? x.q, chon: 'chon' in s ? x.goiY[s.chon] || null : x.chon};
  });
}
function monMoi(x) { // không có trong danh mục: giữ chữ đã gõ, bỏ chữ đơn vị ở đầu
  const t = x.u && x.t.toLowerCase().startsWith(x.u + ' ') ? x.t.slice(x.u.length + 1) : x.t;
  return {n: hoaDau(t), u: x.u ? hoaDau(x.u) : 'Cái'};
}
const kqTien = () => kq.reduce((a, x) => a + (x.chon ? giaCua(x.chon.n) * N.so(x.q) : 0), 0);
function kqTong() {
  const t = kqTien();
  return `Nhận được <b>${kq.length}</b> món${t ? `, tạm tính <b>${dong(t)} đ</b>` : ''}`;
}
function kqHtml() {
  if (!kq.length) return '';
  const h = kq.map((x, i) => {
    const m = monMoi(x);
    return `<div class="vtk" data-r="${i}"><div class="row"><input class="in q" data-rq inputmode="decimal" value="${esc(x.q)}" aria-label="Số lượng">
<select class="in" data-rc aria-label="Món">${x.goiY.map((g, j) => `<option value="${j}"${g === x.chon ? ' selected' : ''}>${esc(g.n)} (${esc(g.u)})</option>`).join('')}<option value="-1"${x.chon ? '' : ' selected'}>Món mới: ${esc(m.n)} (${esc(m.u)})</option></select></div>
${x.nghi ? '<div class="wa">Có món gần giống, xem lại giúp</div>' : !x.chon ? '<div class="wa">Chưa có trong danh mục</div>' : ''}${x.coSo ? '' : '<div class="wa">Chưa ghi số lượng, tạm để 1</div>'}</div>`;
  }).join('');
  return h + `<p class="mut" id="vtKqT">${kqTong()}</p>
<div class="row" style="margin-top:8px"><button type="button" class="btn p" data-thay style="flex:1">Lập mới</button><button type="button" class="btn" data-cong style="flex:1">Cộng thêm</button></div>`;
}
const veKq = () => { docNhanh(); $('vtKq').innerHTML = kqHtml(); veTong(); };
function dungKq(thay) {
  const truoc = S.items, moi = thay ? [] : clone(S.items);
  kq.forEach(x => {
    const m = x.chon || monMoi(x), k = N.khoa(m.n), co = moi.find(i => N.khoa(i.n) === k);
    if (co) { co.q = String(N.so(co.q) + N.so(x.q)); if (x.g) co.g = x.g; return; }
    const quen = [...truoc, ...DEF.items].filter(i => N.khoa(i.n) === k); // giữ tên và ghi chú vẫn ghi trên phiếu
    const ghi = quen.find(i => i.g)?.g || '';
    moi.push({n: quen[0]?.n || m.n, u: m.u, q: String(x.q), g: x.g || ghi});
  });
  cu = truoc; S.items = moi; nhanh = ''; suaKq = {}; mo = -1;
  save(); form();
  Chung.toast(thay ? 'Đã lập danh sách mới' : 'Đã cộng vào danh sách');
}
function themNhanh(ten) { // chạm tên món: thêm dòng, chạm nữa thì tăng số lượng
  const ds = nhanh.split('\n').filter(l => l.trim()), i = ds.findIndex(l => l.replace(/^\d+ /, '') === ten && /^\d+ /.test(l));
  if (i < 0) ds.push('1 ' + ten); else ds[i] = parseInt(ds[i]) + 1 + ' ' + ten;
  $('vtNhanh').value = nhanh = ds.join('\n'); veKq();
}

/* ----- Bảng giá ----- */
let giaOpen = false, moGia = -1, mo = -1; // moGia, mo: dòng đang mở để sửa (bảng giá, danh sách); -1: không dòng nào
const giaHtml = () => `<details id="vtGia"${giaOpen ? ' open' : ''}><summary><b>Bảng giá</b><span class="mut">${S.gia.length ? S.gia.length + ' món' : 'chưa nạp'}</span></summary>
<textarea class="in" id="vtDan" rows="2" aria-label="Dán bảng giá" placeholder="Dán: tên | đơn vị | đơn giá, mỗi món một dòng"></textarea>
<button type="button" class="btn vtw" data-nap style="margin-bottom:8px">Nạp hoặc cập nhật giá</button>
${S.gia.map((x, i) => `<div class="vtp" data-p="${i}"><div class="row"><button type="button" class="vtn" data-mogia aria-expanded="${i === moGia}">${esc(x.n)}</button><b>${dong(x.p)} đ</b></div>
${i === moGia ? `<div class="vtm"><input class="in" data-g="n" value="${esc(x.n)}" aria-label="Tên vật tư"><div class="row"><input class="in u" data-g="u" value="${esc(x.u)}" aria-label="Đơn vị tính"><input class="in" data-g="p" inputmode="numeric" value="${x.p ? dong(x.p) : ''}" placeholder="Đơn giá" aria-label="Đơn giá"></div><button type="button" class="btn s d" data-xoagia>Xóa khỏi bảng giá</button></div>` : ''}</div>`).join('')}
</details>`;
function napGia() {
  const ds = N.docGia($('vtDan').value);
  if (!ds.length) return Chung.toast('Chưa đọc được món nào. Mỗi dòng cần có tên và đơn giá.', {ms: 3500});
  let moi = 0;
  ds.forEach(x => {
    const co = S.gia.find(g => N.khoa(g.n) === N.khoa(x.n));
    if (co) { co.p = x.p; if (x.u) co.u = x.u; } else { S.gia.push(x); moi++; }
  });
  giaOpen = false; moGia = -1; save(); form();
  Chung.toast(`Đã nạp ${ds.length} món: ${moi} món mới, ${ds.length - moi} món cập nhật`, {ms: 3500});
}
const dongTien = it => { // dòng nhỏ dưới tên món
  const p = giaCua(it.n), u = esc(it.u);
  return S.gia.length && !p ? `<span class="wa">${u ? u + ' · ' : ''}chưa có giá</span>` : `<span>${u}${p ? ` · ${dong(p)} · <b>${dong(p * N.so(it.q))} đ</b>` : ''}</span>`;
};
const tenMon = it => esc(it.n || 'Chưa đặt tên') + dongTien(it);
function veTong() { // tổng ở thanh dưới cùng, luôn hiện
  const {t, thieu} = tongTien();
  $('vtTong').innerHTML = !S.gia.length ? `<b>${S.items.length} món</b><span class="wa">Chưa có giá, chạm để nạp</span>`
    : `<b>${dong(t)} đ</b>` + (kq.length ? `<span>Đang lập ${kq.length} món: ${dong(kqTien())} đ</span>` : `<span${thieu ? ' class="wa"' : ''}>Tổng ${S.items.length} món${thieu ? `, ${thieu} chưa có giá` : ''}</span>`);
}
function veTien() { // cập nhật tiền mà không vẽ lại ô đang gõ
  root.querySelectorAll('.vti').forEach(r => { r.querySelector('.vtn').innerHTML = tenMon(S.items[r.dataset.i]); });
  root.querySelectorAll('.vtp').forEach(r => { const x = S.gia[r.dataset.p]; r.querySelector('.vtn').textContent = x.n; r.querySelector('b').textContent = dong(x.p) + ' đ'; });
  veTong();
}

let infoOpen = false, chonOpen = false;
function form() {
  $('vtEdit').innerHTML = `<div class="sec"><textarea class="in" id="vtNhanh" rows="2" aria-label="Lập nhanh" placeholder="Lập nhanh: 15 nước tẩy, 5 chổi cỏ, lau kính 2 can">${esc(nhanh)}</textarea>
  <details id="vtChon"${chonOpen ? ' open' : ''}><summary class="mut">Chọn từ danh mục</summary><div class="vtc">${danhMuc().map((x, i) => `<button type="button" data-chon="${i}">${esc(x.n)}</button>`).join('')}</div></details>
  <div id="vtKq"></div>${cu ? '<button type="button" class="btn vtw" data-hoan>Hoàn tác, lấy lại danh sách trước</button>' : ''}</div>
  <div class="sec vtf">${giaHtml()}<details id="vtInfo"${infoOpen ? ' open' : ''}><summary><b>Thông tin phiếu</b></summary>${field('title','Tiêu đề')}${field('to','Kính gửi (mỗi dòng một nơi nhận)','area')}${field('name','Người đề xuất')}${field('role','Chức vụ')}${field('staff','Số nhân viên','number')}${field('phone','SĐT người nhận hàng','tel')}${field('content','Nội dung','area')}${field('closing','Lời kết','area')}${field('date','Ngày lập (để trống để ghi tay)','date')}
  <label><input type="checkbox" data-k="sign" ${S.sign ? 'checked' : ''}> Chèn chữ ký người lập biểu</label></details></div>
  <datalist id="vtDm">${danhMuc().map(x => `<option value="${esc(x.n)}">`).join('')}</datalist>
  <div class="sec vtl">${S.items.map((it, i) => `<div class="vti" data-i="${i}"><div class="row"><button type="button" class="vtn" data-mo aria-expanded="${i === mo}"></button>
  <div class="vts"><button type="button" data-step="-1" aria-label="Giảm">−</button><input class="in q" data-f="q" inputmode="decimal" value="${esc(it.q)}" aria-label="Số lượng"><button type="button" data-step="1" aria-label="Tăng">+</button></div></div>
  ${i === mo ? `<div class="vtm"><input class="in" data-f="n" value="${esc(it.n)}" placeholder="Tên vật tư" aria-label="Tên vật tư" list="vtDm" autocomplete="off"><div class="row"><input class="in u" data-f="u" value="${esc(it.u)}" aria-label="Đơn vị tính" placeholder="ĐVT"><input class="in" data-f="g" value="${esc(it.g)}" placeholder="Ghi chú" aria-label="Ghi chú"></div><div class="row"><button type="button" class="btn s" data-up>Chuyển lên</button><button type="button" class="btn s d" data-del>Xóa</button></div></div>` : ''}</div>`).join('')}</div>
  <div class="row"><button type="button" class="btn" data-add style="flex:1">Thêm món</button><button type="button" class="btn d" data-reset style="flex:1">Mẫu gốc</button></div>`;
  $('vtGia').ontoggle = e => giaOpen = e.target.open;
  $('vtInfo').ontoggle = e => infoOpen = e.target.open;
  $('vtChon').ontoggle = e => chonOpen = e.target.open;
  veKq(); veTien();
}
let cho; // chờ ngừng gõ một chút rồi mới vẽ lại
const preview = () => { clearTimeout(cho); $('vtView').replaceChildren(...render()); };

root.addEventListener('input', e => {
  const el = e.target, k = el.dataset.k;
  if (el.id === 'vtDan') return;
  if (el.id === 'vtNhanh') { nhanh = el.value; veKq(); return; }
  const kr = kq[el.closest('.vtk')?.dataset.r];
  if (kr) {
    const s = suaKq[kr.id] = suaKq[kr.id] || {};
    if ('rq' in el.dataset) { kr.q = s.q = el.value; $('vtKqT').innerHTML = kqTong(); veTong(); return; }
    s.chon = Number(el.value); veKq(); return;
  }
  if (el.dataset.g) {
    const g = S.gia[el.closest('.vtp').dataset.p], v = el.dataset.g;
    g[v] = v === 'p' ? N.tien(el.value) : el.value;
  } else if (k) S[k] = el.type === 'checkbox' ? el.checked : el.value;
  else if (el.dataset.f) S.items[el.closest('.vti').dataset.i][el.dataset.f] = el.value;
  if (el.dataset.f === 'n') { // chọn đúng tên trong danh mục thì điền luôn đơn vị
    const it = S.items[el.closest('.vti').dataset.i], m = danhMuc().find(x => x.n === el.value);
    if (m) el.closest('.vti').querySelector('.u').value = it.u = m.u;
  }
  veTien();
  save();
});
/* iPhone: bàn phím che đáy màn hình, nâng thanh tổng tiền lên trên bàn phím */
const vv = window.visualViewport;
function nangThanh() {
  const thanh = $('vtBar'), che = innerHeight - vv.height - vv.offsetTop;
  thanh.style.transform = '';
  if (root.hidden || vv.scale > 1.01 || che < 120) return;
  const them = thanh.getBoundingClientRect().bottom - (vv.offsetTop + vv.height);
  if (them > 0) thanh.style.transform = `translateY(${-them}px)`;
}
if (vv) ['resize', 'scroll'].forEach(t => vv.addEventListener(t, nangThanh));
root.addEventListener('change', e => {
  if (e.target.dataset.g === 'p') e.target.value = N.tien(e.target.value) ? dong(N.tien(e.target.value)) : '';
});
let armed;
root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset, i = Number(b.closest('.vti')?.dataset.i);
  if (b.id === 'vtTong') { // chưa có giá thì mở chỗ nạp giá
    if (S.gia.length) return;
    Chung.chuyenXem(root, ''); giaOpen = $('vtGia').open = true; $('vtGia').scrollIntoView({block: 'center'}); return;
  }
  if (d.mo !== undefined) { mo = mo === i ? -1 : i; return form(); }
  if (d.mogia !== undefined) { const g = Number(b.closest('.vtp').dataset.p); moGia = moGia === g ? -1 : g; return form(); }
  if ('tab' in d) { Chung.chuyenXem(root, d.tab); scrollTo(0, 0); return; }
  if (d.export) return exportAs(d.export);
  if (d.chon) return themNhanh(danhMuc()[d.chon].n);
  if (d.thay !== undefined || d.cong !== undefined) return dungKq(d.thay !== undefined);
  if (d.nap !== undefined) return napGia();
  if (d.hoan !== undefined) { S.items = cu; cu = null; mo = -1; save(); return form(); }
  if ((d.del !== undefined || d.xoagia !== undefined || d.reset !== undefined) && armed !== b) {
    armed = b; const old = b.textContent; b.textContent = d.reset !== undefined ? 'Bấm lần nữa' : 'Xóa?';
    setTimeout(() => { b.textContent = old; if (armed === b) armed = null; }, 2500); return;
  }
  if (d.step) { b.parentNode.querySelector('.q').value = S.items[i].q = String(Math.max(0, (parseFloat(String(S.items[i].q).replace(',','.')) || 0) + Number(d.step))); veTien(); return save(); }
  if (d.up !== undefined && i > 0) { [S.items[i-1], S.items[i]] = [S.items[i], S.items[i-1]]; mo = i - 1; }
  else if (d.del !== undefined) { S.items.splice(i, 1); mo = -1; }
  else if (d.xoagia !== undefined) { S.gia.splice(b.closest('.vtp').dataset.p, 1); moGia = -1; }
  else if (d.add !== undefined) mo = S.items.push({n:'', u:'Cái', q:'1', g:''}) - 1;
  else if (d.reset !== undefined) mo = -1, S = {...clone(DEF), gia: S.gia}; // giữ bảng giá
  else return;
  save(); form();
  if (d.add !== undefined) root.querySelector('[data-f="n"]').focus();
});

/* ===== Chuyển màn hình ===== */
const OTHERS = ['app','hr','cd','tk','ed','st','pop','hrEd','hrPs','lich','ns','luong','ld'];
let hiddenByMe = [], prevTab = null;
function show() {
  if (!root.hidden) return;
  window.ThoiVu?.hide();
  prevTab = nav.querySelector('[role=tab][aria-selected="true"]');
  hiddenByMe = OTHERS.map($).filter(el => el && !el.hidden);
  hiddenByMe.forEach(el => el.hidden = true);
  nav.querySelectorAll('[role=tab]').forEach(b => b.setAttribute('aria-selected', String(b === tab)));
  root.hidden = false;
  form();
  preview();
  scrollTo(0, 0);
}
/* Trả lại màn hình cũ, sau đó tabs.js chuyển tiếp như bình thường */
function hide() {
  if (root.hidden) return;
  root.hidden = true;
  hiddenByMe.forEach(el => el.hidden = false);
  tab.setAttribute('aria-selected', 'false');
  prevTab?.setAttribute('aria-selected', 'true');
}
nav.addEventListener('click', e => {
  const b = e.target.closest('[role=tab]');
  if (!b) return;
  if (b !== tab) return hide();
  e.stopPropagation();
  nav.classList.remove('open');
  $('menuBtn')?.setAttribute('aria-expanded', 'false');
  setTimeout(show);
}, true);
window.VatTu = {show, hide};

const redraw = () => { if (!root.hidden) preview(); };
logo.onload = sign.onload = redraw;
$('vtFont').onload = () => Promise.all(['', 'bold', 'italic', 'bold italic'].map(s => document.fonts.load(`${s} 40px Tinos`, 'Đề xuất'))).then(redraw);
})();
