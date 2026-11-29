'use strict';
(() => {
  const sidebar = document.querySelector('#sidebar');
  const bar = document.querySelector('#chapter-bar');
  const panel = document.querySelector('#chapter-panel');
  const chapters = document.querySelector('#chapter-toggle');
  const apps = document.querySelector('#app-menu-toggle');
  const mobile = matchMedia('(max-width: 950px)');
  const form = document.querySelector('#search-form');
  const submit = document.querySelector('#search-submit');
  const shortcut = document.querySelector('#search-shortcut');
  const chapterLinks = document.querySelector('#chapter-links');
  const output = document.querySelector('#search-output');
  const input = document.querySelector('#search');
  const results = document.querySelector('#results');
  const count = document.querySelector('#search-count');
  const links = [...chapterLinks.querySelectorAll('a')];
  const isOpen = button => button.getAttribute('aria-expanded') === 'true';
  const collapse = button => button.setAttribute('aria-expanded', 'false');

  function placeChapters() {
    collapse(chapters);
    collapse(apps);
    (mobile.matches ? bar : sidebar).append(panel);
  }
  placeChapters();
  mobile.addEventListener('change', placeChapters);

  apps.addEventListener('click', () => {
    collapse(chapters);
    apps.setAttribute('aria-expanded', String(!isOpen(apps)));
  });
  chapters.addEventListener('click', () => {
    collapse(apps);
    const open = !isOpen(chapters);
    chapters.setAttribute('aria-expanded', String(open));
    if (open) {
      const distance = bar.getBoundingClientRect().top - document.querySelector('header').getBoundingClientRect().bottom;
      if (distance > 1) window.scrollBy({top: distance, behavior: 'instant'});
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.app-menu')) collapse(apps);
    if (!event.target.closest('#chapter-bar')) collapse(chapters);
  });

  function focusChapter(id) {
    const heading = document.getElementById(id)?.querySelector('h2');
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
  }
  panel.addEventListener('click', event => {
    const link = event.target.closest('nav a');
    if (link) {
      collapse(chapters);
      requestAnimationFrame(() => focusChapter(link.hash.slice(1)));
    }
  });

  function resetResults() {
    output.hidden = true;
    chapterLinks.hidden = false;
    results.replaceChildren();
    count.textContent = '';
  }
  function syncSearch() {
    const hasQuery = Boolean(input.value.trim());
    submit.hidden = !hasQuery;
    shortcut.hidden = hasQuery;
    resetResults();
  }
  function search() {
    const query = input.value.trim().toLowerCase();
    if (!query) {
      syncSearch();
      return;
    }
    const matches = window.RULEBOOK_SEARCH.filter(chapter =>
      (chapter.title + ' ' + chapter.text).toLowerCase().includes(query));
    const fragment = document.createDocumentFragment();
    for (const chapter of matches) {
      const a = document.createElement('a');
      a.href = '#' + chapter.id;
      const title = document.createElement('strong');
      title.textContent = chapter.title;
      const snippet = document.createElement('p');
      const hit = chapter.text.toLowerCase().indexOf(query);
      const start = Math.max(0, hit - 60);
      const end = Math.min(chapter.text.length, start + 180);
      snippet.textContent = (start ? '…' : '') + chapter.text.slice(start, end).replace(/\s+/g, ' ') + (end < chapter.text.length ? '…' : '');
      a.append(title, snippet);
      fragment.append(a);
    }
    results.replaceChildren(fragment);
    chapterLinks.hidden = true;
    output.hidden = false;
    count.textContent = matches.length ? matches.length + (matches.length === 1 ? ' matching chapter' : ' matching chapters') : 'No matching chapters. Try another term.';
    results.scrollTop = 0;
  }
  function focusSearch() {
    if (mobile.matches) {
      collapse(apps);
      if (!isOpen(chapters)) chapters.click();
    }
    input.focus({preventScroll: true});
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    search();
  });
  input.addEventListener('input', syncSearch);
  syncSearch();
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      focusSearch();
    }
    if (event.key === 'Escape') {
      if (document.activeElement === input && input.value) {
        event.preventDefault();
        input.value = '';
        syncSearch();
        return;
      }
      for (const control of [apps, chapters]) {
        if (isOpen(control)) { collapse(control); control.focus(); }
      }
    }
  });
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of links) {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, {rootMargin: '-90px 0px -65% 0px'});
  document.querySelectorAll('.chapter').forEach(chapter => observer.observe(chapter));
})();
