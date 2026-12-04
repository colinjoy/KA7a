'use strict';
const main=document.querySelector('main'), modal=document.querySelector('dialog');
const topics=[...abc,...egypt], modules=[...topics,...methods], bibliography=[...sources,...abcSources,...egyptSources].map(source => ({...source,...window.references?.[source.id]}));
const all=modules.flatMap(m=>m.sections.map((s,i)=>({...s,id:m.id+(i+1),m,i})));
const objective=id=>all.find(s=>s.id===id);
const key='geschichte7a-v1';
let db={facts:{},written:{},cards:{},draft:{},extra:{},results:{}};
let volatile=false;
try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'))}catch{volatile=true}
function save(){
  try{localStorage.setItem(key,JSON.stringify(db))}catch{volatile=true}
  if(volatile&&!document.getElementById('memory')) document.querySelector('header').insertAdjacentHTML('afterend','<p id="memory" class="wrap note warm">' + tr("Der Browser blockiert das Speichern. Dein Stand gilt nur für diese Sitzung.", "This browser blocks saving. Progress lasts only for this session.", "O navegador bloqueia a gravação. O teu progresso só fica guardado nesta sessão.") + '</p>');
}
save();
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const iconAliases = {
  book: 'book-open', pen: 'dumbbell', repeat: 'rotate-ccw', exam: 'clipboard-check',
  chart: 'chart-no-axes-column', clock: 'clock-3', play: 'circle-play'
};
const customPaths = {
  search: 'M18 10A8 8 0 1 1 2 10a8 8 0 1 1 16 0M16 16l6 6',
  map: 'M2 5 9 2l7 3 6-3v17l-6 3-7-3-7 3ZM9 2v17m7-14v17',
  history: 'M2 20 10 5l8 15H2Zm8-15 2 15m3-6 3-5 5 11h-5M18 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z'
};
function icon(name) {
  const svg = icons[iconAliases[name] || name];
  if (svg) return svg.replace('class="lucide ', 'class="ico lucide ');
  return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${customPaths[name]}"/></svg>`;
}
const link=(route,t,c='')=>`<a href="#${route}" class="${c}">${c==='back'?icon('chevron-left'):''}${t}</a>`;
const btn=(t,action,c='')=>`<button class="${c}" onclick="${esc(action)}">${t}</button>`;
const intro=(k,t,l='')=>`<div class="intro"><span class="tag">${k}</span><h1>${t}</h1>${l?`<p class="lead">${l}</p>`:''}</div>`;
const heading=(t,right='')=>`<div class="row heading"><h2>${t}</h2>${right}</div>`;
const assets={'inscription.jpg':'MET1','portrait.jpg':'MET1','hat.jpg':'MET1','granary.jpg':'MET2','letter.jpg':'MET3','fields.jpg':'MET4','harvest.jpg':'MET5','clock.jpg':'UHR','knee.jpg':'KNEE','first-flight.jpg':'LOC1'};
const imageCaptions={
 'hat.jpg':tr("Sitzstatue der Hatschepsut", "Seated statue of Hatshepsut", "Estátua de Hatchepsut sentada"),
 'portrait.jpg':tr("Oberkörper der Sitzstatue", "Upper body of the seated statue", "Tronco da estátua sentada"),
 'inscription.jpg':tr("Hieroglyphen am Thron der Hatschepsut", "Hieroglyphs on Hatshepsut’s throne", "Hieróglifos no trono de Hatchepsut"),
 'knee.jpg':tr("Kniestatue der Hatschepsut", "Kneeling statue of Hatshepsut", "Estátua de Hatchepsut ajoelhada"),
 'granary.jpg':tr("Altägyptisches Kornspeichermodell", "Ancient Egyptian model of a granary", "Maquete de um celeiro do Antigo Egito"),
 'letter.jpg':tr("Heqanachts Brief auf Papyrus", "Heqanakht’s letter on papyrus", "Carta de Heqanacht em papiro"),
 'fields.jpg':tr("Feldarbeit. Kopie einer Grabmalerei", "Work in the fields. Copy of a tomb painting", "Trabalho no campo. Cópia de uma pintura tumular"),
 'harvest.jpg':tr("Ernte. Kopie einer Grabmalerei", "Harvest. Copy of a tomb painting", "Colheita. Cópia de uma pintura tumular"),
 'clock.jpg':tr("Tischuhr aus dem 17. Jahrhundert", "17th-century table clock", "Relógio de mesa do século XVII"),
 'first-flight.jpg':tr("Foto vom Flug der Brüder Wright, 1903", "Photo of the Wright brothers’ flight, 1903", "Fotografia do voo dos irmãos Wright, 1903"),
 'giza.svg':tr("Königliche Grabanlage in Gizeh (Skizze)", "Royal tomb complex at Giza (diagram)", "Complexo funerário real em Gizé (esquema)"),
 'chain.svg':tr("Folgen einer schwachen Nilflut", "Effects of a low Nile flood", "Consequências de uma cheia fraca do Nilo"),
 'time.svg':tr("Europäische Epochen", "Periods of European history", "Épocas da história europeia"),
 'pyramid.svg':tr("Gesellschaftspyramide im Alten Ägypten", "Social pyramid in ancient Egypt", "Pirâmide social do Antigo Egito"),
 'cycle.svg':tr("Das landwirtschaftliche Jahr am Nil", "The farming year on the Nile", "O ano agrícola no Nilo"),
 'map.svg':tr("Karte des Niltals (Skizze)", "Map of the Nile Valley (sketch)", "Mapa do vale do Nilo (esboço)")
};
function figure(file){
 if(!file)return '';
 const title=esc(imageCaptions[file]);
 return `<figure><button onclick="zoom('${file}')" aria-label="${title}${tr(" vergrößern", " · enlarge", " · ampliar")}"><img src="${imagePath(file)}" alt="${title}"></button><figcaption>${title}</figcaption></figure>`;
}
function showModal(html){modal.querySelector('div').innerHTML=html;modal.showModal()}
modal.querySelector('button').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target.closest('a'))modal.close()});
function zoom(file){
 const title=esc(imageCaptions[file]);
 showModal(`<img src="${imagePath(file)}" alt="${title}"><p>${title}</p><a href="${imagePath(file)}" target="_blank" rel="noopener">${tr("Bild in Originalgröße öffnen", "Open full-size image", "Abrir imagem no tamanho original")}</a>`);
}
function meter(n,total){return `<div class="line" aria-hidden="true"><i style="width:${100*n/total}%"></i></div>`}
const done=s=>db.facts[s.id]===true&&db.written[s.id]?.ok;
const moduleItems=m=>all.filter(s=>s.m===m);
const short=[tr("Historische Quellen", "Historical sources", "Fontes históricas"),tr("Zeitrechnung & Epochen", "Dates and periods", "Datas e épocas"),tr("Historische Perspektiven", "Points of view", "Perspetivas históricas"),tr("Der Nil als Lebensgrundlage", "Life on the Nile", "A vida no Nilo"),tr("Die ägyptische Schrift", "Egyptian writing", "A escrita egípcia"),tr("Die ägyptische Gesellschaft", "Egyptian society", "A sociedade egípcia"),tr("Pharao und Pharaonin", "Who ruled Egypt?", "Quem governava o Egito?"),tr("Schaubildanalyse", "Reading diagrams", "Ler esquemas"),tr("Textanalyse mit Überschriften", "Headings for a text", "Títulos para um texto"),tr("Operatoren & Antworten", "Task words and answers", "Instruções e respostas")];
const navItems = [
  ['start', tr('Übersicht','Overview','Início'), 'house'],
  ['lernen', tr('Lernen','Learn','Aprender'), 'book'],
  ['ueben', tr('Üben','Practice','Praticar'), 'pen'],
  ['pruefung', tr('Prüfung','Tests','Testes'), 'exam'],
  ['mediathek', tr('Mediathek','Videos','Vídeos'), 'play'],
  ['material', tr('Material','Materials','Material'), 'files']
];
const files=[['Lernheft',tr("Lernheft mit Quellen und Beispielen", "Study guide with sources and examples", "Guia de estudo com fontes e exemplos")],['Aufgaben',tr("Arbeitsblätter", "Worksheets", "Fichas de trabalho")],['Loesungen',tr("Lösungen der Arbeitsblätter", "Worksheet answers", "Soluções das fichas")],['Probe-1',tr("Probe 1 · Vom Nil zum Kornspeicher", "Practice test 1 · From the Nile to the granary", "Teste 1 · Do Nilo ao celeiro")],['Erwartung-1',tr("Erwartungshorizont 1", "Marking guide 1", "Critérios de correção 1")],['Probe-2',tr("Probe 2 · Herrschaft und Organisation", "Practice test 2 · Power and organisation", "Teste 2 · Poder e organização")],['Erwartung-2',tr("Erwartungshorizont 2", "Marking guide 2", "Critérios de correção 2")]];
function downloads(){return files.map(([f,t])=>`<a class="item" href="output/pdf/${f}.pdf" download>${icon('file-text')}${t}<span class="nowrap">PDF ${icon('download')}</span></a>`).join('')}
function operatorsTable(){return `<details><summary>${tr("Operatorenblatt der Klassenarbeit", "Task words on the test", "Verbos usados no teste")}</summary>${operators.map(([n,d])=>`<p><strong>${n}</strong> · ${d}</p>`).join('')}</details>`}
const routeParts=()=>location.hash.slice(1).split('/');
function go(route){if(location.hash==='#'+route)render();else location.hash=route}
window.addEventListener('hashchange',()=>render());
let timer;
function render(){
 clearInterval(timer);
 const [raw,arg,mode]=routeParts(),r=raw||'start';
 const active=({
   lektion:'lernen', methoden:'lernen', karten:'lernen',
   zum:'ueben', aufgabe:'ueben', labor:'ueben', zeit:'ueben', nil:'ueben', berufe:'ueben', schreiben:'ueben',
   test:'pruefung', ergebnis:'pruefung', druck:'material', quellen:'material'
 })[r] || r;
 document.querySelector('nav').innerHTML=navItems.map(([id,t,k])=>link(id,icon(k)+t,id===active?'on':'')).join('');
 document.querySelector('nav .on')?.setAttribute('aria-current','page');
 const topic = modules.some(m => m.id === arg);
 const page = ({
   start:home, zum:zumPage, lernen:learnPage, lektion:lesson, methoden:methodPage,
   ueben:arg ? practiceRound : practice, schreiben:writingPage, aufgabe:writePage,
   wiederholen:review, fortschritt:review, karten:topic ? topicCards : cards,
   plan:plan, pruefung:examsPage, test:exam, ergebnis:result,
   material:printPage, mediathek:mediaPage, druck:printPage, quellen:sourcePage
 })[r];
 main.innerHTML=page?page(arg,mode):['labor','zeit','nil','berufe'].includes(r)?discover(r,arg):home();
 main.dataset.page = r;
 if(r==='zum')mountZum(arg,mode);
 updatePlanProgress();
 const examTitle = document.querySelector('.brand').textContent;
 const sectionTitle = main.querySelector('h1')?.innerText;
 document.title = r === 'start' || !sectionTitle ? examTitle : sectionTitle + ' · ' + examTitle;
 main.focus({preventScroll:true});window.scrollTo(0,0);
 if(r==='quellen'&&arg)document.getElementById('src-'+arg)?.scrollIntoView();
}
function sourcePage(arg){
 return `<div class="narrow">${link('material',tr('Material','Materials','Material'),'back')}${intro(tr("Nachschlagen", "Reference", "Consulta"),tr("Quellen & Bildnachweise", "Sources and image credits", "Fontes e créditos das imagens"),tr("Die Lerntexte haben wir selbst geschrieben. Hier kannst du Originale, Fotos und Kopien prüfen. Für die Museumskataloge brauchst du Internet.", "We wrote the lessons. Here you can check the original sources, photos and copies. Museum links need internet access.", "Escrevemos as lições. Aqui podes consultar as fontes originais, as fotografias e as cópias. As ligações aos museus precisam de internet."))}
 <div class="note">${tr('Die Zeichnungen auf den Themenkarten und die Schaubilder sind Lernhilfen. Die Originale und ihre Herkunft findest du hier.', 'The drawings on topic cards and the diagrams are study aids. Find the originals and their origins below.', 'As ilustrações dos temas e os esquemas ajudam-te a estudar. Aqui encontras os originais e a sua origem.')}</div>
 <div class="stack">${bibliography.map(s=>{
 const f=Object.keys(assets).filter(a=>assets[a]===s.id);
 return `<article class="box source ${s.id===arg?'tint':''}" id="src-${s.id}"><span class="tag">${s.id}</span><h3>${s.title}</h3><p>${s.note}</p>${f.map(figure).join('')}<a href="${esc(s.url)}" target="_blank" rel="noopener">${tr("Originaleintrag öffnen", "Open original record", "Abrir registo original")}</a></article>`}).join('')}</div></div>`
}
