import { pauseGame, resumeGame, _game } from './game.js';

export function createEmptyState(text) {
  const el = document.createElement('div');
  el.className = 'empty-state';
  el.textContent = text;
  return el;
}

let _currentSection = 'game';
let _indicator = null;

export function initNav() {
  _indicator = document.querySelector('.nav__indicator');

  const tabs = document.querySelectorAll('[data-section]');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => navigateTo(tab.dataset.section));
  });

  // Position indicator on the initially active tab (no animation)
  const activeTab = document.querySelector('.nav__tab--active');
  if (activeTab) _placeIndicator(activeTab, false);

  initScrollShrink();
  window.addEventListener('resize', _onResize);
}

// ─── Public navigation ────────────────────────────────────────────────────────

export function navigateTo(sectionId) {
  if (_currentSection === 'game' && sectionId !== 'game') pauseGame();
  if (sectionId === 'game' && _currentSection !== 'game') {
    if (_game && !_game.manualPause) resumeGame();
  }

  _currentSection = sectionId;

  document.querySelectorAll('[data-section]').forEach(tab => {
    const isActive = tab.dataset.section === sectionId;
    tab.classList.toggle('nav__tab--active', isActive);
    // Slide indicator to the newly active tab
    if (isActive) _placeIndicator(tab, true);
  });

  document.querySelectorAll('main section').forEach(section => {
    section.hidden = section.id !== sectionId;
  });

  document.dispatchEvent(new CustomEvent('sectionchange', { detail: { section: sectionId } }));
}

// ─── Indicator positioning ────────────────────────────────────────────────────

function _placeIndicator(tab, animated) {
  if (!_indicator) return;
  const nav = _indicator.parentElement;
  const navRect = nav.getBoundingClientRect();
  const tabRect = tab.getBoundingClientRect();

  const x = tabRect.left - navRect.left;
  const y = tabRect.top  - navRect.top;

  if (!animated) {
    // Disable transition for initial placement
    _indicator.style.transition = 'none';
    _indicator.style.width     = tabRect.width  + 'px';
    _indicator.style.height    = tabRect.height + 'px';
    _indicator.style.transform = `translate(${x}px, ${y}px)`;

    // Two rAF frames to flush layout before re-enabling transitions
    requestAnimationFrame(() => requestAnimationFrame(() => {
      _indicator.style.transition = '';
      _indicator.dataset.ready = '1';
    }));
  } else {
    _indicator.style.width     = tabRect.width  + 'px';
    _indicator.style.height    = tabRect.height + 'px';
    _indicator.style.transform = `translate(${x}px, ${y}px)`;
  }
}

// ─── Scroll shrink (mobile only) ──────────────────────────────────────────────

function initScrollShrink() {
  if (window.innerWidth >= 992) return;
  const nav = document.querySelector('.app-nav');
  if (!nav) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const compact = window.scrollY > 64;
        const was = nav.classList.contains('nav--compact');
        nav.classList.toggle('nav--compact', compact);
        ticking = false;
        // After CSS spring finishes (≈380ms), re-sync indicator size
        if (compact !== was) {
          setTimeout(_syncIndicator, 420);
        }
      });
      ticking = true;
    }
  }, { passive: true });
}

// ─── Resize sync ──────────────────────────────────────────────────────────────

let _resizeTimer = null;
function _onResize() {
  clearTimeout(_resizeTimer);
  _resizeTimer = setTimeout(_syncIndicator, 80);
}

function _syncIndicator() {
  const activeTab = document.querySelector('.nav__tab--active');
  if (activeTab) _placeIndicator(activeTab, false);
}
