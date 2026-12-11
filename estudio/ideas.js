(() => {
  'use strict';
  const subject = window.StudyContent.current;
  const list = document.querySelector('.study-concepts');
  if (!subject || !list) return;

  const key = 'study-concepts-v1:' + subject.id;
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  list.after(status);

  function read() {
    try {
      const values = JSON.parse(localStorage.getItem(key) || '{}');
      if (!values || typeof values !== 'object' || Array.isArray(values)) throw new Error();
      return values;
    } catch {
      return null;
    }
  }

  for (const item of list.querySelectorAll('[data-concept]')) {
    const id = item.dataset.concept;
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = read()?.[id] === true;
    const concept = item.querySelector('span');
    concept.before(label);
    label.append(box, concept);
    box.addEventListener('change', () => {
      try {
        const values = read();
        if (!values) throw new Error();
        if (box.checked) values[id] = true;
        else delete values[id];
        localStorage.setItem(key, JSON.stringify(values));
        status.textContent = '';
      } catch {
        status.textContent = 'Este cambio está disponible solo en esta sesión.';
      }
    });
  }
})();
