// 観戦画面を1つのHTMLファイルにまとめる(three.jsを中に埋め込む)
//   node tools/build-single.js  →  public/casino_keiba_single.html
// できたファイルはダブルクリックで開くだけで動く(ネット・サーバー不要)。スマホの管理画面とはつながらない
const fs = require('fs'), path = require('path');
const pub = path.join(__dirname, '..', 'public');
let html = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
const three = fs.readFileSync(path.join(pub, 'three.min.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
const sock = '<script src="/socket.io/socket.io.js" onerror="window.__noSock=1"></script>';
if (!html.includes(sock) || !html.includes('<script src="three.min.js"></script>')) throw new Error('index.html の読み込み部分が見つかりません');
html = html.replace(sock, '<script>window.__noSock = 1;</script>')
  .replace('<script src="three.min.js"></script>', () => `<script>\n${three}\n</script>`)
  // アイコン・マニフェストは別ファイルなので外す(なくても動く)
  .replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?/g, '');
fs.writeFileSync(path.join(pub, 'casino_keiba_single.html'), html);
console.log('public/casino_keiba_single.html', (html.length / 1024).toFixed(0) + 'KB');
