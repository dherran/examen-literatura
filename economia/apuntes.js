(() => {
  'use strict';
  const sections = [...document.querySelectorAll('.study-note')];
  const search = document.getElementById('notesSearch');
  const count = document.getElementById('notesCount');
  const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

  function filter() {
    const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const section of sections) {
      section.hidden = !words.every(word => normalize(section.textContent).includes(word));
      section.toggleAttribute('data-study-filtered', section.hidden);
      if (!section.hidden) visible++;
    }
    count.textContent = visible + ' de ' + sections.length + ' apartados disponibles.';
  }

  function clearFilter() {
    if (search.value) {
      search.value = '';
      filter();
    }
  }

  search.addEventListener('input', filter);
  document.querySelectorAll('.study-toc a').forEach(link => link.addEventListener('click', clearFilter));
  document.addEventListener('study:reveal', event => {
    if (event.target.closest('.study-note[data-study-filtered]')) clearFilter();
  });
  document.getElementById('printNotes').onclick = () => window.print();
  filter();
})();
