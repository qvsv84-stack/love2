/* ============================================================
   Bạch Hổ — cấu hình
   ============================================================ */
const CFG = {
  apis: ['/api/', '/api2/', '/api3/'],   // dòng 1/2/3 trong .api-proxy
  pageSize: 24,
  chips: [
    { label: 'Bạch hổ',      q: { wd: '白虎' } },
    { label: 'Không lông',   q: { wd: '无毛' } },
    { label: 'Mình dây',     q: { wd: '苗条' } },
    { label: 'Thon gầy',     q: { wd: '纤细' } },
    { label: 'Chân dài',     q: { wd: '美腿' } },
    { label: 'Gái xinh Việt', multi: ['越南'], tag: 'VN' },
    { label: 'Trung Quốc',   q: { wd: '国产' } },
    { label: 'Nhật Bản',     q: { wd: '日本' } }
  ]
};
window.__CFG = CFG;

/* ============================================================
   Tìm kiếm tiếng Việt → từ khoá gốc của nguồn phim
   Nguồn phim đặt tên bằng tiếng Trung/Nhật, gõ tiếng Việt vào
   thì trước đây không ra gì. Ở đây dịch ý sang các từ tương ứng
   rồi tìm song song nhiều từ, gộp và xếp hạng lại.
   ============================================================ */
const norm = s => String(s || '').toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/đ/g, 'd')
  .replace(/[^a-z0-9\s]/g, ' ')
  .replace(/\s+/g, ' ').trim();

/* k: cách nói tiếng Việt (đã bỏ dấu) · t: từ tương đương bên nguồn
   pri: 2 = từ hẹp, chỉ lấy kết quả của nó khi đã đủ nhiều (vd: Việt Nam) */
const VI_DICT = [
  { k: ['viet nam', 'viet', 'vn', 'gai viet', 'gai viet nam', 'vietnamese'],
    t: ['越南'], pri: 3, tag: 'Việt Nam' },
  { k: ['gai xinh', 'xinh', 'xinh dep', 'gai dep', 'hot girl', 'girl xinh', 'my nu', 'nguoi dep', 'chanh sua'],
    t: ['正妹', '美女', '颜值'], pri: 1, tag: 'gái xinh' },
  { k: ['khong long', 'sach se', 'nhan minh', 'bach ho', 'khong co long'],
    t: ['无毛', '白虎'], pri: 1, tag: 'không lông' },
  { k: ['minh day', 'om', 'gay', 'mong', 'thon gay', 'eo thon'],
    t: ['苗条', '纤细'], pri: 1, tag: 'mình dây' },
  { k: ['chan dai', 'dai chan', 'chan thon'],
    t: ['美腿', '长腿'], pri: 1, tag: 'chân dài' },
  { k: ['vu to', 'nguc to', 'bup be', 'khung'],
    t: ['巨乳', '大奶'], pri: 1, tag: 'vú to' },
  { k: ['mong to', 'dit to', 'to tron'],
    t: ['肥臀', '大屁股'], pri: 1, tag: 'mông to' },
  { k: ['trung quoc', 'tau', 'china', 'noi dia'],
    t: ['国产', '中国'], pri: 1, tag: 'Trung Quốc' },
  { k: ['nhat ban', 'nhat', 'japan', 'jp'],
    t: ['日本'], pri: 1, tag: 'Nhật Bản' },
  { k: ['han quoc', 'han', 'korea'],
    t: ['韩国'], pri: 1, tag: 'Hàn Quốc' },
  { k: ['dai loan', 'dai loan妹', 'taiwan'],
    t: ['台湾'], pri: 1, tag: 'Đài Loan' },
  { k: ['thai lan', 'thai'],
    t: ['泰国', '东南亚'], pri: 1, tag: 'Thái Lan' },
  { k: ['sinh vien', 'nu sinh', 'hoc sinh', 'hoc duong', 'schoolgirl'],
    t: ['学生', '校园'], pri: 1, tag: 'nữ sinh' },
  { k: ['y ta', 'co y ta', 'nurse'],
    t: ['护士'], pri: 1, tag: 'y tá' },
  { k: ['co giao', 'giao vien', 'teacher'],
    t: ['老师', '教师'], pri: 1, tag: 'cô giáo' },
  { k: ['thu ky', 'van phong', 'ol', 'cong so'],
    t: ['秘书', '职业装'], pri: 1, tag: 'thư ký' },
  { k: ['vo', 'me', 'phu nu', 'nhan tinh'],
    t: ['人妻', '熟女'], pri: 1, tag: 'vợ / phụ nữ' },
  { k: ['loan luan', 'anh em'],
    t: ['乱伦'], pri: 1, tag: 'loạn luân' },
  { k: ['cuong hiep', 'hiep dam', 'hiep'],
    t: ['强奸'], pri: 1, tag: 'cưỡng hiếp' },
  { k: ['thu dam', 'dam dang', 'cuong'],
    t: ['痴女', '淫荡'], pri: 1, tag: 'dâm' },
  { k: ['les', 'dong tinh nu', 'bong'],
    t: ['女同性恋', '女同'], pri: 1, tag: 'les' },
  { k: ['dong tinh nam', 'gay sex', 'gay nam'],
    t: ['男同性恋'], pri: 1, tag: 'gay' },
  { k: ['cosplay', 'hoa trang'],
    t: ['Cosplay'], pri: 1, tag: 'cosplay' },
  { k: ['mac ao', 'sexy', 'goi cam', 'noi y', 'do lot'],
    t: ['内衣', '丝袜', '制服'], pri: 1, tag: 'nội y' },
  { k: ['di nhau', 'quay len', 'quay lau', 'trom'],
    t: ['偷拍', '自拍'], pri: 1, tag: 'quay lén' },
  { k: ['livestream', 'stream', 'hot streamer', 'idol'],
    t: ['主播', '直播'], pri: 1, tag: 'livestream' },
  { k: ['tham hoa', '91', 'hai phong'],
    t: ['探花', '91'], pri: 1, tag: '探花' },
  { k: ['khong che', 'che'],
    t: ['无码'], pri: 1, tag: 'không che' },
  { k: ['co che', 'che mo'],
    t: ['有码', '中文字幕'], pri: 1, tag: 'có che' },
  { k: ['phu de', 'sub', 'viet sub'],
    t: ['中文字幕'], pri: 1, tag: 'phụ đề' },
  { k: ['dien vien', 'idol jav', 'jav'],
    t: ['女优'], pri: 1, tag: 'diễn viên' },
  { k: ['2d', 'anime', 'hoat hinh'],
    t: ['卡通', '动画'], pri: 1, tag: 'hoạt hình' }
];


const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ── gọi API, tự chuyển đường khi đường chính chết ── */
const buildUrl = (base, params) => {
  const u = new URL(base, location.origin);
  Object.entries(params).forEach(([k, v]) => v != null && u.searchParams.set(k, v));
  return u;
};

/* gọi đúng một đường chỉ định (dùng khi cần gộp nhiều đường) */
async function apiAt(i, params) {
  const r = await fetch(buildUrl(CFG.apis[i], params), { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return await r.json();
}

async function api(params, allowFailover = true) {
  const build = base => buildUrl(base, params);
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

/* ── dịch câu tìm tiếng Việt sang từ khoá của nguồn ── */
function expand(qRaw) {
  const raw = String(qRaw || '').trim();
  const nq = ' ' + norm(raw) + ' ';
  const hits = VI_DICT
    .filter(e => e.k.some(k => nq.includes(' ' + k + ' ')))
    .sort((a, b) => Math.max(...b.k.map(k => k.length)) - Math.max(...a.k.map(k => k.length)));

  const terms = [], focus = [], tags = [];
  if (raw && !/^[\s]*$/.test(raw)) { terms.push(raw); focus.push(false); }
  for (const e of hits) {
    for (const t of e.t) {
      if (terms.includes(t)) continue;
      terms.push(t); focus.push(e.pri >= 2);
    }
    tags.push(e.tag);
  }
  return {
    terms: terms.slice(0, 4),
    focus: focus.slice(0, 4),
    note: [...new Set(tags)].join(' · '),
    hits: hits.length
  };
}

const S = {
  chip: 0, kw: '', page: 1, pages: 1, total: 0, list: [],
  loading: false, line: 0, dead: new Set(),
  terms: [], note: ''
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

const dedupeKey = v => norm(v.vod_name) || ('id' + String(v.vod_id || ''));

/* tìm tiếng Việt: dịch sang nhiều từ tương đương, tìm song song rồi gộp */
async function loadSearch() {
  const ex = expand(S.kw);
  S.note = ex.note;
  S.terms = ex.terms.slice();
  const terms = ex.terms.length ? ex.terms : [S.kw];
  const per = Math.max(10, Math.ceil(CFG.pageSize / terms.length) + 6);

  const res = await Promise.allSettled(terms.map(t =>
    api({ ac: 'videolist', pg: S.page, pagesize: per, wd: t })));

  const map = new Map();
  let maxPage = 1, focusPage = 1, total = 0, focusTotal = 0, alive = 0;

  res.forEach((r, ti) => {
    if (r.status !== 'fulfilled' || !r.value) return;
    const d = r.value;
    alive++;
    maxPage = Math.max(maxPage, d.pagecount || 1);
    if (ex.focus[ti]) {
      focusPage = Math.max(focusPage, d.pagecount || 1);
      focusTotal = Math.max(focusTotal, d.total || 0);
    }
    total += d.total || 0;
    (d.list || []).forEach((v, ri) => {
      if (!v || !v.vod_id) return;
      const k = dedupeKey(v);
      let it = map.get(k);
      if (!it) { it = { v, hits: 0, score: 0, focusHit: false }; map.set(k, it); }
      it.hits++;
      it.score += (terms.length - ti) * 12 - ri;
      if (ex.focus[ti]) it.focusHit = true;
    });
  });

  if (!alive) throw new Error('không đường nào trả dữ liệu');

  let arr = [...map.values()];
  // từ hẹp (vd "Việt Nam") đủ nhiều thì chỉ lấy kết quả của nó, khỏi lẫn phim nước khác
  const focusItems = arr.filter(x => x.focusHit);
  const useFocus = focusItems.length >= Math.min(8, CFG.pageSize / 2);
  if (useFocus) arr = focusItems;

  arr.sort((a, b) => b.hits - a.hits || b.score - a.score);

  S.pages = Math.max(1, useFocus ? focusPage : maxPage);
  S.total = useFocus ? Math.max(focusTotal, focusItems.length) : Math.max(total, arr.length);
  S.list.push(...arr.map(x => x.v));
}

/* mục gộp nhiều từ khoá + nhiều đường nguồn: Gái xinh Việt */
async function loadMulti(chip) {
  const lines = CFG.apis.map((_, i) => i).filter(i => !S.dead.has(i));
  const jobs = [];
  for (const t of chip.multi) for (const li of lines) jobs.push({ t, li });

  const res = await Promise.allSettled(jobs.map(j =>
    apiAt(j.li, { ac: 'videolist', pg: S.page, pagesize: CFG.pageSize, wd: j.t })));

  const map = new Map();
  let maxPage = 1, total = 0, alive = 0;

  res.forEach(r => {
    if (r.status !== 'fulfilled' || !r.value) return;
    const d = r.value;
    alive++;
    maxPage = Math.max(maxPage, d.pagecount || 1);
    total = Math.max(total, d.total || 0);
    (d.list || []).forEach(v => {
      if (!v || !v.vod_id) return;
      const k = dedupeKey(v);
      if (!map.has(k)) map.set(k, v);
    });
  });

  if (!alive) throw new Error('không đường nào trả dữ liệu');

  const arr = [...map.values()].sort((a, b) =>
    String(b.vod_time || '').localeCompare(String(a.vod_time || '')));

  S.pages = Math.max(1, maxPage);
  S.total = Math.max(total, arr.length);
  S.list.push(...arr.slice(0, CFG.pageSize));
}

async function load(reset = false) {
  if (S.loading) return;
  S.loading = true;
  const app = $('#app');
  if (reset) { S.page = 1; S.list = []; S.note = ''; S.terms = []; app.innerHTML = skeleton(); }

  try {
    if (S.kw) {
      await loadSearch();
    } else if (CFG.chips[S.chip]?.multi) {
      await loadMulti(CFG.chips[S.chip]);
    } else {
      const d = await api({ ac: 'videolist', pg: S.page, pagesize: CFG.pageSize, ...query() });
      S.pages = d.pagecount || 1;
      S.total = d.total || 0;
      S.list.push(...(d.list || []));
    }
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
      <p class="hero-note">Trung Quốc · Nhật Bản · Việt Nam — dáng mình dây, không lông. Bấm để xem ngay.</p>
      <button class="hero-btn" data-id="${v.vod_id}">Xem ngay</button>
      <p class="hero-count">${S.total ? S.total.toLocaleString('vi-VN') + ' phim trong mục này' : ''}</p>
    </div>
  </section>`;
}

function render() {
  const app = $('#app');
  if (!S.list.length) {
    app.innerHTML = emptyBox();
    return;
  }
  const isHome = !S.kw && S.chip === 0;
  const feat = isHome && S.page === 1 ? S.list[0] : null;
  const items = feat ? S.list.slice(1) : S.list;
  const head = S.kw
    ? `Kết quả: ${S.kw}`
    : (FEED_TITLE()[S.chip] || CFG.chips[S.chip].label);
  const note = S.kw && S.note
    ? `<p class="snote">Đã tìm theo từ tương đương ở nguồn: <b>${esc(S.note)}</b></p>` : '';

  app.innerHTML = `
    ${feat ? hero(feat) : `<div class="sec-hd"><h1>${esc(head)}</h1></div>`}
    ${note}
    <div class="sec-bar">
      <h2>${esc(feat ? 'Mới cập nhật' : head)}</h2>
      <span class="meta">${S.total.toLocaleString('vi-VN')} phim · trang ${S.page}/${S.pages}</span>
    </div>
    <div class="grid">${items.map(card).join('')}</div>
    ${S.page < S.pages ? '<div class="more"><button id="moreBtn">Xem thêm</button></div>' : ''}`;
  bindLazy(app);
  window.scrollTo({ top: 0, behavior: S.page > 1 ? 'auto' : 'auto' });
}

/* gợi ý khi không có kết quả — bấm là tìm luôn */
const SUGGEST = ['gái xinh việt nam', 'gái xinh', 'mình dây', 'không lông', 'chân dài',
  'nữ sinh', 'y tá', 'cô giáo', 'vú to', 'cosplay', 'livestream', 'nhật bản'];

function emptyBox() {
  const t = S.kw ? `Không tìm thấy «${S.kw}»` : 'Mục này chưa có nội dung';
  const sub = S.kw ? 'Thử một trong các từ khoá bên dưới:' : 'Thử từ khoá hoặc mục khác';
  return `${state('empty', t, sub)}
    <div class="sugg">${SUGGEST.map(s =>
      `<button class="sugg-b" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
}

// tiêu đề riêng cho vài mục đầu
function FEED_TITLE() {
  return {
    0: 'Bạch hổ · không lông',
    1: 'Không lông',
    2: 'Mình dây',
    3: 'Thon gầy',
    4: 'Chân dài',
    5: 'Gái xinh Việt Nam',
    6: 'Phim Trung Quốc',
    7: 'Phim Nhật Bản'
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
  const sugg = e.target.closest('.sugg-b');
  if (sugg) {
    const q = sugg.dataset.q || '';
    if ($('#q')) { $('#q').value = q; $('#clr').hidden = false; }
    S.kw = q; S.page = 1; S.list = []; S.note = '';
    renderCats(); $('#app').innerHTML = skeleton(); load(true);
    return;
  }

  const chip = e.target.closest('.cat');
  if (chip) {
    S.chip = +chip.dataset.i; S.kw = ''; S.page = 1; S.list = []; S.note = '';
    const cc = $('#cats'); if (cc && getComputedStyle($('#menuBtn')).display !== 'none') cc.style.display = 'none';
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
    const c = $('#cats'), btn = $('#menuBtn');
    const open = c.style.display !== 'flex';
    c.style.display = open ? 'flex' : 'none';
    if (btn) btn.setAttribute('aria-expanded', String(open));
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
