import { loadSettings, addStatEntry } from '../storage.js';
import { t } from '../i18n.js';

let _cardGame = null;
let _peekTimerId = null;
let _wrongGroups = null;

// ─── Init ────────────────────────────────────────────────────────────────────

export function initCardGame() {
  document.getElementById('card-submit-btn')?.addEventListener('click', handleCardSubmit);
  document.getElementById('card-peek-btn')?.addEventListener('click', peekCard);
  document.getElementById('card-retry-btn')?.addEventListener('click', retryCard);
  document.getElementById('card-next-btn')?.addEventListener('click', () => startCardRound(loadSettings()));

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
  const startBtn = document.getElementById('card-start-btn');
  if (startBtn) startBtn.style.display = 'none';

  const groups = generateCard();
  const seconds = Number(settings.cardMemoryTime) || 7;

  _cardGame = { groups, timerId: null, startTime: null, settings };

  const lang = settings.lang || 'ru';
  document.getElementById('card-number-display').textContent = groups.join('  ');
  document.getElementById('card-show-phase').hidden = false;
  document.getElementById('card-input-phase').hidden = true;
  document.getElementById('card-result').textContent = '';
  document.getElementById('card-result').className = '';
  document.getElementById('card-wrong-actions').hidden = true;

  updateCardCountdown(seconds, seconds, lang);

  const start = Date.now();
  _cardGame.timerId = setInterval(() => {
    const elapsed = Math.round((Date.now() - start) / 1000);
    const remaining = seconds - elapsed;
    if (remaining <= 0) {
      clearInterval(_cardGame.timerId);
      _cardGame.timerId = null;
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

// ─── Peek ─────────────────────────────────────────────────────────────────────

function peekCard() {
  if (!_cardGame || _peekTimerId) return;

  document.getElementById('card-input-phase').hidden = true;
  document.getElementById('card-show-phase').hidden = false;

  const lang = loadSettings().lang || 'ru';
  let remaining = 3;
  updateCardCountdown(remaining, 3, lang);

  _peekTimerId = setInterval(() => {
    remaining--;
    if (remaining <= 0) {
      clearInterval(_peekTimerId);
      _peekTimerId = null;
      document.getElementById('card-show-phase').hidden = true;
      document.getElementById('card-input-phase').hidden = false;
      document.querySelectorAll('.card-group-input')[0]?.focus();
      return;
    }
    updateCardCountdown(remaining, 3, lang);
  }, 1000);
}

// ─── Submit ───────────────────────────────────────────────────────────────────

function handleCardSubmit() {
  if (!_cardGame) return;

  const inputs = [...document.querySelectorAll('.card-group-input')];
  const userGroups = inputs.map((inp) => inp.value.padEnd(4, '?').slice(0, 4));
  const isCorrect = userGroups.every((g, i) => g === _cardGame.groups[i]);
  const timeSpent = _cardGame.startTime
    ? Math.round((Date.now() - _cardGame.startTime) / 1000 * 10) / 10
    : 0;

  inputs.forEach((inp, i) => {
    inp.classList.remove('is-valid', 'is-invalid');
    inp.classList.add(userGroups[i] === _cardGame.groups[i] ? 'is-valid' : 'is-invalid');
  });

  addStatEntry({
    date: new Date().toISOString(),
    gameType: 'card',
    plate: _cardGame.groups.join(' '),
    userAnswer: userGroups.join(' '),
    correctAnswer: _cardGame.groups.join(' '),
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
      '<span class="font-monospace">' + _cardGame.groups.join('  ') + '</span>';
    msgEl.classList.add('result--wrong');
  }

  const settings = _cardGame.settings;
  const groups = _cardGame.groups;
  _cardGame = null;

  document.getElementById('card-input-phase').hidden = true;

  if (isCorrect) {
    if (settings.cardOnCorrect === 'next') {
      setTimeout(() => startCardRound(settings), 800);
    } else {
      document.getElementById('card-start-btn').style.display = '';
    }
  } else {
    _wrongGroups = groups;
    document.getElementById('card-wrong-actions').hidden = false;
  }
}

// ─── Retry ───────────────────────────────────────────────────────────────────

function retryCard() {
  if (!_wrongGroups) return;

  const groups = _wrongGroups;
  _wrongGroups = null;

  document.getElementById('card-wrong-actions').hidden = true;
  document.getElementById('card-result').textContent = '';
  document.getElementById('card-result').className = '';

  document.getElementById('card-number-display').textContent = groups.join('  ');

  _cardGame = { groups, timerId: null, startTime: Date.now(), settings: loadSettings() };

  document.getElementById('card-input-phase').hidden = false;
  const inputs = document.querySelectorAll('.card-group-input');
  inputs.forEach((inp) => {
    inp.value = '';
    inp.classList.remove('is-valid', 'is-invalid');
  });
  inputs[0]?.focus();
}

// ─── Stop ────────────────────────────────────────────────────────────────────

export function stopCardGame() {
  if (_cardGame?.timerId) clearInterval(_cardGame.timerId);
  if (_peekTimerId) { clearInterval(_peekTimerId); _peekTimerId = null; }
  _cardGame = null;
  _wrongGroups = null;

  const showPhase = document.getElementById('card-show-phase');
  const inputPhase = document.getElementById('card-input-phase');
  const wrongActions = document.getElementById('card-wrong-actions');
  const result = document.getElementById('card-result');
  const startBtn = document.getElementById('card-start-btn');

  if (showPhase) showPhase.hidden = true;
  if (inputPhase) inputPhase.hidden = true;
  if (wrongActions) wrongActions.hidden = true;
  if (result) { result.textContent = ''; result.className = ''; }
  if (startBtn) startBtn.style.display = '';
}
