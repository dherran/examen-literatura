import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore, KEY, backup, empty, migrate, decode, restoreMissingLegacy, mergeAttempts, score, topicStats, schedule, comparable, csv, DAY } from '../estudio/aula/datos.mjs';

function storage(seed = {}) {
  const items = new Map(Object.entries(seed));
  return { get length() { return items.size; }, key(index) { return [...items.keys()][index]; },
    getItem:key => items.get(key) ?? null,setItem:(key,value) => items.set(key,value),removeItem:key => items.delete(key) };
}
test('Migración preserva los bytes originales y restaura solo claves vacías', async () => {
  const key = 'economia-global-70-v1';
  const original = '{"answers":{"1":"B"},"current":2}';
  const memory = storage({[key]:original});
  const store = createStore(memory);
  await store.update(data => migrate(data,memory));
  const once = memory.getItem(KEY);
  await store.update(data => migrate(data,memory));
  assert.equal(once,memory.getItem(KEY));
  assert.equal(memory.getItem(key),original);
  const exported = decode(JSON.stringify(backup(store.read().profiles.historico)));
  const target = storage({ [key]:'{"answers":{"1":"C"}}' });
  assert.equal(restoreMissingLegacy(target,exported.profile.legacy),0);
  assert.equal(target.getItem(key),'{"answers":{"1":"C"}}');
  target.removeItem(key);
  assert.equal(restoreMissingLegacy(target,exported.profile.legacy),1);
  assert.equal(target.getItem(key),original);
  assert.equal(restoreMissingLegacy(target,{ [key]:'{"answers":{"1":"<img>"}}' }),0);
});

test('Formatos malformados fallan sin cambiar el progreso local', async () => {
  const memory = storage({ [KEY]:'{"version":123}' });
  await assert.rejects(createStore(memory).update(() => {}));
  assert.equal(memory.getItem(KEY),'{"version":123}');
  assert.throws(() => decode(JSON.stringify({ format:'economia-progress-v1', answers:{1:'Z'} })));
  assert.throws(() => decode(JSON.stringify({ format:'gabriel-profile', version:1,
    profile:{ ...empty().profiles.historico, legacy:{ 'html-from-internet':'datos' } } })));
});

test('Procedencia, notas, repaso y comparaciones se calculan independientemente', () => {
  const base = { subject:'filosofia',bank:'b1-a',origin:'observed',started:1,finished:2 };
  const make = (id,mode,outcome,rest = {}) => ({ ...base,id,mode,items:[{ question:'q',topic:'hominizacion',outcome }],...rest });
  const initial = make('a','diagnostic','wrong');
  const final = make('b','final','right',{ started:3,finished:4 });
  const extra = make('c','final','right',{ origin:'reconstructed' });
  const different = make('d','retention','right',{ bank:'b1-b',started:3,finished:4 });
  assert.equal(score([...initial.items,...final.items,{outcome:'manual'}]).mark,5);
  assert.equal(topicStats([initial,final,extra])[0].right,1);
  assert.deepEqual(comparable([initial,final,extra,different]),[{initial,final}]);
  assert.deepEqual(mergeAttempts([initial],[initial]),[initial]);
  assert.throws(() => mergeAttempts([initial],[{...initial,bank:'changed'}]));
  assert.deepEqual(schedule(null,true,100),{step:1,due:100+DAY});
  assert.equal(schedule({step:2},false,100).due,600100);
  assert.match(csv([['=HYPERLINK("https://example.test")','normal']]),/"'=HYPERLINK/);
});
