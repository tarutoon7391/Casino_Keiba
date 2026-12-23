// ASO市楽座 競馬 観戦専用版サーバー
// public/ の中身(観戦画面 index.html と スマホ用の管理画面 admin.html)を配り、
// 管理画面からの操作を観戦画面へ中継する(socket.io)。ログイン・ランキング・対戦はなし
const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 3000;
// 管理画面の合言葉。Railwayの変数 ADMIN_KEY で決める(未設定なら 0000)
const ADMIN_KEY = String(process.env.ADMIN_KEY || '0000');
const CMDS = new Set(['begin', 'go', 'pause', 'resume', 'add30', 'next', 'standby', 'clearhist']);
const SP_STYLES = ['大逃げ', '超大逃げ', 'まくり', '超まくり', '直線一気', '超直線一気'];

const app = express();
app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res, file) => { if (/\.(html|webmanifest)$/.test(file)) res.setHeader('Cache-Control', 'no-cache'); },
}));
const server = http.createServer(app);
const io = new Server(server);

let last = null;                                    // 観戦画面から届いた最新の状態
const screens = () => (io.sockets.adapter.rooms.get('screen') || new Set()).size;
const sendScreens = () => io.to('admin').emit('screens', screens());

io.on('connection', s => {
  s.on('hello', role => { if (role === 'screen') { s.join('screen'); s.data.screen = true; sendScreens(); } });
  s.on('state', st => { if (!s.data.screen || !st || typeof st !== 'object') return; last = st; io.to('admin').emit('state', st); });
  s.on('admin', (key, cb) => {
    const ok = String(key || '') === ADMIN_KEY;
    if (ok) { s.join('admin'); s.data.admin = true; s.emit('screens', screens()); if (last) s.emit('state', last); }
    if (typeof cb === 'function') cb(ok);
  });
  s.on('cmd', c => { if (s.data.admin && CMDS.has(c)) io.to('screen').emit('cmd', c); });
  // 特殊脚質の出し方(おまかせ／脚質ごとの頭数)。中身の確認は観戦画面側(wSpClean)でもう一度する
  s.on('sp', v => {
    if (!s.data.admin || !v || typeof v !== 'object') return;
    const n = {};
    for (const k of SP_STYLES) n[k] = Math.max(0, Math.min(8, Math.floor(+((v.n || {})[k]) || 0)));
    io.to('screen').emit('sp', { mode: v.mode === 'manual' ? 'manual' : 'auto', n });
  });
  s.on('disconnect', () => { if (s.data.screen) setTimeout(sendScreens, 50); });
});

server.listen(PORT, () => console.log(`ASO市楽座 競馬 http://localhost:${PORT}  (管理画面 /admin.html)`));
