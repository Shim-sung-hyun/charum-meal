#!/usr/bin/env python3
"""식판에 놓는 간식·음료의 실제 크기(cm) 표 media/meal/size.json 만들기.
  python3 tools/meal-size.py            표를 다시 만듦(그림은 여기 있으면 여기서, 없으면 R2에서 읽기만)
  CM   그림 전체의 긴 쪽이 실제로 몇 cm쯤인지(어림). 새 간식 그림을 더하면 여기에 한 줄. 없으면 앱이 전처럼 칸에 맞춰 놓음.
  STICK 자루 달린 것. 실제 크기로 놓아 자루까지 들어가면 그대로, 크면 내용물은 칸 안에 두고 자루만 나옴(2026-12-29 선생님) — 자루를 뺀 내용물의 길이·너비·가운데·기울기를 그림에서 잼.
앱은 식판 가로를 37cm로 보고(920칸, 1cm = 25칸) 놓는다(today-meal.html의 real)."""
import io, json, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy import ndimage as N
from PIL import Image
M = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'media/meal/')
CM = '''
3.8 chocolate|4.5 macaron hodu-gwaja|5 jelly dujjonku chapssaltteok yakgwa oranda choco-chapssal gold-medal butter-tteok|5.5 fruit-mochi gukhwappang omegi choco-sand
5.2 boiled-egg golden-egg gamdongran|6 fortune-cookie mango-mochi gotgam choco-ball nuts|6.2 tangerine|6.5 choux chocopie hongsi jeungpyeon monaka baekseolgi beurauni
7 apple icecream eggtart choco-cake pizza-seolgi bead-ice cherry moningppang siru-tteok madeleine cupcake financier gamja-bread gaepitteok changeoktteok boruppang chokokuki muffin yugwa chokomeopin dalchip
7.5 strawberry hwanggeumhyang cherrytomato beulruberiyogeoteu ttalgiyogeoteu sirieolyogeoteu manggoyogeoteu pudding chapssal-donut kkaechalppang
8 pineapple pear grape hoppang persimmon cheeseball tomato cheesecake bapburger injeolmi ttalgichapssaltteok bread kkultteok pecan-pie roll-cake gam-mallaengi jogaksagwa tiramisu susu-bukkumi gunbam gwaja hotteok-pie wafer cereal heart-pie goguma-ppang gogi-jjinppang yachae-jjinppang tteok yogurt-ice fresh-castella
8.5 hallabong pie|9 gold-kiwi hotteok orange keuriseumaseukeikeu burger donut gun-goguma grape-purple teurikeikeu tortilla kiwi aepeulpai jeolpyeon grape-crimson popcorn santakeikeu croffle onion-ring red-kiwi sipwonppang ttangkong-ppang geulreijeudoneot mango-cake chokochyureoseu garlic-pie castella black-sapphire corn-cheese-mandu
10 cake cookie fruit garlic-bread takoyaki waffle quesadilla mango toast nurungji sandwich string-cheese gil-gamja peurenchitoseuteu jogakkeikeu ttalgisaengkeurimwapeul goguma-cake pancake
11 bungeoppang melon syukeurimbungeoppang croissant taco cream-omelet salt-bread|12 chikinttottia bread-soup choco-twist keurimchijeukkwabaegi|13 banhmi bungeo-ice bushman
14 pizza kkwabaegi bun-hotdog goreugonjolrapija jogakpija naan kombineisyeonpija|15 banana|16 churros ppaeppaero
7.5 yogurt yogurt-cup yogurt-pack|8 fruit-pudding biyott hot-choco boricha chokoratte nokcha|9 yogurt-bottle|10 milk
'''
STICK = '''hotdog sotteok swirl-potato eomuk-bar chijeuhatdogeu gamjahatdogeu ttalgihatdogeu hoeorihatdogeu painaepeulba bok-chocopop ice-bar gwanja-kkochi cheese-bar dakkkochitwigim tongsalkkochikase
chamojingeokkochigaraage sotteok-pizza frank-kkochi nabi-ojingeo onion-dog jeodangyogeoteuba kingkongkkochi chipolresunsalkkochi miniaiseuchokoba chyureoseusosijikkoji saeukkochibeoteogui tongsalansimkkochi haemulkkoji
huraideukkochi kkulmatdwaejikkochi matdongsanbunsikkkochi tteokgalbiba ojingeokacheukkochi chodangoksusuba roseuteupokeukkoji cheeseball-kkochi goguma-bar cheese-katsu-kkochi beikeontteokmalikkochi tongsalhuraideukkochi
sosejiba dwaejiba chikinkkochiba eotteokhaemkkochi sosijikkochi algamjakkochitwigim tongansimkkochi yukhaegongkkochi aiseusaengmanggokkochi aiseupeonchiba pokeuhuraideukkochi heukdangdanggokkochi ojingeotongsalkkochi
gamabokkoba sujechikintongsalkkochi chikinbolkkochi sutbuldwaejigogikkochi gimmalihatbatwigim chijeuseutikkkochi gapojingeokkochigui'''.split()
LONG = '''5.5 bok-chocopop|7 gamabokkoba jeodangyogeoteuba|8 miniaiseuchokoba dwaejiba sosijikkochi aiseusaengmanggokkochi aiseupeonchiba|9 ice-bar goguma-bar chodangoksusuba painaepeulba cheeseball-kkochi heukdangdanggokkochi
10 ttalgihatdogeu cheese-bar gwanja-kkochi tongsalkkochikase algamjakkochitwigim chikinbolkkochi tteokgalbiba|11 hotdog chijeuhatdogeu gamjahatdogeu onion-dog eomuk-bar frank-kkochi|13 sotteok hoeorihatdogeu|14 nabi-ojingeo|15 swirl-potato'''      # 자루를 뺀 내용물의 실제 길이. 없으면 12cm


def pic(X, k):
    f = X[k].get('part') or X[k]['file']
    if os.path.exists(M + f): return Image.open(M + f).convert('RGBA')
    q = urllib.request.Request('https://img.charum.org/meal/' + f, headers={'User-Agent': 'Mozilla/5.0'}); return Image.open(io.BytesIO(urllib.request.urlopen(q, timeout=20).read())).convert('RGBA')


def body(p):      # 자루처럼 가는 곳을 깎아 내고 남은 내용물: [길이, 너비, 가운데 x, 가운데 y, 기울기°], 길이·너비는 그림 너비를 1로
    a = np.pad(np.array(p)[..., 3] > 128, 40); r = max(p.size) * .045; op = (N.distance_transform_edt(~(N.distance_transform_edt(a) > r)) <= r * 1.15) & a
    ys, xs = np.nonzero(op); c = np.stack([xs, ys]).astype(float); m = c.mean(1); _, v = np.linalg.eigh(np.cov(c)); c -= m[:, None]; t, u = v[:, 1] @ c, v[:, 0] @ c
    mid = m + v[:, 1] * (t.max() + t.min()) / 2 + v[:, 0] * (u.max() + u.min()) / 2 - 40
    return [round(float(x), 3) for x in ((t.max() - t.min()) / p.width, (u.max() - u.min()) / p.width, mid[0] / p.width, mid[1] / p.height)] + [int(round(np.degrees(np.arctan2(v[1, 1], v[0, 1])))) % 180]


if __name__ == '__main__':
    X = json.load(open(M + 'index.json')); cm = {}
    for part in CM.replace('\n', '|').split('|'):
        w = part.split()
        for k in w[1:]:
            assert k not in cm, k; cm[k] = float(w[0])
    ln = {k: float(w[0]) for w in (q.split() for q in LONG.replace('\n', '|').split('|')) for k in w[1:]}; assert set(ln) <= set(STICK); cm.update({k: ln.get(k, 12.0) for k in STICK}); no = [k for k in cm if k not in X]; K = sorted(k for k in cm if k in X)
    if no: print('목록에 없는 이름:', *no)
    with ThreadPoolExecutor(16) as e: P = list(e.map(lambda k: pic(X, k), K))
    out = {k: [cm[k], round(p.width / p.height, 3)] + (body(p) if k in STICK else []) for k, p in zip(K, P)}
    open(M + 'size.json', 'w').write('{\n' + ',\n'.join(f'"{k}":{json.dumps(v, separators=(",", ":"))}' for k, v in out.items()) + '\n}\n'); print('크기를 아는 그림', len(out), '· 자루', len([k for k in STICK if k in X]))
