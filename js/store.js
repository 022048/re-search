// 브라우저 저장소(localStorage). 막힌 환경(사생활 보호 창 등)에서도 게임이 멈추지 않도록 모든 접근을 try로 감싼다.
// 저장하는 것: 사건별 완료 여부(case), 연구기록 카드(cards), 화질 같은 설정(_prefs).
const KEY = 'research.v1';
let mem = {};

function read() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return mem; }
}
function write(obj) {
  mem = obj;
  try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch { /* 저장 불가 환경: 메모리만 사용 */ }
}

export const store = {
  case(id) { return read()[id] || { best: 0, rank: null, done: false, runs: 0 }; },
  saveCase(id, patch) { const all = read(); all[id] = { ...(all[id] || { best: 0, rank: null, done: false, runs: 0 }), ...patch }; write(all); },
  get(key, fallback) { const v = read()._prefs?.[key]; return v === undefined ? fallback : v; },
  set(key, val) { const all = read(); all._prefs = { ...(all._prefs || {}), [key]: val }; write(all); },

  /* ----- 내 서랍: 연구기록 카드 ----- */
  cards() { return read()._cards || []; },
  /** 같은 id가 있으면 고쳐 쓰고, 없으면 맨 앞에 넣는다 (한 번 조사할 때마다 카드 한 장) */
  putCard(card) {
    const all = read(); const list = all._cards || [];
    const i = list.findIndex((c) => c.id === card.id);
    if (i >= 0) list[i] = card; else list.unshift(card);
    all._cards = list; write(all);
  },
  removeCard(id) { const all = read(); all._cards = (all._cards || []).filter((c) => c.id !== id); write(all); },
  reset() { write({}); },
};
