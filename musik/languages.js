'use strict'
// The source language doubles as the stable value for questions and stored answers.
// Translate only the presentation, so changing language never rebuilds a running test.
const languages=['de','en','pt-PT']
let language='de'
try{
  const savedLanguage=localStorage.getItem('taktklar-language')
  if(languages.includes(savedLanguage))language=savedLanguage
}catch{}
const messages={...workshopText,...uiText}
const templates=Object.entries(messages).filter(([s])=>s.includes('{0}')).map(([s,pair])=>{
  const pattern=s.split(/\{\d+\}/).map(part=>part.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('(\\d+(?::\\d+)?)')
  return [new RegExp('^'+pattern+'$'),pair]
})
const messagePrefixes=['Prüfe die Häufigkeiten.','Prüfe noch einmal.','Noch einmal hören.','Noch offen.','Hörhinweis ·','—']
function translate(source,lang=language){
  if(lang==='de'||!source)return source
  const idx=lang==='en'?0:1
  const content=idx===0?contentEN:contentPT
  if(Object.hasOwn(content,source))return content[source]
  if(Object.hasOwn(messages,source))return messages[source][idx]
  if(/\d/.test(source)){
    for(const [re,pair] of templates){
      const match=source.match(re)
      if(match)return pair[idx].replace(/\{(\d+)\}/g,(_,i)=>match[+i+1])
    }
  }
  // Generated feedback combines independently translated prompts and answer labels.
  for(const prefix of messagePrefixes){
    if(source.startsWith(prefix+' '))return translate(prefix,lang)+' '+translate(source.slice(prefix.length+1),lang)
  }
  for(const sep of [' · ',' – ']){
    if(source.includes(sep))return source.split(sep).map(s=>translate(s,lang)).join(sep)
  }
  if(source.startsWith('✓ '))return '✓ '+translate(source.slice(2),lang)
  const count=source.match(/^(.+) (\(\d+ von \d+\))$/)
  if(count)return translate(count[1],lang)+' '+translate(count[2],lang)
  return source
}
function languageSelector(){
  return `<label class="language"><span aria-hidden="true">${language.slice(0,2).toUpperCase()}</span>
    <select id="language" aria-label="Sprache">${['Deutsch','English','Português (Portugal)'].map((name,i)=>
    `<option lang="${languages[i]}" value="${languages[i]}"${language===languages[i]?' selected':''}>${name}</option>`).join('')}</select></label>`
}
const originals=new WeakMap()
function localizeNode(node){
  if(node.nodeType===3){
    if(!node.data.trim()||node.parentElement?.closest('textarea, [translate="no"], .language'))return
    if(!originals.has(node))originals.set(node,node.data)
    const original=originals.get(node)
    const result=original.replace(/\S(?:[\s\S]*\S)?/,text=>translate(text))
    if(node.data!==result)node.data=result
    return
  }
  if(node.nodeType!==1||node.matches('script, style, noscript, [translate="no"]'))return
  for(const name of ['alt','aria-label','title','placeholder']){
    const attr=node.getAttributeNode(name)
    if(!attr)continue
    if(!originals.has(attr))originals.set(attr,attr.value)
    attr.value=translate(originals.get(attr))
  }
  node.childNodes.forEach(localizeNode)
}
function setLanguage(lang){
  if(!languages.includes(lang))return
  language=lang
  document.documentElement.lang=lang
  document.title=translate('Taktklar · Musik Klasse 7')
  localizeNode(document.body)
  const badge=document.querySelector('.language span')
  if(badge)badge.textContent=lang.slice(0,2).toUpperCase()
}
if(typeof MutationObserver!=='undefined'){
  setLanguage(language)
  // Observe new UI only. Text-node edits made by this translator do not trigger childList.
  new MutationObserver(records=>{
    for(const record of records)record.addedNodes.forEach(localizeNode)
  }).observe(document.body,{subtree:true,childList:true})
  document.addEventListener('change',e=>{
    if(e.target.id!=='language')return
    setLanguage(e.target.value)
    try{localStorage.setItem('taktklar-language',language)}catch{}
  })
}
