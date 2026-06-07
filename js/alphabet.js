import { loadSettings } from './storage.js';
import { COUNTRIES } from './data.js';
import { createEmptyState } from './nav.js';
import { t } from './i18n.js';

const RUSSIAN_ALPHABET = [
  'А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ё', 'Ж', 'З', 'И', 'Й',
  'К', 'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'У', 'Ф',
  'Х', 'Ц', 'Ч', 'Ш', 'Щ', 'Ъ', 'Ы', 'Ь', 'Э', 'Ю', 'Я',
];

// Position in the full 33-letter Russian alphabet (А=1 … Я=33)
const FULL_RU_VALUES = {};
RUSSIAN_ALPHABET.forEach((letter, idx) => { FULL_RU_VALUES[letter] = idx + 1; });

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

  const letters = settings.country === 'ru' ? RUSSIAN_ALPHABET : country.letters;
  const fullValues = settings.country === 'ru' ? FULL_RU_VALUES : {};

  forwardContainer.append(createAlphabetBlock(t(lang, 'alphabet.forward'), letters, country.letterValues, fullValues));
  reverseContainer.append(createAlphabetBlock(t(lang, 'alphabet.reverse'), letters.slice().reverse(), country.letterValues, fullValues));
}

function createAlphabetBlock(title, letters, plateValues, fullValues) {
  const block = document.createElement('div');
  block.className = 'alphabet-block';

  const heading = document.createElement('h2');
  heading.className = 'h5 mb-3 alphabet-block__title';
  heading.textContent = title;

  const grid = document.createElement('div');
  grid.className = 'row row-cols-3 row-cols-sm-4 row-cols-lg-6 g-3';

  letters.forEach((letter) => {
    grid.append(createAlphabetItem(letter, plateValues[letter], fullValues[letter]));
  });

  block.append(heading, grid);
  return block;
}

function createAlphabetItem(letter, plateValue, fullValue) {
  const column = document.createElement('div');
  column.className = 'col';

  const item = document.createElement('div');
  item.className = 'card text-center alphabet-card h-100 border-0 shadow-sm';

  const letterEl = document.createElement('div');
  letterEl.className = 'display-6 fw-bold alphabet-card__letter';
  letterEl.textContent = letter;

  item.append(letterEl);

  if (typeof plateValue === 'number') {
    // plate letter — highlighted
    item.classList.add('alphabet-card--plate');
    const valueEl = document.createElement('div');
    valueEl.className = 'text-muted small alphabet-card__value';
    valueEl.textContent = plateValue;
    item.append(valueEl);
  } else if (typeof fullValue === 'number') {
    // non-plate letter — show position, visually muted
    const valueEl = document.createElement('div');
    valueEl.className = 'text-muted small alphabet-card__value opacity-50';
    valueEl.textContent = fullValue;
    item.append(valueEl);
  }

  column.append(item);
  return column;
}
