'use strict';
const topicDescriptions = [
  tr('Briefe, Bilder und Fundstücke untersuchen', 'Explore letters, pictures and artefacts', 'Explora cartas, imagens e objetos'),
  tr('Jahrhunderte bestimmen und Ereignisse ordnen', 'Identify centuries and place events', 'Identifica séculos e ordena acontecimentos'),
  tr('Verschiedene Blickwinkel vergleichen', 'Compare different points of view', 'Compara pontos de vista'),
  tr('Von der Flut bis zur Ernte', 'From the flood to the harvest', 'Da cheia à colheita'),
  tr('Wie Schreiber Wissen festhielten', 'How scribes recorded knowledge', 'Como os escribas guardavam o saber'),
  tr('Berufe, Aufgaben und Rang verstehen', 'Explore jobs, roles and rank', 'Descobre as profissões e a hierarquia'),
  tr('Macht, Religion und Pyramiden erklären', 'Connect power, religion and pyramids', 'Relaciona o poder, a religião e as pirâmides'),
  tr('Pfeile und Stufen richtig deuten', 'Read arrows and levels', 'Interpreta setas e níveis'),
  tr('Abschnitte erkennen und benennen', 'Find sections and write headings', 'Divide o texto e cria títulos'),
  tr('Verstehen, was die Aufgabe verlangt', 'Know what the question asks', 'Descobre o que a pergunta pede')
];

function moduleCards(list, mode = 'lernen') {
  return `<div class="grid">${list.map(m => {
    const i = modules.indexOf(m);
    const goals = moduleItems(m);
    const practice = mode === 'ueben';
    const count = goals.filter(s => practice ? db.facts[s.id] : done(s)).length;
    const next = goals.find(s => !done(s)) || goals[0];
    const route = practice ? 'ueben/' + m.id : 'lektion/' + next.id;
    const metric = practice ? tr('Wissenschecks','Quick checks','Perguntas') : tr('Lernziele','Goals','Objetivos');
    return `<a class="card" href="#${route}">
      <div class="thumb ${m.id}"><img alt="" src="assets/topic-${m.id}.svg"></div>
      <div class="desc"><h3>${short[i]}${count === goals.length ? icon('circle-check') : ''}</h3>
        <p>${topicDescriptions[i]}</p>
        <div class="row" title="${count} / ${goals.length} ${metric}">${meter(count, goals.length)}
          <small><span class="sr-only">${metric} </span>${Math.round(100 * count / goals.length)} %</small>
        </div>
      </div></a>`;
  }).join('')}</div>`;
}

function topicGrid() {
  return moduleCards(topics) +
    heading(tr('Methoden','Skills','Métodos'),link('methoden',tr('Alle Methoden','All skills','Todos os métodos'),'plain')) +
    moduleCards(methods);
}
function home() {
  const started = db.last && objective(db.last);
  const next = started && !done(started) ? started : all.find(s => !done(s)) || all[0];
  const resume = started ? tr('Weiterlernen','Continue','Continuar') : tr('Lernen starten','Start learning','Começar');
  const weakCount = all.filter(weak).length;
  const dueCount = all.filter(s => db.cards[s.id] && isDue(s)).length;
  return `<section class="hero"><div>
    <div class="tag">${icon('history')}${tr('Geschichte · Klasse 7a','History · Class 7a','História · Turma 7.º A')}</div>
    <h1>${tr('Fit für deine<br>Geschichtsarbeit.', 'Ready for your<br>history test.', 'Prepara-te para o<br>teste de História.')}</h1>
    <p>${tr('Entdecke das Alte Ägypten und übe für die Klassenarbeit am 11. Dezember 2026.', 'Explore ancient Egypt and get ready for your test on 11 December 2026.', 'Descobre o Antigo Egito e prepara-te para o teste de 11 de dezembro de 2026.')}</p>
    <div class="inline">${link('lektion/'+next.id, icons.play + resume,'btn primary')}
      ${link('labor',icon('search')+tr('Quellenlabor','Source lab','Laboratório de fontes'),'btn outline')}</div>
    </div><img src="assets/history-cover.svg" alt=""></section>
    ${weakCount || dueCount ? `<div class="panel row gap"><strong>${tr(
      `${weakCount} unsicher · ${dueCount} Karten fällig`,`${weakCount} to review · ${dueCount} cards due`,`${weakCount} por rever · ${dueCount} cartões pendentes`)}</strong>
      ${link('wiederholen',tr('Jetzt wiederholen','Review now','Rever agora'),'btn')}</div>` : ''}
    ${heading(tr('Deine Themen','Your topics','Os teus temas'),link('wiederholen',icon('chart')+tr('Fortschritt','Progress','Progresso'),'plain'))}
    ${topicGrid()}`;
}

function learnPage() {
  return `<h1>${tr('Lernen','Learn','Aprender')}</h1>
    <p class="lead">${tr('Lies den Lerntext, prüfe dein Wissen und erkläre es in eigenen Worten.', 'Read a lesson, check your knowledge and explain it in your own words.', 'Lê a lição, testa o que sabes e explica por palavras tuas.')}</p>
    <div class="tabs">${link('methoden',icon('layers')+tr('Methoden','Skills','Métodos'),'plain')}
    ${link('karten/faellig',icon('repeat')+tr('Fällige Karten','Due cards','Cartões pendentes'),'plain')}
    ${link('plan',icon('list-checks')+tr('Lernplan','Study plan','Plano de estudo'),'plain')}</div>
    ${topicGrid()}`;
}

function tile(route, name, title, text) {
  return `<a class="tile" href="#${route}">${icon(name)}<h3>${title}</h3><p>${text}</p></a>`;
}
function practice() {
  const incorrect = all.filter(weak).length;
  const due = all.filter(s => db.cards[s.id] && isDue(s)).length;
  return `<h1>${tr('Üben','Practice','Praticar')}</h1>
    ${egyptGames()}
    <div class="modes">
      ${tile('labor','search',tr('Quellenlabor','Source lab','Laboratório de fontes'),tr('Briefe, Statuen und Grabfunde','Letters, statues and tomb finds','Cartas, estátuas e objetos funerários'))}
      ${tile('wiederholen','repeat',tr('Wiederholen','Review','Rever'),!(incorrect || due) ? tr('Mit Karteikarten üben','Practise with flashcards','Treinar com cartões') : tr(`${incorrect} unsicher · ${due} Karten fällig`,`${incorrect} to review · ${due} cards due`,`${incorrect} por rever · ${due} cartões pendentes`))}
      ${tile('ueben/mixed','shuffle',tr('Gemischte Runde','Mixed round','Ronda mista'),tr('Zwei Fragen pro Thema','Two questions per topic','Duas perguntas por tema'))}
    </div>
    <div class="tabs activity-links">
      ${link('zeit', icon('clock') + tr('Zeitstrahl','Timeline','Linha do tempo'),'plain')}
      ${link('nil', icon('map') + tr('Am Nil','On the Nile','No Nilo'),'plain')}
      ${link('berufe', icon('layers') + tr('Berufe','Jobs','Profissões'),'plain')}
      ${link('schreiben', icon('file-text') + tr('Selbstständig schreiben','Write on your own','Escrever sem ajuda'),'plain')}
    </div>
    ${heading(tr('Nach Thema üben','Practise by topic','Praticar por tema'))}
    ${moduleCards(topics,'ueben')}
    ${heading(tr('Methoden üben','Practise skills','Treinar métodos'))}
    ${moduleCards(methods,'ueben')}`;
}
function writingPage() {
  return `<div class="narrow">${link('ueben',tr('Alle Übungen','All activities','Todos os exercícios'),'back')}
    <h1>${tr('Selbstständig schreiben','Write on your own','Escrever sem ajuda')}</h1>
    <p>${tr('Wähle ein Lernziel. Versuche es ohne Tipps.', 'Choose a goal and answer without hints.', 'Escolhe um objetivo e responde sem pistas.')}</p>
    ${objectiveList()}</div>`;
}
function printPage() {
  return `<h1>${tr('Material','Materials','Material')}</h1>
    ${tr('', '<p>PDFs are in German.</p>', '<p>Os PDF estão em alemão.</p>')}
    ${egyptGames()}
    <div class="two">
      <section class="panel downloads"><h2>${tr('Zum Ausdrucken','Print materials','Para imprimir')}</h2>${downloads()}</section>
      <section class="panel"><h2>${tr('Zum Nachschlagen','Reference','Para consultar')}</h2>
       ${link('methoden',icon('layers')+tr('Methoden und Beispiele','Skills and examples','Métodos e exemplos'),'item')}
       ${link('mediathek',icon('play')+tr('Mediathek','Videos','Vídeos'),'item')}
       ${operatorsTable()}
       ${link('quellen',icon('book')+tr('Quellen und Bildnachweise','Sources and images','Fontes e imagens'),'item')}</section>
    </div>`;
}

function objectiveList(){
 return modules.map(m=>`<details><summary>${m.id} · ${m.title}</summary>${moduleItems(m).map(s=>link('aufgabe/'+s.id,`<span>${s.id} · ${s.title}</span><small>${db.written[s.id]?.ok?tr("Kriterien erfüllt", "Completed", "Concluído"):tr("Schreiben", "Write", "Escrever")}</small>`,'item')).join('')}</details>`).join('')
}
function methodPage(){
 return intro(tr("Methoden", "Skills", "Métodos"),tr("Von der Quelle zur Antwort", "From source to answer", "Da fonte à resposta"),tr("Übe am Ende ohne Satzanfänge. Sie bleiben bei der Arbeit zu Hause. Die Operatoren kannst du auf der Rückseite nachlesen.", "Practise reading diagrams without sentence starters. Leave them at home on test day. You can look up the task words on the back of the test.", "Treina a leitura de esquemas sem inícios de frases. Deixa essas ajudas em casa no dia do teste. Podes consultar os verbos de instrução no verso do teste."))+moduleCards(methods)+
 `<div class="narrow gap">${heading(tr("Wie gut ist die Antwort?", "How strong is this answer?", "O que torna uma resposta boa?"))}<div class="box"><h3>${tr("Erkläre den Nutzen der Schrift im Speicher.", "Explain why writing helped in a granary.", "Explica a utilidade da escrita num celeiro.")}</h3>
 <p><b>${tr("0 von 3", "0 out of 3", "0 em 3")}</b> · ${tr("„Schreiber.“ Was taten sie?", "“Scribes.” What did they do?", "«Escribas.» O que faziam?")}</p>
 <p><b>${tr("2 von 3", "2 out of 3", "2 em 3")}</b> · ${tr("„Schreiber notieren, wie viel Korn kommt und geht. So wissen sie, was übrig bleibt.“ Gut. Wofür nutzt man die Zahlen?", "“Scribes record grain coming in and going out. That tells them what is left.” Good. What are the figures used for?", "«Os escribas registam o cereal que entra e sai. Assim sabem quanto resta.» Muito bem. Para que servem os números?")}</p>
 <p><b>${tr("3 von 3", "3 out of 3", "3 em 3")}</b> · ${tr("„Schreiber notieren die Ein- und Ausgänge. Beamte sehen, wie viel Korn bleibt, und planen damit die nächste Ausgabe.“ Jetzt ist der Nutzen klar.", "“Scribes record grain coming in and going out. Officials check what is left to plan the next handout.” This explains the benefit.", "«Os escribas registam o cereal que entra e sai. Os funcionários veem quanto resta e planeiam a próxima distribuição.» A vantagem fica clara.")}</p>
 </div>${operatorsTable()}
 ${heading(tr("Ohne Hilfen anwenden", "Try it on your own", "Experimenta sem ajuda"))}<div class="stack">${link('aufgabe/H2',tr("Schaubild selbstständig analysieren", "Analyse a diagram", "Analisa um esquema"),'item')}${link('aufgabe/I2',tr("Einen Text selbst gliedern", "Divide a text into sections", "Divide um texto em partes"),'item')}${link('aufgabe/J7',tr("Eine Aussage überprüfen", "Check a claim", "Verifica uma afirmação"),'item')}</div></div>`
}
const lessonMedia={A1:['hat.jpg','inscription.jpg'],A2:['first-flight.jpg','granary.jpg'],A3:['granary.jpg'],A4:['granary.jpg'],B1:['time.svg'],B2:['clock.jpg'],B4:['time.svg'],B5:['time.svg'],C1:['hat.jpg'],C2:['hat.jpg','knee.jpg'],C3:['granary.jpg'],C4:['knee.jpg'],D1:['map.svg','cycle.svg'],D2:['chain.svg'],D3:['granary.jpg'],D4:['cycle.svg'],D5:['harvest.jpg'],D6:['granary.jpg'],E1:['inscription.jpg'],E2:['letter.jpg','inscription.jpg'],E3:['granary.jpg'],E4:['letter.jpg'],F1:['pyramid.svg'],F2:['harvest.jpg'],F3:['granary.jpg'],F4:['pyramid.svg'],G1:['map.svg'],G3:['hat.jpg','inscription.jpg'],G4:['hat.jpg'],G5:['giza.svg']};
function material(s,study=false){
 let imgs=s.asset?[s.asset]:lessonMedia[s.id]||[];
 if(!study&&['B1','B2','B4','B5','D1','D2','D4','G1'].includes(s.id))imgs=[];
 return `${s.material?`<p class="note pre">${s.material.replace(/ (?=\(\d+\) )/g, '<br>')}</p>`:''}
 ${['G2','G4'].includes(s.id)?'<p class="note">' + tr("Auf einer Statue aus Gizeh breitet ein Falke die Flügel hinter Khafres Kopf aus. Er steht für Horus. Am Thron der Hatschepsut steht der Titel „Tochter des Sonnengottes Re“.", "On a statue from Giza, a falcon spreads its wings behind Khafre’s head. It represents Horus. A title on Hatshepsut’s throne calls her daughter of the sun god Ra.", "Numa estátua de Gizé, um falcão abre as asas atrás da cabeça de Quéfren. Representa Hórus. Um título no trono de Hatchepsut chama-lhe filha do deus solar Ré.") + '</p>':''}
 ${['A2','C3','E5'].includes(s.id)?'<blockquote>' + tr("„Sei gegrüßt, Flut! Aus der Erde kommst du, um Ägypten zum Leben zu erwecken.“", "“Greetings, flood! You rise from the earth to bring Egypt to life.”", "«Salve, cheia! Vens da terra para dar vida ao Egito.»") + '<br><small>' + tr("Lied zur Nilflut, frei übersetzt. Später lobt das Lied die Flut für das Getreide.", "Hymn to the Nile flood, adapted. Later the hymn praises the flood for bringing grain.", "Hino à cheia do Nilo, adaptado. Mais adiante, o hino agradece à cheia pelos cereais.") + '</small></blockquote>':''}
 <div class="${imgs.length>1?'two':''}">${imgs.map(figure).join('')}</div>`
}
function videosForLesson(id) {
  const links = [];
  for (const video of lessonVideos) {
    const question = video.questions.find(item => item.ids.includes(id));
    if (!question) continue;
    links.push(`<div class="lesson-video">
      <a href="${esc(video.url)}" target="_blank" rel="noopener noreferrer">
        ${icon('play')}<span>${esc(video.title)}</span>
      </a>
      <small>${esc(video.provider)} · ${esc(video.duration)}</small>
      <p>${esc(question.focus)}</p>
    </div>`);
  }
  if (!links.length) return '';
  return `<details class="lesson-videos">
    <summary>${tr('Videos zum Thema','Videos in German','Vídeos em alemão')} (${links.length})</summary>
    ${links.join('')}
  </details>`;
}

function videoQuestions(video) {
  return `<details class="media-questions">
    <summary>${tr("Fragen zum Film", "Film questions", "Perguntas sobre o vídeo")}</summary>
    ${video.questions.map(({ ids, focus }) => `<p>${esc(focus)}</p>
      <div class="inline">${ids.map(id => `<a class="chip" href="#lektion/${esc(id)}"
        aria-label="${esc(id + ' · ' + objective(id).title)}">${esc(id)}</a>`).join('')}</div>`).join('')}
  </details>`;
}

function playlistRow(video, index) {
  const thumbnail = navigator.onLine && video.thumbnail
    ? `<img src="${esc(video.thumbnail)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`
    : '';
  const watch = tr('In neuem Tab ansehen', 'Watch in a new tab', 'Ver num novo separador');
  return `<li>
    <a class="playlist-link" href="${esc(video.url)}" target="_blank" rel="noopener noreferrer"
       aria-label="${esc(video.title)} · ${esc(video.provider)} · ${esc(video.duration)} · ${watch}">
      <span class="playlist-number" aria-hidden="true">${index + 1}</span>
      <span class="playlist-preview" aria-hidden="true">
        ${icon('play')}${thumbnail}
        ${video.duration ? `<span class="playlist-time">${esc(video.duration)}</span>` : ''}
      </span>
      <span class="playlist-info"><strong>${esc(video.title)}</strong>
        <small>${esc(video.provider)}</small>
      </span>
    </a>
    ${videoQuestions(video)}
  </li>`;
}

function mediaPage() {
  const label = tr('Wiedergabeliste', 'Playlist', 'Lista de reprodução');
  const count = tr('Videos', 'videos', 'vídeos');
  const note = tr('Deutsch · Externe Links', 'German · External links', 'Alemão · Ligações externas');
  return `<div class="media-page">
    <h1>${tr('Mediathek', 'Videos', 'Vídeos')}</h1>
    <p class="muted">${lessonVideos.length} ${count} · ${note}</p>
    <ol class="playlist" aria-label="${label}">${lessonVideos.map(playlistRow).join('')}</ol>
  </div>`;
}

const textSteps = {
  I1: [
    ['1–2', tr("Papyrus, Tinte, Spalten", "Papyrus, ink, columns", "Papiro, tinta, colunas"), tr("Material und Aufbau des Briefs", "What the letter looks like", "O aspeto da carta"), tr("Mit Satz 3 kommt der Empfänger ins Spiel. Jetzt geht es darum, was er tun soll.", "Sentence 3 introduces the reader. What is he asked to do?", "A frase 3 apresenta o destinatário. O que lhe pedem para fazer?")],
    ['3–4', tr("Merisu, Männer, Land pachten", "Merisu, men, rent land", "Merisu, homens, arrendar terras"), tr("Heqanachts Auftrag an Merisu", "Heqanakht’s instructions for Merisu", "As instruções de Heqanact a Merisu"), tr("Die Überschrift nennt den Auftraggeber und den Empfänger. Auch „Land für Heqanacht pachten“ passt.", "This names both people. “Renting land for Heqanakht” also works.", "O título identifica as duas pessoas. «Arrendar terras para Heqanact» também serve.")]
  ],
  I2: [
    ['1–2', tr("Grab, Ostwand, Malerei", "Tomb, east wall, painting", "Túmulo, parede leste, pintura"), tr("Wo sich das Original befindet", "Where the original is", "Onde está o original"), tr("Ab Satz 3 geht es um die Handlung auf dem Bild.", "Sentence 3 switches to what is happening in the picture.", "A partir da frase 3, o texto descreve a ação na imagem.")],
    ['3–4', tr("säen, ernten, Jenseits", "Sowing, harvest, afterlife", "Semear, colher, Além"), tr("Feldarbeit im Jenseits", "Farming in the afterlife", "Agricultura no Além"), tr("„Ernte“ allein lässt offen, dass das Bild eine Hoffnung für das Leben nach dem Tod zeigt.", "“Harvest” misses the hope for life after death.", "«Colheita» deixa de fora a esperança de vida após a morte.")],
    ['5–6', tr("Wilkinson, 1922, Kopie", "Wilkinson, 1922, copy", "Wilkinson, 1922, cópia"), tr("Wie die moderne Kopie entstand", "How the modern copy was made", "Como surgiu a cópia moderna"), tr("Die Jahreszahl 1922 gehört zur Kopie auf Papier. Das Wandbild ist viel älter.", "1922 dates the paper copy. The wall painting is much older.", "1922 é a data da cópia em papel. A pintura mural é muito mais antiga.")]
  ]
};

function textWalkthrough(id) {
  const steps = textSteps[id];
  if (!steps) return '';
  return `<section class="text-steps"><h3>${tr("Vom Text zur Überschrift", "From text to heading", "Do texto ao título")}</h3>
    <p>${tr("Wo beginnt ein neuer Gedanke? Schreibe für jeden Teil eine Überschrift. Vergleiche dann.", "Where does each new idea start? Write a heading for each part, then compare.", "Onde começa cada ideia nova? Escreve um título para cada parte e depois compara.")}</p>
    ${steps.map(([lines, words, title, why], index) => `<details>
      <summary>${tr("Abschnitt ", "Section ", "Parte ")}${index + 1}${tr(" vergleichen", " · compare", " · comparar")}</summary>
      <p><b>${tr("Sätze ", "Sentences ", "Frases ")}${lines}</b> · ${words}</p>
      <p><b>${title}</b></p><p>${why}</p>
    </details>`).join('')}
  </section>`;
}

function lessonLines(lines) {
  return lines.map(line => {
    const [name, detail] = line.split(' · ');
    return detail ? `<p class="fact"><b>${name}</b> ${detail}</p>` : `<p>${line}</p>`;
  }).join('');
}

function lesson(id) {
  const s = objective(id);
  if (!s) return home();
  db.last = id;
  save();
  const m = s.m, group = moduleItems(m), method = methods.includes(m);
  const next = all[all.indexOf(s) + 1];
  const nav = group.map(a => link('lektion/' + a.id,
    `<b>${a.id}</b>${a.title} ${done(a) ? icon('check') : ''}`, id === a.id ? 'active' : '')).join('');
  const overview = tr('Alle Lernziele', 'All goals', 'Todos os objetivos');
  const paragraphs = s.text.includes('\n') ? s.text.split('\n') : s.text.split(/(?<=[.!?])(?<!\b(?:v|n|a|d|z|B|ca|Chr|Jh)\.)(?<!\d\.) (?=[A-ZÄÖÜÀ-Ú])/u);
  const first = paragraphs.shift();
  const explanation = s.text.includes('\n') ? lessonLines(paragraphs)
    : paragraphs.length ? `<p>${paragraphs.join(' ')}</p>` : '';
  return `<div class="narrow lesson">${link(method ? 'methoden' : 'lernen', method ? tr("Alle Methoden", "All skills", "Todos os métodos") : tr('Alle Lernmodule','All topics','Todos os temas'),'back')}
  <h1>${m.title}</h1>
  <div class="tabs lesson-tabs">
    <b>${tr('Lerntext','Lesson','Lição')}</b>
    ${link('karten/'+m.id,icon('layers')+tr('Karteikarten','Flashcards','Cartões'),'plain')}
    ${link('ueben/'+m.id,icon('pen')+tr('Üben','Practice','Praticar'),'plain')}
  </div>
  <article class="panel">
    <details class="lesson-nav">
      <summary>${overview} · ${s.i+1}/${group.length}</summary>${nav}
    </details>
    <h2>${s.title}</h2>
      <div class="lesson-copy"><p>${first}</p>${explanation}</div>
      ${material(s,true)}
      <div class="note warm"><b>${icon('lightbulb')} ${tr('Beispiel','Example','Exemplo')}</b>${lessonLines(s.example.split('\n'))}</div>
      ${textWalkthrough(id)}
      <hr class="division"><div class="tag">${tr('Wissenscheck','Quick check','Testa o que sabes')}</div>
      ${quizBlock(s)}
      <hr class="division">
      <h3>${s.question}</h3>
      <details class="guided" ${db.draft['g'+id] ? 'open' : ''}>
        <summary>${tr('Mit Tipp üben','Practise with a hint','Treinar com uma pista')}</summary>
        <p class="note warm">${s.hint}</p>
        ${responseBox(s,true)}
      </details>
      <div class="inline gap">${link('aufgabe/'+id,tr("Selbstständig schreiben", "Write on your own", "Escrever sem ajuda"),'btn primary')}
        ${next ? link('lektion/'+next.id,tr("Weiter zu ", "Next · ", "Seguinte · ")+next.title,'plain') : link('pruefung',tr('Zur Probe','Practice test','Teste de treino'),'plain')}</div>
      ${videosForLesson(id)}
      <details><summary>${tr('Merksatz & häufiger Fehler','Key idea and common mistake','Ideia principal e erro frequente')}</summary><p>${m.summary}</p><p>${m.mistake}</p></details>
    </article>
  </div>`;
}
function quizBlock(s){
 return `<div id="quiz-${s.id}"><p>${s.quiz.q}</p>${s.quiz.options.map((t,i)=>btn(`<b aria-hidden="true">${String.fromCharCode(65+i)}</b>${t}`,`markQuiz('${s.id}',${i})`,'option')).join('')}<div role="status"></div></div>`
}
function markQuiz(id,i){
 const s=objective(id),q=s.quiz,correct=q.correct===i,wrap=document.querySelector('#quiz-'+id);
 db.facts[id]=correct;save();
 wrap.querySelectorAll('button').forEach((b,j)=>b.className='option '+(j===q.correct?'good':j===i?'bad':''));
 wrap.querySelector('[role=status]').innerHTML=`<div class="note ${correct?'':'warm'}"><b>${correct?tr("Richtig.", "Correct.", "Certo."):tr("Noch nicht. Richtig ist „", "Try again. The answer is “", "Tenta de novo. A resposta é «")+q.options[q.correct]+tr("“.", "”.", "».")}</b> ${q.why}</div>`
}
function responseBox(s,guided){
 const id=(guided?'g':'w')+s.id;
 return `<form onsubmit="evaluateText(event,'${s.id}',${guided})"><label for="${id}">${tr("Deine Antwort", "Your answer", "A tua resposta")}</label>
 <textarea id="${id}" required oninput="db.draft[this.id]=this.value;save();this.setCustomValidity('');this.form.querySelector('.assessment').innerHTML=''">${esc(db.draft[id])}</textarea>
 <button class="primary">${tr("Mit Musterlösung vergleichen", "Compare with a sample answer", "Comparar com uma resposta possível")}</button><div class="assessment" aria-live="polite"></div></form>`
}
function evaluateText(e,id,guided){
 e.preventDefault();const s=objective(id),f=e.target,t=f.querySelector('textarea');
 if(!t.value.trim()){t.setCustomValidity(tr("Schreibe zuerst deine Antwort.", "Write your answer first.", "Escreve primeiro a tua resposta."));t.reportValidity();return}
 const a=f.querySelector('.assessment');
 a.innerHTML=`<div class="note"><b>${tr("Eine mögliche Lösung", "One possible answer", "Uma resposta possível")}</b><p>${s.model}</p></div><h3>${tr("Dein eigener Abgleich", "Check your work", "Revê o teu trabalho")}</h3>
 <p>${tr("Hake ab, was du schon geschrieben hast. Eigene Worte zählen auch.", "Tick what you already wrote. Your own words count too.", "Assinala apenas o que escreveste. Podes usar as tuas próprias palavras.")}</p>${s.criteria.map(c=>`<label><input type="checkbox">${c}</label>`).join('')}
 <button type="button" onclick="rate(this,'${id}',${guided})">${guided?tr("Auswerten", "Check", "Verificar"):tr("Selbsteinschätzung speichern", "Save self-assessment", "Guardar autoavaliação")}</button><div role="status"></div>`;
 a.scrollIntoView({block:'nearest'});
}
function rate(b,id,guided){
 const a=b.parentElement,n=a.querySelectorAll(':checked').length,s=objective(id),max=s.criteria.length,ok=n===max;
 if(!guided){db.written[id]={n,max,ok,when:Date.now()};save()}
 const next=all[all.indexOf(s)+1];
 a.querySelector('[role=status]').innerHTML=`<div class="note ${ok?'':'warm'}">${n}${tr(" von ", " out of ", " em ")}${max}${tr(" Kriterien erfüllt.", " criteria met.", " critérios cumpridos.")} ${ok?tr("Vergleiche deine Belege noch einmal mit dem Material.", "Check your evidence against the source again.", "Confere os indícios com a fonte mais uma vez."):tr("Ergänze die fehlenden Punkte in einem neuen Versuch.", "Try again and add the missing points.", "Tenta novamente e acrescenta o que falta.")}</div>
 ${guided ? '' : `<div class="inline">${btn(tr("Neu schreiben", "Start again", "Reescrever"),`delete db.draft['w${id}'];save();render()`)}${link(next?'lektion/'+next.id:'wiederholen',next?tr("Weiter zu ", "Next · ", "Seguinte · ")+next.title:tr("Zum Lernstand", "See progress", "Ver progresso"),'btn primary')}</div>`}`;
}
function writePage(id){
 const s=objective(id);if(!s)return practice();
 return `<div class="narrow">${link('ueben',tr("Alle Übungen", "All activities", "Todos os exercícios"),'back')}${intro(tr("Ohne Hilfen · ", "On your own · ", "Sem ajuda · ")+id,s.title)}
 <div class="box"><h3>${s.question}</h3>${material(s)}${responseBox(s,false)}${operatorsTable()}</div><p>${link('lektion/'+id,tr("Zum Lernbeispiel", "Back to the example", "Voltar ao exemplo"))}</p></div>`
}
