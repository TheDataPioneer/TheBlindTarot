(() => {
  'use strict';
  if (!window.BlindTarot) return;
  const B = window.BlindTarot;
  const tbody = document.querySelector('#archive-body');
  const empty = document.querySelector('#archive-empty');
  const count = document.querySelector('[data-archive-count]');
  const filter = document.querySelector('#archive-filter');
  const importInput = document.querySelector('#archive-import');
  const message = document.querySelector('#archive-message');

  function showMessage(text, type) {
    message.textContent = text;
    message.className = `form-message is-visible ${type}`;
  }

  function formatDate(value) {
    if (!value) return '—';
    try { return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(`${value}T12:00:00`)); }
    catch { return value; }
  }

  function render() {
    const query = String(filter.value || '').trim().toLowerCase();
    const records = B.getRecords();
    const filtered = records.filter(r => {
      const haystack = [r.code, r.codeDisplay, r.cardName, r.drawDate, r.fitStatus, ...(r.tags || [])].join(' ').toLowerCase();
      return !query || haystack.includes(query);
    });
    count.textContent = `${records.length} local record${records.length === 1 ? '' : 's'}`;
    tbody.innerHTML = '';
    empty.hidden = filtered.length > 0;
    for (const record of filtered) {
      const tr = document.createElement('tr');
      const status = record.revealed ? '<span class="status-pill revealed">Revealed</span>' : '<span class="status-pill">Waiting</span>';
      const name = record.revealed && record.cardName ? B.escapeHTML(record.cardName) : '<span class="microcopy">Identity withheld</span>';
      const action = record.revealed
        ? `<a class="button small" href="reveal.html?code=${encodeURIComponent(record.code || '')}">Review</a>`
        : `<a class="button small" href="reveal.html?record=${encodeURIComponent(record.id)}">Reveal</a>`;
      tr.innerHTML = `
        <td><strong class="mono">${B.escapeHTML(record.codeDisplay || B.formatCode(record.code))}</strong><br>${status}</td>
        <td>${B.escapeHTML(formatDate(record.drawDate))}<br><span class="microcopy">Due ${B.escapeHTML(formatDate(record.revealDue))}</span></td>
        <td>${name}<br><span class="microcopy">${B.escapeHTML(record.orientation || '')}</span></td>
        <td>${B.escapeHTML(record.fitStatus || '—')}</td>
        <td>${action}</td>`;
      tbody.appendChild(tr);
    }
  }

  function download(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  document.querySelector('#export-json').addEventListener('click', () => {
    const payload = { schema: 'the-blind-tarot-local-archive-v0r1p0', exportedAt: new Date().toISOString(), records: B.getRecords() };
    download(`the-blind-tarot-archive-${B.localDateISO()}.json`, JSON.stringify(payload, null, 2), 'application/json');
  });

  document.querySelector('#export-csv').addEventListener('click', () => {
    const fields = ['id','codeDisplay','drawDate','drawTime','revealDue','cardName','orientation','fitStatus','interpretationSource','livedAccount','comparisonNotes'];
    const quote = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const rows = [fields.map(quote).join(',')];
    for (const r of B.getRecords()) rows.push(fields.map(f => quote(r[f])).join(','));
    download(`the-blind-tarot-archive-${B.localDateISO()}.csv`, rows.join('\n'), 'text/csv;charset=utf-8');
  });

  importInput.addEventListener('change', async () => {
    const file = importInput.files && importInput.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = Array.isArray(parsed) ? parsed : parsed.records;
      if (!Array.isArray(incoming)) throw new Error('No records array found');
      const existing = B.getRecords();
      const byId = new Map(existing.map(r => [r.id, r]));
      for (const record of incoming) {
        if (record && typeof record === 'object' && record.id) byId.set(record.id, record);
      }
      B.saveRecords(Array.from(byId.values()));
      showMessage(`Imported archive. ${byId.size} records are now stored locally.`, 'success');
      render();
    } catch (error) {
      showMessage(`Import failed: ${error.message}`, 'error');
    } finally {
      importInput.value = '';
    }
  });

  document.querySelector('#clear-archive').addEventListener('click', () => {
    if (!confirm('Delete every Blind Tarot record stored in this browser? Export first if you may need them later.')) return;
    B.saveRecords([]);
    showMessage('Local archive cleared.', 'success');
    render();
  });

  filter.addEventListener('input', render);
  render();
})();
