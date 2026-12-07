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
    async list(max = 500, folder = 'ALL') {
      const out = [];
      for (let offset = 0; offset < max; offset += 100) {
        const j = await getJson(`/v2/mails?offset=${offset}&limit=100&folderId=${folder}&includeVIPLabel=true`);
        out.push(...(j.mails || []));
        if (out.length >= (j.total || 0) || !(j.mails || []).length) break;
      }
      return out;
    },

    // 가장 최근 메일의 id. 새 메일이 왔는지 가볍게 확인할 때 쓴다.
    async newest() {
      const j = await getJson('/v2/mails?offset=0&limit=1&folderId=ALL&includeVIPLabel=true');
      return j.mails && j.mails[0] ? j.mails[0].id : null;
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
