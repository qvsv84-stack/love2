/* Phần "thông minh" của Vật tư: hiểu dòng gõ tay hoặc dán từ Excel, tìm món gần đúng trong danh mục.
   Chỉ tính toán, không đụng giao diện hay localStorage. Nạp trước vattu.js.
   Repo và file JS này ai cũng xem được: không ghi đơn giá vào đây, đơn giá nằm trong dữ liệu đã đăng nhập. */
window.VatTuNhanh = (() => {
'use strict';
const boDau = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const tachChu = s => String(s ?? '').toLowerCase().normalize('NFC').replace(/(\d),(\d)/g, '$1.$2').match(/\d+(?:\.\d+)?|\p{L}+/gu) || [];
const chuan = s => tachChu(s).map(boDau).join(' ');
/* cùng một món nhưng phiếu và bảng giá gọi khác tên */
const TEN_KHAC = [['Bình xịt thơm loại lớn', 'sumo 400ml']];
const khoa = s => { const k = chuan(s), x = TEN_KHAC.find(t => chuan(t[0]) === k); return x ? chuan(x[1]) : k; };

const DVT = 'chai can cây cái túi bộ đôi hộp cuộn thùng gói bịch bình lọ xô kg lít cặp tấm chiếc miếng'.split(' ');
const DVT_KEY = new Set(DVT.map(boDau));
const CHU_SO = {'một':1,'hai':2,'ba':3,'bốn':4,'năm':5,'sáu':6,'bảy':7,'tám':8,'chín':9,'mười':10};
const SO = '\\d+(?:[.,]\\d+)?', CO = '(?:cm|mm|m|kg|g|ml|l|lít|lit)(?![\\p{L}\\d])'; // CO: số đứng trước là kích cỡ, không phải số lượng
const so = s => parseFloat(String(s ?? '').replace(',', '.')) || 0;
const laSo = s => /^\d[\d.,\s]*(?:đ|vnđ|vnd)?$/i.test(s);
const tien = s => Number(String(s ?? '').replace(/[.,]\d{1,2}(?=\D*$)/, '').replace(/\D/g, '')) || 0;
const oBang = l => l.split(/[\t|]/).map(x => x.trim());

/* ===== Bảng giá dán từ Excel: Tên | ĐVT | (Số lượng) | Đơn giá | (Thành tiền) ===== */
function docGia(text) {
  const ds = [];
  String(text).split('\n').forEach(l => {
    let o = oBang(l).filter(Boolean);
    if (o.length > 2 && /^\d+$/.test(o[0]) && !laSo(o[1])) o = o.slice(1); // bỏ cột STT
    if (o.length < 2 || laSo(o[0]) || /^tong( cong)?$/.test(chuan(o[0]))) return;
    const n = o.slice(1).filter(laSo), p = tien(n.length > 1 ? n[1] : n[0]);
    if (p) ds.push({n: o[0], u: laSo(o[1]) ? '' : o[1], p});
  });
  return ds;
}

/* ===== Tách nội dung gõ thành từng món ===== */
function tachMon(text) {
  const out = [];
  String(text).normalize('NFC').split('\n').forEach(l => {
    if (/[\t|]/.test(l)) { out.push(l); return; }
    l.replace(/(\d),(\d)(?!\d)/g, '$1\u0001$2').split(/[;,]|\s+và\s+(?=\d)/).forEach(x => {
      x = x.replace(/\u0001/g, ',').trim().replace(/^[-*•+]\s*/, '').replace(/^\d+[.)]\s+/, '');
      /* "15 nước tẩy 5 chổi cỏ": đọc liền một hơi, không có dấu phẩy */
      const cat = new RegExp(`\\s+(?=${SO}\\s+(?!${CO})\\p{L})`, 'iu');
      out.push(...(new RegExp(`^${SO}\\s*(?!${CO})\\p{L}`, 'iu').test(x) ? x.split(cat) : [x]));
    });
  });
  return out.map(x => x.trim()).filter(x => /\p{L}/u.test(x));
}
function docMon(goc) {
  let t = goc, g = '', q = 0, u = '';
  if (/[\t|]/.test(t)) {
    let o = oBang(t).filter(Boolean);
    const conSo = o.slice(1).some(laSo);
    if (laSo(o[0])) { if (!conSo) q = so(o[0]); o = o.slice(1); }
    const sl = o.slice(1).find(laSo);
    return {t: o[0] || '', u: o[1] && !laSo(o[1]) ? o[1] : '', q: q || so(sl) || 1, g, coSo: !!(q || sl)};
  }
  t = t.replace(/\s*\(([^)]*)\)\s*$/, (_, x) => { g = x.trim(); return ''; });
  let m = t.match(new RegExp(`^(${SO})\\s*(?!${CO})(?:x\\s+)?(.*\\p{L}.*)$`, 'iu'));
  if (m) { q = so(m[1]); t = m[2]; }
  else if ((m = t.match(/^(\p{L}+)\s+(\p{L}+)\s/u)) && CHU_SO[m[1].toLowerCase()] && DVT_KEY.has(boDau(m[2]))) {
    q = CHU_SO[m[1].toLowerCase()]; t = t.slice(m[1].length).trim();
  } else if ((m = t.match(new RegExp(`^(.*\\p{L}.*?)(?:\\s*[:=×-]\\s*|\\s+x?\\s*)(${SO})\\s*(\\p{L}+)?$`, 'iu'))) && (!m[3] || DVT_KEY.has(boDau(m[3])) && !new RegExp(`^${CO}`, 'iu').test(m[3]))) {
    q = so(m[2]); u = m[3] || ''; t = m[1].replace(/\s+(sl|số lượng)$/i, '');
    return {t: t.trim(), u, q: q || 1, g, coSo: true, soCuoi: u ? '' : m[2]};
  }
  const dau = t.split(/\s+/)[0];
  if (q && DVT_KEY.has(boDau(dau))) u = dau.toLowerCase();
  return {t: t.trim(), u, q: q || 1, g, coSo: !!q};
}

/* ===== Tìm món gần đúng ===== */
function lech1(a, b) { // sai tối đa một chữ cái
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}
function giongChu(a, b) {
  const x = boDau(a), y = boDau(b);
  if (x === y) return a === b ? 1 : a === x ? .95 : .6; // gõ không dấu vẫn nhận; gõ có dấu mà khác dấu thì kém hơn
  if (/\d/.test(x + y)) return 0;
  if (x.length > 1 && y.startsWith(x)) return .75;
  return x.length > 3 && y.length > 3 && lech1(x, y) ? .7 : 0;
}
function tim(chu, dvt, danhMuc) {
  const hoi = tachChu(chu), dv = boDau(dvt), k0 = khoa(chu);
  if (!hoi.length) return [];
  const mon = danhMuc.map(m => {
    const k = khoa(m.n), ten = [m.n, ...TEN_KHAC.filter(t => chuan(t[1]) === k).map(t => t[0])];
    return {m, k, tu: tachChu(ten.join(' '))};
  });
  /* chữ càng hiếm trong danh mục thì càng quan trọng: "kính" hơn "cây" */
  const nang = hoi.map(h => Math.log(1 + mon.length / (1 + mon.filter(x => x.tu.some(t => giongChu(h, t) >= .7)).length)));
  return mon.map(x => {
    let duoc = 0, tong = 0;
    hoi.forEach((h, i) => {
      const d = Math.max(...x.tu.map(t => giongChu(h, t)));
      if (!d && i === 0 && dv && boDau(h) === dv) return; // chữ đơn vị, không phải tên món
      duoc += d * nang[i]; tong += nang[i];
    });
    const phu = x.tu.filter(t => hoi.some(h => giongChu(h, t) >= .7)).length / x.tu.length;
    return {m: x.m, khop: x.k === k0, d: x.k === k0 ? 2 : (tong ? duoc / tong : 0) + (dv && boDau(x.m.u) === dv ? .15 : 0) + phu * .05};
  }).filter(x => x.d >= .6).sort((a, b) => b.d - a.d);
}
/* Trả về từng món: chon = món trong danh mục (null: món mới), goiY = các món gần giống, nghi = cần người dùng xem lại */
function doc(text, danhMuc) {
  return tachMon(text).map(goc => {
    const r = docMon(goc);
    let ds = tim(r.t, r.u, danhMuc);
    if (r.soCuoi) { // "cây lau nhà 60": 60 là cỡ, không phải số lượng
      const co = tim(r.t + ' ' + r.soCuoi, '', danhMuc);
      if (co[0] && tachChu(co[0].m.n).includes(r.soCuoi.replace(',', '.'))) { ds = co; r.q = 1; r.coSo = false; }
    }
    const nghi = !!ds[0] && !ds[0].khop && (ds[0].d < .75 || !!ds[1] && ds[0].d - ds[1].d < .08);
    return {goc, t: r.t, u: r.u, q: r.q, g: r.g, coSo: r.coSo, chon: ds[0]?.m || null, goiY: ds.slice(0, 5).map(x => x.m), nghi};
  });
}
return {doc, docGia, khoa, so, tien};
})();
