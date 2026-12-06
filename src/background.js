// Solar API 호출은 백그라운드에서 한다. API 키는 확장 프로그램 저장소에만 두고 메일 페이지에는 노출하지 않는다.
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.type !== 'hma-llm') return;
  (async () => {
    try {
      const cfg = (await chrome.storage.local.get('hma.llm'))['hma.llm'] || {};
      const enabled = cfg.v === 2 ? cfg.enabled !== false : true; // AI 분류는 기본으로 켜져 있다
      if (!enabled || !cfg.key) throw new Error('AI 분류가 꺼져 있거나 API 키가 없어요');
      const r = await fetch('https://api.upstage.ai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + cfg.key },
        body: JSON.stringify(msg.body),
      });
      if (!r.ok) throw new Error('Solar API 오류 ' + r.status);
      sendResponse({ ok: true, data: await r.json() });
    } catch (e) {
      sendResponse({ ok: false, error: e && e.message ? e.message : String(e) });
    }
  })();
  return true;
});
