'use strict';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Card: each click reveals one more fact, then starts over ---------- */

document.documentElement.classList.add('js');

const card = document.querySelector('.card');
const facts = [...document.querySelectorAll('#facts li')];
let shown = 0;

document.querySelector('#more').addEventListener('click', () => {
  if (shown === facts.length) {
    facts.forEach((fact) => fact.classList.remove('on'));
    shown = 0;
  }
  facts[shown].classList.add('on');
  shown += 1;
  boost = 7;

  // Restart the paw and *BONK* animations.
  card.classList.remove('hit');
  void card.offsetWidth;
  card.classList.add('hit');
});

card.addEventListener('animationend', (event) => {
  if (event.animationName === 'bonk') card.classList.remove('hit');
});

/* ---------- Background: falling code, in three layers for depth ---------- */

const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789ABCDEFXYZ<>*+=:|';
const LAYERS = [
  { size: 12, speed: 9, color: '20, 130, 55', gap: 1.15 },
  { size: 18, speed: 14, color: '35, 205, 85', gap: 2.1 },
  { size: 30, speed: 19, color: '90, 255, 135', gap: 5 },
];
const FRAME_MS = 1000 / 30;

const canvas = document.querySelector('#rain');
const ctx = canvas.getContext('2d');
let drops = [];
let boost = 1;
let last = 0;
let frame = 0;

const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

function newDrop(layer, x, rows) {
  const length = 8 + Math.floor(Math.random() * rows * 0.6);
  return {
    layer, x, rows, length,
    head: Math.random() * (rows + length),
    speed: layer.speed * (0.6 + Math.random() * 0.8),
    glyphs: Array.from({ length: rows + 1 }, randomGlyph),
  };
}

function resize() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(innerWidth * scale);
  canvas.height = Math.round(innerHeight * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  drops = LAYERS.flatMap((layer) => {
    const rows = Math.ceil(innerHeight / layer.size);
    const step = layer.size * layer.gap;
    return Array.from({ length: Math.ceil(innerWidth / step) }, (_, i) => newDrop(layer, i * step, rows));
  });
  draw(0);
}

function draw(seconds) {
  ctx.fillStyle = '#020703';
  ctx.fillRect(0, 0, innerWidth, innerHeight);
  ctx.textBaseline = 'top';
  let font = 0;

  for (const drop of drops) {
    const { size, color } = drop.layer;
    if (font !== size) {
      ctx.font = `${size}px "JetBrains Mono", "Yu Gothic", "Hiragino Sans", monospace`;
      font = size;
    }
    drop.head += drop.speed * boost * seconds;
    if (drop.head - drop.length > drop.rows) drop.head = 0;
    if (Math.random() < 0.2) drop.glyphs[Math.floor(Math.random() * drop.glyphs.length)] = randomGlyph();

    const head = Math.floor(drop.head);
    for (let i = 0; i < drop.length; i += 1) {
      const row = head - i;
      if (row < 0 || row > drop.rows) continue;
      ctx.fillStyle = i === 0 ? '#e3ffea' : `rgba(${color}, ${(1 - i / drop.length).toFixed(2)})`;
      ctx.fillText(drop.glyphs[row], drop.x, row * size);
    }
  }
  boost = Math.max(1, boost - seconds * 9);
}

function tick(now) {
  frame = requestAnimationFrame(tick);
  if (now - last < FRAME_MS) return;
  draw(Math.min((now - last) / 1000, 0.1));
  last = now;
}

// Runs only while the tab is visible and motion is allowed.
function update() {
  cancelAnimationFrame(frame);
  if (!document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(tick);
}

addEventListener('resize', resize);
document.addEventListener('visibilitychange', update);
reducedMotion.addEventListener('change', update);
resize();
update();
