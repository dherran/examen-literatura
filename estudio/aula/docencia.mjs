import { INSTRUMENTS, PHASES, ORIGINS, comparable, csv, decode, exportTeachers, mergeAttempts, newId, score, validCode } from './datos.mjs';
import { studyHref } from './practica.mjs';
import { evolution, historicalTable, history, statistics, subjectLabel } from './progreso.mjs';
import { actions, bars, box, button, date, download, el, field, fileText, heading, input, jsonDownload, link, number, onSubmit, p, select, t, table } from './ui.mjs';

const learner = code => ({ code,attempts:[],note:'',goal:'',activity:'',instruments:[],snapshots:[] });
const selected = ctx => ctx.state().students[ctx.query.get('codigo')] || Object.values(ctx.state().students)[0];
const route = (view,code) => '/aula/?vista=' + view + (code ? '&codigo=' + encodeURIComponent(code) : '');

function choose(ctx, view, current) {
  const values = Object.values(ctx.state().students).map(row => [row.code,row.code]);
  const control = select('student',values,current.code);
  control.addEventListener('change', () => location.assign(route(view,control.value)));
  return field(t('student'),control);
}

function comparison(rows) {
  const pairs = comparable(rows);
  const values = pairs.map(({initial,final}) => {
    const before = score(initial.items).mark;
    const after = score(final.items).mark;
    const questions = new Set(initial.items.map(item => item.question));
    const same = final.items.length === questions.size && final.items.every(item => questions.has(item.question));
    return [
      subjectLabel(final.subject), t(final.mode), date(initial.finished), date(final.finished),
      number(before),number(after),before === null || after === null ? '—' : number(after - before),t(same ? 'yes' : 'no'),final.bank,
    ];
  });
  return box(heading(3,t('compare')),p(t('compareHelp')),
    table(t('compare'),[t('subject'),t('mode'),t('initial'),t('final'),t('mark'),t('mark'),'Δ /10',t('sameQuestions'),t('version')],values));
}

function exportRows(records, includeExtra = false) {
  const attempts = [];
  const measures = [];
  const historical = [];
  for (const student of records) {
    for (const row of student.attempts) {
      if (!includeExtra && row.origin !== 'observed') continue;
      for (const result of row.items) {
        attempts.push({
          codigo:student.code, intento:row.id, asignatura:row.subject, tema:result.topic, pregunta:result.question,
          formato:row.mode, procedencia:row.origin, banco:row.bank, apuntes:row.materials, fecha:new Date(row.finished).toISOString(),
          resultado:result.outcome,
        });
      }
    }
    if (includeExtra) for (const row of student.snapshots || []) historical.push({ codigo:student.code, ...row });
    for (const row of student.instruments) {
      if (!includeExtra && row.demo) continue;
      measures.push({ codigo:student.code, id:row.id, fase:row.phase, instrumento:row.type, valor:row.value,
        fecha:new Date(row.date).toISOString(), procedencia:row.demo ? 'simulated' : 'reported' });
    }
  }
  return { version:1, attempts, measures, historical };
}

function exports(records, prefix, include) {
  const collect = () => exportRows(records,include?.checked);
  return actions(
    button(t('exportCsv'),() => {
      const report = collect();
      const keys = ['registro','codigo','intento','asignatura','tema','pregunta','formato','procedencia','banco','apuntes','fecha','resultado','instrumento','fase','valor'];
      const historical = report.historical.flatMap(row => row.items.map(result => ({
        registro:'historical',codigo:row.codigo,asignatura:row.subject,tema:result.topic,pregunta:result.question,
        procedencia:row.origin,banco:row.bank,resultado:result.outcome,
      })));
      const records = [
        ...report.attempts.map(row => ({ registro:'attempt',...row })),
        ...report.measures.map(row => ({ registro:'instrument',...row })),
        ...historical,
      ];
      download(prefix + '.csv',csv([keys,...records.map(row => keys.map(key => row[key]))]),'text/csv;charset=utf-8');
    }),
    button(t('exportJson'),() => jsonDownload(prefix,collect()),{ secondary:true }),
    button(t('print'),() => window.print(),{ secondary:true }),
  );
}

export async function teacher(ctx) {
  const upload = el('form');
  upload.append(field(t('importFile'),input('file','file','',{ accept:'.json,application/json',required:true })),
    actions(button(t('importResults'))));
  onSubmit(upload, data => ctx.perform(async () => {
    const imported = decode(await fileText(data.get('file')));
    if (imported.format !== 'gabriel-student-results') throw new Error('schema');
    await ctx.store(state => {
      const code = imported.code;
      const student = state.students[code] || learner(code);
      student.attempts = mergeAttempts(student.attempts,imported.attempts);
      student.snapshots ??= [];
      for (const snapshot of imported.snapshots) {
        const encoded = JSON.stringify(snapshot);
        if (!student.snapshots.some(row => JSON.stringify(row) === encoded)) student.snapshots.push(snapshot);
      }
      state.students[code] = student;
    });
    location.assign(route('teacher',imported.code));
  },false));
  const form = el('form');
  form.append(field(t('profileCode'),input('text','code','',{ maxlength:24,required:true,autocomplete:'off' })),actions(button(t('add'))));
  onSubmit(form,data => ctx.perform(async () => {
    const code = data.get('code').trim().toUpperCase();
    if (!validCode(code)) throw new Error('schema');
    await ctx.store(state => { state.students[code] ??= learner(code); });
    location.assign(route('teacher',code));
  },false));
  const backups = el('details');
  const backupImport = el('form');
  backupImport.append(field(t('importFile'),input('file','file','',{ accept:'.json,application/json',required:true })),
    actions(button(t('combine'))));
  onSubmit(backupImport, data => ctx.perform(async () => {
    const imported = decode(await fileText(data.get('file')));
    if (imported.format !== 'gabriel-teacher-backup') throw new Error('schema');
    if (!confirm(t('combine') + '?')) return;
    await ctx.store(state => {
      for (const [code,row] of Object.entries(imported.students)) {
        if (Object.hasOwn(state.students,code)) throw new Error('conflict');
        state.students[code] = row;
      }
    });
  }));
  backups.append(el('summary',t('teacherBackup')),p(t('privacy')),actions(
    button(t('backup'),() => jsonDownload('gabriel-docencia',exportTeachers(ctx.state().students))),
  ),backupImport);
  ctx.append(box(p(t('localTeacher')),upload,form,backups));
  const current = selected(ctx);
  if (!current) return;
  const details = el('form');
  for (const [key,label,max] of [['goal','goal',180],['note','teacherNote',1000],['activity','activity',180]]) {
    details.append(field(t(label),el('textarea',current[key],{ class:'aula-control',name:key,maxlength:max })));
  }
  details.append(actions(button(t('save'))));
  onSubmit(details,data => ctx.perform(() => ctx.store(state => {
    const row = state.students[current.code];
    if (!row) throw new Error('conflict');
    for (const key of ['goal','note','activity']) row[key] = data.get(key).trim();
  })));
  const remove = () => {
    if (!confirm(t('deleteStudent') + '?')) return;
    ctx.perform(async () => {
      await ctx.store(state => { delete state.students[current.code]; });
      location.assign(route('teacher'));
    },false);
  };
  const focus = [...new Set(current.attempts.map(row => row.subject))];
  const summary = el('dl');
  for (const [key,label] of [['goal','goal'],['note','teacherNote'],['activity','activity']]) {
    if (current[key]) summary.append(el('dt',t(label)),el('dd',current[key]));
  }
  ctx.append(box(choose(ctx,'teacher',current), heading(3,t('reports') + ' · ' + current.code), summary, details,
    exports([current],'gabriel-informe-' + current.code),
    actions(link(t('research'),route('research',current.code),true),button(t('deleteStudent'),remove,{ secondary:true })),
    ...focus.filter(key => ['literatura','economia','ingles','historia','filosofia','lengua'].includes(key)).map(key => actions(
      link(subjectLabel(key) + ' · ' + t('review'),studyHref(key,'review'),true),
    )),
  ));
  ctx.append(box(evolution(current.attempts),history(current.attempts)),comparison(current.attempts));
  if (current.snapshots?.length) ctx.append(box(historicalTable(current.snapshots)));
  await statistics(ctx,current.attempts);
}

export function research(ctx) {
  const current = selected(ctx);
  ctx.append(box(p(t('researchHelp')),p(t('compareHelp')),link(t('teacher'),route('teacher'),true),
    actions(link(t('dictionary'),'/docs/investigacion.md'))));
  if (!current) return;
  const form = el('form');
  const instrument = select('instrument',INSTRUMENTS.map(key => [key,t(key)]));
  const value = input('number','value',1,{ min:1,max:5,required:true });
  instrument.addEventListener('change', () => {
    value.min = instrument.value === 'preparation' ? '0' : '1';
    value.max = instrument.value === 'preparation' ? '1440' : '5';
  });
  form.append(
    field(t('instrument'),instrument),field(t('phase'),select('phase',PHASES.map(key => [key,t(key)]))),
    field(t('value'),value),field(t('comment'),input('text','note','',{ maxlength:500 })),
    field(t('demo'),input('checkbox','demo','yes',{ checked:true })),actions(button(t('save'))),
  );
  onSubmit(form,data => ctx.perform(() => ctx.store(state => {
    const student = state.students[current.code];
    if (!student) throw new Error('conflict');
    student.instruments.push({ id:newId(),type:data.get('instrument'),phase:data.get('phase'),date:Date.now(),
      note:data.get('note').trim(),demo:data.has('demo'),value:Number(data.get('value')) });
  })));
  const include = input('checkbox','include','yes');
  const all = Object.values(ctx.state().students);
  const instruments = current.instruments.map(row => [
    date(row.date),t(row.type),t(row.phase),row.value,t(row.demo ? 'simulated' : 'reported'),row.note,
  ]);
  ctx.append(box(choose(ctx,'research',current),heading(3,t('instrument')),form,
    table(t('instrument'),[t('date'),t('instrument'),t('phase'),t('value'),t('source'),t('comment')],instruments)),
    comparison(current.attempts),box(bars(t('compare'),comparable(current.attempts).flatMap(pair => {
      const mark = score(pair.final.items).mark;
      return mark === null ? [] : [[date(pair.final.finished),mark * 10]];
    }))),
    box(heading(3,t('reports')),field(t('includeExtra'),include),exports(all,'gabriel-investigacion',include)));
}

export { exportRows };
