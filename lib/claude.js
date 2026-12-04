// lib/claude.js  —  Claude API 부르는 부분 (로컬 서버와 Vercel이 같이 씀)
const ALLOWED = ['claude-sonnet-5-5', 'claude-haiku-5-5']; // 허용할 모델만
const MAX_PROMPT = 60000;                                     // 너무 긴 요청 막기

async function callClaude({ prompt, model }) {
  // 1) 입력 검사
  if (typeof prompt !== 'string' || !prompt.trim()) return { status: 400, body: { error: 'prompt가 비었어요' } };
  if (prompt.length > MAX_PROMPT) return { status: 400, body: { error: 'prompt가 너무 길어요' } };
  const useModel = ALLOWED.includes(model) ? model : 'claude-sonnet-5-5';

  // 2) 테스트 모드: API 키 없이 화면만 확인하고 싶을 때 (MOCK=1)
  if ((process.env.MOCK || '').trim() === '1') {
    return { status: 200, body: { text: JSON.stringify({ reply: '(테스트 모드) 말씀 잘 들었습니다, 주인님.', actions: [] }) } };
  }

  // 3) 진짜 Claude API 호출
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return { status: 500, body: { error: 'ANTHROPIC_API_KEY가 설정 안 됐어요' } };
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: useModel,
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 429) return { status: 429, body: { error: '요청이 너무 많아요. 잠시 후 다시' } };
  if (!r.ok) {
    const msg = (j.error && j.error.message) || 'Claude API 오류';
    console.log('❌ Claude API 오류', r.status, msg);
    const hint = r.status === 401 ? 'API 키가 틀렸거나 삭제됐어요. .env를 확인하고 서버를 다시 켜요.'
      : r.status === 400 && /credit/i.test(msg) ? '크레딧이 부족해요. Console에서 충전해요.'
      : msg;
    return { status: 502, body: { error: hint } };
  }
  if (j.stop_reason === 'max_tokens') console.log('⚠️ 답이 길어서 잘렸어요 (max_tokens)');

  // 4) 답에서 글자만 모으기
  const text = (j.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
  return { status: 200, body: { text } };
}

module.exports = { callClaude };
