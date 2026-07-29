(() => {
  'use strict';
  const search = document.querySelector('#card-search');
  const group = document.querySelector('#card-group-filter');
  const result = document.querySelector('[data-card-results]');
  if (!search || !group) return;

  function apply() {
    const q = search.value.trim().toLowerCase();
    const g = group.value;
    let visible = 0;
    document.querySelectorAll('[data-card-link]').forEach(card => {
      const matchText = !q || card.dataset.search.includes(q);
      const matchGroup = !g || card.dataset.group === g;
      card.hidden = !(matchText && matchGroup);
      if (!card.hidden) visible += 1;
    });
    document.querySelectorAll('[data-card-group]').forEach(section => {
      section.hidden = !Array.from(section.querySelectorAll('[data-card-link]')).some(card => !card.hidden);
    });
    result.textContent = `${visible} card${visible === 1 ? '' : 's'} shown`;
  }
  search.addEventListener('input', apply);
  group.addEventListener('change', apply);
  apply();
})();
