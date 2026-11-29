/* Style 2 sticky tabs: let Deck Name / tool actions scroll out of view while
 * keeping Legacy Deck and Main Deck buttons directly below the fixed header.
 * Native scrolling handles the gallery after the tab strip docks. */
(() => {
  'use strict';
  const shell = document.querySelector('.app-shell');
  const header = shell && shell.querySelector(':scope > .topbar');
  const tabs = shell && shell.querySelector(':scope > .deck-tabs');
  if (!header || !tabs) return;
  const enabled = () => window.matchMedia('(max-width: 760px)').matches ||
    document.documentElement.dataset.glTabletLandscape === 'true' ||
    document.documentElement.dataset.glTabletFrame === 'true';
  const gap = () => Number.parseFloat(getComputedStyle(shell).rowGap) || 0;
  const sync = () => {
    shell.style.setProperty('--gl-deck-tabs-sticky-top',
      `${Math.ceil(header.getBoundingClientRect().height + gap())}px`);
  };
  if ('ResizeObserver' in window) new ResizeObserver(sync).observe(header);
  window.addEventListener('resize', sync, {passive: true});
  sync();

  // Most gallery cards live in nested overflow panes. On the first upward swipe,
  // dock the tabs *before* scrolling those panes, so the tools can actually
  // disappear even when the gesture starts on an artwork tile. After docking,
  // leave all scrolling to the browser (no wheel/touch interception).
  const innerGridGesture = event => {
    const target = event.target;
    return target instanceof Element &&
      !!target.closest('#cardLibrary, #deckGrid') &&
      !target.closest('dialog, input, select, textarea');
  };
  const dockRemaining = () => Math.max(0,
    tabs.getBoundingClientRect().top - header.getBoundingClientRect().bottom - gap());
  const dockFromGesture = (event, deltaY) => {
    if (!enabled() || deltaY <= 0 || !innerGridGesture(event)) return false;
    const remaining = dockRemaining();
    if (remaining < 0.5) return false;
    const targetScroll = shell.scrollTop + Math.min(deltaY, remaining);
    shell.scrollTop = targetScroll;
    if (event.cancelable) event.preventDefault();
    return true;
  };
  shell.addEventListener('wheel', event => {
    dockFromGesture(event, event.deltaY);
  }, {passive:false});
  let lastTouchY=null;
  shell.addEventListener('touchstart', event => {
    lastTouchY = event.touches.length===1 ? event.touches[0].clientY : null;
  }, {passive:true});
  shell.addEventListener('touchend', () => {lastTouchY=null;}, {passive:true});
  shell.addEventListener('touchcancel', () => {lastTouchY=null;}, {passive:true});
  shell.addEventListener('touchmove', event => {
    if (lastTouchY===null || event.touches.length!==1) return;
    const y=event.touches[0].clientY;
    const delta=lastTouchY-y;
    lastTouchY=y;
    dockFromGesture(event,delta);
  }, {passive:false});
})();
