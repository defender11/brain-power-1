import { pauseGame, resumeGame, _game } from './game.js';

export function createEmptyState(text) {
  const el = document.createElement('div');
  el.className = 'empty-state';
  el.textContent = text;
  return el;
}

let _currentSection = 'game';

export function initNav() {
  const tabs = document.querySelectorAll('[data-section]');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => navigateTo(tab.dataset.section));
  });
}

export function navigateTo(sectionId) {
  if (_currentSection === 'game' && sectionId !== 'game') {
    pauseGame();
  }
  if (sectionId === 'game' && _currentSection !== 'game') {
    if (_game && !_game.manualPause) resumeGame();
  }

  _currentSection = sectionId;

  document.querySelectorAll('[data-section]').forEach(tab => {
    const isActive = tab.dataset.section === sectionId;
    tab.classList.toggle('nav__tab--active', isActive);
  });

  document.querySelectorAll('main section').forEach(section => {
    section.hidden = section.id !== sectionId;
  });

  document.dispatchEvent(new CustomEvent('sectionchange', { detail: { section: sectionId } }));
}
