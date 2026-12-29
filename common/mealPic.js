/* 차름 공통 모듈: 급식 그림 주소(mealPic) — 원본은 common/mealPic.js. 앱 안의 <script id="mealPic">는 tools/sync-modules.py가 복사해 넣은 것이라 손으로 고치지 않는다.
   쓰는 곳: 016/today-meal.html, 016/meal-plan.html, tools/meal-line.html, tools/meal-count.html
   그림은 R2(img.charum.org)에서, 목록(json)은 GitHub에서 받음(2026-12-29). R2에서 못 받으면 그 그림만 GitHub 것으로 바꿈.
   MealPic.set(ver)      판 번호표(media/meal/ver.json) — 이름은 같고 내용이 바뀐 그림에만 번호가 있음. 그림은 기기에 30일 남으므로 번호가 달라야 새 그림이 보임
   MealPic.url(이름, 번호)  'food/kimchi.webp' → 주소. 번호는 색칠 도안처럼 따로 매긴 것이 있을 때만
   MealPic.make(이름, 번호)  그림 하나(못 받으면 저절로 바뀜)
   MealPic.miss(그림, 할 일)  어디에서도 못 받았을 때 할 일(음식 이름 글씨로 바꾸기). 새 그림은 GitHub에 없으므로(2026-12-29) R2가 안 되면 여기로 옴
   MealPic.ready(그림)   다 읽힐 때까지 기다림(출력 앞에). R2가 안 되면 GitHub 것까지 기다리고, 둘 다 안 되면 miss를 하고 실패
   바꾼 그림(판 번호가 있는 것)은 GitHub 것이 옛 그림이라 대신 쓰지 않음 */
const MealPic = (() => {
  const R2 = 'https://img.charum.org/meal/', GH = 'https://shim-sung-hyun.github.io/charum-meal/media/meal/', WAIT = 8000;
  let V = {}, good = false, bad = 0;      /* 한 장도 못 받고 두 번 막히면(학교에서 주소를 막은 때) 그 뒤로는 곧바로 GitHub */
  const url = (f, n) => { const v = [n, V[f]].filter(Boolean).join('-'); return (!good && bad > 1 && !V[f] ? GH : R2) + f + (v ? '?v=' + v : ''); };
  const at = i => i.getAttribute('src') || '', ours = i => at(i).indexOf(R2) === 0;
  const back = i => {      /* 다음 자리로. 더 없으면 false */
    const alt = i.getAttribute('data-alt'), s = at(i); if (alt) { i.removeAttribute('data-alt'); i.src = alt; return true; }
    if (!ours(i)) return false; bad++; const f = s.slice(R2.length); if (V[f.split('?')[0]]) return false; i.src = GH + f; return true;
  };
  const todo = new WeakMap(), dead = new WeakSet(), seen = new WeakSet();
  const lost = i => { if (dead.has(i)) return; dead.add(i); const f = todo.get(i); if (f) f(i); };
  const miss = (i, f) => { todo.set(i, f); if (dead.has(i)) f(i); return i; };
  const onErr = e => { const i = e.target; if (seen.has(e) || !i || i.tagName !== 'IMG') return; seen.add(e); if (i.complete && !back(i) && (at(i).indexOf(R2) === 0 || at(i).indexOf(GH) === 0)) lost(i); };      /* complete가 아니면 이미 다음 자리에서 받는 중 */
  const watch = i => { i.addEventListener('error', onErr); i.addEventListener('load', () => { if (ours(i)) good = true; }); if (i.loading !== 'lazy') setTimeout(() => { if (!good && !i.complete && ours(i)) back(i); }, WAIT); return i; };
  const make = (f, n) => { const i = watch(new Image()); i.alt = ''; i.src = url(f, n); return i; };
  const ready = i => { const s = at(i); return i.decode().catch(e => { if (at(i) !== s || !dead.has(i) && back(i)) return ready(i); lost(i); throw e; }); };
  const TR = ['tray', 'tray4', 'bowl', 'plate', 'dish'];      /* 식판·그릇은 CSS 바탕으로도 씀: var(--mp-이름) */
  const trays = () => { const T = document.querySelectorAll('[data-mealtray]'); if (!T.length) return; T.forEach(watch); TR.forEach(n => { const i = make('tray/' + n + '.webp'), put = () => document.documentElement.style.setProperty('--mp-' + n, 'url("' + i.src + '")'); i.addEventListener('load', put); }); };
  /* 화면에 놓인 그림(복사해 놓은 것까지) 가운데 못 받은 것 */
  document.addEventListener('error', onErr, true);
  const set = v => { V = v || {}; trays(); document.querySelectorAll('img').forEach(i => { if (!ours(i)) return; const f = i.getAttribute('src').slice(R2.length); if (V[f]) i.src = url(f); }); };
  return { set, url, make, watch, miss, ready };
})();
