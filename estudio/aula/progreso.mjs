import { DEFAULT, ORIGINS, backup, combine, decode, exportStudent, newId, profile, restoreMissingLegacy, score, snapshotLegacy, topicStats, validCode } from './datos.mjs';
import { bankFor, catalog, recovered } from './bancos.mjs';
import { studyHref } from './practica.mjs';
import { actions, bars, box, button, date, el, field, fileText, heading, input, jsonDownload, link, number, onSubmit, p, select, t, table } from './ui.mjs';

export const subjectLabel = key => catalog().find(subject => subject.id === key)?.name || key;

export function history(rows, showSubject = true) {
  return table(t('history'), [t('date'), ...(showSubject ? [t('subject')] : []),t('mode'),t('right'),t('errors'),t('blank'),t('mark'),t('source'),t('version'),t('materialsVersion')],
    [...rows].sort((a,b) => b.finished - a.finished).map(row => {
      const result = score(row.items);
      return [date(row.finished), ...(showSubject ? [subjectLabel(row.subject)] : []), t(row.mode), result.right,result.wrong,result.blank,
        number(result.mark),t(row.origin),row.bank,row.materials];
    }));
}

export async function statistics(ctx, rows, links = true) {
  const values = topicStats(rows);
  const known = new Set(catalog().map(subject => subject.id));
  const banks = new Map(await Promise.all([...new Set(values.map(row => row.subject))].filter(key => known.has(key)).map(async key =>
    [key, await bankFor(key).catch(() => null)])));
  if (!ctx.current()) return;
  const report = [];
  const recommendations = [];
  for (const row of values) {
    const bank = banks.get(row.subject);
    const label = bank?.topics.get(row.topic) || row.topic;
    const total = row.right + row.wrong;
    const ratio = row.right / total;
    const level = total >= 3 && ratio >= .8 ? 'solid' : row.wrong >= 2 && ratio < .7 ? 'needsWork' : 'progressing';
    const recurrent = [...row.errors.values()].filter(count => count >= 2).length;
    const notes = bank?.topics.has(row.topic) ? bank.subject.notes + '#' + encodeURIComponent(row.topic) : bank?.subject.notes;
    report.push([subjectLabel(row.subject), links && notes ? link(label,notes) : label,
      row.right,row.wrong,number(ratio * 100) + ' %',t(level),recurrent]);
    if (level === 'needsWork' || recurrent) recommendations.push({ row,label,notes });
  }
  ctx.append(box(p(t('criteria')),
    table(t('mastery'),[t('subject'),t('topic'),t('right'),t('errors'),'% ',t('mastery'),t('repeat')],report)));
  if (recommendations.length && links) {
    const suggestions = box(heading(3,t('path')),p(t('pathSteps')));
    for (const { row,label,notes } of recommendations.slice(0,6)) {
      const line = el('p');
      line.append(subjectLabel(row.subject) + ' · ', notes ? link(label,notes) : label, ' · ' + row.wrong + ' ' + t('errors'));
      suggestions.append(line,actions(link(t('review'),studyHref(row.subject,'review',row.topic),true),
        link(t('final'),studyHref(row.subject,'final',row.topic),true)));
    }
    ctx.append(suggestions);
  }
}

export function evolution(rows) {
  const observed = rows.filter(row => row.origin === 'observed').sort((a,b) => a.finished - b.finished);
  return bars(t('history'), observed.slice(-10).flatMap(row => {
    const value = score(row.items).mark;
    return value === null ? [] : [[date(row.finished) + ' · ' + t(row.mode), value * 10]];
  }));
}

async function historicalSnapshots(legacy) {
  if (!Object.keys(legacy).length) return [];
  const sources = await Promise.all(catalog().map(async item => {
    const bank = await bankFor(item.id);
    const data = recovered(bank,legacy);
    return ORIGINS.flatMap(origin => {
      const items = data.filter(row => row.origin === origin).map(({question,topic,outcome}) => ({ question,topic,outcome }));
      return items.length ? [{ subject:item.id,bank:bank.version,origin,items }] : [];
    });
  }));
  return sources.flat();
}

export function historicalTable(sources) {
  const rows = sources.map(row => {
    const totals = score(row.items);
    return [subjectLabel(row.subject),t(row.origin),totals.right,totals.wrong];
  });
  return table(t('legacyData'),[t('subject'),t('source'),t('right'),t('errors')],rows);
}

export async function dashboard(ctx) {
  const person = ctx.person();
  const recent = [...person.attempts].sort((a,b) => b.finished - a.finished);
  const observed = recent.filter(row => row.origin === 'observed');
  const next = Object.values(person.cards).sort((a,b) => a.due - b.due);
  const due = next.filter(card => card.due <= Date.now()).length;
  const marks = observed.map(row => score(row.items).mark).filter(value => value !== null);
  const average = marks.length ? marks.reduce((sum,value) => sum + value,0) / marks.length : null;
  const calendar = new Map();
  for (const [key, card] of Object.entries(person.cards).sort((a,b) => a[1].due - b[1].due)) {
    const study = key.split(':')[0];
    const day = new Date(card.due).toLocaleDateString(window.GabrielUI.preferences().lang);
    const group = day + ':' + study;
    const entry = calendar.get(group) || { day,study,count:0 };
    entry.count++;
    calendar.set(group,entry);
  }
  ctx.append(box(p(t('history') + ' · ' + observed.length + ' · ' + date(recent[0]?.finished)),
    p(t('average') + ' · ' + number(average)),
    p(t('due') + ' · ' + due + (next.length ? ' · ' + date(next[0].due) : '')),
    actions(link(t('cards'),'/aula/?vista=cards',true)),
    evolution(recent)));
  if (calendar.size) ctx.append(box(table(t('calendar'),[t('date'),t('subject'),t('cards')],
    [...calendar.values()].slice(0,14).map(({day,study,count}) => [
      day,link(subjectLabel(study),'/aula/?vista=cards&asignatura=' + encodeURIComponent(study)),count,
    ]))));
  ctx.append(box(history(recent)));
  const baselines = observed.filter(row => row.mode === 'diagnostic');
  if (baselines.length) {
    const followup = box(heading(3,t('repeatBaseline')));
    for (const row of baselines.slice(0,6)) {
      followup.append(p(subjectLabel(row.subject) + ' · ' + date(row.finished)),
        actions(link(t('final'),studyHref(row.subject,'final') + '&referencia=' + encodeURIComponent(row.id),true),
          link(t('retention'),studyHref(row.subject,'retention') + '&referencia=' + encodeURIComponent(row.id),true)));
    }
    ctx.append(followup);
  }
  ctx.append(goals(ctx,person));
  const legacy = { ...person.legacy, ...(person.id === DEFAULT ? snapshotLegacy(localStorage) : {}) };
  if (Object.keys(legacy).length) {
    const rows = await historicalSnapshots(legacy);
    if (!ctx.current()) return;
    ctx.append(box(historicalTable(rows)));
  }
  await statistics(ctx,recent);
}

function goals(ctx, person) {
  const form = el('form');
  const fieldNode = input('text','goal','',{ maxlength:180,required:true });
  form.append(field(t('goal'),fieldNode),actions(button(t('add'))));
  onSubmit(form, data => ctx.perform(() => ctx.update(profile => {
    const text = data.get('goal').trim();
    if (text) profile.goals.push({ id:newId(),text,done:false });
  })));
  const node = box(heading(3,t('goals')),form);
  if (!person.goals.length) return node;
  const list = el('ul');
  for (const goal of person.goals) {
    const row = el('li');
    const toggle = input('checkbox','goal',goal.id,{ checked:goal.done });
    toggle.addEventListener('change', () => ctx.perform(() => ctx.update(profile => {
      const target = profile.goals.find(item => item.id === goal.id);
      if (target) target.done = toggle.checked;
    },false),false));
    row.append(field(goal.text,toggle));
    list.append(row);
  }
  node.append(list);
  return node;
}

export function settings(ctx) {
  const person = ctx.person();
  const settings = window.GabrielUI.preferences();
  const form = el('form');
  form.append(
    field(t('language'), select('lang',[['es','Español'],['en','English'],['de','Deutsch']],settings.lang)),
    field(t('theme'), select('theme',['light','dark','system'].map(key => [key,t(key)]),settings.theme)),
    field(t('scale'), select('scale',[100,112,125].map(value => [value,value+' %']),settings.scale)),
    actions(button(t('save'))),
  );
  onSubmit(form, data => ctx.perform(() => {
    window.GabrielUI.set({ lang:data.get('lang'),theme:data.get('theme'),scale:Number(data.get('scale')) });
    location.reload();
  },false));
  const profiles = select('profile',Object.values(ctx.state().profiles).map(entry => [entry.id, entry.id === DEFAULT ? t('defaultProfile') : entry.code]),person.id);
  profiles.addEventListener('change', () => ctx.perform(() => ctx.store(data => { data.current = profiles.value; })));
  const create = el('form');
  create.append(field(t('profileCode'), input('text','code','',{ maxlength:24,required:true,autocomplete:'off' })),actions(button(t('newProfile'))));
  onSubmit(create, data => ctx.perform(() => ctx.store(state => {
    const code = data.get('code').trim().toUpperCase();
    if (!validCode(code) || Object.values(state.profiles).some(entry => entry.code === code)) throw new Error('schema');
    const id = newId();
    state.profiles[id] = profile(id,code);
    state.current = id;
  })));

  const transfer = el('form');
  transfer.append(field(t('importFile'), input('file','file','',{ accept:'.json,application/json',required:true })),
    field(t('mode'),select('mode',[['new',t('importNew')],['combine',t('combine')]])),actions(button(t('importResults'))));
  onSubmit(transfer, data => ctx.perform(async () => {
    const imported = decode(await fileText(data.get('file')));
    if (!['gabriel-profile','economia-progress-v1'].includes(imported.format)) throw new Error('schema');
    if (!confirm(t(data.get('mode') === 'new' ? 'importNew' : 'combine') + '?')) return;
    await ctx.store(state => {
      let target = state.profiles[person.id];
      if (!target) throw new Error('conflict');
      if (data.get('mode') === 'new') {
        const id = newId();
        const code = imported.profile?.code;
        const uniqueCode = code && !Object.values(state.profiles).some(candidate => candidate.code === code) ? code :
          'COPIA-' + id.slice(0,8).toUpperCase();
        target = profile(id,uniqueCode);
        state.profiles[id] = target;
        state.current = id;
      }
      if (imported.format === 'gabriel-profile') combine(target,imported.profile);
      else {
        const key = 'economia-global-70-v1';
        if (target.legacy[key] && target.legacy[key] !== imported.legacy) throw new Error('conflict');
        target.legacy[key] = imported.legacy;
      }
    });
  }), { reset:false });

  const remove = () => {
    if (!confirm(t('confirmClear'))) return;
    ctx.perform(async () => {
      await ctx.store(state => {
        if (person.id === DEFAULT) state.profiles[DEFAULT] = profile();
        else delete state.profiles[person.id];
        state.current = DEFAULT;
      });
      if (person.id === DEFAULT) {
        for (const key of Object.keys(snapshotLegacy(localStorage))) localStorage.removeItem(key);
      }
    });
  };
  const include = input('checkbox','includeHistorical','yes');
  const liveLegacy = () => person.id === DEFAULT ? snapshotLegacy(localStorage) : {};
  const share = () => ctx.perform(async () => {
    const current = ctx.person();
    const records = include.checked ? await historicalSnapshots({ ...current.legacy, ...liveLegacy() }) : [];
    jsonDownload('gabriel-resultados',exportStudent(current,records));
  },false);
  const restore = () => {
    if (!confirm(t('restoreConfirm'))) return;
    ctx.perform(() => {
      const count = restoreMissingLegacy(localStorage,ctx.person().legacy);
      ctx.message(t('restoredKeys') + ' · ' + count);
    },false);
  };
  ctx.append(
    box(heading(3,t('settings')),form),
    box(heading(3,t('profile')),field(t('profile'),profiles),p(t('legacyScope')),create),
    box(heading(3,t('backup')),p(t('privacy')),actions(
      button(t('backup'),() => jsonDownload('gabriel-copia',backup(ctx.person(), person.id === DEFAULT ? snapshotLegacy(localStorage) : {}))),
      button(t('share'),share,{ secondary:true }),
    ),field(t('includeHistorical'),include),transfer,actions(button(t('restoreOriginal'),restore,{ secondary:true }),button(t('clear'),remove,{ secondary:true }))),
  );
}
