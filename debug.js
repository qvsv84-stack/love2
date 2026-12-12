/* ============================================================
   Bạch Hổ — bảng debug
   Gom toàn bộ lỗi (JS / mạng / API / trình phát) vào 1 chỗ,
   bấm "Sao chép" là dán được vào chat để báo thợ sửa.
   Không ảnh hưởng gì tới tốc độ hay giao diện khi không mở.
   ============================================================ */
(function () {
  'use strict';
  if (window.__dbgReady) return;
  window.__dbgReady = true;

  const MAX = 150;
  const logs = [];
  let seq = 0;
  let badgeEl = null, panelEl = null, listEl = null, toastEl = null, tipEl = null;

  const pad = (n, w = 2) => String(n).padStart(w, '0');
  const clock = () => {
    const d = new Date();
    return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) + '.' + pad(d.getMilliseconds(), 3);
  };

  /* ── ghi log ── */
  function push(level, msg, detail) {
    seq++;
    logs.push({
      n: seq,
      t: clock(),
      level: String(level || 'INFO').toUpperCase(),
      msg: String(msg == null ? '' : msg),
      detail: detail == null ? '' : String(detail)
    });
    if (logs.length > MAX) logs.splice(0, logs.length - MAX);
    if (panelEl && !panelEl.hidden) paint();
    updateBadge();
  }
  window.__dbg = push;

  /* ── bắt lỗi toàn cục ── */
  window.addEventListener('error', e => {
    const el = e.target;
    if (el && el !== window && el.tagName) {
      const tag = el.tagName.toLowerCase();
      // ảnh bìa chết là chuyện thường, không ghi cho rác
      if (tag === 'img') return;
      push('ERR', 'Không tải được <' + tag + '>', el.currentSrc || el.src || '');
      return;
    }
    const stack = e.error && e.error.stack ? '\n' + e.error.stack : '';
    push('ERR', (e.message || 'Lỗi không rõ') + stack,
      [e.filename, e.lineno ? e.lineno + ':' + e.colno : ''].filter(Boolean).join(':'));
  }, true);

  window.addEventListener('unhandledrejection', e => {
    const r = e.reason;
    push('ERR', 'Promise bị từ chối: ' + ((r && (r.message || r)) || 'không rõ'), (r && r.stack) || '');
  });

  /* ── bắt console.error / warn ── */
  ['error', 'warn'].forEach(k => {
    const orig = console[k] ? console[k].bind(console) : function () {};
    console[k] = function () {
      try {
        push(k === 'error' ? 'ERR' : 'WARN', [...arguments].map(a => {
          if (a instanceof Error) return a.message + (a.stack ? '\n' + a.stack : '');
          if (a && typeof a === 'object') { try { return JSON.stringify(a); } catch (_) { return String(a); } }
          return String(a);
        }).join(' '));
      } catch (_) {}
      orig.apply(console, arguments);
    };
  });

  /* ── bắt fetch lỗi / status xấu ── */
  const origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function (input, init) {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      const t0 = (window.performance || Date).now();
      let p;
      try { p = origFetch.apply(this, arguments); } catch (err) {
        push('NET', 'Không gọi được: ' + ((err && err.message) || err), url);
        throw err;
      }
      return p.then(r => {
        const ms = Math.round(((window.performance || Date).now()) - t0);
        if (!r.ok) push('NET', 'HTTP ' + r.status + (r.statusText ? ' ' + r.statusText : ''), url + ' · ' + ms + 'ms');
        return r;
      }, err => {
        const ms = Math.round(((window.performance || Date).now()) - t0);
        push('NET', 'Kết nối thất bại: ' + ((err && err.message) || err), url + ' · ' + ms + 'ms');
        throw err;
      });
    };
  }

  /* ── thông tin máy ── */
  function lines(list) { return list.filter(Boolean).join('\n'); }

  function deviceInfo() {
    const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection || {};
    const s = window.__S, cfg = window.__CFG;
    let api = '—';
    if (s && cfg) {
      api = (cfg.apis[s.line] || '?') + '  (đường ' + (s.line + 1) + '/' + cfg.apis.length + ')';
      if (s.dead && s.dead.size) api += ' · chết: ' + [...s.dead].map(i => i + 1).join(',');
    }
    return lines([
      'Thời điểm : ' + new Date().toLocaleString('vi-VN'),
      'Trang     : ' + location.href,
      'Màn hình  : ' + innerWidth + '×' + innerHeight + ' @' + (window.devicePixelRatio || 1) + 'x' +
        ' · cửa sổ ' + document.documentElement.clientWidth + '×' + document.documentElement.clientHeight,
      'Thiết bị  : ' + (navigator.userAgent || '—'),
      'Ngôn ngữ  : ' + (navigator.language || '—') + ' · nền tảng ' + (navigator.platform || '—'),
      'Mạng      : ' + (c.effectiveType || '?') + (c.downlink ? ' · ' + c.downlink + 'Mb/s' : '') +
        (c.rtt ? ' · ' + c.rtt + 'ms' : '') + (navigator.onLine === false ? ' · OFFLINE' : ''),
      'Đường API : ' + api,
      'hls.js    : ' + (window.Hls ? 'có ' + (Hls.version || '') : 'KHÔNG có'),
      'Cuộn trang: ' + Math.round(scrollY) + 'px · tài liệu ' + document.body.scrollHeight + 'px'
    ]);
  }

  function buildText() {
    const head = '===== BẠCH HỔ · DEBUG =====\n' + deviceInfo();
    if (!logs.length) return head + '\n----------------------------\n(chưa có lỗi nào được ghi)\n============================';
    const body = logs.map(l => '[' + l.t + '] ' + l.level + ' ' + l.msg + (l.detail ? '\n            ↳ ' + l.detail : '')).join('\n');
    return head + '\n----------------------------\n' + body + '\n============================\nTổng: ' + logs.length + ' dòng';
  }

  /* ── copy / chia sẻ ── */
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    ta.remove();
    return ok;
  }

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toastEl.classList.remove('on'), 2600);
  }

  function download() {
    const blob = new Blob([buildText()], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'bachho-loi-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    toast('Đã tải file lỗi về máy');
  }

  /* ── vẽ bảng ── */
  function paint() {
    if (!listEl) return;
    tipEl.textContent = logs.length ? logs.length + ' dòng · mới nhất ở dưới' : 'Chưa có lỗi nào được ghi';
    listEl.textContent = logs.length
      ? logs.map(l => '[' + l.t + '] ' + l.level + ' ' + l.msg + (l.detail ? '\n    ↳ ' + l.detail : '')).join('\n')
      : 'Chưa có lỗi nào.\n\nNếu trang bị lỗi, bấm "Sao chép" rồi dán vào chat nhé.';
    listEl.scrollTop = listEl.scrollHeight;
  }

  function updateBadge() {
    if (!badgeEl) return;
    const errs = logs.filter(l => l.level === 'ERR' || l.level === 'NET').length;
    badgeEl.dataset.n = errs;
    badgeEl.classList.toggle('has-err', errs > 0);
    const n = badgeEl.querySelector('.dbg-n');
    if (n) n.textContent = errs > 99 ? '99+' : (errs || '');
  }

  function build() {
    if (document.getElementById('dbgBtn')) return;

    /* nút tròn góc trái dưới */
    const btn = document.createElement('button');
    btn.id = 'dbgBtn';
    btn.type = 'button';
    btn.title = 'Bảng lỗi (bấm để xem / copy gửi thợ sửa)';
    btn.setAttribute('aria-label', btn.title);
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M8 6.5a4 4 0 0 1 8 0v1h-8z"/><path d="M6 12h12M7 17h10"/>' +
      '<path d="M9 10.5v2M15 10.5v2"/><circle cx="12" cy="3.6" r=".9" fill="currentColor" stroke="none"/>' +
      '<path d="M5 8.5 3 7M19 8.5 21 7M5 16l-2 1.5M19 16l2 1.5"/></svg>' +
      '<span class="dbg-n"></span>';
    btn.addEventListener('click', openPanel);
    document.body.appendChild(btn);
    badgeEl = btn;

    /* đang mở trình phát thì ẩn nút, không đè lên điều khiển video */
    const mask = document.getElementById('pmask');
    if (mask && window.MutationObserver) {
      const sync = () => { btn.style.display = mask.hidden ? '' : 'none'; };
      new MutationObserver(sync).observe(mask, { attributes: true, attributeFilter: ['hidden'] });
      sync();
    }

    /* bảng */
    const p = document.createElement('div');
    p.id = 'dbgPanel';
    p.hidden = true;
    p.innerHTML =
      '<div class="dbg-box" role="dialog" aria-modal="true" aria-label="Bảng lỗi">' +
        '<div class="dbg-hd">' +
          '<b>Bảng lỗi</b>' +
          '<span class="dbg-tip" id="dbgTip">—</span>' +
          '<button type="button" class="dbg-x" id="dbgClose" aria-label="Đóng">✕</button>' +
        '</div>' +
        '<div class="dbg-acts">' +
          '<button type="button" class="dbg-b main" id="dbgCopy">Sao chép</button>' +
          '<button type="button" class="dbg-b" id="dbgShare">Chia sẻ</button>' +
          '<button type="button" class="dbg-b" id="dbgSave">Tải .txt</button>' +
          '<button type="button" class="dbg-b ghost" id="dbgClear">Xoá log</button>' +
        '</div>' +
        '<pre class="dbg-log" id="dbgLog"></pre>' +
        '<div class="dbg-ft">Bấm <b>Sao chép</b> rồi dán vào chat để báo lỗi. Thông tin chỉ gồm lỗi &amp; cấu hình máy, không có gì riêng tư.</div>' +
        '<div class="dbg-toast" id="dbgToast"></div>' +
      '</div>';
    document.body.appendChild(p);
    panelEl = p;
    listEl = p.querySelector('#dbgLog');
    toastEl = p.querySelector('#dbgToast');
    tipEl = p.querySelector('#dbgTip');

    p.querySelector('#dbgClose').addEventListener('click', closePanel);
    p.addEventListener('click', e => { if (e.target === p) closePanel(); });
    p.querySelector('#dbgCopy').addEventListener('click', async () => {
      const text = buildText();
      const ok = await copyText(text);
      if (ok) toast('Đã sao chép ✓ dán vào chat gửi nhé');
      else {
        // máy chặn clipboard → chọn sẵn để bấm giữ copy
        const r = document.createRange();
        r.selectNodeContents(listEl);
        const sel = window.getSelection();
        sel.removeAllRanges(); sel.addRange(r);
        toast('Máy chặn copy tự động — bấm giữ vào khung chữ rồi Copy');
      }
    });
    p.querySelector('#dbgShare').addEventListener('click', async () => {
      const text = buildText();
      if (navigator.share) {
        try { await navigator.share({ title: 'Bạch Hổ · báo lỗi', text }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
      }
      const ok = await copyText(text);
      toast(ok ? 'Đã sao chép ✓' : 'Máy không hỗ trợ chia sẻ — bấm giữ để copy');
    });
    p.querySelector('#dbgSave').addEventListener('click', download);
    p.querySelector('#dbgClear').addEventListener('click', () => {
      logs.length = 0; seq = 0;
      paint(); updateBadge();
      toast('Đã xoá log');
    });
  }

  function openPanel() {
    build();
    panelEl.hidden = false;
    document.body.style.overflow = 'hidden';
    paint();
  }

  function closePanel() {
    if (!panelEl) return;
    panelEl.hidden = true;
    document.body.style.overflow = '';
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && panelEl && !panelEl.hidden) closePanel();
  });

  /* nút hiện sau khi trang tải xong, tránh nháy */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(build, 600));
  } else {
    setTimeout(build, 600);
  }

  /* lỗi đầu tiên trước khi bảng được dựng → dựng sớm */
  const _p = push;
  window.__dbg = function (level, msg, detail) {
    _p(level, msg, detail);
    if (!document.getElementById('dbgBtn') && document.body) build();
  };
})();
