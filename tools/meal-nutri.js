#!/usr/bin/env node
/* 음식마다 급식 한 몫의 열량·영양소·알레르기 (016 오늘 뭐먹? 영양사용, 2026-12-26 선생님)
   node tools/meal-nutri.js --std            식약처 "전국통합식품영양성분정보(음식) 표준데이터"(공공데이터포털 15100070, 이용허락 제한 없음)를 받아 둠(1분, 키 없음)
   node tools/meal-nutri.js --neis 150 20261207 20261116 …   갈래마다 학교 150곳, 그 주(월요일) 점심의 요리·알레르기·열량·영양소를 나이스에서 받아 둠(학교 이름은 안 적음)
   node tools/meal-nutri.js                  받아 둔 것으로 media/meal/nutri.json(음식 값)과 names.json(실제 급식에 적힌 이름)을 만들고, 실제 급식과 견주어 얼마나 맞는지 적음
   받아 둔 것은 저장소 밖(/tmp/charum-nutri 또는 NUTRI_DIR). NODE_USE_ENV_PROXY=1이 있어야 밖에 닿음.
   값 정하는 차례: ① 식약처 초등학교급식 → 중고등학교급식(한 몫의 0.8) ② HAND(과일·음료·간식 등 식품성분표로 어림) ③ LIKE(비슷한 음식의 값 × 배수) ④ 식약처의 다른 자료 × 그 갈래의 급식 한 몫 ⑤ 같은 끝말의 가운데값.
   학교급 배율은 실제 급식의 합계에 맞춤. 음식 하나의 값은 실제 급식에서 거꾸로 셈하지 않음 — 학교가 하루 합계를 기준에 맞춰 짜므로 김치도 53kcal로 나옴(해 보고 버림). */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), T = process.env.NUTRI_DIR || '/tmp/charum-nutri', A = process.argv.slice(2), J = f => JSON.parse(fs.readFileSync(f, 'utf8')); fs.mkdirSync(T, { recursive: true });
const H = fs.readFileSync(path.join(R, '016/today-meal.html'), 'utf8'), a0 = H.indexOf('const Meal = (() =>'), Meal = new Function(H.slice(a0, H.indexOf('</script>', a0)) + ';return Meal')();
const X = J(path.join(R, 'media/meal/index.json')); Meal.set(J(path.join(R, 'media/meal/match.json')), X);
const K = 'ENERC CHOCDF PROT FATCE VITA_RAE THIA RIBF VITC CA FE NAT'.split(' '), KO = '열량 탄수화물 단백질 지방 비타민A 티아민 리보플라빈 비타민C 칼슘 철 나트륨'.split(' ');
const KS = ['초등학교', '중학교', '고등학교', '특수학교'], SL = ['rice', 'soup', 'side', 'snack', 'drink'];
const med = L => { L = L.filter(x => x != null && x === x).sort((x, y) => x - y); return L.length ? (L[(L.length - 1) >> 1] + L[L.length >> 1]) / 2 : null; }, cl = s => (s || '').replace(/[^가-힣a-zA-Z]/g, ''), endOf = n => (Meal.end(cl(n)) || {}).name || '';
/* 한 몫: 열량 탄 단 지 비타민A 티아민 리보플라빈 비타민C 칼슘 철 나트륨 */
const HAND = `milk 130 9.4 6.4 7.6 110 .08 .32 1 226 .1 72
choco-milk 160 24 6 4.6 70 .06 .3 1 200 .4 110
banana-milk 170 25 5.5 5 70 .06 .28 1 190 .1 100
strawberry-latte 160 25 5 4.5 60 .05 .25 5 170 .1 90
yogurt 55 12.5 .9 .1 0 .01 .03 0 28 0 15
yogurt-cup 85 12 2.8 2.8 25 .03 .12 1 90 .1 40
squeeze-yogurt 80 12 2.5 2.4 22 .03 .11 1 80 .1 38
yogurt-pudding 90 13 2.6 3 25 .03 .12 1 85 .1 40
biyott 160 22 4.5 6 30 .04 .16 1 120 .4 60
yogurt-drink 110 19 4 2.2 25 .04 .18 1 130 .1 60
apple-juice 55 13.5 .1 .1 0 .01 .01 2 5 .1 5
hallabong-juice 55 13 .5 .1 5 .05 .02 28 9 .1 3
grape-juice 65 16 .2 0 0 .02 .01 2 6 .2 5
mango-juice 60 14.5 .2 .1 15 .02 .02 10 6 .1 5
plum-juice 60 14.5 .3 0 5 .01 .02 3 5 .1 4
maesil 50 12.5 .1 0 0 0 0 2 4 .1 3
greengrape-juice 60 15 .2 0 0 .02 .01 2 6 .1 4
jamong-juice 50 12 .4 .1 2 .03 .02 25 8 .1 2
jamong-tea 60 15 .2 0 1 .01 .01 12 6 .1 3
jamong-ade 75 18.5 .2 0 1 .01 .01 12 6 .1 5
yuja-juice 70 17.5 .1 0 1 .01 .01 12 5 .1 4
gold-kiwi-juice 65 16 .4 .1 1 .01 .02 30 9 .1 3
juice 60 14.5 .3 .1 5 .02 .02 12 7 .1 5
ade 75 18.5 .1 0 0 0 0 6 4 .1 6
sikhye 90 22 .5 .1 0 .01 .01 0 2 .1 5
misutgaru 130 24 4 2 0 .08 .05 0 40 .8 20
tangerine 34 8.6 .6 .1 8 .08 .03 30 12 .1 1
hwanggeumhyang 36 9 .6 .1 8 .07 .03 35 12 .1 1
orange 38 9.4 .7 .1 9 .07 .03 40 27 .1 1
apple 42 11 .2 .1 1 .01 .01 2 3 .1 0
pear 37 9.9 .2 0 0 .01 .01 2 2 .1 0
pineapple 37 9.5 .4 .1 1 .06 .02 30 10 .2 1
grape 45 11.8 .4 .1 1 .04 .02 2 6 .2 1
grape-purple 43 11 .4 .1 1 .04 .02 2 6 .2 1
melon 30 7.6 .8 .1 4 .03 .02 15 6 .2 10
watermelon 37 9.4 .9 .1 40 .04 .03 9 8 .2 1
cherrytomato 13 2.9 .6 .1 30 .03 .02 14 6 .2 3
tomato 15 3.4 .8 .2 34 .04 .02 13 7 .2 4
banana 76 19.6 1 .2 2 .04 .04 5 6 .3 0
persimmon 36 9.6 .3 0 10 .02 .02 10 4 .1 1
gotgam 100 26 .8 .1 8 .01 .02 2 10 .3 2
strawberry 24 6 .6 .1 1 .02 .02 47 12 .3 1
gold-kiwi 42 10.6 .8 .3 2 .01 .03 63 15 .2 2
kiwi 43 10.4 .7 .5 3 .02 .02 55 22 .2 2
mango 37 9.7 .4 .2 32 .02 .03 14 6 .1 1
fruit 38 9.6 .5 .1 5 .03 .02 18 9 .2 1
sangchu 25 3.5 1.2 .7 90 .04 .05 6 28 .7 170
ssam-baechu 24 4 1.1 .6 5 .03 .03 8 25 .4 170
yangbaechu 28 5 1.2 .6 2 .03 .02 12 28 .4 170
mussam 12 3 .1 0 0 0 0 2 6 .1 180
danmuji 8 1.8 .1 0 0 0 0 1 10 .1 400
pickle 18 4.5 .1 0 1 0 .01 2 5 .1 150
veg-sticks 28 5 1 .6 60 .03 .03 6 16 .3 150
baekkimchi 8 1.6 .5 .1 5 .01 .02 6 18 .2 250
chonggak 16 3 1 .3 15 .02 .03 6 25 .3 250
gat-kimchi 16 2.6 1.1 .3 70 .02 .03 10 36 .4 270
pakimchi 18 3.2 1 .3 40 .02 .03 6 24 .4 260
nabak-kimchi 9 2 .3 .1 5 .01 .01 4 10 .1 220
gim 15 1 .8 1 25 .01 .05 1 7 .3 40
icecream 150 18 2.5 7.5 50 .03 .12 0 80 .1 45
cookie 125 17 1.6 5.8 10 .03 .03 0 10 .4 80
cake 190 23 3 9.5 55 .03 .08 1 28 .4 110
choco-cake 210 25 3 11 45 .03 .08 0 30 .9 120
roll-cake 170 23 3 7.5 45 .03 .07 0 25 .4 95
macaron 95 13 1.6 4.2 10 .01 .04 0 14 .3 25
donut 190 22 3 10 8 .06 .04 0 15 .5 140
churros 170 20 2.2 9 5 .04 .03 0 12 .4 120
eggtart 160 15 3 9.8 50 .03 .09 0 30 .4 90
choux 110 11 2.4 6.4 45 .02 .07 0 25 .3 60
bungeoppang 150 31 3.6 1.4 2 .04 .04 0 18 .7 130
hoppang 200 42 5 1.4 0 .06 .05 0 20 .9 190
bread 150 25 4 3.8 15 .06 .06 0 20 .5 190
garlic-bread 160 20 3.2 7.6 35 .06 .05 0 18 .6 210
toast 220 25 7 10 50 .1 .13 1 70 .9 340
waffle 170 23 3 7.4 30 .04 .07 0 25 .6 170
pie 190 23 2 10 10 .05 .04 1 10 .5 140
pecan-pie 210 25 2.6 11.5 25 .06 .05 0 14 .6 120
jelly 45 11 .2 0 0 0 0 5 5 .1 15
oranda 95 18 .8 2.6 0 .01 .01 0 6 .3 30
kkultteok 120 25 2 1.3 0 .03 .01 0 12 .4 100
chapssaltteok 130 29 2.4 .4 0 .03 .02 0 8 .5 60
fruit-mochi 120 27 1.8 .5 1 .02 .02 8 8 .4 45
injeolmi 130 26 3.4 1.4 0 .05 .02 0 18 .6 110
samsaek 70 7 3 3.6 90 .05 .06 6 45 .9 260
hotdog 210 20 7 11 5 .1 .1 2 40 .8 420
sotteok 180 28 4.6 5.4 8 .08 .05 3 20 .7 420
takoyaki 150 18 5 6.4 15 .06 .06 2 30 .6 330
cheeseball 150 17 3.6 7.6 20 .04 .05 0 70 .3 170
cheese-stick 140 11 6 8 40 .03 .08 0 150 .3 240
goroke 180 20 4.4 9.2 8 .07 .05 4 20 .7 240
swirl-potato 140 19 2 6.4 0 .06 .03 8 8 .5 160
wedge 130 18 2.2 5.6 0 .06 .03 9 9 .6 190
gun-goguma 110 26 1.2 .2 30 .07 .04 15 20 .5 15
albutter 120 19 2.2 4 25 .07 .03 14 8 .6 120
sungnyung 40 8.6 .8 .1 0 .01 .01 0 3 .1 2
caprese 75 5 4 4.4 60 .03 .06 10 90 .3 110
kimchi 14 2.4 .8 .2 5 .02 .03 5 20 .2 230
baechu-geotjeori 17 2.6 .8 .5 8 .02 .03 7 22 .3 190
dakkochi 170 11 13 8.2 14 .06 .1 2 14 .7 380
samgyeop 200 1.2 12 16.4 5 .38 .12 1 8 .6 130
geonsaeu 58 6 5.4 1.6 3 .02 .02 1 130 .8 210
japchae 110 16.5 2.8 3.8 28 .06 .06 4 14 .8 240
tteok 110 24 2 .5 0 .02 .01 0 8 .4 80
chamoe 34 8 1 .1 2 .03 .02 18 8 .2 4
pudding 100 15 2.4 3.4 25 .02 .1 0 70 .1 40
plum 26 6.8 .5 .1 10 .02 .02 4 4 .1 1
peach 36 9.4 .6 .1 8 .02 .02 3 4 .1 1
blueberry 22 5.6 .3 .1 1 .02 .01 4 3 .1 0
cherry 30 7.5 .5 .1 1 .02 .02 4 7 .2 0
hallabong 38 9.6 .6 .1 6 .07 .03 38 12 .1 1
hongsi 65 17 .5 .1 15 .02 .03 14 6 .2 1
madeleine 110 13 1.6 5.6 30 .02 .04 0 10 .3 60
financier 115 12 2.2 6.6 25 .02 .05 0 14 .3 55
muffin 180 24 2.8 8.2 30 .05 .07 0 20 .5 130
cream-castella 170 22 3 8 35 .04 .08 0 22 .5 110
croissant 180 20 3.6 9.6 40 .07 .06 0 14 .6 180
cream-omelet 200 24 3.4 9.8 45 .04 .09 0 30 .5 110
gamja-bread 190 38 3.4 2.8 5 .06 .05 6 18 .6 160
sipwonppang 200 28 6 7.2 30 .05 .09 0 110 .5 240
kkwabaegi 170 24 2.8 7 2 .05 .04 0 12 .5 130
chapssal-donut 150 25 2.4 4.6 0 .04 .02 0 10 .5 90
bun-hotdog 260 27 9 13 10 .14 .12 1 45 1 520
croque 250 24 11 12 60 .16 .18 1 170 1 480
snack-wrap 230 24 11 10 20 .12 .1 5 50 1 430
cheesecake 170 14 3 11.5 80 .02 .09 0 35 .3 110
tiramisu 170 18 2.6 9.8 70 .02 .08 0 35 .4 60
naan 160 28 5 3 5 .1 .07 0 30 .9 230
kkotppang 90 18.5 2.6 .6 0 .04 .03 0 10 .4 90
geonppang 80 15 1.8 1.6 0 .03 .02 0 8 .3 70
hodu-gwaja 130 22 2.8 3.6 5 .03 .03 0 14 .5 50
gukhwappang 90 18 2.2 1 2 .03 .03 0 12 .4 80
chocopie 160 25 1.6 6.2 0 .02 .03 0 12 .6 90
ppaeppaero 150 21 2.2 6.6 5 .03 .05 0 25 .5 70
nacho 130 17 1.8 6.2 0 .02 .02 0 30 .4 170
popcorn 90 11 1.6 4.8 0 .03 .02 0 2 .4 130
nuts 110 4 3.6 9.4 0 .06 .06 0 26 .6 2
chocolate 80 9 1.1 4.6 5 .01 .03 0 25 .4 12
gwaja 110 14 1.4 5.6 0 .03 .02 0 12 .3 100
yakgwa 130 21 1.6 4.6 0 .03 .01 0 8 .4 30
marshmallow 35 8.6 .2 0 0 0 0 0 0 0 8
onion-ring 120 13 3 6.4 10 .04 .04 1 50 .3 180
corn 100 21 3.2 1.4 4 .1 .05 5 3 .5 2
gil-gamja 160 26 3 5 5 .1 .05 14 16 .7 240
dujjonku 190 22 3 10 10 .03 .05 0 25 .7 40
bead-ice 90 11 1.6 4.4 30 .02 .07 0 50 .1 30
chaltteok-ice 110 18 1.4 3.6 15 .02 .04 0 30 .2 35
mango-bar 75 18 .3 .3 8 .01 .01 6 5 .1 10
pocket-pie 130 18 1.6 5.8 10 .03 .02 1 8 .4 90
gamgyul-pie 130 18 1.6 5.8 10 .03 .02 2 8 .4 80
omegi 120 25 2.6 1.2 0 .05 .02 0 10 .6 60
mangae 100 22 2 .4 0 .03 .01 0 8 .4 70
jeolpyeon 100 22 1.8 .4 0 .03 .01 0 4 .3 130
baekseolgi 130 29 2.4 .4 0 .04 .01 0 5 .4 130
butter-tteok 150 24 1.8 5.2 30 .02 .02 0 14 .3 90
susu-bukkumi 130 24 2.6 2.6 0 .05 .02 0 10 .6 70
bapburger 330 50 10 10 30 .14 .12 3 50 1.6 620
chaldog 200 24 6.4 8.6 5 .08 .06 1 20 .7 380
dunggulle 2 .4 0 0 0 0 0 0 2 0 2
icetea 60 15 0 0 0 0 .01 1 2 0 6
slush 80 20 0 0 0 0 0 1 2 0 8
soymilk 110 12 5 4.4 0 .06 .05 0 45 .8 110
puree 60 14 .3 .1 3 .02 .02 8 5 .1 3
yogurt-pack 90 17 3 1 10 .03 .13 0 95 .1 45
yogurt-bottle 110 19 4 2.2 25 .04 .18 1 130 .1 60
peach-juice 60 14.5 .2 0 5 .01 .01 2 4 .1 5
pear-juice 60 15 .2 0 0 .01 .01 2 4 .1 4
fruit-yogurt-drink 65 15.5 .6 0 0 .01 .03 0 20 0 15
strawberry-milk 160 24 5.5 4.8 70 .05 .28 1 190 .1 100
ion-drink 45 11 0 0 0 0 0 10 4 0 90
hot-choco 130 21 4.2 3.2 45 .04 .18 0 130 .5 80
water-jelly 45 11.2 0 0 0 0 0 10 20 0 15
lamb 170 1 15 11.6 0 .1 .18 0 8 1.3 180
boiling-seafood 110 7 13 3.2 15 .08 .12 4 45 1.4 450
lobster 130 2 13 7.8 45 .02 .06 0 110 .4 330
garibi 70 2.4 8 3.2 25 .02 .04 1 70 .6 230
boiled-egg 70 .8 6.2 4.6 68 .04 .15 0 26 .9 70
shabu 100 5 9 4.6 25 .08 .1 6 30 1 350
okonomiyaki 160 18 6 7 15 .08 .08 8 45 .9 380
dasima-ssam 14 2.8 1 .1 8 .01 .02 4 60 .5 260
mul-miyeok-ssam 14 2.6 1 .2 15 .01 .03 4 50 .4 260
chicken-mu 14 3.4 .1 0 0 0 0 2 6 .1 200
put-gochu 16 2.8 .7 .3 20 .02 .03 14 9 .3 150
kkaennip-ssam 14 2 1 .3 90 .02 .05 4 30 .5 160
dongchimi 10 2.2 .4 0 1 .01 .01 4 14 .1 300
gambas 110 3 9 7 10 .02 .03 3 30 .6 240
cream-gnocchi 180 24 5 7.4 70 .06 .09 4 60 .7 260
saeu-tapas 110 9 6 5.6 25 .04 .05 2 40 .5 230
ham-tapas 120 9 5.4 7 30 .08 .07 1 70 .5 300
nurungjitang 120 14 7 4 5 .05 .06 3 30 .9 480
honghap 35 2.4 4.6 .8 15 .03 .08 2 25 1.6 420
maesaengi-guk 35 3 3.2 1.2 20 .02 .05 2 40 1.8 420
lasagna 280 27 13 13 70 .15 .2 6 180 1.6 560
dubu-yuringi 130 9 7.4 7.4 5 .05 .05 5 70 1.2 260
beoseot-tangsu 130 17 2.6 5.8 5 .06 .12 3 10 .7 200
dubu-gangjeong 140 14 7 6.6 0 .05 .04 1 70 1.2 260
dak-bossam 130 3 16 5.8 15 .06 .1 3 16 .8 260
hotteok 180 32 3.4 4.6 0 .06 .04 0 14 .8 150
pizza 230 25 10 10 60 .1 .15 3 150 1.2 470
gamja-deulkkae 85 11 3.3 3.5 0 .07 .05 6 45 .8 380
nokcha 2 .3 .1 0 0 0 .02 2 3 .1 2
nurungji 155 34 3 .4 0 .05 .02 0 5 .5 5`;
/* 비슷한 음식(배수) */
const LIKE = `rice-oat=rice-barley rice-yellow=rice-white rice-green=rice-white rice-chickpea=rice-bean rice-nokdu=rice-bean furikake=rice-white*1.1 rice-sticky=rice-white rice-millet=rice-white rice-barley=rice-white rice-sorghum=rice-white rice-yulmu=rice-white
tteokgalbi=hamburg*.6 ori=ori-bulgogi*1.2 cheese-donkatsu=donkatsu*1.35 malatang=yukgaejang*2 cheonggyeongchae=yuchae kkwobaro=tangsuyuk dakbong=crispy-wing jjamppong-guk=ojingeo-muguk*1.6 cheese-salad=salad*1.3 saengseon-gangjeong=dakgangjeong yeolmu-doenjang=baechu-namul gatsuo-guk=miso-guk chicken-katsu=donkatsu aehobak-beoseot=aehobak pasta-cream=spaghetti*1.1 ongsimi=gamja-guk*3 eonyang=bulgogi rice-mix=rice-white rice-brown=rice-white gyeranjjim=egg-fry*1.1 jorangi=tteok-manduguk chop-steak=bulgogi dubu-muchim=broccoli-dubu*1.8 chicken-salad=salad*1.6 memil-jeonbyeong=mandu*.5 mayo-deopbap=bulgogi-deopbap*1.1 chammayo=bulgogi-deopbap
jokbal=suyuk*1.2 sebal=minari saeu-kkaseu=saengseon-kkaseu pokrib=galbijjim*.9 myeongyeop=jinmi*.8 deulgireum-makguksu=bibimguksu chicory-muchim=sangchu-geotjeori*1.6 eomuk-bar=eomukbokkeum*1.6 bibim-mandu=mandu*.7 ori-bokkeum=ori-bulgogi gonyak=haepari rose-tteokbokki=tteokbokki*1.3 cream-tteokbokki=tteokbokki*1.4 camping-gui=samgyeop cheonggyeongchae-geotjeori=sangchu-geotjeori sundubu-white=sundubu chicken-tender=fried-chicken yeongeun-salad=corn-salad kkansyo=saeu-twigim*1.3 yukjeon=dongtae-jeon*1.4 kkotge-doenjang=kkotgetang pasta-salad=macaroni-salad*.6 tortilla=sandwich*.6 dongpayuk=suyuk*1.4 sukju-bokkeum=sukju*5 yuringi=kkanpunggi shrimp-skewer=saeu-twigim*.7 hwangdo-salad=fruit-salad gungchae=maneuljong crab-salad=cabbage-salad rose-jjimdak=jjimdak*1.2 nagasaki=ojingeo-muguk*1.6 jipai=fried-chicken*1.4 kongnamul-pachae=kongnamul-maeun ojingeo-eomuk=ojingeo-cho morning-glory=yuchae bomdong-geotjeori=baechu-geotjeori deunggalbi-kimchi=kimchijjim*1.4 jjajo=saeu-twigim*1.2 ojingeo-sukhoe=ojingeo-cho sausage-gui=sausage butterfly-shrimp=saeu-twigim oi-sagwa=oimuchim*1.2 kongbul=jeyuk*1.1 bunmoja-jjimdak=jjimdak*1.3 mandarin-salad=fruit-salad jjokpa-gim=gimjaban sweetpumpkin-salad=gamja-salad kkosiraegi=miyeok-cho cheese-buldak=dakgalbi*1.2 quesadilla=sandwich*.7 rose-pasta=spaghetti konggaru-guk=baechu-namul*1.8 kkomak=golbaengi donmahawk=samgyeop*1.3 ppuringkle=fried-chicken*1.1 mala-xiangguo=osam*.7 ohyang-jangyuk=suyuk*1.1 muk-salad=dotorimuk tteok-kkochi=tteok-gangjeong*.9 kkaennip-mussam=doraji bol-eomuk=eomukbokkeum broccoli-kkae=broccoli*2 cream-shrimp=saeu-twigim*1.5 pumpkin-soup=cream-soup mu-jangajji=yangpa-jangajji cheese-hamburg=hamburg*1.15 mango-salad=fruit-salad paengi-buldak=beoseot*1.5 pizza-seolgi=pizza*.7 gaji-bokkeum=gaji menbosha=saeu-twigim*1.4 moksal-steak=samgyeop
bangeo=teriyaki-fish jukkumi-muchim=ojingeo-cho memilmuk-muchim=dotorimuk oi-bae=oimuchim bul-jokbal=suyuk*1.3 jjajang-dakgalbi=dakgalbi yeolmu-namul=yuchae oi=oimuchim*.4 kongnamul-dangmyeon=kongnamul*3 ueong-bugak=gimbugak
gondeurebap=rice-mix*1.15 jukkumi-deopbap=bulgogi-deopbap chamchi-bibimbap=bibimbap kimchi-guksu=bibimguksu pasta-oil=spaghetti doganitang=gomtang broccoli-soup=cream-soup corn-soup=cream-soup bibim-dangmyeon=japchae*2.4 jeyuk-deopbap=bulgogi-deopbap paella=bulgogi-deopbap mapa-deopbap=bulgogi-deopbap chashu-deopbap=bulgogi-deopbap chibap=bulgogi-deopbap spam-mayo=bulgogi-deopbap*1.1 jjimdak-deopbap=bulgogi-deopbap muneo-bap=rice-white*1.1 yeonnip-bap=yeongyang-bap*1.1 rice-blueberry=rice-white heundeul-dosirak=bibimbap mukeunji-bap=rice-white*1.15 rice-memil=rice-white mu-bap=rice-white*1.05 jeonbok-bap=rice-white*1.15 rice-tomato=rice-white jangjorim-butter=bibimbap*.95 jjasai=danmuji-muchim gamjamari-shrimp=saeu-twigim*1.3 kadaif-shrimp=saeu-twigim*1.4 napjak-mandu=mandu*.6 menchi=donkatsu*1.1 jjajang-tteokbokki=tteokbokki*1.1 oksusu-jeon=gamja-jeon hobak-jeon=gamja-jeon modum-jeon=dongtae-jeon sausage-jeon=ham-egg-jeon chamnamul-jeon=baechu-jeon parae-jeon=baechu-jeon godeul-kimchi=pakimchi chungwon=saeu-twigim*1.1 goguma-chungwon=saeu-twigim*1.5 saeu-doenjang=doenjangguk*1.1 sundubu-doenjang=doenjangguk*1.4 cream-jjamppong=jjamppong*1.15 jjamppong-sujebi=ongsimi kimchi-sujebi=kimchi-kongnamulguk*3 bomdong=baechu-namul tongsamgyeop=suyuk*1.4 bollak=gajami jjageuri=kimchijjim mandu-jeongol=budae*1.3 tangguk=muguk*1.1 wanja-tang=muguk*1.5 on-memil=soba somyeon=janchiguksu*.5 beoseot-tang=soegogi-beoseot-guk*.6 chamchi-dubu=dubujorim*1.1 maekjeok=samgyeop*.9 deungppyeo-jjim=galbijjim chashu=suyuk*1.1 jeonbok-gui=garibi godeungeo-siraegi=fish-jorim*1.1 buffalo-wing=crispy-wing nakgopsae=nakji*1.3 kkwari-jjim=gochu*1.8 parae-saengchae=musaengchae juksun=gosari baechu-jjim=baechu-namul dasimachae=miyeok-julgi ulwe=yangpa-jangajji buchu-gyeoja=buchu-geotjeori*1.4 tot-dubu=broccoli-dubu*1.4 yuchae-geotjeori=sangchu-geotjeori ssamchu-geotjeori=sangchu-geotjeori oi-kkakdugi=oisobagi curry-gamjachae=gamjachae*1.05 cobb-salad=salad*1.4 gochu-mayo=fried-chicken*1.25 dakdari-twigim=fried-chicken*1.4 tongdak=fried-chicken*1.3 banban-chicken=fried-chicken*1.1 padak=fried-chicken galbi-fried=galbijjim gopchang-jeongol=budae*1.2 cabbage-pickle=pickle mukeunji-dak=jjimdak naengi=chwinamul yachae-gui=saesongi dongcho=chamnamul neutari=beoseot*.8 memilmuk-kimchi=dotorimuk sigeumchi-gochujang=spinach osam=jeyuk*1.3 beoseot-maeuntang=sundubu
jikoba-bap=bulgogi-deopbap*1.1 yetnal-dosirak=bibimbap donkatsu-deopbap=bulgogi-deopbap*1.2 bulgogi-pasta=spaghetti*1.1 goguma-soup=cream-soup*1.1 beoseot-deulkkae=deulkkae-mu sogogi-daepa=yukgaejang toran=muguk*1.3 kongnamul-osaek=kongnamul*1.2 saeu-chip=gwaja crispy-roll=cookie bouchee=chocopie goguma-salad=gamja-salad apple-salad=fruit-salad*.7 waldorf=fruit-salad goguma-gratin=corn-cheese*1.3 danhobak-jjim=gun-goguma*.7 salt-bread=croissant croffle=waffle*1.2 garlic-pie=pie*.7 fresh-castella=cake*.9 dubu-duruchigi=dubujorim*1.4 pork-yachae=jeyuk*.9 steak=bulgogi*1.6 gold-kiwi-juice=juice peach-ade=ade omija-ade=ade mango-mochi=fruit-mochi crab-soup=gyeranguk*1.3 corn-butter=corn*1.2 cereal=cookie*1.2 broccoli-peanut=broccoli-kkae*1.3
gukbap=bibimbap*.8 honghap-mu=jogaetang eolkeun-sujebi=sujebi sogogi-juk=dakjuk kkotteokguk=tteokguk naengi-konggaru=doenjangguk kimchi-muchim=bokkeum-kimchi myeongi=yangpa-jangajji vitamin-geotjeori=sangchu-geotjeori garibi-muchim=ojingeo-cho sigeumchi-matsal=spinach*1.3 gim-muchim=gimjaban saeu-ball=saeu-twigim hash-brown=wedge smile-gamja=wedge jjondeuk-gamja=wedge kkaennip-jeon=donggeurang yuja-tea=ade aloe=ade*.8 lemon-juice=ade greengrape-ade=ade gyeran-bokki=egg-jangjorim*1.2 gamja-beombeok=gamja-salad goguma-danhobak=sweetpumpkin-salad ueong-gangjeong=yeongeun-twigim maneuljjong-ham=maneuljong*1.5 saeu-mu-jorim=fish-jorim*.6 dak-teriyaki=jjimdak*.9
sogogi-baechu=muguk gyeongsang-muguk=muguk*1.1 chamchi-juk=dakjuk mul-miyeok=miyeok-cho miyeokguksu=miyeok-cho*1.1 spam-kimchi=bokkeum-kimchi*1.8 doraji-gui=doraji*1.3 eohyang-gaji=gaji*1.8 kkaennip-geotjeori=sangchu-geotjeori eolgari-geotjeori=sangchu-geotjeori dolnamul=sangchu-geotjeori dolnamul-oi=sangchu-geotjeori dolnamul-sagwa=sangchu-geotjeori*1.2 kkanpung-saeu=saeu-twigim*1.2 bunmoja-rose=rose-tteokbokki meatball-gratin=meatball*1.2 ttalgi-salad=salad jamong-salad=salad orange-salad=salad guun-yachae-salad=salad yeongeun-yuja=yeongeun cookie-bun=bread oksusu-ppang=bread bushman=bread pizza-hoppang=hoppang*1.2 shrimp-potato-pie=pie gyeongdan=kkultteok blueberry-tteok=chapssaltteok ttalgi-cream-tteok=chapssaltteok black-sapphire=grape-purple jjagyechi=jajangmyeon curry-udon=curry steak-deopbap=bulgogi-deopbap*1.1 steak-sotbap=bulgogi-deopbap*1.1 moksal-steak-deopbap=bulgogi-deopbap*1.1 wandukong-bap=rice-bean rice-milssal=rice-mix satae-suyuk=suyuk*.8 jambalaya-chicken=dakgalbi samsaek-naengchae=crab-salad*.8 danhobak-gratin=goguma-gratin tomato-hwangdo=cherrytomato*1.6 kolrabi-stick=veg-sticks paprika=veg-sticks sigeumchi-frittata=gyeranmari*1.2 myeongran-sotbap=albap*.9 ravioli=spaghetti jangeo-gui=teriyaki-fish*1.4 celery-jangajji=pickle dubu-salad=salad*1.4 sogogi-dubu-jjigae=sundubu paengi-jangguk=miso-guk cupcake=cake rainbow-cake=cake crepe-cake=cake chestnut-tart=eggtart gam-mallaengi=gotgam string-cheese=cheese-stick*.6 goguma-latte=banana-milk blueberry-ade=ade zero-soda=ade fruit-pudding=pudding meringue=macaron*.7 cotton-candy=marshmallow
saengseon-twigim=saengseon-kkaseu dak-bbq=dakgalbi chamnamul-sagwa=sangchu-geotjeori*1.2 gamjachae-cheese=gamjachae*1.6
tteokgalsae=tteokgalbi*1.3 quattro-twigim=modum-twigim chizza=chicken-tender*1.7 mukmallaengi=dotorimuk*1.5
ganjang-egg-bap=bibimbap*.8 satae-jjim=satae-suyuk*1.2 sanjeok-kkochi=yukjeon matsal-oi=oimuchim*1.5 hunje-samgyeop=samgyeop jamong=orange choco-cereal=cereal dak-curry=dakgalbi gamja-vienna=gamjajorim*1.4 donyuk-jjajang=jeyuk hotteok-pie=hotteok grape-crimson=grape obokchae=mu-jangajji choco-chapssal=chapssaltteok*1.1 ojingeo-deopbap=bulgogi-deopbap energy-bar=cookie jangeo-gangjeong=saengseon-gangjeong*1.2 gamja-gratin=goguma-gratin goguma-ppang=bread bacon-tteok=tteok-gangjeong vienna-memechu=sausage*1.1 gimmari-gangjeong=tteok-gangjeong*1.1 blueberry-juice=grape-juice ojingeo-tteok=tteokbokki japchae-bap=bibimbap maesaengi-tteokguk=tteokguk banana-latte=banana-milk donyuk-teriyaki=jeyuk bok-chocopop=chocopie*.7 golden-egg=egg-jangjorim pancake=waffle haemul-gratin=goguma-gratin sundubu-jjamppong=sundubu*1.2 hongge-jeon=haemul-pajeon chamchi-jeon=haemul-pajeon sukju-mujangajji=sukju jang-kalguksu=kalguksu*1.1 goguma-jorim=gamjajorim*1.4 kolrabi-sagwa=musaengchae*1.2 nakji-kimchijuk=jeonbokjuk saeu-muguk=muguk isaek-namul=spinach buchu-paengi=spinach yeongeun-sagwa=yeongeun gedari-twigim=saeu-twigim gochu-chamchi-bokkeum=bokkeum-kimchi*1.8 modum-jangajji=yangpa-jangajji strawberry-smoothie=strawberry-latte*.8 abc-juice=apple-juice shine-pudding=pudding choco-cornet=bread*1.2 dalchip=crispy-roll yugwa=crispy-roll ssal-gwaja=crispy-roll heart-pie=cookie danggeun-rapee=musaengchae*1.4 katsu-sando=sandwich*1.2 corn-ball=saeu-ball ttangkong-jorim=nuts maneuljjong-jangajji=yangpa-jangajji chicory-plain=sangchu-geotjeori cream-risotto=paella sogogi-jeongol=budae*.8 eolkeun-gyeran=gyeranguk ojeolpan=japchae*.8 choco-ball=nuts bagel=bread sikppang=bread sigeumchi-ttangkong=spinach*1.5 goguma-pie=pie gunbam=gun-goguma*.7 sogogi-sukju=muguk sigeumchi-paengi=spinach daepae-baechu=samgyeop*.7 wafer=cookie gogi-jjinppang=hoppang froot-cereal=cereal myeolchi-gochujang=myeolchi beet-mu=pickle kimchi-jeyuk=jeyuk yogurt-ice=icecream medovik=cake spam-gamja=gamjajorim*1.6 jalapeno-pickle=pickle saeu-salad=salad*1.4 buchu-gim=spinach deodeok-oi=oimuchim*1.5 ratatouille=gaji-bokkeum bomdong-neutari=spinach*1.2 eomuk-kongnamul=eomukbokkeum ojingeopo=jinmi sukju-matsal=sukju*1.2 yang-kkochi=lamb kiwi-juice=gold-kiwi-juice nakji-bulgogi=jeyuk*.9 yangbaechu-cho=musaengchae gamja-jjigae=gochujang-jjigae monaka=cookie pineapple-juice=mango-juice broccoli-doenjang=broccoli*1.8 haemul-deopbap=bulgogi-deopbap dubu-cutlet=donkatsu*.8 tsukune=tteokgalbi maze-soba=jajangmyeon choco-twist=bread gulbi=gajami padthai=jajangmyeon injeolmi-gwaja=cookie bibim-yachae=musaengchae*1.3 neutari-buchu=beoseot sausage-roll=bread*1.2 curry-tteokbokki=tteokbokki agwipo=jinmi sotteok-gangjeong=tteokbokki*1.1 chocolat-roll=cake aehobak-matsal=aehobak*1.2 kongnamul-matsal=kongnamul*1.2 pain-choco=bread*1.2 neutari-aehobak=beoseot buchu-changfen=mandu*.7 bungeo-ice=icecream*1.2 baek-sundae=sundae pyeonyuk=suyuk cream-curry-udong=udong*1.5 choco-bar=chocolate kongnamul-gyeoja=kongnamul*1.2 bubble-tea=milk corncheese-toast=toast ttangkong-ppang=bread mango-ade=ade moksal-yangnyeom=jeyuk dasima-mu=muguk*.6 chamnamul-mu=musaengchae clam-chowder=cream-soup jjajang-paengi=beoseot*1.4 kimchi-pizza-tangsuyuk=tangsuyuk*1.2 sherbet=icecream*.7 gul-dubu=gul-guk*1.1 bujigaengi=chwinamul
eomuk-kkochi=eomukbokkeum*1.2 myeongtae-pi=jinmi dangam-salad=fruit-salad kimchi-hambak=hamburg hotteok-ball=hotteok mac-cheese=spaghetti goguma-beombeok=gun-goguma
haemul-gyeongdan=donggeurang dalgogi-dubu=dubujorim*1.3 saeu-munamul=mu-namul*1.2 dak-daepa=dak-teriyaki gaeseong-mujjim=galbijjim*.7 rice-lentil=rice-bean ori-yeongeun=ori dakjorim=dak-teriyaki ori-danhobak=ori
donyuk-buchu=pork-yachae milktea=bubble-tea*.8 nurungji-juk=huinjuk kongnamul-kimchijuk=nakji-kimchijuk*.9 grape-pudding=fruit-pudding sujeonggwa=sikhye gochu-bugak=gimbugak bukeochae=jinmi*.8 dak-danhobak=dak-teriyaki
broccoli-matsal=broccoli*1.4 sundae-gangjeong=sundae saeu-oinamul=oi-bokkeum*1.2 kolrabi-mallaengi=mumallaengi eomuk-jeon=eomukbokkeum*1.3 dak-goguma=dak-teriyaki*1.2 ojingeo-ball=saeu-ball kongjulgi=goguma-julgi red-kiwi=kiwi
dallae-gim=gim-muchim gamja-bugak=gimbugak beoseot-sukhoe=neutari juksun-deulkkae=beoseot-deulkkae silpa-namul=spinach doraji-gangjeong=ueong-gangjeong tomato-soup=pumpkin-soup*.8 dalgogi-steak=gajami choco-pretzel=choco-twist
gochu-twigim=modum-twigim hobakseon=aehobak*1.5 yubu-jeongol=yubu-guk*1.5 jjajang-pasta=jajangmyeon grape-salad=fruit-salad kimchi-kalguksu=jang-kalguksu dasima-bap=rice-white egg-tortilla=quesadilla jogae-cheese=garibi
jjajang-jjolbokki=jjajang-tteokbokki oi-deulkkae=oimuchim*1.3 goguma-jeonggwa=goguma-jorim pyogo-gangjeong=beoseot-tangsu ori-kimchi=ori-bulgogi rose-jukkumi=jukkumi*1.2 blueberry-pie=pie bibim-udon=bibimguksu chadol-gui=la-galbi*.8
dwaeji-jjigae=gochujang-jjigae kimchi-janchi=janchiguksu uyuktangmyeon=gogi-guksu yubu-naengchae=samsaek-naengchae yangpa-cho=pachae maneuljjong-jinmi=jinmi chamchi-mu=fish-jorim*.8 strawberry-pudding=pudding jeonbok-jjim=jeonbok-gui
gochu-jangajji=yangpa-jangajji bungeo-tteok=tteok creamcheese-pie=pie jangeo-kkaseu=saengseon-kkaseu tamago-sando=sandwich somtam=samsaek-naengchae dak-gamjaguk=samgyetang*.8 matsal-gyeran=scramble baektae-bap=rice-bean
mogi-bokkeum=beoseot gam-muchim=gam-mallaengi beoseot-gui=saesongi corn-bingsu=icecream samchi-mayo=fish*1.3 tteok-dubuguk=tteokguk*.7 heart-gamja=hash-brown angbutter-tteok=chapssaltteok*1.2 haemul-deulkkae=beoseot-deulkkae*1.2
parae-almond=gimjaban*1.2 greenbean=broccoli*1.2 baengeopo=jwipo kkotjeon=hotteok*.6 pizza-toast=corncheese-toast curry-dubu=dubujorim danhobak-twigim=goguma-twigim yeongeun-saeujeon=aehobak-jeon*1.2 dak-jeon=yukjeon
kodari-siraegi=fish-jorim geonsaeu-dubuguk=dubu-saeujeot saeu-sukju=sukju-bokkeum*.7 ham-paprika=ham-gui*1.2 ori-deulkkae=oritang gajami-yuringi=yuringi buchu-yangbaechu=buchu-geotjeori gonyak-mechuri=jangjorim vienna-gratin=meatball-gratin
aehobak-dwaeji=gochujang-jjigae natto=kongjaban agedashi=dubu-gangjeong*.8 baechu-deulkkae=beoseot-deulkkae bukeo-cho=jinmi ssanghwacha=sikhye*.7 pork-gamja=gamjajorim*1.5
cheese-gamja=gamja-gratin root-bap=rice-mix gimgaru-bap=jumeokbap shabu-guk=shabu ice-bar=mango-bar tomato-oi-salad=salad donyuk-jjim=jeyuk chicken-taco=taco beoseot-eomuk=eomukbokkeum
dangmyeon-bokkeum=japchae pajangguk=gyeranguk buldak-myeon=udon-bokkeum gogi-mari=bulgogi cupbap=bibimbap choco-biscuit=cookie chaeso-jjim=baechu-jjim bulgogi-bake=sausage-roll yangbaechu-bokkeum=sukju-bokkeum
supreme-chicken=dakgangjeong cracker-chicken=ppuringkle dak-chaeso=dakgalbi samgak-gimbap=jumeokbap cream-tteok=chapssaltteok dalbam-latte=milktea algamja-gochujang=gamjajorim snow-mochi=chapssaltteok dak-tteok-gangjeong=dakgangjeong
bajirak-mu=mu-namul*1.1 creamcheese-pretzel=bagel ham-gamja=spam-gamja hongguk-bap=rice-white wanja-kkochi=meatball cheonggyeong-beoseot=cheonggyeongchae siryeal-saeu=saeu-twigim matsal-gyeoja=samsaek-naengchae choco-chewisty=donut
choco-boruppang=boruppang tomato-juice=abc-juice sotteok-pizza=sotteok*1.2 momguk=gomtang yeolmu-geotjeori=yeolmu saeu-tang=kkotgetang gogi-kkochi=sanjeok-kkochi modum-bugak=gimbugak chamchi-jjigae=kimchijjigae
broccoli-bacon=broccoli-matsal neutari-ssukgat=neutari-buchu mussam-mari=mussam oi-jangajji=yangpa-jangajji myeongran-jjigae=altang gyeran-ppang=bread*1.4 dakbal=dakgalbi buchu-deulkkae=buchu-gim marsh-croissant=croissant
jjondeuk-bread=bread ttabao=hoppang gimguk=sundubu-white eorinip-geotjeori=sangchu-geotjeori kimchi-chamchi=bokkeum-kimchi*1.4 beoljip-gamja=wedge pork-muguk=muguk danhobak-jorim=danhobak-jjim baedoraji-cha=yuja-tea
gamja-ball=smile-gamja beoseot-jangjorim=saesongi tigre=financier ojingeo-gangjeong=saengseon-gangjeong carrot-juice=abc-juice broccoli-beoseot=broccoli ori-deopbap=jeyuk-deopbap sigeumchi-dubu=dubu-muchim sora-ppang=choco-cornet
gopdoritang=dakbokkeum*1.1 modum-kimchi=kimchi buchu-namul=buchu-gim doraji-namul=doraji pizza-roll=snack-wrap putmaneul=pachae scone=muffin yangnyeom-galbi=moksal-yangnyeom mat-gamja=wedge
gold-medal=choco-ball taco-salad=nacho-salad jadu-ade=ade okonomi-katsu=donkatsu ori-salad=chicken-salad banana-salad=fruit-salad cheese-filling=chicken-tender aekmagi-cookie=cookie soboro-ppang=bread*1.2
saeu-dakgangjeong=dakgangjeong yeongeun-heugimja=yeongeun-yuja memilmuk=dotorimuk cheongsagwa-ade=ade siru-tteok=baekseolgi hobakip=kkaennip-ssam muneo-salad=saeu-salad
mandu-gratin=meatball-gratin kimchi-risotto=cream-risotto pineapple-ade=ade beoseot-gamjaguk=gamja-guk donyuk-danhobak=jangjorim kkwari-jwichae=jwipo bangeo-jorim=fish-jorim shrimp-bread=pizza-toast bread-soup=cream-soup
oi-buchu=oimuchim vienna-tteok=sausage kkaennipsun-bap=gondeurebap ueong-yubu=ueong bulgogi-baguette=bulgogi-bake vanilla-crown=eggtart haesintang=samgyetang tomato-chicory=chicory-muchim lemon-dak=dakgangjeong
sagwa-dubu=dubu-gangjeong creme-brulee=pudding milk-soda=ade hanip-sogeumgui=samgyeop saeu-dubujorim=dubujorim eomukchae-dangmyeon=dangmyeon-bokkeum tortilla-chip=nacho makchang-gui=samgyeop broccoli-jukkumi=jukkumi-muchim
danhobak-bap=gondeurebap beoseot-stew=beoseot-deulkkae daeha-jangguk=saeu-doenjang miyeok-guksu=udong broccoli-saesongi=broccoli-beoseot chocochip-pie=pain-choco ttaengcho-gogi=bulgogi gwanja-kkochi=shrimp-skewer ttalgi-yeonyu=ttalgi-salad
cream-cornet=choco-cornet pouch-ice=icecream mini-choco-ice=icecream taco-chicken=fried-chicken maesil-mojito=ade gyeran-bandal=gyeranmari broccoli-gim=broccoli-kkae sogogi-deulkkae=deulkkae-mu dak-deulkkae=deulkkae-mu
almond-milk=soymilk modum-saengchae=musaengchae dasima-saeu=dasimachae sundubu-jjim=ondubu dak-tteokbokkeum=dakgalbi goguma-saengchae=goguma-salad deulkkae-dakgalbi=dakgalbi kiwi-salad=salad jinmi-yangbaechu=jinmi
jjajang-ori=ori-bokkeum heart-seolgi=baekseolgi munchkin=donut samgyeop-chaeso=hunje-samgyeop bunmoja-bokkeum=dangmyeon-bokkeum galtteok=sotteok bibim-kalguksu=bibimguksu maple-pastry=croissant eolgari-jijim=baechu-namul
pork-bun=burger sausage-kongnamul=sausage ojingeo-steak=ojingeo pistachio-pie=pecan-pie mechuri-curry=jangjorim heugimja-juk=huinjuk apple-tart=pecan-pie agwi-twigim=saengseon-twigim pimaja=chwinamul
ssukgat-namul=ssukgat yeongeun-broccoli=yeongeun-heugimja ori-muguk=muguk dolnamul-podubu=dolnamul myeolchi-yachae=myeolchi muneo-carpaccio=muneo-salad oi-gochu=put-gochu gyeran-buchu=gyeran-bokki gogumachae-bokkeum=gamjachae
donyuk-yeongeun=jangjorim oi-paprika=oimuchim mul-tteok=tteok-kkochi jjamjja=jajangmyeon coconut-drink=juice siryeal-salad=salad danhobak-muk=dotorimuk bruschetta=garlic-bread caesar-salad=salad
chili-dog=bun-hotdog jangtteok=kimchi-jeon roll-dog=hotdog morning-sandwich=sandwich doldol-gogi=gogi-mari nakji-horong=nakji bulgogi-salad=salad
vienna-fusilli=spaghetti*.6 sangchu-chicory=sangchu-geotjeori tbone-steak=steak curry-chicken=fried-chicken rice-quinoa=rice-millet yachae-jjinppang=hoppang corn-rib=corn-butter dak-gyeoja=matsal-gyeoja yachae-gyeoja=bibim-yachae
donyuk-tteok=jangjorim cheese-bar=eomuk-bar mango-latte=strawberry-latte spam-musubi=gimbap deungsim-gui=steak bacon-kimchi=spam-kimchi neutari-ham=beoseot-eomuk mul-jjolmyeon=udong tower-steak=cheese-hamburg
mango-pie=pie peach-greentea=icetea gochutnip=chamnamul yachae-muchim=oimuchim gaji-twigim=modum-twigim mango-lassi=strawberry-smoothie gold-kiwi-pudding=shine-pudding neutari-juksun=juksun chamchi-dubuguk=chamchi-jjigae
baechu-muguk=kongnamulguk eolkeun-shabu=yukgaejang yangji-susam=galbitang jajang-dangmyeon=dangmyeon-bokkeum jajang-jjolmyeon=jajangmyeon eomukba-gangjeong=bol-eomuk meatball-tteok=meatball moksal-chaeso=moksal-steak udae-galbi=la-galbi
bamsongi-pie=pecan-pie tiramisu-tteok=cream-tteok malcha-tteok=cream-tteok tendong=donkatsu-deopbap broccoli-sagwa=broccoli-kkae tomato-jeorim=tomato-hwangdo bear-manju=hodu-gwaja podu-ade=ade passion-ade=ade
sebal-gim=sebal butter-bar=financier yeonjulgi=goguma-julgi tteok-pizza=sotteok-pizza shine-cup=jelly ueong-kimchi=ueong buchu-pa=buchu-geotjeori kkosiraegi-kongnamul=kkosiraegi sukju-naengchae=sukju-matsal
donyuk-mu=jangjorim ttalgi-ade=ade tropical-ade=ade baby-crab=saeu-twigim ice-sand=icecream sagwa-oi-kkae=oi-sagwa soboro-deopbap=bulgogi-deopbap mixberry=blueberry-juice basil-ciabatta=sandwich
dwaejiba-ppang=choco-twist buldak-deopbap=jjimdak-deopbap tteokgalbi-mayo=mayo-deopbap dallae-bae=oi-bae hwangcheese-pie=creamcheese-pie bear-choux=choux choco-cream-tteok=choco-chapssal tot-mu=parae-saengchae rice-latte=milk
kongnamul-sigeumchi=kongnamul meat-pie=shrimp-potato-pie muk-mallaengi-salad=mukmallaengi corn-latte=goguma-latte corn-nugget=corn-ball kongnamul-tot=kongnamul gyeongwa-jorim=ttangkong-jorim jangeo-twigim=jangeo-kkaseu juksun-cho=juksun
oibae-songsong=oi-kkakdugi honghap-dangmyeon=jjamppong-guk fish-tangsu=tangsuyuk
gimssam-chamchi=crab-salad*1.3 choco-sand=choco-biscuit hikama=musaengchae sigeumchi-yubu=spinach*1.5 geundae-gochujang=geundae donkatsu-salad=chicken-salad oi-white=oimuchim oi-chicory=sangchu-geotjeori honghap-dubu=geonsaeu-dubuguk
ureong-yachae=golbaengi garibi-bap=rice-white gaji-tangsu=beoseot-tangsu bun-cha=bibimguksu gogalbi=godeungeo-kimchi daepae-pachae=jeyuk*1.1 jjeuran=kimchi*.6 kkotdoritang=jjimdak juicycool-ade=ade
bichobi=choco-biscuit achim-haetsal=sikhye soup-curry=curry rice-yusaek=rice-black vegan-tangsu=tangsuyuk*.9 mara-chicken=mala-xiangguo*1.2 yachae-sagwa=sangchu-geotjeori*1.2 rakkyo-cutlet=chicken-katsu*1.1 bulgogi-samsa=hotteok-pie
lemon-mu=mu-pickle mussam-chae=mussam tteok-pork=bulgogi*1.2 rice-yeongji=rice-white danish-pie=hotteok-pie algamja-gangjeong=gamjajorim*1.2 ongsimi-bokki=tteokbokki frank-kkochi=sausage-gui choco-castella=fresh-castella
gulbipo-jeon=dongtae-jeon boomba-myeon=pasta-cream egg-katsu=chicken-katsu coq-au-vin=dakjorim*1.1 chamkim-hammari=kimchirice samsaek-cho=musaengchae sigeumchi-corn=spinach*1.4 pizza-ball=cheeseball sangchu-kongnamul=kongnamul
bulgogi-cheese-bread=bun-hotdog donyuk-gaji=bulgogi*.9 muneo-ppang=bungeoppang oi-kongnamul=kongnamul chicory-pineapple=sangchu-geotjeori*1.2 malcha-latte=goguma-latte gwiri-nut-salad=salad*1.5 agwi-tteok=fish-tangsu mapa-gamja=pork-gamja
kiwi-cup=gold-kiwi-pudding beoseot-galbi=beoseot-gui rice-ssuk=rice-white gimjaban-deopbap=rice-white*1.1 bulnak-juk=sogogi-juk ttalgijam-pie=hotteok-pie bacon-scramble=scramble*1.2 hongeo-jjigae=ojingeo-jjigae kongnip-kimchi=kkaennip
granola-nut=gyeongwa-jorim crami-naengchae=matsal-gyeoja somyeon-dallae=bibimguksu*.4 corn-patppang=bungeoppang kkaennip-twigim=modum-twigim sangchu-twigim=ojingeo-twigim crookie=marsh-croissant dubu-myeongran=geonsaeu-dubuguk arancini=cheeseball*1.2
sebal-jeon=haemul-pajeon*.8 dongtae-ball=saengseon-twigim gamja-ham-gui=ham-gamja japchae-hotteok=hotteok choux-pie=choux chamchi-kimchijjim=kkongchi-kimchi ori-naengchae=ori-salad rice-khorasan=rice-barley mosi-tteok=tteok
ohyang-dak=dakjorim galbi-kimchi-tteok=deunggalbi-kimchi daege-tang=crab-soup choco-ssal-gwaja=choco-biscuit albap-ssam=crab-salad cheese-tteokmari=bacon-tteok hobak-dubuguk=geonsaeu-dubuguk ttalgi-seolgi=baekseolgi gul-munamul=bajirak-mu
haemul-bokkeum=haemul-deopbap*.4 gangnang-jorim=kongjaban mara-jjimdak=jjimdak ojingeo-kkwari=agwipo*1.1 gammallaengi-salad=salad*1.4 pine-banana-salad=fruit-salad berry-juice=juice gat-doenjang=geundae galbi-tteokssam=gungjung-tteok
jjajang-beombeok=jajangmyeon jeopjjak=gomtang rice-carrot=rice-white
mujigae-tteok=baekseolgi mu-jorim=mu-namul*1.4 yangbaechu-kkaennip=sangchu-geotjeori ongsimi-gogi=pork-gamja saealsim-mandu=gungjung-tteok broccoli-almond=salad*1.6 tortilla-ssam=salad*2 muneo-cho=golbaengi dak-cheese-tteok=dak-tteokbokkeum*1.2
mayo-chicken-spicy=fried-chicken*1.1 chamchi-baechu=daepae-baechu*.6 tangerine-ade=ade salmon-salad=ori-salad*.8 curry-dangmyeon=curry jjagyechi-deopbap=jjajang-bap*1.2 nurungji-twigim=fried-chicken dubu-tomato=salad*1.6 gamja-yangnyeom=gamjajorim*1.2
cone-ice=icecream*1.3 sujebi-gomtang=samgyetang kimchi-cheese-steak=steak aehobak-yangpaguk=mu-namul*.6 yeongeun-jeon=haemul-pajeon*.7 curry-fish=saengseon-twigim yogurt-yakgwa=yogurt-cup*1.2 carbo-ori=ori-bokkeum*1.2 japchae-eomuk=eomuk-jeon
samtae-tang=geonsaeu-dubuguk ogok-tangsu=tangsuyuk yangbaechu-spam=spam-mayo hunjedak-buchu=ori-bokkeum*.9 cream-jjampong-juk=jeonbokjuk*1.3 podubu-sukju=dubu-cutlet*.6 minari-daepae=daepae-baechu dakmoksal-bokkeum=dakjorim cream-dip=choco-biscuit
pastry-dog=bun-hotdog sarada-ppang=bun-hotdog mukeunji=kimchi*.8 kimchi-galbi-jjigae=dwaeji-jjigae sogogi-tteokjjim=galbijjim*.8 gaji-bugak=gaji-twigim*.8 peach-oolong=ade*.7 gimjaban-bar=jumeokbap*.7 todalbok=scramble
tangerine-tart=hotteok-pie orange-ade=ade hunje-mechuri=jangjorim*.8 heugimja-dubu=salad*1.9 eomuk-muchim=eomuk-jeon*.8 broccoli-eomuk=broccoli-matsal yangpa-maneul-gui=mu-namul broccoli-bacon-salad=broccoli-bacon kimchi-pizza-hambak=hamburg*1.2
gajami-gangjeong=fish-tangsu muneo-kkwari=golbaengi kkaennip-gogi=donggeurang*1.1 minari-muk=muk-salad herb-chicken=dakjorim jokbal-deopbap=jeyuk-deopbap danhobak-muchim=gamjajorim*.8 mini-cream-cake=chocopie hobak-siru=siru-tteok
macadamia-choco=cookie triple-berry-pie=hotteok-pie tuwoomba-gnocchi=pasta-cream gamja-gnocchi=pasta-cream hot-chicken-ha=fried-chicken*1.1 ge-bap=rice-white*1.15 gompi=mu-pickle*.6 gopchang-tteok=dak-tteokbokkeum*1.1 shrimp-chips=saeu-twigim
dak-deopbap=jjimdak-deopbap gogimari-yachae=bulgogi*1.1 ojingeo-butter=agwipo*1.1 sundae-cho=dak-tteokbokkeum*.8 dubu-bokkeum=dubujorim ureong-juksun=golbaengi garlic-rusk=castella ttalgi-nurungji=ssal-gwaja dubu-spam=dubu-cutlet*1.2
maneuljjong-deopbap=jeyuk-deopbap mechuri-matsal=crab-salad*1.3 ttalgi-pastry=marsh-croissant sukju-pyogo=kongnamul rice-danhobak-chal=rice-mix*1.1 caramel-stick=hotteok-pie cheongpo-sogogi=geonsaeu-dubuguk chamomile=ade*.1 gaji-doenjang=gaji-bokkeum
chicken-wrap=snack-wrap mu-naengchae=musaengchae peanut-butter=nuts baumkuchen=castella scotch-egg=donggeurang*1.6 nabi-ojingeo=agwipo crepe-fruit=crepe-cake compote=fruit-salad*.7 oi-myeongran=oimuchim*1.4
oreo-mascarpone=yogurt-pudding*1.5 angbutter=bun-hotdog ham-gamjajeon=haemul-pajeon*.8 pulled-deopbap=jeyuk-deopbap kkosiraegi-jeon=haemul-pajeon*.7 dallae-ureong=golbaengi banana-choco=banana*1.2 egg-katsu-sando=sandwich curry-naan=hotteok*1.1
donkatsu-nabe=dwaeji-jjigae*1.2 kongnamul-jjigae=sundubu*.8 corncheese-steak=steak*1.1 doldol-gangjeong=tangsuyuk dubai-tteok=tteok sigeumchi-kolrabi=spinach sigeumchi-bacon=broccoli-bacon goguma-roll=castella chamnamul-paengi=spinach*.9
pepperoni-dog=bun-hotdog*1.2 sogogi-yangsongi=bulgogi dacquoise=cookie mujangajji-bap=jumeokbap*.8 dak-saeu-jjim=jjimdak neutari-kkaemayo=beoseot*1.4 sogogi-cheong=bulgogi*.9 yeongyang-tang=galbitang apricot-ade=ade
honghap-jjigae=ojingeo-jjigae cheeseball-kkochi=cheeseball deulgireum-dangmyeon=japchae*.9 broccoli-sagwa-salad=salad*1.6 ppeong-cream=icecream chamchi-gochujang-bap=kimchirice rose-dakbokki=rose-jjimdak curry-dak-twigim=fried-chicken*1.1 nacho-chicken=fried-chicken*1.1
mochi-twist=kkwabaegi tot-oi=parae-saengchae saeu-gui=shrimp-skewer dasima-jeotgal=parae-saengchae*.8 broccoli-cauli=broccoli-kkae baechu-janggguk=geonsaeu-dubuguk*.8 angeum-tteok=tteok bacon-cheese-gamja=ham-gamja*1.1 herb-samgyeop=samgyeop
gyeran-jukbap=yachaejuk*1.1 chocolat-pie=hotteok-pie kolrabi-jukkumi=golbaengi onion-dog=hotdog bakkute=galbitang yukgaejang-jeongol=yukgaejang broccoli-dasima=broccoli-kkae*.7 sseumbagwi=buchu-geotjeori agwi-tang=ojingeo-jjigae
jeonbok-muchim=golbaengi chamchi-gimssambap=gimbap mandu-jorim=mandu gogumachae-gwaja=goguma-twigim*.8 hambak-deopbap=steak-deopbap choco-malcha=goguma-latte*1.1 nasi-goreng=friedrice*1.1 eomuk-kkaennip=eomuk-jeon*.8 paengi-twigim=modum-twigim
daepae-udon=jeyuk-deopbap sangchu-julgi=spinach*.7 choco-gangnaengi=choco-biscuit cheong-sukhoe=spinach dragonfruit=fruit-salad*.8 soboro-bap=soboro-deopbap*.9 ttalgi-pie=hotteok-pie*1.1 samsaek-kong=salad*2 gamja-tteok=tteok
matsal-ham-jeon=sausage-jeon daege=shrimp-skewer*1.1 tteokgalbi-mari=tteokgalbi*1.2 bong-eomuk-twigim=eomuk-jeon*1.2 odi-pudding=grape-pudding jeonji-deopbap=jeyuk-deopbap buchu-yangpa-salad=buchu-geotjeori yogurt-salad=fruit-salad cream-bacon-beoseot=beoseot*2
bunmoja-jorim=jjimdak bajirak-muchim=golbaengi mara-ball=dakgangjeong putmaneul-ojingeo=ojingeo-cho noodle-tteok=tteokbokki ojingeo-tangsu=tangsuyuk samgyeop-deopbap=jeyuk-deopbap tteok-sundae-gangjeong=sundae saeu-ball-salad=chicken-salad
fried-tteok=tteok-kkochi curry-finger=donkatsu parae-saeu=gimjaban kkokko-tendong=mayo-deopbap jjokpa-sukhoe=pakimchi jokjjim-cheese=dakgalbi chamchi-yachae=eomukbokkeum kolrabi-dangam=musaengchae ham-sukju=sukju-bokkeum
toran-jorim=gamjajorim sigeumchi-paprika=spinach
mul-saesongi=miyeok-cho saesongi-cho=beoseot gat-jangajji=gat-kimchi popcorn-salad=chicken-salad asparagus-butter=broccoli*2 corn-twigim=modum-twigim bugak-mix=gimbugak nokdu-juk=yachaejuk kkwari-deopbap=jeyuk-deopbap
shio-buchu=buchu-geotjeori ttalgi-bruschetta=toast eomuk-chae-twigim=eomukbokkeum*1.4 dak-dangmyeon-jjim=jjimdak delimanjoo=hodu-gwaja cheonsachae=cabbage-salad ganjang-muchae=mumallaengi rice-tot-mu=rice-white gochu-dwaeji-twigim=donkatsu
minari-ganghoe=beoseot jalapeno-steak=hamburg sagwa-vitamin=sangchu-geotjeori daege-butter-bap=ge-bap baekmogi-naengchae=beoseot yeoneo-deopbap=jangeo-deopbap ttalgi-tart=tangerine-tart myeolchi-deopbap=jumeokbap gonyak-sagwa=gonyak
baguette-sand=sandwich cheese-goguma=matang rakkyo=pickle moksal-gap=jeyuk avocado-salad=salad*1.5 sukju-myeon=udon-bokkeum udon-salad=udon-bokkeum*0.8 rice-gamja=rice-corn cola=icetea
goguma-bar=icecream gullim-mandu=mandu chonamul-naengchae=kongnamul pork-steak-bokkeum=chop-steak spam-gamja-jjigae=gochujang-jjigae yangbaechu-kimchi=kimchi mandu-beombeok=bibim-mandu al-katsu=donkatsu kimchi-cheese-bap=kimchirice*1.1
corn-yachae-gui=corn butter-drumstick=fried-chicken janpa-neutari=beoseot basil-bacon-tteok=gungjung-tteok schnitzel-deopbap=mayo-deopbap cheong-yuja=sangchu-geotjeori ham-yachae=sausage jukkumi-silpa=yeonpotang poke-shrimp=bibimbap
hangjeongsal=samgyeop katsu-ketchup=donkatsu kodari-twigim=saengseon-kkaseu blueberry-parfait=yogurt-cup*1.3 arong-jeongol=shabu bengeul-sausage=sausage kongguk=soymilk kkodeul-myeon=janchiguksu tteok-twi-sun=tteokbokki
dubu-ssukgat=dubu-muchim yangbaechu-slaw=cabbage-salad dakmoksal-gui=chicken-steak oi-sogogi=aehobak miyeok-bugak=gimbugak sundubu-deulkkae=sundubu-white montblanc=croissant gap-kkosiraegi=ojingeo-cho penne-gratin=spaghetti
dubu-buchu=dubu-gui eomuk-gamja-jjigae=gochujang-jjigae haecho-kongnamul=kongnamul rice-broccoli=rice-white goguma-chip=goguma-twigim aeneutari-matsal=beoseot yangbaechu-steak=yangbaechu*2 eomukjuk=yachaejuk saeu-hobak-jjigae=gochujang-jjigae
yangbaechu-rapee=pickle yeoneo-kkae=salmon paengi-jorim=beoseot galnaktang=gomtang*1.3 garaetteok-gui=jeolpyeon goguma-mallaengi=gotgam youtiao=churros mangosteen=grape bacon-gui=ham-gui
gulgimguk=miyeokguk bulgogi-sotbap=bulgogi-deopbap*0.85 maesaengi-jeon=buchimgae taco-rice=bulgogi-deopbap
yangpa-ring=modum-twigim saeuball-yaki=takoyaki hobakchae-guk=beoseot-tang bugeochae-jorim=jinmi tandoori-steak=chicken-steak shrimp-morning=burger*0.8 mongshell=chocopie oi-mulkimchi=oisobagi eonyang-jeon=yukjeon
jangjorim-butter-bap=bulgogi-deopbap eomuk-kkochi-jjim=eomuk-kkochi flower-ham-jeon=ham-gui*1.1 chamoe-jangajji=mu-jangajji baked-chicken=chicken-steak watermelon-juice=subak-hwachae doenjang-mayo-go=fish*1.2 galbi-twigim=donkatsu black-potato=swirl-potato
mogi-cho=beoseot salmon-lettuce=salmon-salad oreo=cookie agwi-ball=saengseon-kkaseu tiger-shrimp=saeu-gui pimang-kkotppang=gochu-japchae gul-jeon=dongtae-jeon gyeran-miyeokjuk=yachaejuk goguma-tteok-mattang=matang
golbaengi-guksu=bibimguksu dak-steak-yachae=herb-chicken broccoli-danggeun=broccoli-eomuk*0.7 ojingeochae=jinmi jukkumi-kongnamul=agujjim eomuk-gochujang=eomuk-muchim tteokgalbi-jjim=tteokgalbi rice-noksaek=rice-green kale-ssam=yangbaechu
gui-pineapple-salad=fruit-salad chadol-sukju=sukju-bokkeum bulgogi-yachae-salad=chicken-salad galbi-ugeoji=galbijjim tomato-yangpa=tomato*1.3 hwangtae-sundubu=sundubu-white broccoli-sauce=broccoli-almond vege-ham-jeon=ham-gui yuja-musaengchae=musaengchae
sausage-pizza-ppang=pizza dakgamja-gochujang=dakbokkeum jjamppong-mandu=mandutguk gamja-eomuk-gangjeong=gamjajorim*1.4 heart-yeongeunjeon=yeongeun-jeon carbo-dak-goguma=dakgalbi jukini-bokkeum=aehobak*1.5 bangpung-cho=chwinamul mosi-muguk=jogaetang
dak-oi-naengchae=chicken-salad choux-danish=croissant maeun-samgyeop=samgyeop open-sandwich=sandwich*0.7 hobakgoji=aehobak ssamchu-kolrabi=sangchu-geotjeori albaechu-gui=ssam-baechu*1.5 chicory-lettuce=sangchu-geotjeori nakji-cho=ojingeo-cho
teri-samgyeop=donyuk-teriyaki gaji-hobak-doenjang=gaji dak-yachae-cheese=dakgalbi daege-ttakji-bap=ge-bap sangchu-jeolgi=sangchu-geotjeori bbq-pork-gui=samgyeop buldak-sujebi=sujebi*1.3 nut-yogurt-salad=yogurt-salad dubu-silpa=miso-guk
rice-rye=rice-barley gap-broccoli=ojingeo-cho bangpung-doenjang=chwinamul coco-pudding=pudding egg-shrimp-buchu=scramble pink-lemonade=ade sogogi-aehobak=aehobak*1.4 gat-pork-jjigae=kimchijjigae spam-gamja-jorim=ham-gamja
myeolchi-gangjeong=myeolchi saesongi-broccoli=saesongi buchu-salad=buchu-geotjeori agwi-malgeun=jiri lemon-posset=pudding tomato-hotpot=malatang dolnamul-bae=sangchu-geotjeori kkwari-gamja=gamjajorim basil-oi=oimuchim
deungppyeo-guk=gamjatang rice-ueong-pyogo=kongnamulbap sigeumchi-danggeun=spinach rice-gondre-sogogi=gondeurebap satae-jjigae=gochujang-jjigae
gogi-twigim-gangjeong=tangsuyuk kkultteok-goguma=matang bam-sikppang=bread salsa-nacho=nacho chamchi-cupbap=chammayo gyeran-yangpa=scramble garae-eomuk-jeongol=eomukguk*1.3 corn-chicken-gamja=fried-chicken rice-kkae=rice-white
galbi-pasta=spaghetti gam-yangnyeom=gotgam sogogi-naengi-bap=gondeurebap choco-boston=donut snowball-cookie=cookie mango-banana=fruit-salad breaded-saeujeon=dongtae-jeon cream-curry-dak=jjimdak tteokgalbi-tortilla=snack-wrap
smore-cracker=cookie dakdari-hunje=chicken-steak naengmyeon-muchim=bibimguksu cheese-katsu-kkochi=donkatsu rice-nokcha=rice-white bae-geotjeori=musaengchae makhani-deopbap=curry matsal-twigim=modum-twigim pineapple-yangpa=pineapple
gopchang-bokkeum=sundae galette=pizza*0.8 yaksik=rice-sticky*0.5 chicken-gangjeong-kkochi=dakgangjeong paprika-doenjang=gochu mara-rose-tteok=tteokbokki*1.2 ribbon-pie=pie choco-danish=croissant bbq-naengchae=chicken-salad
egg-drop=toast*1.2 ciabatta-sand=sandwich mu-sogogi-bap=kongnamulbap gamja-crunch=cheeseball chicken-ball=fried-chicken broccoli-saeujuk=yachaejuk jjimdak-tteok=jjimdak deodeok-jangajji=deodeok kkwari-twigim=modum-twigim
cream-pasta-bokki=pasta-cream gogi-mari-gui=bulgogi gonyak-eomuk=eomukbokkeum jjokpa-ganjang=buchu-geotjeori eonyang-steak=tteokgalbi ice-gyeongdan=injeolmi mukeunji-ssam=mukeunji galman-tang=gomtang*1.4 dak-hunje-salad=chicken-salad
ganache-tart=tangerine-tart corn-mayo-dog=hotdog ojingeo-kkaennip-jeon=kkaennip-jeon almond-dubu-chip=gwaja gamgyul-chip=gwaja*0.5 chili-dak=dakgangjeong butadon=jeyuk-deopbap sogogi-miyeokjuk=yachaejuk yangbaechu-yuja=cabbage-salad*0.7
yongari-salad=chicken-salad kodari-tteok-jorim=saengseon-gangjeong konggogi-gui=bulgogi*0.8 choco-hobaktteok=chapssaltteok kongnamul-jorim=kongnamul mechuri-saesongi=jangjorim songi-kongnamul=kongnamul eohyang-haemul=ojingeo buldak-gratin=dakgalbi
jjura-xiangguo=mala-xiangguo byeongeo-jorim=saengseon-kkaseu*0.7 gamja-saesongi=albutter mu-malgeunguk=beoseot-tang yeongeun-cheese=yeongeun dongpo-deopbap=jeyuk-deopbap*1.1 ssukgat-dubuguk=dubu-saeujeot dakcheese-deopbap=dakgalbi*1.6 yeonip-bap=rice-sticky
khao-kha-mu=jeyuk-deopbap saeu-ceviche=salad*1.2 huin-kkakdugi=baekkimchi halama-chicken=mayo-chicken-spicy cheese-roll-ppang=bread tangsu-naengchae=mu-naengchae cheddar=cheese-stick*0.4 janpa-muguk=beoseot-tang deodeok-saengchae=doraji
modum-tteok=tteokbokki cripy-bite-kkochi=dakkochi maesil-oi=oimuchim broccoli-tomato=broccoli-almond donyuk-jorim=jeyuk baekmogi-mara=mala-xiangguo bunmoja-gonyak=tteokbokki*0.8 yeolmu-sancho=yeolmu-namul minari-kongnamul=kongnamul
tomato-gamja-soup=broccoli-soup beoseot-kongnamul=kongnamul saeutwigim-salad=saeu-ball-salad gyeranjuk=yachaejuk shabu-beoseot-jeongol=shabu ttaengcho-gogi-bap=jumeokbap kkanpung-shrimp=kkanpung-saeu dallae-muchim=buchu-geotjeori dangam-bae=musaengchae
dalgogi-jeon=dongtae-jeon nakji-jeon=buchimgae oliolio-gamja=albutter cronut=donut nama-choco=chocolate cream-pie=chocopie miyeok-oi-salad=miyeok-cho muesli-silchi=myeolchi sogogi-jjim=galbijjim
broccoli-dubu-salad=dubu-tomato ongsimi-tteokguk=tteokguk crepe-roll=crepe-fruit*0.6 paju-tang=galbitang*0.7 ppotto-pie=gwaja toran-beoseotguk=deulkkae-mu matsal-bokkeum=eomukbokkeum cheong-neutari=cheonggyeongchae cinnamon-pastry=croissant
chili-bacon-salad=salad*1.4 torandae=gosari pastry-sausage-sand=pastry-dog tarae-gwa=yakgwa usamgyeop-baechu=bulgogi sigeumchi-gotgam=spinach sogogi-danhobak=sogogi-yangsongi herb-yachae=camping-gui garlic-dak-steak=chicken-steak
ssukgat-gim=ssukgat-namul wolgwachae=gungjung-tteok biji-kimchi=kkakdugi pizza-steak=hamburg*1.1 bulgogi-pocket=sandwich mojaban-mu=musaengchae deunggalbi-gangjeong=pokrib ori-steak=ori ojingeo-sundae=sundae
naengi-jogae=golbaengi*0.7 kong-katsu=donkatsu*0.9 ojingeo-katsu=saengseon-kkaseu namul-gyeoja=sukju shrimp-katsu=saeu-kkaseu mu-maeun-jorim=mu-jorim tropical-pudding=pudding cider=zero-soda myeongran-algamja=albutter*1.2
dubu-yangnyeom=dubujorim lemonade-lime=lemon-juice heart-kamaboko=eomuk-bar pizza-crepe=quesadilla galbisal-steak=chop-steak cheese-gratin=lasagna*0.8 half-chicken=tongdak plum-lemonade=jadu-ade jjamppong-dubu=sundubu
matsal-jeon=gyeranmari galbi-dak=chicken-steak jwipo-muchim=jinmi broccoli-dubunamul=broccoli-dubu deulkkae-doraji=doraji doenjang-pork=jeyuk mochi-ball=chapssaltteok rice-red-chal=rice-sticky jungsik-steak=chop-steak
buldak-algamja=albutter*1.2 ham-buchu-jeon=buchimgae rice-danhobak-ssal=rice-corn agwi-yeot=saengseon-gangjeong yangbaechu-namul=yangbaechu*1.5 beoljip-galbi=samgyeop rice-ogok-bam=rice-mix*1.1 kkodeulmuk=dotorimuk mechuri-broccoli=broccoli-kkae
janggak-galbi=dakdari kkanpung-samchi=fish papaya-muchim=somtam kkaessun-deulkkae=kkaennip-namul kongnamul-matsal-cho=kongnamul bacon-aehobak=aehobak*1.4 yangsongi-gamja=albutter
kong-ttaengcho=kongjaban namhaecho=spinach gamjachae-eomuk=gamjachae ori-maneul=ori broccoli-deulkkae=broccoli-almond bomdong-oriental=sangchu-geotjeori muldog-tang=eomukguk*1.3
herb-chaeso-dak=herb-chicken cheese-stick-ppang=bread corn-manju=castella yuksaek-steak=hamburg sigol-cake=cake jjunak=jukkumi sangchu-oi=sangchu gukbap-pork=gomtang nurungji-kkae=croissant
mandu-gimmari-sundae=modum-twigim dubu-stick=dubujorim baechu-saengchae=baechu-geotjeori spicy-dakdari=dakdari eomuk-bar-ojingeo=eomuk-bar eotang=chueotang sagwa-oi-yuja=oi-sagwa yangbaechu-oi-ssam=yangbaechu kkodeul-mu=mumallaengi*0.7
ojingeo-chaeso=ojingeo-cho galbi-bossam=chicken-steak soboro-pork-bap=jeyuk-deopbap ongsimi-tteokbokkeum=tteokbokki*0.9 caramel-pretzel=popcorn gyeongjang=jeyuk aehobak-buchim=buchimgae ssam-bulgogi=bulgogi garaetteok-cheese=garaetteok-gui
mini-icecone=icecream gul-baechu-jjim=yangbaechu*1.6 jjolmyeon-jajang=jajangmyeon*0.6 ori-ssam-muchim=ori bomdong-saengchae=baechu-geotjeori gap-kkochi=ojingeo muneo-ball=eomuk-bar parae-kkae=gimjaban ojingeo-solbang=ojingeo
smoke-ham-jeon=ham-gui*1.1 moksal-steak-bap=jeyuk-deopbap curry-chicken-gui=chicken-steak tongmaneul-gui=camping-gui honghap-saeu-tang=jogaetang jeonji-fan-gui=samgyeop dak-yak-jorim=jjimdak gogi-twigim=tangsuyuk cheese-tomato-dubu=dubujorim*1.3
gochu-yangpa=gochu pig-ppang=bread yet-dosirak=kimchirice double-cheese-steak=hamburg*1.1 kimchi-katsu-nabe=kimchijjigae*1.5 custard-cake=castella yet-tongdak=fried-chicken crouton-salad=salad apple-yogurt-salad=fruit-salad
rice-beoseot-ssal=gondeurebap pineapple-paot=friedrice coconut-shrimp=saeu-kkaseu corncheese-bun=bread honey-wing=dakbong eotteok-ham=eomuk-bar myeongran-guk=dubu-saeujeot mumal-jinmi=mumallaengi rice-gimgaru=jumeokbap
cranberry-danhobak=sweetpumpkin-salad japchae-pasta=japchae bulgogi-noodle=bulgogi*1.2 gamasot-chicken=fried-chicken curry-dak-jorim=jjimdak mucheong-jorim=siraegi spam-dubu-mayo=chammayo almond-cream-pretzel=creamcheese-pretzel paengi-miso=miso-guk
yuja-sagwa-chicory=sangchu-geotjeori mara-junghwamyeon=udon-bokkeum hodu-sundubu=sundubu-white mandarin-chicory=sangchu-geotjeori seoritae-gonyak=kongjaban*0.8 nugget-gui=chicken-tender corn-half-chicken=fried-chicken*1.1 kkaiyang=chicken-steak nut-jorim=myeolchi
choco-stick-pie=pie yangsongi-cho=beoseot yangnyeom-rice=mayo-deopbap oi-tomato-jeorim=oimuchim goguma-cheese-katsu=donkatsu*1.1 yachae-hoppang=bread sutbul-dak-jorim=dakgalbi jjamppong-yeondubu=sundubu fusilli-bokkeum=spaghetti*0.8
ojingeo-broccoli=ojingeo-cho sigeumchi-bacon-bokkeum=spinach*1.5 eggjeon-neobiani=tteokgalbi dakansim-gangjeong=dakgangjeong tomato-stew-bread=chop-steak bangak-gui=tongdak whopper=burger*1.2 kkalamansi=lemon-juice choco-songi=choco-pretzel
creamcheese-bake=chicken-steak long-ojingeo=modum-twigim gamja-ganjang=gamjajorim hongge-bap=ge-bap lamb-rack=chop-steak saengyachae-geot=sangchu-geotjeori broccoli-mechuri=broccoli-kkae royal-shrimp=kkanpung-saeu choco-mochi=chapssaltteok
garlic-naan=bread gogitjip-jjigae=doenjangjjigae shine-orange=fruit-salad namnomul-galbi=galbijjim dakgaseum-jang=jangjorim usam-onmyeon=gogi-guksu china-pork-jorim=jangjorim*1.6 granola=gwaja*1.2 aehobak-cho=aehobak
pig-ice=icecream cheese-tteok-bokkeum=tteokbokki sundubu-gesal=scramble*0.8 kimchi-dang-bap=kimchi-deopbap chamchi-kimchi-bap=kimchi-deopbap gyeran-gwaja=cookie choco-seolgi=baekseolgi gochu-yangnyeom=gochu bibim-namul=spinach
yeondubu-gochu=mapa jogaesal-chaeso=golbaengi gamja-macaroni=gamja-salad geguk-ji=kkotgetang dubu-garlic-bun=garlic-bread bbq-suyuk=suyuk doraji-jinmi=jinmi bulgogi-ciabatta=sandwich juksun-bokkeum=juksun
yubu-bokkeum=eomukbokkeum potato-flake-chicken=fried-chicken dak-ganjang-bokkeum=jjimdak cheese-gamjachae-jeon=gamja-jeon gamdongran=boiled-egg kkaejuk=yachaejuk jjamppong-pork=jeyuk mandu-sujebi=mandutguk cookie-cream-cake=cake
gaji-gangjeong=gaji-twigim berry-sand=cookie udo-ddangkong=injeolmi jangteo-guk=yukgaejang gamja-pork-fry=tangsuyuk buldak-jorim=dakgalbi pita-cheese=bread brioche-muffin=sandwich*1.2 eomuk-tangsu=tangsuyuk
wanja-gui=tteokgalbi pita-sand=sandwich danhobak-honey=danhobak-jjim buwurst=ham-gui jjongjjong=kimchi deungppyeo-gamja=galbijjim honey-cake=castella veg-nugget=chicken-tender*0.8 matsal-broccoli=broccoli-dubu
kongnamul-ham=kongnamul deulkkae-munamul=mu-namul danhobak-nut=danhobak-jjim takoyaki-bar=takoyaki daksal-chaeso=chicken-salad gim-jangajji=gimjaban halapeno-chicken=dakgangjeong honey-pretzel=creamcheese-pretzel yogurt-salt-bread=salt-bread
dog-roll=hotdog tongdwaeji-gui=samgyeop dak-tteok-gui=dakgalbi sausage-tteokbokkeum=sotteok-gangjeong cheese-dakbulgogi=dakgalbi white-roll=cake yangbaechu-danggeun=yangbaechu toast-kkochi=toast mocha-bread=bread
galchi-jeon=dongtae-jeon neutari-hobak-saeu=aehobak gamja-goguma-gratin=gamja-gratin maneul-kkaseu=donkatsu baechu-deulkkae-mu=baechu-namul
yangsongi-gui=beoseot geumgyul-ade=ade mu-dangmyeon=mu-namul sogogi-buchu-salad=bulgogi-salad duyu-myeon=dubujorim neutari-deulkkae=neutari beoseot-muguk=beoseot-tang hash-gamja-gui=hash-brown cheese-corn-gui=corn
yuja-lemon=lemon-juice rice-seori-bam=rice-bean jangeo-king=jangeo-gangjeong lychee-juice=ade sotteok-roll=sotteok-gangjeong neutari-sogogi-guk=gyeongsang-muguk choco-pastry=croissant chili-fries=gamja-twigim*1.3 kimchi-sundae=sundae
kkae-namul=kkaennip-namul kkongchi-siraegi=godeungeo-siraegi corn-matsal-jeon=gyeranmari samsaek-gyeojachae=musaengchae ice-ade=ade spicy-beoseotguk=beoseot-maeuntang dachae-bae=sangchu-geotjeori parae-gedari=modum-twigim sangchuchae=sangchu
tropical-juice=juice dubu-gogi-jorim=gogi-dubujorim mildeok-jajang=jjajang-tteokbokki matsal-ham-chae=eomukbokkeum chicken-nanban=mayo-chicken-spicy hunje-jokbal=jokbal chawanmushi=gyeranjjim gogimari-twigim=donkatsu butter-roll=bread
kkulppang=hoppang bacon-kamaboko=eomuk-bar jungwha-bibim=jeyuk-deopbap kkomak-bap=gondeurebap corn-mayo-hash=hash-brown ojingeo-mujorim=ojingeo-kkwari gimbap-jeon=gimbap dak-cracker=fried-chicken sausage-sarada=hotdog
milk-tea=milktea double-meat-pie=meat-pie myeolchi-almond=myeolchi jansaeu-muguk=saeu-muguk dubu-gamja-gochuguk=gochujang-jjigae kongnamul-muchae=kongnamul ogyeopsal=jeyuk danhobak-cheese=danhobak-jjim gongbao-shrimp=kkanpung-saeu
curry-katsu-bap=curry*1.5 milk-twigim=cheeseball chamchi-kkaennip-jeon=kkaennip-jeon sasaek-muk=dotorimuk katsu-sand=sandwich*1.3 kimchi-spam-bap=kimchi-deopbap ssam-gochu=sangchu ojingeopo-muchim=jinmi ori-slice=ori
kkwari-ganjang=kkwari-jjim saeu-broccoli=kkanpung-saeu butter-ball=chapssaltteok alltime-bam=gunbam ueong-tteok=ueong*1.3 chickpea-salad=salad*1.4 sushi-donut=jumeokbap dak-yachae-bokkeum=jjimdak oi-stick=oi
ojingeo-hoe=ojingeo-cho hongjinmi=jinmi jipai-gui=fried-chicken fork-rib-steak=hamburg dak-kimchi-gui=dakgalbi mechuri-salad=gamja-salad deulkkae-mubaechu=deulkkae-mu corncheese-bread=toast fish-brown=saengseon-kkaseu
ciabatta=bread tomato-slice=tomato melon-latte=milktea dak-kimchi-jorim=dakbokkeum carrot-soup=broccoli-soup algamja-kkochi=albutter jogaesal-muguk=jogaetang goguma-sagwa-salad=gamja-salad bread-rusk=gwaja
jamaica-tongdari=dakdari galbi-pork-fry=tangsuyuk pork-hobak-bap=jeyuk-deopbap gapojingeo-kkochi=ojingeo gogimari-jorim=bulgogi nunettine=pie butter-drum-bake=dakdari muppyeo-dakbal=dakgalbi cheese-bap=rice-white*1.1
silgonyak-salad=salad butter-garlic-gamja=albutter apple-croissant-pie=croissant oyster-pasta=spaghetti goguma-pizza-ppang=pizza kongnamul-salad=kongnamul honey-corn=corn karaage-kkochi=dakkochi agwipo-bokkeum=jinmi
goguma-fry=gamja-twigim ugeoji-gukbap=yukgaejang deungsim-kkochi=dakkochi
danhobak-beombeok=danhobak-jjim*1.5 fruit-pork-bulgogi=bulgogi swiss-steak=chop-steak gungjung-tteokgalbi=tteokgalbi moksal-pachae=samgyeop ori-steak-yachae=ori bbq-bar=hamburg japchae-gunmandu=napjak-mandu dalkderi-jorim=jjimdak
chamsora=golbaengi dak-yuja-salad=chicken-salad bollak-jorim=dongtae-jeon potato-samchi=samchi-mayo cereal-salad=salad bajirak-hobak=aehobak fusilli-ketchup=spaghetti*0.8 garlic-stick=garlic-bread steak-salad=bulgogi-salad
ohyang-jokjjim=jokbal anggeum-garaetteok=garaetteok-gui hwanggeumhyang-salad=fruit-salad aeneutari-kkae=neutari malgeun-sundubu=sundubu-white choco-ppang=bread curly-tomato-pickle=tomato garlic-shrimp-cheese=kkanpung-saeu sinhodeung-kkochi=ham-gui
myeolchi-guksu=gogi-guksu banana-chaltteok=chapssaltteok gochu-yangpa-doenjang=gochu sujebi-augguk=auk-guk jogae-gwanja-gui=kkanpung-saeu gim-topping-bap=jumeokbap budeul-eomuk=eomukbokkeum bulgogi-danish=meat-pie vitamin-saengchae=sangchu-geotjeori
daepae-sukju-bap=jeyuk-deopbap baechu-sukchae=baechu-namul halapeno-pickle=pickle toowoomba=pasta-cream banana-nut-salad=fruit-salad naengi-kongjjim=naengi ojingeo-kongjjim=agujjim myeongran-dubu-jjigae=dubu-saeujeot bulgogi-pita=sandwich
danhobak-gui=danhobak-jjim mara-ppyeojjim=galbijjim gaji-salad=salad gesal-yeondubuguk=sundubu-white dak-chaeso-bokkeum=jjimdak kal-jebi=gogi-guksu gul-muchim=musaengchae yangbaechu-buchu=yangbaechu seomcho-doenjang=spinach
oi-matsal=oi-bokkeum mu-dasimaguk=saeu-muguk ori-roll-ssammu=ori salt-dog=hotdog paengi-yangnyeom=beoseot egg-scramble-chibap=mayo-deopbap bulgogi-bunmoja=bulgogi*1.2 bae-minari=musaengchae paratha=bread
gyeran-bap=jumeokbap*1.2 broccoli-heukimja=broccoli-kkae nakji-sogogi-juk=yachaejuk yuja-chicory=sangchu-geotjeori gosari-deulkkaejjim=gosari saeu-beoseot=kkanpung-saeu kongsalad=salad*1.4 kkomak-sukhoe=golbaengi sseumbagwi-muchim=sangchu-geotjeori
saeu-gyeranjuk=yachaejuk yangpa-gyeoja=musaengchae chicory-sagwa=sangchu-geotjeori mulmiyeok-sukhoe=miyeok-julgi yeongeun-kkae=yeongeun sogogi-pajeon=buchimgae gul-twigim=modum-twigim paengi-muguk=saeu-muguk yangnyeom-tteok-gui=tteokbokki
moksal-doenjang-bap=jeyuk-deopbap muchae-yuja=musaengchae buchu-doenjang=spinach gogi-gukbap=gomtang jangeo-kkanpung=jangeo-gangjeong sogogi-heukimjajuk=yachaejuk chamchi-gimchibap=kimchirice haemul-beoseot-jjigae=beoseot-maeuntang yangjangpi=haepari
gochu-chamchi=kimchi-deopbap satae-tteokjjim=galbijjim kolrabi=mumallaengi vitamin=spinach broccoli-saeu=broccoli-almond*1.3 maesil-jangajji=mumallaengi ttalgi-pound=castella corn-cheese-mandu=napjak-mandu baechu-guk=doenjangguk*0.6
stew=chop-steak yeondubu-saeu=sundubu-white siraegi-bap=gondeurebap pretzel=creamcheese-pretzel almond-choco=choco-pretzel eolgari-kimchi=kimchi walnut-hotteok=hotteok agwi-bulgogi=jukkumi gaji-sogogi=gaji-twigim
broccoli-cheese-gui=broccoli gaji-bap=kongnamulbap bugeopo-twigim=fish-brown miyeok-twigim=miyeok-bugak ink-chicken=fried-chicken chili-hotdog=bun-hotdog mc-night=brioche-muffin oi-kombu=oimuchim mero-ball=fish-brown*1.2
layer-choco-tteok=choco-chapssal saltbread-ice=yogurt-salt-bread mozza-bungeo=bungeoppang fish-snack=gwaja puffed-wheat=cereal ramen-snack=gwaja yogurt-choco-ring=yogurt-cup*1.3 white-forest=cookie-cream-cake choco-tteok-ppaero=ppaeppaero
ttalgi-cone=mini-icecone mango-ice=icecream cookie-ice=icecream cotton-ice=icecream choco-financier=financier choco-choux=choux bite-pretzel=honey-pretzel cranberry-drink=berry-juice veggie-juice=carrot-juice
corn-chip=gwaja
mulmiyeok-broccoli=broccoli yeolmu-gochu-doenjang=yeolmu-doenjang kongnamul-beoseotjjim=kongnamul mechuri-sausage=jangjorim goguma-choco-cake=goguma-cake creamcheese-bugak=gamja-bugak doenjang-kkaennip=kkaennip tteok-gimmari=gimmari konggogi-yachae=konggogi-gui
oi-chicory-salad=oimuchim gochujang-myeolchi=myeolchi mukmallaengi-yachae=dotorimuk myeongran-sundubu=sundubu sogogi-pimang=gochu-japchae oi-salad=oimuchim beoseot-jeonya=donggeurang neutari-ssukgat-cho=neutari kkussam-chicken=fried-chicken
kiwi-yangsangchu=fruit-salad doraji-bokkeum=doraji kkot-ham-egg=egg-fry mechuri-eomuk=jangjorim chunjang-dak=jjimdak saeu-nugget=nugget-gui macaroni-corn=macaroni-salad danhobak-pat=danhobak-jjim hongge=daege
sesame-dubu=dubu-gangjeong nakji-beoseot-bulgogi=nakji mango-omelet=cream-omelet sausage-pastry=sausage-pizza-ppang baguette-ball=ciabatta daege-juk=yachaejuk fusilli-marinade=fusilli-bokkeum kongnamul-buchu=kongnamul bulgogi-beoseot=bulgogi
yangpa-jeori=yangpa-jangajji saeu-juk=yachaejuk ojingeo-jeot=ojingeopo-muchim tomato-pork=jeyuk jjunaksae=nakji tomato-cheese-gamja=cheese-gamja eolgari-doenjang-jijim=eolgari-jijim jjajang-mechuri=jangjorim gamja-jjondeugi=gamja-jeon
kongdanbaek-gaji=gaji-bokkeum berry-seolgi=baekseolgi pat-ssukgae=mosi-tteok pork-deulkkae-tang=gamjatang donyuk-cheong=jeyuk broccoli-egg-salad=broccoli-mechuri satae-tang=galbitang gui-cheese=string-cheese raspberry-pie=ttalgijam-pie
dongtae-guk=jiri aglio-penne=pasta-oil potato-godeungeo=doenjang-mayo-go kkanpung-dongtae=kkanpunggi danhobak-dak-oven=dak-kimchi-gui yuja-pudding=pudding imyeonsu-yangnyeom=curry-fish jajang-udong=jajangmyeon saesongi-gangjeong=pyogo-gangjeong
heukmi-garaetteok=garaetteok-cheese haemul-wanja=donggeurang sagwa-sangchu=sangchu-geotjeori golbaengi-gonyak=golbaengi mandu-salad=jjinmandu
topping-darkchoco=yogurt-cup baengeopo-almond=baengeopo curry-jjimdak=cream-curry-dak hunje-chicken=dakdari creamcheese=gui-cheese alien-chocoball=choco-ball waffle-hash=hash-brown blueberry-danhobak=danhobak-cheese vinegar-soda=cola
china-ttangkong=ttangkong-jorim kaljip-galbi-pachae=daepae-pachae hamcho-bap=dasima-bap clear-cola=cola drink-jelly=water-jelly spicy-deunggalbi=deunggalbi-gangjeong mini-steak=tteokgalbi tulip-stick=dakbong janpa-ganghoe=minari-ganghoe
lemon-soda=milk-soda ttaengcho-bong-kkochi=eomuk-kkochi agwipo-muchim=jwipo-muchim almond-flake=cereal dasima-jangguk=dasima-guk kaljip-don=moksal-yangnyeom double-hambak=cheese-hamburg redmayo-chicken=dakgangjeong romaine-ssam=sangchu
vita-jamong=juice wakppu-ball=choco-ball neutari-cho=broccoli-saesongi namul-bap=siraegi-bap kkwari-meat=meat-jangjorim fish-friends=bol-eomuk dal-tteok=chapssaltteok chicken-tortilla=tteokgalbi-tortilla solip-jaban=meat-jangjorim
don-pie5=donkatsu twinkle-chicken=fried-chicken dwaekoba=jikoba-bap jjukku-makchang=jukkumi tomato-bap=rice-tomato oi-raita=yogurt-salad bidal-tteok=cream-tteok pizza-chicken-set=pizza lingtea-zero=cola
confidence=juice zanmang-vita=juice prune-stick=jelly
dujjonbol=dujjonku jajangbokeum=jajangmyeon kkotmatsalsagwasaelreodeu=crab-salad biennatteokgangjeong=sotteok gamjaboltwigim=gamja-twigim yeoniporiroseugui=ori-bulgogi beoseotsujebimaeuntang=kimchi-sujebi oranssi=cola jaengbanguksu=bibimguksu
oksusuchijeugeuratang=corn-cheese aehobakdeulkkaebokeum=aehobak baengeopotwigim=gimbugak jyoripongratte=choco-milk kkaetipjeolim=kkaennip dwaejigogimomguk=pork-muguk dakeuchokoneocheu=choco-ball surichwitteok=mosi-tteok dalraedakbulgogi=dak-bbq
bibimsujebi=bibimguksu egeukacheu=donkatsu ojingeodubuguk=ojingeo-muguk sochaepyogobokeum=beoseot seupesyeoltteokbokeum=tteokbokki painaepeulpuding=pudding marasunsaljjimdak=jjimdak tomatoseutyu=stew dongchiminaengmyeon=mul-jjolmyeon
yeolmudoenjangjijim=eolgari-jijim beurokolrisaelreodeu=corn-salad milmyeon=mul-jjolmyeon mugunghwakarong=macaron patbingsu=patjuk tongsalsaeutako=chicken-tortilla beikeonaseuparageoseubokeum=neutari-ham saeutangsu=tangsuyuk dongbumukmuchim=cheongpomuk
beurokolrichamkkaesaelreodeu=broccoli-kkae yeolmumusaengchae=musaengchae saengilchalbap=rice-sticky sosijigimchibokeum=spam-kimchi hurigakkebap=gimgaru-bap chokopongdangbananappang=cream-omelet gyeongwaryubokeum=nut-jorim bugakmikseu=gimbugak matgarubap=gimgaru-bap
geurilwing=crispy-wing chapssalchijeuba=cheese-stick muchaejangguk=paengi-muguk tomatomarineideu=cherrytomato chitteokgangjeong=tteok-gangjeong haemulsundubu=sundubu saelreodeuppang=sarada-ppang kokobolkeuraenberiamondeugeuraenol=cereal silpamuchim=jjokpa-sukhoe
sinamonpai=pie dubutteokgangjeong=dubu-gangjeong eohyanggajideopbap=mapa-deopbap minarigeotjeoli=yachae-sagwa paengibeoseotdubujorim=dubujorim elrigeireopai=pecan-pie yangbaechugimmuchim=yangbaechu-namul sirieolba=energy-bar yubuchobapbokeumbap=yubu-chobap
sujehanrabongeideu=orange-ade kaopatmussap=friedrice oksusukeurimpai=eggtart huruteuringchokogeuraenolra=cereal yangbaechubuchugeotjeoli=baechu-geotjeori kongguksu=janchiguksu danhobakmuchim=danhobak-jorim yeoneosotbap=rice-beoseot-ssal salgu=plum
minikeurungji=croissant monggolrianpokeu=jeyuk daehajjim=saeu-gui chijeugotgamchapssaltteok=chapssaltteok tomatobitaminmuchim=tomato-chicory gochujangjjimdak=dakbokkeum salgujaempai=ttalgijam-pie mangttochikin=fried-chicken bibimnamul=samsaek
omeulretraiseu=omurice donyuktteokgangjeong=donyuk-gangjeong bananappang=cream-tteok dakgalbibossam=dakgalbi yujasagwasaelreodeu=apple-salad sundaetwigim=sundae beikeontteokmalikkochi=tteok-kkochi peurichel=bagel deriyakkidakbokeum=dak-teriyaki
gochujangilmimuchim=hongjinmi ojingeohobakguk=ojingeo-muguk gandansagwayangsangchusaelreodeu=apple-salad dubugaraage=dubu-gangjeong aeneutarijanpamatsalmuchim=neutari gyeongsangdosikgoditang=daseulgi aeneutaripimangbokeum=neutari minikayapai=ttalgijam-pie eolkeunbeoseotjeongol=shabu-beoseot-jeongol
oyakkodong=dak-deopbap damyangbeoseotgalbi=tteokgalbi urimilsimonkaseutera=castella dakgogigimchibokeum=dakgalbi gogumachijeudakbulgui=cheese-dakbulgogi dwaejigalbibabekyujorim=pokrib danhobakseolgi=baekseolgi modeumtangsu=tangsuyuk bananasweikeu=banana-milk
chaopan=friedrice gyeranjidan=gyeranmari chikeorisagwayujacheongsaelreodeu=apple-salad haemegeukkaseu=donkatsu mechurialkkotmatsalsaelreodeu=crab-salad miteubolgangjeong=meatball keuriseupidubutwigim=dubu-gangjeong hurikakeguk=gyeranguk mupaengiguk=paengi-muguk
bunmojajjajangjorim=jjajang-tteokbokki beurokolriyangsongibokeum=broccoli-beoseot bananatteok=chapssaltteok jukkumisamgyeopsal=jukkumi dwaejigalbigimchijorim=galbijjim sukjubokeum=sukju jinsagalbimatgui=moksal-yangnyeom sundubugochujangbokeum=mapa sujeseuteikeu=hamburg
yujaraimeideu=pink-lemonade kongnamulchomuchim=kongnamul kkotmatsalbeurokolrimuchim=broccoli-matsal yangbaechukeyonejeu=cabbage-salad jjingamja=albutter jikhwaguitongdak=hunje-chicken cheonggyeongchaegimchi=eolgari-kimchi hureuteuring=cereal ramyeonjeongol=budae
somyeonmali=janchiguksu beulruberikongpoteu=blueberry sosijippang=sausage-pizza-ppang keureonchidonseutik=donkatsu pusilrisosejibokeum=fusilli-ketchup cheonggyeon=orange chaloksusujjim=corn jachaimuchim=mumallaengi kkosiraegimusaengchae=musaengchae
golbaengigonyakmuchim=golbaengi oisagwasaengchae=oimuchim gokmulratte=misutgaru geomeunkkaebap=rice-white gajiseuteikeu=gaji-bokkeum gamjagochujangbokeum=gamjachae oksususirieol=cereal gaepitteok=mosi-tteok udongpaguk=udong
geochangguksigi=kimchi-sujebi gasseuosilpaguk=gyeranguk jipgedarimattwigim=matsal-twigim biennapusilrijorim=vienna-tteok jjamppongmatgunmandu=mandu yangbaechuhaembokeum=yangbaechu-bokkeum samchikaretwigim=samchi-mayo gamjadakgomtang=samgyetang sotteokpija=pizza
cheongpomuksaelreodeu=cheongpomuk gwailsaengkeurimmuchim=fruit-salad gogijijim=donggeurang jwipochaemuchim=hongjinmi bulgogipidogeu=hotdog maekomjokbalbokeum=jokbal hanubulgogisaelreodeu=bulgogi-salad dakgogumajjim=jjimdak dwaejigukbapyongbuchugeotjeoli=buchu-geotjeori
yangsangchuabokadosaelreodeu=crouton-salad gondeuremubap=gondeurebap beoseotdeulkkaebokeum=neutari-deulkkae seupaemmayokeopbap=chammayo nemorangttaengjeon=donggeurang ssukgatdubunamul=dubu-ssukgat dwaejigogipimangbokeum=gochu-japchae woteojelriboksunga=jelly kkanpungdubu=dubu-gangjeong
minarisukchae=minari beurokolridasimasukhoe=broccoli-dasima saeubolpapseutik=saeu-twigim sangchubuchudoenjangchomuchim=sangchu-geotjeori seupaemyachaebokeum=ham-yachae tomatokkulmuchim=cherrytomato kungpaochikinpaseuta=spaghetti silgonyakmayomuchim=crab-salad gesaloiseuteopaseuta=spaghetti
yeongeunyujacheongsaelreodeu=yeongeun-salad amondeubongbongkeurimpai=chocopie budaehaembokeum=ham-yachae keurutongyangsangchusaelreodeu=crouton-salad rojegamjanyokki=rose-pasta sagwaoisaengchae=oimuchim makeundongtaeguk=dongtae-guk changingteou=maneuljjong-ham chamoemuchim=oimuchim
chokopongdyu=chocolate chamnamulsagwasaelreodeu=apple-salad dubuyangnyeomgangjeong=dubu-gangjeong ekseolreonteu=icecream jjeuranchikin=fried-chicken kongnamulojingeobokeum=ojingeo nurungjichikin=fried-chicken yangbaechugyeojamuchim=cabbage-salad donyukhobakjjigae=gochujang-jjigae
oimuchaejangajjimuchim=mu-jangajji geonsaeumaneuljjongmuchim=maneuljong eomukgamjabokeum=eomukbokkeum dakgamjaganjangjorim=jjimdak siraegidwaejigalbijjim=galbijjim manduchijeugeuratang=cheese-gratin jjamppongwanggyoja=mandu neutaribeoseothaembokeum=neutari changeoktteok=injeolmi
janmyeolchi-bap=jumeokbap gyeran-butter-bap=ganjang-egg-bap ham-ssambap=seupaemmayokeopbap goguma-mousse-dak=gogumachijeudakbulgui bunmoja-pork-jjim=galbijjim samgyeop-gopchang-saeu=gopchang-bokkeum hotteok-mandu-gimmari=gimmari chicken-patty=chicken-katsu corn-keyo=corn-salad
lettuce-onion=sangchu raw-onion=gochu-yangpa ppuring-fries-jjondog=gamja-twigim potato-bangeo=potato-samchi pad-kaphrao=jeyuk tartar-chipotle=salad mulmiyeok-ojingeo=mul-miyeok-ssam makchang-dakgalbi=dakgalbi mongdol-bread=choco-ppang
creamcheese-jam-pie=ttalgijam-pie prune-juice=grape-juice yuja-jamong-ade=jamong-ade muscat-coco=aloe milky-soda=aloe dragon-refresher=ade taengkeuboi=squeeze-yogurt mwodeundwaejirol=gogi-mari keuriseupitwidak=fried-chicken
namhaemaneulsajjokppang=garlic-bread gimchieomukjjigae=eomuk-gamja-jjigae sujemiteupai=double-meat-pie ttalgiuyubingsu=corn-bingsu pusilrinaengpaseuta=pasta-salad hobakipjjim=yangbaechu beikeonyachaebokeum=pork-yachae gochujangbulgogideopbap=jeyuk-deopbap mukeunjimuchim=doraji
gamjagochujangguk=dubu-gamja-gochuguk memilguksuyachaemuchim=bibimguksu ssamchumuchim=sangchu-geotjeori beulruberiratte=strawberry-latte manggobingsu=corn-bingsu gogumajulgigimchi=godeul-kimchi yeolmusukchae=gat-doenjang heonibeoteooksusu=corn ojingeotteokyachaebokeum=pork-yachae
daehagui=shrimp-skewer daksalderiyakkibokeum=deriyakkidakbokeum eohyanggogideopbap=bulgogi-deopbap cheongdobansi=persimmon nunkkotchijeuyeongeunjeon=heart-yeongeunjeon sobulgogidangmyeonbokeum=dangmyeon-bokkeum kkotppangtwigim=kkotppang sundubugeuratang=goguma-gratin jeosoknohwachaesojjim=chaeso-jjim
guungajisaelreodeu=gaji-salad chamnamulaehobakjeon=aehobak-jeon moksalbulgogi=jeyuk ebidong=donkatsu-deopbap remoneideu=ade kiwiyachaesaelreodeu=fruit-salad gochubasasakjanggakgui=dakdari guungamja=wedge chijeudakgalbiobeungui=danhobak-dak-oven
bomnamulgeotjeoli=chamnamul-geotjeori ganjangorijumulreok=ori-bulgogi jjugopsaebokeum=nakgopsae yetnaltongdaktwigim=fried-chicken beulruberikeurimchijeusogeumppang=blueberry-tteok danggeunkeurimseupeu=carrot-soup galbimatyeonipdonbulgogi=tteok-pork yangbaechusagwamuchim=chicory-muchim nakjijeotgalmuchim=dasima-jeotgal
jwipotwigim=bugeopo-twigim tongsalhuraideukkochi=chicken-gangjeong-kkochi eomukganjangjorim=dak-yak-jorim biennapaseutabokeum=vienna-fusilli seupaemmayonejeudeopbap=spam-mayo budaedeopbap=bulgogi-deopbap marahwanggwa=oimuchim seulraiseuhaemjeon=ham-egg-jeon bulgogiseuteikeu=tteokgalbi
beolkkulhodujeonggwa=gyeongwaryubokeum huraideutongdari=fried-chicken dolnamulchogochujangmuchim=sigeumchi-gochujang ssamchukkaetipganjangsaengchae=kolrabi-sagwa soegogieolgalitang=pork-deulkkae-tang dwaekobadeopbap=bulgogi-deopbap soegogibunmojajorim=bulgogi-bunmoja kkaetiphaemjeon=matsal-ham-jeon danhobakgyeongwaryukkuljjim=danhobak-nut
gamjabuchim=aehobak-buchim monggeulmonggeulsundubu=sundubu-white haemsaelreodeu=corn-salad gamjadeulkkaetang=beoseot-deulkkae kkaetipeomukjeon=eomuk-jeon matsalyangpajeon=sogogi-pajeon kkotgeeomukguk=eomukguk saueokeurauteu=pickle cheonggyeongchaesaeusalbokeum=broccoli-matsal
donggeurangttaengjorim=donggeurang gongjubambap=rice-ogok-bam beurokolribeoseotmuchim=cheong-neutari eonyangsiktteokgalbijeon=eonyang-jeon chogyotang=samgyetang daksalgulsoseubokeum=dakmoksal-bokkeum bukeodubujjigae=jjamppong-dubu chikeorikongnamulpachaemuchim=kongnamul-pachae paengibeoseotbokeum=mogi-bokkeum
gamjajjageulideopbap=moksal-doenjang-bap yachaesaelreodeurol=guun-yachae-salad dalkomppeuttikeurungji=nurungji-kkae chamkkaebap=rice-kkae dwaejibabekyugui=bbq-pork-gui kacheusaendeu=egg-katsu-sando chyureoseugwaja=churros meowiipmuchim=gochutnip altteokseuteikeu=hamburg
donyukbabekyusoseujorim=dwaejigalbibabekyujorim pyogodeulgireumgui=albutter beurokolriojingeomuchim=ojingeo-broccoli oksususuyeomcha=dunggulle chokokeurimpai=cream-pie gimchibokeumbapgeuratang=kimchirice chijeuppang=cheese-roll-ppang okkonomiondeochikin=cracker-chicken daeguremontangsu=sagwa-dubu
pyeonyuksoseujorim=meat-jangjorim beoljipgoguma=gun-goguma mandarin=tangerine galbimatdwaejigui=sausage-gui maekomgamjabokeum=eomukgamjabokeum daksalnaengchae=sukju-matsal yeoneoguideopbap=moksal-doenjang-bap chaesoyujacheongmuchim=yeongeun-yuja paengibeoseotjangajji=myeongi
junghwamyeon=bibimguksu yukjeupsoryongpo=jjinmandu apdarisalsogeumgui=hanip-sogeumgui mandugyeranbap=ganjang-egg-bap ueongchaekkulgangjeong=ueong chokotteok=choco-chapssal myeolchimakeunguk=beoseot-tang soegogiueongbap=rice-gondre-sogogi maneulorisogeumgui=hanip-sogeumgui
memiljangguk=soba nokdusamgyejuk=nokdu-juk gamtteok=chapssaltteok beoseotgangjeong=pyogo-gangjeong besamelbajilpoteito=corn-chicken-gamja yachaemodeumkkaebap=geomeunkkaebap beoteogalrikchikinbong=butter-garlic-gamja hwanggeumalkacheu=al-katsu nachyotakochikin=taco-chicken
jukkumidonyukduruchigi=ogyeopsal dakyangnyeomjorim=bugeochae-jorim hwangtaechaegochujangbokeum=yeondubu-gochu biennakeopbap=seupaemmayokeopbap kwasasakkonpap=nacho jwichipobokeum=agwipo makeunyukgaejang=yukgaejang mapagajibokeum=donyuk-gaji tongmaneulgui=yangpa-maneul-gui
ssalkkaseu=donkatsu seukeureombeulegeu=scramble remonseumudi=ade jjajangdubu=mapa chitoseuchikin=supreme-chicken neutarideulkkaemuchim=bomdong-neutari beulraeksyawochikin=fried-chicken imsilposyeonchijeu=string-cheese beikeonalgamjagui=myeongran-algamja
patkalguksu=jang-kalguksu modeumsaengjeori=modum-saengchae meowideulkkaetang=beoseot-deulkkae sasaeknamul=samsaek dalgonanurungjichip=cereal yangbaechugimgarumuchim=yangbaechugimmuchim beulraekpepeochikin=fried-chicken aehobakkkotmatsalbokeum=aehobak-matsal paeseuchyuri=croissant
bulgogichaomen=sukju-myeon tongdwaejibabekyugui=bbq-pork-gui danggo=tteok-kkochi kkobukchip=nacho bulgogichibato=bulgogi-danish sujeuyubingsu=corn-bingsu neobianijeon=eggjeon-neobiani sosejiba=frank-kkochi chokorolppang=sora-ppang
nyokki=gamja-gnocchi beulraekchikin=banban-chicken cheongchamoejangajji=chamoe-jangajji meowibokeum=chwinamul nakgalsaejeongol=sogogi-jeongol kkanpunggaji=eohyang-gaji yeolmumulnaengmyeon=dongchiminaengmyeon tonggyeranppang=gyeran-ppang bulgogikwesadilra=quesadilla
gimchidakmaeuntang=maeuntang heonibeoteogamjachip=gamja-twigim aepeulcherijuseu=apple-juice maneuljimuchim=doraji geurikmomo=yogurt-yakgwa uyuanggeumbol=hoppang uyusikppang=sikppang tomatopenne=spaghetti namdomulgalbi=namnomul-galbi
haeparinaengchaemuchim=gonyak syokolrakkaechalbeon=kkaechalppang asakiyangpamuchim=tomato-yangpa chamnamulchikeorigeotjeoli=yuja-sagwa-chicory sogogijanchiguksu=kimchi-janchi memilmyeon=soba pijahaeswibeuraun=corn-mayo-hash eomuktwigim=bong-eomuk-twigim onigiri=jumeokbap
dwaejiba=chaltteok-ice haemuljjamppongbokeummyeon=sukju-myeon eolgalijangnamul=jjokpa-ganjang sarimyeon=kkodeul-myeon geonppangtwigim=geonppang insampumeunbakute=bakkute aehobakmatsaljeon=maesaengi-jeon keuruasangpai=apple-croissant-pie hamchogulbi=fish
soegogimaeunmuguk=gyeongsang-muguk subakgwailhwachae=subak-hwachae haemulmuguk=honghap-mu maekomdeungppyeogui=pokrib umukongguk=kongguk gammalraengijangajji=oi-jangajji oksusukonchijeubokeum=corn-cheese aepeulsoreube=sherbet samosa=modum-twigim
ureongsalchomuchim=kongnamul-matsal-cho orihaemgui=gamja-ham-gui nokcharatte=strawberry-latte maneulkeurimbol=garlic-bread gimgarukkaebap=geomeunkkaebap kkaetipmumalraengimuchim=mumallaengi gyerandangmyeonjeon=gyeran-bandal kkotmatsalsaradappang=sarada-ppang bananapai=flower-pie
garaetteok=tteok hanujangteoguk=jangteo-guk sacheonsikjajangdakgalbi=jjajang-dakgalbi tandurinan=tandoori-steak yeongeunchamkkaemuchim=oi-deulkkae paeseuchyurikeurimsogeumppang=yogurt-salt-bread geonsamnamulbokeum=juksun-bokkeum daegesotbap=hongge-bap usamgyeopyachaejjim=daepae-baechu
jejusikgosariyukgaejang=yukgaejang buchuoiseutikmuchim=oi-white jinmimayomuchim=silgonyakmayomuchim chijeugamjadokkaebibangmangi=cheese-gamja swirimpeuhatchikinpija=sotteokpija maekomdonyukgogumajorim=carbo-dak-goguma dalkomchikin=dakgangjeong hanipkkaseu=maneul-kkaseu soegogijanggukjuk=sogogi-juk
chungmugimbapseteu=gimbap dubujijim=gogijijim ueongbap=rice-ueong-pyogo mechurialeomukboki=ongsimi-bokki painaepeulmunaengchae=mu-naengchae algamjajjim=jjingamja aehobakmakeunguk=hobakchae-guk deulkkaemudasimatang=pork-deulkkae-tang hateuyeondubu=ondubu
juksunchaebokeum=jinmi biteumuchojeoli=pickle bongchubibimdeopbap=jungwha-bibim berijuseu=grape-juice hansikgeotjeoli=buchu-geotjeori bananakeurimkeurokansyu=choux chikinkkochiba=dakkochi galrikheoniminibeuredeu=bulgogi-cheese-bread nemonansalgupai=salgujaempai
bulgogiraiseu=omeulretraiseu soegogibuchuguk=deulkkae-mubaechu soegogiyachaeguk=deulkkae-mu geurinbitaminmuchim=tomatobitaminmuchim moksal=samgyeop manggososeusaelreodeu=salad mukeunjisataejorim=kimchijjim donpokchapdeopbap=bulgogi-deopbap seopsanjeokyachaetteokjjim=gungjung-tteok
gajieomukbokeum=buddeul-eomuk monggolriandeopbap=bulgogi-deopbap mapadubutomatodeopbap=mapa-deopbap dubugimchijorim=godeungeo-kimchi sunsalkkaetipchikin=halapeno-chicken tiramisyumuseukeikeu=sigol-cake kongematsaltwigim=matsal-twigim yogeoteupainpuding=yogurt-pudding cheolpandakgalbisogeumgui=hanip-sogeumgui
yubumuchaemakeunguk=mu-malgeunguk ssamkkaetip=sangchu imjatang=samgyetang orenjijogak=orange syokolrakeureipeukeik=goguma-choco-cake sujeyoajeong=yogurt-ice guundanhobak=danhobak-muchim bunjjasaelreodeu=fruit-salad maeswipoteito=corn-chicken-gamja
urissalhureikeuchikin=potato-flake-chicken sagwayogeoteusaelreodeu=apple-yogurt-salad eomukgamjamaeunjorim=gamja-eomuk galriksoseugamjagui=yangsongi-gamja chilrisaeutangsu=saeutangsu agwijiriguk=agwi-malgeun saeubao=burger yachaegamabokko=heart-kamaboko chyureoseumattang=churros
dasimamuchaemakeunguk=mu-malgeunguk salsahusilrisaelreodeu=oi-chicory-salad minidonkkaseusaelreodeu=donkatsu-salad maesilganjangkkaetip=doenjang-kkaennip siraegidoenjangjjim=kkongchi-siraegi tteokissokeomukgui=albutter yangnyeomsamgyeopsalbokeum=aehobak-matsal jeyukchaesobokeum=dak-chaeso-bokkeum kkokkonurungjitang=nurungjitang
hwanggetang=kkotgetang baeksundaetteokbokeum=sundae chamnamulmukmuchim=dotorimuk yachaesamgyeopsalderiyakkimuchim=golbaengi-gonyak heonigalrikjeongaengisalgui=herb-samgyeop somyeonguk=janchiguksu algamjabeoteojorim=algamja-gochujang mujeolim=lemon-mu saesongiganjangjorim=dakgamjaganjangjorim
kkareubobuldakudong=cream-udon galrikkeurimchijeubageteubol=baguette-ball sujebigyeranjjamppongguk=nagasaki chikindendeo=chicken-tender konpeulreikeusaelreodeu=steak-salad kongbulgui=gogumachijeudakbulgui miniseuteuroberipai=triple-berry-pie maekomkongnamuldangmyeonmuchim=kongnamul-dangmyeon sirieologokchekseu=cereal
dubuhobakjjigae=donyukhobakjjigae kkaetmuk=gim-jangajji kongnamuldwaejigogibokeum=tomato-pork selpeuchamchimayogimssam=gimssam-chamchi sunsaldeungppyeotang=gamjatang donyukgimchijorim=godeungeo-kimchi eotteokhaemkkochi=frank-kkochi monseuteohuraideuojingeo=ojingeo-twigim beurokolrikeuraemimuchim=broccoli-jukkumi
sutbulhyanggalbibulgogi=ori-bokkeum galrikmayosaeu=siryeal-saeu gesaltang=daege-tang gochuyangpamuchim=eonyang-steak tomatotangmyeon=uyuktangmyeon haemulmatjuk=sogogi-juk meorigogigukbap=gukbap dubugochujangbokeum=yeondubu-gochu chikinbaken=chicken-katsu
yeolmuyangnyeommuchim=gamja-yangnyeom minichokobageteu=bulgogi-baguette silchaebokeum=jinmi urimiluyuweipeo=wafer naengkongguksu=kongguksu jangttokttoki=meat-jangjorim geonkeuraenberi=jelly sosijikkochi=sinhodeung-kkochi meksikantongsalsaeutako=tongsalsaeutako
simkungjjimdakboki=jjimdak-tteok butgakeudong=udong yogureuteujjujjuba=squeeze-yogurt gamjamattang=matang kongnamuljuk=kongnamul-kimchijuk goraebapsirieol=cereal gimchidoria=cheese-gratin pepeoronichiabata=ciabatta-sand tomatogeotjeoli=cheonggyeongchae-geotjeori
bireumdoenjangmuchim=naengi junghwajeyukbokeummyeon=sukju-myeon beurokolriyachaebokeum=pork-yachae egeumoningppangsaendeuwichi=morning-sandwich dwaejideungppyeogimchijorim=dwaejigalbigimchijorim eomukudonggukmul=eomukguk geonsaeuaehobaknamul=neutari-hobak-saeu aeneutaribalsamikmuchim=aeneutarijanpamatsalmuchim gwakamolri=sweetpumpkin-salad
yeonbukeogangjeong=ojingeo-gangjeong saeusalcheonggyeongchaenamul=saeu-oinamul goreugonjolra=pizza gajidonyukbokeum=donyuk-cheong minichokoring=choco-ppang neopjeokbulgogigui=konggogi-gui sansuyubap=gondeurebap gajamisunsalyuringi=gajami-yuringi heobeusosijigeurinsaelreodeu=mandarin-salad
oridoenjangbulgogi=ori-bokkeum majeudong=udon-bokkeum gwanjatwigim=gamja-twigim amondeuttangkongjorim=ttangkong-jorim sutbuldakjorim=buldak-jorim gimchinaengguksu=kimchi-guksu rajoyuk=tangsuyuk eomuksosijibokeum=sausage sosijipaeseuchyurisaendeu=pastry-sausage-sand
kodarimusiraegijjim=kodari-siraegi yubutguk=malgeun-sundubu chijeugamjapumeunsaeu=coconut-shrimp ttangkongbeoteobeurokolrimuchim=ojingeo-broccoli baengeopoyangnyeomgui=baengeopo-almond jjolboki=jjajang-jjolbokki reoseukeu=bread-rusk biennagamjachaebokeum=curry-gamjachae gulrimmandujorim=saealsim-mandu
wanjabuchim=donggeurang chapssalkonggimbugak=gimbugak raiseuchip=ssal-gwaja saeusalmujorim=saeu-mu-jorim gimchinalchialdeopbap=chamchi-kimchi-bap kkwarigochumatsalbokeum=hangjeongsal gugukon=icecream hanipsogeumgui=hanip-sogeumgui donchaejjajangbokeum=donyuk-jjajang
makeundongtaejjigae=satae-jjigae haemuljjajangbokeumudong=jajang-udong cheonggukjangdubujjigae=hwangtae-sundubu syuseuteuring=gamja-twigim donburideopbap=kkwari-deopbap geonparaebap=gondeurebap jwiposilchaemuchim=jwipochaemuchim ojingeodorajisaengchae=kolrabi-sagwa kongnamulyangnyeomeomuk=eomuk-kkochi
ojingeomaeunguk=ojingeodubuguk angbeoteobokhodu=hodu-gwaja haempokchapbokeum=sausage bokeumgimchiminijjinppang=hoppang yogeoteumatpuding=yogurt-pudding moksalduruchigi=ogyeopsal heonibeoteokonrip=corn-rib imsilgogumachijeurol=goguma-cheese-katsu dasimachohoe=miyeok-cho
keurimchijeuchapssaldoneocheu=chapssal-donut hanugopchanggogijeongol=sogogi-jeongol jogisunsaltwigim=kodari-twigim maneuljjongjorim=ueong noryangjinkeopbap=seupaemmayokeopbap eomukgyeranjeon=gimbap-jeon gimchimemiljeonbyeonggui=dak-kimchi-gui guunyakbam=gunbam chikinbap=mayo-deopbap
chikeoripainmuchim=chicory-pineapple kkotmatsalmechurialbeombeok=mechurialkkotmatsalsaelreodeu algamjakkochitwigim=gamjamari-shrimp ilsikkareseutyu=stew urissaldanpatdoneot=chapssal-donut chamnamulbap=kongnamulbap putgochuyeolmumulgimchi=oi-mulkimchi jatgimgarumuchim=gimjaban galbiyangnyeomdwaejigogigui=hanip-sogeumgui
yeongeunchapssalgui=yeongeun-cheese kkotsaeuamondeubokeum=parae-almond bomdongdeulkkaejangguk=sundubu-doenjang haemuldubuguk=honghap-dubu kkansyodubu=mapa basaktonggochutwigim=kkwari-twigim rajeuberideniswi=choux-danish matmechurial=hunje-mechuri galtteokgaltteokgui=dak-tteok-gui
siraegigalbijjim=siraegidwaejigalbijjim halrapinyochijeuchikin=halapeno-chicken chikeoriorenjimuchim=doraji beulraekolribeudalgyalchaesosaelre=bulgogi-yachae-salad guunnan=tortilla meoseutadeuyachaemuchim=gonyak keuraemikongnamulmuchim=kongnamul samgyeopsalgimchibokeumdeopbap=chamchi-kimchi-bap tongdakdarisalgui=dakdari
kkotmatsalmayomuchim=silgonyakmayomuchim gogumabachike=cheesecake salsapusilri=spaghetti saeuseutik=saeubolpapseutik sukjudubumuchim=tot-dubu jogakjamong=jamong maneulppanggui=garlic-bread ganjajangraiseu=jjajang-bap eorinipchaesosaengchae=kolrabi-sagwa
sanjeokjorim=meat-jangjorim chikintangsu=tangsuyuk saeukkochigui=gap-kkochi haeparimuchim=oimuchim hodugangjeong=mandu-gangjeong raundeuhaeswibeuraun=hash-brown soegogibeoseotbap=rice-gondre-sogogi mechurialkechapbokeum=mechuri-curry sunsalgogalbi=gogalbi
musilpasaengchae=parae-saengchae konggogigochujangbokeum=konggogi-gui soegogijjajangudong=jajang-udong mujangguk=muguk eonyangsikbandalseuteikeu=wellington-hambak makeunjejugogiguksu=myeolchi-guksu dakjajangbokeum=jajangbokeum chokoaiseukeurimwapeul=waffle konchijeumaneulbaketeubol=baguette-ball
chikeorijeokchaemuchim=gonyak chamnamulmaesilcheonggeotjeoli=chamnamul-geotjeori sujemanggobananasweikeu=bananasweikeu sujeeonieonsogeumppangdogeu=salt-dog
sirieolyachaesaelreodeu=silgonyak-salad donyukmaeunjjigae=donyukhobakjjigae sigeumchiaeneutarimuchim=janpa-neutari jjeuranwingtwigim=jjeuranchikin junghwapungdwaejigogideopbap=makhani-deopbap ramyeonjjigae=budae biteuyangsangchuyujasaelreodeu=salmon-lettuce tomatomuchim=tomatokkulmuchim chueokuisosijippang=sosijippang
jeongaengisalobeungui=fish eonyangsikbulgogibokeum=ttaengcho-gogi yeongeunchaemuchim=cheonggyeongchae simkunghaemdalgyalgui=kkot-ham-egg galrikchikin=banban-chicken oikkakttukgimchi=oi-mulkimchi byeongarikongmuhwagwajorim=gyeongwa-jorim mubaechudeulkkaeguk=baechu-deulkkae dakeuchokomakadamia=choco-ball
konggarubuchuguk=deulkkae-mubaechu buchupaguk=udongpaguk muksangchugeotjeoli=sangchu-geotjeori myeolchigimgaruseokeumbap=yubuchobapbokeumbap sujesosijigimchibokeum=sosijigimchibokeum samgyenokdujuk=nokdu-juk gochujangdalgyalboki=gyeran-bokki dalgyaljeon=gyeranmari sunsalkarehuraideu=fried-chicken
orihunjebuchusaelreodeu=sseumbagwi maeundeunggalbitang=galbitang dubuguiyangnyeomjangjorim=algamja-gochujang heonibeoteobageteubol=baguette-ball romeinyujacheongmuchim=yeongeun-yuja mayosamchigui=kkanpung-samchi maekomyangnyeomsundubu=haemulsundubu raimremoneideu=blue-lemonade saengsaeumuuguk=jansaeu-muguk
chijeutteokgalbimali=tteokgalbi-mari mukeunjitteokgalbisotbap=daege-butter-bap mandukacheu=menchi beikeondalgyalbap=friedrice jyukinipaseuta=pasta-oil tongansimkkochi=deungsim-kkochi moksalssamjangjjigae=gochujang-jjigae minihatdogeubeon=dubu-garlic-bun jjimguk=deulkkae-mu
sosijitteokmali=bacon-tteok yujamuchaemuchim=ganjang-muchae gimchidwaejigogijjigae=aehobak-dwaeji seutikpai=choco-stick-pie jjajangbulgogideopbap=ori-deopbap sukjucheonggyeongchaebokeum=sogogi-cheong pokripbolyachaebokeum=pork-yachae dubugimchijjim=dubu-kimchi yangbaechumayomuchim=yangbaechu-slaw
chamnamuldeulgireumgeotjeoli=chamnamul-geotjeori sunsalagwitangsu=sagwa-dubu chikeoribuchunamul=buchu-namul beurokolridalgyalmuchim=broccoli-dubu doldoltteokmali=cheese-tteokmari rukkolramuchim=kongnamul keureonchisaeubol=saeu-ball dakgogidangmyeonguk=soegogi-dangmyeon poteitogodeungeogui=doenjang-mayo-go
kkuldanhobakjjim=danhobak-jjim maradakboki=rose-dakbokki oibuchujeoli=kongnamul-buchu dureuptwigim=modum-twigim yeongeuntwigimjorim=donyuk-yeongeun eolgalisaengchae=sagwaoisaengchae hwangdogwailmuchim=gwailsaengkeurimmuchim hwangdoseulraiseu=peach makeunikeoriseutyu=curry
yeolmujeotgalmuchim=dasima-jeotgal gimgarussukgatmuchim=neutari-ssukgat pijamattteokbokeum=ojingeo-tteok gimgarunokdumukmuchim=minari-muk donggeurangttaengdanghobaktwigim=donggeurang albamchajobap=rice-mix dububeurokolribokeum=saeu-broccoli hanubeoseotsyabeusyabeu=shabu chadolsukjudeopbap=daepae-sukju-bap
gulsoseuhaemulbokeum=eohyang-haemul yeolmudeulkkaemuchim=oi-deulkkae cheongparaejipgematsaltwigim=matsal-twigim samgyeopsalsoseudeopbap=curry-katsu-bap gyeranpijajeon=ham-egg-jeon deungppyeobabekyusutbulgui=gogumachijeudakbulgui bulnakjjigae=kimchijjigae sukjunamulnaengchae=chonamul-naengchae tongsalkkotdwaejirol=gogi-mari
ssukgatdoenjangnamul=gaji-hobak-doenjang boksungaratte=strawberry-latte siraegidakjorim=ohyang-dak samsaekbiennakontteokgangjeong=biennatteokgangjeong yangpagochujangbokeum=myeolchi-gochujang dolnamuldalraemuchim=somyeon-dallae agujiri=soup-curry buldakkeurimudong=cream-udon dalgogideriyakkigui=teriyaki-fish
golpagimmuchim=jjokpa-gim gulhaejangguk=yubu-guk gaetnamulmuchim=kongnamul marasutbulori=ori dakansimjangjorim=meat-jangjorim chijeutteokguiyeonyu=dak-tteok-gui beurokolrijukkumisukhoe=beurokolridasimasukhoe daegusalmudubuguk=dongtae-guk neutarikkaetipbokeum=neutari-ham
honghwachapssalbap=rice-sticky bitaminyujamuchim=chicory-yuja mechurialbeurokolrisaelreodeu=beurokolrisaelreodeu tongsamgyeopsalchaesogui=hunje-samgyeop dakhunjesukjubuchubokeum=hunjedak-buchu saeusalgwanjagalrikbeoteogui=asparagus-butter injinssukssalbap=rice-ssuk gyeongwaryugimmuchim=yangbaechugimmuchim guseulchijeutwigimbol=cheese-tomato-dubu
sutbulkonggogigui=konggogi-gui painaepeulgui=pineapple kodarisalbulgogiyangnyeomgui=baengeopo-almond sukjumatsalsukchae=sukju-matsal godeungeoyangnyeomtwigim=imyeonsu-yangnyeom eomukchaegochujangjorim=algamja-gochujang agwisalgaraage=dubugaraage dububeoseotgangjeong=pyogo-gangjeong gammalraengisagwasaelreodeu=broccoli-sagwa-salad
danhobaktarakmukmuchim=danhobak-muk eolgaliyeolmumulgimchi=oi-mulkimchi gogijjamppongbap=jjamppong beoljipyangnyeommatguipachae=jinsagalbimatgui soegogiyeongeunjorim=ori-yeongeun chijeupongdangchikin=cheese-filling geonojingeosilchaemuchim=ojingeochae sogogichaepyogobokeum=sochaepyogobokeum gonyakssalbap=hongguk-bap
jjamppongmandutguk=mandutguk yukhaegongkkochi=dakkochi eohyangchikin=banban-chicken putmaneuljangajji=maneuljjong-jangajji julgikongpapeurikabokeum=ham-paprika modeumsaengyachae=bibim-yachae eonieonkeurimppangdogeu=salt-dog hobakdaljeon=aehobak-jeon haemulbokeumudongmyeon=jajang-udong
eomukjjigae=eomuk-gamja-jjigae sogogisiraegiguk=jangteo-guk dakdubanjangjorim=meat-jangjorim ssambaechudeulkkaechomuchim=baechu-deulkkae-mu dolnamulorenjimuchim=dolnamul-oi dalgyalyachaebokeum=chamchi-yachae minihwaiteusyu=choux megigangjeong=saengseon-gangjeong rokeoljaemsaendeumoningrol=morning-sandwich
bejiseuteikeugui=konggogi-gui kongnamuljajakmulgalbi=namnomul-galbi danbaechudoenjangjorim=jangjorim tomatobeulruberichijeusaelreodeu=cheese-salad cheongyanggochutwigim=kkwari-twigim asakijangmuchim=naengi gyeranomulret=omelet yeongeungeomeunkkaesoseumuchim=yeongeun-kkae konrangichikin=fried-chicken
samsaekcheongpomuksaelreodeu=cheongpomuksaelreodeu sogogigajisotbap=daege-ttakji-bap nyuyokgukbap=gogi-gukbap sunsalkodaritwigim=gedari-twigim beurwiselpeurai=goguma-fry siraegikodarijorim=kodari-tteok-jorim rojeongsimiboki=ongsimi-bokki seutikgamjagogumamattang=matang jokbalyachaebokeum=chamchi-yachae
gimchichijeugogijijim=gogijijim gondeurebeoseotbap=rice-gondre-sogogi aiseusaengmanggokkochi=mango saeuyeondubutang=jjamppong-yeondubu jjagyechimyeon=jajangmyeon kaperatte=strawberry-latte chikinpinggeo=chicken-tender kooseulro=cabbage-salad gamjagui=wedge
dolnamulbuchusaengchae=yangbaechu-buchu dureupmuchim=doraji jwichipochaeamondeubokeum=jinmi haemulyachaebokeum=chamchi-yachae bangultomatobeikeonbokeum=broccoli-bacon dubuguksubokeum=udon-bokkeum matdongsandubutangsu=sagwa-dubu dalgogigangjeong=saengseon-gangjeong ojingeoringsaelreodeu=macaroni-salad
dakgogiyangnyeomjjim=dakbokkeum dakgaseumsalpapeurikagyeojanaengch=kongnamul-gyeoja jjamppongsujebibokeum=udon-bokkeum gematsaljeon=matsal-jeon eomukchaeminarimuchim=minari dakdarisaltteokgui=dak-tteok-gui dakansimtwigim=chicken-tender eomukkongnamulmuchim=kongnamul-maeun aeneutaribeoseotguk=soegogi-beoseot-guk
sujepijasikppang=pizza dolnamulgyeojanaengchae=kongnamul-gyeoja beikeonmaneuljjongbokeum=bacon-aehobak mideodeokkongnamuljjim=sausage-kongnamul mulojingeoguk=ojingeo-muguk gyeongwaryuyangsangchusaelreodeu=cereal-salad gimchioriroseugui=ori sunsalkarebolraktwigim=saengseon-kkaseu mokibeoseothureucheunaengchae=baekmogi-naengchae
sujehwangdoremoneideu=blue-lemonade naengijeon=ham-buchu-jeon eolkeungeonsaeumuguk=jansaeu-muguk chamnamulmugeotjeoli=yeolmu-geotjeori abokado=kiwi kuaenkeusyu=choux sukjubeoseotguk=spicy-beoseotguk konpeulreikeuchikin=potato-flake-chicken agwiguichaebokeum=agwipo-bokkeum
yeolmusunmuchim=gat-doenjang beurokolrisaeumuchim=dasima-saeu ssukjeon=ham-buchu-jeon cheongpomukgimbokeum=miyeok-julgi jjimdakyachaebokeum=dak-yachae-bokkeum cheonggyeongchaejangajji=gungchae dakgalbigulsoseubokeum=dakgalbi beikeonnamuljeon=sebal-jeon orijeongol=oritang
dorajigochujangbokeum=yeondubu-gochu agwisunsalmakeunguk=dongtae-guk dubudameundonjeonyajeon=donggeurang dotorisujebideulkkaetang=sujebi bangulojingeojorim=ojingeo eolgalimulgimchi=oi-mulkimchi samchikeoteulret=dubu-cutlet sujemanggosweikeu=bananasweikeu orientalkongnamulmuchim=kkosiraegi-kongnamul
agwimaeunguk=agwi-malgeun nunkkotchijeubeikeongamjajeon=gamja-jeon gogumachaejeon=chamchi-jeon ssambaechumulgimchi=oi-mulkimchi meipeulpai=flower-pie sogogieolgalijangguk=jangteo-guk uiseongmaneulhaemkacheu=okonomi-katsu sundububuldakyangnyeomjjim=sundubu-jjim seupaemgimchibokeumdeopbap=chamchi-kimchi-bap
jeonggeulgwailhwachae=subak-hwachae aiseupeonchiba=mango-bar gimchisamgyeopsotbap=steak-sotbap balsamikyachaegui=corn-yachae-gui yeongeunchipyangsangchusaelreodeu=cereal-salad pyeongyangnaengmyeon=dongchiminaengmyeon ganjangdwaejibulgogideopbap=jeyuk-deopbap basakkwinkacheu=donkatsu bukgyeongsikoribabekyu=ori
orenjichilrichikin=half-chicken deungppyeodangmyeonjjim=galbijjim
dungjitteokssam=mussam chwinamulgeotjeoli=chamnamul-geotjeori modeumtteokgangjeong=agwi-tteok ppyeoeopneundakbal=bul-jokbal chamsorajuk=jeonbokjuk beulruberisweikeu=bananasweikeu mapamechurialbokeum=vienna-memechu deungsimkkotsalchapseuteikeu=chop-steak singimchigimgarujanchiguksu=kimchi-janchi
pokeuhuraideukkochi=chicken-gangjeong-kkochi hanusogogiguk=jangteo-guk kongnamulsangchumuchim=chicory-lettuce seuteikeutteokmali=bacon-tteok yangsongigulsoseubokeum=dak-chaeso yeoneosaelreodeu=salmon-salad ssamchujeon=baechu-jeon sosijigyeranbap=ganjang-egg-bap yeomtonggui=dakkochi
gasseuopaengiguk=mupaengiguk peseuchyurisosejippang=sosijippang chikeoribaemuchim=dolnamul-bae albaegimuchim=kkosiraegi sobulgogisamgakbap=jumeokbap garaetteokgulsoseubokeum=dak-chaeso agwisalhuraideu=galbi-fried chijeudeumppukgyeranboki=gyeran-bokki rolkacheu=menchi
sotteokkechapbokeum=sotteok ojingeochaesochomuchim=ojingeo-cho paengimatsaljeon=maesaengi-jeon urissalgogumabol=chapssal-donut gungjungtteokgalbibolchijeugeurata=vienna-gratin ssukgatudonggukmul=udong kaokamudeopbap=jeyuk-deopbap janmyeolchibap=chibap hanutang=saeu-tang
yeolmujanchiguksu=kimchi-janchi donyukchijeutteokbokeum=dak-cheese-tteok sujemaneulchikin=half-chicken ttalgitanghuru=strawberry eolkeunsundubu=haemulsundubu yadeuldakbulgogi=cheese-dakbulgogi beurokolriyachaesaelreodeu=silgonyak-salad gajibeoseotobeungui=danhobak-dak-oven nurungjichapssalbap=rice-noksaek
mukmalraengiyachaemuchim=gonyak aseuparageoseu=asparagus-butter dubugyeranjijim=dubu-jeon jikobasikchikinjorim=dakbokkeum beurokolribeoseotchomuchim=mogi-cho gimchieomukguksu=kimchi-guksu marabulgogibunmojasari=osam memilipnamul=kkaennip-namul obeunkkaseu=donkatsu
dwaejiganjangbulbaek=ganjang-jeyuk insamjeonboksamgyeguk=samgyetang-leg chikeoriyachaemuchim=sangchu-geotjeori sangchudoenjangsoseumuchim=broccoli-sauce tomatobeuruseugeta=garlic-bread chipilringkacheu=cheese-donkatsu dwaejigimchigui=jeyuk juksunmuchim=ureong-juksun gorokebulgogisaendeuwichi=morning-sandwich
geontotoidoenjangmuchim=yeolmu-doenjang keuraeptwigim=saeu-twigim aehobakmiljeon=aehobak-jeon aiseukakaosyu=choux dakgogigulsoseubokeum=dak-chaeso buldakchijeutteokbokeum=dak-cheese-tteok ugeojidwaejigogijorim=china-pork-jorim kkodeuldanmujikkaetipmuchim=yangbaechu-kkaennip dakmubulgogi=jjimdak
sutbulpokeudeopbap=pulled-deopbap gwailtareuteu=eggtart yuringichibarou=kkwobaro peolboki=tteokbokki jjolbaengimuchim=golbaengi eomukudongjjigae=udong kkaenamulbokeum=chwinamul gamjappyeodagwitang=gamjatang chokochipseolgi=ttalgi-seolgi
sujebigimchiguk=kimchi-sujebi chaesojjinppang=gogi-jjinppang jjeurankokkokchikin=jjeuranchikin mukbap=mukguk sorasalyachaemuchim=gonyak deunggalbisiraegijorim=godeungeo-siraegi mapadubugogideopbap=mapa-deopbap gajichijeugui=butterfly-shrimp chaesokkaemuchim=oi-deulkkae
ueongchaetwigim=eomuk-chae-twigim konbeoteo=corn-cheese soegogitteokbokeum=gungjung-tteok dalgyaldangmyeonbuchim=gyeranmari chikeoripachaemuchim=kongnamul-pachae gimgarusigeumchimuchim=kongnamul-sigeumchi tongdeulkkaeoimuchim=chamnamul-oi nokduchaejeon=nokdu-jeon milpoeyunabe=shabu
dwaejigogigamjabokeum=eomukgamjabokeum putgochuojingeoguk=ojingeodubuguk kkaetipsundubumuchim=sigeumchi-dubu guundakgwachaesomuchim=chamsora mucheongsiraegitguk=kimchi-kongnamulguk mucheongsiraegijjim=eolgari-doenjang-jijim dolnamulgeotjeoli=chamnamul-geotjeori banilrasyu=choux dubuchikin=banban-chicken
gajisoegogideopbap=ori-deopbap dakgogigimchijorim=godeungeo-kimchi kkakdukmuchojeoli=chicken-mu geomjeongkkaechikin=fried-chicken eomukchaemiltteokbokeum=jjajang-ori deriyakkiyeoneodeopbap=yeoneo-deopbap pijamoningppang=pizza yangbaechussukssam=yangbaechu yangnyeompapkonchikin=dakgangjeong
beikeonbeurokolrinyokki=broccoli-bacon budaehaemgimchibokeum=bacon-kimchi wolnamssam=sangchu gyeojachaesomuchim=jeonbok-muchim cheongyangpungganjangdakjorim=sutbul-dak-jorim kaljipdaebakmulgalbi=namnomul-galbi beurokolrigamjachaebokeum=curry-gamjachae dakgaseumsalchogyeguksu=kimchi-guksu keildoenjangmuchim=naengi
moksalyachaebokeum=chamchi-yachae bibimmiyeokguksu=bibimguksu aeneutarisilpachomuchim=yangpa-cho naengmomilmyeon=milmyeon geurinpapayasaengchae=kolrabi-sagwa cheongyanggochueomukmuchim=ojingeo-eomuk dubusaeuchaesobokeum=samgyeop-chaeso mujangajjibokeum=miyeok-julgi jeonwonsiksutbulgui=jeyuk
seumokeuhaemyachaejeon=chamchi-kkaennip-jeon cheonggyeongchaedubutang=jjamppong-yeondubu hobakbaechujjigae=donyukhobakjjigae gungjungtteokjjim=gungjung-tteok orihunjeeonieonsaelreodeu=ori tongoksusutendeo=chicken-tender chipolreswirimpeukacheu=saeu-kkaseu kongbijitang=kongbiji wapeulsaendeu=waffle
dubumakeunjangguk=baechu-janggguk nugakeuraekeo=cookie karebutadong=curry oiyujacheongsaelreodeu=oimuchim banmaritongdakgui=hunje-chicken baeknyeonchomukmuchim=dotorimuk tanduridakbokeum=deriyakkidakbokeum jinmibaemuchim=oi-bae bujigaenginamulbap=sogogi-naengi-bap
tanduritongdakdarigui=spicy-dakdari yujadanmujinaengchae=kongnamul-gyeoja saeujeon=saeu-twigim miniromeinmuchim=sangchu-geotjeori keuraemisukjubokeum=podubu-sukju rureoupandeopbap=jeyuk-deopbap daemansikgogitwigim=donkatsu bulnakgopchangbokeum=gopchang-bokkeum hambageudong=hamburg
ttalgikokopongdangeideu=ttalgi-ade gamjakeureonchiring=gamja-twigim marakeurimsaeubol=saeu-ball geurinyogeoteusaelreodeu=apple-yogurt-salad minisaradappang=sarada-ppang heukdangdanggokkochi=tteok-kkochi dwaejigogihuraideutwigim=gogimari-twigim gochunamulmuchim=yangbaechu-namul saesongideulkkaebokeumtang=hobakgoji
gamjagogumabeombeok=goguma-beombeok kkokkosoborodeopbap=soboro-deopbap ojingeotongsalkkochi=nabi-ojingeo gamjabeikeonobeungui=danhobak-dak-oven kkokkoseuteikeu=chicken-steak hanchiyeongyangbuchusaelreodeu=sseumbagwi dubuhaemkarejorim=dak-curry chamnamuldoenjanggeotjeoli=chamnamul-geotjeori dongraesorajukkumichomuchim=kolrabi-jukkumi
maneuldakgogitteokgangjeong=gimmari-gangjeong yangsongideulkkaetang=beoseot-deulkkae moningppangjambongboereu=morning-sandwich danpatsikppangtwigim=chapssal-donut deungchonsikbeoseotsyabeu=shabu-beoseot-jeongol doenjangdeopbap=moksal-doenjang-bap yubuyangnyeombap=yubu-chobap danhobakamondeujorim=danhobak-jjim gammalraengigyeongwaryubokeum=gyeongwaryubokeum
chikobachibap=jikoba-bap dakgogihunjemussam=hunje-chicken jikobolrabokeummyeon=sukju-myeon keurimchijeupeseuchyuri=ttalgi-pastry eomukmaganjangjorim=dakgamjaganjangjorim ilbonsikchaesojeolim=pickle saesongibeoseotdonyukjangjorim=beoseot-jangjorim sundubuhwangtaeguk=makeundongtaeguk bananayachaesaelreodeu=silgonyak-salad
jjamppongsyaomandu=jjinmandu kondipingsunsalbabekyu=hunje-chicken jejuuyubeoteosaendeu=cookie gungjungtteokjorim=donyuk-tteok bulgogisaendeuwichi=morning-sandwich amondeutwiil=cookie neutariyachaebokeum=pork-yachae modeumhaembokeum=budaehaembokeum maneuldonyukbulgogi=donyuk-beoseot
yusanseul=mapa basakbeibikeuraeptwigim=saeu-twigim eomuktteokjorim=donyuk-tteok dechinojingeomulhoe=ojingeo-cho hanugamjadalgyalguk=gyeranguk saeubolgangjeong=miteubolgangjeong bossammumalraengigimchigeotjeoli=yuja-sagwa-chicory syurekbap=rice-green yonggwayogeoteusaelreodeu=apple-yogurt-salad
soegogisukjumuchim=sukju-mujangajji gamjayakgochujangbokeum=gamjagochujangbokeum maekomdonyukchijeuobeungui=potato-godeungeo sotteoksotteokjorim=donyuk-tteok beulruberitareuteu=eggtart algamjayeotjangjorim=algamja-gochujang dubusukhoedonyukgimchibokeum=dubu-kimchi meowichomuchim=miyeok-cho haejangguk=ugeojiguk
moksamgyeopsangchu=samgyeop dotorijeon=buchimgae ureongsalgosarideulkkaejjim=gosari-deulkkaejjim ssamchudoenjangmuchim=baechu-namul keijunchikinbeombeok=dakgangjeong heukdwaejisogeumgui=hanip-sogeumgui jjangttungeotang=eotang gesaloinaengchae=dak-oi-naengchae bihukkaseu=donkatsu
tongyeongjangeotangsu=ojingeo-tangsu agigochujjim=kkwari-jjim eomuktteokhaembokeum=maneuljjong-ham aeneutarissukgatmuchim=neutari-ssukgat beurokolrialgamjagui=myeongran-algamja saesongibeoseottwigim=paengi-twigim bajilhyangdalgogigui=fish maekomsataetteokbokeum=jeyuk oksusukongeuratang=oksusuchijeugeuratang
beoljipsamgyeopdwaekoba=dwaekoba tongbaechusukchae=baechu-sukchae paengibeoseotyubuudonggukmul=udong heobeugajigui=sausage-gui seupaemdubugimchijjim=dubu-kimchi gungjungkkaetipyukjeon=yukjeon eomukbeoseotjorim=paengi-jorim beoseotderidakgui=deriyakkidakbokeum modumyachaebokeum=chamchi-yachae
hwangtaechaetwigim=eomuk-chae-twigim oichamoeyujacheongmuchim=oimuchim
gwailhwachae=subak-hwachae mulnaengmyeon=dongchiminaengmyeon yeolmumulgimchi=oi-mulkimchi uberatte=goguma-latte nogaksaengchae=oimuchim ppappiko=icecream gimchichaemuchim=bokkeum-kimchi milkeusweikeu=bananasweikeu kkalramansiremoneideu=ade
konhureikeu=cereal oiyogeoteuchamkkaemuchim=oimuchim naengudongsaelreodeu=pasta-salad dorajijinmimuchim=doraji muhwagwa=plum urissalkeurimpai=chocopie gajidonyukmoksalbulgogi=jeyuk chokossalppeong=nama-choco subakeideu=ade
tomatosalsasaelreodeu=broccoli-tomato daksalyachaebokeum=dakbokkeum ppoyoasado=dakdari gochujangboki=myeolchi-gochujang mudeulkkaeguk=deulkkae-mu eolkeunojingeomuguk=ojingeo-muguk ppalmikkare=choco-stick-pie dureup=chwinamul daknalgaetwigim=fried-chicken
keurowasangsaendeuwichi=morning-sandwich eonieonkeurimsogeumppangdogeu=salt-dog meipeulpikan=croissant totbap=gondeurebap jisamseon=gaji-bokkeum ttalgitteok=chapssaltteok dangmyeonkongnamulmuchim=kongnamul-osaek tonggalbimatba=tteokgalbi sujebijjamppongguk=jjamppong-guk
dubutangsu=dubu-gangjeong gapojingeobeurokolri=ojingeo-broccoli subakseumudi=ade daepaesamgyeopsaldeopbap=daepae-sukju-bap ssukojaengitteok=chapssaltteok sujettalgisweikeu=bananasweikeu gogalbigui=gogalbi tikoaiseukeurim=icecream gajigui=gaji-bokkeum
gondeuregamjabap=gondeurebap minigeulreijeudeu=donut yangbaechusaengchae=musaengchae hobakgochujangguk=dubu-gamja-gochuguk ojingeosilchaemuchim=jinmi rojechijeuongboki=rose-tteokbokki soegogibeoseotsyabeusyabeu=shabu selpeugangyebap=ganjang-egg-bap jjujjuba=sherbet
bajilkeurimchyuboki=rose-tteokbokki chamchisaelreodeu=cabbage-salad gimgarumuchim=gim-muchim udonggomyeongjangguk=yubu-guk gamabokkojorim=eomukganjangjorim kkaetipsaengjeoli=kkaennip-namul godeungeokaretwigim=imyeonsu-yangnyeom yeondubutang=sundubu-white dwaejigogigulsoseubokeum=donyuk-jjajang
nanjawanseu=donggeurang meowidoenjangmuchim=bangpung-doenjang udongboki=jjajang-jjolbokki ssuktteok=tteok saeuring=saeu-ball gajiyangnyeomgui=gaji-bokkeum ssamchumugeotjeoli=sangchu-geotjeori galrikbeuredeu=garlic-bread yeoneosalgangjeong=saengseon-gangjeong
mumakeunguk=muguk gochubasasakdonkacheubol=donkatsu maekmoning=morning-sandwich oiseutikmuchim=oimuchim kiwipuding=grape-pudding chamchimayomuchim=corn-salad yakkiudong=udon-bokkeum oksusubol=oksusu-jeon gamgyuljelri=jelly
gogisundae=jjin-sundae yeolmuguksu=kimchi-guksu okonomiyakkikacheu=donkatsu omijagwailhwachae=subak-hwachae yangbaechujinmimuchim=jinmi chokosweikeu=choco-milk bulnakdeopbap=bulgogi-deopbap kkaetipsunmyeolchijorim=myeolchi aeneutarichamkkaesoseumuchim=neutari
hwanggeumbyeolkacheu=donkatsu guundaksaelreodeu=dak-hunje-salad
paengibeoseotdoenjangguk=doenjangguk sigeumchidoenjangguk=doenjangguk eolgalidoenjangguk=doenjangguk naengidoenjangguk=doenjangguk ureongdoenjangguk=doenjangguk aehobakdoenjangguk=doenjangguk gamjadoenjangguk=doenjangguk mudoenjangguk=doenjangguk ssukguk=doenjangguk
gimchieomukguk=kkotgeeomukguk kkochieomukguk=eomukguk miyeokdoenjangguk=miso-guk deulkkaemiyeokguk=miyeokguk saealmiyeokguk=miyeokguk joraengitteokmiyeokguk=miyeokguk jogaemiyeokguk=miyeokguk gimgarubokeumbap=kimchirice saeubokeumbap=kimchirice
dalgyalbokeumbap=kimchirice painaepeulbokeumbap=kimchirice bulgogipija=sotteokpija gamjahatdogeu=bun-hotdog hoeorihatdogeu=bun-hotdog geulreijeudoneot=urissaldanpatdoneot teurikeikeu=choco-cake keuriseumaseukeikeu=tiramisyumuseukeikeu danpatppang=corn-patppang
saengkeurimppang=cream-omelet cheondoboksunga=peach aorisagwa=apple beulruberiyogeoteu=yogurt-cup ttalgiyogeoteu=yogurt-cup manggoyogeoteu=yogurt-cup sirieolyogeoteu=yogurt-cup egeusaendeuwichi=egeumoningppangsaendeuwichi daemansaendeuwichi=banhmi
chikinbeogeo=chikinpinggeo saeubeogeo=burger gimchiudong=butgakeudong mulmandu=jjinmandu kongnamuljapchae=gochu-japchae eomukjapchae=gochu-japchae saeuhagau=jjinmandu gesalbokeumbap=kimchirice yububokeumbap=kimchirice
dakkkochitwigim=algamjakkochitwigim padakkkochi=dakkochi gimchiguk=sujebigimchiguk bukeokongnamulguk=kongnamulguk soegogikongnamulguk=kongnamulguk buchudalgyalguk=gyeranguk sundubudalgyalguk=gyeranguk dotorimukgimchimuchim=memilmuk-kimchi beoseotjapchae=gochu-japchae
hansiktteokjapchae=gochu-japchae karebokeumbap=kimchirice kongnamulbibimbap=chamchi-bibimbap jukkumibibimbap=chamchi-bibimbap danbaechudoenjangguk=doenjangguk hobakipdoenjangguk=doenjangguk dalraedoenjangguk=doenjangguk mideodeokdoenjangguk=doenjangguk gaji-deulkkae-gui=gajibeoseotobeungui
galbisal-jijim=galbijjim gamja-donyuk=gajidonyukbokeum gamja-beoseot=gamjachae heart-egg-ham=gamja-ham-gui goguma-roll-cutlet=rakkyo-cutlet godeungeo-twigim=ojingeo-twigim gochujang-dak-steak=jalapeno-steak saeu-avocado-salad=yangsangchuabokadosaelreodeu dakbal-nalchi=ppyeoeopneundakbal
gukbap-suyuk=satae-suyuk guksu-gomyeong=dalgyaljeon nogari-yachae=chikeoriyachaemuchim danhobak-bacon=danhobak-cheese mandu-jeon=nokdu-jeon dakbong-bbq-fried=fried-chicken dakbong-twigim=daknalgaetwigim doraji-twigim=gaji-twigim dwaeji-bulbaek=dwaejiganjangbulbaek
dubu-stick-teri=dubuyangnyeomgangjeong ravioli-twigim=mandu galbi-tteok-bokkeum=galbi-tteokssam rose-nudle-tteok=mildeok-jajang mu-miyeok-saengchae=parae-saengchae mu-samdongcho=buchu-gyeoja fig-garlic=byeongarikongmuhwagwajorim ojingeo-eomuk-bokkeum=broccoli-eomuk vienna-gangjeong=biennatteokgangjeong
sukju-salad=fruit-salad donmagalbi-garnish=pokrib schnitzel=ssalkkaseu stick-fish=saengseon-kkaseu sigeumchi-geotjeori=bossammumalraengigimchigeotjeoli sigeumchi-hodu=sigeumchi-matsal aeneutari-bae=chikeoribaemuchim yangbaechu-deulkkae=baechu-deulkkae-mu yangbaechu-oi-saengchae=sagwaoisaengchae
eomuk-dubanjang=dakdubanjangjorim eomuk-saesongi=mul-saesongi yeongeun-haemul-jeon=chamnamul-jeon ori-sogeum-ssammu=maneulorisogeumgui ori-suyuk=tangsuyuk jorim-dak=jjimdak yubu-chaeso-mari=gogi-mari ilmipo-ganjang=yeolmu-doenjang ilmipo-mayo=yangbaechu-slaw
zigzag-sausage-gamja=wedge jjapaguri-steak=ori sikppang-twigim=kkotppangtwigim gamja-cheese-steak=pizza-steak chicken-saeu-cutlet=chicken-katsu chicken-pop-fries=gamja-twigim pasta-myeon=pasta-salad palbochae=gochu-japchae bibim-yachae-mandu=bibim-yachae
donkotsu-egg=satae-suyuk seoyeo-hyangbyeong=memil-jeonbyeong chwinamul-mu-bap=mu-bap heotjesabap=bibimbap miso-nabe=donkatsu-nabe nakji-jjamppong-juk=cream-jjampong-juk dakgaseum-muguk=jogaesal-muguk dwaejiguk=ugeojiguk malgeun-kkotge-tang=kkotgetang
doenjang-guksu=sogogijanchiguksu shabu-kalguksu=kimchi-kalguksu yeongyang-juk=dakjuk yubu-jjolmyeon-guk=soegogi-dangmyeon deulkkae-memil-myeon=maekomkongnamuldangmyeonmuchim egg-salad-bread=saelreodeuppang freeze-fruit=gamgyul-chip leaf-pie=pie candy=jelly
chocochip-pastry=cinnamon-pastry malcha-seolgi=chokochipseolgi brulee-butter-sand=jejuuyubeoteosaendeu beef-jerky=bacon-gui ham-sarada=sarada-ppang hwangdo=hwangdoseulraiseu mini-ciabatta-burger=pepeoronichiabata apple-lemonade=blue-lemonade chamnamulsangchugeotjeoli=sagwa-sangchu
kokoneotswirimpeu=saeu-twigim baeeideu=ade yangnyeomgimchimuchim=memilmuk-kimchi ugeojijangteogukbap=ugeoji-gukbap keurutong=crouton-salad byeongarikongjorim=byeongarikongmuhwagwajorim oisaeusalyujacheongsaelreodeu=oiyujacheongsaelreodeu samsaekongtteokiguk=tteokguk dotorimuktang=mukguk
yeolmujangguk=doenjangguk pyogobeoseotmuguk=beoseot-muguk sogogiwanjaguk=dasima-guk saeusalmiyeokjuk=sogogi-miyeokjuk dakgalbimayodeopbap=tteokgalbi-mayo chamkkaemukgimgarumuchim=yangbaechugimgarumuchim haechosaelreodeu=fruit-salad mapabokeummyeon=buldak-myeon jobangnaksaebokeum=jjunaksae
buchusundaejjim=jjin-sundae beikeonsukjumuchim=soegogisukjumuchim bananaabokadosaelreodeu=yangsangchuabokadosaelreodeu kkomatteokgalbisaelreodeu=tomato-oi-salad rongbeikeongui=bacon-gui kkaetmukyachaemuchim=myeolchi-yachae dubuheukimjasaelreodeu=heugimja-dubu byeongeogui=jangeo-gui guseulgamja=gil-gamja
dalbam=gunbam kyubeuchijeu=cheddar kaseuteragyeongdantteok=fresh-castella taegeukgikacheu=ssalkkaseu paesyeonhureucheu=passion-ade aiseukeurimchyureoseu=churros kenteokipeuraideudubu=dubu-gangjeong chijeuseuteikeu=corncheese-steak dwaejigogitwigim=doldol-gogi
potetodubuseutik=dubu-stick alsataeobeungui=tongdwaeji-gui sogoginakjiguk=ugeojiguk donyukjjapageti=rose-pasta tteokkkochigangjeong=myeolchi-gangjeong jeondubusaelreodeu=yeondubu-salad ssalguksuyachaemuchim=memilguksuyachaemuchim dakeokkaesalbulgogi=moksalbulgogi maekomhunjeyachaebokeum=pork-yachae
gunmanduyuringi=gajami-yuringi gatjeolimjangajji=celery-jangajji chamchimayobeombeok=double-hambak haemulbokeummyeon=haemuljjamppongbokeummyeon gukbapyongsundaesuyuk=meorigogigukbap daksaltteokjorim=donyuk-tteok seukochiegeu=scotch-egg nalchialgimchichijeubap=kimchi-cheese-bap jogaesalmuguk=jogaesal-muguk
pajaeraegi=pachae konbeuredeu=shrimp-bread nakjisaeusobulgogi=nakji-bulgogi sagwaseokryusaelreodeu=banana-nut-salad sigeumchichojangmuchim=sigeumchi-gochujang urissalobeunmilpoeyukacheu=ssalkkaseu geomjeongkkaemukgimgarumuchim=yangbaechugimgarumuchim ssukgatsagwamuchim=oi-sagwa auksujebijangguk=sujebi-augguk
dalgyalbuchinhaemgui=gamja-ham-gui bulgopsaedeopbap=bulgogi-deopbap daknalgaehatsoseutwigim=daknalgaetwigim papeurikagyeongwaryussamjangmuchim=paprika-doenjang eolgalitongkkaemuchim=neutarideulkkaemuchim yujamujeolim=lemon-mu maekomdakmodeumtteokbokeum=maekomsataetteokbokeum geongangyachaejjim=usamgyeopyachaejjim dureupjeon=dongtae-jeon
dakhangjeongsaldeopbap=samgyeop-deopbap yogeoteuttangkongbeoteosagwasaelre=broccoli-sagwa-salad delripamsosijigyeranjeon=eggjeon-neobiani maekommoksaldeopbap=samgyeop-deopbap kkaetipsundeulkkaemuchim=neutarideulkkaemuchim sukjujeyukbokeum=ganjang-jeyuk dakyachaegochujangbokeum=hwangtaechaegochujangbokeum beoseotsoegogisyabeusyabeu=soegogibeoseotsyabeusyabeu gongryongalseuteikeu=hamburg
sujemaneulsikppang=garlic-bread gimchichijeuraiseu=omeulretraiseu yeoniptteokgalbisoborodeopbap=soboro-pork-bap geurinbinseusaeusalbokeum=cheonggyeongchaesaeusalbokeum toneidososijippang=chueokuisosijippang maekomdwaejibulgogijorim=china-pork-jorim sigeumchibokeum=spinach dasimadubuguk=geonsaeu-dubuguk tomatohaiseudeopbap=curry-katsu-bap
norangguksumali=janchiguksu aehobaksaesongigui=gamja-saesongi chilrigangjeong=dakgangjeong gungbogyejeong=mandu-gangjeong rojebuldak=cheese-buldak beikeongimchibokeumdeopbap=samgyeopsalgimchibokeumdeopbap
bossam-kimchi=kimchi bossam-mukimchi=kkakdugi naengmyeon-mukimchi=kkakdugi mukeunji-muchim=bokkeum-kimchi tangpyeongchae=cheongpomuk dwaejigukbap=gogi-gukbap seolreongtang=samgyetang yeondubu=hateuyeondubu peurenchitoseuteu=corncheese-toast
tuumbapaseuta=bulgogi-pasta gireumtteokboki=gungjung-tteok kkakdugibokeumbap=kimchirice chikinneoget=veg-nugget peseuchyuriseupeu=danggeunkeurimseupeu soegogiyachaeseupeu=tomato-gamja-soup saengseonkaregui=curry-chicken-gui godeungeogui=doenjang-mayo-go samchigui=mayosamchigui
imyeonsugui=jangeo-gui galchijorim=godeungeo-kimchi kodarijorim=siraegikodarijorim gajamijorim=godeungeo-kimchi kkongchijorim=godeungeo-kimchi samchijorim=godeungeo-kimchi oribokeumbap=kimchirice dakgalbibokeumbap=kimchirice sogogibokeumbap=kimchirice
moksalpilrapeu=kimchirice gogumachijeudongaseu=cheese-donkatsu gyeongyangsikdongaseu=cheese-donkatsu chijeudalgyalmali=gyeranmari gimdalgyalmali=gyeranmari chijeudakgalbi=jjajang-dakgalbi miteubolseupageti=rose-pasta pepeoronipija=sotteokpija gogumapija=sotteokpija
sukjuminarimuchim=eomukchaeminarimuchim oiyangpamuchim=oimuchim dalraeoimuchim=oimuchim buchuyangpamuchim=eonyang-steak danmujibuchumuchim=danmuji-muchim maneuljjongeomukbokeum=gamjachae-eomuk ueongeomukbokeum=buddeul-eomuk kkwarigochueomukbokeum=broccoli-eomuk kkwarigochumyeolchibokeum=myeolchi
gyeongwaryumyeolchibokeum=myeolchi chapssalkongmyeolchibokeum=myeolchi maneuljjongmyeolchibokeum=myeolchi biennamyeolchibokeum=myeolchi haemgamjachaebokeum=gamjachae pimanggamjachaebokeum=curry-gamjachae saesongimechurialjorim=jangjorim kkwarigochumechurialjorim=jangjorim gamjamechurialjorim=jangjorim
ojingeosilchaebokeum=silchaebokeum hunjeorichaesobokeum=samgyeop-chaeso dwaejigalbitteokjjim=galbijjim gochujangsamgyeopsalgui=herb-samgyeop bibimmakguksu=deulgireum-makguksu bibimnaengmyeon=bibimguksu yeolmubibimguksu=bibimguksu chogyeguksu=dakgaseumsalchogyeguksu chadolbakidoenjangjjigae=doenjangjjigae
gamjasupeu=cream-soup kokoneotsaeutwigim=saeu-twigim montekeuriseutosaendeuwichi=open-sandwich gundaeria=gimchidoria gilgeoritoseuteu=corncheese-toast beulruberikeurimchijeutoseuteu=corncheese-toast tandurichikin=orenjichilrichikin beulraekalriochikin=beulraeksyawochikin ganjangchikin=half-chicken
makeunikeori=curry pupatpongkeori=curry buchujapchae=gochu-japchae haemultang=samgyetang jokbalnaengchae=samsaek-naengchae syaorongbao=jjinmandu wangmandu=jjinmandu bokochinisaelreodeu=macaroni-salad keurokansyu=bananakeurimkeurokansyu
donmahokeukacheu=ssalkkaseu tomatosaelreodeu=dubu-tomato heukimjasaelreodeu=gamja-salad dubudalgyalgui=kkot-ham-egg bajiraksundubujjigae=sundubu konsomechikin=ppuringkle seutikdanmuji=danmuji danhobakkare=curry seupaemgui=spam-gamja
tteokgalbitteokjorim=galbi-kimchi-tteok konchijeutteokgalbi=tteokgalbi pachaebulgogi=osam dakbongjorim=dakgamjaganjangjorim yangnyeomgamjatwigim=gamja-twigim kongnamulgukbap=gukbap gamjadalgyalguk=gyeranguk sogogigamjaguk=dasima-guk hwangtaegamjaguk=gamja-deulkkae
sukjuoimuchim=matsal-oi sukjukeuraemimuchim=beurokolrikeuraemimuchim oigochumuchim=gochu sangchuoimuchim=matsal-oi dorajisagwamuchim=chicory-muchim seutelratteokboki=bunmoja-tteokbokki garaetteokboki=bunmoja-tteokbokki chadoltteokboki=bunmoja-tteokbokki guunjumeokbap=jumeokbap
myeolchijumeokbap=jumeokbap chamchimayojumeokbap=jumeokbap chijeuobeunseupageti=rose-pasta ppyeohaejangguk=gulhaejangguk dakgamjajorim=ham-gamja danhobakdwaejigalbijjim=siraegidwaejigalbijjim dakgaseumsalsaelreodeu=crab-salad gimchimandutguk=jjamppongmandutguk yubujumeoniguk=yubumuchaemakeunguk
pijadongaseu=cheese-donkatsu hwangbokgitang=doganitang dwaejigogibassakbulgogi=fruit-pork-bulgogi dalgyalsundubujjigae=sundubu aehobakdubuguk=hobak-dubuguk ojingeoboltangsu=ojingeo-tangsu sosijipeseuchyuri=maple-pastry beibikeuraepgangjeong=myeolchi-almond keuraepmatsaltwigim=kongematsaltwigim
uiryeongsikonmemilsoba=soba oksusukongui=corn-butter amondeugeuraenolra=cereal
hunjeoripoke=poke-shrimp siraegigodeungeojorim=godeungeo-siraegi keureonchitangsueo=keureonchidonseutik beurokolrisukchae=minarisukchae cheongpomukbap=mukbap beikeongamjagui=beikeonalgamjagui deriyakkichibap=deriyakkiyeoneodeopbap pyeonyukganjangjorim=dak-yak-jorim chikinsyunichel=chicken-katsu
yachaebugak=ueong-bugak tteokgogimalijorim=gogimari-jorim yeondubumakeuntang=jjamppong-yeondubu tomatobap=tomato-bap ssukgatdeulkkaemuchim=oi-deulkkae biennabeurokolribokeum=saeu-broccoli kongnamulsamsaekmuchim=kongnamul-pachae neutaribeoseotkongnamulmuchim=beoseot-kongnamul beoseotdwaejibulbaek=dwaejiganjangbulbaek
kkongchigimchijijim=godeungeo-kimchi seumokeuhaembokeum=maneuljjong-ham gimchichamchideopbap=gochu-chamchi putgochujjim=kkwari-jjim tomatoyujacheongmuchim=romeinyujacheongmuchim jajangudong=butgakeudong dongraepajeon=haemul-pajeon gimchibokeumdeopbap=chamchi-kimchi-bap gajijeon=aehobak-jeon
kkotgemuguk=honghap-mu golburiguk=agwijiriguk beurokolrimatsalchomuchim=kongnamul-matsal-cho hattainudeul=bulgogi-noodle kkaechalbeon=syokolrakkaechalbeon hongsoyukmaeswideupoteito=tangsuyuk naengyeondubu=hateuyeondubu yeoneomayodeopbap=mayo-deopbap palrakpanireu=curry
sogogimujorim=ojingeo-mujorim modeumkkaseu=saengseon-kkaseu bukeoyangnyeomgui=moksal-yangnyeom keopegeupai=eggtart sukjubeoseotbokeum=sukju-pyogo saesongibuchusaengchae=yangbaechu-buchu yangnyeomtteokgui=galtteokgaltteokgui sasaeksoborogogideopbap=junghwapungdwaejigogideopbap moksalganjangjorim=dak-yak-jorim
dakgalbiseuteikeu=garlic-dak-steak janmyeolchimuchim=gochujang-myeolchi samgyeguk=insamjeonboksamgyeguk merokkaseu=saengseon-kkaseu rojedakjjim=rose-dakbokki beibichaesomuchim=memilmuk-muchim donyukkongnamuljjigae=kongnamul-jjigae saekomchaesomuchim=jeonbok-muchim tongsalsaeuring=saeuring
dakgaejangkalguksu=jang-kalguksu seumailgamjagui=spam-gamja chijeuhaemgui=gamja-ham-gui beurokolritongmaneulbokeum=broccoli-bacon gamjabolchijeu=mac-cheese ojingeosundaejeon=ojingeo-sundae seupaemdalgyalgui=kkot-ham-egg jjajangtteokbokeum=jjajang-ori chadolbakikaljebi=kal-jebi
dorajiyujanaengchae=kongnamul-gyeoja tomatoabokadosaelreodeu=yangsangchuabokadosaelreodeu okkonomikacheu=okonomi-katsu gamabokkomodeumjorim=gamabokkojorim yangpachaemuchim=pachae dubaichokochapssaltteok=layer-choco-tteok kongnamuldwaejigalbibokeum=kongnamuldwaejigogibokeum mandugangjeongsaelreodeu=mandu-salad sagwagammalraengisaelreodeu=gammallaengi-salad
kkareubonaragamjanyokki=rojegamjanyokki kodarisaltteokgangjeong=gimmari-gangjeong gamjachaesosijibokeum=eomuksosijibokeum obokjijangajji=celery-jangajji beikeonbeoseotbokeum=cream-bacon-beoseot ssalgangjeong=sujeyoajeong butadong=pork-hobak-bap hateumatsaljeon=paengimatsaljeon seokeogukbap=gogi-gukbap
seumailurimilpai=urissalkeurimpai kkotkarong=macaron tangsugangjeong=vegan-tangsu gondeuresogogibap=mu-sogogi-bap gadarangeojangguk=sundubu-doenjang cheonsachaemayomuchim=silgonyakmayomuchim beoseotnamulbap=kongnamulbap sannamultwigim=gimmari eosurinamulbap=danhobak-bap
haetyangpabokeum=gyeran-yangpa jjajangpaengibeoseot=paengi-twigim beulruberijaemsikppangtwigim=danpatsikppangtwigim dalgyaltwigim=scotch-egg gyeojanaengchae=kongnamul-gyeoja deriyakkidaknalgaetwigim=daknalgaetwigim dubusogogijorim=ongsimi-gogi heukimjaondubu=ondubu chamoejangajjimuchim=ulwe
gogumachijeurol=imsilgogumachijeurol naengsomyeon=tantan chamoeoichomuchim=yangsongi-cho hattainudeulsaelreodeu=tomato-oi-salad maeunojingeomuguk=eolkeunojingeomuguk yangbaechubuchugyeojamuchim=yangbaechugyeojamuchim galtteokgui=galtteokgaltteokgui kkottteok=kkultteok seuwiseuseuteikeu=swiss-steak
gamjaguimuchim=mumallaengi soegogijorim=pork-gamja gyeongjangyuksa=gyeongjang maekomdalgyalbokgi=gochujangdalgyalboki myeongrandubujorim=chamchi-dubu chwinamulpyogobap=danhobak-bap hobakjjigae=donyukhobakjjigae dwaejigogitteokgangjeong=maneuldakgogitteokgangjeong oksusubeoteobokeum=oksusukonchijeubokeum
pusilribiennajorim=jjajang-mechuri sigeumchigulsoseubokeum=dak-chaeso sagwaeideu=cheongsagwa-ade padakgangjeong=dakgangjeong dasimachaemuguk=dasima-mu oisagwasaelreodeu=gammalraengisagwasaelreodeu beikeonchijeupeurai=goguma-fry monggolrianbipeu=monggolrianpokeu haemulnaengchae=chonamul-naengchae
yangpapachaegeotjeoli=cheonggyeongchae-geotjeori odaritwigim=ojingeo-twigim dakchaesojjim=chaeso-jjim hanugogiguksu=myeolchi-guksu boseutonkeurimpai=cream-pie romeinsaengchae=parae-saengchae remonyangpachomuchim=yangpa-cho donchaepapeurikabokeum=ham-paprika donyukkkwarigochugamjajorim=kkwari-gamja
jogaetsaljuk=daege-juk aehobakdeopbap=pork-hobak-bap jjusamdeopbap=jangeo-deopbap donyukgajitangsu=gaji-tangsu beoseotdeopbap=jangeo-deopbap daktwigimganjangjorim=dakgamjaganjangjorim donyukjajangchaebokeum=curry-gamjachae gajisotbap=sogogigajisotbap
ssameokneunguihaem=buwurst andongsikjjorimdak=jjimdak modeumgansik=yaksik sogogisyabeutang=eolkeun-shabu seumolnan=guunnan matdongsankkochi=dakkochi ohyangjokyangnyeombokeum=jokbal bulgogichijeugamja=bacon-cheese-gamja saelreodeuudong=butgakeudong
syainmeoseukaeteideu=passion-ade chamchidubuyangnyeomjorim=dubu-gogi-jorim chokochippeseuchyuri=maple-pastry beurokolrikkotmatsalbokeum=broccoli-matsal chilridakjorim=ohyang-dak gamjasaelreodeuppang=saelreodeuppang hateuhaemgui=gamja-ham-gui gajidonyukbulgogi=maneuldonyukbulgogi chamgireumgimchibokeumkeopbap=samgyeopsalgimchibokeumdeopbap
meksikantakochikin=nachyotakochikin seutikoimuchim=matsal-oi tomatooisagwasaelreodeu=gammalraengisagwasaelreodeu aiseumanggochijeu=pita-cheese saeusalkkanpunggi=kkanpunggi daegumaeunguk=agwimaeunguk dakgogidaepaguk=sogogi-daepa dakbulgogideopbap=bulgogi-deopbap nyuyokhatdogeupija=swirimpeuhatchikinpija
beoseotpimangbokeum=sogogi-pimang kwinamang=maple-pastry ttalgikon=ttalgi-cone angbeoteogaraetteok=anggeum-garaetteok dakdarisalhunje=dakdari-hunje daknalgaebongtwigim=daknalgaetwigim syubainhaksen=jokbal chapssalmegiganjanggangjeong=mero-ball samipgukhwamuchim=ojingeo-cho
milkeurolin=roll-cake gosarijjim=gosari-deulkkaejjim beikeonegeumaekmoning=egeumoningppangsaendeuwichi ppuringgamja=black-potato hobakbeikeonbokeum=sigeumchi-bacon-bokkeum beikeongamjajorim=pork-gamja bulgogigeotjeoli=cheonggyeongchae-geotjeori dakmukeunjijorim=mukeunjisataejorim dongtaesaljeon=gematsaljeon
dakhunjechaesosaelreodeu=bulgogi-yachae-salad baechudeulkkaetang=beoseot-deulkkae hunjejoksal=hunje-jokbal daksaljajangbokeum=dakjajangbokeum beikeonkkareubonara=pasta-cream basakbeikeuwingbong=daknalgaetwigim gogumagamjasaelreodeu=gamja-salad yujacheongmusaengchae=yuja-musaengchae saeuchilrisoseubokeum=chilrisaeutangsu
dubudeulkkaetang=hodu-sundubu podoyogeoteusaelreodeu=apple-yogurt-salad patssuktteok=ssuktteok wapeulgamjatwigim=gamja-twigim meowideulkkaemuchim=oi-deulkkae gajijorim=dubujorim makeunbuchutguk=baechu-guk seupaemtwigim=dubu-spam beurokolrichogochujangmuchim=dolnamulchogochujangmuchim
gonyakgogibokeum=ttaengcho-gogi modeumhaemjeongol=budae gangdoenjangjjim=doenjangjjigae pusilrikecheopjorim=katsu-ketchup sukjudonyukbulgogi=maneuldonyukbulgogi paengibeoseotganjangjorim=kkwari-ganjang kaljipdwaejigui=galbimatdwaejigui beikeonpimangbokeum=sogogi-pimang ojingeobeurokolrisaelreodeu=mechurialbeurokolrisaelreodeu
homijeon=dongtae-jeon aeneutaribaechomuchim=aeneutarisilpachomuchim haemulwanjagangjeong=donyuk-gangjeong buchudeulkkaeguk=baechu-deulkkae chamoeoisaelreodeu=basil-oi paengibeoseothaemmali=bacon-tteok maneuljangajji=putmaneuljangajji oriobeungui=tongdwaeji-gui dotorimuksaelreodeu=cheongpomuksaelreodeu
maragamabokkotang=malatang beikeonpaengibeoseotmali=bacon-tteok kkaetipsunyangpabokeum=gyeran-yangpa orientalbuchumuchim=neutari-buchu donyukdanhobakjjim=kkuldanhobakjjim donyukseuteikeusoseubokeum=aeneutari-kkae bassakbulgogijeon=eonyang-jeon saeuwantangmyeon=tomatotangmyeon muneobol=ojingeo-ball
dakganjangbulgogi=cheese-dakbulgogi maneuljjongdwaejigogibokeum=tomato-pork donyukcheonggyeongchaebulgogi=donyuk-beoseot oreobananasaelreodeu=pine-banana-salad auknamulmuchim=sebal saeubolyakki=saeuball-yaki chamchikonsaelreodeu=popcorn-salad haemuljjajangnudeulbokeum=mildeok-jajang ojingeoringjorim=ojingeo-mujorim
gamjakeoteulrit=veg-nugget chokoteuwiseuteu=choco-twist keuraemichaesomuchim=memilmuk-muchim orandagangjeong=oranda maeunmuchaeguk=deulkkae-mu gamabokkoba=bacon-kamaboko oksusumyeonchaesomuchim=chamsora injeolmikeuriseupirol=crispy-roll oiyangsangchusaelreodeu=cereal-salad
gajinaengguk=naengguk manggosoreube=aepeulsoreube chikeorigwailmuchim=hwangdogwailmuchim dakdarisalchaesobokeum=dak-chaeso-bokkeum gogumapumeunhambak=kimchi-pizza-hambak roseuteubabikyuwing=honey-wing maeunganjangnaengguksu=gimchinaengguksu biennachijeugui=lobster dakkkochijorim=dak-kimchi-jorim
painaepeulgoldeukiwijuseu=gold-kiwi-juice chikeorichomuchim=ojingeo-cho haemguijeon=naengijeon monggeulsundubudeulkkaeguk=sogogi-deulkkae rojedakbokeum=tanduridakbokeum kkaetipgamjajeon=gamja-jeon nudeuljjajangtteokbokeum=jjajang-ori memildoenjangmuchim=naengi gochumaneulchikin=sujemaneulchikin
tandurioribabekyu=bukgyeongsikoribabekyu dongaejang=yukgaejang oichamchimuchim=memilmuk-kimchi hotteokgunmandu=japchae-gunmandu gochujangajjimuchim=ulwe myeongyeopchaetwigim=eomuk-chae-twigim junghwajeyukmyeon=bibimguksu bassakdwaejibulgogi=jjamppong-pork hamheungmulnaengmyeon=dongchiminaengmyeon
mukmuchim=eomuk-muchim minittalgipai=ttalgi-pie papeurikassamjangmuchim=paprika-doenjang haembokeum=budaehaembokeum samsaekgyeojachaemuchim=matsal-gyeoja jocheongyugwa=yugwa dongchimiguksu=on-memil
mulojingeojorim=bangulojingeojorim oimujangajji=oi-jangajji galbimatyachaetteokssam=mussam-mari bangultomatobajilgui=bajilhyangdalgogigui myeongrantotbap=totbap yangpawasabimuchim=yangpa-cho yangpacheongyangchoganjangmuchim=yangpa-cho surichwichapssalkeurimtteok=tiramisu-tteok tiramisyukeurimtteok=tiramisu-tteok
gamjayangnyeomjangbap=gyeran-butter-bap chilrisosejitteokbokeum=sausage-tteokbokkeum gochujangdaepaeoribokeum=hunjeorichaesobokeum moksalkyubeubabekyujorim=dwaejigalbibabekyujorim kiwisoseusaelreodeu=manggososeusaelreodeu sukjugogimuchim=sukjuoimuchim sukjunamulsamsaekmuchim=kongnamulsamsaekmuchim hanuyangjitang=muguk soegogicheongpotang=muguk
kijogaegwanjabeoteogui=albutter musukchaenamul=mu-namul seokryujuseu=apple-juice eolgalichomuchim=yeolmu-doenjang eolgalissamjangmuchim=baechu-namul dongtaepotwigim=bugeopo-twigim myeongtaekkeopjiltwigim=gedari-twigim geurilchikintteokjorim=sotteoksotteokjorim dubukecheopgangjeong=dubuyangnyeomgangjeong
dubuheonigangjeong=dubuyangnyeomgangjeong gogumamongdolppang=goguma-pizza-ppang meksikankeureonchisaeutako=meksikantongsalsaeutako tonggochutwigim=basaktonggochutwigim bokeumgimchitopingbap=chamchi-kimchi-bap sogogibassakmaekomgui=bbq-pork-gui sogogideungsimsogeumgui=hanip-sogeumgui sogogichapssalgui=yeongeunchapssalgui eomuktteokbokeum=eomukchaemiltteokbokeum
joraengitteokeomukyachaebokeum=pork-yachae deulkkaebaknamulbokeum=juksun-bokkeum dakgalbicheolpanbokeum=dakgalbigulsoseubokeum bulgogimayodeopbap=tteokgalbi-mayo sutbulgogisoborodeopbap=soboro-pork-bap asakmupikeul=beet-mu podomupikeul=beet-mu halrapinyomupikeul=jalapeno-pickle samsaekpapeurikassamjangmuchim=papeurikassamjangmuchim
kolrabisaengchaemuchim=musaengchae kolrabinabakmuchim=musaengchae saeubolchaesosaelreodeu=dakhunjechaesosaelreodeu yangbaechubuchuchomuchim=sangchubuchudoenjangchomuchim buchuyangbaechuwasabimuchim=buchu-yangbaechu hateuyeongeunjeon=heart-yeongeunjeon ppyeoeopneundakgalbijjim=maeun-galbijjim sosijipumeuntteok=choco-hobaktteok sagwayujasaelreodeu=apple-salad
ojingeochaemayonejeumuchim=ilmipo-mayo eolkeunyubumuguk=ssukgat-dubuguk maekomdubumuguk=ssukgat-dubuguk makeundubumuguk=ssukgat-dubuguk kkansyosaeutangsu=chilrisaeutangsu sirieolsaeutangsu=chilrisaeutangsu maneulyangnyeomdwaejigui=galbimatdwaejigui heukimjabeurokolrimuchim=ojingeo-broccoli dolnamulchojangmuchim=dolnamulchogochujangmuchim
geomeunkkaedubutangsu=matdongsandubutangsu galrikoksusuchijeuppang=chijeuppang konchijeurolppang=chokorolppang cheongoichaebokeum=oi-bokkeum maekomoibokeum=oi-bokkeum dakgogikebap=furikake bibimdakbap=bibimbap saengorenjieideu=orange-ade pachaechikinchikinmu=banban-chicken
maekomsosijieomukbokeum=gajieomukbokeum rojesoseudakbokeum=rojedakbokeum kongdanbaeksutbulgui=jeonwonsiksutbulgui mechurigamjajorim=beikeongamjajorim danbaechudeulkkaemuchim=yangbaechu-deulkkae dongalbigimchijorim=dwaejigalbigimchijorim dwaejigogigimchijorim=dakgogigimchijorim silpaneutarichomuchim=aeneutarisilpachomuchim dakgogidangmyeonjjim=dak-dangmyeon-jjim
haemegeukacheu=egeukacheu paengimatsalgyeranjeon=corn-matsal-jeon bananageurinsaelreodeu=heobeusosijigeurinsaelreodeu bananahureikeusaelreodeu=konpeulreikeusaelreodeu chijeutteokbiennabokeum=vienna-fusilli keurimchijeurol=sausage-roll nakjisukhoechomuchim=nakji-cho
yeondubu-salad=salad*1.3 pork-chop=jeyuk chicory-yuja=sangchu-geotjeori*1.2 pineapple-salad=fruit-salad*.7 omija-pickle=pickle fish-chips=saengseon-kkaseu*1.4 jamaica-chicken=crispy-wing gogi-dubujorim=dubujorim*1.3 imreal=juice mango-sago=juice*1.5 goguma-cake=cake taco=snack-wrap*1.1
kimchi-deopbap=kimchirice*1.1 maje-deopbap=bulgogi-deopbap*1.05 cream-udon=spaghetti*1.1 blueberry-mu=pickle mu-pickle=pickle wellington-hambak=hamburg*1.4 blueberry-salad=salad nacho-salad=salad*1.5 greengrape-salad=salad beoseot-salad=salad mexican-salad=cabbage-salad*1.5 oi-tangtangi=oimuchim oreo-cake=cake mango-cake=cake redvelvet-cake=cake castella=cake*.85 cassava-chip=nacho winterberry-tea=ade*.4 vin-chaud=ade blue-lemonade=ade strawberry-juice=juice cheonggyul=juice buddeul-eomuk=eomukbokkeum gamja-eomuk=eomukbokkeum*.9 boomba-chicken=fried-chicken*1.4 godeungeo-kimchi=godeungeo-siraegi*1.2 yeongeun-gangjeong=yeongeun*1.8 gungchae-deulkkae=gungchae*1.3 ozi-cheese=wedge*1.6 tantan=jjamppong*1.1 dasima-guk=gamja-guk saeu-hobak-guk=saeu-doenjang*.6 gogi-guksu=janchiguksu*1.3 wantang=mandutguk*.5 donyuk-gangjeong=tangsuyuk pork-bbq=pokrib*1.1 jeungpyeon=kkultteok*.9 banhmi=sandwich*.9 kkaechalppang=donut boruppang=bread*1.1 flower-pie=pie fortune-cookie=cookie*.3 beoseot-jeon=buchimgae*.6 mara-budae=sausage*1.2 bunmoja-tteokbokki=tteokbokki*1.2`;
const HV = Object.fromEntries(HAND.split('\n').map(l => { const [k, ...v] = l.split(' '); return [k, v.map(Number)]; })), LV = Object.fromEntries(LIKE.split(/\s+/).map(x => { const [k, v] = x.split('='), [i, m] = v.split('*'); return [k, [i, +(m || 1)]]; }));

async function std() {
  const get = async u => { for (let i = 0; i < 5; i++) try { const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(50000) }); return await r.json(); } catch (e) { await new Promise(r => setTimeout(r, 2000)); } throw Error('못 받음'); };
  const h = await get('https://www.data.go.kr/download/columList.json?pk=15100070&ext=JSON'), q = [['publicDataPk', '15100070'], ...h.tableVO.colNmList.map(c => ['colNmList', c]), ['totalCount', h.totalCount], ['svcTableNm', h.tableVO.svcTableNm], ['perPage', 10000]];
  let L = []; for (let p = 1; p <= Math.ceil(h.totalCount / 10000); p++) L = L.concat(await get('https://www.data.go.kr/download/standard.json?' + new URLSearchParams([...q, ['page', p]]))); fs.writeFileSync(path.join(T, 'std.json'), JSON.stringify(L)); console.log('식약처 음식', L.length);
}
async function neis(per, weeks) {
  const S = J(path.join(R, 'media/meal/schools.json')), add = (d, n) => new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6)) + n * 864e5).toISOString().slice(0, 10).replace(/-/g, ''), jobs = [], out = [];
  for (const w of weeks) for (const k of KS) { const L = S[k].slice(); for (let i = 0; i < per && L.length; i++) jobs.push([k, L.splice(Math.floor(Math.random() * L.length), 1)[0], w]); }
  let i = 0, bad = 0; await Promise.all(Array.from({ length: 8 }, async () => { while (i < jobs.length) { const [k, s, w] = jobs[i++]; try {
    const r = await (await fetch(`https://open.neis.go.kr/hub/mealServiceDietInfo?Type=json&ATPT_OFCDC_SC_CODE=${s.slice(0, 3)}&SD_SCHUL_CODE=${s.slice(3)}&MMEAL_SC_CODE=2&MLSV_FROM_YMD=${w}&MLSV_TO_YMD=${add(w, 4)}`, { signal: AbortSignal.timeout(15000) })).json();
    for (const x of r.mealServiceDietInfo?.[1]?.row || []) out.push(JSON.stringify({ k, w: s.slice(0, 3) + i, d: x.MLSV_YMD, m: x.DDISH_NM.split(/<br\s*\/?>/), c: parseFloat(x.CAL_INFO), t: (x.NTR_INFO || '').split(/<br\s*\/?>/).map(z => parseFloat(z.split(':')[1])) })); } catch (e) { bad++; } } }));
  fs.appendFileSync(path.join(T, 'neis.jsonl'), out.join('\n') + '\n'); console.log('끼', out.length, '실패', bad);
}
function build() {
  /* ① 식약처 자료를 우리 그림에 */
  const O = {}, E = {};
  for (const x of J(path.join(T, 'std.json'))) {
    const o = x.FOOD_ORIGIN_NM, g = /^초등/.test(o) ? 0 : /^중고등/.test(o) ? 1 : /^산업체/.test(o) ? 2 : /^외식\(재료/.test(o) ? 3 : /^가정식/.test(o) ? 4 : /^외식\(분석/.test(o) ? 5 : 9; if (g === 9 || g > 3 && /간편조리세트|피자|버거/.test(x.FOOD_NM)) continue;
    const z = parseFloat(x.FOOD_SIZE) || 0, nm = x.FOOD_NM.trim(), i = nm.indexOf('_'), b = i < 0 ? nm : nm.slice(0, i), s = i < 0 ? '' : nm.slice(i + 1).replace(/_/g, ' '), v = K.map(k => x[k] === '' || x[k] == null ? null : +x[k]);
    let id = '', how = 9; for (const [q, h] of i < 0 ? [[nm, 0]] : [[s + ' ' + b, 1], [s + b, 1], [b, 2]]) { const d = Meal.dish(q); if (d.pic && !(s && /김치|깍두기/.test(X[d.pic].name) && !/김치|깍두기/.test(b))) { id = d.pic; how = cl(q) === cl(X[id].name) ? -1 : h; break; } }
    const e = endOf(b); if (g < 2 && z && e) (E[e] = E[e] || []).push([g, z, v]); if (id) (O[id] = O[id] || []).push([how, g, z, v]);
  }
  const serve = L => K.map((_, j) => { const f = g => med(L.filter(x => x[1] === g && x[2]).map(x => x[3][j] == null ? null : x[3][j] * x[2] / 100)); const a = f(0); if (a != null) return a; const b = f(1); return b == null ? null : b * .8; });
  const EV = {}, EZ = {}; for (const e in E) { EV[e] = serve(E[e].map(x => [0, ...x])); EZ[e] = med(E[e].filter(x => x[0] === 0).map(x => x[1])) || med(E[e].map(x => x[1])) * .8; }
  const V = {}, how = {}, best = k => { const L = O[k]; if (!L) return null; const s = L.filter(x => x[1] < 2 && x[2]); if (!s.length) return null; const e = s.filter(x => x[0] < 0), q = s.filter(x => x[0] < 2); return serve(q.length ? [...q, ...e, ...e] : s); };   /* 이름이 꼭 같은 자료는 세 번 세어 가운데값 */
  for (const k in X) { if (HV[k]) { V[k] = HV[k]; how[k] = 2; } else if (!LV[k]) { const b = best(k); if (b && b[0]) { V[k] = b; how[k] = 1; } } }
  for (const k in LV) { if (!X[k]) { console.log('없는 그림', k); continue; } let [i, m] = LV[k]; if (LV[i]) { m *= LV[i][1]; i = LV[i][0]; } if (!V[i]) { console.log('비슷한 음식의 값이 없음', k, i); continue; } V[k] = V[i].map((x, j) => x == null ? null : x * (j > 3 ? Math.min(m, 1.25) : m)); how[k] = 3; }
  const slotMed = s => K.map((_, j) => med(Object.keys(V).filter(k => X[k].slot === s && how[k] === 1).map(k => V[k][j])));
  const SM = Object.fromEntries(SL.map(s => [s, s === 'snack' ? HV.fruit.map((_, j) => med(['cake', 'cookie', 'bread', 'waffle', 'donut', 'kkultteok', 'fruit'].map(k => HV[k][j]))) : s === 'drink' ? HV.juice : slotMed(s)]));
  for (const k in X) if (!V[k]) { const e = endOf(X[k].name), L = (O[k] || []).filter(x => x[1] < 6); if (L.length && EZ[e] && (X[k].slot || 'side') === 'side') { V[k] = K.map((_, j) => med(L.map(x => x[3][j] == null ? null : x[3][j] * EZ[e] / 100))); how[k] = 4; } else { V[k] = EV[e] && X[k].slot !== 'drink' ? EV[e] : SM[X[k].slot] || SM.side; how[k] = 5; } }
  for (const k in V) if (!HV[k]) V[k] = V[k].map((x, j) => x == null ? x : j === 5 ? Math.min(x, .45) : j === 6 ? Math.min(x, .32) : x);      /* 원자료에 가끔 있는 지나치게 큰 값 */
  /* 그림 없는 갈래(-무침 …) */
  const KN = { '-무침': '무침', '-볶음': '볶음', '-튀김': '튀김', '-국': '국', '-조림': '조림', '-샐러드': '샐러드', '-구이': '구이', '-밥': '밥', '-전': '전', '-덮밥': '덮밥', '-면': '국수', '-죽': '죽', '-찜': '찜', '-찌개': '찌개' }, G = {};
  for (const k in KN) G[k] = EV[KN[k]] || SM.side;
  Object.assign(G, { '-밥': V['rice-white'], '-간식': SM.snack, '-음료': HV.juice, '-과일': HV.fruit, '-아이스크림': HV.icecream, '-떡': HV.kkultteok, '-단무지': HV.danmuji, '-김치': V.kimchi, '-겉절이': V['baechu-geotjeori'], '-고기': V.bulgogi, '-채소볶음': V.aehobak, '-쌈': HV.sangchu, '-김': HV.gim, '-달걀': V['egg-fry'], '-말이': V.gyeranmari, '-그라탕': V['corn-cheese'], '-꼬치': HV.sotteok, '?': SM.side, '-소스': [20, 3.6, .6, .4, 5, .01, .01, 1, 5, .2, 160], '-그밖': K.map(() => 0) });
  const val = d => V[d.pic] || G[d.kind] || SM[d.slot] || SM.side, fill = v => v.map(x => x == null ? 0 : x);
  /* ② 실제 급식의 합계에 학교급 배율 맞추기(자리마다 하나씩, 영양소는 함께) */
  const F = [], AL = {}, NM = {}; for (const l of fs.readFileSync(path.join(T, 'neis.jsonl'), 'utf8').trim().split('\n')) { const r = JSON.parse(l); if (!(r.c > 150 && r.c < 2000) || r.t.length < 9 || r.t.some(x => !(x >= 0))) continue;
    const D = Meal.dips(Meal.parse(r.m)), z = SL.map(() => Array(10).fill(0)); for (const d of D) { if (d.opt === 'sub') continue; const w = d.opt ? .4 : 1, s = d.kind === '-소스' ? 2 : Math.max(0, SL.indexOf(d.slot || 'side')), v = fill(val(d)); for (let j = 0; j < 10; j++) z[s][j] += v[j] * w;
      if (d.slot && !d.or && !/\//.test(d.name)) { const o = NM[d.name] = NM[d.name] || { n: 0, c: {}, p: d.pic || d.kind || '', s: d.slot }; o.n++; d.al.forEach(c => { o.c[c] = (o.c[c] || 0) + 1; }); }
      if (!d.or && !/[&/]/.test(d.name) && d.pic && d.al.length) { const o = AL[d.pic] = AL[d.pic] || { n: 0, c: {} }; o.n++; d.al.forEach(c => { o.c[c] = (o.c[c] || 0) + 1; }); } }
    F.push({ k: r.k, w: r.w, d: r.d, y: [r.c, ...r.t.slice(0, 9)], z }); }
  const solve = (M, b) => { const n = b.length; M = M.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c]; } } return M.map((r, i) => r[n] / r[i]); };
  const train = F.filter((_, i) => i % 6), S = {}, N = {};
  for (const k of KS) { const L = train.filter(x => x.k === k), g0 = k === '초등학교' ? .9 : 1.1, M = SL.map(() => SL.map(() => 0)), b = SL.map(() => 0);     /* 열량·탄·단·지를 저마다의 크기로 나누어 함께 맞춤. 음료(한 팩)는 늘 1 */
    const m = [0, 1, 2, 3].map(j => med(L.map(x => x.y[j]))); for (const x of L) for (const j of [0, 1, 2, 3]) for (let p = 0; p < 4; p++) { b[p] += x.z[p][j] * (x.y[j] - x.z[4][j]) / m[j] ** 2; for (let q = 0; q < 4; q++) M[p][q] += x.z[p][j] * x.z[q][j] / m[j] ** 2; }
    const lam = M.slice(0, 4).map((r, i) => r[i]); for (let p = 0; p < 4; p++) { const h = .25 * Math.max(...lam) / 2; M[p][p] += h; b[p] += h * g0; } M[4][4] = 1; b[4] = 1; S[k] = solve(M, b).map(x => Math.round(x * 100) / 100);
    N[k] = KO.slice(0, 10).map((_, j) => { const r = med(L.map(x => x.y[j] / (x.z.reduce((s, v, i) => s + v[j] * S[k][i], 0) || 1))); return Math.round(r * 100) / 100; }); }      /* 영양소마다 남는 어긋남(비타민·칼슘은 학교 셈이 더 큼) */
  const pre = (x, j, n) => x.z.reduce((s, v, i) => s + v[j] * S[x.k][i], 0) * (n ? N[x.k][j] : 1), test = F.filter((_, i) => !(i % 6)), rep = {};
  for (const k of KS) { const L = test.filter(x => x.k === k); rep[k] = KO.slice(0, 10).map((_, j) => Math.round(med(L.map(x => Math.abs(pre(x, j, 1) / x.y[j] - 1))) * 100)); }
  const wk = {}; { let g = [], last = null; const flush = () => { if (g.length > 3) (wk[g[0].k] = wk[g[0].k] || []).push(Math.abs(g.reduce((s, x) => s + pre(x, 0, 1), 0) / g.reduce((s, x) => s + x.y[0], 0) - 1)); g = []; }; for (const x of F) { if (last && (last.w !== x.w || last.k !== x.k || !(+x.d > +last.d && +x.d - +last.d < 5))) flush(); g.push(x); last = x; } flush(); for (const k in wk) wk[k] = Math.round(med(wk[k]) * 100); }
  console.log('다섯 날 평균 열량이 어긋나는 정도(가운데값 %)', wk);
  console.log('실제 급식', F.length, '끼 · 배율', S, '\n영양소 어긋남', N, '\n하루 값이 어긋나는 정도(가운데값 %)', rep);
  /* 음식을 바꿨을 때의 열량 차이가 맞는 쪽인지: 튀김이 있는 날과 없는 날 */
  const out = {}, rd = (x, j) => x == null ? 0 : j === 5 || j === 6 ? Math.round(x * 100) / 100 : j === 0 || j === 4 || j === 8 || j === 10 ? Math.round(x) : Math.round(x * 10) / 10;
  for (const k in V) out[k] = V[k].map(rd); const al = {}; for (const k in AL) { const o = AL[k]; if (o.n < 4) continue; const L = Object.entries(o.c).map(([c, n]) => [+c, n / o.n]).filter(x => x[1] >= .3).sort((a, b) => a[0] - b[0]); al[k] = [L.filter(x => x[1] >= .6).map(x => x[0]), L.filter(x => x[1] < .6).map(x => x[0])]; }
  const J0 = { 설명: '음식마다 급식 한 몫(초등 크기)의 어림값. 학교급 배율은 자리(밥·국·반찬·간식·음료) 차례, 맞춤은 영양소마다 실제 급식과의 비. 알레르기는 [거의 늘 드는 것, 때때로 드는 것] 번호. tools/meal-nutri.js가 만듦', 출처: '식품의약품안전처 전국통합식품영양성분정보(음식) 표준데이터, 나이스 급식식단정보', 만든날: new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), 칸: KO, 배율: S, 맞춤: N, 어긋남: rep, 다섯날어긋남: wk, 음식: out, 갈래: Object.fromEntries(Object.entries(G).map(([k, v]) => [k, v.map(rd)])), 알레르기: al, 어림: Object.fromEntries(Object.entries(how).filter(x => x[1] > 3).map(x => [x[0], 1])) };
  /* 음식 이름을 칠 때 뜨는 목록: 실제 급식에 네 번 넘게 적힌 이름 [이름, 번, 알레르기, 그림이나 갈래, 자리] */
  const NL = Object.entries(NM).filter(([n, o]) => o.n >= 4 && n.length < 19 && /^[가-힣a-zA-Z0-9 &/]+$/.test(n)).sort((a, b) => b[1].n - a[1].n).map(([n, o]) => [n, o.n, Object.entries(o.c).filter(x => x[1] / o.n >= .5).map(x => +x[0]).sort((a, b) => a - b).join('.'), o.p, SL.indexOf(o.s)]);
  fs.writeFileSync(path.join(R, 'media/meal/names.json'), JSON.stringify(NL).replace(/\],\[/g, '],\n[')); console.log('이름', NL.length, Math.round(fs.statSync(path.join(R, 'media/meal/names.json')).size / 1024) + 'KB');
  const f = path.join(R, 'media/meal/nutri.json'); fs.writeFileSync(f, JSON.stringify(J0).replace(/,"(음식|갈래|알레르기|어림|배율|맞춤|어긋남|출처|칸|만든날)":/g, ',\n"$1":').replace(/\],"/g, '],\n"')); const c = Object.values(how).reduce((s, x) => (s[x] = (s[x] || 0) + 1, s), {}); console.log('음식', Object.keys(out).length, '값의 출처(1 급식 자료 2 성분표 3 비슷한 음식 4 다른 자료 5 끝말)', c, '알레르기', Object.keys(al).length, Math.round(fs.statSync(f).size / 1024) + 'KB');
}
(async () => { if (A[0] === '--std') await std(); else if (A[0] === '--neis') await neis(+A[1] || 60, A.slice(2)); else build(); })();
