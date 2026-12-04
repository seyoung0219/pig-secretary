// claude-shim.js
// Claude 앱 안에서는 window.claude 가 AI(sample)와 저장소(db)를 제공해요.
// 독립 앱에서는 이 파일이 그 역할을 대신해요:
//   - sample  → 우리 서버의 /api/chat 으로 보내서 Claude API 를 부름
//   - db      → 아직 없음(null) → 앱이 브라우저 저장소(localStorage)를 씀 (2단계에서 Firebase로 교체)
(function () {
  const HAIKU = 'claude-haiku-5-5';   // 단순 반복 작업용 (싸고 빠름)
  const SONNET = 'claude-sonnet-5-5'; // 비서 대화용 (기본)

  // 어떤 요청인지 보고 모델 고르기
  function pickModel(prompt) {
    if (prompt.includes('카테고리로 나눠줘') || prompt.includes('거래내역 표의 앞부분')) return HAIKU;
    return SONNET;
  }

  // AI 답에서 JSON 꺼내기 (앞뒤에 말이 붙어 있어도 괜찮게)
  function parseJSON(text) {
    try { return JSON.parse(text); } catch (e) {}
    const m = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (m) { try { return JSON.parse(m[1]); } catch (e) {} }
    const a = text.indexOf('{'), b = text.lastIndexOf('}');
    if (a >= 0 && b > a) { try { return JSON.parse(text.slice(a, b + 1)); } catch (e) {} }
    throw { code: 'invalid_json', message: 'JSON을 찾지 못함', text };
  }

  async function ask(prompt, opts) {
    opts = opts || {};
    let res;
    try {
      res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, model: pickModel(prompt) }),
        signal: opts.signal,
      });
    } catch (e) {
      if (e && e.name === 'AbortError') throw { code: 'cancelled', message: '멈춤' };
      throw { code: 'upstream_error', message: '서버에 연결 못 함' };
    }
    const data = await res.json().catch(() => ({}));
    if (res.status === 429) throw { code: 'rate_limited', message: data.error || '너무 많이 요청함' };
    if (!res.ok) throw { code: 'upstream_error', message: data.error || ('서버 오류 ' + res.status) };
    return { text: data.text || '', truncated: false };
  }

  const sample = async (prompt, opts) => ask(prompt, opts);
  sample.json = async (prompt, opts) => parseJSON((await ask(prompt, opts)).text);

  window.claude = {
    use: async (name) => (name === 'sample' ? sample : null),
  };
})();
