import { createStore, DEFAULT, migrate } from './datos.mjs';
import { activities, resourceTemplates } from './actividades.mjs';
import { bankFor, catalog } from './bancos.mjs';
import { attemptResult, flashcards, practice, studyHref } from './practica.mjs';
import { dashboard, settings } from './progreso.mjs';
import { research, teacher } from './docencia.mjs';
import { actions, box, button, el, heading, input, link, onSubmit, p, t } from './ui.mjs';

const store = createStore(localStorage,navigator.locks);
const query = new URLSearchParams(location.search);
const nav = document.getElementById('aula-nav');
const profileLabel = document.getElementById('aula-profile');
const viewRoot = document.getElementById('aula-view');
const status = document.getElementById('aula-status');
const tabs = { study:practice, cards:flashcards, dashboard, teacher, research, resources, settings };
let view = Object.hasOwn(tabs,query.get('vista')) ? query.get('vista') : 'study';
let state;
let generation = 0;
let timer;

async function render(focus = false, result = null) {
  const ticket = ++generation;
  clearTimeout(timer);
  state = store.read();
  const person = state.profiles[state.current];
  const title = el('h2',t(view),{ id:'aula-view-title',tabindex:'-1' });
  viewRoot.replaceChildren(title);
  nav.replaceChildren();
  nav.setAttribute('aria-label',t('aula'));
  for (const key of Object.keys(tabs)) {
    const action = link(t(key),'/aula/?vista=' + key);
    if (key === view) action.setAttribute('aria-current','page');
    nav.append(action);
  }
  profileLabel.textContent = t('profile') + ' · ' + (person.id === DEFAULT ? t('defaultProfile') : person.code);
  if (focus) title.focus({ preventScroll:true });
  const ctx = {
    query,
    current:() => ticket === generation,
    state:() => state,
    person:() => state.profiles[person.id],
    append:(...nodes) => { if (ctx.current()) viewRoot.append(...nodes); },
    message:text => { status.textContent = text; },
    timer:(callback,delay = 1000) => { timer = setTimeout(callback,delay); },
    store:async change => { state = await store.update(change); },
    update:async change => {
      await ctx.store(data => {
        if (data.current !== person.id) throw new Error('conflict');
        change(data.profiles[person.id]);
      });
    },
    perform:async (action,refresh = true) => {
      try {
        status.textContent = '';
        await action();
        if (refresh && ctx.current()) await render(true);
      } catch {
        status.textContent = t('storageError');
      }
    },
    result:result => render(true,result),
  };
  try { await (result ? attemptResult(ctx,result) : tabs[view](ctx)); }
  catch { if (ctx.current()) status.textContent = t('bankError'); }
}

async function resources(ctx) {
  const form = el('form',null,{ role:'search' });
  form.replaceChildren();
  const search = input('search','query','',{ 'aria-label':t('query'),required:true,minlength:2,maxlength:220 });
  form.append(search,button(t('search')));
  const result = el('div',null,{ role:'region','aria-label':t('extractive') });
  onSubmit(form, async fields => {
    try {
      const matches = await window.StudySearch.excerpts(fields.get('query'));
      result.replaceChildren();
      if (!matches.length) result.append(p(t('noMatches')));
      for (const match of matches) result.append(box(link(match.title,match.url),el('blockquote',match.text,{ lang:'es' })));
    } catch { result.replaceChildren(p(t('sourceError'))); }
  });
  ctx.append(box(heading(3,t('extractive')),p(t('extractiveHelp')),form,result));
  ctx.append(box(heading(3,t('portfolio')),p(t('projectLead')),p(t('degree'))));
  const templates = box(heading(3,t('resources')));
  for (const item of resourceTemplates) {
    const details = el('details',null,{ lang:'es' });
    details.append(el('summary',item.title),p(item.text));
    templates.append(details);
  }
  ctx.append(templates);
  const numbers = await Promise.all(catalog().map(async item => {
    const bank = await bankFor(item.id);
    return bank.originals;
  }));
  if (!ctx.current()) return;
  ctx.append(box(heading(3,t('subjects') + ' · ' + catalog().length),
    p(t('quantity') + ' · ' + numbers.reduce((a,b) => a+b,0)),
    p(t('available') + ' · ' + activities.length),
    actions(...catalog().map(item => link(item.name,studyHref(item.id),true)))));
}

try {
  const initial = store.read();
  const hasLegacy = ['lit-bachillerato-v2','economia-global-70-v1',...catalog().map(item => 'study-topics-v1:' + item.id)]
    .some(key => !Object.hasOwn(initial.profiles[DEFAULT].legacy,key) && localStorage.getItem(key) !== null);
  if (hasLegacy) await store.update(data => migrate(data,localStorage));
  await render();
} catch {
  status.textContent = t('storageError');
}
window.addEventListener('storage',event => {
  if (event.key === 'gabriel-aula-v1' || event.key === 'gabriel-preferences-v1' || event.key === null) {
    // Deja el cursor de un intento local en su sitio cuando otra pestaña guardó la misma pregunta.
    try {
      const fresh = store.read();
      const before = state?.profiles[state.current]?.active;
      const after = fresh.profiles[fresh.current]?.active;
      if (event.key === 'gabriel-aula-v1' && view === 'study' && state?.current === fresh.current &&
          before?.id && before.id === after?.id && before.position === after.position) {
        state = fresh;
        return;
      }
      render().catch(() => { status.textContent = t('storageError'); });
    } catch { status.textContent = t('storageError'); }
  }
});
