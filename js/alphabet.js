import { loadSettings } from './storage.js';
import { COUNTRIES } from './data.js';
import { createEmptyState } from './nav.js';
import { t } from './i18n.js';

const RUSSIAN_ALPHABET = [
  'А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ё', 'Ж', 'З', 'И', 'Й',
  'К', 'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'У', 'Ф',
  'Х', 'Ц', 'Ч', 'Ш', 'Щ', 'Ъ', 'Ы', 'Ь', 'Э', 'Ю', 'Я',
];

export function initAlphabet() {
  renderAlphabet();

  document.addEventListener('sectionchange', (event) => {
    if (event.detail.section === 'alphabet') {
      renderAlphabet();
    }
  });
}

export function renderAlphabet() {
  const forwardContainer = document.getElementById('alphabet-forward');
  const reverseContainer = document.getElementById('alphabet-reverse');
  if (!forwardContainer || !reverseContainer) return;

  const settings = loadSettings();
  const lang = settings.lang || 'ru';
  const country = COUNTRIES[settings.country];
  forwardContainer.textContent = '';
  reverseContainer.textContent = '';

  if (!country) {
    const emptyState = createEmptyState(t(lang, 'alphabet.notFound'));
    emptyState.className = 'alert alert-secondary';
    forwardContainer.append(emptyState);
    return;
  }

  const letters = settings.country === 'ru'
    ? RUSSIAN_ALPHABET
    : country.letters;

  forwardContainer.append(createAlphabetBlock(t(lang, 'alphabet.forward'), letters, country.letterValues));
  reverseContainer.append(createAlphabetBlock(t(lang, 'alphabet.reverse'), letters.slice().reverse(), country.letterValues));
}

function createAlphabetBlock(title, letters, letterValues) {
  const block = document.createElement('div');
  block.className = 'alphabet-block';

  const heading = document.createElement('h2');
  heading.className = 'h5 mb-3 alphabet-block__title';
  heading.textContent = title;

  const grid = document.createElement('div');
  grid.className = 'row row-cols-3 row-cols-sm-4 row-cols-lg-6 g-3';

  letters.forEach((letter) => {
    grid.append(createAlphabetItem(letter, letterValues[letter]));
  });

  block.append(heading, grid);
  return block;
}

function createAlphabetItem(letter, value) {
  const column = document.createElement('div');
  column.className = 'col';

  const item = document.createElement('div');
  item.className = 'card text-center alphabet-card h-100 border-0 shadow-sm';
  if (typeof value === 'number') {
    item.classList.add('alphabet-card--plate');
  }

  const letterEl = document.createElement('div');
  letterEl.className = 'display-6 fw-bold alphabet-card__letter';
  letterEl.textContent = letter;

  item.append(letterEl);

  if (typeof value === 'number') {
    const valueEl = document.createElement('div');
    valueEl.className = 'text-muted small alphabet-card__value';
    valueEl.textContent = value;
    item.append(valueEl);
  }

  column.append(item);
  return column;
}
