(() => {
  'use strict';

  const STORAGE_KEY = document.documentElement.dataset.storageKey || 'theBlindTarot.records.v0r1p0';

  function getRecords() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.warn('The Blind Tarot archive could not be read.', error);
      return [];
    }
  }

  function saveRecords(records) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }

  function normalizeCode(value) {
    return String(value || '').trim().replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toLowerCase();
  }

  function formatCode(value) {
    return normalizeCode(value).toUpperCase();
  }

  function localDateISO(date = new Date()) {
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
  }

  function tomorrowISO() {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return localDateISO(date);
  }

  function createId() {
    if (crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return `tbt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>'"]/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    })[char]);
  }

  window.BlindTarot = {
    STORAGE_KEY, getRecords, saveRecords, normalizeCode, formatCode,
    localDateISO, tomorrowISO, createId, escapeHTML
  };

  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-site-nav]');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.querySelectorAll('[data-year]').forEach(node => {
    node.textContent = new Date().getFullYear();
  });

  const recordedNode = document.querySelector('[data-stat-recorded]');
  const dueNode = document.querySelector('[data-stat-due]');
  const revealedNode = document.querySelector('[data-stat-revealed]');
  if (recordedNode || dueNode || revealedNode) {
    const records = getRecords();
    const today = localDateISO();
    const due = records.filter(r => !r.revealed && r.revealDue && r.revealDue <= today).length;
    const revealed = records.filter(r => r.revealed).length;
    if (recordedNode) recordedNode.textContent = String(records.length);
    if (dueNode) dueNode.textContent = String(due);
    if (revealedNode) revealedNode.textContent = String(revealed);
  }
})();
