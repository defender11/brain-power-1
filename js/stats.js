import { loadStats, clearStats } from './storage.js';
import { createEmptyState } from './nav.js';

const MS_PER_DAY = 86_400_000;
const STATS_PAGE_SIZE = 10;

let _statsPage = 1;

function getCSSVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function initStats() {
  const clearButton = document.getElementById('clear-stats-btn');
  const chartsTab = document.getElementById('stats-charts-tab');

  renderStats();
  document.addEventListener('sectionchange', (event) => {
    if (event.detail.section === 'stats') {
      renderStats();
    }
  });

  if (chartsTab) {
    chartsTab.addEventListener('shown.bs.tab', () => {
      requestAnimationFrame(renderCharts);
    });
  }

  if (clearButton) {
    clearButton.addEventListener('click', () => {
      clearStats();
      _statsPage = 1;
      renderStats();
    });
  }
}

var _chartDaily = null;
var _chartMonthly = null;
var _chartAccuracy = null;

function renderStats() {
  const container = document.getElementById('stats-list');
  if (!container) return;

  const stats = loadStats().slice().reverse();
  container.textContent = '';

  if (!stats.length) {
    const emptyState = createEmptyState('Статистика пока пустая');
    emptyState.className = 'alert alert-secondary';
    container.append(emptyState);
  } else {
    const totalPages = Math.max(1, Math.ceil(stats.length / STATS_PAGE_SIZE));
    _statsPage = Math.min(_statsPage, totalPages);

    const startIndex = (_statsPage - 1) * STATS_PAGE_SIZE;
    const endIndex = startIndex + STATS_PAGE_SIZE;

    stats.slice(startIndex, endIndex).forEach((entry) => {
      container.append(createStatsEntryElement(entry));
    });

    container.append(createStatsPagination(totalPages));
  }

  if (isChartsTabActive()) {
    renderCharts();
  }
}

function createStatsPagination(totalPages) {
  const pagination = document.createElement('div');
  pagination.className = 'd-flex justify-content-between align-items-center gap-3 mt-3';

  const prevButton = document.createElement('button');
  prevButton.className = 'btn btn-outline-secondary btn-sm';
  prevButton.type = 'button';
  prevButton.textContent = '‹';
  prevButton.disabled = _statsPage <= 1;
  prevButton.addEventListener('click', () => {
    if (_statsPage <= 1) return;
    _statsPage -= 1;
    renderStats();
  });

  const counter = document.createElement('span');
  counter.className = 'small text-muted';
  counter.textContent = `Страница ${_statsPage} из ${totalPages}`;

  const nextButton = document.createElement('button');
  nextButton.className = 'btn btn-outline-secondary btn-sm';
  nextButton.type = 'button';
  nextButton.textContent = '›';
  nextButton.disabled = _statsPage >= totalPages;
  nextButton.addEventListener('click', () => {
    if (_statsPage >= totalPages) return;
    _statsPage += 1;
    renderStats();
  });

  pagination.append(prevButton, counter, nextButton);
  return pagination;
}

function updateChartDefaults() {
  var isDark = document.documentElement.getAttribute('data-bs-theme') === 'dark';
  if (typeof Chart === 'undefined') return;
  Chart.defaults.color = isDark ? '#b7c4b5' : '#6b746d';
  Chart.defaults.borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(31,42,34,0.08)';
}

function renderCharts() {
  updateChartDefaults();
  var stats = loadStats();
  renderDailyChart(stats);
  renderMonthlyChart(stats);
  renderAccuracyChart(stats);
  renderStatCards(stats);
}

function renderDailyChart(stats) {
  if (_chartDaily) { _chartDaily.destroy(); _chartDaily = null; }

  var ctx = document.getElementById('chart-daily');
  if (!ctx) return;

  var labels = [];
  var correct = [];
  var wrong = [];
  var timeout = [];

  var today = new Date();
  today.setHours(0, 0, 0, 0);

  for (var i = 6; i >= 0; i--) {
    var date = new Date(today);
    date.setDate(date.getDate() - i);
    labels.push(date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }));

    var dayStart = date.getTime();
    var dayEnd = dayStart + MS_PER_DAY;
    var c = 0, w = 0, t = 0;

    for (var j = 0; j < stats.length; j++) {
      var e = new Date(stats[j].date).getTime();
      if (e >= dayStart && e < dayEnd) {
        if (stats[j].result === 'correct') c++;
        else if (stats[j].result === 'wrong') w++;
        else t++;
      }
    }

    correct.push(c);
    wrong.push(w);
    timeout.push(t);
  }

  _chartDaily = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        { label: 'Верно', data: correct, backgroundColor: getCSSVar('--color-chart-correct') },
        { label: 'Неверно', data: wrong, backgroundColor: getCSSVar('--color-chart-wrong') },
        { label: 'Таймаут', data: timeout, backgroundColor: getCSSVar('--color-chart-timeout') },
      ],
    },
    options: {
      responsive: true,
      scales: {
        x: { stacked: true },
        y: { stacked: true, beginAtZero: true, ticks: { stepSize: 1 } },
      },
      plugins: {
        legend: { position: 'bottom' },
      },
    },
  });
}

function renderMonthlyChart(stats) {
  if (_chartMonthly) { _chartMonthly.destroy(); _chartMonthly = null; }

  var ctx = document.getElementById('chart-monthly');
  if (!ctx) return;

  var labels = [];
  var correct = [];
  var wrong = [];
  var timeout = [];

  var now = new Date();
  var curMonth = now.getMonth();
  var curYear = now.getFullYear();

  for (var i = 5; i >= 0; i--) {
    var m = curMonth - i;
    var y = curYear;
    if (m < 0) { m += 12; y--; }

    var monthDate = new Date(y, m, 1);
    labels.push(monthDate.toLocaleDateString('ru-RU', { month: 'short' }));

    var monthStart = new Date(y, m, 1).getTime();
    var monthEnd = m === 11 ? new Date(y + 1, 0, 1).getTime() : new Date(y, m + 1, 1).getTime();
    var c = 0, w = 0, t = 0;

    for (var j = 0; j < stats.length; j++) {
      var e = new Date(stats[j].date).getTime();
      if (e >= monthStart && e < monthEnd) {
        if (stats[j].result === 'correct') c++;
        else if (stats[j].result === 'wrong') w++;
        else t++;
      }
    }

    correct.push(c);
    wrong.push(w);
    timeout.push(t);
  }

  _chartMonthly = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        { label: 'Верно', data: correct, backgroundColor: getCSSVar('--color-chart-correct') },
        { label: 'Неверно', data: wrong, backgroundColor: getCSSVar('--color-chart-wrong') },
        { label: 'Таймаут', data: timeout, backgroundColor: getCSSVar('--color-chart-timeout') },
      ],
    },
    options: {
      responsive: true,
      scales: {
        x: { stacked: true },
        y: { stacked: true, beginAtZero: true, ticks: { stepSize: 1 } },
      },
      plugins: {
        legend: { position: 'bottom' },
      },
    },
  });
}

// ─── Accuracy chart ───────────────────────────────────────────────────────

function renderAccuracyChart(stats) {
  if (_chartAccuracy) { _chartAccuracy.destroy(); _chartAccuracy = null; }

  var container = document.getElementById('stats-accuracy-wrap');
  if (!container) {
    container = document.createElement('div');
    container.id = 'stats-accuracy-wrap';
    var row = document.querySelector('#stats-charts-pane .row.g-4');
    if (!row) return;
    row.prepend(container);
  }
  container.innerHTML = '';

  var card = document.createElement('div');
  card.className = 'card chart-card';
  card.innerHTML = '<div class="card-body"><h6 class="card-title">Точность по дням (14 дней)</h6><canvas id="chart-accuracy"></canvas></div>';
  container.append(card);

  var ctx = document.getElementById('chart-accuracy');
  if (!ctx) return;

  var labels = [];
  var accuracyData = [];
  var today = new Date();
  today.setHours(0, 0, 0, 0);

  for (var i = 13; i >= 0; i--) {
    var date = new Date(today);
    date.setDate(date.getDate() - i);
    labels.push(date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }));

    var dayStart = date.getTime();
    var dayEnd = dayStart + MS_PER_DAY;
    var correct = 0, total = 0;

    for (var j = 0; j < stats.length; j++) {
      var e = new Date(stats[j].date).getTime();
      if (e >= dayStart && e < dayEnd) {
        total++;
        if (stats[j].result === 'correct') correct++;
      }
    }

    accuracyData.push(total > 0 ? Math.round(correct / total * 100) : null);
  }

  var accentColor = getCSSVar('--color-accent');

  _chartAccuracy = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Точность %',
        data: accuracyData,
        borderColor: accentColor,
        backgroundColor: accentColor + '22',
        fill: true,
        tension: 0.3,
        pointRadius: 4,
        pointBackgroundColor: accentColor,
        spanGaps: true,
      }],
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { callback: function(v) { return v + '%'; } },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(ctx) {
              return ctx.parsed.y === null ? 'Нет данных' : ctx.parsed.y + '%';
            },
          },
        },
      },
    },
  });
}

// ─── Stat cards ────────────────────────────────────────────────────────────

function renderStatCards(stats) {
  var container = document.getElementById('stats-cards-wrap');
  if (!container) {
    container = document.createElement('div');
    container.id = 'stats-cards-wrap';
    var row = document.querySelector('#stats-charts-pane .row.g-4');
    if (!row) return;
    row.prepend(container);
  }
  container.innerHTML = '';

  var rowInner = document.createElement('div');
  rowInner.className = 'row g-3 mb-4';

  var streak = calcBestStreak(stats);
  var avgTime = calcAvgCorrectTime(stats);
  var favTime = calcFavoriteTime(stats);

  var cards = [
    { icon: 'bi bi-lightning-fill', label: 'Лучшая серия', value: streak + ' подряд', chipClass: 'stats-chip stats-chip--success' },
    { icon: 'bi bi-clock-history', label: 'Среднее время верного ответа', value: avgTime, chipClass: 'stats-chip stats-chip--warning' },
    { icon: 'bi bi-moon-stars-fill', label: 'Любимое время суток', value: favTime, chipClass: 'stats-chip' },
  ];

  cards.forEach(function(c) {
    var col = document.createElement('div');
    col.className = 'col-12 col-md-4';
    col.innerHTML =
      '<div class="card chart-card h-100"><div class="card-body text-center">' +
      '<div class="display-6 mb-2" style="color:var(--color-accent)"><i class="' + c.icon + '"></i></div>' +
      '<div class="small text-body-secondary mb-1">' + c.label + '</div>' +
      '<div class="' + c.chipClass + '">' + c.value + '</div>' +
      '</div></div>';
    rowInner.append(col);
  });

  container.append(rowInner);
}

function calcBestStreak(stats) {
  if (!stats.length) return 0;
  var sorted = stats.slice().sort(function(a, b) { return new Date(a.date) - new Date(b.date); });
  var best = 0, current = 0;
  for (var i = 0; i < sorted.length; i++) {
    if (sorted[i].result === 'correct') {
      current++;
      if (current > best) best = current;
    } else {
      current = 0;
    }
  }
  return best;
}

function calcAvgCorrectTime(stats) {
  var correct = stats.filter(function(e) { return e.result === 'correct' && e.timeSpent != null; });
  if (!correct.length) return '—';
  var sum = correct.reduce(function(s, e) { return s + e.timeSpent; }, 0);
  return (sum / correct.length).toFixed(1) + 'с';
}

function calcFavoriteTime(stats) {
  if (!stats.length) return '—';
  var hours = {};
  for (var i = 0; i < stats.length; i++) {
    var h = new Date(stats[i].date).getHours();
    hours[h] = (hours[h] || 0) + 1;
  }
  var bestHour = 0, bestCount = 0;
  for (var h in hours) {
    if (hours[h] > bestCount) {
      bestCount = hours[h];
      bestHour = parseInt(h, 10);
    }
  }
  var ranges = ['Ночь (0–6)', 'Утро (6–12)', 'День (12–18)', 'Вечер (18–24)'];
  return ranges[bestHour < 6 ? 0 : bestHour < 12 ? 1 : bestHour < 18 ? 2 : 3];
}

function createStatsEntryElement(entry) {
  const item = document.createElement('div');
  item.className = 'card stats-entry mb-3';

  const body = document.createElement('div');
  body.className = 'card-body py-3';

  const header = document.createElement('div');
  header.className = 'd-flex justify-content-between align-items-center gap-2';

  const plate = document.createElement('div');
  plate.className = 'fw-bold stats-entry__plate';

  const icon = document.createElement('i');
  icon.className = `${formatResultIcon(entry.result)} ${formatResultClass(entry.result)} me-2`;

  const plateText = document.createTextNode(` ${entry.plate}`);
  plate.append(icon, plateText);

  const meta = document.createElement('small');
  meta.className = 'text-muted stats-entry__date';
  meta.textContent = formatStatsDate(entry.date);

  const answers = document.createElement('div');
  answers.className = 'small text-muted mt-2';
  answers.textContent = `Ответ: ${entry.userAnswer ?? '—'} · Верно: ${entry.correctAnswer} · ${entry.timeSpent ?? '—'}с`;

  header.append(plate, meta);
  body.append(header, answers);
  item.append(body);
  return item;
}

function formatResultIcon(result) {
  const icons = {
    correct: 'bi bi-check-circle-fill',
    wrong: 'bi bi-x-circle-fill',
    timeout: 'bi bi-clock-fill',
  };

  return icons[result] || 'bi bi-dot';
}

function formatResultClass(result) {
  const classes = {
    correct: 'text-success',
    wrong: 'text-danger',
    timeout: 'text-warning',
  };

  return classes[result] || 'text-muted';
}

function formatStatsDate(date) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Дата неизвестна';
  }

  return parsedDate.toLocaleString();
}

function isChartsTabActive() {
  const chartsPane = document.getElementById('stats-charts-pane');
  return Boolean(chartsPane && chartsPane.classList.contains('active'));
}
