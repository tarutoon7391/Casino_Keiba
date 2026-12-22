// ASO CASINO 競馬 観戦専用版サーバー
// public/ の中身(観戦画面 index.html と スマホ用の管理画面 admin.html)を配り、
// 管理画面からの操作を観戦画面へ中継する(socket.io)。ログイン・ランキング・対戦はなし
const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 3000;
// 管理画面の合言葉。Railwayの変数 ADMIN_KEY で決める(未設定なら 0000)
const ADMIN_KEY = String(process.env.ADMIN_KEY || '0000');
const CMDS = new Set(['begin', 'go', 'pause', 'resume', 'add30', 'next', 'standby']);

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
  s.on('disconnect', () => { if (s.data.screen) setTimeout(sendScreens, 50); });
});

server.listen(PORT, () => console.log(`ASO CASINO 競馬 http://localhost:${PORT}  (管理画面 /admin.html)`));
