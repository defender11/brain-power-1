import { loadSettings, addStatEntry } from '../storage.js';
import { t } from '../i18n.js';

let _cardGame = null;

// ─── Init ────────────────────────────────────────────────────────────────────

export function initCardGame() {
  document.getElementById('card-submit-btn')?.addEventListener('click', handleCardSubmit);
  document.getElementById('card-start-btn')?.addEventListener('click', () => {
    document.getElementById('card-start-btn').style.display = 'none';
    startCardRound(loadSettings());
  });

  document.querySelectorAll('.card-group-input').forEach((input, i, all) => {
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(0, 4);
      if (input.value.length === 4 && i < all.length - 1) {
        all[i + 1].focus();
      }
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && input.value === '' && i > 0) {
        all[i - 1].focus();
      }
      if (e.key === 'Enter') handleCardSubmit();
    });
  });
}

// ─── Generate ────────────────────────────────────────────────────────────────

function generateCard() {
  return Array.from({ length: 4 }, () =>
    String(Math.floor(1000 + Math.random() * 9000))
  );
}

// ─── Start round ─────────────────────────────────────────────────────────────

export function startCardRound(settings) {
  stopCardGame();

  const groups = generateCard();
  const seconds = Number(settings.cardMemoryTime) || 7;

  _cardGame = { groups, timerId: null, startTime: null, settings };

  const lang = settings.lang || 'ru';
  document.getElementById('card-number-display').textContent = groups.join(' ');
  document.getElementById('card-show-phase').hidden = false;
  document.getElementById('card-input-phase').hidden = true;
  document.getElementById('card-result').textContent = '';
  document.getElementById('card-result').className = '';

  updateCardCountdown(seconds, seconds, lang);

  const start = Date.now();
  _cardGame.timerId = setInterval(() => {
    const elapsed = Math.round((Date.now() - start) / 1000);
    const remaining = seconds - elapsed;
    if (remaining <= 0) {
      clearInterval(_cardGame.timerId);
      startInputPhase();
      return;
    }
    updateCardCountdown(remaining, seconds, lang);
  }, 1000);
}

// ─── Countdown ───────────────────────────────────────────────────────────────

function updateCardCountdown(remaining, total, lang) {
  document.getElementById('card-countdown').textContent =
    remaining + t(lang || 'ru', 'common.secSuffix');
  const bar = document.getElementById('card-timer-bar');
  if (bar) bar.style.setProperty('--progress', remaining / total);
}

// ─── Input phase ─────────────────────────────────────────────────────────────

function startInputPhase() {
  if (!_cardGame) return;
  _cardGame.startTime = Date.now();

  document.getElementById('card-show-phase').hidden = true;
  document.getElementById('card-input-phase').hidden = false;

  const inputs = document.querySelectorAll('.card-group-input');
  inputs.forEach((inp) => {
    inp.value = '';
    inp.classList.remove('is-valid', 'is-invalid');
  });
  inputs[0]?.focus();
}

// ─── Submit ───────────────────────────────────────────────────────────────────

function handleCardSubmit() {
  if (!_cardGame) return;

  const inputs = [...document.querySelectorAll('.card-group-input')];
  const userGroups = inputs.map((inp) => inp.value.padEnd(4, '0').slice(0, 4));
  const isCorrect = userGroups.every((g, i) => g === _cardGame.groups[i]);
  const timeSpent = _cardGame.startTime
    ? Math.round((Date.now() - _cardGame.startTime) / 1000 * 10) / 10
    : 0;

  // highlight each group
  inputs.forEach((inp, i) => {
    inp.classList.remove('is-valid', 'is-invalid');
    inp.classList.add(userGroups[i] === _cardGame.groups[i] ? 'is-valid' : 'is-invalid');
  });

  addStatEntry({
    date: new Date().toISOString(),
    gameType: 'card',
    plate: _cardGame.groups.join(' '),
    userAnswer: userGroups.join(''),
    correctAnswer: _cardGame.groups.join(''),
    result: isCorrect ? 'correct' : 'wrong',
    timeSpent,
  });

  const lang = loadSettings().lang || 'ru';
  const msgEl = document.getElementById('card-result');
  msgEl.className = 'fw-bold text-center';
  if (isCorrect) {
    msgEl.innerHTML = '<i class="bi bi-check-circle-fill me-2"></i>' + t(lang, 'result.correct');
    msgEl.classList.add('result--correct');
  } else {
    msgEl.innerHTML =
      '<i class="bi bi-x-circle-fill me-2"></i>' +
      t(lang, 'result.wrongAnswer') +
      _cardGame.groups.join(' ');
    msgEl.classList.add('result--wrong');
  }

  const settings = _cardGame.settings;
  _cardGame = null;

  document.getElementById('card-input-phase').hidden = true;

  if (isCorrect && settings.cardOnCorrect === 'next') {
    setTimeout(() => startCardRound(settings), 800);
  } else if (!isCorrect && settings.cardOnWrong === 'next') {
    setTimeout(() => startCardRound(settings), 1000);
  } else {
    document.getElementById('card-start-btn').style.display = '';
  }
}

// ─── Stop ────────────────────────────────────────────────────────────────────

export function stopCardGame() {
  if (_cardGame?.timerId) clearInterval(_cardGame.timerId);
  _cardGame = null;

  const showPhase = document.getElementById('card-show-phase');
  const inputPhase = document.getElementById('card-input-phase');
  const result = document.getElementById('card-result');
  const startBtn = document.getElementById('card-start-btn');

  if (showPhase) showPhase.hidden = true;
  if (inputPhase) inputPhase.hidden = true;
  if (result) { result.textContent = ''; result.className = ''; }
  if (startBtn) startBtn.style.display = '';
}
