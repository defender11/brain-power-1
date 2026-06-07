import { loadSettings, saveSettings } from './storage.js';
import { stopGame } from './game.js';
import { navigateTo } from './nav.js';
import { renderAlphabet } from './alphabet.js';
import { COUNTRIES } from './data.js';
import { generatePlate, renderPlate } from './plate.js';

export function initSettings() {
  const form = document.getElementById('settings-form');
  if (!form) return;

  fillSettingsForm(form, loadSettings());

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const settings = readSettingsForm(form);

    saveSettings(settings);
    document.documentElement.dataset.bsTheme = settings.theme;

    renderAlphabet();
    stopGame();
    showStartButton();
    navigateTo('game');

    const country = COUNTRIES[settings.country];
    if (country) {
      const previewPlate = generatePlate(country, settings.regionMode);
      renderPlate(previewPlate, document.getElementById('plate-container'), settings.plateStyle, settings.showLetterValues);
    }
  });
}

function fillSettingsForm(form, settings) {
  form.querySelectorAll('[data-key]').forEach((field) => {
    const value = settings[field.dataset.key];

    if (field.type === 'checkbox') {
      field.checked = Boolean(value);
      return;
    }

    field.value = value;
  });

  document.documentElement.dataset.bsTheme = settings.theme;
}

function readSettingsForm(form) {
  const currentSettings = loadSettings();
  const settings = { ...currentSettings };

  form.querySelectorAll('[data-key]').forEach((field) => {
    const key = field.dataset.key;

    if (field.type === 'checkbox') {
      settings[key] = field.checked;
      return;
    }

    if (field.type === 'number') {
      settings[key] = Number(field.value);
      return;
    }

    settings[key] = field.value;
  });

  return settings;
}

function showStartButton() {
  const startButton = document.getElementById('start-btn');
  if (startButton) {
    startButton.style.display = '';
  }
}
