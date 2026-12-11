(() => {
  'use strict';
  const data = document.getElementById('topic-data');
  const root = document.querySelector('[data-subject]');
  if (!data || !root) return;

  const questions = JSON.parse(data.textContent);
  const key = 'study-topics-v1:' + root.dataset.subject;
  const reportedKey = '_reportedHominizacion';
  const stats = document.getElementById('topic-stats');
  const global = document.getElementById('topic-global');
  const filter = document.getElementById('topic-filter');
  const mode = document.getElementById('topic-mode');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  stats.after(status);
  const views = new Map();

  function read() {
    try {
      const record = JSON.parse(localStorage.getItem(key) || '{}');
      if (record && typeof record === 'object' && !Array.isArray(record)) return record;
    } catch {}
    return null;
  }

  let answers = read() || {};
  const unsaved = new Map();

  function reported(record) {
    return Array.isArray(record[reportedKey]) ? record[reportedKey] : [];
  }

  function selected(question) {
    const value = answers[question.id];
    return value === question.correct || question.wrong.includes(value) ? value : undefined;
  }

  function drawStats() {
    const done = questions.filter(question => selected(question) !== undefined);
    const correct = done.filter(question => selected(question) === question.correct).length;
    const mark = (10 * correct / questions.length).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const fromReport = done.filter(question => reported(answers).includes(question.id)).length;
    stats.textContent = correct + ' aciertos · ' + (done.length - correct) + ' fallos · ' +
      (questions.length - done.length) + ' pendientes · Nota global: ' + mark + '/10';
    document.getElementById('reported-hominizacion')?.toggleAttribute('hidden', !fromReport);
  }

  function saveAnswer(question, value) {
    const latest = read();
    unsaved.set(question.id, value);
    answers = { ...(latest || answers), ...Object.fromEntries(unsaved) };
    const remaining = reported(answers).filter(id => !unsaved.has(id));
    if (remaining.length) answers[reportedKey] = remaining;
    else delete answers[reportedKey];
    try {
      if (!latest) throw new Error();
      localStorage.setItem(key, JSON.stringify(answers));
      unsaved.clear();
      status.textContent = '';
    } catch {
      status.textContent = 'El navegador no pudo guardar esta respuesta. Está disponible en esta sesión.';
    }
    refresh();
  }

  function make(question) {
    const card = document.createElement('article');
    card.className = 'topic-question';
    card.dataset.question = question.id;
    const title = document.createElement('h4');
    title.textContent = question.q;
    const buttons = document.createElement('div');
    buttons.className = 'topic-options';
    const feedback = document.createElement('p');
    feedback.className = 'topic-feedback';
    feedback.setAttribute('aria-live', 'polite');

    const options = [question.correct, ...question.wrong];
    const rotation = questions.indexOf(question) % options.length;
    for (const option of options.slice(rotation).concat(options.slice(0, rotation))) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'topic-option';
      button.dataset.option = option;
      button.textContent = option;
      button.addEventListener('click', () => saveAnswer(question, option));
      buttons.append(button);
    }
    card.append(title, buttons, feedback);
    if (!views.has(question)) views.set(question, new Set());
    views.get(question).add(card);
    paint(card, question);
    return card;
  }

  function paint(card, question) {
    const value = selected(question);
    for (const button of card.querySelectorAll('button[data-option]')) {
      const option = button.dataset.option;
      button.classList.toggle('is-correct', value !== undefined && option === question.correct);
      button.classList.toggle('is-wrong', value === option && value !== question.correct);
      button.setAttribute('aria-pressed', String(option === value));
    }
    const feedback = card.querySelector('.topic-feedback');
    feedback.textContent = value === undefined ? '' : (value === question.correct ? 'Correcto. ' : 'Incorrecto. ') + question.exp;
    feedback.classList.toggle('bad', value !== undefined && value !== question.correct);
  }

  function refresh() {
    drawStats();
    for (const [question, cards] of views) {
      for (const card of cards) paint(card, question);
    }
  }

  function draw(container, list) {
    container.replaceChildren(...list.map(make));
    if (!list.length) {
      const empty = document.createElement('p');
      empty.className = 'study-source';
      empty.textContent = 'No hay preguntas en este filtro.';
      container.append(empty);
    }
  }

  function drawGlobal() {
    for (const cards of views.values()) {
      for (const card of cards) {
        if (global.contains(card)) cards.delete(card);
      }
    }
    draw(global, questions.filter(question => {
      if (filter.value && question.topic !== filter.value) return false;
      const value = selected(question);
      if (mode.value === 'pending') return value === undefined;
      if (mode.value === 'wrong') return value !== undefined && value !== question.correct;
      if (mode.value === 'answered') return value !== undefined;
      return true;
    }));
  }

  document.querySelectorAll('.topic-quiz').forEach(container => draw(container, questions.filter(question => question.topic === container.dataset.topic)));
  filter.addEventListener('change', drawGlobal);
  mode.addEventListener('change', drawGlobal);
  document.getElementById('topic-reset').addEventListener('click', () => {
    if (!confirm('¿Borrar solo el progreso de esta asignatura?')) return;
    try {
      localStorage.setItem(key, '{}');
      status.textContent = '';
    } catch {
      status.textContent = 'El navegador no pudo borrar el progreso guardado.';
      return;
    }
    answers = {};
    unsaved.clear();
    refresh();
    drawGlobal();
  });
  function reloadAnswers() {
    const record = read();
    if (record) {
      answers = { ...record, ...Object.fromEntries(unsaved) };
      refresh();
      drawGlobal();
    }
  }
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) reloadAnswers(); });
  window.addEventListener('study:answers-restored', reloadAnswers);
  drawStats();
  drawGlobal();
})();
