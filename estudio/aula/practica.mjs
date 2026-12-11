import { MODES, newId, schedule, score } from './datos.mjs';
import { bankFor, catalog, outcome, shuffled } from './bancos.mjs';
import { actions, box, button, el, field, heading, input, link, number, onSubmit, p, select, t, date } from './ui.mjs';

const modesWithFeedback = ['learn','review'];
export const studyHref = (subject, mode, topic) => '/aula/?vista=study&asignatura=' + encodeURIComponent(subject) +
  (mode ? '&modo=' + encodeURIComponent(mode) : '') + (topic ? '&tema=' + encodeURIComponent(topic) : '');

function setOrder(question, random) {
  if (question.type === 'match') return random ? shuffled(question.options) : question.options;
  return random ? shuffled(question.options) : [...question.options];
}

function selectQuestions(bank, person, settings) {
  const { mode, topic, difficulty, format, random, quantity } = settings;
  let pool = bank.questions.filter(question => (!topic || question.topic === topic) &&
    (!difficulty || question.difficulty === difficulty) && (!format || question.type === format));
  const recent = new Map();
  for (const row of person.attempts) {
    if (row.subject !== bank.subject.id || row.origin !== 'observed' || row.bank !== bank.version) continue;
    for (const item of row.items) {
      if (item.outcome === 'right' || item.outcome === 'wrong') recent.set(item.question, item.outcome);
    }
  }
  if (mode === 'review') {
    const wrong = pool.filter(question => recent.get(question.id) === 'wrong');
    pool = wrong.length ? wrong : pool.filter(question => !recent.has(question.id) && question.type !== 'open');
  }
  if (random) pool = shuffled(pool);
  return pool.slice(0, quantity || pool.length);
}

export async function practice(ctx) {
  const subject = ctx.query.get('asignatura') || catalog()[0].id;
  const person = ctx.person();
  const draft = person.active;
  const entries = catalog().map(item => [item.id, item.name]);
  if (draft) {
    const bank = await bankFor(draft.subject);
    if (!ctx.current()) return;
    if (draft.bank !== bank.version || draft.questions.some(key => !bank.byId.has(key))) {
      ctx.append(box(p(t('changedBank')), button(t('discard'), () => discard(ctx, draft), { secondary:true })));
      return;
    }
    renderAttempt(ctx, bank, draft);
    return;
  }
  const bank = await bankFor(entries.some(([key]) => key === subject) ? subject : entries[0][0]);
  if (!ctx.current()) return;
  const topic = ctx.query.get('tema');
  const selectedMode = ctx.query.get('modo');
  const requestedReference = ctx.query.get('referencia');
  const reference = requestedReference && person.attempts.find(row => row.id === requestedReference &&
    row.mode === 'diagnostic' && row.origin === 'observed' && row.subject === bank.subject.id &&
    row.bank === bank.version && row.items.every(item => bank.byId.has(item.question)));
  if (requestedReference && !reference) ctx.message(t('referenceInvalid'));
  const form = el('form');
  const subjectField = select('subject', entries, bank.subject.id);
  subjectField.addEventListener('change', () => location.assign(studyHref(subjectField.value)));
  const filters = el('div', null, { class:'aula-grid' });
  const modes = MODES.map(mode => [mode, t(mode)]);
  const topics = [...new Set(bank.questions.map(question => question.topic))].map(key => [key, bank.topics.get(key) || key]);
  const types = [...new Set(bank.questions.map(question => question.type))];
  filters.append(
    field(t('subject'), subjectField),
    field(t('mode'), select('mode', modes, MODES.includes(selectedMode) ? selectedMode : 'learn')),
    field(t('topic'), select('topic', [['',t('allTopics')], ...topics], topic)),
    field(t('difficulty'), select('difficulty', [['0',t('all')],['1',t('starter')],['2',t('core')],['3',t('advanced')]])),
    field(t('format'), select('format', [['',t('all')], ...types.map(type => [type,t(type)])])),
    field(t('quantity'), input('number','quantity', Math.min(10,bank.questions.length), { min:0,max:bank.questions.length,required:true })),
    field(t('timer'), input('number','minutes',0,{ min:0,max:180,required:true })),
    field(t('shuffle'), input('checkbox','random','yes',{ checked:true })),
  );
  if (reference) {
    for (const name of ['topic','difficulty','format','quantity']) filters.querySelector('[name=' + name + ']').disabled = true;
    form.append(p(t('repeatBaseline') + ' · ' + reference.items.length));
  }
  form.append(filters, p(t('available') + ' · ' + bank.questions.length + ' (' + t('choice') + ' · ' + bank.originals + ')'),
    actions(button(t('start')), link(t('legacyQuiz'),bank.subject.exam,true), link(t('notes'),bank.subject.notes,true)));
  onSubmit(form, fields => ctx.perform(async () => {
    const settings = { mode:fields.get('mode'), topic:fields.get('topic'), difficulty:Number(fields.get('difficulty')),
      format:fields.get('format'), random:fields.has('random'), quantity:Number(fields.get('quantity')) };
    let pool = reference ? reference.items.map(item => bank.byId.get(item.question)) : selectQuestions(bank, ctx.person(), settings);
    if (reference && settings.random) pool = shuffled(pool);
    if (!pool.length) { ctx.message(t('noQuestions')); return; }
    const now = Date.now();
    const minutes = Number(fields.get('minutes'));
    await ctx.update(profile => {
      if (profile.active) throw new Error('conflict');
      profile.active = { id:newId(), subject:bank.subject.id, bank:bank.version, materials:bank.materials, mode:settings.mode,
        started:now, deadline:minutes ? now + minutes * 60000 : null, position:0,
        questions:pool.map(question => question.id), options:Object.fromEntries(pool.map(q => [q.id,setOrder(q,settings.random)])), answers:{} };
    });
  }));
  ctx.append(box(form));
}

function discard(ctx, draft) {
  if (!confirm(t('confirmDiscard'))) return;
  ctx.perform(() => ctx.update(profile => {
    if (profile.active?.id !== draft.id) throw new Error('conflict');
    profile.active = null;
  }));
}

function responseInput(question, order, previous, submit) {
  if (question.type === 'fill' || question.type === 'open') {
    const form = el('form');
    const control = question.type === 'open' ? el('textarea', previous, { class:'aula-control',name:'answer',maxlength:4000 }) :
      input('text','answer',previous,{ maxlength:500,autocomplete:'off' });
    form.append(field(t('answer'),control),button(t('check')));
    control.addEventListener('change', () => submit(control.value));
    onSubmit(form, fields => submit(fields.get('answer')));
    return form;
  }
  if (question.type === 'match') {
    const form = el('form');
    let values;
    try { values = JSON.parse(previous); } catch { values = []; }
    const inputs = question.pairs.map((item, index) => {
      const control = select('pair-' + index, [['',t('select')], ...order.map(option => [option, option])], values[index]);
      form.append(field(item,control));
      return control;
    });
    const answer = () => inputs.some(control => control.value) ? JSON.stringify(inputs.map(control => control.value)) : '';
    form.addEventListener('change', () => submit(answer()));
    form.append(button(t('check')));
    onSubmit(form, () => submit(answer()));
    return form;
  }
  const group = el('div', null, { class:'aula-options' });
  for (const value of order) {
    const option = input('radio','answer',value,{ checked:previous === value });
    option.addEventListener('change', () => submit(value));
    const label = el('label', null, { class:'aula-option' });
    label.append(option, el('span',question.type === 'boolean' ? t(value) : value));
    group.append(label);
  }
  return group;
}

function renderAttempt(ctx, bank, draft) {
  const question = bank.byId.get(draft.questions[draft.position]);
  const frame = el('fieldset', null, { class:'aula-fieldset' });
  frame.append(el('legend', question.prompt, { lang:bank.subject.id === 'ingles' ? 'en' : 'es' }));
  if (bank.subject.id === 'economia' && question.oldIndex) {
    const markup = window.economyStimulus(question.oldIndex);
    if (markup) {
      // Los estímulos proceden de constantes del banco, nunca de un archivo importado.
      const visual = el('div',null,{ class:'aula-stimulus',lang:'es' });
      visual.innerHTML = markup;
      frame.append(visual);
    }
  }
  const feedback = el('div', null, { role:'status', 'aria-live':'polite' });
  const save = value => ctx.perform(async () => {
    if (draft.deadline !== null && Date.now() >= draft.deadline) {
      await finish(ctx, bank, draft);
      return;
    }
    await ctx.update(profile => {
      const active = profile.active;
      if (active?.id !== draft.id || active.position !== draft.position) throw new Error('conflict');
      active.answers[question.id] = value;
    }, false);
    if (modesWithFeedback.includes(draft.mode)) showFeedback(feedback, question, value);
  }, false);
  frame.append(responseInput(question,draft.options[question.id],draft.answers[question.id] || '',save), feedback);
  if (modesWithFeedback.includes(draft.mode)) showFeedback(feedback, question, draft.answers[question.id]);
  const move = position => ctx.perform(() => ctx.update(profile => {
    if (profile.active?.id !== draft.id) throw new Error('conflict');
    profile.active.position = position;
  }));
  const jump = el('ol', null, { class:'aula-jump', 'aria-label':t('quantity') });
  draft.questions.forEach((key, index) => {
    const item = el('li');
    const control = button(index + 1, () => move(index), { secondary:true });
    if (index === draft.position) control.setAttribute('aria-current','step');
    if (draft.answers[key]) control.setAttribute('aria-label',(index + 1) + ' · ' + t('answered'));
    item.append(control);
    jump.append(item);
  });
  const timer = p('');
  if (draft.deadline !== null) {
    const tick = () => {
      if (!ctx.current()) return;
      const seconds = Math.max(0, Math.ceil((draft.deadline - Date.now()) / 1000));
      timer.textContent = t('timer').split(' (')[0] + ' · ' + Math.floor(seconds/60) + ':' + String(seconds % 60).padStart(2,'0');
      if (!seconds) ctx.perform(() => finish(ctx,bank,draft));
      else ctx.timer(tick);
    };
    ctx.timer(tick, 0);
  }
  ctx.append(box(
    heading(3, bank.subject.name + ' · ' + t(draft.mode)), p((draft.position + 1) + ' / ' + draft.questions.length),
    timer, frame, jump,
    ...(modesWithFeedback.includes(draft.mode) ? [link(t('notes'),bank.subject.notes + '#' + question.topic)] : []),
    actions(
      button(t('previous'),() => move(draft.position - 1),{ secondary:true, disabled:draft.position === 0 }),
      button(t('next'),() => move(draft.position + 1),{ secondary:true, disabled:draft.position === draft.questions.length - 1 }),
      button(t('finish'),() => { if (confirm(t('confirmFinish'))) ctx.perform(() => finish(ctx,bank,draft)); }),
      button(t('discard'),() => discard(ctx,draft),{ secondary:true }),
    ),
  ));
}

function showFeedback(target, question, value) {
  target.replaceChildren();
  if (!value) return;
  const result = outcome(question,value);
  const status = result === 'right' ? 'correct' : result;
  target.append(el('strong', t(status)), p(question.explanation));
}

async function finish(ctx, bank, draft) {
  let completed;
  await ctx.update(profile => {
    const active = profile.active;
    if (active?.id !== draft.id) throw new Error('conflict');
    const items = active.questions.map(id => {
      const question = bank.byId.get(id);
      return { question:id, topic:question.topic, outcome:outcome(question, active.answers[id]) };
    });
    completed = { id:active.id, subject:active.subject, bank:active.bank, materials:active.materials, mode:active.mode, origin:'observed',
      started:active.started, finished:Math.max(Date.now(),active.started), items };
    profile.attempts.push(completed);
    profile.active = null;
  },false);
  ctx.result(completed);
}

export async function flashcards(ctx) {
  const entries = catalog().map(item => [item.id,item.name]);
  const subject = ctx.query.get('asignatura');
  const bank = await bankFor(entries.some(([key]) => key === subject) ? subject : entries[0][0]);
  if (!ctx.current()) return;
  const control = select('subject',entries,bank.subject.id);
  control.addEventListener('change', () => location.assign('/aula/?vista=cards&asignatura=' + encodeURIComponent(control.value)));
  const person = ctx.person();
  const now = Date.now();
  const flash = bank.questions.filter(q => ['choice','fill','boolean','classify'].includes(q.type));
  const keyOf = q => bank.subject.id + ':' + q.id;
  const due = flash.filter(q => !person.cards[keyOf(q)] || person.cards[keyOf(q)].due <= now)
    .sort((a,b) => (person.cards[keyOf(a)]?.due || now) - (person.cards[keyOf(b)]?.due || now));
  const next = due[0];
  const future = flash.map(q => person.cards[keyOf(q)]?.due).filter(value => value > now).sort((a,b) => a - b)[0];
  const content = box(field(t('subject'),control),p(t('due') + ' · ' + due.length + (future ? ' · ' + date(future) : '')));
  if (!next) content.append(p(t('allCaught')));
  else {
    const answer = el('div',null,{ hidden:true });
    const grade = known => ctx.perform(() => ctx.update(profile => {
      const key = keyOf(next);
      if (profile.cards[key]?.due > Date.now()) throw new Error('conflict');
      profile.cards[key] = schedule(profile.cards[key],known);
    }));
    answer.append(p(next.type === 'boolean' ? t(next.correct) : next.correct),p(next.explanation),
      actions(button(t('know'),() => grade(true)),button(t('again'),() => grade(false),{ secondary:true })));
    content.append(heading(3,next.prompt),button(t('show'),event => {
      answer.hidden = false;
      answer.querySelector('button').focus();
      event.currentTarget.disabled = true;
    }),answer);
  }
  ctx.append(content);
}

export async function attemptResult(ctx, result) {
  const bank = await bankFor(result.subject);
  if (!ctx.current()) return;
  const totals = score(result.items);
  const summary = box(heading(3, bank.subject.name + ' · ' + t(result.mode)),
    p(t('mark') + ' · ' + number(totals.mark) + ' · ' + t('right') + ' ' + totals.right + ' · ' + t('errors') + ' ' + totals.wrong + ' · ' + t('blank') + ' ' + totals.blank),
    actions(link(t('history'),'/aula/?vista=dashboard',true),link(t('returnSetup'),studyHref(result.subject),true)));
  for (const item of result.items) {
    const question = bank.byId.get(item.question);
    if (!question) continue;
    const block = el('details');
    block.append(el('summary',question.prompt + ' · ' + t(item.outcome === 'right' ? 'correct' : item.outcome)),
      p(t('solution') + ' · ' + (question.correct ? (Array.isArray(question.correct) ? question.correct.join(' · ') :
        question.type === 'boolean' ? t(question.correct) : question.correct) : '')),p(question.explanation));
    summary.append(block);
  }
  ctx.append(summary);
}
