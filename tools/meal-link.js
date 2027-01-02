#!/usr/bin/env node
/* 그림 하나에 이어진 이름들(016 오늘 뭐먹?, 2027-01-02 선생님: 완전히 다른 음식이 같은 그림에 이어져 있음) → media/meal/link.json, 보는 화면은 tools/meal-link.html
   node --max-old-space-size=1500 tools/meal-link.js [이름모음.json …]    모은 급식표 이름(menu-names.json + 더 준 파일 {급식표에 적힌 말: 몇 번})을 앱과 똑같이 읽어 그림마다 모음. 네 갈래로 나누어 돌림(1~2분)
   node tools/meal-link.js --again       이름은 그대로 두고(지난번에 모은 것 /tmp/meal-link.json) 나누기만 다시
   node tools/meal-link.js --show 2 [몇 줄]   나눈 것을 글로 보기(3 재료가 다름 · 2 이름이 많이 다름)
   나누기: 3 재료가 다름(이름과 그림 이름에 서로 없는 재료가 있음) · 2 이름이 많이 다름 · 1 비슷함 · 0 같은 이름이 들어 있음. 기계가 글자로 나눈 것이라 맞는 연결도 3·2에 들어감 */
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), R = path.join(__dirname, '..'), P = f => path.join(R, f), J = f => JSON.parse(fs.readFileSync(f, 'utf8')), A = process.argv.slice(2), TMP = '/tmp/meal-link.json';
/* 뜻이 같은 말은 하나로 */
const ONE = [[/오징어(?:실)?채/g, '진미채'], [/검정(?:찹)?쌀/g, '흑미'], [/혼합곡|오색|통곡물|혼합\d+곡|\d+곡/g, '잡곡'], [/싸먹는오리(?:슬라이스)?햄|오리훈제/g, '훈제오리'], [/겉절이김치/g, '배추겉절이'], [/쇠고기|한우|우육|비프/g, '소고기'], [/돈육|한돈|흑돼지|(?<![가-힣])돈(?=강정|불고기|갈비|장조림)|제육|포크(?!커)/g, '돼지고기'], [/돼지(?!고기|국밥)/g, '돼지고기'], [/고기고기/g, '고기'], [/계란|에그|란(?=찜|국|말이)/g, '달걀'], [/달달걀/g, '달걀'], [/자장/g, '짜장'], [/케익/g, '케이크'], [/쥬스/g, '주스'], [/메론/g, '멜론'], [/야채/g, '채소'], [/북어|먹태/g, '황태'], [/쭈꾸미/g, '주꾸미'], [/무우/g, '무'], [/뭇국/g, '무국'], [/오뎅/g, '어묵'], [/섬초|포항초/g, '시금치'], [/치킨/g, '닭'], [/바베큐|바비큐|비비큐/g, '바베큐'], [/돈[까가]스|커틀[렛릿릭]|[까가]스|카츠/g, '가스'], [/요플레|요거트|요구르트|유산균음료|발효유/g, '요거트'], [/시래기|시락|우거지/g, '우거지'], [/밀감|감귤|한라봉|천혜향|레드향|황금향/g, '귤'], [/검정콩|서리태|흑태/g, '콩'], [/도시락김|조미김|맛김|돌김|파래김|김구이|명란김|재래김|성경김/g, '구이김'], [/(?:친환경|유기농|무농약|우리|국산|칼슘|강화|영양|추가|자율|보조|미니|작은|적은|수제|찰|찹|백미|흰|쌀)+(?=밥)/g, '흰'], [/친환경|유기농|무농약|국내산|국산|수제|우리밀|미니|맛있는/g, '']];
const flat = s => { s = s.replace(/[^가-힣a-zA-Z0-9]/g, ''); for (const [p, t] of ONE) s = s.replace(p, t); return s; };
const ING = '소고기,차돌,우삼겹 소고기,소불고기|돼지고기,삼겹,폭립,목살,동파육|닭,통닭,꾸닭|오리고기,훈제오리,오리불고기,오리주물럭|양고기|달걀,스크램블,오믈렛|새우,쉬림프|오징어|진미채|낙지|주꾸미|문어|골뱅이|바지락,조개,홍합,모시|꼬막|가리비|전복|굴국,굴전,생굴,굴밥|고등어|삼치|갈치|가자미|동태,명태,코다리|황태|대구|연어|장어|참치|꽁치|임연수|조기,굴비|아귀,아구|멸치|미꾸라지,추어|어묵|꽃게,대게,게살,크래미,맛살|햄,스팸|소시지,비엔나,프랑크|베이컨|순대|순두부,연두부|두부|유부|콩나물|숙주|시금치|무국,무나물,무생채,무조림,무침무|배추|열무|얼갈이|부추|미나리|취나물|고사리|도라지|더덕|우엉|연근|감자,포테이토|고구마|애호박,호박|가지|오이|당근|양배추|브로콜리|버섯|마늘종,마늘쫑|깻잎|상추|아욱|근대|우거지|냉이|쑥갓|쑥국,쑥떡,쑥버무리|청경채|토마토|옥수수,콘샐|미역|다시마|파래|매생이|톳|김치,깍두기|단무지|땅콩|견과,아몬드,호두,캐슈|콩자반,콩조림,콩밥,콩국,완두,렌틸,병아리콩|사과|귤|오렌지|딸기|포도,샤인|바나나|파인애플|망고|멜론|수박|참외|복숭아,황도,백도|키위|자두|블루베리|체리|레몬|유자|매실|석류|단감|홍시,연시|보리|현미|흑미|수수|차조|기장|귀리|곤드레|강황|짜장|카레,커리|초밥|국수,소면,쫄면,칼국수,라면,라멘,우동,파스타,스파게티|떡볶|만두,교자|피자|치즈|초코,쇼콜라|녹차|식혜|호떡|도넛,도너츠|붕어빵'.split('|').map(x => x.split(/[ ,]/));
const ings = s => { const S = new Set(); ING.forEach((g, i) => g.some(w => s.includes(w)) && S.add(i)); return S; };
const GEN = '볶음밥 비빔밥 볶음 조림 무침 구이 튀김 나물 찌개 전골 샐러드 강정 덮밥 주스 케이크 소스 음료 국 밥 전 찜 탕 죽 면 빵 떡'.split(' ');
const core = s => { for (const g of GEN) if (s.endsWith(g) && s.length - g.length >= 2) return [s.slice(0, -g.length), g]; return [s, '']; }, bi = s => { const S = new Set(); for (let i = 0; i < s.length - 1; i++) S.add(s.slice(i, i + 2)); return S.size ? S : new Set([s]); };
function grade(n, p) {
  const a = flat(n), b = flat(p); if (a.includes(b)) return 0;
  const x = ings(a), y = ings(b); if ([...x].some(i => !y.has(i)) && [...y].some(i => !x.has(i))) return 3;
  const [ca, ga] = core(a), [cb, gb] = core(b), B = bi(cb); if ([...bi(ca)].some(t => B.has(t)) || ca[0] === cb[0] && ga === gb || [...new Set(ca)].filter(c => cb.includes(c)).length > 1) return 1; return 2;
}
function build(by) {
  const X = J(P('media/meal/index.json')), out = [];
  for (const [k, g] of Object.entries(by)) { const names = Object.keys(g); if (!X[k] || names.length < 2) continue; const q = [[], [], [], []]; for (const n of names) q[grade(n, X[k].name)].push([n, g[n]]); q.forEach(L => L.sort((x, y) => y[1] - x[1]));
    const o = { i: k, n: X[k].name, f: X[k].dish || X[k].on && X[k].slot === 'soup' && X[k].on || X[k].file, c: q.map(L => L.length), t: [3, 2, 1, 0].map(j => q[j].reduce((s, x) => s + x[1], 0)) }; o.l = q.map((L, j) => L.slice(0, j > 1 ? 1e9 : 40).map(x => x[0] + (x[1] > 1 ? '\t' + x[1] : ''))); out.push(o); }
  out.sort((x, y) => y.t[0] - x.t[0] || y.t[1] - x.t[1]); fs.writeFileSync(P('media/meal/link.json'), JSON.stringify(out).replace(/\},\{"i"/g, '},\n{"i"') + '\n');
  const s = j => out.reduce((a, o) => a + o.c[j], 0), w = j => out.filter(o => o.c[j]).length; console.log(`이름이 둘 이상 이어진 그림 ${out.length} · 재료가 다름 ${s(3)}(그림 ${w(3)}) · 많이 다름 ${s(2)}(그림 ${w(2)}) · 비슷함 ${s(1)} · 같음 ${s(0)}`);
}
if (A[0] === '--part') {
  const [, i, n, ...F] = A, H = fs.readFileSync(P('016/today-meal.html'), 'utf8'), a = H.indexOf('const Meal = (() =>'), Meal = new Function(H.slice(a, H.indexOf('</script>', a)) + ';return Meal')(); Meal.set(J(P('media/meal/match.json')), J(P('media/meal/index.json')));
  const N = J(P('media/meal/menu-names.json')), C = {}, put = o => { for (const k in o) C[k] = (C[k] || 0) + o[k]; }; [...Object.values(N.날), N.이름].forEach(put); F.forEach(f => put(J(f)));
  const by = {}; Object.keys(C).forEach((k, q) => { if (q % n != i) return; for (const d of Meal.parse([k]).flatMap(d => [d, ...(d.or || [])])) { if (!d.pic) continue; const g = by[d.pic] = by[d.pic] || {}, m = d.name.replace(/\s+/g, ' ').trim(); g[m] = (g[m] || 0) + C[k]; } }); fs.writeFileSync(`${TMP}.${i}`, JSON.stringify(by));
} else if (A[0] === '--again') build(J(TMP));
else if (A[0] === '--show') { const L = J(P('media/meal/link.json')), j = +A[1]; console.log(L.flatMap(o => o.l[j].map(x => { const [n, c] = x.split('\t'); return [n + '→' + o.n, +(c || 1)]; })).sort((x, y) => y[1] - x[1]).slice(0, +A[2] || 200).map(x => x.join(' ')).join(' / ')); }
else Promise.all([0, 1, 2, 3].map(i => new Promise((ok, no) => spawn(process.execPath, ['--max-old-space-size=1500', __filename, '--part', i, 4, ...A.map(f => path.resolve(f))], { stdio: 'inherit' }).on('exit', c => c ? no(Error('못 함 ' + i)) : ok())))).then(() => {
  const by = {}; for (let i = 0; i < 4; i++) { for (const [k, g] of Object.entries(J(`${TMP}.${i}`))) { const h = by[k] = by[k] || {}; for (const n in g) h[n] = (h[n] || 0) + g[n]; } fs.unlinkSync(`${TMP}.${i}`); } fs.writeFileSync(TMP, JSON.stringify(by)); build(by); });
