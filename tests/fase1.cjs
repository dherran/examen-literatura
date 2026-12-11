const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { test, before, after } = require('node:test');
const { chromium } = require('playwright');

const base = process.env.STUDY_TEST_URL || 'http://127.0.0.1:3000';
const economyKey = 'economia-global-70-v1';
const literatureKey = 'lit-bachillerato-v2';
const topicsKey = subject => 'study-topics-v1:' + subject;
const paths = ['/inicio/', '/', '/apuntes.html', '/economia/', '/economia/apuntes.html', '/ingles/', '/historia/',
  '/filosofia/', '/lengua/', '/aula/', '/literatura_github_netlify/', '/literatura_github_netlify/apuntes.html', '/economia_github_netlify_150/economia/'];
let browser;

before(async () => {
  browser = await chromium.launch({ executablePath: process.env.STUDY_CHROMIUM || undefined });
});
after(async () => browser?.close());

async function inBrowser(run, options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  page.setDefaultTimeout(5000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => {
    if (response.status() >= 400 && new URL(response.url()).origin === new URL(base).origin) {
      errors.push(response.status() + ' ' + response.url());
    }
  });
  page.on('dialog', dialog => dialog.accept());
  try {
    await run(page, context);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

async function go(page, path) {
  const response = await page.goto(base + path);
  assert.ok(response?.ok(), path);
}

async function storage(page, key) {
  return page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
}

async function textIncludes(locator, expected) {
  await locator.filter({ hasText: expected }).waitFor({ state: 'visible' });
}

async function search(page, query) {
  const input = page.getByLabel('Palabra clave o pregunta');
  await input.fill(query);
  await input.press('Enter');
  await textIncludes(page.locator('.study-search-status'), /Resultados mostrados|No se encontraron/);
  return page.locator('.study-search-results a');
}

test('Las páginas del centro tienen navegación, lupa y se ajustan a 320 px', async () => {
  await inBrowser(async page => {
    for (const path of paths) {
      await go(page, path);
      await page.getByRole('navigation', { name: 'Centro de estudio', includeHidden: true }).waitFor({ state: 'attached' });
      await page.locator('.study-search-trigger-mobile').waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, path);
    }
    await go(page, '/economia/apuntes.html');
    const scrollable = page.locator('#produccion .study-table[tabindex="0"]').first();
    await scrollable.waitFor();
    await scrollable.focus();
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => document.activeElement.scrollLeft > 0);
    await go(page, '/');
    await page.getByRole('link', { name: 'Abrir la portada del Centro de estudio Gabriel' }).click();
    await page.getByRole('heading', { name: 'Centro de estudio Gabriel' }).waitFor();
    await page.getByRole('button', { name: /Asignaturas/ }).click();
    assert.equal(await page.getByRole('button', { name: /Asignaturas/ }).getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('button', { name: /Asignaturas/ }).getAttribute('aria-expanded'), 'false');
    await page.keyboard.press('Control+k');
    assert.equal(await page.getByRole('dialog').isVisible(), true);
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
  }, { viewport: { width: 320, height: 800 } });
});

test('Los enlaces internos, fragmentos y PDF resuelven desde las rutas publicadas', async () => {
  await inBrowser(async (page, context) => {
    const documents = new Map();
    const allLinks = new Set();
    function canonical(path) {
      return path.replace(/\/index\.html$/, '/');
    }
    for (const path of paths) {
      await go(page, path);
      await page.locator('#study-search-dialog').waitFor({ state: 'attached' });
      const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id));
      assert.equal(new Set(ids).size, ids.length, 'IDs HTML duplicados en ' + path);
      documents.set(path, new Set(ids));
      const links = await page.locator('a[href]').evaluateAll(nodes => nodes.map(node => node.href));
      for (const href of links) allLinks.add(href);
    }
    for (const href of allLinks) {
      const url = new URL(href);
      if (url.origin !== new URL(base).origin) continue;
      const path = canonical(url.pathname);
      if (path.endsWith('.pdf')) {
        const response = await context.request.head(url.href);
        assert.ok(response.ok(), url.href);
        assert.match(response.headers()['content-type'], /application\/pdf/);
      } else {
        assert.ok(documents.has(path), 'Ruta fuera del inventario: ' + href);
        if (url.hash) assert.ok(documents.get(path).has(decodeURIComponent(url.hash.slice(1))), 'Fragmento sin destino: ' + href);
      }
    }
  });
});

test('El inventario reproduce los bancos originales y sus identificadores son únicos', async () => {
  await inBrowser(async page => {
    await go(page, '/inicio/');
    await textIncludes(page.locator('#study-overview'), '63 apartados · 449 preguntas · 0 contestadas');
    for (const [subject, count] of [['Literatura Universal', 97], ['Economía', 150], ['Inglés', 18], ['Historia', 43], ['Filosofía', 99], ['Lengua Castellana', 42]]) {
      const course = page.locator('.portal-course').filter({ has: page.getByRole('heading', { name: subject, exact: true }) });
      await textIncludes(course.locator('.portal-inventory'), count + ' preguntas');
    }
    const explicit = await page.evaluate(() => ({
      literatura: window.LITERATURA_BANK.q.map(q => JSON.stringify([q.cat, q.prompt, q.options, q.correct])),
      economia: QUESTIONS.map(q => q.id),
    }));
    assert.equal(new Set(explicit.literatura).size, 97);
    assert.equal(new Set(explicit.economia).size, 150);
    for (const [path, count] of [['ingles', 18], ['historia', 43], ['filosofia', 99], ['lengua', 42]]) {
      await go(page, '/' + path + '/');
      const ids = await page.locator('#topic-data').textContent().then(data => JSON.parse(data).map(q => q.id));
      assert.equal(new Set(ids).size, count);
    }
  });
});

test('El buscador ordena preguntas naturales, permite filtrar y abre el fragmento con teclado', async () => {
  await inBrowser(async page => {
    await go(page, '/inicio/');
    await page.getByRole('searchbox', { name: 'Buscar en todas las asignaturas' }).fill('hominizazion');
    await page.getByRole('searchbox', { name: 'Buscar en todas las asignaturas' }).press('Enter');
    const first = page.locator('.study-search-result').first();
    assert.match(await first.getAttribute('href'), /\/filosofia\/#study-hit-hominizacion-/);
    for (const [query, result] of [
      ['¿Qué es la hominización?', /filosofia.*hominizacion/],
      ['¿Cuáles son las cuatro humillaciones del ser humano?', /filosofia.*humillaciones/],
      ['¿Qué defendía Nietzsche?', /filosofia.*transmutacion/],
      ['¿Cómo diferencio una perífrasis verbal?', /lengua.*caracteristicas/],
      ['¿Cómo calculo el coste marginal?', /economia.*marginales/],
      ['¿Qué diferencia existe entre la oferta y la demanda?', /economia.*(?:oferta|demanda)/],
      ['¿Cuándo se utiliza el Future Perfect?', /ingles.*future-perfect/],
      ['¿Qué ocurrió en las revoluciones liberales de 1848?', /historia.*revoluciones-1848/],
      ['¿Qué es una metáfora?', /apuntes\.html.*b1-/],
      ['fpp', /economia.*fpp/],
      ['costo de oportunidad', /economia.*fpp/],
    ]) {
      const links = await search(page, query);
      assert.match(await links.first().getAttribute('href'), result, query);
    }
    assert.equal(await (await search(page, 'zxyqwop')).count(), 0);
    await page.getByLabel('Asignatura', { exact: true }).selectOption('filosofia');
    await page.locator('#study-search-topic option[value="filosofia/hominizacion"]').waitFor({ state: 'attached' });
    await page.getByLabel('Tema o apartado').selectOption('filosofia/hominizacion');
    const links = await search(page, 'hominización');
    for (const href of await links.evaluateAll(items => items.map(item => item.getAttribute('href')))) {
      assert.match(href, /^\/filosofia\/#study-hit-(?:section-)?hominizacion/);
    }
    await page.getByRole('searchbox', { name: 'Palabra clave o pregunta' }).press('ArrowDown');
    assert.equal(await page.locator('.study-search-result:focus').count(), 1);
    await page.keyboard.press('Enter');
    await page.locator('#hominizacion[open] .study-search-highlight').waitFor();
    assert.equal(await page.locator('.study-search-highlight:focus').count(), 1);
    await go(page, '/apuntes.html#study-hit-b1-9');
    await textIncludes(page.locator('.study-search-highlight'), /metáfora/i);
    await go(page, '/economia/apuntes.html');
    await page.locator('#notesSearch').fill('empresa');
    await page.keyboard.press('Control+k');
    const marginal = await search(page, 'coste marginal');
    await marginal.first().click();
    await page.locator('#marginales .study-search-highlight').waitFor();
    assert.equal(await page.locator('#notesSearch').inputValue(), '');
  });
});

test('El catálogo y el índice detectan apuntes añadidos a la fuente', async () => {
  await inBrowser(async page => {
    await page.route('**/ingles/', async route => {
      const response = await route.fetch();
      const html = (await response.text()).replace('</main>', '<section class="study-note" id="fixture"><h2>Prueba de indexación</h2><p>Un nomenclátor hiperbólico.</p></section></main>');
      await route.fulfill({ response, body: html });
    });
    await go(page, '/inicio/');
    await textIncludes(page.locator('#study-overview'), '64 apartados');
    const navigation = page.getByRole('navigation', { name: 'Centro de estudio' });
    await navigation.getByText('Inglés', { exact: true }).click();
    await navigation.getByText('Apartados', { exact: true }).click();
    await navigation.getByRole('link', { name: 'Prueba de indexación' }).waitFor();
    await page.keyboard.press('Control+k');
    assert.match(await (await search(page, 'nomenclátor')).first().getAttribute('href'), /ingles.*fixture/);
  });
});

test('Ideas clave enlazan a los temas y guardan sus marcas sin tocar el examen', async () => {
  await inBrowser(async page => {
    await go(page, '/inicio/');
    for (const href of await page.getByRole('link', { name: 'Ideas clave', exact: true }).evaluateAll(links => links.map(link => link.getAttribute('href')))) {
      await go(page, href);
      const checklist = page.locator('#ideas-clave .study-concepts');
      const box = checklist.getByRole('checkbox').first();
      await box.check();
      await page.reload();
      assert.equal(await box.isChecked(), true, href);
      await checklist.getByRole('link').first().click();
      const id = new URL(page.url()).hash.slice(1);
      const target = page.locator('#' + id);
      assert.equal(await target.evaluate(node => node.tagName !== 'DETAILS' || node.open), true, href);
      assert.equal(await storage(page, economyKey), null);
      await go(page, '/inicio/');
    }
  });
});

test('Literatura conserva ronda, puntuación, pendientes y borrador al reordenar un banco previo', async () => {
  await inBrowser(async page => {
    await go(page, '/');
    const old = await page.evaluate(() => {
      const bank = window.LITERATURA_BANK.q;
      const identity = question => JSON.stringify([question.cat, question.prompt, question.correct, [...question.options].sort()]);
      const old = {
        identities: [identity(bank[1]), identity(bank[0])],
        pending: [0], seen: [0, 1], drafts: { o0: 'Borrador de prueba' },
        session: { mode: 'all', order: [0, 1], answers: { 0: bank[1].options.find(o => o !== bank[1].correct), 1: bank[0].correct },
          choices: { 0: bank[1].options, 1: bank[0].options }, pos: 1, ended: false },
      };
      localStorage.setItem('lit-bachillerato-v2', JSON.stringify(old));
      return old;
    });
    await page.reload();
    await textIncludes(page.locator('#count'), '2/2');
    await textIncludes(page.locator('#right'), '1');
    await textIncludes(page.locator('#grade'), '5,0');
    assert.deepEqual(await storage(page, literatureKey), old);
    await page.getByRole('button', { name: 'Preguntas de desarrollo' }).click();
    assert.equal(await page.locator('#o0').inputValue(), old.drafts.o0);
    await page.locator('#o0').fill('Borrador actualizado');
    const updated = await storage(page, literatureKey);
    assert.deepEqual(updated.pending, [1]);
    assert.deepEqual(updated.session.order, [1, 0]);
    assert.equal(updated.session.pos, 1);
    assert.equal(updated.drafts.o0, 'Borrador actualizado');
  });
});

test('Economía conserva datos v1, corrige, exporta e importa y mantiene el repaso independiente', async () => {
  await inBrowser(async page => {
    await go(page, '/economia/');
    assert.equal(await storage(page, economyKey), null);
    await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ answers: { 1: 'B' }, current: 2, review: null })), economyKey);
    await page.reload();
    await textIncludes(page.locator('#qtitle'), /^2\./);
    await page.locator('[data-answer="A"]').click();
    await textIncludes(page.locator('#feedback'), 'Incorrecto');
    await page.locator('#reviewWrong').click();
    await page.locator('[data-answer="D"]').click();
    await textIncludes(page.locator('#feedback'), 'Correcto');
    assert.deepEqual((await storage(page, economyKey)).answers, { 1: 'B', 2: 'A' });
    const download = page.waitForEvent('download');
    await page.locator('#exportProgress').click();
    const exported = JSON.parse(await fs.readFile(await (await download).path(), 'utf8'));
    assert.equal(exported.format, 'economia-progress-v1');
    assert.deepEqual(exported.review.answers, { 2: 'D' });

    await page.locator('#reset').click();
    assert.deepEqual((await storage(page, economyKey)).answers, {});
    await page.locator('#importFile').setInputFiles({ name: 'test.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(exported)) });
    await textIncludes(page.locator('#feedback'), 'Correcto');
    assert.deepEqual((await storage(page, economyKey)).answers, exported.answers);
    const alert = page.waitForEvent('dialog', { predicate: dialog => dialog.type() === 'alert' });
    await page.locator('#importFile').setInputFiles({
      name: 'invalido.json', mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ format: exported.format, answers: { 1: 'Z' } })),
    });
    assert.match((await alert).message(), /No se pudo importar/);
    assert.deepEqual((await storage(page, economyKey)).answers, exported.answers);
  });
});

test('Las recuperaciones son voluntarias y conservan la procedencia', async () => {
  await inBrowser(async page => {
    await go(page, '/economia/#recuperar-71');
    assert.equal(await storage(page, economyKey), null);
    await page.locator('#recover71').click();
    await textIncludes(page.locator('#qtitle'), /^72\./);
    const recovered = await storage(page, economyKey);
    assert.equal(Object.keys(recovered.answers).length, 71);
    assert.equal(recovered.reconstructed71, true);
    assert.equal(await page.evaluate(state => QUESTIONS.filter(q => state.answers[q.id] === q.correct).length, recovered), 64);
    await go(page, '/economia_github_netlify_150/economia/');
    assert.deepEqual(await storage(page, economyKey), recovered);
    await go(page, '/inicio/');
    await textIncludes(page.locator('#study-overview'), /0 contestadas · 0 aciertos · 71 de recuperación/);
    await go(page, '/economia/');
    await page.locator('#restore').click();
    const examples = await storage(page, economyKey);
    assert.equal(examples.example27, true);
    assert.equal(Object.keys(examples.answers).length, 27);
    await go(page, '/filosofia/#recuperar-hominizacion');
    const questions = await page.locator('#topic-data').textContent().then(JSON.parse);
    const another = questions.find(question => question.topic !== 'hominizacion');
    await page.evaluate(([key, id, answer]) => localStorage.setItem(key, JSON.stringify({ [id]: answer })), [topicsKey('filosofia'), another.id, another.correct]);
    await page.reload();
    await page.locator('#restore-hominizacion').click();
    const saved = await storage(page, topicsKey('filosofia'));
    assert.equal(saved[another.id], another.correct);
    assert.equal(saved._reportedHominizacion.length, 6);
    await page.locator('#hominizacion[open]').waitFor();
    await textIncludes(page.locator('#topic-stats'), '7 aciertos');
    const [id] = saved._reportedHominizacion;
    await page.locator('#hominizacion [data-question="' + id + '"]').getByRole('button', { pressed: true }).click();
    assert.equal((await storage(page, topicsKey('filosofia')))._reportedHominizacion.length, 5);
  });
});

test('Una pestaña histórica de Economía no sobrescribe la recuperación hecha en otra pestaña', async () => {
  await inBrowser(async (page, context) => {
    const historical = await context.newPage();
    await go(historical, '/economia_github_netlify_150/economia/');
    await go(page, '/economia/#recuperar-71');
    await page.locator('#recover71').click();
    const restored = await storage(page, economyKey);
    assert.equal(Object.keys(restored.answers).length, 71);
    await historical.locator('[data-answer="A"]').click();
    await textIncludes(historical.locator('#saved'), 'El progreso ha cambiado en otra pestaña');
    assert.deepEqual(await storage(page, economyKey), restored);

    await historical.reload();
    await textIncludes(historical.locator('#qtitle'), /^72\./);
    await historical.locator('[data-answer="A"]').click();
    const updated = await storage(page, economyKey);
    assert.deepEqual(updated.answers, { ...restored.answers, 72: 'A' });
    assert.equal(updated.reconstructed71, true);
    await textIncludes(page.locator('#saved'), 'Progreso actualizado desde otra pestaña');
  });
});

test('Cancelar las recuperaciones deja intacto el estado previo en Economía y Filosofía', async () => {
  await inBrowser(async (page, context) => {
    const cancelPage = await context.newPage();
    cancelPage.on('dialog', dialog => dialog.dismiss());
    await go(page, '/economia/');
    const oldEconomy = { answers: { 1: 'B', 150: 'A' }, current: 13, review: null };
    await page.evaluate(([key, data]) => localStorage.setItem(key, JSON.stringify(data)), [economyKey, oldEconomy]);
    await go(cancelPage, '/economia/#recuperar-71');
    await cancelPage.locator('#recover71').click();
    assert.deepEqual(await storage(cancelPage, economyKey), oldEconomy);

    await go(cancelPage, '/filosofia/#recuperar-hominizacion');
    const bank = await cancelPage.locator('#topic-data').textContent().then(JSON.parse);
    const question = bank.find(q => q.topic === 'hominizacion');
    const other = bank.find(q => q.topic !== 'hominizacion');
    const oldPhilosophy = { [question.id]: question.correct, [other.id]: other.correct };
    await cancelPage.evaluate(([key, data]) => localStorage.setItem(key, JSON.stringify(data)), [topicsKey('filosofia'), oldPhilosophy]);
    await cancelPage.locator('#restore-hominizacion').click();
    assert.deepEqual(await storage(cancelPage, topicsKey('filosofia')), oldPhilosophy);

    await go(page, '/filosofia/#recuperar-hominizacion');
    await page.locator('#restore-hominizacion').click();
    const restored = await storage(page, topicsKey('filosofia'));
    assert.equal(restored[other.id], other.correct);
    assert.equal(restored[question.id], question.correct);
    assert.equal(restored._reportedHominizacion.length, 5);
    assert.ok(!restored._reportedHominizacion.includes(question.id));
  });
});

test('El examen temático guarda respuestas válidas, ofrece filtro y alimenta el repaso de portada', async () => {
  await inBrowser(async page => {
    await go(page, '/ingles/');
    const [q] = await page.locator('#topic-data').textContent().then(JSON.parse);
    const topic = page.locator('#' + q.topic);
    await topic.locator(':scope > summary').click();
    const question = topic.locator('[data-question="' + q.id + '"]');
    await question.getByRole('button', { name: q.wrong[0], exact: true }).click();
    await textIncludes(question.locator('.topic-feedback'), 'Incorrecto.');
    await page.reload();
    await textIncludes(page.locator('#topic-stats'), '1 fallos');
    await page.locator('#topic-mode').selectOption('wrong');
    assert.equal(await page.locator('#topic-global .topic-question').count(), 1);
    await go(page, '/inicio/');
    await textIncludes(page.locator('#study-overview'), '1 contestadas');
    assert.match(await page.locator('#study-refuerzo a').first().getAttribute('href'), /\/ingles\/#/);
    await textIncludes(page.locator('#study-resume'), 'Continuar · Inglés');
  });
});
