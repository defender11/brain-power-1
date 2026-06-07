import '../scss/main.scss';

import { loadSettings, saveSettings } from './storage.js';
import { stopGame } from './game.js';
import { initNav } from './nav.js';
import { initSettings } from './settings.js';
import { initStats } from './stats.js';
import { initAlphabet, renderAlphabet } from './alphabet.js';
import { generatePlate, renderPlate } from './plate.js';
import { COUNTRIES } from './data.js';

document.addEventListener('DOMContentLoaded', () => {
  const settings = loadSettings();

  document.documentElement.dataset.bsTheme = settings.theme;

  initNav();
  initSettings();
  initStats();
  initAlphabet();
  initClock();
  initCountrySelector();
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

function initCountrySelector() {
  const sel = document.getElementById('country-select');
  if (!sel) return;
  sel.value = loadSettings().country;
  sel.addEventListener('change', () => {
    const s = loadSettings();
    s.country = sel.value;
    saveSettings(s);

    const settingsSelect = document.getElementById('input-country');
    if (settingsSelect) {
      if (!settingsSelect.querySelector(`option[value="${sel.value}"]`)) {
        const option = document.createElement('option');
        option.value = sel.value;
        option.textContent = sel.options[sel.selectedIndex]?.textContent || sel.value.toUpperCase();
        settingsSelect.append(option);
      }
      settingsSelect.value = sel.value;
    }

    renderAlphabet();
    stopGame();

    const country = COUNTRIES[s.country];
    if (country) {
      const previewPlate = generatePlate(country, s.regionMode);
      renderPlate(previewPlate, document.getElementById('plate-container'), s.plateStyle, s.showLetterValues);
    }

    const startButton = document.getElementById('start-btn');
    if (startButton) {
      startButton.style.display = '';
    }
  });
}
