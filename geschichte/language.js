'use strict';
const languages = ['de', 'en', 'pt'];
const picker = document.getElementById('language');
const preference = 'geschichte7a-language';
let language = 'de';
try {
  const saved = localStorage.getItem(preference);
  if (languages.includes(saved)) language = saved;
} catch {}
const requested = new URL(location.href).searchParams.get('lang');
if (languages.includes(requested)) language = requested;
const langDir = language === 'de' ? '' : 'lang/' + language + '/';
function tr(de, en, pt) {
  return language === 'pt' ? pt : language === 'en' ? en : de;
}
function imagePath(file) {
  return (file.endsWith('.svg') ? langDir : '') + 'assets/' + file;
}
document.documentElement.lang = tr('de', 'en', 'pt-PT');
picker.value = language;
document.querySelector('.language span').textContent = language.toUpperCase();
document.querySelector('nav').setAttribute('aria-label', tr('Hauptmenü', 'Main menu', 'Menu principal'));
picker.setAttribute('aria-label', tr('Sprache', 'Language', 'Idioma'));
picker.addEventListener('change', () => {
  const url = new URL(location.href);
  try {
    localStorage.setItem(preference, picker.value);
    url.searchParams.delete('lang');
  } catch {
    url.searchParams.set('lang', picker.value);
  }
  if (url.href === location.href) location.reload();
  else location.replace(url);
});
document.querySelector('.skip').textContent = tr('Zum Inhalt', 'Skip to content', 'Saltar para o conteúdo');
document.querySelector('.brand').textContent = tr('Geschichtstrainer', 'History Trainer', 'Aprende História');
document.querySelector('footer span').textContent = tr('Geschichte · Klasse 7a', 'History · Class 7a', 'História · Turma 7.º A');
document.querySelector('footer [href="#druck"]').textContent = tr('PDFs zum Drucken', 'Print PDFs (German)', 'PDF para imprimir (alemão)');
document.querySelector('dialog .close').setAttribute('aria-label', tr('Schließen', 'Close', 'Fechar'));

// Ordered classic scripts work when index.html is opened directly from disk.
const contentScripts = ['abc', 'egypt', 'methods', 'operators', 'exams', 'videos', 'activities'];
const commonScripts = ['abc-sources', 'egypt-sources', 'sources'];
if (langDir) commonScripts.push(langDir + 'references');
const scripts = [...contentScripts.map(name => langDir + name), ...commonScripts, 'core', 'app', 'discover', 'sessions', 'zum-data', 'zum-drag','zum-games', 'zum', 'review'];
for (const name of scripts) {
  const script = document.createElement('script');
  script.async = false;
  script.src = name + '.js';
  if (name === 'review') script.onload = () => render();
  document.body.append(script);
}
