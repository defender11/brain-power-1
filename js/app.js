import '../scss/main.scss';

import { loadSettings, saveSettings } from './storage.js';
import { initNav } from './nav.js';
import { initSettings } from './settings.js';
import { initStats } from './stats.js';
import { initAlphabet, renderAlphabet } from './alphabet.js';
import { applyTranslations } from './i18n.js';
import { initGameHub } from './game-hub.js';
import { initCardGame } from './games/card.js';
import { initGlassHover } from './glass-hover.js';
import { initTabIndicators } from './tab-indicator.js';

document.addEventListener('DOMContentLoaded', () => {
  const settings = loadSettings();
  document.documentElement.dataset.bsTheme = settings.theme;
  applyTranslations(settings.lang || 'ru');
  initNav();
  initSettings();
  initStats();
  initAlphabet();
  initGameHub();
  initCardGame();
  initGlassHover();
  initTabIndicators();
  initClock();
  initLangSelector();
});

function initClock() {
  const el = document.getElementById('clock-display');
  if (!el) return;
  function tick() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    el.textContent = `${h}:${m}:${s}`;
  }
  tick();
  setInterval(tick, 1000);
}

function initLangSelector() {
  const sel = document.getElementById('lang-select');
  if (!sel) return;
  sel.value = loadSettings().lang || 'ru';
  sel.addEventListener('change', () => {
    const s = loadSettings();
    s.lang = sel.value;
    saveSettings(s);
    applyTranslations(s.lang);
    renderAlphabet();
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: s.lang } }));
  });
}
