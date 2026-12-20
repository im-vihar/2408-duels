const SIZE = 4;
const GAP = 2.5;
const CELL = (100 - GAP * (SIZE - 1)) / SIZE;
const STEP = CELL + GAP;

const boardEl = document.getElementById('board');
const cellsEl = document.getElementById('cells');
const tilesEl = document.getElementById('tiles');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const overlayEl = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayText = document.getElementById('overlay-text');
const overlayBtn = document.getElementById('overlay-btn');

const DIRS = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1]
};

const KEYS = {
  arrowup: 'up', w: 'up',
  arrowdown: 'down', s: 'down',
  arrowleft: 'left', a: 'left',
  arrowright: 'right', d: 'right'
};

let grid;
let tiles;
let score;
let best = +localStorage.getItem('2048-best') || 0;
let busy = false;
let won = false;

bestEl.textContent = best;

const blank = () => [...Array(SIZE)].map(() => Array(SIZE).fill(null));

function flash(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

function paint(t) {
  const len = String(t.value).length;
  t.el.textContent = t.value;
  t.el.dataset.value = t.value;
  t.el.classList.toggle('len-3', len === 3);
  t.el.classList.toggle('len-4', len === 4);
  t.el.classList.toggle('len-5', len > 4);
}

function spawn(value, r, c) {
  const el = document.createElement('div');
  el.className = 'tile new';
  tilesEl.appendChild(el);
  const t = { value, el };
  el.style.left = c * STEP + '%';
  el.style.top = r * STEP + '%';
  paint(t);
  grid[r][c] = t;
  tiles.push(t);
}

function randomTile() {
  const open = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!grid[r][c]) open.push([r, c]);
    }
  }
  if (!open.length) return;
  const [r, c] = open[Math.floor(Math.random() * open.length)];
  spawn(Math.random() < 0.9 ? 2 : 4, r, c);
}

function movesLeft() {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const t = grid[r][c];
      if (!t) return true;
      if (c < SIZE - 1 && grid[r][c + 1] && grid[r][c + 1].value === t.value) return true;
      if (r < SIZE - 1 && grid[r + 1][c] && grid[r + 1][c].value === t.value) return true;
    }
  }
  return false;
}

function show(title, text, label, fn) {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlayBtn.textContent = label;
  overlayBtn.onclick = () => {
    overlayEl.classList.add('hidden');
    fn();
  };
  overlayEl.classList.remove('hidden');
}

function check() {
  if (!won && tiles.some((t) => t.value >= 2048)) {
    won = true;
    show('you win', '2048. nice.', 'keep going', () => {});
    return;
  }
  if (!movesLeft()) {
    show('game over', 'score: ' + score, 'try again', start);
  }
}

function slide(dir) {
  if (busy || !overlayEl.classList.contains('hidden')) return;

  const [dr, dc] = DIRS[dir];
  const prev = grid;
  grid = blank();
  tiles.forEach((t) => { t.merged = false; });

  const rows = dr === 1 ? [3, 2, 1, 0] : [0, 1, 2, 3];
  const cols = dc === 1 ? [3, 2, 1, 0] : [0, 1, 2, 3];

  let moved = false;
  let gained = 0;
  const gone = [];

  for (const r of rows) {
    for (const c of cols) {
      const t = prev[r][c];
      if (!t) continue;

      let nr = r;
      let nc = c;
      let eaten = false;

      while (true) {
        const tr = nr + dr;
        const tc = nc + dc;
        if (tr < 0 || tr >= SIZE || tc < 0 || tc >= SIZE) break;

        const other = grid[tr][tc];
        if (other) {
          if (other.value === t.value && !other.merged) {
            other.merged = true;
            other.value *= 2;
            paint(other);
            flash(other.el, 'merged');
            gained += other.value;
            t.el.style.left = tc * STEP + '%';
            t.el.style.top = tr * STEP + '%';
            gone.push(t);
            moved = true;
            eaten = true;
          }
          break;
        }

        nr = tr;
        nc = tc;
      }

      if (eaten) continue;

      if (nr !== r || nc !== c) moved = true;
      grid[nr][nc] = t;
      t.el.style.left = nc * STEP + '%';
      t.el.style.top = nr * STEP + '%';
    }
  }

  if (!moved) return;

  busy = true;

  if (gained) {
    score += gained;
    scoreEl.textContent = score;
    flash(scoreEl, 'bump');
    if (score > best) {
      best = score;
      bestEl.textContent = best;
      localStorage.setItem('2048-best', best);
    }
  }

  setTimeout(() => {
    gone.forEach((t) => t.el.remove());
    tiles = tiles.filter((t) => !gone.includes(t));
    randomTile();
    tiles.forEach((t) => { t.merged = false; });
    busy = false;
    check();
  }, 100);
}

function start() {
  grid = blank();
  tiles = [];
  score = 0;
  won = busy = false;
  scoreEl.textContent = '0';
  tilesEl.innerHTML = '';
  overlayEl.classList.add('hidden');
  randomTile();
  randomTile();
}

document.addEventListener('keydown', (e) => {
  const dir = KEYS[e.key.toLowerCase()];
  if (!dir) return;
  e.preventDefault();
  slide(dir);
});

document.getElementById('new-game').addEventListener('click', start);

let sx = 0;
let sy = 0;

boardEl.addEventListener('touchstart', (e) => {
  sx = e.touches[0].clientX;
  sy = e.touches[0].clientY;
}, { passive: true });

boardEl.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

boardEl.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - sx;
  const dy = e.changedTouches[0].clientY - sy;
  if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
  if (Math.abs(dx) > Math.abs(dy)) slide(dx > 0 ? 'right' : 'left');
  else slide(dy > 0 ? 'down' : 'up');
});

for (let r = 0; r < SIZE; r++) {
  for (let c = 0; c < SIZE; c++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.style.cssText = `left:${c * STEP}%;top:${r * STEP}%;width:${CELL}%;height:${CELL}%`;
    cellsEl.appendChild(cell);
  }
}

start();
