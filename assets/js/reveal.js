(() => {
  'use strict';
  const form = document.querySelector('#reveal-form');
  if (!form || !window.BlindTarot) return;
  const B = window.BlindTarot;
  const params = new URLSearchParams(window.location.search);
  const codeInput = form.elements.code;
  const recordSelect = form.elements.recordId;
  const revealButton = document.querySelector('#reveal-button');
  const result = document.querySelector('#reveal-result');
  const compareSection = document.querySelector('#compare-section');
  const message = document.querySelector('#reveal-message');
  const saveButton = document.querySelector('#save-comparison');
  let cards = [];
  let revealedCard = null;

  function showMessage(text, type) {
    message.textContent = text;
    message.className = `form-message is-visible ${type}`;
  }

  function populateRecords() {
    const records = B.getRecords().filter(r => !r.revealed);
    recordSelect.innerHTML = '<option value="">No saved record / enter code manually</option>';
    for (const record of records) {
      const option = document.createElement('option');
      option.value = record.id;
      option.textContent = `${record.codeDisplay || B.formatCode(record.code)} — drawn ${record.drawDate || 'date not set'}${record.revealDue ? ` / due ${record.revealDue}` : ''}`;
      recordSelect.appendChild(option);
    }
    const requestedId = params.get('record');
    if (requestedId && records.some(r => r.id === requestedId)) {
      recordSelect.value = requestedId;
      const record = records.find(r => r.id === requestedId);
      codeInput.value = B.formatCode(record.code);
    }
  }

  recordSelect.addEventListener('change', () => {
    const record = B.getRecords().find(r => r.id === recordSelect.value);
    if (record) codeInput.value = B.formatCode(record.code);
  });
  codeInput.addEventListener('input', () => { codeInput.value = B.formatCode(codeInput.value); });

  fetch('assets/data/cards.json')
    .then(response => {
      if (!response.ok) throw new Error(`Card map returned ${response.status}`);
      return response.json();
    })
    .then(data => { cards = data; revealButton.disabled = false; })
    .catch(error => {
      console.error(error);
      showMessage('The card map could not be loaded. The reveal remains closed.', 'error');
    });

  const queryCode = B.normalizeCode(params.get('code'));
  if (queryCode) codeInput.value = queryCode.toUpperCase();
  populateRecords();

  revealButton.addEventListener('click', () => {
    const code = B.normalizeCode(codeInput.value);
    const confirmed = form.elements.preRevealConfirmed.checked;
    if (code.length !== 4) {
      showMessage('Enter a four-character code before revealing.', 'error');
      codeInput.focus();
      return;
    }
    if (!confirmed) {
      showMessage('Confirm that the lived account was completed before reveal.', 'error');
      form.elements.preRevealConfirmed.focus();
      return;
    }
    revealedCard = cards.find(card => card.code === code) || null;
    if (!revealedCard) {
      showMessage('That code is not present in the preserved 78-card map. Check the printed code and try again.', 'error');
      return;
    }
    result.querySelector('[data-result-name]').textContent = revealedCard.name;
    result.querySelector('[data-result-meta]').textContent = `${revealedCard.group} · ${revealedCard.code_upper}`;
    result.classList.add('is-visible');
    compareSection.hidden = false;
    compareSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    showMessage('Reveal complete. Name the orientation before consulting an interpretation source.', 'success');
  });

  saveButton.addEventListener('click', () => {
    if (!revealedCard) {
      showMessage('Reveal a card before saving the comparison.', 'error');
      return;
    }
    const orientation = form.elements.orientation.value;
    const fitStatus = form.elements.fitStatus.value;
    if (!orientation || !fitStatus) {
      showMessage('Choose an orientation and a comparison outcome.', 'error');
      return;
    }

    const records = B.getRecords();
    let record = records.find(r => r.id === recordSelect.value);
    if (!record) {
      record = {
        id: B.createId(), version: 'V0 R1 P0', createdAt: new Date().toISOString(),
        code: revealedCard.code, codeDisplay: revealedCard.code_upper,
        drawDate: '', drawTime: '', concealmentMethod: 'Legacy or manual reveal', revealDue: '',
        blindConfirmed: Boolean(form.elements.preRevealConfirmed.checked), livedAccount: '', domains: [], tags: [],
        stage: 'revealed-without-local-record'
      };
      records.unshift(record);
    }
    record.updatedAt = new Date().toISOString();
    record.revealed = true;
    record.revealedAt = new Date().toISOString();
    record.cardName = revealedCard.name;
    record.cardGroup = revealedCard.group;
    record.orientation = orientation;
    record.interpretationSource = String(form.elements.interpretationSource.value || '').trim();
    record.fitStatus = fitStatus;
    record.comparisonNotes = String(form.elements.comparisonNotes.value || '').trim();
    record.stage = 'compared-after-reveal';
    B.saveRecords(records);
    showMessage('Comparison saved locally. Learn what is useful, release what is not, and return to life.', 'success');
    saveButton.disabled = true;
  });
})();
