import { loadSettings, saveSettings } from './storage.js';
import { stopGame } from './game.js';
import { navigateTo } from './nav.js';
import { renderAlphabet } from './alphabet.js';
import { COUNTRIES } from './data.js';

export function initSettings() {
  const form = document.getElementById('settings-form');
  if (!form) return;

  fillSettingsForm(form, loadSettings());

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const settings = readSettingsForm(form);

    saveSettings(settings);
    document.documentElement.dataset.bsTheme = settings.theme;

    syncCountryControls(settings.country);
    renderAlphabet();
    stopGame();
    showStartButton();
    navigateTo('game');
  });
}

function fillSettingsForm(form, settings) {
  ensureCountryOptions(form);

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

function ensureCountryOptions(form) {
  const countrySelect = form.querySelector('#input-country');
  if (!countrySelect) return;

  Object.values(COUNTRIES).forEach((country) => {
    if (countrySelect.querySelector(`option[value="${country.id}"]`)) return;

    const option = document.createElement('option');
    option.value = country.id;
    option.textContent = country.name;
    countrySelect.append(option);
  });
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

function syncCountryControls(country) {
  const settingsSelect = document.getElementById('input-country');
  if (settingsSelect) {
    if (!settingsSelect.querySelector(`option[value="${country}"]`)) {
      const option = document.createElement('option');
      option.value = country;
      option.textContent = COUNTRIES[country]?.name || country.toUpperCase();
      settingsSelect.append(option);
    }
    settingsSelect.value = country;
  }

  const headerSelect = document.getElementById('country-select');
  if (headerSelect) {
    headerSelect.value = country;
  }
}

function showStartButton() {
  const startButton = document.getElementById('start-btn');
  if (startButton) {
    startButton.style.display = '';
  }
}
