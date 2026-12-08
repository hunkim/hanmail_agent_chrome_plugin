// 다음 메일의 메일쓰기 창을 열고 받는사람, 제목, 본문을 채운다. 보내기는 누르지 않는다.
(function () {
  const HMA = (globalThis.HMA = globalThis.HMA || {});
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function waitFor(fn, ms = 6000) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      const v = fn();
      if (v) return v;
      await sleep(150);
    }
    return null;
  }
  // 다음 메일 화면은 React로 만들어져 있어서, 값을 넣은 뒤 input 이벤트를 보내야 화면이 값을 받아들인다.
  function setValue(el, value) {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const escHtml = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  const findFrame = () => {
    const f = document.querySelector('iframe[name="tx_canvas_wysiwyg"]');
    return f && f.contentDocument && f.contentDocument.body && f.contentDocument.body.isContentEditable ? f : null;
  };
  const paras = (t) => String(t || '').split('\n').map((l) => `<p>${l ? escHtml(l) : '<br>'}</p>`).join('');
  // 답장이면 초안 아래에 원문을 인용해 붙인다. quote: {head: "…님이 작성:", text: 원문}
  let lastQuote = null;
  function writeBody(frame, body) {
    const doc = frame.contentDocument;
    const q = lastQuote;
    doc.body.innerHTML = paras(body) + (q ? `<p><br></p><p>${escHtml(q.head)}</p><blockquote style="margin:0 0 0 6px;padding-left:10px;border-left:2px solid #ccc;color:#555">${paras(q.text)}</blockquote>` : '');
    doc.body.dispatchEvent(new Event('input', { bubbles: true }));
  }

  HMA.compose = {
    // 열려 있는 메일쓰기 창의 본문만 바꾼다.
    setBody(body) {
      const frame = findFrame();
      if (!frame) return false;
      writeBody(frame, body);
      return true;
    },
    // 다 채웠으면 true, 메일쓰기 창을 찾지 못했거나 일부만 채웠으면 false를 돌려준다.
    async open({ to, subject, body, quote }) {
      lastQuote = quote || null;
      try {
        if (!document.querySelector('#mailSubject')) {
          const btn = document.querySelector('.btn_comm.btn_write');
          if (!btn) return false;
          btn.click();
        }
        const subj = await waitFor(() => document.querySelector('#mailSubject'));
        if (!subj) return false;
        let ok = true;
        const toEl = document.querySelector('#toTextarea');
        if (toEl && to) {
          toEl.focus();
          setValue(toEl, to);
          toEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true }));
          toEl.dispatchEvent(new FocusEvent('blur', { bubbles: true }));
        } else if (to) ok = false;
        setValue(subj, subject || '');
        const frame = await waitFor(findFrame);
        if (!frame) return false;
        writeBody(frame, body);
        return ok;
      } catch (e) {
        return false;
      }
    },
  };
})();
