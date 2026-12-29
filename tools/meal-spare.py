#!/usr/bin/env python3
"""앱이 R2에서 그림을 못 받을 때 대신 쓰는 예비 그림 (016, 2026-12-29 선생님: charum-meal에는 앞뒤로 한 달, 두 달치만)
  python3 tools/meal-spare.py --look   무엇이 들고 날지 보기만
  python3 tools/meal-spare.py          media/spare/를 새로 맞춤
오늘에서 앞뒤 30일 급식(menu-names.json)에 다섯 번 넘게 나온 음식의 그림을 media/spare/에 media/meal/과 같은 자리로 둠. 식판·그릇·양념·개수 그림은 늘 둠.
- 일요일 아침마다 당번(.github/workflows/meal-spare.yml)이 급식을 새로 받아 맞춤. **손으로 고치지 않음.** 세션은 media/spare/를 건드리지 않으므로 서로 부딪치지 않음.
- 방학처럼 급식이 적어 1200가지가 안 되면 있던 것을 남겨 채움. 250MB를 넘으면 적게 나온 것부터 뺌.
- 빼는 것은 백업·R2·구글 드라이브 세 곳에 모두 있다고 적힌 그림(img.charum.org/meal/kept.json, 백업의 drive 당번이 적음)만. 목록을 못 받으면 아무것도 빼지 않음.
- media/meal/에 아직 GitHub에 남아 있는 그림도 세 곳에 있으면 git에서 빼고 pics.json에 적음(파일은 그 자리에 둠)."""
import datetime, json, os, subprocess, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
import meal_pics as MP
R = MP.R; S = os.path.join(R, 'media', 'spare'); DAYS, TIMES, LEAST, MOST = 30, 5, 1200, 250 * 1048576; EVER = ('tray/', 'sauce/', 'count/'); LOOK = '--look' in sys.argv
if set(sys.argv[1:]) - {'--look'}: sys.exit(__doc__)
J = lambda f: json.load(open(os.path.join(MP.M, f), encoding='utf-8'))
def kept():
    try:
        with urllib.request.urlopen(urllib.request.Request(f'https://img.charum.org/meal/kept.json?t={time.time():.0f}', headers={'User-Agent': 'charum-meal'}), timeout=60) as r: return json.load(r)
    except (OSError, ValueError) as e: print('세 곳에 있는 그림 목록을 못 받아 아무것도 빼지 않음:', e); return {}
P = MP.listed(); T = {f[11:] for f in MP.git('ls-files', 'media/meal').splitlines() if f.lower().endswith(MP.PIC) and not f.startswith('media/meal/sheets/')}
A = {**{f: MP.sha(MP.data(f)) for f in T if f not in P and os.path.exists(os.path.join(MP.M, f))}, **P}      # 지금 있는 그림 모두 {자리: 지문}
X = {k: e for k, e in J('index.json').items() if e.get('slot')}
U = json.loads(subprocess.run(['node', '--max-old-space-size=1500', 'tools/meal-missing.js', '--used', str(DAYS)], cwd=R, capture_output=True, text=True, check=True).stdout)
files = lambda k: [f for f in dict.fromkeys([X[k].get('file'), X[k].get('on'), X[k].get('dish'), X[k].get('part'), f'line/{k}.webp']) if f in A]
have = {os.path.relpath(os.path.join(d, f), S).replace(os.sep, '/') for d, _, fs in os.walk(S) for f in fs if f.lower().endswith(MP.PIC)}
rank = sorted((k for k in X if U.get(k)), key=lambda k: (-U[k], k)); K = [k for k in rank if U[k] >= TIMES]
if len(K) < LEAST: s = set(K); K += [k for k in sorted(X, key=lambda k: (X[k].get('file') not in have, -U.get(k, 0), k)) if k not in s and (U.get(k) or X[k].get('file') in have)][:LEAST - len(K)]
def load(f):
    for p in (os.path.join(S, f), os.path.join(MP.M, f)):
        if os.path.exists(p) and MP.sha(b := open(p, 'rb').read()) == A[f]: return b
    return MP._load(f, A[f])
W, size, foods, miss = {}, 0, 0, []
with ThreadPoolExecutor(32) as x:
    L = [[f for f in A if f.startswith(EVER)]] + [files(k) for k in K]; F = [f for q in L for f in q]; B = dict(zip(F, x.map(load, F)))
for q in L:
    n = sum(len(B[f] or b'') for f in q if f not in W)
    if size + n > MOST: break
    size += n; foods += 1; miss += [f for f in q if B[f] is None]; W.update({f: B[f] for f in q if B[f] is not None})
foods -= 1; Z = kept(); go = sorted(f for f in have - set(W) if f in Z); out = sorted(f for f in T if f in A and Z.get(f) == A[f]); put = [f for f, b in W.items() if f not in have or open(os.path.join(S, f), 'rb').read() != b]
print(f'예비 {foods}가지 · 그림 {len(W)}장 · {size / 1048576:.0f}MB (모은 급식에 나온 횟수의 {100 * sum(U.get(k, 0) for k in K[:foods]) / max(1, sum(U.values())):.1f}%)\n넣거나 바꿀 것 {len(put)} · 뺄 것 {len(go)}' + (f' · media/meal에서 git에서 뺄 것 {len(out)}(남는 것 {len(T) - len(out)})' if T else ''))
if len(miss) > 20: sys.exit(f'못 받은 그림이 {len(miss)}장이라 멈춤: ' + ' '.join(miss[:5]))
if miss: print('못 받아 건너뜀:', *miss)
if LOOK: sys.exit()
for f in put: p = os.path.join(S, f); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'wb').write(W[f])
for f in go: os.remove(os.path.join(S, f))
if out: MP.git('update-index', '--force-remove', '--stdin', inp=''.join(f'media/meal/{f}\n' for f in out)); MP.save({**P, **{f: A[f] for f in out}}); MP.got_add({'media/meal/' + f: MP.blob(MP.data(f)) for f in out if os.path.exists(os.path.join(MP.M, f))})
day = f'{datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))):%Y-%m-%d}'
open(os.path.join(S, 'list.json'), 'w', encoding='utf-8').write(json.dumps({'날짜': day, '음식': foods, '그림': len(W), 'MB': round(size / 1048576)}, ensure_ascii=False) + '\n'); print('맞춤', day)
