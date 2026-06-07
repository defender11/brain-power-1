// Apple segmented control — sliding indicator for Bootstrap nav-tabs.
// Mirrors the nav.js indicator approach: one absolutely-positioned element
// slides via transform: translate() with spring cubic-bezier.

export function initTabIndicators() {
  // Wire up every .nav-tabs found in the document now,
  // and re-scan whenever sections change (stats / settings appear lazily).
  _attachAll();
  document.addEventListener('sectionchange', _attachAll);
}

function _attachAll() {
  document.querySelectorAll('.nav.nav-tabs').forEach(nav => {
    if (nav.dataset.indicatorWired) return;
    nav.dataset.indicatorWired = '1';

    // Inject the sliding capsule
    const indicator = document.createElement('span');
    indicator.className = 'tab-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    nav.prepend(indicator);

    // Position on the currently active link (no animation)
    const active = nav.querySelector('.nav-link.active');
    if (active) _place(indicator, active, false);

    // Bootstrap 5 fires 'shown.bs.tab' on the newly-activated button,
    // bubbling up through the nav — perfect for delegation.
    nav.addEventListener('shown.bs.tab', e => {
      const link = e.target.closest('.nav-link');
      if (link) _place(indicator, link, true);
    });
  });
}

function _place(indicator, link, animated) {
  const nav      = indicator.closest('.nav-tabs');
  const navRect  = nav.getBoundingClientRect();
  const linkRect = link.getBoundingClientRect();

  const x = linkRect.left - navRect.left;
  const y = linkRect.top  - navRect.top;

  if (!animated) {
    indicator.style.transition = 'none';
    _apply(indicator, linkRect.width, linkRect.height, x, y);
    // Two-frame flush so the browser paints the initial position
    // before enabling the spring transition.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      indicator.style.transition = '';
      indicator.dataset.ready = '1';
    }));
  } else {
    _apply(indicator, linkRect.width, linkRect.height, x, y);
  }
}

function _apply(el, w, h, x, y) {
  el.style.width     = w + 'px';
  el.style.height    = h + 'px';
  el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
}
