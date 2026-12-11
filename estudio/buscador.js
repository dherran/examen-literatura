(() => {
  'use strict';

  const config = window.STUDY_CONFIG;
  const t = window.GabrielUI.t;
  const content = window.StudyContent;
  const nav = document.getElementById('study-navigation');
  const normalize = text => content.clean(text).normalize('NFD')
    .replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const stop = new Set(('a al algo ante aqui asi bajo cada casi como con cual cuales cuando cuanto de del desde donde durante e el ella ellas ellos en entre era es esa ese eso esta estas este estos fue ha hay la las le les lo los me mi mis muy no nos o para pero por porque que quien quienes se ser si sin sobre son su sus te tener tengo ti tu un una unas uno unos y ya yo que significa significa explicame explica explicacion saber dime diferencia diferencio diferenciar entender duda pregunta ejemplo ejemplos calcula calculo calcular ocurrio utiliza utilizar utilizan defendia defiende cuatro').split(' '));
  const split = text => normalize(text).split(' ').filter(Boolean);
  function stem(word) {
    if (word.endsWith('ciones')) return word.slice(0, -2);
    if (word.length > 4 && /[aeiou]s$/.test(word) && !word.endsWith('sis')) return word.slice(0, -1);
    return word;
  }
  const keywords = text => [...new Set(split(text).filter(word => word.length > 1 && !stop.has(word)).map(stem))];
  const terms = text => new Set(split(text).map(stem));
  const hasPhrase = (text, phrase) => (' ' + text + ' ').includes(' ' + phrase + ' ');
  const aliases = [
    ['fpp', 'frontera de posibilidades de produccion', 'ppf', 'production possibility frontier', 'produktionsmoglichkeitsgrenze'],
    ['rsc', 'responsabilidad social corporativa'],
    ['coste marginal', 'costo marginal', 'costes marginales', 'costos marginales'],
    ['coste de oportunidad', 'costo de oportunidad'],
    ['hominizacion', 'evolucion biologica humana', 'hominisation', 'human evolution', 'menschwerdung'],
    ['humillaciones', 'heridas narcisistas'],
    ['transmutacion', 'transvaloracion', 'reevaluacion de los valores'],
    ['perifrasis verbal', 'perifrasis verbales', 'nucleo verbal complejo'],
    ['future simple', 'will'],
    ['present continuous', 'presente continuo'],
    ['future continuous', 'futuro continuo'],
    ['future perfect', 'futuro perfecto'],
    ['going to', 'be going to'],
    ['revoluciones liberales', 'oleadas revolucionarias'],
    ['sufragio censitario', 'voto restringido por renta'],
    ['metafora', 'metaphor', 'metapher'],
    ['perifrasis verbal', 'verbal periphrasis', 'verbalperiphrase'],
  ];

  const blockSelector = 'h2,h3,h4,p,li,tr,.study-formula,.study-example,blockquote,dt,dd,figcaption';
  const skip = 'script,style,.topic-quiz,.topic-question,.study-source,.kicker,.study-kicker,.study-actions,nav,[hidden]:not([data-study-filtered]),.study-key-points';
  const current = content.current;

  function readNotes(doc, subject) {
    const rows = [];
    const topics = [];
    for (const section of content.sections(doc)) {
      const topic = content.title(section);
      const titleNode = section.querySelector('summary,h1,h2');
      const topicId = subject.id + '/' + section.id;
      topics.push({ subject, topic, topicId });
      function entry(heading, text, id, type) {
        const title = [topic, heading].filter(Boolean).join(' · ');
        rows.push({
          subject, topic, topicId, title, text, type,
          url: subject.notes + '#' + encodeURIComponent(id),
          normalText: normalize(text), normalTitle: normalize(title),
          textTerms: terms(text), titleTerms: terms(title), topicTerms: terms(topic),
        });
      }
      const sectionTarget = titleNode?.id || 'study-hit-section-' + section.id;
      if (doc === document && titleNode && !titleNode.id) titleNode.id = sectionTarget;
      entry('', topic, titleNode ? sectionTarget : section.id, 'section');
      let heading = '';
      let ordinal = 0;
      for (const node of section.querySelectorAll(blockSelector)) {
        if (node === titleNode || node.closest(skip) || node.matches('tr') && !node.querySelector('td')) continue;
        const parent = node.parentElement?.closest(blockSelector);
        if (parent && section.contains(parent)) continue;
        const text = content.clean(node.matches('tr') ? [...node.cells].map(cell => content.clean(cell.textContent)).join(' — ') : node.textContent);
        if (!text || /^Practica este apartado$/i.test(text)) continue;
        if (/^H[234]$/.test(node.tagName)) {
          heading = text;
          continue;
        }
        if (text.length < 4) continue;
        // Mantén la numeración de los enlaces existentes incluso al añadir un recuadro de ideas clave.
        ordinal++;
        const id = node.id || 'study-hit-' + section.id + '-' + ordinal;
        if (doc === document && !node.id) node.id = id;
        entry(heading, text, id, 'passage');
      }
      for (const [index, node] of [...section.querySelectorAll('.study-key-points p')].entries()) {
        const id = 'study-hit-' + section.id + '-ideas-' + (index + 1);
        if (doc === document) node.id = id;
        entry('Ideas clave', content.clean(node.textContent), id, 'summary');
      }
    }
    return { rows, topics };
  }

  let pending;
  let local;
  const localNotes = () => (local ??= readNotes(document, current));
  function loadIndex() {
    if (!pending) {
      pending = Promise.all(config.subjects.map(async subject => {
        try {
          if (subject === current) return localNotes();
          const doc = await content.notes(subject);
          const data = readNotes(doc, subject);
          if (!data.rows.length) throw new Error('Apuntes sin secciones');
          return data;
        } catch {
          return { rows: [], topics: [], error: subject.name };
        }
      })).then(data => {
        const rows = data.flatMap(source => source.rows);
        const vocabulary = new Set();
        for (const row of rows) {
          for (const word of row.textTerms) vocabulary.add(word);
          for (const word of row.titleTerms) vocabulary.add(word);
        }
        const errors = data.flatMap(source => source.error ? [source.error] : []);
        if (errors.length) pending = null;
        return { rows, vocabulary, topics: data.flatMap(source => source.topics), errors };
      });
    }
    return pending;
  }

  function oneEdit(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    if (a.length > b.length) return oneEdit(b, a);
    let at = 0;
    while (at < a.length && a[at] === b[at]) at++;
    if (b.length > a.length) return a.slice(at) === b.slice(at + 1);
    if (at === a.length) return false;
    return a.slice(at + 1) === b.slice(at + 1) ||
      a[at] === b[at + 1] && a[at + 1] === b[at] && a.slice(at + 2) === b.slice(at + 2);
  }

  function queryPlan(query, vocabulary) {
    const normalized = normalize(query);
    const words = keywords(query);
    const alternatives = aliases.filter(group => group.some(word => hasPhrase(normalized, word)))
      .flat().filter(word => !hasPhrase(normalized, word));
    const corrections = new Map();
    for (const word of words) {
      if (word.length >= 5 && !vocabulary.has(word) && !/\d/.test(word)) {
        corrections.set(word, [...vocabulary].filter(candidate => oneEdit(word, candidate)));
      }
    }
    return { words, normalized, alternatives, corrections };
  }

  function rank(row, query) {
    const { words, normalized, alternatives, corrections } = query;
    if (!words.length) return 0;
    let matched = 0;
    let inText = 0;
    let points = 0;
    for (const word of words) {
      const exactText = row.textTerms.has(word);
      const exactTitle = row.titleTerms.has(word);
      const possible = corrections.get(word) ?? [];
      const nearText = possible.some(candidate => row.textTerms.has(candidate));
      const nearTitle = possible.some(candidate => row.titleTerms.has(candidate));
      if (exactText || exactTitle || nearText || nearTitle) matched++;
      if ((exactText || nearText) && row.type !== 'section') inText++;
      points += (exactText ? 7 : nearText ? 3 : 0) + (exactTitle ? 5 : nearTitle ? 2 : 0);
      if (row.topicTerms.has(word)) points += 2;
    }
    const aliasesFound = alternatives.filter(phrase => hasPhrase(row.normalText, phrase) || hasPhrase(row.normalTitle, phrase));
    if (!matched && !aliasesFound.length) return 0;
    if (matched < Math.ceil(words.length * 0.6) && !aliasesFound.length) return 0;
    if (words.some(word => /^\d{3,}$/.test(word) && !row.textTerms.has(word) && !row.titleTerms.has(word))) return 0;
    const compact = words.join(' ');
    if (hasPhrase(row.normalText, normalized)) points += 14;
    if (hasPhrase(row.normalTitle, normalized)) points += 12;
    if (hasPhrase(row.normalText, compact)) points += 8;
    if (hasPhrase(row.normalTitle, compact)) points += 6;
    if (aliasesFound.length) points += 10;
    return points + 14 * matched / words.length + 8 * inText / words.length - (row.type === 'section' ? 12 : row.type === 'summary' ? 10 : 0);
  }

  const element = (tag, className = '', text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function button(className, text) {
    const node = element('button', className, text);
    node.type = 'button';
    return node;
  }

  const dialog = element('dialog', 'study-search-dialog');
  dialog.id = 'study-search-dialog';
  dialog.setAttribute('aria-labelledby', 'study-search-title');
  const header = element('div', 'study-search-header');
  const title = element('h2', '', t('searchNotes'));
  title.id = 'study-search-title';
  const close = button('study-search-close', '×');
  close.setAttribute('aria-label', t('closeSearch'));
  header.append(title, close);

  const form = element('form', 'study-search-form');
  form.setAttribute('role', 'search');
  const inputRow = element('div', 'study-search-inputrow');
  const input = element('input', 'study-search-input');
  input.id = 'study-search-input';
  input.type = 'search';
  input.autocomplete = 'off';
  input.maxLength = 220;
  input.setAttribute('enterkeyhint', 'search');
  const submit = element('button', 'study-search-submit', t('search'));
  submit.type = 'submit';
  inputRow.append(input, submit);

  function label(text, field) {
    const node = element('label', 'study-search-label', text);
    node.htmlFor = field.id;
    return node;
  }
  function options(select, choices) {
    select.replaceChildren(...choices.map(([value, name]) => new Option(name, value)));
  }
  const filters = element('div', 'study-search-filters');
  const subject = element('select', 'study-search-select');
  subject.id = 'study-search-subject';
  options(subject, [['', t('allSubjects')], ...config.subjects.map(item => [item.id, item.name])]);
  const topic = element('select', 'study-search-select');
  topic.id = 'study-search-topic';
  options(topic, [['', t('allTopics')]]);
  for (const [text, field] of [[t('subject'), subject], [t('topic'), topic]]) {
    const group = element('div');
    group.append(label(text, field), field);
    filters.append(group);
  }
  form.append(label(t('query'), input), inputRow, filters);

  const suggestions = element('div', 'study-search-suggestions');
  for (const query of ['Coste marginal', 'Hominización', 'Perífrasis verbales', 'Revoluciones de 1848', 'Future perfect', 'Metáfora']) {
    const chip = button('study-search-chip', query);
    chip.addEventListener('click', () => {
      input.value = query;
      subject.value = '';
      topic.value = '';
      input.focus();
      run();
    });
    suggestions.append(chip);
  }
  const status = element('p', 'study-search-status');
  status.setAttribute('role', 'status');
  const results = element('div', 'study-search-results');
  dialog.append(header, form, suggestions, status, results);
  document.body.append(dialog);

  let opener;
  let destination;
  let sequence = 0;
  let timer;

  async function open(control, query) {
    if (!dialog.open) {
      opener = control || document.activeElement;
      dialog.showModal();
    }
    if (query !== undefined) input.value = query;
    input.focus();
    await run();
  }
  function closeDialog() {
    if (dialog.open) dialog.close();
  }
  close.addEventListener('click', closeDialog);
  dialog.addEventListener('close', () => {
    if (destination) {
      content.reveal(destination, { highlight: true, focus: true });
      destination = null;
    } else if (opener?.isConnected) opener.focus();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDialog();
  });

  function control(mobile) {
    const trigger = button('study-search-trigger' + (mobile ? ' study-search-trigger-mobile' : ''), '');
    if (mobile) trigger.setAttribute('aria-label', t('searchAll'));
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', dialog.id);
    trigger.append(element('span', 'study-search-icon'));
    if (!mobile) trigger.append(element('span', '', t('searchNotes')));
    trigger.addEventListener('click', () => open(trigger));
    return trigger;
  }
  nav.querySelector('.study-home-link').after(control(false));
  document.querySelector('.study-mobile-home').before(control(true));

  const homeSearch = document.getElementById('study-home-search');
  if (homeSearch) {
    homeSearch.hidden = false;
    homeSearch.addEventListener('submit', event => {
      event.preventDefault();
      subject.value = '';
      topic.value = '';
      open(homeSearch.elements.query, homeSearch.elements.query.value);
    });
  }
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      open();
    }
  });

  function excerpt(row, query) {
    if (row.text.length <= 330) return row.text;
    const sentences = row.text.match(/[^.!?]+[.!?]?/g) || [row.text];
    let best = 0;
    let bestCount = -1;
    let offset = 0;
    for (const sentence of sentences) {
      const words = terms(sentence);
      const count = query.words.filter(word => words.has(word)).length;
      if (count > bestCount) {
        best = offset;
        bestCount = count;
      }
      offset += sentence.length;
    }
    let end = Math.min(row.text.length, best + 330);
    if (end < row.text.length) end = row.text.lastIndexOf(' ', end) > best ? row.text.lastIndexOf(' ', end) : end;
    return (best ? '… ' : '') + row.text.slice(best, end).trim() + (end < row.text.length ? ' …' : '');
  }

  function rankedRows(data, plan, selectedSubject, selectedTopic) {
    return data.rows.filter(row => (!selectedSubject || row.subject.id === selectedSubject) &&
      (!selectedTopic || row.topicId === selectedTopic))
      .map(row => ({ row, score: rank(row, plan) })).filter(item => item.score > 0).sort((a,b) => b.score - a.score);
  }

  window.StudySearch = { excerpts: async query => {
    const data = await loadIndex();
    if (data.errors.length && !data.rows.length) throw new Error('notes');
    const plan = queryPlan(query.slice(0, 220), data.vocabulary);
    const matches = rankedRows(data, plan).filter(({ row }) => row.type !== 'section');
    const seen = new Set();
    return matches.filter(({ row }) => {
      if (seen.has(row.topicId)) return false;
      seen.add(row.topicId);
      return true;
    }).slice(0,3).map(({ row }) => ({ title:row.subject.name + ' · ' + row.title, url:row.url, text:excerpt(row,plan) }));
  } };

  async function run() {
    clearTimeout(timer);
    const id = ++sequence;
    const query = input.value.trim();
    const selectedTopic = topic.value;
    const selectedSubject = subject.value;
    results.replaceChildren();
    status.textContent = query.length >= 2 ? t('searching') : '';
    const data = await loadIndex();
    if (id !== sequence) return;
    const topics = data.topics.filter(item => !selectedSubject || item.subject.id === selectedSubject);
    options(topic, [['', t('allTopics')], ...topics.map(item => [
      item.topicId, selectedSubject ? item.topic : item.subject.name + ' · ' + item.topic,
    ])]);
    topic.value = topics.some(item => item.topicId === selectedTopic) ? selectedTopic : '';
    const warning = data.errors.length ? ' ' + t('sourceError') + ' ' + data.errors.join(', ') : '';
    if (query.length < 2) {
      status.textContent = (query ? t('twoChars') : '') + warning;
      return;
    }

    const plan = queryPlan(query, data.vocabulary);
    const ranked = rankedRows(data, plan, selectedSubject, topic.value);
    const perTopic = new Map();
    const shown = [];
    for (const { row } of ranked) {
      const count = perTopic.get(row.topicId) || 0;
      if (!topic.value && count >= 3) continue;
      perTopic.set(row.topicId, count + 1);
      shown.push(row);
      if (shown.length === 12) break;
    }
    status.textContent = (shown.length ? t('results') + ': ' + shown.length + '.' :
      t('noMatches')) + warning;

    for (const row of shown) {
      const link = element('a', 'study-search-result');
      link.href = row.url;
      link.append(
        element('span', 'study-search-subject', row.subject.name),
        element('strong', 'study-search-result-title', row.title),
        element('span', 'study-search-excerpt', excerpt(row, plan)),
      );
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        if (current === row.subject) {
          destination = document.getElementById(decodeURIComponent(link.hash.slice(1)));
          if (location.hash === link.hash) event.preventDefault();
        }
        closeDialog();
      });
      results.append(link);
    }
  }

  form.addEventListener('submit', event => { event.preventDefault(); run(); });
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 180); });
  subject.addEventListener('change', () => { topic.value = ''; run(); });
  topic.addEventListener('change', run);
  dialog.addEventListener('keydown', event => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key) || !(event.target === input || results.contains(event.target))) return;
    const links = [...results.querySelectorAll('a')];
    if (!links.length) return;
    const index = links.indexOf(event.target);
    if (index < 0 && event.key === 'ArrowUp') return;
    event.preventDefault();
    const next = index + (event.key === 'ArrowDown' ? 1 : -1);
    (next < 0 ? input : links[Math.min(next, links.length - 1)]).focus();
  });

  function revealHash() {
    document.querySelectorAll('.study-search-highlight').forEach(node => node.classList.remove('study-search-highlight'));
    const id = content.fragmentId();
    if (!current || !id.startsWith('study-hit-')) return;
    localNotes();
    const target = document.getElementById(id);
    if (target) content.reveal(target, { highlight: true, focus: true });
  }
  window.addEventListener('hashchange', revealHash);
  revealHash();
})();
