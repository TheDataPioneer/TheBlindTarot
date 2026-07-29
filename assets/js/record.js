(() => {
  'use strict';
  const form = document.querySelector('#blind-record-form');
  if (!form || !window.BlindTarot) return;
  const B = window.BlindTarot;
  const codeInput = form.elements.code;
  const drawDate = form.elements.drawDate;
  const revealDue = form.elements.revealDue;
  const message = document.querySelector('#record-message');
  const params = new URLSearchParams(window.location.search);

  drawDate.value = drawDate.value || B.localDateISO();
  revealDue.value = revealDue.value || B.tomorrowISO();
  const queryCode = B.normalizeCode(params.get('code'));
  if (queryCode) codeInput.value = queryCode.toUpperCase();

  codeInput.addEventListener('input', () => {
    codeInput.value = B.formatCode(codeInput.value);
  });

  function showMessage(text, type) {
    message.textContent = text;
    message.className = `form-message is-visible ${type}`;
    message.focus({ preventScroll: true });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const code = B.normalizeCode(data.get('code'));
    if (code.length !== 4) {
      showMessage('Enter the four-character code printed with the physical draw.', 'error');
      codeInput.focus();
      return;
    }
    if (!data.get('blindConfirmed')) {
      showMessage('Confirm that the card identity remained hidden before saving.', 'error');
      return;
    }

    const record = {
      id: B.createId(),
      version: 'V0 R1 P0',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      code,
      codeDisplay: code.toUpperCase(),
      drawDate: String(data.get('drawDate') || ''),
      drawTime: String(data.get('drawTime') || ''),
      concealmentMethod: String(data.get('concealmentMethod') || ''),
      revealDue: String(data.get('revealDue') || ''),
      blindConfirmed: true,
      livedAccount: String(data.get('livedAccount') || '').trim(),
      domains: Array.from(form.querySelectorAll('input[name="domains"]:checked')).map(el => el.value),
      tags: String(data.get('tags') || '').split(',').map(x => x.trim()).filter(Boolean),
      stage: 'recorded-before-reveal',
      revealed: false,
      revealedAt: null,
      cardName: null,
      cardGroup: null,
      orientation: null,
      interpretationSource: null,
      fitStatus: null,
      comparisonNotes: null
    };

    const records = B.getRecords();
    records.unshift(record);
    B.saveRecords(records);
    showMessage(`Saved ${record.codeDisplay} without revealing it. Return to life; the record will wait here.`, 'success');

    const revealLink = document.querySelector('[data-reveal-link]');
    if (revealLink) {
      revealLink.href = `reveal.html?record=${encodeURIComponent(record.id)}`;
      revealLink.hidden = false;
    }
    form.querySelector('[type="submit"]').disabled = true;
  });
})();
