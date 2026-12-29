#!/usr/bin/env python3
"""급식 그림 올리기 (016, 2026-12-29) — 비공개 백업 저장소(charum-meal-backup)에 먼저 넣고, 그것이 되어야 R2(img.charum.org)로 올라감.
  python3 tools/meal-store.py --dry     무엇이 올라갈지 보기만
  python3 tools/meal-store.py           새 그림·바뀐 그림을 백업에 올림 → 백업의 당번(r2.yml)이 R2에 올리기를 기다림 → 다 되면 이 저장소를 올리면 됨
차례: 그림을 앱에 넣은 뒤(meal-take.py put, meal-line.py --mark …) 이 도구 → '올려도 됩니다'가 나오면 charum-meal을 올림. 거꾸로 하면 앱이 아직 없는 그림을 부름.
- **그림은 charum-meal에 올리지 않음**(2026-12-29 선생님, 앱 주소 1GB 한도): 목록(json)만. 그림은 git에서 저절로 빠지고, 빠진 그림은 media/meal/pics.json에 적힘. 다음 세션은 python3 tools/meal_pics.py로 받아 씀.
- 이름이 같은데 내용이 바뀐 그림은 media/meal/ver.json에 새 번호가 적힘(앱이 주소 뒤에 붙여, 기기에 남은 옛 그림이 보이지 않음). 이 파일도 함께 올릴 것.
- 옛것은 백업의 기록과 R2 비공개 칸 old/에 남음. 지우는 기능은 없음: 여기서 지운 그림도 백업과 R2에는 그대로 있음.
- 열쇠는 필요 없음(R2 열쇠는 백업 저장소의 비밀 칸에만). 세션에 charum-meal-backup을 함께 골라야 함."""
import json, os, subprocess, sys, time
import meal_pics as MP
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); REPO = os.environ.get('MEAL_BACKUP', 'Shim-sung-hyun/charum-meal-backup'); B = os.path.expanduser('~/.cache/charum/meal-backup.git'); VER, LST = 'media/meal/ver.json', 'media/meal/pics.json'
TOPS = ['media/meal', 'media/archive']; PIC = ('.webp', '.png', '.jpg', '.jpeg'); BR = 'refs/heads/main'
if set(sys.argv[1:]) - {'--dry'}: sys.exit(__doc__)
def git(*a, d=R, inp=None, ok=False):
    r = subprocess.run(['git', '-c', 'core.quotepath=off', *a], cwd=d, input=inp, capture_output=True, text=True)
    if r.returncode and not ok: sys.exit('멈춤 — git ' + a[0] + ': ' + r.stderr.strip()[-600:])
    return r.stdout if not r.returncode else None
def fetch():
    """백업의 지금 목록만 받음(그림은 받지 않음)"""
    if not os.path.isdir(B): os.makedirs(os.path.dirname(B), exist_ok=True); git('init', '-q', '--bare', B); git('remote', 'add', 'origin', f'https://github.com/{REPO}', d=B); git('config', 'remote.origin.promisor', 'true', d=B); git('config', 'remote.origin.partialclonefilter', 'blob:none', d=B)
    git('fetch', '-q', '--depth', '1', '--filter=blob:none', 'origin', f'+{BR}:{BR}', d=B); h = git('rev-parse', BR, d=B).strip()
    return h, {l.split('\t')[1]: l.split()[2] for l in git('ls-tree', '-r', BR, '--', *TOPS, d=B).splitlines()}
def local():
    F = sorted(os.path.relpath(os.path.join(d, f), R) for t in TOPS for d, _, fs in os.walk(os.path.join(R, t)) for f in fs if f[0] != '.' and '__pycache__' not in d)
    return dict(zip(F, git('hash-object', '--no-filters', '--stdin-paths', inp='\n'.join(F) + '\n').split()))
def olds(D, T, G):
    """고친 것이 아니라 옛것이 놓여 있을 뿐인 그림(GitHub에 남은 옛 그림, 다른 세션이 그 뒤에 바꾼 그림) — 백업의 새것을 덮지 않게 올리지 않음"""
    H, P = MP.got(), MP.listed(); return {f for f, h in D.items() if f in T and f.lower().endswith(PIC) and h == (H.get(f) or G.get(f)) and (f in H or f[11:] in P)}
def api(*a):
    r = subprocess.run(['gh', 'api', *a], capture_output=True, text=True); return json.loads(r.stdout) if not r.returncode else None
def wait(h):
    """백업의 h가 R2까지 올라가기를 기다림"""
    print('R2에 올라가기를 기다림', flush=True); t = time.time()
    while time.time() - t < 1500:
        L = [r for r in (api(f'repos/{REPO}/actions/workflows/r2.yml/runs?head_sha={h}&per_page=10') or {}).get('workflow_runs', []) if r['event'] == 'push' or r.get('display_title') == 'r2 sync']
        if L and L[0]['status'] == 'completed':
            if L[0]['conclusion'] == 'success': print('R2까지 올라감. 이제 charum-meal을 올려도 됩니다.'); return
            if L[0]['conclusion'] == 'cancelled' and (n := fetch()[0]) != h: h = n; t = time.time(); time.sleep(6); continue   # 뒤에 올린 것이 이어받음
            sys.exit(f"R2에 올리지 못함({L[0]['conclusion']}). 백업에는 있음. charum-meal은 아직 올리지 말고 기록을 볼 것: {L[0]['html_url']}")
        if not L and time.time() - t > 90: sys.exit('R2 당번이 돌지 않음. 백업에는 있음. charum-meal은 아직 올리지 말고 백업 저장소의 Actions를 볼 것.')
        time.sleep(6)
    sys.exit('25분을 기다려도 끝나지 않음. 백업 저장소의 Actions를 볼 것.')
git('fetch', '-q', 'origin', 'main'); G = MP.tree('FETCH_HEAD')
if MP.sneaked(): sys.exit('커밋에 그림이 들어 있어 멈춤. 목록(json)만 올림 — git rm --cached 파일(전부터 있던 그림이면 git restore --staged)로 빼고 커밋을 고칠 것: ' + ' '.join(MP.sneaked()[:5]))
for go in range(4):
    head, T = fetch(); L = local(); D = {f: h for f, h in L.items() if T.get(f) != h and f not in (VER, LST)}; O = olds(D, T, G); D = {f: h for f, h in D.items() if f not in O}; new = [f for f in D if f not in T]; chg = [f for f in D if f in T]
    empty = [f for f in D if f.lower().endswith(PIC) and not os.path.getsize(os.path.join(R, f))]
    if empty: sys.exit('빈 그림 파일이 있어 멈춤: ' + ' '.join(empty[:5]))
    pic = lambda q: [f for f in q if f.lower().endswith(PIC)]
    print(f'새 그림 {len(pic(new))} · 바뀐 그림 {len(pic(chg))} · 목록과 글 {len(D) - len(pic(D))}'); [print('  바뀜', f) for f in pic(chg)[:40]]; O and print(f'옛 그림 {len(O)}장은 건너뜀 — 새것을 쓰려면 python3 tools/meal_pics.py')
    if '--dry' in sys.argv: break
    v = os.path.join(R, VER); V = json.load(open(v, encoding='utf-8')) if os.path.exists(v) else {}
    N = {**V, **{f[11:]: D[f][:8] for f in pic(chg) if f.startswith('media/meal/') and not f.startswith('media/meal/sheets/')}}   # 백업보다 먼저 적음 — 중간에 끊겨도 번호가 빠지지 않게
    if N != V or not os.path.exists(v): open(v, 'w', encoding='utf-8').write(json.dumps(dict(sorted(N.items())), indent=0) + '\n')
    P0 = MP.listed(); P = {**P0, **{f[11:]: MP.sha(MP.data(f[11:])) for f in pic(L) if f.startswith('media/meal/') and not f.startswith('media/meal/sheets/') and G.get(f) != L[f] and f not in O}}
    if P != P0 or not os.path.exists(MP.LIST): MP.save(P)
    for f in (VER, LST):
        h = git('hash-object', '--no-filters', f).strip()
        if T.get(f) != h: D[f] = h
    done = lambda: (MP.got_add({f: h for f, h in L.items() if f.lower().endswith(PIC) and G.get(f) != h and f not in O}), MP.hide(), MP.spare(), print('그림은 커밋에 들어가지 않음. 목록(json)과 글만 올리면 됨.'))
    if not D: print('백업은 이미 같음'); wait(head); done(); break
    f0 = sorted(D); git('--git-dir', B, 'hash-object', '-w', '--no-filters', '--stdin-paths', inp='\n'.join(f0) + '\n')
    env = os.path.join(B, 'index'); os.path.exists(env) and os.remove(env); git('read-tree', BR, d=B)
    git('update-index', '--add', '--index-info', d=B, inp=''.join(f'100644 {D[f]}\t{f}\n' for f in f0))
    who = ['-c', 'user.name=' + (git('config', 'user.name', ok=True) or 'charum').strip(), '-c', 'user.email=' + (git('config', 'user.email', ok=True) or 'noreply@github.com').strip()]
    c = git(*who, 'commit-tree', git('write-tree', '--missing-ok', d=B).strip(), '-p', head, '-m', f'급식 그림 백업: 새 {len(pic(new))} · 바뀜 {len(pic(chg))}', d=B).strip()
    if git('push', '-q', 'origin', f'{c}:{BR}', d=B, ok=True) is None: print('백업에 못 올림 — 다시 받아 해 봄'); time.sleep(4 * (go + 1)); continue
    git('update-ref', BR, c, d=B); print('백업에 올림', c[:8]); wait(c); done(); break
else: sys.exit('백업에 올리지 못함. R2에도 올라가지 않았음. charum-meal은 아직 올리지 말 것.')
