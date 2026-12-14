// 연구기록 카드와 "내 서랍".
// 카드 한 장 = 사건 하나를 끝까지 조사한 기록. 브라우저 저장소(store.js)에 쌓인다.
import { h, toast } from './ui.js';
import { store } from './store.js';
import { duckSvg, duckSay } from './mascot.js';

/** 분야 태그. 사건마다 "가장 흥미로웠던 순간"이 이 중 하나와 이어진다. 색은 여기서 바꾸면 된다. */
export const FIELDS = {
  chem: { label: '화학', color: '#e98a5a' },
  bio: { label: '생명', color: '#6dbb6a' },
  env: { label: '환경', color: '#4fa8c9' },
  eng: { label: '공학·기계', color: '#8d86d6' },
  soc: { label: '사람과 사회', color: '#d6a33f' },
};

const dateText = (t) => { const d = new Date(t); return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`; };

/** 카드에 들어가는 칸 (순서대로 보인다) */
function rows(c) {
  return [
    ['내 예상', c.guess || '(적지 않음)'],
    ['관찰한 것', c.observed || []],
    ['알게 된 것', c.learned],
    ['실제 원인', c.actual],
    ['더 궁금한 것', c.wonder || ''],
    ['한 줄 소감', c.feeling || ''],
  ];
}

/** 화면에 보이는 카드 */
export function cardEl(c, { onRemove } = {}) {
  const f = FIELDS[c.moment?.field];
  return h('article', { class: 'rcard' },
    h('header', {},
      h('span', { class: 'no' }, `사건 ${c.caseNo}`),
      h('h4', {}, c.caseTitle),
      h('span', { class: 'date' }, dateText(c.time))),
    ...rows(c).map(([k, v]) => h('div', { class: 'row' + (v && (!Array.isArray(v) || v.length) ? '' : ' empty') },
      h('b', {}, k),
      Array.isArray(v) ? h('ul', {}, ...v.map((x) => h('li', {}, x))) : h('p', {}, v || '아직 비어 있어요'))),
    c.moment ? h('div', { class: 'moment', style: { '--f': f?.color || '#999' } }, h('b', {}, '가장 흥미로웠던 순간'), h('p', {}, c.moment.label, h('span', { class: 'ftag' }, f?.label || ''))) : null,
    onRemove ? h('button', { class: 'rm', title: '이 카드 버리기', 'aria-label': '이 카드 버리기', onclick: onRemove }, '×') : null);
}

/** 복사용 글 */
export function cardText(c) {
  const lines = [`[RE:SEARCH 연구기록] 사건 ${c.caseNo} ${c.caseTitle} (${dateText(c.time)})`];
  rows(c).forEach(([k, v]) => { if (Array.isArray(v)) { lines.push(`- ${k}:`); v.forEach((x) => lines.push(`  · ${x}`)); } else if (v) lines.push(`- ${k}: ${v}`); });
  if (c.moment) lines.push(`- 가장 흥미로웠던 순간: ${c.moment.label} (${FIELDS[c.moment.field]?.label || ''})`);
  return lines.join('\n');
}

export async function copyCard(c) {
  const t = cardText(c);
  try { await navigator.clipboard.writeText(t); toast('글을 복사했어요'); return; } catch { /* 아래 방법으로 */ }
  const ta = h('textarea', { style: { position: 'fixed', opacity: 0 } }); ta.value = t; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); toast('글을 복사했어요'); } catch { toast('복사하지 못했어요'); }
  ta.remove();
}

/* ---------- 이미지로 저장 (캔버스에 직접 그린다) ---------- */
function loadImg(src) { return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }); }
function wrap(ctx, text, maxW) {
  const out = []; let line = '';
  for (const ch of String(text)) {
    if (ch === '\n') { out.push(line); line = ''; continue; }
    if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch.trim() ? ch : ''; } else line += ch;
  }
  if (line) out.push(line);
  return out;
}

export async function saveCardImage(c) {
  const W = 900, PAD = 70, TW = W - PAD * 2;
  const hand = '"Gowun Batang", "Noto Serif KR", serif';   // 카드 글꼴: css의 --paper-font와 같게
  try { await document.fonts?.load?.('26px "Gowun Batang"'); await document.fonts?.load?.('700 26px "Gowun Batang"'); } catch { /* 글꼴이 없으면 기본 글꼴로 */ }
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  // 1) 먼저 높이를 잰다
  const blocks = [];
  g.font = `26px ${hand}`;
  rows(c).forEach(([k, v]) => {
    const body = Array.isArray(v) ? v.flatMap((x) => wrap(g, '· ' + x, TW)) : wrap(g, v || '—', TW);
    blocks.push([k, body]);
  });
  if (c.moment) blocks.push(['가장 흥미로웠던 순간', wrap(g, `${c.moment.label} (${FIELDS[c.moment.field]?.label || ''})`, TW)]);
  const H = 250 + blocks.reduce((a, [, b]) => a + 50 + b.length * 36, 0) + 60;
  cv.width = W; cv.height = H;
  // 2) 종이 바탕
  g.fillStyle = '#f3e6c8'; g.fillRect(0, 0, W, H);
  const paper = await loadImg('img/paper.jpg');
  if (paper) { g.globalAlpha = 0.55; g.drawImage(paper, 0, 0, W, H); g.globalAlpha = 1; }
  // 빨간 압정
  const pin = g.createRadialGradient(W / 2 - 4, 26, 2, W / 2, 30, 16);
  pin.addColorStop(0, '#ff8a7a'); pin.addColorStop(0.6, '#c4302b'); pin.addColorStop(1, '#7d1612');
  g.fillStyle = pin; g.beginPath(); g.arc(W / 2, 30, 15, 0, Math.PI * 2); g.fill();
  // 오리
  const svg = duckSvg().querySelector('svg').outerHTML;
  const duck = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
  if (duck) g.drawImage(duck, W - PAD - 120, 64, 120, 112);
  // 3) 글
  g.fillStyle = '#8a4b1f'; g.font = `bold 24px ${hand}`; g.fillText(`RE:SEARCH 연구기록 · 사건 ${c.caseNo}`, PAD, 100);
  g.fillStyle = '#2e2012'; g.font = `bold 48px ${hand}`; g.fillText(c.caseTitle, PAD, 154);
  g.fillStyle = '#7a6448'; g.font = `22px ${hand}`; g.fillText(dateText(c.time), PAD, 190);
  let y = 250;
  blocks.forEach(([k, body]) => {
    g.fillStyle = '#9a431a'; g.font = `bold 24px ${hand}`; g.fillText(k, PAD, y); y += 38;
    g.fillStyle = '#3b2a18'; g.font = `26px ${hand}`;
    body.forEach((l) => { g.fillText(l, PAD, y); y += 36; });
    y += 12;
  });
  // 4) 내려받기
  const name = `research-${c.caseId}-${dateText(c.time).replace(/\./g, '')}.png`;
  try {
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: name }); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('이미지를 저장했어요');
  } catch (e) { console.warn(e); toast('이미지를 만들지 못했어요'); }
}

/* ---------- 관심 분야 보기 ---------- */
export function interestView(cards) {
  const count = {}; cards.forEach((c) => { const f = c.moment?.field; if (f) count[f] = (count[f] || 0) + 1; });
  const max = Math.max(1, ...Object.values(count));
  const total = Object.values(count).reduce((a, b) => a + b, 0);
  const box = h('div', { class: 'interest' }, h('h4', {}, '카드에 쌓인 분야'), h('p', { class: 'sub' }, '카드마다 고른 "가장 흥미로웠던 순간"을 분야별로 모았어요.'));
  if (!total) { box.append(h('p', { class: 'sub' }, '카드에 "가장 흥미로웠던 순간"을 고르면 여기에 쌓여요.')); return box; }
  Object.entries(FIELDS).forEach(([k, f]) => box.append(h('div', { class: 'ibar' },
    h('span', {}, f.label),
    h('i', {}, h('em', { style: { width: ((count[k] || 0) / max) * 100 + '%', background: f.color } })),
    h('small', {}, count[k] ? `${count[k]}번` : ''))));
  if (total < 3) box.append(h('p', { class: 'small-note' }, '사건을 더 끝낼수록 분야별 차이가 분명해져요.'));
  return box;
}

/** 내 서랍 열기 (화면 위에 겹쳐 뜬다) */
export function openDrawer({ onClose } = {}) {
  const back = h('div', { class: 'drawer-back' });
  const close = () => { back.remove(); document.removeEventListener('keydown', esc); onClose?.(); };
  const esc = (e) => { if (e.key === 'Escape') close(); };
  const paint = () => {
    const cards = store.cards();
    const panel = h('div', { class: 'my-drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': '내 서랍' },
      h('header', {}, h('h3', {}, '내 서랍'), h('span', { class: 'sub' }, `연구기록 카드 ${cards.length}장`), h('button', { class: 'btn sm', onclick: close }, '닫기')),
      interestView(cards),
      cards.length
        ? h('div', { class: 'card-grid' }, ...cards.map((c) => h('div', { class: 'card-slot' },
          cardEl(c, { onRemove: () => { if (confirm('이 카드를 서랍에서 버릴까요?')) { store.removeCard(c.id); paint(); } } }),
          h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => copyCard(c) }, '글 복사'), h('button', { class: 'btn sm', onclick: () => saveCardImage(c) }, '이미지로 저장')))))
        : duckSay('아직 서랍이 비어 있어요. 사건 하나를 끝까지 보면 카드가 한 장 생겨요.'));
    back.innerHTML = ''; back.appendChild(panel);
  };
  back.addEventListener('click', (e) => { if (e.target === back) close(); });
  document.addEventListener('keydown', esc);
  paint();
  document.body.appendChild(back);
  return { close };
}

/**
 * "내 연구기록 카드" 칸 묶음: 한 줄 소감, 더 궁금한 것, 가장 흥미로웠던 순간, 미리보기, 버튼.
 * 이 칸이 화면에 나오는 순간 카드가 서랍에 저장되고, 칸을 고칠 때마다 다시 저장된다.
 * run.card에 입력값을 담고, makeCard()가 카드 전체를 만든다. (사건 01부터 이 조각을 쓴다)
 */
export function cardEditor({ run, makeCard, moments, examples = {}, onSave, exit, restart }) {
  run.card ||= {};
  const preview = h('div', { class: 'card-preview' });
  const repaint = () => { const c = makeCard(); store.putCard(c); onSave?.(c); preview.innerHTML = ''; preview.append(cardEl(c)); };
  const inp = (key, label) => {
    const i = h('input', { type: 'text', class: 'line-input', maxlength: 90, placeholder: examples[key] || '', value: run.card[key] || '', 'aria-label': label });
    i.addEventListener('input', () => { run.card[key] = i.value; repaint(); });
    return h('label', { class: 'field-line' }, h('span', {}, label), i);
  };
  const list = h('div', { class: 'pick-list moments' });
  const paintMoments = () => {
    list.innerHTML = '';
    moments.forEach((m) => list.appendChild(h('button', {
      type: 'button', class: 'pick sm' + (run.card.moment === m.id ? ' on' : ''), 'aria-pressed': run.card.moment === m.id, style: { '--f': FIELDS[m.field].color },
      onclick: () => { run.card.moment = m.id; paintMoments(); repaint(); },
    }, m.label, h('span', { class: 'ftag' }, FIELDS[m.field].label))));
  };
  paintMoments();
  const box = h('div', { class: 'stack' },
    h('h3', { class: 'sec' }, '내 연구기록 카드'),
    h('p', { class: 'small-note' }, '카드는 벌써 "내 서랍"에 들어갔어요. 아래 칸을 채우면 바로 고쳐져요.'),
    inp('feeling', '한 줄 소감'),
    inp('wonder', '더 궁금한 것'),
    h('div', { class: 'field-line' }, h('span', {}, '가장 흥미로웠던 순간'), list),
    preview,
    h('div', { class: 'row' },
      h('button', { class: 'btn', onclick: () => copyCard(makeCard()) }, '글 복사'),
      h('button', { class: 'btn', onclick: () => saveCardImage(makeCard()) }, '이미지로 저장'),
      h('button', { class: 'btn', onclick: () => openDrawer() }, '내 서랍 보기')),
    h('div', { class: 'row end-row' },
      h('button', { class: 'btn primary', onclick: exit }, '사건 목록으로'),
      h('button', { class: 'btn ghost', onclick: restart }, '처음부터 다시 해 보기')));
  repaint();
  return box;
}
