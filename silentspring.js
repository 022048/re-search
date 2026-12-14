// 사건 03 · 침묵의 봄 (클리어 호수 1949–1959, 레이철 카슨 『침묵의 봄』에 소개된 사례)
// 진행: 의뢰 → 현장 → 내 가설 → 실험(기름 한 방울 · 먹이사슬 · 6년 뒤 호수) → 비교와 기록
// 점수·정답 판정 없음. 고른 예상은 기록만 하고, 마지막에 실제와 나란히 놓는다.
import { h } from '../ui.js';
import * as S from '../sim/silentspring.js';
import { why, letter, predict, pickText, react, insight, duckSay } from '../lab.js';
import { cardEl, copyCard, saveCardImage, openDrawer, FIELDS } from '../drawer.js';
import { store } from '../store.js';
import { createLakeScene } from '../scenes/lake.js';

const NS = 'http://www.w3.org/2000/svg';
const RICE_G = 0.02;                                   // 쌀 한 톨 ≈ 0.02 g → 물 1톤에 0.02 g = 0.02 ppm
const CHAIN = S.chain(S.COMPOUNDS.ddd, S.WATER_PPM);   // 물 → 플랑크톤 → 작은 물고기 → 큰 물고기 → 논병아리
const TIMES = (ppm) => ppm / S.WATER_PPM;              // 물보다 몇 배
const bigNum = (x) => (x >= 10000 ? `${Math.round(x / 10000)}만` : x >= 100 ? Math.round(x / 10) * 10 : Math.round(x)).toLocaleString('ko-KR');
const BIRD_TIMES = bigNum(TIMES(CHAIN[4].ppm));                       // 예: "11만"
const BIRD_RICE = Math.round((CHAIN[4].ppm / 1000) / RICE_G);         // 새 지방 1 kg 안의 쌀 톨 수

/* ---------- 이 사건에서 고르는 것들 (문구는 여기서 고치면 된다) ---------- */
const HYP = {
  q: '약을 뿌리고 몇 해가 지나면, 호수의 논병아리는 어떻게 될까?',
  opts: [
    { v: 'fine', label: '괜찮을 거예요. 약이 아주 조금이니까요.' },
    { v: 'food', label: '조금 줄 거예요. 먹이 벌레가 줄어드니까요.' },
    { v: 'many', label: '많이 줄 거예요. 약이 새한테 해로우니까요.' },
  ],
};
const P1 = { q: '병을 흔들고 나면 빨간 점(약)은 어디로 갈까?', opts: [{ v: 'water', label: '물 쪽으로 가요' }, { v: 'oil', label: '기름 쪽으로 가요' }, { v: 'half', label: '반반 나뉘어요' }] };
const P2 = { q: '물 → 플랑크톤 → 물고기 → 새로 올라가면 약은?', opts: [{ v: 'down', label: '점점 옅어져요' }, { v: 'same', label: '거의 그대로예요' }, { v: 'up', label: '점점 진해져요' }] };
const DRUGS = [
  { id: 'ddd', name: 'DDD', tag: '1949년에 실제로 쓴 약', desc: '한 번 뿌리면 오래가요. 기름에 아주 잘 녹아요.', how: '해마다 1번' },
  { id: 'mid', name: '약제 B', tag: '가상의 약', desc: '몇 달 지나면 반쯤 사라져요. 기름에 꽤 녹아요.', how: '해마다 2번' },
  { id: 'fast', name: '약제 C', tag: '가상의 약', desc: '며칠이면 거의 사라져요. 기름에 잘 안 녹아요.', how: '해마다 4번' },
];
const MOMENTS = [
  { id: 'oil', label: '약이 기름 쪽으로 몰려갈 때', field: 'chem' },
  { id: 'chain', label: '먹이사슬 막대가 쑥쑥 자랄 때', field: 'bio' },
  { id: 'years', label: '6년 뒤 호수에서 새가 줄어들 때', field: 'env' },
  { id: 'choose', label: '어떤 약을 쓸지 골라 볼 때', field: 'eng' },
  { id: 'history', label: '실제 역사와 책 이야기를 읽을 때', field: 'soc' },
];
const LEARNED = '아주 적은 양이라도, 기름에 녹고 잘 안 사라지는 물질은 먹이사슬을 따라 올라가며 쌓인다.';
const ACTUAL = '약이 독해서라기보다, 지방에 녹고 오래 남는 DDD가 플랑크톤 → 물고기 → 새로 옮겨 가며 새의 지방에 쌓였다. 당시에는 물속 농도만 보고 안전하다고 판단했다.';

/* ================= 1. 의뢰 ================= */
function stepLetter(ctx) {
  const api = ctx.scene.api; api.setSpray(false); api.setGrebes(1); api.setGnats(1); api.highlight(-1); api.showClues(false);
  ctx.el.append(
    letter({
      to: '연구원님께,',
      lines: [
        '저는 클리어 호숫가에서 작은 여관을 합니다. 여름만 되면 각다귀가 구름처럼 몰려와요. 물지는 않는데 창문과 등불에 새까맣게 붙고 밥상에도 떨어집니다. 손님들이 하룻밤만 자고 떠나 버려요.',
        '군청에서 호수에 약을 뿌린다고 합니다. 아주 조금만 넣는다니 괜찮겠지요? 그래도 여기 사는 물새들이 마음에 걸려서 편지를 씁니다. 한번 와서 봐 주시겠어요?',
      ],
      from: '1949년 여름, 호숫가 여관 주인 드림',
      note: '실제 편지가 아니라, 당시 상황을 바탕으로 꾸민 편지예요.',
    }),
    duckSay('각다귀는 모기랑 닮은 작은 벌레예요. 물지는 않는데 엄청 많이 몰려다녀요. 이번에 알아볼 건 딱 하나! "약을 아주 조금 뿌리면, 호수의 새들은 괜찮을까?" 일단 호수부터 가 봐요.'));
  ctx.ready(true);
  ctx.fly('overview');
}

/* ================= 2. 현장 ================= */
const CLUES = [
  { id: 'lake', name: '호수와 각다귀 떼', view: 'overview', text: '수면 위 거뭇한 점들이 각다귀 떼예요. 애벌레는 호수 바닥 진흙에서 자라요. 그래서 약을 호수 물에 직접 푼대요.' },
  { id: 'boat', name: '살포선', view: 'boat', text: '약 DDD를 싣고 호수를 돌며 뿌리는 배예요. DDD는 유명한 살충제 DDT와 아주 닮은 약이에요. 물 1톤에 0.02 g, 쌀 한 톨 무게만큼만 섞이게 맞췄대요. 그 정도면 사람에게도 해가 없다고 여겼어요.' },
  { id: 'grebe', name: '논병아리', view: 'grebes', text: '호수에서 물고기를 잡아먹고 사는 물새예요. 이 호수에 둥지를 트는 쌍이 천 쌍이 넘었어요. (이 화면에선 오리 연구원 친구들이 논병아리 역을 맡았어요.)' },
];
function stepSite(ctx) {
  const st = ctx.state; st.found ||= {};
  const api = ctx.scene.api; api.setSpray(false); api.setGrebes(1); api.setGnats(1); api.highlight(-1); api.showClues(true);
  CLUES.forEach((c) => api.setClueFound(c.id, !!st.found[c.id]));
  const list = h('div', { class: 'clues' }), tail = h('div');
  const open = (id) => {
    const c = CLUES.find((x) => x.id === id); if (!c) return;
    st.found[id] = true; st.last = id; api.setClueFound(id, true); ctx.fly(c.view); paint();
  };
  const paint = () => {
    list.innerHTML = '';
    CLUES.forEach((c) => list.appendChild(h('div', { class: 'clue' + (st.found[c.id] ? ' found' : '') + (st.last === c.id ? ' last' : '') },
      h('button', { type: 'button', onclick: () => open(c.id) }, h('i', {}, st.found[c.id] ? '✓' : '?'), c.name),
      st.found[c.id] ? h('p', {}, c.text) : null)));
    const n = CLUES.filter((c) => st.found[c.id]).length;
    tail.innerHTML = '';
    if (n === CLUES.length) {
      tail.append(duckSay('이제 궁금한 게 생겼죠? 쌀 한 톨만큼이라는데… 물고기를 먹고 사는 새들은 정말 괜찮을까요?', 'think'));
      ctx.ready(true);
    } else ctx.ready(false, `단서 ${CLUES.length - n}개를 더 눌러 보세요`);
  };
  api.onClue = open;
  ctx.el.append(
    why('편지만 읽어서는 감이 안 와요. 직접 보면 질문이 생겨요. 호수에서 눈에 띄는 세 곳을 눌러 보세요.'),
    duckSay('화면 속 "? 눌러 보기" 이름표나 아래 버튼을 누르면 돼요. 화면을 끌면 호수를 빙 둘러볼 수도 있어요.'),
    list, tail);
  paint();
  ctx.fly('overview');
  return () => { api.onClue = null; };
}

/* ================= 3. 내 가설 ================= */
function stepGuess(ctx) {
  const run = ctx.run; run.hyp ||= {};
  const api = ctx.scene.api; api.showClues(false); api.setGrebes(1); api.setGnats(1);
  const after = h('div');
  const check = () => {
    const ok = run.hyp.pick && (run.hyp.pick !== 'own' || (run.hyp.own || '').trim());
    after.innerHTML = '';
    if (ok) after.append(duckSay('좋아요, 적어 뒀어요! 맞든 틀리든 상관없어요. 이제 정말 그런지 실험으로 확인해 봐요.'));
    ctx.ready(!!ok, '예상을 하나 골라 주세요 (직접 써도 돼요)');
  };
  const reason = h('input', { type: 'text', class: 'line-input', maxlength: 80, placeholder: '왜 그렇게 생각했어요? (안 써도 돼요)', value: run.hyp.reason || '', 'aria-label': '그렇게 생각한 이유' });
  reason.addEventListener('input', () => { run.hyp.reason = reason.value; });
  ctx.el.append(
    why('실험 전에 내 생각을 적어 두면, 결과를 봤을 때 어디가 놀라운지 알 수 있어요.'),
    predict({ q: HYP.q, opts: HYP.opts, state: run.hyp, own: true, ownPlaceholder: '예: 새는 괜찮은데 물고기가 줄 것 같아요', onPick: check }),
    reason, after);
  check();
  ctx.fly('grebes');
}

/* ================= 4. 실험 ================= */
const PARTS = ['기름 한 방울', '먹이사슬 따라가기', '6년 뒤 호수'];

/** 물과 기름이 든 병. drug: 빨간 점(약), sugar: 하얀 점(설탕) */
function bottle() {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 240 230'); svg.setAttribute('class', 'bottle'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', '물과 기름이 든 병');
  svg.innerHTML = `
    <path d="M95 8 h50 v22 c0 8 30 14 30 40 v140 c0 10 -8 16 -16 16 h-78 c-8 0 -16 -6 -16 -16 v-140 c0 -26 30 -32 30 -40 z" fill="#f7fbff" stroke="#8aa0b2" stroke-width="3"/>
    <rect x="66" y="70" width="108" height="30" fill="#f6d36b" opacity=".85"/>
    <rect x="66" y="100" width="108" height="108" rx="4" fill="#a9d8ee" opacity=".8"/>
    <text x="182" y="90" class="lbl">기름</text><text x="182" y="160" class="lbl">물</text>
    <rect x="92" y="2" width="56" height="12" rx="3" fill="#c9a77a" stroke="#8a6a44" stroke-width="2"/>`;
  const dots = [];
  for (let i = 0; i < 40; i++) {
    const c = document.createElementNS(NS, 'circle');
    const x = 76 + ((i * 37) % 10) * 9.6, yW = 112 + ((i * 53) % 8) * 11.5, yO = 76 + ((i * 29) % 3) * 9;
    c.setAttribute('cx', x); c.setAttribute('cy', yW); c.setAttribute('r', 3.6);
    c.dataset.dy = yO - yW; svg.appendChild(c); dots.push(c);
  }
  svg.api = {
    /** kind: 'drug' | 'sugar', frac: 기름 쪽으로 가는 비율, anim: 흔드는 연출 */
    show(kind, frac, anim) {
      const nOil = Math.round(frac * dots.length);
      svg.classList.toggle('sugar', kind === 'sugar');
      dots.forEach((c, i) => { c.style.transition = 'none'; c.style.transform = ''; c.classList.add('in'); });
      if (!anim) { dots.forEach((c, i) => { if (i < nOil) c.style.transform = `translateY(${c.dataset.dy}px)`; }); return Promise.resolve(); }
      svg.classList.remove('shake'); void svg.getBoundingClientRect(); svg.classList.add('shake');
      return new Promise((res) => setTimeout(() => {
        dots.forEach((c, i) => { c.style.transition = `transform 1.1s ease-in-out ${(i % 8) * 0.06}s`; if (i < nOil) c.style.transform = `translateY(${c.dataset.dy}px)`; });
        setTimeout(res, 1500);
      }, 700));
    },
  };
  return svg;
}

function partOil(ctx, box, done) {
  const run = ctx.run; run.p1 ||= {};
  const st = ctx.state; st.oil ||= {};
  const fig = bottle(), res = h('div'), btns = h('div', { class: 'row' });
  const ddd = S.fracOil(S.COMPOUNDS.ddd.logKow), sugar = S.fracOil(-2);
  const paintBtns = () => {
    btns.innerHTML = '';
    btns.append(h('button', { class: 'btn primary', disabled: !run.p1.pick || st.oil.busy, onclick: shake }, st.oil.shook ? '한 번 더 흔들기' : '병 흔들기'));
    if (st.oil.shook) btns.append(h('button', { class: 'btn', disabled: st.oil.busy, onclick: shakeSugar }, '비교: 설탕 넣고 흔들기'));
  };
  const shake = async () => { st.oil.busy = true; paintBtns(); res.innerHTML = ''; ctx.scene.api.highlight(-1); await fig.api.show('drug', ddd, true); st.oil.busy = false; st.oil.shook = true; paintBtns(); paintRes(); };
  const shakeSugar = async () => { st.oil.busy = true; paintBtns(); await fig.api.show('sugar', sugar, true); st.oil.busy = false; st.oil.sugar = true; paintBtns(); paintRes(); };
  const paintRes = () => {
    res.innerHTML = '';
    if (!st.oil.shook) return;
    res.append(insight('기름에 녹는 물질은 몸의 지방에 모여요.'),
      duckSay(`빨간 점 40개 중 ${Math.round(ddd * 40)}개가 기름 쪽으로 갔어요! 그림보다 실제 기름층이 훨씬 얇은데도요. ${st.oil.sugar ? '설탕은 반대로 전부 물에 남았죠.' : '설탕이면 어떨지 비교해 볼래요?'}`, 'wow'),
      react({ state: run.p1, key: 'react' }));
    done(true);
  };
  box.append(
    why('새 몸에는 물(피)도 있고 기름(지방)도 있어요. 약이 어느 쪽에 숨는지 알면, 새 몸 어디에 남을지 짐작할 수 있어요.'),
    predict({ q: P1.q, opts: P1.opts, state: run.p1, onPick: paintBtns }),
    h('div', { class: 'fig' }, fig, h('p', { class: 'small-note' }, '빨간 점 하나가 약의 1/40이에요. 기름층은 잘 보이도록 두껍게 그렸어요.')),
    btns, res);
  if (st.oil.shook) fig.api.show(st.oil.sugar ? 'sugar' : 'drug', st.oil.sugar ? sugar : ddd, false);
  paintBtns(); paintRes();
  ctx.fly('under');
}

const LV_NOTE = [
  '호수 물. 쌀 한 톨 무게만큼 들어 있어요.',
  '물을 걸러 먹으며 몸에 약을 모아요.',
  '플랑크톤을 아주 많이 먹어요.',
  '작은 물고기를 많이 먹어요.',
  '물고기를 날마다 먹어요. 약은 지방에 숨어 잘 빠져나가지 않아요.',
];
const LV_VIEW = ['overview', 'under', 'under', 'under', 'grebes'];
function partChain(ctx, box, done) {
  const run = ctx.run; run.p2 ||= {};
  const st = ctx.state; st.lv ??= -1;
  const api = ctx.scene.api;
  const maxLog = Math.log10(TIMES(CHAIN[4].ppm));
  const bars = h('div', { class: 'chain' }), btn = h('div', { class: 'row' }), res = h('div');
  const row = (i, anim) => {
    const x = CHAIN[i], t = TIMES(x.ppm), w = i === 0 ? 3 : Math.max(3, (Math.log10(t) / maxLog) * 100);
    const fill = h('em', { style: { width: anim ? '0%' : w + '%' } });
    const el = h('div', { class: 'lv' + (i === 4 ? ' top' : '') },
      h('div', { class: 'nm' }, h('b', {}, x.name.replace(' (지방 조직)', '')), h('span', {}, i === 0 ? '기준' : `물보다 약 ${bigNum(t)}배`)),
      h('i', { class: 'track' }, fill),
      h('p', {}, LV_NOTE[i]));
    if (anim) requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = w + '%'; }));
    return el;
  };
  const paint = (anim) => {
    bars.innerHTML = '';
    for (let i = 0; i <= st.lv; i++) bars.appendChild(row(i, anim && i === st.lv));
    btn.innerHTML = '';
    if (st.lv < 4) btn.append(h('button', { class: 'btn primary', disabled: !run.p2.pick, onclick: up }, st.lv < 0 ? '호수 물부터 보기' : `한 칸 위로: ${CHAIN[st.lv + 1].name.replace(' (지방 조직)', '')}`));
    res.innerHTML = '';
    if (st.lv >= 4) {
      res.append(
        h('p', { class: 'small-note' }, '막대는 10배마다 같은 길이만큼 늘어나게 그렸어요. 그대로 그리면 물이 1 mm일 때 새 막대는 100 m가 넘어요.'),
        insight(`물 1톤에 쌀 한 톨이던 약이, 논병아리 지방 1 kg에서는 쌀 약 ${BIRD_RICE}톨만큼이 됐어요.`),
        duckSay(`먹고 먹히는 사이에 약이 빠져나가지 않고 차곡차곡 모인 거예요. 이걸 "생물농축"이라고 불러요. 물보다 약 ${BIRD_TIMES}배!`, 'wow'),
        react({ state: run.p2, key: 'react' }));
      done(true);
    }
  };
  const up = () => { st.lv++; api.highlight(st.lv); ctx.fly(LV_VIEW[st.lv]); paint(true); };
  box.append(
    why('논병아리는 약을 직접 마시지 않아요. 물고기를 먹죠. 약이 먹이를 따라 새까지 가는지 한 칸씩 따라가 봐요.'),
    predict({ q: P2.q, opts: P2.opts, state: run.p2, onPick: () => paint(false) }),
    bars, btn, res);
  if (st.lv >= 0) api.highlight(st.lv);
  paint(false);
  ctx.fly(st.lv >= 0 ? LV_VIEW[st.lv] : 'under');
}

/** 새 아이콘 20개 (한 마리 = 50쌍) */
const birdIcon = '<svg viewBox="0 0 24 18" aria-hidden="true"><path d="M3 11c0-4 4-6 8-6 5 0 9 3 9 7 0 3-4 5-9 5-5 0-8-2-8-6z" fill="#ffd54f" stroke="#4a3320" stroke-width="1.4"/><circle cx="7" cy="5.5" r="3.6" fill="#ffd54f" stroke="#4a3320" stroke-width="1.4"/><path d="M3.6 5.8 0.8 6.6 3.4 7.6z" fill="#ff9f43" stroke="#4a3320" stroke-width="1"/><circle cx="6.3" cy="4.9" r=".8" fill="#2b1d12"/></svg>';
function partYears(ctx, box, done) {
  const run = ctx.run; run.p3 ||= {}; run.trials ||= {};
  const st = ctx.state; const api = ctx.scene.api;
  let timer = null;
  const stop = () => { clearTimeout(timer); timer = null; };
  const yearEl = h('div', { class: 'yr' }), birds = h('div', { class: 'birds' }), gnatBar = h('em'), bodyBar = h('em');
  const gnatTxt = h('small'), birdTxt = h('small'), bodyTxt = h('small');
  for (let i = 0; i < 20; i++) birds.appendChild(h('span', { html: birdIcon }));
  const board = h('div', { class: 'years' }, yearEl,
    h('div', { class: 'meter' }, h('b', {}, '논병아리'), birds, birdTxt),
    h('div', { class: 'meter' }, h('b', {}, '각다귀'), h('i', { class: 'track gnat' }, gnatBar), gnatTxt),
    h('div', { class: 'meter' }, h('b', {}, '새 몸속 약'), h('i', { class: 'track body' }, bodyBar), bodyTxt));
  const show = (label, pairs, gnat, ppm) => {
    yearEl.textContent = label;
    const n = Math.round((pairs / S.GREBE_PAIRS0) * 20);
    [...birds.children].forEach((b, i) => b.classList.toggle('gone', i >= n));
    birdTxt.textContent = `${Math.round(pairs).toLocaleString('ko-KR')}쌍`;
    gnatBar.style.width = gnat * 100 + '%'; gnatTxt.textContent = gnat >= 0.99 ? '처음 그대로' : `처음의 ${Math.round(gnat * 100)}%`;
    const b = ppm <= 0.05 ? 0 : Math.min(1, Math.log10(ppm / 0.05) / Math.log10(5000 / 0.05));
    bodyBar.style.width = Math.max(b * 100, 0) + '%'; bodyTxt.textContent = ppm <= 0.05 ? '거의 없음' : ppm < 100 ? '조금 쌓임' : '많이 쌓임';
    api.setGrebes(pairs / S.GREBE_PAIRS0); api.setGnats(gnat);
  };
  const pickBox = h('div', { class: 'drugs', role: 'radiogroup', 'aria-label': '약 고르기' });
  const btns = h('div', { class: 'row' }), res = h('div');
  const paintPick = () => {
    pickBox.innerHTML = '';
    DRUGS.forEach((d) => pickBox.appendChild(h('button', {
      type: 'button', class: 'drug' + (run.p3.pick === d.id ? ' on' : '') + (run.trials[d.id] ? ' tried' : ''), 'aria-pressed': run.p3.pick === d.id, disabled: !!timer,
      onclick: () => { run.p3.pick = d.id; paintPick(); paintBtns(); },
    }, h('b', {}, d.name), h('span', { class: 'tg' }, d.tag), h('span', {}, d.desc), h('span', { class: 'how' }, `뿌리는 횟수: ${d.how}`), run.trials[d.id] ? h('span', { class: 'done' }, '해 봤어요') : null)));
  };
  const paintBtns = () => {
    btns.innerHTML = '';
    btns.append(h('button', { class: 'btn primary', disabled: !run.p3.pick || !!timer, onclick: play }, timer ? '돌아가는 중…' : run.trials[run.p3.pick] ? '이 약으로 다시 돌려 보기' : '6년 돌려 보기'));
  };
  const SAY = {
    ddd: (p) => `천 쌍이 넘던 논병아리가 ${p}쌍만 남았어요. 각다귀는 확 줄었는데… 새 몸에 약이 잔뜩 쌓였어요. 다른 약이면 어떨까요?`,
    mid: () => '새는 대부분 버텼고 각다귀도 줄었어요. 그런데 새 몸에 약이 조금씩 쌓이긴 했어요. 오래 뿌리면 어떻게 될지는 더 지켜봐야겠죠.',
    fast: () => '새도 지키고 각다귀도 줄었어요! 대신 여름마다 네 번이나 뿌려야 했죠. 공짜는 없네요.',
  };
  const paintRes = () => {
    res.innerHTML = '';
    const id = run.p3.last; if (!id || timer) return;
    const r = run.trials[id];
    res.append(duckSay(SAY[id](r.pairs), id === 'ddd' ? 'wow' : ''));
    const left = DRUGS.filter((d) => !run.trials[d.id]);
    if (left.length) res.append(h('p', { class: 'small-note' }, `아직 안 해 본 약: ${left.map((d) => d.name).join(', ')}. 위에서 골라 다시 돌려 볼 수 있어요.`));
    res.append(react({ state: run.p3, key: 'react' }));
    done(true);
  };
  const play = () => {
    const id = run.p3.pick, ys = S.timelapse(id);
    api.setSpray(true); ctx.fly('overview');
    show('살포 전 · 1948년', S.GREBE_PAIRS0, 1, 0);
    let i = 0;
    const tick = () => {
      if (i >= ys.length) {
        timer = null; api.setSpray(false);
        const L = ys.at(-1);
        run.trials[id] = { pairs: L.pairs, gnat: L.gnat, ppm: L.grebePpm };
        run.p3.last = id; paintPick(); paintBtns(); paintRes();
        return;
      }
      const y = ys[i]; show(`${1949 + i}년 · ${i + 1}년째`, y.pairs, y.gnat, y.grebePpm); i++;
      timer = setTimeout(tick, 1000);
    };
    timer = setTimeout(tick, 700);
    paintPick(); paintBtns(); res.innerHTML = '';
  };
  box.append(
    why('주민은 각다귀를 줄이고 싶고, 우리는 새도 지키고 싶어요. 어떤 약을 고르느냐에 따라 6년 뒤 호수가 어떻게 달라지는지 봐요.'),
    h('div', { class: 'predict' }, h('div', { class: 'q' }, h('span', { class: 'tag' }, '내 예상'), '각다귀도 줄이고 새도 지킬 것 같은 약을 하나 골라 보세요.'), pickBox,
      h('p', { class: 'small-note' }, '약제 B와 C는 비교하려고 만든 가상의 약이에요. 실제로는 1949, 1954, 1957년에 세 번 뿌렸지만, 여기서는 해마다 같은 방식으로 뿌렸다고 가정했어요.')),
    btns, board, res);
  const last = run.p3.last && run.trials[run.p3.last];
  if (last) show('6년 뒤 · 1954년', last.pairs, last.gnat, last.ppm); else show('살포 전 · 1948년', S.GREBE_PAIRS0, 1, 0);
  paintPick(); paintBtns(); paintRes();
  ctx.fly('overview');
  return stop;
}

function stepLab(ctx) {
  const st = ctx.state; st.part ??= 0; st.doneParts ||= {};
  const api = ctx.scene.api; api.showClues(false);
  const nav = h('div', { class: 'parts', role: 'tablist', 'aria-label': '실험 순서' }), box = h('div', { class: 'part' }), foot = h('div', { class: 'row part-foot' });
  let cleanup = null;
  const gate = () => ctx.ready(!!st.doneParts[2], '실험 세 개를 차례로 해 보세요');
  const paintNav = () => {
    nav.innerHTML = '';
    PARTS.forEach((p, i) => nav.appendChild(h('button', {
      type: 'button', role: 'tab', 'aria-selected': st.part === i, class: (st.part === i ? 'on' : '') + (st.doneParts[i] ? ' done' : ''),
      disabled: i > 0 && !st.doneParts[i - 1], onclick: () => openPart(i),
    }, h('i', {}, st.doneParts[i] ? '✓' : String(i + 1)), p)));
  };
  const paintFoot = () => {
    foot.innerHTML = '';
    if (st.part < 2 && st.doneParts[st.part]) foot.append(h('button', { class: 'btn primary', onclick: () => openPart(st.part + 1) }, `다음 실험: ${PARTS[st.part + 1]}`));
  };
  const done = (i) => (v) => { if (v) st.doneParts[i] = true; paintNav(); paintFoot(); gate(); };
  const openPart = (i) => {
    cleanup?.(); cleanup = null;
    st.part = i; box.innerHTML = ''; ctx.el.scrollTop = 0;
    api.highlight(-1); api.setSpray(false);
    if (i < 2) { api.setGrebes(1); api.setGnats(1); }
    cleanup = [partOil, partChain, partYears][i](ctx, box, done(i)) || null;
    paintNav(); paintFoot(); gate();
  };
  ctx.el.append(nav, box, foot);
  openPart(st.part);
  return () => { cleanup?.(); api.highlight(-1); api.setSpray(false); };
}

/* ================= 5. 비교와 기록 ================= */
function compareRow(topic, mine, real, same) {
  return h('div', { class: 'cmp-row' },
    h('div', { class: 'topic' }, topic),
    h('div', { class: 'mine' }, h('small', {}, '내 예상'), mine || '(고르지 않음)'),
    h('div', { class: 'real' }, h('small', {}, '실제로는'), real),
    same == null ? null : h('span', { class: 'mark ' + (same ? 'same' : 'diff') }, same ? '같았어요' : '달랐어요'));
}

function stepRecord(ctx) {
  const run = ctx.run; const api = ctx.scene.api; api.highlight(-1); api.setSpray(false); api.showClues(false);
  const hyp = pickText(HYP.opts, run.hyp) || '(적지 않음)';
  const tried = DRUGS.filter((d) => run.trials?.[d.id]);
  // 카드: 이 단계에 들어오면 자동으로 만들어 서랍에 넣고, 아래 칸을 채우면 바로 고쳐 저장한다
  run.cardId ||= `silentspring-${Date.now().toString(36)}`;
  run.card ||= {};
  const card = () => ({
    id: run.cardId, caseId: 'silentspring', caseNo: '03', caseTitle: '침묵의 봄', time: run.cardTime ||= Date.now(),
    guess: hyp + (run.hyp?.reason ? ` (이유: ${run.hyp.reason})` : ''),
    observed: [
      '병을 흔들자 약은 거의 전부 기름 쪽으로 갔다',
      `먹이사슬을 오를수록 진해져, 새 지방에서는 물보다 약 ${BIRD_TIMES}배`,
      ...tried.map((d) => `6년 뒤(${d.name}): 논병아리 ${run.trials[d.id].pairs.toLocaleString('ko-KR')}쌍, 각다귀 처음의 ${Math.round(run.trials[d.id].gnat * 100)}%`),
    ],
    learned: LEARNED, actual: ACTUAL,
    wonder: run.card.wonder || '', feeling: run.card.feeling || '',
    moment: MOMENTS.find((m) => m.id === run.card.moment) || null,
  });
  const save = () => { store.putCard(card()); store.saveCase('silentspring', { done: true }); };
  const preview = h('div', { class: 'card-preview' });
  const repaint = () => { save(); preview.innerHTML = ''; preview.append(cardEl(card())); };

  const sameHyp = run.hyp?.pick === 'own' ? null : run.hyp?.pick === 'many';
  const wrap = h('div', { class: 'stack' },
    why('마지막 실험이에요. 내 예상과 실제가 어디서 갈렸는지 나란히 놓고 봐요.'),
    h('div', { class: 'compare' },
      compareRow('논병아리는?', hyp, '천 쌍이 넘던 번식쌍이 1950년대 말 수십 쌍으로 줄었어요.', sameHyp),
      compareRow('약은 어디로?', pickText(P1.opts, run.p1), '거의 전부 기름(지방) 쪽으로.', run.p1?.pick ? run.p1.pick === 'oil' : null),
      compareRow('먹이사슬을 오르면?', pickText(P2.opts, run.p2), `점점 진해져서 새에서는 물보다 약 ${BIRD_TIMES}배.`, run.p2?.pick ? run.p2.pick === 'up' : null)),
    duckSay('"달랐어요"가 많아도 괜찮아요. 1949년의 어른들도 똑같이 예상했거든요. 다른 점은, 우리는 이제 이유를 안다는 거예요.'),
    h('div', { class: 'cause' }, h('b', {}, '진짜 원인'), h('p', {}, ACTUAL)),
    h('h3', { class: 'sec' }, '실제로 일어난 일'),
    h('ul', { class: 'timeline' }, ...[
      ['1949', '클리어 호수에 DDD를 처음 뿌려요. 각다귀가 크게 줄어요.'],
      ['1954 · 1957', '각다귀가 다시 늘어 두 번 더 뿌려요. 그 사이 죽은 논병아리가 발견돼요.'],
      ['1950년대 말', '천 쌍이 넘던 번식쌍이 수십 쌍으로 줄어요. 새의 지방에서 물의 수만 배 농도가 나와요. 이후 이 약은 더 쓰지 않아요.'],
      ['1962', '레이철 카슨이 『침묵의 봄』에서 이 호수 이야기를 소개하며, 눈에 안 보일 만큼 적은 약도 생명의 사슬을 따라 쌓일 수 있다고 알려요.'],
      ['1972', '미국에서 DDT 사용이 금지돼요. 그 뒤로 물새들이 조금씩 돌아와요.'],
    ].map(([y, t]) => h('li', {}, h('b', {}, y), t))));

  const inp = (key, ph, label) => { const i = h('input', { type: 'text', class: 'line-input', maxlength: 90, placeholder: ph, value: run.card[key] || '', 'aria-label': label }); i.addEventListener('input', () => { run.card[key] = i.value; repaint(); }); return h('label', { class: 'field-line' }, h('span', {}, label), i); };
  const moments = h('div', { class: 'pick-list moments' });
  const paintMoments = () => {
    moments.innerHTML = '';
    MOMENTS.forEach((m) => moments.appendChild(h('button', {
      type: 'button', class: 'pick sm' + (run.card.moment === m.id ? ' on' : ''), 'aria-pressed': run.card.moment === m.id, style: { '--f': FIELDS[m.field].color },
      onclick: () => { run.card.moment = m.id; paintMoments(); repaint(); },
    }, m.label, h('span', { class: 'ftag' }, FIELDS[m.field].label))));
  };
  paintMoments();
  const c = () => card();
  wrap.append(
    h('h3', { class: 'sec' }, '내 연구기록 카드'),
    h('p', { class: 'small-note' }, '카드는 벌써 "내 서랍"에 들어갔어요. 아래 칸을 채우면 바로 고쳐져요.'),
    inp('feeling', '예: 쌀 한 톨이 새 몸에서 그렇게 커질 줄 몰랐다', '한 줄 소감'),
    inp('wonder', '예: 사람 몸에도 이렇게 쌓일까?', '더 궁금한 것'),
    h('div', { class: 'field-line' }, h('span', {}, '가장 흥미로웠던 순간'), moments),
    preview,
    h('div', { class: 'row' },
      h('button', { class: 'btn', onclick: () => copyCard(c()) }, '글 복사'),
      h('button', { class: 'btn', onclick: () => saveCardImage(c()) }, '이미지로 저장'),
      h('button', { class: 'btn', onclick: () => openDrawer() }, '내 서랍 보기')),
    h('div', { class: 'row end-row' },
      h('button', { class: 'btn primary', onclick: () => ctx.exit() }, '사건 목록으로'),
      h('button', { class: 'btn ghost', onclick: () => ctx.restart() }, '처음부터 다시 해 보기')));
  ctx.el.appendChild(wrap);
  repaint();
  ctx.fly('overview');
}

export default {
  id: 'silentspring', no: '03', year: '1949–1959', title: '침묵의 봄',
  blurb: '각다귀를 없애려고 호수에 쌀 한 톨만큼의 약을 풀었다. 몇 해 뒤, 호수의 새들이 사라지기 시작했다.',
  tags: [{ label: '환경', on: true }, { label: '생명', on: true }, { label: '약 10분', on: false }],
  accent: '#8cc46a',
  notebook: false,
  viewButtons: [{ id: 'overview', label: '호수 전체' }, { id: 'boat', label: '살포선' }, { id: 'grebes', label: '논병아리' }, { id: 'under', label: '물속' }],
  createScene(e) { return createLakeScene(e); },
  steps: [
    { id: 'letter', label: '의뢰', title: '편지가 한 통 왔어요', sub: '1949년 여름, 캘리포니아 클리어 호수', view: 'overview', next: '호수로 가 보기', mount: stepLetter },
    { id: 'site', label: '현장', title: '호수 둘러보기', sub: '눈에 띄는 세 곳을 눌러 보세요', gate: '단서를 모두 눌러 보세요', view: 'overview', next: '내 가설 세우기', mount: stepSite },
    { id: 'guess', label: '내 가설', title: '내 가설', sub: '정답은 없어요. 지금 드는 생각이면 돼요', gate: '예상을 하나 골라 주세요', view: 'grebes', next: '실험하러 가기', mount: stepGuess },
    { id: 'lab', label: '실험', title: '확인해 보기', sub: '실험 두 개와 6년 뒤 호수', gate: '실험 세 개를 차례로 해 보세요', next: '내 예상과 비교하기', mount: stepLab },
    { id: 'record', label: '비교와 기록', title: '비교와 기록', sub: '내 예상과 실제를 나란히', view: 'overview', mount: stepRecord },
  ],
};
