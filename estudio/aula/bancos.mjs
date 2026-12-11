import { activities } from './actividades.mjs';
import { parseLegacy } from './datos.mjs';

const literatureTopics = { Recursos:'b1', Tópicos:'b2', 'Edad Antigua':'b3', 'Edad Media':'b5', Renacimiento:'b6', Ilustración:'b7', Romanticismo:'b10' };
const economyTopics = ['produccion','tecnologia','objetivos','costes','marginales','demanda','equilibrio','fpp'];
const legacyKeys = { literatura:'lit-bachillerato-v2', economia:'economia-global-70-v1' };
export const catalog = () => window.STUDY_CONFIG.subjects;

function hash(value) {
  let checksum = 2166136261;
  for (const character of value) checksum = Math.imul(checksum ^ character.codePointAt(0), 16777619);
  return (checksum >>> 0).toString(16).padStart(8, '0');
}

async function makeBank(subject) {
  const notes = await window.StudyContent.notes(subject);
  const sections = window.StudyContent.sections(notes);
  const topics = new Map(sections.map(section => [section.id, window.StudyContent.title(section)]));
  const materials = 'a1-' + hash(JSON.stringify(sections.map(section => [section.id, window.StudyContent.clean(section.textContent)])));
  let original;
  if (subject.bank === 'literatura') {
    original = window.LITERATURA_BANK.q.map((q, index) => ({
      id: 'lit-' + index, oldIndex: index, identity: JSON.stringify([q.cat, q.prompt, q.correct, [...q.options].sort()]),
      topic: literatureTopics[q.cat] || 'otros', prompt: q.prompt, correct: q.correct, options: q.options, explanation: q.exp,
    }));
  } else if (subject.bank === 'economia') {
    original = QUESTIONS.map(q => ({
      id: 'eco-' + q.id, oldIndex: q.id, topic: economyTopics[q.block] || 'otros', prompt: q.text,
      correct: q.options['ABCD'.indexOf(q.correct)], options: q.options, explanation: q.explanation,
    }));
  } else {
    original = JSON.parse(notes.getElementById('topic-data').textContent).map(q => ({
      id: q.id, oldIndex: q.id, topic: q.topic, prompt: q.q, correct: q.correct, options: [q.correct,...q.wrong], explanation: q.exp,
    }));
  }
  const questions = original.map(q => ({ ...q, type:'choice', difficulty:2 }))
    .concat(activities.filter(q => q.subject === subject.id));
  const version = 'b1-' + hash(JSON.stringify(questions));
  return { subject, topics, questions, byId: new Map(questions.map(q => [q.id, q])), originals: original.length, version, materials };
}

const pending = new Map();
export function bankFor(subjectId) {
  if (!pending.has(subjectId)) {
    const subject = catalog().find(entry => entry.id === subjectId);
    if (!subject) return Promise.reject(new Error('subject'));
    pending.set(subjectId, makeBank(subject).catch(error => {
      pending.delete(subjectId);
      throw error;
    }));
  }
  return pending.get(subjectId);
}

export function recovered(bank, snapshots) {
  const subject = bank.subject.id;
  const state = parseLegacy(snapshots, legacyKeys[subject] || 'study-topics-v1:' + subject);
  const legacyIndexes = Array.isArray(state.identities) ? new Map(state.identities.map((identity,index) => [identity,index])) : null;
  const reported = new Set(Array.isArray(state._reportedHominizacion) ? state._reportedHominizacion : []);
  return bank.questions.flatMap(question => {
    let origin = 'legacy', value;
    if (subject === 'literatura') {
      value = state.session?.answers?.[legacyIndexes ? legacyIndexes.get(question.identity) : question.oldIndex];
    } else if (subject === 'economia') {
      value = question.options['ABCD'.indexOf(state.answers?.[question.oldIndex])];
      if (state.reconstructed71 === true && question.oldIndex <= 71) origin = 'reconstructed';
      else if (state.example27 === true && question.oldIndex <= 27) origin = 'example';
    } else {
      value = state[question.oldIndex];
      if (reported.has(question.id)) origin = 'reported';
    }
    if (value === undefined || !question.options.includes(value)) return [];
    return [{ question: question.id, topic: question.topic, outcome: value === question.correct ? 'right' : 'wrong', origin }];
  });
}

const normalized = value => String(value).normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase().replace(/\s+/g,' ');
export function outcome(question, answer) {
  if (question.type === 'open') return 'manual';
  if (!answer?.trim()) return 'blank';
  const correct = Array.isArray(question.correct) ? JSON.stringify(question.correct) : question.correct;
  return (question.type === 'fill' ? normalized(correct) === normalized(answer) : correct === answer) ? 'right' : 'wrong';
}

export function shuffled(list) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
