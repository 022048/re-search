import { duckSvg } from './mascot.js';
import { Engine } from './engine.js';
import { CaseRunner } from './runner.js';
import { h } from './ui.js';
import { store } from './store.js';
import { openDrawer } from './drawer.js';
import { miniGameButton } from './minigame.js';
import { createArchiveScene } from './scenes/archive.js';

const stage = document.getElementById('stage');
const labels = document.getElementById('labels');
const ui = document.getElementById('ui');

function fatal(msg) {
  const l = document.getElementById('loading');
  if (l) l.textContent = msg;
}

async function boot() {
  let engine;
  try {
    engine = new Engine(stage, labels);
  } catch (e) {
    fatal('이 브라우저에서 WebGL을 시작할 수 없습니다. 최신 Chrome·Edge·Safari에서 열어 주세요.');
    console.error(e);
    return;
  }
  const qp = new URLSearchParams(location.search).get('q');
  engine.setQuality(qp === 'low' || qp === 'high' ? qp : store.get('quality', 'high'));
  const [lav, hab, ss] = await Promise.all([import('./cases/lavoisier.js'), import('./cases/haberbosch.js'), import('./cases/silentspring.js')]);
  const cases = [lav.default, hab.default, ss.default];
  let runner = null;
  const miniGame = miniGameButton();   // 첫 화면 오른쪽 위 "쉬는 시간" (한 번만 만들고 다시 붙인다)
  window.__cf = { engine, get runner() { return runner; } };   // 디버그/자동 검증용

  function showTitle() {
    runner = null;
    delete document.body.dataset.case;
    document.body.classList.remove('title-photo');
    engine.setScene(createArchiveScene(engine, cases));
    paintTitle();
  }

  /** 첫 화면의 글과 카드만 다시 그린다 (3D 장면은 그대로). 서랍을 닫은 뒤 카드 수를 고칠 때도 쓴다. */
  function paintTitle() {
    ui.innerHTML = '';
    const cards = store.cards();
    const items = cases.map((c) => {
      const n = cards.filter((k) => k.caseId === c.id).length;   // 점수 대신 이 사건의 연구기록 카드 수를 보여 준다
      return h('button', { class: 'case-item', style: { '--c': c.accent }, onclick: () => start(c) },
        h('span', { class: 'no' }, `사건 ${c.no} · ${c.year}`),
        h('span', { class: 'nm' }, c.title),
        h('span', { class: 'bl' }, c.blurb),
        h('span', { class: 'meta' }, ...c.tags.map((t) => h('span', { class: 'chip' + (t.on ? ' on' : '') }, t.label))),
        n ? h('span', { class: 'rank-line' }, `연구기록 카드 ${n}장`) : null);
    });
    ui.appendChild(h('div', { class: 'title-screen' },
      h('div', { class: 'wordmark' },
        duckSvg(),
        h('h1', {}, 'RE:SEARCH'),
        h('p', {}, '실패했던 실험과 아이디어의 현장으로 가 봐요. 먼저 내 생각을 적고, 직접 실험해 보고, 실제로 무슨 일이 있었는지 맞대어 봐요. 사건 하나에 10분이면 충분해요.')),
      h('div', { class: 'case-list' },
        h('h2', {}, '어떤 사건부터 볼까요?'),
        ...items,
        h('button', { class: 'drawer-btn', onclick: () => openDrawer({ onClose: paintTitle }) },
          h('b', {}, '내 서랍'), h('span', {}, cards.length ? `연구기록 카드 ${cards.length}장 · 분야별로 보기` : '사건을 끝내면 연구기록 카드가 여기 쌓여요')),
        h('p', { class: 'title-foot' }, '기록은 이 브라우저에만 저장돼요.'))));
    ui.appendChild(miniGame);
    tryPhoto();
  }

  /** img/title-bg.jpg 가 있으면 첫 화면 왼쪽에 사진을 깐다. 없으면 3D 받침대 장면을 그대로 쓴다. */
  function tryPhoto() {
    const im = new Image();
    im.onload = () => {
      const ts = ui.querySelector('.title-screen');
      if (!ts || runner) return;
      ts.style.setProperty('--photo', 'url("' + new URL('img/title-bg.jpg', location.href).href + '")'); ts.classList.add('with-photo'); document.body.classList.add('title-photo');
    };
    im.src = 'img/title-bg.jpg';
  }

  function start(def) {
    miniGame.close();
    document.body.classList.remove('title-photo');
    runner = new CaseRunner({ engine, root: ui, def, onExit: showTitle });
    runner.start();
  }

  showTitle();
  const l = document.getElementById('loading');
  l?.classList.add('out');
  setTimeout(() => l?.remove(), 700);
  const q = new URLSearchParams(location.search).get('case');
  if (q) { const c = cases.find((x) => x.id === q); if (c) start(c); }
}

boot().catch((e) => { console.error(e); fatal('불러오기에 실패했습니다: ' + e.message); });
