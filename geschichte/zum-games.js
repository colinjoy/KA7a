function zumGame(root, kind, rows, finish) {
  if (kind === 'pairs') {
    mountZumPairs(root, rows, finish);
  } else if (kind === 'crossword') {
    mountZumCrossword(root, rows, finish);
  }
}

function mountZumPairs(root, rows, finish, start=0) {
  // Keep both sides of a match in reach on a phone, without a final one-card round.
  const perRound = rows.length - start === 4 ? 2 : 3;
  const end = Math.min(start + perRound, rows.length);
  const items = rows.map(([left, right], index) => ({left, right, index})).slice(start,end);
  const leftItems = shuffleSessionItems(items);
  const rightItems = shuffleSessionItems(items);
  if (rightItems.every((item,i)=>item === leftItems[i])) rightItems.push(rightItems.shift());
  const card = (item, side) => {
    const value = item[side];
    let content = esc(value);
    if (value.startsWith('@')) {
      const file = value.slice(1);
      const description = root.zumImageDescriptions?.[file] ||
        `${tr('Bild', 'Image', 'Imagem')} ${item.index + 1}`;
      content = `<img src="assets/zum/${esc(encodeURIComponent(file))}" alt="${esc(description)}">`;
    }
    return `<button type="button" lang="de" class="zum-pair" data-side="${side}" data-pair="${item.index}" aria-pressed="false">${content}<span class="zum-match-mark" aria-hidden="true">✓</span></button>`;
  };
  root.innerHTML = `
    <div class="zum-pair-instructions">${tr('Wähle je eine Karte aus beiden Spalten.', 'Choose one card from each column.', 'Escolhe um cartão de cada coluna.')}</div>
    <p class="zum-game-status" role="status"></p>
    <div class="zum-pair-board">
      <div role="group" aria-label="${tr('Linke Spalte', 'Left column', 'Coluna esquerda')}">${leftItems.map(item => card(item, 'left')).join('')}</div>
      <div role="group" aria-label="${tr('Rechte Spalte', 'Right column', 'Coluna direita')}">${rightItems.map(item => card(item, 'right')).join('')}</div>
      <svg class="zum-pair-links" aria-hidden="true"></svg>
    </div>
    <button type="button" class="primary zum-pair-continue" hidden>${tr('Nächste Karten', 'Next cards', 'Próximos cartões')}</button>`;
  const status = root.querySelector('[role=status]');
  const board = root.querySelector('.zum-pair-board');
  const links = board.querySelector('.zum-pair-links');
  const continueButton = root.querySelector('.zum-pair-continue');
  const connections = [];
  let resizeObserver;
  let selected = null;
  let matched = start;
  let missed = [];
  const progress = () => `${matched}/${rows.length} ${tr('Paare gefunden', 'pairs found', 'pares encontrados')}`;
  function press(button, value) {
    button.setAttribute('aria-pressed', String(value));
  }
  function drawConnections() {
    const origin = links.getBoundingClientRect();
    for (const {left, right, path} of connections) {
      const from = left.getBoundingClientRect();
      const to = right.getBoundingClientRect();
      const x1 = from.right - origin.left;
      const y1 = from.top + from.height / 2 - origin.top;
      const x2 = to.left - origin.left;
      const y2 = to.top + to.height / 2 - origin.top;
      const bend = x1 + (x2 - x1) / 2;
      path.setAttribute('d', `M ${x1} ${y1} C ${bend} ${y1}, ${bend} ${y2}, ${x2} ${y2}`);
    }
  }
  function connect(first, second) {
    const [left, right] = first.dataset.side === 'left' ? [first, second] : [second, first];
    const path = document.createElementNS(links.namespaceURI, 'path');
    path.dataset.pair = left.dataset.pair;
    links.append(path);
    connections.push({left, right, path});
    if (!resizeObserver) {
      resizeObserver = new ResizeObserver(() => {
        if (board.isConnected) drawConnections();
        else resizeObserver.disconnect();
      });
      resizeObserver.observe(board);
      board.querySelectorAll('.zum-pair').forEach(button => resizeObserver.observe(button));
    }
    drawConnections();
  }
  continueButton.addEventListener('click', () => {
    resizeObserver.disconnect();
    mountZumPairs(root, rows, finish, end);
    root.querySelector('.zum-pair').focus();
  });
  status.textContent = progress();
  board.addEventListener('click', event => {
    const next = event.target.closest('.zum-pair');
    if (!next || next.getAttribute('aria-disabled') === 'true') return;
    missed.forEach(button => button.classList.remove('zum-pair-missed'));
    missed = [];
    if (!selected || selected.dataset.side === next.dataset.side) {
      if (selected) press(selected, false);
      selected = selected === next ? null : next;
      if (selected) press(selected, true);
      status.textContent = progress();
      return;
    }

    press(selected, false);
    const previous = selected;
    selected = null;
    if (previous.dataset.pair === next.dataset.pair) {
      for (const button of [previous, next]) {
        button.setAttribute('aria-disabled', 'true');
        button.tabIndex = -1;
      }
      connect(previous, next);
      matched++;
      status.textContent = progress();
      if (matched === rows.length) finish();
      else if (matched === end) {
        continueButton.hidden = false;
        continueButton.focus();
      }
      else root.querySelector(`.zum-pair[data-side="${previous.dataset.side}"]:not([aria-disabled])`).focus();
    } else {
      missed = [previous, next];
      missed.forEach(button => button.classList.add('zum-pair-missed'));
      status.textContent = `${tr('Diese Karten passen nicht zusammen.', 'These cards do not match.', 'Estes cartões não formam um par.')} ${progress()}`;
    }
  });
}

function zumCrosswordLetters(value) {
  return Array.from(value.normalize('NFC').toLocaleUpperCase('de-DE').replace(/[^\p{L}\p{N}]/gu, ''));
}

function layoutZumCrossword(rows) {
  const entries = rows.map(([answer, clue]) => ({letters: zumCrosswordLetters(answer), clue}));
  const pending = [...entries].sort((a, b) => b.letters.length - a.letters.length);
  const cells = new Map();
  const key = (x, y) => `${x},${y}`;
  const at = (x, y) => cells.get(key(x, y));
  const bounds = {left: 0, right: 0, top: 0, bottom: 0};

  function place(entry, x, y, vertical) {
    entry.vertical = vertical;
    entry.cells = entry.letters.map((letter, i) => {
      const cx = x + (vertical ? 0 : i);
      const cy = y + (vertical ? i : 0);
      const cell = at(cx, cy) || {x: cx, y: cy, letter, entries: []};
      cell.entries.push(entry);
      cells.set(key(cx, cy), cell);
      bounds.left = Math.min(bounds.left, cx);
      bounds.right = Math.max(bounds.right, cx);
      bounds.top = Math.min(bounds.top, cy);
      bounds.bottom = Math.max(bounds.bottom, cy);
      return cell;
    });
  }

  function score(entry, x, y, vertical) {
    const dx = vertical ? 0 : 1;
    const dy = vertical ? 1 : 0;
    const length = entry.letters.length;
    const lastX = x + dx * (length - 1);
    const lastY = y + dy * (length - 1);
    if (at(x - dx, y - dy) || at(lastX + dx, lastY + dy)) return -Infinity;

    let intersections = 0;
    for (let i = 0; i < length; i++) {
      const cx = x + dx * i;
      const cy = y + dy * i;
      const cell = at(cx, cy);
      if (cell) {
        if (cell.letter !== entry.letters[i] || cell.entries.some(word => word.vertical === vertical)) return -Infinity;
        intersections++;
      } else if (at(cx - dy, cy - dx) || at(cx + dy, cy + dx)) {
        return -Infinity;
      }
    }
    const width = Math.max(bounds.right, lastX) - Math.min(bounds.left, x) + 1;
    const height = Math.max(bounds.bottom, lastY) - Math.min(bounds.top, y) + 1;
    return intersections * 100 - width * height - width;
  }

  if (pending.length) place(pending.shift(), 0, 0, false);
  while (pending.length) {
    let best;
    for (const [index, entry] of pending.entries()) {
      for (const cell of cells.values()) {
        if (cell.entries.length > 1) continue;
        const vertical = !cell.entries[0].vertical;
        entry.letters.forEach((letter, i) => {
          if (letter !== cell.letter) return;
          const x = cell.x - (vertical ? 0 : i);
          const y = cell.y - (vertical ? i : 0);
          const rating = score(entry, x, y, vertical);
          if (rating > (best?.rating ?? -Infinity)) best = {index, x, y, vertical, rating};
        });
      }
    }
    if (best) place(pending.splice(best.index, 1)[0], best.x, best.y, best.vertical);
    else place(pending.shift(), bounds.left, bounds.bottom + 2, false);
  }

  const starts = new Map();
  for (const cell of [...cells.values()].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const first = cell.entries.filter(entry => entry.cells[0] === cell);
    if (!first.length) continue;
    const number = starts.size + 1;
    starts.set(cell, number);
    first.forEach(entry => { entry.number = number; });
  }
  entries.sort((a, b) => a.number - b.number);
  return {entries, cells, starts, bounds};
}

function mountZumCrossword(root, rows, finish) {
  const {entries, cells, starts, bounds} = layoutZumCrossword(rows);
  const across = tr('Waagerecht', 'Across', 'Horizontal');
  const down = tr('Senkrecht', 'Down', 'Vertical');
  const direction = entry => entry.vertical ? down : across;
  const cellLabel = (entry, cell) =>
    `${entry.number} ${direction(entry)} · ${tr('Zeichen', 'Character', 'Caráter')} ${entry.cells.indexOf(cell) + 1}/${entry.cells.length} · ${entry.clue}`;
  const ordered = [...cells.values()].sort((a, b) => a.y - b.y || a.x - b.x);
  const clues = vertical => entries.filter(entry => entry.vertical === vertical).map(entry => {
    const index = entries.indexOf(entry);
    return `<li><button type="button" lang="de" data-zum-clue="${index}" aria-pressed="false"><b>${entry.number}.</b> ${esc(entry.clue)}</button></li>`;
  }).join('');
  root.innerHTML = `
    <p class="zum-cross-prompt" id="zum-clue" lang="de"></p>
    <div class="zum-game-status zum-cross-score" role="status"></div>
    <div class="zum-cross-scroll">
      <div class="zum-cross-grid" role="group" aria-label="${tr('Kreuzworträtsel', 'Crossword', 'Palavras cruzadas')}" style="--zum-columns:${bounds.right - bounds.left + 1}">
        ${ordered.map((cell, index) => `<div class="zum-cross-cell" style="grid-area:${cell.y - bounds.top + 1}/${cell.x - bounds.left + 1}">
          ${starts.has(cell) ? `<span aria-hidden="true">${starts.get(cell)}</span>` : ''}
          <input type="text" lang="de" data-zum-cell="${index}" tabindex="${index === 0 ? 0 : -1}" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${esc(cellLabel(cell.entries[0], cell))}">
        </div>`).join('')}
      </div>
    </div>
    <div class="zum-cross-clues">
      ${[false, true].map(vertical => {
        const list = clues(vertical);
        return list ? `<section><h4>${vertical ? down : across}</h4><ul>${list}</ul></section>` : '';
      }).join('')}
    </div>
    <button class="btn zum-cross-check" type="button">${tr('Prüfen', 'Check answers', 'Verificar')}</button>
    `;
  const inputs = [...root.querySelectorAll('[data-zum-cell]')];
  const clueButtons = [...root.querySelectorAll('[data-zum-clue]')];
  const activePrompt = root.querySelector('.zum-cross-prompt');
  const status = root.querySelector('[role=status]');
  const check = root.querySelector('.zum-cross-check');
  let active;
  let completed = false;
  ordered.forEach((cell, i) => { cell.input = inputs[i]; });

  const gradeNames = {
    right: tr('Richtig', 'Correct', 'Certo'),
    wrong: tr('Falsch', 'Incorrect', 'Errado')
  };
  function showGrades() {
    for (const button of clueButtons) {
      const entry = entries[button.dataset.zumClue];
      const mark = entry.grade ? (entry.grade === 'right' ? '✓' : '✗') : '';
      button.querySelector('b').textContent = `${entry.number}.${mark ? ' ' + mark : ''}`;
    }
    for (const cell of ordered) {
      const grades = cell.entries.filter(word => word.grade);
      const states = new Set(grades.map(word => word.grade));
      if (states.size) {
        cell.input.dataset.grade = states.size === 2 ? 'mixed' : grades[0].grade;
        const description = grades.map(word => `${word.number} ${direction(word)} · ${gradeNames[word.grade]}`).join(', ');
        cell.input.setAttribute('aria-description', description);
        cell.input.title = description;
      } else {
        delete cell.input.dataset.grade;
        cell.input.removeAttribute('aria-description');
        cell.input.removeAttribute('title');
      }
    }
  }
  function clearChangedGrades() {
    status.textContent = '';
    let changed = false;
    for (const entry of entries) {
      if (entry.grade && entry.cells.some(cell => cell.input.value !== cell.checkedValue)) {
        delete entry.grade;
        changed = true;
      }
    }
    if (changed) showGrades();
  }

  function select(entry, cell = entry.cells[0], focus = true) {
    active = entry;
    activePrompt.textContent = `${entry.number} ${direction(entry)} · ${entry.clue}`;
    for (const [i, word] of entries.entries()) {
      clueButtons.find(button => Number(button.dataset.zumClue) === i)
        .setAttribute('aria-pressed', String(word === entry));
    }
    for (const square of ordered) {
      const inWord = entry.cells.includes(square);
      square.input.classList.toggle('zum-cross-active', inWord);
      square.input.tabIndex = square === cell ? 0 : -1;
      square.input.setAttribute('aria-label', cellLabel(inWord ? entry : square.entries[0], square));
    }
    if (focus) {
      cell.input.focus();
      cell.input.select();
    }
  }

  function fill(cell, value) {
    if (completed) return;
    const letters = zumCrosswordLetters(value);
    const index = active.cells.indexOf(cell);
    cell.input.value = '';
    if (!letters.length) return clearChangedGrades();
    letters.slice(0, active.cells.length - index).forEach((letter, offset) => {
      active.cells[index + offset].input.value = letter;
    });
    clearChangedGrades();
    select(active, active.cells[Math.min(index + letters.length, active.cells.length - 1)]);
  }

  if (entries.length) select(entries[0], entries[0].cells[0], false);
  for (const cell of ordered) {
    const input = cell.input;
    input.addEventListener('focus', () => select(cell.entries.includes(active) ? active : cell.entries[0], cell, false));
    input.addEventListener('click', () => {
      const start = cell.entries.find(word => word.cells[0] === cell);
      if (start && active.cells[0] !== cell) select(start,cell,false);
      input.select();
    });
    input.addEventListener('input', event => {
      if (!event.isComposing) fill(cell, event.data ?? input.value);
    });
    input.addEventListener('compositionend', () => fill(cell, input.value));
    input.addEventListener('keydown', event => {
      const directions = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
      if (event.key === 'Backspace' && !input.value) {
        const previous = active.cells[active.cells.indexOf(cell) - 1];
        if (previous && !completed) {
          event.preventDefault();
          previous.input.value = '';
          clearChangedGrades();
          select(active, previous);
        }
        return;
      }
      if (!directions[event.key]) return;
      event.preventDefault();
      const [dx, dy] = directions[event.key];
      const word = cell.entries.find(entry => entry.vertical === Boolean(dy));
      if (!word) return;
      const neighbor = cells.get(`${cell.x + dx},${cell.y + dy}`);
      select(word, neighbor && word.cells.includes(neighbor) ? neighbor : cell);
    });
  }

  clueButtons.forEach(button => button.addEventListener('click', () => {
    const entry = entries[Number(button.dataset.zumClue)];
    select(entry);
    entry.cells[0].input.scrollIntoView({block:'center',inline:'nearest'});
  }));
  check.addEventListener('click', () => {
    if (completed) return;
    for (const cell of ordered) cell.checkedValue = cell.input.value;
    for (const entry of entries) {
      const filled = entry.cells.every(cell => cell.checkedValue);
      entry.grade = filled ? (entry.cells.every(cell => cell.checkedValue === cell.letter) ? 'right' : 'wrong') : null;
    }
    showGrades();
    const correct = entries.filter(entry => entry.grade === 'right').length;
    const wrong = entries.filter(entry => entry.grade === 'wrong').length;
    const open = entries.length - correct - wrong;
    status.innerHTML = `<span class="cross-right">✓ ${correct} ${gradeNames.right}</span>
      <span class="cross-wrong">✗ ${wrong} ${gradeNames.wrong}</span>
      <span>${open} ${tr('offen','unfinished','por completar')}</span>`;
    root.querySelector('.zum-cross-scroll').scrollIntoView({block:'center'});
    if (correct === entries.length) {
      completed = true;
      inputs.forEach(input => { input.readOnly = true; });
      check.setAttribute('aria-disabled', 'true');
      finish();
    }
  });
}
