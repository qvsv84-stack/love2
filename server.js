// Chạy: node server.js ten_tiktok_cua_ban   (không có @)
// Trang 2D: http://localhost:8080      Trang 3D: http://localhost:8080/3d
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const { TikTokLiveConnection, WebcastEvent } = require('tiktok-live-connector');

const user = (process.argv[2] || '').replace('@', '');
if (!user) { console.log('Dùng: node server.js ten_tiktok'); process.exit(1); }

const FILES = {
  '/': ['live-players.html', 'text/html; charset=utf-8'],
  '/3d': ['live-3d.html', 'text/html; charset=utf-8'],
  '/three.js': [path.join('node_modules', 'three', 'build', 'three.min.js'), 'text/javascript']
};
const srv = http.createServer((q, r) => {
  const f = FILES[q.url.split('?')[0]];
  if (!f) { r.writeHead(404); return r.end('404'); }
  fs.readFile(path.join(__dirname, f[0]), (e, d) => {
    if (e) { r.writeHead(500); return r.end('Thiếu file ' + f[0] + (f[0].includes('node_modules') ? ' – chạy npm.cmd install' : '')); }
    r.writeHead(200, { 'Content-Type': f[1] }); r.end(d);
  });
});
const wss = new WebSocketServer({ server: srv });
const send = o => { const s = JSON.stringify(o); wss.clients.forEach(c => c.readyState === 1 && c.send(s)); };
const U = d => {
  const u = d.user || d;
  const av = (u.profilePicture && u.profilePicture.url && u.profilePicture.url[0]) ||
             (u.avatarThumb && u.avatarThumb.urlList && u.avatarThumb.urlList[0]) || '';
  return { id: u.uniqueId || String(u.userId || u.nickname), name: u.nickname || u.uniqueId, av };
};

function run() {
  const c = new TikTokLiveConnection(user);
  c.on(WebcastEvent.MEMBER, d => send({ t: 'join', ...U(d) }));
  c.on(WebcastEvent.CHAT, d => send({ t: 'chat', ...U(d), text: d.comment }));
  c.on(WebcastEvent.GIFT, d => send({ t: 'gift', ...U(d), n: d.repeatCount || 1, gift: d.giftName || (d.giftDetails && d.giftDetails.giftName) || '' }));
  c.on(WebcastEvent.LIKE, d => send({ t: 'like', ...U(d), n: d.likeCount || 1 }));
  c.on(WebcastEvent.FOLLOW, d => send({ t: 'follow', ...U(d) }));
  c.on(WebcastEvent.SHARE, d => send({ t: 'share', ...U(d) }));
  c.on(WebcastEvent.ROOM_USER, d => send({ t: 'viewers', n: d.viewerCount }));
  c.on(WebcastEvent.STREAM_END, () => console.log('Live đã kết thúc'));
  c.connect()
    .then(s => console.log('Đã vào live của @' + user, s && s.roomId ? '(room ' + s.roomId + ')' : ''))
    .catch(e => { console.log('Lỗi kết nối:', e.message || e, '- thử lại sau 10s (cần đang LIVE)'); setTimeout(run, 10000); });
}
srv.listen(8080, () => { console.log('Mở http://localhost:8080/3d (hoặc http://localhost:8080)'); run(); });
