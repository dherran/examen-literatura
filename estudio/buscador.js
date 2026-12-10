(()=>{
'use strict';
const cfg=window.STUDY_CONFIG,nav=document.getElementById('study-navigation');
if(!cfg||!nav||document.getElementById('study-search-dialog'))return;
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const pathOf=s=>new URL(s,location.origin).pathname.replace(/index\.html$/,'');
const STOP=new Set('a al algo ante aqui asi bajo cada casi como con cual cuales cuando cuanto de del desde donde durante e el ella ellas ellos en entre era es esa ese eso esta estas este estos fue ha hay la las le les lo los me mi mis muy no nos o para pero por porque que quien quienes se ser si sin sobre son su sus te tener tengo ti tu un una unas uno unos y ya yo que significa significa explicame explica explicacion saber dime diferencia diferenciar entender duda pregunta ejemplo ejemplos'.split(' '));
const stem=w=>{if(w.length>5&&w.endsWith('ciones'))return w.slice(0,-2);if(w.length>5&&w.endsWith('s')&&!w.endsWith('sis'))return w.endsWith('es')?w.slice(0,-2):w.slice(0,-1);return w};
const words=s=>norm(s).split(' ').filter(Boolean);
const tokens=s=>[...new Set(words(s).filter(w=>!STOP.has(w)&&w.length>1).map(stem))];
const terms=s=>new Set(words(s).map(stem));
const aliases=[
['fpp','frontera de posibilidades de produccion'],
['rsc','responsabilidad social corporativa'],
['coste marginal','costo marginal','costes marginales','costos marginales'],
['coste de oportunidad','costo de oportunidad'],
['hominizacion','evolucion biologica humana','bipedismo'],
['humanizacion','aprendizaje social','dimension cultural'],
['humillaciones','heridas narcisistas','humillacion cosmologica','humillacion biologica','humillacion socioeconomica','humillacion psicologica'],
['transmutacion','transvaloracion','reevaluacion de los valores'],
['perifrasis verbal','perifrasis verbales','nucleo verbal complejo'],
['etnocentrismo','superioridad de la propia cultura'],
['globalizacion','convergencia cultural'],
['oferta','cantidad ofrecida'],
['demanda','cantidad demandada'],
['future simple','will'],
['present continuous','presente continuo'],
['future continuous','futuro continuo'],
['future perfect','futuro perfecto'],
['going to','be going to'],
['revoluciones liberales','oleadas revolucionarias'],
['sufragio censitario','voto restringido por renta'],
['metafora','identificacion por semejanza'],
['anafora','repeticion al principio']
];
const phraseIn=(hay,needle)=>(' '+hay+' ').includes(' '+needle+' ');
function expand(q){const a=norm(q);return aliases.filter(g=>g.some(x=>phraseIn(a,norm(x)))).flatMap(g=>g.map(norm)).filter(x=>!phraseIn(a,x));}
function score(entry,query){
 const q=norm(query),qt=tokens(query),effective=qt.length?qt:words(query).map(stem);
 if(!effective.length)return 0;
 const text=entry.normalText,title=entry.normalTitle,tw=entry.textTerms,hw=entry.titleTerms;
 let found=0,local=0,points=0;
 for(const t of effective){const inText=tw.has(t),inTitle=hw.has(t);if(inText||inTitle){found++;if(inText){local++;points+=5;}if(inTitle)points+=3;}}
 const exact=phraseIn(text,q),headExact=phraseIn(title,q);
 const alternatives=expand(q),aliasHits=alternatives.filter(a=>phraseIn(text,a)||phraseIn(title,a));
 if(!found&&!aliasHits.length)return 0;
 if(effective.length>=4&&found<2&&!aliasHits.length&&!exact&&!headExact)return 0;
 points+=found/effective.length*9+local/effective.length*5;
 if(exact)points+=16;if(headExact)points+=12;
 if(aliasHits.length)points+=Math.min(aliasHits.length,2)*4;
 const compact=effective.join(' ');if(compact&&phraseIn(text,compact))points+=5;
 if(entry.kind==='section')points-=4;
 return Math.max(0,points);
}
const blockSelector='h2,h3,h4,p,li,tr,.study-formula,.study-example,blockquote,dt,dd,figcaption';
const skip='script,style,.topic-quiz,.topic-question,.study-source,.kicker,.study-kicker,.study-actions,nav,[hidden]';
function makeEntry(subject,url,section,heading,text,id,kind){
 const title=[section,heading].filter(Boolean).join(' · ');
 return {subject:subject.name,subjectId:subject.id,url:url+'#'+encodeURIComponent(id),title,text,kind,normalText:norm(text),normalTitle:norm(title+' '+subject.name),textTerms:terms(text),titleTerms:terms(title+' '+subject.name)};
}
function readNotes(doc,subject,url,live=false){
 const results=[];
 const roots=[...doc.querySelectorAll('main .lesson[id],main .study-note[id],main .topic-unit[id]')].filter(s=>!s.hidden&&s.id!=='repaso'&&!s.id.startsWith('recuperar-')&&!s.closest('[hidden]'));
 for(const section of roots){
   const label=clean(section.querySelector('summary,h1,h2')?.textContent)||section.id;
   const titleNode=section.querySelector('summary,h1,h2');
   results.push(makeEntry(subject,url,label,'',label,section.id,'section'));
   let heading='',i=0;
   for(const node of section.querySelectorAll(blockSelector)){
     if(node===titleNode||node.closest(skip)||node.matches('tr')&&!node.querySelector('td'))continue;
     if(node.parentElement?.closest(blockSelector)&&section.contains(node.parentElement.closest(blockSelector)))continue;
     const text=clean(node.matches('tr')?[...node.cells].map(c=>clean(c.textContent)).join(' — '):node.textContent);
     if(!text||/^Practica este apartado$/i.test(text))continue;
     if(/^H[234]$/.test(node.tagName)){heading=text;continue;}
     if(text.length<4)continue;
     i++;
     const id=node.id||'study-hit-'+section.id+'-'+i;
     if(live&&!node.id)node.id=id;
     results.push(makeEntry(subject,url,label,heading,text,id,'passage'));
   }
 }
 return results;
}
const sources=[];
for(const s of cfg.subjects){
 const seen=new Set();
 const candidates=s.links.filter(l=>/apuntes|temas/i.test(l.label));
 const links=candidates.length?candidates:[s.links[0]].filter(Boolean);
 for(const l of links){const u=new URL(l.href,location.origin);if(u.origin!==location.origin)continue;const path=pathOf(u.href);if(seen.has(path))continue;seen.add(path);sources.push({subject:s,url:path});}
}
const current=sources.find(s=>pathOf(s.url)===pathOf(location.href));
if(current)readNotes(document,current.subject,current.url,true);
let indexPromise=null;
function loadIndex(){
 if(indexPromise)return indexPromise;
 indexPromise=Promise.all(sources.map(async s=>{
   try{
     if(current===s)return {rows:readNotes(document,s.subject,s.url,true)};
     const r=await fetch(s.url,{cache:'no-cache',credentials:'same-origin'});
     if(!r.ok)throw Error('HTTP '+r.status);
     const doc=new DOMParser().parseFromString(await r.text(),'text/html');
     const rows=readNotes(doc,s.subject,s.url);
     if(!rows.length)throw Error('Sin apuntes reconocidos');
     return {rows};
   }catch{return {rows:[],error:s.subject.name};}
 })).then(all=>({rows:all.flatMap(x=>x.rows),errors:all.filter(x=>x.error).map(x=>x.error)}));
 return indexPromise;
}
const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a;};
const makeButton=(cls,txt)=>{const b=el('button',cls,txt);b.type='button';return b;};
const svgNS='http://www.w3.org/2000/svg';
function magnifier(){const s=document.createElementNS(svgNS,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width','19');s.setAttribute('height','19');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','2');s.setAttribute('aria-hidden','true');const c=document.createElementNS(svgNS,'circle');c.setAttribute('cx','10.5');c.setAttribute('cy','10.5');c.setAttribute('r','6.5');const p=document.createElementNS(svgNS,'path');p.setAttribute('d','m16 16 5 5');p.setAttribute('stroke-linecap','round');s.append(c,p);return s;}
const dialog=el('dialog','study-search-dialog');dialog.id='study-search-dialog';dialog.setAttribute('aria-labelledby','study-search-title');
const header=el('div','study-search-header');const title=el('h2','','Buscar en los apuntes');title.id='study-search-title';const close=makeButton('study-search-close','×');close.setAttribute('aria-label','Cerrar buscador');header.append(title,close);
const form=el('form','study-search-form');form.setAttribute('role','search');const label=el('label','study-search-label','Escribe una palabra clave o una duda');label.htmlFor='study-search-input';
const inputRow=el('div','study-search-inputrow');const input=el('input','study-search-input');input.id='study-search-input';input.type='search';input.autocomplete='off';input.placeholder='Ej.: ¿Qué es la hominización?';input.maxLength=220;input.setAttribute('enterkeyhint','search');const submit=el('button','study-search-submit','Buscar');submit.type='submit';inputRow.append(input,submit);
const subjectLabel=el('label','study-search-label','Asignatura');subjectLabel.htmlFor='study-search-subject';const select=el('select','study-search-select');select.id='study-search-subject';for(const s of [{id:'all',name:'Todas las asignaturas'},...cfg.subjects]){const o=el('option','',s.name);o.value=s.id;select.append(o);}
form.append(label,inputRow,subjectLabel,select);
const help=el('p','study-search-help','Busca en los apuntes reales, incluso en los temas desplegables. Escribe una duda completa o términos clave. No genera respuestas nuevas.');
const suggestions=el('div','study-search-suggestions');for(const q of ['Coste marginal','Hominización','Perífrasis verbales','Revoluciones de 1848','Future perfect','Metáfora']){const b=makeButton('study-search-chip',q);b.onclick=()=>{input.value=q;select.value='all';run();};suggestions.append(b);}
const status=el('p','study-search-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');const results=el('div','study-search-results');dialog.append(header,form,help,suggestions,status,results);document.body.append(dialog);
let opener=null,seq=0,timer;
function open(b){opener=b||document.activeElement;if(!dialog.open){dialog.showModal();}input.focus();loadIndex();}
function closeDialog(){if(dialog.open)dialog.close();}
close.onclick=closeDialog;dialog.addEventListener('close',()=>{if(opener?.isConnected)opener.focus();});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();}});
function control(mobile){const b=makeButton('study-search-trigger'+(mobile?' study-search-trigger-mobile':''),'');b.setAttribute('aria-label','Buscar en todos los apuntes');b.setAttribute('aria-haspopup','dialog');b.append(magnifier());if(!mobile)b.append(el('span','','Buscar en apuntes'));b.onclick=()=>open(b);return b;}
const desktop=control(false);const home=nav.querySelector('.study-home-link');home?home.after(desktop):nav.prepend(desktop);
const mobile=document.querySelector('.study-mobile');if(mobile){const b=control(true);const home=mobile.querySelector('.study-mobile-home');home?home.before(b):mobile.append(b);}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();}});
function excerpt(row,query){
 const text=row.text;if(text.length<=520)return text;
 const queryWords=tokens(query);let best=0,bestCount=-1;const chunks=text.match(/[^.!?]+[.!?]?/g)||[text];let offset=0;
 for(const chunk of chunks){const set=terms(chunk);const count=queryWords.filter(x=>set.has(x)).length;if(count>bestCount){bestCount=count;best=offset;}offset+=chunk.length;}
 let start=Math.max(0,best-65);if(start>0){const next=text.indexOf(' ',start);if(next>=0&&next<start+25)start=next+1;}
 let end=Math.min(text.length,start+520);if(end<text.length){const prev=text.lastIndexOf(' ',end);if(prev>start+450)end=prev;}
 return (start?'… ':'')+text.slice(start,end).trim()+(end<text.length?' …':'');
}
async function run(){
 const stamp=++seq,query=input.value.trim(),filter=select.value;
 results.replaceChildren();if(query.length<2){status.textContent=query?'Escribe al menos dos caracteres.':'';return;}
 status.textContent='Buscando en los apuntes…';
 const data=await loadIndex();if(stamp!==seq)return;
 const ranked=data.rows.filter(r=>filter==='all'||r.subjectId===filter).map(r=>({r,s:score(r,query)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s);
 const per=new Map(),shown=[];
 for(const x of ranked){const k=x.r.subjectId+'|'+x.r.title.split(' · ')[0];const count=per.get(k)||0;if(count>=3)continue;per.set(k,count+1);shown.push(x.r);if(shown.length===12)break;}
 status.textContent=(shown.length?'Mostrando '+shown.length+' coincidencias en los apuntes.':'No se han encontrado coincidencias suficientemente relevantes. Prueba con palabras más concretas.')+(data.errors.length?' No se pudieron consultar: '+data.errors.join(', ')+'. Cierra y vuelve a abrir la página para reintentar.':'');
 for(const r of shown){
   const a=el('a','study-search-result');a.href=r.url;a.append(el('span','study-search-subject',r.subject),el('strong','study-search-result-title',r.title),el('span','study-search-excerpt',excerpt(r,query)),el('span','study-search-open','Ir al apartado ↗'));a.addEventListener('click',()=>closeDialog());results.append(a);
 }
}
form.addEventListener('submit',e=>{e.preventDefault();clearTimeout(timer);run();});input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(run,180);});select.addEventListener('change',()=>{clearTimeout(timer);run();});
function reveal(){
 const id=decodeURIComponent(location.hash.slice(1));if(!id.startsWith('study-hit-'))return;
 const target=document.getElementById(id);if(!target)return;
 document.querySelectorAll('.study-search-highlight').forEach(n=>n.classList.remove('study-search-highlight'));
 for(let p=target;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
 target.classList.add('study-search-highlight');
 requestAnimationFrame(()=>requestAnimationFrame(()=>target.scrollIntoView({block:'center',behavior:'auto'})));
}
window.addEventListener('hashchange',reveal);reveal();
})();
