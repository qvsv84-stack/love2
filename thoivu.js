/* =====================================================================
 *  thoivu.js — LÝ LỊCH TRÍCH NGANG NHÂN VIÊN THỜI VỤ (v2: Lưu / Xem lại / Tạo mới)
 * ===================================================================== */
(function () {
  'use strict';

  if (window.__TV_APP__) return;
  window.__TV_APP__ = true;

  /* ------------------------------------------------------------------
   *  HẰNG SỐ
   * ------------------------------------------------------------------ */
  var STORAGE_KEY    = 'tv_lylich_v1';   // auto-save form hiện tại
  var SAVED_KEY      = 'tv_saved_v1';    // danh sách bản đã lưu
  var CURRENT_ID_KEY = 'tv_current_id_v1'; // id bản đang mở (nếu có)

  var A4_W_PX = 794;
  var A4_H_PX = 1123;
  var CDN_H2P = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
  var CDN_H2C = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';

  var BANK_LIST = [
    'Vietcombank', 'VietinBank', 'BIDV', 'Agribank', 'Techcombank', 'MB Bank',
    'ACB', 'Sacombank', 'TPBank', 'VPBank', 'SHB', 'HDBank', 'SeABank',
    'Eximbank', 'OCB', 'MSB', 'LPBank (LienVietPostBank)', 'VIB', 'SCB',
    'Bac A Bank', 'Nam A Bank', 'PVcomBank', 'Kienlongbank', 'NCB', 'ABBank',
    'VietABank', 'BaoViet Bank', 'Saigonbank', 'Viet Capital Bank', 'CBBank',
    'Oceanbank', 'GPBank', 'Public Bank'
  ];

  var NOI_CAP_LIST = [
    'Cục Cảnh sát QLHC về TTXH - Bộ Công an',
    'Công an TP. Hà Nội', 'Công an TP. Hồ Chí Minh',
    'Công an tỉnh / thành phố', 'Công an quận / huyện'
  ];

  var PLACEHOLDER = '…………………………';

  /* ------------------------------------------------------------------
   *  TIỆN ÍCH
   * ------------------------------------------------------------------ */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function fmtDate(iso) {
    if (!iso) return '';
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m) return iso;
    return m[3] + '/' + m[2] + '/' + m[1];
  }
  function fmtMoney(v) {
    var n = String(v == null ? '' : v).replace(/\D/g, '');
    if (!n) return '';
    return Number(n).toLocaleString('vi-VN');
  }
  function digitsOnly(v, max) {
    var s = String(v == null ? '' : v).replace(/\D/g, '');
    return max ? s.slice(0, max) : s;
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function slug(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/gi, 'd').replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '').toLowerCase();
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function uid() {
    return 'rec_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[data-tv-src="' + src + '"]');
      if (existing) {
        if (existing.dataset.loaded === '1') return resolve();
        existing.addEventListener('load', function () { resolve(); });
        existing.addEventListener('error', function () { reject(new Error('Không tải được thư viện: ' + src)); });
        return;
      }
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.setAttribute('data-tv-src', src);
      s.onload = function () { s.dataset.loaded = '1'; resolve(); };
      s.onerror = function () { reject(new Error('Không tải được thư viện: ' + src)); };
      document.head.appendChild(s);
    });
  }

  function compressImageFile(file, maxDim, cb) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var w = img.width || 1, h = img.height || 1;
        var ratio = Math.min(1, maxDim / Math.max(w, h));
        var cw = Math.max(1, Math.round(w * ratio));
        var ch = Math.max(1, Math.round(h * ratio));
        var canvas = document.createElement('canvas');
        canvas.width = cw; canvas.height = ch;
        var ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, cw, ch);
        try { cb(canvas.toDataURL('image/png')); } catch (e) { cb(ev.target.result); }
      };
      img.onerror = function () { cb(''); };
      img.src = ev.target.result;
    };
    reader.onerror = function () { cb(''); };
    reader.readAsDataURL(file);
  }

  /* ------------------------------------------------------------------
   *  STATE
   * ------------------------------------------------------------------ */
  var KEYS = [
    'logo',
    'ngayLap', 'congTrinh', 'nguoiTD', 'sdtTD',
    'hoTen', 'ngaySinh', 'sdt', 'cccd', 'ngayCap', 'noiCap',
    'diaChi', 'ngayVao', 'lyDo',
    'mucLuong', 'gioLam', 'soNgay',
    'thoiGianTT', 'stk', 'nganHang', 'stkUQ', 'tenTK', 'nganHangUQ', 'sdtUQ',
    'sigTD', 'sigNV'
  ];

  var state = {};
  KEYS.forEach(function (k) { state[k] = ''; });

  /* ID bản đã lưu đang được mở (null = đang nhập bản mới chưa lưu) */
  var currentLoadedId = null;

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem(CURRENT_ID_KEY, currentLoadedId || '');
    } catch (e) {}
  }

  function restore() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var obj = JSON.parse(raw);
        KEYS.forEach(function (k) { if (typeof obj[k] === 'string') state[k] = obj[k]; });
      }
      var savedId = localStorage.getItem(CURRENT_ID_KEY);
      if (savedId) {
        var exists = loadSavedList().some(function (r) { return r.id === savedId; });
        currentLoadedId = exists ? savedId : null;
      }
    } catch (e) {}
  }

  /* ------------------------------------------------------------------
   *  QUẢN LÝ BẢN ĐÃ LƯU
   * ------------------------------------------------------------------ */
  function loadSavedList() {
    try {
      var raw = localStorage.getItem(SAVED_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveSavedList(list) {
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(list)); }
    catch (e) { toast('Không lưu được: bộ nhớ đầy', 'err'); }
  }

  function snapshotState() {
    var copy = {};
    KEYS.forEach(function (k) { copy[k] = state[k] || ''; });
    return copy;
  }

  /* Tên duy nhất: base, base (2), base (3)… */
  function generateUniqueName(baseName, list, excludeId) {
    var base = String(baseName || '').trim() || 'Nhân viên';
    var existing = list
      .filter(function (r) { return r.id !== excludeId; })
      .map(function (r) { return r.name; });
    if (existing.indexOf(base) === -1) return base;
    var n = 2;
    while (existing.indexOf(base + ' (' + n + ')') !== -1) n++;
    return base + ' (' + n + ')';
  }

  function saveNewRecord() {
    var list = loadSavedList();
    var name = generateUniqueName(state.hoTen, list, null);
    var rec = {
      id: uid(),
      name: name,
      savedAt: new Date().toISOString(),
      data: snapshotState()
    };
    list.push(rec);
    saveSavedList(list);
    currentLoadedId = rec.id;
    updateLoadedBanner();
    renderSavedList();
    toast('💾 Đã lưu: ' + name, 'ok');
  }

  function overwriteCurrent() {
    var list = loadSavedList();
    var rec = list.find(function (r) { return r.id === currentLoadedId; });
    if (!rec) { saveNewRecord(); return; }

    rec.data = snapshotState();
    rec.savedAt = new Date().toISOString();

    // Đổi tên nếu họ tên thay đổi
    var newBase = String(state.hoTen || '').trim() || 'Nhân viên';
    if (newBase !== rec.name) {
      rec.name = generateUniqueName(newBase, list, rec.id);
    }

    saveSavedList(list);
    updateLoadedBanner();
    renderSavedList();
    toast('💾 Đã lưu đè: ' + rec.name, 'ok');
  }

  function loadRecord(id) {
    var list = loadSavedList();
    var rec = list.find(function (r) { return r.id === id; });
    if (!rec) { toast('Không tìm thấy bản lưu', 'err'); return; }
    KEYS.forEach(function (k) {
      state[k] = (rec.data && typeof rec.data[k] === 'string') ? rec.data[k] : '';
    });
    currentLoadedId = rec.id;
    applyStateToForm();
    renderPage();
    updateLoadedBanner();
    save();
    switchTab('form');
    toast('📂 Đã mở: ' + rec.name, 'ok');
  }

  function deleteRecord(id) {
    if (!confirm('Xóa bản đã lưu này? Thao tác không thể hoàn tác.')) return;
    var list = loadSavedList().filter(function (r) { return r.id !== id; });
    saveSavedList(list);
    if (currentLoadedId === id) {
      currentLoadedId = null;
      updateLoadedBanner();
    }
    renderSavedList();
    toast('🗑 Đã xóa', 'ok');
  }

  function updateLoadedBanner() {
    var banner = document.getElementById('tvLoadedBanner');
    var nameEl = document.getElementById('tvLoadedName');
    if (!banner) return;
    if (!currentLoadedId) { banner.hidden = true; return; }
    var rec = loadSavedList().find(function (r) { return r.id === currentLoadedId; });
    if (!rec) { banner.hidden = true; currentLoadedId = null; return; }
    if (nameEl) nameEl.textContent = rec.name;
    banner.hidden = false;
  }

  function renderSavedList() {
    var container = document.getElementById('tvSavedList');
    if (!container) return;
    var list = loadSavedList();
    if (list.length === 0) {
      container.innerHTML =
        '<div class="tv-empty">📭 Chưa có bản lưu nào.<br>Nhập liệu rồi bấm <b>💾 Lưu</b> để tạo bản đầu tiên.</div>';
      return;
    }
    list.sort(function (a, b) {
      return String(b.savedAt || '').localeCompare(String(a.savedAt || ''));
    });
    var html = '';
    list.forEach(function (rec) {
      var isActive = currentLoadedId === rec.id;
      var dateStr = '';
      if (rec.savedAt) {
        var d = new Date(rec.savedAt);
        if (!isNaN(d)) {
          dateStr = pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear()
                  + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
        }
      }
      var hoTen = (rec.data && rec.data.hoTen) || '';
      html +=
        '<div class="tv-saved-item' + (isActive ? ' is-active' : '') + '" data-id="' + escapeHtml(rec.id) + '">'
        + '<div class="tv-saved-info">'
        +   '<div class="tv-saved-name">' + (isActive ? '● ' : '') + escapeHtml(rec.name) + '</div>'
        +   '<div class="tv-saved-meta">'
        +     (hoTen && hoTen !== rec.name ? 'NV: ' + escapeHtml(hoTen) + ' · ' : '')
        +     escapeHtml(dateStr)
        +   '</div>'
        + '</div>'
        + '<div class="tv-saved-actions">'
        +   '<button class="tv-saved-btn tv-saved-btn--open" data-action="open" type="button">📂 Mở</button>'
        +   '<button class="tv-saved-btn tv-saved-btn--del" data-action="delete" type="button" title="Xóa">🗑</button>'
        + '</div>'
        + '</div>';
    });
    container.innerHTML = html;
  }

  /* ------------------------------------------------------------------
   *  CSS
   * ------------------------------------------------------------------ */
  var CSS = `
#tvApp, #tvApp * { box-sizing: border-box; }
#tvApp {
  --tv-primary: #1d4ed8;
  --tv-primary-soft: rgba(37, 99, 235, .12);
  --tv-bg: #eef2f7;
  --tv-card: #ffffff;
  --tv-line: #dbe3ec;
  --tv-text: #0f172a;
  --tv-muted: #64748b;
  --tv-err: #dc2626;
  --tv-ok: #059669;
  --tv-radius: 12px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  color: var(--tv-text);
  background: var(--tv-bg);
  min-height: 100vh;
  padding-bottom: 92px;
  -webkit-text-size-adjust: 100%;
  -webkit-tap-highlight-color: transparent;
}

#tvApp .tv-topbar {
  position: sticky; top: 0; z-index: 40;
  background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%);
  color: #fff;
  padding: 12px 14px calc(12px + env(safe-area-inset-top));
  box-shadow: 0 2px 14px rgba(15, 23, 42, .18);
}
#tvApp .tv-topbar-inner {
  max-width: 880px; margin: 0 auto;
  display: flex; align-items: center; gap: 10px;
}
#tvApp .tv-brand { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
#tvApp .tv-logo {
  width: 36px; height: 36px; flex: 0 0 36px;
  border-radius: 10px; background: rgba(255,255,255,.18);
  display: grid; place-items: center; font-size: 18px;
}
#tvApp .tv-brand-text { min-width: 0; }
#tvApp .tv-brand-title {
  font-size: 14.5px; font-weight: 700; line-height: 1.2;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
#tvApp .tv-brand-sub { font-size: 11.5px; opacity: .82; margin-top: 2px; }
#tvApp .tv-icon-btn {
  width: 38px; height: 38px; border-radius: 10px; border: 0;
  background: rgba(255,255,255,.16); color: #fff; font-size: 17px;
  display: grid; place-items: center; cursor: pointer;
  transition: background .15s;
}

#tvApp .tv-tabs {
  position: sticky; top: 60px; z-index: 39;
  display: flex; gap: 6px;
  background: rgba(238, 242, 247, .94);
  backdrop-filter: blur(10px);
  padding: 10px 14px;
  border-bottom: 1px solid var(--tv-line);
}
#tvApp .tv-tabs-inner { max-width: 880px; margin: 0 auto; width: 100%; display: flex; gap: 6px; }
#tvApp .tv-tab {
  flex: 1; border: 0; cursor: pointer;
  padding: 11px 8px; border-radius: 10px;
  font-size: 14px; font-weight: 600;
  background: transparent; color: var(--tv-muted);
  transition: all .15s;
  display: flex; align-items: center; justify-content: center; gap: 6px;
  font-family: inherit;
}
#tvApp .tv-tab.is-active { background: #fff; color: var(--tv-primary); box-shadow: 0 1px 6px rgba(15,23,42,.08); }

#tvApp .tv-body { max-width: 880px; margin: 0 auto; padding: 14px; }
#tvApp .tv-panel { display: none; }
#tvApp .tv-panel.is-active { display: block; }

#tvApp .tv-sec {
  background: var(--tv-card);
  border: 1px solid var(--tv-line);
  border-radius: var(--tv-radius);
  padding: 14px;
  margin-bottom: 12px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, .05);
}
#tvApp .tv-sec-title {
  margin: 0 0 12px;
  font-size: 14px; font-weight: 700;
  color: var(--tv-primary);
  display: flex; align-items: center; gap: 8px;
}
#tvApp .tv-sec-title::before {
  content: ''; width: 4px; height: 16px; border-radius: 2px;
  background: linear-gradient(180deg, #2563eb, #60a5fa);
}

#tvApp .tv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
#tvApp .tv-f { min-width: 0; }
#tvApp .tv-span2 { grid-column: 1 / -1; }
@media (max-width: 560px) {
  #tvApp .tv-grid { grid-template-columns: 1fr; }
  #tvApp .tv-span2 { grid-column: auto; }
}

#tvApp .tv-label {
  display: block; font-size: 12.5px; font-weight: 600;
  color: #334155; margin-bottom: 6px; line-height: 1.3;
}
#tvApp .tv-label .tv-req { color: var(--tv-err); }
#tvApp .tv-input, #tvApp .tv-textarea, #tvApp .tv-select {
  width: 100%;
  font-size: 16px;
  font-family: inherit;
  color: var(--tv-text);
  background: #fff;
  border: 1px solid var(--tv-line);
  border-radius: 10px;
  padding: 12px 14px;
  line-height: 1.35;
  transition: border-color .15s, box-shadow .15s, background .15s;
  -webkit-appearance: none;
  appearance: none;
}
#tvApp input[type="file"].tv-input { padding: 9px 10px; font-size: 14px; }
#tvApp .tv-textarea { resize: vertical; min-height: 78px; }
#tvApp .tv-select {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: right 12px center;
  padding-right: 36px;
}
#tvApp .tv-input:focus, #tvApp .tv-textarea:focus, #tvApp .tv-select:focus {
  outline: none;
  border-color: var(--tv-primary);
  box-shadow: 0 0 0 3px var(--tv-primary-soft);
  background: #fbfdff;
}
#tvApp .tv-input.is-error, #tvApp .tv-textarea.is-error {
  border-color: var(--tv-err);
  box-shadow: 0 0 0 3px rgba(220, 38, 38, .1);
}
#tvApp .tv-hint { font-size: 11.5px; color: var(--tv-muted); margin-top: 5px; line-height: 1.35; }
#tvApp .tv-hint.is-error { color: var(--tv-err); }
#tvApp .tv-suffix { position: relative; }
#tvApp .tv-suffix .tv-suffix-text {
  position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
  font-size: 13px; color: var(--tv-muted); pointer-events: none;
}
#tvApp .tv-suffix .tv-input { padding-right: 56px; }

#tvApp .tv-logo-upload { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
#tvApp .tv-logo-upload .tv-input { flex: 1; min-width: 180px; }
#tvApp .tv-logo-thumb {
  margin-top: 8px; background: #fff; border: 1px solid var(--tv-line);
  border-radius: 10px; padding: 10px;
  display: flex; align-items: center; justify-content: center; min-height: 84px;
}
#tvApp .tv-logo-thumb[hidden] { display: none !important; }
#tvApp .tv-logo-thumb img { max-height: 76px; max-width: 100%; width: auto; height: auto; object-fit: contain; display: block; }

#tvApp .tv-sig-form-item { display: flex; flex-direction: column; }
#tvApp .tv-sig-thumb {
  margin-top: 8px; background: #fff; border: 1px solid var(--tv-line);
  border-radius: 8px; padding: 6px;
  display: flex; align-items: center; justify-content: center; min-height: 56px;
}
#tvApp .tv-sig-thumb img { max-height: 48px; max-width: 100%; height: auto; display: block; }

#tvApp .tv-preview-scroll { overflow: hidden; padding: 4px; display: flex; justify-content: center; }
#tvApp .tv-page-wrap {
  flex: 0 0 auto; transform-origin: top left;
  background: #fff; border-radius: 2px;
  box-shadow: 0 6px 30px rgba(15, 23, 42, .16); overflow: hidden;
}
#tvApp .tv-page-note { text-align: center; font-size: 11.5px; color: var(--tv-muted); margin: 10px 0 0; line-height: 1.4; }

#tvApp .tv-page {
  width: 210mm; min-height: 297mm;
  padding: 20mm 15mm 20mm 30mm;
  background: #ffffff; color: #000000;
  font-family: "Times New Roman", Times, serif;
  font-size: 13pt; line-height: 1.42;
  text-align: justify;
  -webkit-font-smoothing: antialiased;
  transform-origin: top left; will-change: transform;
}
#tvApp .tv-pg-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
#tvApp .tv-logo-box {
  flex: 0 0 35mm; max-width: 35mm;
  display: flex; align-items: flex-start; justify-content: flex-start; padding-top: 1mm;
}
#tvApp .tv-logo-box[hidden] { display: none !important; }
#tvApp .tv-logo-box img { max-width: 33mm; max-height: 27mm; width: auto; height: auto; object-fit: contain; display: block; }
#tvApp .tv-head-main { flex: 1; min-width: 0; text-align: center; }
#tvApp .tv-pg-head.has-logo .tv-head-main { padding-right: 5mm; }
#tvApp .tv-qh { font-size: 13pt; font-weight: bold; letter-spacing: .4px; line-height: 1.3; }
#tvApp .tv-qh2 { font-size: 13.5pt; font-weight: bold; letter-spacing: .4px; margin-top: 2px; line-height: 1.3; }
#tvApp .tv-sep { font-size: 11pt; line-height: 1.2; margin-top: 2px; letter-spacing: 1px; text-align: center; }
#tvApp .tv-date { text-align: right; font-style: italic; font-size: 12.5pt; margin: 8px 0 4px; }
#tvApp .tv-pg-title { text-align: center; font-size: 14.5pt; font-weight: bold; margin: 12px 0 14px; letter-spacing: .5px; text-transform: uppercase; }
#tvApp .tv-p { margin: 4px 0; text-align: justify; }
#tvApp .tv-p b { font-weight: bold; }
#tvApp .tv-h { font-weight: bold; margin: 10px 0 3px; text-align: justify; }
#tvApp .tv-dash { padding-left: 14px; position: relative; }
#tvApp .tv-dash::before { content: "-"; position: absolute; left: 2px; top: 0; }
#tvApp .tv-italic { font-style: italic; }
#tvApp .tv-sp { display: inline-block; min-width: 10px; }

#tvApp .tv-sign { display: flex; justify-content: space-between; margin-top: 26px; text-align: center; }
#tvApp .tv-sign-col { width: 46%; }
#tvApp .tv-sign-title { font-weight: bold; font-size: 13pt; line-height: 1.3; }
#tvApp .tv-sign-note { font-style: italic; font-size: 11.5pt; margin-top: 2px; }
#tvApp .tv-sign-space { height: 92px; display: flex; align-items: flex-end; justify-content: center; padding: 4px 0; }
#tvApp .tv-sig-img { max-height: 78px; max-width: 100%; height: auto; display: block; }
#tvApp .tv-sign-name { font-size: 13pt; font-weight: bold; text-align: center; min-height: 1.5em; margin-top: 4px; }

#tvApp .tv-actions {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 45;
  display: flex; gap: 8px;
  padding: 10px 12px calc(10px + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, .94);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--tv-line);
  box-shadow: 0 -2px 16px rgba(15, 23, 42, .07);
}
#tvApp .tv-actions-inner { max-width: 880px; margin: 0 auto; width: 100%; display: flex; gap: 6px; }
#tvApp .tv-btn {
  flex: 1; border: 0; cursor: pointer;
  border-radius: 11px; padding: 12px 8px;
  font-size: 14px; font-weight: 600; font-family: inherit;
  display: flex; align-items: center; justify-content: center; gap: 6px;
  transition: transform .1s, filter .15s, background .15s;
  background: #e2e8f0; color: #334155;
  -webkit-tap-highlight-color: transparent;
  white-space: nowrap;
}
#tvApp .tv-btn:active { transform: scale(.97); }
#tvApp .tv-btn:disabled { opacity: .55; cursor: not-allowed; }
#tvApp .tv-btn--primary { background: linear-gradient(135deg, #1d4ed8, #3b82f6); color: #fff; box-shadow: 0 3px 12px rgba(37, 99, 235, .32); }
#tvApp .tv-btn--ghost { background: #fff; border: 1px solid var(--tv-line); color: #334155; }
#tvApp .tv-btn--soft { background: #dbeafe; color: #1d4ed8; }
#tvApp .tv-btn--icon { flex: 0 0 48px; padding: 12px 0; font-size: 16px; }

/* Banner đang chỉnh sửa bản lưu */
#tvApp .tv-loaded-banner {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  background: #eff6ff; border: 1px solid #bfdbfe;
  border-radius: 10px; padding: 10px 12px;
  margin-bottom: 12px;
  font-size: 13px; color: #1e40af;
}
#tvApp .tv-loaded-banner[hidden] { display: none !important; }
#tvApp .tv-loaded-banner b { font-weight: 700; }
#tvApp .tv-loaded-detach {
  border: 1px solid #bfdbfe; cursor: pointer;
  background: #fff; color: #1d4ed8;
  padding: 6px 10px; border-radius: 8px;
  font-size: 12px; font-weight: 600; font-family: inherit;
  white-space: nowrap;
}

/* Danh sách bản đã lưu */
#tvApp .tv-saved-item {
  display: flex; align-items: center; gap: 10px;
  padding: 12px;
  background: #fff;
  border: 1px solid var(--tv-line);
  border-radius: 10px;
  margin-bottom: 8px;
  transition: border-color .15s, background .15s;
}
#tvApp .tv-saved-item.is-active {
  border-color: var(--tv-primary);
  background: #eff6ff;
}
#tvApp .tv-saved-info { flex: 1; min-width: 0; }
#tvApp .tv-saved-name {
  font-size: 14px; font-weight: 700; color: var(--tv-text);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
#tvApp .tv-saved-meta {
  font-size: 11.5px; color: var(--tv-muted); margin-top: 3px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
#tvApp .tv-saved-actions { display: flex; gap: 6px; flex: 0 0 auto; }
#tvApp .tv-saved-btn {
  border: 0; cursor: pointer;
  padding: 8px 10px; border-radius: 8px;
  font-size: 12.5px; font-weight: 600; font-family: inherit;
  display: inline-flex; align-items: center; gap: 4px;
  transition: background .15s;
  -webkit-tap-highlight-color: transparent;
}
#tvApp .tv-saved-btn--open { background: #dbeafe; color: #1d4ed8; }
#tvApp .tv-saved-btn--open:active { background: #bfdbfe; }
#tvApp .tv-saved-btn--del { background: #fee2e2; color: #b91c1c; padding: 8px 10px; }
#tvApp .tv-saved-btn--del:active { background: #fecaca; }
#tvApp .tv-empty {
  text-align: center; padding: 28px 12px;
  color: var(--tv-muted); font-size: 13.5px; line-height: 1.6;
  background: #f8fafc; border-radius: 10px;
  border: 1px dashed var(--tv-line);
}

/* Save modal */
#tvApp .tv-save-modal {
  position: fixed; inset: 0; z-index: 65;
  background: rgba(15, 23, 42, .55);
  display: flex; align-items: center; justify-content: center;
  padding: 16px;
  animation: tvFadeIn .2s ease;
}
#tvApp .tv-save-modal[hidden] { display: none !important; }
#tvApp .tv-save-modal-inner {
  background: #fff; border-radius: 16px;
  padding: 20px; width: 100%; max-width: 420px;
  box-shadow: 0 20px 60px rgba(15, 23, 42, .35);
  animation: tvPopIn .25s cubic-bezier(.2,.8,.2,1);
}
#tvApp .tv-save-modal-inner h3 {
  margin: 0 0 10px; font-size: 16px; font-weight: 700; color: #0f172a;
}
#tvApp .tv-save-modal-inner p {
  margin: 0 0 16px; font-size: 13.5px; color: #475569; line-height: 1.45;
}
#tvApp .tv-save-modal-inner p b { color: #1d4ed8; }
#tvApp .tv-save-modal-actions {
  display: flex; gap: 8px; flex-wrap: wrap;
}
#tvApp .tv-save-modal-actions .tv-btn { flex: 1; min-width: 100px; }

/* Signature Modal */
#tvApp .tv-sig-modal {
  position: fixed; inset: 0; z-index: 60;
  background: rgba(15, 23, 42, .55);
  display: flex; align-items: center; justify-content: center;
  padding: 16px; animation: tvFadeIn .2s ease;
}
#tvApp .tv-sig-modal[hidden] { display: none !important; }
@keyframes tvFadeIn { from { opacity: 0; } }
#tvApp .tv-sig-modal-inner {
  background: #fff; border-radius: 16px; padding: 16px;
  width: 100%; max-width: 520px;
  box-shadow: 0 20px 60px rgba(15, 23, 42, .35);
  animation: tvPopIn .25s cubic-bezier(.2,.8,.2,1);
}
@keyframes tvPopIn { from { transform: translateY(16px); opacity: 0; } }
#tvApp .tv-sig-modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
#tvApp .tv-sig-modal-head h3 { margin: 0; font-size: 16px; font-weight: 700; color: #0f172a; }
#tvApp .tv-sig-close {
  width: 40px; height: 40px; border-radius: 10px; border: 0;
  background: #f1f5f9; color: #334155;
  font-size: 18px; cursor: pointer;
  display: grid; place-items: center;
}
#tvApp .tv-sig-close:active { background: #e2e8f0; }
#tvApp .tv-sig-canvas-wrap {
  position: relative; background: #fff;
  border: 1px dashed #cbd5e1;
  border-radius: 10px; overflow: hidden; margin: 8px 0;
}
#tvApp .tv-sig-canvas-wrap canvas { display: block; width: 100%; touch-action: none; cursor: crosshair; }
#tvApp .tv-sig-modal-actions { display: flex; gap: 8px; margin-top: 10px; }
#tvApp .tv-sig-hint { font-size: 12px; color: var(--tv-muted); text-align: center; margin: 6px 0 0; }
#tvApp.tv-sig-open { overflow: hidden !important; }

#tvApp .tv-toast {
  position: fixed; left: 50%; bottom: 96px; transform: translate(-50%, 12px);
  background: #0f172a; color: #fff;
  padding: 11px 18px; border-radius: 999px;
  font-size: 13.5px; font-weight: 500;
  box-shadow: 0 8px 26px rgba(15, 23, 42, .3);
  opacity: 0; pointer-events: none;
  transition: opacity .2s, transform .2s;
  z-index: 90; max-width: 88vw; text-align: center;
}
#tvApp .tv-toast.is-show { opacity: 1; transform: translate(-50%, 0); }
#tvApp .tv-toast.is-err { background: #b91c1c; }
#tvApp .tv-toast.is-ok { background: #047857; }

#tvApp .tv-spin {
  width: 15px; height: 15px; border-radius: 50%;
  border: 2px solid rgba(255,255,255,.4);
  border-top-color: #fff;
  animation: tvspin .7s linear infinite;
  display: inline-block;
}
@keyframes tvspin { to { transform: rotate(360deg); } }

@media print {
  @page { size: A4 portrait; margin: 0; }
  html, body { background: #fff !important; margin: 0 !important; padding: 0 !important; }
  body * { visibility: hidden !important; }
  #tvPage, #tvPage * { visibility: visible !important; }
  #tvApp .tv-page-wrap {
    transform: none !important; box-shadow: none !important;
    height: auto !important; width: auto !important; overflow: visible !important;
  }
  #tvApp .tv-preview-scroll { overflow: visible !important; padding: 0 !important; }
  #tvApp .tv-page {
    position: absolute; left: 0; top: 0;
    margin: 0 !important; box-shadow: none !important;
    border-radius: 0 !important; transform: none !important;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  #tvApp .tv-actions, #tvApp .tv-topbar, #tvApp .tv-tabs, #tvApp .tv-toast,
  #tvApp .tv-sig-modal, #tvApp .tv-save-modal { display: none !important; }
}

#tvApp {
  position: fixed;
  top: calc(env(safe-area-inset-top, 0px) + var(--th, 56px));
  left: 0; right: 0; bottom: 0;
  z-index: 20;
  overflow-y: auto; overflow-x: hidden;
  min-height: 0;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}
#tvApp .tv-topbar { display: none !important; }
#tvApp .tv-tabs   { top: 0 !important; }
`;

  /* ------------------------------------------------------------------
   *  HTML
   * ------------------------------------------------------------------ */
  function datalistHTML(id, list) {
    return '<datalist id="' + id + '">' +
      list.map(function (x) { return '<option value="' + x.replace(/"/g, '&quot;') + '"></option>'; }).join('') +
      '</datalist>';
  }

  var HTML = `
<div id="tvApp">

  <nav class="tv-tabs">
    <div class="tv-tabs-inner">
      <button class="tv-tab is-active" data-tab="form">✏️ Nhập liệu</button>
      <button class="tv-tab" data-tab="preview">👁 Xem trước</button>
      <button class="tv-tab" data-tab="saved">📁 Đã lưu</button>
    </div>
  </nav>

  <main class="tv-body">

    <!-- ================= FORM ================= -->
    <section class="tv-panel is-active" id="tvPanelForm">

      <div class="tv-loaded-banner" id="tvLoadedBanner" hidden>
        <span>📂 Đang sửa: <b id="tvLoadedName"></b></span>
        <button type="button" class="tv-loaded-detach" id="tvBtnDetach">Tách ra bản mới</button>
      </div>

      <div class="tv-sec">
        <h3 class="tv-sec-title">Thông tin chung</h3>
        <div class="tv-grid">
          <div class="tv-f tv-span2">
            <label class="tv-label" for="f_logo">Logo công ty (góc trên bên trái)</label>
            <div class="tv-logo-upload">
              <input class="tv-input" type="file" id="f_logo" accept="image/*">
              <button type="button" class="tv-btn tv-btn--ghost" id="tvBtnRemoveLogo" hidden>🗑 Xoá logo</button>
            </div>
            <div class="tv-logo-thumb" id="tvLogoThumb" hidden>
              <img alt="Logo công ty">
            </div>
            <div class="tv-hint">Chọn ảnh PNG/JPG. Ảnh sẽ tự động thu nhỏ và đặt đúng vị trí góc trên bên trái của phiếu.</div>
          </div>

          <div class="tv-f">
            <label class="tv-label" for="f_ngayLap">Ngày lập</label>
            <input class="tv-input" type="date" id="f_ngayLap" data-k="ngayLap">
          </div>
          <div class="tv-f">
            <label class="tv-label" for="f_nguoiTD">Người chịu trách nhiệm tuyển dụng</label>
            <input class="tv-input" type="text" id="f_nguoiTD" data-k="nguoiTD"
                   placeholder="Họ và tên" autocapitalize="words" autocomplete="off">
          </div>
          <div class="tv-f tv-span2">
            <label class="tv-label" for="f_congTrinh">Công trình <span class="tv-req">*</span></label>
            <input class="tv-input" type="text" id="f_congTrinh" data-k="congTrinh"
                   placeholder="VD: Nhà máy ABC – KCN Bắc Ninh" autocomplete="off">
          </div>
          <div class="tv-f tv-span2">
            <label class="tv-label" for="f_sdtTD">SĐT người tuyển dụng</label>
            <input class="tv-input" type="tel" inputmode="tel" id="f_sdtTD" data-k="sdtTD"
                   placeholder="09xx xxx xxx" maxlength="11" autocomplete="off">
          </div>
        </div>
      </div>

      <div class="tv-sec">
        <h3 class="tv-sec-title">1. Thông tin nhân viên thời vụ</h3>
        <div class="tv-grid">
          <div class="tv-f tv-span2">
            <label class="tv-label" for="f_hoTen">Họ và tên <span class="tv-req">*</span></label>
            <input class="tv-input" type="text" id="f_hoTen" data-k="hoTen"
                   placeholder="Nguyễn Văn A" autocapitalize="words" autocomplete="name">
          </div>
          <div class="tv-f">
            <label class="tv-label" for="f_ngaySinh">Ngày sinh</label>
            <input class="tv-input" type="date" id="f_ngaySinh" data-k="ngaySinh">
          </div>
          <div class="tv-f">
            <label class="tv-label" for="f_sdt">Số điện thoại</label>
            <input class="tv-input" type="tel" inputmode="tel" id="f_sdt" data-k="sdt"
                   placeholder="09xx xxx xxx" maxlength="11" autocomplete="tel">
          </div>
          <div class="tv-f">
            <label class="tv-label" for="f_cccd">CCCD</label>
            <input class="tv-input" type="text" inputmode="numeric" id="f_cccd" data-k="cccd"
                   placeholder="12 chữ số" maxlength="12" autocomplete="off">
            <div class="tv-hint" id="tvHintCccd">Đủ 12 số</div>
          </div>
          <div class="tv-f">
            <label class="tv-label" for="f_ngayCap">Ngày cấp</label>
            <input class="tv-input" type="date" id="f_ngayCap" data-k="ngayCap">
          </div>
          <div class="tv-f tv-span2">
            <label class="tv-label" for="f_noiCap">Nơi cấp</label>
            <input class="tv-input" type="text" id="f_noiCap" data-k="noiCap"
                   list="tvDlNoiCap" placeholder="Cục Cảnh sát QLHC về TTXH…" autocomplete="off">
            ${datalistHTML('tvDlNoiCap', NOI_CAP_LIST)}
          </div>
          <div class="tv-f tv-span2">
            <label class="tv-label" for="f_diaChi">Địa chỉ thường trú</label>
            <textarea class="tv-textarea" id="f_diaChi" data-k="diaChi"
                      placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"></textarea>
          </div>
          <div class="tv-f">
            <label class="tv-label" for="f_ngayVao">Ngày vào làm việc</label>
            <input class="tv-input" type="date" id="f_ngayVao" data-k="ngayVao">
          </div>
          <div class="tv-f tv-span2">
            <label class="tv-label" for="f_lyDo">Lý do sử dụng thời vụ</label>
            <textarea class="tv-textarea" id="f_lyDo" data-k="lyDo"
                      placeholder="VD: Thi công phần móng giai đoạn 1, tiến độ gấp…"></textarea>
          </div>
        </div>
      </div>

      <div class="tv-sec">
        <h3 class="tv-sec-title">2. Chế độ</h3>
        <div class="tv-grid">
          <div class="tv-f">
            <label class="tv-label" for="f_mucLuong">Mức lương</label>
            <div class="tv-suffix">
              <input class="tv-input" type="text" inputmode="numeric" id="f_mucLuong" data-k="mucLuong"
                     placeholder="0" autocomplete="off">
              <span class="tv-suffix-text">đồng</span>
            </div>
          </div>
          <div class="tv-f">
            <label class="tv-label" for="f_gioLam">Thời gian làm việc</label>
            <div class="tv-suffix">
              <input class="tv-input" type="text" inputmode="decimal" id="f_gioLam" data-k="gioLam"
                     placeholder="8" autocomplete="off">
              <span class="tv-suffix-text">h/ngày</span>
            </div>
          </div>
          <div class="tv-f">
            <label class="tv-label" for="f_soNgay">Số ngày làm việc (khoảng)</label>
            <div class="tv-suffix">
              <input class="tv-input" type="text" inputmode="numeric" id="f_soNgay" data-k="soNgay"
                     placeholder="0" autocomplete="off">
              <span class="tv-suffix-text">ngày</span>
            </div>
          </div>
        </div>
      </div>

      <div class="tv-sec">
        <h3 class="tv-sec-title">3. Thanh toán chế độ</h3>
        <div class="tv-grid">
          <div class="tv-f tv-span2">
            <label class="tv-label" for="f_thoiGianTT">Thỏa thuận thời gian thanh toán lương</label>
            <input class="tv-input" type="text" id="f_thoiGianTT" data-k="thoiGianTT"
                   placeholder="VD: Thanh toán sau 7 ngày kể từ ngày chốt công" autocomplete="off">
          </div>

          <div class="tv-f tv-span2">
            <label class="tv-label" for="f_stk">ATM chính chủ – Số tài khoản</label>
            <input class="tv-input" type="text" inputmode="numeric" id="f_stk" data-k="stk"
                   placeholder="Số tài khoản" autocomplete="off">
          </div>
          <div class="tv-f tv-span2">
            <label class="tv-label" for="f_nganHang">ATM chính chủ – Ngân hàng</label>
            <input class="tv-input" type="text" id="f_nganHang" data-k="nganHang"
                   list="tvDlBank" placeholder="Vietcombank…" autocomplete="off">
          </div>

          <div class="tv-f tv-span2" style="margin-top:2px">
            <label class="tv-label" for="f_stkUQ">ATM ủy quyền – Số tài khoản</label>
            <input class="tv-input" type="text" inputmode="numeric" id="f_stkUQ" data-k="stkUQ"
                   placeholder="Số tài khoản người được ủy quyền" autocomplete="off">
          </div>
          <div class="tv-f">
            <label class="tv-label" for="f_tenTK">Tên tài khoản</label>
            <input class="tv-input" type="text" id="f_tenTK" data-k="tenTK"
                   placeholder="NGUYEN VAN B" autocapitalize="characters" autocomplete="off">
          </div>
          <div class="tv-f">
            <label class="tv-label" for="f_nganHangUQ">Ngân hàng (ủy quyền)</label>
            <input class="tv-input" type="text" id="f_nganHangUQ" data-k="nganHangUQ"
                   list="tvDlBank" placeholder="Techcombank…" autocomplete="off">
          </div>
          <div class="tv-f tv-span2">
            <label class="tv-label" for="f_sdtUQ">SĐT người được ủy quyền</label>
            <input class="tv-input" type="tel" inputmode="tel" id="f_sdtUQ" data-k="sdtUQ"
                   placeholder="09xx xxx xxx" maxlength="11" autocomplete="off">
          </div>
          ${datalistHTML('tvDlBank', BANK_LIST)}
        </div>
      </div>

      <div class="tv-sec">
        <h3 class="tv-sec-title">4. Chữ ký</h3>
        <div class="tv-grid">
          <div class="tv-f tv-sig-form-item">
            <label class="tv-label">Chữ ký người tuyển dụng</label>
            <button type="button" class="tv-btn tv-btn--soft" data-sig-btn="TD">✍️ Ký tên</button>
            <div class="tv-sig-thumb" data-sig-thumb="TD" hidden><img alt=""></div>
          </div>
          <div class="tv-f tv-sig-form-item">
            <label class="tv-label">Chữ ký nhân viên</label>
            <button type="button" class="tv-btn tv-btn--soft" data-sig-btn="NV">✍️ Ký tên</button>
            <div class="tv-sig-thumb" data-sig-thumb="NV" hidden><img alt=""></div>
          </div>
        </div>
        <div class="tv-hint" style="margin-top:10px">
          Ký trực tiếp bằng ngón tay / bút cảm ứng. Chữ ký sẽ được in lên phiếu A4 và lưu cùng dữ liệu.
        </div>
      </div>

      <div class="tv-sec">
        <h3 class="tv-sec-title">Ghi chú</h3>
        <div class="tv-hint" style="margin-top:0">
          Dữ liệu đang nhập được <b>lưu tự động</b> trên thiết bị này. Bấm <b>💾 Lưu</b> để tạo
          <b>bản lưu riêng</b> (đặt theo tên nhân viên) — xem lại trong tab <b>📁 Đã lưu</b>.
          Các mục đánh dấu <span class="tv-req">*</span> là bắt buộc khi xuất phiếu.
        </div>
      </div>

    </section>

    <!-- ================= PREVIEW ================= -->
    <section class="tv-panel" id="tvPanelPreview">
      <div class="tv-preview-scroll" id="tvPreviewScroll">
        <div class="tv-page-wrap" id="tvPageWrap">
          <div class="tv-page" id="tvPage">

            <div class="tv-pg-head" id="p_headWrap">
              <div class="tv-logo-box" id="p_logoBox" hidden>
                <img id="p_logo" alt="Logo công ty">
              </div>
              <div class="tv-head-main">
                <div class="tv-qh">CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
                <div class="tv-qh2">Độc lập - Tự do - Hạnh phúc</div>
                <div class="tv-sep">— o0o —</div>
              </div>
            </div>

            <div class="tv-date" id="p_ngayLap">................, ngày ..... tháng ..... năm ....</div>

            <div class="tv-pg-title">LÍ LỊCH TRÍCH NGANG NHÂN VIÊN THỜI VỤ</div>

            <div class="tv-p"><b>CÔNG TRÌNH:</b> <span id="p_congTrinh"></span></div>
            <div class="tv-p"><b>Người chịu trách nhiệm tuyển dụng:</b> <span id="p_nguoiTD"></span>
              <span class="tv-sp"></span><b>SĐT:</b> <span id="p_sdtTD"></span></div>

            <div class="tv-h">1. Thông tin nhân viên thời vụ:</div>
            <div class="tv-p"><b>Họ và tên:</b> <span id="p_hoTen"></span></div>
            <div class="tv-p"><b>Ngày sinh:</b> <span id="p_ngaySinh"></span></div>
            <div class="tv-p"><b>Số điện thoại:</b> <span id="p_sdt"></span></div>
            <div class="tv-p"><b>CCCD:</b> <span id="p_cccd"></span>
              <span class="tv-sp"></span><b>Ngày cấp:</b> <span id="p_ngayCap"></span>
              <span class="tv-sp"></span><b>Nơi cấp:</b> <span id="p_noiCap"></span></div>
            <div class="tv-p"><b>Địa chỉ thường trú:</b> <span id="p_diaChi"></span></div>
            <div class="tv-p"><b>Ngày vào làm việc:</b> <span id="p_ngayVao"></span></div>
            <div class="tv-p"><b>Lý do sử dụng thời vụ:</b> <span id="p_lyDo"></span></div>

            <div class="tv-h">2. Chế độ:</div>
            <div class="tv-p"><b>Mức lương:</b> <span id="p_mucLuong"></span></div>
            <div class="tv-p"><b>Thời gian làm việc:</b> <span id="p_gioLam"></span></div>
            <div class="tv-p"><b>Số ngày làm việc (khoảng):</b> <span id="p_soNgay"></span></div>

            <div class="tv-h">3. Thanh toán chế độ:</div>
            <div class="tv-p"><b>Thỏa thuận thời gian thanh toán lương:</b> <span id="p_thoiGianTT"></span></div>
            <div class="tv-p"><b>ATM chính chủ:</b> STK: <span id="p_stk"></span>
              <span class="tv-sp"></span>Ngân hàng: <span id="p_nganHang"></span></div>
            <div class="tv-p"><b>ATM ủy quyền:</b> STK: <span id="p_stkUQ"></span>
              <span class="tv-sp"></span>Tên TK: <span id="p_tenTK"></span></div>
            <div class="tv-p">Ngân hàng: <span id="p_nganHangUQ"></span>
              <span class="tv-sp"></span>Số điện thoại người được ủy quyền: <span id="p_sdtUQ"></span></div>
            <div class="tv-p tv-italic">Tôi cam kết sẽ chịu trách nhiệm trong mọi trường hợp sai sót khi công ty
              thanh toán qua số tài khoản ủy quyền trên.</div>

            <div class="tv-h">4. Cam kết:</div>
            <div class="tv-p tv-dash">Trong thời gian làm việc chấp hành đúng quy định, quy chế của công ty</div>
            <div class="tv-p tv-dash">Hoàn thành tốt nhiệm vụ công việc và tuân thủ sự hướng dẫn, chỉ đạo của giám sát/ tổ trưởng tại công trình.</div>
            <div class="tv-p tv-dash">Trường hợp vi phạm sẽ chịu hoàn toàn trách nhiệm.</div>

            <div class="tv-h">5. Công ty chỉ chi trả mức lương thời vụ trong vòng 15 ngày. Sau 15 ngày nếu nhân viên
              tiếp tục làm việc tại công ty yêu cầu ký hợp đồng lao động.</div>

            <div class="tv-sign">
              <div class="tv-sign-col">
                <div class="tv-sign-title">NGƯỜI TUYỂN DỤNG</div>
                <div class="tv-sign-note">(Ký, ghi rõ họ tên)</div>
                <div class="tv-sign-space">
                  <img id="p_sigTD" class="tv-sig-img" alt="" hidden>
                </div>
                <div class="tv-sign-name" id="p_tenTD"></div>
              </div>
              <div class="tv-sign-col">
                <div class="tv-sign-title">NHÂN VIÊN THỜI VỤ</div>
                <div class="tv-sign-note">(Ký, ghi rõ họ tên)</div>
                <div class="tv-sign-space">
                  <img id="p_sigNV" class="tv-sig-img" alt="" hidden>
                </div>
                <div class="tv-sign-name" id="p_tenNV"></div>
              </div>
            </div>

          </div>
        </div>
      </div>
      <p class="tv-page-note">Khổ A4 dọc · Lề: trên 20mm – dưới 20mm – trái 30mm – phải 15mm · Times New Roman 13pt</p>
    </section>

    <!-- ================= SAVED ================= -->
    <section class="tv-panel" id="tvPanelSaved">
      <div class="tv-sec">
        <h3 class="tv-sec-title">📁 Bản đã lưu</h3>
        <div id="tvSavedList"></div>
      </div>
      <div class="tv-sec">
        <div class="tv-hint" style="margin-top:0">
          Mỗi bản được đặt tên theo <b>họ tên nhân viên thời vụ</b>. Nếu trùng tên, hệ thống tự thêm
          số trong ngoặc: <b>Nguyễn Văn A (2)</b>, <b>Nguyễn Văn A (3)</b>…
        </div>
      </div>
    </section>

  </main>

  <footer class="tv-actions">
    <div class="tv-actions-inner">
      <button class="tv-btn tv-btn--soft tv-btn--icon" id="tvBtnReset" title="Xoá form hiện tại" aria-label="Xoá form hiện tại">🗑</button>
      <button class="tv-btn tv-btn--primary" id="tvBtnSave" title="Lưu bản hiện tại">💾 Lưu</button>
      <button class="tv-btn tv-btn--soft tv-btn--icon" id="tvBtnImg" title="Xuất ảnh PNG">🖼</button>
      <button class="tv-btn tv-btn--soft tv-btn--icon" id="tvBtnPrint" title="In / Lưu PDF">🖨</button>
      <button class="tv-btn tv-btn--ghost" id="tvBtnPdf" title="Xuất PDF">📄 PDF</button>
    </div>
  </footer>

  <!-- ============== SIGNATURE MODAL ============== -->
  <div class="tv-sig-modal" id="tvSigModal" hidden>
    <div class="tv-sig-modal-inner">
      <div class="tv-sig-modal-head">
        <h3 id="tvSigModalTitle">Ký tên</h3>
        <button class="tv-sig-close" id="tvSigModalClose" aria-label="Đóng" type="button">✕</button>
      </div>
      <div class="tv-sig-canvas-wrap">
        <canvas id="tvSigCanvas"></canvas>
      </div>
      <p class="tv-sig-hint">Dùng ngón tay / bút cảm ứng để ký vào khung trên</p>
      <div class="tv-sig-modal-actions">
        <button class="tv-btn tv-btn--ghost" id="tvSigClear" type="button">🗑 Xoá</button>
        <button class="tv-btn tv-btn--primary" id="tvSigSave" type="button">✓ Lưu chữ ký</button>
      </div>
    </div>
  </div>

  <!-- ============== SAVE MODAL ============== -->
  <div class="tv-save-modal" id="tvSaveModal" hidden>
    <div class="tv-save-modal-inner">
      <h3>💾 Lưu thay đổi</h3>
      <p>Bạn đang chỉnh sửa bản đã lưu <b id="tvSaveModalName"></b>. Bạn muốn lưu đè lên bản này hay tạo bản mới?</p>
      <div class="tv-save-modal-actions">
        <button class="tv-btn tv-btn--ghost" id="tvSaveCancel" type="button">Hủy</button>
        <button class="tv-btn tv-btn--primary" id="tvSaveNew" type="button">📄 Lưu mới</button>
        <button class="tv-btn tv-btn--primary" id="tvSaveOverwrite" type="button">💾 Lưu đè</button>
      </div>
    </div>
  </div>

  <div class="tv-toast" id="tvToast"></div>
</div>
`;

  /* ------------------------------------------------------------------
   *  KHỞI TẠO DOM
   * ------------------------------------------------------------------ */
  var styleEl = document.createElement('style');
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  var mount = document.createElement('div');
  mount.innerHTML = HTML;
  document.body.appendChild(mount.firstElementChild);

  var app = document.getElementById('tvApp');

  /* ------------------------------------------------------------------
   *  TOAST
   * ------------------------------------------------------------------ */
  var toastTimer = null;
  function toast(msg, type) {
    var el = document.getElementById('tvToast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'tv-toast is-show' + (type === 'err' ? ' is-err' : type === 'ok' ? ' is-ok' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = 'tv-toast'; }, 2600);
  }

  /* ------------------------------------------------------------------
   *  LOGO
   * ------------------------------------------------------------------ */
  function renderLogoForm() {
    var thumb = document.getElementById('tvLogoThumb');
    var btnRemove = document.getElementById('tvBtnRemoveLogo');
    var input = document.getElementById('f_logo');
    if (state.logo) {
      if (thumb) {
        var img = thumb.querySelector('img');
        if (img) img.src = state.logo;
        thumb.hidden = false;
      }
      if (btnRemove) btnRemove.hidden = false;
    } else {
      if (thumb) thumb.hidden = true;
      if (btnRemove) btnRemove.hidden = true;
      if (input) input.value = '';
    }
  }

  function renderLogoPreview() {
    var logoBox = document.getElementById('p_logoBox');
    var logoImg = document.getElementById('p_logo');
    var headWrap = document.getElementById('p_headWrap');
    if (state.logo) {
      if (logoImg) logoImg.src = state.logo;
      if (logoBox) logoBox.hidden = false;
      if (headWrap) headWrap.classList.add('has-logo');
    } else {
      if (logoImg) logoImg.removeAttribute('src');
      if (logoBox) logoBox.hidden = true;
      if (headWrap) headWrap.classList.remove('has-logo');
    }
  }

  /* ------------------------------------------------------------------
   *  FILL FORM
   * ------------------------------------------------------------------ */
  function applyStateToForm() {
    KEYS.forEach(function (k) {
      if (k === 'logo' || k === 'sigTD' || k === 'sigNV') return;
      var el = document.querySelector('[data-k="' + k + '"]');
      if (!el) return;
      el.value = state[k] || '';
    });
    validateCccd();
    renderLogoForm();
  }

  /* ------------------------------------------------------------------
   *  RENDER PREVIEW
   * ------------------------------------------------------------------ */
  function setText(id, value) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = value && String(value).trim() ? value : PLACEHOLDER;
  }

  function renderSignature(target) {
    var img = document.getElementById('p_sig' + target);
    var nameEl = document.getElementById('p_ten' + target);
    var dataUrl = state['sig' + target];
    if (img) {
      if (dataUrl) { img.src = dataUrl; img.hidden = false; }
      else { img.removeAttribute('src'); img.hidden = true; }
    }
    if (nameEl) {
      var name = target === 'TD' ? state.nguoiTD : state.hoTen;
      nameEl.textContent = name && name.trim() ? name.trim() : '';
    }
  }

  function renderSigThumbs() {
    ['TD', 'NV'].forEach(function (t) {
      var thumb = document.querySelector('[data-sig-thumb="' + t + '"]');
      var btn = document.querySelector('[data-sig-btn="' + t + '"]');
      var dataUrl = state['sig' + t];
      if (thumb) {
        if (dataUrl) {
          var img = thumb.querySelector('img');
          if (img) img.src = dataUrl;
          thumb.hidden = false;
        } else { thumb.hidden = true; }
      }
      if (btn) btn.textContent = dataUrl ? '✍️ Ký lại' : '✍️ Ký tên';
    });
  }

  function renderPage() {
    var dEl = document.getElementById('p_ngayLap');
    if (dEl) {
      if (state.ngayLap) {
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(state.ngayLap);
        dEl.textContent = m
          ? '................, ngày ' + m[3] + ' tháng ' + m[2] + ' năm ' + m[1]
          : '................, ngày ..... tháng ..... năm ....';
      } else {
        dEl.textContent = '................, ngày ..... tháng ..... năm ....';
      }
    }
    renderLogoPreview();
    setText('p_congTrinh', state.congTrinh);
    setText('p_nguoiTD', state.nguoiTD);
    setText('p_sdtTD', state.sdtTD);
    setText('p_hoTen', state.hoTen);
    setText('p_ngaySinh', fmtDate(state.ngaySinh));
    setText('p_sdt', state.sdt);
    setText('p_cccd', state.cccd);
    setText('p_ngayCap', fmtDate(state.ngayCap));
    setText('p_noiCap', state.noiCap);
    setText('p_diaChi', state.diaChi);
    setText('p_ngayVao', fmtDate(state.ngayVao));
    setText('p_lyDo', state.lyDo);
    setText('p_mucLuong', state.mucLuong ? fmtMoney(state.mucLuong) + ' đồng' : '');
    setText('p_gioLam', state.gioLam ? state.gioLam + ' h/ngày' : '');
    setText('p_soNgay', state.soNgay ? state.soNgay + ' ngày' : '');
    setText('p_thoiGianTT', state.thoiGianTT);
    setText('p_stk', state.stk);
    setText('p_nganHang', state.nganHang);
    setText('p_stkUQ', state.stkUQ);
    setText('p_tenTK', state.tenTK);
    setText('p_nganHangUQ', state.nganHangUQ);
    setText('p_sdtUQ', state.sdtUQ);
    renderSignature('TD');
    renderSignature('NV');
    renderSigThumbs();
    fitPreview();
  }

  /* ------------------------------------------------------------------
   *  FIT PREVIEW
   * ------------------------------------------------------------------ */
  function fitPreview() {
    var panel = document.getElementById('tvPanelPreview');
    var scroll = document.getElementById('tvPreviewScroll');
    var wrap = document.getElementById('tvPageWrap');
    var page = document.getElementById('tvPage');
    if (!panel || !wrap || !page) return;
    if (!panel.classList.contains('is-active')) return;
    var availW = (scroll ? scroll.clientWidth : panel.clientWidth) - 8;
    if (availW <= 0) return;
    var naturalH = page.offsetHeight || A4_H_PX;
    var scale = Math.min(1, availW / A4_W_PX);
    page.style.transformOrigin = 'top left';
    page.style.transform = 'scale(' + scale + ')';
    wrap.style.width  = (A4_W_PX * scale) + 'px';
    wrap.style.height = (naturalH * scale) + 'px';
  }

  /* ------------------------------------------------------------------
   *  VALIDATION CCCD
   * ------------------------------------------------------------------ */
  function validateCccd() {
    var el = document.getElementById('f_cccd');
    var hint = document.getElementById('tvHintCccd');
    if (!el || !hint) return;
    var v = el.value.trim();
    if (!v) {
      el.classList.remove('is-error');
      hint.className = 'tv-hint';
      hint.textContent = 'Đủ 12 số';
      return;
    }
    if (v.length === 12) {
      el.classList.remove('is-error');
      hint.className = 'tv-hint';
      hint.textContent = '✓ Hợp lệ (12 số)';
    } else {
      el.classList.add('is-error');
      hint.className = 'tv-hint is-error';
      hint.textContent = 'Cần đủ 12 số (' + v.length + '/12)';
    }
  }

  /* ------------------------------------------------------------------
   *  SỰ KIỆN INPUT
   * ------------------------------------------------------------------ */
  app.addEventListener('input', function (e) {
    var el = e.target.closest ? e.target.closest('[data-k]') : null;
    if (!el) return;
    var k = el.getAttribute('data-k');
    var v = el.value;
    if (k === 'sdt' || k === 'sdtTD' || k === 'sdtUQ') {
      v = digitsOnly(v, 11); if (el.value !== v) el.value = v;
    } else if (k === 'cccd') {
      v = digitsOnly(v, 12); if (el.value !== v) el.value = v; validateCccd();
    } else if (k === 'stk' || k === 'stkUQ') {
      v = digitsOnly(v, 30); if (el.value !== v) el.value = v;
    } else if (k === 'mucLuong') {
      v = fmtMoney(v); if (el.value !== v) el.value = v;
    } else if (k === 'gioLam' || k === 'soNgay') {
      v = v.replace(/[^\d.,]/g, '').replace(',', '.'); if (el.value !== v) el.value = v;
    }
    state[k] = v;
    renderPage();
    save();
  });

  app.addEventListener('change', function (e) {
    var el = e.target.closest ? e.target.closest('[data-k]') : null;
    if (!el) return;
    state[el.getAttribute('data-k')] = el.value;
    renderPage();
    save();
  });

  /* ------------------------------------------------------------------
   *  LOGO EVENTS
   * ------------------------------------------------------------------ */
  var logoInput = document.getElementById('f_logo');
  if (logoInput) {
    logoInput.addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!/^image\//i.test(file.type)) {
        toast('Vui lòng chọn file ảnh (PNG/JPG)', 'err');
        logoInput.value = '';
        return;
      }
      toast('Đang xử lý logo…');
      compressImageFile(file, 500, function (dataUrl) {
        if (!dataUrl) { toast('Không đọc được ảnh logo', 'err'); return; }
        state.logo = dataUrl;
        save();
        renderLogoForm();
        renderPage();
        toast('Đã cập nhật logo công ty ✓', 'ok');
      });
    });
  }

  var btnRemoveLogo = document.getElementById('tvBtnRemoveLogo');
  if (btnRemoveLogo) {
    btnRemoveLogo.addEventListener('click', function () {
      state.logo = '';
      save();
      renderLogoForm();
      renderPage();
      toast('Đã xoá logo', 'ok');
    });
  }

  /* ------------------------------------------------------------------
   *  TABS
   * ------------------------------------------------------------------ */
  function switchTab(tabName) {
    $$('.tv-tab', app).forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-tab') === tabName);
    });
    var panels = {
      form: document.getElementById('tvPanelForm'),
      preview: document.getElementById('tvPanelPreview'),
      saved: document.getElementById('tvPanelSaved')
    };
    Object.keys(panels).forEach(function (k) {
      if (panels[k]) panels[k].classList.toggle('is-active', k === tabName);
    });
    if (tabName === 'preview') {
      renderPage();
      requestAnimationFrame(function () {
        fitPreview();
        setTimeout(fitPreview, 60);
        setTimeout(fitPreview, 200);
      });
    } else if (tabName === 'saved') {
      renderSavedList();
    }
  }

  $$('.tv-tab', app).forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchTab(btn.getAttribute('data-tab'));
    });
  });

  /* ------------------------------------------------------------------
   *  RESET FORM (giữ nguyên bản đã lưu)
   * ------------------------------------------------------------------ */
  document.getElementById('tvBtnReset').addEventListener('click', function () {
    if (!confirm('Xoá toàn bộ dữ liệu đang nhập trên form?\n(Các bản đã lưu vẫn được giữ nguyên.)')) return;
    KEYS.forEach(function (k) { state[k] = ''; });
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    currentLoadedId = null;
    try { localStorage.removeItem(CURRENT_ID_KEY); } catch (e) {}
    applyStateToForm();
    renderPage();
    updateLoadedBanner();
    toast('Đã xoá dữ liệu form', 'ok');
  });

  /* ------------------------------------------------------------------
   *  SAVE (nút 💾)
   * ------------------------------------------------------------------ */
  function openSaveModal() {
    var list = loadSavedList();
    var rec = list.find(function (r) { return r.id === currentLoadedId; });
    var nameEl = document.getElementById('tvSaveModalName');
    if (nameEl) nameEl.textContent = rec ? rec.name : '';
    document.getElementById('tvSaveModal').hidden = false;
    app.classList.add('tv-sig-open');
  }
  function closeSaveModal() {
    document.getElementById('tvSaveModal').hidden = true;
    app.classList.remove('tv-sig-open');
  }

  document.getElementById('tvBtnSave').addEventListener('click', function () {
    if (currentLoadedId) openSaveModal();
    else saveNewRecord();
  });

  document.getElementById('tvSaveCancel').addEventListener('click', closeSaveModal);
  document.getElementById('tvSaveOverwrite').addEventListener('click', function () {
    closeSaveModal();
    overwriteCurrent();
  });
  document.getElementById('tvSaveNew').addEventListener('click', function () {
    closeSaveModal();
    saveNewRecord();
  });
  document.getElementById('tvSaveModal').addEventListener('click', function (e) {
    if (e.target === this) closeSaveModal();
  });

  /* ------------------------------------------------------------------
   *  DETACH (tách khỏi bản đang sửa → bản mới)
   * ------------------------------------------------------------------ */
  document.getElementById('tvBtnDetach').addEventListener('click', function () {
    currentLoadedId = null;
    updateLoadedBanner();
    save();
    toast('Đã tách khỏi bản cũ — lần lưu tới sẽ tạo bản mới', 'ok');
  });

  /* ------------------------------------------------------------------
   *  SAVED LIST events
   * ------------------------------------------------------------------ */
  document.getElementById('tvSavedList').addEventListener('click', function (e) {
    var item = e.target.closest ? e.target.closest('.tv-saved-item') : null;
    if (!item) return;
    var id = item.getAttribute('data-id');
    var btn = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    if (action === 'open') loadRecord(id);
    else if (action === 'delete') deleteRecord(id);
  });

  /* ------------------------------------------------------------------
   *  SIGNATURE PAD
   * ------------------------------------------------------------------ */
  var sigModal   = document.getElementById('tvSigModal');
  var sigCanvas  = document.getElementById('tvSigCanvas');
  var sigCtx     = sigCanvas.getContext('2d');
  var sigCurrentTarget = null;
  var sigDrawing = false;
  var sigLastPoint = null;
  var sigPrevMid   = null;
  var sigHasStroke = false;
  var sigCssW = 0, sigCssH = 0;

  function sigModalOpen(target) {
    sigCurrentTarget = target;
    var titleEl = document.getElementById('tvSigModalTitle');
    if (titleEl) {
      titleEl.textContent = target === 'TD' ? 'Chữ ký người tuyển dụng' : 'Chữ ký nhân viên';
    }
    sigModal.hidden = false;
    app.classList.add('tv-sig-open');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        sigCanvasResize();
        sigCanvasLoad(target);
      });
    });
  }

  function sigModalClose() {
    sigModal.hidden = true;
    app.classList.remove('tv-sig-open');
    sigCurrentTarget = null;
    sigDrawing = false;
    sigLastPoint = null;
    sigPrevMid = null;
  }

  function sigCanvasResize() {
    var wrap = sigCanvas.parentElement;
    var rect = wrap.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    sigCssW = Math.max(280, Math.floor(rect.width - 2));
    sigCssH = Math.max(160, Math.min(280, Math.floor(sigCssW * 0.5)));
    sigCanvas.width  = sigCssW * dpr;
    sigCanvas.height = sigCssH * dpr;
    sigCanvas.style.width  = sigCssW + 'px';
    sigCanvas.style.height = sigCssH + 'px';
    sigCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sigCtx.lineCap   = 'round';
    sigCtx.lineJoin  = 'round';
    sigCtx.lineWidth = 2.4;
    sigCtx.strokeStyle = '#0f172a';
    sigCtx.fillStyle   = '#0f172a';
    sigCtx.clearRect(0, 0, sigCssW, sigCssH);
  }

  function sigCanvasLoad(target) {
    var dataUrl = state['sig' + target];
    if (!dataUrl) { sigHasStroke = false; return; }
    var img = new Image();
    img.onload = function () {
      var iw = img.width || sigCssW;
      var ih = img.height || sigCssH;
      var ratio = Math.min(sigCssW / iw, sigCssH / ih);
      var dw = iw * ratio, dh = ih * ratio;
      var x = (sigCssW - dw) / 2, y = (sigCssH - dh) / 2;
      sigCtx.drawImage(img, x, y, dw, dh);
      sigHasStroke = true;
    };
    img.onerror = function () { sigHasStroke = false; };
    img.src = dataUrl;
  }

  function sigPos(e) {
    var rect = sigCanvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function sigStart(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    try { sigCanvas.setPointerCapture(e.pointerId); } catch (err) {}
    sigDrawing = true;
    sigHasStroke = true;
    sigLastPoint = sigPos(e);
    sigPrevMid = sigLastPoint;
    sigCtx.beginPath();
    sigCtx.arc(sigLastPoint.x, sigLastPoint.y, sigCtx.lineWidth / 2, 0, Math.PI * 2);
    sigCtx.fill();
  }

  function sigMove(e) {
    if (!sigDrawing) return;
    e.preventDefault();
    var pt = sigPos(e);
    var last = sigLastPoint;
    var mid = { x: (last.x + pt.x) / 2, y: (last.y + pt.y) / 2 };
    sigCtx.beginPath();
    sigCtx.moveTo(sigPrevMid.x, sigPrevMid.y);
    sigCtx.quadraticCurveTo(last.x, last.y, mid.x, mid.y);
    sigCtx.stroke();
    sigPrevMid = mid;
    sigLastPoint = pt;
  }

  function sigEnd(e) {
    if (!sigDrawing) return;
    e.preventDefault();
    sigDrawing = false;
    sigLastPoint = null;
    sigPrevMid = null;
  }

  sigCanvas.addEventListener('pointerdown', sigStart);
  sigCanvas.addEventListener('pointermove', sigMove);
  sigCanvas.addEventListener('pointerup', sigEnd);
  sigCanvas.addEventListener('pointercancel', sigEnd);

  document.getElementById('tvSigClear').addEventListener('click', function () {
    sigCtx.clearRect(0, 0, sigCssW, sigCssH);
    sigHasStroke = false;
  });

  document.getElementById('tvSigSave').addEventListener('click', function () {
    if (!sigCurrentTarget) return;
    if (!sigHasStroke) { toast('Chưa có chữ ký — hãy ký vào khung', 'err'); return; }
    var dataUrl = sigCanvasToTrimmedDataUrl();
    if (!dataUrl) { toast('Không tạo được chữ ký', 'err'); return; }
    state['sig' + sigCurrentTarget] = dataUrl;
    save();
    renderPage();
    sigModalClose();
    toast('Đã lưu chữ ký ✓', 'ok');
  });

  document.getElementById('tvSigModalClose').addEventListener('click', sigModalClose);
  sigModal.addEventListener('click', function (e) { if (e.target === sigModal) sigModalClose(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !sigModal.hidden) sigModalClose();
    if (e.key === 'Escape' && !document.getElementById('tvSaveModal').hidden) closeSaveModal();
  });

  function sigCanvasToTrimmedDataUrl() {
    var w = sigCanvas.width, h = sigCanvas.height;
    var imgData;
    try { imgData = sigCtx.getImageData(0, 0, w, h); }
    catch (err) { return sigCanvas.toDataURL('image/png'); }
    var data = imgData.data;
    var minX = w, minY = h, maxX = 0, maxY = 0, found = false;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var idx = (y * w + x) * 4;
        if (data[idx + 3] > 8) {
          found = true;
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (!found) return null;
    var pad = Math.round(6 * (window.devicePixelRatio || 1));
    minX = Math.max(0, minX - pad);
    minY = Math.max(0, minY - pad);
    maxX = Math.min(w - 1, maxX + pad);
    maxY = Math.min(h - 1, maxY + pad);
    var cw = maxX - minX + 1, ch = maxY - minY + 1;
    var tmp = document.createElement('canvas');
    tmp.width = cw; tmp.height = ch;
    var tctx = tmp.getContext('2d');
    tctx.drawImage(sigCanvas, minX, minY, cw, ch, 0, 0, cw, ch);
    return tmp.toDataURL('image/png');
  }

  app.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-sig-btn]') : null;
    if (!btn) return;
    sigModalOpen(btn.getAttribute('data-sig-btn'));
  });

  /* ------------------------------------------------------------------
   *  XUẤT FILE
   * ------------------------------------------------------------------ */
  function baseFileName(ext) {
    var name = slug(state.hoTen) || 'nhan-vien';
    var d = new Date();
    var stamp = d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' +
                pad2(d.getHours()) + pad2(d.getMinutes());
    return 'ly-lich-thoi-vu_' + name + '_' + stamp + '.' + ext;
  }

  function withFullScale(fn) {
    var page = document.getElementById('tvPage');
    var prevTransform = page.style.transform;
    page.style.transform = 'none';
    return new Promise(function (resolve, reject) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          Promise.resolve().then(fn).then(resolve, reject)
            .finally(function () {
              page.style.transform = prevTransform;
              fitPreview();
            });
        });
      });
    });
  }

  function ensurePdfLib() {
    if (typeof window.html2pdf === 'function') return Promise.resolve();
    toast('Đang tải thư viện PDF…');
    return loadScript(CDN_H2P).then(function () {
      if (typeof window.html2pdf !== 'function') throw new Error('Không khởi tạo được html2pdf');
    });
  }
  function ensureCanvasLib() {
    if (typeof window.html2canvas === 'function') return Promise.resolve();
    toast('Đang tải thư viện ảnh…');
    return loadScript(CDN_H2C).then(function () {
      if (typeof window.html2canvas !== 'function') throw new Error('Không khởi tạo được html2canvas');
    });
  }
  function setBusy(btn, busy, label) {
    if (!btn) return;
    if (busy) {
      btn.dataset.label = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="tv-spin"></span> ' + (label || 'Đang xuất…');
    } else {
      btn.disabled = false;
      if (btn.dataset.label) btn.innerHTML = btn.dataset.label;
    }
  }

  function exportPDF() {
    var btn = document.getElementById('tvBtnPdf');
    setBusy(btn, true, 'Đang tạo PDF…');
    ensurePdfLib()
      .then(function () {
        return withFullScale(function () {
          var el = document.getElementById('tvPage');
          var opt = {
            margin: 0,
            filename: baseFileName('pdf'),
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: {
              scale: 2, useCORS: true, backgroundColor: '#ffffff',
              logging: false, windowWidth: A4_W_PX
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: ['css', 'legacy'] }
          };
          return window.html2pdf().set(opt).from(el).save();
        });
      })
      .then(function () { toast('Đã xuất PDF ✓', 'ok'); })
      .catch(function (err) {
        console.error('[ThoiVu PDF]', err);
        toast('Xuất PDF thất bại: ' + (err && err.message ? err.message : 'lỗi không xác định'), 'err');
      })
      .finally(function () { setBusy(btn, false); });
  }

  function exportImage() {
    var btn = document.getElementById('tvBtnImg');
    setBusy(btn, true, 'Đang tạo ảnh…');
    ensureCanvasLib()
      .then(function () {
        return withFullScale(function () {
          var el = document.getElementById('tvPage');
          return window.html2canvas(el, {
            scale: 2, useCORS: true, backgroundColor: '#ffffff',
            logging: false, windowWidth: A4_W_PX, scrollX: 0, scrollY: 0
          });
        });
      })
      .then(function (canvas) {
        return new Promise(function (resolve, reject) {
          canvas.toBlob(function (blob) {
            if (!blob) return reject(new Error('Không tạo được ảnh'));
            resolve(blob);
          }, 'image/png');
        });
      })
      .then(function (blob) { return shareOrDownload(blob, baseFileName('png')); })
      .then(function (shared) { toast(shared ? 'Đã chia sẻ ảnh ✓' : 'Đã tải ảnh ✓', 'ok'); })
      .catch(function (err) {
        console.error('[ThoiVu IMG]', err);
        toast('Xuất ảnh thất bại: ' + (err && err.message ? err.message : 'lỗi không xác định'), 'err');
      })
      .finally(function () { setBusy(btn, false); });
  }

  function shareOrDownload(blob, filename) {
    var file = null;
    try { file = new File([blob], filename, { type: blob.type }); } catch (e) { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share({
        files: [file],
        title: 'Lý lịch trích ngang nhân viên thời vụ',
        text: 'Lý lịch trích ngang nhân viên thời vụ'
      }).then(function () { return true; })
        .catch(function () { downloadBlob(blob, filename); return false; });
    }
    downloadBlob(blob, filename);
    return Promise.resolve(false);
  }
  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1200);
  }

  function doPrint() {
    var preview = document.getElementById('tvPanelPreview');
    var form = document.getElementById('tvPanelForm');
    var saved = document.getElementById('tvPanelSaved');
    var tabs = $$('.tv-tab', app);
    var wasPreviewActive = preview.classList.contains('is-active');

    function after() {
      if (!wasPreviewActive) {
        preview.classList.remove('is-active');
        form.classList.add('is-active');
        saved.classList.remove('is-active');
        tabs[0].classList.add('is-active');
        tabs[1].classList.remove('is-active');
        tabs[2].classList.remove('is-active');
      }
    }

    if (!wasPreviewActive) {
      preview.classList.add('is-active');
      form.classList.remove('is-active');
      saved.classList.remove('is-active');
      renderPage();
    }

    var page = document.getElementById('tvPage');
    var prevTransform = page.style.transform;
    page.style.transform = 'none';

    setTimeout(function () {
      try { window.print(); }
      catch (e) { toast('Trình duyệt không hỗ trợ in', 'err'); }
      setTimeout(function () {
        page.style.transform = prevTransform;
        fitPreview();
        after();
      }, 400);
    }, 120);
  }

  document.getElementById('tvBtnPdf').addEventListener('click', exportPDF);
  document.getElementById('tvBtnImg').addEventListener('click', exportImage);
  document.getElementById('tvBtnPrint').addEventListener('click', doPrint);

  /* ------------------------------------------------------------------
   *  RESIZE
   * ------------------------------------------------------------------ */
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(fitPreview, 120);
  });
  window.addEventListener('orientationchange', function () {
    setTimeout(fitPreview, 320);
  });

  /* ------------------------------------------------------------------
   *  KHỞI ĐỘNG
   * ------------------------------------------------------------------ */
  function init() {
    restore();
    if (!state.ngayLap) state.ngayLap = todayISO();
    if (!state.gioLam) state.gioLam = '8';
    applyStateToForm();
    renderPage();
    updateLoadedBanner();
    renderSavedList();

    setTimeout(fitPreview, 80);
    setTimeout(fitPreview, 350);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { setTimeout(fitPreview, 60); });
    }
  }

  var __booted = false;
  if (app) app.hidden = true;

  window.ThoiVu = {
    show: function () {
      if (!app) return;
      app.hidden = false;
      if (!__booted) { __booted = true; init(); }
      else { renderPage(); updateLoadedBanner(); renderSavedList(); }
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { fitPreview(); });
      });
    },
    hide: function () {
      if (app) app.hidden = true;
      if (sigModal && !sigModal.hidden) sigModalClose();
      var sm = document.getElementById('tvSaveModal');
      if (sm && !sm.hidden) closeSaveModal();
    }
  };

})();