'use strict';
const isDue=s=>!db.cards[s.id]||db.cards[s.id].due<=Date.now();
const weak=s=>db.facts[s.id]===false||db.written[s.id]?.ok===false||db.cards[s.id]?.level===0;
function review(){
 const factSet=all.filter(s=>topics.includes(s.m)),methodSet=all.filter(s=>methods.includes(s.m));
 const stats=[[tr("Faktenwissen", "Facts", "Conhecimento dos factos"),factSet.filter(s=>db.facts[s.id]).length,factSet.length,tr("Richtige Quizantworten", "Correct quiz answers", "Respostas certas no questionário")],[tr("Frei erklären", "Explain in your own words", "Explicar por palavras tuas"),factSet.filter(s=>db.written[s.id]?.ok).length,factSet.length,tr("Antworten, die alle Kriterien erfüllen", "Answers that meet every criterion", "Respostas que cumprem todos os critérios")],[tr("Methoden", "Skills", "Métodos"),methodSet.filter(s=>db.written[s.id]?.ok).length,methodSet.length,tr("Schreibaufgaben ohne Hilfe", "Writing tasks completed unaided", "Tarefas escritas sem ajuda")]];
 const todo=all.filter(weak);
 const due=all.filter(isDue).length;
 return intro(tr("Wiederholen", "Review", "Rever"),tr("Dein Lernfortschritt", "Your progress", "O teu progresso"),tr("Ein Ziel ist geschafft, wenn dein Wissenscheck stimmt und deine eigene Antwort alle Kriterien erfüllt.", "You complete a goal when you get the quiz right and your written answer meets every criterion.", "Concluis um objetivo quando acertas na pergunta e a tua resposta escrita cumpre todos os critérios."))+
 `<div class="grid">${stats.map(([t,n,max,l])=>`<div class="box"><h3>${t}</h3><p><b>${n} / ${max}</b> · ${l}</p>${meter(n,max)}</div>`).join('')}</div>
 ${heading(tr("Deine Karteikarten", "Your flashcards", "Os teus cartões de estudo"))}<div class="box row"><div><h3>${due ? due+' '+tr('Karten zum Üben','cards to practise','cartões para praticar') : tr('Keine Karten fällig','No cards due','Sem cartões pendentes')}</h3></div>
 <div class="inline">${due ? link('karten/faellig',tr("Karten starten", "Start flashcards", "Começar os cartões"),'btn primary') : ''}${due === all.length ? '' : link('karten/alle',tr("Alle üben", "Practise all", "Praticar todos"),due ? 'btn' : 'btn primary')}</div></div>
 <div class="narrow">${heading(tr("Gezielt nacharbeiten", "What to practise next", "O que praticar a seguir"))}
 ${todo.length ? link('ueben/review',icon('repeat')+tr('Fehler üben','Review mistakes','Rever erros'),'btn primary') : ''}
 ${todo.length?todo.map(s=>link((db.facts[s.id]===false?'lektion/':db.written[s.id]?.ok===false?'aufgabe/':'karten/')+s.id,`${s.title}<small>${db.facts[s.id]===false?tr("Wissen prüfen", "Check the facts", "Verificar o que sabes"):db.written[s.id]?.ok===false?tr("Antwort verbessern", "Improve your answer", "Melhorar a resposta"):tr("Erneut abrufen", "Recall again", "Tentar lembrar de novo")}</small>`,'item')).join(''):'<p>'+tr('Bisher ist keine Antwort als unsicher markiert. Du kannst offene Ziele üben.', 'You haven’t marked any answers as uncertain. You can still practise unfinished goals.', 'Ainda não assinalaste respostas incertas. Podes praticar os objetivos por concluir.')+'</p>'}
 ${heading(tr("Bist du bereit?", "Are you ready?", "Estás preparado?"))}<div class="note">${all.filter(done).length}${tr(` von ${all.length} Lernzielen geschafft.`, ` of ${all.length} goals completed.`, ` de ${all.length} objetivos concluídos.`)} ${all.some(s=>!done(s))?tr("Wähle unten ein offenes Ziel.", "Pick an unfinished goal below.", "Escolhe abaixo um objetivo por concluir."):tr("Übe mit neuem Material.", "Try a new source.", "Experimenta com uma fonte nova.")}</div>
 ${exams.map((e,i)=>link(db.results[i]?'ergebnis/'+i:'pruefung',`${e.title}<small>${scoreLabel(i)}</small>`,'item')).join('')}
 ${discoveryReview()}${heading(tr("Stand je Lernziel", "Progress by goal", "Progresso por objetivo"))}${modules.map(m=>`<details><summary>${m.id} · ${m.title} (${moduleItems(m).filter(done).length}/${m.sections.length})${meter(moduleItems(m).filter(done).length,m.sections.length)}</summary>${moduleItems(m).map(s=>`<div class="box gap">${s.id} · ${s.title}<div class="inline gap">${link('lektion/'+s.id,tr("Wissen · ", "Facts · ", "Factos · ")+(db.facts[s.id]===undefined?tr("offen", "To do", "Por fazer"):db.facts[s.id]?tr("richtig", "Correct", "Certo"):tr("üben", "Practise", "Praticar")),'chip')}${link('aufgabe/'+s.id,tr("Schreiben · ", "Writing · ", "Escrita · ")+(db.written[s.id]?db.written[s.id].n+'/'+db.written[s.id].max:tr("offen", "To do", "Por fazer")),'chip')}${link('karten/'+s.id,tr("Karte", "Flashcard", "Cartão"),'chip')}</div></div>`).join('')}</details>`).join('')}
 </div>`
}
let deck=[],size;
function cards(filter){
 deck=all.filter(s=>filter==='alle'||filter==='faellig'&&isDue(s)||filter===s.id).sort((a,b)=>Number(weak(b))-Number(weak(a))||(db.cards[a.id]?.due||0)-(db.cards[b.id]?.due||0));
 size=deck.length;return cardBody()
}
function cardBody(){
 const s=deck[0];
 return `<div class="narrow">${link('wiederholen',tr("Zum Lernstand", "Back to progress", "Voltar ao progresso"),'back')}${s?`<div class="panel"><p class="tag">${tr(`Karte ${size-deck.length+1}`, `Flashcard ${size-deck.length+1}`, `Cartão ${size-deck.length+1}`)} / ${size} · ${s.id}</p><h2>${s.question}</h2>${material(s)}
 <p>${tr("Antworte zuerst laut oder auf Papier.", "Answer aloud or on paper first.", "Responde primeiro em voz alta ou no papel.")}</p>${btn(tr("Antwort aufdecken", "Show answer", "Mostrar resposta"),"this.hidden=true;document.getElementById('flip').hidden=false",'primary')}
 <div id="flip" hidden><div class="note">${s.model}</div><div class="inline">${btn(tr("Noch unsicher", "Still unsure", "Ainda tenho dúvidas"),'recall(false)')}${btn(tr("Sicher gewusst", "Got it right", "Acertei com confiança"),'recall(true)','primary')}</div></div></div>`:`<h1>${size?tr("Runde beendet", "Round complete", "Ronda concluída"):tr("Keine Karten fällig", "No cards due", "Sem cartões pendentes")}</h1><p>${size?tr("Die nächsten Wiederholungen sind geplant.", "Your next reviews are scheduled.", "As próximas revisões ficaram marcadas."):tr("Du kannst alle Karten durchgehen.", "You can go through all the cards.", "Podes rever todos os cartões.")}</p>${link('karten/alle',tr("Alle Karten üben", "Practise all cards", "Praticar todos os cartões"),'btn primary')}`}</div>`
}
function recall(ok){
 const {id}=deck.shift(),level=ok?Math.min(4,(db.cards[id]?.level||0)+1):0;
 db.cards[id]={level,due:Date.now()+(level?[0,1,3,7,14][level]*86400000:600000)};save();
 main.innerHTML=cardBody();main.focus();scrollTo(0,0)
}
// The titles also identify checked days in earlier saved plans.
const planDays = [
  {
    title: 'Quellen lesen',
    label: tr("Quellen lesen", "Read sources", "Ler fontes"),
    task: tr("Nenne drei Quellenarten mit je einem Beispiel. Erkläre an einem Beispiel, was die Quelle verrät und wo ihre Grenzen liegen.", "Name three source types and give an example of each. Use one example to explain what the source can tell you and where it has limits.", "Indica três tipos de fonte e dá um exemplo de cada um. Usa um exemplo para explicar o que a fonte te diz e quais são os seus limites."),
    links: [['labor', tr("Quellenlabor", "Source lab", "Laboratório de fontes")], ['aufgabe/A1', tr("Quellenarten erläutern", "Explain source types", "Explicar tipos de fonte")]]
  },
  {
    title: 'Zeit ordnen',
    label: tr("Zeit ordnen", "Put dates in order", "Ordenar datas"),
    task: tr("Zeichne Ereignisse und Epochen auf einen Zeitstrahl. Erkläre zwei Übergänge. Warum gehören 1500 und 1501 zu verschiedenen Jahrhunderten?", "Draw events and periods on a timeline. Explain two changes between periods. Why are 1500 and 1501 in different centuries?", "Desenha acontecimentos e épocas numa linha do tempo. Explica duas mudanças de época. Porque pertencem 1500 e 1501 a séculos diferentes?"),
    links: [['zeit', tr("Zeitstrahl üben", "Practise timelines", "Praticar a linha do tempo")], ['lektion/B4', tr("Epochen", "Periods", "Épocas")], ['aufgabe/B2', tr("Jahrhunderte erklären", "Explain centuries", "Explicar os séculos")]]
  },
  {
    title: 'Perspektiven vergleichen',
    label: tr("Perspektiven vergleichen", "Compare perspectives", "Comparar perspetivas"),
    task: tr("Vergleiche Hatschepsuts Statuen. Was erfährst du durch den zweiten Blickwinkel?", "Compare Hatshepsut’s two statues. What can you learn from the second viewpoint?", "Compara as duas estátuas de Hatchepsut. O que podes aprender com o segundo ponto de vista?"),
    links: [['lektion/C2', tr("Statuen vergleichen", "Compare the statues", "Comparar as estátuas")], ['aufgabe/C3', tr("Perspektiven erläutern", "Explain perspectives", "Explicar perspetivas")]]
  },
  {
    title: 'Flut und Ernte',
    label: tr("Flut und Ernte", "Flood and harvest", "Cheia e colheita"),
    task: tr("Erkläre die Nilschwemme. Gib je ein Beispiel, wie Bewässerung, Vorräte, Kalender, Geometrie und Arbeitsteilung halfen.", "Explain the Nile flood. Give one example each of how irrigation, supplies, the calendar, geometry and sharing work helped people.", "Explica a cheia do Nilo. Dá um exemplo de como cada um destes elementos ajudava as pessoas: rega, reservas, calendário, geometria e divisão do trabalho."),
    links: [['nil', tr("Am Nil üben", "Practise with the Nile", "Praticar com o Nilo")], ['lektion/H1', tr("Schaubild analysieren", "Analyse a diagram", "Analisar um esquema")]]
  },
  {
    title: 'Schrift und Berufe',
    label: tr("Schrift und Berufe", "Writing and jobs", "Escrita e profissões"),
    task: tr("Erkläre am Kornspeicher, wozu man Schrift brauchte. Zeichne die Gesellschaftspyramide und ordne jeder Gruppe ihre Aufgaben zu.", "Use the granary to explain why writing mattered. Draw the social pyramid and match each group to its jobs.", "Usa o celeiro para explicar por que razão a escrita era importante. Desenha a pirâmide social e atribui a cada grupo as suas tarefas."),
    links: [['lektion/E3', tr("Schrift und Verwaltung", "Writing and administration", "Escrita e administração")], ['berufe', tr("Berufe zuordnen", "Match jobs", "Associar profissões")], ['aufgabe/H2', tr("Ohne Hilfen schreiben", "Write without help", "Escrever sem ajuda")]]
  },
  {
    title: 'Herrschaft und Texte',
    label: tr("Herrschaft und Texte", "Rule and texts", "Poder e textos"),
    task: tr("Beschreibe die Aufgaben und das Ansehen der Pharaonen. Wie hingen Monarchie, Religion und Pyramiden zusammen? Gliedere dann den Text über ein Grabgemälde.", "Describe the duties and status of pharaohs. How were monarchy, religion and pyramids linked? Then organise the text about a tomb painting into sections.", "Descreve as funções e o prestígio dos faraós. Como se ligavam a monarquia, a religião e as pirâmides? Depois divide em secções o texto sobre uma pintura funerária."),
    links: [['lektion/G1', tr("Herrschaft", "Rulership", "Poder real")], ['lektion/G5', tr("Pyramiden", "Pyramids", "Pirâmides")], ['aufgabe/I2', tr("Überschriften finden", "Find headings", "Encontrar títulos")]]
  },
  {
    title: 'Probe 1',
    label: tr("Probe 1", "Practice test 1", "Teste de treino 1"),
    task: tr("Schlage bei Bedarf die Operatoren nach. Schreibe Probe 1 in 45 Minuten. Prüfe danach jeden Teilpunkt.", "Look up the command words as needed. Do practice test 1 in 45 minutes. Then mark each part.", "Consulta os verbos de instrução se precisares. Faz o teste de treino 1 em 45 minutos. Depois corrige cada alínea."),
    links: [['lektion/J1', tr("Operatoren anwenden", "Use command words", "Usar verbos de instrução")], ['pruefung', tr("Erste Probe auswählen", "Choose the first practice test", "Escolher o primeiro teste de treino")]]
  },
  {
    title: 'Probe 2',
    label: tr("Probe 2", "Practice test 2", "Teste de treino 2"),
    task: tr("Schreibe Probe 2 in 45 Minuten. Verbessere zwei Antworten. Begründe die Änderungen mit dem Material.", "Do practice test 2 in 45 minutes. Improve two answers. Use the source material to explain your changes.", "Faz o teste de treino 2 em 45 minutos. Melhora duas respostas. Justifica as alterações com o material."),
    links: [['pruefung', tr("Zweite Probe auswählen", "Choose the second practice test", "Escolher o segundo teste de treino")], ['wiederholen', tr("Lücken schließen", "Review missed goals", "Rever objetivos por concluir")]]
  },
  {
    title: 'Tag der Arbeit',
    label: tr("Tag der Arbeit", "Test day", "Dia do teste"),
    task: tr("Lies morgens kurz die Merksätze. Lies in der 3./4. Stunde jede Aufgabe genau. Die Operatoren stehen auf der Rückseite der Arbeit.", "Read the summaries briefly in the morning. Read each question carefully in periods 3 and 4. The command words are on the back of the test.", "De manhã, passa rapidamente pelos resumos. Durante o 3.º e o 4.º tempos, lê bem cada pergunta. Os verbos de instrução estão no verso do teste."),
    links: [['wiederholen', tr("Kurz wiederholen", "Quick review", "Revisão rápida")]]
  }
];

function updatePlanProgress() {
  const completed = planDays.filter(day => db.extra['plan' + day.title]).length;
  const percent = Math.round(100 * completed / planDays.length);
  const button = document.querySelector('.plan');
  const status = tr(`${completed} von ${planDays.length} Tagen erledigt`, `${completed} of ${planDays.length} days complete`, `${completed} de ${planDays.length} dias concluídos`);
  button.innerHTML = `<span class="plan-ring" style="--progress:${percent}%"><span>${percent}%</span></span><span class="plan-label">${tr("Lernplan", "Study plan", "Plano de estudo")}</span>`;
  button.setAttribute('aria-label', tr(`Lernplan, ${percent} Prozent, ${status}`, `Study plan, ${percent} percent, ${status}`, `Plano de estudo, ${percent} por cento, ${status}`));
  button.title = status;
  const counter = document.getElementById('plan-status');
  if (counter) counter.textContent = status;
}

function checkPlanDay(input) {
  db.extra['plan' + input.value] = input.checked;
  save();
  updatePlanProgress();
}

function plan() {
  const today = new Date();
  const cards = planDays.map(({title, label, task, links}, index) => {
    const day = index + 3;
    const isToday = today.getFullYear() === 2026 && today.getMonth() === 11 && day === today.getDate();
    const checked = db.extra['plan' + title] ? 'checked' : '';
    return `<article class="box ${isToday ? 'tint' : ''}">
      <div class="row">
        <span class="tag">${tr(`${day}. Dezember`, `${day} December`, `${day} de dezembro`)}${isToday ? tr(" · Heute", " · Today", " · Hoje") : ""}</span>
        <label><input type="checkbox" ${checked} value="${title}" aria-label="${tr(`${label} erledigt`, `${label} complete`, `${label} concluído`)}" onchange="checkPlanDay(this)">${tr("Erledigt", "Done", "Concluído")}</label>
      </div>
      <h3>${label}</h3>
      <p>${task}</p>
      <div class="inline">${links.map(([route, label]) => link(route, label, 'btn')).join('')}</div>
    </article>`;
  });
  return `<div class="narrow">
    ${intro(tr("Klassenarbeit Nr. 1 · 7a", "Class test 1 · 7a", "Teste n.º 1 · 7.º A"), tr("Dein Lernplan", "Your study plan", "O teu plano de estudo"), tr("Starte mit fünf fälligen Karten. Lerne täglich etwa 20–30 Minuten. Plane für jede Probe 45 Minuten plus Auswertung ein. Hake erledigte Tage ab.", "Start with five due cards. Study for about 20–30 minutes each day. Set aside 45 minutes for each practice test, plus time to mark it. Tick each day you finish.", "Começa com cinco cartões pendentes. Estuda cerca de 20 a 30 minutos por dia. Reserva 45 minutos para cada teste de treino e mais algum tempo para o corrigir. Assinala cada dia concluído."))}
    <div class="box row">
      <div><h3>${tr("11. Dezember 2026", "11 December 2026", "11 de dezembro de 2026")} <span class="nowrap">${tr("· 3./4. Stunde", "· Periods 3–4", "· 3.º e 4.º tempos")}</span></h3>
      <span id="plan-status" role="status"></span></div>
      ${link('karten/faellig', tr("Karten starten", "Start flashcards", "Começar os cartões"), 'btn primary')}
    </div>
    <div class="stack gap">${cards.join('')}</div>
  </div>`;
}
function scoreLabel(i){
 const r=db.results[i];
 return !r?tr("Noch offen", "To do", "Por fazer"):!r.reviewed?tr("Auswertung offen", "To mark", "Por corrigir"):r.marks.flat().filter(Boolean).length+' / '+exams[i].tasks.flatMap(t=>t.criteria).length+tr(" Punkte", " points", " pontos")
}
function examsPage(){
 return `<div class="narrow">${intro(tr("Prüfung simulieren", "Test practice", "Treino para o teste"),tr("Probeklassenarbeiten", "Practice tests", "Testes de treino"),tr("Zwei Proben mit Papier und Stift. Überschriften, Zeitstrahlen und Skizzen kannst du auf Papier machen und im Textfeld beschreiben.", "Try these two practice tests with pen and paper. You can put headings, timelines and sketches on paper and describe them in the answer box.", "Experimenta estes dois testes de treino com papel e caneta. Podes fazer os títulos, as linhas do tempo e os esquemas no papel e descrevê-los na caixa de resposta."))}
 <div class="note warm">${tr("Der Timer läuft auch auf anderen Seiten. Dieser Browser speichert deine Antworten. Nach der Abgabe wertest du sie selbst aus.", "The timer keeps running when you leave this page. This browser saves your answers. After submitting, mark your work yourself.", "O tempo continua a contar se saíres desta página. Este navegador guarda as tuas respostas. Depois de entregares, corrige o teu teste.")}</div>
 <div class="stack">${exams.map((e,i)=>`<div class="box"><span class="tag">${e.minutes} ${tr("Minuten", "minutes", "minutos")} · ${e.tasks.flatMap(t=>t.criteria).length}${tr(" Punkte", " points", " pontos")}</span><h2>${e.title}</h2><p>${scoreLabel(i)}</p><div class="inline">
 ${db.active?.[i]?link('test/'+i,Date.now()>=db.active[i].end?tr("Zeit abgelaufen · Auswerten", "Time up · Mark your test", "Tempo esgotado · Corrigir"):tr("Fortsetzen", "Continue", "Continuar"),'btn primary'):btn(db.results[i]?tr("Erneut starten", "Start again", "Recomeçar"):tr("Probe starten", "Start practice test", "Começar teste de treino"),'startExam('+i+')','primary')}
 ${db.results[i]?link('ergebnis/'+i,tr("Letzte Auswertung", "Last results", "Últimos resultados"),'btn'):''}<a href="output/pdf/Probe-${i+1}.pdf" download>${tr("PDF laden", "Download PDF (German)", "Descarregar PDF (alemão)")}</a></div></div>`).join('')}</div>${operatorsTable()}</div>`
}
// A saved attempt must keep the question and rubric that the pupil saw.
function examForAttempt(index, attempt) {
  const exam = exams[index];
  if (index !== 1 || !attempt || attempt.version) return exam;
  const firstTask = {
    ...exam.tasks[0],
    "q": tr("a) Ordne 1400 v. Chr., 1401 v. Chr. und 1401 n. Chr. jeweils dem richtigen Jahrhundert zu. (3 P.)\nb) Nenne das früheste Jahr des 15. Jahrhunderts v. Chr. (1 P.)\nc) Erläutere am Beispiel einer königlichen Pyramide, wie Herrschaft und Totenkult zusammenhingen. (2 P.)", "a) Assign 1400 BC, 1401 BC and AD 1401 to their centuries. (3 pts)\nb) Name the earliest year of the 15th century BC. (1 pt)\nc) Use a royal pyramid to explain how rulership and funerary worship were linked. (2 pts)", "a) Indica o século a que pertencem 1400 a. C., 1401 a. C. e 1401 d. C. (3 pts)\nb) Indica o primeiro ano do século XV a. C. (1 pt)\nc) Usa uma pirâmide real para explicar a ligação entre o poder real e o culto funerário. (2 pts)"),
    "model": tr("1400 v. Chr. gehört zum 14. Jahrhundert v. Chr., 1401 v. Chr. zum 15. Jahrhundert v. Chr. und 1401 n. Chr. zum 15. Jahrhundert n. Chr. Das früheste Jahr des 15. Jahrhunderts v. Chr. ist 1500 v. Chr. Eine königliche Pyramide war Teil einer Grabanlage. Im zugehörigen Totenkult wurde der verstorbene Herrscher durch Rituale und Opfer versorgt. Der Bau zeigt, dass die Herrschaft viele Arbeitskräfte und Material einsetzen konnte.", "1400 BC belongs to the 14th century BC, 1401 BC to the 15th century BC and AD 1401 to the 15th century AD. The earliest year of the 15th century BC is 1500 BC. A royal pyramid was part of a burial complex. Rituals and offerings provided for the deceased ruler. Construction shows that the ruler could mobilise many workers and a great deal of material.", "1400 a. C. pertence ao século XIV a. C., 1401 a. C. ao século XV a. C. e 1401 d. C. ao século XV d. C. O primeiro ano do século XV a. C. é 1500 a. C. Uma pirâmide real fazia parte de um complexo funerário. Os rituais e as oferendas destinavam-se a cuidar do governante falecido. A construção mostra que o poder real conseguia mobilizar muitos trabalhadores e materiais."),
    "criteria": [
        tr("a) 1400 v. Chr. → 14. Jahrhundert v. Chr.", "a) 1400 BC → 14th century BC", "a) 1400 a. C. → século XIV a. C."),
        tr("a) 1401 v. Chr. → 15. Jahrhundert v. Chr.", "a) 1401 BC → 15th century BC", "a) 1401 a. C. → século XV a. C."),
        tr("a) 1401 n. Chr. → 15. Jahrhundert n. Chr.", "a) AD 1401 → 15th century AD", "a) 1401 d. C. → século XV d. C."),
        tr("b) 1500 v. Chr.", "b) 1500 BC", "b) 1500 a. C."),
        tr("c) Pyramide als königlicher Grabbau mit religiöser Funktion erläutert", "c) Explains the pyramid as a royal tomb with a religious function", "c) Explica a função religiosa da pirâmide como túmulo real"),
        tr("c) Verbindung zur Macht oder Organisation der Herrschaft erklärt", "c) Explains the link with royal power or organisation", "c) Explica a relação com o poder real ou com a organização do reino")
    ]
  };
  return {...exam, tasks: [firstTask, ...exam.tasks.slice(1)]};
}

function startExam(i){
 db.active??={};const e=exams[i];
 db.active[i]??={version:2,end:Date.now()+e.minutes*60000,answers:e.tasks.map(()=>''),marks:e.tasks.map(t=>t.criteria.map(()=>false))};
 save();go('test/'+i)
}
function exam(arg){
 const i = Number(arg), a = db.active?.[i];
 const e = examForAttempt(i, a);
 if (!a || !e) return examsPage();
 function tick(){
  const seconds=Math.ceil((a.end-Date.now())/1000),clock=document.getElementById('time');
  if(seconds<=0){finish(i,true);return}
  if(clock)clock.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 }
 timer=setInterval(tick,500);setTimeout(()=>{if(routeParts()[0]==='test'&&db.active?.[i]===a)tick()},0);
 return `<div class="narrow"><div class="row examhead"><strong>${tr(`Probe ${i+1} · 24 Punkte`, `Practice test ${i+1} · 24 points`, `Teste de treino ${i+1} · 24 pontos`)}</strong><span class="clock" id="time" aria-label="${tr("Restzeit", "Time remaining", "Tempo restante")}"></span>${btn(tr("Abgeben", "Submit", "Entregar"),'confirmExam('+i+')','primary')}</div>
 <h1>${e.title}</h1><p>${tr("Schreib ganze Sätze, wenn Stichwörter nicht reichen. Notiere die Buchstaben der Teilaufgaben. Zeichnungen kannst du auf Papier machen.", "Write full sentences unless a short answer is enough. Label each part with its letter. Use paper for drawings if needed.", "Escreve frases completas, exceto quando basta uma resposta breve. Indica a letra de cada alínea. Podes desenhar no papel.")}</p>${operatorsTable()}
 <div class="stack">${e.tasks.map((t,j)=>`<article class="box"><div class="tag">${tr(`Aufgabe ${j+1} · ${t.criteria.length} P.`, `Task ${j+1} · ${t.criteria.length} pts`, `Tarefa ${j+1} · ${t.criteria.length} pts`)}</div><h2>${t.title}</h2>
 <div class="note pre">${t.material}</div>${t.asset?`<img style="max-height:370px;width:100%;object-fit:contain" src="${imagePath(t.asset)}" alt="${tr(`Material zu Aufgabe ${j+1}`, `Source for task ${j+1}`, `Fonte da tarefa ${j+1}`)}">`:''}<p class="pre">${t.q}</p>
 <label>${tr(`Deine Antwort zu Aufgabe ${j+1}`, `Your answer to task ${j+1}`, `A tua resposta à tarefa ${j+1}`)}<textarea rows="9" oninput="updateExam(${i},${j},this.value)">${esc(a.answers[j])}</textarea></label></article>`).join('')}</div>
 <div class="row gap">${link('pruefung',tr("Zur Übersicht · Zeit läuft weiter", "Back to tests · Timer keeps running", "Voltar aos testes · O tempo continua a contar"))}${btn(tr("Probe abgeben", "Submit practice test", "Entregar teste de treino"),'confirmExam('+i+')','primary')}</div></div>`
}
function updateExam(i,j,value){if(Date.now()>=db.active[i].end)return finish(i,true);db.active[i].answers[j]=value;save()}
function confirmExam(i){
 const gaps=db.active[i].answers.filter(a=>!a.trim()).length;
 showModal(`<h2>${tr("Probe abgeben?", "Submit your practice test?", "Queres entregar o teste?")}</h2><p>${gaps?`${tr("Leere Antwortfelder", "Blank answers", "Respostas em branco")}: ${gaps}. `:''}${tr("Mit der Abgabe speicherst du deine Antworten endgültig. Das neue Ergebnis ersetzt das alte.", "Submitting locks your answers. The new result replaces the previous one for this test.", "Ao entregares, as respostas ficam definitivas. O novo resultado substitui o anterior para este teste.")}</p><div class="inline">${btn(tr("Weiterarbeiten", "Keep working", "Continuar a trabalhar"),'modal.close()')}${btn(tr("Jetzt abgeben", "Submit now", "Entregar agora"),'finish('+i+',false)','primary')}</div>`)
}
function finish(i,expired){
 if(!db.active?.[i])return;
 clearInterval(timer);modal.close();db.results[i]={...db.active[i],expired};delete db.active[i];save();go('ergebnis/'+i)
}
function result(arg){
 const i = Number(arg), r = db.results[i];
 if (!r) return examsPage();
 const e = examForAttempt(i, r);
 return `<div class="narrow">${link('pruefung',tr("Zu den Proben", "Back to practice tests", "Voltar aos testes de treino"),'back')}${intro(tr("Auswertung · Probe ", "Results · Practice test ", "Correção · Teste de treino ")+(i+1),r.expired?tr("Die Zeit ist abgelaufen", "Time is up", "O tempo acabou"):tr("Deine Abgabe", "Your submitted work", "O teu teste entregue"),tr("Vergleiche mit der Musterlösung. Jedes erfüllte Kriterium gibt einen Punkt. Bewerte auch deine Zeichnungen auf Papier.", "Compare your work with the sample answer. Give yourself one point for each criterion you meet. Mark any drawings on paper too.", "Compara o teu trabalho com a resposta-modelo. Dá um ponto por cada critério que cumpriste. Avalia também os desenhos que fizeste no papel."))}
 <div class="examhead row"><b id="score">${scoreLabel(i)}</b><small>${tr("Selbsteinschätzung · keine automatische Note", "Self-assessment", "Autoavaliação")}</small></div>
 <div class="stack">${e.tasks.map((t,j)=>`<article class="box"><h3>${j+1}. ${t.title}</h3><details><summary>${tr("Material & Aufgabe", "Source & task", "Fonte e tarefa")}</summary><p class="pre">${t.material}</p>${figure(t.asset)}<p class="pre">${t.q}</p></details>
 <h4>${tr("Deine Antwort", "Your answer", "A tua resposta")}</h4><p class="pre">${esc(r.answers[j])||tr("Keine Eingabe", "No answer", "Sem resposta")}</p><div class="note"><b>${tr("Musterlösung", "Sample answer", "Resposta-modelo")}</b><p class="pre">${t.model}</p></div>
 ${t.criteria.map((c,k)=>`<label><input type="checkbox" ${r.marks[j][k]?'checked':''} onchange="setMark(${i},${j},${k},this.checked)">${c}</label>`).join('')}
 ${link('lektion/'+[['B5','A4','H1','I1'],['B2','G3','H2','I2']][i][j],tr("Passendes Lernziel wiederholen", "Review this goal", "Rever este objetivo"),'btn gap')}</article>`).join('')}</div>
 ${btn(tr("Auswertung abschließen", "Finish marking", "Concluir a correção"),`db.results[${i}].reviewed=true;save();go('wiederholen')`,'primary gap')}</div>`
}
function setMark(i,j,k,value){
 const r=db.results[i];r.marks[j][k]=value;r.reviewed=true;save();document.getElementById('score').textContent=scoreLabel(i)
}

function discoveryReview(){
 const entries=Object.entries(db.extra.discovery||{});
 if(!entries.length)return '';
 const groups=[
  ['labor',tr("Quellenlabor", "Source lab", "Laboratório de fontes"),/^source-/],
  ['zeit',tr("Zeitstrahl", "Timeline", "Linha do tempo"),/^(events-|epochs-|century|order)/],
  ['nil',tr("Niltal und Landwirtschaft", "The Nile Valley and farming", "O vale do Nilo e a agricultura"),/^(cycle|challenges)/],
  ['berufe',tr("Berufe", "Jobs", "Profissões"),/^occupations/]
 ];
 return heading(tr("Zuletzt geübt", "Recently practised", "Praticado recentemente"))+'<p>'+tr('Hier siehst du die Zuordnungen, die du versucht hast. Übe Stationen mit Fehlern noch einmal.', 'These scores cover the matches you tried. Try the activities where you made mistakes again.', 'Estes números mostram as associações que tentaste. Volta a praticar nas atividades em que te enganaste.')+'</p>'+groups.map(([r,t,re])=>{
  const items=entries.filter(([id])=>re.test(id));if(!items.length)return '';
  const sum=k=>items.reduce((n,[,v])=>n+v[k],0);
  const missed=items.find(([,v])=>v.last<v.total);
  const target=r==='labor'&&missed?r+'/'+missed[0].split('-')[1]:r;
  return link(target,t+'<small>'+sum('last')+' / '+sum('total')+tr(' richtig · ', ' correct · ', ' certas · ')+(missed?tr("Nacharbeiten", "Work on mistakes", "Corrigir erros"):tr("Wiederholen", "Review", "Rever"))+'</small>','item')
 }).join('')
}
