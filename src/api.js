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
      const out = [], skipped = [];
      const pages = keep ? Math.min(60, Math.ceil(max / 100) * 6) : Math.ceil(max / 100);
      let p = 0;
      for (; p < pages; p++) {
        const j = await getJson(`/v2/mails?offset=${p * 100}&limit=100&folderId=${folder}&includeVIPLabel=true`);
        const got = j.mails || [];
        const stop = stopAt ? got.findIndex((m) => stopAt.has(m.id)) : -1;
        const page = stop >= 0 ? got.slice(0, stop) : got;
        for (const m of page) (!keep || keep(m) ? out : skipped).push(m);
        if (stop >= 0 || out.length >= max || (p + 1) * 100 >= (j.total || 0) || !got.length) break;
      }
      const res = out.slice(0, max);
      res.offset = Math.min(p, pages - 1) * 100; // 마지막으로 읽은 쪽의 위치. 더 오래된 메일은 여기서부터 훑는다.
      res.skipped = skipped; // keep이 뺀 메일(저장소 알림, 따로 묶은 알림). 묶은 함에 보여 준다.
      return res;
    },

    // offset부터 더 오래된 메일 목록을 500통씩 훑으며 pick이 고른 메일만 모은다. 본문은 읽지 않는다.
    // stop: 쪽의 마지막(가장 오래된) 메일을 보고 그만 훑을지 정한다. 최대 20쪽(1만 통).
    async scan(offset, { pick, stop, max = 150, pages = 20 }) {
      const out = [];
      let off = offset;
      for (let p = 0; p < pages && out.length < max; p++) {
        const j = await getJson(`/v2/mails?offset=${off}&limit=500&folderId=ALL&includeVIPLabel=true`);
        const got = j.mails || [];
        out.push(...got.filter(pick));
        off += got.length; // 서버가 500통보다 적게 주어도 빠뜨리지 않는다
        if (!got.length || stop(got[got.length - 1]) || off >= (j.total || 0)) break;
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

    // 메일 한 통의 머리 정보와 본문. 읽음 표시는 바뀌지 않는다.
    async mail(id) {
      const j = await getJson('/v2/mails/' + encodeURIComponent(id));
      return { id: j.id || id, folderId: j.folderId, labelIds: j.labelIds || [], subject: j.subject || '', recvTime: j.recvTime, from: j.from || {}, to: j.to, html: j.contents || '' };
    },

    // 메일함 목록. 사용자가 만든 메일함은 type이 'user'다.
    async folders() {
      const j = await getJson('/v2/folders');
      return Array.isArray(j) ? j : [];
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
