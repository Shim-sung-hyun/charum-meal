// 음식 이름이 왜 글씨로만 나오는지 보고, 이름을 다시 푸는 말 목록(match.json의 alike)을 돌봄 (016 오늘 뭐먹?)
//   node tools/meal-why.js 이름 이름…        그 이름이 지금 어느 그림으로 이어지는지
//   node tools/meal-why.js --day 폴더        meal-day.js가 받아 둔 급식(날짜-700.json)에서 글씨로만 나오는 이름을 많은 차례로.
//                                            다른 학교가 더 길게 적은 이름("플리또" ⇐ "플리또주스")이 있으면 함께 보여 줌 → 맞으면 match.json의 same에
//   node tools/meal-why.js --words           규칙 속에만 있는 이름을 뽑아 alike.words에 적음(규칙을 많이 더했을 때 한 번)
//   node tools/meal-why.js --add same id 이름…   같은 음식 잇기 · --add vary '정규식' 바꿀말 · --add pre|suf|foods|minor|taste|tails 말… · --add one 말 같은말
// 원인별로 고칠 자리(하나씩 same에 넣기 전에 먼저 볼 것): 철자·줄임말 → alike.vary, 앞뒤 꾸밈말 → pre·suf, 재료 이름을 몰라 엉뚱하게 이어짐 → taste, 재료 차례 → foods·tails
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..')+'/',J=f=>JSON.parse(fs.readFileSync(f,'utf8')),A=process.argv.slice(2),F=R+'media/meal/match.json';
if(!A.length){console.log(fs.readFileSync(__filename,'utf8').split('\n').filter(l=>l.startsWith('//')).join('\n'));process.exit()}
const H=fs.readFileSync(R+'016/today-meal.html','utf8'),a=H.indexOf('const Meal = (() =>'),X=J(R+'media/meal/index.json'),M=J(F),mk=m=>{const L=new Function(H.slice(a,H.indexOf('</script>',a))+';return Meal')();L.set(m,X);return L};
if(A[0]==='--words'){const L=mk({...M,alike:null}),S=new Set();                      // 다시 찾기를 끄고, 규칙이 스스로 알아보는 이름만
 for(const [k,r] of M.rules){if(!X[k]||/^\^(?:\(\?:[^()]*\)[*?]?)?\((?:\?:)?([가-힣|]+)\)\$$/.test(r))continue;for(const x of r.replace(/\(\?![^()]*(?:\([^()]*\)[^()]*)*\)/g,' ').match(/[가-힣]{3,}/g)||[])if(!S.has(x)&&L.find(x)===k)S.add(x)}
 const t=fs.readFileSync(F,'utf8'),w='"words": '+JSON.stringify([...S].sort().join(' ')),n=/"words": "[^"]*"/.test(t)?t.replace(/"words": "[^"]*"/,()=>w):t.replace('"alike": {\n',()=>'"alike": {\n'+w+',\n');JSON.parse(n);fs.writeFileSync(F,n);console.log('이름',S.size,'가지 적음');process.exit()}
if(A[0]==='--add'){const [,k,...v]=A,D=JSON.stringify,t=fs.readFileSync(F,'utf8'),i=t.indexOf('"alike": {'),e=t.indexOf('\n},\n',i),die=x=>{console.log(x);process.exit(1)};let n;      // 줄 짜임을 그대로 두고 한 줄만 더함
 const put=(q,w)=>{const j=t.indexOf(q,k==='same'?0:i);if(j<0||k!=='same'&&j>e)die('칸을 못 찾음 '+k);return t.slice(0,j+q.length)+w+t.slice(j+q.length)};
 if(v.length<(/^(?:same|vary|one)$/.test(k)?2:1))die('말이 모자람');
 if(k==='same'){if(!X[v[0]])die('없는 그림 '+v[0]);const has=M.same.filter(r=>r[1].split(' ').some(y=>v.slice(1).includes(y)));if(has.length)die('이미 이어진 이름이 있음(뒤의 줄이 이기니 그 줄에서 먼저 뺄 것): '+D(has.map(r=>[r[0],r[1].split(' ').filter(y=>v.includes(y)).join(' ')])));n=put('"same": [\n',D([v[0],v.slice(1).join(' ')])+',\n')}
 else if(k==='vary'){new RegExp(v[0]);n=put('"vary": [\n',D([v[0],v[1]])+',\n')}
 else if(k==='one')n=put('"one": {',D(v[0])+': '+D(v[1])+', ');
 else if(typeof (M.alike||{})[k]==='string'&&k!=='words'&&k!=='설명'){const w=v.filter(y=>!M.alike[k].split(' ').includes(y));if(!w.length)die('이미 다 있음');n=put(D(k)+': "',w.join(' ')+' ')}
 else die('칸 이름은 same vary pre suf foods minor taste tails one');
 const o=JSON.parse(n);mk(o);fs.writeFileSync(F,n);console.log('더함',k,v.join(' '));process.exit()}
const L=mk(M);
if(A[0]!=='--day'){for(const n of A)for(const d of L.parse([n]))console.log(n,'→',d.pic?X[d.pic].name+' ('+d.pic+')':'글씨');process.exit()}
const U={},b=x=>x.replace(/<.*?>/g,'').replace(/[^가-힣]/g,'');for(const f of fs.readdirSync(A[1]).filter(f=>/^\d{8}-\d+\.json$/.test(f)))for(const m of J(A[1]+'/'+f))for(const r of m[2])U[r]=(U[r]||0)+1;
const miss={},raw=Object.keys(U);for(const r of raw)for(const d of L.parse([r]).flatMap(d=>[d,...(d.or||[])]))if(d.slot&&!d.pic)miss[d.name]=(miss[d.name]||0)+U[r];
const all=raw.map(b);for(const [n,c] of Object.entries(miss).sort((x,y)=>y[1]-x[1]).slice(0,+(A[2]||300))){const q=b(n),h={};if(q.length>2)for(let i=0;i<all.length;i++)if(all[i]!==q&&all[i].startsWith(q))for(const d of L.parse([raw[i]]))if(d.pic&&b(d.name).startsWith(q))h[d.name+'='+X[d.pic].name]=1;console.log(n,c,Object.keys(h).slice(0,3).length?'⇐ '+Object.keys(h).slice(0,3).join(' · '):'')}
