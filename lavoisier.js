// 사건 01 · 연소의 저울 (파리, 1774)
// 다른 사건과 일부러 다르게 짠다: 단계는 셋(수수께끼 → 저울 실험 → 정리와 기록)뿐이고,
// 저울 하나에 네 가지를 차례로 올려 태워 본다. 숫자·단위·계산 없이 저울이 기우는 것만 본다.
//   ① 종이  ② 철 수세미  ③ 뚜껑 닫은 병 속 철 수세미(→ 뚜껑 열기)  ④ 뚜껑 닫은 병 속 종이
// 알게 되는 것 하나: 불에 탄다는 건 공기 속 산소와 붙는 것. 무게는 사라지지 않고 자리만 옮긴다.
import { h } from '../ui.js';
import { why, letter, predict, pickText, react, insight, duckSay } from '../lab.js';
import { cardEditor } from '../drawer.js';
import { store } from '../store.js';
import { createLavoisierScene } from '../scenes/lavoisier.js';

const NS = 'http://www.w3.org/2000/svg';

/* ---------- 문구 (여기서 고치면 된다) ---------- */
const HYP = {
  q: '물건이 불에 탈 때, 그 물건에는 무슨 일이 생길까?',
  opts: [
    { v: 'out', label: '무언가가 빠져나가요' },
    { v: 'in', label: '무언가가 달라붙어요' },
    { v: 'shape', label: '모양만 바뀌어 보여요' },
  ],
};
/** 네 번 모두 같은 세 가지 중에서 고른다 (길이를 비슷하게 맞췄다) */
const WEIGHT_OPTS = [{ v: 'down', label: '가벼워져요' }, { v: 'same', label: '그대로예요' }, { v: 'up', label: '무거워져요' }];
const WORD = { down: '가벼워졌다', same: '그대로였다', up: '무거워졌다' };
const SAID = { down: '가벼워졌어요', same: '그대로였어요', up: '무거워졌어요' };

/**
 * 네 번의 실험. obj: 저울에 올릴 것, jar: 뚜껑 닫은 병에 넣는지, result: 'down'|'same'|'up'
 * open: 태운 뒤 뚜껑을 열어 보는 순서가 있는지(열면 'up')
 */
const ROUNDS = [
  {
    id: 'paper', name: '종이', topic: '종이를 태우면?', obj: 'paper', jar: false, result: 'down',
    why: '먼저 누구나 아는 걸로 저울을 시험해 봐요. 1700년대 사람들도 바로 이런 장면을 보고 불을 설명했어요.',
    q: '저울 위에서 종이를 태우면 무게는?',
    got: '종이는 타고 나서 가벼워졌어요.',
    say: '연기가 위로 날아갔죠? 그래서 사람들은 "불에 타면 무언가가 빠져나간다"고 생각했어요. 그 무언가에 플로지스톤이라는 이름까지 붙였어요.',
  },
  {
    id: 'wool', name: '철 수세미', topic: '철 수세미를 태우면?', obj: 'wool', jar: false, result: 'up',
    why: '이번엔 금속이에요. 아주 가는 쇠실을 뭉친 철 수세미는 불을 대면 불씨가 번지며 타요. "빠져나간다"는 생각이 맞다면 쇠도 가벼워져야 해요.',
    q: '저울 위에서 철 수세미를 태우면 무게는?',
    got: '쇠는 타고 나서 오히려 무거워졌어요.',
    say: '반전이죠! 빠져나갔다면 가벼워야 하는데요. 바로 이 수수께끼가 1770년대 과학자들을 괴롭혔어요. 늘어난 무게는 어디서 왔을까요?',
  },
  {
    id: 'jarwool', name: '닫힌 병 + 철 수세미', topic: '닫힌 병 속 철 수세미를 태우면?', obj: 'wool', jar: true, result: 'same', open: true,
    why: '늘어난 무게가 어디서 왔는지 알려면, 밖에서 아무것도 못 들어오게 막아 보면 돼요. 철 수세미를 유리병에 넣고 뚜껑을 꽉 닫은 채 볼록렌즈로 햇빛을 모아 불을 붙여요. (라부아지에도 커다란 볼록렌즈로 불을 붙이곤 했어요.)',
    q: '뚜껑 닫힌 병 안에서 태우면 저울은?',
    got: '닫혀 있는 동안은 무게가 그대로였어요.',
    say: '어? 쇠는 분명히 탔는데 그대로예요. 그럼 뚜껑을 열면 어떻게 될까요? 한번 열어 봐요.',
    gotOpen: '뚜껑을 열자 "쉭" 하고 공기가 들어가며 무거워졌어요.',
    sayOpen: '쇠가 병 속 공기의 일부를 붙잡아서 병 안 공기가 줄어 있었던 거예요. 그 빈자리로 바깥 공기가 들어왔죠. 늘어난 무게는 공기에서 온 거였어요!',
  },
  {
    id: 'jarpaper', name: '닫힌 병 + 종이', topic: '닫힌 병 속 종이를 태우면?', obj: 'paper', jar: true, result: 'same',
    why: '그럼 처음에 종이는 왜 가벼워졌을까요? 종이도 닫힌 병 안에서 태워 보면 알 수 있어요.',
    q: '뚜껑 닫힌 병 안에서 종이를 태우면 저울은?',
    got: '닫힌 병에서는 종이도 무게가 그대로였어요.',
    say: '종이가 가벼워진 건 없어져서가 아니라, 연기와 눈에 안 보이는 기체가 되어 날아갔기 때문이에요. 병에 가둬 두면 하나도 안 없어져요.',
  },
];
const LEARNED = '불에 탄다는 건 공기 속 산소와 붙는 것이다. 무게는 사라지지 않고 자리만 옮긴다.';
const ACTUAL = '타면 무언가(플로지스톤)가 빠져나가는 게 아니라, 공기 속 산소가 물질에 달라붙는다. 쇠는 산소가 붙어 무거워지고, 종이는 산소와 붙은 뒤 기체가 되어 날아가서 가벼워 보였다.';
const MOMENTS = [
  { id: 'flip', label: '쇠가 타고 나서 무거워질 때', field: 'chem' },
  { id: 'open', label: '뚜껑을 열자 공기가 들어갈 때', field: 'chem' },
  { id: 'scale', label: '저울 하나로 생각을 가려 볼 때', field: 'eng' },
  { id: 'history', label: '플로지스톤을 믿던 시절 이야기', field: 'soc' },
];

/* ================= 저울 그림 (SVG) ================= */
function scaleFigure() {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 340 250'); svg.setAttribute('class', 'balance'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', '양팔 저울');
  svg.innerHTML = `
    <path d="M110 168 A62 62 0 0 1 230 168" fill="none" stroke="#d8c6a6" stroke-width="10" stroke-linecap="round"/>
    <text x="122" y="186" class="lbl">가벼움</text><text x="196" y="186" class="lbl">무거움</text>
    <rect x="164" y="56" width="12" height="170" rx="4" fill="#b98a46" stroke="#6b4a22" stroke-width="2"/>
    <rect x="110" y="222" width="120" height="16" rx="6" fill="#8a6338" stroke="#5a3d1c" stroke-width="2"/>
    <g class="beam"><rect x="58" y="50" width="224" height="8" rx="4" fill="#d9a94e" stroke="#6b4a22" stroke-width="2"/>
      <path d="M170 58 L166 160 L174 160 Z" fill="#5a3d1c"/></g>
    <circle cx="170" cy="54" r="7" fill="#d9a94e" stroke="#6b4a22" stroke-width="2"/>
    <g class="pan left"><path d="M0 0 L-40 74 M0 0 L40 74" stroke="#8a6a44" stroke-width="1.5"/>
      <path d="M-50 74 Q0 96 50 74 Z" fill="#e8c27a" stroke="#6b4a22" stroke-width="2"/><g class="load"></g><g class="fx"></g></g>
    <g class="pan right"><path d="M0 0 L-40 74 M0 0 L40 74" stroke="#8a6a44" stroke-width="1.5"/>
      <path d="M-50 74 Q0 96 50 74 Z" fill="#e8c27a" stroke="#6b4a22" stroke-width="2"/>
      <rect x="-22" y="56" width="18" height="18" rx="3" fill="#c9a25a" stroke="#6b4a22" stroke-width="2"/><rect x="2" y="60" width="16" height="14" rx="3" fill="#c9a25a" stroke="#6b4a22" stroke-width="2"/><rect x="-8" y="44" width="14" height="13" rx="3" fill="#c9a25a" stroke="#6b4a22" stroke-width="2"/></g>`;
  const beam = svg.querySelector('.beam'), L = svg.querySelector('.pan.left'), R = svg.querySelector('.pan.right');
  const load = svg.querySelector('.load'), fx = svg.querySelector('.fx');
  // 기울기: h > 0 이면 왼쪽(물건 쪽)이 무거워 내려간다. 용수철처럼 살짝 흔들리다 멈춘다.
  let cur = 0, vel = 0, target = 0, raf = 0, lastT = 0;
  const place = () => {
    const th = (-cur * 9 * Math.PI) / 180;           // 왼쪽이 무거우면 반시계 방향(음수)으로 돈다
    beam.setAttribute('transform', `rotate(${(th * 180) / Math.PI} 170 54)`);
    L.setAttribute('transform', `translate(${170 - 110 * Math.cos(th)} ${54 - 110 * Math.sin(th)})`);
    R.setAttribute('transform', `translate(${170 + 110 * Math.cos(th)} ${54 + 110 * Math.sin(th)})`);
  };
  const tick = (now) => {
    const dt = Math.min((now - (lastT || now)) / 1000, 0.04); lastT = now;
    vel += ((target - cur) * 28 - vel * 5) * dt; cur += vel * dt; place();
    if (Math.abs(target - cur) < 0.002 && Math.abs(vel) < 0.002) { cur = target; place(); raf = 0; lastT = 0; return; }
    raf = requestAnimationFrame(tick);
  };
  const go = (t) => { target = t; if (!raf) raf = requestAnimationFrame(tick); };

  /** 왼쪽 접시에 올릴 것 그리기. obj: 'paper'|'wool', burnt: 탄 뒤 모습, jar: 병, lid: 'closed'|'open' */
  const drawLoad = ({ obj, burnt, jar, lid = 'closed' }) => {
    let s = '';
    if (obj === 'paper') s += burnt
      ? '<path d="M-16 74 Q-8 64 0 66 Q10 62 16 74 Z" fill="#8c8a86" stroke="#55534f" stroke-width="1.5"/><circle cx="-5" cy="69" r="2" fill="#5f5d59"/><circle cx="6" cy="70" r="1.6" fill="#5f5d59"/>'
      : '<path d="M-20 74 L-16 44 L18 40 L20 74 Z" fill="#fffaf0" stroke="#8a7a5a" stroke-width="1.5"/><path d="M-13 52 H12 M-13 58 H13 M-13 64 H10" stroke="#c9bfa8" stroke-width="1.2"/>';
    if (obj === 'wool') {
      const col = burnt ? '#3f4149' : '#b9bec6', ln = burnt ? '#24262c' : '#7d838c';
      s += `<g fill="${col}" stroke="${ln}" stroke-width="1.4"><ellipse cx="-8" cy="63" rx="14" ry="10"/><ellipse cx="8" cy="62" rx="13" ry="11"/><ellipse cx="0" cy="55" rx="12" ry="9"/></g>`
        + `<path d="M-18 62 q6 -10 12 0 t12 0 t10 -2 M-14 56 q6 -8 12 0 t12 -1" fill="none" stroke="${ln}" stroke-width="1"/>`;
    }
    if (jar) {
      s += '<rect x="-30" y="22" width="60" height="52" rx="10" fill="rgba(200,230,245,.35)" stroke="#7fa6bc" stroke-width="2"/>';
      s += lid === 'open'
        ? '<g transform="translate(26 6) rotate(28)"><rect x="-22" y="0" width="44" height="9" rx="3" fill="#a0703e" stroke="#5a3d1c" stroke-width="1.5"/></g>'
        : '<rect x="-24" y="14" width="48" height="10" rx="3" fill="#a0703e" stroke="#5a3d1c" stroke-width="1.5"/>';
    }
    load.innerHTML = s;
  };
  /** 불 연출. kind: 'flame'(종이) | 'sparks'(쇠) | 'smoke'(열린 곳으로 날아감) | 'air'(공기가 들어감) | '' */
  const effect = (kind) => {
    fx.innerHTML = '';
    if (kind === 'flame') fx.innerHTML = '<g class="flame"><path d="M-10 52 Q-14 34 -2 22 Q-4 36 6 30 Q14 42 8 52 Z" fill="#ffb347"/><path d="M-5 52 Q-7 40 0 32 Q2 42 6 44 Q7 50 4 52 Z" fill="#ffe27a"/></g>';
    if (kind === 'sparks') fx.innerHTML = '<g class="sparks">' + Array.from({ length: 12 }, (_, i) => `<circle cx="${-16 + ((i * 7) % 32)}" cy="${50 + ((i * 5) % 18)}" r="${1.6 + (i % 3) * 0.6}" fill="${i % 2 ? '#ff9f43' : '#ffd166'}" style="animation-delay:${(i % 6) * 0.12}s"/>`).join('') + '</g>';
    if (kind === 'smoke') fx.innerHTML = '<g class="smoke">' + [0, 1, 2, 3].map((i) => `<circle cx="${-6 + i * 4}" cy="40" r="${6 + i}" style="animation-delay:${i * 0.3}s"/>`).join('') + '</g>';
    if (kind === 'air') fx.innerHTML = '<g class="air"><path d="M38 -2 L14 18 M14 18 l2 -8 M14 18 l8 -2" /><path d="M50 10 L22 26 M22 26 l2 -8 M22 26 l8 -1"/><text x="30" y="-8">쉭—</text></g>';
  };
  svg.api = { go, drawLoad, effect, now: () => target, set(t) { target = cur = t; vel = 0; place(); } };
  place();
  return svg;
}
const TILT = { down: -1, same: 0, up: 1 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ================= 1. 수수께끼 ================= */
function stepPuzzle(ctx) {
  const run = ctx.run; run.hyp ||= {};
  ctx.scene.api.setTilt(0);
  const after = h('div');
  const check = () => {
    const ok = run.hyp.pick && (run.hyp.pick !== 'own' || (run.hyp.own || '').trim());
    after.innerHTML = '';
    if (ok) after.append(duckSay('적어 뒀어요! 이제 말 대신 저울로 확인해 봐요. 라부아지에의 실험실 저울을 빌려 왔어요.'));
    ctx.ready(!!ok, '내 생각을 하나 골라 주세요');
  };
  ctx.el.append(
    letter({
      to: '조수에게,',
      lines: [
        '요즘 학회가 이 문제로 시끄럽네. 다들 "불에 타면 물질 속 플로지스톤이 빠져나가서 가벼워진다"고 하지. 나무를 태우면 재만 조금 남으니 그럴듯하네.',
        '그런데 금속을 불에 달구면 생기는 재가 처음 금속보다 무겁다는 보고가 자꾸 들어오네. 빠져나갔는데 무거워진다니, 이상하지 않나? 말로 다투지 말고 저울로 확인해 보세.',
      ],
      from: '1774년 파리에서, 앙투안 라부아지에',
      note: '실제 편지가 아니라, 당시 상황을 바탕으로 꾸민 쪽지예요.',
    }),
    duckSay('플로지스톤은 "불의 성분"이라고 믿었던 상상 속 물질이에요. 지금은 없다는 걸 알지만 그땐 다들 진지했어요. 우리가 알아볼 건 딱 하나! "불에 타면 무게는 어디로 갈까?"'),
    why('저울로 확인하기 전에 내 생각부터 적어 둬요. 그래야 결과를 봤을 때 무엇이 놀라운지 알 수 있어요.'),
    predict({ q: HYP.q, opts: HYP.opts, state: run.hyp, own: true, ownPlaceholder: '예: 타면 그냥 재로 변하는 것 같아요', onPick: check }),
    after);
  check();
  ctx.fly('overview');
}

/* ================= 2. 저울 실험 ================= */
function stepScale(ctx) {
  const run = ctx.run; run.r ||= {};
  const st = ctx.state; st.i ??= 0;
  const api = ctx.scene.api;
  let alive = true;
  const nav = h('div', { class: 'parts', role: 'tablist', 'aria-label': '실험 순서' });
  const fig = scaleFigure();
  const body = h('div', { class: 'part' });
  const done = (i) => !!run.r[ROUNDS[i].id]?.seen && (!ROUNDS[i].open || run.r[ROUNDS[i].id].opened);
  const gate = () => ctx.ready(ROUNDS.every((_, i) => done(i)), '저울 실험 네 가지를 차례로 해 보세요');
  const mirror = (t) => api.setTilt(0.12 * t);   // 뒤쪽 3D 저울도 같이 기울인다

  const paintNav = () => {
    nav.innerHTML = '';
    ROUNDS.forEach((r, i) => nav.appendChild(h('button', {
      type: 'button', role: 'tab', 'aria-selected': st.i === i, class: (st.i === i ? 'on' : '') + (done(i) ? ' done' : ''),
      disabled: i > 0 && !done(i - 1), onclick: () => open(i),
    }, h('i', {}, done(i) ? '✓' : String(i + 1)), r.name)));
  };

  const open = (i) => {
    st.i = i; const R = ROUNDS[i]; const rs = (run.r[R.id] ||= {});
    body.innerHTML = '';
    // 저울 처음 모습: 결과를 본 적이 있으면 결과 상태로, 아니면 태우기 전으로
    const showEnd = rs.seen;
    const endTilt = R.open && rs.opened ? TILT.up : TILT[R.result];
    fig.api.drawLoad({ obj: R.obj, burnt: showEnd, jar: R.jar, lid: R.open && rs.opened ? 'open' : 'closed' });
    fig.api.effect(''); fig.api.set(showEnd ? endTilt : 0); mirror(showEnd ? endTilt : 0);
    const btns = h('div', { class: 'row' }), res = h('div', { class: 'stack' });
    const paintBtns = () => {
      btns.innerHTML = '';
      btns.append(h('button', { class: 'btn primary', disabled: !rs.pick || st.busy, onclick: burn }, rs.seen ? '다시 태워 보기' : '불 붙이기'));
    };
    const paintRes = () => {
      res.innerHTML = '';
      if (!rs.seen) return;
      res.append(insight(R.got), duckSay(R.say, R.result === 'up' ? 'wow' : R.open ? 'think' : ''));
      if (R.open) {
        if (!rs.opened) res.append(h('button', { class: 'btn primary', disabled: st.busy, onclick: openLid }, '뚜껑 열기'));
        else res.append(insight(R.gotOpen), duckSay(R.sayOpen, 'wow'));
      }
      if (!R.open || rs.opened) {
        res.append(react({ state: rs, key: 'react' }));
        if (i < ROUNDS.length - 1) res.append(h('button', { class: 'btn primary', onclick: () => open(i + 1) }, `다음: ${ROUNDS[i + 1].name}`));
        else res.append(h('div', { class: 'cause' }, h('b', {}, '네 번을 모아 보면'), h('p', {}, LEARNED)));
      }
    };
    const showFig = () => figBox.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });   // 불 붙일 때 저울이 보이게
    const burn = async () => {
      st.busy = true; rs.opened = false; paintBtns(); res.innerHTML = ''; showFig();
      fig.api.drawLoad({ obj: R.obj, burnt: false, jar: R.jar }); fig.api.set(0); mirror(0);
      fig.api.effect(R.obj === 'paper' ? 'flame' : 'sparks');
      await sleep(1800); if (!alive) return;
      fig.api.drawLoad({ obj: R.obj, burnt: true, jar: R.jar });
      fig.api.effect(R.obj === 'paper' && !R.jar ? 'smoke' : '');
      fig.api.go(TILT[R.result]); mirror(TILT[R.result]);
      await sleep(1400); if (!alive) return;
      fig.api.effect('');
      st.busy = false; rs.seen = true; paintBtns(); paintRes(); paintNav(); gate();
    };
    const openLid = async () => {
      st.busy = true; paintRes(); showFig();
      fig.api.drawLoad({ obj: R.obj, burnt: true, jar: true, lid: 'open' }); fig.api.effect('air');
      await sleep(700); if (!alive) return;
      fig.api.go(TILT.up); mirror(TILT.up);
      await sleep(1500); if (!alive) return;
      fig.api.effect(''); st.busy = false; rs.opened = true; paintRes(); paintNav(); gate();
    };
    body.append(
      why(R.why),
      predict({ q: R.q, opts: WEIGHT_OPTS, state: rs, onPick: paintBtns }),
      btns, res);
    paintBtns(); paintRes(); paintNav(); gate();
    ctx.el.scrollTop = 0;
  };

  st.busy = false;
  const figBox = h('div', { class: 'fig scale-fig' }, fig);
  ctx.el.append(nav, figBox, body);
  open(st.i);
  ctx.fly('balance');
  return () => { alive = false; st.busy = false; };
}

/* ================= 3. 정리와 기록 ================= */
function stepRecord(ctx) {
  const run = ctx.run; ctx.scene.api.setTilt(0);
  const hyp = pickText(HYP.opts, run.hyp) || '(적지 않음)';
  run.cardId ||= `lavoisier-${Date.now().toString(36)}`;
  const makeCard = () => ({
    id: run.cardId, caseId: 'lavoisier', caseNo: '01', caseTitle: '연소의 저울', time: run.cardTime ||= Date.now(),
    guess: `${hyp} (쇠를 태우면: ${pickText(WEIGHT_OPTS, run.r?.wool) || '고르지 않음'})`,
    observed: ROUNDS.map((R) => `${R.name}: ${WORD[R.result]}${R.open ? ', 뚜껑을 열자 무거워졌다' : ''}`),
    learned: LEARNED, actual: ACTUAL,
    wonder: run.card?.wonder || '', feeling: run.card?.feeling || '',
    moment: MOMENTS.find((m) => m.id === run.card?.moment) || null,
  });
  const rows = ROUNDS.map((R) => {
    const mine = run.r?.[R.id]?.pick;
    return h('div', { class: 'cmp-row' },
      h('div', { class: 'topic' }, R.topic),
      h('div', { class: 'mine' }, h('small', {}, '내 예상'), pickText(WEIGHT_OPTS, { pick: mine }) || '(고르지 않음)'),
      h('div', { class: 'real' }, h('small', {}, '저울은'), SAID[R.result] + (R.open ? ' 열자 무거워졌어요.' : '')),
      mine ? h('span', { class: 'mark ' + (mine === R.result ? 'same' : 'diff') }, mine === R.result ? '같았어요' : '달랐어요') : null);
  });
  ctx.el.append(h('div', { class: 'stack' },
    why('내 예상과 저울이 보여 준 것을 나란히 놓고, 그 "공기 속 무언가"의 정체를 알아봐요.'),
    h('div', { class: 'compare' },
      h('div', { class: 'cmp-row' }, h('div', { class: 'topic' }, '불에 타면?'),
        h('div', { class: 'mine' }, h('small', {}, '내 생각'), hyp),
        h('div', { class: 'real' }, h('small', {}, '실제로는'), '공기 속 무언가가 달라붙어요.'),
        run.hyp?.pick && run.hyp.pick !== 'own' ? h('span', { class: 'mark ' + (run.hyp.pick === 'in' ? 'same' : 'diff') }, run.hyp.pick === 'in' ? '같았어요' : '달랐어요') : null),
      ...rows),
    duckSay('그 "공기 속 무언가"에 라부아지에는 산소라는 이름을 붙였어요. 숨 쉴 때 들이마시는 바로 그 산소예요!', 'wow'),
    h('div', { class: 'cause' }, h('b', {}, '진짜 원인'), h('p', {}, ACTUAL)),
    h('h3', { class: 'sec' }, '실제로 일어난 일'),
    h('ul', { class: 'timeline' }, ...[
      ['1772', '라부아지에가 인과 황을 태우면 오히려 무거워진다는 걸 확인하고, 이 생각을 봉인한 쪽지로 과학 아카데미에 맡겨요.'],
      ['1774', '주석을 뚜껑 닫은 그릇에 넣고 달궈요. 닫혀 있을 땐 무게가 그대로였고, 열자 공기가 들어가며 무거워졌어요. 우리가 해 본 3번 실험이에요.'],
      ['1774', '영국의 프리스틀리가 붉은 수은 재를 달궈, 촛불을 아주 밝게 태우는 기체를 얻어요. 그는 이걸 여전히 플로지스톤으로 설명했어요.'],
      ['1777 무렵', '라부아지에가 그 기체를 산소라고 부르고, "불에 탄다는 건 산소와 붙는 것"이라고 설명해요.'],
      ['1789', '『화학 원론』에서 "반응 전과 후의 무게는 같다"를 화학의 기본 원칙으로 삼아요. 이걸 질량 보존이라고 해요.'],
    ].map(([y, t]) => h('li', {}, h('b', {}, y), t))),
    cardEditor({
      run, makeCard, moments: MOMENTS,
      examples: { feeling: '예: 쇠가 타서 무거워질 줄은 몰랐다', wonder: '예: 녹이 스는 것도 산소랑 붙는 걸까?' },
      onSave: () => store.saveCase('lavoisier', { done: true }),
      exit: () => ctx.exit(), restart: () => ctx.restart(),
    })));
  ctx.fly('overview');
}

export default {
  id: 'lavoisier', no: '01', year: '1774', title: '연소의 저울',
  blurb: '종이는 타면 가벼워지는데, 쇠는 타면 무거워진다. 불에 타면 무게는 어디로 가는 걸까?',
  tags: [{ label: '화학', on: true }, { label: '저울 하나', on: true }, { label: '약 8분', on: false }],
  accent: '#d3a355',
  notebook: false,
  viewButtons: [{ id: 'overview', label: '실험실' }, { id: 'balance', label: '저울' }],
  createScene(e) {
    const c = createLavoisierScene(e);
    c.attachLabels = () => {};   // 레토르트·수은 조 같은 옛 장치 이름표는 이 사건에서 쓰지 않는다
    return c;
  },
  steps: [
    { id: 'puzzle', label: '수수께끼', title: '쪽지가 한 장 왔어요', sub: '1774년 파리, 라부아지에의 실험실', gate: '내 생각을 하나 골라 주세요', view: 'overview', next: '저울로 확인하기', mount: stepPuzzle },
    { id: 'scale', label: '저울 실험', title: '저울 위에서 태워 보기', sub: '네 가지를 차례로 올려 봐요', gate: '저울 실험 네 가지를 해 보세요', next: '정리하고 기록하기', mount: stepScale },
    { id: 'record', label: '정리와 기록', title: '정리와 기록', sub: '내 예상과 저울을 나란히', view: 'overview', mount: stepRecord },
  ],
};
