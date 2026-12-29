#!/usr/bin/env python3
"""GitHub에 없는 급식 그림 (016, 2026-12-29 선생님: 앱 주소가 1GB를 넘지 않게 새 그림은 백업과 R2에만, 여기에는 목록만)
  python3 tools/meal_pics.py                    새 세션에서 맨 먼저 — GitHub에 없거나 옛것인 그림을 R2에서 받아 제자리에 놓음(고치던 그림은 건드리지 않음)
  python3 tools/meal_pics.py sheets/이름.webp …   그 파일만. 받은 원본(sheets/)과 보관함(archive/)은 백업에서
  python3 tools/meal_pics.py --out line "글"     당번(GitHub Actions)만 씀: 그린 그림을 앱 주소에 나가지 않는 가지(pic-out)에 올림
media/meal/pics.json {자리: sha1 앞 10자리} = 앱 그림 전부(GitHub에는 media/spare/의 예비만 있음, tools/meal-spare.py). meal-store.py와 당번이 적음. 손으로 고치지 않음.
그림은 .gitignore로 빠지고, GitHub에 남아 있는 옛 원본·보관함(sheets/, archive/)을 바꾼 것은 hide()가 git에 안 보이게 함 → git add -A를 해도 목록만 올라감."""
import hashlib, json, os, subprocess, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); M = os.path.join(R, 'media', 'meal'); LIST = os.path.join(M, 'pics.json'); PIC = ('.webp', '.png', '.jpg', '.jpeg'); OUT = 'pic-out'
FROM = ('https://img.charum.org/meal/{f}?v={s}', 'https://raw.githubusercontent.com/Shim-sung-hyun/charum-meal/' + OUT + '/media/meal/{f}?v={s}')   # 갓 그린 도안은 백업의 당번(pull)이 옮기기 전까지 가지에만 있음
def git(*a, inp=None, ok=False):
    r = subprocess.run(['git', '-c', 'core.quotepath=off', *a], cwd=R, input=inp, capture_output=True, text=True)
    if r.returncode and not ok: sys.exit('멈춤 — git ' + a[0] + ': ' + r.stderr.strip()[-600:])
    return r.stdout if not r.returncode else ''
def listed(): return json.load(open(LIST, encoding='utf-8')) if os.path.exists(LIST) else {}
def save(P): open(LIST, 'w', encoding='utf-8').write(json.dumps(dict(sorted(P.items())), ensure_ascii=False, indent=0) + '\n')
def drop(*F):
    P = listed()
    if [P.pop(f) for f in F if f in P]: save(P)
def sha(b): return hashlib.sha1(b).hexdigest()[:10]
def blob(b): return hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest()
def data(f): return open(os.path.join(M, f), 'rb').read()
def tree(ref): return {l.split('\t')[1]: l.split()[2] for l in git('ls-tree', '-r', ref, '--', 'media/meal', 'media/archive', ok=True).splitlines()}
def _got(): return os.path.join(R, git('rev-parse', '--git-dir').strip(), 'meal-got.json')
def got(): f = _got(); return json.load(open(f)) if os.path.exists(f) else {}      # 받아 둔 그대로인지 알아보는 지문 {media/…: git 지문}
def got_add(D): G = {**got(), **D}; json.dump(G, open(_got(), 'w'))
def hide():
    """전부터 GitHub에 있던 그림을 바꾸거나 옮긴 것 — 올라가지 않게(GitHub에는 옛것이 그대로 남음)"""
    F = [f for f in git('diff', '--name-only').splitlines() if f.startswith(('media/meal/', 'media/archive/')) and f.lower().endswith(PIC)]
    if F: git('update-index', '--skip-worktree', '--stdin', inp='\n'.join(F) + '\n')
def sneaked():
    """목록만 올라가야 하는데 커밋에 들어 있는 그림"""
    base = next((b for b in ('FETCH_HEAD', 'origin/main') if git('rev-parse', '-q', '--verify', b, ok=True)), None); a = git('diff', '--cached', '--name-only', '--diff-filter=d', ok=True) + (git('diff', '--name-only', '--diff-filter=d', base + '...HEAD', ok=True) if base else '')
    return sorted({f for f in a.splitlines() if f.startswith(('media/meal/', 'media/archive/')) and f.lower().endswith(PIC)})
def _load(f, s):
    for u in FROM:
        try:
            with urllib.request.urlopen(urllib.request.Request(u.format(f=urllib.request.quote(f), s=s), headers={'User-Agent': 'charum-meal'}), timeout=40) as r: b = r.read()
            if sha(b) == s: return b
        except OSError: pass
def get(F=None, quiet=False):
    """목록에 있는 그림 가운데 없거나 옛것을 받음. 돌려주는 것: 못 받은 것"""
    P = listed(); F = [f for f in (P if F is None else F) if f in P]; H = B = None; L = []
    for f in F:
        if os.path.exists(os.path.join(M, f)):
            b = data(f)
            if sha(b) == P[f]: continue
            if H is None: H, B = got(), tree('HEAD')
            if blob(b) != (H.get('media/meal/' + f) or B.get('media/meal/' + f)): continue      # 이 세션에서 고친 그림
        L.append(f)
    if not L: return []
    if not quiet: print(f'GitHub에 없는 그림 {len(L)}장을 받음', flush=True)
    D, bad = {}, []
    with ThreadPoolExecutor(48) as x:
        for f, b in zip(L, x.map(lambda f: _load(f, P[f]), L)):
            if b is None: bad.append(f); continue
            p = os.path.join(M, f); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'wb').write(b); D['media/meal/' + f] = blob(b)
    got_add(D); hide()
    if bad: print(f'못 받은 그림 {len(bad)}장:', ' '.join(bad[:8]), file=sys.stderr)
    return bad
def local(f):
    """그림 하나의 자리. 없으면 받아서"""
    if get([f], True): raise FileNotFoundError('R2에서 못 받음: ' + f)
    return os.path.join(M, f)
def spare():
    """바꾼 그림이 예비(media/spare/)에도 있으면 예비도 새것으로"""
    n = 0; P = listed()
    for f, s in P.items():
        a, b = os.path.join(M, f), os.path.join(R, 'media/spare', f)
        if os.path.exists(b) and os.path.exists(a) and sha(d := data(f)) == s and open(b, 'rb').read() != d: open(b, 'wb').write(d); n += 1
    if n: print('예비 그림도 새것으로', n)
def out(dirs, msg):
    """당번: 새로 그린 그림을 가지 pic-out에 올리고 pics.json에 적음"""
    D = ['media/meal/' + d for d in dirs]; F = sorted({f for a in (['-m'], ['-o']) for f in git('ls-files', *a, '--', *D).splitlines() if f.lower().endswith(PIC) and os.path.exists(os.path.join(R, f))})
    if not F: print('새 그림 없음'); return
    S = dict(zip(F, git('hash-object', '-w', '--no-filters', '--stdin-paths', inp='\n'.join(F) + '\n').split())); ix = os.path.join(R, git('rev-parse', '--git-dir').strip(), 'pic-out.index'); env = {**os.environ, 'GIT_INDEX_FILE': ix}
    def g(*a, inp=None): return subprocess.run(['git', *a], cwd=R, env=env, input=inp, capture_output=True, text=True, check=True).stdout.strip()
    for n in range(4):
        old = git('rev-parse', 'FETCH_HEAD').strip() if subprocess.run(['git', 'fetch', '-q', '--depth', '1', 'origin', OUT], cwd=R, capture_output=True).returncode == 0 else ''
        if os.path.exists(ix): os.remove(ix)
        if old: g('read-tree', old)
        g('update-index', '--add', '--index-info', inp=''.join(f'100644 {S[f]}\t{f}\n' for f in F)); c = g('commit-tree', g('write-tree'), *(['-p', old] if old else []), '-m', msg)
        if subprocess.run(['git', 'push', '-q', 'origin', f'{c}:refs/heads/{OUT}'], cwd=R).returncode == 0: break
    else: sys.exit('가지에 못 올림')
    P = listed(); P.update({f[11:]: sha(open(os.path.join(R, f), 'rb').read()) for f in F}); save(P); print('가지에 올림', len(F))
if __name__ == '__main__':
    A = sys.argv[1:]
    if A[:1] == ['--out'] and len(A) == 3: out(A[1].split(','), A[2])
    elif any(a.startswith('-') for a in A): sys.exit(__doc__)
    else:
        K = [a for a in A if a.startswith(('sheets/', 'archive/'))]
        if K:
            B = os.path.expanduser('~/.cache/charum/meal-backup.git')
            if not os.path.isdir(B): sys.exit('먼저 python3 tools/meal-store.py --dry (백업 목록을 받음)')
            F = ['media/' + ('meal/' if a[0] == 's' else '') + a for a in K]; git('--git-dir', B, '--work-tree', R, 'checkout', 'refs/heads/main', '--', *F); got_add({f: blob(open(os.path.join(R, f), 'rb').read()) for f in F}); hide(); print('백업에서 받음', len(F))
        bad = get([a for a in A if a not in K] if A else None); print('그림이 모두 있음' if not bad else '위의 것은 못 받음'); sys.exit(bool(bad))
