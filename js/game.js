import { COUNTRIES, createStatsEntry } from './data.js';
import { loadSettings, addStatEntry } from './storage.js';
import { generatePlate, calcSum, renderPlate, formatPlateString } from './plate.js';
import { t } from './i18n.js';

// ─── Game state ─────────────────────────────────────────────────────────────
// Exported as live bindings so nav.js can read the current value

export let _game = null;
let _pendingNextSettings = null;

document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('submit-btn').addEventListener('click', handleSubmit);
  document.getElementById('answer-input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') handleSubmit();
  });
  document.getElementById('pause-btn').addEventListener('click', handlePauseToggle);
  document.getElementById('start-btn').addEventListener('click', function () {
    this.style.display = 'none';
    startRound(loadSettings());
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    var active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT' || active.tagName === 'BUTTON')) return;

    var plateGame = document.getElementById('plate-game');
    var cardGame = document.getElementById('card-game');

    if (plateGame && !plateGame.hidden) {
      var startBtn = document.getElementById('start-btn');
      if (startBtn && startBtn.style.display !== 'none') {
        e.preventDefault();
        startBtn.click();
      }
      return;
    }

    if (cardGame && !cardGame.hidden) {
      var cardStartBtn = document.getElementById('card-start-btn');
      if (cardStartBtn && cardStartBtn.style.display !== 'none') {
        e.preventDefault();
        cardStartBtn.click();
      }
    }
  });
});

// ─── handleSubmit ───────────────────────────────────────────────────────────

function handleSubmit() {
  if (!_game || _game.resultShown) return;

  var input = document.getElementById('answer-input');
  var val = parseInt(input.value, 10);
  if (isNaN(val)) return;

  clearInterval(_game.timerId);

  var timeSpent = Math.round((Date.now() - _game.startTime) / 1000 * 10) / 10;
  var isCorrect = val === _game.correctAnswer;

  addStatEntry(createStatsEntry({
    country: _game.settings.country,
    plate: formatPlateString(_game.plate),
    userAnswer: val,
    correctAnswer: _game.correctAnswer,
    result: isCorrect ? 'correct' : 'wrong',
    timeSpent: timeSpent,
  }));

  _game.resultShown = true;
  var currentSettings = _game.settings;
  showResult(isCorrect ? 'correct' : 'wrong', _game.correctAnswer, currentSettings);

  if (isCorrect) {
    applyCorrectBehavior(currentSettings);
  } else {
    applyWrongBehavior(currentSettings);
  }

  if (!isCorrect) {
    var inp = input;
    inp.classList.remove('shake');
    void inp.offsetWidth;
    inp.classList.add('shake');
    setTimeout(function() { inp.classList.remove('shake'); }, 400);
  }
}

// ─── startRound ─────────────────────────────────────────────────────────────

export function startRound(settings, existingPlate) {
  stopGame();
  showGameElements();

  var country = COUNTRIES[settings.country];
  var plate = existingPlate || generatePlate(country, settings.regionMode);
  var correctAnswer = calcSum(plate);

  renderPlate(plate, document.getElementById('plate-container'), settings.plateStyle, settings.showLetterValues);

  var input = document.getElementById('answer-input');
  input.value = '';
  input.focus();

  document.getElementById('result-message').textContent = '';
  document.getElementById('result-message').className = '';

  var total = settings.timer;
  updateTimerDisplay(total, total);

  var startTime = Date.now();
  var timerId = setInterval(function () {
    var elapsed = Math.round((Date.now() - startTime) / 1000);
    var remaining = total - elapsed;
    if (remaining <= 0) {
      clearInterval(timerId);
      _game.resultShown = true;
      handleTimeout(settings, plate, correctAnswer, total);
      return;
    }
    updateTimerDisplay(remaining, total);
  }, 1000);

  _game = {
    timerId: timerId,
    plate: plate,
    correctAnswer: correctAnswer,
    settings: settings,
    startTime: startTime,
    timerTotal: total,
    resultShown: false,
  };
  updatePauseBtn(false);
}

// ─── Timer display ──────────────────────────────────────────────────────────

function updateTimerDisplay(remaining, total) {
  var lang = loadSettings().lang || 'ru';
  document.getElementById('timer-display').textContent = remaining + t(lang, 'common.secSuffix');
  var bar = document.getElementById('timer-bar');
  if (bar) {
    bar.style.setProperty('--progress', remaining / total);
  }
}

// ─── handleTimeout ──────────────────────────────────────────────────────────

function handleTimeout(settings, plate, correctAnswer, total) {
  addStatEntry(createStatsEntry({
    country: settings.country,
    plate: formatPlateString(plate),
    userAnswer: null,
    correctAnswer: correctAnswer,
    result: 'timeout',
    timeSpent: total,
  }));

  showResult('timeout', correctAnswer, settings);
}

// ─── showResult ─────────────────────────────────────────────────────────────

function showResult(result, correctAnswer, settings) {
  var lang = settings.lang || 'ru';
  var msgEl = document.getElementById('result-message');
  msgEl.className = '';

  if (result === 'correct') {
    msgEl.innerHTML = '<i class="bi bi-check-circle-fill me-2"></i>' + t(lang, 'result.correct');
    msgEl.classList.add('result--correct');
  } else if (result === 'wrong') {
    if (settings.onWrong === 'show-answer') {
      msgEl.innerHTML = '<i class="bi bi-x-circle-fill me-2"></i>' + t(lang, 'result.wrongAnswer') + correctAnswer;
    } else {
      msgEl.innerHTML = '<i class="bi bi-x-circle-fill me-2"></i>' + t(lang, 'result.wrong');
    }
    msgEl.classList.add('result--wrong');
  } else {
    msgEl.innerHTML = '<i class="bi bi-clock-fill me-2"></i>' + t(lang, 'result.timeout') + correctAnswer;
    msgEl.classList.add('result--timeout');
  }

  document.getElementById('start-btn').style.display = '';
  hideGameElements();
}

// ─── Behavior helpers ───────────────────────────────────────────────────────

function applyCorrectBehavior(settings) {
  if (settings.onCorrect === 'next') {
    _game.behaviorTimeoutId = setTimeout(function () { startRound(settings); }, 800);
  } else if (settings.onCorrect === 'show-result') {
    _game.behaviorTimeoutId = setTimeout(function () { startRound(settings); }, 1500);
  } else if (settings.onCorrect === 'wait') {
    document.getElementById('submit-btn').textContent = 'Следующий';
    _pendingNextSettings = settings;
  }
}

function applyWrongBehavior(settings) {
  if (settings.onWrong === 'next') {
    _game.behaviorTimeoutId = setTimeout(function () { startRound(settings); }, 800);
  } else if (settings.onWrong === 'retry') {
    _game.behaviorTimeoutId = setTimeout(function () {
      startRound(settings, _game ? _game.plate : null);
    }, 1500);
  } else {
    _game.behaviorTimeoutId = setTimeout(function () { startRound(settings); }, 1500);
  }
}

// ─── Pause button ────────────────────────────────────────────────────────────

function handlePauseToggle() {
  if (!_game || _game.resultShown) return;
  if (_game.isPaused) {
    resumeGame();
  } else {
    pauseGame();
    updatePauseBtn(true);
  }
}

function updatePauseBtn(isPaused) {
  var btn = document.getElementById('pause-btn');
  if (!btn) return;
  var lang = loadSettings().lang || 'ru';
  btn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
  btn.innerHTML = isPaused
    ? '<i class="bi bi-play-fill" aria-hidden="true"></i>'
    : '<i class="bi bi-pause-fill" aria-hidden="true"></i>';
  btn.setAttribute('aria-label', t(lang, isPaused ? 'game.resumeLabel' : 'game.pauseLabel'));
}

// ─── pauseGame / resumeGame ─────────────────────────────────────────────────

export function pauseGame() {
  if (!_game || _game.resultShown || _game.isPaused) return;
  clearInterval(_game.timerId);
  var elapsed = Math.round((Date.now() - _game.startTime) / 1000);
  _game.pausedRemaining = Math.max(0, _game.timerTotal - elapsed);
  _game.isPaused = true;
  _game.manualPause = true;
}

export function resumeGame() {
  if (!_game || !_game.isPaused) return;
  var remaining = _game.pausedRemaining;
  var total = _game.timerTotal;
  _game.isPaused = false;
  _game.manualPause = false;
  _game.startTime = Date.now() - (total - remaining) * 1000;
  updateTimerDisplay(remaining, total);
  updatePauseBtn(false);
  _game.timerId = setInterval(function () {
    var elapsed = Math.round((Date.now() - _game.startTime) / 1000);
    var rem = total - elapsed;
    if (rem <= 0) {
      clearInterval(_game.timerId);
      _game.resultShown = true;
      handleTimeout(_game.settings, _game.plate, _game.correctAnswer, total);
      return;
    }
    updateTimerDisplay(rem, total);
  }, 1000);
}

// ─── stopGame ───────────────────────────────────────────────────────────────

export function stopGame() {
  if (_game && _game.behaviorTimeoutId) {
    clearTimeout(_game.behaviorTimeoutId);
  }
  if (_game && _game.timerId) {
    clearInterval(_game.timerId);
  }
  _game = null;
  _pendingNextSettings = null;
  document.getElementById('plate-container').innerHTML = '';
  document.getElementById('result-message').textContent = '';
  document.getElementById('result-message').className = '';
  var startBtn = document.getElementById('start-btn');
  if (startBtn) startBtn.style.display = '';
  updatePauseBtn(false);
  hideGameElements();
}

// ─── Show/hide game elements ────────────────────────────────────────────────

function showGameElements() {
  var pauseBtn = document.getElementById('pause-btn');
  if (pauseBtn) {
    pauseBtn.parentElement.hidden = false;
    pauseBtn.hidden = false;
    pauseBtn.style.display = '';
  }
  var timers = document.querySelectorAll('.timer');
  for (var i = 0; i < timers.length; i++) { timers[i].hidden = false; timers[i].style.display = ''; }
  document.getElementById('timer-display').hidden = false;
  document.getElementById('timer-display').style.display = '';
  var answers = document.querySelectorAll('.answer');
  for (var i = 0; i < answers.length; i++) { answers[i].hidden = false; answers[i].style.display = ''; }
}

function hideGameElements() {
  var pauseBtn = document.getElementById('pause-btn');
  if (pauseBtn) {
    pauseBtn.parentElement.hidden = true;
    pauseBtn.hidden = true;
  }
  var timers = document.querySelectorAll('.timer');
  for (var i = 0; i < timers.length; i++) timers[i].hidden = true;
  document.getElementById('timer-display').hidden = true;
  var answers = document.querySelectorAll('.answer');
  for (var i = 0; i < answers.length; i++) answers[i].hidden = true;
}
