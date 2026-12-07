// 다음 메일 웹 화면이 쓰는 내부 API를 그대로 호출한다. 로그인 쿠키를 그대로 쓰므로 별도 인증이 없다.
(function () {
  const HMA = (globalThis.HMA = globalThis.HMA || {});
  const BASE = 'https://cmail.daum.net';

  async function getJson(path) {
    const r = await fetch(BASE + path, { credentials: 'include' });
    if (!r.ok) throw new Error('다음 메일 응답 오류 ' + r.status);
    return r.json();
  }

  HMA.api = {
    // 전체메일 목록. 스팸함과 휴지통은 포함되지 않는다.
    // keep: 남길 메일을 고르는 함수. 고른 메일이 max통이 될 때까지 더 읽는다(최대 60쪽).
    // stopAt: 이미 받은 메일 id. 그 메일을 만나면 멈춘다(새 메일만 받을 때).
    async list(max = 500, folder = 'ALL', { keep = null, stopAt = null } = {}) {
      const out = [];
      const pages = keep ? Math.min(60, Math.ceil(max / 100) * 6) : Math.ceil(max / 100);
      for (let p = 0; p < pages; p++) {
        const j = await getJson(`/v2/mails?offset=${p * 100}&limit=100&folderId=${folder}&includeVIPLabel=true`);
        const got = j.mails || [];
        const stop = stopAt ? got.findIndex((m) => stopAt.has(m.id)) : -1;
        const page = stop >= 0 ? got.slice(0, stop) : got;
        out.push(...(keep ? page.filter(keep) : page));
        if (stop >= 0 || out.length >= max || (p + 1) * 100 >= (j.total || 0) || !got.length) break;
      }
      return out.slice(0, max);
    },

    // 가장 최근 메일의 id. 새 메일이 왔는지 가볍게 확인할 때 쓴다. keep이 있으면 고른 메일 가운데 가장 최근 것을 본다.
    async newest(keep = null) {
      const j = await getJson('/v2/mails?offset=0&limit=30&folderId=ALL&includeVIPLabel=true');
      const m = (j.mails || []).find((x) => !keep || keep(x));
      return m ? m.id : null;
    },

    // 본문 조회. 읽음 표시는 바뀌지 않는다.
    async body(id) {
      const j = await getJson('/v2/mails/' + encodeURIComponent(id));
      return j.contents || '';
    },

    async bodies(ids, onProgress) {
      const result = {};
      let done = 0;
      const queue = ids.slice();
      const worker = async () => {
        while (queue.length) {
          const id = queue.shift();
          try { result[id] = await this.body(id); } catch (e) { result[id] = ''; }
          onProgress && onProgress(++done, ids.length);
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
      return result;
    },

    // 메일 이동. 휴지통으로 보내거나 원래 메일함으로 되돌릴 때 쓴다.
    async move(ids, folderId) {
      const body = new URLSearchParams({ mailIds: JSON.stringify(ids), moveToFolderId: folderId });
      const r = await fetch(BASE + '/v2/mails/modify', { method: 'POST', credentials: 'include', body });
      if (!r.ok) throw new Error('메일 이동 실패 ' + r.status);
    },
  };
})();
