'use strict';

function mountWordDrag(root, answers) {
 const bank = root.querySelector('.zum-bank');
 const slots = [...root.querySelectorAll('.zum-slot')];
 const bankLabel = tr('Ziehe die Wörter in die Lücken.', 'Drag the words into the gaps.', 'Arrasta as palavras para os espaços.');
 const movedLabel = tr('Abgelegt', 'Dropped', 'Largada');
 const cancelLabel = tr('Verschieben abgebrochen', 'Move cancelled', 'Movimento cancelado');
 const instructions = tr(
  'Ziehe die Wörter in die Lücken. Mit der Tastatur: mit Leertaste aufnehmen, mit Tab oder Pfeiltasten zum Ziel wechseln und mit Leertaste ablegen. Escape bricht ab.',
  'Drag the words into the gaps. With the keyboard, press Space to pick up a word, Tab or an arrow key to move to a target, and Space to drop it. Escape cancels.',
  'Arrasta as palavras para os espaços. Com o teclado, prime Espaço para pegar numa palavra, Tab ou uma seta para escolher o destino e Espaço para largar. Escape cancela.'
 );
 const words = shuffleSessionItems(answers);
 const localizedLang = document.documentElement.lang;
 bank.innerHTML = `
  <span class="zum-bank-label" role="button" tabindex="-1" lang="${esc(localizedLang)}">${esc(bankLabel)}</span>
  <div class="zum-bank-tiles">${words.map(word => `<span class="zum-tile" role="button" tabindex="0" aria-describedby="zum-drag-help" lang="de">${esc(word)}</span>`).join('')}</div>
  <span id="zum-drag-help" class="sr-only" lang="${esc(localizedLang)}">${esc(instructions)}</span>
  <span class="sr-only" role="status" lang="${esc(localizedLang)}"></span>`;
 const supply = bank.querySelector('.zum-bank-tiles');
 const bankButton = bank.querySelector('.zum-bank-label');
 const status = bank.querySelector('[role="status"]');
 const slotLabels = new Map(slots.map(slot => [slot, slot.getAttribute('aria-label')]));
 const slotWords = new Map();
 let pointer;
 let keyboard;
 let hovered;

 for (const slot of slots) {
  slot.value = '';
  slot.tabIndex = 0;
  slot.setAttribute('role', 'button');
  slot.setAttribute('aria-describedby', 'zum-drag-help');
 }

 function put(tile, place) {
  if (place === bank) {
   tile.setAttribute('role', 'button');
   tile.tabIndex = 0;
   tile.setAttribute('aria-describedby', 'zum-drag-help');
   supply.append(tile);
  } else {
   place.replaceChildren();
   if (tile) {
    tile.removeAttribute('role');
    tile.removeAttribute('tabindex');
    tile.removeAttribute('aria-describedby');
    place.append(tile);
   }
   slotWords.set(place, tile);
   place.value = tile?.textContent ?? '';
   const label = slotLabels.get(place);
   place.setAttribute('aria-label', tile ? label + ', ' + place.value : label);
  }
 }

 function move(tile, from, to) {
  if (!to || from === to) return false;
  const displaced = slotWords.get(to);
  if (from !== bank || displaced) put(displaced, from);
  put(tile, to);
  for (const place of [from, to]) {
   if (place !== bank) place.dispatchEvent(new Event('input', {bubbles: true}));
  }
  status.textContent = movedLabel + ' · ' + tile.textContent;
  return true;
 }

 function targetAt(x, y) {
  const target = document.elementFromPoint(x, y)?.closest('.zum-slot, .zum-bank');
  return root.contains(target) ? target : null;
 }

 function highlight(target) {
  if (hovered === target) return;
  hovered?.classList.remove('zum-drop-target');
  hovered = target;
  hovered?.classList.add('zum-drop-target');
 }

 function followPointer(active) {
  if (pointer !== active || !root.isConnected) return;
  const viewportHeight = document.documentElement.clientHeight;
  const bankRect = bank.getBoundingClientRect();
  const top = bankRect.top <= 10 ? bankRect.bottom : 0;
  const edge = 50;
  const overBank = active.y >= bankRect.top && active.y <= bankRect.bottom;
  if (!overBank && (active.y < top + edge || active.y > viewportHeight - edge)) {
   const delta = active.y < top + edge ? active.y - top - edge : active.y - viewportHeight + edge;
   window.scrollBy({top: Math.max(-18, Math.min(18, delta * .3)), behavior: 'instant'});
  }
  highlight(targetAt(active.x, active.y));
  active.frame = requestAnimationFrame(() => followPointer(active));
 }

 function keepSlotVisible(target) {
  const targetTop = target.getBoundingClientRect().top;
  const bankTop = bank.getBoundingClientRect().top;
  const bankBottom = bank.getBoundingClientRect().bottom;
  if (bankTop <= 10 && targetTop < bankBottom + 8) {
   window.scrollBy({top: targetTop - bankBottom - 8, behavior: 'instant'});
  }
 }

 function endKeyboard(cancel = false) {
  const active = keyboard;
  active.control.removeAttribute('aria-pressed');
  bankButton.tabIndex = -1;
  keyboard = null;
  if (cancel) {
   status.textContent = cancelLabel;
   active.control.focus();
  }
 }

 root.addEventListener('pointerdown', event => {
  const tile = event.target.closest('.zum-tile');
  if (event.button !== 0 || !event.isPrimary || !tile || pointer) return;
  if (keyboard) endKeyboard();
  const rect = tile.getBoundingClientRect();
  pointer = {
   tile, from: tile.closest('.zum-slot') || bank, id: event.pointerId,
   startX: event.clientX, startY: event.clientY,
   offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top,
   width: rect.width
  };
  root.setPointerCapture(event.pointerId);
  event.preventDefault();
 });

 root.addEventListener('pointermove', event => {
  const active = pointer;
  if (!active || active.id !== event.pointerId) return;
  active.x = event.clientX;
  active.y = event.clientY;
  if (!active.ghost) {
   if (Math.hypot(active.x - active.startX, active.y - active.startY) < 5) return;
   active.ghost = document.createElement('span');
   active.ghost.className = 'zum-drag-ghost';
   active.ghost.textContent = active.tile.textContent;
   active.ghost.style.width = active.width + 'px';
   active.ghost.setAttribute('aria-hidden', 'true');
   root.append(active.ghost);
   active.tile.classList.add('zum-tile-moving');
   followPointer(active);
  }
  active.ghost.style.transform = `translate(${active.x - active.offsetX}px, ${active.y - active.offsetY}px)`;
 });

 function endPointer(event) {
  const active = pointer;
  if (!active || active.id !== event.pointerId) return;
  pointer = null;
  if (!active.ghost) return;
  cancelAnimationFrame(active.frame);
  active.ghost.remove();
  active.tile.classList.remove('zum-tile-moving');
  highlight(null);
  if (event.type === 'pointerup') move(active.tile, active.from, targetAt(event.clientX, event.clientY));
 }

 for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  root.addEventListener(type, endPointer);
 }

 function keyboardAction(control) {
  const slot = control.closest('.zum-slot');
  if (keyboard) {
   const target = slot || bank;
   const {tile, from} = keyboard;
   const moved = move(tile, from, target);
   const originalControl = keyboard.control;
   endKeyboard();
   (moved ? (target === bank ? tile : target) : originalControl).focus();
   return;
  }
  const tile = slot ? slotWords.get(slot) : control.closest('.zum-tile');
  if (!tile) return;
  keyboard = {tile, from: slot || bank, control};
  control.setAttribute('aria-pressed', 'true');
  bankButton.tabIndex = 0;
  status.textContent = tr('Aufgenommen', 'Picked up', 'Recolhida') + ' · ' + tile.textContent;
 }

 function keyboardControl(target) {
  return target.closest('.zum-slot, .zum-bank-label') || target.closest('.zum-tile');
 }

 root.addEventListener('keydown', event => {
  if (pointer) return;
  if (event.key === 'Escape' && keyboard) {
   event.preventDefault();
   endKeyboard(true);
   return;
  }
  const control = keyboardControl(event.target);
  if (!control) return;
  if (event.key === ' ' || event.key === 'Enter') {
   event.preventDefault();
   if (!event.repeat) keyboardAction(control);
   return;
  }
  const directions = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1};
  const direction = directions[event.key];
  if (!keyboard || !direction) return;
  event.preventDefault();
  const targets = [bankButton, ...slots];
  const index = targets.indexOf(control);
  const next = index < 0 ? (direction > 0 ? 1 : 0) : (index + direction + targets.length) % targets.length;
  targets[next].focus();
 });

 root.addEventListener('click', event => {
  const control = keyboardControl(event.target);
  if (event.detail === 0 && control && !pointer) keyboardAction(control);
 });
 root.addEventListener('focusin', event => {
  if (event.target.matches('.zum-slot')) keepSlotVisible(event.target);
 });
}
