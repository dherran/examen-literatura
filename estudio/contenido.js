(() => {
  'use strict';

  const documents = new Map();
  const clean = text => String(text ?? '').replace(/\s+/g, ' ').trim();
  const route = path => new URL(path, location.origin).pathname.replace(/\/index\.html$/, '/');
  const current = window.STUDY_CONFIG.subjects.find(subject => route(subject.notes) === route(location.href));
  const sectionSelector = 'main :is(.lesson, .study-note, .topic-unit)[id]';

  function sections(doc) {
    return [...doc.querySelectorAll(sectionSelector)].filter(section =>
      !section.closest('[hidden]:not([data-study-filtered])') &&
      section.id !== 'repaso' && !section.id.startsWith('recuperar-')
    );
  }

  function title(section) {
    return clean(section.querySelector('summary, h1, h2')?.textContent) || section.id;
  }

  function outline(doc, subject) {
    const groups = new Map();
    for (const section of sections(doc)) {
      if (section.hasAttribute('data-study-supplement') || section.hasAttribute('data-study-ideas')) continue;
      const group = section.closest('.topic-group');
      if (!groups.has(group)) {
        groups.set(group, {
          label: clean(group?.querySelector(':scope > summary')?.textContent) || 'Apartados',
          links: [],
        });
      }
      groups.get(group).links.push({ label: title(section), href: subject.notes + '#' + section.id });
    }
    return [...groups.values()];
  }

  function notes(subject) {
    if (subject === current) return Promise.resolve(document);
    if (!documents.has(subject.id)) {
      const request = fetch(subject.notes, { credentials: 'same-origin', cache: 'no-cache' })
        .then(response => {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.text();
        })
        .then(html => new DOMParser().parseFromString(html, 'text/html'))
        .catch(error => {
          documents.delete(subject.id);
          throw error;
        });
      documents.set(subject.id, request);
    }
    return documents.get(subject.id);
  }

  function fragmentId() {
    try {
      return decodeURIComponent(location.hash.slice(1));
    } catch {
      return '';
    }
  }

  function reveal(target, { highlight = false, focus = false } = {}) {
    target.dispatchEvent(new CustomEvent('study:reveal', { bubbles: true }));
    for (let parent = target; parent; parent = parent.parentElement) {
      if (parent.tagName === 'DETAILS') parent.open = true;
    }
    if (highlight) target.classList.add('study-search-highlight');
    if (focus) {
      if (!target.matches('a, button, summary, input, select, textarea, [tabindex]')) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
    requestAnimationFrame(() => target.scrollIntoView({ block: highlight ? 'center' : 'start' }));
  }

  function revealHash() {
    const target = document.getElementById(fragmentId());
    if (target?.closest(sectionSelector) && !target.id.startsWith('study-hit-')) reveal(target);
  }

  const tableObserver = new ResizeObserver(entries => {
    for (const { target } of entries) {
      if (target.clientWidth > 0 && target.scrollWidth > target.clientWidth) target.tabIndex = 0;
      else target.removeAttribute('tabindex');
    }
  });
  for (const wrapper of document.querySelectorAll('main .study-table')) {
    const section = wrapper.closest(sectionSelector);
    const caption = wrapper.querySelector('caption');
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', caption ? clean(caption.textContent) :
      section ? 'Tabla de ' + title(section) : 'Tabla de los apuntes');
    tableObserver.observe(wrapper);
  }

  window.StudyContent = { clean, route, current, sections, title, outline, notes, fragmentId, reveal };
  window.addEventListener('hashchange', revealHash);
  revealHash();
})();

(() => {
  'use strict';
  const content = window.StudyContent;
  const config = window.STUDY_CONFIG;
  const key = 'study-last-visit-v1';
  const currentPath = content.route(location.href);
  const subject = config.subjects.find(item =>
    [item.notes, item.exam].some(href => content.route(href) === currentPath)
  );
  if (!subject) return;

  function remember() {
    const id = content.fragmentId();
    if (id.startsWith('recuperar-') || id === 'study-main' || id === 'arriba') return;
    if (id && !document.getElementById(id) && !id.startsWith('study-hit-')) return;
    try {
      localStorage.setItem(key, JSON.stringify({
        subject: subject.id,
        href: currentPath + (id ? location.hash : ''),
      }));
    } catch {}
  }

  window.addEventListener('hashchange', remember);
  remember();
})();
