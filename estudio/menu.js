(() => {
  'use strict';

  const config = window.STUDY_CONFIG;
  const t = window.GabrielUI.t;
  const content = window.StudyContent;
  const element = (tag, className, label) => {
    const node = document.createElement(tag);
    node.className = className;
    if (label) node.textContent = label;
    return node;
  };
  const nav = element('nav', 'study-nav');
  nav.id = 'study-navigation';
  nav.setAttribute('aria-label', window.GabrielUI.preferences().lang === 'es' ? 'Centro de estudio' : t('brand'));
  const here = content.route(location.href);

  function link(label, href, className) {
    const node = element('a', className, label);
    node.href = href;
    return node;
  }

  function updateCurrent() {
    const hash = content.fragmentId();
    const topic = document.getElementById(hash)?.closest('.lesson, .study-note, .topic-unit');
    const links = [...nav.querySelectorAll('a')].filter(a => content.route(a.href) === here && (!a.search || a.search === location.search) && a.className !== 'study-brand');
    const exact = links.find(a => a.hash && (a.hash.slice(1) === hash || a.hash.slice(1) === topic?.id));
    const active = exact || links.find(a => !a.hash);
    nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
    if (active) {
      active.setAttribute('aria-current', exact ? 'location' : 'page');
      for (let parent = active.parentElement; parent && parent !== nav; parent = parent.parentElement) {
        if (parent.tagName === 'DETAILS') parent.open = true;
      }
    }
  }

  function folder(group) {
    const node = element('details', 'study-folder');
    const children = element('div', 'study-folder-links');
    for (const item of group.links) children.append(link(item.label, item.href, 'study-link'));
    node.append(element('summary', 'study-folder-title', group.label), children);
    return node;
  }

  nav.append(link(t('brand'), config.home, 'study-brand'), link(t('home'), config.home, 'study-home-link'),
    link(t('aula'), '/aula/', 'study-link'));
  for (const subject of config.subjects) {
    const entry = element('details', 'study-subject');
    const links = element('div', 'study-links');
    links.append(
      link(t('notes'), subject.notes, 'study-link'),
      link(t('keyIdeas'), subject.keys, 'study-link'),
      link(t('quiz'), subject.exam, 'study-link'),
      link(t('aula'), '/aula/?vista=study&asignatura=' + encodeURIComponent(subject.id), 'study-link'),
    );
    const loadTopics = async () => {
      if (!entry.open) return;
      entry.removeEventListener('toggle', loadTopics);
      try {
        const doc = await content.notes(subject);
        for (const group of content.outline(doc, subject)) links.append(folder(group));
        updateCurrent();
      } catch {
        entry.addEventListener('toggle', loadTopics);
      }
    };
    entry.addEventListener('toggle', loadTopics);
    entry.append(element('summary', 'study-subject-title', subject.name), links);
    nav.append(entry);
  }

  const top = element('div', 'study-mobile');
  const toggle = element('button', 'study-toggle', '☰ ' + t('subjects'));
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', nav.id);
  top.append(toggle, link(t('home'), config.home, 'study-mobile-home'));
  const main = document.querySelector('main');
  if (!main.id) main.id = 'study-main';
  main.tabIndex = -1;
  const skip = link(t('skip'), '#' + main.id, 'study-skip');
  skip.addEventListener('click', () => main.focus({ preventScroll: true }));
  document.body.classList.add('study-shell');
  document.body.prepend(skip, top, nav);
  updateCurrent();
  window.addEventListener('hashchange', updateCurrent);
  document.addEventListener('study:reveal', updateCurrent);

  function setOpen(open, returnFocus = false) {
    nav.classList.toggle('study-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (returnFocus) toggle.focus();
  }
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('study-open')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('study-open') && !document.querySelector('dialog[open]')) {
      setOpen(false, true);
    }
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !top.contains(event.target) && !event.target.closest('dialog')) setOpen(false);
  });
  nav.addEventListener('click', event => {
    const active = event.target.closest('a');
    if (active && nav.classList.contains('study-open')) {
      const target = content.route(active.href) === here && document.getElementById(active.hash.slice(1));
      setOpen(false, !target);
      if (target) content.reveal(target, { focus: true });
    }
  });
})();
