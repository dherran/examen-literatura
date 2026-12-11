(() => {
  'use strict';

  const t = window.GabrielUI.t;
  const config = window.STUDY_CONFIG;
  const content = window.StudyContent;
  const subjects = document.getElementById('study-subjects');
  const overview = document.getElementById('study-overview');
  const review = document.getElementById('study-refuerzo');
  const reviewMessage = document.getElementById('study-review-empty');
  const resume = document.getElementById('study-resume');
  const literatureTopics = { Recursos: 'b1', Tópicos: 'b2', 'Edad Antigua': 'b3', 'Edad Media': 'b5',
    Renacimiento: 'b6', Ilustración: 'b7', Romanticismo: 'b10' };
  const economyTopics = ['produccion', 'tecnologia', 'objetivos', 'costes', 'marginales', 'demanda', 'equilibrio', 'fpp'];

  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  function link(label, href, className) {
    const node = element('a', label, className);
    node.href = href;
    return node;
  }

  function record(key) {
    try {
      const result = JSON.parse(localStorage.getItem(key) || '{}');
      if (result && typeof result === 'object' && !Array.isArray(result)) return result;
    } catch {}
    return {};
  }

  function libraryQuestions() {
    const bank = window.LITERATURA_BANK.q;
    const state = record('lit-bachillerato-v2');
    const responses = state.session?.answers || {};
    const indexes = Array.isArray(state.identities) ? new Map(state.identities.map((identity, index) => [identity, index])) : null;
    return bank.map((question, index) => {
      const identity = JSON.stringify([question.cat, question.prompt, question.correct, [...question.options].sort()]);
      const answer = responses[indexes ? indexes.get(identity) : index];
      return {
        label: question.cat, topic: literatureTopics[question.cat], correct: question.correct,
        answer: question.options.includes(answer) ? answer : undefined,
      };
    });
  }

  function economyQuestions() {
    const state = record('economia-global-70-v1');
    return QUESTIONS.map(question => {
      const answer = state.answers?.[question.id];
      return {
        label: BLOCK_NAMES[question.block], topic: economyTopics[question.block], correct: question.correct,
        answer: /^[A-D]$/.test(answer) ? answer : undefined,
        auxiliary: state.reconstructed71 === true && question.id <= 71 || state.example27 === true && question.id <= 27,
      };
    });
  }

  function topicQuestions(doc, subject) {
    const state = record('study-topics-v1:' + subject.id);
    const reported = new Set(Array.isArray(state._reportedHominizacion) ? state._reportedHominizacion : []);
    return JSON.parse(doc.getElementById('topic-data').textContent).map(question => {
      const value = state[question.id];
      return {
        topic: question.topic, correct: question.correct,
        answer: value === question.correct || question.wrong.includes(value) ? value : undefined,
        auxiliary: reported.has(question.id),
      };
    });
  }

  function course(subject) {
    const card = element('article', null, 'portal-course');
    const title = element('h3', subject.name);
    const description = element('p', subject.description);
    const inventory = element('p', t('consulting'), 'portal-inventory');
    const progress = element('div', null, 'portal-progress');
    const actions = element('div', null, 'portal-actions');
    actions.append(
      link(t('notes'), subject.notes),
      link(t('keyIdeas'), subject.keys),
      link(t('quiz'), subject.exam, 'portal-exam'),
      link(t('aula'), '/aula/?vista=study&asignatura=' + encodeURIComponent(subject.id)),
    );
    card.append(title, description, inventory, progress, actions);
    subjects.append(card);
    return { title, inventory, progress };
  }

  async function load(subject, nodes) {
    const notes = await content.notes(subject).then(doc => {
      const sections = content.sections(doc);
      if (!sections.length) throw new Error();
      return { doc, sections };
    }).catch(() => null);
    let questions;
    try {
      if (subject.bank === 'literatura') questions = libraryQuestions();
      else if (subject.bank === 'economia') questions = economyQuestions();
      else if (notes) questions = topicQuestions(notes.doc, subject);
    } catch {}
    const count = notes?.sections.filter(section => !section.hasAttribute('data-study-supplement')).length;
    const labels = new Map(notes?.sections.map(section => [section.id, content.title(section)]));
    nodes.inventory.textContent = [
      count === undefined ? t('sectionUnavailable') : count + ' ' + t('sections'),
      questions ? questions.length + ' ' + t('questions') : t('bankUnavailable'),
    ].join(' · ');
    return { subject, questions, count, labels, nodes };
  }

  function paintCourse(item) {
    const { subject, questions, labels, nodes } = item;
    if (!questions?.length) return { observation: 0, correct: 0, extra: 0, reinforcement: [] };
    const counted = questions.filter(question => question.answer !== undefined);
    const actual = counted.filter(question => !question.auxiliary);
    const extra = counted.length - actual.length;
    const correct = actual.filter(question => question.answer === question.correct).length;
    const meter = element('progress');
    meter.max = questions.length;
    meter.value = actual.length;
    meter.setAttribute('aria-label', 'Preguntas contestadas en ' + subject.name);
    nodes.progress.append(
      meter,
      element('p', actual.length + '/' + questions.length + ' contestadas · ' + correct + ' aciertos' +
        (extra ? ' · ' + extra + ' ' + t('recoveryExample') : '')),
    );

    const mistakes = new Map();
    for (const question of actual) {
      if (question.answer === question.correct) continue;
      const topic = question.topic;
      const label = question.label || labels.get(topic);
      if (!label || !labels.has(topic)) continue;
      const entry = mistakes.get(topic) || { label, href: subject.notes + '#' + topic, errors: 0, subject: subject.name };
      entry.errors++;
      mistakes.set(topic, entry);
    }
    return { observation: actual.length, correct, extra, reinforcement: [...mistakes.values()] };
  }

  function showResume() {
    const last = record('study-last-visit-v1');
    const subject = config.subjects.find(item => item.id === last.subject);
    if (!subject || typeof last.href !== 'string') return;
    const path = last.href.split('#')[0];
    if (![subject.notes, subject.exam].some(href => content.route(href) === path)) return;
    resume.href = last.href;
    resume.removeAttribute('data-i18n');
    resume.textContent = t('continue') + ' · ' + subject.name;
    resume.hidden = false;
  }

  async function render() {
    overview.textContent = t('loadingInventory');
    showResume();
    const data = await Promise.all(config.subjects.map(subject => load(subject, course(subject))));
    const stats = data.map(paintCourse);
    const total = data.reduce((sum, item) => sum + (item.questions?.length || 0), 0);
    const sections = data.reduce((sum, item) => sum + (item.count || 0), 0);
    const answered = stats.reduce((sum, item) => sum + item.observation, 0);
    const right = stats.reduce((sum, item) => sum + item.correct, 0);
    const extra = stats.reduce((sum, item) => sum + item.extra, 0);
    const incomplete = data.some(item => item.count === undefined || !item.questions);
    overview.textContent = sections + ' ' + t('sections') + ' · ' + total + ' ' + t('questions') + ' · ' + answered + ' ' + t('answered') + ' · ' + right + ' ' + t('hits') +
      (extra ? ' · ' + extra + ' ' + t('recoveryExample') : '') + (incomplete ? '. ' + t('partialInventory') + '.' : '.');

    const next = stats.flatMap(item => item.reinforcement).sort((a, b) => b.errors - a.errors).slice(0, 4);
    reviewMessage.textContent = next.length ? '' : t('noReview');
    for (const item of next) {
      const entry = element('li');
      entry.append(link(item.label, item.href), element('span', item.subject + ' · ' + item.errors + ' ' + t(item.errors === 1 ? 'error' : 'errors').toLowerCase()));
      review.append(entry);
    }
  }

  render();
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      subjects.replaceChildren();
      review.replaceChildren();
      render();
    }
  });
  window.addEventListener('storage', event => {
    if (event.key === 'study-last-visit-v1') showResume();
  });
})();
