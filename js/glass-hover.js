// macOS 26.5 / iOS 26 Liquid Glass — cursor-following specular highlight.
// Tracks mouse position → sets --gl-x / --gl-y on each glass element.
// CSS ::after renders a radial gradient "illumination" at the cursor point.

const SELECTORS = '.game-card-btn, .focus-card, .nav__tab';

let _els = [];
let _rafId = null;
let _cx = 0;
let _cy = 0;

export function initGlassHover() {
  _refresh();
  document.addEventListener('sectionchange', _refresh);

  document.addEventListener('mousemove', (e) => {
    _cx = e.clientX;
    _cy = e.clientY;
    if (!_rafId) {
      _rafId = requestAnimationFrame(_tick);
    }
  }, { passive: true });

  document.addEventListener('mouseleave', _clearAll);
}

function _refresh() {
  _els = Array.from(document.querySelectorAll(SELECTORS));
}

function _tick() {
  _rafId = null;
  for (const el of _els) {
    if (!el.isConnected) continue;
    const r = el.getBoundingClientRect();
    const x = _cx - r.left;
    const y = _cy - r.top;
    const hit = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
    el.classList.toggle('gl--lit', hit);
    if (hit) {
      el.style.setProperty('--gl-x', x.toFixed(0) + 'px');
      el.style.setProperty('--gl-y', y.toFixed(0) + 'px');
    }
  }
}

function _clearAll() {
  for (const el of _els) el.classList.remove('gl--lit');
}
