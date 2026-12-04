'use strict';
// German CC BY-SA source content stays independent of the trainer's graded objectives.
const zumPath='https://unterrichten.zum.de/wiki/Altes_%C3%84gypten';
const zumLabel=()=>tr('Spiele zum Alten Ägypten','Ancient Egypt games','Jogos do Antigo Egito');
const gameNames={
 gaps:tr('Lückentext','Fill the gaps','Preencher espaços'),choice:tr('Quiz','Quiz','Questionário'),
 scramble:tr('Schüttelwörter','Word scramble','Palavras baralhadas'),
 pairs:tr('Paare finden','Find pairs','Encontrar pares'),crossword:tr('Kreuzworträtsel','Crossword','Palavras cruzadas')
};

function egyptGames(){
 const completed=zumExercises.filter(({n,k})=>db.extra.zum?.[zumKey(n,k)]).length;
 const games=[['gaps','file-text'],['pairs','layers'],['scramble','shuffle'],['crossword','list-checks'],['choice','circle-help']];
 const shortcuts=games.map(([kind,symbol])=>{
  const choices=zumExercises.filter(({ex})=>ex.kind===kind);
  const remaining=choices.find(({n,k})=>!db.extra.zum?.[zumKey(n,k)]);
  const {n,k}=remaining||choices[0];
  return link('zum/'+n+'/'+k,`${icon(remaining?symbol:'circle-check')}<span>${gameNames[kind]}</span>`,'game-link');
 }).join('');
 return `<section class="egypt-games" aria-labelledby="games-title">
  <div class="games-title">
   <img src="assets/topic-G.svg" alt="">
   <div><h2 id="games-title">${zumLabel()}</h2>
    <div class="games-progress">${meter(completed,zumExercises.length)}
    <span>${completed} / ${zumExercises.length} ${tr('geschafft','completed','concluídos')}</span></div>
   </div>
  </div>
  <div class="game-links">${shortcuts}
   ${link('zum',tr('Alle 15 Spiele','All 15 games','Os 15 jogos')+icon('chevron-right'),'game-link primary')}
  </div>
 </section>`;
}
const zumLink=(url,title)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`;
const zumKey=(n,k)=>n+'-'+k;
const zumExercises=zumStations.flatMap((s,i)=>s.exercises.map((ex,j)=>({s,ex,n:i+1,k:j+1})));

function zumPage(station,number){
 const current=zumExercises.find(x=>String(x.n)===station && String(x.k)===number);
 if(current)return zumExercise(current);
 const complete=zumExercises.filter(x=>db.extra.zum?.[zumKey(x.n,x.k)]).length;
 return `<div class="narrow zum">${link('ueben',tr('Alle Übungen','All activities','Todos os exercícios'),'back')}
 <h1>${zumLabel()}</h1>
 <div class="row"><strong>${tr('Spiele auf Deutsch','Games in German','Jogos em alemão')}</strong>
 <span>${complete} / ${zumExercises.length} ✓</span></div>
 <p>${tr('Für die Arbeit helfen dir besonders die ersten vier Stationen.', 'Focus on the first four stations for your test.', 'Para o teste, concentra-te nas primeiras quatro estações.')}</p>
 ${zumStations.map((s,i)=>`<section class="box zum-group">
 <h2 lang="de">${i+1}. ${esc(s.title)}</h2>
 ${s.exercises.map((ex,j)=>link('zum/'+(i+1)+'/'+(j+1),`<span lang="de">${esc(ex.title)}</span><small>${gameNames[ex.kind]} ${db.extra.zum?.[zumKey(i+1,j+1)]?'✓':'→'}</small>`,'item')).join('')}
 </section>`).join('')}
 <p>${zumLink(zumPath+'/Arbeitsprotokoll',tr('Arbeitsprotokoll zum Ausdrucken','Printable record sheet','Ficha de registo para imprimir'))}</p>
 ${zumCredits()}</div>`;
}

function zumCredits(){
 return `<details><summary>${tr('Originale und Lizenzen','Sources and licences','Fontes e licenças')}</summary>
 <p>${zumLink(zumPath,'Altes Ägypten')} · ZUM-Unterrichten · Matthias Scharwies, Herr Müller ·
 ${zumLink('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}</p>
 <p>${tr('Aufgabentexte im Original. Bedienung, Rückmeldungen und Hinweise wurden angepasst.', 'Original German tasks with adapted controls, feedback and notes.', 'Enunciados originais em alemão. Adaptámos os controlos, os comentários e as notas.')}</p>
 <ol>${zumStations.map(s=>`<li>${zumLink('https://unterrichten.zum.de/index.php?oldid='+s.revision,esc(s.title))} · ${s.authors.join(', ')}</li>`).join('')}</ol>
 <a href="assets/zum/CREDITS.txt" target="_blank" rel="noopener">${tr('Bildnachweise','Image credits','Créditos das imagens')}</a></details>`;
}

function zumExercise(current){
 const {s,n,k,ex}=current;
 const noteKey='zum-'+n;
 const draft=db.draft[noteKey]||'';
 const extra=tr('Auftrag und Material','Task and materials','Tarefa e materiais');
 const next=zumExercises[zumExercises.indexOf(current)+1];
 const help={
  '4-1':'Im Original steht „Papryos“. Richtig ist „Papyrus“. Hieroglyphen können auch Laute bezeichnen.',
  '5-3':'Bei der ersten Frage zählt eine gute Seele. Ein zu schweres Herz wäre kein gutes Zeichen. Der ursprüngliche Lösungsschlüssel ist hier widersprüchlich.',
  '6-2':'Die Angaben zu Bauzeit und Arbeiterzahl sind Schätzungen. Du musst sie für die Arbeit nicht auswendig lernen.',
  '7-2':'Hier geht es um die Zuordnungen aus dem Original. Die genauen Bauzahlen sind für die Arbeit nicht wichtig.'
 }[zumKey(n,k)];
 return `<div class="narrow zum">${link('zum',zumLabel(),'back')}
 <div class="tag" lang="de">${n}. ${s.title} · ${k}/${s.exercises.length}</div>
 <h1 lang="de">${esc(ex.title)}</h1>
 <details class="zum-task"><summary>${extra}</summary>
 <ol lang="de">${s.tasks.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>
 <p>${zumLink(s.url,tr('Original mit Material öffnen','Open original with materials','Abrir o original com os materiais'))}</p>
 <label for="zum-notes">${tr('Deine Notizen','Your notes','As tuas notas')}</label>
 <textarea id="zum-notes" data-key="${noteKey}">${esc(draft)}</textarea></details>
 <section class="panel">
 ${n===5&&k===1?'<a href="assets/zum/5-0.jpg" target="_blank" rel="noopener"><img class="zum-scene" src="assets/zum/5-0.jpg" lang="de" alt="Totengericht des Hunefer"></a>':''}
 ${ex.kind==='crossword'?`<p>${tr('Wähle einen Hinweis und tippe das Wort direkt ins Gitter.','Choose a clue and type directly in the grid.','Escolhe uma pista e escreve a palavra na grelha.')}</p>`:
 ex.instruction?`<p lang="de">${esc(ex.instruction)}</p>`:''}
 ${help?`<p class="note warm" lang="de"><b>Lerntipp</b> · ${help}</p>`:''}
 <div id="zum-game"></div><div id="zum-result" role="status"></div>
 <div class="inline gap">${btn(tr('Neu starten','Restart','Recomeçar'),'render()')}
 ${next?link('zum/'+next.n+'/'+next.k,tr('Weiter','Next','Seguinte')+' →','plain'):link('zum',zumLabel(),'plain')}</div>
 </section>${zumCredits()}</div>`;
}

function mountZum(n,k){
 const root=document.getElementById('zum-game');
 if(!root)return;
 const {ex}=zumExercises.find(item=>item.n===Number(n)&&item.k===Number(k));
 const notes=document.getElementById('zum-notes');
 notes.oninput=()=>{db.draft[notes.dataset.key]=notes.value;save()};
 const result=document.getElementById('zum-result');
 function finish(){
  db.extra.zum??={};db.extra.zum[zumKey(n,k)]=true;save();
  result.innerHTML=`<p class="note">✓ ${tr('Geschafft!','Well done!','Conseguiste!')}</p>`;
 }
 if(ex.rows){
  root.zumImageDescriptions={
   '4-1.jpg':'Braunes Blatt mit engen Schriftzeilen','4-2.jpg':'Dünne, helle Tierhaut',
   '4-3.jpg':'Eingemeißelte Zeichen','4-4.png':'Eine Göttin markiert einen langen Stab',
   '4-5.jpg':'Schmale Stäbe mit zugespitzten Enden',
   '5-1.jpg':'Gott mit schwarzem Schakalkopf','5-2.png':'Frau mit Thronzeichen auf dem Kopf',
   '5-3.png':'Frau mit Kuhhörnern und Sonnenscheibe','5-4.png':'Mumiengestalt mit Krone und Herrscherstäben',
   '5-5.png':'Falkenkopf mit Sonnenscheibe','5-6.png':'Mischwesen mit Krokodilkopf',
   '5-7.png':'Gott mit langem, gebogenem Vogelschnabel'
  };
  return zumGame(root,ex.kind,ex.rows,finish);
 }
 const control=tr('Prüfen','Check','Verificar');
 const label=tr('Lücke','Gap','Espaço');
 const choice=ex.kind==='choice',scramble=ex.kind==='scramble';
 const answers=(ex.answers||[]).map(word=>word==='Papryos'?'Papyrus':word);
 let index=0;
 function gaps(line){
  return esc(line).replace(/\{\}/g,()=>{
   const word=answers[index++];
   const name=`aria-label="${label} ${index}" data-index="${index-1}"`;
   if(scramble){
    let hint=shuffleSessionItems([...word]).join('');
    if(hint===word)hint=word.slice(1)+word[0];
    return `<label class="zum-word"><b>${esc(hint)}</b> <input ${name} size="${word.length+1}" autocomplete="off" spellcheck="false"></label>`;
   }
   return `<span class="zum-slot" ${name}></span>`;
  });
 }
 function question(q,i){
  return `<fieldset><legend>${esc(q.question)}</legend>${q.options.map((o,j)=>
   `<label><input type="${n==='5'?'checkbox':'radio'}" name="q${i}" value="${j}">${esc(o)}</label>`).join('')}</fieldset>`;
 }
 const bank=ex.kind==='gaps'?'<div class="zum-bank"></div>':'';
 const body=choice?ex.questions.map(question).join(''):ex.table?
  `<div class="zum-table">${ex.table.map(([a,b])=>`<div><b>${esc(a)}</b><div>${gaps(b)}</div></div>`).join('')}</div>`:
  ex.paragraphs.map(line=>`<p>${gaps(line)}</p>`).join('');
 root.innerHTML=`<form><div class="zum-body" lang="de">${bank}${body}</div>
 <button class="primary gap" type="submit">${control}</button></form>`;
 if(ex.kind==='gaps')mountWordDrag(root,answers);
 root.oninput=e=>{e.target.closest('fieldset,[data-index]')?.removeAttribute('aria-invalid');result.textContent=''};
 root.querySelector('form').onsubmit=event=>{
  event.preventDefault();
  const fields=[...root.querySelectorAll(choice?'fieldset':'[data-index]')];
  let count=0;
  fields.forEach((field,i)=>{
   let ok;
   if(choice){
    // The first judgement question contradicts the preceding text on ZUM.
    const correct=n==='5'&&i===0?[1]:ex.questions[i].correct;
    ok=[...field.querySelectorAll(':checked')].map(x=>Number(x.value)).join()===correct.join();
   }else{
    ok=field.value.trim().toLowerCase()===answers[i].toLowerCase();
   }
   field.setAttribute('aria-invalid',String(!ok));
   if(ok)count++;
  });
  if(count===fields.length)finish();
  else result.innerHTML=`<p class="note warm">${count} / ${fields.length} · ${tr('Prüfe die markierten Stellen.','Check the highlighted answers.','Revê as respostas assinaladas.')}</p>`;
  if(scramble){
   const items=fields.map((field,i)=>`<li><span>${esc(field.previousElementSibling.textContent)} →</span>
    <b>${esc(answers[i])}</b> ${field.getAttribute('aria-invalid')==='false'?'✓':''}</li>`).join('');
   result.insertAdjacentHTML('beforeend',`<h3>${tr('Lösungen','Solutions','Soluções')}</h3><ol class="zum-solutions" lang="de">${items}</ol>`);
   result.scrollIntoView({block:'nearest'});
  }
 };
}

