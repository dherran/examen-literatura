export const KEY = 'gabriel-aula-v1';
export const VERSION = 1;
export const DEFAULT = 'historico';
export const DAY = 86400000;
export const MODES = ['learn','exam','review','custom','diagnostic','final','retention'];
export const ORIGINS = ['observed','reported','reconstructed','example','legacy','simulated'];
const legacyPattern = /^(lit-bachillerato-v2(?::backup-v1)?|economia-global-70-v1|study-last-visit-v1|study-(topics|concepts)-v1:[a-z0-9-]+)$/;
const entity = /^[a-zA-Z0-9_.:-]{1,120}$/;
const codePattern = /^[A-Z0-9][A-Z0-9-]{2,23}$/;
const record = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const string = (value, limit) => typeof value === 'string' && value.length <= limit;
const instant = value => Number.isInteger(value) && value >= 0 && value <= 8640000000000000;
const id = value => string(value, 120) && entity.test(value) && !['__proto__','constructor','prototype'].includes(value);
const array = (value, max, check) => Array.isArray(value) && value.length <= max && value.every(check);
const map = (value, max, check) => record(value) && Object.keys(value).length <= max && Object.entries(value).every(([key, item]) => id(key) && check(item));
const unique = (list, get) => new Set(list.map(get)).size === list.length;
export const newId = () => globalThis.crypto.randomUUID?.() || Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');

export function validCode(value) {
  return typeof value === 'string' && codePattern.test(value);
}

export function profile(profileId = DEFAULT, code = 'PERSONAL') {
  return { id: profileId, code, attempts: [], active: null, cards: {}, goals: [], legacy: {} };
}

export function empty() {
  return { version: VERSION, current: DEFAULT, profiles: { [DEFAULT]: profile() }, students: {} };
}

function item(result) {
  return record(result) && id(result.question) && id(result.topic) && ['right','wrong','blank','manual'].includes(result.outcome);
}

function attempt(row) {
  return record(row) && id(row.id) && id(row.subject) && id(row.bank) && (row.materials === undefined || id(row.materials)) && MODES.includes(row.mode) &&
    ORIGINS.includes(row.origin) && instant(row.started) && instant(row.finished) && row.finished >= row.started &&
    array(row.items, 2000, item) && row.items.length > 0 && unique(row.items, result => result.question);
}

function draft(row) {
  return record(row) && id(row.id) && id(row.subject) && id(row.bank) && (row.materials === undefined || id(row.materials)) && MODES.includes(row.mode) &&
    instant(row.started) && (row.deadline === null || instant(row.deadline) && row.deadline >= row.started) &&
    array(row.questions, 2000, id) && row.questions.length > 0 && unique(row.questions, key => key) &&
    Number.isInteger(row.position) && row.position >= 0 && row.position < row.questions.length &&
    map(row.answers, 2000, answer => string(answer, 4000)) &&
    map(row.options, 2000, options => array(options, 20, option => string(option, 3000)));
}

function validLegacy(data) {
  return record(data) && Object.keys(data).length <= 120 && Object.entries(data).every(([key, raw]) =>
    legacyPattern.test(key) && string(raw, 2000000));
}

function goal(row) {
  return record(row) && id(row.id) && string(row.text, 180) && typeof row.done === 'boolean';
}

function validProfile(data) {
  return record(data) && id(data.id) && validCode(data.code) &&
    array(data.attempts, 10000, attempt) && unique(data.attempts, row => row.id) &&
    (data.active === null || draft(data.active)) && validLegacy(data.legacy) &&
    map(data.cards, 8000, card => record(card) && instant(card.due) && Number.isInteger(card.step) && card.step >= 0 && card.step < 6) &&
    array(data.goals, 120, goal);
}

export const PHASES = ['initial','during','final','retention'];
export const INSTRUMENTS = ['motivation','satisfaction','observation','preparation'];
function instrument(row) {
  return record(row) && id(row.id) && INSTRUMENTS.includes(row.type) && PHASES.includes(row.phase) &&
    instant(row.date) && string(row.note, 500) && typeof row.demo === 'boolean' &&
    Number.isInteger(row.value) && row.value >= 0 && row.value <= (row.type === 'preparation' ? 1440 : 5);
}

function snapshots(rows) {
  return array(rows, 200, row => record(row) && id(row.subject) && id(row.bank) &&
    ORIGINS.includes(row.origin) && row.origin !== 'observed' && array(row.items, 2000, item) &&
    unique(row.items, result => result.question));
}

function student(row) {
  return record(row) && validCode(row.code) && array(row.attempts, 10000, attempt) &&
    unique(row.attempts, data => data.id) && string(row.note, 1000) && string(row.goal, 180) &&
    string(row.activity, 180) && array(row.instruments, 5000, instrument) && snapshots(row.snapshots || []);
}

function validState(data) {
  return record(data) && data.version === VERSION && id(data.current) &&
    map(data.profiles, 40, validProfile) && Object.hasOwn(data.profiles, DEFAULT) &&
    Object.hasOwn(data.profiles, data.current) && Object.entries(data.profiles).every(([key, value]) => key === value.id) &&
    map(data.students, 200, student) && Object.entries(data.students).every(([key, value]) => key === value.code);
}

export function read(storage) {
  const raw = storage.getItem(KEY);
  if (raw === null) return empty();
  const data = JSON.parse(raw);
  if (!validState(data)) throw new Error('schema');
  return data;
}

export function createStore(storage, locks) {
  const update = change => {
    const raw = storage.getItem(KEY);
    const data = read(storage);
    if (storage.getItem(KEY) !== raw) throw new Error('conflict');
    change(data);
    if (!validState(data)) throw new Error('schema');
    if (storage.getItem(KEY) !== raw) throw new Error('conflict');
    storage.setItem(KEY, JSON.stringify(data));
    return data;
  };
  return {
    read: () => read(storage),
    update: async change => locks ? locks.request(KEY, () => update(change)) : update(change),
  };
}

export function snapshotLegacy(storage) {
  const result = {};
  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);
    if (!legacyPattern.test(key)) continue;
    const value = storage.getItem(key);
    if (value !== null) result[key] = value;
  }
  return result;
}

export function migrate(state, storage) {
  const legacy = state.profiles[DEFAULT].legacy;
  for (const [key, raw] of Object.entries(snapshotLegacy(storage))) {
    if (!Object.hasOwn(legacy, key)) legacy[key] = raw;
  }
}

export function parseLegacy(data, key) {
  try {
    const value = JSON.parse(data[key] || '{}');
    return record(value) ? value : {};
  } catch {
    return {};
  }
}

export function mergeAttempts(old, incoming) {
  const merged = new Map(old.map(row => [row.id, row]));
  for (const row of incoming) {
    const existing = merged.get(row.id);
    if (!existing) merged.set(row.id, row);
    else if (!sameAttempt(existing, row)) throw new Error('conflict');
  }
  return [...merged.values()].sort((a, b) => a.finished - b.finished);
}

function sameAttempt(a, b) {
  return ['id','subject','bank','materials','mode','origin','started','finished'].every(key => a[key] === b[key]) &&
    a.items.length === b.items.length && a.items.every((result, index) => {
      const other = b.items[index];
      return ['question','topic','outcome'].every(key => other[key] === result[key]);
    });
}

export function backup(person, liveLegacy = {}) {
  return { format: 'gabriel-profile', version: VERSION, profile: { ...person, legacy: { ...person.legacy, ...liveLegacy } } };
}

export function exportStudent(person, history = []) {
  return { format: 'gabriel-student-results', version: VERSION, code: person.code, attempts: person.attempts, snapshots: history };
}

export function exportTeachers(students) {
  return { format:'gabriel-teacher-backup', version:VERSION, students };
}


export function decode(text) {
  if (!string(text, 5000000)) throw new Error('schema');
  const data = JSON.parse(text);
  if (data?.version === VERSION && data.format === 'gabriel-profile' && validProfile(data.profile)) return data;
  if (data?.version === VERSION && data.format === 'gabriel-teacher-backup' &&
      map(data.students, 200, student) && Object.entries(data.students).every(([key,row]) => key === row.code)) return data;
  if (data?.version === VERSION && data.format === 'gabriel-student-results' && validCode(data.code) &&
      array(data.attempts, 10000, attempt) && unique(data.attempts, row => row.id) && snapshots(data.snapshots || [])) {
    return { format: data.format, version: VERSION, code: data.code, snapshots:(data.snapshots || []).map(row => ({
      subject:row.subject, bank:row.bank, origin:row.origin,
      items:row.items.map(({question,topic,outcome}) => ({ question,topic,outcome })),
    })), attempts: data.attempts.map(row => ({
      id: row.id, subject: row.subject, bank: row.bank, materials: row.materials, mode: row.mode, origin: row.origin,
      started: row.started, finished: row.finished,
      items: row.items.map(({ question, topic, outcome }) => ({ question, topic, outcome })),
    })) };
  }
  if (data?.format === 'economia-progress-v1' && record(data.answers) &&
      Object.entries(data.answers).every(([key, value]) => /^[1-9]\d{0,7}$/.test(key) && /^[A-D]$/.test(value))) {
    return { format: data.format, legacy: JSON.stringify(data) };
  }
  throw new Error('schema');
}

function canRestore(key, raw) {
  if (!legacyPattern.test(key) || key === 'study-last-visit-v1' || key.endsWith(':backup-v1')) return false;
  try {
    const data = JSON.parse(raw);
    if (!record(data)) return false;
    if (key === 'economia-global-70-v1') return record(data.answers) &&
      Object.entries(data.answers).every(([question, answer]) => /^[1-9]\d{0,7}$/.test(question) && /^[A-D]$/.test(answer));
    if (key === 'lit-bachillerato-v2') {
      const indexes = rows => rows === undefined || array(rows, 2000, Number.isInteger);
      const round = data.session;
      return indexes(data.seen) && indexes(data.pending) &&
        (data.identities === undefined || array(data.identities, 2000, value => string(value, 6000))) &&
        (data.drafts === undefined || map(data.drafts, 2000, value => string(value, 100000))) &&
        (!round || record(round) && indexes(round.order) &&
          map(round.answers, 2000, value => string(value, 4000)) &&
          map(round.choices, 2000, options => array(options, 20, value => string(value, 3000))));
    }
    if (key.startsWith('study-concepts')) return map(data, 5000, value => typeof value === 'boolean');
    return map(data, 5000, value => string(value, 4000) || array(value, 20, id));
  } catch {
    return false;
  }
}

// Restaura únicamente claves vacías. Si alguna escritura falla, revierte solo las de esta operación.
export function restoreMissingLegacy(storage, snapshot) {
  const written = [];
  try {
    for (const [key, raw] of Object.entries(snapshot)) {
      if (storage.getItem(key) !== null || !canRestore(key,raw)) continue;
      storage.setItem(key,raw);
      written.push([key,raw]);
    }
    return written.length;
  } catch (error) {
    for (const [key, raw] of written) if (storage.getItem(key) === raw) storage.removeItem(key);
    throw error;
  }
}

export function combine(person, incoming) {
  person.attempts = mergeAttempts(person.attempts, incoming.attempts);
  if (person.active && incoming.active && JSON.stringify(person.active) !== JSON.stringify(incoming.active)) throw new Error('conflict');
  person.active ??= incoming.active;
  for (const [key, raw] of Object.entries(incoming.legacy)) {
    if (Object.hasOwn(person.legacy, key) && person.legacy[key] !== raw) throw new Error('conflict');
    person.legacy[key] = raw;
  }
  for (const [key, card] of Object.entries(incoming.cards)) {
    if (!person.cards[key] || person.cards[key].due < card.due) person.cards[key] = card;
  }
  const goals = new Map(person.goals.map(row => [row.id,row]));
  for (const goal of incoming.goals) {
    const existing = goals.get(goal.id);
    if (!existing) goals.set(goal.id,goal);
    else if (existing.text !== goal.text) throw new Error('conflict');
    else existing.done ||= goal.done;
  }
  person.goals = [...goals.values()];
}

export function score(items) {
  const right = items.filter(row => row.outcome === 'right').length;
  const wrong = items.filter(row => row.outcome === 'wrong').length;
  const blank = items.filter(row => row.outcome === 'blank').length;
  return { right, wrong, blank, mark: right + wrong + blank ? right * 10 / (right + wrong + blank) : null };
}

export function topicStats(attempts) {
  const groups = new Map();
  for (const row of attempts) {
    if (row.origin !== 'observed') continue;
    for (const result of row.items) {
      if (!['right','wrong'].includes(result.outcome)) continue;
      const key = row.subject + ':' + result.topic;
      const topic = groups.get(key) || { subject: row.subject, topic: result.topic, right: 0, wrong: 0, errors: new Map() };
      if (result.outcome === 'right') topic.right++;
      else {
        topic.wrong++;
        topic.errors.set(result.question, (topic.errors.get(result.question) || 0) + 1);
      }
      groups.set(key, topic);
    }
  }
  return [...groups.values()].sort((a, b) => b.wrong - a.wrong);
}

export function schedule(previous, known, now = Date.now()) {
  const intervals = [0, 1, 3, 7, 14, 30];
  const step = known ? Math.min((previous?.step || 0) + 1, intervals.length - 1) : 0;
  return { step, due: now + (known ? intervals[step] * DAY : 10 * 60000) };
}

export function comparable(attempts) {
  const pairs = [];
  for (const final of attempts.filter(row => row.origin === 'observed' && ['final','retention'].includes(row.mode)).sort((a,b) => a.finished - b.finished)) {
    const topics = new Set(final.items.map(row => row.topic));
    const initial = attempts.filter(row => row.origin === 'observed' && row.mode === 'diagnostic' &&
      row.subject === final.subject && row.bank === final.bank && row.finished <= final.started &&
      row.items.every(item => topics.has(item.topic)) && new Set(row.items.map(item => item.topic)).size === topics.size)
      .sort((a,b) => b.finished - a.finished)[0];
    if (initial) pairs.push({ initial, final });
  }
  return pairs;
}

export function csv(rows) {
  return '\uFEFF' + rows.map(row => row.map(cell => {
    let value = String(cell ?? '');
    if (/^[\s\uFEFF\u200B]*[=@+\-]|^[\t\r\n]/u.test(value)) value = "'" + value;
    return '"' + value.replaceAll('"', '""') + '"';
  }).join(';')).join('\r\n');
}
