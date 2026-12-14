// 첫 화면 오른쪽 위의 미니게임 "방울 받기".
// 오리 조수가 비커를 들고 좌우로 움직이며 떨어지는 방울을 받는다.
//  - 색 방울: 1점. 같은 색을 세 번 연달아 받으면 "반응!" 보너스 5점.
//  - 회색 연기: 받으면 하트가 하나 줄어든다. 하트 3개가 다 없어지면 끝.
// 조작: 마우스·손가락으로 끌기, 또는 ← → 키. 최고 점수만 이 브라우저에 저장한다.
import { h } from './ui.js';
import { store } from './store.js';
import { duckSvg } from './mascot.js';

const W = 300, H = 360;
const COLORS = [
  { id: 'blue', fill: '#5fb4e6', name: '파랑' },
  { id: 'green', fill: '#7ccf6e', name: '초록' },
  { id: 'orange', fill: '#f5a04a', name: '주황' },
];

function drawDrop(g, x, y, r, fill) {
  g.beginPath(); g.moveTo(x, y - r * 1.5);
  g.bezierCurveTo(x + r * 0.9, y - r * 0.4, x + r, y + r * 0.2, x, y + r);
  g.bezierCurveTo(x - r, y + r * 0.2, x - r * 0.9, y - r * 0.4, x, y - r * 1.5);
  g.fillStyle = fill; g.fill(); g.lineWidth = 2; g.strokeStyle = '#4a3320'; g.stroke();
  g.beginPath(); g.arc(x - r * 0.35, y - r * 0.15, r * 0.22, 0, 6.29); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill();
}
function drawSmoke(g, x, y, r, t) {
  g.fillStyle = '#a9adb3'; g.strokeStyle = '#5d6168'; g.lineWidth = 2;
  [[-0.55, 0.1, 0.6], [0.5, 0.15, 0.55], [0, -0.3, 0.7], [0, 0.3, 0.6]].forEach(([dx, dy, s]) => { g.beginPath(); g.arc(x + dx * r + Math.sin(t * 3 + dx) * 1.5, y + dy * r, r * s, 0, 6.29); g.fill(); g.stroke(); });
  g.fillStyle = '#3b3f45'; g.beginPath(); g.arc(x - r * 0.22, y, 2, 0, 6.29); g.arc(x + r * 0.22, y, 2, 0, 6.29); g.fill();
}

export function createMiniGame() {
  const cv = h('canvas', { width: W * 2, height: H * 2, class: 'mg-canvas', 'aria-label': '방울 받기 게임 화면' });
  const g = cv.getContext('2d'); g.scale(2, 2);
  const scoreEl = h('b', {}, '0'), bestEl = h('span', {}), heartsEl = h('span', { class: 'mg-hearts' });
  const panel = h('div', { class: 'mg-panel', role: 'dialog', 'aria-label': '미니게임 방울 받기' },
    h('header', {}, h('b', {}, '방울 받기'), h('span', { class: 'mg-score' }, '점수 ', scoreEl), heartsEl, h('button', { class: 'mg-x', 'aria-label': '닫기', onclick: () => close() }, '×')),
    cv,
    h('p', { class: 'mg-help' }, '끌거나 ← → 키로 움직여요. 같은 색 세 번이면 반응! 회색 연기는 피하기.'),
    bestEl);

  const duckImg = new Image();
  duckImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(duckSvg().querySelector('svg').outerHTML);

  let S, raf = 0, last = 0, keys = {};
  const reset = () => { S = { x: W / 2, items: [], pops: [], score: 0, hearts: 3, t: 0, spawn: 0.6, over: false, started: false, layers: [], streak: [] }; paintHud(); };
  const best = () => store.get('minigameBest', 0);
  const paintHud = () => {
    scoreEl.textContent = S.score;
    heartsEl.textContent = '♥'.repeat(S.hearts) + '♡'.repeat(3 - S.hearts);
    bestEl.className = 'mg-best'; bestEl.textContent = `최고 점수 ${best()}`;
  };

  const spawn = () => {
    const smokeRate = Math.min(0.18 + S.t * 0.004, 0.35);
    const smoke = Math.random() < smokeRate;
    S.items.push({ x: 20 + Math.random() * (W - 40), y: -20, v: 70 + Math.min(S.t * 2.2, 130) + Math.random() * 30, smoke, c: smoke ? null : COLORS[Math.floor(Math.random() * 3)] });
  };
  const catchItem = (it) => {
    if (it.smoke) {
      S.hearts--; S.streak = []; S.pops.push({ x: it.x, y: H - 70, txt: '콜록!', col: '#5d6168', t: 0 });
      if (S.hearts <= 0) { S.over = true; if (S.score > best()) store.set('minigameBest', S.score); }
    } else {
      S.score++; S.layers.push(it.c.fill); if (S.layers.length > 8) S.layers.shift();
      S.streak.push(it.c.id); if (S.streak.length > 3) S.streak.shift();
      if (S.streak.length === 3 && S.streak.every((c) => c === it.c.id)) { S.score += 5; S.streak = []; S.layers = []; S.pops.push({ x: it.x, y: H - 80, txt: '반응! +5', col: it.c.fill, t: 0, big: true }); }
      else S.pops.push({ x: it.x, y: H - 70, txt: '+1', col: '#4a3320', t: 0 });
    }
    paintHud();
  };

  const step = (dt) => {
    if (!S.started || S.over) return;
    S.t += dt;
    const sp = 210;
    if (keys.ArrowLeft) S.x -= sp * dt; if (keys.ArrowRight) S.x += sp * dt;
    S.x = Math.max(28, Math.min(W - 28, S.x));
    S.spawn -= dt; if (S.spawn <= 0) { spawn(); S.spawn = Math.max(0.35, 0.85 - S.t * 0.008); }
    S.items.forEach((it) => { it.y += it.v * dt; });
    S.items = S.items.filter((it) => {
      if (it.y > H - 72 && it.y < H - 44 && Math.abs(it.x - S.x) < 26) { catchItem(it); return false; }
      return it.y < H + 30;
    });
    S.pops.forEach((p) => { p.t += dt; }); S.pops = S.pops.filter((p) => p.t < 0.9);
  };

  const draw = () => {
    const t = performance.now() / 1000;
    // 배경: 밝은 실험실 벽
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#fdf8ec'); bg.addColorStop(1, '#f1e7d1');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(160,130,90,.12)'; g.lineWidth = 1;
    for (let y = 30; y < H; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = '#c9a77a'; g.fillRect(0, H - 22, W, 22);
    // 떨어지는 것
    S.items.forEach((it) => (it.smoke ? drawSmoke(g, it.x, it.y, 13, t) : drawDrop(g, it.x, it.y, 9, it.c.fill)));
    // 오리 + 비커
    const x = S.x, by = H - 64;
    if (duckImg.complete) g.drawImage(duckImg, x - 34, H - 92, 56, 52);
    g.save(); g.translate(x + 12, by);
    g.beginPath(); g.moveTo(-18, 0); g.lineTo(-15, 34); g.quadraticCurveTo(-15, 40, -9, 40); g.lineTo(9, 40); g.quadraticCurveTo(15, 40, 15, 34); g.lineTo(18, 0); g.closePath();
    g.fillStyle = 'rgba(230,244,252,.85)'; g.fill();
    const n = S.layers.length; S.layers.forEach((c, i) => { g.fillStyle = c; g.globalAlpha = 0.85; g.fillRect(-15, 38 - (i + 1) * 4.2, 30, 4.2); });
    g.globalAlpha = 1; g.lineWidth = 2.2; g.strokeStyle = '#4a3320'; g.stroke();
    g.restore();
    // 점수 팝업
    S.pops.forEach((p) => { g.globalAlpha = 1 - p.t / 0.9; g.fillStyle = p.col; g.font = `bold ${p.big ? 20 : 15}px "Jua", sans-serif`; g.textAlign = 'center'; g.fillText(p.txt, p.x, p.y - p.t * 40); });
    g.globalAlpha = 1;
    // 안내 화면
    if (!S.started || S.over) {
      g.fillStyle = 'rgba(253,248,236,.88)'; g.fillRect(20, 96, W - 40, 128);
      g.strokeStyle = '#4a3320'; g.lineWidth = 2; g.strokeRect(20, 96, W - 40, 128);
      g.fillStyle = '#3b2a18'; g.textAlign = 'center';
      g.font = 'bold 22px "Jua", sans-serif';
      g.fillText(S.over ? `끝! ${S.score}점` : '방울 받기', W / 2, 136);
      g.font = '14px "Jua", sans-serif';
      g.fillText(S.over ? (S.score >= best() && S.score > 0 ? '최고 점수예요!' : `최고 점수 ${best()}점`) : '같은 색 세 번 = 반응! 보너스', W / 2, 164);
      g.fillStyle = '#4c9a3c'; g.fillText(S.over ? '눌러서 다시 하기' : '눌러서 시작', W / 2, 200);
    }
  };

  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - (last || now)) / 1000, 0.05); last = now;
    step(dt); draw();
  };

  // 조작
  const toX = (e) => { const r = cv.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * W; };
  let dragging = false;
  cv.addEventListener('pointerdown', (e) => {
    if (!S.started || S.over) { const keep = S.over; reset(); S.started = true; if (keep) paintHud(); }
    dragging = true; S.x = toX(e); cv.setPointerCapture?.(e.pointerId);
  });
  cv.addEventListener('pointermove', (e) => { if (dragging || e.pointerType === 'mouse') S.x = toX(e); });
  cv.addEventListener('pointerup', () => { dragging = false; });
  const kd = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = true; e.preventDefault(); if (!S.started || S.over) { reset(); S.started = true; } } if (e.key === 'Escape') close(); };
  const ku = (e) => { keys[e.key] = false; };

  let onClose = null;
  function open(cb) {
    onClose = cb; reset(); last = 0;
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    raf = requestAnimationFrame(loop);
    return panel;
  }
  function close() {
    cancelAnimationFrame(raf); raf = 0; keys = {};
    document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku);
    panel.remove(); onClose?.();
  }
  return { open, close, panel };
}

/** 첫 화면 오른쪽 위 버튼. 누르면 게임 창이 열리고, 다시 누르면 닫힌다. */
export function miniGameButton() {
  const game = createMiniGame();
  const duck = duckSvg(); duck.classList.add('tiny');
  const btn = h('button', { class: 'mg-open', 'aria-expanded': 'false', title: '미니게임' }, duck, h('span', {}, '쉬는 시간'));
  const wrap = h('div', { class: 'mg-wrap' }, btn);
  let isOpen = false;
  btn.addEventListener('click', () => {
    if (isOpen) { game.close(); return; }
    isOpen = true; btn.setAttribute('aria-expanded', 'true');
    wrap.appendChild(game.open(() => { isOpen = false; btn.setAttribute('aria-expanded', 'false'); }));
  });
  wrap.close = () => { if (isOpen) game.close(); };
  return wrap;
}
