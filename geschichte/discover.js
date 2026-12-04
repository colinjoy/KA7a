const discovery = (() => {
  const {sources, types, points, phases, ranks, periods, events, epochs, assessment} = activities;

  function result(key, correct, total) {
    db.extra ??= {};
    db.extra.discovery ??= {};
    const previous = db.extra.discovery[key];
    db.extra.discovery[key] = {last: correct, best: Math.max(previous?.best ?? 0, correct), total, attempts: (previous?.attempts ?? 0) + 1};
    save();
  }

  function feedback(element, correct, text) {
    element.className = 'dis-feedback feedback ' + (correct ? 'good' : 'bad');
    element.textContent = text;
  }

  function choices(labels) {
    return '<option value="">' + tr("Bitte auswählen", "Choose an answer", "Escolhe uma opção") + '</option>' + labels.map((label, index) => '<option value="' + index + '">' + label + '</option>').join('');
  }

  function matching(key, title, lead) {
    const [rows, shared] = assessment[key];
    return '<section class="box dis-match"><h2>' + title + '</h2><p>' + lead + '</p><form onsubmit="return discovery.grade(event,\'' + key + '\')">' +
      rows.map(([question,,, labels]) => '<div class="dis-match-row"><label><span>' + question + '</span><select required>' + choices(labels ?? shared) + '</select></label><p class="dis-row-result" hidden></p></div>').join('') +
      '<div class="dis-actions"><button class="primary" type="submit">' + tr("Prüfen", "Check", "Verificar") + '</button><button type="reset" onclick="discovery.clear(this.form)">' + tr("Neu versuchen", "Try again", "Tentar de novo") + '</button></div><p class="dis-feedback" role="status"></p></form></section>';
  }

  function grade(event, key) {
    event.preventDefault();
    const [rows] = assessment[key];
    const form = event.currentTarget;
    let correct = 0;
    form.querySelectorAll('.dis-match-row').forEach((row, i) => {
      const match = Number(row.querySelector('select').value) === rows[i][1];
      correct += Number(match);
      const note = row.querySelector('.dis-row-result');
      note.hidden = false;
      note.className = 'dis-row-result ' + (match ? 'dis-right' : 'dis-wrong');
      note.textContent = (match ? tr("Richtig. ", "Correct. ", "Certo. ") : tr("Prüfe deine Zuordnung. ", "Check your choice. ", "Revê a tua escolha. ")) + rows[i][2];
    });
    feedback(form.querySelector('[role=status]'), correct === rows.length, correct + tr(" von ", " out of ", " em ") + rows.length + tr(" richtig.", " correct.", " certas."));
    result(key, correct, rows.length);
    return false;
  }

  function clear(form) {
    form.querySelectorAll('.dis-feedback, .dis-row-result').forEach(item => {
      item.textContent = '';
      if (item.classList.contains('dis-row-result')) item.hidden = true;
    });
  }

  function card(index) {
    const source = sources[index];
    return '<article class="box dis-source"><div><h2>' + source.title + '</h2><p>' + source.context + '</p>' +
      (source.file ? figure(source.file) : '<blockquote>' + source.sample + '</blockquote>') +
      '</div><div><h3>' + tr("Quelle untersuchen", "Explore the source", "Explora a fonte") + '</h3><form onsubmit="return discovery.checkSource(event,' + index + ')">' +
      '<label>' + tr("Wie ordnest du das Material ein?", "What kind of source is this?", "Que tipo de fonte é esta?") + '<select required>' + choices(types) + '</select></label>' +
      '<label>' + source.question + '<select required>' + choices(source.options) + '</select></label>' +
      '<div class="dis-actions"><button class="primary" type="submit">' + tr("Prüfen", "Check", "Verificar") + '</button><button type="reset" onclick="discovery.clear(this.form)">' + tr("Neu versuchen", "Try again", "Tentar de novo") + '</button></div>' +
      '<div class="dis-feedback" role="status"></div></form></div></article>';
  }

  function lab(index = 0) {
    return '<div class="stack"><div class="dis-tabs" aria-label="' + tr("Material wählen", "Choose a source", "Escolhe uma fonte") + '">' +
      sources.map((source, i) => '<button type="button" aria-pressed="' + (i === index) + '" onclick="discovery.showSource(this,' + i + ')">' + source.title + '</button>').join('') +
      '</div><div data-dis-source>' + card(index) + '</div></div>';
  }

  function showSource(button, index) {
    button.parentElement.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', item === button));
    button.parentElement.nextElementSibling.innerHTML = card(index);
  }

  function checkSource(event, index) {
    event.preventDefault();
    const form = event.currentTarget;
    const source = sources[index];
    const values = [...form.querySelectorAll('select')].map(select => Number(select.value));
    const type = values[0] === source.type;
    const conclusion = values[1] === source.answer;
    const note = form.querySelector('[role=status]');
    note.className = 'dis-feedback feedback ' + (type && conclusion ? 'good' : 'bad');
    note.innerHTML = '<p><strong>' + (type ? tr("Quellenart richtig.", "Correct source type.", "Tipo de fonte correto.") : tr("Quellenart prüfen.", "Check the source type.", "Revê o tipo de fonte.")) + '</strong> ' + source.typeWhy + '</p>' +
      '<p><strong>' + (conclusion ? tr("Aussage richtig.", "Correct conclusion.", "Conclusão correta.") : tr("Aussage prüfen.", "Check your conclusion.", "Revê a tua conclusão.")) + '</strong> ' + source.why + '</p>';
    result('source-' + index, Number(type) + Number(conclusion), 2);
    return false;
  }

  function placement(kind) {
    const epoch = kind === 'epochs';
    const tasks = epoch ? epochs : events;
    return '<section class="box dis-placement" data-dis-kind="' + kind + '"><h2>' + (epoch ? tr("Epochen als Zeiträume setzen", "Find the period", "Localiza a época") : tr("Ereignisse als Punkte setzen", "Place the event", "Localiza o acontecimento")) + '</h2>' +
      '<label>' + tr("Wähle ", "Choose ", "Escolhe ") + (epoch ? tr("eine Epoche", "a period", "uma época") : tr("ein Ereignis", "an event", "um acontecimento")) + '<select onchange="discovery.resetPlacement(this);this.parentElement.nextElementSibling.textContent=this.selectedOptions[0].textContent">' +
      tasks.map(([title], index) => '<option value="' + index + '">' + title + '</option>').join('') + '</select></label>' +
      '<p class="dis-selection">' + tasks[0][0] + '</p><p class="meta">' + tr("Früher → später. Tippe auf den passenden Zeitraum. Die Abstände sind vereinfacht.", "Earlier → later. Tap a time span. The scale is approximate.", "Do mais antigo ao mais recente. Toca num intervalo. A escala é aproximada.") + '</p>' +
      '<div class="dis-axis ' + (epoch ? 'dis-epoch-axis' : 'dis-event-axis') + '">' +
      periods.map((period, index) => '<button type="button" onclick="discovery.place(this,' + index + ')" aria-pressed="false">' + period + '</button>').join('') +
      '</div><p class="dis-feedback" role="status"></p></section>';
  }

  function resetPlacement(select) {
    const section = select.closest('.dis-placement');
    section.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed','false'));
    section.querySelector('[role=status]').textContent = '';
  }

  function place(button, position) {
    const section = button.closest('.dis-placement');
    const key = section.dataset.disKind;
    const index = Number(section.querySelector('select').value);
    const task = (key === 'epochs' ? epochs : events)[index];
    const match = position === task[1];
    section.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', item === button));
    feedback(section.querySelector('[role=status]'), match, (match ? tr("Richtig. ", "Correct. ", "Certo. ") : tr("Passender Abschnitt: ", "Correct interval: ", "Intervalo correto: ") + periods[task[1]] + '. ') + task[2]);
    result(key + '-' + index, Number(match), 1);
  }

  function choose(button, group, index) {
    const parent = button.closest('[data-dis-group]');
    parent.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', item.dataset.disIndex === String(index)));
    const [title, body] = group === 'map' ? [points[index][0], points[index][3]] : (group === 'cycle' ? phases : ranks)[index];
    const panel = parent.querySelector('[role=status]');
    panel.innerHTML = '<strong>' + title + '</strong><p>' + body + '</p>';
  }

  function explorer(group, values, graphic = '') {
    return '<div data-dis-group class="dis-explorer">' + graphic + '<div class="dis-tabs" aria-label="' + tr("Eintrag wählen", "Pick an item", "Escolhe uma opção") + '">' +
      values.map(([label], index) => '<button type="button" data-dis-index="' + index + '" aria-pressed="' + (index === 0) + '" onclick="discovery.choose(this,\'' + group + '\',' + index + ')">' + label + '</button>').join('') +
      '</div><div class="note dis-reading" role="status"><strong>' + values[0][0] + '</strong><p>' + values[0][group === 'map' ? 3 : 1] + '</p></div></div>';
  }

  function river() {
    const graphic = '<div class="dis-map"><img src="' + imagePath('map.svg') + '" width="840" height="510" alt="' + tr("Schematische Karte Ägyptens. Der Nil fließt von Assuan über Theben und Gizeh zum Delta und ins Mittelmeer.", "Map of Egypt. The Nile flows from Aswan past Thebes and Giza to the delta and the Mediterranean.", "Mapa do Egito. O Nilo passa por Assuão, Tebas e Gizé até ao delta e ao Mediterrâneo.") + '">' +
      points.map(([title,x,y], index) => '<button type="button" class="dis-point" data-dis-index="' + index + '" aria-label="' + title + tr(" auf der Karte erkunden", " on the map", " no mapa") + '" aria-pressed="' + (index === 0) + '" style="left:' + x + '%;top:' + y + '%" onclick="discovery.choose(this,\'map\',' + index + ')">' + (index + 1) + '</button>').join('') +
      '</div>';
    return '<div class="stack"><section class="box"><h2>' + tr("Vom Süden zum Delta", "From the south to the delta", "Do sul até ao delta") + '</h2><p>' + tr("Wähle einen Ort auf der Karte oder in der Liste.", "Pick a place on the map or in the list.", "Escolhe um local no mapa ou na lista.") + '</p>' + explorer('map',points,graphic) +
      '</section><section class="box"><h2>' + tr("Jahresrhythmus am Nil", "A year on the Nile", "Um ano no Nilo") + '</h2><p>' + tr("Entdecke die drei Jahreszeiten der Bauern. Jede Flut verlief etwas anders.", "Explore the three farming seasons. Floods varied each year.", "Explora as três estações agrícolas. A cheia variava de ano para ano.") + '</p>' +
      explorer('cycle',phases,figure('cycle.svg')) + '</section>' +
      matching('cycle',tr("Die Phasen zuordnen", "Match the seasons", "Liga as estações às tarefas"),tr("Was geschah in welcher Jahreszeit?", "What happened in each season?", "O que acontecia em cada estação?")) +
      matching('challenges',tr("Auf Probleme reagieren", "Solve the problems", "Resolve os problemas"),tr("Wie lösten die Ägypter jedes Problem?", "How did Egyptians solve each problem?", "Como resolviam os egípcios cada problema?")) + '</div>';
  }

  function professions() {
    return '<div class="stack"><section class="box"><h2>' + tr("Rang und Aufgaben", "Rank and roles", "Posição e funções") + '</h2><p>' + tr("Wähle eine Stufe. Die Pyramide zeigt typische Gruppen. Ihre Macht und Aufgaben änderten sich mit der Zeit.", "Pick a level. The pyramid shows typical groups. Their power and jobs changed over time.", "Escolhe um nível. A pirâmide mostra grupos típicos. O poder e as tarefas de cada grupo variavam ao longo do tempo.") + '</p>' +
      explorer('ranks',ranks,figure('pyramid.svg')) +
      '</section>' + matching('occupations',tr("Wer macht was?", "Who does what?", "Quem faz o quê?"),tr("Ordne jedem Beruf seine Aufgabe zu. Wie halfen zwei davon, die Menschen zu ernähren?", "Match each job to a task. How did two of these jobs help feed people?", "Liga cada profissão a uma tarefa. Como é que duas delas ajudavam a alimentar a população?")) + '</div>';
  }

  function time() {
    return '<div class="stack">' + placement('events') + placement('epochs') +
      matching('order',tr("Vom ältesten zum jüngsten Ereignis", "From earliest to latest", "Do mais antigo ao mais recente"),tr("Wähle jedes Ereignis einmal.", "Use each event once.", "Usa cada acontecimento uma só vez.")) +
      matching('century',tr("Jahre und Jahrhunderte", "Years and centuries", "Anos e séculos"),tr("Achte auf Jahre mit 00 am Ende. Steht dort v. Chr. oder n. Chr.?", "Watch out for years ending in 00. Check whether the dates are BC or AD.", "Atenção aos anos que acabam em 00. Confirma se são antes ou depois de Cristo.")) +
      '<p class="meta">' + tr("Die Daten gelten ungefähr für Europa und den Mittelmeerraum. Je nach Ort verlief der Wandel anders.", "These dates are a guide for Europe and the Mediterranean. Changes happened at different times in different places.", "As datas servem de guia para a Europa e o Mediterrâneo. As mudanças ocorreram em alturas diferentes em cada região.") + '</p>' +
      '</div>';
  }

  function render(route, arg) {
    const views = {
      labor: [tr("Quellenlabor", "Source lab", "Laboratório de fontes"), tr("Wähle eine Quelle aus. Was kannst du damit belegen?", "Pick a source. What can you prove with it?", "Escolhe uma fonte. O que consegues provar com ela?"), () => lab(sources[Number(arg)] ? Number(arg) : 0)],
      zeit: [tr("Zeitstrahl und Jahrhunderte", "Timeline and centuries", "Linha do tempo e séculos"), tr("Finde Ereignisse auf dem Zeitstrahl. Ordne dann Jahre und Jahrhunderte zu.", "Find events on the timeline. Then match years to centuries.", "Localiza acontecimentos na linha do tempo. Depois liga os anos aos séculos."), time],
      nil: [tr("Der Nil", "The Nile", "O Nilo"), tr("Folge dem Nil. Wie half die Flut den Bauern?", "Follow the Nile. How did the flood help farmers?", "Segue o Nilo. Como é que a cheia ajudava os agricultores?"), river],
      berufe: [tr("Gesellschaft und Berufe", "Society and jobs", "Sociedade e profissões"), tr("Wer hatte Macht? Wer übernahm welche Aufgaben?", "Who had power? Who did which jobs?", "Quem tinha poder? Que tarefas cabiam a cada grupo?"), professions]
    };
    const [title, lead, content] = views[route];
    return '<div class="discovery">' + link('ueben',tr("Zurück zu Üben", "Back to practice", "Voltar à prática"),'back') + intro(tr("Üben", "Practice", "Praticar"),title,lead) + content() + '</div>';
  }

  return {render, grade, clear, showSource, checkSource, resetPlacement, place, choose};
})();

function discover(route, arg) {
  return discovery.render(route, arg);
}
