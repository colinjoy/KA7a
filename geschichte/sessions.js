'use strict';

let practiceSession;
let topicCardSession;

function shuffleSessionItems(items) {
 const shuffled = [...items];
 for (let i = shuffled.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
 }
 return shuffled;
}

function practiceRound(arg) {
 const module = modules.find(m => m.id === arg);
 const facts = all.filter(s => s.quiz && topics.includes(s.m));
 let title, items;
 if (module) {
  title = module.title;
  items = moduleItems(module).filter(s => s.quiz);
 } else if (arg === 'mixed') {
  title = tr('Gemischte Runde', 'Mixed round', 'Ronda mista');
  items = topics.flatMap(m => shuffleSessionItems(facts.filter(s => s.m === m)).slice(0, 2));
 } else if (arg === 'review') {
  title = tr('Unsichere Lernziele üben', 'Practise uncertain goals', 'Praticar objetivos com dúvidas');
  items = all.filter(weak);
 } else {
  return practice();
 }

 practiceSession = {
  route: 'ueben/' + arg,
  title, module,
  questions: shuffleSessionItems(items).map(goal => ({
   goal,
   options: shuffleSessionItems(goal.quiz.options.map((_, i) => i))
  })),
  index: 0,
  selected: null,
  results: []
 };
 return `<div class="narrow">${link('ueben', tr('Alle Übungen', 'All activities', 'Todos os exercícios'), 'back')}
 ${intro(tr('Wissensrunde', 'Quiz round', 'Ronda de perguntas'), title)}
 <section id="practice-round" class="panel">${practiceRoundBody(practiceSession)}</section></div>`;
}

function practiceRoundBody(session) {
 const { questions, index, selected, results } = session;
 const current = questions[index];
 if (!current) return practiceRoundSummary(session);
 const { goal, options } = current;
 const { quiz } = goal;
 const evidence = material(goal);
 const resource = /<(figure|blockquote|p)\b/.test(evidence)
  ? `<details class="round-source"><summary>${tr('Material ansehen','View material','Ver material')}</summary>${evidence}</details>` : '';
 const checked = index < results.length;
 const correct = selected === quiz.correct;
 const progress = tr(`Frage ${index + 1} von ${questions.length}`, `Question ${index + 1} of ${questions.length}`, `Pergunta ${index + 1} de ${questions.length}`);
 const choices = options.map((option, position) => {
  const state = checked
   ? (option === quiz.correct ? 'good' : option === selected ? 'bad' : '')
   : (option === selected ? 'selected' : '');
  return `<button type="button" class="option ${state}" id="round-choice-${option}" aria-pressed="${option === selected}"
   onclick="changePracticeRound('choose',${option})" ${checked ? 'disabled' : ''}>
   <b class="session-option-marker" aria-hidden="true">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[position]}</b>${esc(quiz.options[option])}</button>`;
 }).join('');
 const feedback = checked ? `<div class="note ${correct ? '' : 'warm'}"><strong>${correct
  ? tr('Richtig.', 'Correct.', 'Certo.')
  : tr('Richtige Antwort: ', 'Correct answer: ', 'Resposta certa: ') + esc(quiz.options[quiz.correct])}</strong>
  ${esc(quiz.why)}</div>` : '';
 const next = index + 1 === questions.length
  ? tr('Ergebnis ansehen', 'See results', 'Ver o resultado')
  : tr('Nächste Frage', 'Next question', 'Pergunta seguinte');
 return `<p class="tag">${progress}</p>${meter(results.length, questions.length)}
 <h2 tabindex="-1" class="session-heading">${esc(quiz.q)}</h2>${resource}
 <div role="group" aria-label="${tr('Antwortmöglichkeiten', 'Answer choices', 'Opções de resposta')}">${choices}</div>
 <div id="round-feedback" role="status" tabindex="-1">${feedback}</div>
 <div class="inline gap session-actions">${checked
  ? btn(next, "changePracticeRound('next')", 'primary') + link('lektion/' + goal.id, tr('Lektion ansehen', 'See lesson', 'Ver a lição'), 'btn')
  : `<button type="button" class="primary" onclick="changePracticeRound('check')" ${selected === null ? 'disabled' : ''}>
   ${tr('Antwort prüfen', 'Check answer', 'Verificar resposta')}</button>`}</div>`;
}

function practiceRoundSummary(session) {
 const { questions, results, route, module } = session;
 if (!questions.length) {
  return `<h2 tabindex="-1" class="session-heading">${tr('Keine Fragen offen', 'No questions waiting', 'Sem perguntas pendentes')}</h2>
  <p>${tr('Du kannst eine gemischte Runde starten oder deinen Lernstand ansehen.', 'You can start a mixed round or view your progress.', 'Podes iniciar uma ronda mista ou ver o teu progresso.')}</p>
  <div class="inline gap session-actions">${link('ueben/mixed', tr('Gemischte Runde', 'Mixed round', 'Ronda mista'), 'btn primary')}
  ${link('wiederholen', tr('Zum Lernstand', 'See progress', 'Ver progresso'), 'btn')}</div>`;
 }
 const score = results.filter(Boolean).length;
 const toReview = questions.filter((_, i) => !results[i]);
 const nextGoals = toReview.length ? toReview : [questions[0]];
 return `<h2 tabindex="-1" class="session-heading">${tr('Runde beendet', 'Round complete', 'Ronda concluída')}</h2>
 <p>${tr(`${score} von ${questions.length} richtig`, `${score} out of ${questions.length} correct`, `${score} em ${questions.length} certas`)}</p>
 ${meter(score, questions.length)}
 <h3>${toReview.length
  ? tr('Diese Lernziele wiederholen', 'Review these goals', 'Rever estes objetivos')
  : tr('Jetzt selbst erklären', 'Explain it yourself', 'Explica por palavras tuas')}</h3>
 <ul>${nextGoals.map(({ goal }) => `<li><strong>${esc(goal.title)}</strong>
 <div class="inline gap">${link('lektion/' + goal.id, tr('Lektion', 'Lesson', 'Lição'), 'chip')}
 ${link('aufgabe/' + goal.id, tr('Schreibaufgabe', 'Writing task', 'Tarefa escrita'), 'chip')}</div></li>`).join('')}</ul>
 <div class="inline gap session-actions">
 ${btn(tr('Neue Runde', 'New round', 'Nova ronda'), `go('${route}')`, 'primary')}
 ${link('wiederholen', tr('Zum Lernstand', 'See progress', 'Ver progresso'), 'btn')}
 ${module ? link('karten/' + module.id, tr('Karteikarten', 'Flashcards', 'Cartões de estudo'), 'btn') : ''}
 </div>`;
}

function changePracticeRound(action, option) {
 const session = practiceSession;
 const panel = document.querySelector('#practice-round');
 if (!panel || location.hash !== '#' + session?.route) return;
 const question = session.questions[session.index];
 if (!question) return;

 const sourceOpen = panel.querySelector('.round-source')?.open;
 const checked = session.index < session.results.length;
 let focus = '.session-heading';
 if (action === 'choose' && !checked && question.options.includes(option)) {
  session.selected = option;
  focus = '#round-choice-' + option;
 } else if (action === 'check' && !checked && session.selected !== null) {
  const correct = session.selected === question.goal.quiz.correct;
  session.results.push(correct);
  db.facts[question.goal.id] = correct;
  save();
  focus = '#round-feedback';
 } else if (action === 'next' && checked) {
  session.index++;
  session.selected = null;
 } else {
  return;
 }

 panel.innerHTML = practiceRoundBody(session);
 if (sourceOpen && action !== 'next') panel.querySelector('.round-source').open = true;
 panel.querySelector(focus)?.focus();
}

function topicCards(arg) {
 const module = modules.find(m => m.id === arg);
 if (!module) return cards(arg);
 const goals = moduleItems(module);
 const index = Math.max(0, goals.findIndex(goal => goal.id === db.last));
 topicCardSession = { route: 'karten/' + arg, module, goals, index, flipped: false };
 return `<div class="narrow">${link('lektion/' + goals[index].id, module.title, 'back')}
 ${intro(module.id + ' · ' + module.title, tr('Karteikarten', 'Flashcards', 'Cartões de estudo'),
  tr('Antworte laut in eigenen Worten. Vergleiche dann deine Antwort mit der Rückseite.',
   'Answer aloud in your own words. Then compare your answer with the back of the card.',
   'Responde em voz alta por palavras tuas. Depois compara a tua resposta com o verso do cartão.'))}
 <section id="topic-cards">${topicCardsBody(topicCardSession)}</section></div>`;
}

function topicCardsBody({ module, goals, index, flipped }) {
 const goal = goals[index];
 const previous = tr('Vorherige Karte', 'Previous card', 'Cartão anterior');
 const next = tr('Nächste Karte', 'Next card', 'Cartão seguinte');
 const counter = tr(`Karte ${index + 1} von ${goals.length}`, `Card ${index + 1} of ${goals.length}`, `Cartão ${index + 1} de ${goals.length}`);
 return `<div class="panel session-card">
 <p class="tag">${counter}</p>
 <h2 class="session-heading" tabindex="-1">${esc(goal.question)}</h2>
 ${material(goal)}
 <div id="topic-card-answer" ${flipped ? '' : 'hidden'}>${flipped ? `<div class="note">
 <strong>${tr('Eine mögliche Antwort', 'One possible answer', 'Uma resposta possível')}</strong>
 <p>${esc(goal.model)}</p></div>` : ''}</div>
 <button type="button" class="${flipped ? '' : 'primary'}" id="topic-card-flip" aria-expanded="${flipped}"
 aria-controls="topic-card-answer" onclick="changeTopicCard('flip')">${flipped
  ? tr('Antwort ausblenden', 'Hide answer', 'Ocultar resposta')
  : tr('Antwort aufdecken', 'Show answer', 'Mostrar resposta')}</button></div>
 <div class="inline gap session-actions">
 <button type="button" onclick="changeTopicCard('previous')" ${index === 0 ? 'disabled' : ''}>${previous}</button>
 <button type="button" onclick="changeTopicCard('next')" ${index + 1 === goals.length ? 'disabled' : ''}>${next}</button>
 ${link('ueben/' + module.id, tr('Thema üben', 'Practise this topic', 'Praticar este tema'), 'btn primary')}
 ${link('lektion/' + goal.id, tr('Lektion ansehen', 'See lesson', 'Ver a lição'), 'btn')}
 </div>`;
}

function changeTopicCard(action) {
 const session = topicCardSession;
 const panel = document.querySelector('#topic-cards');
 if (!panel || location.hash !== '#' + session?.route) return;
 let focus = '.session-heading';
 if (action === 'flip') {
  session.flipped = !session.flipped;
  focus = '#topic-card-flip';
 } else if (action === 'previous' && session.index > 0) {
  session.index--;
  session.flipped = false;
 } else if (action === 'next' && session.index + 1 < session.goals.length) {
  session.index++;
  session.flipped = false;
 } else {
  return;
 }
 panel.innerHTML = topicCardsBody(session);
 panel.querySelector(focus)?.focus();
}
