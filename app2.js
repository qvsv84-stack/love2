/* ============================================================
   Bạch Hổ — cấu hình
   ============================================================ */
const CFG = {
  apis: ['/api/', '/api2/', '/api3/'],   // dòng 1/2/3 trong .api-proxy
  pageSize: 24,
  chips: [
    { label: 'Bạch hổ',    q: { wd: '白虎' } },
    { label: 'Không lông', q: { wd: '无毛' } },
    { label: 'Mình dây',   q: { wd: '苗条' } },
    { label: 'Thon gầy',   q: { wd: '纤细' } },
    { label: 'Chân dài',   q: { wd: '美腿' } },
    { label: 'Trung Quốc', q: { wd: '国产' } },
    { label: 'Nhật Bản',   q: { wd: '日本' } }
  ]
};
window.__CFG = CFG;

const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ── gọi API, tự chuyển đường khi đường chính chết ── */
async function api(params, allowFailover = true) {
  const build = base => {
    const u = new URL(base, location.origin);
    Object.entries(params).forEach(([k, v]) => v != null && u.searchParams.set(k, v));
    return u;
  };
  try {
    const r = await fetch(build(CFG.apis[S.line]), { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } catch (e) {
    const u = build(CFG.apis[S.line]);
    window.__dbg && __dbg('API', 'Đường ' + (S.line + 1) + ' lỗi: ' + (e && e.message || e), u.href);
    if (allowFailover) {
      for (let i = S.line + 1; i < CFG.apis.length; i++) {
        if (S.dead.has(i)) continue;
        try {
          const r2 = await fetch(build(CFG.apis[i]), { headers: { Accept: 'application/json' } });
          if (!r2.ok) { S.dead.add(i); continue; }
          S.line = i;
          window.__dbg && __dbg('API', 'Đã chuyển sang đường ' + (i + 1), build(CFG.apis[i]).href);
          return await r2.json();
        } catch (_) { S.dead.add(i); }
      }
    }
    throw e;
  }
}

const S = {
  chip: 0, kw: '', page: 1, pages: 1, total: 0, list: [],
  loading: false, line: 0, dead: new Set()
};
window.__S = S;

const skeleton = (n = 18) => `<div class="grid">${'<div class="sk"></div>'.repeat(n)}</div>`;

/* ── thẻ phim ── */
function card(v) {
  const tag = v.vod_remarks || '';
  const cat = v.type_name || '';
  const yr = (v.vod_time || '').slice(0, 4);
  const code = (v.vod_name || '').match(/^[A-Z]{2,5}[-\s]?\d{2,5}/i);
  return `<article class="card" data-id="${v.vod_id}" tabindex="0">
    <div class="thumb">
      ${code ? `<span class="badge badge-code">${esc(code[0])}</span>` : ''}
      ${tag ? `<span class="badge badge-mark">${esc(tag)}</span>` : ''}
      <img data-src="${esc(v.vod_pic || '')}" alt="${esc(v.vod_name)}" loading="lazy">
      <span class="play-hint"><span>
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
      </span></span>
    </div>
    <div class="c-name">${esc(v.vod_name)}</div>
    <div class="c-sub">
      ${cat ? `<span class="c-cat">${esc(cat)}</span>` : ''}
      ${yr ? `<span>${yr}</span>` : ''}
    </div>
  </article>`;
}

/* ── ảnh tải dần ── */
const io = new IntersectionObserver(es => {
  es.forEach(e => {
    if (!e.isIntersecting) return;
    const img = e.target;
    io.unobserve(img);
    const s = img.dataset.src;
    if (!s) { img.style.display = 'none'; return; }
    img.src = s;
    img.onload = () => img.classList.add('in');
    img.onerror = () => { img.style.display = 'none'; img.parentElement.classList.add('noimg'); };
  });
}, { rootMargin: '300px' });

const bindLazy = root => $$('img[data-src]', root).forEach(i => io.observe(i));

/* ── danh mục ── */
function renderCats() {
  $('#catsIn').innerHTML = CFG.chips.map((c, i) =>
    `<button class="cat${i === S.chip && !S.kw ? ' on' : ''}" data-i="${i}">${esc(c.label)}</button>`
  ).join('');
}

/* ── danh sách ── */
function query() {
  if (S.kw) return { wd: S.kw };
  return CFG.chips[S.chip]?.q || {};
}

async function load(reset = false) {
  if (S.loading) return;
  S.loading = true;
  const app = $('#app');
  if (reset) { S.page = 1; S.list = []; app.innerHTML = skeleton(); }

  try {
    const d = await api({ ac: 'videolist', pg: S.page, pagesize: CFG.pageSize, ...query() });
    S.pages = d.pagecount || 1;
    S.total = d.total || 0;
    S.list.push(...(d.list || []));
    render();
  } catch (e) {
    window.__dbg && __dbg('ERR', 'Tải danh sách thất bại: ' + (e && e.message || e), 'trang ' + S.page + ' · ' + JSON.stringify(query()));
    app.innerHTML = state('fail', 'Không tải được nội dung', 'Kiểm tra kết nối rồi thử lại');
  } finally {
    S.loading = false;
  }
}

function state(kind, title, sub) {
  const ico = kind === 'empty'
    ? '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'
    : '<circle cx="12" cy="12" r="10"/><path d="M12 8v5M12 16h.01"/>';
  return `<div class="state">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">${ico}</svg>
    <p>${esc(title)}</p><small>${esc(sub)}</small></div>`;
}

function hero(v) {
  if (!v) return '';
  return `<section class="hero">
    <div class="hero-poster" data-id="${v.vod_id}">
      <img src="${esc(v.vod_pic || '')}" alt="${esc(v.vod_name)}" onerror="this.style.display='none'">
      <span class="hero-play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>
    </div>
    <div class="hero-txt">
      <span class="eyebrow">Đang chọn lọc · 18+</span>
      <h1>${esc(v.vod_name)}</h1>
      <p class="hero-meta">${[v.type_name, (v.vod_time || '').slice(0, 4), v.vod_remarks].filter(Boolean).map(esc).join(' · ')}</p>
      <p class="hero-note">Tuyển tập Trung Quốc và Nhật Bản — dáng mình dây, không lông. Bấm để xem ngay.</p>
      <button class="hero-btn" data-id="${v.vod_id}">Xem ngay</button>
      <p class="hero-count">${S.total ? S.total.toLocaleString('vi-VN') + ' phim trong mục này' : ''}</p>
    </div>
  </section>`;
}

function render() {
  const app = $('#app');
  if (!S.list.length) {
    app.innerHTML = state('empty', S.kw ? `Không tìm thấy «${S.kw}»` : 'Mục này chưa có nội dung', 'Thử từ khoá hoặc mục khác');
    return;
  }
  const isHome = !S.kw && S.chip === 0;
  const feat = isHome && S.page === 1 ? S.list[0] : null;
  const items = feat ? S.list.slice(1) : S.list;
  const head = S.kw
    ? `Kết quả: ${S.kw}`
    : (FEED_TITLE()[S.chip] || CFG.chips[S.chip].label);

  app.innerHTML = `
    ${feat ? hero(feat) : `<div class="sec-hd"><h1>${esc(head)}</h1></div>`}
    <div class="sec-bar">
      <h2>${esc(feat ? 'Mới cập nhật' : head)}</h2>
      <span class="meta">${S.total.toLocaleString('vi-VN')} phim · trang ${S.page}/${S.pages}</span>
    </div>
    <div class="grid">${items.map(card).join('')}</div>
    ${S.page < S.pages ? '<div class="more"><button id="moreBtn">Xem thêm</button></div>' : ''}`;
  bindLazy(app);
  window.scrollTo({ top: 0, behavior: S.page > 1 ? 'auto' : 'auto' });
}

// tiêu đề riêng cho vài mục đầu
function FEED_TITLE() {
  return {
    0: 'Bạch hổ · không lông',
    1: 'Không lông',
    2: 'Mình dây',
    3: 'Thon gầy',
    4: 'Chân dài',
    5: 'Phim Trung Quốc',
    6: 'Phim Nhật Bản'
  };
}

/* ── trình phát ── */
let hls = null, playTimer = null;

const hideFallback = () => {
  clearTimeout(playTimer);
  $('#pfall').hidden = true;
  $('#video').setAttribute('controls', '');
};

const hasOtherLine = () => CFG.apis.some((_, i) => i !== S.line && !S.dead.has(i));

function showFallback(url, why, tip) {
  window.__dbg && __dbg('PLAYER', why || 'Không mở được video', (url || 'không có URL') + ' · đường ' + (S.line + 1));
  $('#pfWhy').textContent = why || 'Đường này tạm thời không mở được';
  $('#pfTip').textContent = tip || 'Máy chủ nguồn phim đang lỗi, thử tập khác hoặc phim khác';
  const a = $('#pfLink');
  if (url) { a.href = url; a.hidden = false; } else { a.hidden = true; }
  $('#pfSwitch').hidden = !hasOtherLine();
  $('#pfall').hidden = false;
  $('#video').removeAttribute('controls');
}

function src(url) {
  const video = $('#video');
  hideFallback();
  if (hls) { hls.destroy(); hls = null; }

  clearTimeout(playTimer);
  playTimer = setTimeout(() => {
    if (video.readyState < 2) {
      showFallback(url, 'Đường này tạm thời không mở được',
        'Máy chủ nguồn phim không phản hồi — thử đổi đường dẫn hoặc mở bằng trình phát ngoài');
    }
  }, 12000);
  video.oncanplay = () => clearTimeout(playTimer);

  if (window.Hls?.isSupported()) {
    hls = new Hls({ maxBufferLength: 30 });
    hls.loadSource(url);
    hls.attachMedia(video);
    hls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => {}));
    hls.on(Hls.Events.ERROR, (_, d) => {
      window.__dbg && __dbg(d.fatal ? 'HLS' : 'HLS-warn', 'HLS ' + d.type + ' / ' + (d.details || '?'),
        (d.fatal ? 'fatal · ' : '') + (d.response && d.response.url || url));
      if (!d.fatal) return;
      if (d.type === Hls.ErrorTypes.NETWORK_ERROR && !hls._retried) { hls._retried = true; hls.startLoad(); return; }
      if (d.type === Hls.ErrorTypes.MEDIA_ERROR && !hls._recovered) { hls._recovered = true; hls.recoverMediaError(); return; }
      showFallback(url, 'Đường này tạm thời không mở được',
        'Nguồn phim đang lỗi, thử tập khác hoặc phim khác; cũng có thể mở bằng trình phát ngoài');
    });
  } else {
    video.src = url;
    video.onerror = () => {
      const v = $('#video');
      window.__dbg && __dbg('VIDEO', 'Video lỗi (mã ' + (v.error && v.error.code) + ')', url + ' · readyState ' + v.readyState);
      showFallback(url, 'Đường này tạm thời không mở được');
    };
  }
  video.play().catch(() => {});
}

function closePlayer() {
  $('#pmask').hidden = true;
  hideFallback();
  document.body.style.overflow = '';
  const v = $('#video');
  v.pause(); v.removeAttribute('src'); v.load();
  if (hls) { hls.destroy(); hls = null; }
}

// tách "tên$url" — dùng lastIndexOf vì url có thể chứa dấu $
function parseEps(raw) {
  return String(raw || '').split('$$$')[0].split('#').map(seg => {
    const i = seg.lastIndexOf('$');
    if (i < 0) return null;
    const name = seg.slice(0, i).trim() || 'Xem';
    const url = seg.slice(i + 1).trim();
    return /^https?:\/\//i.test(url) ? { name, url } : null;
  }).filter(Boolean);
}

async function play(id) {
  const mask = $('#pmask');
  mask.hidden = false;
  document.body.style.overflow = 'hidden';
  $('#pTitle').textContent = 'Đang tải…';
  $('#eps').innerHTML = '';
  hideFallback();

  try {
    let v = S.list.find(x => String(x.vod_id) === String(id));
    if (!v?.vod_play_url) {
      const d = await api({ ac: 'detail', ids: id });
      v = d.list?.[0];
    }
    if (!v) throw new Error('no data');
    $('#pTitle').textContent = v.vod_name || 'Đang xem';

    const eps = parseEps(v.vod_play_url);
    if (!eps.length) throw new Error('no source');

    if (eps.length > 1) {
      $('#eps').innerHTML = eps.map((e, i) =>
        `<button class="ep${i === 0 ? ' on' : ''}" data-u="${esc(e.url)}">${esc(e.name)}</button>`).join('');
    }
    src(eps[0].url);
  } catch (e) {
    window.__dbg && __dbg('ERR', 'Mở phim thất bại (id ' + id + '): ' + (e && e.message || e), (e && e.stack) || '');
    $('#pTitle').textContent = 'Đang xem';
    showFallback('', 'Phim này chưa có địa chỉ phát', 'Chọn phim khác, các phim còn lại không bị ảnh hưởng');
  }
}

async function switchLine() {
  const cur = S.line;
  for (let k = 1; k <= CFG.apis.length; k++) {
    const i = (cur + k) % CFG.apis.length;
    if (i === cur || S.dead.has(i)) continue;
    S.line = i;
    try {
      const d = await api({ ac: 'list' }, false);
      if (!d || !(d.class || d.list)) throw new Error('empty');
      closePlayer();
      S.chip = 0; S.kw = ''; S.page = 1; S.list = [];
      if ($('#q')) { $('#q').value = ''; $('#clr').hidden = true; }
      renderCats(); load(true);
      return;
    } catch (_) { S.dead.add(i); }
  }
  S.line = cur;
  $('#pfWhy').textContent = 'Các đường khác cũng không kết nối được';
  $('#pfTip').textContent = 'Bên cung cấp phim có thể đang bảo trì, vài phút nữa thử lại';
  $('#pfSwitch').hidden = true;
}

/* ── sự kiện ── */
document.addEventListener('click', e => {
  const chip = e.target.closest('.cat');
  if (chip) {
    S.chip = +chip.dataset.i; S.kw = ''; S.page = 1; S.list = [];
    if ($('#q')) { $('#q').value = ''; $('#clr').hidden = true; }
    renderCats();
    $('#app').innerHTML = skeleton();
    load(true);
    return;
  }

  const playable = e.target.closest('.card, .hero-poster, .hero-btn');
  if (playable) {
    const id = playable.dataset.id;
    if (id) play(id);
    return;
  }

  if (e.target.closest('#moreBtn')) { S.page++; load(); return; }

  const ep = e.target.closest('.ep');
  if (ep) { $$('.ep').forEach(x => x.classList.remove('on')); ep.classList.add('on'); src(ep.dataset.u); return; }

  if (e.target.closest('#pfSwitch')) { switchLine(); return; }
  if (e.target.closest('#pclose') || e.target === $('#pmask')) { closePlayer(); return; }
  if (e.target.closest('#clr')) { $('#q').value = ''; $('#clr').hidden = true; S.kw = ''; S.page = 1; load(true); return; }

  if (e.target.closest('#menuBtn')) {
    const c = $('#cats');
    c.style.display = c.style.display === 'none' ? '' : 'none';
  }
});

document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#pmask').hidden) closePlayer(); });

let timer;
$('#q').addEventListener('input', e => {
  $('#clr').hidden = !e.target.value;
  clearTimeout(timer);
  timer = setTimeout(() => {
    S.kw = e.target.value.trim(); S.page = 1; S.list = [];
    renderCats(); $('#app').innerHTML = skeleton(); load(true);
  }, 430);
});
$('#searchForm').addEventListener('submit', e => e.preventDefault());

/* ── khởi động ── */
renderCats();
$('#app').innerHTML = skeleton();
window.__dbg && __dbg('INFO', 'Trang khởi động', location.href + ' · màn hình ' + innerWidth + '×' + innerHeight);
load(true);
