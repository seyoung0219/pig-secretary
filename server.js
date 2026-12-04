// server.js  —  내 컴퓨터에서 돌려보는 용 (설치할 것 없이 Node만 있으면 됨)
// 실행:  node server.js   →  브라우저에서 http://localhost:3000
const http = require('http');
const fs = require('fs');
const path = require('path');
const { callClaude } = require('./lib/claude');

// .env 파일 읽기 (ANTHROPIC_API_KEY=... 한 줄씩)
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch (e) {}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2' };
const PUB = path.join(__dirname, 'public');

http.createServer(async (req, res) => {
  // AI 요청
  if (req.url === '/api/chat' && req.method === 'POST') {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', async () => {
      let body = {};
      try { body = JSON.parse(raw); } catch (e) {}
      try {
        const out = await callClaude(body);
        res.writeHead(out.status, { 'Content-Type': 'application/json' }).end(JSON.stringify(out.body));
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }
  // 화면 파일
  const file = path.normalize(path.join(PUB, req.url === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(PUB)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end('없는 파일');
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(data);
  });
}).listen(3000, () => console.log('🐷 돼지 비서 실행 중 → http://localhost:3000' + ((process.env.MOCK||'').trim() === '1' ? '  (테스트 모드)' : (process.env.ANTHROPIC_API_KEY ? '  (API 키 OK)' : '  ⚠️ .env에 API 키가 없어요'))));
