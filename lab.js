// 새 진행 방식(의뢰 → 현장 → 내 가설 → 실험 → 비교와 기록)에서 사건들이 함께 쓰는 조각.
// 채점하지 않는다: 고른 것은 기록만 하고, 맞다·틀리다를 판정하지 않는다.
import { h } from './ui.js';
import { duckSay } from './mascot.js';

/** 활동 맨 위에 두는 "왜 하나요?" 한두 줄 */
export function why(text) {
  return h('div', { class: 'why' }, h('b', {}, '왜 하나요? '), text);
}

/** 손으로 쓴 편지 (의뢰 단계) */
export function letter({ to, lines, from, note }) {
  return h('div', { class: 'letter' },
    h('p', { class: 'to' }, to),
    ...lines.map((l) => h('p', {}, l)),
    h('p', { class: 'from' }, from),
    note ? h('p', { class: 'note' }, note) : null);
}

/**
 * 내 예상 고르기. 정답이 없으므로 고른 뒤에도 언제든 바꿀 수 있다.
 * state: 저장할 객체(state.pick, state.own), opts: [{v, label}], own: '직접 쓰기' 칸을 둘지
 * onPick(state): 고를 때마다 불린다
 */
export function predict({ q, opts, state, own = false, ownPlaceholder = '내 생각을 한 줄로', onPick }) {
  const box = h('div', { class: 'predict' });
  const paint = () => {
    box.innerHTML = '';
    box.append(h('div', { class: 'q' }, h('span', { class: 'tag' }, '내 예상'), q));
    const list = h('div', { class: 'pick-list' });
    const all = own ? [...opts, { v: 'own', label: '내 생각 직접 쓰기' }] : opts;
    all.forEach((o) => list.appendChild(h('button', {
      type: 'button', class: 'pick' + (state.pick === o.v ? ' on' : ''), 'aria-pressed': state.pick === o.v,
      onclick: () => { state.pick = o.v; paint(); onPick?.(state); if (o.v === 'own') box.querySelector('input')?.focus(); },
    }, o.label)));
    box.append(list);
    if (own && state.pick === 'own') {
      const inp = h('input', { type: 'text', class: 'line-input', placeholder: ownPlaceholder, maxlength: 80, value: state.own || '', 'aria-label': '내 생각' });
      inp.addEventListener('input', () => { state.own = inp.value; onPick?.(state); });
      box.append(inp);
    }
    box.append(h('p', { class: 'small-note' }, '정답을 맞히는 게 아니에요. 지금 드는 생각을 고르면 돼요.'));
  };
  paint();
  return box;
}

/** 고른 예상을 사람이 읽는 문장으로 */
export function pickText(opts, state) {
  if (!state?.pick) return '';
  if (state.pick === 'own') return (state.own || '').trim();
  return opts.find((o) => o.v === state.pick)?.label || '';
}

const REACT = [
  { v: 'same', label: '예상대로였어요', say: '오, 감이 좋은데요! 이제 왜 그런지까지 봤으니 한 걸음 더 나간 거예요.' },
  { v: 'diff', label: '예상과 달랐어요', say: '그게 제일 좋은 순간이에요. 예상이 빗나간 자리에서 새로운 걸 배우거든요.', mood: 'wow' },
  { v: 'unsure', label: '아직 잘 모르겠어요', say: '괜찮아요. 다음 걸 보면 조금 더 선명해질 거예요.', mood: 'think' },
];
/** 결과를 본 뒤 "예상과 같았나요?" — 판정이 아니라 내 느낌을 고른다 */
export function react({ state, key, onPick }) {
  const box = h('div', { class: 'react' });
  const paint = () => {
    box.innerHTML = '';
    box.append(h('div', { class: 'q' }, '예상과 같았나요?'));
    const row = h('div', { class: 'pick-row' });
    REACT.forEach((r) => row.appendChild(h('button', {
      type: 'button', class: 'pick sm' + (state[key] === r.v ? ' on' : ''), 'aria-pressed': state[key] === r.v,
      onclick: () => { state[key] = r.v; paint(); onPick?.(r.v); },
    }, r.label)));
    box.append(row);
    const r = REACT.find((x) => x.v === state[key]);
    if (r) box.append(duckSay(r.say, r.mood));
  };
  paint();
  return box;
}

/** 한 줄로 크게 보여 주는 "알게 된 것" */
export function insight(text) {
  return h('div', { class: 'insight' }, h('span', {}, '알게 된 것'), h('p', {}, text));
}

export { duckSay };
