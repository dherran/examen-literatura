'use strict';
const BLOCKS=BLOCK_NAMES.map((name,i)=>({name,ids:QUESTIONS.filter(q=>q.block===i).map(q=>q.id)}));
const TOTAL=QUESTIONS.length;
const QMAP=new Map(QUESTIONS.map(q=>[q.id,q]));
const LETTERS=['A','B','C','D'];
const INITIAL=Object.fromEntries('B B A C B D A C B D A C B D A C B D B C C B D A C D B'.split(' ').map((v,i)=>[i+1,v]));
// Se mantiene la clave anterior para conservar las respuestas en el mismo origen.
const KEY='economia-global-70-v1';
const $=id=>document.getElementById(id);
const getQ=id=>QMAP.get(id);
const blockOf=id=>getQ(id)?.block??-1;
const fmt=n=>n.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2});
function cleanAnswers(a){const out={};if(a&&typeof a==='object')for(const [k,v] of Object.entries(a)){if(QMAP.has(+k)&&LETTERS.includes(v))out[+k]=v}return out}
const RECOVERY_71={"1":"B","2":"D","3":"A","4":"C","5":"B","6":"D","7":"A","8":"C","9":"B","10":"D","11":"A","12":"C","13":"B","14":"D","15":"A","16":"C","17":"B","18":"D","19":"A","20":"C","21":"C","22":"B","23":"D","24":"A","25":"C","26":"D","27":"B","28":"A","29":"C","30":"A","31":"D","32":"A","33":"A","34":"A","35":"B","36":"C","37":"A","38":"D","39":"B","40":"A","41":"C","42":"D","43":"A","44":"A","45":"C","46":"D","47":"B","48":"C","49":"B","50":"D","51":"B","52":"C","53":"B","54":"D","55":"A","56":"C","57":"B","58":"D","59":"A","60":"C","61":"B","62":"D","63":"A","64":"A","65":"B","66":"D","67":"A","68":"A","69":"B","70":"D","71":"A"};
let reconstructed71 = false;
let example27 = false;
let answers = {}, current = QUESTIONS[0].id, mode = 'all', block = -1, review = null;
let blockedStorage = false;
let storedSnapshot = null;

function loadReview(data) {
  if (!data || !Array.isArray(data.pool)) return null;
  const pool = [...new Set(data.pool.filter(id => QMAP.has(id)))];
  if (!pool.length) return null;
  return { kind: data.kind === 'wrong' ? 'wrong' : 'answered', pool, answers: cleanAnswers(data.answers) };
}

function loadProgress(data, strict = false) {
  if (!data?.answers || Array.isArray(data.answers) || typeof data.answers !== 'object') throw new Error('Formato no válido');
  const cleaned = cleanAnswers(data.answers);
  if (strict && Object.keys(cleaned).length !== Object.keys(data.answers).length) throw new Error('Respuestas no válidas');
  blockedStorage = Object.keys(cleaned).length !== Object.keys(data.answers).length;
  answers = cleaned;
  reconstructed71 = data.reconstructed71 === true;
  example27 = !reconstructed71 && data.example27 === true;
  current = QMAP.has(data.current) ? data.current : QUESTIONS[0].id;
  review = loadReview(data.review);
  mode = review ? 'review' : 'all';
  block = -1;
}

try {
  storedSnapshot = localStorage.getItem(KEY);
  if (storedSnapshot !== null) loadProgress(JSON.parse(storedSnapshot));
} catch {
  blockedStorage = true;
}

function savedStatus(message) {
  $('saved').textContent = message;
}

function save({ replace = false } = {}) {
  try {
    if (localStorage.getItem(KEY) !== storedSnapshot) {
      savedStatus('El progreso ha cambiado en otra pestaña. Recarga para continuar.');
      return false;
    }
    if (blockedStorage && !replace) throw new Error('Almacenamiento no disponible');
    const snapshot = JSON.stringify({ answers, current, review, reconstructed71, example27 });
    localStorage.setItem(KEY, snapshot);
    storedSnapshot = snapshot;
    blockedStorage = false;
    savedStatus('Progreso guardado en este navegador');
    return true;
  } catch {
    savedStatus('El navegador no pudo guardar los cambios. Puedes exportar una copia de esta sesión.');
    return false;
  }
}
function score(a,ids=QUESTIONS.map(q=>q.id)){let right=0,wrong=0;for(const id of ids){if(!a[id])continue;if(a[id]===getQ(id).correct)right++;else wrong++}return{right,wrong,done:right+wrong,blank:ids.length-right-wrong,total:ids.length}}
function state(id,a=answers){return !a[id]?'pending':a[id]===getQ(id).correct?'right':'wrong'}
function pool(){if(mode==='review')return review.pool;return QUESTIONS.filter(q=>(block===-1||blockOf(q.id)===block)&&(mode==='all'||mode==='pending'&&state(q.id)==='pending'||mode==='wrong'&&state(q.id)==='wrong'||mode==='answered'&&state(q.id)!=='pending')).map(q=>q.id)}
function ensureCurrent(){const p=pool();if(!p.includes(current))current=p[0]??null}
function showQuestion(id){current=id;save();render();if(window.innerWidth<=750)$('question').scrollIntoView({block:'start',behavior:'smooth'})}
function setMode(m){if(m==='review')return;review=null;mode=m;ensureCurrent();save();render()}
function startReview(kind){const ids=QUESTIONS.filter(q=>kind==='wrong'?state(q.id)==='wrong':state(q.id)!=='pending').map(q=>q.id);if(!ids.length)return;if(review&&!confirm('¿Sustituir el repaso actual por uno nuevo?'))return;review={kind,pool:ids,answers:{}};mode='review';block=-1;current=ids[0];save();render();$('question').scrollIntoView({block:'start',behavior:'smooth'})}
function leaveReview(){review=null;mode='all';block=-1;current=QUESTIONS.find(q=>!answers[q.id])?.id??1;save();render()}
function choose(letter){if(current===null)return;const a=mode==='review'?review.answers:answers;if(a[current])return;a[current]=letter;save();render();$('feedback')?.focus({preventScroll:true})}
function nextPending(){const a=mode==='review'?review.answers:answers;const ids=mode==='review'?review.pool:QUESTIONS.map(q=>q.id);const next=ids.find(id=>id>current&&!a[id])??ids.find(id=>!a[id]);if(next===undefined)return;if(mode!=='review'){mode='all';block=-1}showQuestion(next)}
function clearTo(a, example = false) {
  reconstructed71 = false;
  example27 = example;
  answers = { ...a };
  review = null;
  mode = 'all';
  block = -1;
  current = 1;
  save({ replace: true });
  render();
}
function stats(){const s=score(answers);$('stats').innerHTML=`<div class="statsgrid"><div class="stat"><small>Nota global /10</small><strong>${fmt(s.right/TOTAL*10)}</strong></div><div class="stat"><small>Aciertos</small><strong class="good">${s.right}</strong></div><div class="stat"><small>Fallos</small><strong class="bad">${s.wrong}</strong></div><div class="stat"><small>En blanco</small><strong>${s.blank}</strong></div><div class="stat"><small>Contestadas /10</small><strong>${s.done?fmt(s.right/s.done*10):'—'}</strong></div></div><div class="track" role="progressbar" aria-label="Preguntas contestadas" aria-valuenow="${s.done}" aria-valuemin="0" aria-valuemax="${TOTAL}"><span class="yes" style="width:${s.right/TOTAL*100}%"></span><span class="no" style="width:${s.wrong/TOTAL*100}%"></span></div><div class="statfoot"><span>${s.done} de ${TOTAL} respondidas</span><span>${Math.round(s.done/TOTAL*100)} % completado</span></div>`}
function renderSide(){const s=score(answers);const ms=[['all','Todas',TOTAL],['pending','Pendientes',s.blank],['answered','Contestadas',s.done],['wrong','Incorrectas',s.wrong]];$('modes').innerHTML=ms.map(([m,label,count])=>`<button class="mode ${mode===m?'active':''}" data-mode="${m}" aria-pressed="${mode===m}">${label}<small>${count}</small></button>`).join('')+(review?`<div class="mode active">Repaso activo <small>${review.pool.length}</small></div>`:'');$('modes').querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{if(review&&!confirm('¿Salir del repaso actual? Se conservará la nota del examen.'))return;setMode(b.dataset.mode)});$('block').value=String(block);$('block').disabled=mode==='review';const p=pool(),a=mode==='review'?review.answers:answers;$('map').innerHTML=p.map(id=>{const st=state(id,a);return `<button class="${st} ${id===current?'current':''}" data-id="${id}" ${id===current?'aria-current="true"':''} aria-label="Pregunta ${id}, ${st==='right'?'correcta':st==='wrong'?'incorrecta':'pendiente'}">${id}${st==='right'?'<span aria-hidden="true" style="font-size:.55rem;position:absolute;right:2px;top:0">✓</span>':st==='wrong'?'<span aria-hidden="true" style="font-size:.55rem;position:absolute;right:2px;top:0">×</span>':''}</button>`}).join('')||'<span style="grid-column:1/-1;color:var(--muted);font-size:.8rem">No hay preguntas en este filtro.</span>';$('map').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>showQuestion(+b.dataset.id));$('reviewAll').disabled=!s.done;$('reviewWrong').disabled=!s.wrong}
function table(headers,rows){return `<div class="stimulus"><table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function stimulus(id){if(id===15)return table(['Tecnología','Trabajadores','Máquinas'],[['A',5,3],['B',8,3],['C',3,5]]);if(id===66||id===67)return table(['Punto','iPhones','MacBooks'],[['A',0,50],['B',10,45],['C',20,35],['D',30,20],['E',40,0]]);if(id===58)return `<div class="stimulus"><svg viewBox="0 0 360 245" role="img" aria-label="Gráfica de oferta y demanda. Precio de equilibrio 800 euros, cantidad 200. A 600 euros, la oferta es 100 y la demanda 300."><g stroke="#52627a" stroke-width="1.5" fill="none"><path d="M45 15 V205 H330"/></g><path d="M60 40 L310 180" stroke="#2456b8" stroke-width="3" fill="none"/><path d="M60 180 L310 40" stroke="#b87520" stroke-width="3" fill="none"/><path d="M45 110 H185 V205 M45 145 H247.5 M122.5 145 V205 M247.5 145 V205" stroke="#94a0b1" stroke-dasharray="5 4" fill="none"/><circle cx="185" cy="110" r="4" fill="#17243a"/><circle cx="122.5" cy="145" r="4" fill="#b87520"/><circle cx="247.5" cy="145" r="4" fill="#2456b8"/><g fill="#52627a" font-size="12"><text x="3" y="13">Precio (€)</text><text x="8" y="114">800</text><text x="8" y="149">600</text><text x="122.5" y="221" text-anchor="middle">100</text><text x="185" y="221" text-anchor="middle">200</text><text x="247.5" y="221" text-anchor="middle">300</text><text x="272" y="239">Cantidad</text><text x="192" y="103">E</text><text x="315" y="42" fill="#b87520">O</text><text x="315" y="183" fill="#2456b8">D</text></g></svg></div>`;if(id===62)return `<div class="stimulus"><svg viewBox="0 0 360 245" role="img" aria-label="FPP decreciente. A toca la línea azul, B se sitúa debajo de ella y C por encima."><path d="M45 15 V210 H330" stroke="#52627a" stroke-width="1.5" fill="none"/><path d="M45 40 Q240 40 310 210" stroke="#2456b8" stroke-width="3" fill="none"/><g fill="#17243a" font-size="13" font-weight="700"><circle cx="134.6875" cy="50.625" r="5"/><text x="142" y="43">A</text><circle cx="120" cy="150" r="5"/><text x="130" y="154">B</text><circle cx="245" cy="50" r="5"/><text x="255" y="46">C</text></g><g fill="#52627a" font-size="12"><text x="5" y="13">MacBooks</text><text x="280" y="233">iPhones</text><text x="303" y="168" fill="#2456b8">FPP</text></g></svg></div>`;return ''}
function renderQuestion(){const p=pool(), isReview=mode==='review',a=isReview?review.answers:answers;const q=current?getQ(current):null;const r=isReview?score(a,review.pool):null;const reviewBanner=isReview?`<div class="reviewbar"><strong>Repaso de ${review.kind==='wrong'?'errores':'preguntas contestadas'}</strong>${r.done}/${r.total} contestadas · ${r.right} aciertos · ${r.wrong} fallos. La nota global no cambia. <button class="neutral smallbtn" id="leaveReview" style="margin-left:5px">Salir del repaso</button></div>`:'';if(!q){$('question').innerHTML=reviewBanner+`<div class="empty"><h2>No hay preguntas en este filtro</h2><p>Selecciona otro bloque o vuelve al examen completo.</p><button class="primary" id="backAll">Ver todas las preguntas</button></div>`;$('backAll').onclick=()=>setMode('all');return}const selected=a[q.id],correct=q.correct,st=state(q.id,a);const idx=p.indexOf(q.id);const previous=idx>=0?p[idx-1]:p.filter(id=>id<q.id).at(-1),next=idx>=0?p[idx+1]:p.find(id=>id>q.id);const todo=(isReview?review.pool:QUESTIONS.map(q=>q.id)).some(id=>!a[id]);$('question').innerHTML=reviewBanner+`<div class="qtop"><span class="qtag">Bloque ${blockOf(q.id)+1} · ${BLOCKS[blockOf(q.id)].name}</span><span class="qstatus">${isReview?`${idx+1}/${p.length} · `:''}${st==='right'?'✓ Correcta':st==='wrong'?'× Incorrecta':'Sin responder'}</span></div><h2 id="qtitle">${q.id}. ${q.text}</h2>${stimulus(q.id)}<div class="options" role="group" aria-labelledby="qtitle">${q.options.map((o,i)=>{const l=LETTERS[i],isCorrect=selected&&l===correct,isWrong=selected&&l===selected&&l!==correct;return `<button class="opt ${isCorrect?'correct':isWrong?'incorrect':''}" data-answer="${l}" ${selected?'disabled':''}><span class="letter">${l}</span><span class="optiontext">${o}</span>${isCorrect?'<span class="mark good" aria-label="Respuesta correcta">✓</span>':isWrong?'<span class="mark bad" aria-label="Tu respuesta incorrecta">×</span>':''}</button>`}).join('')}</div>${selected?`<div id="feedback" class="feedback ${st}" role="status" tabindex="-1"><h3 class="${st==='right'?'good':'bad'}">${st==='right'?'¡Correcto!':'Incorrecto'}</h3><p>${st==='wrong'?`Tu respuesta: ${selected}. Respuesta correcta: <strong>${correct}</strong>.`:`Has elegido la respuesta ${correct}.`}</p><p>${q.explanation}</p></div>`:`<div class="feedback"><p>Elige una opción. Verás la corrección y la explicación al instante.</p></div>`}${isReview&&r.done===r.total?`<div class="reviewbar" style="margin-top:14px"><strong>Repaso terminado: ${fmt(r.right/r.total*10)} / 10</strong>Has completado las ${r.total} preguntas. Puedes revisarlas con los controles o salir del repaso.</div>`:''}<div class="nav"><button class="neutral" id="prev" ${previous===undefined?'disabled':''}>← Anterior</button><div class="nexts"><button class="neutral" id="pendingNext" ${todo?'':'disabled'}>Ir a pendiente</button><button class="primary" id="next" ${next===undefined?'disabled':''}>Siguiente →</button></div></div>`;if(isReview)$('leaveReview').onclick=leaveReview;$('question').querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>choose(b.dataset.answer));$('prev').onclick=()=>showQuestion(previous);$('next').onclick=()=>showQuestion(next);$('pendingNext').onclick=nextPending}
function renderResults(){$('results').innerHTML=`<p>Nota por bloque sobre todas sus preguntas. Las preguntas no contestadas no puntúan.</p><div class="tablewrap"><table class="resulttable"><thead><tr><th>Bloque</th><th>Aciertos</th><th>Fallos</th><th>Pendientes</th><th>Nota /10</th></tr></thead><tbody>${BLOCKS.map(b=>{const s=score(answers,b.ids);return `<tr><td>${b.name}</td><td class="good">${s.right}</td><td class="bad">${s.wrong}</td><td>${s.blank}</td><td>${s.total?fmt(s.right/s.total*10):'—'}</td></tr>`}).join('')}</tbody></table></div>`}
function render(){stats();renderSide();renderQuestion();renderResults();$('recoveryNotice').hidden=!reconstructed71;$('exampleNotice').hidden=!example27}
$('block').innerHTML='<option value="-1">Todos los bloques</option>'+BLOCKS.map((b,i)=>`<option value="${i}">${i+1}. ${b.name} (${b.ids.length} preguntas)</option>`).join('');$('block').onchange=e=>{block=+e.target.value;ensureCurrent();save();render()};$('reviewAll').onclick=()=>startReview('answered');$('reviewWrong').onclick=()=>startReview('wrong');$('reset').onclick=()=>{if(confirm('¿Borrar todas las respuestas del examen y empezar desde cero?'))clearTo({})};$('restore').onclick=()=>{if(confirm('¿Cargar las 27 respuestas de ejemplo? Sustituirán el progreso actual de Economía de este navegador.'))clearTo(INITIAL, true)};
// A question may stop matching the current filter immediately after answering. Keep its feedback visible until navigating.
$('bankSize').textContent=`${TOTAL} preguntas · ${BLOCKS.length} bloques`;
$('exportProgress').onclick=()=>{const blob=new Blob([JSON.stringify({format:'economia-progress-v1',answers,current,review,reconstructed71,example27},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='economia-progreso.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('importProgress').onclick=()=>$('importFile').click();
$('importFile').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (data.format !== 'economia-progress-v1' || !data.answers ||
        Array.isArray(data.answers) || typeof data.answers !== 'object' ||
        Object.keys(cleanAnswers(data.answers)).length !== Object.keys(data.answers).length) {
      throw new Error('Formato no válido');
    }
    if (!confirm('¿Importar el progreso? Sustituirá las respuestas de este navegador.')) return;
    loadProgress(data, true);
    ensureCurrent();
    save({ replace: true });
    render();
  } catch {
    alert('No se pudo importar el archivo de progreso. Comprueba que sea un JSON exportado desde Economía.');
  } finally {
    event.target.value = '';
  }
};
function showRecovery(){ $('recuperar-71').hidden=location.hash!=='#recuperar-71'; if(!$('recuperar-71').hidden) $('recuperar-71').scrollIntoView({block:'start'}); }
$('recover71').onclick=()=>{if(!confirm('¿Restaurar 71 preguntas contestadas, con 64 aciertos y 7 fallos simulados? Sustituirá el progreso actual de Economía de este navegador.'))return;answers={...RECOVERY_71};reconstructed71=true;example27=false;review=null;mode='all';block=-1;current=72;const saved=save({ replace: true });render();if(!saved)return;history.replaceState(null,'',location.pathname+location.search);showRecovery();$('question').scrollIntoView({block:'start'});};
window.addEventListener('hashchange',showRecovery);
window.addEventListener('storage', event => {
  if (event.key !== KEY && event.key !== null) return;
  try {
    storedSnapshot = localStorage.getItem(KEY);
    loadProgress(JSON.parse(storedSnapshot || '{"answers":{}}'));
    ensureCurrent();
    savedStatus(blockedStorage ? 'No se pudo leer el progreso guardado. Puedes importar una copia.' :
      'Progreso actualizado desde otra pestaña');
    render();
  } catch {
    blockedStorage = true;
    savedStatus('No se pudo leer el progreso guardado. Puedes importar una copia.');
  }
});
ensureCurrent();
if (blockedStorage) savedStatus('No se pudo leer el progreso guardado. Puedes importar una copia.');
render();
showRecovery();
