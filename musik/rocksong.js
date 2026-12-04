// Deep Purple uses count checks only. The other recordings have full answer keys.
const cueNames=['Gitarren-Intro','Riff','Verse 1','Chorus','Riff','Verse 2','Chorus','Gitarren-Solo','Riff','Breakdown','Verse 3','Chorus','Riff','Orgel-Solo','Ending']
const cueTimes=[0,4,12,20,24,28,36,40,48,52,56,64,68,72,80]
const cueHints=[
  'Eine einzelne E-Gitarre spielt frei und stellt den Klang vor.',
  'Die kurze, abgesetzte Gitarrenfigur beginnt. Nach und nach kommen weitere Stimmen hinzu.',
  'Eine einzelne Stimme singt auf einem Vokal. Die Gitarre wechselt zur Begleitung.',
  'Zwei Stimmlagen singen eine höhere, zweimal gleich beginnende Melodie.',
  'Der Gesang setzt aus. Die abgesetzte Gitarrenfigur vom Anfang kehrt zurück.',
  'Die tiefere Gesangslinie kehrt mit einer kleinen Änderung zurück.',
  'Die hohe, mehrstimmige Gesangsfigur aus dem ersten Chorus ist wieder da.',
  'Über der Begleitung spielt die E-Gitarre eine neue Melodielinie in hoher Lage.',
  'Das markante kurze Muster löst die freie Linie ab.',
  'Gitarre, Orgel und Stimmen fallen weg. Bass und Schlagzeug spielen weiter.',
  'Die Gesangsstimme kehrt über den Begleitakkorden zurück.',
  'Du hörst die vertraute mehrstimmige Gesangsfigur zum dritten Mal.',
  'Die abgesetzte Figur verbindet den letzten Gesang mit dem nächsten Solo.',
  'Der gehaltene, leicht vibrierende Orgelklang tritt mit einer eigenen Melodie hervor.',
  'Drei gemeinsame Akzente und ein ausklingender Schlussakkord beenden das Stück.'
]
const entryNames=['E-Gitarre','E-Bass','Schlagzeug','E-Orgel','Stimme']
const entryTimes=[0,4,6,8,12]
const entryHints=['Einzelne Saitentöne mit rauem Anschlag.','Unter der Gitarre bewegen sich tiefe Töne mit klarer Tonhöhe.','Kurze Trommelschläge und helle Becken machen den Puls deutlich.','Gehaltene, leicht schwebende Akkorde füllen die Lücken.','Die Gesangsstimme übernimmt die Melodie.']
const chapterVocabulary=['Breakdown','Chorus','Ending','Gitarren-Intro','Gitarren-Solo','Orgel-Solo','Riff','Verse 1','Verse 2','Verse 3']
const entryVocabulary=['E-Bass','E-Gitarre','E-Orgel','Schlagzeug','Stimme']
const stamp=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
const entryQuestions=[
  {t:1,id:'einsatz-22',type:'order',audio:22,ask:'Höre bis 0:16. Ordne die fünf Klangquellen nach ihrem ersten Einsatz.',items:entryNames,why:'Die Gitarre eröffnet das Stück. Der Bass steigt bei 0:04 ein, die Trommeln bei 0:06. Ab 0:08 hörst du gehaltene Orgelakkorde, ab 0:12 die Gesangsstimme.'},
  {t:1,id:'einsatz-23',type:'order',audio:23,ask:'In welcher Reihenfolge steigen die fünf Klangquellen bei der Bandprobe ein?',items:['Schlagzeug','E-Gitarre','E-Orgel','E-Bass','Stimme'],why:'Auf den Groove folgen bei 0:02 Gitarrenakkorde, bei 0:04 schwebende Orgeltöne, bei 0:06 die tiefe Basslinie und bei 0:08 der Gesang.'}
]
const formQuestion={t:3,id:'form-22',type:'order',audio:22,ask:'Ordne die letzten fünf Abschnitte von „Stromauf“ ab 0:56. Die Strophenmelodie wird auf Vokalen gesungen.',items:cueNames.slice(10),why:'Bei 0:56 kehrt die einzelne Stimme zurück, bei 1:04 der mehrstimmige Chorus. Danach hörst du das Riff, die Orgel im Vordergrund und drei Schlussakzente.'}
bank[1].push(...entryQuestions)
bank[3].push(formQuestion)
bank[5].push({t:5,id:'achtel-1',type:'pattern',ask:'Zähle „1 und 2 und 3 und 4 und“. Baue alle acht Plätze nach. Jeder Schlag und jede Pause dauert eine Achtel.',items:[17,0,16,18,17,0,16,19],why:'Auf 1 und 3 wird gestampft, auf 2 und 4 geklatscht. Auf „2 und“ hörst du Patschen, auf „4 und“ Schnipsen. Die Plätze nach 1 und 3 bleiben frei.'})

function trackPath(name){
  return document.documentElement?.hasAttribute('data-wav')
    ? 'audio/'+name+'.wav' : 'audio-stream/'+name+'.mp3'
}
function longPlayer(n){
  return `<audio class="recording" controls preload="metadata" aria-label="Hörbeispiel ${n}" src="${trackPath(n)}"></audio>`
}
function rockCard(){
  return `<section class="studio"><div>${icon('headphones')} Hörwerkstatt</div><h2>Wir analysieren einen Rocksong</h2>
  <p>Wer setzt wann ein? Wie verändern sich Riff und Begleitung? Übe mit „Stromauf“ und „Seven Nation Army“ mit automatischer Kontrolle. Übertrage die Methode auf das Livevideo von Deep Purple.</p>
  <div class="actions">${link('Stromauf · mit Lösung','rocksong','primary')}${link('Seven Nation Army','rocksong/seven','primary')}${link('Deep Purple · zum Video','rocksong/live','secondary')}${link('Drei Höraufgaben','ueben/einsatz','secondary')}</div>
  <p>Zum Ausdrucken · <a href="print/seven-nation-army.pdf" target="_blank" rel="noopener">Seven Nation Army – Arbeitsblatt</a> · <a href="print/seven-nation-army-loesung.pdf" target="_blank" rel="noopener">Lösung</a></p></section>`
}
function fieldSet(title,vocab,count,offset,times,live,values,video=false){
  return `<fieldset class="plan"><legend>${title}</legend>${Array.from({length:count},(_,i)=>{
    const id=offset+i
    return `<div><label><span>${num(i+1)}${live?'':' · '+(video?times[i]:stamp(times[i]))}</span>
      <select data-slot="${id}"><option value="">Auswählen …</option>${vocab.map(v=>`<option ${values[id]===v?'selected':''} value="${v}">${v==='Riffgitarre (eine Oktave tiefer)'?'Riffgitarre':v}</option>`).join('')}</select></label>
      ${live?'':video?videoCue(times[i]):btn(icon('play')+stamp(times[i]),'seek:'+times[i],'plain',`aria-label="Ab ${stamp(times[i])} hören"`)}
      <small></small></div>`
  }).join('')}</fieldset>`
}
function rockLesson(live){
  const values=db[live?'videoPlan':'songPlan']||[]
  view(`<article class="rock">${link(icon('chevron-left')+'Aufbau eines Rocksongs','lernen/3','plain')}
    ${title(live?'Smoke on the Water':'Stromauf',live?'Deep Purple · Live from Montreux 2007 · Videotitel':'Eigene Übungsaufnahme · 1:24 · Gesang auf Vokalen')}
    <div class="panel">
    ${live?`<a class="primary" href="https://www.youtube.com/watch?v=eu5lv2Umn3M" target="_blank" rel="noopener noreferrer">${icon('play')} Livevideo öffnen</a>
    <p>Das Video öffnet sich online in einem neuen Tab. Nutze die Fassung aus dem Unterricht, wenn sie abweicht. Der Formplan unten ist dein Hörprotokoll. Die Kontrolle prüft die Anzahl der Begriffe. Vergleiche die Reihenfolge anschließend mit dem Video und euren Unterrichtsergebnissen.</p>`:
    `<p>Übe die Methode des Arbeitsblatts an einem neuen Stück. Die Aufteilung gilt nur für „Stromauf“. Höre erst ohne Unterbrechung. Nutze beim zweiten Durchgang die Zeitmarken.</p>${longPlayer(22)}`}
    <h2>1. Wer setzt wann ein?</h2>
    <p>Höre den Anfang bis ${live?'1:10':'0:16'}. Achte erst auf die tiefste Stimme, dann auf kurze Schläge und schließlich auf ausgehaltene Töne. Trage jede Klangquelle beim ersten Auftreten einmal ein.</p>
    ${fieldSet('Erste Einsätze',entryVocabulary,5,0,entryTimes,live,values)}
    <h2>2. Wie ist die Aufführung aufgebaut?</h2>
    <p>Folge den Nummern von 1 bis 15. Zähle vier Riff-Abschnitte und drei Chorusse. Alle anderen Begriffe kommen je einmal vor. Ein Riff-Abschnitt kann mehrere Wiederholungen derselben Figur enthalten.</p>
    <p>${live?'Notiere für dich, wann das Publikum zu hören ist. Welche Stimmen setzen aus? Wo kehrt die Band zurück?':'Die Verse haben eine ähnliche Melodie mit kleinen Änderungen. Im Chorus hörst du eine zweite Stimme. Achte bei den Soli darauf, welche Klangfarbe die Melodie übernimmt.'}</p>
    ${fieldSet('Formplan',chapterVocabulary,15,5,cueTimes,live,values)}
    <div class="actions">${btn(live?'Anzahlen prüfen':'Auswerten','evaluate','primary')}${btn('Neu beginnen','clearplan','secondary')}</div>
    <div id="checkplan" role="status"></div></div>
    <aside><b>Begründe deine Einteilung</b>Wähle zwei Übergänge. Nenne die Zeit, beschreibe die hörbare Änderung und erkläre ihre Wirkung. Welche Stelle könnte die Band bei einem Livekonzert verlängern? Wie könnte sie das Publikum beteiligen?</aside>
    <div class="actions">${link(live?'Mit Lösung üben':'Zum Arbeitsblatt von Deep Purple',live?'rocksong':'rocksong/live','plain')}${link('Songform trainieren','ueben/3','plain')}</div></article>`)
}
function planCounts(a){
  const counts=items=>Object.fromEntries([...new Set(items)].map(k=>[k,items.filter(v=>v===k).length]))
  const actual=counts(a),expected=Object.fromEntries([...entryVocabulary,...chapterVocabulary].map(k=>[k,k==='Riff'?4:k==='Chorus'?3:1]))
  return Object.entries(expected).filter(([k,n])=>actual[k]!==n).map(([k,n])=>k+' ('+(actual[k]||0)+' von '+n+')')
}
function evaluatePlan(){
  const a=Array.from(document.querySelectorAll('[data-slot]'),s=>s.value)
  const output=$('#checkplan')
  const missing=planCounts(a)
  if(location.hash==='#rocksong/live'){
    output.innerHTML='<aside>'+(missing.length?'Prüfe die Häufigkeiten. '+missing.join(' · '):'Alle Begriffe sind in der vorgesehenen Anzahl eingetragen. Belege die Reihenfolge jetzt mit den Einsatzzeiten aus deinem Video.')+'</aside>'
    return
  }
  const keys=[...entryNames,...cueNames],hints=[...entryHints,...cueHints]
  let right=0
  document.querySelectorAll('[data-slot]').forEach((select,i)=>{
    const ok=a[i]===keys[i]
    if(ok)right++
    const parent=select.closest('.plan > div')
    parent.querySelector('small').textContent=ok?'✓ '+keys[i]:(a[i]?'Prüfe noch einmal. ':'Hörhinweis · ')+hints[i]
    parent.classList.toggle('correct',ok)
  })
  output.innerHTML=`<aside><b>${right} von 20 Feldern richtig</b>${right===20?'Erkläre beim nächsten Hören zwei Übergänge ohne Blick auf den Plan.':'Spiele die markierten Zeiten noch einmal ab. Die Hinweise helfen dir beim Verbessern.'}</aside>
  <details><summary>Lösung mit Hörbelegen</summary>${keys.map((k,i)=>`<p><strong>${i===5?'Formplan · ':''}${stamp([...entryTimes,...cueTimes][i])} · ${k}</strong> — ${hints[i]}</p>`).join('')}</details>`
}

function grooveChart(){
  const voices=[['Hi-Hat','11111111'],['Snare','00100010'],['Bassdrum','10011000']]
  return `<table class="groove"><caption>04 · Erster Takt ohne den Crash-Akzent auf 1</caption>
    <thead><tr><th scope="col">Zählzeit</th>${['1','+','2','+','3','+','4','+'].map(n=>`<th scope="col">${n}</th>`).join('')}</tr></thead>
    <tbody>${voices.map(([name,pattern])=>`<tr><th scope="row">${name}</th>${[...pattern].map(b=>b==='1'?'<td aria-label="Schlag">●</td>':'<td aria-label="kein Schlag">·</td>').join('')}</tr>`).join('')}</tbody></table>
    <small>Sprich für jedes + „und“. Tippe die großen Punkte einer Zeile mit. Auf welchem „und“ hörst du die Bassdrum?</small>`
}

const planKey=()=>location.hash==='#rocksong/seven'?'sevenPlan':location.hash==='#rocksong/live'?'videoPlan':'songPlan'
const sevenUrl='https://www.youtube.com/watch?v='+sevenData.video
const sevenParts=[sevenData.entries,sevenData.form]
function videoCue(time){
  const [minutes,seconds]=time.split(':').map(Number)
  const t=minutes*60+seconds
  return location.protocol==='file:'
    ?`<a class="plain" href="${sevenUrl}&amp;t=${t}s" target="_blank" rel="noopener">${icon('play')}${time} auf YouTube</a>`
    :btn(icon('play')+'Ab '+time,'sevenvideo:'+t,'plain')
}
function loadSevenVideo(t){
  const box=$('#sevenplayer')
  box.innerHTML=`<iframe title="The White Stripes · Seven Nation Army" src="https://www.youtube-nocookie.com/embed/${sevenData.video}?playsinline=1&amp;start=${t}&amp;autoplay=1" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
  const fallback=$('#sevenlink')
  fallback.href=sevenUrl+'&t='+t+'s'
  fallback.textContent=(t?'Ab '+stamp(t)+' auf YouTube öffnen':'Auf YouTube öffnen')+' ↗'
  box.scrollIntoView({block:'nearest'})
  box.querySelector('iframe').focus({preventScroll:true})
}
function sevenExercise(part,values){
  const rows=sevenParts[part]
  const words=[...new Set(rows.map(row=>row[1]))].sort((a,b)=>a.localeCompare(b,'de'))
  const heading=part?'2. Die Songform hören':'1. Fünf Einsätze hören'
  const intro=part?'Höre den ganzen Song. Ordne jeder Zeitmarke den passenden Abschnitt zu. Verwende „Riff“ zweimal für die Stellen, an denen die tiefe Figur wieder in den Vordergrund tritt. Die Zeiten sind Richtwerte.':'Höre bis 0:52. Ordne die fünf Klänge nach ihrem ersten Einsatz. Unterscheide die einzelnen Teile des Schlagzeugs und achte darauf, wann zum ersten Mal gesungen wird.'
  return `<section class="panel" id="seven${part}"><h2>${heading}</h2><p>${intro}</p>
    ${fieldSet(part?'Formplan':'Erste Einsätze',words,rows.length,part?sevenData.entries.length:0,rows.map(r=>r[0]),!part,values,true)}
    ${btn(part?'Formplan prüfen':'Einsätze prüfen','sevencheck:'+part,'primary')}
    <div role="status"></div></section>`
}
function sevenLesson(){
  const values=db.sevenPlan||[]
  view(`<article class="rock seven">${link(icon('chevron-left')+'Aufbau eines Rocksongs','lernen/3','plain')}
    ${title('Seven Nation Army','The White Stripes · Elephant (2003) · Studioaufnahme')}
    <div class="video-wrap">
    <div id="sevenplayer">${location.protocol==='file:'?
      '<p>Öffne das Video in einem zweiten Tab. Über einen Webserver kannst du es direkt hier ansehen.</p>':
      `<b>Offizielles Musikvideo</b><p>Beim Laden des Videos oder einer Zeitmarke wird eine Verbindung zu YouTube hergestellt.</p>${btn(icon('play')+'Video laden','sevenvideo:0','primary')}`}
    </div>
    <a id="sevenlink" href="${sevenUrl}" class="plain" target="_blank" rel="noopener">Auf YouTube öffnen ↗</a></div>
    ${sevenExercise(0,values)}${sevenExercise(1,values)}
    <aside><b>Erkläre einen Übergang</b>Welche beiden Teile grenzen aneinander? Was ändert sich am Klang und wie wirkt das auf dich?
    <details><summary>Beispiel zum Vergleichen</summary>Bei 0:52 endet die erste Strophe. Die Stimme setzt aus und verzerrte Gitarren spielen das Riff mehrstimmig. Die Figur bleibt vertraut, der Klang wird voller.</details></aside>
    <div class="actions">${btn('Neu beginnen','clearplan','secondary')}<a class="plain" href="print/seven-nation-army.pdf" target="_blank" rel="noopener">Arbeitsblatt drucken</a>${link('Zurück zur Übersicht','start','plain')}</div>
  </article>`)
}
function gradeSeven(part,answers){
  return sevenParts[part].map(([,key],i)=>answers[i]===key)
}
function checkSeven(part){
  const section=$('#seven'+part),rows=sevenParts[part]
  const fields=Array.from(section.querySelectorAll('select'))
  const correct=gradeSeven(part,fields.map(s=>s.value))
  fields.forEach((s,i)=>{
    const card=s.closest('.plan > div')
    card.classList.toggle('correct',correct[i])
    card.querySelector('small').textContent=correct[i]?'✓ Richtig':(s.value?'Noch einmal hören. ':'Noch offen. ')+rows[i][2]
  })
  const n=correct.filter(Boolean).length
  section.querySelector('[role=status]').innerHTML=`<aside><b>${n} von ${rows.length} richtig</b>${n===rows.length?(part?'Erkläre jetzt einen Übergang.':'Weiter zum Formplan!'):'Nutze die Hörhinweise und prüfe noch einmal.'}</aside>
    <details><summary>Lösung mit Hörbelegen</summary>${rows.map(([t,k,h])=>`<p><strong>${t} · ${k}</strong> — ${h}</p>`).join('')}</details>`
}
