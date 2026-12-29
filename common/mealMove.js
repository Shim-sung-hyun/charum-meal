/* 베타 주소 → 정식 주소(2026-12-29 선생님: 베타를 열면 정식으로 넘어오고, 그 뒤로는 정식만 열리게) — 원본은 common/mealMove.js
   쓰는 곳: 016/today-meal.html, 016/meal-plan.html의 <head>(화면을 그리기 전에 먼저 돌아야 함)
   · 베타(shim-sung-hyun.github.io)로 열면: 정식 주소가 열리는지 물어보고 2.5초 안에 답이 오면 넘어감. 답이 없으면 이번에는 여기서 그대로 씀(홈이 멈추거나 막힌 학교).
     설정은 KEYS만 주소의 # 뒤에 실어 보냄(# 뒤는 서버로 가지 않음). 옛 주소의 것은 지우지 않음. 알레르기 표시가 학생마다 이어져 있어 명단(webapp.students)도 함께.
   · 정식(www.charum.org)으로 오면: 베타에서 온 것이 맞을 때만, 비어 있는 칸만 채우고(이미 쓰던 설정은 덮지 않음. 명단은 다른 차름 앱과 함께 쓰므로 없는 학생만 더하고, 이름이 같으면 정식의 학생으로 봄) 주소에서 지움. 페이지마다 한 번만.
   · 확인할 때 베타에 머물려면 주소 끝에 ?stay */
window.MealMove = (function () {
  var L = location, OLD = 'shim-sung-hyun.github.io', NEW = 'https://www.charum.org/study/016/', PAGE = (L.pathname.match(/(today-meal|meal-plan)\.html$/) || [])[1];
  var KEYS = { 'today-meal': 'school allergy learn mine pick print slid tt', 'meal-plan': 'nutri plans' }, M = { came: false }; if (!PAGE) return M;
  var keys = KEYS[PAGE].split(' ').map(function (k) { return 'webapp.meal.' + k; }).concat(PAGE === 'today-meal' ? 'webapp.students' : []), root = document.documentElement;
  function hashBut(x) { return L.hash.slice(1).split('&').filter(function (p) { return p && p.indexOf('moved=') !== 0; }).concat(x || []).join('&'); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function pupils(d) {
    var S = 'webapp.students', A = 'webapp.meal.allergy', old = JSON.parse(d[S] || '[]'), now = JSON.parse(get(S) || '[]'), al = JSON.parse(d[A] || '{}'), to = JSON.parse(get(A) || '{}'), id = {}; delete d[S]; delete d[A];
    if (!Array.isArray(old) || !Array.isArray(now)) return;
    old.forEach(function (x) { if (!x || !x.id || typeof x.name !== 'string') return; var y = now.filter(function (z) { return z.id === x.id || z.name === x.name; })[0]; if (!y) now.push(y = { id: x.id, name: x.name }); id[x.id] = y.id; });
    Object.keys(al || {}).forEach(function (k) { if (id[k] && Array.isArray(al[k]) && !to[id[k]]) to[id[k]] = al[k]; });
    if (old.length) { localStorage.setItem(S, JSON.stringify(now)); localStorage.setItem(A, JSON.stringify(to)); }
  }
  if (L.hostname === OLD) {
    if (/[?&]stay\b/.test(L.search) || !window.fetch || PAGE === 'today-meal' && document.referrer.indexOf('https://www.charum.org/study/') === 0) return M;      /* 정식 화면이 앱을 못 불러와 '바로 열기'로 되돌아온 사람은 여기서 씀 */
    var done = false, stay = function () { done = true; root.style.visibility = ''; }, late = setTimeout(stay, 2500); root.style.visibility = 'hidden';
    fetch(NEW + PAGE + '.html', { mode: 'no-cors', cache: 'no-store' }).then(function () {
      if (done) return; clearTimeout(late); var o = {}, x = ''; keys.forEach(function (k) { var v = get(k); if (v) o[k] = v; });
      x = encodeURIComponent(JSON.stringify(o)); if (x.length > 1500000) return stay();
      done = true; setTimeout(function () { root.style.visibility = ''; }, 8000); var h = hashBut(x.length > 6 ? 'moved=' + x : ''); L.replace(NEW + PAGE + '.html' + L.search + (h ? '#' + h : ''));
    }).catch(function () { clearTimeout(late); if (!done) stay(); });
  } else if (L.hostname === 'www.charum.org') {
    var from = document.referrer.indexOf('https://' + OLD + '/') === 0, m = L.hash.match(/[#&]moved=([^&]*)/), flag = 'webapp.meal.from.' + PAGE; M.beta = from;      /* 베타 주소로 들어온 사람 — 설치를 권하는 말이 조금 다름(#toInst) */
    if (from && !get(flag)) try {
      var d = m ? JSON.parse(decodeURIComponent(m[1])) : {}; pupils(d); keys.forEach(function (k) { if (typeof d[k] === 'string' && get(k) === null) { JSON.parse(d[k]); localStorage.setItem(k, d[k]); } });
      localStorage.setItem(flag, '1'); M.came = !!m;
    } catch (e) {}
    if (m) { var r = hashBut(); history.replaceState(history.state, '', L.pathname + L.search + (r ? '#' + r : '')); }
  }
  return M;
})();
