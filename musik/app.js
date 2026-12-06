'use strict'
const $ = s=>document.querySelector(s)
const all = bank.flat()
const icon = n=>icons[n]||''
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num = i=>String(i).padStart(2,'0')
const btn = (label,act,cls='secondary',extra='')=>`<button class="${cls}" data-act="${act}" ${extra}>${label}</button>`
const link = (label,url,cls='secondary')=>`<a class="${cls}" href="#${url}">${label}</a>`
const play = (n,label='Anhören')=>btn(icon('play')+label,'play:'+n,'listen')
const mix = list=>{
  const a=list.slice()
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
}
const day=86400000
const storage='taktklar-v1'
let db={history:{}}, local=true, session, route, topic, card=0, flipped=false
try{db=JSON.parse(localStorage.getItem(storage))||db}catch{local=false}
function save(){
  try{localStorage.setItem(storage,JSON.stringify(db))}catch{local=false}
  if(!local)notice('Dein Browser blockiert den Speicher. Dein Stand gilt nur für diese Sitzung.')
}
const state=q=>db.history[q.id]
const correct=q=>state(q)?.ok
const weak=()=>all.filter(q=>state(q)&&!correct(q))
const due=()=>all.filter(q=>correct(q)&&state(q).due<=Date.now())
const percent=qs=>Math.round(qs.filter(correct).length*100/qs.length)
const essential=q=>q.audio||['open','pattern','kit'].includes(q.type)
const mastered=qs=>percent(qs)>=80 && qs.filter(essential).every(correct) && !qs.some(q=>state(q)&&!correct(q))
const ready=()=>bank.every(mastered)&&db.exam>=80&&!due().length
function record(q,ok){
  // Repeating a card early must not postpone the scheduled review.
  if(ok && correct(q) && state(q).due>Date.now())return
  const streak=ok?(state(q)?.streak||0)+1:0
  db.history[q.id]={ok,streak,due:Date.now()+day*[0,1,3,7][Math.min(streak,3)]}
  save()
}
let noticeTimer
function notice(msg){
  $('#status').textContent=msg
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('#status').textContent='',5200)
}
const nav=[['start','house','Übersicht'],['lernen','book-open','Lernen'],['ueben','dumbbell','Üben'],['pruefung','clipboard-check','Prüfung'],['material','files','Material']]
function header(){
  const section=route==='runde'?(session?.exam?'pruefung':'ueben'):['karten','rocksong'].includes(route)?'lernen':route
  $('header').innerHTML=`<div class="bar"><a class="brand" href="#start"><img src="assets/logo.svg" alt="">Musik #1</a><nav aria-label="Hauptmenü">${nav.map(([url,i,label])=>`<a href="#${url}" ${section===url?'aria-current="page"':''}>${icon(i)}${label}</a>`).join('')}</nav>
  ${languageSelector()}<a class="progress" href="#fortschritt" aria-label="Lernfortschritt ${percent(all)} Prozent"><span class="ring" style="--p:${percent(all)}%"></span>${percent(all)} %</a></div>`
}
function view(html,reset=true){
  header()
  $('main').innerHTML=html
  if(reset){window.scrollTo(0,0);$('main').focus({preventScroll:true})}
}
const title=(label,sub='')=>`<h1>${label}</h1>${sub?`<p class="lead">${sub}</p>`:''}`
const art=t=>`<img class="art" src="${['guitar','drums'].includes(t.art)?'art':'assets'}/${t.art}.svg" alt="">`
const bar=qs=>`<div class="meter"><i style="width:${percent(qs)}%"></i></div>`
function grid(mode){
  return `<div class="grid">${topics.map((t,i)=>`<a class="topic" href="#${mode}/${i}"><div class="scene" style="background:${t.color}">${art(t)}</div>
    <div class="caption"><h3>${t.title}${mastered(bank[i])?icon('circle-check'):''}</h3><p>${t.desc}</p>
    <div class="row">${bar(bank[i])}<small>${percent(bank[i])} %</small></div></div></a>`).join('')}</div>`
}
function home(){
  const t=bank.findIndex(b=>!mastered(b))
  const started=all.some(state)||db.last!=null
  const next=bank[db.last]&&!mastered(bank[db.last])?db.last:Math.max(0,t)
  view(`<section class="hero"><div><span class="eyebrow">${icon('music-2')} Musik · Klasse 7</span>
  <h1>Fit für deine<br><span>Musikarbeit.</span></h1>
  <p>Entdecke die Themen, trainiere dein Gehör und teste dein Wissen.</p>
  <div class="actions">${link(icon('play')+(started?'Weiterlernen':'Lernen starten'),'lernen/'+next,'primary')}${link(icon('headphones')+'Hörtraining','ueben/audio','outline')}</div></div>
  <img src="assets/cover.svg" alt=""></section>
  ${weak().length||due().length?`<div class="panel row wrap"><strong>${weak().length} Fehler · ${due().length} fällige Aufgaben</strong>${link('Jetzt wiederholen','ueben/review')}</div>`:''}
  <div class="sectionhead"><h2>Deine Themen</h2>${link(icon('chart-no-axes-column')+'Fortschritt','fortschritt','plain')}</div>${grid('lernen')}${rockCard()}`)
}
function kit(quiz=false){
  return `<div class="kit ${quiz?'quiz':''}">${kitSVG}<div class="actions">${parts.map((n,i)=>btn((i+1)+(quiz?'':' · '+n),(quiz?'choose:':'hit:')+i,'secondary')).join('')}</div>
  ${quiz?'':'<p id="part" aria-live="polite">Wähle ein Teil aus, um seinen Klang zu hören.</p>'}</div>`
}
const bodyName=n=>n?sounds[n-1]:'Pause'
let bpm=84, beats=[17,0,16,18,17,0,16,19]
function rhythm(){
  return `<div class="actions">${[16,19,18,17].map(n=>play(n,bodyName(n))).join('')}</div>
  <p>Klatschen klingt hell und breit, Schnipsen kurz und hoch. Beim Patschen klingt die Hand auf der Hose dumpfer. Beim Stampfen hörst du einen tiefen Stoß.</p>
  <div class="rhythm"><h2>Dein Rhythmus</h2><p>Ändere die Schläge und spiele mit. „&amp;“ bedeutet „und“. Eine Pause ist still.</p>
  <div class="beats">${beats.map((n,i)=>`<button data-act="beat:${i}"><b>${i%2?'&amp;':i/2+1}</b>${bodyName(n)}</button>`).join('')}</div>
  <div class="actions">${btn(icon('play')+'Abspielen','loop','primary')}<label>Tempo <output>${bpm}</output> BPM <input aria-label="Tempo in Schlägen pro Minute" type="range" min="50" max="140" value="${bpm}"></label></div></div>`
}
const playPattern=i=>btn(icon('play')+'Takt anhören','pattern:'+i,'listen')
function listeningPrompt(audio){
  if(audio===22||audio===23)return longPlayer(audio)
  if(!audio)return ''
  return Array.isArray(audio)
    ? `<div class="actions comparison">${audio.map((n,i)=>play(n,'Fassung '+'AB'[i])).join('')}</div>`
    : play(audio,'Beispiel anhören')
}
const concertTable=`<table><thead><tr><th>Aspekt</th><th>Sinfoniekonzert im Saal</th><th>Rockkonzert im Freien</th></tr></thead>
  <tbody>
  <tr><th>Besetzung</th><td>Streicher, Bläser und Schlagwerk spielen zusammen.</td><td>Eine Band verbindet Gesang, E-Gitarre, Bass und Schlagzeug.</td></tr>
  <tr><th>Absprachen</th><td>Die Dirigentin zeigt nach der Pause den Einsatz an.</td><td>Der Schlagzeuger zählt ein. Die Band achtet auf seine Schläge.</td></tr>
  <tr><th>Klang</th><td>Der Saal trägt den Klang. Auch leise Stellen sind gut zu hören.</td><td>Über Lautsprecher erreicht die Stimme auch die hinteren Reihen.</td></tr>
  <tr><th>Publikum</th><td>Viele hören still zu und klatschen am Ende des Werks.</td><td>Fans singen den Refrain mit. Die Band lässt dafür eine Lücke.</td></tr>
  </tbody></table><p>Das sind zwei mögliche Situationen. Auch ein Orchester kann im Freien verstärkt spielen. Auch bei einem Rockkonzert kann das Publikum still zuhören.</p>`
function comparison(){
  return `${listeningPrompt([20,21])}
  <details><summary>Vergleiche deine Beobachtungen</summary>
  <p><strong>Gemeinsam.</strong> Beide Melodien beginnen mit H – D – E – D. Sie steigen erst an und gehen dann einen Schritt zurück. Die Tonfolge und das Tempo bleiben gleich.</p>
  <p><strong>Fassung A.</strong> Die erste Violine verbindet die Töne fast ohne Lücke. Die anderen Streicher halten ihre Töne länger. Das kann fließend wirken.</p>
  <p><strong>Fassung B.</strong> Die E-Gitarre spielt die Melodietöne kürzer. E-Bass und Schlagzeug setzen deutliche Akzente. Das kann antreibend wirken, obwohl beide Fassungen 120 Schläge pro Minute haben.</p>
  <p><strong>Fazit.</strong> Das Streichquartett erinnert an Kammermusik, die Band an Rock. Was du hörst, ist die Gestaltung der jeweiligen Fassung. Ob die Melodie ursprünglich für eine Band geschrieben wurde, bleibt offen.</p>
  </details>`
}
function lesson(i){
  const t=topics[i]
  db.last=i;save()
  const feature=[
    comparison(),
    '',kit(),`<div class="song" id="form">${sections.map(n=>`<b class="${n}">${n}</b>`).join('')}</div>
    <p>Hör dir den Mini-Song an. Hier übernimmt eine Gitarre die Melodie der Singstimme. Verfolge, wann der Refrain zurückkommt.</p>
    <div class="actions">${btn(icon('play')+'Song anhören','form','listen')}<strong id="now" aria-live="polite"></strong></div>`,
    `<div class="song">${[1,2,3].map(()=>'<b class="Refrain">E E G A · E B A</b>').join('')}</div><p>Die Grundtöne derselben Figur hörst du dreimal. Der Punkt zeigt eine Lücke. Den genauen Rhythmus hörst du im Beispiel.</p><div class="actions">${play(12,'Riff')}${play(13,'Sololinie')}${play(14,'Riff in der Band')}</div>`,rhythm()
  ][i]
  view(`<article>${link(icon('chevron-left')+'Alle Themen','lernen','plain')}${title(t.title)}
  <div class="actions tabs"><b>Lerntext</b>${link(icon('layers')+'Karteikarten','karten/'+i,'plain')}${link(icon('dumbbell')+'Üben','ueben/'+i,'plain')}</div>
  ${i===3?rockCard():''}<section class="panel lesson">${t.lessons.map(([h,p],j)=>`<section class="unit">${i===1&&j>0&&j<=instruments.length?`<img src="art/${instruments[j-1]}.svg" alt="${h}">`:''}<h2>${h}</h2><p>${p}</p>
    ${!j?feature:i===0&&j===4?concertTable:i===1&&j<=4?play(j):i===2&&j<=7?play(j+4):i===2?play(4,'Groove hören')+(j===8?grooveChart():''):i===1&&j===6?play(14,'Band hören'):''}
    ${i===1&&!j?`<div class="actions">${play(14,'Band hören')}${play(15,'Duo hören')}</div>`:''}</section>`).join('')}
    <aside><b>${icon('lightbulb')} Lerntipp</b>${t.tip}</aside></section>
    <div class="actions">${link('Thema üben','ueben/'+i,'primary')}${link('Karteikarten','karten/'+i)}</div></article>`)
}
function flash(){
  stop()
  const list=topics[topic].lessons
  const [h,p]=list[card]
  view(`<article>${link(icon('chevron-left')+topics[topic].title,'lernen/'+topic,'plain')}${title('Karteikarten','Antworte laut in eigenen Worten. Vergleiche dann mit der Rückseite.')}
  <div class="panel center"><small>Karte ${card+1} von ${list.length}</small><h2>${h}</h2>
  ${topic===0&&card===0?listeningPrompt([20,21]):''}
  ${flipped?`<p>${topic===0&&card===0?bank[0][7].why:p}</p>`+btn('Vorderseite','flip'):btn('Antwort zeigen','flip','primary')}</div>
  <div class="row">${btn('Zurück','previous','secondary',card?'':'disabled')}${card===list.length-1?link('Zum Üben','ueben/'+topic,'primary'):btn('Nächste Karte','nextcard','primary')}</div></article>`,false)
}
function practice(){
  view(title('Üben','Wähle eine Trainingsart oder übe ein einzelnes Thema.')+`<div class="modes">${[['headphones','Hörtraining','Instrumente, Riffs und Rhythmen','audio'],['rotate-ccw','Wiederholen',weak().length+' Fehler · '+due().length+' fällig','review'],['shuffle','Gemischte Runde','Zwei Aufgaben pro Thema','mixed']].map(([i,h,p,k])=>`<a href="#ueben/${k}" class="panel">${icon(i)}<h3>${h}</h3>${p}</a>`).join('')}</div><h2>Nach Thema üben</h2>`+grid('ueben'))
}
function progress(){
  view(`<article>${title('Dein Fortschritt','Jede Aufgabe zählt einmal. Entscheidend ist deine letzte Antwort.')}
  <div class="panel"><h2>${icon('trophy')} ${ready()?'Bereit für die Musikarbeit!':bank.filter(mastered).length+' von 6 Themen sicher'}</h2>
  <p>Ein Thema gilt als sicher, wenn du mindestens 80 % seiner Aufgaben richtig gelöst hast, alle Hör-, Rhythmus-, Drumset-Bild- und offenen Aufgaben gelöst sind und kein Fehler offen ist.</p>
  <p>Für die Prüfungsreife brauchst du sechs sichere Themen, keine fälligen Wiederholungen und mindestens 80 % im letzten Probelauf. Offene Antworten bewertest du selbst.</p>
  <strong>Letzte Prüfung · ${db.exam==null?'Noch nicht abgelegt':db.exam+' %'}</strong></div>
  ${topics.map((t,i)=>`<a href="#ueben/${i}" class="stat"><div class="row"><strong>${t.title}</strong><small>${mastered(bank[i])?'✓ Sicher · ':''}${bank[i].filter(correct).length} / ${bank[i].length}</small></div>${bar(bank[i])}</a>`).join('')}
  <h2>Wiederholen</h2><p>Fehler kannst du sofort verbessern. Richtige Antworten kommen nach einem, drei und dann jeweils sieben Tagen wieder.</p>
  <div class="actions">${link('Fehler ('+weak().length+') · Fällig ('+due().length+')','ueben/review','primary')}${link('Zur Prüfung','pruefung')}</div>
  <p class="sub">Dein Stand bleibt in diesem Browser auf diesem Gerät.</p></article>`)
}
const pdfs=[['lernheft','Lernheft'],['aufgaben','Übungsblätter'],['loesungen','Lösungen zu den Übungen'],['pruefung-a','Probeprüfung A'],['muster-a','Musterlösung A'],['pruefung-b','Probeprüfung B'],['muster-b','Musterlösung B'],['seven-nation-army','Seven Nation Army · Arbeitsblatt'],['seven-nation-army-loesung','Seven Nation Army · Lösung']]
function material(){
  view(title('Material','Öffne die A4-Dokumente zum Drucken oder spiele die nummerierten Beispiele zu den Aufgaben ab.')+
    `<div class="columns"><section class="panel"><h2>Zum Ausdrucken</h2>${pdfs.map(([f,n])=>`<a class="file" href="print/${f}.pdf" target="_blank" rel="noopener">${icon('file-text')}${n}<small>PDF</small></a>`).join('')}</section>
    <section class="panel"><h2>Hörbeispiele</h2><div class="tracks">${sounds.map((_,i)=>play(i+1,'Nr. '+num(i+1))).join('')}</div></section></div>
    <section class="panel"><h2>Nr. 22 · Mit Zeitangabe hören</h2><p>Für die Formanalyse und die Probeprüfungen kannst du hier pausieren und zu einer bestimmten Stelle springen.</p>${longPlayer(22)}</section>
    ${rockCard()}
    <div class="actions"><a href="QUELLEN.txt" target="_blank">Quellen und Bildnachweise</a><a href="audio/README.md" target="_blank">Audio und Lizenzen</a></div>`)
}

function examIntro(){
  view(`<article>${title('Probeprüfung','18 Aufgaben aus allen sechs Themen · etwa 35 Minuten')}
    <div class="panel"><h2>So läuft es ab</h2><p>Lege Kopfhörer bereit. Du löst Bilder-, Hör- und Wissensaufgaben und formulierst eigene Antworten. Du kannst jedes Beispiel mehrfach abspielen.</p>
    <p>Mit „Abgeben“ schließt du die jeweilige Aufgabe ab. Lösungen siehst du erst am Ende. Vergleiche dann deine Texte ehrlich mit den Musterantworten. Für jede vollständig richtige Aufgabe gibt es einen Punkt.</p>
    <p>Bleibe bis zum Ende in der Prüfung. Beim Verlassen wird der Durchgang verworfen.</p>
    ${btn(icon('play')+'Prüfung starten','exam','primary')}</div>${link(icon('printer')+'Prüfungen zum Ausdrucken','material','plain')}</article>`)
}
function examSet(){
  const pick=a=>mix(a)[0]
  // Sample each competency, including explanation and application, on every run.
  const at=(t,...indices)=>bank[t][pick(indices)]
  return mix([
    at(0,2),at(0,3,7),at(0,4,9),
    at(1,4,5,6,7),pick(entryQuestions),at(1,14,15),
    at(2,0,1,2,3,4,5,6),at(2,7,8,9,10,11,12,13),at(2,16,17),
    formQuestion,at(3,0,2,4),at(3,6,7,8),
    at(4,0,1),at(4,3,5),at(4,6,7),
    at(5,2,3,8,9),at(5,4,7),at(5,6)
  ])
}
function begin(qs,exam=false,name='Übungsrunde'){
  stop()
  session={qs,exam,name,results:[],answers:[],review:false}
  if(!qs.length){
    view(`<article>${title('Alles aufgeholt!','Du hast gerade keine Fehler oder fälligen Aufgaben. Nach einer richtigen Antwort erscheint die Aufgabe frühestens morgen wieder.')}${link('Gemischte Runde','ueben/mixed','primary')}</article>`)
    return
  }
  next()
}
const current=()=>session.qs[session.results.length]
function next(){
  stop()
  const s=session,q=current()
  if(!q){
    if(s.exam){
      s.review=true
      return markNext()
    }
    return summary()
  }
  s.selection=[];s.locked=false;s.heard=new Set()
  s.options=mix(q.options||q.items||q.pairs?.map(p=>p[1])||[])
  if(q.type==='order'&&equal(q.items,s.options))s.options.reverse()
  const input={
    choice:()=>`<div class="options">${s.options.map((label,i)=>btn(`<b>${'ABCD'[i]}</b>${label}`,'choose:'+i,'option')).join('')}</div>`,
    open:()=>'<textarea aria-label="Deine Antwort" placeholder="Schreibe deine Antwort in eigenen Worten …" rows="5"></textarea>',
    match:()=>q.pairs.map(([name],i)=>`<label class="pair">${name}<select aria-label="${name}"><option value="">Auswählen …</option>${s.options.map(x=>`<option value="${esc(x)}">${x}</option>`).join('')}</select></label>`).join(''),
    kit:()=>kit(true),
    order:()=>'<p>Wähle die Teile der Reihe nach aus.</p><div id="builder"></div>',
    pattern:()=>playPattern(s.results.length)+'<p>Wähle die Klänge in der gehörten Reihenfolge aus.</p><div id="builder"></div>'
  }
  view(`<article class="round"><div class="row"><b>${s.exam?'Probeprüfung':s.name}</b><small>Aufgabe ${s.results.length+1} von ${s.qs.length}</small></div>
    <div class="meter"><i style="width:${s.results.length/s.qs.length*100}%"></i></div>
    <section class="panel"><small>${topics[q.t].title}</small><h1>${q.ask}</h1>
    <div id="input">${listeningPrompt(q.audio)}${q.picture?`<img class="identify" src="art/${q.picture}.svg" alt="Instrument zum Erkennen">`:''}${input[q.type]()}</div>
    <div id="feedback" aria-live="polite"></div><div id="submit">${btn(s.exam?'Abgeben':q.type==='open'?'Vergleichen':'Prüfen','submit','primary','disabled')}</div></section>
    ${link('Runde verlassen',s.exam?'pruefung':'ueben','plain')}</article>`)
  if($('#builder'))builder()
}
function builder(){
  const q=current(),a=session.selection,order=q.type==='order'
  const choices=order?session.options:[17,16,18,19,0]
  $('#builder').innerHTML=`<div class="sequence">${q.items.map((_,i)=>`<span>${a[i]==null?(q.type==='pattern'&&q.items.length===8?(i%2?'&amp;':i/2+1):i+1):order?choices[a[i]]:bodyName(a[i])}</span>`).join('')}</div>
  <div class="actions">${choices.map((x,i)=>btn(order?x:bodyName(x),'add:'+(order?i:x),'secondary',a.length===q.items.length||(order&&a.includes(i))?'disabled':'')).join('')}
  ${btn(icon('undo-2')+'Zurück','undo','plain',!a.length?'disabled':'')}</div>`
}
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function answer(){
  const q=current(),a=session.selection
  if(q.type==='match')return Array.from(document.querySelectorAll('.pair select'),el=>el.value)
  if(q.type==='open')return $('textarea').value.trim()
  if(q.type==='choice')return session.options[a[0]]
  if(q.type==='order')return a.map(i=>session.options[i])
  if(q.type==='kit')return a[0]
  return a.slice()
}
function heardEnough(q,heard){
  if(q.type==='pattern')return heard.size>0
  return !q.audio||[q.audio].flat().every(n=>heard.has(n))
}
function enable(){
  if(!$('#submit')||session.locked)return
  const q=current(),a=answer()
  $('#submit button').disabled=!heardEnough(q,session.heard)||
    (q.type==='match'?a.some(x=>!x):q.items?a.length!==q.items.length:a==null||a==='')
}
function solution(q){
  if(q.type==='match')return q.pairs.map(p=>p[1])
  if(q.type==='kit')return q.answer
  return q.items||q.options?.[0]
}
function readable(q,a){
  if(q.type==='kit')return 'Nr. '+(a+1)+' · '+parts[a]
  if(q.type==='match')return a.map((v,i)=>q.pairs[i][0]+' – '+v).join(' · ')
  if(q.type==='pattern')return a.map(bodyName).join(' · ')
  return Array.isArray(a)?a.join(' · '):esc(a)
}
const markButtons=q=>`${q.criteria?`<fieldset><legend>Prüfe deine Antwort</legend>${q.criteria.map(c=>`<label><input type="checkbox"> ${c}</label>`).join('')}</fieldset>`:''}<p>Hast du alle gefragten Punkte sinngemäß genannt?</p><div class="actions">${btn('Noch nicht','mark:0')}${btn('Ja, vollständig','mark:1','primary',q.criteria?'disabled':'')}</div>`
function submit(){
  const s=session,q=current(),a=answer()
  if(s.locked||$('#submit button').disabled)return
  stop();s.locked=true;s.answers.push(a)
  const ok=q.type==='open'?null:equal(a,solution(q))
  if(s.exam){s.results.push(ok);return next()}
  document.querySelectorAll('#input button,#input select,textarea').forEach(b=>b.disabled=true)
  if(ok===null){
    $('#feedback').innerHTML='<aside><b>Musterantwort</b>'+q.why+'</aside>'
    $('#submit').innerHTML=markButtons(q)
    focusSubmit()
  }else feedback(ok)
}
function focusSubmit(){
  $('#submit button').focus({preventScroll:true})
  $('#feedback').scrollIntoView({block:'nearest'})
  $('#submit').scrollIntoView({block:'nearest'})
}
function feedback(ok){
  const q=current()
  record(q,ok);session.results.push(ok)
  header()
  $('#feedback').innerHTML=`<aside class="${ok?'right':'wrong'}"><b>${ok?'Richtig!':'Noch nicht ganz'}</b>
  ${q.type!=='open'&&!ok?'<strong><span>Richtig wäre</span> '+readable(q,solution(q))+'</strong>':''}${q.why}</aside>${q.type==='pattern'?playPattern(session.results.length-1):''}`
  $('#submit').innerHTML=btn(current()?'Weiter':'Auswertung','next','primary')
  focusSubmit()
}
function markNext(){
  stop()
  const s=session,i=s.results.indexOf(null)
  if(i===-1){
    s.qs.forEach((q,k)=>record(q,s.results[k]))
    db.exam=Math.round(s.results.filter(Boolean).length/s.qs.length*100);save()
    return summary()
  }
  const q=s.qs[i]
  view(`<article>${title('Selbstkontrolle','Prüfung abgegeben · Noch '+s.results.filter(x=>x==null).length+' Antworten zu bewerten')}
  <section class="panel"><h2>${q.ask}</h2><strong>Deine Antwort</strong><p translate="no">${esc(s.answers[i])}</p><aside><b>Musterantwort</b>${q.why}</aside>${listeningPrompt(q.audio)}${markButtons(q)}</section></article>`)
}
function summary(){
  const s=session,n=s.results.filter(Boolean).length
  s.done=true
  const awards=[...new Set(s.qs.map(q=>q.t))].filter(t=>mastered(bank[t]))
  view(`<article>${title(s.exam?'Prüfungsergebnis':'Runde geschafft!',n+' von '+s.qs.length+' richtig · '+Math.round(n/s.qs.length*100)+' %')}
  ${awards.map(t=>`<div class="achievement">${icon('trophy')} Sicher · ${topics[t].title}</div>`).join('')}
  <div class="actions">${n<s.qs.length?btn('Fehler üben','retry','primary'):''}${btn('Noch einmal','again')}${link('Mein Fortschritt','fortschritt')}</div>
  <h2>Auswertung</h2>${s.qs.map((q,i)=>`<details><summary>${s.results[i]?'✓ Richtig':'× Wiederholen'} · ${q.ask}</summary>
  <p><span>Deine Antwort:</span> <span ${q.type==='open'?'translate="no"':''}>${readable(q,s.answers[i])}</span></p>${q.type==='open'?'':'<strong><span>Lösung:</span> '+readable(q,solution(q))+'</strong>'}<p>${q.why}</p>
  ${q.type==='pattern'?playPattern(i):listeningPrompt(q.audio)}${link('Zum Lerntext','lernen/'+q.t,'plain')}</details>`).join('')}</article>`)
}

const clips=sounds.map((_,i)=>{
  const a=new Audio()
  a.preload=i>=15&&i<=18?'auto':'none'
  a.src=trackPath(num(i+1))
  return a
})
const song=new Audio()
song.preload='none'
song.src=trackPath('form')
const starts=[0,4,12,16,24,28,32,40]
song.ontimeupdate=()=>{
  if(playing!==song||!$('#form'))return
  const index=starts.filter(sec=>sec<=song.currentTime).length-1
  Array.from($('#form').children).forEach((b,i)=>b.classList.toggle('playing',index===i))
  if($('#now').textContent!==translate(sections[index]))$('#now').textContent=sections[index]
}
let playing, timer, player, originalButton, generation=0
// A hit may ring out across the next beat, including a repeat of the same sound.
const soundingHits=new Set()
function stop(except){
  for(const hit of soundingHits){hit.onended=null;hit.pause();hit.currentTime=0}
  soundingHits.clear()
  document.querySelectorAll('audio.recording').forEach(a=>{if(a!==except)a.pause()})
  generation++
  clearTimeout(timer)
  $('#form .playing')?.classList.remove('playing')
  if($('#now'))$('#now').textContent=''
  if(playing){playing.onended=null;playing.pause();playing.currentTime=0;playing=null}
  if(player){player.replaceChildren(...originalButton);player.classList.remove('active');player=null}
  $('.beats .active')?.classList.remove('active')
}
function sound(n,cb,pattern=false){
  const clip=n==='form'?song:clips[n-1],token=generation
  const a=soundingHits.has(clip)?clip.cloneNode():clip
  if(pattern){
    soundingHits.add(a)
    a.onended=()=>{soundingHits.delete(a);cb()}
  }else{
    playing=a
    a.onended=cb||null
  }
  a.currentTime=0
  a.play().then(()=>{
    if(generation===token && $('#submit') && !session.locked){session.heard.add(n);enable()}
  }).catch(err=>{
    if(err.name!=='AbortError'&&generation===token){stop();notice('Ton nicht verfügbar. Prüfe die lokalen Audiodateien und die Browserfreigabe.')}
  })
}
function listen(el,n,notes){
  const same=player===el
  stop()
  if(same)return
  player=el;originalButton=Array.from(el.childNodes)
  el.innerHTML=icon('square')+'Stopp';el.classList.add('active')
  if(n)return sound(n,stop)
  let i=0,finished=false
  const loop=notes===beats
  const finish=()=>{if(finished && !soundingHits.size)stop()}
  function tick(){
    if(i===notes.length){
      if(!loop){finished=true;return finish()}
      i=0
    }
    if(loop){
      $('.beats .active')?.classList.remove('active')
      $('.beats').children[i].classList.add('active')
    }
    if(notes[i])sound(notes[i],finish,true)
    i++
    timer=setTimeout(tick,loop?30000/bpm:notes.length===8?375:700)
  }
  tick()
}
function highlight(i){
  document.querySelectorAll('.kit .selected,.option.selected').forEach(el=>el.classList.remove('selected'))
  if($('.kit')){
    $('#'+keys[i]).classList.add('selected')
    $('.kit .actions').children[i].classList.add('selected')
  }else $('.options').children[i].classList.add('selected')
  document.querySelectorAll('.option,.quiz button').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('selected')))
}
document.addEventListener('playing',e=>{
  const a=e.target
  if(!a.matches('audio.recording'))return
  stop(a)
  if(a.closest('#input')&&session&&!session.locked){
    session.heard.add(current().audio)
    enable()
  }
},true)
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]')
  let act=el?.dataset.act
  const hit=e.target.closest('.kit svg g[id]')
  let index=hit?keys.indexOf(hit.id):-1
  if(e.target.closest('.kit svg > g:last-child, .kit svg > g:nth-last-child(2)')){
    index=Array.from(e.target.parentNode.children).indexOf(e.target)
  }
  if(index>=0&&index<7)act=($('.quiz')?'choose:':'hit:')+index
  if(!act)return
  const [op,param]=act.split(':'),i=Number(param),s=session
  switch(op){
    case 'seek':{
      const a=$('.recording')
      if(!a.readyState){notice('Die Aufnahme lädt noch. Versuche es gleich noch einmal.');break}
      a.currentTime=i
      a.play().catch(()=>notice('Starte die Aufnahme zuerst am Player.'))
      break
    }
    case 'sevenvideo':loadSevenVideo(i);break
    case 'sevencheck':checkSeven(i);break
    case 'evaluate':evaluatePlan();break
    case 'clearplan':{
      if(el.dataset.confirm!=='yes'){
        el.dataset.confirm='yes'
        el.textContent='Alle Felder leeren?'
        break
      }
      db[planKey()]=[]
      save();render()
      break
    }
    case 'form':listen(el,'form');break
    case 'play':listen(el,i);break
    case 'loop':listen(el,0,beats);break
    case 'pattern':listen(el,0,s.qs[i].items);break
    case 'beat':
      beats[i]=({0:17,17:16,16:18,18:19,19:0})[beats[i]]
      el.lastChild.replaceWith(bodyName(beats[i]));break
    case 'hit':
      stop();sound(i+5);highlight(i)
      $('#part').textContent=parts[i]+' · '+partInfo[i];break
    case 'flip':flipped=!flipped;flash();$('.center [data-act=flip]').focus();break
    case 'nextcard':case 'previous':card+=op==='nextcard'?1:-1;flipped=false;flash();$('.center [data-act=flip]').focus();break
    case 'exam':location.hash='runde';break
    case 'choose':
      if(s.locked)return
      s.selection=[i];highlight(i);enable();break
    case 'add':case 'undo':
      if(op==='add')s.selection.push(i);else s.selection.pop()
      builder();enable()
      $('#builder button:not(:disabled)')?.focus({preventScroll:true});break
    case 'submit':submit();break
    case 'mark':
      if(s.review){s.results[s.results.indexOf(null)]=!!i;markNext()}
      else feedback(!!i)
      break
    case 'next':next();break
    case 'again':begin(s.exam?examSet():mix(s.qs),s.exam,s.name);break
    case 'retry':begin(mix(s.qs.filter((_,k)=>!s.results[k])),false,'Fehler üben');break
  }
})
document.addEventListener('input',e=>{
  if(e.target.id==='language')return
  if(e.target.matches('[data-slot]')){
    const key=planKey()
    db[key]=Array.from(document.querySelectorAll('[data-slot]'),s=>s.value)
    save()
    const card=e.target.closest('.plan > div')
    card.classList.remove('correct')
    card.querySelector('small').textContent=''
    if(key==='sevenPlan')card.closest('section').querySelector('[role=status]').innerHTML=''
    else $('#checkplan').innerHTML=''
    const clear=$('[data-act="clearplan"]')
    clear.dataset.confirm='';clear.textContent='Neu beginnen'
  }
  if(e.target.type==='range'){bpm=+e.target.value;$('output').textContent=bpm}
  if(e.target.matches('fieldset input')){
    $('[data-act="mark:1"]').disabled=!!$('fieldset input:not(:checked)')
  }
  if($('#submit'))enable()
})
function render(){
  stop()
  const [page,id]=location.hash.slice(1).split('/')
  route=page||'start';topic=Number(id);card=0;flipped=false
  session=null
  switch(route){
    case 'rocksong':return id==='seven'?sevenLesson():rockLesson(id==='live')
    case 'lernen':return topics[topic]?lesson(topic):view(title('Lernen','Lies die Erklärungen, probiere die Beispiele aus und wiederhole mit Karteikarten.')+grid('lernen'))
    case 'karten':if(topics[topic])return flash();break
    case 'ueben':
      if(topics[topic]){
        const list=mix(bank[topic])
        // Work from recognition to application and free recall on a first pass.
        if(!list.some(state)){
          const rank=q=>q.type==='open'?3:q.type==='choice'&&!q.audio?0:q.type==='choice'||q.type==='kit'?1:2
          list.sort((a,b)=>rank(a)-rank(b))
        }
        return begin(list,false,topics[topic].title)
      }
      if(id==='audio')return begin(mix(all.filter(q=>q.audio||q.type==='pattern')),false,'Hörtraining')
      if(id==='review')return begin([...mix(weak()),...mix(due())],false,'Wiederholen')
      if(id==='einsatz')return begin([...entryQuestions,formQuestion],false,'Einsätze und Form')
      if(id==='mixed')return begin(mix(bank.flatMap(b=>mix(b).slice(0,2))),false,'Gemischte Runde')
      return practice()
    case 'fortschritt':return progress()
    case 'pruefung':return examIntro()
    case 'runde':return begin(examSet(),true)
    case 'material':return material()
  }
  home()
}
window.addEventListener('hashchange',render)
window.addEventListener('pagehide',stop)
render()
