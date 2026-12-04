// api/chat.js  —  Vercel 서버리스 함수 (배포용)
// 브라우저 → /api/chat → (여기서 API 키를 붙여서) → Claude API
// API 키는 절대 브라우저 코드에 넣지 않고, 서버 환경변수 ANTHROPIC_API_KEY 에만 둬요.
const { callClaude } = require('../lib/claude');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST만 돼요' });
  try {
    const { status, body } = await callClaude(req.body || {});
    res.status(status).json(body);
  } catch (e) {
    res.status(500).json({ error: '서버 오류: ' + e.message });
  }
};
