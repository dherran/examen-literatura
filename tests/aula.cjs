const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { test, before, after } = require('node:test');
const { chromium } = require('playwright');

const base = process.env.STUDY_TEST_URL || 'http://127.0.0.1:3000';
const k = 'gabriel-aula-v1';
let browser;

before(async () => { browser = await chromium.launch({ executablePath:process.env.STUDY_CHROMIUM || undefined }); });
after(async () => browser?.close());

async function isolated(run, options) {
  const context = await browser.newContext(options);
  const errors = [];
  context.on('page',page => {
    page.setDefaultTimeout(7500);
    page.on('pageerror',error => errors.push(error.message));
    page.on('console',message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('response',response => { if (response.status() >= 400 && response.url().startsWith(base)) errors.push(response.url()); });
    page.on('dialog',dialog => dialog.accept());
  });
  const page = await context.newPage();
  try {
    await run(page, context);
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
}

function open(page, query = '') {
  return page.goto(base + '/aula/' + query);
}
const state = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)),k);
const button = (page,name) => page.getByRole('button',{ name,exact:true });
async function waitText(page, selector, text) {
  await page.locator(selector).filter({ hasText:text }).waitFor();
}
async function answerFirst(page, choice = 0) {
  await page.getByRole('radio').nth(choice).check();
}
async function download(page,name) {
  const waiting = page.waitForEvent('download');
  await button(page,name).click();
  return fs.readFile(await (await waiting).path(),'utf8');
}
async function upload(page, value, name = 'archivo.json') {
  await page.locator('input[type=file]').first().setInputFiles({
    name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value)),
  });
}

test('El examen bloquea soluciones hasta el final y un repaso conserva su resultado', async () => {
  await isolated(async page => {
    await open(page,'?vista=study&asignatura=literatura&modo=exam');
    await page.locator('[name=quantity]').fill('2');
    await page.locator('[name=random]').uncheck();
    await button(page,'Iniciar intento').click();
    await page.getByRole('radio').first().waitFor();
    await answerFirst(page,1);
    await page.locator('.aula-jump button').nth(1).click();
    await waitText(page,'#aula-view','2 / 2');
    assert.doesNotMatch(await page.locator('#aula-view').innerText(),/Solución orientativa|Incorrecta/);
    await page.reload();
    await waitText(page,'#aula-view','2 / 2');
    await answerFirst(page);
    await button(page,'Finalizar intento').click();
    await waitText(page,'#aula-view','Nota /10');
    const before = (await state(page)).profiles.historico.attempts[0];
    assert.equal(before.mode,'exam');
    assert.equal(before.origin,'observed');
    assert.equal(before.items[0].outcome,'wrong');
    await open(page,'?vista=study&asignatura=literatura&modo=review');
    await page.locator('[name=quantity]').fill('1');
    await page.locator('[name=random]').uncheck();
    await button(page,'Iniciar intento').click();
    await answerFirst(page);
    await waitText(page,'fieldset [role=status]','Correcta');
    await button(page,'Finalizar intento').click();
    await waitText(page,'#aula-view','Nota /10');
    const rows = (await state(page)).profiles.historico.attempts;
    assert.equal(rows[1].mode,'review');
    assert.deepEqual(rows[0],before);
    await open(page,'?vista=dashboard');
    await waitText(page,'#aula-view','Errores recurrentes');
    await waitText(page,'#aula-view','Repaso de errores');
  });
});

test('Vencimiento con reloj simulado, guardado entre recargas y dos pestañas sin duplicados', async () => {
  await isolated(async (page,context) => {
    await page.clock.install({ time:new Date('2026-03-19T10:00:00Z') });
    await open(page,'?vista=study&asignatura=ingles&modo=exam');
    await page.locator('[name=minutes]').fill('1');
    await page.locator('[name=quantity]').fill('1');
    await button(page,'Iniciar intento').click();
    await waitText(page,'#aula-view','Temporizador');
    const other = await context.newPage();
    await other.clock.install({ time:new Date('2026-03-19T10:00:01Z') });
    await open(other,'?vista=study');
    await other.getByRole('radio').first().waitFor();
    await Promise.all([page.clock.fastForward(61000),other.clock.fastForward(61000)]);
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).profiles.historico.attempts.length === 1,k);
    const person = (await state(page)).profiles.historico;
    assert.equal(person.attempts[0].items[0].outcome,'blank');
    assert.equal(person.active,null);
    assert.equal(person.attempts.length,1);
  });
});

test('Flashcards programan la próxima fecha y las actividades nuevas usan el mismo motor', async () => {
  await isolated(async page => {
    const subject = '?vista=cards&asignatura=historia';
    await open(page,subject);
    await button(page,'Mostrar respuesta').click();
    await button(page,'Lo recordé').click();
    await page.waitForFunction(key => Object.keys(JSON.parse(localStorage.getItem(key)).profiles.historico.cards).length === 1,k);
    const card = Object.values((await state(page)).profiles.historico.cards)[0];
    assert.equal(card.step,1);
    assert.ok(card.due > Date.now() + 86300000);
    await open(page,'?vista=study&asignatura=historia');
    await page.locator('[name=format]').selectOption('match');
    await page.locator('[name=random]').uncheck();
    await button(page,'Iniciar intento').click();
    for (const [i,value] of ['1820','1830','1848'].entries()) await page.locator('[name=pair-' + i + ']').selectOption(value);
    await waitText(page,'fieldset [role=status]','Correcta');
    await button(page,'Finalizar intento').click();
    await waitText(page,'#aula-view','Nota /10');
    assert.equal((await state(page)).profiles.historico.attempts[0].items[0].outcome,'right');
  });
});

test('Migración idempotente y copia portable preservan rondas, borradores y procedencia', async () => {
  await isolated(async page => {
    await page.goto(base + '/inicio/');
    const seeded = await page.evaluate(() => {
      const old = {
        'lit-bachillerato-v2': JSON.stringify({ drafts:{ 'o0':'Borrador ficticio' },pending:[0],seen:[0] }),
        'economia-global-70-v1': JSON.stringify({ answers:{ 1:'B',2:'D' },reconstructed71:true,current:3 }),
        'study-topics-v1:filosofia': JSON.stringify({ _reportedHominizacion:[] }),
      };
      for (const [key,value] of Object.entries(old)) localStorage.setItem(key,value);
      return old;
    });
    await open(page,'?vista=settings');
    await button(page,'Descargar copia personal').waitFor();
    const first = (await state(page)).profiles.historico.legacy;
    assert.equal(first['lit-bachillerato-v2'],seeded['lit-bachillerato-v2']);
    await page.reload();
    await button(page,'Descargar copia personal').waitFor();
    const original = JSON.parse(await download(page,'Descargar copia personal'));
    assert.equal(original.profile.legacy['economia-global-70-v1'],seeded['economia-global-70-v1']);
    assert.deepEqual((await state(page)).profiles.historico.legacy,first);
    await upload(page,original);
    await button(page,'Importar resultados').click();
    await page.waitForFunction(key => Object.keys(JSON.parse(localStorage.getItem(key)).profiles).length === 2,k);
    await open(page,'?vista=dashboard');
    await waitText(page,'#aula-view','Reconstruido');
    assert.doesNotMatch(await page.locator('#aula-view').innerText(),/Evaluación final/);
    await page.evaluate(() => localStorage.removeItem('lit-bachillerato-v2'));
    await open(page,'?vista=settings');
    await button(page,'Recuperar en las rutas originales vacías').click();
    await waitText(page,'#aula-status','Registros copiados · 1');
    const restored = await page.evaluate(() => localStorage.getItem('lit-bachillerato-v2'));
    assert.equal(restored,seeded['lit-bachillerato-v2']);
    assert.equal(await page.evaluate(() => localStorage.getItem('economia-global-70-v1')),seeded['economia-global-70-v1']);
    const sections = JSON.parse(await download(page,'Descargar copia personal'));
    assert.equal(sections.profile.legacy['lit-bachillerato-v2'],seeded['lit-bachillerato-v2']);
  });
});

test('Panel docente e investigación usan datos de prueba y conservan la separación de procedencias', async () => {
  const start = Date.UTC(2026,1,1);
  const row = (mode,origin,outcome,span) => ({
    id:mode + '-' + origin,subject:'filosofia',bank:'b1-fixture',mode,origin,started:start + span,finished:start + span + 100,
    items:[{question:'q1',topic:'hominizacion',outcome}],
  });
  const fixture = { format:'gabriel-student-results',version:1,code:'PRUEBA-001',
    attempts:[row('diagnostic','observed','wrong',0),row('final','observed','right',1000),row('final','reconstructed','right',2000)],
    snapshots:[{ subject:'filosofia',bank:'b1-fixture',origin:'reported',items:[{question:'q2',topic:'hominizacion',outcome:'right'}] }],
  };
  await isolated(async page => {
    await open(page,'?vista=teacher');
    await upload(page,fixture);
    await button(page,'Importar resultados').click();
    await waitText(page,'#aula-view','PRUEBA-001');
    await waitText(page,'#aula-view','Comunicado');
    await page.locator('textarea[name=note]').fill('Observación ficticia');
    await button(page,'Guardar').click();
    await waitText(page,'dl','Observación ficticia');
    await open(page,'?vista=research&codigo=PRUEBA-001');
    await waitText(page,'#aula-view','Comparaciones antes y después');
    await page.locator('[name=instrument]').selectOption('preparation');
    await page.locator('[name=value]').fill('25');
    await button(page,'Guardar').click();
    await waitText(page,'.aula-table','Simulado');
    const observed = JSON.parse(await download(page,'Exportar JSON'));
    assert.equal(observed.attempts.length,2);
    assert.deepEqual(observed.historical,[]);
    assert.deepEqual(observed.measures,[]);
    await page.locator('[name=include]').check();
    const all = JSON.parse(await download(page,'Exportar JSON'));
    assert.equal(all.attempts.length,3);
    assert.equal(all.measures[0].procedencia,'simulated');
    assert.equal(all.historical[0].origin,'reported');
    const excel = await download(page,'Exportar CSV (Excel)');
    assert.match(excel,/instrument.*preparation|preparation.*25/);
    assert.doesNotMatch(excel,/Observación ficticia/);
  });
});

test('Tres idiomas, modo oscuro, móvil, búsqueda extractiva y enlace a apuntes', async () => {
  await isolated(async page => {
    await open(page,'?vista=settings');
    await page.locator('[name=lang]').selectOption('en');
    await page.locator('[name=theme]').selectOption('dark');
    await page.locator('[name=scale]').selectOption('125');
    await button(page,'Guardar').click();
    await waitText(page,'#aula-view-title','Settings');
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    assert.equal(await page.locator('html').getAttribute('data-scale'),'125');
    await page.locator('[name=lang]').selectOption('de');
    await button(page,'Save').click();
    await waitText(page,'#aula-view-title','Einstellungen');
    await page.goto(base + '/inicio/');
    await waitText(page,'#study-overview','449 Fragen');
    await page.keyboard.press('Control+k');
    await page.getByRole('dialog',{ name:'Lernunterlagen durchsuchen' }).waitFor();
    await page.keyboard.press('Escape');
    await open(page,'?vista=resources');
    await page.getByRole('searchbox',{ name:'Suchwort oder Frage' }).fill('menschwerdung');
    await button(page,'Suchen').click();
    await page.locator('#aula-view blockquote').filter({ hasText:'hominización' }).first().waitFor();
    const href = await page.locator('#aula-view blockquote').first().locator('..').getByRole('link').getAttribute('href');
    assert.match(href,/filosofia.*hominizacion/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
  },{ viewport:{ width:320,height:780 },isMobile:true,hasTouch:true });
});

test('El seguimiento reutiliza la selección exacta del diagnóstico y el aula anuncia el inventario real', async () => {
  await isolated(async page => {
    await open(page,'?vista=study&asignatura=economia&modo=diagnostic');
    await page.locator('[name=quantity]').fill('2');
    await page.locator('[name=random]').uncheck();
    await button(page,'Iniciar intento').click();
    await answerFirst(page);
    await button(page,'Finalizar intento').click();
    await waitText(page,'#aula-view','Nota /10');
    const original = (await state(page)).profiles.historico.attempts[0];
    await open(page,'?vista=dashboard');
    await page.getByRole('link',{ name:'Evaluación final',exact:true }).click();
    await waitText(page,'#aula-view','Reutilizar las preguntas del diagnóstico');
    await button(page,'Iniciar intento').click();
    await page.getByRole('radio').first().waitFor();
    assert.deepEqual((await state(page)).profiles.historico.active.questions.sort(),original.items.map(row => row.question).sort());
    await open(page,'?vista=resources');
    await waitText(page,'#aula-view','Asignaturas · 6');
    await waitText(page,'#aula-view','Preguntas · 449');
    await waitText(page,'#aula-view','Actividades disponibles · 18');
    await page.goto(base + '/inicio/');
    await waitText(page,'#aula-inventario','18');
  });
});
