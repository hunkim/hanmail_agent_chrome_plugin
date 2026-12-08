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

  // 다음 메일의 답장 창: 맨 위 빈 칸에 초안을 넣고, 아래의 "원본 메일" 인용은 그대로 둔다.
  function placeReply(doc, body) {
    const b = doc.body;
    let box = b.querySelector('div[data-hma="draft"]');
    if (!box) {
      box = doc.createElement('div');
      box.setAttribute('data-hma', 'draft');
      const first = b.firstElementChild;
      if (first && first.tagName === 'DIV' && !first.textContent.trim()) b.replaceChild(box, first);
      else b.insertBefore(box, b.firstChild);
      box.insertAdjacentHTML('afterend', '<p><br></p>');
    }
    box.innerHTML = paras(body);
    b.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Agent가 초안을 넣은 메일쓰기 창에는 어느 메일의 초안인지 표시해 둔다.
  const mark = (tag) => { const s = document.querySelector('#mailSubject'); if (s && tag != null) s.dataset.hma = String(tag); };

  HMA.compose = {
    // 열려 있는 메일쓰기 창이 누구 것인지: 없으면 null, Agent가 초안을 넣은 창이면 그때의 표시, 사용자가 연 창이면 ''.
    owner() { const s = document.querySelector('#mailSubject'); return s ? s.dataset.hma || '' : null; },
    // 열려 있는 메일쓰기 창의 본문만 바꾼다. 답장 창이면 초안 부분만 바꾼다.
    setBody(body) {
      const frame = findFrame();
      if (!frame) return false;
      if (frame.contentDocument.body.querySelector('div[data-hma="draft"]')) placeReply(frame.contentDocument, body);
      else writeBody(frame, body);
      return true;
    },
    // 지금 열려 있는 답장 칸에 고른 답을 넣는다. 빠른 답장 칸이면 입력창에, 답장 창이면 원본 인용 위의 초안 자리에 넣는다.
    // prev: 앞서 넣었던 답. 빠른 답장 칸에 사용자가 따로 쓴 글이 있으면 지우지 않고 그 위에 넣는다.
    fill(body, prev) {
      const ta = document.querySelector('.reply_fast #fastWrite');
      if (ta) {
        const cur = ta.value || '';
        setValue(ta, !cur.trim() || (prev && cur.trim() === String(prev).trim()) ? body : body + '\n\n' + cur);
        ta.focus();
        return true;
      }
      const frame = findFrame();
      if (!frame) return false;
      placeReply(frame.contentDocument, body);
      return true;
    },
    // 지금 보고 있는 메일에서 다음 메일의 [답장]을 눌러 답장 창을 열고 초안을 넣는다.
    // 받는사람, 원문 인용, 대화로 이어지는 메일 머리글은 다음 메일이 채운다.
    // 그 메일의 답장 창이 이미 열려 있으면 다시 열지 않고 거기에 넣는다.
    async reply({ subject, body, tag }) {
      try {
        lastQuote = null;
        let frame = /[?&]composer/.test(location.search) ? findFrame() : null;
        if (!frame) {
          const btn = await waitFor(() => document.querySelector('button.btn_reply'), 8000);
          if (!btn) return false;
          btn.click();
          frame = await waitFor(findFrame, 8000);
        }
        if (!frame) return false;
        await waitFor(() => frame.contentDocument.body.querySelector('blockquote'), 1500); // 원문이 들어올 때까지 잠깐 기다린다
        const subj = document.querySelector('#mailSubject');
        if (subj && subject) setValue(subj, subject);
        placeReply(frame.contentDocument, body);
        mark(tag);
        return true;
      } catch (e) {
        return false;
      }
    },
    // 다 채웠으면 true, 메일쓰기 창을 찾지 못했거나 일부만 채웠으면 false를 돌려준다.
    async open({ to, subject, body, quote, tag }) {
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
        // 같은 창에 다시 넣을 때 받는사람이 두 번 들어가지 않게 한다.
        const has = toEl && to && [...toEl.parentElement.querySelectorAll('.box_address')].some((e) => e.textContent.toLowerCase().includes(String(to).toLowerCase()));
        if (has) { /* 이미 들어 있다 */ } else if (toEl && to) {
          toEl.focus();
          setValue(toEl, to);
          toEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true }));
          toEl.dispatchEvent(new FocusEvent('blur', { bubbles: true }));
        } else if (to) ok = false;
        setValue(subj, subject || '');
        const frame = await waitFor(findFrame);
        if (!frame) return false;
        writeBody(frame, body);
        mark(tag);
        return ok;
      } catch (e) {
        return false;
      }
    },
  };
})();
