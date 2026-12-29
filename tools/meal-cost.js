#!/usr/bin/env node
/* 급식 재료비 셈 자료 만들기 (016 영양사용, 2026-12-26 선생님) — 가격 당번(meal-price.yml)이 값을 받은 뒤 날마다 돌림
   media/meal/price.json(농산물·수산물)·price-meat.json(고기·달걀)의 1kg 값 + 아래 '음식마다 재료와 1인분 양' → media/meal/cost.json
     node tools/meal-cost.js            만들기
     node tools/meal-cost.js --check    /tmp/charum-nutri/neis.jsonl의 실제 급식으로 한 끼 재료비가 그럴듯한지 봄(meal-nutri.js --neis로 받아 둔 것)
   · 양은 중학생 한 몫의 조리 전 무게(g)를 손으로 적은 어림. 학교급 배율은 nutri.json 것을 씀.
   · 시세 자료에 없는 재료(두부·콩나물·어묵·가공식품·양념)는 FIX의 어림값 — 화면에 '어림값'이라고 적고, 영양사가 학교 단가로 고칠 수 있게 함. */
const fs = require('fs'), path = require('path'), M = path.join(__dirname, '../media/meal/'), rd = f => JSON.parse(fs.readFileSync(M + f, 'utf8'));
/* 시세가 있는 재료: 이름 = 소매(01)·도매(02) 품목번호 / 품종(앞의 것부터) / 1kg이 아닌 단위일 때 그 단위의 무게(kg) */
const LIVE = `쌀 01 111 20kg
찹쌀 01 112
현미 01 115
보리 01 121
잡곡 01 113
콩 01 141
팥 01 142
녹두 01 143
감자 01 152 수미
고구마 01 151
배추 01 211 가을|월동|봄|여름 3
양배추 01 212 - 2.3
시금치 01 213
상추 01 214 적
얼갈이배추 01 215
갓 01 216
수박 01 221 - 8
참외 01 222 - 3
오이 01 223 다다기 2
애호박 01 224 애호박 .3
토마토 01 225
딸기 01 226
무 01 231 가을|월동|봄|고랭지 1.6
당근 01 232 무세척
열무 01 233
풋고추 01 242 풋고추
오이고추 01 242 오이맛
꽈리고추 01 242 꽈리
마늘 01 258
양파 01 245 양파|햇양파
대파 01 246 대파
쪽파 01 246 쪽파
고춧가루 01 248 국산
가지 01 251 - .45
미나리 01 252
깻잎 01 253
부추 01 254
피망 01 255
파프리카 01 256 - .2
멜론 01 257 - 1.8
알배추 01 279 - .9
브로콜리 01 280 - .3
방울토마토 01 422
땅콩 01 314
느타리버섯 01 315 느타리
팽이버섯 01 316
새송이버섯 01 317
사과 01 411 후지 3
배 01 412 신고 6.5
복숭아 01 413 백도 3
청포도 01 414 샤인
포도 01 414 캠벨|거봉
귤 01 415 노지|시설 .95
단감 01 416 - 1
바나나 01 418
참다래 01 419 - 1
파인애플 01 420 - 1.8
오렌지 01 421 네이블 2.2
망고 01 428 - .4
블루베리 01 429
골드키위 01 437 - 1.2
한라봉 01 439 - 1.5
체리 01 425
고등어 01 611 국산(냉장) .45
갈치 01 613 국산(냉장) .45
명태 01 615 냉동 .7
삼치 01 616 - .7
오징어 01 619 연근해(냉동)|연근해(냉장) .3
새우 02 654|- 새우
굴 02 -|굴 굴
홍합 02 -|홍합
마른미역 02 -|마른미역
다시마 02 -|건다시마
김 02 -|김 - .25
북어 02 -|북어 황태 .8
들깨 02 -|들깨 수입`;
/* 고기·달걀(price-meat.json): 이름 = 축종 품목 등급에 든 말 */
const MEAT = `돼지앞다리 4304 25
돼지삼겹살 4304 27
돼지갈비 4304 28
돼지목살 4304 68
소고기 4301 36 1등급
소양지 4301 40 1등급
소갈비 4401 31
닭고기 9901
달걀 9903
우유 9908 01`;
/* 시세 자료가 없는 재료의 1kg 어림값(원). 학교마다 다름 */
const FIX = `두부 5500 콩나물 3500 숙주 3500 어묵 8000 햄 11000 소시지 11000 베이컨 17000 떡볶이떡 5000 떡국떡 5000 당면 8000 국수 3500 우동면 3500 파스타면 3500 라면사리 5000 쌀국수면 5000 만두 8500 냉동튀김 10500 돈가스 10500 새우튀김 16000 치킨너겟 10500 치즈 14000 버터 16000 우유 2700 생크림 9000 완제품김치 4700 삶은나물 8500 도라지 13000 연근 7500 우엉 8500 미역줄기 3500 단무지 2800 피클 4500 묵 3800 낙지 15000 주꾸미 13000 조개살 13000 오리고기 14500 순대 6500 참치캔 10500 연어 28000 흰살생선 11000 장어 38000 전복 42000 양고기 26000 랍스터 30000 꽃게 14000 곱창 13000 카레가루 9500 짜장가루 9000 토마토소스 5500 크림소스 7500 드레싱 6500 소스 5500 표고버섯 13000 양송이버섯 11000 곤약 3500 단호박 3800 옥수수캔 3800 황도캔 4000 삶은콩비지 3000 청국장 8000 된장 4500 고추장 5500 유부 13000 만두피 6000 밀가루 1800 부침가루 2500 식용유 3000 깨 15000 잔멸치 22000 건새우 24000 진미채 26000 쥐포 28000 황태포 38000 명엽채 24000 조미김 45000 콩자반콩 10000 옥수수 4500 빵 9500 케이크 16000 과자 13000 떡 8500 푸딩 7000 젤리 7000 아이스크림 9000 피자 11000 초콜릿 17000 견과 19000 주스 3500 요구르트 4500 떠먹는요거트 6500 두유 3300 차 1200 양념 6000 메추리알 7500 산나물 11000 해초 9000 메밀면 4500 뇨끼 9000 골뱅이 17000 꼬막살 15000 해파리 9000 가리비 18000 족발 15000 양념육 13000`;
/* 음식마다 재료(g). 양념은 갈래마다 저절로 더함(YN). 앞에 = 이면 양념 없음 */
const R = `rice-white: 쌀80
rice-mix rice-sorghum rice-millet rice-barley rice-black rice-oat rice-yulmu rice-memil rice-yellow rice-green rice-tomato rice-blueberry furikake: 쌀72 잡곡8
rice-brown: 쌀60 현미20
rice-bean rice-chickpea: 쌀72 콩9
rice-red-bean: 쌀72 팥7
rice-nokdu: 쌀72 녹두7
rice-sticky: 쌀40 찹쌀35 팥5
rice-corn: 쌀72 옥수수캔12
rice-bam yeongyang-bap yeonnip-bap: 쌀55 찹쌀20 견과12
goguma-bap: 쌀72 고구마25
mu-bap kongnamulbap: 쌀80 콩나물45 무15 돼지앞다리20
gondeurebap mukeunji-bap: 쌀80 삶은나물30
jeonbok-bap: 쌀80 전복20
muneo-bap: 쌀80 낙지25
friedrice: 쌀85 돼지앞다리25 양파15 당근12 애호박12 달걀20
kimchirice: 쌀85 완제품김치45 돼지앞다리25 양파10 달걀25
paella: 쌀85 새우25 오징어20 파프리카12 양파12
albap: 쌀85 단무지12 완제품김치20 조미김3 소스12
jumeokbap: 쌀70 조미김3 참치캔15 당근5
yubu-chobap: 쌀75 유부25 당근5
gimbap: 쌀75 조미김4 단무지15 햄15 달걀20 당근12 시금치10
bibimbap: 쌀85 소고기20 콩나물25 시금치15 당근12 애호박15 달걀50 고추장15
yeolmu-bibimbap: 쌀85 열무45 달걀50 고추장15
chamchi-bibimbap chammayo: 쌀85 참치캔35 양배추15 조미김2 드레싱10
jangjorim-butter: 쌀85 소고기30 버터6 달걀25
curry hayashi: 쌀85 돼지앞다리35 감자35 양파30 당근15 카레가루18
jajangmyeon: 우동면130 돼지앞다리35 양파40 양배추25 짜장가루20
jjajang-bap: 쌀85 돼지앞다리35 양파40 감자25 양배추20 짜장가루20
mayo-deopbap chibap: 쌀85 닭고기55 달걀30 양파15 드레싱12
spam-mayo: 쌀85 햄35 달걀30 양파15 드레싱12
omurice: 쌀85 달걀55 햄15 양파15 당근8 소스20
bulgogi-deopbap: 쌀85 소고기60 양파25 당근8 팽이버섯8
jeyuk-deopbap chashu-deopbap: 쌀85 돼지앞다리70 양파25 양배추20 대파5
jjimdak-deopbap: 쌀85 닭고기70 양파20 당근10 당면8
mapa-deopbap: 쌀85 두부60 돼지앞다리25 양파15 대파5
jangeo-deopbap: 쌀85 장어45 양파10 달걀20
jukkumi-deopbap: 쌀85 주꾸미60 양파20 양배추20
heundeul-dosirak: 쌀85 완제품김치25 달걀50 소시지25 조미김2 잔멸치3
bibimguksu jjolmyeon deulgireum-makguksu: 메밀면80 양배추15 오이15 달걀25 소스20
udon-bokkeum: 우동면130 새우20 양배추25 양파15 숙주15 소스15
spaghetti: 파스타면65 소고기20 양파25 토마토소스60 양송이버섯8
pasta-cream rose-pasta: 파스타면65 베이컨15 양파20 크림소스60 양송이버섯10
pasta-oil: 파스타면65 새우20 마늘8 브로콜리10
lasagna: 파스타면35 소고기25 토마토소스50 치즈25 양파15
miyeokguk maesaengi-guk: 마른미역3 소고기18 마늘1
doenjangguk miso-guk: 배추30 두부20 된장10 대파3
geundae-guk auk-guk: 산나물20 두부15 된장10 건새우1
ugeojiguk konggaru-guk: 배추50 소양지18 된장9 대파4
saeu-doenjang: 새우18 무20 애호박12 된장10
sundubu-doenjang doenjangjjigae: 두부45 애호박20 감자20 양파12 된장12 조개살6
cheongguk: 청국장22 두부40 완제품김치20 돼지앞다리12
yukgaejang: 소양지28 삶은나물18 숙주20 대파12 고춧가루1.5
dakgaejang: 닭고기35 삶은나물18 숙주20 대파12 고춧가루1.5
kongnamulguk: 콩나물40 대파4 다시마.8
kimchi-kongnamulguk: 콩나물30 완제품김치25 대파4
eomukguk eomuk-maeuntang: 어묵35 무30 대파4 다시마.8
kimchijjigae jjageuri: 완제품김치50 돼지앞다리30 두부30 양파8 대파4
kongbiji: 삶은콩비지60 돼지앞다리20 완제품김치25
gochujang-jjigae: 돼지앞다리25 감자35 애호박20 양파12 두부20 고추장9
sundubu sundubu-white: 두부80 조개살12 달걀20 양파10 대파4
budae: 햄25 소시지15 완제품김치25 두부25 라면사리12 양파10
gomtang galbitang doganitang: 소양지40 무25 대파5 당면6
gopchang-jeongol: 곱창45 양배추25 양파15 대파6 팽이버섯8
tteokguk jorangi: 떡국떡95 소고기18 달걀15 대파4
tteok-manduguk: 떡국떡50 만두50 소고기10 달걀15 대파4
sundaeguk: 순대45 돼지앞다리12 대파5 들깨2
mandutguk mandu-jeongol: 만두80 달걀15 소고기8 대파4
muguk soegogi-beoseot-guk soegogi-dangmyeon: 소고기22 무40 대파4 느타리버섯6
gyeranguk: 달걀30 양파8 대파4
bugeoguk: 황태포6 무25 두부15 달걀12 대파3
samgyetang samgyetang-leg nurungjitang: 닭고기85 찹쌀10 마늘4 대파5
dakjuk: 쌀35 찹쌀15 닭고기30 당근6 애호박6
huinjuk sungnyung: = 쌀25
yachaejuk: 쌀35 찹쌀10 당근10 애호박12 느타리버섯8
hobakjuk: 단호박90 찹쌀20
patjuk: 팥35 찹쌀25
jeonbokjuk: 쌀45 전복25 당근6
gamjatang: 돼지갈비85 감자40 배추25 들깨3 대파5
oritang: 오리고기65 무20 미나리6 들깨3
chueotang: 흰살생선30 배추35 들깨4 된장8
kkotgetang kkotge-doenjang: 꽃게50 무25 애호박12 된장7 대파4
jogaetang honghap: 조개살20 무10 대파4 풋고추1
daseulgi: 조개살15 배추25 된장9 부추3
gul-guk: 굴25 무25 두부15 대파3
maeuntang jiri altang: 흰살생선45 무30 두부15 미나리4 대파4
yeonpotang bulnak: 낙지40 무25 배추20 팽이버섯6 소고기10
ojingeo-muguk ojingeo-jjigae: 오징어28 무35 대파4
dubu-saeujeot tangguk: 두부40 무25 애호박10 대파3
yubu-guk gatsuo-guk: 유부8 무15 우동면20 대파3
beoseot-tang beoseot-maeuntang: 느타리버섯15 팽이버섯10 두부15 무20 소고기8
gamja-guk ongsimi: 감자50 양파10 애호박10 달걀10 대파4
mukguk: 묵60 완제품김치20 조미김1
deulkkae-mu: 무55 들깨5 표고버섯3
naengguk: 오이35 마른미역1
nabak-kimchi dongchimi: 완제품김치70
wanja-tang: 돼지앞다리25 두부20 무15 달걀8
cream-soup broccoli-soup corn-soup pumpkin-soup: = 크림소스45 우유50 양파10 옥수수캔8
sujebi kimchi-sujebi jjamppong-sujebi: 만두피45 감자25 애호박15 양파10 조개살6
kalguksu janchiguksu: 국수60 애호박15 당근6 달걀12 조개살6
udong: 우동면110 어묵15 유부5 대파4
soba on-memil: 메밀면80 무15 조미김1 대파3
kimchi-guksu: 국수60 완제품김치35 오이12 달걀12
ramen ssalguksu: 쌀국수면60 돼지앞다리20 숙주30 양파10 대파4
jjamppong jjamppong-guk nagasaki cream-jjamppong: 오징어18 새우12 조개살10 양배추25 양파15 우동면25
malatang: 소양지22 배추25 숙주20 당면8 두부15 어묵12 소스15
subak-hwachae: = 수박60 황도캔25 주스60
kimchi bokkeum-kimchi baekkimchi godeul-kimchi chonggak kkakdugi seokbakji yeolmu pakimchi gat-kimchi oisobagi oi-kkakdugi buchu-kimchi: = 완제품김치38
kkaennip: 깻잎10
baechu-geotjeori bomdong bomdong-geotjeori: 알배추38 고춧가루1.2 쪽파2
buchu-geotjeori buchu-gyeoja: 부추22 양파10 고춧가루.8
sangchu-geotjeori chicory-muchim ssamchu-geotjeori chamnamul-geotjeori yuchae-geotjeori cheonggyeongchae-geotjeori: 상추22 양파8 고춧가루.8
spinach sigeumchi-gochujang: 시금치50 깨.5
cheonggyeongchae yuchae yeolmu-namul geundae morning-glory sebal naengi dongcho: 산나물42 깨.5
yeolmu-doenjang baechu-namul baechu-jjim siraegi: 얼갈이배추55 된장5 깨.5
chwinamul chamnamul minari kkaennip-namul: 산나물38 들깨1
gosari juksun goguma-julgi: 삶은나물40 들깨1
doraji deodeok: 도라지32 고추장4
samsaek: 도라지12 삶은나물14 시금치18
kongnamul kongnamul-maeun kongnamul-pachae: 콩나물48 당근3 대파3 깨.5
kongnamul-dangmyeon: 콩나물40 당면10 양파8
sukju sukju-bokkeum: 숙주48 당근4 미나리3
sukju-bokkeum: 숙주45 돼지앞다리25 양파8
mu-namul musaengchae: 무52 고춧가루.6 대파2
mumallaengi mu-jangajji ulwe gungchae: 단무지30 고춧가루.5
danmuji danmuji-muchim chicken-mu mussam: = 단무지32
pickle cabbage-pickle jjasai yangpa-jangajji: = 피클32
kkaennip-mussam: 단무지25 햄10 파프리카10 깻잎3
oimuchim nogak oijimuchim oi-sagwa oi-bae: 오이42 양파6 고춧가루.7
oi veg-sticks: = 오이35 당근12
oi-bokkeum: 오이45 당근4
gochu put-gochu: = 오이고추25 된장5
kkwari-jjim: 꽈리고추28 밀가루3
aehobak aehobak-beoseot: 애호박45 양파8 당근4
gaji gaji-bokkeum: 가지48 양파8 대파2
maneuljong: 산나물35 고추장4
beoseot saesongi neutari: 새송이버섯25 느타리버섯20 양파8 파프리카5
yachae-gui: 애호박25 새송이버섯20 파프리카15 방울토마토15
broccoli broccoli-kkae broccoli-dubu: 브로콜리38 소스8
yangbaechu ssam-baechu: = 양배추40 된장8
sangchu kkaennip-ssam: = 상추20 깻잎4 된장8
dasima-ssam mul-miyeok-ssam: = 해초35 소스10
miyeok-julgi: 미역줄기35 양파6 당근3
miyeok-cho kkosiraegi tot dasimachae parae-saengchae tot-dubu: 해초28 무12 오이8
yeongeun ueong ueong-bugak: 연근35 깨.5
kongjaban: 콩자반콩18
gim: = 조미김3
gimjaban gimbugak twigak: 조미김6
jjokpa-gim: 쪽파20 조미김4
myeolchi: 잔멸치11 견과3
geonsaeu: 건새우11 견과2
jinmi: 진미채17 소스5
myeongyeop: 명엽채15 소스4
jwipo: 쥐포15 소스5
dotorimuk cheongpomuk muk-salad memilmuk-muchim memilmuk-kimchi: 묵70 오이8 상추4 조미김1
gonyak haepari: 곤약35 오이12 당근6 양배추10 소스8
bibim-dangmyeon japchae: 당면18 돼지앞다리12 시금치8 당근8 양파10 표고버섯3
gochu-japchae: 돼지앞다리30 피망15 양파15 표고버섯4
pachae: 대파25 고춧가루.8
eomukbokkeum bol-eomuk eomuk-bar: 어묵42 양파10 당근4 피망4
sausage sausage-gui: 소시지45 양파12 피망6 소스10
ham-gui: 햄42
ham-egg-jeon sausage-jeon: 햄35 달걀18 밀가루4
tteokbokki gungjung-tteok jjajang-tteokbokki cream-tteokbokki rose-tteokbokki tteok-kkochi tteok-gangjeong: 떡볶이떡65 어묵15 양배추12 대파3 소스14
cream-gnocchi: 뇨끼55 크림소스35
gamjajorim albutter: 감자65 당근6 양파6
gamjachae curry-gamjachae: 감자52 양파8 당근5 햄6
wedge gamja-twigim swirl-potato: = 냉동튀김50 식용유6
goguma-twigim matang: 고구마65 식용유8 소스5
yeongeun-twigim modum-twigim beoseot-tangsu: 감자20 당근10 양파12 고구마15 밀가루14 식용유9
gamja-salad sweetpumpkin-salad: 감자60 달걀12 오이6 드레싱12
macaroni-salad corn-salad corn-cheese pasta-salad: 옥수수캔35 파스타면8 드레싱12 파프리카4
salad cabbage-salad cheese-salad yeongeun-salad: = 양배추28 상추8 방울토마토12 드레싱13
fruit-salad hwangdo-salad mandarin-salad mango-salad: = 양배추12 황도캔25 사과18 드레싱12
chicken-salad cobb-salad: = 닭고기22 상추10 양배추20 방울토마토12 드레싱14
crab-salad: = 어묵18 오이15 양배추15 드레싱12
caprese: = 토마토45 치즈18 드레싱6
dubujorim dubu-gui ondubu dubu-muchim dubu-jeon dubu-gangjeong dubu-yuringi: 두부80 양파5 대파3
chamchi-dubu: 두부70 참치캔15
mapa: 두부65 돼지앞다리22 양파12 대파4
dubu-kimchi: 두부60 완제품김치35 돼지앞다리20
gyeranmari omelet scramble gyeranjjim: 달걀55 당근4 대파2 치즈2
egg-fry boiled-egg: = 달걀55
jangjorim egg-jangjorim: 메추리알48 꽈리고추4
meat-jangjorim: 소고기38 메추리알18 꽈리고추4
buchimgae kimchi-jeon buchu-jeon baechu-jeon chamnamul-jeon parae-jeon: 부침가루20 완제품김치20 부추8 양파8 식용유6
haemul-pajeon okonomiyaki: 부침가루20 오징어15 쪽파10 양배추12 식용유6
aehobak-jeon hobak-jeon gamja-jeon oksusu-jeon nokdu-jeon: 애호박35 감자12 달걀10 부침가루8 식용유5
dongtae-jeon modum-jeon: 흰살생선42 달걀18 밀가루5 식용유5
donggeurang meatball: 돼지앞다리45 두부12 양파8 달걀8 소스8
yukjeon: 소고기50 달걀18 밀가루5
memil-jeonbyeong gimmari napjak-mandu bibim-mandu mandu jjinmandu mandu-gangjeong chungwon goguma-chungwon jjajo menbosha: 만두58 양배추8 식용유4 소스5
goroke menchi chaldog cheese-stick: = 냉동튀김55 식용유7 소스8
donkatsu cheese-donkatsu saengseon-kkaseu saeu-kkaseu chicken-katsu: = 돈가스85 식용유10 소스15 양배추10
fried-chicken dakgangjeong ppuringkle buffalo-wing chicken-tender jipai banban-chicken gochu-mayo padak tongdak dakdari-twigim yuringi kkanpunggi: 닭고기95 밀가루10 식용유10 소스12
dakdari dakbong crispy-wing dakkochi chicken-steak: 닭고기110 소스12
dakbokkeum jjimdak rose-jjimdak bunmoja-jjimdak: 닭고기105 감자28 양파14 당근8 당면5
dakgalbi jjajang-dakgalbi cheese-buldak paengi-buldak: 닭고기80 양배추25 고구마12 떡볶이떡10 양파10 치즈5
mukeunji-dak: 닭고기90 완제품김치40
dak-bossam: 닭고기85 상추10 양파8
bulgogi eonyang chop-steak shabu: 소고기65 양파18 당근5 팽이버섯8 대파4
ori ori-bokkeum ori-bulgogi: 오리고기65 부추8 양파12 양배추10
jeyuk ganjang-jeyuk osam donyuk-beoseot kongbul: 돼지앞다리75 양파18 양배추14 대파4 고추장5
maekjeok moksal-steak: 돼지목살80 부추5 양파8
samgyeop camping-gui tongsamgyeop dongpayuk: 돼지삼겹살80 마늘3 양파8
suyuk ohyang-jangyuk chashu: 돼지목살85 마늘3 대파5
jokbal bul-jokbal: 족발75 마늘2
galbijjim maeun-galbijjim pokrib galbi-fried deungppyeo-jjim: 돼지갈비115 감자18 당근8 양파10
deunggalbi-kimchi: 돼지갈비105 완제품김치40
kimchijjim: 돼지목살65 완제품김치48 두부15
donmahawk: 돼지목살100 소스12
la-galbi: 소갈비85 배8 양파6
lamb: 양고기75 소스8
tteokgalbi hamburg cheese-hamburg: 돼지앞다리45 소고기25 양파14 소스14
tangsuyuk kkwobaro: 돼지앞다리62 밀가루12 식용유10 양파10 당근5 소스14
sundae jjin-sundae: 순대60 양배추18 깻잎2 양파8
nakgopsae: 낙지25 곱창20 새우15 양파12 대파4
mala-xiangguo: 돼지앞다리30 배추20 숙주15 새우10 당면6 소스15
nakji: 낙지55 양파14 당근5 대파4
jukkumi jukkumi-muchim: 주꾸미55 양파14 양배추12 대파4
ojingeo ojingeo-sukhoe: 오징어60 양파15 양배추12 당근5
ojingeo-cho: 오징어35 오이18 무12 미나리4
ojingeo-eomuk: 오징어20 어묵22 양파8
ojingeo-twigim: 오징어50 밀가루12 식용유9
golbaengi: 골뱅이32 오이14 양배추10 국수8
kkomak: 꼬막살35 양파5
garibi: 가리비45 치즈10
agujjim: 흰살생선60 콩나물45 미나리6
boiling-seafood gambas: 새우35 오징어20 홍합25 옥수수15 마늘4
kkansyo cream-shrimp kadaif-shrimp saeu-twigim gamjamari-shrimp butterfly-shrimp shrimp-skewer: 새우튀김60 식용유7 소스12
lobster: 랍스터60 치즈10
jeonbok-gui: 전복45 버터4
fish godeungeo-siraegi: 고등어75 무8
galchi: 갈치70
teriyaki-fish bangeo: 삼치72 소스8
gajami bollak: 흰살생선75 식용유4
salmon: 연어65 소스10
fish-jorim kkongchi-kimchi: 고등어65 무35 대파4
saengseon-gangjeong: 명태65 밀가루6 식용유6 소스10
saeu-tapas ham-tapas: = 빵25 새우12 치즈8 드레싱6
somyeon: = 국수25
tangerine: = 귤95
strawberry: = 딸기65
apple: = 사과70
pear: = 배75
banana: = 바나나90
pineapple: = 파인애플95
kiwi: = 참다래80
gold-kiwi: = 골드키위80
grape: = 청포도70
grape-purple: = 포도80
cherrytomato: = 방울토마토60
orange: = 오렌지100
melon: = 멜론110
persimmon hongsi gotgam: = 단감80
watermelon: = 수박160
chamoe: = 참외100
tomato: = 토마토75
plum peach: = 복숭아85
mango: = 망고70
blueberry: = 블루베리30
cherry: = 체리40
fruit: = 사과35 귤40
hallabong hwanggeumhyang: = 한라봉90
corn: = 옥수수110
gun-goguma: = 고구마95
gil-gamja: = 냉동튀김70
nuts: = 견과15
milk: = 우유200
yogurt-cup squeeze-yogurt biyott yogurt-pudding: = 떠먹는요거트85
yogurt yogurt-drink fruit-yogurt-drink yogurt-pack yogurt-bottle: = 요구르트100
choco-milk strawberry-milk banana-milk strawberry-latte hot-choco: = 우유200
soymilk misutgaru: = 두유150
dunggulle icetea: = 차150
bread croissant toast garlic-bread hoppang bungeoppang gukhwappang gyeranppang kkwabaegi donut chapssal-donut muffin madeleine financier waffle churros cheeseball hotteok kkotppang gamja-bread sipwonppang cream-castella cream-omelet hodu-gwaja choux: = 빵48
cake choco-cake cheesecake roll-cake tiramisu eggtart macaron pie pecan-pie gamgyul-pie butter-tteok dujjonku: = 케이크48
pizza quesadilla: = 피자85
burger bapburger sandwich croque snack-wrap hotdog bun-hotdog tortilla naan sotteok takoyaki onion-ring: = 빵40 햄22 치즈6 양배추10 소스8
tteok kkultteok chapssaltteok injeolmi jeolpyeon omegi mangae baekseolgi pizza-seolgi susu-bukkumi fruit-mochi yakgwa: = 떡50
cookie geonppang chocopie ppaeppaero nacho oranda popcorn gwaja pocket-pie marshmallow: = 과자25
chocolate: = 초콜릿18
juice apple-juice grape-juice mango-juice peach-juice plum-juice pear-juice jamong-juice greengrape-juice hallabong-juice yuja-juice maesil sikhye jamong-tea jamong-ade ade ion-drink: = 주스150
jelly pudding water-jelly puree: = 젤리75
icecream bead-ice chaltteok-ice mango-bar slush: = 아이스크림75
jikoba-bap: 쌀85 닭고기65 떡볶이떡25 양파15 소스14
yetnal-dosirak: 쌀85 달걀50 소시지20 완제품김치30
donkatsu-deopbap: 쌀85 돈가스80 달걀30 양파25
bulgogi-pasta: 파스타면65 소고기40 양파20 양송이버섯8
goguma-soup: = 크림소스40 우유60 고구마50 양파10
beoseot-deulkkae: 표고버섯15 느타리버섯20 들깨6 대파3
sogogi-daepa: 소고기28 대파35 무20 고춧가루1.5
toran: 소고기20 감자50 무25 대파4
kongnamul-osaek: 콩나물40 오이10 당근8 파프리카5
saeu-chip crispy-roll bouchee cereal: = 과자25
goguma-salad: 고구마60 드레싱12 옥수수캔6
apple-salad: = 양배추22 상추12 사과35 드레싱13
waldorf: = 사과50 드레싱15 양배추10
goguma-gratin: 고구마70 치즈20 옥수수캔10
danhobak-jjim: = 단호박90
salt-bread croffle garlic-pie fresh-castella: = 빵50
dubu-duruchigi: 두부80 돼지앞다리30 양파10 대파4
pork-yachae: 돼지앞다리55 양파20 당근8 피망8
steak: 소고기100 양송이버섯10 브로콜리10 소스12
gold-kiwi-juice peach-ade omija-ade: = 주스200
mango-mochi: = 떡50
crab-soup: 어묵20 달걀25 팽이버섯8 대파3
corn-butter: = 옥수수110 버터5
broccoli-peanut: 브로콜리38 땅콩5 소스8
gukbap: 쌀70 소고기20 콩나물25 무20 대파5
honghap-mu: 홍합35 무35 대파4
eolkeun-sujebi: 만두피45 감자25 애호박15 양파10 고춧가루1
sogogi-juk: 쌀50 소고기20 당근6 애호박6
kkotteokguk: 떡국떡95 소고기15 달걀15 대파4
naengi-konggaru: 삶은나물25 된장10 대파3
kimchi-muchim: = 완제품김치40
myeongi: 깻잎15 소스5
vitamin-geotjeori: 상추40 양파6 고춧가루1
garibi-muchim: 조개살40 양파12 오이12 소스8
sigeumchi-matsal: 시금치40 어묵12
gim-muchim: 조미김6
saeu-ball: 새우40 밀가루8 식용유6
hash-brown smile-gamja jjondeuk-gamja: = 냉동튀김50 식용유6
kkaennip-jeon: 깻잎8 돼지앞다리25 두부15 달걀15 식용유5
yuja-tea aloe lemon-juice greengrape-ade: = 주스200
gyeran-bokki: 달걀55 떡볶이떡20 양파8 소스12
gamja-beombeok: 감자70 드레싱8
goguma-danhobak: 고구마35 단호박35 드레싱5
ueong-gangjeong: 우엉40 밀가루6 식용유6 소스10
maneuljjong-ham: 산나물30 햄25
saeu-mu-jorim: 무70 새우18 소스8
dak-teriyaki: 닭고기90 양파15 소스14
sogogi-baechu: 소고기22 배추45 된장4 대파4
gyeongsang-muguk: 소고기22 무40 콩나물15 대파5 고춧가루1
chamchi-juk: 쌀50 참치캔25 당근6 애호박6
mul-miyeok: 해초35 마늘1
miyeokguksu: 해초35 오이10 당근5 소스8
spam-kimchi: 완제품김치45 햄28 대파3
doraji-gui: 도라지40 고추장5 식용유3
eohyang-gaji: 가지55 돼지앞다리18 대파4 소스10
kkaennip-geotjeori: 깻잎18 양파8 고춧가루1
eolgari-geotjeori: 얼갈이배추50 양파5 고춧가루1.5
dolnamul: 산나물40 고춧가루1
dolnamul-oi: 산나물30 오이15 고춧가루1
dolnamul-sagwa: 산나물30 사과20 고춧가루1
kkanpung-saeu: 새우튀김60 식용유7 소스12
bunmoja-rose: 당면25 떡볶이떡25 소시지15 크림소스25 양파10
meatball-gratin: 돼지앞다리40 소고기15 토마토소스20 치즈15
ttalgi-salad: = 양배추20 상추12 딸기25 드레싱13
jamong-salad orange-salad: = 양배추20 상추12 오렌지25 드레싱13
guun-yachae-salad: 가지15 애호박20 파프리카12 새송이버섯12 상추8 드레싱10
yeongeun-yuja: 연근40 소스8
cookie-bun oksusu-ppang pizza-hoppang bushman: = 빵55
shrimp-potato-pie: = 냉동튀김70 식용유7
gyeongdan blueberry-tteok ttalgi-cream-tteok: = 떡50
black-sapphire: = 포도80
jjagyechi: 라면사리65 달걀50 치즈12 짜장가루12
curry-udon: 우동면130 돼지앞다리25 감자20 양파20 당근8 카레가루15
steak-deopbap steak-sotbap: 쌀85 소고기70 양파15 마늘3 소스10
moksal-steak-deopbap: 쌀85 돼지목살75 양파18 피망6 소스14
wandukong-bap: 쌀72 콩9
rice-milssal: 쌀72 잡곡8
satae-suyuk: 소고기80 부추6 대파4
jambalaya-chicken: 닭고기90 토마토소스20 소시지10 양파10 피망5
samsaek-naengchae: 오이20 어묵15 달걀12 당근8 소스8
danhobak-gratin: 단호박70 치즈20 옥수수캔8
tomato-hwangdo: = 방울토마토35 황도캔30
kolrabi-stick: = 무50
paprika: = 파프리카45
sigeumchi-frittata: 달걀55 시금치12 치즈8 방울토마토8
myeongran-sotbap: 쌀85 조개살20 조미김1 버터3
ravioli: 파스타면60 치즈15 토마토소스45
jangeo-gui: 장어60 소스8
celery-jangajji: = 피클32
dubu-salad: 두부45 상추12 양배추15 방울토마토10 드레싱12
sogogi-dubu-jjigae: 두부50 소고기15 애호박12 양파10 고추장3 대파4
paengi-jangguk: 팽이버섯22 두부12 유부5 대파3
cupcake rainbow-cake crepe-cake chestnut-tart: = 케이크50
gam-mallaengi: = 단감80
string-cheese: = 치즈25
goguma-latte: = 우유150 고구마40
blueberry-ade zero-soda: = 주스200
fruit-pudding: = 푸딩90
meringue cotton-candy: = 과자13
saengseon-twigim: 명태65 밀가루8 식용유8
dak-bbq: 닭고기85 양파8 피망5 소스12
chamnamul-sagwa: 산나물30 사과20 고춧가루1
gamjachae-cheese: 감자55 치즈12 햄5
tteokgalsae: 돼지앞다리40 소고기20 새우20 치즈12 양파10
quattro-twigim: 고구마20 당근15 옥수수캔12 대파5 밀가루12 식용유10
chizza: 닭고기80 치즈20 토마토소스12 식용유8
mukmallaengi: 묵60 양파10 당근5 피망5
ganjang-egg-bap: 쌀85 달걀50 조미김2
satae-jjim: 돼지앞다리75 감자20 당근10
sanjeok-kkochi: 햄15 소고기12 단무지10 달걀15 대파5
matsal-oi: 오이45 어묵20
hunje-samgyeop: 돼지삼겹살75
jamong: = 오렌지90
choco-cereal dalchip yugwa ssal-gwaja heart-pie: = 과자25
dak-curry: 닭고기85 양파12 당근8 소스12
gamja-vienna: 감자45 소시지30 양파8
donyuk-jjajang: 돼지앞다리60 양파15 양배추15 애호박8 소스12
hotteok-pie goguma-ppang choco-cornet pancake: = 빵55
grape-crimson: = 포도70
obokchae: 무35 오이10
choco-chapssal: = 떡50
ojingeo-deopbap: 쌀85 오징어40 양파15 양배추20 당근8 고추장12
energy-bar: = 견과20 과자10
jangeo-gangjeong: 장어55 밀가루8 식용유8 소스12
gamja-gratin: 감자60 치즈15 햄8 우유30
bacon-tteok: 떡볶이떡50 베이컨20
vienna-memechu: 소시지30 메추리알30 양파8 피망5
gimmari-gangjeong: 떡볶이떡45 당면8 김2 식용유7 소스12
blueberry-juice abc-juice strawberry-smoothie: = 주스150
ojingeo-tteok: 오징어35 떡볶이떡40 양배추12 대파4 고추장10
japchae-bap: 쌀85 당면18 돼지앞다리20 당근8 양파10 시금치10
maesaengi-tteokguk: 떡국떡75 굴20 해초15
banana-latte: = 우유180 바나나25
donyuk-teriyaki: 돼지앞다리80 양파12 소스12
bok-chocopop: = 초콜릿18
golden-egg: = 달걀55
haemul-gratin: 새우20 오징어20 치즈18 우유30 브로콜리8
sundubu-jjamppong: 두부70 오징어18 조개살10 배추15 양파10
hongge-jeon: 어묵20 부추8 양파8 달걀25 밀가루8 식용유5
chamchi-jeon: 참치캔25 당근6 양파8 달걀25 밀가루8 식용유5
sukju-mujangajji: 숙주40 무20
jang-kalguksu: 국수60 감자20 애호박12 양파8 달걀12 고추장10
goguma-jorim: 고구마65 소스5
kolrabi-sagwa: 무40 사과20 고춧가루1
nakji-kimchijuk: 쌀45 낙지20 완제품김치25
saeu-muguk: 새우18 무40 대파4
isaek-namul: 콩나물30 시금치30
buchu-paengi: 부추25 팽이버섯25
yeongeun-sagwa: 연근35 사과20 드레싱10
gedari-twigim: 어묵55 밀가루8 식용유8
gochu-chamchi-bokkeum: 참치캔45 양파15 당근8 애호박8 고추장6
modum-jangajji: 양파15 오이15 무15
shine-pudding: = 푸딩90
danggeun-rapee: 당근50 드레싱6
katsu-sando: = 빵50 돈가스45 양배추10
corn-ball: 옥수수캔35 밀가루12 식용유8
ttangkong-jorim: 땅콩25 소스5
maneuljjong-jangajji: 꽈리고추35
chicory-plain: 상추35 고춧가루1
cream-risotto: 쌀70 우유60 베이컨12 양파12 치즈8
sogogi-jeongol: 소고기45 표고버섯10 팽이버섯12 배추25 당면8 양파10
eolkeun-gyeran: 달걀35 양파12 대파6
ojeolpan: 소고기15 오이12 당근12 표고버섯10 달걀12 밀가루12
choco-ball: = 견과8 초콜릿12
bagel sikppang pain-choco choco-twist sausage-roll: = 빵60
sigeumchi-ttangkong: 시금치45 땅콩5
goguma-pie ttangkong-ppang gogi-jjinppang: = 빵60
gunbam: = 고구마60
sogogi-sukju: 소고기20 숙주35 무15 대파4
sigeumchi-paengi: 시금치35 팽이버섯20
daepae-baechu: 돼지삼겹살50 알배추40 숙주20
wafer froot-cereal monaka injeolmi-gwaja: = 과자25
myeolchi-gochujang: 잔멸치14 고추장4
beet-mu: 무40 피클10
kimchi-jeyuk: 돼지앞다리65 완제품김치35 양파10
yogurt-ice sherbet bungeo-ice: = 아이스크림90
medovik chocolat-roll: = 케이크60
spam-gamja: 감자55 햄25
jalapeno-pickle: = 피클30
saeu-salad: 새우25 상추35 방울토마토12 드레싱12
buchu-gim: 부추30 조미김2
deodeok-oi: 도라지25 오이30 고추장4
ratatouille: 가지30 애호박25 파프리카12 토마토소스25
bomdong-neutari: 시금치35 느타리버섯20 들깨3
eomuk-kongnamul: 어묵35 콩나물35 고춧가루1
ojingeopo agwipo: 진미채18 소스4
sukju-matsal: 숙주40 어묵12 오이10
yang-kkochi: 양고기70
kiwi-juice pineapple-juice mango-ade: = 주스180
nakji-bulgogi: 낙지35 돼지앞다리40 양파12 고추장6
yangbaechu-cho: 양배추50 당근4
gamja-jjigae: 감자50 돼지앞다리20 애호박12 양파10 고추장8
broccoli-doenjang: 브로콜리45 된장3 드레싱8
haemul-deopbap: 쌀85 새우20 오징어25 배추15 양파12
dubu-cutlet: 두부65 밀가루8 식용유8
tsukune: 돼지앞다리70 양파10 소스8
maze-soba: 라면사리100 돼지앞다리30 달걀15 조미김1
gulbi: 갈치55
padthai: 쌀국수면70 새우20 숙주20 달걀15 땅콩3
bibim-yachae: 양배추30 오이15 당근8 고추장6
neutari-buchu: 느타리버섯35 부추15
curry-tteokbokki: 떡볶이떡70 어묵15 카레가루6 양파10
sotteok-gangjeong: 소시지30 떡볶이떡40 소스12
aehobak-matsal: 애호박45 어묵12 양파8
kongnamul-matsal: 콩나물45 어묵12
neutari-aehobak: 느타리버섯30 애호박25
buchu-changfen: 만두피30 새우20 부추8
baek-sundae: 순대65 양배추20 들깨3
pyeonyuk: 돼지앞다리70
cream-curry-udong: 우동면120 카레가루10 우유25 소고기12 양파12
choco-bar: = 초콜릿25
kongnamul-gyeoja: 콩나물40 오이10 어묵8
bubble-tea: = 우유150 떡15
corncheese-toast: = 빵45 옥수수캔20 치즈12
moksal-yangnyeom: 돼지목살80 소스10
dasima-mu: 무45 다시마2 대파4
chamnamul-mu: 무40 산나물10 고춧가루1
clam-chowder: 조개살15 감자25 우유60 크림소스15
jjajang-paengi: 팽이버섯40 짜장가루6 돼지앞다리10 양파10
kimchi-pizza-tangsuyuk: 돼지앞다리70 완제품김치20 치즈15 밀가루12 식용유10
gul-dubu: 굴25 두부40 무15 대파4
bujigaengi: 산나물40
eomuk-kkochi: 어묵60 고추장5 대파3
myeongtae-pi: 진미채15 소스5
dangam-salad: = 단감40 상추25 드레싱12
kimchi-hambak: 돼지앞다리45 소고기20 완제품김치20 소스12
hotteok-ball: = 빵50
mac-cheese: 파스타면45 치즈15 우유25
goguma-beombeok: 고구마80 견과3
haemul-gyeongdan: 오징어30 새우20 달걀15 당근5
dalgogi-dubu: 흰살생선45 두부50 고추장4
saeu-munamul: 무60 새우15
dak-daepa: 닭고기90 대파20 소스12
gaeseong-mujjim: 무60 소고기20 돼지앞다리25 소스12
rice-lentil: 쌀80 잡곡10
ori-yeongeun: 오리고기50 연근35 소스12
dakjorim: 닭고기90 감자20 당근10 소스12
ori-danhobak: 오리고기50 단호박50 양파10 소스10
donyuk-buchu: 돼지앞다리60 부추20 양파10
milktea: 우유120 소스8
nurungji-juk: 쌀50
kongnamul-kimchijuk: 쌀45 콩나물25 완제품김치25
grape-pudding: = 포도60 소스10
sujeonggwa: = 차3 소스12
gochu-bugak: 풋고추15 소스4
bukeochae: 황태포12 소스5
dak-danhobak: 닭고기75 단호박40 소스12
broccoli-matsal: 브로콜리50 어묵15
sundae-gangjeong: 순대70 소스15
saeu-oinamul: 오이50 새우12
kolrabi-mallaengi: 무50 고춧가루1
eomuk-jeon: 어묵45 달걀15 당근5
dak-goguma: 닭고기75 고구마40 소스12
ojingeo-ball: 오징어30 냉동튀김30
kongjulgi: 산나물42 들깨2
red-kiwi: = 참다래80
dallae-gim: 산나물20 조미김5
gamja-bugak: 감자40 소스3
beoseot-sukhoe: 새송이버섯35 느타리버섯25 고추장5
juksun-deulkkae: 산나물35 들깨6 대파4
silpa-namul: 쪽파40 깨.5
doraji-gangjeong: 도라지40 소스12
tomato-soup: 토마토80 양파15 생크림5
dalgogi-steak: 흰살생선80 버터4
choco-pretzel: = 빵60
gochu-twigim: 풋고추25 돼지앞다리20 냉동튀김15
hobakseon: 애호박60 소고기15 달걀8
yubu-jeongol: 유부25 팽이버섯10 배추25 대파4
jjajang-pasta: 파스타면70 돼지앞다리25 양파30 짜장가루18
grape-salad: 포도40 상추20 드레싱12
kimchi-kalguksu: 국수70 완제품김치35 애호박12
dasima-bap: 쌀85 다시마1
egg-tortilla: = 빵40 달걀40 햄15 치즈10
jogae-cheese: 조개살45 치즈15
jjajang-jjolbokki: 떡볶이떡50 라면사리15 짜장가루12 어묵12
oi-deulkkae: 오이55 들깨4
goguma-jeonggwa: 고구마60 소스8
pyogo-gangjeong: 표고버섯50 소스14
ori-kimchi: 오리고기65 완제품김치35
rose-jukkumi: 주꾸미55 양배추25 생크림8 소스12
blueberry-pie: = 빵60
bibim-udon: 우동면130 오이15 고추장15
chadol-gui: 소고기80
dwaeji-jjigae: 돼지앞다리40 감자25 애호박15 고추장8
kimchi-janchi: 국수60 완제품김치30 달걀12
uyuktangmyeon: 국수60 소고기30 대파4
yubu-naengchae: 유부15 오이25 당근8 드레싱8
yangpa-cho: 양파50 고춧가루.8
maneuljjong-jinmi: 진미채10 산나물25 고추장4
chamchi-mu: 무60 참치캔30 소스8
strawberry-pudding: = 딸기20 우유60 소스8
jeonbok-jjim: 조개살50
gochu-jangajji: 오이고추35
bungeo-tteok: = 떡60
creamcheese-pie: = 빵60 치즈10
jangeo-kkaseu: 새우튀김60 소스12
tamago-sando: = 빵50 달걀60
somtam: 무45 방울토마토15 땅콩4
dak-gamjaguk: 닭고기40 감자40 대파4
matsal-gyeran: 어묵20 팽이버섯20 달걀30
baektae-bap: 쌀80 콩10
mogi-bokkeum: 새송이버섯40 양파12 당근5
gam-muchim: 단감40 고추장5
beoseot-gui: 새송이버섯40 느타리버섯20
corn-bingsu: = 우유80 옥수수캔15
samchi-mayo: 삼치80 드레싱12
tteok-dubuguk: 떡국떡50 두부40 달걀12 대파4
heart-gamja: 냉동튀김50
angbutter-tteok: = 떡45 팥10 버터8
haemul-deulkkae: 오징어15 새우10 조개살10 들깨6 콩나물15
parae-almond: 조미김6 견과4
greenbean: 산나물50 마늘3
baengeopo: 진미채12 고추장4
kkotjeon: = 찹쌀30
pizza-toast: = 빵45 치즈15 햄10
curry-dubu: 두부75 카레가루8 양파10
danhobak-twigim: 단호박60 냉동튀김10
yeongeun-saeujeon: 연근40 새우15 달걀12
dak-jeon: 닭고기55 달걀20
kodari-siraegi: 흰살생선80 얼갈이배추30 고추장5
geonsaeu-dubuguk: 두부50 건새우3 애호박12 대파4
saeu-sukju: 숙주60 새우25 부추5
ham-paprika: 햄40 파프리카25 양파10
ori-deulkkae: 오리고기40 들깨6 부추8 감자20
gajami-yuringi: 흰살생선80 양배추20 소스12
buchu-yangbaechu: 부추12 양배추35 고춧가루.8
gonyak-mechuri: 메추리알40 곤약25 꽈리고추8
vienna-gratin: 소시지40 치즈18 옥수수캔15
aehobak-dwaeji: 돼지앞다리35 애호박35 고추장7 대파4
natto: 콩20
agedashi: 두부80 소스8
baechu-deulkkae: 배추50 들깨6 대파4
bukeo-cho: 황태포10 오이15 고추장4
ssanghwacha: = 차3 견과2
pork-gamja: 돼지앞다리45 감자45 당근8
cheese-gamja: 감자70 치즈12
root-bap: 쌀75 우엉8 연근8 당근5
gimgaru-bap: 쌀75 조미김3 깨1
shabu-guk: 소고기25 알배추25 팽이버섯10 표고버섯5
ice-bar: 아이스크림70
tomato-oi-salad: 방울토마토35 오이25 양파5 드레싱8
donyuk-jjim: 돼지앞다리75 무25 고추장6
chicken-taco: 만두피30 치킨너겟40 상추8 토마토10 드레싱6
beoseot-eomuk: 어묵35 표고버섯15 양파8 소스4
dangmyeon-bokkeum: 당면25 소고기20 양파10 피망5 소스5
pajangguk: 대파15 달걀15 유부5
buldak-myeon: 라면사리90 닭고기20 고추장8
gogi-mari: 소고기45 팽이버섯10 파프리카8 소스6
cupbap: 쌀80 소고기25 완제품김치15 달걀15 조미김1
choco-biscuit: 과자18 초콜릿7
chaeso-jjim: 알배추30 숙주20 단호박12 표고버섯8 돼지앞다리15
bulgogi-bake: 빵50 소고기20 치즈8
yangbaechu-bokkeum: 양배추50 베이컨10
supreme-chicken: 치킨너겟75 크림소스15
cracker-chicken: 치킨너겟80 치즈5
dak-chaeso: 닭고기65 양배추20 파프리카10 양파10 소스8
samgak-gimbap: 쌀40 참치캔15 조미김2
cream-tteok: 떡30 생크림12
dalbam-latte: 우유150 양념5
algamja-gochujang: 감자70 고추장8
snow-mochi: 떡30 아이스크림10
dak-tteok-gangjeong: 치킨너겟60 떡볶이떡25 고추장8
bajirak-mu: 무60 조개살15
creamcheese-pretzel: 빵55 치즈12
ham-gamja: 햄30 감자45 소스6
hongguk-bap: 쌀85 잡곡5
wanja-kkochi: 냉동튀김65 소스8
cheonggyeong-beoseot: 얼갈이배추40 표고버섯15 새송이버섯15
siryeal-saeu: 새우튀김55 과자5
matsal-gyeoja: 어묵20 오이20 당근8 드레싱6
choco-chewisty: 빵45 초콜릿10
choco-boruppang: 빵45 초콜릿8
tomato-juice: 토마토150
sotteok-pizza: 소시지35 떡볶이떡30 치즈12 토마토소스8
momguk: 해초25 돼지앞다리20 대파5
yeolmu-geotjeori: 열무50 고춧가루2
saeu-tang: 새우35 무30 애호박12 고춧가루2
gogi-kkochi: 돼지목살65 파프리카12 대파10 소스6
modum-bugak: 조미김5 연근12 가지8 식용유5
chamchi-jjigae: 참치캔30 두부30 감자25 고추장4
broccoli-bacon: 브로콜리45 베이컨15
neutari-ssukgat: 느타리버섯40 미나리20 깨1
mussam-mari: 피클30 파프리카20 오이15
oi-jangajji: 오이45 소스6
myeongran-jjigae: 명태25 두부35 무25 고춧가루1
gyeran-ppang: 빵40 달걀45
dakbal: 닭고기70 고추장10
buchu-deulkkae: 부추45 깨3
marsh-croissant: 빵40 초콜릿5 젤리6
jjondeuk-bread: 빵50 치즈10 양념6
ttabao: 빵45 부추15 돼지앞다리15
gimguk: 두부60 조미김1 대파3
eorinip-geotjeori: 상추45 고춧가루1
kimchi-chamchi: 완제품김치50 참치캔20
beoljip-gamja: 냉동튀김70
pork-muguk: 돼지앞다리25 무45 대파3
danhobak-jorim: 단호박70 견과3 소스5
baedoraji-cha: 배25 도라지4
gamja-ball: 냉동튀김70
beoseot-jangjorim: 새송이버섯45 꽈리고추8 소스8
tigre: 케이크35 초콜릿8
ojingeo-gangjeong: 오징어60 부침가루10 고추장8
carrot-juice: 당근120
broccoli-beoseot: 브로콜리40 양송이버섯20 느타리버섯15
ori-deopbap: 쌀85 오리고기70 양파15 고추장8
sigeumchi-dubu: 시금치45 두부25
sora-ppang: 빵45 초콜릿12
gopdoritang: 닭고기65 곱창25 감자25 고추장8
modum-kimchi: 완제품김치50
buchu-namul: 부추50 깨1
doraji-namul: 도라지45 깨1
pizza-roll: 만두피30 치즈15 토마토소스12 햄10
putmaneul: 쪽파45 고추장4
scone: 빵55 버터5
yangnyeom-galbi: 돼지갈비110 소스12
mat-gamja: 냉동튀김70
gold-medal: 초콜릿20
taco-salad: 상추25 소고기15 과자10 토마토12 치즈6
jadu-ade: 주스90
okonomi-katsu: 돈가스90 소스12
ori-salad: 오리고기35 상추30 드레싱8
banana-salad: 바나나50 양배추15 떠먹는요거트15 견과3
cheese-filling: 치킨너겟85 치즈8
aekmagi-cookie: 과자30
soboro-ppang: 빵65
saeu-dakgangjeong: 치킨너겟50 새우튀김25 고추장8
yeongeun-heugimja: 연근45 깨3 드레싱6
memilmuk: 묵70 소스4 조미김1
cheongsagwa-ade: 주스90
siru-tteok: 떡55 팥8
hobakip: 삶은나물40 된장5
muneo-salad: 낙지25 상추30 방울토마토10 드레싱8
mandu-gratin: 만두60 치즈15 토마토소스20
kimchi-risotto: 쌀75 완제품김치30 치즈15 우유30
pineapple-ade: 주스100 파인애플15
beoseot-gamjaguk: 감자30 느타리버섯20 대파5 고춧가루1
donyuk-danhobak: 돼지앞다리45 단호박35 소스5
kkwari-jwichae: 쥐포15 꽈리고추20 양념3
bangeo-jorim: 흰살생선60 무20 양념6
shrimp-bread: 빵60 새우15 옥수수캔10 치즈10
bread-soup: 빵70 크림소스50 우유40 양송이버섯8
oi-buchu: 오이45 부추12 고춧가루2
vienna-tteok: 소시지35 떡볶이떡25 소스8
kkaennipsun-bap: 쌀75 깻잎15 들깨1
ueong-yubu: 우엉30 유부12 양념4
bulgogi-baguette: 빵60 소고기25 치즈10 양파10
vanilla-crown: 빵55
haesintang: 닭고기80 전복15 낙지20 대파4
tomato-chicory: 방울토마토35 상추20 드레싱6
lemon-dak: 닭고기75 밀가루10 식용유8 소스12
sagwa-dubu: 두부60 사과20 소스15 식용유6
creme-brulee: 푸딩80
milk-soda: 주스150 우유20
hanip-sogeumgui: 돼지목살80
saeu-dubujorim: 두부60 새우20 고춧가루2 양념4
eomukchae-dangmyeon: 어묵20 당면12 당근6 부추5 양념3
tortilla-chip: 빵25 견과8
makchang-gui: 곱창70 부추5
broccoli-jukkumi: 주꾸미35 브로콜리30 고추장4
danhobak-bap: 쌀75 단호박20 삶은나물10
beoseot-stew: 표고버섯20 양송이버섯15 감자25 당근10 소스20
daeha-jangguk: 새우35 무30 된장6 대파4
miyeok-guksu: 우동면150 마른미역2 대파4
broccoli-saesongi: 브로콜리35 새송이버섯25 고추장4
chocochip-pie: 빵50 초콜릿8
ttaengcho-gogi: 소고기40 풋고추8 견과3 양념4
gwanja-kkochi: 조개살25 새우30 소스5
ttalgi-yeonyu: 딸기70 우유8
cream-cornet: 빵45 생크림15
pouch-ice: 아이스크림100
mini-choco-ice: 아이스크림30 초콜릿5
taco-chicken: 닭고기80 밀가루12 토마토10 식용유8 소스6
maesil-mojito: 주스150
gyeran-bandal: 달걀55 당근5 부추4 식용유3
broccoli-gim: 브로콜리50 조미김3 깨1
sogogi-deulkkae: 소고기20 무40 들깨8 대파4
dak-deulkkae: 닭고기40 들깨8 대파5
almond-milk: 두유190
modum-saengchae: 무25 당근10 오이15 양배추10 고춧가루1
dasima-saeu: 다시마30 새우25 양념3
sundubu-jjim: 두부110 고춧가루2 쪽파3 양념4
dak-tteokbokkeum: 닭고기65 떡볶이떡25 양배추15 고추장5
goguma-saengchae: 고구마50 드레싱4
deulkkae-dakgalbi: 닭고기75 양배추25 떡볶이떡15 들깨5
kiwi-salad: 참다래30 상추20 방울토마토15 드레싱8
jinmi-yangbaechu: 진미채12 양배추30 고추장4
jjajang-ori: 오리고기45 떡볶이떡30 양파15 짜장가루6
heart-seolgi: 떡70
munchkin: 빵45
samgyeop-chaeso: 돼지삼겹살60 양송이버섯15 파프리카15
bunmoja-bokkeum: 당면25 소고기25 양파10 소스6
galtteok: 돼지앞다리35 떡볶이떡25 소스10
bibim-kalguksu: 국수120 돼지앞다리15 오이15 양념6
maple-pastry: 빵60 견과5
eolgari-jijim: 얼갈이배추60 된장5 들깨2
pork-bun: 빵50 돼지앞다리40 소스10
sausage-kongnamul: 소시지30 콩나물45 고추장4
ojingeo-steak: 오징어75 소스8
pistachio-pie: 빵60 견과5
mechuri-curry: 메추리알45 카레가루4 양파10 당근8
heugimja-juk: 쌀40 깨12
apple-tart: 빵50 사과25
agwi-twigim: 흰살생선65 밀가루10 식용유8
pimaja: 삶은나물50 들깨2 양념3
ssukgat-namul: 산나물55 깨1 양념2
yeongeun-broccoli: 연근40 브로콜리20 깨2 드레싱5
ori-muguk: 오리고기35 무40 대파4
dolnamul-podubu: 산나물35 두부20 드레싱4
myeolchi-yachae: 잔멸치10 오이25 양파10 고춧가루1
muneo-carpaccio: 낙지40 토마토15 상추10 드레싱6
oi-gochu: 오이40 오이고추25 된장6
gyeran-buchu: 달걀55 부추12 식용유3
gogumachae-bokkeum: 고구마60 식용유4
donyuk-yeongeun: 돼지앞다리45 연근30 풋고추5 소스5
oi-paprika: 오이45 파프리카20 양념3
mul-tteok: 떡볶이떡70
jjamjja: 국수130 짜장가루10 돼지앞다리20 오징어15 양파25
coconut-drink: 주스180
siryeal-salad: 상추30 사과12 과자6 드레싱10
danhobak-muk: 묵70 오이10 당근5 조미김1 양념4
bruschetta: 빵35 토마토20 치즈10
caesar-salad: 상추45 빵8 치즈5 드레싱12
chili-dog: 빵50 소시지45 토마토소스12 치즈8
jangtteok: 부침가루30 부추20 고추장5 식용유6
roll-dog: 소시지45 빵35 소스5
morning-sandwich: 빵45 달걀25 햄12 상추5
doldol-gogi: 돼지목살65 밀가루8 식용유7
nakji-horong: 낙지65 소스7
bulgogi-salad: 소고기30 상추35 드레싱10
vienna-fusilli: 파스타면30 소시지25 토마토소스15 피망8
sangchu-chicory: 상추35 고춧가루1 양념4
tbone-steak: 소고기110 양념3
curry-chicken: 닭고기80 카레가루4 밀가루8 식용유8
rice-quinoa: 쌀72 잡곡8
yachae-jjinppang: 빵60
corn-rib: 옥수수100 버터4 양념2
dak-gyeoja: 닭고기35 오이15 당근6 양념5
yachae-gyeoja: 오이20 당근12 양배추15 파프리카8 양념5
donyuk-tteok: 돼지앞다리45 떡볶이떡25 양념6
cheese-bar: 어묵50 치즈15
mango-latte: 우유150 망고30
spam-musubi: 쌀50 햄25 달걀15 김1
deungsim-gui: 소고기80 마늘3
bacon-kimchi: 완제품김치40 베이컨15 식용유3
neutari-ham: 느타리버섯35 햄15 식용유3
mul-jjolmyeon: 우동면120 유부6 달걀8 양념5
tower-steak: 양념육80 치즈12 파인애플20 달걀40 소스10
mango-pie: 빵45 망고12
peach-greentea: 주스180
gochutnip: 산나물40 양념4 들깨1
yachae-muchim: 오이20 양파12 당근8 상추8 고춧가루1 양념4
gaji-twigim: 가지45 밀가루10 식용유8
mango-lassi: 요구르트120 망고40
gold-kiwi-pudding: 푸딩80 골드키위10
neutari-juksun: 느타리버섯30 산나물20 들깨3
chamchi-dubuguk: 참치캔20 두부30 대파5 고춧가루1
baechu-muguk: 배추30 무30 대파4
eolkeun-shabu: 소고기35 알배추25 숙주15 고춧가루1
yangji-susam: 소양지40 무15 대파4
jajang-dangmyeon: 당면20 짜장가루6 양파12 돼지앞다리10
jajang-jjolmyeon: 우동면150 짜장가루12 오징어15 새우10 양파20
eomukba-gangjeong: 어묵55 소스10 식용유4
meatball-tteok: 양념육45 떡볶이떡25 소스10
moksal-chaeso: 돼지목살70 피망10 양파12 새송이버섯8
udae-galbi: 소갈비150 양념8
bamsongi-pie: 빵60
tiramisu-tteok: 떡50 생크림8
malcha-tteok: 떡50 생크림8
tendong: 쌀75 새우튀김40 냉동튀김25 양념5
broccoli-sagwa: 브로콜리30 사과25 양념4
tomato-jeorim: 방울토마토50 드레싱5
bear-manju: 빵35 팥10
podu-ade: 주스180
passion-ade: 주스180
sebal-gim: 산나물35 김2 양념3
butter-bar: 빵40 버터12
yeonjulgi: 산나물45 들깨3 식용유2
tteok-pizza: 떡60 토마토소스12 치즈18 옥수수캔6
shine-cup: 젤리80 청포도15
ueong-kimchi: 우엉35 고춧가루2 양념4
buchu-pa: 부추30 대파12 양념3
kkosiraegi-kongnamul: 해초25 콩나물25 양념3
sukju-naengchae: 숙주35 어묵10 오이10 양념4
donyuk-mu: 돼지앞다리45 무40 양념6
ttalgi-ade: 주스150 딸기20
tropical-ade: 주스180
baby-crab: 꽃게35 식용유6 양념4
ice-sand: 아이스크림70 빵20
sagwa-oi-kkae: 사과30 오이25 드레싱5
soboro-deopbap: 쌀75 돼지앞다리30 달걀25 시금치15
mixberry: 주스170 블루베리10
basil-ciabatta: 빵60 치즈15 토마토12 소스4
dwaejiba-ppang: 빵55 초콜릿12 생크림8
buldak-deopbap: 쌀75 닭고기55 고추장8 양파12
tteokgalbi-mayo: 쌀75 양념육45 달걀25 소스8
dallae-bae: 산나물20 배30 고춧가루1 양념3
hwangcheese-pie: 빵45 치즈15
bear-choux: 빵30 생크림18
choco-cream-tteok: 떡45 초콜릿8 생크림6
tot-mu: 해초15 무35 고춧가루1 양념3
rice-latte: 우유150 쌀8
kongnamul-sigeumchi: 콩나물30 시금치25 양념3
meat-pie: 빵50 소고기25 양파8
muk-mallaengi-salad: 묵30 상추20 방울토마토15 드레싱5
corn-latte: 우유170 옥수수캔20
corn-nugget: 치킨너겟45 옥수수캔15 식용유5
kongnamul-tot: 콩나물35 해초12 당근4 양념3
gyeongwa-jorim: 견과22 양념5
jangeo-twigim: 장어55 밀가루10 식용유8
juksun-cho: 산나물35 오이15 양파8 고추장4
oibae-songsong: 오이35 배20 고춧가루2 양념3
honghap-dangmyeon: 홍합40 당면8 양배추15 고춧가루2
fish-tangsu: 흰살생선65 밀가루10 식용유8 소스15
gimssam-chamchi: 참치캔30 옥수수캔5 오이5 소스8 조미김2
choco-sand: 과자20 초콜릿8
hikama: 무45 고춧가루1 양념4
sigeumchi-yubu: 시금치45 유부5 양념3
geundae-gochujang: 삶은나물45 고추장3 양념3
donkatsu-salad: 상추25 돈가스35 방울토마토10 드레싱10
oi-white: 오이50 마늘1 깨1 양념2
oi-chicory: 상추25 오이20 고춧가루1 양념4
honghap-dubu: 홍합25 두부30 대파3 양념2
ureong-yachae: 골뱅이20 오이15 양파10 미나리5 고추장4 양념3
garibi-bap: 쌀80 가리비25 쪽파2 양념3
gaji-tangsu: 가지50 밀가루8 식용유8 소스12
bun-cha: 쌀국수면60 돼지목살40 상추10 당근3 소스10
gogalbi: 고등어70 고추장5 양념4
daepae-pachae: 돼지삼겹살65 대파20 고추장4 양념4
jjeuran: 고춧가루1 깨2 양념1
kkotdoritang: 닭고기80 꽃게25 감자20 당근8 고추장5 양념5
juicycool-ade: 주스150
bichobi: 과자14 초콜릿12
achim-haetsal: 주스180
soup-curry: 닭고기40 감자20 당근10 브로콜리8 카레가루10
rice-yusaek: 쌀70 잡곡15
vegan-tangsu: 두부50 밀가루8 식용유8 소스15 양파8 파프리카5
mara-chicken: 닭고기60 얼갈이배추10 연근10 당면10 소스10 식용유6
yachae-sagwa: 상추30 사과15 오이8 고춧가루1 양념4
rakkyo-cutlet: 돈가스80 피클6 소스12 식용유8
bulgogi-samsa: 밀가루35 소고기20 양파6 버터5
lemon-mu: 무45 양념4
mussam-chae: 무30 당근6 오이8 파프리카6 양념3
tteok-pork: 돼지앞다리60 떡국떡20 양파10 대파3 양념6
rice-yeongji: 쌀85
danish-pie: 빵40 생크림10
algamja-gangjeong: 감자70 고추장4 양념4 식용유4
ongsimi-bokki: 감자40 메추리알25 어묵10 고추장6 양념4
frank-kkochi: 소시지60
choco-castella: 케이크50 초콜릿5 생크림8
gulbipo-jeon: 흰살생선45 달걀12 밀가루6 식용유5
boomba-myeon: 파스타면45 닭고기25 크림소스25 고추장3 양송이버섯8
egg-katsu: 달걀35 밀가루12 소스6 식용유8
coq-au-vin: 닭고기80 양송이버섯10 당근8 양파8 소스10
chamkim-hammari: 쌀60 참치캔12 완제품김치20 햄25 식용유3
samsaek-cho: 무25 당근8 오이12 양념4
sigeumchi-corn: 시금치45 옥수수캔12 양념3
pizza-ball: 밀가루25 치즈12 토마토소스8 식용유5
sangchu-kongnamul: 상추20 콩나물30 고춧가루1 양념4
bulgogi-cheese-bread: 빵45 소고기15 치즈10
donyuk-gaji: 돼지앞다리40 가지35 대파4 양념5 식용유3
muneo-ppang: 밀가루30 팥15
oi-kongnamul: 오이20 콩나물30 고춧가루1 양념3
chicory-pineapple: 상추30 파인애플15 고춧가루1 양념4
malcha-latte: 우유180 차3
gwiri-nut-salad: 상추20 잡곡12 견과6 방울토마토10 드레싱10
agwi-tteok: 흰살생선60 떡볶이떡20 밀가루8 식용유8 소스12
mapa-gamja: 감자60 돼지앞다리15 소스8 대파3
kiwi-cup: 참다래40 젤리40
beoseot-galbi: 새송이버섯45 표고버섯15 양념6 식용유2
rice-ssuk: 쌀83 산나물5
gimjaban-deopbap: 쌀80 조미김5 깨1
bulnak-juk: 쌀40 소고기15 낙지15 당근5 양념3
ttalgijam-pie: 밀가루20 버터6 딸기8
bacon-scramble: 달걀55 베이컨12 우유5 식용유2
hongeo-jjigae: 흰살생선40 무20 미나리5 고추장3 양념3
kongnip-kimchi: 산나물25 고춧가루1 양념5
granola-nut: 견과10 잡곡10 양념3
crami-naengchae: 어묵20 오이15 파프리카8 소스6
somyeon-dallae: 국수20 산나물8 오이15 고추장4 양념4
corn-patppang: 빵40 팥15 옥수수캔5
kkaennip-twigim: 깻잎8 밀가루12 식용유8
sangchu-twigim: 오징어40 상추20 밀가루12 식용유8 양파5 양념4
crookie: 빵45 과자15 초콜릿5
dubu-myeongran: 두부35 명태10 무15 대파3
arancini: 쌀25 치즈12 밀가루8 식용유8
sebal-jeon: 산나물25 부침가루18 식용유6
dongtae-ball: 명태60 밀가루10 식용유8
gamja-ham-gui: 감자50 햄25 식용유3
japchae-hotteok: 밀가루40 당면12 당근3 식용유6
choux-pie: 빵25 생크림12 치즈5
chamchi-kimchijjim: 완제품김치60 참치캔25 두부15 대파3
ori-naengchae: 오리고기40 알배추20 오이10 당근5 소스8
rice-khorasan: 쌀75 잡곡12
mosi-tteok: 떡50
ohyang-dak: 닭고기80 대파8 양념8
galbi-kimchi-tteok: 돼지갈비70 완제품김치30 떡볶이떡20 양념4
daege-tang: 꽃게20 두부20 달걀10 대파3
choco-ssal-gwaja: 과자15 초콜릿8
albap-ssam: 깻잎6 명태6 소스8
cheese-tteokmari: 떡볶이떡40 치즈18
hobak-dubuguk: 애호박20 두부30 대파3 된장2
ttalgi-seolgi: 떡55 딸기6
gul-munamul: 무50 굴20 쪽파2 양념3
haemul-bokkeum: 오징어35 새우15 홍합10 양파12 고추장5 양념4
gangnang-jorim: 콩15 양념5
mara-jjimdak: 닭고기80 감자15 당면10 얼갈이배추8 소스10
ojingeo-kkwari: 오징어40 꽈리고추20 양념6
gammallaengi-salad: 상추30 단감12 치즈5 견과3 드레싱8
pine-banana-salad: 파인애플25 바나나30 떠먹는요거트15
berry-juice: 블루베리20 딸기20 주스120
gat-doenjang: 갓45 된장4 깨1 양념2
galbi-tteokssam: 떡볶이떡45 소고기20 양파10 피망5 양념8
jjajang-beombeok: 라면사리60 짜장가루12 감자8
jeopjjak: 돼지갈비45 무20 대파3 양념3
rice-carrot: 쌀80 당근15
mujigae-tteok: 떡60
mu-jorim: 무70 고춧가루1 양념6
yangbaechu-kkaennip: 양배추35 깻잎5 고춧가루1 양념4
ongsimi-gogi: 감자50 돼지앞다리20 대파3 양념6
saealsim-mandu: 떡35 만두30 돼지앞다리10 양념6
broccoli-almond: 브로콜리45 견과5 드레싱12
tortilla-ssam: 빵30 당근8 오이8 파프리카8 상추8
muneo-cho: 낙지35 오이15 양파10 고추장5 양념4
dak-cheese-tteok: 닭고기50 떡볶이떡20 치즈12 고추장5 양념5
mayo-chicken-spicy: 닭고기75 밀가루8 식용유8 소스12
chamchi-baechu: 배추60 참치캔20 양파8 양념4
tangerine-ade: 주스130 귤30
salmon-salad: 연어30 상추30 양파5 드레싱8
curry-dangmyeon: 당면25 닭고기15 카레가루8 브로콜리5 크림소스10
jjagyechi-deopbap: 쌀80 짜장가루12 달걀50 치즈15 양파10
nurungji-twigim: 닭고기75 쌀10 밀가루6 식용유8
dubu-tomato: 두부35 방울토마토20 상추20 드레싱8
gamja-yangnyeom: 감자70 고추장4 양념4 식용유4
cone-ice: 아이스크림100 과자8
sujebi-gomtang: 닭고기40 밀가루25 대파4 양념3
kimchi-cheese-steak: 돼지목살100 완제품김치20 치즈12 양념4
aehobak-yangpaguk: 애호박25 양파15 대파3 양념2
yeongeun-jeon: 연근45 부침가루12 식용유5
curry-fish: 고등어60 카레가루4 밀가루6 식용유6
yogurt-yakgwa: 떠먹는요거트90 망고10 젤리8
carbo-ori: 뇨끼40 오리고기40 크림소스25
japchae-eomuk: 어묵40 당면8 당근3 양념6
samtae-tang: 북어8 콩나물25 두부20 대파3
ogok-tangsu: 돼지앞다리60 잡곡8 밀가루6 식용유8 소스15 양파8
yangbaechu-spam: 쌀80 양배추30 햄25 달걀20 식용유3
hunjedak-buchu: 닭고기60 부추20 양파8 양념4
cream-jjampong-juk: 쌀40 오징어12 새우10 치즈10 고춧가루1
podubu-sukju: 두부30 숙주35 부추5 당근3 양념4
minari-daepae: 돼지삼겹살65 미나리25 양념4
dakmoksal-bokkeum: 닭고기70 양파10 풋고추5 마늘4 양념5
cream-dip: 치즈20 과자12
pastry-dog: 빵35 소시지35
sarada-ppang: 빵45 옥수수캔10 양배추10 소스10
mukeunji: 완제품김치45
kimchi-galbi-jjigae: 완제품김치35 돼지갈비50 두부20 대파3
sogogi-tteokjjim: 소고기50 떡볶이떡25 무15 당근8 양념8
gaji-bugak: 가지30 찹쌀8 식용유6
peach-oolong: 차180 복숭아10
gimjaban-bar: 쌀60 조미김4 깨1
todalbok: 토마토45 달걀45 식용유4 양념2
tangerine-tart: 밀가루18 버터6 생크림8 귤12
orange-ade: 주스140 오렌지30
hunje-mechuri: 메추리알60 양념1
heugimja-dubu: 두부35 상추20 방울토마토10 깨2 드레싱10
eomuk-muchim: 어묵45 오이10 양파6 고춧가루1 양념4
broccoli-eomuk: 브로콜리30 어묵30 당근5 양념3 식용유2
yangpa-maneul-gui: 양파50 마늘10 식용유3
broccoli-bacon-salad: 브로콜리45 베이컨12 양파6 드레싱12
kimchi-pizza-hambak: 돼지앞다리50 소고기25 완제품김치15 치즈15 토마토소스10
gajami-gangjeong: 흰살생선60 밀가루8 식용유8 소스14
muneo-kkwari: 낙지40 꽈리고추20 마늘3 양념5
kkaennip-gogi: 돼지앞다리40 깻잎5 밀가루10 식용유8
minari-muk: 묵60 미나리15 조미김1 양념3
herb-chicken: 닭고기65 브로콜리10 파프리카8 양파8 식용유3
jokbal-deopbap: 쌀80 족발60 고추장5 부추4 양념4
danhobak-muchim: 단호박60 양념5 깨1
mini-cream-cake: 케이크20 초콜릿8
hobak-siru: 떡55 단호박12 팥10
macadamia-choco: 과자25 초콜릿8 견과4
triple-berry-pie: 밀가루20 버터6 블루베리10 딸기10
tuwoomba-gnocchi: 뇨끼50 새우15 크림소스25 양송이버섯8
gamja-gnocchi: 뇨끼50 크림소스20 베이컨5
hot-chicken-ha: 닭고기75 밀가루8 식용유8 풋고추4 견과3 소스10
ge-bap: 쌀80 꽃게20 조미김2 양념4
gompi: 해초40
gopchang-tteok: 곱창50 떡볶이떡30 양배추15 고추장6 양념5
shrimp-chips: 새우튀김35 감자40 식용유8
dak-deopbap: 쌀80 닭고기60 양파12 당근5 양념7
gogimari-yachae: 소고기60 풋고추5 양파8 부추4 양념5
ojingeo-butter: 오징어60 버터4 양념1
sundae-cho: 순대50 오이12 양파8 깻잎3 고추장5 양념4
dubu-bokkeum: 두부70 양파8 고추장4 양념4 식용유3
ureong-juksun: 골뱅이20 산나물20 미나리6 고추장4 양념3
garlic-rusk: 케이크45 버터5 마늘1
ttalgi-nurungji: 과자18 생크림5 딸기3
dubu-spam: 두부50 햄20 밀가루8 식용유8
maneuljjong-deopbap: 쌀80 돼지앞다리55 산나물15 양념6 식용유3
mechuri-matsal: 메추리알30 어묵12 오이8 옥수수캔5 드레싱12
ttalgi-pastry: 빵40 생크림15 딸기12
sukju-pyogo: 숙주40 표고버섯10 부추4 양념3 식용유2
rice-danhobak-chal: 찹쌀65 단호박15 콩8 견과2
caramel-stick: 빵35 초콜릿4 버터5
cheongpo-sogogi: 묵30 소고기15 달걀8 대파3 조미김1
chamomile: 차180
gaji-doenjang: 가지55 된장4 땅콩4 양념2
chicken-wrap: 빵35 닭고기35 상추10 방울토마토5 소스8
mu-naengchae: 무30 당근6 오이10 양념4
peanut-butter: 땅콩12
baumkuchen: 케이크45
scotch-egg: 달걀50 돼지앞다리35 밀가루10 식용유8
nabi-ojingeo: 오징어50 양념5
crepe-fruit: 밀가루15 생크림15 딸기12 바나나10
compote: 블루베리20 딸기20 양념3
oi-myeongran: 오이45 명태5 소스6
oreo-mascarpone: 생크림30 치즈15 과자8
angbutter: 빵50 팥25 버터10
ham-gamjajeon: 감자60 햄12 부침가루8 식용유6
pulled-deopbap: 쌀80 돼지목살60 소스12
kkosiraegi-jeon: 해초35 부침가루18 식용유6
dallae-ureong: 골뱅이20 산나물12 오이12 고추장4 양념3
banana-choco: 바나나60 초콜릿8 견과2
egg-katsu-sando: 빵50 달걀45 밀가루6 소스8 식용유5
curry-naan: 밀가루45 카레가루8 닭고기15
donkatsu-nabe: 돈가스50 달걀25 양파15 소스10
kongnamul-jjigae: 콩나물35 두부30 대파3 고춧가루1 양념3
corncheese-steak: 소고기90 옥수수캔15 치즈12 소스8
doldol-gangjeong: 돼지앞다리70 밀가루8 식용유8 소스14
dubai-tteok: 떡35 견과6 초콜릿4
sigeumchi-kolrabi: 시금치35 무15 깨1 양념3
sigeumchi-bacon: 시금치45 베이컨12 마늘2 양념2
goguma-roll: 케이크45 고구마8
chamnamul-paengi: 산나물35 팽이버섯15 깨1 양념3
pepperoni-dog: 빵45 소시지35 치즈12 토마토소스8
sogogi-yangsongi: 소고기50 양송이버섯25 양파8 양념5
dacquoise: 과자25 생크림10 한라봉5
mujangajji-bap: 쌀60 무10 깨1 쪽파2 양념2
dak-saeu-jjim: 닭고기65 새우20 당근10 대파4 양념6
neutari-kkaemayo: 느타리버섯50 들깨3 소스6 식용유2
sogogi-cheong: 소고기45 얼갈이배추35 마늘2 양념5 식용유3
yeongyang-tang: 소고기40 표고버섯6 대파4 양념3
apricot-ade: 주스140 복숭아20
honghap-jjigae: 홍합40 두부25 무15 대파3 고춧가루1 양념3
cheeseball-kkochi: 치즈15 밀가루15 소스10 식용유5
deulgireum-dangmyeon: 당면30 풋고추3 조미김1 식용유3 양념3
broccoli-sagwa-salad: 브로콜리35 사과20 견과2 드레싱12
ppeong-cream: 과자8 아이스크림55
chamchi-gochujang-bap: 쌀80 참치캔25 고추장6 깨1
rose-dakbokki: 닭고기50 떡볶이떡25 크림소스20 고추장3
curry-dak-twigim: 닭고기100 카레가루4 밀가루8 식용유8
nacho-chicken: 닭고기75 과자10 밀가루6 식용유8
mochi-twist: 밀가루35 치즈12 식용유5
tot-oi: 해초25 오이20 깨1 양념4
saeu-gui: 새우60 식용유2
dasima-jeotgal: 다시마8 양념5 고춧가루1
broccoli-cauli: 브로콜리50 고춧가루1 깨1 양념4
baechu-janggguk: 배추30 표고버섯6 두부15 대파3
angeum-tteok: 떡40 팥12 깨1
bacon-cheese-gamja: 감자60 치즈15 베이컨8
herb-samgyeop: 돼지삼겹살85 마늘4 양념1
gyeran-jukbap: 쌀40 달걀30 당근4 양념2
chocolat-pie: 밀가루20 버터7 초콜릿10
kolrabi-jukkumi: 주꾸미35 무20 고추장4 양념4
onion-dog: 소시지35 밀가루25 양파8 식용유8
bakkute: 돼지갈비70 마늘6 양념4
yukgaejang-jeongol: 소고기35 느타리버섯20 숙주15 대파8 고춧가루2 양념3
broccoli-dasima: 브로콜리40 다시마6
sseumbagwi: 산나물20 부추20 고춧가루1 양념4
agwi-tang: 흰살생선60 콩나물20 미나리6 고춧가루1 양념3
jeonbok-muchim: 전복25 오이12 양파8 미나리5 고추장4 양념3
chamchi-gimssambap: 쌀70 참치캔15 조미김3 소스5
mandu-jorim: 만두80 완제품김치10 고추장4 양념4
gogumachae-gwaja: 고구마50 식용유6
hambak-deopbap: 쌀80 돼지앞다리40 소고기20 소스20 양파8
choco-malcha: 우유170 초콜릿5 차3
nasi-goreng: 쌀80 새우15 달걀50 당근5 양념5 식용유5
eomuk-kkaennip: 어묵45 깻잎5 고춧가루1 양념4
paengi-twigim: 팽이버섯40 밀가루12 식용유8
daepae-udon: 쌀80 돼지삼겹살55 양파12 달걀18 양념6
sangchu-julgi: 상추45 들깨2 양념3
choco-gangnaengi: 옥수수12 초콜릿8
cheong-sukhoe: 얼갈이배추60 고추장6 양념2
dragonfruit: 참다래80
soboro-bap: 쌀80 소고기40 쪽파2 양념5
ttalgi-pie: 밀가루20 버터6 생크림8 딸기30
samsaek-kong: 콩20 파프리카8 양파5 드레싱8
gamja-tteok: 떡45 콩5
matsal-ham-jeon: 어묵15 햄15 달걀25 밀가루5 식용유5
daege: 꽃게100
tteokgalbi-mari: 양념육65 떡볶이떡25 견과1
bong-eomuk-twigim: 어묵60 식용유5
odi-pudding: 푸딩80
jeonji-deopbap: 쌀80 돼지앞다리65 양파10 고추장5 양념4
buchu-yangpa-salad: 부추35 양파15 드레싱6
yogurt-salad: 상추20 사과15 바나나12 방울토마토8 떠먹는요거트20
cream-bacon-beoseot: 양송이버섯30 느타리버섯20 베이컨10 크림소스20
bunmoja-jorim: 떡볶이떡30 돼지목살35 양파10 양념8
bajirak-muchim: 조개살35 오이15 양파10 양념7
mara-ball: 닭고기55 소스12 식용유5
putmaneul-ojingeo: 오징어40 쪽파20 양념8
noodle-tteok: 떡볶이떡60 어묵15 양배추10 양념10
ojingeo-tangsu: 오징어50 밀가루12 소스20 파프리카8 양파8
samgyeop-deopbap: 쌀70 돼지삼겹살60 양파15 소스10
tteok-sundae-gangjeong: 떡볶이떡25 순대40 소스12 식용유5
saeu-ball-salad: 새우튀김35 상추20 방울토마토10 드레싱8
fried-tteok: 떡볶이떡50 식용유5
curry-finger: 돼지목살55 카레가루3 밀가루12 식용유6
parae-saeu: 김5 건새우5 식용유2
kkokko-tendong: 쌀75 닭고기45 밀가루12 꽈리고추5 달걀15 소스10
jjokpa-sukhoe: 쪽파45 양념8
jokjjim-cheese: 족발70 치즈15 양념8
chamchi-yachae: 참치캔35 양파15 당근8 피망8
kolrabi-dangam: 무30 단감25 양념4
ham-sukju: 햄20 숙주40 대파4 식용유2
toran-jorim: 감자60 양념8
sigeumchi-paprika: 시금치40 파프리카12 양념3
mul-saesongi: 마른미역4 새송이버섯20 양념4
saesongi-cho: 새송이버섯45 양념5
gat-jangajji: 갓35 양념6
popcorn-salad: 치킨너겟35 상추20 방울토마토10 드레싱8
asparagus-butter: 브로콜리45 버터4 마늘3
corn-twigim: 옥수수캔45 밀가루10 식용유5
bugak-mix: 김3 풋고추5 연근12 식용유4
nokdu-juk: 찹쌀30 녹두20
kkwari-deopbap: 쌀75 돼지삼겹살50 꽈리고추12 소스8
shio-buchu: 부추20 양배추30 양념4
ttalgi-bruschetta: 빵35 치즈12 딸기25
eomuk-chae-twigim: 어묵40 식용유5
dak-dangmyeon-jjim: 닭고기60 당면12 감자15 양념10
delimanjoo: 빵30 생크림8
cheonsachae: 해초40 어묵10 오이10 드레싱12
ganjang-muchae: 무45 양념6
rice-tot-mu: 쌀85 해초8 무20
gochu-dwaeji-twigim: 돼지목살55 풋고추8 밀가루12 식용유6
minari-ganghoe: 느타리버섯35 쪽파15 고추장5
jalapeno-steak: 소고기40 돼지목살25 치즈15 풋고추5
sagwa-vitamin: 얼갈이배추25 사과25 양념4
daege-butter-bap: 쌀85 꽃게20 버터4 쪽파2
baekmogi-naengchae: 팽이버섯30 오이12 당근6 드레싱6
yeoneo-deopbap: 쌀75 연어50 양파10 소스8
ttalgi-tart: 밀가루18 딸기20 생크림10 버터6
myeolchi-deopbap: 쌀85 잔멸치5 김4 양념3
gonyak-sagwa: 곤약30 사과20 상추15 드레싱8
baguette-sand: 빵50 햄20 치즈10 상추10 토마토15
cheese-goguma: 고구마70 버터4 치즈6
rakkyo: 양파25 양념5
moksal-gap: 돼지목살40 오징어30 양파12 양념8
avocado-salad: 상추25 토마토15 견과4 드레싱8
sukju-myeon: 국수55 소고기25 숙주25 소스10
udon-salad: 우동면80 상추15 방울토마토10 드레싱10
rice-gamja: 쌀80 감자25
cola: 주스180
goguma-bar: 아이스크림60
gullim-mandu: 돼지목살35 두부15 부추8 밀가루8
chonamul-naengchae: 콩나물35 오이10 당근6 어묵8 드레싱6
pork-steak-bokkeum: 돼지목살60 양파15 파프리카10 소스12
spam-gamja-jjigae: 햄25 감자35 양파10 두부15 고추장8
yangbaechu-kimchi: 양배추45 고춧가루2 양념4
mandu-beombeok: 만두60 소스12 양배추10
al-katsu: 돼지목살55 밀가루12 식용유6
kimchi-cheese-bap: 쌀85 완제품김치30 치즈12 햄10
corn-yachae-gui: 옥수수40 애호박15 파프리카12 양파10
butter-drumstick: 닭고기80 버터4 밀가루8
janpa-neutari: 느타리버섯35 쪽파12 양념3
basil-bacon-tteok: 떡볶이떡55 베이컨12 크림소스25
schnitzel-deopbap: 쌀75 돈가스55 소스12
cheong-yuja: 얼갈이배추40 양념6
ham-yachae: 햄35 양파12 피망10 당근6
jukkumi-silpa: 주꾸미35 쪽파8 무20
poke-shrimp: 쌀70 새우35 상추10 옥수수캔10 크림소스12
hangjeongsal: 돼지목살60 꽈리고추12 양념6
katsu-ketchup: 돈가스55 소스12 양파8
kodari-twigim: 명태55 밀가루10 식용유5
blueberry-parfait: 떠먹는요거트60 생크림10 블루베리15 과자5
arong-jeongol: 소양지40 팽이버섯10 배추25 대파5
bengeul-sausage: 소시지45 밀가루10 식용유4
kongguk: 두유150
kkodeul-myeon: 라면사리60
tteok-twi-sun: 떡볶이떡35 순대25 냉동튀김20 양념8
dubu-ssukgat: 두부30 시금치25 양념3
yangbaechu-slaw: 양배추45 옥수수캔8 드레싱12
dakmoksal-gui: 닭고기60 양파12 파프리카8 양념4
oi-sogogi: 오이45 소고기15 양념3
miyeok-bugak: 마른미역4 식용유4
sundubu-deulkkae: 두부60 느타리버섯20 들깨6
montblanc: 빵55 버터8
gap-kkosiraegi: 오징어40 해초15 양념8
penne-gratin: 파스타면40 소시지25 토마토소스25 치즈15
dubu-buchu: 두부50 부추15 양념4
eomuk-gamja-jjigae: 어묵25 감자35 양파10 고추장7
haecho-kongnamul: 콩나물35 해초12 양념3
rice-broccoli: 쌀85 브로콜리15
goguma-chip: 고구마40 식용유5
aeneutari-matsal: 느타리버섯35 어묵12 피망6 식용유2
yangbaechu-steak: 양배추70 소스8 치즈2
eomukjuk: 쌀35 어묵15 당근5 쪽파2
saeu-hobak-jjigae: 건새우5 애호박30 두부20 고추장7
yangbaechu-rapee: 양배추45 당근6 드레싱5
yeoneo-kkae: 연어55 깨5 밀가루8 식용유5
paengi-jorim: 팽이버섯50 양념8
galnaktang: 소갈비60 낙지25 무20 대파5
garaetteok-gui: 떡볶이떡60
goguma-mallaengi: 고구마80
youtiao: 밀가루30 식용유6
mangosteen: 포도50
bacon-gui: 베이컨35
gulgimguk: 굴25 김3 무15 대파3
bulgogi-sotbap: 쌀85 소고기30 표고버섯8 당근5
maesaengi-jeon: 해초25 어묵10 부침가루18 식용유4
taco-rice: 쌀75 소고기40 상추8 토마토12 치즈8
yangpa-ring: 양파40 밀가루12 식용유6
saeuball-yaki: 새우튀김50 소스10
hobakchae-guk: 애호박40 당근4 대파3
bugeochae-jorim: 북어12 양념8
tandoori-steak: 닭고기80 떠먹는요거트8 양념4
shrimp-morning: 빵35 새우튀김30 상추8 소스6
mongshell: 케이크32 초콜릿4
oi-mulkimchi: 오이45 무10 양념3
eonyang-jeon: 소고기40 달걀12 부침가루8 식용유4
jangjorim-butter-bap: 쌀80 소고기25 버터5 양념4
eomuk-kkochi-jjim: 어묵55 콩나물10 양념8
flower-ham-jeon: 햄40 달걀12 식용유3
chamoe-jangajji: 참외45 양념3
baked-chicken: 닭고기85 양념4
watermelon-juice: 수박150
doenjang-mayo-go: 고등어65 된장4 소스5
galbi-twigim: 돼지목살60 밀가루10 양념6 식용유6
black-potato: 감자65 밀가루8 식용유6
mogi-cho: 표고버섯40 양파10 양념4
salmon-lettuce: 연어30 상추25 오이10 드레싱8
oreo: 과자15
agwi-ball: 흰살생선50 밀가루10 식용유6 소스8
tiger-shrimp: 새우60
pimang-kkotppang: 소고기30 피망25 빵25 소스6
gul-jeon: 굴35 달걀15 부침가루10 식용유4
gyeran-miyeokjuk: 쌀35 달걀15 마른미역2
goguma-tteok-mattang: 고구마45 떡볶이떡25 식용유5 양념5
golbaengi-guksu: 골뱅이25 국수35 오이10 양념10
dak-steak-yachae: 닭고기55 피망10 양파12 브로콜리8 소스8
broccoli-danggeun: 브로콜리45 당근12 식용유2
ojingeochae: 진미채15 양념6
jukkumi-kongnamul: 주꾸미45 콩나물30 양념8
eomuk-gochujang: 어묵45 양파8 고추장5
tteokgalbi-jjim: 양념육65 표고버섯8 당근6 양념5
rice-noksaek: 쌀65 찹쌀25
kale-ssam: 상추35
gui-pineapple-salad: 파인애플35 상추20 드레싱6
chadol-sukju: 소고기45 숙주45 부추4 양념4
bulgogi-yachae-salad: 소고기30 상추25 양파8 드레싱8
galbi-ugeoji: 돼지갈비90 삶은나물30 된장5
tomato-yangpa: 토마토50 양파12 드레싱4
hwangtae-sundubu: 두부55 황태포7 대파3
broccoli-sauce: 브로콜리45 옥수수캔6 드레싱8
vege-ham-jeon: 콩15 두부15 달걀12 식용유3
yuja-musaengchae: 무45 양념6
sausage-pizza-ppang: 빵45 소시지20 치즈12 옥수수캔8
dakgamja-gochujang: 닭고기60 감자30 양념10
jjamppong-mandu: 돼지목살25 두부10 배추20 홍합10
gamja-eomuk-gangjeong: 감자35 어묵25 소스12 식용유5
heart-yeongeunjeon: 연근40 파프리카8 달걀10 부침가루8 식용유4
carbo-dak-goguma: 닭고기50 고구마30 크림소스20
jukini-bokkeum: 소고기20 애호박45 식용유2
bangpung-cho: 산나물45 양념4
mosi-muguk: 조개살15 무35 쪽파2
dak-oi-naengchae: 닭고기35 오이30 드레싱6
choux-danish: 빵45 고구마15 생크림8
maeun-samgyeop: 돼지삼겹살75 양념8
open-sandwich: 빵35 햄12 치즈8 오이8 토마토10
hobakgoji: 애호박50 들깨4
ssamchu-kolrabi: 상추20 무25 양념4
albaechu-gui: 알배추70 식용유3 소스4
chicory-lettuce: 상추40 양파6 양념4
nakji-cho: 낙지45 오이15 산나물5 양념8
teri-samgyeop: 돼지삼겹살65 숙주30 소스8
gaji-hobak-doenjang: 가지25 애호박30 된장4
dak-yachae-cheese: 닭고기50 양파15 파프리카10 치즈12
daege-ttakji-bap: 쌀85 꽃게20 김1
sangchu-jeolgi: 상추45 양념4
bbq-pork-gui: 돼지목살75 소스10
buldak-sujebi: 밀가루40 베이컨8 크림소스25
nut-yogurt-salad: 상추20 사과15 견과6 떠먹는요거트20
dubu-silpa: 두부30 쪽파5
rice-rye: 쌀70 보리20
gap-broccoli: 오징어35 브로콜리25 양념8
bangpung-doenjang: 산나물45 된장4
coco-pudding: 푸딩70 젤리10 오렌지8
egg-shrimp-buchu: 달걀45 새우15 부추8 식용유3
pink-lemonade: 주스180
sogogi-aehobak: 소고기15 애호박50 식용유2
gat-pork-jjigae: 갓25 돼지앞다리30 두부20
spam-gamja-jorim: 감자45 햄20 양념6
myeolchi-gangjeong: 잔멸치10 견과5 양념5
saesongi-broccoli: 새송이버섯30 브로콜리25 식용유2
buchu-salad: 부추30 방울토마토10 양파8 드레싱5
agwi-malgeun: 흰살생선45 무20 콩나물15
lemon-posset: 생크림35
tomato-hotpot: 토마토40 소고기30 얼갈이배추15 두부20
dolnamul-bae: 산나물30 배20 양념5
kkwari-gamja: 감자55 꽈리고추10 양념6
basil-oi: 오이40 방울토마토15 드레싱6
deungppyeo-guk: 돼지갈비60 얼갈이배추25 된장6
rice-ueong-pyogo: 쌀85 우엉8 표고버섯8 무12
sigeumchi-danggeun: 시금치45 당근8 양념3
rice-gondre-sogogi: 쌀85 산나물15 소고기12
satae-jjigae: 돼지앞다리40 감자20 애호박10 두부15 고추장6
gogi-twigim-gangjeong: 돼지목살50 밀가루12 소스12 식용유6
kkultteok-goguma: 떡30 고구마35 양념4
bam-sikppang: 빵55 견과3
salsa-nacho: 토마토40 양파10 과자12
chamchi-cupbap: 쌀75 참치캔35 옥수수캔12 상추8 소스8
gyeran-yangpa: 달걀45 양파25 식용유3
garae-eomuk-jeongol: 떡볶이떡30 어묵30 무25 대파4
corn-chicken-gamja: 닭고기45 감자45 식용유8 밀가루8
rice-kkae: 쌀90 깨3
galbi-pasta: 파스타면50 소고기25 양파10 소스12
gam-yangnyeom: 단감45 고추장5
sogogi-naengi-bap: 쌀85 소고기12 산나물12
choco-boston: 빵45 생크림10 초콜릿8
snowball-cookie: 과자22 초콜릿4
mango-banana: 망고30 바나나30 떠먹는요거트20
breaded-saeujeon: 새우45 부침가루10 달걀8 식용유4
cream-curry-dak: 닭고기60 감자20 카레가루4 크림소스15
tteokgalbi-tortilla: 양념육45 밀가루18 상추10 토마토8
smore-cracker: 과자18 초콜릿5 견과2
dakdari-hunje: 닭고기65
naengmyeon-muchim: 메밀면50 오이8 양념12
cheese-katsu-kkochi: 돈가스55 치즈12 식용유5
rice-nokcha: 쌀90 차1
bae-geotjeori: 배50 양념4
makhani-deopbap: 쌀75 소고기30 카레가루8 양파20 생크림8
matsal-twigim: 어묵40 밀가루10 식용유5
pineapple-yangpa: 파인애플45 양파25
gopchang-bokkeum: 곱창60 양파12 깻잎3 양념8
galette: 밀가루30 치즈15 대파10 버터6
yaksik: 찹쌀35 견과3
chicken-gangjeong-kkochi: 닭고기60 소스12 식용유6
paprika-doenjang: 파프리카40 된장4 깨1
mara-rose-tteok: 떡볶이떡55 소시지12 당면8 크림소스20
ribbon-pie: 밀가루20 버터8
choco-danish: 빵45 초콜릿8
bbq-naengchae: 닭고기35 오이15 파프리카12 드레싱6
egg-drop: 빵45 달걀45 햄10 치즈8
ciabatta-sand: 빵50 햄20 치즈10 상추10
mu-sogogi-bap: 쌀85 무25 소고기12
gamja-crunch: 감자50 치즈12 식용유5
chicken-ball: 닭고기50 밀가루8 식용유5
broccoli-saeujuk: 쌀35 브로콜리15 새우15
jjimdak-tteok: 닭고기45 떡볶이떡30 당면8 감자15 양념8
deodeok-jangajji: 도라지30 고추장6
kkwari-twigim: 꽈리고추30 밀가루8 식용유5
cream-pasta-bokki: 파스타면35 떡볶이떡25 베이컨8 크림소스25
gogi-mari-gui: 소고기45 팽이버섯10 파프리카10 양념5
gonyak-eomuk: 곤약30 어묵30 꽈리고추5 양념6
jjokpa-ganjang: 쪽파45 양념4
eonyang-steak: 소고기60 부추12 양파10 양념8
ice-gyeongdan: 찹쌀25 콩3 생크림5
mukeunji-ssam: 완제품김치40
galman-tang: 소갈비50 만두35 대파5 당면5
dak-hunje-salad: 닭고기35 상추20 방울토마토10 드레싱8
ganache-tart: 밀가루15 초콜릿15 생크림8 버터5
corn-mayo-dog: 빵45 소시지35 옥수수캔12 소스8
ojingeo-kkaennip-jeon: 오징어30 깻잎4 부침가루10 달걀10 식용유4
almond-dubu-chip: 두부15 밀가루8 견과3
gamgyul-chip: 귤40
chili-dak: 닭고기60 소스15 밀가루8 식용유5
butadon: 쌀75 돼지목살55 양파10 소스10
sogogi-miyeokjuk: 쌀35 소고기12 마른미역2
yangbaechu-yuja: 양배추45 당근4 양념6
yongari-salad: 치킨너겟40 상추20 방울토마토10 드레싱8
kodari-tteok-jorim: 명태50 삶은나물15 떡볶이떡15 양념10
konggogi-gui: 콩25 두부15 양파10 양념8
choco-hobaktteok: 떡45 단호박8 초콜릿5
kongnamul-jorim: 콩나물50 양념5
mechuri-saesongi: 메추리알35 새송이버섯20 양념6
songi-kongnamul: 콩나물35 새송이버섯20 식용유2
eohyang-haemul: 오징어30 새우20 피망10 양파10 소스10
buldak-gratin: 떡볶이떡35 닭고기35 크림소스20 치즈12
jjura-xiangguo: 주꾸미45 연근12 당면8 소스10
byeongeo-jorim: 흰살생선50 무30 양념8
gamja-saesongi: 감자50 새송이버섯25 식용유3
mu-malgeunguk: 무45 대파3
yeongeun-cheese: 연근45 치즈12
dongpo-deopbap: 쌀75 돼지삼겹살55 얼갈이배추15 소스10
ssukgat-dubuguk: 두부30 무20 시금치8
dakcheese-deopbap: 쌀75 닭고기50 치즈12 양념10
yeonip-bap: 찹쌀80 견과4 잡곡5
khao-kha-mu: 쌀75 돼지앞다리55 달걀20 소스8
saeu-ceviche: 새우35 토마토25 양파10 드레싱5
huin-kkakdugi: 무45 양념3
halama-chicken: 닭고기60 소스12 풋고추4 식용유5
cheese-roll-ppang: 빵45 치즈12
tangsu-naengchae: 오이20 당근8 햄12 소스10
cheddar: 치즈18
janpa-muguk: 무40 쪽파6
deodeok-saengchae: 도라지35 양념6
modum-tteok: 떡볶이떡60 어묵12 양배추10 양념10
cripy-bite-kkochi: 닭고기60 밀가루8 식용유6
maesil-oi: 오이45 양념5
broccoli-tomato: 브로콜리35 방울토마토25 드레싱5
donyuk-jorim: 돼지목살60 꽈리고추5 양념8
baekmogi-mara: 팽이버섯25 소고기20 얼갈이배추12 소스8
bunmoja-gonyak: 떡볶이떡35 곤약25 어묵12 양념10
yeolmu-sancho: 열무50 양념3
minari-kongnamul: 콩나물40 산나물12 양념4
tomato-gamja-soup: 토마토40 감자35 양파10 토마토소스15
beoseot-kongnamul: 콩나물35 느타리버섯20 양념3
saeutwigim-salad: 새우튀김40 상추20 방울토마토10 드레싱8
gyeranjuk: 쌀35 달걀25
shabu-beoseot-jeongol: 소고기35 팽이버섯15 표고버섯10 배추25
ttaengcho-gogi-bap: 쌀85 소고기15 풋고추5
kkanpung-shrimp: 새우튀김40 감자30 소스12
dallae-muchim: 쪽파35 양념4
dangam-bae: 단감30 배30 양념3
dalgogi-jeon: 흰살생선30 두부20 달걀10 부침가루8 식용유4
nakji-jeon: 낙지25 부추10 부침가루20 식용유5
oliolio-gamja: 감자65 마늘4 식용유4
cronut: 빵50 초콜릿12 버터5
nama-choco: 초콜릿18
cream-pie: 빵35 생크림25
miyeok-oi-salad: 마른미역3 오이25 드레싱6
muesli-silchi: 잔멸치8 견과4 양념3
sogogi-jjim: 소고기55 무20 당근10 양념8
broccoli-dubu-salad: 브로콜리30 두부30 드레싱6
ongsimi-tteokguk: 떡국떡45 감자25 달걀10 김1
crepe-roll: 밀가루12 생크림12 딸기10
paju-tang: 대파30 소고기25 달걀10
ppotto-pie: 과자18 치즈5
toran-beoseotguk: 감자30 표고버섯10 들깨5
matsal-bokkeum: 어묵40 피망10 양파10 식용유2
cheong-neutari: 얼갈이배추35 느타리버섯20 양념3
cinnamon-pastry: 빵50 버터6
chili-bacon-salad: 상추30 베이컨12 방울토마토12 소스8
torandae: 삶은나물50 들깨4
pastry-sausage-sand: 빵45 소시지30 치즈8
tarae-gwa: 밀가루18 식용유5
usamgyeop-baechu: 소고기45 배추35 양념5
sigeumchi-gotgam: 시금치45 단감10 양념3
sogogi-danhobak: 소고기25 단호박40 양념5
herb-yachae: 애호박25 파프리카15 양송이버섯15 식용유3
garlic-dak-steak: 닭고기85 마늘5 소스8
ssukgat-gim: 시금치45 김2 양념3
wolgwachae: 떡국떡30 애호박20 표고버섯10 소고기12 양념5
biji-kimchi: 무45 고춧가루2 양념3
pizza-steak: 소고기40 돼지목살25 토마토소스12 치즈15
bulgogi-pocket: 빵40 소고기30 상추10 양파8
mojaban-mu: 무40 해초12 양념4
deunggalbi-gangjeong: 돼지갈비90 소스12 식용유5
ori-steak: 오리고기75
ojingeo-sundae: 오징어45 돼지앞다리20 두부8 당근4
naengi-jogae: 산나물30 조개살20 양념5
kong-katsu: 콩20 두부20 밀가루12 식용유6
ojingeo-katsu: 오징어50 밀가루12 식용유6 소스8
namul-gyeoja: 숙주40 산나물10 당근6 드레싱5
shrimp-katsu: 새우50 밀가루12 식용유6
mu-maeun-jorim: 무65 양념8
tropical-pudding: 푸딩70 망고10 파인애플10
cider: 주스180
myeongran-algamja: 감자65 명엽채4 소스8
dubu-yangnyeom: 두부65 양파8 양념6
lemonade-lime: 주스180
heart-kamaboko: 어묵45
pizza-crepe: 밀가루25 햄12 치즈15 토마토소스10
galbisal-steak: 소고기70 소스8
cheese-gratin: 감자35 파스타면20 크림소스25 치즈15
half-chicken: 닭고기110 마늘5 소스8 식용유6
plum-lemonade: 주스180
jjamppong-dubu: 두부45 오징어15 홍합15 양배추10
matsal-jeon: 어묵35 달걀15 부침가루6 식용유4
galbi-dak: 닭고기80 양념10
jwipo-muchim: 쥐포15 양념6
broccoli-dubunamul: 브로콜리35 두부20 양념3
deulkkae-doraji: 도라지40 들깨4
doenjang-pork: 돼지목살60 양파12 부추5 된장6
mochi-ball: 찹쌀20 생크림10 떠먹는요거트8
rice-red-chal: 쌀65 찹쌀25
jungsik-steak: 소고기65 마늘8 소스8
buldak-algamja: 감자65 소스10
ham-buchu-jeon: 햄20 부추12 부침가루20 식용유5
rice-danhobak-ssal: 쌀85 단호박25
agwi-yeot: 흰살생선60 양념8 식용유4
yangbaechu-namul: 양배추55 양념2
beoljip-galbi: 돼지목살80 양념10
rice-ogok-bam: 쌀65 잡곡20 견과4
kkodeulmuk: 묵50 양파8 피망6 양념5
mechuri-broccoli: 메추리알35 브로콜리25 드레싱8
janggak-galbi: 닭고기120 양념10
kkanpung-samchi: 삼치60 피망6 소스10
papaya-muchim: 무35 방울토마토10 땅콩3 양념4
kkaessun-deulkkae: 깻잎35 들깨4
kongnamul-matsal-cho: 콩나물35 어묵10 오이8 양념4
bacon-aehobak: 애호박45 베이컨10 식용유2
yangsongi-gamja: 양송이버섯30 감자40 식용유3
kong-ttaengcho: 콩25 풋고추5 식용유4 양념3
namhaecho: 시금치55 양념2
gamjachae-eomuk: 감자45 어묵20 당근5 식용유3
ori-maneul: 오리고기75 마늘10 새송이버섯12
broccoli-deulkkae: 브로콜리50 들깨4
bomdong-oriental: 알배추45 양파6 드레싱6
muldog-tang: 떡볶이떡35 어묵30 무20
herb-chaeso-dak: 닭고기55 애호박12 파프리카12 양파10 식용유3
cheese-stick-ppang: 빵50 치즈12
corn-manju: 빵30 옥수수캔8 생크림6
yuksaek-steak: 소고기40 돼지목살30 소스8
sigol-cake: 케이크40 고구마10
jjunak: 주꾸미35 낙지30 콩나물15 양념10
sangchu-oi: 상추25 오이20
gukbap-pork: 돼지앞다리45 부추5 대파4
nurungji-kkae: 빵45 깨2 버터5
mandu-gimmari-sundae: 만두35 냉동튀김35 순대35
dubu-stick: 두부65 밀가루8 식용유5
baechu-saengchae: 알배추35 무20 양념4
spicy-dakdari: 닭고기110 양념10
eomuk-bar-ojingeo: 어묵50 오징어10
eotang: 흰살생선35 삶은나물25 된장5 들깨2
sagwa-oi-yuja: 사과35 오이30 양념5
yangbaechu-oi-ssam: 양배추35 오이20
kkodeul-mu: 무45 양념4
ojingeo-chaeso: 오징어35 오이15 당근6 양배추10 양념6
galbi-bossam: 닭고기75 무15 양념8
soboro-pork-bap: 쌀75 돼지목살35 달걀25 양념5
ongsimi-tteokbokkeum: 감자45 어묵20 떡볶이떡15 양념10
caramel-pretzel: 과자18 옥수수5
gyeongjang: 돼지목살55 두부20 짜장가루6 대파8
aehobak-buchim: 애호박45 부침가루18 식용유5
ssam-bulgogi: 돼지목살70 상추12 양념7
garaetteok-cheese: 떡65 치즈12 생크림5
mini-icecone: 아이스크림60 과자6
gul-baechu-jjim: 알배추60 굴35
jjolmyeon-jajang: 라면사리45 짜장가루8 오이8
ori-ssam-muchim: 오리고기45 상추20 양파8 양념4
bomdong-saengchae: 알배추40 무15 양념4
gap-kkochi: 오징어55 양념6
muneo-ball: 어묵50 낙지8
parae-kkae: 김5 깨3 식용유2
ojingeo-solbang: 오징어55 양파12 양념8
smoke-ham-jeon: 햄45 달걀12 식용유3
moksal-steak-bap: 쌀75 돼지목살60 마늘4 소스8
curry-chicken-gui: 닭고기75 카레가루4
tongmaneul-gui: 마늘15 파프리카15 양송이버섯20 양파12 식용유3
honghap-saeu-tang: 홍합40 새우10 무20 고춧가루1
jeonji-fan-gui: 돼지앞다리75 마늘3
dak-yak-jorim: 닭고기70 꽈리고추8 마늘5 양념8
gogi-twigim: 돼지목살55 밀가루12 식용유7
cheese-tomato-dubu: 두부55 토마토소스15 치즈12 식용유5
gochu-yangpa: 풋고추15 양파25
pig-ppang: 빵50
yet-dosirak: 쌀80 완제품김치20 소시지15 달걀45 김1
double-cheese-steak: 소고기35 돼지목살30 치즈18
kimchi-katsu-nabe: 돈가스50 완제품김치25 달걀15
custard-cake: 케이크28
yet-tongdak: 닭고기90 밀가루12 식용유8
crouton-salad: 상추35 빵8 방울토마토12 드레싱8
apple-yogurt-salad: 사과45 블루베리5 떠먹는요거트20
rice-beoseot-ssal: 쌀88 느타리버섯10 표고버섯6
pineapple-paot: 쌀80 파인애플20 새우15 식용유4
coconut-shrimp: 새우50 밀가루10 식용유7
corncheese-bun: 빵50 옥수수캔12 치즈10
honey-wing: 닭고기90 양념8 식용유6
eotteok-ham: 어묵45 떡볶이떡12
myeongran-guk: 명태15 두부25 무20
mumal-jinmi: 무35 진미채8 양념6
rice-gimgaru: 쌀70 김2 깨1
cranberry-danhobak: 단호박60 포도3 견과2 생크림4
japchae-pasta: 파스타면45 소고기15 시금치8 당근6 양념5
bulgogi-noodle: 소고기40 쌀국수면35 얼갈이배추10 양념8
gamasot-chicken: 닭고기90 밀가루12 식용유8
curry-dak-jorim: 닭고기60 감자20 당근8 카레가루4
mucheong-jorim: 삶은나물55 된장4 양념2
spam-dubu-mayo: 쌀75 햄25 두부20 달걀25 소스6
almond-cream-pretzel: 빵55 치즈10 견과4
paengi-miso: 팽이버섯10 두부15 마른미역1 된장5
yuja-sagwa-chicory: 상추25 사과20 양념5
mara-junghwamyeon: 라면사리45 돼지목살15 숙주15 소스8
hodu-sundubu: 두부55 견과3 들깨5 표고버섯6
mandarin-chicory: 상추30 귤20 양념4
seoritae-gonyak: 콩15 곤약30 양념5
nugget-gui: 치킨너겟65
corn-half-chicken: 닭고기100 과자8 식용유7
kkaiyang: 닭고기80 양념8
nut-jorim: 견과12 양념4
choco-stick-pie: 빵40 초콜릿10 버터6
yangsongi-cho: 양송이버섯45 피망6 양념4
yangnyeom-rice: 쌀75 닭고기55 소스12 김1
oi-tomato-jeorim: 오이40 방울토마토20 양파8 양념4
goguma-cheese-katsu: 돈가스60 고구마15 치즈12 식용유6
yachae-hoppang: 빵60 당면5 부추4 양파6
sutbul-dak-jorim: 닭고기70 떡볶이떡12 대파6 양념10
jjamppong-yeondubu: 두부50 오징어12 홍합15
fusilli-bokkeum: 파스타면45 베이컨8 피망6 토마토소스20
ojingeo-broccoli: 오징어40 브로콜리25 파프리카8 양념4
sigeumchi-bacon-bokkeum: 시금치50 베이컨12 마늘3
eggjeon-neobiani: 양념육55 달걀12 식용유3
dakansim-gangjeong: 닭고기55 떡볶이떡15 소스12 식용유5
tomato-stew-bread: 소고기35 감자20 토마토소스25 빵20
bangak-gui: 닭고기120 양념6
whopper: 빵50 소고기50 상추10 토마토15 치즈10 소스8
kkalamansi: 주스180
choco-songi: 과자16 초콜릿5
creamcheese-bake: 닭고기70 치즈12 생크림10
long-ojingeo: 오징어55 밀가루12 식용유7
gamja-ganjang: 감자65 양파8 양념6
hongge-bap: 쌀85 꽃게20 김1
lamb-rack: 양고기90 마늘4
saengyachae-geot: 상추30 오이15 양파8 양념4
broccoli-mechuri: 브로콜리30 메추리알30 드레싱8
royal-shrimp: 새우60 밀가루8 소스8 식용유5
choco-mochi: 찹쌀22 초콜릿10
garlic-naan: 밀가루40 버터6 마늘3
gogitjip-jjigae: 소고기20 두부25 애호박12 된장7
shine-orange: 포도35 방울토마토20 오렌지25
namnomul-galbi: 돼지갈비95 콩나물20 당면8 양념10
dakgaseum-jang: 닭고기50 꽈리고추6 마늘4 양념6
usam-onmyeon: 국수40 소고기30 대파4
china-pork-jorim: 돼지삼겹살70 얼갈이배추15 양념8
granola: 잡곡20 견과6
aehobak-cho: 애호박55 양념5
pig-ice: 아이스크림50 빵10
cheese-tteok-bokkeum: 떡볶이떡60 어묵12 치즈12 양념10
sundubu-gesal: 두부50 어묵15 달걀12
kimchi-dang-bap: 쌀75 완제품김치30 당면12 달걀45
chamchi-kimchi-bap: 쌀75 참치캔30 완제품김치30
gyeran-gwaja: 과자18
choco-seolgi: 떡60 초콜릿6
gochu-yangnyeom: 풋고추30 양념5
bibim-namul: 콩나물20 시금치15 당근8 산나물12 애호박12
yeondubu-gochu: 두부65 돼지앞다리8 고추장5
jogaesal-chaeso: 조개살30 오이15 양파8 양념6
gamja-macaroni: 감자45 파스타면12 당근5 소스10
geguk-ji: 꽃게35 완제품김치25 단호박15
dubu-garlic-bun: 빵40 두부12 버터5 마늘3
bbq-suyuk: 돼지삼겹살80 소스8
doraji-jinmi: 도라지30 진미채10 양념6
bulgogi-ciabatta: 빵50 소고기35 양파8 상추8
juksun-bokkeum: 산나물45 표고버섯8 들깨2
yubu-bokkeum: 유부25 당근5 양파10 양념4
potato-flake-chicken: 닭고기65 감자10 밀가루8 식용유7
dak-ganjang-bokkeum: 닭고기65 양파12 피망6 양념7
cheese-gamjachae-jeon: 감자60 치즈6 부침가루8 식용유5
gamdongran: 달걀50
kkaejuk: 쌀35 깨8
jjamppong-pork: 돼지목살55 오징어12 양배추20 양념8
mandu-sujebi: 만두45 밀가루25 애호박10 달걀8
cookie-cream-cake: 케이크55 과자5
gaji-gangjeong: 가지55 밀가루8 식용유6 소스10
berry-sand: 과자20 생크림12 블루베리5 딸기5
udo-ddangkong: 찹쌀18 땅콩8
jangteo-guk: 소고기25 무25 콩나물15 대파8
gamja-pork-fry: 돼지목살60 밀가루14 식용유7
buldak-jorim: 닭고기70 떡볶이떡10 양념12
pita-cheese: 빵45 치즈15
brioche-muffin: 빵45 달걀45 햄12 치즈10
eomuk-tangsu: 어묵60 피망6 파인애플8 소스12
wanja-gui: 돼지앞다리45 소고기20 당근5 부추3
pita-sand: 빵45 닭고기35 상추10 토마토10 드레싱6
danhobak-honey: 단호박80 견과3 양념3
buwurst: 소시지65
jjongjjong: 완제품김치40 깨1
deungppyeo-gamja: 돼지갈비100 감자35 삶은나물15 양념8
honey-cake: 케이크45
veg-nugget: 콩20 밀가루10 옥수수캔5 식용유3
matsal-broccoli: 어묵20 브로콜리35 양념3
kongnamul-ham: 콩나물40 햄20 양념4
deulkkae-munamul: 무55 들깨4
danhobak-nut: 단호박75 견과6
takoyaki-bar: 어묵55 소스8
daksal-chaeso: 닭고기35 오이15 양파10 양념5
gim-jangajji: 김5 양념6
halapeno-chicken: 닭고기65 밀가루10 소스12 식용유6
honey-pretzel: 빵55 버터6
yogurt-salt-bread: 빵50 떠먹는요거트8 버터5
dog-roll: 소시지35 찹쌀15 밀가루10 식용유6
tongdwaeji-gui: 돼지삼겹살85 양념3
dak-tteok-gui: 닭고기65 떡볶이떡20 양념8
sausage-tteokbokkeum: 소시지40 떡볶이떡30 양파8 소스8
cheese-dakbulgogi: 닭고기70 치즈12 양념9
white-roll: 케이크35 생크림18
yangbaechu-danggeun: 양배추55 당근10 식용유2
toast-kkochi: 빵40 햄12 치즈8
mocha-bread: 빵60
galchi-jeon: 갈치55 달걀10 대파10 식용유5
neutari-hobak-saeu: 느타리버섯30 애호박25 건새우2
gamja-goguma-gratin: 감자40 고구마30 크림소스20 치즈12
maneul-kkaseu: 돈가스65 마늘4 식용유6
baechu-deulkkae-mu: 알배추55 들깨4
yangsongi-gui: 양송이버섯60 식용유2
geumgyul-ade: 주스180
mu-dangmyeon: 무60 식용유2
sogogi-buchu-salad: 소고기40 부추25 양파8 드레싱5
duyu-myeon: 두부45 당근8 피망8 양파10 양념4
neutari-deulkkae: 느타리버섯55 들깨4
beoseot-muguk: 표고버섯10 느타리버섯12 무30 대파3
hash-gamja-gui: 감자70 식용유5
cheese-corn-gui: 옥수수90 치즈8 버터4
yuja-lemon: 주스150
rice-seori-bam: 쌀80 콩8 견과4
jangeo-king: 장어55 소스10 식용유5 풋고추3
lychee-juice: 주스170 젤리8
sotteok-roll: 소시지35 떡볶이떡30 소스8 양파4
neutari-sogogi-guk: 느타리버섯18 소고기20 무20
choco-pastry: 빵50 초콜릿8 버터6
chili-fries: 감자70 소고기12 치즈12 소스8 식용유7
kimchi-sundae: 순대75 완제품김치8
kkae-namul: 깻잎40 양념3
kkongchi-siraegi: 고등어55 삶은나물30 된장4 양념5
corn-matsal-jeon: 달걀35 옥수수캔15 어묵15 식용유4
samsaek-gyeojachae: 오이30 당근12 배15 드레싱5
ice-ade: 주스180
spicy-beoseotguk: 느타리버섯15 표고버섯8 팽이버섯8 두부15 고춧가루1
dachae-bae: 상추30 배20 양념4
parae-gedari: 어묵40 밀가루10 김1 식용유6
sangchuchae: 상추35
tropical-juice: 주스180
dubu-gogi-jorim: 두부60 돼지앞다리15 양념6
mildeok-jajang: 떡볶이떡60 어묵12 양배추10 짜장가루8
matsal-ham-chae: 어묵25 햄25 피망8 식용유2
chicken-nanban: 닭고기70 밀가루10 소스15 식용유6
hunje-jokbal: 족발80
chawanmushi: 달걀50 새우8 표고버섯5
gogimari-twigim: 돼지목살50 당근8 깻잎2 밀가루10 식용유6
butter-roll: 빵45 버터8
kkulppang: 빵40 팥15 식용유4
bacon-kamaboko: 어묵45 베이컨15
jungwha-bibim: 쌀75 돼지목살25 오징어15 양배추15 양념8
kkomak-bap: 쌀80 꼬막살30 양념5
corn-mayo-hash: 감자65 옥수수캔12 소스8 식용유5
ojingeo-mujorim: 오징어45 무40 양념7
gimbap-jeon: 쌀50 김2 달걀15 단무지8 햄8
dak-cracker: 닭고기65 과자10 식용유7
sausage-sarada: 빵50 소시지30 양배추15 소스10
milk-tea: 차2 우유150
double-meat-pie: 밀가루30 소고기30 버터8 소스6
myeolchi-almond: 잔멸치8 견과6 양념4
jansaeu-muguk: 건새우4 무40 대파3
dubu-gamja-gochuguk: 두부25 감자30 애호박10 고추장6
kongnamul-muchae: 콩나물35 무25 양념3
ogyeopsal: 돼지삼겹살70 완제품김치20 양념5
danhobak-cheese: 단호박70 치즈12
gongbao-shrimp: 새우50 땅콩5 대파8 소스8
curry-katsu-bap: 쌀75 돈가스55 카레가루10 양파15
milk-twigim: 우유60 밀가루10 식용유5
chamchi-kkaennip-jeon: 참치캔30 깻잎4 달걀12 당근5 식용유4
sasaek-muk: 묵60 오이10 당근5 햄6
katsu-sand: 빵45 돈가스50 양배추12 소스8
kimchi-spam-bap: 쌀75 완제품김치30 햄25
ssam-gochu: 상추25 깻잎4 풋고추12
ojingeopo-muchim: 진미채15 양념6
ori-slice: 오리고기80
kkwari-ganjang: 꽈리고추40 양념5
saeu-broccoli: 새우35 브로콜리35 마늘3 소스4
butter-ball: 찹쌀25 버터6
alltime-bam: 견과25
ueong-tteok: 우엉30 떡볶이떡25 양념5
chickpea-salad: 콩20 오이12 토마토12 드레싱6
sushi-donut: 쌀60 연어20 오이8
dak-yachae-bokkeum: 닭고기55 양배추20 당근8 양파10 양념6
oi-stick: 오이50
ojingeo-hoe: 오징어40 무20 산나물5 양념8
hongjinmi: 진미채16 양념6
jipai-gui: 닭고기80 치즈3 밀가루8 식용유5
fork-rib-steak: 돼지앞다리70 소스10
dak-kimchi-gui: 닭고기60 완제품김치30 양념4
mechuri-salad: 메추리알45 오이15 옥수수캔10 소스8
deulkkae-mubaechu: 무20 배추25 들깨5
corncheese-bread: 빵40 옥수수캔15 치즈12
fish-brown: 흰살생선35 감자30 식용유6
ciabatta: 빵55
tomato-slice: 토마토70
melon-latte: 우유140 멜론30
dak-kimchi-jorim: 닭고기65 완제품김치35 양념5
carrot-soup: 당근40 양파10 생크림12
algamja-kkochi: 감자75 버터4
jogaesal-muguk: 조개살15 무40 대파3
goguma-sagwa-salad: 고구마45 사과25 소스8
bread-rusk: 빵25 버터5
jamaica-tongdari: 닭고기120 양념8
galbi-pork-fry: 돼지목살60 밀가루10 소스10 식용유6
pork-hobak-bap: 쌀75 돼지목살40 애호박20 양념6
gapojingeo-kkochi: 오징어55 양념6
gogimari-jorim: 돼지목살50 당근10 표고버섯6 양념6
nunettine: 과자18
butter-drum-bake: 닭고기110 밀가루10 버터5
muppyeo-dakbal: 닭고기50 양념10
cheese-bap: 쌀85 치즈12
silgonyak-salad: 곤약45 오이12 당근6 상추10 드레싱6
butter-garlic-gamja: 감자75 버터5 마늘3
apple-croissant-pie: 빵45 사과15 버터6
oyster-pasta: 파스타면50 새우15 얼갈이배추10 소스8
goguma-pizza-ppang: 빵50 고구마20 치즈12 옥수수캔6
kongnamul-salad: 콩나물45 오이8 파프리카8 드레싱4
honey-corn: 옥수수90 버터4
karaage-kkochi: 닭고기65 밀가루8 식용유7
agwipo-bokkeum: 쥐포15 양념6
goguma-fry: 고구마75 식용유7
ugeoji-gukbap: 소고기25 삶은나물30 콩나물10 된장5
deungsim-kkochi: 돼지목살65 대파8 피망6 소스8
danhobak-beombeok: 단호박85 팥8 찹쌀12
fruit-pork-bulgogi: 돼지목살70 파인애플12 사과10 양파10 양념8
swiss-steak: 소고기65 토마토소스25 당근10 양파10
gungjung-tteokgalbi: 소고기40 돼지목살25 양념8 견과2
moksal-pachae: 돼지목살75 대파15 양념4
ori-steak-yachae: 오리고기75 애호박12 파프리카12
bbq-bar: 돼지앞다리50 소고기20 소스8
japchae-gunmandu: 밀가루25 당면15 부추5 식용유5
dalkderi-jorim: 닭고기70 대파6 양념8
chamsora: 골뱅이35 오이15 미나리6 양념6
dak-yuja-salad: 닭고기35 상추30 드레싱8
bollak-jorim: 흰살생선60 무35 양념8
potato-samchi: 삼치60 감자15 식용유4
cereal-salad: 상추40 과자5 방울토마토12 드레싱8
bajirak-hobak: 조개살15 애호박40 양념5
fusilli-ketchup: 파스타면45 햄12 피망6 양파8 소스12
garlic-stick: 빵40 버터6 마늘3
steak-salad: 소고기35 상추35 방울토마토12 드레싱8
ohyang-jokjjim: 족발90 양념8
anggeum-garaetteok: 떡60 팥15 버터6
hwanggeumhyang-salad: 한라봉35 상추30 치즈4 드레싱6
aeneutari-kkae: 느타리버섯55 들깨4
malgeun-sundubu: 두부60 달걀10 대파4
choco-ppang: 빵55 초콜릿10
curly-tomato-pickle: 방울토마토55 양파4 양념4
garlic-shrimp-cheese: 새우50 마늘4 치즈12 버터4
sinhodeung-kkochi: 소시지55 파프리카15
myeolchi-guksu: 국수45 돼지앞다리25 잔멸치4 달걀8 애호박8
banana-chaltteok: 찹쌀30 생크림10 바나나8
gochu-yangpa-doenjang: 풋고추25 양파25 된장5
sujebi-augguk: 밀가루25 삶은나물25 건새우2 된장6
jogae-gwanja-gui: 가리비65 버터4 마늘4
gim-topping-bap: 쌀65 찹쌀20 김3 깨1
budeul-eomuk: 어묵45 달걀25 꽈리고추8 양념5
bulgogi-danish: 빵50 소고기25 치즈10 버터6
vitamin-saengchae: 상추40 양파8 양념4
daepae-sukju-bap: 쌀75 돼지삼겹살50 숙주25 양념5
baechu-sukchae: 알배추60 양념3
halapeno-pickle: 피클35
toowoomba: 파스타면50 새우15 양송이버섯10 크림소스30
banana-nut-salad: 바나나60 견과4 떠먹는요거트20
naengi-kongjjim: 산나물50 콩5
ojingeo-kongjjim: 오징어50 콩나물40 미나리5 양념8
myeongran-dubu-jjigae: 명태15 두부35 무15 대파3
bulgogi-pita: 빵45 소고기35 상추10 양파6
danhobak-gui: 단호박80 식용유3
mara-ppyeojjim: 돼지갈비110 콩나물12 당면8 소스8
gaji-salad: 가지35 상추25 방울토마토12 치즈5 드레싱6
gesal-yeondubuguk: 두부35 어묵12 달걀12
dak-chaeso-bokkeum: 닭고기50 파프리카15 양파12 당근6 양념4
kal-jebi: 우동면35 밀가루20 조개살12 애호박10
gul-muchim: 굴35 무25 양념5
yangbaechu-buchu: 양배추40 부추8 양념4
seomcho-doenjang: 시금치55 된장4
oi-matsal: 오이45 어묵15 식용유2
mu-dasimaguk: 무45 다시마2 대파3
ori-roll-ssammu: 오리고기75 무20
salt-dog: 빵50 소시지35 버터5 소스5
paengi-yangnyeom: 팽이버섯55 양념5
egg-scramble-chibap: 쌀75 닭고기45 달걀35 소스8
bulgogi-bunmoja: 소고기40 당면25 양파10 양념8
bae-minari: 배30 미나리25 양념4
paratha: 밀가루45 버터7
gyeran-bap: 쌀80 달걀50 김1 양념3
broccoli-heukimja: 브로콜리55 깨4
nakji-sogogi-juk: 쌀40 낙지15 소고기12 당근5
yuja-chicory: 상추40 양파6 양념5
gosari-deulkkaejjim: 삶은나물55 들깨6
saeu-beoseot: 새우40 새송이버섯15 양송이버섯15 식용유2
kongsalad: 콩22 옥수수캔12 양파5 드레싱5
kkomak-sukhoe: 꼬막살50 양념6
sseumbagwi-muchim: 산나물45 양념5
saeu-gyeranjuk: 쌀40 새우15 달걀15
yangpa-gyeoja: 양파50 드레싱4
chicory-sagwa: 상추25 사과20 양념4
mulmiyeok-sukhoe: 해초50
yeongeun-kkae: 연근50 깨4 드레싱5
sogogi-pajeon: 대파30 소고기15 부침가루20 식용유6
gul-twigim: 굴50 밀가루12 식용유7
paengi-muguk: 팽이버섯15 무40 대파3
yangnyeom-tteok-gui: 떡볶이떡70 양념8 식용유3
moksal-doenjang-bap: 쌀75 돼지목살55 된장4 양념3
muchae-yuja: 무55 양념5
buchu-doenjang: 부추35 양파8 된장4
gogi-gukbap: 돼지앞다리45 부추5 대파5
jangeo-kkanpung: 장어55 풋고추4 소스10 식용유5
sogogi-heukimjajuk: 쌀40 깨8 소고기12
chamchi-gimchibap: 쌀80 참치캔20 완제품김치25 김1 식용유4
haemul-beoseot-jjigae: 오징어18 새우10 느타리버섯20 팽이버섯8 고춧가루1
yangjangpi: 당면15 오징어15 오이15 돼지목살20 당근6 드레싱6
gochu-chamchi: 쌀75 참치캔40 양파10 양념5
satae-tteokjjim: 소고기65 떡볶이떡25 당근8 견과5 양념8
kolrabi: 무40 양념5
vitamin: 시금치55 양념3
broccoli-saeu: 브로콜리40 새우30 마늘3 식용유2
maesil-jangajji: 풋고추25 고추장5
ttalgi-pound: 케이크45 딸기8
corn-cheese-mandu: 만두70 옥수수캔12 치즈10
baechu-guk: 알배추50 대파3
stew: 소고기40 감자35 당근12 양파12 토마토소스20
yeondubu-saeu: 두부45 새우12 달걀10
siraegi-bap: 쌀85 삶은나물20
pretzel: 빵55
almond-choco: 견과8 초콜릿12
eolgari-kimchi: 얼갈이배추45 양념4
walnut-hotteok: 밀가루35 견과7 식용유4
agwi-bulgogi: 흰살생선65 콩나물15 양배추12 양념10
gaji-sogogi: 가지40 소고기25 양파8 양념5
broccoli-cheese-gui: 브로콜리55 치즈12
gaji-bap: 쌀85 가지30 양념4
bugeopo-twigim: 북어20 부침가루12 식용유8
miyeok-twigim: 마른미역6 식용유5 깨1
ink-chicken: 닭고기85 부침가루12 식용유8
chili-hotdog: 빵50 소시지45 치즈10 토마토소스15
mc-night: 빵60 달걀45 치즈15
oi-kombu: 오이50 다시마2 깨1
mero-ball: 흰살생선55 냉동튀김15 양념10
layer-choco-tteok: 떡35 초콜릿15
saltbread-ice: 빵50 아이스크림30
mozza-bungeo: 빵60 치즈15
fish-snack: 과자25
puffed-wheat: 과자25
ramen-snack: 라면사리25
yogurt-choco-ring: 떠먹는요거트85 과자12
white-forest: 케이크60 체리8 초콜릿5
choco-tteok-ppaero: 떡30 초콜릿12 땅콩3
ttalgi-cone: 아이스크림75 딸기5
mango-ice: 아이스크림70 망고10
cookie-ice: 아이스크림70 과자8
cotton-ice: 아이스크림75 케이크5
choco-financier: 빵35 초콜릿8
choco-choux: 빵30 생크림20 초콜릿8
bite-pretzel: 빵40
cranberry-drink: 주스120
veggie-juice: 주스120
corn-chip: 과자25
mulmiyeok-broccoli: 해초40 브로콜리30
yeolmu-gochu-doenjang: 열무60 된장5 고추장4
kongnamul-beoseotjjim: 콩나물50 느타리버섯20 표고버섯10 미나리5 양념6
mechuri-sausage: 메추리알30 소시지25 양념6
goguma-choco-cake: 케이크55
creamcheese-bugak: 냉동튀김20 치즈8
doenjang-kkaennip: 깻잎15 된장4 양념3
tteok-gimmari: 떡볶이떡45 냉동튀김40 양념6
konggogi-yachae: 두부40 양파15 당근8 피망8 양념6
oi-chicory-salad: 오이35 상추15 드레싱8
gochujang-myeolchi: 잔멸치12 고추장4 양념2
mukmallaengi-yachae: 묵40 양파12 피망10 양념5
myeongran-sundubu: 두부80 명태12 대파5
sogogi-pimang: 소고기50 피망25 양파10 소스5
oi-salad: 오이50 양파5 옥수수캔5 드레싱8
beoseot-jeonya: 돼지앞다리40 느타리버섯10 달걀12 부침가루5
neutari-ssukgat-cho: 느타리버섯40 산나물20 양념5
kkussam-chicken: 닭고기75 깻잎4 무20 부침가루12 식용유8
kiwi-yangsangchu: 상추35 골드키위25 드레싱8
doraji-bokkeum: 도라지45 양념3 식용유2
kkot-ham-egg: 햄30 달걀45
mechuri-eomuk: 메추리알30 어묵25 꽈리고추5 양념5
chunjang-dak: 닭고기70 짜장가루8 양파15 감자20
saeu-nugget: 냉동튀김55 새우15
macaroni-corn: 파스타면15 옥수수캔20 드레싱10
danhobak-pat: 단호박75 팥10
hongge: 꽃게120
sesame-dubu: 두부70 깨5 식용유6
nakji-beoseot-bulgogi: 소고기40 낙지30 느타리버섯15 양념8
mango-omelet: 빵35 생크림15 망고20
sausage-pastry: 빵40 소시지30
baguette-ball: 빵50
daege-juk: 쌀30 꽃게20 당근5
fusilli-marinade: 파스타면25 방울토마토25 드레싱8
kongnamul-buchu: 콩나물50 부추10 양념4
bulgogi-beoseot: 소고기60 느타리버섯15 팽이버섯10 양념8
yangpa-jeori: 양파45 부추5 양념6
saeu-juk: 쌀30 새우20 당근5 애호박8
ojingeo-jeot: 오징어20 양념4
tomato-pork: 돼지앞다리60 토마토35 양파12 양념4
jjunaksae: 주꾸미30 낙지25 새우20 양념10
tomato-cheese-gamja: 감자70 토마토소스20 치즈12
eolgari-doenjang-jijim: 얼갈이배추60 소고기15 된장7
jjajang-mechuri: 메추리알30 소시지20 짜장가루6
gamja-jjondeugi: 감자50 떡20 버터3
kongdanbaek-gaji: 두부35 가지40 양념6
berry-seolgi: 떡55 딸기5
pat-ssukgae: 떡55 팥10 콩3
pork-deulkkae-tang: 돼지앞다리40 감자25 얼갈이배추20 들깨6
donyuk-cheong: 돼지앞다리60 얼갈이배추30 소스5
broccoli-egg-salad: 브로콜리35 달걀30 드레싱10
satae-tang: 소고기40 무40 대파6
gui-cheese: 치즈40
raspberry-pie: 빵40 블루베리15
dongtae-guk: 명태50 무40 두부20 대파5
aglio-penne: 파스타면45 마늘6 식용유6
potato-godeungeo: 고등어60 감자30
kkanpung-dongtae: 명태60 부침가루12 양념10 식용유6
danhobak-dak-oven: 닭고기70 단호박35 양념4
yuja-pudding: 푸딩80
imyeonsu-yangnyeom: 흰살생선65 부침가루10 양념10 식용유6
jajang-udong: 우동면120 짜장가루12 양파25 양배추20
saesongi-gangjeong: 새송이버섯55 부침가루10 양념10 식용유5
heukmi-garaetteok: 떡60 치즈5
haemul-wanja: 오징어25 새우20 두부15 부침가루5
sagwa-sangchu: 상추35 사과25 양념4
golbaengi-gonyak: 골뱅이25 곤약25 오이15 당근5 양념8
mandu-salad: 만두50 상추25 양배추10 방울토마토10 드레싱8
topping-darkchoco: 떠먹는요거트85 초콜릿10
baengeopo-almond: 쥐포15 견과6 양념8
curry-jjimdak: 닭고기90 감자30 당근15 양파15 카레가루8
hunje-chicken: 닭고기100 소스5
creamcheese: 치즈20
alien-chocoball: 초콜릿12 과자5
waffle-hash: 감자60 식용유6
blueberry-danhobak: 단호박60 생크림15 블루베리10
vinegar-soda: 주스150
china-ttangkong: 땅콩15 풋고추5 식용유3
kaljip-galbi-pachae: 돼지갈비80 대파15 양념10
hamcho-bap: 쌀85 해초8
clear-cola: 주스200
drink-jelly: 젤리100
spicy-deunggalbi: 돼지갈비110 양념15 고추장5
mini-steak: 돼지앞다리45 소고기20 소스8
tulip-stick: 닭고기90 양념10
janpa-ganghoe: 느타리버섯45 쪽파15 고추장6
lemon-soda: 주스200
ttaengcho-bong-kkochi: 어묵65 풋고추5
agwipo-muchim: 북어15 양념8 깨1
almond-flake: 과자25 견과5
dasima-jangguk: 해초15 유부8 대파4
kaljip-don: 돼지목살90 양념8
double-hambak: 돼지앞다리60 소고기30 양파20 치즈8 소스15
redmayo-chicken: 닭고기85 부침가루12 식용유8 소스12
romaine-ssam: 상추30 깻잎5
vita-jamong: 주스100
wakppu-ball: 초콜릿30 과자5
neutari-cho: 느타리버섯45 오이15 양념6
namul-bap: 쌀85 삶은나물25 양념2
kkwari-meat: 소고기45 꽈리고추15 양념8
fish-friends: 어묵60 당근4 식용유5
dal-tteok: 떡50 단호박15
chicken-tortilla: 닭고기55 밀가루30 식용유6
solip-jaban: 돼지앞다리55 마늘4 양념7
don-pie5: 돈가스100 소스15 식용유10
twinkle-chicken: 닭고기90 부침가루12 치즈5 양념8 식용유8
dwaekoba: 돼지앞다리75 떡볶이떡20 양념15
jjukku-makchang: 주꾸미45 곱창40 양파15 양념12
tomato-bap: 쌀90
oi-raita: 오이40 떠먹는요거트40
bidal-tteok: 떡35 생크림10
pizza-chicken-set: 피자80 닭고기60 부침가루8 식용유6
lingtea-zero: 주스240
confidence: 주스200
zanmang-vita: 주스100
prune-stick: 젤리20
dujjonbol: 초콜릿10 견과8 밀가루15 찹쌀15
jajangbokeum: 돼지앞다리40 감자25 양파20 양배추15 짜장가루10
kkotmatsalsagwasaelreodeu: 어묵20 사과30 오이15 드레싱10
biennatteokgangjeong: 소시지35 떡볶이떡30 양념12 땅콩2
gamjaboltwigim: 감자70 식용유6
yeoniporiroseugui: 오리고기80 양파15 부추5
beoseotsujebimaeuntang: 느타리버섯20 팽이버섯10 밀가루25 애호박15 고춧가루2 양념5
oranssi: 주스200
jaengbanguksu: 메밀면50 양배추15 오이10 당근5 양념12 달걀15
oksusuchijeugeuratang: 옥수수캔45 치즈20 드레싱5
aehobakdeulkkaebokeum: 애호박55 들깨4 식용유2
baengeopotwigim: 쥐포15 식용유5
jyoripongratte: 우유180 과자15
kkaetipjeolim: 깻잎12 양념6 깨1
dwaejigogimomguk: 돼지앞다리35 해초15 대파4 양념4
dakeuchokoneocheu: 견과15 초콜릿12
surichwitteok: 쌀40 산나물8
dalraedakbulgogi: 닭고기80 쪽파10 양념8
bibimsujebi: 밀가루45 오이10 당근5 양념12
egeukacheu: 달걀40 돼지앞다리40 부침가루10 식용유8
ojingeodubuguk: 오징어30 두부30 무20 대파4
sochaepyogobokeum: 표고버섯35 얼갈이배추20 당근5 양념6 식용유3
seupesyeoltteokbokeum: 떡볶이떡45 소시지15 메추리알15 어묵15 양념15
painaepeulpuding: 푸딩80 파인애플10
marasunsaljjimdak: 닭고기85 당면15 감자25 얼갈이배추10 양념12
tomatoseutyu: 토마토소스40 소고기30 감자25 당근10 양파15
dongchiminaengmyeon: 메밀면60 무25 오이8 양념4
yeolmudoenjangjijim: 열무50 된장6 잔멸치3
beurokolrisaelreodeu: 브로콜리45 옥수수캔12 어묵8 드레싱10
milmyeon: 국수60 돼지앞다리10 오이8 달걀20 양념8
mugunghwakarong: 과자20 생크림8
patbingsu: 팥30 우유40 떡10
tongsalsaeutako: 새우튀김40 밀가루30 양배추20 소스10
beikeonaseuparageoseubokeum: 베이컨25 산나물40 마늘4 식용유2
saeutangsu: 새우튀김60 파인애플10 오이8 당근4 소스15
dongbumukmuchim: 묵60 조미김2 양념6 깨1
beurokolrichamkkaesaelreodeu: 브로콜리50 방울토마토15 드레싱10 깨1
yeolmumusaengchae: 열무25 무30 양념7
saengilchalbap: 찹쌀60 쌀20 팥8 견과5
sosijigimchibokeum: 소시지35 완제품김치35 식용유3
hurigakkebap: 쌀85 조미김1 깨2
chokopongdangbananappang: 빵45 초콜릿10
gyeongwaryubokeum: 견과20 양념5
bugakmikseu: 김3 연근6 찹쌀8 식용유6
matgarubap: 쌀85 조미김1 깨1
geurilwing: 닭고기90 양념8
chapssalchijeuba: 찹쌀25 치즈25 식용유6
muchaejangguk: 무45 유부5 대파4 양념3
tomatomarineideu: 방울토마토65 양파5 드레싱6
chitteokgangjeong: 떡50 치즈12 양념12
haemulsundubu: 두부70 새우10 조개살10 오징어10 양념5
saelreodeuppang: 빵45 양배추25 드레싱10
kokobolkeuraenberiamondeugeuraenol: 과자25 견과5
silpamuchim: 쪽파45 양념8 깨1
sinamonpai: 밀가루25 버터10
dubutteokgangjeong: 두부50 떡볶이떡25 양념12 식용유5
eohyanggajideopbap: 쌀90 가지50 돼지앞다리30 양념12
minarigeotjeoli: 미나리40 양파8 양념7
paengibeoseotdubujorim: 두부70 팽이버섯20 대파4 양념8
elrigeireopai: 밀가루30 버터12 견과8
yangbaechugimmuchim: 양배추50 조미김2 양념4 깨1
sirieolba: 과자25 견과6
yubuchobapbokeumbap: 쌀90 유부10 달걀15 당근5 식용유4
sujehanrabongeideu: 한라봉40 주스150
kaopatmussap: 쌀90 돼지앞다리30 달걀20 양파10 식용유5
oksusukeurimpai: 밀가루20 옥수수캔15 생크림10 버터6
huruteuringchokogeuraenolra: 과자28
yangbaechubuchugeotjeoli: 양배추45 부추10 양념7
kongguksu: 국수65 두유200 오이8 방울토마토8
danhobakmuchim: 단호박65 견과4 양념4
yeoneosotbap: 쌀90 연어35 쪽파3 양념4
salgu: 복숭아70
minikeurungji: 밀가루25 버터10
monggolrianpokeu: 돼지앞다리75 대파15 양념10 식용유4
daehajjim: 새우80
chijeugotgamchapssaltteok: 찹쌀30 단감15 치즈8
tomatobitaminmuchim: 방울토마토30 시금치25 드레싱6
gochujangjjimdak: 닭고기90 감자25 당면15 당근8 고추장8 양념8
salgujaempai: 밀가루25 버터10 복숭아10
mangttochikin: 닭고기90 부침가루12 식용유8
bibimnamul: 콩나물25 시금치15 삶은나물15 당근5 양념3
omeulretraiseu: 쌀90 달걀50 햄10 양파10 토마토소스8 식용유5
donyuktteokgangjeong: 돼지앞다리60 떡볶이떡25 부침가루10 양념12 식용유7
bananappang: 빵50 바나나8
dakgalbibossam: 닭고기80 양배추20 알배추25 떡볶이떡10 양념12
yujasagwasaelreodeu: 사과40 상추20 드레싱8
sundaetwigim: 순대60 부침가루8 식용유7
beikeontteokmalikkochi: 떡볶이떡35 베이컨25 소스8
peurichel: 빵55
deriyakkidakbokeum: 닭고기85 양파15 피망8 소스12
gochujangilmimuchim: 진미채18 고추장5 양념4 깨1
ojingeohobakguk: 오징어30 애호박25 양파10 풋고추2 양념3
gandansagwayangsangchusaelreodeu: 사과35 상추25 드레싱10
dubugaraage: 두부75 부침가루8 식용유7
aeneutarijanpamatsalmuchim: 느타리버섯40 어묵15 쪽파10 양념4
gyeongsangdosikgoditang: 조개살20 배추25 부추8 들깨6 된장3
aeneutaripimangbokeum: 느타리버섯50 피망15 식용유3 양념3
minikayapai: 밀가루25 버터10 생크림4
eolkeunbeoseotjeongol: 느타리버섯20 표고버섯15 팽이버섯15 두부25 배추15 양념6
oyakkodong: 쌀90 닭고기45 달걀50 양파20 양념8
damyangbeoseotgalbi: 돼지앞다리60 소고기20 표고버섯12 양념8
urimilsimonkaseutera: 케이크50
dakgogigimchibokeum: 닭고기70 완제품김치40 대파5 식용유4
gogumachijeudakbulgui: 닭고기80 고구마25 치즈15 양념12
dwaejigalbibabekyujorim: 돼지갈비110 소스18
danhobakseolgi: 쌀45 단호박15
modeumtangsu: 두부30 돼지앞다리40 부침가루10 표고버섯8 소스15 식용유8
bananasweikeu: 바나나50 우유150
chaopan: 쌀90 달걀25 새우10 햄10 대파4 식용유6
gyeranjidan: 달걀45 식용유2
chikeorisagwayujacheongsaelreodeu: 상추25 사과35 드레싱8
haemegeukkaseu: 햄30 달걀30 부침가루10 식용유9
mechurialkkotmatsalsaelreodeu: 메추리알35 어묵20 오이15 드레싱10
miteubolgangjeong: 양념육75 양념12 땅콩2
keuriseupidubutwigim: 두부75 부침가루10 식용유8
hurikakeguk: 달걀15 조미김1 쪽파4 깨1 양념3
mupaengiguk: 무45 팽이버섯15 대파4 양념3
bunmojajjajangjorim: 당면40 돼지앞다리20 양배추15 짜장가루10
beurokolriyangsongibokeum: 브로콜리40 양송이버섯25 마늘3 식용유3
bananatteok: 찹쌀30 바나나10
jukkumisamgyeopsal: 주꾸미45 돼지삼겹살45 콩나물15 양념12
dwaejigalbigimchijorim: 돼지갈비100 완제품김치50 양념6
sukjubokeum: 숙주65 부추4 당근3 식용유3 양념3
jinsagalbimatgui: 돼지목살90 양념10
sundubugochujangbokeum: 두부70 돼지앞다리25 고추장8 대파4 식용유3
sujeseuteikeu: 돼지앞다리60 소고기30 양송이버섯8 소스15
yujaraimeideu: 주스180 귤10
kongnamulchomuchim: 콩나물60 미나리5 당근3 양념6
kkotmatsalbeurokolrimuchim: 브로콜리40 어묵20 깨1 양념3
yangbaechukeyonejeu: 양배추50 드레싱12
jjingamja: 감자120
jikhwaguitongdak: 닭고기110 양념5
cheonggyeongchaegimchi: 얼갈이배추45 양념8
hureuteuring: 과자25
ramyeonjeongol: 라면사리30 어묵15 소시지12 완제품김치15 팽이버섯8 양념5
somyeonmali: 국수60
beulruberikongpoteu: 블루베리35 양념4
sosijippang: 빵45 소시지30 옥수수캔8 치즈6 소스8
keureonchidonseutik: 돈가스80 식용유9
pusilrisosejibokeum: 파스타면30 소시지25 토마토소스15 파프리카8 식용유3
cheonggyeon: 오렌지90
chaloksusujjim: 옥수수110
jachaimuchim: 무25 양파5 양념4
kkosiraegimusaengchae: 해초25 무25 양념7
golbaengigonyakmuchim: 골뱅이30 곤약30 오이15 양파8 양념12
oisagwasaengchae: 오이40 사과20 양념6
gokmulratte: 우유180 잡곡12
geomeunkkaebap: 쌀90 깨2
gajiseuteikeu: 가지70 돼지앞다리15 소스12 식용유4
gamjagochujangbokeum: 감자60 양파10 고추장6 식용유4
oksususirieol: 과자25
gaepitteok: 쌀35 팥10
udongpaguk: 우동면50 대파15 양념4
geochangguksigi: 완제품김치30 콩나물15 국수25 떡국떡15
gasseuosilpaguk: 쪽파12 달걀20 양념4
jipgedarimattwigim: 어묵55 부침가루8 식용유7
biennapusilrijorim: 소시지40 파스타면20 토마토소스15
jjamppongmatgunmandu: 만두80 식용유5
yangbaechuhaembokeum: 양배추50 햄25 당근4 식용유3
samchikaretwigim: 삼치75 카레가루3 부침가루8 식용유7
gamjadakgomtang: 닭고기50 감자35 대파5
sotteokpija: 피자80 소시지15 떡볶이떡15
cheongpomuksaelreodeu: 묵50 상추15 방울토마토15 드레싱8
gwailsaengkeurimmuchim: 사과25 파인애플15 귤15 포도10 생크림15
gogijijim: 돼지앞다리60 쪽파4 당근4 달걀10 식용유4
jwipochaemuchim: 쥐포20 양념7 깨1
bulgogipidogeu: 빵55 소시지35 소고기15 치즈12 소스8
maekomjokbalbokeum: 족발90 대파8 양념12
hanubulgogisaelreodeu: 소고기50 상추25 방울토마토12 드레싱8
dakgogumajjim: 닭고기90 고구마40 당근8 양념12
dwaejigukbapyongbuchugeotjeoli: 부추35 양념7
yangsangchuabokadosaelreodeu: 상추35 단호박20 방울토마토15 드레싱10
gondeuremubap: 쌀85 산나물20 무20 양념3
beoseotdeulkkaebokeum: 느타리버섯40 표고버섯15 들깨5 식용유2
seupaemmayokeopbap: 쌀90 햄35 달걀25 조미김1 드레싱10
nemorangttaengjeon: 양념육60 달걀12 식용유4
ssukgatdubunamul: 산나물40 두부25 깨1 양념3
dwaejigogipimangbokeum: 돼지앞다리60 피망20 양파10 양념7 식용유4
woteojelriboksunga: 젤리90 복숭아10
kkanpungdubu: 두부75 부침가루8 피망6 소스12 식용유7
minarisukchae: 미나리55 깨1 양념3
beurokolridasimasukhoe: 브로콜리45 해초15
saeubolpapseutik: 새우튀김55 식용유6
sangchubuchudoenjangchomuchim: 상추35 부추8 된장4 양념3
seupaemyachaebokeum: 햄50 양파15 피망10 당근5 식용유3
tomatokkulmuchim: 토마토70 양념4
kungpaochikinpaseuta: 파스타면50 닭고기45 땅콩5 양념12 식용유5
silgonyakmayomuchim: 곤약45 어묵10 오이12 드레싱10
gesaloiseuteopaseuta: 파스타면50 꽃게15 어묵15 얼갈이배추10 양념10 식용유5
yeongeunyujacheongsaelreodeu: 연근45 상추10 드레싱8
amondeubongbongkeurimpai: 케이크30 초콜릿8 견과2
budaehaembokeum: 햄30 소시지25 완제품김치25 식용유3
keurutongyangsangchusaelreodeu: 상추40 빵8 방울토마토12 드레싱10
rojegamjanyokki: 뇨끼70 토마토소스20 크림소스20 베이컨12
sagwaoisaengchae: 사과30 오이30 양념6
makeundongtaeguk: 명태45 무30 대파5 양념3
changingteou: 돼지앞다리45 쪽파25 콩자반콩3 양념6 식용유4
chamoemuchim: 참외45 오이15 양념6
chokopongdyu: 초콜릿25 우유10
chamnamulsagwasaelreodeu: 산나물25 사과30 드레싱8
dubuyangnyeomgangjeong: 두부75 부침가루6 양념12 식용유6
ekseolreonteu: 아이스크림25
jjeuranchikin: 닭고기90 부침가루12 양념3 식용유8
kongnamulojingeobokeum: 콩나물35 오징어50 양파10 양념12
nurungjichikin: 닭고기85 쌀10 부침가루8 식용유8
yangbaechugyeojamuchim: 양배추50 부추6 드레싱7
donyukhobakjjigae: 돼지앞다리35 애호박30 두부20 양파10 양념6
oimuchaejangajjimuchim: 오이25 무20 양념5 깨1
geonsaeumaneuljjongmuchim: 쪽파40 건새우5 양념6 깨1
eomukgamjabokeum: 어묵35 감자35 양파10 당근4 양념6 식용유3
dakgamjaganjangjorim: 닭고기85 감자40 꽈리고추8 양념12
siraegidwaejigalbijjim: 돼지갈비110 삶은나물35 된장4 양념6
manduchijeugeuratang: 만두75 토마토소스20 치즈20
jjamppongwanggyoja: 만두80 식용유3
neutaribeoseothaembokeum: 느타리버섯40 햄25 피망6 식용유3
changeoktteok: 찹쌀40 단호박12
janmyeolchi-bap: 쌀80 잔멸치8 조미김2
gyeran-butter-bap: 쌀80 달걀30 버터6 양념5
ham-ssambap: 쌀75 완제품김치30 햄20
goguma-mousse-dak: 닭고기70 고구마45
bunmoja-pork-jjim: 돼지앞다리40 당면12 양념5
samgyeop-gopchang-saeu: 돼지삼겹살65 곱창45 새우20
hotteok-mandu-gimmari: 만두40 당면12 조미김2 식용유5
chicken-patty: 닭고기60 밀가루10 식용유5
corn-keyo: 옥수수캔30 소스10
lettuce-onion: 상추20 양파10
raw-onion: 양파30
ppuring-fries-jjondog: 감자40 소시지15 밀가루10 식용유5
potato-bangeo: 흰살생선60 감자30 식용유5
pad-kaphrao: 돼지앞다리45 풋고추5 소스10
tartar-chipotle: 드레싱15 소스10
mulmiyeok-ojingeo: 해초30 오징어35
makchang-dakgalbi: 닭고기40 곱창35 양배추15 양념5
mongdol-bread: 빵45 초콜릿8
creamcheese-jam-pie: 빵30 치즈10 딸기12
prune-juice: 주스120
yuja-jamong-ade: 주스180
muscat-coco: 주스160 젤리20
milky-soda: 주스180
dragon-refresher: 주스180
taengkeuboi: 아이스크림70
mwodeundwaejirol: 돼지앞다리40 치즈12
keuriseupitwidak: 닭고기70 식용유5
namhaemaneulsajjokppang: 빵45 치즈12 마늘4 소스5
gimchieomukjjigae: 두부35 완제품김치30 배추25 어묵20 대파4
sujemiteupai: 소고기25 밀가루25 버터6
ttalgiuyubingsu: 우유80 딸기12
pusilrinaengpaseuta: 파스타면45 오이15 방울토마토12
hobakipjjim: 산나물30 양념3
beikeonyachaebokeum: 양배추20 베이컨12 양파10 피망8
gochujangbulgogideopbap: 쌀80 돼지앞다리40 고추장5 양념5
mukeunjimuchim: 완제품김치30
gamjagochujangguk: 감자40 애호박15 양파10 고추장5 대파4
memilguksuyachaemuchim: 메밀면50 양배추20 오이15 당근6 양념5
ssamchumuchim: 상추35 양념5 고춧가루1
beulruberiratte: 우유150 블루베리15
manggobingsu: 우유80 망고20 소스10
gogumajulgigimchi: 산나물35 양념5 고춧가루1
yeolmusukchae: 열무50 된장5 깨1
heonibeoteooksusu: 옥수수80 버터6
ojingeotteokyachaebokeum: 오징어35 떡볶이떡30 양배추20 당근6 고추장5 양념5
daehagui: 새우60
daksalderiyakkibokeum: 닭고기70 양파10 소스10
eohyanggogideopbap: 쌀80 돼지앞다리40 느타리버섯20 표고버섯10 소스10
cheongdobansi: 단감120
nunkkotchijeuyeongeunjeon: 연근40 치즈12 부침가루10
sobulgogidangmyeonbokeum: 소고기25 당면12 양념5
kkotppangtwigim: 빵45 식용유5
sundubugeuratang: 두부35 토마토20 치즈12 소스10
jeosoknohwachaesojjim: 단호박50 브로콜리35 양배추20 느타리버섯20 당근6
guungajisaelreodeu: 가지40 상추20 방울토마토12 드레싱8
chamnamulaehobakjeon: 산나물30 애호박15 부침가루10
moksalbulgogi: 돼지목살60 양념5 양파10
ebidong: 쌀80 새우40 달걀30 양파10 소스10
remoneideu: 주스180
kiwiyachaesaelreodeu: 참다래40 상추20 드레싱8
gochubasasakjanggakgui: 닭고기100 밀가루10 풋고추3
guungamja: 감자40
chijeudakgalbiobeungui: 닭고기70 치즈12 양념5
bomnamulgeotjeoli: 산나물30 양념5 고춧가루1
ganjangorijumulreok: 오리고기65 양념5
jjugopsaebokeum: 주꾸미45 곱창45 새우20 양념5
yetnaltongdaktwigim: 닭고기70 식용유5
beulruberikeurimchijeusogeumppang: 빵45 치즈12 블루베리10 생크림10
danggeunkeurimseupeu: 생크림10 당근6
galbimatyeonipdonbulgogi: 돼지앞다리40 양념5
yangbaechusagwamuchim: 사과25 양배추20 양념5
nakjijeotgalmuchim: 낙지25 양념5 고춧가루1
jwipotwigim: 쥐포15 밀가루10 식용유5
tongsalhuraideukkochi: 닭고기70 밀가루10 식용유5
eomukganjangjorim: 어묵20 양념5
biennapaseutabokeum: 파스타면45 소시지30 소스10 피망8
seupaemmayonejeudeopbap: 쌀80 달걀20 햄20 드레싱8 조미김2
budaedeopbap: 쌀80 두부35 소시지30 완제품김치30 햄20 양념5
marahwanggwa: 오이45 양념5
seulraiseuhaemjeon: 햄25 달걀10 부침가루5
bulgogiseuteikeu: 소고기25
beolkkulhodujeonggwa: 식용유5 견과4
huraideutongdari: 닭고기100 밀가루10 식용유5
dolnamulchogochujangmuchim: 산나물30 무30 고추장5
ssamchukkaetipganjangsaengchae: 깻잎5 양념5
soegogieolgalitang: 소고기25 얼갈이배추25 배추25 대파4
dwaekobadeopbap: 쌀80 돼지앞다리40 떡볶이떡30 양념5
soegogibunmojajorim: 소고기25 당면12 양념5
kkaetiphaemjeon: 햄20 깻잎5
danhobakgyeongwaryukkuljjim: 단호박50 애호박15 견과4
gamjabuchim: 감자40 부침가루10
monggeulmonggeulsundubu: 두부35
haemsaelreodeu: 양배추20 햄20 오이15 옥수수캔12 드레싱8
gamjadeulkkaetang: 감자40 느타리버섯20 표고버섯10 부추8 들깨4
kkaetipeomukjeon: 어묵20 부침가루10 깻잎5
matsalyangpajeon: 어묵20 양파10 부침가루10
kkotgeeomukguk: 무30 꽃게20 어묵20 대파4
saueokeurauteu: 양배추40
cheonggyeongchaesaeusalbokeum: 얼갈이배추25 새우20 소스10
donggeurangttaengjorim: 돼지앞다리40 양념5
gongjubambap: 쌀80
beurokolribeoseotmuchim: 브로콜리35 느타리버섯20
eonyangsiktteokgalbijeon: 돼지앞다리40
chogyotang: 닭고기70 도라지35 느타리버섯20 미나리6
daksalgulsoseubokeum: 닭고기70 얼갈이배추25 파프리카12 소스10
bukeodubujjigae: 두부35 무30 북어15 대파4
chikeorikongnamulpachaemuchim: 콩나물30 상추20 양념5 대파4
paengibeoseotbokeum: 느타리버섯20 팽이버섯15 부추8 당근6
gamjajjageulideopbap: 쌀80 돼지앞다리40 감자40
yachaesaelreodeurol: 상추20 오이15 밀가루10 당근6
dalkomppeuttikeurungji: 빵40 버터6
chamkkaebap: 쌀80 깨1
dwaejibabekyugui: 돼지앞다리40 소스10
kacheusaendeu: 빵45
chyureoseugwaja: 과자25
meowiipmuchim: 산나물30 양념5
altteokseuteikeu: 떡볶이떡30
donyukbabekyusoseujorim: 돼지앞다리40 소스10
pyogodeulgireumgui: 느타리버섯20 표고버섯10
beurokolriojingeomuchim: 브로콜리35 오징어35 고추장5
oksususuyeomcha: 차3
chokokeurimpai: 빵45 생크림10 초콜릿8
gimchibokeumbapgeuratang: 쌀80 완제품김치30 치즈12
chijeuppang: 빵45 치즈12
okkonomiondeochikin: 닭고기70 소스10 드레싱8
daeguremontangsu: 오렌지90 흰살생선60 소스10
pyeonyuksoseujorim: 소스10 양념5
beoljipgoguma: 고구마45 식용유5
mandarin: 귤80
galbimatdwaejigui: 돼지앞다리40 양념5
maekomgamjabokeum: 감자40 양념5 고춧가루1
daksalnaengchae: 닭고기70 오이15 파프리카12 소스10
yeoneoguideopbap: 쌀80 연어35 쪽파10 소스10 양념5
chaesoyujacheongmuchim: 무30 오이15 파프리카12
paengibeoseotjangajji: 느타리버섯20 팽이버섯15 양념5
junghwamyeon: 국수60
yukjeupsoryongpo: 만두50
apdarisalsogeumgui: 돼지앞다리70
mandugyeranbap: 쌀80 만두60 달걀20
ueongchaekkulgangjeong: 우엉30
chokotteok: 찹쌀25 초콜릿8 떡20
myeolchimakeunguk: 두부35 무30 잔멸치8 대파4
soegogiueongbap: 쌀80 우엉30 소고기25
maneulorisogeumgui: 오리고기65 마늘4
memiljangguk: 국수60 메밀면50 무30 쪽파10 조미김2
nokdusamgyejuk: 쌀75
gamtteok: 찹쌀25 단감20 떡20
beoseotgangjeong: 느타리버섯20 양념5
besamelbajilpoteito: 감자40 소스10
yachaemodeumkkaebap: 쌀80 느타리버섯20 애호박15 당근6 깨1
beoteogalrikchikinbong: 닭고기70 소스10 버터6 식용유5 마늘4
hwanggeumalkacheu: 돼지앞다리40 메추리알15 밀가루10 식용유5
nachyotakochikin: 닭고기70 과자15 식용유5
jukkumidonyukduruchigi: 주꾸미45 돼지앞다리40 양념5
dakyangnyeomjorim: 닭고기70 고추장5 양념5
hwangtaechaegochujangbokeum: 황태포10 고추장5 양념5
biennakeopbap: 쌀80 소시지30 달걀20
kwasasakkonpap: 과자20
jwichipobokeum: 양념5
makeunyukgaejang: 고춧가루1
mapagajibokeum: 가지40 소고기25 양념5
tongmaneulgui: 마늘20
ssalkkaseu: 쌀75 밀가루10 식용유5
seukeureombeulegeu: 달걀20
remonseumudi: 주스150 아이스크림20
jjajangdubu: 두부35 짜장가루10 소스10
chitoseuchikin: 닭고기70 치즈12 식용유5
neutarideulkkaemuchim: 느타리버섯20 들깨4
beulraeksyawochikin: 닭고기70 소스10 양념5
imsilposyeonchijeu: 치즈20
beikeonalgamjagui: 감자40 베이컨12
patkalguksu: 국수60 팥10
modeumsaengjeori: 상추20 양파10 부추8 양념5 고춧가루1
meowideulkkaetang: 산나물30 새우20 들깨4
sasaeknamul: 시금치35 도라지35 콩나물30 산나물30 삶은나물25
dalgonanurungjichip: 쌀25
yangbaechugimgarumuchim: 양배추20 양념5 조미김2
beulraekpepeochikin: 닭고기70 소스10 식용유5 양념5
aehobakkkotmatsalbokeum: 어묵20 애호박15
paeseuchyuri: 빵35 버터6
bulgogichaomen: 소고기25 숙주25 양배추20
tongdwaejibabekyugui: 돼지목살80 소스10
danggo: 떡45 소스8
kkobukchip: 과자20
bulgogichibato: 빵45 소고기25 치즈12
sujeuyubingsu: 우유80 콩15 팥10
neobianijeon: 돼지앞다리45 달걀10 부침가루5
sosejiba: 소시지30
chokorolppang: 빵45 조개살15 초콜릿8
nyokki: 뇨끼50 생크림10 소스10
beulraekchikin: 닭고기70 식용유5 양념5
cheongchamoejangajji: 양념5
meowibokeum: 산나물35 들깨4 식용유3
nakgalsaejeongol: 낙지25 새우20
kkanpunggaji: 가지40 소스10 식용유5
yeolmumulnaengmyeon: 메밀면50 열무50 완제품김치30
tonggyeranppang: 빵45 달걀20
bulgogikwesadilra: 소고기25 치즈12 밀가루10
gimchidakmaeuntang: 닭고기70 감자40 완제품김치30 배추25 대파4
heonibeoteogamjachip: 과자20
aepeulcherijuseu: 주스180
maneuljimuchim: 고추장5 양념5 마늘4
geurikmomo: 복숭아100 떠먹는요거트40
uyuanggeumbol: 빵40
uyusikppang: 빵45
tomatopenne: 파스타면45 토마토20 소스10
namdomulgalbi: 돼지갈비95 콩나물30
haeparinaengchaemuchim: 어묵20 오이15 소스10
syokolrakkaechalbeon: 빵40 초콜릿8
asakiyangpamuchim: 양파10 풋고추5 된장5 양념5
chamnamulchikeorigeotjeoli: 산나물30 상추20 양념5 고춧가루1
sogogijanchiguksu: 국수60 소고기25 애호박15 잔멸치8 조미김2
memilmyeon: 메밀면60
pijahaeswibeuraun: 토마토20 옥수수캔12 치즈12 소스10
eomuktwigim: 어묵20 식용유5
onigiri: 쌀80
dwaejiba: 아이스크림70 과자5
haemuljjamppongbokeummyeon: 오징어35 양배추20 새우20 양념5
eolgalijangnamul: 산나물30 얼갈이배추25 배추25 된장5
sarimyeon: 라면사리60
geonppangtwigim: 과자30 식용유5
insampumeunbakute: 돼지갈비95 느타리버섯20 마늘4
aehobakmatsaljeon: 어묵20 애호박15 부침가루10
keuruasangpai: 빵35 버터6
hamchogulbi: 굴25
soegogimaeunmuguk: 콩나물30 무30 소고기25 대파4 고춧가루1
subakgwailhwachae: 수박150 우유80 파인애플15
haemulmuguk: 오징어35 무30 새우20 조개살15
maekomdeungppyeogui: 돼지갈비95 돼지앞다리40 양념5
umukongguk: 무30 콩15
gammalraengijangajji: 고추장5
oksusukonchijeubokeum: 옥수수캔12 치즈12
aepeulsoreube: 아이스크림70
samosa: 감자30 밀가루20 식용유5
ureongsalchomuchim: 조개살15 오이15 양파10 미나리6 고추장5
orihaemgui: 오리고기65 햄20
nokcharatte: 우유180
maneulkeurimbol: 빵45 생크림10 마늘3
gimgarukkaebap: 쌀80 조미김2 깨1
kkaetipmumalraengimuchim: 무30 깻잎5 양념5 고춧가루1
gyerandangmyeonjeon: 달걀20 당면12 부침가루10 부추8
kkotmatsalsaradappang: 빵45 양배추20 어묵20 드레싱8
bananapai: 빵35 바나나15 버터6
garaetteok: 떡60
hanujangteoguk: 콩나물30 무30 소고기25 삶은나물25 대파4
sacheonsikjajangdakgalbi: 닭고기70 떡볶이떡30 양배추20 짜장가루10 양념5
tandurinan: 닭고기70 치즈12
yeongeunchamkkaemuchim: 연근40 무30 소스10 깨1
paeseuchyurikeurimsogeumppang: 빵45 생크림10 버터6
geonsamnamulbokeum: 산나물30
daegesotbap: 쌀80 쪽파10
usamgyeopyachaejjim: 소고기25 숙주25 배추25 느타리버섯20 팽이버섯15
jejusikgosariyukgaejang: 돼지앞다리40 삶은나물25 밀가루10
buchuoiseutikmuchim: 오이15 부추8 양념5 고춧가루1
jinmimayomuchim: 무30 진미채15 드레싱8 고추장5
chijeugamjadokkaebibangmangi: 감자40 치즈12 식용유5 깨1
swirimpeuhatchikinpija: 닭고기70 새우20
maekomdonyukgogumajorim: 고구마45 돼지앞다리40 양념5
dalkomchikin: 닭고기70 소스10 식용유5
hanipkkaseu: 돼지앞다리50 밀가루10 식용유5
soegogijanggukjuk: 쌀50 소고기25 표고버섯10
chungmugimbapseteu: 쌀75 조미김2 오징어25 무20 양념5
dubujijim: 두부35 양념5
ueongbap: 쌀80 우엉30
mechurialeomukboki: 메추리알30 떡볶이떡30 어묵20 양념5
painaepeulmunaengchae: 무30 파인애플15 소스10
algamjajjim: 감자40
aehobakmakeunguk: 새우20 애호박15 양파10
deulkkaemudasimatang: 무30 대파4 들깨4 다시마2
hateuyeondubu: 두부35
juksunchaebokeum: 쌀75 느타리버섯20 표고버섯10 피망8
biteumuchojeoli: 무30
bongchubibimdeopbap: 쌀80 닭고기70 감자40 당면12 양념5
berijuseu: 주스180
hansikgeotjeoli: 배추25 양파10 부추8 양념5 고춧가루1
bananakeurimkeurokansyu: 빵30 생크림12 바나나10
chikinkkochiba: 닭고기70 식용유5
galrikheoniminibeuredeu: 빵45 버터6 마늘4
nemonansalgupai: 빵35 버터6 복숭아10
bulgogiraiseu: 쌀80 소고기25 양파10 당근6 양념5
soegogibuchuguk: 무30 소고기25 부추8
soegogiyachaeguk: 무30 소고기25 배추25 당근6 대파4
geurinbitaminmuchim: 양념5 고춧가루1
moksal: 돼지목살80
manggososeusaelreodeu: 상추20 망고20 오이15 방울토마토12 소스10
mukeunjisataejorim: 돼지앞다리40 완제품김치30 양념5
donpokchapdeopbap: 쌀80 돼지앞다리40 소스10
seopsanjeokyachaetteokjjim: 떡볶이떡30 소고기25 느타리버섯20 표고버섯10 당근6 양념5
gajieomukbokeum: 가지40 어묵20 양념5
monggolriandeopbap: 쌀80 소고기30 대파4 소스10
mapadubutomatodeopbap: 쌀80 두부35 소고기25 토마토20 소스10
dubugimchijorim: 두부35 완제품김치30 배추25 양념5
sunsalkkaetipchikin: 닭고기70 식용유5 깻잎5
tiramisyumuseukeikeu: 케이크45
kongematsaltwigim: 어묵20 옥수수캔12 식용유5
yogeoteupainpuding: 떠먹는요거트80 파인애플20
cheolpandakgalbisogeumgui: 닭고기70
yubumuchaemakeunguk: 무30 유부8 대파4
ssamkkaetip: 깻잎10
imjatang: 닭고기60 깨5 표고버섯5 오이5
orenjijogak: 오렌지90
syokolrakeureipeukeik: 케이크45 초콜릿8
sujeyoajeong: 아이스크림70 딸기12 과자5
guundanhobak: 단호박50
bunjjasaelreodeu: 쌀75 국수60 돼지앞다리40 상추20 오이15 소스10 당근6
maeswipoteito: 감자40
urissalhureikeuchikin: 쌀75 닭고기70 과자15 식용유5
sagwayogeoteusaelreodeu: 사과25 떠먹는요거트20
eomukgamjamaeunjorim: 감자40 어묵20 양념5 고춧가루1
galriksoseugamjagui: 감자40 소스10 마늘4
chilrisaeutangsu: 새우20 소스10 식용유5
agwijiriguk: 흰살생선60 콩나물30 무30 미나리6
saeubao: 빵40 새우30 식용유5
yachaegamabokko: 어묵20
chyureoseumattang: 고구마45
dasimamuchaemakeunguk: 무30 쪽파10 다시마2
salsahusilrisaelreodeu: 토마토20 옥수수캔12
minidonkkaseusaelreodeu: 양배추20 방울토마토12 소스10
maesilganjangkkaetip: 깻잎5 양념5
siraegidoenjangjjim: 삶은나물25 된장5 양념5
tteokissokeomukgui: 떡볶이떡30 어묵20
yangnyeomsamgyeopsalbokeum: 돼지삼겹살65 양파10 고추장5 양념5
jeyukchaesobokeum: 돼지앞다리40 양배추20 당근6 고추장5 깻잎5 양념5
kkokkonurungjitang: 쌀75 닭고기70 부추8
hwanggetang: 무30 애호박15
baeksundaetteokbokeum: 순대50 떡볶이떡30 양배추20 당면12 고추장5 들깨4
chamnamulmukmuchim: 묵60 산나물30 양념5
yachaesamgyeopsalderiyakkimuchim: 돼지삼겹살65 무30 양배추20 양파10 소스10
heonigalrikjeongaengisalgui: 흰살생선60 소스10 마늘4
somyeonguk: 국수60 잔멸치8
algamjabeoteojorim: 감자40 버터6 양념5
mujeolim: 무30
saesongiganjangjorim: 새송이버섯25 느타리버섯20 양념5
kkareubobuldakudong: 우동면130 닭고기70 생크림10 소스10
galrikkeurimchijeubageteubol: 치즈12 생크림10
sujebigyeranjjamppongguk: 오징어35 달걀20 양파10
chikindendeo: 닭고기70 식용유5
konpeulreikeusaelreodeu: 상추20 과자15 방울토마토12 드레싱8
kongbulgui: 돼지앞다리40 콩나물30 콩15 고추장5 양념5
miniseuteuroberipai: 빵30 딸기12
maekomkongnamuldangmyeonmuchim: 콩나물30 당면12 양념5 고춧가루1
sirieologokchekseu: 과자30
dubuhobakjjigae: 두부35 애호박15 양파10 대파4
kkaetmuk: 깻잎10 양념5
kongnamuldwaejigogibokeum: 돼지앞다리40 콩나물30 양념5 고춧가루1
selpeuchamchimayogimssam: 참치캔25 드레싱8 조미김2
sunsaldeungppyeotang: 돼지갈비95 감자40 삶은나물25
donyukgimchijorim: 돼지앞다리40 완제품김치30 배추25
eotteokhaemkkochi: 떡볶이떡30 햄20
monseuteohuraideuojingeo: 오징어35 식용유5
beurokolrikeuraemimuchim: 브로콜리35 무30 어묵20 드레싱8
sutbulhyanggalbibulgogi: 소고기25 양념5
galrikmayosaeu: 새우20 소스10 식용유5 마늘4
gesaltang: 어묵20 느타리버섯20 팽이버섯15
gochuyangpamuchim: 양파10 풋고추5 된장5 양념5
tomatotangmyeon: 국수60 얼갈이배추25 토마토20
haemulmatjuk: 쌀75 오징어35 새우20 부추8 당근6
meorigogigukbap: 쌀75 부추8
dubugochujangbokeum: 두부35 고추장5 양념5
chikinbaken: 닭고기70 베이컨12 생크림10 소스10 식용유5
yeolmuyangnyeommuchim: 열무50 양념5 고춧가루1
minichokobageteu: 빵45 초콜릿8
silchaebokeum: 오징어35 진미채15 양념5
urimiluyuweipeo: 과자25
naengkongguksu: 국수60 콩15
jangttokttoki: 소고기40 양념5 견과2
geonkeuraenberi: 견과15
sosijikkochi: 소시지30
meksikantongsalsaeutako: 상추20 토마토20 새우20 밀가루10 소스10
simkungjjimdakboki: 닭고기70 떡볶이떡30 당면12 양념5
butgakeudong: 우동면130 양념5
yogureuteujjujjuba: 요구르트80
gamjamattang: 감자40
kongnamuljuk: 쌀75 콩나물30 소고기25
goraebapsirieol: 과자30
gimchidoria: 쌀80 완제품김치30 치즈12 소스10
pepeoronichiabata: 빵45 치즈12
tomatogeotjeoli: 토마토20 양파10 부추8 양념5 고춧가루1
bireumdoenjangmuchim: 산나물30 된장5
junghwajeyukbokeummyeon: 돼지앞다리40 얼갈이배추25 양파10 소스10
beurokolriyachaebokeum: 브로콜리35 양송이버섯15 파프리카12 당근6
egeumoningppangsaendeuwichi: 빵45 상추20
dwaejideungppyeogimchijorim: 돼지갈비95 완제품김치30 배추25
eomukudonggukmul: 어묵35 유부5 대파4
geonsaeuaehobaknamul: 산나물30 새우20 애호박15
aeneutaribalsamikmuchim: 무30 느타리버섯20 소스10
gwakamolri: 참다래50 토마토15 양파5
yeonbukeogangjeong: 북어15 양념5
saeusalcheonggyeongchaenamul: 산나물30 얼갈이배추25 새우20
goreugonjolra: 피자80 치즈10
gajidonyukbokeum: 돼지앞다리40 가지40 양념5
minichokoring: 초콜릿8 과자10
neopjeokbulgogigui: 소고기25
sansuyubap: 쌀80
gajamisunsalyuringi: 흰살생선60 상추20 소스10 식용유5 풋고추5 양념5
heobeusosijigeurinsaelreodeu: 소시지30 방울토마토12
oridoenjangbulgogi: 오리고기65 된장5 양념5
majeudong: 우동면130 소고기25 부추8 조미김2
gwanjatwigim: 가리비45 식용유5
amondeuttangkongjorim: 땅콩5 양념5 견과4
sutbuldakjorim: 닭고기70 양념5
gimchinaengguksu: 국수60 완제품김치30 조미김2
rajoyuk: 돼지앞다리40 얼갈이배추25 소스10 식용유5 풋고추5
eomuksosijibokeum: 소시지30 어묵20 양념5
sosijipaeseuchyurisaendeu: 빵45 소시지30 상추20
kodarimusiraegijjim: 명태45 무30 삶은나물25 양념5
yubutguk: 느타리버섯20 팽이버섯15 쪽파10 유부8
chijeugamjapumeunsaeu: 감자40 새우20 치즈12 식용유5
ttangkongbeoteobeurokolrimuchim: 브로콜리35 무30 소스10 버터6 땅콩5
baengeopoyangnyeomgui: 진미채15 양념5
jjolboki: 떡볶이떡30 어묵20 양념5
reoseukeu: 빵45
biennagamjachaebokeum: 감자40 소시지30
gulrimmandujorim: 만두60 굴25 양념5
wanjabuchim: 소고기25 부침가루10
chapssalkonggimbugak: 찹쌀25 콩15 식용유5 조미김2
raiseuchip: 과자15
saeusalmujorim: 무30 새우20 양념5
gimchinalchialdeopbap: 쌀80 완제품김치30 조미김2
kkwarigochumatsalbokeum: 어묵20 꽈리고추10
gugukon: 아이스크림70 옥수수캔12 초콜릿8 땅콩5
hanipsogeumgui: 돼지앞다리40
donchaejjajangbokeum: 돼지앞다리40 양파10 짜장가루10 소스10 피망8
makeundongtaejjigae: 명태45 두부35 무30
haemuljjajangbokeumudong: 우동면130 오징어35 새우20 짜장가루10 소스10
cheonggukjangdubujjigae: 두부35 애호박15 콩15
syuseuteuring: 감자40 식용유5
donburideopbap: 쌀80 돼지앞다리40 양파10 양념5
geonparaebap: 쌀80
jwiposilchaemuchim: 진미채15 쥐포15 고추장5 양념5
ojingeodorajisaengchae: 오징어35 도라지35 양념5 고춧가루1
kongnamulyangnyeomeomuk: 콩나물30 어묵20 양념5
ojingeomaeunguk: 오징어35 애호박15 양파10 대파4
angbeoteobokhodu: 빵40 팥10 버터6
haempokchapbokeum: 햄20 파인애플15 양파10 소스10 피망8
bokeumgimchiminijjinppang: 빵45 완제품김치30
yogeoteumatpuding: 떠먹는요거트20
moksalduruchigi: 돼지목살60 양배추20 양념5 대파4
heonibeoteokonrip: 옥수수캔12 버터6
imsilgogumachijeurol: 고구마45 치즈12 식용유5
dasimachohoe: 다시마20 고추장5
keurimchijeuchapssaldoneocheu: 찹쌀25 치즈12 생크림10
hanugopchanggogijeongol: 곱창45 소고기25 배추25 느타리버섯20 당면12
jogisunsaltwigim: 식용유5
maneuljjongjorim: 풋고추5 양념5
noryangjinkeopbap: 쌀80 완제품김치30 햄20 조미김2
eomukgyeranjeon: 달걀20 어묵20 부침가루10
gimchimemiljeonbyeonggui: 메밀면50 완제품김치30
guunyakbam: 견과25
chikinbap: 쌀80 닭고기70 양념5
chikeoripainmuchim: 상추20 파인애플15 양념5
kkotmatsalmechurialbeombeok: 감자40 메추리알30 어묵20 드레싱8
algamjakkochitwigim: 감자40 식용유5
ilsikkareseutyu: 감자40 당근6 카레가루6
urissaldanpatdoneot: 쌀75 팥10
chamnamulbap: 쌀80 산나물30
putgochuyeolmumulgimchi: 열무50 완제품김치30 무30 풋고추5
jatgimgarumuchim: 견과4 조미김2 깨1
galbiyangnyeomdwaejigogigui: 돼지앞다리40 양념5
yeongeunchapssalgui: 연근40 찹쌀25
kkotsaeuamondeubokeum: 새우20 양념5 견과4
bomdongdeulkkaejangguk: 배추25 된장5 들깨4
haemuldubuguk: 오징어35 두부35 새우20 조개살15
kkansyodubu: 두부35 소스10 식용유5
basaktonggochutwigim: 식용유5 풋고추5
rajeuberideniswi: 빵45
matmechurial: 메추리알40 양념5
galtteokgaltteokgui: 돼지앞다리40 떡볶이떡30
siraegigalbijjim: 돼지갈비90 삶은나물25 양념5
halrapinyochijeuchikin: 닭고기70 치즈12 식용유5
chikeoriorenjimuchim: 오렌지90 상추20 양념5
beulraekolribeudalgyalchaesosaelre: 상추20 토마토20
guunnan: 밀가루40
meoseutadeuyachaemuchim: 무30 양배추20 오이15 파프리카12 소스10
keuraemikongnamulmuchim: 콩나물30 어묵20
samgyeopsalgimchibokeumdeopbap: 쌀80 돼지삼겹살65 완제품김치30
tongdakdarisalgui: 닭고기100 양념5
kkotmatsalmayomuchim: 무30 어묵20 오이15 드레싱8
gogumabachike: 케이크45 고구마45 치즈12
salsapusilri: 파스타면45 토마토20 소스10
saeuseutik: 새우20 식용유5
sukjudubumuchim: 두부35 숙주25
jogakjamong: 오렌지90
maneulppanggui: 빵45 버터6 마늘4
ganjajangraiseu: 쌀80 돼지앞다리25 양파15 짜장가루10
eorinipchaesosaengchae: 상추20 양념5 고춧가루1
sanjeokjorim: 소고기25 양념5
chikintangsu: 닭고기70 소스10 식용유5
saeukkochigui: 새우20
haeparimuchim: 해초30 오이15 배10 양념5
hodugangjeong: 양념5 견과4
raundeuhaeswibeuraun: 감자60 식용유5
soegogibeoseotbap: 쌀80 소고기25 느타리버섯20 표고버섯10
mechurialkechapbokeum: 메추리알40 소스10
sunsalgogalbi: 고등어60 양념5
musilpasaengchae: 무30 양념5 고춧가루1
konggogigochujangbokeum: 콩15 양파10 고추장5 깻잎5 양념5
soegogijjajangudong: 우동면130 소고기25 양파10 짜장가루10 소스10
mujangguk: 무30
eonyangsikbandalseuteikeu: 소고기25
makeunjejugogiguksu: 국수60 돼지앞다리40 쪽파10
dakjajangbokeum: 닭고기70 감자40 양파10 짜장가루10 소스10
chokoaiseukeurimwapeul: 빵40 아이스크림50
konchijeumaneulbaketeubol: 옥수수캔12 치즈12 소스10 마늘4
chikeorijeokchaemuchim: 양배추20 상추20 양념5
chamnamulmaesilcheonggeotjeoli: 산나물30 양념5 고춧가루1
sujemanggobananasweikeu: 우유150 망고15 바나나20
sujeeonieonsogeumppangdogeu: 빵45 소시지30 양파10 소스10
sirieolyachaesaelreodeu: 상추20 과자15 드레싱8
donyukmaeunjjigae: 돼지앞다리40 감자40 두부35 양파10
sigeumchiaeneutarimuchim: 시금치35 느타리버섯20
jjeuranwingtwigim: 닭고기70 식용유5 깨1
junghwapungdwaejigogideopbap: 쌀80 돼지앞다리40 얼갈이배추25 느타리버섯20 소스10
ramyeonjjigae: 라면사리60 두부35 완제품김치30 햄20
biteuyangsangchuyujasaelreodeu: 상추20 드레싱8
tomatomuchim: 토마토20 양념5
chueokuisosijippang: 빵45 소시지30
jeongaengisalobeungui: 흰살생선60 양념5
eonyangsikbulgogibokeum: 소고기25 느타리버섯20 양파10
yeongeunchaemuchim: 연근40 양념5
simkunghaemdalgyalgui: 햄25 달걀30
galrikchikin: 닭고기70 소스10 버터6 식용유5 마늘4
oikkakttukgimchi: 완제품김치30 오이15 양념5 고춧가루1
byeongarikongmuhwagwajorim: 콩15 양념5
mubaechudeulkkaeguk: 무30 배추25 대파4 들깨4
dakeuchokomakadamia: 초콜릿8 견과8
konggarubuchuguk: 부추20 콩10
buchupaguk: 부추8 대파4
muksangchugeotjeoli: 묵60 상추20 양념5 고춧가루1
myeolchigimgaruseokeumbap: 쌀80 잔멸치8 조미김2
sujesosijigimchibokeum: 소시지30 완제품김치30
samgyenokdujuk: 찹쌀45 닭고기30 녹두20
gochujangdalgyalboki: 떡볶이떡30 달걀30 고추장5 양념5
dalgyaljeon: 달걀50 쪽파5 당근6
sunsalkarehuraideu: 닭고기70 카레가루6 밀가루10 식용유5
orihunjebuchusaelreodeu: 오리고기65 양파10 드레싱8 부추8
maeundeunggalbitang: 돼지갈비95 감자40 대파4
dubuguiyangnyeomjangjorim: 두부35 양념5
heonibeoteobageteubol: 빵45 버터6
romeinyujacheongmuchim: 무30 상추20 양념5
mayosamchigui: 삼치75 소스10 드레싱8
maekomyangnyeomsundubu: 두부35 양념5
raimremoneideu: 주스180
saengsaeumuuguk: 무30 새우20 대파4
chijeutteokgalbimali: 돼지앞다리40 치즈12
mukeunjitteokgalbisotbap: 쌀80 돼지앞다리40 완제품김치30
mandukacheu: 만두60 밀가루10 식용유5
beikeondalgyalbap: 쌀80 달걀20 베이컨12
jyukinipaseuta: 파스타면45 애호박15
tongansimkkochi: 돼지앞다리60 식용유5
moksalssamjangjjigae: 돼지목살60 두부35 애호박15
minihatdogeubeon: 빵45 소시지30
jjimguk: 콩나물30 삶은나물25 조개살15 들깨4 쌀10
sosijitteokmali: 소시지30 떡볶이떡30 햄20 베이컨12
yujamuchaemuchim: 무30
gimchidwaejigogijjigae: 돼지앞다리40 두부35 완제품김치30 대파4
seutikpai: 빵25 버터6
jjajangbulgogideopbap: 쌀80 소고기25 짜장가루10 소스10
sukjucheonggyeongchaebokeum: 얼갈이배추25 숙주25 소스10
pokripbolyachaebokeum: 양파10 소스10 피망8
dubugimchijjim: 두부35 완제품김치30
yangbaechumayomuchim: 무30 양배추20 옥수수캔12 드레싱8
chamnamuldeulgireumgeotjeoli: 산나물30 양념5
sunsalagwitangsu: 흰살생선60 소스10 식용유5
chikeoribuchunamul: 산나물30 상추20 부추8 양념5
beurokolridalgyalmuchim: 브로콜리35 무30 드레싱8
doldoltteokmali: 떡볶이떡30
rukkolramuchim: 무30
keureonchisaeubol: 새우30 밀가루10 식용유5
dakgogidangmyeonguk: 닭고기70 당면12 대파4
poteitogodeungeogui: 고등어60 감자40 치즈12
kkuldanhobakjjim: 단호박50
maradakboki: 닭고기70 떡볶이떡30 얼갈이배추25 양념5
oibuchujeoli: 오이15 부추8 양념5
dureuptwigim: 산나물30 식용유5
yeongeuntwigimjorim: 연근40 식용유5 양념5
eolgalisaengchae: 얼갈이배추25 배추25 양념5 고춧가루1
hwangdogwailmuchim: 황도캔30 무30 귤30 사과25 떠먹는요거트20
hwangdoseulraiseu: 황도캔60
makeunikeoriseutyu: 닭고기40 토마토20 카레가루6 생크림10
yeolmujeotgalmuchim: 열무50 고춧가루1
gimgarussukgatmuchim: 산나물30 양념5 조미김2
pijamattteokbokeum: 소시지30 떡볶이떡30 토마토20 치즈12 소스10 피망8
gimgarunokdumukmuchim: 묵60 조미김2
donggeurangttaengdanghobaktwigim: 돼지앞다리30 단호박30 식용유5
albamchajobap: 쌀75 잡곡10 견과10
dububeurokolribokeum: 브로콜리35 두부35 양념5
hanubeoseotsyabeusyabeu: 얼갈이배추25 소고기25 배추25 느타리버섯20
chadolsukjudeopbap: 쌀80 소고기25 숙주25
gulsoseuhaemulbokeum: 오징어35 얼갈이배추25 새우20 조개살15 소스10
yeolmudeulkkaemuchim: 열무50 들깨4
cheongparaejipgematsaltwigim: 어묵20 식용유5
samgyeopsalsoseudeopbap: 쌀80 돼지삼겹살65 양파10 소스10
gyeranpijajeon: 달걀20 햄20 치즈12 부침가루10 피망8
deungppyeobabekyusutbulgui: 돼지갈비95 소스10
bulnakjjigae: 두부35 소고기25 낙지25 느타리버섯20
sukjunamulnaengchae: 산나물30 숙주25 어묵20 오이15 소스10
tongsalkkotdwaejirol: 돼지앞다리40
ssukgatdoenjangnamul: 산나물30 된장5
boksungaratte: 우유150 복숭아20
siraegidakjorim: 닭고기70 삶은나물25 된장5 양념5
samsaekbiennakontteokgangjeong: 소시지30 떡볶이떡30 옥수수캔12 양념5
yangpagochujangbokeum: 양파10 고추장5 양념5
dolnamuldalraemuchim: 산나물30 양념5 고춧가루1
agujiri: 흰살생선60 콩나물30 무30 미나리6
buldakkeurimudong: 우동면130 닭고기70 생크림10 소스10
dalgogideriyakkigui: 흰살생선60 소스10
golpagimmuchim: 양념5 조미김2
gulhaejangguk: 두부35 콩나물30 굴25 부추8
gaetnamulmuchim: 산나물30 된장5 양념5
marasutbulori: 오리고기65 양념5
dakansimjangjorim: 닭고기70 양념5
chijeutteokguiyeonyu: 떡볶이떡30 치즈12
beurokolrijukkumisukhoe: 주꾸미45 브로콜리35
daegusalmudubuguk: 흰살생선60 두부35 무30
neutarikkaetipbokeum: 느타리버섯20 깻잎5
honghwachapssalbap: 찹쌀40 쌀40
bitaminyujamuchim: 상추35 양념5
mechurialbeurokolrisaelreodeu: 브로콜리35 메추리알30 드레싱8
tongsamgyeopsalchaesogui: 돼지삼겹살65 느타리버섯20 애호박15 파프리카12
dakhunjesukjubuchubokeum: 닭고기70 숙주25 부추8
saeusalgwanjagalrikbeoteogui: 가리비45 새우20 버터6 마늘4
injinssukssalbap: 쌀80 산나물5
gyeongwaryugimmuchim: 양념5 견과4 조미김2
guseulchijeutwigimbol: 치즈12 식용유5
sutbulkonggogigui: 콩15 양념5
painaepeulgui: 파인애플15
kodarisalbulgogiyangnyeomgui: 명태45 소고기25 양념5
sukjumatsalsukchae: 숙주25 어묵20 부추8
godeungeoyangnyeomtwigim: 고등어60 식용유5 양념5
eomukchaegochujangjorim: 어묵20 고추장5 양념5
agwisalgaraage: 흰살생선60 식용유5
dububeoseotgangjeong: 두부35 느타리버섯20 식용유5 양념5
gammalraengisagwasaelreodeu: 사과25 상추20 드레싱8
danhobaktarakmukmuchim: 우유80 묵60 단호박50 소스10
eolgaliyeolmumulgimchi: 열무50 완제품김치30 얼갈이배추25 풋고추5
gogijjamppongbap: 쌀80 돼지앞다리40 배추25 느타리버섯20 표고버섯10
beoljipyangnyeommatguipachae: 돼지앞다리40 양념5 대파4
soegogiyeongeunjorim: 연근40 소고기25 양념5
chijeupongdangchikin: 닭고기70 치즈12 소스10 식용유5
geonojingeosilchaemuchim: 오징어35 진미채15 고추장5
sogogichaepyogobokeum: 느타리버섯20 표고버섯10 양념5
gonyakssalbap: 쌀80 곤약30
jjamppongmandutguk: 만두60 오징어35 애호박15 양파10
yukhaegongkkochi: 소고기25 닭고기25 새우20 양념5
eohyangchikin: 닭고기70 소스10 식용유5
putmaneuljangajji: 양념5 마늘4
julgikongpapeurikabokeum: 산나물30 파프리카12 마늘3 식용유3
modeumsaengyachae: 상추20 오이15 당근6 풋고추5
eonieonkeurimppangdogeu: 빵45 소시지30 생크림10
hobakdaljeon: 애호박35 달걀10 부침가루5
haemulbokeumudongmyeon: 우동면130 오징어35 새우20 소스10
eomukjjigae: 무30 어묵20 대파4
sogogisiraegiguk: 소고기25 삶은나물25 된장5 대파4
dakdubanjangjorim: 닭고기70 소스10
ssambaechudeulkkaechomuchim: 배추25 양념5 들깨4
dolnamulorenjimuchim: 오렌지90 산나물30 양념5
dalgyalyachaebokeum: 달걀20 양배추20 피망8 당근6
minihwaiteusyu: 빵20 생크림10 초콜릿8
megigangjeong: 흰살생선60 양념5 식용유5
rokeoljaemsaendeumoningrol: 딸기12 생크림10
bejiseuteikeugui: 콩25 당근6 양파10
kongnamuljajakmulgalbi: 돼지갈비95 콩나물30
danbaechudoenjangjorim: 배추25 된장5
tomatobeulruberichijeusaelreodeu: 토마토20 방울토마토12 치즈12 블루베리10
cheongyanggochutwigim: 풋고추5 식용유5
asakijangmuchim: 풋고추5 된장5
gyeranomulret: 달걀60
yeongeungeomeunkkaesoseumuchim: 연근40 무30 소스10 깨1
konrangichikin: 닭고기70 과자10 식용유5
samsaekcheongpomuksaelreodeu: 묵60 드레싱8 양념5
sogogigajisotbap: 쌀80 가지30 소고기25 양념5
nyuyokgukbap: 쌀60 소고기30 대파4
sunsalkodaritwigim: 명태45 식용유5
beurwiselpeurai: 감자40 소스10 드레싱8 식용유5
siraegikodarijorim: 명태45 삶은나물25 양념5
rojeongsimiboki: 감자40 소스10
seutikgamjagogumamattang: 고구마45 감자40
jokbalyachaebokeum: 족발80 양파10 피망8 양념5
gimchichijeugogijijim: 완제품김치30 소고기25 치즈12
gondeurebeoseotbap: 쌀80 산나물30 삶은나물25 느타리버섯20
aiseusaengmanggokkochi: 망고60
saeuyeondubutang: 두부35 새우20 쪽파10
jjagyechimyeon: 라면사리60 치즈12 달걀50 짜장가루10
kaperatte: 우유180
chikinpinggeo: 닭고기70 밀가루10 식용유5
kooseulro: 양배추20 옥수수캔12 드레싱8 당근6
gamjagui: 감자40
dolnamulbuchusaengchae: 산나물30 부추8 양념5 고춧가루1
dureupmuchim: 산나물30 고추장5
jwichipochaeamondeubokeum: 쥐포15 견과5 양념5
haemulyachaebokeum: 오징어35 새우20 양파10 피망8 당근6
bangultomatobeikeonbokeum: 방울토마토12 베이컨12
dubuguksubokeum: 국수60 두부35 소스10 양념5
matdongsandubutangsu: 두부35 소스10 식용유5 땅콩5
dalgogigangjeong: 흰살생선60 양념5 식용유5
ojingeoringsaelreodeu: 오징어35 상추20 방울토마토12 식용유5
dakgogiyangnyeomjjim: 닭고기70 감자40 당근6 양념5
dakgaseumsalpapeurikagyeojanaengch: 닭고기70 파프리카12 소스10
jjamppongsujebibokeum: 밀가루40 오징어20 양배추20 양념5
gematsaljeon: 어묵20
eomukchaeminarimuchim: 어묵20 미나리6 양념5
dakdarisaltteokgui: 닭고기70 떡볶이떡30 양념5
dakansimtwigim: 닭고기70 식용유5
eomukkongnamulmuchim: 콩나물30 어묵20 양념5 고춧가루1
aeneutaribeoseotguk: 두부35 느타리버섯20 대파4
sujepijasikppang: 빵45 토마토20 햄20 옥수수캔12 치즈12 소스10
dolnamulgyeojanaengchae: 산나물30 배25 어묵20 소스10
beikeonmaneuljjongbokeum: 베이컨12 풋고추5
mideodeokkongnamuljjim: 콩나물50 조개살15 미나리6 양념5
mulojingeoguk: 오징어35 무30 대파4
gyeongwaryuyangsangchusaelreodeu: 상추20 드레싱8 견과4
gimchioriroseugui: 오리고기65 완제품김치30
sunsalkarebolraktwigim: 흰살생선60 카레가루6 식용유5
mokibeoseothureucheunaengchae: 귤30 느타리버섯20 파인애플15 오이15 표고버섯10 소스10
sujehwangdoremoneideu: 주스150 황도캔20
naengijeon: 부침가루10
eolkeungeonsaeumuguk: 무30 새우20 대파4
chamnamulmugeotjeoli: 산나물30 무30 양념5 고춧가루1
abokado: 참다래60 버터6
kuaenkeusyu: 빵30 생크림10 과자3
sukjubeoseotguk: 숙주25 느타리버섯20 쪽파10
konpeulreikeuchikin: 닭고기70 과자15 식용유5
agwiguichaebokeum: 흰살생선60 고추장5 양념5
yeolmusunmuchim: 열무50 양념5 고춧가루1
beurokolrisaeumuchim: 브로콜리35 새우20
ssukjeon: 부침가루20 산나물15 식용유5
cheongpomukgimbokeum: 묵60 조미김2
jjimdakyachaebokeum: 닭고기70 감자40 당면12 당근6 양념5
cheonggyeongchaejangajji: 얼갈이배추25 양념5
dakgalbigulsoseubokeum: 닭고기70 떡볶이떡30 양배추20 소스10
beikeonnamuljeon: 산나물30 베이컨12 부침가루10
orijeongol: 오리고기65 느타리버섯20 부추8 들깨4
dorajigochujangbokeum: 도라지35 고추장5 양념5
agwisunsalmakeunguk: 흰살생선60 무30
dubudameundonjeonyajeon: 돼지앞다리40 두부35
dotorisujebideulkkaetang: 밀가루30 묵20 느타리버섯20 들깨4
bangulojingeojorim: 오징어35 양념5
eolgalimulgimchi: 완제품김치30 무30 얼갈이배추25 배추25 쪽파10
samchikeoteulret: 삼치75 밀가루10 식용유5
sujemanggosweikeu: 우유150 망고20
orientalkongnamulmuchim: 콩나물30 드레싱8 양념5 깨1
agwimaeunguk: 흰살생선60 콩나물30 미나리6
nunkkotchijeubeikeongamjajeon: 감자40 베이컨12 치즈12 부침가루10
gogumachaejeon: 고구마45 부침가루10
ssambaechumulgimchi: 완제품김치30 무30 배추25
meipeulpai: 빵35 버터6
sogogieolgalijangguk: 소고기25 얼갈이배추25 된장5 대파4
uiseongmaneulhaemkacheu: 햄20 밀가루10 식용유5 마늘4
sundububuldakyangnyeomjjim: 닭고기70 두부35 양념5
seupaemgimchibokeumdeopbap: 쌀80 완제품김치30 햄20
jeonggeulgwailhwachae: 참다래80 포도50 파인애플15
aiseupeonchiba: 아이스크림70
gimchisamgyeopsotbap: 쌀80 돼지삼겹살65 완제품김치30
balsamikyachaegui: 가지40 애호박15 파프리카12 소스10
yeongeunchipyangsangchusaelreodeu: 연근40 상추20 드레싱8 깨1
pyeongyangnaengmyeon: 메밀면50 소고기15 달걀25 무10
ganjangdwaejibulgogideopbap: 쌀80 돼지앞다리40 양념5
basakkwinkacheu: 돼지앞다리60 밀가루10 식용유5
bukgyeongsikoribabekyu: 오리고기65
orenjichilrichikin: 오렌지90 닭고기70 소스10 식용유5
deungppyeodangmyeonjjim: 돼지갈비95 감자40 당면12 양념5
dungjitteokssam: 떡40
chwinamulgeotjeoli: 산나물30 양념5 고춧가루1
modeumtteokgangjeong: 떡볶이떡30 양념5
ppyeoeopneundakbal: 닭고기70 양념5
chamsorajuk: 쌀50 조개살20 당근6
beulruberisweikeu: 우유150 블루베리15
mapamechurialbokeum: 메추리알40 돼지앞다리20 소스10
deungsimkkotsalchapseuteikeu: 소고기40 파프리카12 양파10 소스10
singimchigimgarujanchiguksu: 국수60 완제품김치30 잔멸치8 조미김2
pokeuhuraideukkochi: 돼지앞다리40 식용유5
hanusogogiguk: 콩나물30 무30 소고기25 대파4
kongnamulsangchumuchim: 콩나물30 상추20 양념5 고춧가루1
seuteikeutteokmali: 떡볶이떡30 소고기25 양념5
yangsongigulsoseubokeum: 양송이버섯15 소스10
yeoneosaelreodeu: 연어35 상추20 양파10
ssamchujeon: 상추25 부침가루15 식용유5
sosijigyeranbap: 쌀80 소시지30 달걀20
yeomtonggui: 닭고기60 양념3
gasseuopaengiguk: 느타리버섯20 팽이버섯15 쪽파10 유부8
peseuchyurisosejippang: 빵45 소시지30
chikeoribaemuchim: 배25 상추20 양념5
albaegimuchim: 알배추40 배추25 양념5 고춧가루1
sobulgogisamgakbap: 쌀75 소고기25
garaetteokgulsoseubokeum: 떡볶이떡30 양파10 소스10 피망8
agwisalhuraideu: 흰살생선60 식용유5
chijeudeumppukgyeranboki: 떡볶이떡30 달걀20 치즈12 양념5
rolkacheu: 돼지앞다리40 식용유5
sotteokkechapbokeum: 소시지30 떡볶이떡30 소스10
ojingeochaesochomuchim: 오징어35 오이15 양파10 미나리6 고추장5
paengimatsaljeon: 어묵20 느타리버섯20 팽이버섯15 부침가루10
urissalgogumabol: 쌀20 고구마30 식용유5
gungjungtteokgalbibolchijeugeurata: 돼지앞다리40 치즈12
ssukgatudonggukmul: 우동면130 산나물30 유부8
kaokamudeopbap: 쌀80 돼지앞다리45 얼갈이배추15 달걀15 양념5
janmyeolchibap: 쌀80 잔멸치8
hanutang: 무30 소고기25 대파4
yeolmujanchiguksu: 국수60 열무50 완제품김치30 잔멸치8
donyukchijeutteokbokeum: 돼지앞다리40 떡볶이떡30 치즈12 양념5
sujemaneulchikin: 닭고기70 소스10 식용유5 마늘4
ttalgitanghuru: 딸기60
eolkeunsundubu: 두부35 조개살15 대파4
yadeuldakbulgogi: 닭고기70 양념5
beurokolriyachaesaelreodeu: 브로콜리35 상추20 방울토마토12 옥수수캔12
gajibeoseotobeungui: 가지40 느타리버섯20
nurungjichapssalbap: 쌀80 찹쌀25
mukmalraengiyachaemuchim: 묵60 오이15 양파10 양념5
aseuparageoseu: 브로콜리40
dubugyeranjijim: 두부35 달걀20
jikobasikchikinjorim: 닭고기70 떡볶이떡30 양념5
beurokolribeoseotchomuchim: 브로콜리35 느타리버섯20 고추장5
gimchieomukguksu: 국수60 완제품김치30 어묵20 조미김2
marabulgogibunmojasari: 소고기25 당면12 양념5
memilipnamul: 산나물35 양념3
obeunkkaseu: 돼지앞다리60 밀가루10
dwaejiganjangbulbaek: 돼지앞다리40 양념5
insamjeonboksamgyeguk: 닭고기70 조개살15
chikeoriyachaemuchim: 양배추20 상추20 당근6 양념5
sangchudoenjangsoseumuchim: 무30 상추20 소스10 된장5
tomatobeuruseugeta: 빵30 토마토20
chipilringkacheu: 돼지앞다리60 치즈12 밀가루10 식용유5
dwaejigimchigui: 돼지앞다리40 완제품김치30
juksunmuchim: 산나물35 양념5
gorokebulgogisaendeuwichi: 빵45 소고기25 양배추20
geontotoidoenjangmuchim: 해초25 오이15 된장5 양념5
keuraeptwigim: 꽃게40 밀가루10 식용유5
aehobakmiljeon: 애호박15 밀가루10 부침가루10
aiseukakaosyu: 빵30 생크림10 초콜릿8
dakgogigulsoseubokeum: 닭고기70 느타리버섯20 소스10 피망8
buldakchijeutteokbokeum: 닭고기70 떡볶이떡30 치즈12 양념5
ugeojidwaejigogijorim: 돼지앞다리40 삶은나물25 배추25 된장5 양념5
kkodeuldanmujikkaetipmuchim: 단무지12 깻잎5 고춧가루1
dakmubulgogi: 닭고기70 무30 양념5
sutbulpokeudeopbap: 쌀80 돼지앞다리40 소스10 양념5
gwailtareuteu: 빵30 딸기12 참다래10 생크림10
yuringichibarou: 돼지앞다리40 찹쌀25 소스10 식용유5 풋고추5 양념5
peolboki: 떡볶이떡30 양념5
jjolbaengimuchim: 양배추20 오이15 양념5
eomukudongjjigae: 우동면100 어묵30 대파4
kkaenamulbokeum: 산나물30 깻잎5 깨1
gamjappyeodagwitang: 돼지갈비90 감자40 삶은나물25
chokochipseolgi: 떡볶이떡30 초콜릿8
sujebigimchiguk: 완제품김치30 조미김2
chaesojjinppang: 빵45 양배추10 당근5
jjeurankokkokchikin: 닭고기70 식용유5
mukbap: 쌀60 묵60 완제품김치20 조미김1
sorasalyachaemuchim: 조개살15 오이15 미나리6 고추장5
deunggalbisiraegijorim: 돼지갈비95 삶은나물25 된장5 양념5
mapadubugogideopbap: 쌀80 두부35 소고기25
gajichijeugui: 가지40 토마토20 치즈12 소스10
chaesokkaemuchim: 시금치35 양배추20 소스10 당근6 깨1
ueongchaetwigim: 우엉30 식용유5
konbeoteo: 옥수수캔12 버터6
soegogitteokbokeum: 떡볶이떡30 소고기25 양념5
dalgyaldangmyeonbuchim: 당면12 달걀40 부침가루5
chikeoripachaemuchim: 상추20 양념5 대파4 고춧가루1
gimgarusigeumchimuchim: 시금치35 조미김2
tongdeulkkaeoimuchim: 오이15 양념5 들깨4
nokduchaejeon: 숙주25 완제품김치20 녹두20 부침가루10
milpoeyunabe: 소고기30 배추35 깻잎5
dwaejigogigamjabokeum: 돼지앞다리40 감자40 고추장5 양념5
putgochuojingeoguk: 오징어35 무30 풋고추5
kkaetipsundubumuchim: 두부35 깻잎5
guundakgwachaesomuchim: 닭고기70 상추20 양파10
mucheongsiraegitguk: 무30 삶은나물25 된장5 대파4
mucheongsiraegijjim: 삶은나물40 된장5 양념5
dolnamulgeotjeoli: 산나물30 양념5 고춧가루1
banilrasyu: 빵30 생크림12
dubuchikin: 닭고기70 두부35 식용유5
gajisoegogideopbap: 쌀80 가지40 소고기25 양념5
dakgogigimchijorim: 닭고기70 완제품김치30 배추25
kkakdukmuchojeoli: 무30
geomjeongkkaechikin: 닭고기70 식용유5 깨1
eomukchaemiltteokbokeum: 떡볶이떡30 어묵20 양념5
deriyakkiyeoneodeopbap: 쌀80 연어35 소스10
pijamoningppang: 빵40 치즈12 햄10 토마토소스10
yangbaechussukssam: 양배추20
yangnyeompapkonchikin: 닭고기70 양념8 식용유5
beikeonbeurokolrinyokki: 뇨끼50 브로콜리35 베이컨12 생크림10 소스10
budaehaemgimchibokeum: 소시지30 완제품김치30 햄20
wolnamssam: 새우20 오이15 파프리카12 당근6
gyeojachaesomuchim: 양배추20 상추20 오이15 소스10 당근6
cheongyangpungganjangdakjorim: 닭고기70 풋고추5 양념5
kaljipdaebakmulgalbi: 돼지갈비95 콩나물30
beurokolrigamjachaebokeum: 감자40 브로콜리35
dakgaseumsalchogyeguksu: 국수60 닭고기40 오이15 배10
keildoenjangmuchim: 상추20 된장5
moksalyachaebokeum: 돼지목살60 양파10 피망8 당근6 양념5
bibimmiyeokguksu: 국수60 양념5 마른미역2
aeneutarisilpachomuchim: 느타리버섯20 양념5
naengmomilmyeon: 메밀면50 무30 쪽파10 조미김2
geurinpapayasaengchae: 당근6 양념5
cheongyanggochueomukmuchim: 어묵20 풋고추5 양념5
dubusaeuchaesobokeum: 두부35 새우20 양파10 소스10 피망8
mujangajjibokeum: 무30
jeonwonsiksutbulgui: 돼지앞다리40 양념5
seumokeuhaemyachaejeon: 햄20 부침가루10 부추8 당근6
cheonggyeongchaedubutang: 두부35 얼갈이배추25 느타리버섯20
hobakbaechujjigae: 두부35 배추25 애호박15 된장5
gungjungtteokjjim: 떡볶이떡40 소고기25 표고버섯10 당근6 양념5
orihunjeeonieonsaelreodeu: 오리고기65 상추20 양파10 소스10
tongoksusutendeo: 닭고기60 옥수수캔12 식용유5
chipolreswirimpeukacheu: 새우45 밀가루10 식용유5 소스10
kongbijitang: 삶은콩비지60 돼지앞다리30 완제품김치30
wapeulsaendeu: 빵40 딸기12 생크림10
dubumakeunjangguk: 두부35 느타리버섯20 팽이버섯15 쪽파10
nugakeuraekeo: 과자25 우유5
karebutadong: 쌀80 돼지앞다리40 양파10 카레가루6 양념5
oiyujacheongsaelreodeu: 오이15
banmaritongdakgui: 닭고기150
baeknyeonchomukmuchim: 묵60 양념5
tanduridakbokeum: 닭고기70 양파10 피망8 양념5
jinmibaemuchim: 오징어35 배25 고추장5 양념5
bujigaenginamulbap: 쌀80 산나물30
tanduritongdakdarigui: 닭고기70 양념5
yujadanmujinaengchae: 무30 어묵20 오이15 단무지12 소스10
saeujeon: 새우40 달걀10 부침가루5
miniromeinmuchim: 상추20 양념5 고춧가루1
keuraemisukjubokeum: 숙주25 어묵20
rureoupandeopbap: 쌀80 돼지앞다리40 양념5
daemansikgogitwigim: 돼지앞다리50 밀가루10 식용유5
bulnakgopchangbokeum: 곱창45 소고기25 낙지25 양념5
hambageudong: 쌀80 소고기40 달걀50 소스10
ttalgikokopongdangeideu: 주스160 딸기15 젤리10
gamjakeureonchiring: 감자40 식용유5
marakeurimsaeubol: 새우20 생크림10 소스10
geurinyogeoteusaelreodeu: 포도50 떠먹는요거트20 오이15
minisaradappang: 빵45 감자40 오이15
heukdangdanggokkochi: 떡45 소스8
dwaejigogihuraideutwigim: 돼지앞다리40 식용유5
gochunamulmuchim: 산나물30 풋고추5 양념5
saesongideulkkaebokeumtang: 새송이버섯25 느타리버섯20 들깨4
gamjagogumabeombeok: 고구마45 감자40 옥수수캔12
kkokkosoborodeopbap: 쌀80 닭고기30 달걀30 부추5
ojingeotongsalkkochi: 오징어35
gamjabeikeonobeungui: 감자40 베이컨12
kkokkoseuteikeu: 닭고기80 양파10 소스10
hanchiyeongyangbuchusaelreodeu: 오징어35 부추15 드레싱8
dubuhaemkarejorim: 감자40 두부35 햄20 소스10 카레가루6
chamnamuldoenjanggeotjeoli: 산나물30 된장5 양념5
dongraesorajukkumichomuchim: 주꾸미45 조개살15 오이15 고추장5
maneuldakgogitteokgangjeong: 닭고기70 떡볶이떡30 식용유5 양념5 마늘4
yangsongideulkkaetang: 양송이버섯15 부추8 들깨4
moningppangjambongboereu: 빵45 햄20 버터6
danpatsikppangtwigim: 빵40 팥10 식용유5
deungchonsikbeoseotsyabeu: 느타리버섯40 소고기25 미나리6 양념5
doenjangdeopbap: 쌀80 두부35 애호박15 소스10 된장5
yubuyangnyeombap: 쌀80 유부8 양념5
danhobakamondeujorim: 단호박50 양념5 견과4
gammalraengigyeongwaryubokeum: 견과4
chikobachibap: 쌀80 떡볶이떡30 양념5
dakgogihunjemussam: 닭고기70 무30
jikobolrabokeummyeon: 라면사리60 양념5
keurimchijeupeseuchyuri: 빵45 치즈12 생크림10
eomukmaganjangjorim: 어묵20 양념5
ilbonsikchaesojeolim: 무20 오이20 가지20
saesongibeoseotdonyukjangjorim: 돼지앞다리40 새송이버섯25 느타리버섯20 양념5
sundubuhwangtaeguk: 두부35 쪽파10 황태포10
bananayachaesaelreodeu: 바나나30 사과25 상추20 드레싱8
jjamppongsyaomandu: 만두60
kondipingsunsalbabekyu: 닭고기70 치즈12 옥수수캔12 소스5
jejuuyubeoteosaendeu: 과자25 버터6 생크림5
gungjungtteokjorim: 떡볶이떡30 소고기25 느타리버섯20 양념5
bulgogisaendeuwichi: 빵45 소고기25 상추20 치즈12
amondeutwiil: 과자20 견과6
neutariyachaebokeum: 느타리버섯20 양파10 피망8 당근6
modeumhaembokeum: 소시지30 햄20 양파10 피망8
maneuldonyukbulgogi: 돼지앞다리45 양념5 마늘4
yusanseul: 새우20 해초10 표고버섯10 돼지앞다리20 소스10
basakbeibikeuraeptwigim: 꽃게30 식용유5
eomuktteokjorim: 떡볶이떡30 어묵20 양념5
dechinojingeomulhoe: 오징어35 배25 오이15 양념5
hanugamjadalgyalguk: 감자40 소고기25
saeubolgangjeong: 새우20 양념5
bossammumalraengigimchigeotjeoli: 완제품김치30 무30 배추25 양념5
syurekbap: 쌀80 시금치35
yonggwayogeoteusaelreodeu: 포도40 떠먹는요거트30
soegogisukjumuchim: 소고기25 숙주25 미나리6 양념5
gamjayakgochujangbokeum: 감자40 소고기25 고추장5
maekomdonyukchijeuobeungui: 돼지앞다리40 치즈12 양념5
sotteoksotteokjorim: 소시지30 떡볶이떡30 양념5
beulruberitareuteu: 빵30 블루베리12 생크림8
algamjayeotjangjorim: 감자40 양념5
dubusukhoedonyukgimchibokeum: 돼지앞다리40 두부35 완제품김치30
meowichomuchim: 산나물30 고추장5
haejangguk: 콩나물30 삶은나물25 된장5 대파4
moksamgyeopsangchu: 돼지목살70 상추20
dotorijeon: 완제품김치30 부침가루10 부추8
ureongsalgosarideulkkaejjim: 삶은나물25 조개살15 들깨4
ssamchudoenjangmuchim: 상추35 된장5
keijunchikinbeombeok: 닭고기60 감자20 소스10 식용유5
heukdwaejisogeumgui: 돼지앞다리40
jjangttungeotang: 삶은나물25 대파4 들깨4
gesaloinaengchae: 어묵20 오이15 소스10
bihukkaseu: 소고기70 밀가루10 식용유5
tongyeongjangeotangsu: 장어55 소스10 식용유5
agigochujjim: 밀가루10 풋고추5 양념5
eomuktteokhaembokeum: 떡볶이떡30 어묵20 햄20 고추장5 양념5
aeneutarissukgatmuchim: 산나물30 느타리버섯20
beurokolrialgamjagui: 감자40 브로콜리35
saesongibeoseottwigim: 새송이버섯25 느타리버섯20 식용유5
bajilhyangdalgogigui: 흰살생선60 양념3
maekomsataetteokbokeum: 돼지앞다리40 떡볶이떡30 양념5
oksusukongeuratang: 옥수수캔12 치즈12 소스10
beoljipsamgyeopdwaekoba: 돼지삼겹살65 떡볶이떡30 양념5
tongbaechusukchae: 산나물30 배추25 된장5
paengibeoseotyubuudonggukmul: 우동면130 느타리버섯20 팽이버섯15 쪽파10 유부8
heobeugajigui: 가지40
seupaemdubugimchijjim: 두부35 완제품김치30 햄20
gungjungkkaetipyukjeon: 소고기40 깻잎5 달걀10 부침가루5
eomukbeoseotjorim: 어묵20 느타리버섯20 표고버섯10 양념5
beoseotderidakgui: 닭고기70 느타리버섯20 소스10
modumyachaebokeum: 양배추20 느타리버섯20 애호박15 당근6
hwangtaechaetwigim: 황태포10 식용유5
oichamoeyujacheongmuchim: 오이30 참외20 양념5
gwailhwachae: 수박50 참다래20 파인애플15
mulnaengmyeon: 메밀면60 오이10 달걀25 무10
yeolmumulgimchi: 열무40 고춧가루1 풋고추2
uberatte: 우유150 고구마15
nogaksaengchae: 오이45 양념5 고춧가루1
ppappiko: 아이스크림70
gimchichaemuchim: 완제품김치35 깨1
milkeusweikeu: 우유120 아이스크림40
kkalramansiremoneideu: 주스180
konhureikeu: 과자30
oiyogeoteuchamkkaemuchim: 오이40 떠먹는요거트15 깨1
naengudongsaelreodeu: 우동면100 상추15 방울토마토12 드레싱8
dorajijinmimuchim: 도라지30 진미채10 고추장5
muhwagwa: 포도60
urissalkeurimpai: 빵30 생크림10
gajidonyukmoksalbulgogi: 돼지목살50 가지30 양념5
chokossalppeong: 과자15 초콜릿8
subakeideu: 수박40 주스140
tomatosalsasaelreodeu: 토마토40 양파10
daksalyachaebokeum: 닭고기60 양파10 당근6 피망8 양념5
ppoyoasado: 닭고기90 양념5
gochujangboki: 소고기15 고추장10 견과1
mudeulkkaeguk: 무40 들깨4 대파4
eolkeunojingeomuguk: 오징어35 무30 고춧가루1 대파4
ppalmikkare: 빵30 버터6 초콜릿8
dureup: 산나물35
daknalgaetwigim: 닭고기70 밀가루10 식용유5
keurowasangsaendeuwichi: 빵45 햄20 치즈12 상추8
eonieonkeurimsogeumppangdogeu: 빵50 소시지30 생크림8
meipeulpikan: 빵40 견과8 버터6
totbap: 쌀80 해초10
jisamseon: 가지35 감자35 피망15 소스8
ttalgitteok: 찹쌀25 딸기12 떡20
dangmyeonkongnamulmuchim: 당면12 콩나물30 당근5 양념5
tonggalbimatba: 돼지앞다리60 양념5
sujebijjamppongguk: 밀가루20 오징어25 애호박15 고춧가루1
dubutangsu: 두부60 소스10 식용유5 당근5
gapojingeobeurokolri: 오징어40 브로콜리35
subakseumudi: 수박60 주스100
daepaesamgyeopsaldeopbap: 쌀80 돼지삼겹살45 양파10 양념5
ssukojaengitteok: 찹쌀30 팥10 산나물5
sujettalgisweikeu: 우유150 딸기20
gogalbigui: 고등어60 양념5
tikoaiseukeurim: 아이스크림25 초콜릿8
gajigui: 가지50 식용유3
gondeuregamjabap: 쌀75 산나물10 감자20
minigeulreijeudeu: 빵30 식용유3
yangbaechusaengchae: 양배추40 양념5 고춧가루1
hobakgochujangguk: 애호박30 두부20 고추장5 양파10
ojingeosilchaemuchim: 진미채20 고추장5 깨1
rojechijeuongboki: 떡볶이떡50 치즈12 소스10 생크림5
soegogibeoseotsyabeusyabeu: 소고기30 팽이버섯10 표고버섯5 배추25
selpeugangyebap: 쌀80 달걀50 양념5 조미김1
jjujjuba: 아이스크림70
bajilkeurimchyuboki: 떡볶이떡50 생크림15 베이컨8 소스5
chamchisaelreodeu: 참치캔25 양배추20 옥수수캔12 드레싱8
gimgarumuchim: 조미김5 양념3 깨1
udonggomyeongjangguk: 유부8 산나물5 대파4
gamabokkojorim: 어묵40 양념5
kkaetipsaengjeoli: 깻잎15 양파10 양념5 고춧가루1
godeungeokaretwigim: 고등어60 카레가루6 밀가루10 식용유5
yeondubutang: 두부60 팽이버섯10 대파4
dwaejigogigulsoseubokeum: 돼지앞다리45 피망8 양파10 소스10
nanjawanseu: 돼지앞다리45 표고버섯10 얼갈이배추10 소스10
meowidoenjangmuchim: 산나물35 된장5
udongboki: 우동면100 어묵20 양념8
ssuktteok: 떡55 산나물5
saeuring: 새우35 밀가루10 식용유5
gajiyangnyeomgui: 가지50 양념5
ssamchumugeotjeoli: 상추25 무15 양념5 고춧가루1
galrikbeuredeu: 빵45 버터6 마늘3
yeoneosalgangjeong: 연어55 양념8 식용유5
mumakeunguk: 무45 대파4
gochubasasakdonkacheubol: 돼지앞다리45 풋고추3 밀가루10 식용유5
maekmoning: 빵50 달걀50 햄20 치즈12
oiseutikmuchim: 오이45 양파8 양념5 고춧가루1
kiwipuding: 젤리60 참다래15
chamchimayomuchim: 참치캔35 옥수수캔12 드레싱8
yakkiudong: 우동면110 돼지앞다리20 양배추20 소스10
oksusubol: 옥수수캔30 밀가루15 식용유5
gamgyuljelri: 젤리60 귤20
gogisundae: 순대80
yeolmuguksu: 국수60 열무30 달걀25 고춧가루1
okonomiyakkikacheu: 돼지앞다리50 밀가루10 식용유5 소스8
omijagwailhwachae: 수박30 배20 참다래15
yangbaechujinmimuchim: 양배추20 진미채10 고추장5
chokosweikeu: 우유150 초콜릿8
bulnakdeopbap: 쌀80 소고기25 낙지25 양념8
kkaetipsunmyeolchijorim: 깻잎20 잔멸치8 양념5
aeneutarichamkkaesoseumuchim: 느타리버섯40 소스8 깨1
hwanggeumbyeolkacheu: 돼지앞다리45 밀가루10 식용유5
guundaksaelreodeu: 닭고기50 상추25 방울토마토12 드레싱8
paengibeoseotdoenjangguk: 두부20 팽이버섯20 쪽파5 된장5
sigeumchidoenjangguk: 시금치35 된장5
eolgalidoenjangguk: 얼갈이배추35 된장5 대파4
naengidoenjangguk: 산나물25 두부20 된장5
ureongdoenjangguk: 두부35 애호박15 조개살15 된장5 대파4
aehobakdoenjangguk: 두부35 애호박15 된장5 대파4
gamjadoenjangguk: 감자40 양파10 된장5 대파4
mudoenjangguk: 무30 쪽파10 된장5
ssukguk: 산나물25 된장5 들깨4
gimchieomukguk: 완제품김치30 무30 어묵20 대파4
kkochieomukguk: 어묵40 무30 대파4
miyeokdoenjangguk: 두부35 쪽파10 된장5 마른미역2
deulkkaemiyeokguk: 들깨4 마른미역2
saealmiyeokguk: 찹쌀25 마른미역2
joraengitteokmiyeokguk: 떡볶이떡30 마른미역2
jogaemiyeokguk: 조개살15 마른미역2
gimgarubokeumbap: 쌀80 햄15 단무지10 시금치10 당근6 조미김2
saeubokeumbap: 쌀80 새우20 달걀20 당근6 콩5
dalgyalbokeumbap: 쌀80 달걀35 대파4
painaepeulbokeumbap: 쌀80 새우20 파인애플15 파프리카12 카레가루6
bulgogipija: 밀가루40 소고기25 치즈20 양송이버섯10 양파10
gamjahatdogeu: 소시지30 밀가루25 감자25 식용유5
hoeorihatdogeu: 소시지30 밀가루25 식용유5
geulreijeudoneot: 밀가루35 식용유5 버터3
teurikeikeu: 케이크45 생크림10
keuriseumaseukeikeu: 케이크45 딸기12 생크림10
danpatppang: 빵45 팥10 깨1
saengkeurimppang: 빵45 생크림10
cheondoboksunga: 복숭아80
aorisagwa: 사과80
beulruberiyogeoteu: 떠먹는요거트80 블루베리10
ttalgiyogeoteu: 떠먹는요거트80 딸기12
manggoyogeoteu: 떠먹는요거트80 망고15
sirieolyogeoteu: 떠먹는요거트80 과자10 초콜릿3
egeusaendeuwichi: 빵45 달걀50 드레싱8
daemansaendeuwichi: 빵45 햄20 달걀20 생크림5
chikinbeogeo: 빵50 닭고기60 상추10 소스10 식용유5
saeubeogeo: 빵50 새우40 양배추20 소스10 식용유5
gimchiudong: 우동면130 완제품김치30 대파4 조미김2
mulmandu: 만두60
kongnamuljapchae: 콩나물30 당면12 부추8 당근6
eomukjapchae: 어묵20 당면12 양파10 피망8 당근6
saeuhagau: 새우30 밀가루15
gesalbokeumbap: 쌀80 어묵20 달걀20 쪽파5
yububokeumbap: 쌀80 쪽파10 유부8 당근6 양념5
dakkkochitwigim: 닭고기70 식용유5
padakkkochi: 닭고기70 양념5 대파4
gimchiguk: 두부35 완제품김치30 대파4
bukeokongnamulguk: 콩나물30 북어15 풋고추5 대파4
soegogikongnamulguk: 콩나물30 소고기25 대파4
buchudalgyalguk: 달걀25 부추8
sundubudalgyalguk: 두부50 달걀25 쪽파5
dotorimukgimchimuchim: 묵60 완제품김치20 조미김2
beoseotjapchae: 당면15 느타리버섯20 표고버섯10 시금치10 당근6
hansiktteokjapchae: 떡볶이떡40 당면10 소고기15 느타리버섯10 피망8 양념5
karebokeumbap: 쌀80 감자40 햄20 콩15 카레가루6
kongnamulbibimbap: 쌀80 콩나물30 소고기25 양념5 조미김2
jukkumibibimbap: 쌀80 주꾸미45 콩나물30 상추20 조미김2
danbaechudoenjangguk: 배추35 된장5
hobakipdoenjangguk: 산나물25 두부20 감자15 된장5
dalraedoenjangguk: 산나물15 두부30 된장5
mideodeokdoenjangguk: 조개살20 콩나물20 된장5 대파4
gaji-deulkkae-gui: 가지40 들깨4
galbisal-jijim: 소갈비60 양념5 대파4
gamja-donyuk: 돼지앞다리40 감자40 양파10 당근6 양념5
gamja-beoseot: 감자40 느타리버섯20 피망8
heart-egg-ham: 달걀20 햄20
goguma-roll-cutlet: 돼지앞다리45 고구마25 밀가루10 식용유5
godeungeo-twigim: 고등어60 식용유5
gochujang-dak-steak: 닭고기80 고추장5
saeu-avocado-salad: 새우25 상추15 방울토마토12 드레싱5
dakbal-nalchi: 닭고기60 소스10 드레싱8
gukbap-suyuk: 돼지앞다리50
guksu-gomyeong: 애호박15 달걀15 당근6 조미김1
nogari-yachae: 명태15 오이15 양파10 양념5
danhobak-bacon: 단호박50 베이컨12 치즈12
mandu-jeon: 만두60 달걀15
dakbong-bbq-fried: 닭고기70 소스10 식용유5
dakbong-twigim: 닭고기70 식용유5
doraji-twigim: 도라지35 식용유5
dwaeji-bulbaek: 돼지앞다리40 쪽파10 양념5
dubu-stick-teri: 두부35 소스10 식용유5 깨1
ravioli-twigim: 만두60 밀가루10 식용유5
galbi-tteok-bokkeum: 돼지갈비95 떡볶이떡30 양념5 대파4
rose-nudle-tteok: 떡볶이떡60 소시지20 소스10
mu-miyeok-saengchae: 무30 풋고추5 마른미역2
mu-samdongcho: 무30 산나물10 고춧가루1 양념5
fig-garlic: 마늘15 양념5
ojingeo-eomuk-bokkeum: 어묵40 양파10 피망8 양념5
vienna-gangjeong: 소시지30 땅콩5 양념5
sukju-salad: 숙주25 오이15 드레싱8 당근6 깨1
donmagalbi-garnish: 돼지갈비95 애호박15 파프리카12
schnitzel: 돼지앞다리70 밀가루10 식용유5
stick-fish: 흰살생선60 밀가루10 식용유5
sigeumchi-geotjeori: 시금치35 양념5 고춧가루1 깨1
sigeumchi-hodu: 시금치35 견과4
aeneutari-bae: 배25 느타리버섯20 미나리6 풋고추5
yangbaechu-deulkkae: 양배추20 양념5 들깨4
yangbaechu-oi-saengchae: 양배추20 오이15 양념5 고춧가루1
eomuk-dubanjang: 어묵20 양파10 피망8 양념5
eomuk-saesongi: 새송이버섯25 어묵20 쪽파3 양념5
yeongeun-haemul-jeon: 연근20 오징어20 새우15 산나물10 부침가루10
ori-sogeum-ssammu: 오리고기65 무30
ori-suyuk: 오리고기65 밀가루15
jorim-dak: 닭고기70 풋고추5 양념5 마늘4
yubu-chaeso-mari: 오이15 파프리카12 유부8 당근6
ilmipo-ganjang: 진미채20 양념5
ilmipo-mayo: 진미채20 드레싱8 깨1
zigzag-sausage-gamja: 감자40 소시지30
jjapaguri-steak: 라면사리80 소고기40 짜장가루10
sikppang-twigim: 빵45 식용유5
gamja-cheese-steak: 소고기60 감자30 치즈12 소스10
chicken-saeu-cutlet: 닭고기70 새우20 밀가루10 식용유5
chicken-pop-fries: 닭고기70 감자40 식용유5
pasta-myeon: 파스타면60
palbochae: 오징어35 새우20 얼갈이배추20 표고버섯10 소스10
bibim-yachae-mandu: 양배추20 상추20 부침가루10 당근6 양념5
donkotsu-egg: 돼지앞다리40 달걀25 양념5
seoyeo-hyangbyeong: 찹쌀15 감자40 견과4
chwinamul-mu-bap: 쌀80 산나물30 무30
heotjesabap: 쌀80 콩나물20 삶은나물20 시금치20 도라지15 무15
miso-nabe: 두부35 배추25 어묵20 팽이버섯15 된장5
nakji-jjamppong-juk: 쌀50 낙지25 애호박10 양파10
dakgaseum-muguk: 닭고기40 무30 대파4
dwaejiguk: 돼지앞다리40 부추8 대파4
malgeun-kkotge-tang: 꽃게40 무30 대파4
doenjang-guksu: 국수60 소고기25 느타리버섯20 애호박15 된장5
shabu-kalguksu: 국수60 소고기25 배추25 느타리버섯10 미나리5
yeongyang-juk: 쌀50 닭고기20 부추5 당근6
yubu-jjolmyeon-guk: 국수40 유부8 쪽파5
deulkkae-memil-myeon: 메밀면50 느타리버섯20 들깨4
egg-salad-bread: 빵45 달걀35 드레싱8
freeze-fruit: 사과10 바나나10 딸기5 귤5
leaf-pie: 밀가루15 버터6
candy: 과자5
chocochip-pastry: 빵45 초콜릿8
malcha-seolgi: 쌀45 초콜릿8
brulee-butter-sand: 밀가루20 버터10 생크림5
beef-jerky: 돼지앞다리40
ham-sarada: 빵45 양배추20 햄20 치즈12 드레싱8
hwangdo: 황도캔60
mini-ciabatta-burger: 빵45 소고기40 상추10 토마토15 치즈12
apple-lemonade: 사과20 오렌지5
chamnamulsangchugeotjeoli: 산나물30 상추20 양념5 고춧가루1
kokoneotswirimpeu: 새우35 밀가루10 식용유5
baeeideu: 배30
yangnyeomgimchimuchim: 완제품김치35 조미김1
ugeojijangteogukbap: 쌀80 콩나물30 소고기25 삶은나물25 배추25 대파4
keurutong: 빵10 버터2
byeongarikongjorim: 콩15 양념5
oisaeusalyujacheongsaelreodeu: 새우20 오이15 드레싱8
samsaekongtteokiguk: 떡볶이떡50 대파4
dotorimuktang: 묵60 완제품김치30 조미김2
yeolmujangguk: 열무50 두부35 된장5
pyogobeoseotmuguk: 무30 표고버섯15
sogogiwanjaguk: 소고기30 무30
saeusalmiyeokjuk: 쌀50 새우20 마른미역2
dakgalbimayodeopbap: 쌀80 닭고기70 드레싱8 양념5 조미김2
chamkkaemukgimgarumuchim: 묵60 조미김2 깨1
haechosaelreodeu: 해초25 오이15
mapabokeummyeon: 국수60 두부20 돼지앞다리20 소스10
jobangnaksaebokeum: 낙지25 새우20 당면12 양념5 대파4
buchusundaejjim: 순대60 부추8
beikeonsukjumuchim: 숙주25 베이컨12
bananaabokadosaelreodeu: 바나나40 떠먹는요거트20
kkomatteokgalbisaelreodeu: 돼지앞다리40 상추20 방울토마토12 소스10
rongbeikeongui: 베이컨30
kkaetmukyachaemuchim: 깻잎10 오이15 당근6 양념5
dubuheukimjasaelreodeu: 두부35 상추20 드레싱8
byeongeogui: 흰살생선60
guseulgamja: 감자60 버터6
dalbam: 고구마25
kyubeuchijeu: 치즈15
kaseuteragyeongdantteok: 찹쌀35 케이크5
taegeukgikacheu: 돼지앞다리60 밀가루10 식용유5 소스5
paesyeonhureucheu: 오렌지30
aiseukeurimchyureoseu: 밀가루25 아이스크림30 식용유5
kenteokipeuraideudubu: 두부35 식용유5 양념5
chijeuseuteikeu: 소고기60 치즈12 소스10
dwaejigogitwigim: 돼지앞다리40 식용유5
potetodubuseutik: 감자40 두부35 식용유5
alsataeobeungui: 돼지앞다리70
sogoginakjiguk: 소고기25 낙지25 무30 미나리6
donyukjjapageti: 라면사리60 돼지앞다리40 양파10 짜장가루10
tteokkkochigangjeong: 떡볶이떡30 땅콩5 양념5
jeondubusaelreodeu: 두부35 상추20 방울토마토12 드레싱8 양념5
ssalguksuyachaemuchim: 쌀80 국수60 양배추20 오이15 당근6 양념5
dakeokkaesalbulgogi: 닭고기70 양념5 대파4 깨1
maekomhunjeyachaebokeum: 양배추20 피망8 양념5
gunmanduyuringi: 만두60 상추20 소스10 풋고추5 양념5
gatjeolimjangajji: 산나물30 양념5
chamchimayobeombeok: 감자40 참치캔25 오이15 옥수수캔12 드레싱8
haemulbokeummyeon: 오징어35 양배추20 새우20 소스10 양념5
gukbapyongsundaesuyuk: 순대50 돼지앞다리40
daksaltteokjorim: 닭고기70 떡볶이떡30 꽈리고추10 양념5
seukochiegeu: 달걀50 소고기25 식용유5
nalchialgimchichijeubap: 쌀80 완제품김치30 치즈12 조미김2
jogaesalmuguk: 조개살20 무30 쪽파5
pajaeraegi: 대파20 고춧가루1 깨1
konbeuredeu: 빵45 옥수수캔12
nakjisaeusobulgogi: 소고기25 낙지25 새우20 당면12 양파10 양념5
sagwaseokryusaelreodeu: 사과25 상추20 드레싱8
sigeumchichojangmuchim: 시금치35 고추장5 깨1
urissalobeunmilpoeyukacheu: 돼지앞다리70 쌀10 식용유5
geomjeongkkaemukgimgarumuchim: 묵60 양념5 조미김2 깨1
ssukgatsagwamuchim: 산나물30 사과25 양념5
auksujebijangguk: 산나물25 밀가루30 된장5
dalgyalbuchinhaemgui: 햄30 달걀15
bulgopsaedeopbap: 쌀80 곱창45 소고기25 새우20 양념5
daknalgaehatsoseutwigim: 닭고기70 소스10 식용유5
papeurikagyeongwaryussamjangmuchim: 파프리카35 견과4 된장5
eolgalitongkkaemuchim: 얼갈이배추25 배추25 깨1
yujamujeolim: 무30
maekomdakmodeumtteokbokeum: 닭고기70 떡볶이떡30 양념5
geongangyachaejjim: 단호박50 연근40 브로콜리35 느타리버섯20 당근6
dureupjeon: 산나물30 달걀15 부침가루5
dakhangjeongsaldeopbap: 쌀80 닭고기70 양파10 소스10 양념5
yogeoteuttangkongbeoteosagwasaelre: 사과40 떠먹는요거트20 땅콩5
delripamsosijigyeranjeon: 햄35 달걀20
maekommoksaldeopbap: 쌀80 돼지목살60 양념5
kkaetipsundeulkkaemuchim: 깻잎30 들깨4
sukjujeyukbokeum: 돼지앞다리40 숙주25 양념5 대파4
dakyachaegochujangbokeum: 닭고기70 양배추20 당근6 고추장5 양념5
beoseotsoegogisyabeusyabeu: 소고기25 숙주25 느타리버섯20
gongryongalseuteikeu: 소고기50 메추리알30
sujemaneulsikppang: 빵45 버터6 마늘4
gimchichijeuraiseu: 쌀80 완제품김치30 치즈12 조미김2
yeoniptteokgalbisoborodeopbap: 쌀80 돼지앞다리50 달걀20
geurinbinseusaeusalbokeum: 풋고추25 새우20 마늘4
toneidososijippang: 빵45 소시지30 치즈12
maekomdwaejibulgogijorim: 돼지앞다리60 양념5 대파4
sigeumchibokeum: 시금치35 마늘4
dasimadubuguk: 두부35 쪽파10 다시마2
tomatohaiseudeopbap: 쌀80 토마토20 소스10
norangguksumali: 국수60 애호박15 달걀10
aehobaksaesongigui: 새송이버섯25 애호박25
chilrigangjeong: 닭고기60 소스10 식용유5
gungbogyejeong: 닭고기60 땅콩5 풋고추5 대파4 소스10
rojebuldak: 닭고기70 떡볶이떡15 치즈12 소스10
beikeongimchibokeumdeopbap: 쌀80 완제품김치30 베이컨12
bossam-kimchi: 완제품김치30 무15 배5
bossam-mukimchi: 무40 쪽파3 고춧가루1
naengmyeon-mukimchi: 무40 고춧가루1
mukeunji-muchim: 완제품김치35 깨1
tangpyeongchae: 묵60 소고기10 달걀10 숙주15 미나리6
dwaejigukbap: 쌀80 돼지앞다리50 부추8 대파4
seolreongtang: 소고기30 국수15 대파4
yeondubu: 두부80 양념5
peurenchitoseuteu: 빵45 달걀25 우유20
tuumbapaseuta: 파스타면45 새우20 양송이버섯15 쪽파10 생크림10 소스10
gireumtteokboki: 떡볶이떡60 고춧가루1 식용유3
kkakdugibokeumbap: 쌀80 무30 햄20 조미김2
chikinneoget: 닭고기70 밀가루10 식용유5
peseuchyuriseupeu: 빵30 우유40 생크림10
soegogiyachaeseupeu: 감자40 소고기25 양배추20 토마토20 당근6
saengseonkaregui: 흰살생선60 카레가루6
godeungeogui: 고등어70
samchigui: 삼치75
imyeonsugui: 흰살생선70
galchijorim: 흰살생선70 무30 양념5 대파4
kodarijorim: 명태45 무30 꽈리고추10 양념5
gajamijorim: 흰살생선60 무30 쪽파10 양념5
kkongchijorim: 고등어60 무30 양념5 대파4
samchijorim: 삼치75 무30 쪽파10 양념5
oribokeumbap: 쌀80 오리고기45 부추8 당근6
dakgalbibokeumbap: 쌀80 닭고기45 양배추20 깻잎3 양념5
sogogibokeumbap: 쌀80 소고기30 양파10 당근6 쪽파3
moksalpilrapeu: 쌀80 돼지목살60 파프리카12 소스10 버터6 마늘4
gogumachijeudongaseu: 돼지앞다리50 고구마20 치즈12 밀가루10 식용유5
gyeongyangsikdongaseu: 돼지앞다리70 밀가루10 식용유5 소스10
chijeudalgyalmali: 달걀50 치즈10
gimdalgyalmali: 달걀50 조미김1
chijeudakgalbi: 닭고기70 떡볶이떡30 양배추20 치즈12 양념5
miteubolseupageti: 파스타면70 소고기30 토마토소스25
pepeoronipija: 밀가루40 햄20 치즈20 토마토소스10
gogumapija: 밀가루40 고구마30 치즈20
sukjuminarimuchim: 숙주25 미나리6 깨1
oiyangpamuchim: 오이15 양파10 양념5 고춧가루1
dalraeoimuchim: 오이15 양념5 고춧가루1
buchuyangpamuchim: 양파20 부추15 양념5 고춧가루1
danmujibuchumuchim: 단무지25 부추8 고춧가루1 깨1
maneuljjongeomukbokeum: 어묵20 풋고추5 양념5 깨1
ueongeomukbokeum: 우엉30 어묵20 깨1
kkwarigochueomukbokeum: 어묵20 꽈리고추10 양념5
kkwarigochumyeolchibokeum: 꽈리고추10 잔멸치8 양념5
gyeongwaryumyeolchibokeum: 잔멸치8 견과4 깨1
chapssalkongmyeolchibokeum: 찹쌀25 콩15 잔멸치8 식용유5
maneuljjongmyeolchibokeum: 잔멸치8 풋고추5 양념5 깨1
biennamyeolchibokeum: 소시지30 잔멸치8
haemgamjachaebokeum: 감자40 햄20 양파10 당근6
pimanggamjachaebokeum: 감자40 파프리카12 피망8
saesongimechurialjorim: 메추리알30 새송이버섯25 양념5
kkwarigochumechurialjorim: 메추리알30 꽈리고추10 양념5
gamjamechurialjorim: 감자40 메추리알30 양념5
ojingeosilchaebokeum: 진미채20 양념5
hunjeorichaesobokeum: 오리고기65 파프리카12 양파10 부추8
dwaejigalbitteokjjim: 돼지갈비95 떡볶이떡30 당근6 양념5
gochujangsamgyeopsalgui: 돼지삼겹살65 고추장5 양념5
bibimmakguksu: 메밀면60 양배추15 오이15 양념5 조미김2
bibimnaengmyeon: 메밀면60 오이15 달걀25 양념5
yeolmubibimguksu: 국수60 열무30 양념5 깨1
chogyeguksu: 닭고기70 국수60 오이15
chadolbakidoenjangjjigae: 두부35 소고기25 느타리버섯20 애호박15 된장5
gamjasupeu: 감자60 우유40 베이컨5
kokoneotsaeutwigim: 새우35 밀가루10 식용유5
montekeuriseutosaendeuwichi: 빵45 햄20 치즈12 달걀10 식용유5
gundaeria: 빵50 소고기40 양배추20 치즈12 딸기5
gilgeoritoseuteu: 빵45 달걀40 양배추20 햄15 버터6
beulruberikeurimchijeutoseuteu: 빵45 블루베리12 치즈12 생크림10
tandurichikin: 닭고기70 요구르트15 양념5
beulraekalriochikin: 닭고기70 소스10 식용유5 양념5 마늘4
ganjangchikin: 닭고기70 소스10 식용유5 양념5
makeunikeori: 쌀80 닭고기40 토마토20 생크림10 카레가루6
pupatpongkeori: 쌀80 꽃게30 달걀30 카레가루6 식용유5
buchujapchae: 돼지앞다리40 부추20 표고버섯10
haemultang: 오징어35 무30 꽃게20 새우20 콩나물20
jokbalnaengchae: 족발80 오이15 소스10 당근6
syaorongbao: 만두60
wangmandu: 만두90
bokochinisaelreodeu: 상추20 방울토마토12 치즈12
keurokansyu: 밀가루20 달걀15 생크림20
donmahokeukacheu: 돼지앞다리80 밀가루10 식용유5
tomatosaelreodeu: 토마토40 양파10 상추10 드레싱8
heukimjasaelreodeu: 양배추20 상추20 드레싱8
dubudalgyalgui: 두부50 달걀15 부침가루5
bajiraksundubujjigae: 두부80 조개살20 대파4
konsomechikin: 닭고기70 식용유5 양념2
seutikdanmuji: 단무지12
danhobakkare: 쌀80 단호박50 양파10 당근6 카레가루6
seupaemgui: 햄40
tteokgalbitteokjorim: 돼지앞다리50 떡볶이떡30 양파10 소스10
konchijeutteokgalbi: 돼지앞다리40 옥수수캔12 치즈12
pachaebulgogi: 소고기25 양념5 대파4
dakbongjorim: 닭고기70 양념5 깨1
yangnyeomgamjatwigim: 감자40 식용유5 양념5
kongnamulgukbap: 쌀80 콩나물30 대파4 조미김2
gamjadalgyalguk: 감자40 달걀25 대파4
sogogigamjaguk: 감자40 소고기25 대파4
hwangtaegamjaguk: 감자40 쪽파10 황태포10
sukjuoimuchim: 숙주25 오이15 깨1
sukjukeuraemimuchim: 숙주25 어묵20 깨1
oigochumuchim: 풋고추35 된장5 양념5
sangchuoimuchim: 상추20 오이20 양념5 고춧가루1
dorajisagwamuchim: 도라지25 사과15 고추장5
seutelratteokboki: 떡볶이떡60 어묵20 양념5
garaetteokboki: 떡볶이떡80 양념5 대파4
chadoltteokboki: 떡볶이떡60 소고기25 쪽파5
guunjumeokbap: 쌀80 양념5
myeolchijumeokbap: 쌀80 잔멸치8 조미김2 깨1
chamchimayojumeokbap: 쌀80 참치캔20 드레싱5 조미김2
chijeuobeunseupageti: 파스타면45 토마토소스15 치즈12
ppyeohaejangguk: 돼지갈비95 삶은나물25 대파4 들깨4
dakgamjajorim: 닭고기70 감자40 당근6 양념5 대파4
danhobakdwaejigalbijjim: 돼지갈비95 단호박50 양념5
dakgaseumsalsaelreodeu: 닭고기70 상추20 방울토마토12
gimchimandutguk: 만두60 완제품김치30 대파4 조미김2
yubujumeoniguk: 유부15 어묵20 당면5 미나리3
pijadongaseu: 돼지앞다리60 토마토소스15 치즈12 옥수수캔10 식용유5
hwangbokgitang: 떡볶이떡30 어묵20 황태포10 대파4
dwaejigogibassakbulgogi: 돼지앞다리40 쪽파10 깨1
dalgyalsundubujjigae: 두부80 달걀25 대파4
aehobakdubuguk: 두부35 애호박15 쪽파10
ojingeoboltangsu: 오징어35 밀가루10 파프리카10 양파10 소스10 식용유5
sosijipeseuchyuri: 빵45 소시지30
beibikeuraepgangjeong: 꽃게30 식용유5 양념5
keuraepmatsaltwigim: 어묵40 식용유5
uiryeongsikonmemilsoba: 메밀면60 소고기20 시금치10 양배추10
oksusukongui: 옥수수캔60
amondeugeuraenolra: 과자25 견과5
hunjeoripoke: 쌀80 오리고기65 상추20 옥수수캔12 당근6
siraegigodeungeojorim: 고등어60 삶은나물25 된장5 양념5
keureonchitangsueo: 흰살생선60 파인애플15 파프리카12 소스10 식용유5
beurokolrisukchae: 브로콜리35 깨1
cheongpomukbap: 쌀80 묵60 완제품김치30 조미김2
beikeongamjagui: 감자40 베이컨12
deriyakkichibap: 쌀80 닭고기70 소스10
pyeonyukganjangjorim: 돼지앞다리50 양념5
chikinsyunichel: 닭고기70 밀가루10 식용유5
yachaebugak: 연근40 찹쌀25 식용유5 깻잎5 풋고추5 조미김2
tteokgogimalijorim: 떡볶이떡30 돼지앞다리30 양념5
yeondubumakeuntang: 두부35 느타리버섯20 팽이버섯15 쪽파10
tomatobap: 쌀80 토마토40
ssukgatdeulkkaemuchim: 산나물30 들깨4
biennabeurokolribokeum: 브로콜리35 소시지30
kongnamulsamsaekmuchim: 콩나물30 미나리6 당근6
neutaribeoseotkongnamulmuchim: 콩나물30 느타리버섯20
beoseotdwaejibulbaek: 돼지앞다리50 팽이버섯15 표고버섯10 양념5
kkongchigimchijijim: 고등어60 완제품김치30
seumokeuhaembokeum: 햄20 파프리카12 양파10
gimchichamchideopbap: 쌀80 완제품김치30 참치캔25 쪽파10
putgochujjim: 풋고추25 밀가루5 양념5
tomatoyujacheongmuchim: 토마토40
jajangudong: 우동면130 감자40 오이15 짜장가루10 소스10
dongraepajeon: 오징어35 새우20 쪽파10 부침가루10
gimchibokeumdeopbap: 쌀80 돼지앞다리40 완제품김치30
gajijeon: 가지40 달걀15 부침가루5
kkotgemuguk: 무30 꽃게20
golburiguk: 조개살15 배추25 부추8 된장5
beurokolrimatsalchomuchim: 브로콜리35 어묵20
hattainudeul: 국수60 숙주25 새우20 땅콩5 양념5
kkaechalbeon: 빵45 깨1
hongsoyukmaeswideupoteito: 돼지삼겹살65 감자40 얼갈이배추25 소스10 양념5
naengyeondubu: 두부35 오이15 소스10 양념5
yeoneomayodeopbap: 쌀80 연어35 드레싱8 조미김2
palrakpanireu: 쌀80 시금치35 치즈12
sogogimujorim: 무40 소고기30 양념5
modeumkkaseu: 돼지앞다리30 흰살생선30 새우20 밀가루10 식용유5
bukeoyangnyeomgui: 북어15 양념5 깨1
keopegeupai: 빵30 달걀25 우유20
sukjubeoseotbokeum: 숙주25 느타리버섯20 표고버섯10 부추8
saesongibuchusaengchae: 새송이버섯25 느타리버섯20 부추8 양념5 고춧가루1
yangnyeomtteokgui: 떡볶이떡30 양념5 깨1
sasaeksoborogogideopbap: 쌀80 소고기25 달걀25 시금치20 당근6
moksalganjangjorim: 돼지목살60 양념5 마늘4
dakgalbiseuteikeu: 닭고기70 양념5
janmyeolchimuchim: 쪽파10 잔멸치8 양념5 고춧가루1 깨1
samgyeguk: 닭고기50 찹쌀25 대파4
merokkaseu: 흰살생선60 밀가루10 식용유5
rojedakjjim: 닭고기70 감자40 소스10
beibichaesomuchim: 상추20 드레싱8 양념5
donyukkongnamuljjigae: 돼지앞다리40 두부35 콩나물30 대파4
saekomchaesomuchim: 양배추20 오이15 당근6 양념5
tongsalsaeuring: 새우35 밀가루10 식용유5
dakgaejangkalguksu: 닭고기70 국수60 삶은나물25 대파4
seumailgamjagui: 감자40
chijeuhaemgui: 햄30 치즈12
beurokolritongmaneulbokeum: 브로콜리35 마늘4
gamjabolchijeu: 감자40 치즈12 식용유5
ojingeosundaejeon: 순대50 오징어35 당면12 부침가루10
seupaemdalgyalgui: 햄30 달걀15
jjajangtteokbokeum: 떡볶이떡30 양배추20 어묵20 짜장가루10 소스10 대파4
chadolbakikaljebi: 국수40 밀가루20 소고기25 애호박15
dorajiyujanaengchae: 도라지35 배25 오이15 소스10
tomatoabokadosaelreodeu: 토마토40 양파10
okkonomikacheu: 돼지앞다리60 밀가루10 식용유5 소스10
gamabokkomodeumjorim: 어묵20 양파10 피망8 양념5
yangpachaemuchim: 양파35 양념5 고춧가루1
dubaichokochapssaltteok: 찹쌀40 초콜릿8 견과5
kongnamuldwaejigalbibokeum: 돼지갈비95 콩나물30 양념5
mandugangjeongsaelreodeu: 만두60 상추20 식용유5 양념5
sagwagammalraengisaelreodeu: 사과25 상추20
kkareubonaragamjanyokki: 뇨끼50 감자40 베이컨12 생크림10 소스10
kodarisaltteokgangjeong: 명태45 떡볶이떡30 식용유5 땅콩5 양념5
gamjachaesosijibokeum: 감자40 소시지30 피망8
obokjijangajji: 무20 오이15 연근10 양념5
beikeonbeoseotbokeum: 느타리버섯20 양송이버섯15 베이컨12
ssalgangjeong: 쌀20 땅콩3
butadong: 쌀80 돼지삼겹살65 쪽파10 소스10 양념5
hateumatsaljeon: 어묵20 부침가루10
seokeogukbap: 쌀80 순대50 돼지앞다리40 부추8 대파4
seumailurimilpai: 밀가루25 버터6
kkotkarong: 견과5 달걀10 생크림10
tangsugangjeong: 돼지앞다리60 파프리카12 소스10 식용유5
gondeuresogogibap: 쌀80 산나물30 삶은나물25
gadarangeojangguk: 두부35 쪽파10 마른미역2
cheonsachaemayomuchim: 해초25 어묵20 오이15 드레싱8
beoseotnamulbap: 쌀80 느타리버섯20 표고버섯10
sannamultwigim: 산나물30 식용유5
eosurinamulbap: 쌀80 산나물30
haetyangpabokeum: 양파50 양념5
jjajangpaengibeoseot: 팽이버섯35 짜장가루10
beulruberijaemsikppangtwigim: 빵45 블루베리12 식용유5
dalgyaltwigim: 달걀50 밀가루10 식용유5
gyeojanaengchae: 오이25 햄20 달걀10 당근6 소스5
deriyakkidaknalgaetwigim: 닭고기70 소스10 식용유5
dubusogogijorim: 두부50 소고기25 양념5
heukimjaondubu: 두부50 깨3
chamoejangajjimuchim: 오이30 양념5 고춧가루1
gogumachijeurol: 돼지앞다리40 고구마25 치즈12 식용유5
naengsomyeon: 국수60 쪽파10 조미김2
chamoeoichomuchim: 오이15 고추장5
hattainudeulsaelreodeu: 국수50 새우20 숙주15 소스10
maeunojingeomuguk: 오징어35 무30 대파4
yangbaechubuchugyeojamuchim: 양배추20 소스10 부추8
galtteokgui: 돼지앞다리40 떡볶이떡30 소스10
kkottteok: 쌀40
seuwiseuseuteikeu: 소고기60 토마토20 양파10 소스10
gamjaguimuchim: 감자50 쪽파5 양념5 고춧가루1
soegogijorim: 소고기40 꽈리고추10 마늘4 양념5
gyeongjangyuksa: 돼지앞다리40 오이15 소스10 대파4
maekomdalgyalbokgi: 달걀50 쪽파5 양념5
myeongrandubujorim: 두부50 오징어10 쪽파5
chwinamulpyogobap: 쌀80 산나물30 느타리버섯20 표고버섯10
hobakjjigae: 돼지앞다리40 애호박15
dwaejigogitteokgangjeong: 돼지앞다리40 떡볶이떡30 소스10 식용유5
oksusubeoteobokeum: 옥수수캔40 버터6
pusilribiennajorim: 파스타면45 소시지30 소스10
sigeumchigulsoseubokeum: 시금치35 소스10 마늘4
sagwaeideu: 사과25
padakgangjeong: 닭고기70 양념5 대파4
dasimachaemuguk: 무30 다시마2
oisagwasaelreodeu: 사과25 오이15 드레싱8
beikeonchijeupeurai: 감자40 베이컨12 치즈12 소스10 식용유5
monggolrianbipeu: 소고기50 대파10 소스10
haemulnaengchae: 오징어35 새우20 오이15 소스10
yangpapachaegeotjeoli: 양파10 양념5 대파4 고춧가루1
odaritwigim: 오징어35 식용유5
dakchaesojjim: 닭고기70 배추25 느타리버섯20 소스10 당근6 양념5
hanugogiguksu: 국수60 소고기25 쪽파10
boseutonkeurimpai: 케이크45 생크림10 초콜릿8
romeinsaengchae: 상추20 양념5 고춧가루1
remonyangpachomuchim: 양파35 오렌지5
donchaepapeurikabokeum: 돼지앞다리40 파프리카12
donyukkkwarigochugamjajorim: 돼지앞다리40 감자40 꽈리고추10 양념5
jogaetsaljuk: 쌀50 조개살20 부추8 당근6
aehobakdeopbap: 쌀80 돼지앞다리40 애호박15
jjusamdeopbap: 쌀80 돼지삼겹살65 주꾸미45
donyukgajitangsu: 돼지앞다리40 가지40 소스10 식용유5
beoseotdeopbap: 쌀80 얼갈이배추25 느타리버섯20 소스10
daktwigimganjangjorim: 닭고기70 식용유5 풋고추5 양념5 깨1
donyukjajangchaebokeum: 돼지앞다리40 양파15 피망8 짜장가루10
gajisotbap: 쌀80 가지40 소고기25 쪽파10
ssameokneunguihaem: 햄20
andongsikjjorimdak: 닭고기70 풋고추5 양념5
modeumgansik: 과자15 초콜릿8
sogogisyabeutang: 소고기25 배추25 숙주25 느타리버섯20
seumolnan: 밀가루40 버터4
matdongsankkochi: 닭고기40 떡볶이떡30 땅콩5 식용유5
ohyangjokyangnyeombokeum: 족발80 양파10 피망8 양념5
bulgogichijeugamja: 감자40 소고기25 치즈12 소스10 식용유5
saelreodeuudong: 우동면130 상추20 오이15 방울토마토12 양념5
syainmeoseukaeteideu: 포도40
chamchidubuyangnyeomjorim: 두부35 참치캔25 양념5 대파4
chokochippeseuchyuri: 빵45 초콜릿8
beurokolrikkotmatsalbokeum: 브로콜리35 어묵20
chilridakjorim: 닭고기70 파프리카12 양파10 소스10
gamjasaelreodeuppang: 빵45 감자40 오이15 당근6
hateuhaemgui: 햄20
gajidonyukbulgogi: 돼지앞다리40 가지40 양념5
chamgireumgimchibokeumkeopbap: 쌀80 완제품김치30 조미김2 깨1
meksikantakochikin: 닭고기70 토마토20 과자15 소스10 식용유5
seutikoimuchim: 오이15 양념5 고춧가루1
tomatooisagwasaelreodeu: 사과25 토마토20 오이15 드레싱8
aiseumanggochijeu: 망고20 치즈12
saeusalkkanpunggi: 새우20 소스10 식용유5 풋고추5 마늘4
daegumaeunguk: 흰살생선60 무30 콩나물30 고춧가루1
dakgogidaepaguk: 닭고기40 대파10
dakbulgogideopbap: 쌀80 닭고기70 양파10 당근6 양념5
nyuyokhatdogeupija: 밀가루40 소시지30 치즈12
beoseotpimangbokeum: 느타리버섯20 피망15 표고버섯10
kwinamang: 빵45 버터6
ttalgikon: 아이스크림70 딸기5
angbeoteogaraetteok: 떡볶이떡50 팥10 버터6
dakdarisalhunje: 닭고기70
daknalgaebongtwigim: 닭고기70 식용유5
syubainhaksen: 족발80
chapssalmegiganjanggangjeong: 흰살생선60 찹쌀25 쪽파10 소스10 식용유5 양념5 깨1
samipgukhwamuchim: 산나물30 깨1
milkeurolin: 빵45 생크림10
gosarijjim: 삶은나물25 쪽파10 들깨4
beikeonegeumaekmoning: 빵45 달걀25 베이컨12 치즈12
ppuringgamja: 감자40 치즈12
hobakbeikeonbokeum: 애호박40 베이컨12
beikeongamjajorim: 감자40 베이컨12 양념5
bulgogigeotjeoli: 소고기25 상추20 양파10
dakmukeunjijorim: 닭고기70 완제품김치30 양념5
dongtaesaljeon: 명태45 달걀15 부침가루5
dakhunjechaesosaelreodeu: 닭고기70 상추20 파프리카12
baechudeulkkaetang: 배추25 느타리버섯20 들깨4
hunjejoksal: 족발80
daksaljajangbokeum: 닭고기70 감자40 양파10 짜장가루10 소스10
beikeonkkareubonara: 파스타면45 베이컨12 생크림10 소스10
basakbeikeuwingbong: 닭고기70 밀가루10
gogumagamjasaelreodeu: 고구마45 감자40 오이15 드레싱8
yujacheongmusaengchae: 무30
saeuchilrisoseubokeum: 새우35 양파10 피망8 소스10
dubudeulkkaetang: 두부35 느타리버섯20 쪽파10 들깨4
podoyogeoteusaelreodeu: 포도50 떠먹는요거트20
patssuktteok: 떡볶이떡30 팥10
wapeulgamjatwigim: 감자40 식용유5
meowideulkkaemuchim: 산나물30 들깨4
gajijorim: 가지40 쪽파10 양념5 깨1
makeunbuchutguk: 두부35 부추8
seupaemtwigim: 햄40 식용유5
beurokolrichogochujangmuchim: 브로콜리35 무30 고추장5 깨1
gonyakgogibokeum: 돼지앞다리40 곤약30 양념5
modeumhaemjeongol: 두부35 소시지30 배추25 느타리버섯20 햄20
gangdoenjangjjim: 두부35 조개살15 애호박15 풋고추5 된장5
pusilrikecheopjorim: 파스타면45 소시지30 콩15
sukjudonyukbulgogi: 돼지앞다리40 숙주25 쪽파10 양념5
paengibeoseotganjangjorim: 팽이버섯35 쪽파5 양념5
kaljipdwaejigui: 돼지앞다리40
beikeonpimangbokeum: 베이컨12 양파10 피망8
ojingeobeurokolrisaelreodeu: 브로콜리35 오징어35 방울토마토12
homijeon: 애호박15 부침가루10
aeneutaribaechomuchim: 배25 느타리버섯20 고추장5
haemulwanjagangjeong: 오징어20 새우20 소스10 식용유5 깨1
buchudeulkkaeguk: 두부35 부추8 들깨4
chamoeoisaelreodeu: 상추20 오이15
paengibeoseothaemmali: 팽이버섯25 햄20
maneuljangajji: 마늘15 양념5
oriobeungui: 오리고기65
dotorimuksaelreodeu: 묵60 상추20 방울토마토12 드레싱8 양념5
maragamabokkotang: 얼갈이배추25 숙주25 어묵20
beikeonpaengibeoseotmali: 팽이버섯25 베이컨15
kkaetipsunyangpabokeum: 양파10 깻잎5 들깨4
orientalbuchumuchim: 드레싱8 부추8 양념5 고춧가루1 깨1
donyukdanhobakjjim: 단호박50 돼지앞다리40 양념5
donyukseuteikeusoseubokeum: 돼지앞다리40 파프리카12 양파10 소스10
bassakbulgogijeon: 소고기25 부침가루10
saeuwantangmyeon: 국수60 만두40 새우20 얼갈이배추15
muneobol: 낙지25 밀가루10 식용유5
dakganjangbulgogi: 닭고기70 양파10 당근6 양념5 대파4
maneuljjongdwaejigogibokeum: 돼지앞다리40 풋고추5 양념5
donyukcheonggyeongchaebulgogi: 돼지앞다리40 얼갈이배추25 양념5
oreobananasaelreodeu: 바나나40 떠먹는요거트20 과자5
auknamulmuchim: 산나물30 된장5
saeubolyakki: 새우20 소스10 드레싱8 식용유5
chamchikonsaelreodeu: 참치캔25 옥수수캔12 양파10 드레싱8
haemuljjajangnudeulbokeum: 떡볶이떡40 오징어30 새우15 짜장가루10
ojingeoringjorim: 오징어35 쪽파10 양념5
gamjakeoteulrit: 감자60 밀가루10 식용유5
chokoteuwiseuteu: 빵45 초콜릿8
keuraemichaesomuchim: 어묵20 오이15 양파10 당근6
orandagangjeong: 과자20
maeunmuchaeguk: 무50 고춧가루1 대파4
gamabokkoba: 어묵40
oksusumyeonchaesomuchim: 국수40 양배추20 오이15 당근6 양념5
injeolmikeuriseupirol: 과자15 콩3
oiyangsangchusaelreodeu: 상추20 오이15 드레싱8
gajinaengguk: 가지40 쪽파10 풋고추5
manggosoreube: 망고50
chikeorigwailmuchim: 귤30 사과25 배25 상추20
dakdarisalchaesobokeum: 닭고기70 애호박15 파프리카12 양파10
gogumapumeunhambak: 고구마45 소고기25 소스10
roseuteubabikyuwing: 닭고기70 소스10
maeunganjangnaengguksu: 국수60 오이15 풋고추5 양념5
biennachijeugui: 소시지30 치즈12
dakkkochijorim: 닭고기70 양념5 깨1
painaepeulgoldeukiwijuseu: 참다래40 파인애플15
chikeorichomuchim: 상추20 양파10 고추장5
haemguijeon: 햄30 달걀15 부침가루5
monggeulsundubudeulkkaeguk: 두부35 쪽파10 들깨4
rojedakbokeum: 닭고기70 떡볶이떡30 소스10
kkaetipgamjajeon: 감자40 부침가루10 깻잎5
nudeuljjajangtteokbokeum: 떡볶이떡50 양배추20 어묵20 짜장가루10
memildoenjangmuchim: 산나물30 된장5
gochumaneulchikin: 닭고기70 식용유5 풋고추5 마늘4
tandurioribabekyu: 오리고기65
dongaejang: 돼지앞다리40 삶은나물25 숙주25 대파4
oichamchimuchim: 참치캔25 오이15 드레싱8
hotteokgunmandu: 만두60 식용유3
gochujangajjimuchim: 풋고추20 양념5 고춧가루1
myeongyeopchaetwigim: 진미채15 식용유5
junghwajeyukmyeon: 국수60 돼지앞다리40 얼갈이배추15 양념5
bassakdwaejibulgogi: 돼지앞다리60 양념5 대파4
hamheungmulnaengmyeon: 메밀면60 오이10 무10 달걀25
mukmuchim: 묵60 오이15 당근6 양념5
minittalgipai: 빵30 딸기12
papeurikassamjangmuchim: 파프리카35 된장5
haembokeum: 햄30 양파10 피망8
samsaekgyeojachaemuchim: 오이25 어묵15 당근10 소스5
jocheongyugwa: 찹쌀20 식용유3
dongchimiguksu: 국수60 무30 쪽파10
mulojingeojorim: 오징어35 무30 고추장5 양념5 대파4
oimujangajji: 무30 오이15 양념5
galbimatyachaetteokssam: 떡볶이떡30 당근6
bangultomatobajilgui: 방울토마토50
myeongrantotbap: 쌀80 해초25 쪽파10
yangpawasabimuchim: 양파40 쪽파5 양념5
yangpacheongyangchoganjangmuchim: 양파40 풋고추5 양념5
surichwichapssalkeurimtteok: 찹쌀40 생크림10
tiramisyukeurimtteok: 찹쌀40 치즈8 생크림10
gamjayangnyeomjangbap: 쌀80 감자40 양념5
chilrisosejitteokbokeum: 소시지30 떡볶이떡30 소스10 피망8
gochujangdaepaeoribokeum: 오리고기65 양파10 고추장5 깻잎5 양념5
moksalkyubeubabekyujorim: 돼지목살60 파프리카12 소스10
kiwisoseusaelreodeu: 참다래40 상추20 오이15 소스10 드레싱8
sukjugogimuchim: 숙주30 소고기25 쪽파5 양념5
sukjunamulsamsaekmuchim: 숙주40 미나리6 당근6 깨1
hanuyangjitang: 무30 소고기25 대파4
soegogicheongpotang: 묵60 소고기25 느타리버섯20 미나리6
kijogaegwanjabeoteogui: 가리비45 버터6
musukchaenamul: 무50 쪽파5
seokryujuseu: 포도50
eolgalichomuchim: 얼갈이배추50 양념5 고춧가루1 깨1
eolgalissamjangmuchim: 얼갈이배추50 된장5
dongtaepotwigim: 명태45 식용유5
myeongtaekkeopjiltwigim: 명태20 식용유5 양념5 깨1
geurilchikintteokjorim: 닭고기70 떡볶이떡30 소스10 대파4
dubukecheopgangjeong: 두부35 소스10 피망8
dubuheonigangjeong: 두부35 양념5 견과4
gogumamongdolppang: 고구마45 빵45
meksikankeureonchisaeutako: 양배추20 토마토20 새우20 소스10 식용유5
tonggochutwigim: 식용유5 풋고추5
bokeumgimchitopingbap: 쌀80 완제품김치30 소고기25 조미김2
sogogibassakmaekomgui: 소고기50 쪽파5 양념5
sogogideungsimsogeumgui: 소고기60
sogogichapssalgui: 소고기40 찹쌀15 대파4
eomuktteokbokeum: 떡볶이떡30 어묵20 양파10 피망8 양념5
joraengitteokeomukyachaebokeum: 떡볶이떡30 어묵20 양념5
deulkkaebaknamulbokeum: 무40 쪽파5 들깨4
dakgalbicheolpanbokeum: 닭고기70 고구마45 떡볶이떡30 양배추20 고추장5 깻잎5 양념5
bulgogimayodeopbap: 쌀80 소고기25 드레싱8 조미김2
sutbulgogisoborodeopbap: 쌀80 소고기25 쪽파10
asakmupikeul: 무30
podomupikeul: 포도50 무30
halrapinyomupikeul: 무30
samsaekpapeurikassamjangmuchim: 파프리카12 깨1
kolrabisaengchaemuchim: 무40 쪽파5 고춧가루1
kolrabinabakmuchim: 무40 고춧가루1
saeubolchaesosaelreodeu: 상추20 새우20 방울토마토12 드레싱8 식용유5
yangbaechubuchuchomuchim: 양배추20 부추8 양념5
buchuyangbaechuwasabimuchim: 양배추20 부추8 양념5 깨1
hateuyeongeunjeon: 연근40 찹쌀25 부침가루10
ppyeoeopneundakgalbijjim: 닭고기70 고구마45 양배추20 고추장5 양념5
sosijipumeuntteok: 소시지30 떡볶이떡30 양념5
sagwayujasaelreodeu: 사과25 상추20 드레싱8
ojingeochaemayonejeumuchim: 오징어35 드레싱8 깨1
eolkeunyubumuguk: 무30 유부8 대파4
maekomdubumuguk: 두부35 무30 대파4
makeundubumuguk: 두부35 무30 쪽파10
kkansyosaeutangsu: 쌀80 새우20 파인애플15 소스10 피망8 식용유5
sirieolsaeutangsu: 새우20 과자15 소스10 식용유5
maneulyangnyeomdwaejigui: 돼지앞다리40 양념5 마늘4
heukimjabeurokolrimuchim: 브로콜리35 무30 소스10 깨1
dolnamulchojangmuchim: 산나물30 고추장5 깨1
geomeunkkaedubutangsu: 두부35 오이15 소스10 당근6 식용유5 깨1
galrikoksusuchijeuppang: 빵45 옥수수캔12 치즈12
konchijeurolppang: 빵45 옥수수캔12 치즈12
cheongoichaebokeum: 오이40 깨1
maekomoibokeum: 소고기25 오이15 양념5 고춧가루1
dakgogikebap: 쌀80 닭고기70 상추20 토마토20 떠먹는요거트10
bibimdakbap: 쌀80 닭고기50 콩나물20 시금치15 당근6
saengorenjieideu: 오렌지90
pachaechikinchikinmu: 닭고기70 무30 소스10 식용유5 양념5 대파4
maekomsosijieomukbokeum: 소시지30 어묵20 양파10 피망8 양념5
rojesoseudakbokeum: 닭고기70 양파10 소스15
kongdanbaeksutbulgui: 콩15 양념5 대파4
mechurigamjajorim: 감자40 메추리알30 양념5
danbaechudeulkkaemuchim: 배추50 들깨4
dongalbigimchijorim: 돼지갈비95 완제품김치30 대파4
dwaejigogigimchijorim: 돼지앞다리40 완제품김치30
silpaneutarichomuchim: 느타리버섯20 고추장5 깨1
dakgogidangmyeonjjim: 닭고기70 당면12 당근6 양념5 대파4
haemegeukacheu: 햄20 달걀20 식용유5
paengimatsalgyeranjeon: 달걀20 어묵20 느타리버섯20 팽이버섯15 부침가루10
bananageurinsaelreodeu: 바나나30 상추20 떠먹는요거트20 블루베리12 드레싱8
bananahureikeusaelreodeu: 바나나30 떠먹는요거트20 과자15
chijeutteokbiennabokeum: 소시지30 떡볶이떡30 치즈12 양념5
keurimchijeurol: 과자15 치즈8 생크림10
nakjisukhoechomuchim: 낙지25 오이15 양파10 미나리6 고추장5
padakgui: 닭고기70 소스10 대파4
hateugamjakkaseu: 감자40 밀가루10
mechurialjajangbokeum: 메추리알30 양파10 짜장가루10 소스10 피망8
dakgogitangsu: 닭고기70 파인애플15 오이15 소스10 당근6 식용유5
haemkecheopjorim: 햄20 양파10 소스10
hanurattattuijorim: 가지40 소고기25 토마토20 토마토소스15 애호박15 소스10
golbaengisilgonyakchaesomuchim: 곤약30 양배추20 오이15 고추장5 깨1
wangmandujjamppongguk: 만두60 오징어35 양배추20
sobulgogisaendeuwichi: 빵45 소고기25 상추20 토마토20
sukjuwasabinaengchae: 숙주25 어묵20 오이15 소스10
osaekkkottteoksaelreodeu: 떡볶이떡30 상추20 떠먹는요거트20 드레싱8
donyukmodeumbeoseotbokeum: 돼지앞다리40 새송이버섯25 느타리버섯20 표고버섯10 소스10 피망8
sagwaoibammuchim: 사과25 오이15 양념5 고춧가루1
gondeuretotbap: 쌀80 산나물30 삶은나물25 해초25 양념5
kkwarigochusamgyeopsalbokeum: 돼지삼겹살65 꽈리고추10 양념5 마늘4
galrikgogigimchigui: 돼지앞다리40 완제품김치30 마늘4
sobulgogisotbap: 쌀80 소고기25 느타리버섯20 쪽파10 깨1
jijunghaesikmuneobokeum: 낙지25 방울토마토12
seupaemegeumayobap: 쌀80 달걀20 햄20 드레싱8 조미김2
mucheongbokeum: 삶은나물50 깨1
sujesosijirol: 빵45 소시지30
hunjechikingulsoseubokeum: 닭고기70 브로콜리35 파프리카12 소스10
deulkkaeongsimitang: 감자40 느타리버섯20 애호박15 들깨4
meowidaedeulkkaetang: 산나물30 느타리버섯20 들깨4
maesilgochujangjangajji: 풋고추5 고추장5 깨1
agwisalyeotjangjorim: 흰살생선60 양념5 깨1
ppyeogamjaguk: 돼지갈비95 감자40 삶은나물25
keuraemisagwasaelreodeu: 사과25 어묵20 오이15 드레싱8
gimkkaesogeummuchim: 조미김5 쪽파5 양념5 깨1
dwaejigogigochujangbassakgui: 돼지앞다리40 고추장5 양념5
hwangtaechaebeoteogui: 황태포10 버터6
hwangtaegui: 쪽파10 황태포10 양념5 깨1
sutbulguidaktteokbokeum: 닭고기70 떡볶이떡30 양념5
chijeugaraetteokgui: 떡볶이떡30 치즈12
dakgaseumsalchaesobokeum: 닭고기70 브로콜리35 양파10 당근6
gimjabanmyeolchibap: 쌀80 잔멸치8 조미김2 깨1
gamjagangjeong: 감자40 소스10 땅콩5
kkaetipsundeulgireumbokeum: 깻잎40 들깨4
danbaechukkaesogeummuchim: 배추50 깨1
multteokmodeumkkochitang: 떡볶이떡30 무30 어묵20
manggosagoratte: 우유120 망고20
baekgimchimukchaemuchim: 묵60 완제품김치30 조미김2 깨1
moksalguideopbap: 쌀80 돼지목살60 양파10 쪽파10 소스10 양념5
eonyangsikbandalbulgogijeon: 소고기25 쪽파10 부침가루10
keurimsujebi: 밀가루50 느타리버섯20 베이컨12 생크림15
keurimjjamppongsujebi: 밀가루50 오징어35 양배추20 생크림15
sujechikintongsalkkochi: 닭고기70 밀가루10 식용유5
chikinbolkkochi: 닭고기70 양념5 깨1
andongjjimdaktteokbokeum: 닭고기70 떡볶이떡30 당면12 풋고추5 양념5
geundaechojangmuchim: 삶은나물50 고추장5 깨1
mokibeoseotdeulkkaemuchim: 느타리버섯25 표고버섯20 당근6 들깨4
ojingeoyangnyeomgui: 오징어35 양념5
gapojingeokkochigui: 오징어35 소스10 양념5
jokbalyangnyeomsamgyeopsaljorim: 돼지삼겹살75 양념5 마늘4
ssamjangsamgyeopjorim: 돼지삼겹살65 풋고추5 양념5 대파4
nakjicheolpangui: 낙지25 양배추20 양파10 양념5
busandongraepajeon: 새우20 쪽파10 부침가루10
buldakjokbalmuchim: 족발80 닭고기70 오이15 양파10 깻잎5 양념5
dakansimgyeojamuchim: 닭고기70 오이15 소스10 당근6
sunsaldakgalbijorim: 닭고기70 양배추20 당면12 고추장5 양념5
sutbuldwaejigogikkochi: 돼지앞다리40 양념5
yangbaechugulsoseubokeum: 양배추20 소스10
donyukgochujangyachaebokeum: 돼지앞다리40 양배추20 당근6 고추장5 양념5
kongbijiguk: 콩30 돼지앞다리20 완제품김치20
umutkongguk: 오이15 콩15 깨1
onmemilguk: 메밀면60 쪽파5 식용유5 조미김2
beoseottojangjjigae: 두부35 느타리버섯20 애호박15 표고버섯10 된장5
muneochaesochomuchim: 낙지25 오이15 양파10 미나리6 고추장5
yeolmudoenjangsaengchae: 열무50 무30 양파10 된장5 고춧가루1
dalgyalyachaesaelreodeu: 달걀30 상추20 방울토마토12 드레싱8
bulgogigopchangbokeum: 곱창45 소고기25 양배추20 깻잎5 양념5
gulbiyangnyeomgui: 흰살생선60 양념5
keuriseupidongangjeongbol: 돼지앞다리40 밀가루10 소스10 식용유5
dangmyeondalgyaljeon: 달걀25 당면12 쪽파5 부침가루5
dubusukhoegimchibokeum: 두부35 완제품김치30 깨1
haembokeumgimchi: 완제품김치30 햄20 양파10
aepeulmanggoyogeoteusogeumppang: 빵45 떠먹는요거트20 망고20 생크림10
danhobakjjinppang: 단호박50 빵45 팥10
ongsimisujebideulkkaeguk: 감자25 밀가루25 소고기15 들깨4
samchikkanpungsoseugui: 삼치75 소스10 풋고추5 대파4 마늘4
julgisangchubokeum: 상추40 깨1
gimchimalisomyeon: 국수60 완제품김치30 오이10
gusuhannurungjitang: 쌀50
multteokkkochiguk: 떡볶이떡30 어묵20 대파4
oksusumayosaelreodeu: 옥수수캔40 어묵10 오이10 드레싱8
dwaejigogibokeumtang: 돼지앞다리40 감자40 당근6 깻잎5 대파4
sebalnamulsagwageotjeoli: 산나물30 사과25 고춧가루1
danhobakkkulchijeugui: 단호박50 치즈12
babikyuchikinudong: 우동면130 닭고기50 양배추20 소스10
yeoldaegwailkkulmuchim: 파인애플25 망고25 참다래25
dorajichaebokeum: 도라지35 쪽파10 깨1
origogichaesomuchim: 오리고기65 양파10 소스10 부추8
meowidaemuchim: 산나물30 양념5 들깨4
meowidoenjangnamulmuchim: 산나물30 된장5 양념5
sunsalgochuchikin: 닭고기70 소스10 식용유5 풋고추5 양념5
marachikin: 닭고기70 소스10 식용유5 풋고추5 땅콩5 대파4
orientalbuchujeokchaemuchim: 드레싱8 부추8 양념5 깨1
gogumawejigui: 고구마60 버터6
ssamdasimachomuchim: 다시마10
dasimaaekjeotmuchim: 다시마10 쪽파5 고춧가루1 깨1
aehobakjeotguk: 두부35 새우20 애호박15 풋고추5
ojingeochohoe: 오징어35 오이15 미나리6 고추장5
danhobakkkulbeoteogui: 단호박50 버터6
geuraenolradanhobakgui: 단호박50 견과4
ttalgiaiseutteok: 찹쌀30 아이스크림40 딸기8
oiganjangjangajji: 오이15 풋고추5 양념5
kongsoseuyachaesaelreodeu: 상추20 오이15 콩15 파프리카12 소스10
minmulsaeujjigae: 무30 새우20 애호박15 대파4
minimandujeon: 만두60 쪽파10 부침가루10
sacheongwanjasaeugui: 가리비45 새우20 파프리카12 소스10
makeunikeorichikindeopbap: 쌀80 닭고기70 생크림10
dakgogideriyakkideopbap: 쌀80 닭고기70 양파10 쪽파10 소스10 깨1
daksalmayodeopbap: 쌀80 닭고기70 달걀20 소스10 드레싱8 식용유5 양념5
konripbeoteogui: 옥수수캔50 버터6
ppuringkeuloksusugui: 옥수수캔50 치즈8
yeolmudeulgireummuchim: 열무50 깨1
yeolmuchamkkaemuchim: 열무50 소스10 깨1
mojjachedagamjabol: 감자40 치즈12 식용유5
jjondeukgamjabol: 감자40 식용유5
oriyachaemalissam: 오리고기65 오이15 파프리카12
saengchokoseunouchapssaltteok: 찹쌀40 초콜릿8
surichwichokotteok: 찹쌀40 초콜릿8
urissaldubaijjondeukchokotteok: 찹쌀40 생크림5 초콜릿8 견과5
chueokuiyangbaechumuchim: 양배추40 소스10 드레싱8 당근6
yangbaechuilmimuchim: 양배추20 진미채15 양념5 깨1
saekomyangbaechusamsaekmuchim: 양배추20 당근6
holgeureindaksalsaelreodeu: 닭고기70 상추20 드레싱8
dakgoginaengsaelreodeu: 닭고기70 상추20 오이15 방울토마토12 드레싱8 양념5
sujeppanegyeranppang: 빵45 달걀20 치즈12
soborogyeranppang: 빵45 달걀20
jjondeukbeoteotteokgui: 떡볶이떡30 버터6
babekyugalbitteokgui: 떡볶이떡30 양념5 깨1
oibangultomatosaelreodeu: 오이15 방울토마토12 양파10
tomatooichamoesaelreodeu: 토마토20 오이15 드레싱8
maekommechuritteokjorim: 메추리알30 떡볶이떡30 고추장5 양념5
modeumhaemchaesobokeum: 햄20 양파10 피망8
memilyachaemuchim: 메밀면50 양배추20 오이15 당근6 고추장5 양념5
jjondeukhandondeungsimtwigim: 돼지앞다리50 찹쌀20 식용유5
seutikdonkkaseutwigim: 돼지앞다리40 밀가루10 식용유5
moninggochudoenjangmuchim: 풋고추5 된장5 양념5 깨1
sangochumuchim: 풋고추5 양념5 깨1
mugogitguk: 소고기25 무30 대파4
eolkeunsomeorimuuguk: 소고기30 콩나물30 무30 대파4
sagwageuraenolrapineotsaelreodeu: 사과25 상추20 드레싱8 땅콩5
sagwagamsaelreodeu: 단감30 사과25 떠먹는요거트20 드레싱8
sujedonyukseuteikeu: 돼지앞다리70 소스10
kkaesogeumgimchimuchim: 완제품김치30 깨1
jikhwamaneuljoksalgui: 족발80 양념5 마늘4
yonggalichikinbol: 닭고기70 밀가루10 식용유5
jajanggeondububokeum: 두부35 양파10 피망8
dubudubanjangbokeum: 두부35 소고기25 소스10 대파4
chijeutteokyeonyu: 떡볶이떡30 치즈12
geurikyogeoteusaelreodeu: 상추20 떠먹는요거트20 오이15 방울토마토12 견과4
daegesilpaguk: 어묵20 달걀15 대파5
gasseuojjokpajangguk: 쪽파10 식용유5
konkeureoseuteuchikin: 닭고기70 과자15 옥수수캔12 식용유5
chilrisaeubol: 새우20 소스10 식용유5
keuriseupitongsaeubol: 새우20 식용유5
daehachijeubeoteogui: 새우20 치즈12 버터6
maekaenchijeugui: 파스타면40 치즈15 우유20
jjamppongudongguk: 우동면130 오징어35 양배추20 당근6
chijeupoteitoseuteikeu: 돼지앞다리40 소고기25 감자25 치즈12
chedanunkkotchijeuseuteikeu: 돼지앞다리40 소고기25 치즈15
hwangchijeujjondeukppang: 빵45 치즈12
dakbamjjim: 닭고기70 견과8 당근6 양념5
makeunhaemulguk: 오징어35 무30 배추25 새우20 대파4
jjokpanamulmuchim: 쪽파40 깨1
janpachomuchim: 쪽파10 고추장5 깨1
aeneutarigyeojamuchim: 느타리버섯20 오이15 파프리카12 소스10
hanujangjorimbeoteobap: 쌀80 소고기25 쪽파10 버터6 조미김2
sogogisotbap: 쌀80 소고기25 쪽파5 표고버섯10
daepaesamgyeopderichaesobokeum: 돼지삼겹살65 숙주25 양배추20 소스10
samgyeopsalganjangbokeum: 돼지삼겹살65 양파10 양념5 대파4
heukimjakkaejuk: 쌀45 깨10
jokbaldangmyeonbokeum: 족발80 당면12 양념5 대파4
maekomdangmyeonbokeum: 당면25 어묵20 양배추20 고추장5 양념5
bajiltomatorikotasaelreodeu: 상추20 토마토20 방울토마토12 치즈12
ilmisagwamuchim: 사과25 진미채15 고추장5 양념5
sagwadangammayomuchim: 단감30 사과25 드레싱8
seupaemhaemderiyakkideopbap: 쌀80 달걀20 햄20 소스10 조미김2
chijeuseunouchikin: 닭고기70 치즈12 식용유5
chamchimakaronisaelreodeu: 참치캔25 오이15 옥수수캔12 드레싱8 당근6
chamchiyachaesaelreodeu: 참치캔25 상추20 오이15 옥수수캔12
saeubolchilrisoseubokeum: 새우20 양파10 소스10 피망8
gogisoseudubujorim: 두부35 소고기25 소스10 부침가루10 양념5 대파4
maekomsundubujorim: 두부35 쪽파10 양념5 고춧가루1
maeunkkojieomukgui: 어묵20 양념5 깨1
seupaemhaemgamjajorim: 감자40 햄20 양파10 피망8 양념5
dalgyalhaemobeungui: 햄20 달걀40
chokoteuwiseuteupai: 밀가루30 버터8 초콜릿8
chokokeureonchikoreunepai: 밀가루30 버터8 생크림10 초콜릿8
danmujisaengchae: 단무지12 쪽파10 고춧가루1 깨1
budaemarabokeum: 소시지30 얼갈이배추25 햄20 당면12 소스10
marasanggwobokeum: 소고기25 새우20 연근25 얼갈이배추25 표고버섯10 소스10
makeundubujangguk: 두부35 쪽파10
okkonogyeranjeon: 양배추20 달걀20 소스10 드레싱8
hateugyeranjeon: 달걀20 쪽파10 부침가루10 당근6
oriseuteikeuguunchaeso: 오리고기65 애호박15 파프리카12
daepaesamgyeopdeopbap: 쌀80 돼지삼겹살65 양파10 쪽파10 양념5
samgyeopkyubeuseuteikeudeopbap: 쌀80 돼지삼겹살65 소스10 마늘4
sacheonsikhaemulbokeum: 오징어35 새우20 조개살15 소스10 피망8
haemulmodumyachaebokeum: 브로콜리35 오징어35 새우20 양파10 소스10 당근6
gyeongwaryusaelreodeu: 상추30 드레싱8 견과12
maeunbeoseotguk: 느타리버섯20 팽이버섯15 표고버섯10 대파4
modeumhaemgui: 소시지30 햄20
kkansyosaeujorim: 새우20 양파10 소스10 식용유5 대파4
tteoktwigim: 떡볶이떡30 식용유5 양념5
oisongsongigimchi: 오이50 부추8 양념5 고춧가루1
aeneutaribeoseotdeulkkaebokeum: 느타리버섯20 쪽파10 들깨4
pasongsongsikppanggui: 빵45 쪽파10 버터6
jipaiobeungui: 닭고기90 밀가루10 식용유5
miniyeondubujjim: 두부35 쪽파10 양념5
maekomyeondubujjim: 두부35 양념5 대파4 고춧가루1
yogeoteumilkeupuding: 떠먹는요거트50 우유30
hureucheuyogeoteupuding: 떠먹는요거트50 귤10 복숭아10
eomukchaemuchim: 어묵20 오이15 양파10 양념5 깨1
ganjangojingeopojorim: 오징어35 양념5 깨1
gimchichamchijeon: 완제품김치30 참치캔25 부침가루10
aeneutarigulsoseubokeum: 느타리버섯20 소스10 피망8
egeuinhel: 토마토20 달걀50 소스10
gonyakmyeonsaelreodeu: 곤약30 상추20 오이15 드레싱8 당근6 양념5
gapojingeogonyakjorim: 오징어35 곤약30 양념5
mukmali: 묵60 완제품김치30 잔멸치8 조미김2
minialkacheu: 메추리알30 밀가루10 식용유5
meksikosiktako: 소고기25 옥수수캔12 밀가루10 양파10
gamjaongsimitwigim: 감자40 식용유5
chamnamulojingeojeon: 오징어35 산나물30 부침가루10
haembeurokolribokeum: 브로콜리35 햄20 마늘4
ojingeoganjangjorim: 오징어35 꽈리고추10 양념5
hunjejoksalgwailnaengchae: 돼지앞다리40 사과25 파인애플15 오이15 소스10
tteokgalbigangjeong: 돼지앞다리40 땅콩5 양념5
geomeunkkaedubugimchibokeum: 두부35 완제품김치30 깨1
kongnamulpachaesaengchae: 콩나물30 양념5 대파4 고춧가루1
seuwitgogumaseutik: 고구마45 식용유5
hwangchijeubeoteoba: 치즈12 버터6
nungaeseungmadoenjangmuchim: 산나물30 된장5 깨1
keuraemidalgyaljuk: 쌀80 달걀20 어묵20
dwaejihunjeyachaegui: 돼지앞다리40 느타리버섯20 파프리카12 양파10
jinmichaetwigim: 오징어35 진미채15 식용유5
maneuljjongsaeujorim: 새우20 풋고추15 양념5
kkodeulmuchaejangajji: 무30 고춧가루1
monteuriolchikin: 닭고기70
galriksoseuchikin: 닭고기70 소스10 식용유5 마늘4
dwaejigogibeoseotbokeum: 돼지앞다리40 느타리버섯20 표고버섯10 양념5
amondeukonpuroseuteu: 과자15 견과4
matsalyachaebokeum: 어묵20 양파10 피망8
saealmandugimchiguk: 만두60 완제품김치30 조미김2
ojingeogaraage: 오징어35 식용유5
danhobaknyokki: 단호박50 뇨끼50 치즈12 생크림10 소스10
yeongeungonyakjorim: 연근40 곤약30 양념5
yeongeunpikeul: 연근40
nurungjiguk: 쌀80
baehanjjok: 배25
nunkkotchijeugamjajeon: 감자40 치즈12 부침가루10
yogeoteubol: 바나나30 떠먹는요거트20 블루베리12
beibikeuraepkkanpungtwigim: 꽃게35 소스10 식용유5 풋고추5 대파4
donyukjajangchaesobokeum: 돼지앞다리40 양배추20 양파10 피망8
dakgogichaesobokeum: 닭고기70 양파10 피망8 당근6 양념5
donyukbunmojajorim: 돼지앞다리40 당면12 양념5 대파4
sunsaljameikadakjorim: 닭고기70 소스10
maeundakjorim: 닭고기70 양파10 양념5 대파4 고춧가루1
dakeokkaesaljorim: 닭고기70 양념5 깨1
dakgogikeoribokeum: 닭고기70 양파10 피망8 당근6 카레가루6
maekomgaraetteokyeotjorim: 떡볶이떡30 양념5 깨1
sotteokjorim: 소시지30 떡볶이떡30 소스10 양념5
sotteoksotteokyachaebokeum: 소시지30 떡볶이떡30 양파10 소스10 피망8 양념5
mukeunjidoenjangmuchim: 완제품김치30 된장5 양념5
mukmalraengimuchim: 묵60 오이15 당근6 양념5 깨1
ppuringkeulgamjagui: 감자40 치즈6
algamjaobeungui: 감자40 버터6
dakkkeopjiltwigim: 닭고기70 식용유5
raundeuhaemjeon: 햄20 부침가루10
heukdwaejipokchapdeopbap: 쌀80 돼지앞다리40 양파10 소스10 피망8
maekomdonyuksoborodeopbap: 쌀80 돼지앞다리40 달걀20 쪽파5
oichamkkaesaelreodeu: 오이30 드레싱8 깨1
oiholgeureinsaelreodeu: 오이30 드레싱8
chikeorichamkkaesoseumuchim: 상추20 사과15 소스10 깨1
chikeorihanrabongcheongmuchim: 상추20
gimgaruyachaebap: 쌀80 애호박15 당근6 조미김2
eolkeundwaejigogijjigae: 돼지앞다리40 감자40 애호박15 양파10 대파4
oitangtangimuchim: 오이15 풋고추5 양념5 마늘4 깨1
oiseutikchomuchim: 오이15 양파10 양념5 고춧가루1
chokochipteuwiseuteuppang: 빵45 초콜릿8
chokochalppang: 빵45 초콜릿8
mucheongdoenjangmuchim: 열무50 된장5 깨1
mujjanjimuchim: 무30 고춧가루1
saeugaseuobeungui: 새우30 밀가루10 식용유5
wangsaeusogeumgui: 새우40
gimchimayodeopbap: 쌀80 완제품김치30 드레싱8 조미김2
dwaejigalbibabekyubokeum: 돼지갈비95 양파10 양념5 대파4
maneulbeoteoppang: 빵45 버터6 마늘4
papkonpiswibolgangjeong: 흰살생선60 소스10 식용유5 땅콩5
gogumachijeukeoteulret: 고구마45 치즈12 밀가루10 식용유5
heoniganjangdakbongtwigim: 닭고기70 식용유5 양념5 깨1
maekomyangnyeomdakbongtwigim: 닭고기70 식용유5 땅콩5 양념5
gulrimmandutangguk: 만두60 달걀10 쪽파5
sukjuorientalmuchim: 숙주25 드레싱8 피망8 양념5 깨1
ssamchuyujamuchim: 상추20 드레싱8
heukimjagyeongwaryusaelreodeu: 상추20 드레싱8 견과4
gimchijjinppang: 빵45 완제품김치30 당면12
sogogidoenjangjuk: 쌀80 소고기25 시금치10 된장5
saesongiaehobakchomuchim: 새송이버섯25 애호박25 깨1
wapeulgamjayangnyeomtwigim: 감자40 식용유5 양념5
gochubasasakkacheubol: 돼지앞다리40 밀가루10 식용유5 풋고추5
beoteokeurungji: 빵45 버터6
boricha: 보리1
oksusucha: 옥수수캔1
yetsosijijeon: 소시지30 부침가루10
yeongeunmayomuchim: 연근40 무30 소스10 드레싱8
matsalgyeranjeon: 달걀20 어묵20 쪽파10 부침가루10
deulkkaetorantang: 소고기20 감자30 들깨4 대파4
galbimattteokssammali: 떡볶이떡30 돼지앞다리30 양념5
ansimdonkkaseusaelreodeu: 돼지앞다리40 상추20 방울토마토12 소스10
tomatocheongpodosaelreodeu: 포도50 상추20 토마토20 방울토마토12 드레싱8
eorinipyeondubusaelreodeu: 두부35 상추20 드레싱8 깨1
gogumajuk: 고구마45 우유80 쌀30
chikinseutik: 닭고기70 밀가루10 식용유5
chokobanana: 바나나30 초콜릿8
baechusaeudubutang: 두부35 배추25 새우20 대파4
neukeunhobakjorim: 단호박50 양념5
albaegigimchi: 알배추40 양념5
beurokolrimeransaelreodeu: 브로콜리35 메추리알30 드레싱8
dubuchikingaraake: 닭고기70 두부35 식용유5
torandaedeulkkaemuchim: 산나물30 들깨4
garatgeotjeoli: 산나물30 고춧가루1
gajippanggarujeon: 가지40 밀가루10 부침가루10
galchihobakguk: 갈치50 얼갈이배추25 애호박15
ssaltteokseutik: 떡볶이떡30
gaeseonggogijjim: 돼지앞다리40 무30 양념5
gosarisamgyeopsal: 돼지삼겹살65 삶은나물25 양념5
guunoksusuchaesobokeum: 애호박15 파프리카12 옥수수캔12 양파10
naengichogeotjeoli: 산나물30 양념5 고춧가루1
nunkkotchijeudonpai: 돼지앞다리40 밀가루10 치즈6
daegusalkkanpung: 흰살생선60 소스10 식용유5 풋고추5 대파4
maneuljongsogogibokeum: 소고기25 풋고추20 양념5
mukeunnamuldeulkkaebokeum: 산나물30 들깨4
mulmiyeokkongnamulmuchim: 콩나물30 마른미역2 깨1
buldakyangnyeomsundubu: 두부50 양념5 쪽파5
beurokolrisaekommuchim: 브로콜리35 양파10 고춧가루1
sagwabaemuchim: 사과25 배25 고춧가루1
sagwabitaminyujacheongsaelreodeu: 사과25
saesongidanhobakmaneulgui: 단호박50 새송이버섯25 마늘4
soegogiparaebap: 쌀80 소고기25
aeneutarigeurinbitaminmuchim: 느타리버섯20 산나물20 양념5
aepeulring: 사과25 식용유5
yangbaechusaekommuchim: 양배추20 오이15 고춧가루1
otteokkkochiguk: 떡볶이떡30 무30 어묵20 대파4
ojingeodolnamul: 오징어35 산나물30 고추장5
jeodangyogeoteuba: 떠먹는요거트20
jeonjusikkongnamuljorim: 콩나물30 양념5 고춧가루1
jungguksikbaechujeolim: 배추25 풋고추5
chokosyuseutik: 빵45 생크림10 초콜릿8
tongmojjachijeurol: 치즈20 밀가루10 식용유5
paseutapenne: 파스타면45 소고기25 토마토소스15 소스10
pennebiennasosijibokeum: 파스타면45 소시지30 피망8
pyogomujorim: 무40 표고버섯10 양념5
hanipgalbi: 소갈비60 양념5 깨1
haemmatsaldonggeurijeon: 달걀20 어묵20 햄20 부침가루10
horangiseutailchikin: 닭고기70 소스10 식용유5
heukimjamukmalraengimuchim: 묵60 소스10
garatnamul: 산나물30 깨1
gamchokoringkaseutera: 빵45 초콜릿8
gyeongjangyuksadeopbap: 쌀80 돼지앞다리40 대파4
gosugeotjeoli: 양파10 고춧가루1
guksuyonggimchimuchim: 완제품김치30 깨1
geurinbitamindoenjangmuchim: 산나물30 된장5
geurinyogeoteumojji: 찹쌀25 떠먹는요거트20
ttalgichapssalringtteok: 찹쌀25 딸기12
ttalgikaseutera: 빵45 딸기12
muneomiyeokchohoe: 낙지25 오이15 마른미역2
babekyuchibap: 쌀80 닭고기70 옥수수캔12 소스10
ppurichaesobeoseotbap: 쌀80 연근40 우엉30 느타리버섯20 표고버섯10 당근6
buchujang: 부추20 양념5 고춧가루1 깨1
samsaekchaemuchim: 무30 오이15 당근6
odanggo: 떡볶이떡30 소스10 양념5
soegogigimgarumuchim: 소고기25 조미김2 깨1
sukjubap: 쌀80 소고기25 숙주25
agwisunsalmujorim: 흰살생선60 무30 양념5
yangbaechuchikeorimuchim: 양배추20 상추20 양념5 고춧가루1
olbanggaemukchikeorimuchim: 묵60 상추20 양념5
yubussukgatmuchim: 산나물30 유부8 양념5
konggarunaengiguk: 산나물30 콩15 된장5
kingkongkkochi: 소시지30 떡볶이떡30 양념5
tendeokeoteulret: 닭고기70 밀가루10 식용유5
tongsalchikinkkochigui: 닭고기70 소스10
pyogobeoseotgonyakjorim: 곤약30 표고버섯10 꽈리고추10 양념5
tongokdomgui: 흰살생선60
byeongeoderiyakkigui: 흰살생선60 소스10
sopageotjeoli: 쪽파30 고춧가루1
janggukjuk: 쌀80 소고기25 표고버섯10 양념5
chijeukkultomatosaelreodeu: 토마토20 방울토마토12 치즈12
keuraemisigeumchimuchim: 시금치35 어묵20
rokomoko: 쌀80 소고기40 달걀50 소스10
minipatbung: 빵45 팥10
sutbulchikin: 닭고기70 양념5
saeusalnogakbokeum: 새우20 오이50 풋고추5
boksungakiwisaelreodeu: 참다래40 상추20 복숭아20 떠먹는요거트20 소스10
aepeulkiwisaelreodeu: 참다래40 사과25 상추20 드레싱8
donyukmarabokeum: 돼지앞다리40 배추25 당면12 표고버섯10 소스10
yeongeunkkomasilchaemuchim: 연근40 진미채15 양념5 깨1
soborogimchibap: 쌀80 완제품김치30 소고기25 조미김2 깨1
penneseupagetisoseubokeum: 파스타면45 토마토소스15 양파10 소스10 피망8
seupagetibokeummaneulppang: 파스타면45 빵45 토마토소스15 마늘4
yubumuuguk: 무30 쪽파10 유부8
japchaemalieomukgui: 어묵20 당면12
tteokkkochitwigim: 떡볶이떡50 식용유5
kwateurochijeubiennagui: 소시지30 치즈12
miteubolseupagetisoseujorim: 돼지앞다리40 토마토소스15 양송이버섯15 양파10
dasimachaeguk: 무30 쪽파10 다시마2
gochudonkacheubol: 돼지앞다리40 밀가루10 식용유5 풋고추5
gimtteokmanyangnyeomgangjeong: 만두60 떡볶이떡30 소스10 양념5 조미김2 깨1
dorajihongjinmimuchim: 도라지35 진미채15 고추장5 양념5 깨1
yangnyeomjokbaldaepagui: 족발80 양념5 대파4
poteitogodeungeosalgui: 고등어60 감자40
gogumamoyangppang: 고구마45 빵45
gogumadeniswippang: 고구마45 빵45 깨1
gapojingeoeomukbokeum: 오징어35 어묵20 양파10 양념5 대파4
daksaltteokderisoseujorim: 닭고기70 떡볶이떡30 소스10 깨1
totnamulbap: 쌀80 해초25 당근6
dubusukhoechamchibokeumgimchi: 두부35 완제품김치30 참치캔25 깨1
sosijialtteokbokeum: 소시지30 떡볶이떡30 소스10 피망8
hanumakeuntang: 묵60 무30 소고기25 느타리버섯20 대파4
gochubasasakjanggakobeungui: 닭고기90 밀가루10 식용유5 풋고추5
gogalbigochujangyangnyeomgui: 고등어60 쪽파10 고추장5 양념5 깨1
beurokolrissamjangmayomuchim: 브로콜리35 소스10 깨1
beurokolrikeolripeulrawochojangmuchim: 브로콜리35 소스10 고추장5
gogumagaraetteokmattang: 고구마45 떡볶이떡30 깨1
bangultomatorikotasaelreodeu: 포도50 상추20 방울토마토12 치즈12 드레싱8
yeolmuchikmulnaengmyeon: 국수60 열무50 달걀25
mukeunjisunsaldakjorim: 닭고기70 완제품김치30
heonibeoteoalgamjajorim: 감자40 버터6
gamjabyeongeojorim: 흰살생선60 감자40 양념5 대파4
eolkeundubuguk: 두부35 대파4 고춧가루1
daehasaeumujorim: 무30 새우20 양념5
deulkkaemayoneutaribeoseotbokeum: 느타리버섯20 소스10 들깨4
ogudak: 닭고기90 방울토마토12
kkareubodakbokeum: 닭고기70 양파10 생크림10 소스10
gatgimchijangteogukbap: 쌀80 소고기25 콩나물30 열무20
hateudongaseusaelreodeu: 상추20 방울토마토12 소스10
kkaesoseuyeongeunmuchim: 연근40 사과25 오이15 소스10 깨1
gematsaljuk: 쌀80 어묵20
sigeumchimandarinmuchim: 시금치35 귤30 양파10
dwaejitongmaneulgui: 돼지앞다리40 마늘4
gondeuresoegoginamulbap: 쌀80 삶은나물25 소고기25 깨1
agwieopomuchim: 흰살생선60 고추장5 양념5 깨1
bitaminpapeurikamuchim: 상추25 파프리카12 깨1
papeurikadoenjangmayonejeumuchim: 파프리카12 소스10 드레싱8 된장5
dolnamulsaengchae: 산나물30 당근6 양념5 고춧가루1
beurokolrijjim: 브로콜리35
aehobakneutarisaeujeotbokeum: 느타리버섯20 새우20 애호박15
daegutangsueogangjeong: 흰살생선60 소스10
imyeonsueotwigim: 흰살생선60 밀가루10 식용유5
painkokopuding: 파인애플15
horongnakjigui: 낙지25 양념5 깨1
mumalraengijinmipomuchim: 무30 진미채15 양념5
sopagimmuchim: 쪽파10 양념5 조미김2 깨1
soegogijanchiguksu: 국수60 소고기25 애호박15 조미김2
sanmaneuljangajji: 산나물30 양념5
oiojingeochaemuchim: 오징어35 오이15 고추장5 양념5 깨1
gajamisalgangjeongtwigim: 흰살생선60 소스10 식용유5 풋고추5 양념5
kkolttugittangkongbokeum: 오징어35 땅콩5 양념5
kkwarigochumechurialbokeum: 메추리알30 꽈리고추10 양념5 깨1
neobianipajeon: 소고기35 달걀20 쪽파10 부침가루10
algamjadakjorim: 닭고기70 감자40 양념5 대파4
bokeumdubumyeon: 두부35 느타리버섯20 피망8 양념5
dububeikeonbokeum: 두부35 베이컨12 양파10 쪽파10
dalgyaltomatobokeum: 달걀40 토마토20 쪽파10
keuriseupiseupaemtwigim: 햄20 밀가루10 식용유5
oinaengchaeguk: 오이15 풋고추5 깨1
deulkkaesogogimiyeokjuk: 쌀80 소고기25 들깨4 마른미역2
gimchibokeumhaemdeopbap: 쌀80 완제품김치30 햄20 조미김2
yangpabeikeondeopbap: 쌀80 베이컨12 양파10 쪽파10
dongpadakdeopbap: 쌀80 닭고기70 얼갈이배추25 양념5
dakmoksaltangsu: 닭고기70 파인애플15 소스10 피망8 식용유5
deunggalbitwigim: 돼지갈비95 식용유5
ojingeokongnamulbokeum: 오징어35 콩나물30 양념5 대파4
bukeogyeranguk: 달걀20 북어15
miteuseupageti: 파스타면45 소고기25 소스10
amondeumyeolchibokeum: 잔멸치8 견과4
sundaegukbap: 쌀80 순대50 돼지앞다리40 부추8
hwangtaemuguk: 무30 황태포10
orenjijuseu: 오렌지90
haemmodeumjjigae: 두부35 소시지30 완제품김치30 햄20
soegogikongnamulbap: 쌀80 콩나물30 소고기25
deulkkaesujebiguk: 밀가루50 느타리버섯20 들깨4
biennayachaebokeum: 소시지30 양파10 소스10 피망8 당근6
udongguk: 우동면130 어묵20
dubuyangnyeomjorim: 두부35 양념5 깨1
bangpungnamulmuchim: 산나물30 된장5 양념5
dakkalguksu: 닭고기70 국수60 애호박15
yubuudong: 우동면130 유부8
ttalgichapssaltteok: 찹쌀25 딸기12 팥10
aehobaksaeusalbokeum: 새우20 애호박15
cheongpomukgimmuchim: 묵60 조미김2 깨1
godeungeomujorim: 고등어60 무30 양념5
gunmandu: 만두60
yogeoteugwailsaelreodeu: 포도50 바나나30 귤30 사과25 떠먹는요거트20
kkochieomukudong: 우동면130 어묵20
gajamikaregui: 흰살생선60 카레가루6
rikotachijeusaelreodeu: 상추20 치즈12
gamjagochujangjjigae: 감자40 두부35 양파10 고추장5
sangchukkaetipssam: 상추20 깻잎5
neutaribeoseotbokeum: 느타리버섯20 양파10 당근6
aehobaksaeujeotbokeum: 새우20 애호박15
honghapmiyeokguk: 조개살15 마른미역2
jjamppongsundubujjigae: 오징어35 두부35 양파10
golbaengiyachaemuchim: 조개살30 오이15 양배추10 당근6 양념5
imyeonsukaregui: 흰살생선60 카레가루6
ssukgateomukguk: 산나물30 어묵20
wangmandutteokguk: 만두60 떡볶이떡30
makaronikonsaelreodeu: 옥수수캔12 드레싱8 당근6
haemulkalguksu: 국수60 오징어35 새우20 조개살15 애호박15
haemuldoenjangjjigae: 오징어35 두부35 새우20 조개살15 된장5
haemuljjamppong: 오징어35 양배추20 조개살15
daepayukgaejang: 대파4
donyukgochujangjjigae: 돼지앞다리40 감자40 애호박15 고추장5
aehobakgochujangjjigae: 두부35 애호박15 양파10 고추장5
yuchaedoenjangmuchim: 산나물30 된장5 양념5
bireumnamulmuchim: 산나물30 고추장5 양념5
galchimujorim: 무30 양념5
daegutang: 흰살생선60 무30 미나리6
jogakkeikeu: 케이크45 빵45 딸기12 생크림10
chokokuki: 밀가루20 초콜릿8
mulmiyeokchomuchim: 무30 오이15 마른미역2
ueongttangkongjorim: 우엉30 땅콩5 양념5
chamchiyachaebibimbap: 쌀80 참치캔25 상추20 오이15 당근6 고추장5
naengidoenjangjjigae: 두부35 된장5
rojepaseuta: 파스타면45 느타리버섯20 베이컨12 생크림10 소스10
ttalgisaengkeurimwapeul: 딸기12 생크림10
golbaengijjolmyeonmuchim: 양배추20 오이15 양념5
haemulkongnamuljjim: 오징어35 콩나물30 새우20 조개살15 양념5
soegogidoenjangjjigae: 감자40 두부35 소고기25 애호박15 된장5
chikintendeosaelreodeu: 닭고기70 상추20 방울토마토12 식용유5
modeumjangjorim: 메추리알30 느타리버섯20 꽈리고추10 양념5
rapseuteogui: 새우60 버터6
geonsaeumaneuljjongbokeum: 새우20 풋고추5
kombineisyeonpija: 느타리버섯20 햄20 양파10 피망8
guldubuguk: 두부35 굴25 부추8
ojingeokongnamulguk: 오징어35 콩나물30
beurauni: 밀가루20 초콜릿8 달걀10
oipapeurika: 오이15 파프리카12
gangdoenjangjjigae: 두부35 느타리버섯20 조개살15 된장5
jjusambulgogi: 돼지삼겹살65 주꾸미45 소고기25 양파10 깻잎5 양념5
beulruberiyogureuteu: 요구르트80 블루베리12
baedorajijuseu: 배25
samsaektteokguk: 떡볶이떡30 조미김2
gamjagoroke: 감자40
tteokbokigimmali: 떡볶이떡30 고추장5 식용유5 당면12
gosarideulkkaebokeum: 삶은나물25 들깨4
tongsamgyeopobeungui: 돼지삼겹살65
jaecheopguk: 조개살15 부추8
painaepeulba: 파인애플50
chokomeopin: 밀가루20 초콜릿8
kolrabisaengchae: 고춧가루1
keurimchijeukkwabaegi: 빵45 치즈12
maesaengigulguk: 굴25
cheonggyuleideu: 귤30
nakjitteokbokeum: 떡볶이떡30 낙지25 양파10 양념5
kkomakbibimbap: 쌀80 부추8 양념5
kkomagimbap: 쌀80 단무지12 당근6 조미김2
chokochyureoseu: 밀가루20 초콜릿8 식용유5
bulgogimemiljeonbyeong: 메밀면50 소고기25
manggopuding: 망고20
sigeumchittottiapija: 시금치35 치즈12 밀가루10
maeundeunggalbijjim: 돼지갈비95 떡볶이떡30 양념5
banmarichikin: 닭고기70 식용유5
ttalgihatdogeu: 빵45 소시지30 딸기12
eomukgimchijjigae: 두부35 완제품김치30 어묵20
maesaengitteokguk: 떡볶이떡30
dwaejigalbitang: 돼지갈비95 무30
haemgimchijjigae: 두부35 완제품김치30 햄20
hwangchijeukuki: 밀가루20 치즈12 버터6
sagwamusaengchae: 무30 사과25
gochujapchaegoroke: 피망8 풋고추5
gimmaliojingeotwigim: 오징어35 당면12 식용유5
saeumandu: 만두60 새우20
donkkaseukaredeopbap: 쌀80 카레가루6
orihunjegimchibokeumbap: 쌀80 오리고기65 완제품김치30
boribibimbap: 쌀80 열무50 콩나물30 고추장5
chokomuseukeik: 케이크45 초콜릿8
gondeurebibimbap: 쌀80 삶은나물25 양념5
gultteokguk: 떡볶이떡30 굴25
miteubolyachaebokeum: 토마토소스15 양파10 피망8
doenjangkkaetipji: 깻잎5 된장5
manduyukgaejang: 만두60 삶은나물25 대파4
haemchijeusaendeuwichi: 빵45 햄20 치즈12
raikopenbap: 쌀80
dubujuk: 쌀80 두부35 당근6
kongbijigimchijjigae: 돼지앞다리40 완제품김치30 콩15
donyuksundubujjigae: 돼지앞다리40 두부35
beurokolrigamjabokeum: 감자40 브로콜리35
bijijuk: 쌀80 완제품김치30
rolkaseutera: 케이크45 생크림10
tongsalkkochikase: 돼지앞다리40 밀가루10 식용유5
yangsangchussam: 상추20
neutaripapeurikamuchim: 느타리버섯20 파프리카12
sundubuinhel: 두부60 토마토소스15
imyeonsutwigim: 식용유5
kkaetipganjangjeolim: 깻잎5 양념5
danhobakbeulruberibeombeok: 단호박50 블루베리12
musaeunamul: 산나물30 무30 새우20
beurokolriojingeo: 브로콜리35 오징어35
saeubaechutang: 배추25 새우20
saeusalchaesobokeum: 새우20 양파10 피망8 당근6
aehobakchamchibokeum: 참치캔25 애호박15
podububokeum: 국수60 두부35 피망8 당근6
pijajjondeukbol: 빵45 치즈12 소스10
minikeureipeurol: 생크림10
saeknamul: 시금치35 콩나물30 산나물30
moksimkyubeuseuteikeu: 돼지목살60 소스10
beurokolrimayodoenjangmuchim: 브로콜리35 무30 소스10 된장5
boreumdalppang: 빵45 생크림10
soegogigochujangbokeum: 소고기25 고추장5
karebulgogiudong: 우동면130 소고기25 카레가루6
dakgogitteokjorim: 닭고기70 떡볶이떡30 양념5
ttalgieumryo: 딸기12
tongoriseuteikeu: 오리고기65
deulgireummaksongi: 새송이버섯25 느타리버섯20
samsaekmodeumyachae: 오이15 파프리카12 당근6
sannamuljeon: 산나물30
seuwiteujejucheonggyuleumryo: 귤30
aehobakdeulkkaeguk: 애호박15 들깨4
obeunjikhwabanmaritongdak: 닭고기70
noranhwanghobakjeon: 애호박15 부침가루10
bukeopojorim: 북어15 양념5
gyulmojji: 귤30 찹쌀25
deulkkaejuk: 쌀80 들깨4
chokobageteu: 초콜릿8
donkkaseupija: 치즈12
buldakpaengi: 닭고기70 느타리버섯20 팽이버섯15 소스10
painaepeulchakjeupjuseu: 파인애플15
mucheongdoenjangnamul: 산나물30 무30 된장5
kkanpungmyeongtaesalalsaeuchip: 명태45 새우20 소스10 식용유5
balahyeonmikongkongchip: 콩15
peseuchyurippang: 빵45
hanudeungsimjjim: 무30 소고기25 당근6
beurokolriheukimjasaelreodeu: 브로콜리35 소스10 깨1
chokolritgeonmanggo: 망고20 초콜릿8
pyogobeoseotbeurokolribokeum: 브로콜리35 느타리버섯20 표고버섯10
sujeremoncha: 오렌지90
ttalgiyogeoteupai: 떠먹는요거트20 딸기12 생크림10
kkussamchikin: 닭고기70 식용유5
rikotachijeugwailsaelreodeu: 포도50 귤30 상추20 치즈12
sogogiyeongeunjorim: 연근40 양념5
yangbaechuchaemuchim: 양배추20 양념5 고춧가루1
oksusupaengui: 옥수수캔12 버터6
jangajjimuchim: 무30 오이15 양념5 고춧가루1 깨1
harunamusaengchae: 무30 고춧가루1
ratte: 우유80
hanchibeurokolri: 브로콜리35
dolsangatjeolimjangajji: 산나물30 양념5
garatnamulmuchim: 산나물30
chamojingeokkochigaraage: 오징어35 식용유5
gimmuchimbap: 쌀80 양념5 조미김2
tongdarikenteokichikin: 닭고기70 식용유5
gamabokkoyachaebokeum: 어묵20 양파10 피망8
silgonyakgolbaengiyachaemuchim: 곤약30 오이15 당근6
yeoneoguisaelreodeu: 연어35 상추20
obeunchijeukeoteulret: 치즈12 밀가루10
gajisunsalagwigaraage: 흰살생선60 가지40 식용유5
gangnangkongchaesosaelreodeu: 상추20 오이15 콩15 옥수수캔12
gogumagalbi: 돼지갈비95 고구마45
gochunamulgochujangmuchim: 산나물30 고추장5 풋고추5 양념5
gyultanghuru: 귤30
geundaeneutarigochujangmuchim: 느타리버섯20 고추장5
nakjiojingeocheolpangui: 오징어35 낙지25 양파10 양념5 대파4
dakeuchokoneotcheu: 초콜릿8 견과4
danbaechusoegogiguk: 소고기25 배추25
danggwimuppyeodakbalyachaebokeum: 닭고기70 무30 양파10
deodeoksaelreodeu: 상추20 소스10
donchaepyogobokeum: 돼지앞다리40 느타리버섯20 표고버섯10 양념5
dwaejimoksalnapjakbulgogi: 돼지목살60 양념5
dwaejijokjjim: 족발80 양념5
dubusoborodeopbap: 쌀80 두부35
deulgireumpaseuta: 파스타면45 깻잎5 조미김2
deulkkaesundaebaekbulgogi: 순대50 돼지앞다리40 깻잎5 양념5 들깨4
deungppyeomukeunjijjigae: 돼지갈비95 완제품김치30
raundeuhaemobeungui: 햄40
marasukjudonyukbokeum: 돼지앞다리40 산나물30 숙주25 양념5
maekomjokbalgui: 족발80 양념5
mukeunjijorim: 완제품김치30 양념5
mulmegitang: 흰살생선60 무30 미나리6
minirajeuberikeuraunpai: 밀가루20 딸기12 버터6
mikseuberijyuseu: 블루베리20 딸기20
banbanminippang: 빵45 생크림10 초콜릿8
bangultomatobeulruberisaelreodeu: 상추20 방울토마토12 블루베리12
baechudeulkkaejangguk: 배추25 된장5 들깨4
beoseotsyabeutang: 얼갈이배추25 느타리버섯20 팽이버섯15 표고버섯10
busimaenrol: 빵45
buchyeomeokneunhaemjeonaehobakjeon: 햄20 애호박15
buldaksoseupaengibeoseot: 닭고기70 느타리버섯20 팽이버섯15 소스10
beurokolrikkotmatsalmuchim: 브로콜리35 어묵20
beurokolrisaeugamjabokeum: 감자40 브로콜리35 새우20
beulruberiraiseubap: 쌀80 블루베리12
bipeuchap: 소고기25 파프리카12 양파10 소스10
sagwayogeoteumuchim: 무30 사과25 떠먹는요거트20
saeuyuringi: 상추20 새우20 소스10 식용유5 풋고추5 양념5
saengmaneulsaenggochu: 풋고추5 마늘4
seokbakgimchi: 완제품김치30 무30 배추25
sogogiugeojigukbap: 쌀80 삶은나물25
soegogimujjim: 무30 소고기25 양념5
soegogibeoseotdeulkkaetang: 소고기25 느타리버섯20 들깨4
sunsalgajamitangsu: 흰살생선60 파인애플15 오이15 소스10 식용유5
sunsaldakgalbitteokbokeum: 닭고기70 고구마45 떡볶이떡30 양배추20 양념5
sutbulgalbichikinkombo: 닭고기70 양념5
yangbaechuttangkongsoseumuchim: 무30 양배추20 소스10 땅콩5
yangbaechussalbap: 쌀80 양배추20
yangbaechuchae: 양배추20
eolkeunkongnamulbokeum: 콩나물30 대파4 고춧가루1
okkonomiyeongeunjeon: 연근40 소스10 드레싱8
origogigochujangbokeum: 오리고기65 양파10 부추8 고추장5 양념5
oribabekyusaelreodeu: 오리고기65 상추20
orichapseuteikeutteokbokeum: 오리고기65 떡볶이떡30 파프리카12 소스10
ureongsalchaesomuchim: 조개살15 오이15 양파10 당근6
uiseongmaneulchikin: 닭고기70 소스10 식용유5 마늘4
jangtteokbuchim: 떡볶이떡30 부침가루10 부추8 고추장5
jidandangmyeonjokbal: 족발80 당면12
chamchipapeurikamayo: 참치캔25 파프리카12 드레싱8
cheongyanggochumuchim: 풋고추5 된장5 양념5
chueokuidosirakbap: 쌀80 소시지30 완제품김치30
chijeugamja: 감자40 치즈12
chijeueomukseutik: 어묵20 치즈12
chikinbeoteogalriksoseujorimmodeumgamja: 닭고기70 감자40 소스10 버터6 마늘4
kongnamuldeopbap: 쌀80 콩나물30 양념5
tandurioribabikyu: 오리고기65
tongsaeusalkeoteulrit: 새우20 밀가루10 식용유5
tukpingheijeulneotgeuraenolra: 견과15 우유80
hoegwayuk: 돼지삼겹살65 소스10 풋고추5
mokibeoseotseomchomuchim: 느타리버섯20 표고버섯10
sikdonyukjjim: 돼지갈비95 돼지앞다리40
gamabokkobolgaseuojangguk: 어묵20
ganjangdakbulgogi: 닭고기70 양파10 양념5
galbimatyachaetteoksamjorim: 돼지앞다리40 떡볶이떡30 양념5
godeungeokkanpunggui: 고등어60 소스10 풋고추5 마늘4
gwailchip: 귤30 사과25 딸기12
gwanjachilribokeum: 가리비45 소스10 피망8
geurinbitaminchaesomuchim: 산나물30 양념5
kkochieomukgochujanggyeranboki: 떡볶이떡30 달걀20 어묵20 소스10 고추장5
danhobakdwaejigogijjim: 단호박50 돼지앞다리40 양념5
dalgyaldangmyeonjeon: 당면12 부침가루10 부추8 당근6
dalgyalchijeujuk: 쌀80 치즈12
dakgaseumsalyachaeobeungui: 닭고기70 브로콜리35 파프리카12 양파10
dakgogijangjorim: 닭고기70 메추리알30 양념5
dangnyosikibaphuinjuk: 쌀80
donmuwakjeoji: 돼지앞다리40 무30 양념5
donobeungui: 돼지앞다리40 양념5
donyukpainaepeulbulgogi: 돼지앞다리40 파인애플15 양념5
donchaepimangtteokbokeum: 돼지앞다리40 떡볶이떡30 피망8 양념5
dwaejigogimaneulbokeum: 돼지앞다리40 마늘4
dubugulguk: 두부35 무30 굴25
deulkkaekkaetippaseuta: 파스타면45 소스10 깻잎5 들깨4
ttalgibaekseolgi: 딸기12
ttalgihangadeukeumryo: 딸기30
tteoksanjeokbeoseotjorim: 떡볶이떡30 느타리버섯20 표고버섯10 양념5
ttuksimgui: 소고기40
makaronigwailsaelreodeu: 귤30 사과25 드레싱8
makeungeonsaeumuguk: 무30 새우20
memilnamul: 메밀면50 산나물30
mudoritang: 묵60 무30 느타리버섯20 표고버섯10
musaengchaebunhong: 무30
minisosijippang: 빵45 소시지30 치즈12
basakmandupeurai: 만두60
bassakjeyukbokeum: 돼지앞다리40
beoseotsoegogideulkkaetang: 소고기25 느타리버섯20 부추8 들깨4
bomdongbaechusagwamuchim: 배추25 사과25 고춧가루1
buchusundaeyangpagochu: 순대50 양파10 부추8 풋고추5
bulnakdangmyeonbokeum: 낙지25 당면12 양념5
beulruberimuhwagwajorim: 블루베리12
ppasakkingkokorungji: 쌀30 초콜릿8
ppaengosyokolrapai: 빵45 초콜릿8
sagwachikeoriheukimjasaelreodeu: 사과25 상추20 소스10 깨1
sagwapapeurikasaelreodeu: 사과25 파프리카12
saeukeurimpareupelre: 파스타면45 새우20 생크림10 소스10
seomchogochujangmuchim: 고추장5
sogogigosarijeon: 삶은나물25
sosejidalgyalbuchim: 소시지30 부침가루10
soegoginakjiguk: 무30 소고기25 낙지25
sujemiteuropeu: 소고기25 소스10
seupaemgamjagogumajorim: 고구마45 감자40 햄20 양념5
sigeumchigimmuchim: 시금치35 조미김2
sinamonseutik: 밀가루20
sirieolchikeorisaelreodeu: 상추20 과자15
eonyangsikbulgogiseuteikeupachae: 소고기25 대파4
oridarigui: 오리고기65
orisutbulmatgui: 오리고기65
orijeon: 오리고기65 부침가루10
oigeondotorimukbokeum: 묵60 오이15
oisagwadangammuchim: 단감30 사과25 오이15
onsoba: 메밀면50 조미김2
yogeoteutomatosaelreodeu: 상추20 토마토20 떠먹는요거트20 소스10
haemulgimchijeon: 오징어35 완제품김치30 새우20
donkocheuramen: 느타리버섯20 표고버섯10
yangsongiseupeu: 느타리버섯20 양송이버섯15 생크림10
yachaegyeranmali: 달걀20 당근6
yachaegyeranjjim: 달걀20 당근6
silpagyeranguk: 달걀20
bandaldanmuji: 단무지12
modeumpikeul: 무30 양배추20 오이15 당근6
baechudoenjangguk: 배추25 된장5
siraegidoenjangguk: 삶은나물25 된장5
geonsaeuaukguk: 새우20 된장5
modeumeomukguk: 무30 어묵20
modeumssam: 상추20 깻잎5
namulbibimbap: 쌀80 시금치35 도라지35 콩나물30 산나물30 삶은나물25
haemulbokeumudong: 우동면130 오징어35 양배추20 새우20 소스10
dubudoenjangguk: 두부35 된장5
syukeurimbungeoppang: 빵45 생크림10
haemuljjamppongguk: 오징어35 양배추20 새우20 조개살15
gukmultteokboki: 떡볶이떡30 어묵20
yeoldaegwailsaelreodeu: 망고20 파인애플15
haemulsundubujjigae: 두부35 새우20 조개살15
remoneideux: 오렌지30
dongtaejjigae: 명태45 두부35 무30
wangsaeutwigim: 새우20 밀가루10 식용유5
deulkkaesirakguk: 삶은나물25 들깨4
gamjachaejeon: 감자40
konggarubaechuguk: 배추25 콩15
galbimandu: 만두60
kkaetipjjim: 당근6 깻잎5 양념5
hwangtaekongnamulguk: 콩나물30 황태포10
miyeokjulgimatsalbokeum: 어묵20 마른미역2
eomukudong: 우동면130 어묵20
chokoratte: 우유80 초콜릿8
moningppang: 빵45
chijeuhatdogeu: 빵45 소시지30 치즈12
haemulbuchujeon: 오징어35 새우20 부추8
eomukmuguk: 무30 어묵20
dakdarisamgyetang: 닭고기70 찹쌀25
yangnyeomchikin: 닭고기70 식용유5 양념5
godeungeokaregui: 고등어60 카레가루6
jogakpija: 햄20 치즈12 피망8
yeongeunttangkongjorim: 연근40 땅콩5 양념5
algamjajorim: 감자40 양념5
eomukyachaebokeum: 어묵20 양파10 피망8 당근6
ojingeobeurokolrisukhoe: 브로콜리35 오징어35
bajirakkalguksu: 국수60 조개살15 애호박15
dubugimchiguk: 두부35 완제품김치30
aepeulpai: 밀가루20 사과25 버터6
dakdarisalseuteikeu: 닭고기70 소스10
jogaksagwa: 사과25
dongtaemuguk: 명태45 무30
gochujapchaekkotppang: 빵45 돼지앞다리40 피망8 풋고추5
haemyachaebokeumbap: 쌀80 햄20 애호박15 당근6
janmyeolchibokeum: 잔멸치8 깨1
santakeikeu: 케이크45 생크림10
sunsalchikin: 닭고기70 식용유5
gamjayangpaguk: 감자40 양파10
hunjeoribokeumbap: 쌀80 오리고기65 부추8 당근6
yachaebibimmandu: 만두60 양배추20 당근6 양념5
yeoneogui: 오렌지90 연어35
beikeongimchibokeumbap: 쌀80 완제품김치30 베이컨12
dubudoenjangjjigae: 두부35 느타리버섯20 애호박15 된장5
modeumtwigim: 고구마45 새우20 식용유5 깻잎5 조미김2
kkomakyachaemuchim: 오이15 양파10 미나리6
sagakeomukbokeum: 어묵20 양념5
tomatochijeusaelreodeu: 상추20 토마토20 치즈12
samsaeksujebiguk: 애호박15
kyubeuchijeusaelreodeu: 상추20 방울토마토12 치즈12
dotorimuksangchumuchim: 묵60 상추20 양념5
joraengitteokmanduguk: 만두60 떡볶이떡30
kkotgedoenjangjjigae: 두부35 꽃게25 애호박15 된장5
bomdongbibimbap: 쌀80 배추25 고추장5 깨1
chikinttottia: 닭고기70 상추20 토마토20 밀가루10 식용유5
beikeonbokeumbap: 쌀80 베이컨12
chungmugimbap: 쌀80 오징어35 완제품김치30 무30 조미김2
samseonhaemulnurungjitang: 쌀80 오징어35 얼갈이배추25 느타리버섯20 새우20
buldakkkareuboudong: 우동면130 쌀80 닭고기70 생크림10 소스10
chamchimayogimssambap: 쌀80 참치캔25 조미김2
hanubeoseotjuk: 쌀80 소고기25 느타리버섯20
yeondubudalgyaljjim: 두부35 달걀50
hwangtaemiyeokguk: 황태포10 마른미역2
hanubeoseotbulgogi: 소고기25 느타리버섯20 팽이버섯15 표고버섯10 양념5
donyukjukkumibokeum: 주꾸미45 돼지앞다리40 양념5
jeonbokmiyeokguk: 조개살15 마른미역2
ureongdoenjangjjigae: 두부35 애호박15 조개살15 된장5
hanugalbijjim: 무30 소고기25 당근6
sundaeyachaebokeum: 순대50 양배추20 깻잎5
gimgarujumeokbap: 쌀80 조미김2
sobulgogi: 소고기25 양파10 당근6 양념5
tongsalpyogotwigim: 느타리버섯20 표고버섯10 식용유5
mulmanduguk: 만두60
maneulgamjagui: 감자40 마늘4
kkaetipmandujeon: 만두60 부침가루10 깻잎5
pyogobeoseotsukjubokeum: 숙주25 느타리버섯20 표고버섯10 부추8 양념5
buchukongnamuldeulgireumsaelreodeu: 콩나물30 부추8 고춧가루1 깨1
oisaengkeurimsaelreodeu: 어묵20 오이15 옥수수캔12 생크림10 소스10
ueonggangjeongjorim: 우엉30 소스10 양념5 깨1
beurokolripapeurikabokeum: 브로콜리35 파프리카12 마늘4
kkaetipgimchijeon: 완제품김치30 부침가루10 깻잎5
danbaechubuchumuchim: 배추25 부추8 된장5 양념5 깨1
obeunpaengichijeujeon: 느타리버섯20 팽이버섯15 치즈12 부침가루10
deulkkaebeoseotsundubutang: 두부35 느타리버섯20 쪽파10 들깨4
hwangtaejuk: 쌀80 쪽파10 황태포10 당근6 깨1
danhobakkkuljorim: 단호박50
yeongeun-tangsu: 연근40 느타리버섯20 양파10 표고버섯10 소스10 당근6 식용유5
sigeumchi-yeongeun: 연근40 시금치35 산나물30 무30
yeongeun-chip-salad: 연근40 상추20 드레싱8
amondeubaengeopojorim: 진미채15 양념5 견과4
saelreodeuyeondubu: 두부35 상추20 토마토20 드레싱8 양념5
yeongeunchipyujasaelreodeu: 연근40 상추20 드레싱8
yangsongisigeumchichomuchim: 시금치35 무30 느타리버섯20 양송이버섯15
kwasaktteokchikin: 닭고기70 떡볶이떡30 식용유5
mandusagolguk: 만두60
gamabokkogui: 어묵20
chikeoridangammuchim: 단감30 무30 상추20 양념5 고춧가루1
goreugonjolrapija: 토마토20 치즈12 소스10
oksusudoneot: 옥수수캔12 식용유5
ttalgibol: 과자15
dakjeongyukchaesobokeum: 닭고기70 양파10 피망8 당근6
derisoseubeoseotgangjeong: 느타리버섯20 소스10 식용유5
deriyakkisunsalbangeo: 흰살생선60 소스10
dorajideulkkaebokeum: 도라지35 양념5 들깨4
donmeorigukbap: 쌀80
dugajihanipjeon: 가지40 돼지앞다리40 애호박15
dubuhuraideu: 닭고기70 두부35 식용유5
dusaeknamulmuchim: 산나물30
deulkkaekeurimsujebi: 느타리버섯20 생크림10 들깨4
ttangkongsaendeuppang: 빵45 생크림10 땅콩5
redeucheongyangchikin: 닭고기70 소스10 풋고추5 식용유5
maesangimchi: 완제품김치30 산나물30 무30 양념5
maekomkongnamuljanpamuchim: 콩나물30 고춧가루1
musogogibeoseotbap: 쌀80 무30 느타리버섯20
mucheongdoenjangbokeum: 무30 된장5
muneobeurokeolri: 브로콜리35 낙지25
bokjjamyeon: 쌀80 짜장가루10
buchugulguk: 굴25 부추8
beurokolrigapojingeochomuchim: 브로콜리35 오징어35 고추장5
beulruberisaendeuweipeo: 블루베리12 생크림10
sebalnamuldangamgeotjeoli: 단감30 산나물30
soegogipachaebaechubokeum: 소고기25 배추25 대파4
hateukonchijeugeuratang: 옥수수캔12 치즈12
sukjugematsalbokeum: 산나물30 숙주25 어묵20
syubideugui: 돼지앞다리60
seupaemkkaetipgui: 햄20 깻잎5
sigeumchinamuldeulkkaemuchim: 시금치35 산나물30 들깨4
ssameokneunbalhyoyeonipori: 오리고기65
ssamjangnattto: 콩15
agwisalkkanpunggi: 흰살생선60 소스10 식용유5 풋고추5 마늘4
agwisalpachaetwigim: 흰살생선60 식용유5 대파4
yangbaechusaengchaemuchim: 양배추20 고춧가루1
ogokkeuriseupirol: 과자15
origochujangtteokbokeum: 오리고기65 떡볶이떡30 고추장5
orissampachaemuchim: 오리고기65 대파4
oimiyeoknaengchae: 오이15 마른미역2
ojingeosaeutomatoseutyu: 오징어35 토마토20 새우20 콩15
jejusikkongguk: 무30 콩15
junghwachilrigwanja: 가리비45 소스10
jinmichaepaengibeoseotbokeum: 느타리버섯20 진미채15 팽이버섯15
chittoraep: 닭고기40 치즈12 밀가루10 상추20
chikeorikolrabimuchim: 상추20 고춧가루1
chipolresunsalkkochi: 소스10
kokoneotjelrigaitneunrichikokojuseu: 파인애플30
konsomeijingpiswibol: 흰살생선60 옥수수캔12 식용유5
pyeolchinsaeugui: 새우20
honghapdubutang: 두부35 조개살15
huraideusunsalagwi: 흰살생선60 식용유5
arongsataesagolguksomyeonsari: 소고기25 국수60 대파4
deriyakkijeyukbulgogi: 돼지앞다리40 양파10 소스10
dubutang: 두부35 느타리버섯20 팽이버섯15
tokpinggeuraenolra: 견과15
ttaksaeujjigae: 무30 새우20
ganjangmechurialjang: 메추리알30 양념5
galbideopbap: 쌀80 양파10
gamjaojingeojorim: 감자40 오징어35 양념5
gyeranhaembokeum: 달걀20 햄20
gogumatwigimweji: 고구마45 식용유5
gochujangsoebulgogi: 소고기25 고추장5 양념5
gokmulrolgwaja: 과자15
gonyakmyeonsari: 곤약30
gupnichikin: 닭고기70
geurilridwaejitonggui: 돼지앞다리40
kkareubomaekomdakbokeum: 닭고기70 떡볶이떡30 생크림10 소스10
kkorigomtanggukbap: 쌀80
kkongchipai: 밀가루20
yachaegeuratang: 감자40 브로콜리35 치즈12 당근6
nemohaemjeon: 햄20 부침가루10
neutaribeoseotbeurokolrimuchim: 브로콜리35 느타리버섯20
neutarisopachomuchim: 느타리버섯20 쪽파10 고추장5
doenjangsomyeon: 국수60 느타리버섯20 애호박15 된장5
dujeolkongnamulchomuchim: 콩나물30
deulkkaesaesongibeoseotjjim: 새송이버섯25 느타리버섯20 소스10 들깨4
redeugeulreobeu: 포도50
mandugamjajorim: 만두60 감자40 양념5
meksikotako: 상추20 토마토20 밀가루10
mokibeoseotbeikeonbokeum: 느타리버섯20 베이컨12 표고버섯10
musaengchaenamul: 산나물30 무30 고춧가루1
munsaetotsotbap: 쌀80 낙지25 해초25 새우20
miniaiseuchokoba: 아이스크림70 초콜릿8
miteupaseutabokeum: 파스타면45 소고기25 토마토소스15
babekyusoseujokbalbokeum: 족발80 소스10 피망8
basakwangsaeugui: 새우20 밀가루10
banmariuijeongseokbeoteokeureonchisijeuning: 닭고기70 버터6
baesaelreodeu: 배25 상추20
beoseotmuchaebap: 쌀80 무30 느타리버섯20
bunmojappyeojjim: 돼지갈비95 당면12
sagakhaemyachaebokeum: 햄20 양파10 피망8 당근6
saeujeotsundubujjigae: 두부35 새우20
sebalnamuloisaengchae: 산나물30 오이15
haiseutyu: 감자40 양파10 당근6
soegogimujjigae: 두부35 무30 소고기25
sukjumatsalgyeojachae: 숙주25 상추20 어묵20 오이15 소스10
sigeumchipimangbokeum: 시금치35 피망8
siwonhanjogakbae: 배50
ssalgwajasaendeu: 쌀20 생크림10
yangbaechuheukimjamuchim: 무30 양배추20 소스10 깨1
nagoyasikhicheumabusi: 쌀80 장어55 조미김2
eorinipdolnamulchomuchim: 산나물30 상추20 고추장5
oribeoseotgui: 오리고기65 새송이버섯25 느타리버섯20 양파10
ojingeomuneoeomukba: 오징어35 낙지25 어묵20
yubugukmul: 유부8
jajangjuk: 쌀80 감자40 짜장가루10 당근6
jjanjimayodeopbap: 쌀80 참치캔25
jjondeukbeuredeu: 빵45
chamnamulhobakmukmuchim: 묵60 산나물30 애호박15 양념5
chaesojjim: 단호박50 브로콜리35 배추25 느타리버섯20
karesoborobokeum: 소고기25 콩15 당근6 카레가루6
pasongsongsagolguk: 대파4 소고기25
hanukkwarigochujorim: 소고기25 꽈리고추10 양념5
hunjeorigeuratang: 오리고기65 감자40 치즈12
kiwisagwajuseu: 참다래40 사과25
galbimatbulgogi: 돼지앞다리40 양념5
gamjaoksusukonobeungui: 감자40 옥수수캔12 치즈12
gogumadonyukjjim: 고구마45 돼지앞다리40 양념5
godeungeokarekeoteulrit: 고등어60 밀가루10 카레가루6 식용유5
gochupapeurikadoenjangmuchim: 파프리카12 풋고추5 된장5
geurinhaemulsaelreodeu: 오징어35 새우20 조개살15
geurilcheukuhama: 닭고기70 양념5
gimjangsok: 무30 쪽파10 고춧가루1 양념5
kkareubonarachikinnyokki: 닭고기70 뇨끼50 감자40 생크림10 소스10
nakjidubuguk: 두부35 낙지25 미나리6
nobeulswirimpeukacheu: 새우20
dalgyalchaesobokeum: 양배추20 피망8 당근6
dakgogiganjangsoseujorim: 닭고기70 소스10 양념5
daksalmaeunjjim: 닭고기70 감자40 양념5
donyukyachaebulgogi: 돼지앞다리40 양배추20 양파10 당근6 양념5
dontekkiyangbaechuchae: 돼지앞다리40 양배추20 소스10
dongtaekkotgedoenjangguk: 명태45 꽃게25 된장5
dwaejiobeungui: 돼지앞다리40
dubuyuringisaelreodeu: 두부35 상추20 소스10 식용유5 풋고추5 양념5
deulkkaeyachaemuchim: 양배추20 오이15 소스10 당근6 들깨4
ttarogukbap: 쌀80 무30 대파4
tteokgalbigatgimchisotbap: 쌀80 돼지앞다리40 완제품김치30 산나물30
romeinsagwaorenjiyujacheongmuchim: 오렌지90 무30 사과25 상추20
memilguksugimchimuchim: 국수60 메밀면50 완제품김치30
musaengchaechomuchim: 무30 양념5
mukeunjideunggalbijorim: 돼지갈비95 완제품김치30
baekryeonchobap: 쌀80
beikeongamjaganjangjorim: 감자40 베이컨12 양념5
beurokolrisongibokeum: 브로콜리35 새송이버섯25 느타리버섯20
ppaenangsie: 밀가루15 버터6 달걀10
ppurichaesosaelreodeu: 연근40 우엉30 소스10 당근6
sagwadeuresingmechurialsaelreodeu: 메추리알30 사과25 상추20 드레싱8
sagwayogureuteusaelreodeu: 요구르트80 사과25 상추20
sebalnamuloigeotjeoli: 산나물30 오이15 고춧가루1
sujeremonhongcha: 오렌지20
sigeumchidanggeunnamul: 시금치35 산나물30 당근6
siraegidonyukjjim: 돼지앞다리40 삶은나물25 된장5 양념5
amondeuseoritaejorim: 콩15 견과4 양념5
yangpahureikeu: 과자15 양파10 식용유5
aeneutarigyeojasoseumuchim: 느타리버섯20 오이15 소스10
aehobakdonyukjorim: 돼지앞다리40 애호박15 양념5
aehobakkeuremimatsalbokeum: 어묵20 애호박15
yangbaechumulmiyeokchohoe: 양배추20 마른미역2
ojingeotwigimbong: 오징어35 식용유5
welchiseugeureipeu: 포도50
jeonbokpaseuta: 파스타면45 조개살15 마늘4
jinpaemgui: 햄20
jipgematsaltwigimgimmalitwigim: 어묵20 식용유5 조미김2
jipgematsaltwigimyangbaechukeyonejeu: 양배추20 어묵20 소스10 식용유5
cheongyangpungdwaejigogijjim: 돼지앞다리40 풋고추5 양념5
chikeoriremonsoseumuchim: 오렌지90 상추20 소스10
keureonchisaeuobeungui: 새우20 식용유5
tongdeodeokgangjeong: 도라지35 소스10
teuropikalkokopuding: 망고20 파인애플15
painabokadosaelreodeu: 상추20 파인애플15
poteitobangeo: 흰살생선60 감자40
pijajjondeulbolhotteokjjondeukbol: 떡볶이떡30 치즈12
hanalchijeudalgyalboki: 떡볶이떡30 달걀20 치즈12 고추장5
haembeogeogeuratang: 햄20 치즈12 소스10
mechurigonyakyeongeunjorim: 연근40 메추리알30 곤약30 양념5
jangeosaltwigim: 장어55 식용유5
janmyeolchissukgatnamulmuchim: 산나물30 잔멸치8
naengimuchimdoenjanggochujang: 고추장5 된장5
galbimatdakjanggakgui: 닭고기70 양념5
gogisanjeokjorim: 소고기40 양념5
golbaengisomyeon: 국수60
kkareuboppalgandakbokeum: 닭고기70 생크림10 소스10 식용유5
kkodeulmusaengchaemuchim: 무30
kkwarimokibeoseotjorim: 느타리버섯20 꽈리고추10 표고버섯10 양념5
nakgopsaeeolkeuntang: 곱창45 낙지25 새우20
dakdarisalbeoseotgui: 닭고기70 새송이버섯25 느타리버섯20
dakdarisalbabekyuhunjae: 닭고기70
dakbabekyusoseubokeum: 닭고기70 양파10 소스10
daepaegui: 돼지삼겹살65
dorajiyeotjangjorim: 도라지35 양념5
dotorimukbokeum: 묵60
donyukganjangjorim: 돼지앞다리40 양념5
donkocheuguk: 숙주25
dwaejigalbibunmoja: 돼지갈비95 당면12
dwaejiansimminiseuteikeu: 돼지앞다리40 소스10
dubusigeumchinamul: 시금치35 두부35 산나물30
maneuljjongdwaejigogitteokbokeum: 돼지앞다리40 떡볶이떡30 풋고추5 양념5
monggeulsundububeoseotdeulkkaetang: 두부35 느타리버섯20 들깨4
bangeonjoyeonsi: 단감50
baechudoenjangjorim: 배추25 된장5
buljokbalobeungui: 족발80 양념5
bukeunyangbaechuchomuchim: 양배추20
beurokolridonyukbokeum: 돼지앞다리40 브로콜리35 소스10
biennatteokyeotjangjorim: 소시지30 떡볶이떡30 양념5
sagwaabokadosaelreodeu: 사과25 상추20
samgyeopsosejibeoseotkaempinggui: 돼지삼겹살65 소시지30 느타리버섯20 파프리카12
saengkeurimkoreunepai: 밀가루15 생크림10
sebaldalraemuchim: 산나물30 양념5
somyeonchaesomuchim: 국수60 양배추20 오이15 당근6
soegogicheonggyeongchaegulsoseubokeum: 소고기25 얼갈이배추25 소스10
soegogipapeurikabokeum: 소고기25 파프리카12
sukseongoribabikyu: 오리고기65
agwisalmakeunjjigae: 흰살생선60 두부35 콩나물30
amondeuojingeochaemuchim: 오징어35 견과4
aiseukeurimwapeul: 아이스크림70
andongjjorimdak: 닭고기70 당면12 풋고추5 양념5
ojingeosilpaganghoe: 오징어35 쪽파10
albaechuoioigochu: 배추25 오이15 풋고추5
jeonbokbokeum: 느타리버섯20 조개살15 피망8
joraengibeoseotdeulkkaetang: 떡볶이떡30 느타리버섯20 들깨4
chijeugamjaroeseuti: 감자40 치즈12
chikindoria: 쌀80 닭고기70 치즈12 소스10
chipolrechikinkwesadai: 닭고기70 치즈12 밀가루10
chilridubutangsu: 두부35 소스10 식용유5
keuraemijuk: 쌀80 어묵20 당근6
kiwieumryo: 참다래40
todalsibokeum: 시금치35 토마토20
tongsamgyeopsalchaesososiji: 돼지삼겹살65 소시지30 파프리카12 양파10
paesyeonhureucheueumryo: 오렌지30
pongdyuseuteikeu: 치즈12 소스10
piswibajorim: 어묵20 양념5
haembeoseotbokeum: 느타리버섯20 햄20 양송이버섯15
heoniyujaremon: 오렌지20
hobakbuchimgae: 애호박15 부침가루10
hobakjeotgukjjigae: 두부35 새우20 애호박15
hwangchijeuppang: 빵45 치즈12 생크림10
heukdwaejiobeungui: 돼지앞다리40
olbanggaegeonjomukmuchim: 묵60 양념5
gangreungsikgogijjamppongdeopbap: 쌀80 돼지앞다리40 양배추20
yeondububuchumakeunguk: 두부35 부추8
tongsamgyeopseuteikeu: 돼지삼겹살65
ganjanghuraideuchikin: 닭고기70 소스10 식용유5 양념5
galbichibap: 쌀80 양념5
geonmuneochomuchim: 낙지25
gyeongjuppang: 빵45 팥10
gochumyeolchiminibap: 쌀80 잔멸치8 풋고추5
goldeukingchikinaenchipseu: 닭고기70 감자40 식용유5
guldububokeum: 두부35 굴25 부추8 양념5
gimchieomukbokeum: 완제품김치30 어묵20
kkomaksalchamnamulgeotjeoli: 산나물30 양념5 고춧가루1
kkolttugittangkongjorim: 땅콩5 양념5
kkotgebugak: 꽃게25 찹쌀25 식용유5
kkulkeik: 케이크45
nalchialmayodeopbap: 쌀80 드레싱8 조미김2
gukmuljjolboki: 떡볶이떡30 어묵20
danjjanmaepsokochikin: 닭고기70 소스10 식용유5
dakgogisobeureudeopbap: 쌀80 닭고기70 양념5
pyogogajisotbap: 쌀80 가지40 느타리버섯20 표고버섯10
dwaejibabikyudeopbap: 쌀80 돼지앞다리40 소스10
ttaengchokkareubonara: 파스타면45 돼지앞다리40 생크림10 소스10 풋고추5
tteokissokeomukchaesobokeum: 떡볶이떡30 어묵20
rigatonikeurimchijeugeuratang: 파스타면45 치즈12 생크림10 소스10
maekomojjubokeum: 주꾸미45 오징어35 양념5
myeongranmayopaseuta: 파스타면45 생크림10 조미김2
mujigaemukmalraengitwigim: 묵60 무30 식용유5
minigyeranganjangbap: 쌀80 달걀20 양념5 조미김2
minidongaseusaelreodeu: 양배추20 방울토마토12
myeolchiyuksu: 잔멸치8
beulruberiaepeulsaelreodeu: 사과25 상추20 블루베리12
bibyeomeokneunjajangbokeum: 쌀80 짜장가루10
sasaekpapeurikadoenjangmuchim: 파프리카12 된장5
soegogiaehobakjjim: 소고기25 애호박15
yangpadak: 닭고기70 양파10 소스10 식용유5
putgochusundae: 순대50 풋고추5
yakgochujangboki: 떡볶이떡30 어묵20 고추장5
yangsangchugwailsaelreodeudeuresingjong: 귤30 사과25 상추20 방울토마토12 드레싱8
janggaktwigim: 닭고기70 식용유5
jokbalchaesobokeum: 족발80 양파10 피망8 대파4
chwinamuljangajji: 산나물30 양념5
chyureoseusosijikkoji: 소시지30 식용유5
chijeutteokba: 떡볶이떡30 치즈12
taibeisaendeu: 빵45 햄20 생크림10
taenggeulppodeukhatdogeusaelreodeu: 소시지30 상추20 옥수수캔12
tomatochijeugeuratang: 토마토20 토마토소스15 치즈12
pachaeolrindaepaesamgyeopdeopbap: 쌀80 돼지삼겹살65 대파4
papeurikadoenjangchomuchim: 파프리카12 된장5 양념5
papeurikaoisaelreodeu: 오이15 파프리카12
pudingtomatosaelreodeu: 상추20 토마토20
hanipdubugaraage: 두부35 식용유5
haniptteokgalbideopbap: 쌀80 돼지앞다리40 소스10
hatpongdyuchikin: 닭고기70 치즈12 소스10 식용유5
haesanmulrijotto: 쌀80 오징어35 새우20 조개살15 생크림10
haemchijeuchiabata: 빵45 상추20 햄20 치즈12
haemchijeupitabeuredeu: 빵45 햄20 치즈12
melronppang: 빵45
geonsaeuaehobakbeoseotnamul: 산나물30 느타리버섯20 새우20 애호박15
musukchae: 산나물30 무30
sangchusagwamaesilsoseusaelreodeu: 사과25 상추20 소스10
sangchubiteuchojeoli: 상추20
gochunaengioijeolim: 오이15 풋고추5 양념5
gokmulseutik: 과자15
gomdolisyu: 밀가루15 생크림10 초콜릿3
gulrimmandubeurokeolribokeum: 만두60 브로콜리35 굴25 소스10
kkakdugijijim: 완제품김치30 돼지앞다리20
dalgogihuraideu: 흰살생선60 식용유5
dalraedorajijinmipomuchim: 도라지35 양념5
dakdanhobakjjim: 닭고기70 단호박50 양념5
daksalbeoseotbokeum: 닭고기70 느타리버섯20 양념5
dondeungppyeogimchitang: 돼지갈비95 완제품김치30
donyukgochujangjorim: 돼지앞다리40 감자40 고추장5
deulkkaegungchaenamul: 산나물30 들깨4
deulkkaebuchuyangpamuchim: 양파10 부추8 들깨4
manggaekkotsalsaelreodeu: 어묵20 상추20 드레싱8
medobikeukkulkeikeu: 케이크45 빵45 생크림10
mojjarelrabungeo: 빵45 치즈12
mukkaetipssam: 무30 깻잎5
muneokkaseu: 낙지25 밀가루10 식용유5
minimeipeulpikan: 밀가루20 견과4 버터6
sunsalgalchitwigim: 흰살생선60 식용유5
miniyangpaseutikpai: 치즈12 양파10
miyeoknaengchae: 어묵20 오이15 마른미역2
bajiraksundubudalgyaljjigae: 두부35 조개살15
budaedonyukyachaebokeum: 돼지앞다리40 완제품김치30 햄20 양파10
bunhongbaeknyeonchomukgimmuchim: 묵60 무30 조미김2
bibimmemilyachaemuchim: 메밀면50 양배추20 오이15 당근6
saeusaltomatobokeum: 토마토20 새우20
saengkeurimminikeureipeurol: 생크림10
soegogibaechubokeum: 소고기25 배추25 양념5
soegogibuchutang: 소고기25 부추8
seulraiseuorihaemgui: 오리고기65 햄20
ssukgataeneutarigochujangmuchim: 산나물30 느타리버섯20 고추장5
amondeuhodujorim: 양념5 견과4
asakoijangajji: 오이15 양념5
yeongeunchipgeurinsaelreodeu: 연근40 상추20 드레싱8
yogeoteukeurimchijeumojji: 찹쌀25 떠먹는요거트20 치즈12 생크림10
pamhaemjeon: 햄20 부침가루10
jejusikduruchigi: 돼지앞다리40 콩나물30 무30 대파4
jjukkumiduruchigi: 주꾸미45 낙지25 양배추20 대파4
jjeukkune: 닭고기70 소스10
chapssaltangsueo: 흰살생선60 찹쌀25 소스10 식용유5
chokobolgyeongwaryu: 초콜릿8 견과4
chikinkkaseuba: 닭고기70
chikinchijeubeulreok: 닭고기70 치즈12
chipolreoribabikyu: 오리고기65 소스10
kaseuterahatdogeu: 소시지30 빵45
keilnamulmuchim: 산나물30 상추20
kolripeulrawobokeum: 브로콜리35 버터6
keureonchidwaejiseutik: 돼지앞다리40 식용유5
paengibeoseotoksusubeoteogui: 느타리버섯20 팽이버섯15 옥수수캔12 버터6
poteitosaeugui: 감자40 새우20
pijatteok: 떡볶이떡30 햄20 토마토소스15 치즈12
pingkeuremon: 오렌지30
haemultteokbokeum: 오징어35 떡볶이떡30 새우20 양념5
honggesalchijeujuk: 쌀80 어묵20 치즈12
heukdwaejitongbabekyugui: 돼지삼겹살65
kkolttugijorim: 오징어30 양념5
gulsoseusukjubokeum: 산나물30 숙주25 소스10 부추8
olchaengimukmuchim: 묵60 옥수수캔12 양념5
ganjangbeoteodakgalbi: 닭고기70 떡볶이떡30 양배추20 버터6 양념5
gamgyulojingeoyeongeuntangsu: 연근40 오징어35 귤30 소스10 식용유5
geojeyujapuding: 오렌지30
geongondeuraebokeum: 삶은나물25
gogichaesojijim: 소고기25
gochuyachaechikin: 닭고기70 양파10 소스10 피망8 식용유5 풋고추5 양념5
gochuji: 풋고추5 양념5
golbaengissalguksumuchim: 쌀80 국수60 오이15
geurinpapayachaemuchim: 토마토20 땅콩5
gimchikongnamulbokeum: 콩나물30 완제품김치30
kkokkoobeungui: 닭고기70
nakjisukhoemuchim: 낙지25 미나리6
naengideulkkaeguk: 들깨4
deriyakkidaktteokbokeum: 닭고기70 떡볶이떡30 소스10
donyukjuk: 쌀80 돼지앞다리40 당근6
dolnamuldoenjangmuchim: 산나물30 된장5
dwaejigogigulsoseuchaesobokeum: 돼지앞다리40 얼갈이배추25 소스10 당근6
dwaejideungppyeosiraegi: 돼지갈비95 삶은나물25
dwaejisagolguk: 돼지앞다리25 대파4
tteokbokigeuratang: 떡볶이떡30 치즈12
maneulbabekyusuyuk: 소스10 마늘4
maneulsoseualsatae: 소고기40 소스10 마늘4
maneulhaemyachaebokeum: 햄20 양파10 피망8 마늘4
matsalpimangmuchim: 어묵20 피망8
maeunkkojieomukjjim: 어묵20 양념5
myeondubuchaesobokeum: 국수60 두부35
myeongtaeyeopchaekkwarigochubokeum: 명태45 꽈리고추10
modeumjeonhansang: 흰살생선60 돼지앞다리40 어묵20 애호박15
mojjarelrabitaminsaelreodeu: 방울토마토12 치즈12 산나물20 드레싱8
mukeunjisamgyeopsalbokeum: 돼지삼겹살65 완제품김치30
mulgyeolkaljipdwaejigui: 돼지앞다리40
mulparaekonjeon: 옥수수캔12
miniwapeulgamja: 감자40 식용유5
minmulsaeujijim: 무30 새우20
bajildalgogichijeukeurimgui: 흰살생선60 치즈12 생크림10
ppuringdonpaichijeubol: 돼지앞다리40 치즈12 식용유5
ppeuttibananapaundeu: 케이크45 바나나30
samgyenokduyeongyangjuk: 쌀80 닭고기30
sobulgogibeoseotjeongoltang: 소고기25 느타리버섯20 당면12
sujegeonparaedeulgireumbokeum: 마른미역2 식용유5
sujebinyokki: 뇨끼50 느타리버섯20 생크림10 소스10
sundubugulguk: 두부35 굴25 부추8
sunsalrotiserichikinbokeum: 닭고기70
silgonyakgolbaengichomuchim: 곤약30 조개살15
achaetwigimgimmali: 고구마20 당근6 식용유5 당면12
orientalsukjusaelreodeu: 숙주25 상추20 드레싱8 양념5
janmyeolchiyeotjangjorim: 잔멸치8 양념5
jinmiojingeochaemuchim: 오징어35 고추장5
jjondeuksaendeukeuraekeo: 과자15 생크림10
chapssalkwobaroutangsu: 돼지앞다리40 찹쌀25 소스10 식용유5
karedaksaltwigim: 닭고기70 카레가루6 식용유5
kokobaeng: 닭고기70 양송이버섯15 소스10
kongnamulkeuraemimuchim: 콩나물30 어묵20
keureonchiheonisaeugangjeong: 새우20 소스10 식용유5
keurimchikinseutyu: 닭고기70 감자40 브로콜리35 생크림10 당근6
keunmyeolchiyachaechomuchim: 양파10 잔멸치8 풋고추5
tomatodaeguseuteikeu: 흰살생선60 토마토20 토마토소스15
tomatoorenjigui: 오렌지90 토마토20
tongmaneuldwaejigogibokeum: 돼지앞다리40 양념5 마늘4
peseuchyuripijappang: 빵45 햄20 토마토소스15 치즈12
pyogobeoseotcheonggyeongchaebokeum: 얼갈이배추25 느타리버섯20 표고버섯10
hyeonmibeoseotssalbap: 쌀80 느타리버섯20
hobakdubutojangjjigae: 두부35 애호박15
anseongjangteogukbap: 쌀80 콩나물30 삶은나물25
dalgyalseusidoneot: 쌀80 오이15
biseukit: 밀가루20 버터6
gamabokkoyachaejorim: 어묵20 양파10 당근6 양념5
galrikgambaseupenne: 파스타면45 새우20 마늘4
gamjadubuganjangjorim: 감자40 두부35 양념5
kkotgalbisaludaeseuteikeusaelreodeu: 소고기40 상추20 드레싱8
nakjiyachaechijeutteokjjim: 떡볶이떡30 낙지25 치즈12
neutariheukimjasoseumuchim: 무30 느타리버섯20 소스10 깨1
danbaechuyeolmumuchim: 열무50 배추25 된장5
dakgogichijeutteokgeuratang: 닭고기70 떡볶이떡30 치즈12
daksalbulgogi: 닭고기70 당근6 양념5
ttaengchomyeolchibeomurinbap: 쌀80 잔멸치8 풋고추5
daepakeurimchijeusogeumppang: 빵45 치즈12 생크림10 대파4
deriyakkidaksaljorim: 닭고기70 소스10
dwaejiganjangjumulreok: 돼지앞다리40 양파10 양념5
dwaejigalbigimchijeongol: 돼지갈비95 두부35 완제품김치30 느타리버섯20
deungsimgogitwigim: 돼지앞다리40 식용유5
remonkeurimgesalbol: 어묵20 생크림10 식용유5
romeinoissam: 상추20 오이15
masaelreodeu: 연근30 상추20 드레싱8
maseukapotechijeusyu: 치즈12 생크림10
maekomdonyuktteokjorim: 돼지앞다리40 떡볶이떡30 양념5
myeongtaesalpaseulrijeon: 명태45
minionmemilsoba: 메밀면50 유부8
minikacheukonsomepaudeo: 돼지앞다리40 식용유5
babikyusuyuk: 돼지앞다리60 소스10
bamjuk: 쌀80
beoseotdonbulgogi: 느타리버섯20 팽이버섯15
beoseotsujebideulkkaeguk: 느타리버섯20 들깨4
bukgyeongoribabikyu: 오리고기65
buldakchikinmyeon: 닭고기70 소스10
bukeunssalbap: 쌀80
beurokolrichamchimayomuchim: 브로콜리35 무30 참치캔25
beulruberiraiseueopbap: 쌀80 블루베리12
beulruberiaenchijeukyubeu: 블루베리12 치즈12
biennasosijieomukbokeum: 소시지30 어묵20
bipeutomatoseutyu: 감자40 토마토20 당근6
samgakchyureoseugwaja: 과자15
sangchupasaengjeoli: 상추20 양념5 대파4 고춧가루1
soegogiyangbaechugukdangmyeon: 소고기25 양배추20 당면12
sukjunamulbuchujjim: 산나물30 숙주25 부추8 양념5
sukjujangajjimuchim: 숙주25
seuteuroberipai: 딸기12
sigeumchideulkkaegarumuchim: 시금치35 들깨4
silpaganghoe: 쪽파30 고추장5
ssameokneunoriseulraiseugui: 오리고기65
albamppang: 빵45 깨1
yaleunkaredonyukbokeum: 돼지앞다리40 양파10 카레가루6 양념5
yangpatwigim: 양파10 식용유5
eonieonsogeumppangdogeu: 빵45 소시지30 양파10
eolgaligochujangmuchim: 얼갈이배추25 배추25 고추장5
yeongeunyujachamkkaesaelreodeu: 연근40 상추20 소스10 깨1
ojingeosaeutang: 오징어35 무30 새우20
ongsimimechurialsogogibokeum: 메추리알30 양념5
yujacheongdakwingtwigim: 닭고기70 소스10 식용유5
jeonbokjangjorim: 메추리알30 조개살15 양념5
ohyangjokjjim: 족발80
jeyukdoenjangguikkaetipchae: 돼지앞다리40 깻잎5 된장5 양념5
jejumomguk: 돼지앞다리40
jinpaembuchim: 햄20 부침가루10
chikinkarebokeumudong: 우동면130 닭고기70 카레가루6 양념5
chipolreoribabekyupaseutamyeon: 오리고기65 파스타면45 소스10
karegamjahwanggeumalkacheu: 감자40 메추리알30 카레가루6 식용유5
kodarisunsaltwigim: 명태45 식용유5
kyubeukodaritteokgangjeong: 명태45 떡볶이떡30 소스10 식용유5
tongdarichikin: 닭고기70 식용유5
pochunssalgwaja: 쌀80
pyogobeoseotsaeujangjorim: 느타리버섯20 새우20 표고버섯10 양념5
pusilripennenaengpaseuta: 파스타면45
hanudeungsimkyubeu: 소고기25
haemuljajangbokeumudong: 우동면130 오징어35 새우20 짜장가루10 소스10
haemmodeumjeongol: 두부35 소시지30 느타리버섯20 햄20
hwaiteubutseppang: 빵45 생크림10
hwangpomukmuchim: 묵60 미나리6 조미김2
hunjeyeoneoseuteikeusotbap: 쌀80 연어35
bolkeinooriseuteikeu: 오리고기65 치즈12 소스10
gajigochujangbulgogi: 돼지앞다리40 가지40 고추장5
gajieomukchaebokeum: 가지40 어묵20 양념5
galbireikkudak: 닭고기70 양념5
gogiwanjaeohyanggaji: 가지40 소스10
saeukkochibeoteogui: 가리비45 새우20 버터6
gwangeoboltomatoyangsangchusaelreodeu: 흰살생선60 상추20 토마토20 식용유5
geundaedoenjangbokeum: 된장5
nachyomatchikin: 닭고기70 과자15 식용유5
norangpapeurikassam: 상추20 파프리카12
dakgaejangguk: 닭고기70 삶은나물25 대파4
deriyakkisosijitteokbokeum: 소시지30 떡볶이떡30 소스10
dwaejigogibulbaek: 돼지앞다리40 양념5
ragupusilribokeum: 파스타면45 토마토소스15
rigatonitomatochijeugeuratang: 파스타면45 토마토20 토마토소스15 치즈12
matsalpaengibokeum: 어묵20 느타리버섯20 팽이버섯15
maekomgamabokko: 어묵20 양념5
modumchaesosukhoe: 브로콜리35 배추25 느타리버섯20 당근6
mokibeoseotnamul: 산나물30 느타리버섯20 표고버섯10
minmulsaeuyeolmujijim: 열무50 새우20
biennamechuribokeum: 메추리알30 소시지30 소스10
ppuringdubutwigim: 두부35 치즈12 식용유5
sagolgukmul: 소고기25
samgyeopsosijigui: 돼지삼겹살65 소시지30
samchisiraegimujorim: 삼치75 무30 삶은나물25
saesongibeoseotgamjabokeum: 감자40 새송이버섯25 느타리버섯20
saeumodeumjuk: 쌀80 느타리버섯20 새우20 부추8 당근6
saeukeurimsaelreodeu: 상추20 새우20 생크림10 소스10 식용유5
seomchodeulkkaemuchim: 산나물30 들깨4
sebalnamulbeoseotjeon: 산나물30 느타리버섯20
solteukaramelyakgwakkanulre: 밀가루15 버터6
sundubujjabaki: 두부35 고추장5 양념5
sutbuldwaeji: 돼지앞다리40
seuwiteukonpongdyuhambakbol: 소고기25 옥수수캔12 치즈12 소스10
ssalkeureonchisaeu: 쌀80 새우20 식용유5
asaiberijuseu: 블루베리30
aeneutarideulkkaebokeum: 느타리버섯20 소스10 들깨4
eomukdangmyeonbokeum: 어묵20 당면12 양념5
yeongeunchojeoli: 연근40
ojingeogamjagochujangjorim: 감자40 오징어35 고추장5
yujasaendeu: 밀가루15 생크림10
janggaknokdusamgyejuk: 쌀80 닭고기70
junghwapungsukjubokeum: 돼지앞다리40 숙주25 부추8
jjajangdakbulgogi: 닭고기70 양파10 짜장가루10 소스10
chamnamulorientalgeotjeoli: 산나물30 드레싱8 양념5
chokoneocheu: 초콜릿8 견과4
chikingogumageuratang: 닭고기70 고구마45 치즈12
kaseuterakkwabaegippang: 빵45
kaljipgunbam: 견과30
kenteokidubu: 닭고기70 두부35 식용유5
kongnamulmatsalgyeojachae: 콩나물30 상추20 어묵20 소스10
keureonchibiksaeuobeungui: 새우20 밀가루10
keurimmayochikinwejigamja: 닭고기70 감자40 생크림10 소스10 식용유5
teuropikalgwaileideu: 망고20 파인애플15
papeurikapyogobokeum: 느타리버섯20 파프리카12 표고버섯10
pusilrihurangkeujorim: 파스타면45 소시지30 토마토소스15
hanunakjibeoseotjjigae: 소고기25 낙지25 느타리버섯20
hatchijeukkwasakchikin: 닭고기70 치즈12 식용유5
hunjebulmakchangbokeum: 곱창45 양념5
yeoneopoke: 쌀80 연어35 오이15
rajeuberikeuraunpai: 밀가루20 딸기12 버터6
daehatwigim: 새우20 식용유5
bokeumgimchisoborodeopbap: 쌀80 완제품김치30 소고기25
yureopsangchumojjarelrasaelreodeu: 상추20
chijeuolragansaeu: 새우20 치즈12
ganjangmaneulbanmarichikin: 닭고기70 소스10 양념5 마늘4
geonparaeobeungui: 마른미역2
godeungeogimchimali: 고등어60 완제품김치30
deulgireumbuchujang: 부추8 양념5
kkaetipsundeulkkaebokeum: 깻잎5 들깨4
dakbulgogimayodeopbap: 쌀80 닭고기70 드레싱8 양념5 조미김2
dongbumukyachaemuchim: 묵60 오이15 당근6 양념5
dubutendeomayodeopbap: 쌀80 두부35 드레싱8 식용유5
ttangkongbokeum: 견과15
raemsyoldeoraekseuteikeu: 소고기40 소스10
maneulgochuchikin: 닭고기70 식용유5 풋고추5 마늘4
machedoniasaelreodeu: 오렌지20 사과25 참다래20
maeunojingeoeomukbokeum: 오징어35 어묵20 양념5
maekombudeuleomukgamjajorim: 감자40 어묵20
muneobolmayogui: 낙지25 소스10 드레싱8
miyeoktomatonaengchae: 토마토20 마른미역2
basakhuraideubong: 닭고기70 식용유5
bandaltteok: 떡볶이떡30
banbantteoktwigim: 떡볶이떡30 식용유5 양념5
balsamikmakaronisaelreodeu: 파스타면30 상추20 드레싱8
boksungatansansu: 복숭아20
bokeumgimchiudong: 우동면130 완제품김치30
bolkeinowing: 닭고기70 소스10
samgyeophanipseuteikeu: 돼지삼겹살65
saeugacheudong: 쌀80 새우20 양파10 식용유5
saengseonmujorim: 흰살생선60 무30 양념5
syainkokomilgampuding: 포도50 귤30
jamongcheongeideu: 오렌지30
sigeumchijukkumimuchim: 주꾸미45 시금치35
sirieolyeongeunchipgogumamattang: 고구마45 연근40 과자15
aiseumojji: 아이스크림70 찹쌀25
aepeulkeurimbol: 빵45 사과25 생크림10
yangbaechuyujamuchim: 양배추20 소스10
eolkeundalgyaldangmyeonguk: 당면12 달걀20
okkonomiyakkikkaseu: 소스10 드레싱8
orientalpaseuta: 파스타면45
oideulkkaesoseumuchim: 오이15 소스10 들깨4
jangteohaejangguk: 콩나물30 삶은나물25
jinmimusaengchaemuchim: 무30 진미채15
cheukemono: 무30 오이15
chijeukeureonchibol: 치즈12 식용유5
chikingulraswisinamonbageteu: 닭고기70 감자40 빵20 파프리카12
chikinjorim: 닭고기70 소스10 식용유5 양념5
karejuk: 쌀80 감자40 당근6 카레가루6
keuraemigyeojanaengchae: 어묵20 양배추20 오이15 소스10
keurimjjamppongmunmojaboki: 오징어35 떡볶이떡30 새우20 생크림10 소스10
tongsalansimkkochi: 닭고기70
teuropikaleumryo: 오렌지30
pogalbi: 돼지갈비95 양념5
pihonghapmiyeoktang: 조개살15 마른미역2
hanuhandonwanjagui: 소고기25
hobakbeombeok: 애호박15 콩15 팥10
hongjinmipomuchim: 오징어20 고추장5
hoedoligamja: 감자40 식용유5
huraideuojingeo: 오징어35 식용유5
baekryeonchomuksagwamuchim: 묵60 사과25
gapojingeoguk: 오징어35 무30
neocheu: 견과15
gettakjigeuratang: 어묵20 치즈12
gondeuredeulkkaebokeum: 삶은나물25 들깨4
gimmatsalmuchim: 어묵20 조미김2
kkaesoseuojingeochamnamulsaelreodeu: 오징어35 산나물30 소스10 깨1
kkwarigematsaljeon: 어묵20 꽈리고추10 부침가루10
bihugaseu: 소고기40 소스10 식용유5
neobianigyerangui: 달걀20
nokchagulbi: 흰살생선60
nunkkotchijeutteokbokeum: 떡볶이떡30 치즈12
danbaechudaehapsaljorim: 배추25 된장5
dakbaljeyukbokeum: 닭고기70 돼지앞다리40 양념5
daksalchijeutteokbokeum: 닭고기70 떡볶이떡30 치즈12
dakchijeutteokgalbi: 닭고기70 돼지앞다리40 치즈12
dotorimukjjim: 묵60 양념5
donyukminiseuteikeu: 돼지앞다리40 소스10
donhunjeyachaejjim: 돼지앞다리40 숙주25 양배추20
rojebuldakjjim: 닭고기70 당면12 생크림10 소스10
maneulsigeumchibokeum: 시금치35 마늘4
maeunjokbaljjim: 족발80 콩나물30 떡볶이떡30 양념5
musaengchaeppalgang: 무30 고춧가루1
minidongraepajeon: 오징어35 쪽파10
balahyeonmikonggwaja: 콩15
beibijukkumibeurokolrichohoe: 주꾸미45 브로콜리35
bukchaeroseuteuchikin: 닭고기70
bulgogipajeon: 소고기25 쪽파10
beurokeolrigochujangmuchim: 브로콜리35 고추장5
sujesosejitteokbokeum: 소시지30 떡볶이떡30 소스10
sujeobeunseuteikeu: 소고기40 소스10
sunsalpoteitosamchigui: 삼치75 감자40
seulraiseujeonbokseuteikeu: 조개살15 버터6
ssukbujaenginamulbokeum: 산나물30
aseuparageoseudakgogijorim: 닭고기70 양념5
ansimhaemjeon: 햄20 부침가루10
aeneutarideulkkaemuchim: 느타리버섯20 들깨4
yangsongibeoseotbeurokolrimuchim: 브로콜리35 느타리버섯20 양송이버섯15
eolkeunbaechutguk: 배추25 대파4 고춧가루1
origogipaseuta: 오리고기65 파스타면45
oribabekyugui: 오리고기65
orihanipseuteikeu: 오리고기65
osaekorissam: 오리고기65
ojingeobeurokolrioi: 브로콜리35 오징어35 오이15
ojingeogamabokkoba: 오징어35 어묵20
oksususyukeurimchapssaldoneot: 찹쌀25 옥수수캔12 생크림10
wandangmyeon: 만두30 국수40
jjukkumidakgalbiseteu: 닭고기70 주꾸미45 떡볶이떡30 낙지25 양배추20
jadujaempai: 밀가루20 포도30
jukkumiminarisukhoe: 주꾸미45 미나리6
chamnamuldotorijeon: 산나물30
chokochipppangteuwiseuteu: 빵45 초콜릿8
kenteokichikinhyeongdubu: 닭고기70 두부35 식용유5
kongnamulduruchigi: 돼지앞다리40 콩나물30 대파4
kongbijinaengigimchibujjigae: 완제품김치30 콩15
torandeulkkaeguk: 들깨4
tomatomojjasaelreodeu: 토마토20
tomatososeudonyukjorim: 돼지앞다리40 토마토소스15
tomatosigeumchibokeum: 시금치35 토마토20
tomatojeyukbokeum: 돼지앞다리40 토마토20
pasongsongojingeobol: 오징어35 식용유5
painaepeuljeyukbokeum: 돼지앞다리40 파인애플15
paengibeoseotsoegogiguk: 소고기25 느타리버섯20 팽이버섯15
pyeonyukgalbimatjorim: 양념5
pusilrissoyabokeum: 파스타면45 소시지30
hanubulgogijuk: 쌀80 소고기25 부추8 당근6
sogogibulbaek: 양파10 양념5
hanuinsamguk: 소고기25
haemulkkoji: 가리비45 오징어35 새우20
heonieomukgangjeong: 어묵20 소스10 식용유5 땅콩5
hwadeokori: 오리고기65
hwanggeumyangpadonteki: 돼지앞다리40 양파10
huraideukkochi: 닭고기70 식용유5
remonmodeumhaesanmulsaelreodeu: 가리비45 오징어35 새우20 상추20
gimchibuchim: 완제품김치30 부침가루10
danhobaksaengkeurimbeombeok: 단호박50 생크림10
borasaekgwachaejuseu: 포도40
minarisotbap: 쌀80 미나리6
gacheudongsoegogideopbap: 쌀80 소고기25 양파10
gyeranttaengchoeomukpajeon: 돼지앞다리40 달걀20 어묵20 풋고추5
gogumachijeubeulreokgacheu: 고구마45 치즈12 식용유5
golbaengimiyeokgarakguksumuchim: 국수60 마른미역2
gommoyangmanju: 밀가루15 팥10
kkotmatsalaeneutaribokeum: 느타리버섯20 어묵20
kkulmatdwaejikkochi: 돼지앞다리40 양념5
neutarideulkkaenamul: 산나물30 느타리버섯20 들깨4
dangamgeotjeoli: 단감30 부추8 고춧가루1
dakgalbigogumabokeum: 닭고기70 고구마45
dakdarisalpokchap: 닭고기70 소스10 피망8
daepajokbalsalbokeum: 족발80 양념5 대파4
dolnamulorenjisaelreodeu: 오렌지90 산나물30
dwaejigogiyeotjangjorim: 돼지앞다리40 양념5
dwaejigogichaesogochujangbokeum: 돼지앞다리40 양배추20 애호박15 고추장5
doenjangkkotgetang: 무30 꽃게25 된장5
dubuguibulgogi: 두부35 소고기25 양념5
dipsaengchokomojji: 떡볶이떡30 찹쌀25 초콜릿8
ttalginurungjigwaja: 쌀80 딸기12
ttalgiminisaendeuppang: 빵45 딸기12 생크림10
romeinsangchupapeurika: 상추20 파프리카12
matdongsanbunsikkkochi: 소시지30 떡볶이떡30 땅콩5
mechurialkonsaelreodeu: 메추리알30 옥수수캔12 드레싱8
mojjarelrabolsaelreodeu: 상추20 방울토마토12 치즈12
moksalmaesilyeotjangjorim: 돼지목살60 양념5
ranggeudeusya: 밀가루15 버터6
bananayogeoteusaelreodeu: 바나나30 상추20 떠먹는요거트20
bokeummyeon: 양배추20 소스10 당근6
bokeumbapgeuratang: 쌀80 치즈12
buchuhonghaptang: 조개살15 부추8
buldakmatsundubujabaki: 닭고기70 두부35
beurokolrisaeu: 브로콜리35 새우20 소스10
beurokolrissam: 브로콜리35
sagwayangbaechumuchim: 사과25 양배추20
samgyeopduruchigidubu: 돼지삼겹살65 두부35 완제품김치30
saeukkanpunggi: 새우20 소스10 식용유5 풋고추5 마늘4
sebalnamultomatogimchi: 완제품김치30 산나물30 토마토20 고춧가루1
sogogigochujangboki: 떡볶이떡30 고추장5
sosijigyeranbuchim: 소시지30 달걀20 부침가루10
gwailseuteikeu: 파인애플15 소스10
sukjudwaejigogibulgogi: 돼지앞다리40 산나물30 숙주25 양념5
sundubudeulkkaeguk: 두부35 들깨4
sutbulbabekyuori: 오리고기65
sutbuljikhwagui: 돼지앞다리40
siraegideulkkaetang: 삶은나물25 들깨4
yangbaechubeikeongui: 양배추20 베이컨12
yangbaechuyachaebokeum: 양배추20 양파10 당근6
yeondubuinsamnaengchae: 두부35 오이15
oiseutikbuchumuchim: 오이15 부추8 고춧가루1
jameikagupdak: 닭고기70
jeonjusikdwaejimulgalbi: 돼지갈비95 콩나물30 당면12
kalsyumganghwadanhobakssalbap: 쌀80 단호박50
kenteokidubuneoget: 두부35 식용유5
kodarideriyakkitwigim: 명태45 소스10 식용유5
keuraenberigyeongwaryujorim: 견과4
takoyakkimuneoppang: 빵45 낙지25 소스10
daepabeikeonkeurimchijeu: 베이컨12 치즈12 생크림10 대파4
haemuljjamppongdangmyeonguk: 오징어35 당면12
heoniseuwiteupoteito: 고구마45 식용유5
gochujjim: 밀가루10 풋고추5 양념5
bulgogipoketppang: 빵45 소고기25
sundububukeoguk: 두부35 북어15
yachaegogiwanjagui: 당근6
yeongeunbeoseotjorim: 연근40 느타리버섯20 표고버섯10 양념5
keureonchitangsueogangjeong: 흰살생선60 소스10 식용유5
asaibol: 바나나30 딸기12
sutbulgimchichijeugui: 돼지앞다리40 완제품김치30 치즈12
galbimatjanggakgui: 닭고기70 양념5
gyeranchaesogui: 달걀20 느타리버섯20 당근6
gogumachijeudakgui: 닭고기70 고구마45 치즈12
gondeuredeulgireumbokeum: 산나물30 삶은나물25
sirieolyogureuteusaelreodeu: 요구르트80 과자15
guleomukmuchim: 굴25 어묵20
daehaguiwagapojingeosukhoe: 오징어35
nakgopsaejeongol: 곱창45 낙지25 새우20 대파4
nakjisigeumchimuchim: 시금치35 낙지25
norankongjorim: 콩15 양념5
dangamkkakdugi: 단감30 완제품김치30 무30
dakgogimukeunjijjim: 닭고기70 완제품김치30
daegupojeon: 흰살생선60 부침가루10
daepaeorisukjugulsoseugui: 오리고기65 숙주25 소스10
dwaejiudongbulgogi: 우동면130
dubumyeongranjeotguk: 두부35
ttottiassam: 밀가루10
rupinibinbap: 쌀80 콩15
maekomsundubu: 두부35 양념5
meranjjajangboki: 메추리알30 떡볶이떡30 짜장가루10 소스10
muparaesaengchae: 무30
muneoppolppogui: 감자40 낙지25 파프리카12
muneokeoteulret: 낙지25 밀가루10 식용유5
bassakbulgogigui: 소고기25
bamchapssalbap: 쌀80 찹쌀25
baesaenggangcha: 배25
baekhapguk: 조개살15 대파4
beoteokeureonchiobeundakdari: 닭고기70 버터6
beigeulkeurimchijeugui: 치즈12 생크림10
budeuleomukbiennajorim: 소시지30 어묵20 양념5
bunmojajjorimdak: 닭고기70 당면12 양념5
biennasosijipaseutabokeum: 파스타면45 소시지30 토마토소스15
samsaekseolgi: 떡볶이떡30
napolritanssoya: 파스타면45 소시지30 소스10 피망8
sogalbijangteogukbap: 쌀80 삶은나물25
sogogioinamul: 산나물30 오이15
sogogiikbim: 소고기40 양념5
sosijipumeunpeseuchyuri: 소시지30
sujeyeoneoguisaelreodeu: 연어35 상추20
dwaejigogihaejangguk: 돼지앞다리40 콩나물30 삶은나물25
silpasukchae: 산나물30
busimaenppangbeoteo: 빵45 버터6
aehobakmyeongranguk: 애호박15
yangpaeodubujeonbokeum: 두부35 양파10 양념5
putgochupyeonmaneul: 풋고추5 마늘4
ekkeulreeo: 밀가루15 생크림10 초콜릿8
yeongeundeulkkaejorim: 연근40 소스10 들깨4
yeongeuntwigimyeotjangjorim: 연근40 식용유5 양념5
oribabekyuchaesogui: 오리고기65 느타리버섯20 파프리카12 양파10
osaekomijeon: 애호박15 당근6 부침가루10 달걀20
ojingeojjamppongchikin: 닭고기70 오징어35 소스10 식용유5
ohyangdonyukyachaejjim: 돼지앞다리40 얼갈이배추25 느타리버섯20
yangkkochijipoksusuonmyeon: 양배추20 옥수수캔12
tomatoorenjisaelreodeu: 오렌지90 상추20 토마토20 방울토마토12 드레싱8
tomatoyogeoteusaelreodeu: 토마토20 떠먹는요거트20 오이15 방울토마토12 드레싱8
dubudonyukjorim: 돼지앞다리40 두부35 소스10 양념5 대파4 고춧가루1
karehaiseubap: 쌀80 감자40 당근6 카레가루6
daepaesamgyeopsalcheonggyeongchaebokeum: 돼지삼겹살65 얼갈이배추25 소스10 마늘4
sujehanuseuteikeu: 소고기40
daktteokderiyakkigui: 닭고기70 떡볶이떡30 소스10 대파4
chamchimuchim: 참치캔25 오이15 양파10 고추장5 양념5 깨1
dakgogigamjaobeungui: 닭고기70 감자40
memilmukdeulgireummuchim: 묵60 메밀면50 쪽파10 양념5 조미김2
mulgimguk: 굴25 대파4 조미김2
biennachijeutteokjorim: 소시지30 떡볶이떡30 치즈12 양념5
dakgogidangmyeonjorim: 닭고기70 당면12 당근6 양념5 대파4
yangnyeommoksalgui: 돼지목살60 양념5
kkulmaneulchikin: 닭고기70 식용유5 마늘4
maekomchijeuchibap: 쌀80 치즈12
sogogigochujangbokeum: 고추장5 양념5 견과4
tteokgalbitteokbokeum: 돼지앞다리40 떡볶이떡30 소스10 피망8 양념5
cheonggyulpai: 귤30 생크림10
beuredideuswirimpeukkochi: 새우20 밀가루10 식용유5
sogogibeoseotdeulkkaetang: 느타리버섯20 표고버섯10 대파4 들깨4
myeongrandalgyaljuk: 쌀80 쪽파10
japchaeeomukganjangjorim: 어묵20 당면12 양념5
kkwarieomukganjangjorim: 어묵20 꽈리고추10 양념5 깨1
gochujangdakjjim: 닭고기70 감자40 고추장5 양념5 대파4
malchakeurimratte: 우유80 생크림10
gimmalihatbatwigim: 식용유5 조미김2
tteokgalbideopbap: 쌀80 돼지앞다리40 양파10 쪽파10 소스10
yangbaechuureongssam: 양배추20 조개살15 된장5
beikeontteokbokeum: 떡볶이떡30 베이컨12 양파10 피망8 양념5
mokibeoseotnaengchae: 느타리버섯20 오이15 파프리카12 표고버섯10 소스10
dalgogikaregui: 흰살생선60 카레가루6
dolnamulyujamuchim: 산나물30 무30 소스10
bitamintomatomuchim: 토마토20 방울토마토12 드레싱8
pyogodonyuktangsu: 돼지앞다리40 느타리버섯20 오이15 표고버섯10 소스10 당근6 식용유5
bajiraksalchomuchim: 조개살15 오이15 미나리6 고추장5 깨1
jasaekgogumachaltteok: 고구마45 떡볶이떡30
beoteogalrikkeuraemigui: 어묵20 버터6 마늘4
dubuhobakjeotguk: 두부35 새우20 애호박15 풋고추5
hurigakemyeolchibap: 쌀80 잔멸치8 당근6 조미김2 깨1
gimgarudanmujibap: 쌀80 단무지12 조미김2
oksusuoisaelreodeu: 오이15 옥수수캔12 드레싱8
aehobakkeoteulret: 애호박15 밀가루10 식용유5
dwaejigalbitwigim: 돼지갈비95 식용유5
sunsalgochujangsoseudakjorim: 닭고기70 소스10 고추장5 깨1
bulgogiyachaesaelreodeu: 소고기25 상추20 오이15 드레싱8 양념5
samgakeomuktwigim: 어묵20 당근6 식용유5 대파4
ppuringkeuleomukchaetwigim: 어묵20 치즈12 식용유5
soegoginakjibeoseotguk: 무30 소고기25 낙지25 느타리버섯20 팽이버섯15 대파4
buchuyangbaechugeotjeoli: 양배추20 부추8 고춧가루1
saeudimseomjjim: 만두60 새우20
sunsalyangnyeomjokjjim: 족발80 떡볶이떡30 양념5 대파4
dakyachaegochujanggui: 닭고기70 양파10 피망8 고추장5 양념5
mulmandusaelreodeu: 만두60 상추20 오이15 드레싱8 당근6 양념5
donyukpimangbokeum: 돼지앞다리40 양파10 소스10 피망8
saealmandugogijorim: 만두60 양파10 소스10
yangsongijunghwabokeum: 느타리버섯20 양송이버섯15 파프리카12 소스10
eolkeunbaechuguk: 배추25 된장5 대파4
eolkeunhobakjjigae: 돼지앞다리40 두부35 애호박15 고추장5
ueongchaesobap: 쌀80 우엉30 느타리버섯20 쪽파10 표고버섯10 당근6
buchuyangpadeulkkaemuchim: 양파10 부추8 들깨4
dachaetomatosaengchae: 토마토20 고춧가루1
gajisaeubokeum: 가지40 새우20 양념5 대파4
sundubunaengchae: 두부35 어묵20 오이15 소스10
hanusukjuguk: 소고기25 숙주25 대파4
dakgogitteokgangjeong: 닭고기70 떡볶이떡30 소스10 식용유5 땅콩5
sosijichijeurolppang: 빵45 소시지30 치즈12
makaronikonmayobeombeok: 오이15 옥수수캔12 드레싱8 당근6
pyeonyukderisoseujorim: 돼지앞다리40 소스10
aehobakdeulkkaenamul: 산나물30 애호박15 들깨4
moksalseuteikeusaelreodeu: 돼지목살60 상추20 방울토마토12 소스10
oritteokbokeum: 오리고기65 떡볶이떡30 부추8 양념5
mukchikeorimuchim: 묵60 상추20 양념5 조미김2 깨1
meksikopokeutako: 돼지앞다리40 양파10
sogogimunamul: 산나물30 무30 쪽파10
jukkumiyangnyeomgui: 주꾸미45 양념5
bulgogibokeummyeon: 쌀80 소고기25 양배추20 피망8 당근6 양념5
silgonyakmayosaelreodeu: 곤약30 어묵20 오이15 드레싱8
taihatgonyaksaelreodeu: 곤약30 오이15 소스10 당근6 땅콩5
saeuoibokeum: 새우20 오이15
gyeongwaryudanhobakjjim: 단호박50 견과4
umunaengchae: 무30 오이15 소스10 당근6
deulkkaekkaetipsunnamul: 산나물30 깻잎5 들깨4
dwaejigulsoseubokeum: 돼지앞다리40 양파10 소스10 피망8
dwaejigajibokeum: 돼지앞다리40 가지40 대파4
sogoginakjijuk: 쌀80 낙지25 쪽파10 당근6
chijeumiteupai: 소고기20 치즈12 밀가루15
donyukjoraengitteokjorim: 돼지앞다리40 떡볶이떡30 꽈리고추10 양념5
kkaetipsunmumalraengimuchim: 무30 깻잎5 양념5 깨1
munamulbap: 쌀80 산나물30 무30 양념5
oridoritang: 오리고기65 감자40 미나리6
orimakeuntang: 오리고기65 무30 대파4
gochujangsamgyeopdeopbap: 쌀80 돼지삼겹살65 고추장5 깻잎5 양념5
chapssalssukojaengitteok: 떡볶이떡30 찹쌀25
bajilpusilrisosejibokeum: 소시지30 방울토마토12 소스10
pyogotangsu: 느타리버섯20 표고버섯10 소스10 당근6
oribulgogisangchussam: 오리고기65 상추20 부추8 양념5 마늘4
gamjachaemuchim: 감자40 쪽파10 양념5
keuraemiyachaebokeum: 어묵20 양파10 피망8 당근6
chijeuseutikkkochi: 치즈12 밀가루10 식용유5
nogakdeulkkaenamul: 산나물30 들깨4
chijeugeureinrol: 과자15 치즈12
samsaeksoborobap: 쌀80 시금치35
paraebap: 쌀80 깨1
maeunojingeoguk: 오징어35 무30 양배추20 대파4
baekilsongideulkkaebokeum: 산나물30 느타리버섯20 쪽파10 들깨4
soegoginakjitangsuguk: 두부35 무30 소고기25 낙지25 대파4
sogogitteokjorim: 떡볶이떡30 느타리버섯20 표고버섯10 양념5 대파4
myeongrangamjabokeum: 감자40 쪽파10
maekomgamjachaebokeum: 감자40 양파10 피망8 고춧가루1
mukgimmuchim: 묵60 조미김2
tomatokiwisaelreodeu: 참다래40 토마토20
deulkkaegungchaebokeum: 산나물30 들깨4
agwisalbokeum: 흰살생선60 콩나물30 미나리6 양념5
danhobakchapssaljeon: 단호박50 찹쌀25 부침가루10
redeubelbetseutikkeikeu: 케이크45 생크림10
beurokolriholgeureinsaelreodeu: 브로콜리35 메추리알30 드레싱8
gamjahaemgochujangjorim: 감자40 햄20 고추장5 대파4
daepaesamgyeopjjim: 돼지삼겹살65 숙주25 배추25 쪽파10
donggeurangttaenggulsoseubokeum: 돼지앞다리40 양파10 소스10 피망8
sundaejeongol: 순대50 양배추20 당면12 깻잎5
eomukchaesaelreodeu: 양배추20 어묵20 오이15 드레싱8
hanuyachaejjim: 소고기25 숙주25 배추25 느타리버섯20
donyukcheonggyeongchaegulsoseubokeum: 돼지앞다리40 얼갈이배추25 소스10 마늘4
dakgogigulsoseujorim: 닭고기70 브로콜리35 소스10
kkaetipminiyukjeon: 부침가루10 깻잎5
yangbaechusaeubokeum: 양배추20 새우20
yeongyangbuchusaelreodeu: 상추20 드레싱8 부추8 양념5
pyogobeoseotjangjorim: 느타리버섯20 꽈리고추10 표고버섯10 양념5
wansuktomatogimchi: 완제품김치30 토마토20 부추8 양념5 고춧가루1
juksunchaemuchim: 쌀80 오이15 당근6
jjamppongjunghwadeopbap: 쌀80 오징어35 양배추20 새우20 소스10
selreorioiyujacheongmuchim: 오이15
gondeuredoenjangmuchim: 산나물30 삶은나물25 된장5 양념5
saeusalyeondubutang: 두부35 새우20 쪽파10
tteokmalieomukjorim: 떡볶이떡30 어묵20 양념5
dubuegeudeopbap: 쌀80 두부35 소스10 대파4
kongssukgaetteok: 떡볶이떡30 콩15
myeolchikkaetipsunjorim: 잔멸치8 깻잎5 양념5
dakgogitongmaneulbokeum: 닭고기70 양념5 대파4 마늘4
matsalsukjubokeum: 숙주25 어묵20 쪽파10
ureongsaljuksunchomuchim: 쌀80 조개살15 오이15 고추장5 깨1
daksalchapseuteikeu: 닭고기70 파프리카12 양파10 소스10
chamchiyangbaechubokeumdeopbap: 쌀80 참치캔25 양배추20 쪽파10
obeunchaesogui: 가지40 애호박15 파프리카12 양파10
dubuchijeugui: 두부35 치즈12
bangulyangbaechugui: 양배추20
tonggaraetteokbeikeongui: 떡볶이떡30 베이컨12
taeguksikssalguksubokeum: 쌀80 국수60 숙주25 새우20 부추8 땅콩5
ueongpyeontwigim: 우엉30 식용유5
konggarubuchujjim: 콩15 부추8
chapssalkkwabaegitwigim: 찹쌀25 식용유5
chamnamuhunjechikinyachaebokeum: 닭고기70 양파10 피망8
gapojingeobeurokolrimuchim: 브로콜리35 오징어35 무30 양파10
beurokolrihanchichomuchim: 브로콜리35 무30 오이15 고추장5 양념5
haemkkwarijorim: 햄20 꽈리고추10 풋고추5 양념5 깨1
hanukkwariganjangjorim: 소고기25 꽈리고추10 풋고추5 양념5 마늘4
konggogiwanjagui: 콩15 소스10
jangeoyeotjangjorim: 장어55 양념5
saeuchaesobokeum: 브로콜리35 새우20 양파10 당근6
kaempingjogaegui: 버터6 마늘4
yeongeunbeurokolrichamkkaemuchim: 연근40 브로콜리35 무30 소스10 깨1
soegogipyogobap: 쌀80 소고기25 느타리버섯20 표고버섯10
beibikeuraeptwigim: 식용유5
geondotorimukbokeum: 묵60 파프리카12 양파10 양념5
oriroseucheolpangui: 오리고기65 양파10 부추8
gamabokkodonyukjorim: 돼지앞다리40 어묵20 소스10 양념5 대파4
bunmojajeyukbokeum: 돼지앞다리40 양배추20 당면12 대파4
jjamppongjeyukbokeum: 돼지앞다리40 오징어35 배추25 느타리버섯20 표고버섯10 풋고추5 양념5
donchaebokeumkkotppang: 돼지앞다리40 피망8 빵45
bulhyangdonburideopbap: 쌀80 돼지앞다리40 쪽파10
galbitteokssamyachaebokeum: 떡볶이떡30 양파10 피망8 당근6 양념5
kyubeumukmuchim: 묵60 당근6 양념5 조미김2 깨1
saekmukmuchim: 묵60 오이15 조미김2
oncheongolsoegogiguk: 무30 소고기25 대파4
soegogidaepatguk: 무30 소고기25 대파4
mencheukacheugamjagui: 돼지앞다리40 감자40 식용유5
gongryongchikinneogettwigim: 닭고기70 밀가루10 식용유5
tteokguktteokbokeum: 떡볶이떡30 당근6 양념5 대파4
dakdarihunjechikin: 닭고기70
chikeorimandarinmuchim: 귤30 상추20 양파10
dwaejigogimungteongjjigae: 돼지앞다리40 두부35 당면12 대파4
oribabekyubossam: 오리고기65 양배추20 대파4
mujjangajimuchim: 무30 쪽파10 고춧가루1 깨1
putgochujirimyeolbokeum: 잔멸치8 풋고추5 깨1
bibyeomeokneungochujangbokeum: 고추장5 견과4 깨1
heonioksusugui: 옥수수캔12 버터6
gimchideulgireummuchim: 완제품김치30 배추25 쪽파10 깨1
handonseuteikeuguunchaeso: 돼지앞다리40 애호박15 파프리카12 소스10
gyeransaradappang: 빵45 달걀20
pusilrihaembokeum: 파스타면45 햄20 토마토소스15 양파10 피망8
chokopongtteok: 찹쌀25 생크림10 초콜릿8
halrowinkeurimpai: 빵45 생크림10
tteokssammalichaesogui: 떡볶이떡30 느타리버섯20 피망8 당근6
joraengitteokpijagui: 떡볶이떡30 토마토소스15 옥수수캔12 치즈12 피망8
ttottiakeijunchikinsaelreodeu: 닭고기70 상추20 방울토마토12 밀가루10 소스10 식용유5
wangsaeuchilrisoseugui: 새우20 소스10
tongsaeukkochigui: 새우20
daepaesalmaneulgui: 돼지삼겹살65 마늘4
sagwachamoesaelreodeu: 사과25 상추20 떠먹는요거트20 소스10
sanghwangbeoseotssalbap: 쌀80 느타리버섯20
muchaemakeunjangguk: 무30 쪽파10
deungppyeomuguk: 돼지갈비95 무30 대파4
oitomatomojjasaelreodeu: 토마토20 오이15 치즈12
ilsikdakgogideopbap: 쌀80 닭고기70 양파10 쪽파10 양념5
miniudongjangguk: 우동면130 쪽파10 유부8
dubujajangbokeum: 두부35 애호박15 양파10 짜장가루10 소스10
tongsalsaeukeoteulret: 새우20 밀가루10 식용유5
tongsalsaeuringkeoteulret: 새우20 밀가루10 식용유5
hunjeorigyeojasaelreodeu: 오리고기65 양배추20 오이15 파프리카12 소스10
bitaminmatsalmuchim: 어묵20 양파10
ganjangdalgyalbeoteobap: 쌀80 버터6 양념5 조미김2 깨1
kkulgogumaminihambakbol: 고구마45 소고기25
chalgogumabol: 고구마45 식용유5
gungjungsiktteokjorim: 떡볶이떡30 느타리버섯20 표고버섯10 피망8 당근6 양념5
gogiwanjatteokjorim: 떡볶이떡30 양파10 소스10 피망8
tuumbabudaetteokjorim: 소시지30 떡볶이떡30 햄20 생크림10 소스10
seokryuremoneideu: 오렌지20
paesyeonhureucheuremoneideu: 오렌지30
daksujebigomtang: 닭고기70 대파4
daksalnokdugomtang: 닭고기70 부추8
dwaejitongsaltwigim: 돼지앞다리40 식용유5 양념5
chungmugimchi: 완제품김치30 무30 양념5 고춧가루1
kkultteokgangjeong: 떡볶이떡30 소스10 깨1
ttottiakonchijeuobeungui: 옥수수캔12 치즈12 밀가루10
haemultangsuguk: 오징어35 양배추20 새우20 대파4
kkochieomukgangjeong: 어묵20 소스10 식용유5 땅콩5
neutarinamulmuchim: 산나물30 느타리버섯20 쪽파10 당근6
agwipobeoteogui: 흰살생선60 버터6
agwisunsalgui: 흰살생선60 소스10 양념5
konripchikin: 닭고기70 옥수수캔12 치즈12 식용유5
chijeuomeulretgui: 달걀50 치즈12
haesanmulchijeugui: 오징어35 새우20 치즈12
doenjanggajigui: 가지40 된장5 양념5 깨1
jyukinigajigui: 가지40 애호박15
minichijeuppang: 빵45 치즈12
chikinpija: 닭고기70 옥수수캔12 치즈12 소스10
hanipsotteokrol: 소시지30 떡볶이떡30
hanuugeojigukbap: 쌀80 삶은나물25 소고기25 대파4
goldeukiwibaejyuseu: 참다래40 배25
mudangamsaengchae: 단감30 무30 쪽파10 고춧가루1
sikagochijeuchikin: 닭고기70 치즈12 소스10 식용유5
bunmojadakgogijjim: 닭고기70 감자40 당면12 당근6 양념5
chamchimayoguunbap: 쌀80 참치캔25 조미김2
konggogiyachaebokeum: 콩15 양파10 피망8 당근6 양념5
jeyuktteokbokeum: 돼지앞다리40 떡볶이떡30 양파10 고추장5 양념5 대파4
dwaejikkeopdegitteokbokeum: 떡볶이떡30 깻잎5 양념5
origogiseuteikeusaelreodeu: 오리고기65 상추20
ohyangdonjjim: 돼지앞다리40 얼갈이배추25 양념5
sirieolyogeoteusaelreodeu: 사과25 상추20 떠먹는요거트20 과자15 소스10
beriyogeoteusaelreodeu: 상추20 떠먹는요거트20 블루베리12 딸기12 소스10
hanubaechusokdaeguk: 소고기25 배추25 대파4
napjakdangmyeonbokeum: 느타리버섯20 당면12 표고버섯10 부추8 양념5
jaengbanmemilguksumuchim: 국수60 메밀면50 양배추20 오이15 깻잎5 양념5 깨1
memilsunmuchim: 메밀면50 깨1
dongchimiyeolmunaengguksu: 국수60 열무50 완제품김치30 무30 오이15
yangbaechugyeojachaemuchim: 양배추20 상추20 오이15 소스10 당근6
yangbaechuchamkkaesoseumuchim: 양배추20 소스10 당근6 깨1
pasongsongdasitguk: 쪽파10
beurokeolridubujorim: 브로콜리35 두부35 부침가루10 양념5
pijamatchijeuseuteikeu: 소고기25 토마토소스15 파인애플15 치즈12
sukjudonchaebokeum: 돼지앞다리40 숙주25 쪽파10 양념5
tongjangeotwigim: 장어55 식용유5
ppuringkeulgamjabol: 감자40 치즈12
jeongjaehyeongoisaelreodeu: 떠먹는요거트20 오이15 소스10
guunyeoneoeonieonsaelreodeu: 연어35 상추20 양파10 소스10
eonyangsikbulgogiguipachae: 소고기25 대파4
moksamgyeopsalyachaebokeum: 돼지삼겹살65 느타리버섯20 파프리카12 양파10
ssamchusagwamuchim: 사과25 고춧가루1
pyeonyuksagwamuchim: 사과25 오이15 양파10 양념5 깨1
chamchipusirisaelreodeu: 파스타면45 참치캔25 오이15 옥수수캔12 드레싱8
sogogibeoseotsyabeusyabeu: 배추25 느타리버섯20 팽이버섯15 표고버섯10
junghwakungpaochikin: 닭고기70 소스10 식용유5 풋고추5 땅콩5 양념5 대파4
kingkongchikin: 닭고기70 콩15 소스10 식용유5 땅콩5 양념5 깨1
seupaemmayoderiyakkideopbap: 쌀80 달걀20 햄20 소스10 드레싱8 조미김2
bomnamuldalgyaljeon: 산나물30 부침가루10
dalgyalpijajeon: 햄20 옥수수캔12 치즈12 부침가루10 피망8
buchudeulkkaegeotjeoli: 양파10 부추8 들깨4 고춧가루1
kkaesundeulkkaebokeum: 깻잎5 들깨4 깨1
saengsaeumuguk: 무30 새우20 풋고추5 대파4
jyukinisaeubokeum: 새우20 애호박15
jukkumihaemulsundubu: 주꾸미45 두부35 새우20
jjubulgogi: 주꾸미45 소고기25 고추장5 양념5
jjuyukbokeum: 주꾸미45 돼지앞다리40 양배추20
kansyosaeubokeum: 새우20 양파10 소스10 피망8 식용유5
keureonchibiksaeugangjeong: 새우20 소스10 식용유5
potechijeukeureonchi: 감자40 치즈12 소스10 식용유5
pyogobeoseotjorim: 느타리버섯20 표고버섯10 양념5
hanuchaekkeutchapseuteikeu: 소고기25 파프리카12 양파10 소스10
haemulpajeonobeungui: 오징어35 쪽파10
haemssamyachaegyeojamuchim: 햄20 소스10
hobakyeongyangtteok: 떡볶이떡30 애호박15 콩15
maneulsamgyeopjorim: 돼지삼겹살65 양념5 마늘4
haemulchijeutteokbokeum: 떡볶이떡30 치즈12
gulsotbap: 쌀80 무30 굴25 부추8
eolgalineutarideulkkaemuchim: 얼갈이배추25 배추25 느타리버섯20 들깨4
galbimatdongui: 돼지앞다리40 양념5
gamjachijeubolppang: 빵45 감자40 치즈12
geonmiyeokmisosiru: 두부35 마른미역2
gonyakmayomuchim: 곤약30 오이15 드레싱8
gimchibap: 쌀80 콩나물30 완제품김치30
gimchihaemulkalguksu: 국수60 오징어35 완제품김치30 조개살15
neutarigulsoseubokeum: 얼갈이배추25 느타리버섯20 소스10
neutaribeoseotbeikeonbokeum: 느타리버섯20 베이컨12
dangamssukchaltteok: 단감30 떡볶이떡30
danjjanganjangdakjorim: 닭고기70 떡볶이떡30 양념5
hodu: 견과15
dalgyaldonyukbulgogi: 돼지앞다리40 달걀20
dalgyalhuraideopbap: 쌀80 소스10 양념5
dakgaseumsalgyeojachae: 닭고기70 상추20 오이15 소스10 당근6
dakgogumagochujangjorim: 닭고기70 고구마45 고추장5
dakmoksalhunje: 닭고기70 돼지목살60
dotorimukmalraengi: 묵60
dongjipatdoneot: 팥10
dwaejigalbibabekyujjim: 돼지갈비95 소스10
dubusukjunamulmuchim: 두부35 산나물30 숙주25
dubuchilrigangjeong: 두부35 소스10 식용유5
dunggeuneomukgamjajorim: 감자40 어묵20 양념5
deunggalbigimchitang: 돼지갈비95 완제품김치30
ttalgiyanggaeng: 팥10 딸기12
tteokgalbiba: 돼지앞다리40 소스10
rojeseuteikeubolpongdyu: 소고기40 치즈12 소스10
maneuljjongeomukmuchim: 어묵20 풋고추5 고추장5
maramatchikin: 닭고기70 식용유5 풋고추5
marasoseujjimdak: 닭고기70 얼갈이배추25 당면12 소스10
makeunpagaejang: 대파4
maeswideupoteitorolkacheu: 돼지앞다리40 감자40 식용유5
maesilgotgamjangajji: 단감20 고추장5
maeunjokbalsukjujjokpa: 족발80 숙주25 쪽파10 양념5
maekomtongsamgyeopobeungui: 돼지삼겹살65 양념5
modeumchohoe: 브로콜리35 오징어35 오이15 마른미역2
musamdongchogeotjeoli: 무30 고춧가루1
muchaedeulkkaenamulbokeum: 산나물30 무30 들깨4
beoseotgyeranjuk: 쌀80 달걀20 느타리버섯20
buchyeomeokneunhaemjeon: 햄20 부침가루10
bunmojamulgalbi: 돼지갈비95 당면12
biteubaesaengchae: 무30 배25
sobulgogibeoseotmandujjigae: 만두60 소고기25 느타리버섯20
sokssambaechusangchu: 배추25 상추20
subakpuding: 수박60 초콜릿8
subideuudaeseuteikeu: 소고기60
susupattteok: 떡볶이떡30 팥10
sukjudaepaesamgyeopsal: 돼지삼겹살65 숙주25
sunsalagwitteokgangjeong: 흰살생선60 떡볶이떡30 소스10 식용유5
sigeumchikkaejangmuchim: 시금치35 소스10 깨1
sigeumchidalgyalbuchim: 시금치35 부침가루10
angbeoteopeiseuteurisaendeu: 빵45 팥10 버터6
yangmiritwigim: 흰살생선60 식용유5
yangpabuchuganjangchae: 양파10 부추8 양념5
eomuksaesongibeoseotbokeum: 새송이버섯25 어묵20 느타리버섯20 양념5
eolkeungulguk: 두부35 콩나물30 굴25
yeongyangttangkongjorim: 잔멸치8 땅콩5 양념5 견과4
origogumagochujangbokeum: 오리고기65 고구마45 고추장5
oriduruchigi: 오리고기65 콩나물30 완제품김치30
obeunhaemgyerangui: 달걀20 햄20
osaekgopsaelreodeu: 토마토20 오이15 콩15 옥수수캔12
oigeurinsaelreodeu: 상추20 오이15
ojingeokacheukkochi: 오징어35 밀가루10 식용유5
wandukongsirutteok: 떡볶이떡30 콩15
yogeoteukeurimchijeuchaltteok: 떡볶이떡30 떠먹는요거트20 치즈12 생크림10
ssalmyeongolbaengimuchim: 쌀80 국수60
modeumnamulbap: 쌀80 산나물30
uiseongmaneuljjajangdakdarisaljorim: 닭고기70 짜장가루10 소스10 마늘4
janpaaeneutarichomuchim: 느타리버섯20 고추장5
juksunpimangbokeum: 쌀80 피망8
jikhwatongdak: 닭고기70
chamchigimchiondubu: 두부35 완제품김치30 참치캔25
chamchiyachaemayobokeum: 참치캔25 양파10 드레싱8 당근6
chamchiyangbaechunamul: 산나물30 참치캔25 양배추20
cheongpomuktomatosaelreodeu: 묵60 상추20 토마토20
chijeuobangsaeknamulbap: 쌀80 산나물30 치즈12
chikinpeulrerotichaesogui: 닭고기70 감자40 파프리카12 양파10
totchaesobeomurimbap: 쌀80 무30 해초25 오이15 당근6
pattteok: 떡볶이떡30 팥10
hanuyeondubujjim: 두부35 소고기25 소스10 양념5
haemulnurungjitangsu: 쌀80 오징어35 새우20 소스10 식용유5
haemuldububokeum: 오징어35 두부35 새우20 소스10
haemulmodeumyachaebokeum: 브로콜리35 오징어35 새우20 양파10 당근6
sigeumchihodugarumuchim: 시금치35 견과4
jeonbokseuteikeu: 조개살15 버터6
babikyujjokrip: 돼지갈비95 소스10
chilrisaeudeopbap: 쌀80 새우20 소스10
geonsaeumuchaenamul: 산나물30 무30 새우20
kkanpungsaeuchikin: 닭고기70 새우20 소스10 식용유5
kkaetipsunsaldaktwigim: 닭고기70 식용유5 깻잎5
dakgogigamjachilriobeungui: 닭고기70 감자40 소스10
dakjeongyukganjangjorim: 닭고기70 양념5
dakjeongyuktwigimgangjeong: 닭고기70 식용유5
deodeokkolrabisaengchae: 도라지35 무30
donnamuldalraemuchim: 산나물30 고추장5
dwaejisamgyeopsalyachaebokeum: 돼지삼겹살65 양배추20 깻잎5
tteokgalbigochujangjorim: 돼지앞다리40 소스10 고추장5
rentilkongbeikeodeuchikin: 닭고기70 콩15
rukkolraromeinmuchim: 무30 상추20 양념5
rukkolratomatoorenjisaelreodeu: 오렌지90 토마토20
modakchigi: 쌀80 식용유5
muneobeoteogui: 낙지25 버터6
basakgedaritwigim: 꽃게25 식용유5
beripai: 밀가루20 딸기12 버터6
beijingmaraori: 오리고기65 양념5
beikeonbaechugui: 배추25 베이컨12
boksungasoda: 복숭아20
beurokolriegeusaelreodeu: 브로콜리35 드레싱8
bipeukesadia: 치즈12 밀가루10
ppeongtwigi: 쌀80
soegogigajichaebokeum: 가지40 소고기25
sujepeseuteurimiteupai: 소고기20 밀가루15
silpaneutariganghoe: 느타리버섯20
heukimjakongbugaksaelreodeu: 콩15 소스10 깨1
chaesomodeumkkaebap: 쌀80 깨1
kongbulkkaetipsaelreodeu: 콩나물30 소고기25 상추20 콩15 깻잎5
keureonchisaeu: 새우20 밀가루10 식용유5
deulkkaekeilmuchim: 상추20 들깨4
twigimsetteu: 고구마45 새우20 식용유5 깻잎5
pokeubolyachaegui: 파프리카12 양파10
haemulmaratteokbokeum: 떡볶이떡30 양념5
hobakogarideulkkaebokeum: 애호박15 들깨4
honghapjogaeguk: 조개살15
hwangdosagwakakteil: 황도캔30 사과25
hunjetongdakdari: 닭고기70
chodangoksusuba: 옥수수캔12
ojingeoudongsaelreodeu: 우동면130 오징어35
geonsaeuguk: 무30 새우20
geonkolrabimuchim: 고춧가루1
godeungeogalbi: 고등어60
guunyachaebokeum: 가지40 애호박15 파프리카12
beibibaekripganiswi: 돼지갈비95 옥수수캔12 소스10
gimchigimssukgatmuchim: 완제품김치30 산나물30 조미김2
dangmyeonyachaechomuchim: 당면12
dorajijinmichaettangkongbokeum: 도라지35 진미채15 땅콩5
donyukjjajangraiseu: 쌀80 돼지앞다리40 짜장가루10 소스10
duteoptteok: 떡볶이떡30 팥10
ttalgibiseukittareuteu: 딸기12 생크림10
tteokgalbipaseuta: 파스타면45 돼지앞다리40 토마토20
reinboubokochini: 방울토마토12 치즈12
roseuteupokeukkoji: 돼지앞다리40 대파4
rojebunmojabokeum: 당면12 소스10
mandarinyujasoseumuchim: 무30 상추20 소스10
maekomppyeogui: 돼지앞다리40 양념5
maekomkkareubobokeummyeon: 생크림10 소스10
moksaldonteki: 돼지목살60 소스10 마늘4
muneobeurokolri: 브로콜리35 낙지25 버터6
banbanchikinbol: 닭고기70 식용유5 양념5
bangpungmuchim: 고추장5
buswideunoel: 케이크45 초콜릿8
saeuchaesogui: 새우20 애호박15 파프리카12
saeusalbeurokolri: 브로콜리35 새우20
saeupapeurikamuchim: 새우20 파프리카12
sogogibeoseotsyabeu: 배추25 느타리버섯20
soegogikkaetipjjim: 소고기25 깻잎5
aeneutarisaelreodeu: 상추20 느타리버섯20
obeunsutbulbabekyubaekrip: 돼지갈비95 소스10
obeuneguunchijeusaeu: 새우20 치즈12
udaeseuteikeu: 소고기60
jikhwabulgogisaendeu: 빵45 소고기25
chokokaseutera: 케이크45 초콜릿8
chijeudeunggalbialsaeuchip: 돼지갈비95 새우20 치즈12
chijeusaeujuk: 쌀80 새우20 치즈12
keuraenberigeurinsaelreodeu: 상추20 블루베리5 드레싱8
taraekacheudong: 쌀80 돼지앞다리40 소스10 식용유5
tongpokripseuteikeu: 돼지갈비95
tuumbaudong: 우동면130 느타리버섯20 새우20 생크림10 소스10
papeurikaoigimchi: 완제품김치30 오이15 파프리카12 고춧가루1
hanugochujangbokeum: 소고기25 고추장5 견과4
haembeoseotsigeumchibokeum: 시금치35 느타리버섯20 햄20
huinmokisaelreodeu: 느타리버섯20 표고버섯10
garibichomuchim: 오이15 고추장5
ganjangmaneuljjong: 풋고추5 양념5
yujaeumryo: 주스120
jangeodeulkkaetang: 장어50 들깨6 배추25
jukkumigimchiduruchigi: 주꾸미45 돼지앞다리40 완제품김치30 두부20
jwipojeon: 쥐포20 달걀15 부침가루10
chokodeniswirol: 빵45 초콜릿10
chokomojjiseunoubol: 떡볶이떡30 초콜릿10
chonggakmudeulgireumjijim: 완제품김치60 들깨3
kalguksuguk: 국수40 애호박15 김1
kongbugak: 콩15 찹쌀10 식용유5
tomatokkul: 토마토60 양념5
tomatochijeurijotto: 쌀80 토마토소스30 치즈12
pyogobeoseotdeulkkaebokeum: 표고버섯40 들깨6
hanuansimgui: 소고기80
hanchidasimachohoe: 오징어35 다시마5 양념5
heonigalrikkombowing: 닭고기80 소스10 마늘4 식용유5
hwangtaedorajisaengchae: 북어8 도라지30 고춧가루1 양념5
musaengyulmuchim: 무40 견과10 고춧가루1
garatgochujangmuchim: 갓40 고추장6
gamjaneogetmenbosya: 감자40 새우20 빵20 식용유5
geonseodaejjim: 흰살생선60 양념5
gesalnurungjitang: 쌀30 꽃게20 산나물15
gochubasakkeuljanggakgui: 닭고기150 양념5
geurinbitamin: 산나물30
gimchibokeumbapdalgyalbuchim: 쌀80 완제품김치30 달걀50
kkareubogamjanyokki: 뇨끼50 크림소스30 베이컨10
naksamsaedeopbap: 쌀80 낙지30 돼지삼겹살40 새우20 양념5
nunkkotseunouchikin: 닭고기70 치즈5 식용유5
daseulgibuchubap: 쌀80 조개살15 부추10
danbaechuchamchijorim: 얼갈이배추40 참치캔20 양념5
dakdaritongsalchikin: 닭고기90 식용유5
donansimseuteikeu: 돼지목살80 소스10
dubusoegogijorim: 두부60 소고기20 양념5
ttangkongmuhwagwajorim: 땅콩15 견과10 양념5
raiseutik: 쌀20
rakgyosangochuji: 쪽파30 풋고추10
marasyanggwojjimdak: 닭고기90 당면12 산나물15 소스10
munamulsigeumchimuchim: 무30 시금치30
minikaljebi: 국수30 밀가루20 애호박15
mikseuberi: 블루베리30 딸기30
beteunamsiksogogiguk: 소고기30 숙주30 양파15
boksungaurongcha: 차1 복숭아15
buchuchikeoriorientalmuchim: 부추20 상추20 드레싱8
bulgogibageteusaendeuwichi: 빵60 소고기40 상추10 토마토15
beurokolrikolripeulrawo: 브로콜리50
bibyeomeokneunchibap: 쌀80 닭고기60 소스10
samosatwigim: 만두피20 감자40 카레가루2 식용유5
samsaeknaengchaemuchim: 오이30 당근10 어묵15 소스5
sangchugochuyangpa: 상추20 풋고추10 양파15
saeusaljuk: 쌀50 새우20
saeujeotgukgalbi: 돼지갈비60 두부30 애호박15 배추25
saengyogeoteuba: 떠먹는요거트70
seodaekacheu: 흰살생선70 밀가루10 식용유5
soemiyeokchohoe: 마른미역4 양념5
sujeeideu: 오렌지30 주스120
seukeuraembeuljjajangraiseu: 쌀80 짜장가루10 달걀30 돼지앞다리20
yangbaechuorientalmuchim: 양배추40 드레싱8
yeosugatpikeul: 갓40
yeoniporibabikyu: 오리고기80
obeunbasakkaaipeusaeu: 새우40 국수10 식용유3
yogeoteukonpuroseuteu: 떠먹는요거트60 과자15
sirieoljong: 과자25
uiseongmaneulhaemjeon: 햄40 달걀15 부침가루5
jeojimilkeusopeuteukon: 아이스크림70 과자10
jogaedubumakeunguk: 조개살25 두부30 부추5
jogaesalgochujangguk: 조개살25 고추장6 두부30 애호박15
jijunghaesikoitomatosaelreodeu: 오이40 토마토40 치즈8 드레싱8
jjamppongchikin: 닭고기70 소스10 양파15 식용유5
karekeurimtteokudong: 우동면100 떡볶이떡30 카레가루6 크림소스20
keoseuteodeukeurimsorappang: 빵50 생크림15
keuraepmayodeopbap: 쌀80 어묵30 소스10 김1
tonggalbimatbagui: 돼지앞다리60 양념5
tongjangeoseuteikeu: 장어100 소스10
papeurikayangbaechuchae: 양배추40 파프리카20
hanoigalbisalbunjjaseteu: 쌀국수면50 소고기50 상추15 당근5
hanubulgogijanchiguksu: 국수60 소고기30 달걀10 애호박15
hanusalchisalgui: 소고기80
haemulkkareuboongsiminyokki: 뇨끼50 크림소스30 새우20 오징어20
hongsiyogeoteusaelreodeu: 단감50 상추20 떠먹는요거트20
gamabokkoganjangbokeum: 어묵40 양념5
gajidonyukgulsoseubokeum: 가지45 돼지앞다리30 소스10
ganjangdakbokeum: 닭고기90 감자30 당근10 양념5
galrikraiseu: 쌀80 마늘4 버터4
galrikhurai: 감자60 마늘2 식용유5
gomdolimoyanguyusyu: 빵30 생크림15
guunonigiri: 쌀80 양념3
guunkaseuterakkwabaegi: 빵55
gukmuludongboki: 우동면80 떡볶이떡30 어묵30 고추장6
geurilseuteikeu: 소고기80
gimgarutopingbap: 쌀80 김2
kkareubonarabeikeonnyokkibokki: 뇨끼40 떡볶이떡30 베이컨15 크림소스30
kkokkosutbulchikinbuldakbokeummyeon: 닭고기60 라면사리50 소스10
daksunsalganjangbokeum: 닭고기80 대파10 양념5
miyeokgarakguksumuchim: 해초50 오이20 양념5
bajirakbuchu: 조개살25 부추25
banbansundaejjim: 순대80
baekhyanggwajuseu: 주스150
sameunbuchu: 부추40
samgyeopsaljjim: 돼지삼겹살90 양념5
saeujeotjang: 건새우5 풋고추5 양념3
sagwagyeolulchogeotjeoli: 사과30 부추15 상추15 고춧가루1
podubukkaetip: 두부50 깻잎5
handongogigukbap: 쌀60 돼지앞다리40 대파5
haemulgulsoseubokeum: 오징어35 새우20 산나물15 소스10
haesanmulabokadosaelreodeu: 새우20 오징어20 상추25 참다래30 드레싱8
haemseulraiseu: 햄40
heonigalrikbeoteonan: 밀가루40 버터5 마늘2
heonigalrikkonsaeuneoget: 새우30 옥수수캔12 소스10 식용유5
heobeudwaejiguipachae: 돼지목살80 대파15
dakeuhwaiteupeurenjeuring: 과자20 초콜릿10
dakjebi: 닭고기40 밀가루30
dwaejigogikkaetiptwigim: 깻잎5 돼지앞다리40 부침가루10 식용유5
doenjangnurungjijuk: 쌀50 된장6 배추20
cheongpodogwailtteok: 포도50 떡볶이떡30 찹쌀25
eonyangsikbulgogikonchijeugui: 소고기25 옥수수캔12 치즈12
ttalgiseolgihateu: 떡볶이떡30 딸기5
beoteochijeugogumagui: 고구마45 치즈12 버터6
solbangulojingeokkwarigochujorim: 오징어35 꽈리고추10 양념5
tteokgalbieorinipsaelreodeu: 돼지앞다리40 상추20
ringchuroseu: 밀가루20 식용유5
yeongeunchipgwailsaelreodeu: 연근40 귤30 사과25 상추20
jadupurunseomyuseutik: 포도30
hanippijajeon: 햄20 치즈12 피망8
ppasakkkokkorungji: 쌀80 닭고기70
hyeonmissalgangjeong: 쌀80
hyeonmissalgwaja: 쌀80
jjondigi: 과자15
kukichaltteok: 떡볶이떡30
chapssalkongmyeolchigangjeong: 찹쌀25 콩15 잔멸치8
nurungjipap: 쌀80
ssukchaltteok: 떡볶이떡30
tongsaeukonbeuredeu: 빵45 새우20 옥수수캔12
wansuktomatogui: 토마토20 치즈12
guwomeokneunchijeutteok: 떡볶이떡30 치즈12
angbeoteohodugwaja: 팥10 버터6 견과4
seuwiteupoteitotwigim: 고구마45 식용유5
seuwitpoteitohurai: 고구마45 식용유5
jjubuldeopbap: 쌀80 주꾸미45 돼지앞다리40
cheonsagatpikeul: 산나물30
osaekguseultteok: 떡볶이떡30
daegusunsalyujatangsu: 흰살생선60 소스10 식용유5
yuchaeipgeotjeoli: 산나물30 고춧가루1
kkareubonarasundaebokeum: 순대50 떡볶이떡30 생크림10 소스10
gogiojingeosundaejeon: 순대50 오징어35 부침가루10
eolkeunmujorim: 무30
saeusalmiyeokguk: 새우20 마른미역2
samsaekkkultteok: 떡볶이떡30
danhobakjuk: 쌀80 단호박50
oridoenjangjumulreokmodeumssam: 오리고기65 된장5 양념5
yuringidonkkaseusaelreodeu: 상추20 소스10 풋고추5 양념5
sutbulmatdaksaljorim: 닭고기70 양념5
sunsaldaegutang: 흰살생선60 콩나물30 미나리6
ttalgioksusugwaja: 옥수수캔12 딸기12
bunhongyeongeunpikeul: 연근40
konggaruchijeugaraetteok: 떡볶이떡30 콩15 치즈12
guldangmyeonguk: 굴25 당면12
gulrimonmyeon: 국수60 만두60 굴25
ttalgisaengkeurimchapssalringtteok: 떡볶이떡30 찹쌀25 딸기12 생크림10
rojechikintendeonyokki: 닭고기70 뇨끼50 소스10 식용유5
gompimiyeokhoe: 마른미역4
maneulguisangchu: 상추20 마늘4
dongjipatyanggaeng: 팥20
baechumulgimchi: 완제품김치30 무30 배추25 쪽파10
sagwachaltteok: 떡볶이떡30 사과25
nokchaganasyutteok: 떡볶이떡30 초콜릿10
chijeujjondeukbol: 밀가루20 치즈12
kongnamulyeongyangjuk: 쌀50 콩나물30 당근10 표고버섯10
seutebiabangto: 방울토마토12
bolkeinosunsal: 닭고기80 소스15
pijasoseudakjjim: 닭고기75 토마토소스25 양파15 피망8
hunjedonyuktwigim: 돼지삼겹살70 밀가루10 식용유8
pyogototbap: 쌀80 해초15 표고버섯12
bammanju: 밀가루20 견과15
naakbulsaedeopbap: 쌀85 낙지30 소고기25 새우20 양파20 고추장8
yusanseuldeopbap: 쌀85 돼지앞다리25 새우20 오징어15 팽이버섯15 표고버섯8
jjolmyeonjjamppongguk: 국수30 오징어20 홍합15 양배추20 양파15 고춧가루2
blueberrytomatochicory: 상추25 방울토마토25 블루베리12 드레싱8
keurimkeurokansyu: 밀가루15 생크림25 달걀10
chijeukeuriseupirol: 치즈25 만두피15 식용유5
jjontteokgunghappai: 과자25 떡10 초콜릿8
heungmidanhobakdanja: 떡40 단호박15
danhobakkaseuteratteok: 떡40 단호박12 빵8
chokoraiseuchip: 과자15 초콜릿8
danggeunoksusujeon: 당근25 옥수수캔25 부침가루20 식용유5
amondeupaundeukeikeu: 케이크45 견과5
uyugugelhopeu: 케이크50 우유10
ssammandu: 만두80
gungogumatteok: 떡45 고구마20
baengeopogui: 황태포8 고추장5
ssiseunkimchi: 완제품김치40
chogyetang: 닭고기50 오이20 무15 배10
kkaennipbuchujeon: 깻잎10 부추25 부침가루20 식용유5
gochujeon: 풋고추25 돼지앞다리25 달걀15 식용유5
dubusogogibokeum: 두부60 소고기25 양파10
vita500: 주스100
cherijyubillesoda: 주스150
ojingeohaejangguk: 오징어30 콩나물30 무20 대파5
hunjeoriyeongyangjorim: 오리고기65 견과12 당근10
eomukmechurialgonyakjorim: 어묵25 메추리알25 곤약20
haemttangkonggamjajorim: 감자50 햄20 땅콩8
rajogi: 닭고기75 피망10 표고버섯6 식용유8
memiljeon: 부침가루25 알배추20 쪽파5 식용유5
dalgyalpyogobokeum: 달걀45 표고버섯20 쪽파3
gwanjamakeunguk: 가리비25 무30 대파5
jjokpamyeolchimuchim: 쪽파35 잔멸치5
teolregi: 밀가루35 건새우5 감자20 애호박15 된장10
dakgochujangbulgogi: 닭고기80 양파20 고추장10
danbaechujijim: 얼갈이배추60 된장8 잔멸치2
gosu: 미나리10
yangpasupeu: 양파60 빵15 치즈5 버터3
galbimatdakbokeum: 닭고기75 양파20 당근8 대파5
danyanggangjeong: 쌀12 땅콩6 견과6
chamkkaebol: 찹쌀25 팥15 깨4 식용유5
keuromelro: 빵50 과자8
chokokeureonchi: 초콜릿15 과자10
kkeulredoreuba: 아이스크림60 초콜릿12 과자4
kongdakkongdak: 닭고기80 콩나물30 양파15 대파5 고추장8
keolrinibokeum: 브로콜리50 식용유2
yangbaechukeilssam: 양배추40 상추15
ppaeppaetteok: 떡50 초콜릿10 과자3
dalsasak: 초콜릿12 과자8
yeongsimipai: 빵40 생크림12 청포도8 블루베리2
mukjjippang: 밀가루25 팥15
wakppu: 초콜릿12 생크림20
deunggalbibabekyutteokjorim: 돼지갈비90 떡볶이떡25 소스10
gosumuchim: 미나리25 양파5 고춧가루1
yeondubu-salad: 두부60 양배추12 상추12 방울토마토10 드레싱12
pork-chop: 돼지앞다리75 양파18 피망10 소스14
chicory-yuja: 상추22 양파8 소스4
pineapple-salad: = 양배추22 상추10 파인애플18 드레싱13
omija-pickle: 무40
fish-chips: 흰살생선60 밀가루10 식용유9 냉동튀김30
jamaica-chicken: 닭고기110 소스12
gogi-dubujorim: 두부80 돼지앞다리20 양파5 대파3
imreal mango-sago: = 주스150
goguma-cake: = 케이크48
taco: = 빵30 소고기25 양배추15 치즈5 소스8
kimchi-deopbap: 쌀85 완제품김치50 돼지앞다리20 햄10 조미김1
maje-deopbap: 쌀85 돼지앞다리50 달걀25 부추5 조미김1 소스8
cream-udon: 우동면130 크림소스60 베이컨8 양송이버섯8
mu-pickle: 무40
blueberry-mu: 무40 블루베리3
wellington-hambak: 돼지앞다리40 소고기20 양파10 빵20 소스10
blueberry-salad: = 양배추22 상추10 블루베리10 드레싱13
nacho-salad: = 양배추20 상추10 방울토마토12 과자8 드레싱13
greengrape-salad: = 양배추22 상추10 청포도18 드레싱13
beoseot-salad: = 양배추20 상추10 새송이버섯15 방울토마토8 드레싱12
mexican-salad: = 양배추25 햄8 사과8 옥수수캔5 드레싱13
chamnamul-oi: 산나물20 오이25
oreo-cake mango-cake redvelvet-cake castella: = 케이크48
flower-pie: = 케이크35
cassava-chip: = 과자25
fortune-cookie: = 과자8
winterberry-tea nokcha: = 차150
vin-chaud strawberry-juice blue-lemonade cheonggyul: = 주스150
buddeul-eomuk: 어묵42 양파10 당근4 피망4
gamja-eomuk: 감자40 어묵25 양파5
boomba-chicken: 닭고기70 밀가루8 식용유6 크림소스15 양송이버섯4
donyuk-gangjeong: 돼지앞다리55 밀가루6 식용유6 소스10 땅콩2
yeongeun-gangjeong: 연근45 밀가루6 식용유6 소스10
godeungeo-kimchi: 고등어55 완제품김치35 양파5 대파3
gungchae-deulkkae meowi: 산나물40 들깨4 양파5
ssukgat: 산나물40
parae-muchim: 해초25 무15
oi-tangtangi: 오이50 마늘1
ozi-cheese: 냉동튀김50 치즈10 베이컨5 식용유5
pork-bbq: 돼지목살75 소스12 양파8
beoseot-jeon: 느타리버섯30 달걀18 부침가루6 식용유5
mara-budae: 소시지25 햄15 양배추15 양파10 떡볶이떡8 소스10
bunmoja-tteokbokki: 당면25 떡볶이떡30 어묵15 양배추12 대파3 소스14
tantan: 라면사리90 돼지앞다리20 숙주15 대파4 견과4
gogi-guksu: 국수70 돼지앞다리40 대파4
dasima-guk: 다시마2 감자30 대파3
gamja-deulkkae: 감자40 들깨5 양파5
saeu-hobak-guk: 새우12 애호박30 양파5
wantang: 만두45 새우5 대파3
nurungji: = 쌀45
jeungpyeon: = 떡50
banhmi: = 빵45 돼지앞다리20 오이5 당근5 무5 소스8
kkaechalppang: = 빵45 생크림8
boruppang: = 빵45`;
const GAL = '?:산나물25 돼지앞다리15|-그밖:양념2|-무침:산나물40|-볶음:돼지앞다리20 양파20 양배추15|-튀김:냉동튀김55 식용유7|-국:무25 두부15 소고기10 대파4|-조림:감자40 돼지앞다리10|-샐러드:양배추28 상추8 드레싱13|-구이:돼지앞다리55 양파10|-밥:쌀72 잡곡8|-전:부침가루18 애호박20 달걀10 식용유5|-덮밥:쌀85 돼지앞다리45 양파25|-면:국수65 애호박15 달걀12|-죽:쌀40 당근8 애호박8|-찜:돼지앞다리45 감자20 당근8|-찌개:두부35 돼지앞다리18 애호박15 양파10|-음료:주스150|-과일:사과70|-아이스크림:아이스크림75|-떡:떡50|-케이크:케이크48|-빵:빵48|-소스:소스18|-김치:완제품김치38|-겉절이:알배추38|-간식:빵30|-고기:돼지앞다리70 양파15|-채소볶음:애호박40 양파10|-쌈:상추20|-김:조미김3|-달걀:달걀55|-말이:달걀55 당근4|-그라탕:옥수수캔35 치즈10|-꼬치:떡볶이떡30 소시지25|-단무지:단무지32';
const YN = { side: 11, soup: 6, rice: 0 };          // 갈래마다 더하는 양념(g, 1kg 6,000원) — 간장·기름·설탕·마늘 따위
const X = rd('index.json'), N = rd('nutri.json'), P = rd('price.json'), MP = fs.existsSync(M + 'price-meat.json') ? rd('price-meat.json') : null;
const day = s => Date.UTC(+s.slice(0, 4), s.slice(4, 6) - 1, +s.slice(6)) / 864e5, now = day(P.받은날), r0 = v => v == null ? null : Math.round(v);
const I = {}, warn = [];
for (const l of LIVE.split('\n')) {
  const [n, s, code, v0 = '-', u = 1] = l.split(' '), V = v0 === '-' ? [''] : v0.split('|');
  const nm = code.startsWith('-|') ? code.slice(2) : '', cd = nm ? '' : code.split('|')[0];
  let L = P.값.filter(x => x.s === s && (nm ? x.n === nm : x.i === cd || (code.includes('|') && x.n === n)) && x.kg && x.d && /상품|大|L과|M과|^$/.test(x.g));
  if (!L.length) L = P.값.filter(x => x.s === s && (nm || n) === x.n && x.kg && x.d);
  /* 요즘(20일 안) 조사한 품종 가운데 앞에 적은 것부터, 없으면 가장 나중에 조사한 것(제철이 아닌 과일) */
  const rank = x => { const k = V.findIndex(w => x.v.startsWith(w)); return k < 0 ? 99 : k; }, own = V[0] && L.some(x => rank(x) < 99), F = L.filter(x => now - day(x.d) <= 20 && (!own || rank(x) < 99));
  const b = (F.length ? F.sort((a, c) => rank(a) - rank(c)) : L.filter(x => !own || rank(x) < 99).sort((a, c) => day(c.d) - day(a.d)))[0];
  if (!b) { warn.push('시세 없음 ' + n); continue; }
  I[n] = [b.kg / u, b.w / u || null, b.m / u || null, b.y / u || null].map(r0); I[n].push(now - day(b.d) <= 20 ? 1 : 2, b.d, (s === '02' ? '도매 ' : '') + b.v);
}
for (const l of MEAT.split('\n')) {
  const [n, k, i, g] = l.split(' '); let L = (MP ? MP.값 : []).filter(x => x.c.startsWith(k + '|' + (i || '')) && x.kg); if (g) L = L.filter(x => x.g === g).concat(L);
  const b = L[0]; if (!b) { warn.push('고기 시세 없음 ' + n); continue; }
  const m = /(\d+)\s*(g|구|개|L)/.exec(b.u) || /(kg)/i.exec(b.u), per = !m ? .1 : /kg/i.test(m[1]) ? 1 : m[2] === 'g' ? m[1] / 1000 : m[2] === 'L' ? +m[1] : m[1] * .06;      /* 달걀 한 개 60g */
  I[n] = [b.kg / per, b.w / per || null, b.m / per || null, b.y / per || null].map(r0); I[n].push(1, b.d, [b.v, b.g].filter(Boolean).join(' '));
}
const FM = {}; FIX.split(/\s+/).forEach((w, i, a) => { if (i % 2 === 0) FM[w] = +a[i + 1]; });
/* 고기 시세를 받기 전에 쓰는 어림값(소비자가격) */
for (const [k, v] of Object.entries({ 돼지앞다리: 15000, 돼지삼겹살: 26000, 돼지갈비: 15000, 돼지목살: 24000, 소고기: 45000, 소양지: 55000, 소갈비: 33000, 닭고기: 6500, 달걀: 4000 })) if (!I[k]) FM[k] = v;
for (const k in FM) if (!I[k]) I[k] = [FM[k], null, null, null, 0];
const parse = (s, slot, w) => { const bare = s.startsWith('= '), a = s.replace(/^= /, '').trim().split(/\s+/).map(t => { const m = /^(\D+?)([\d.]+)$/.exec(t); if (!m || !I[m[1]]) { warn.push('모르는 재료 ' + t + ' ' + w); return null; } return [m[1], +m[2]]; }).filter(Boolean); if (!bare && YN[slot]) a.push(['양념', YN[slot]]); return a; };
const D = {}, done = {};
for (const l of R.split('\n')) { const [a, b] = l.split(': '); for (const id of a.split(' ')) { if (!X[id]) { if (id !== 'buchu-jeon' && id !== 'gyeranppang') warn.push('없는 음식 ' + id); continue; } D[id] = parse(b, X[id].slot, id); } }
const G = {}; for (const l of GAL.split('|')) { const [a, b] = l.split(':'); G[a] = parse(b, /밥|면|죽/.test(a) ? 'rice' : /국|찌개/.test(a) ? 'soup' : /음료|과일|떡|빵|케|아이|간식|소스|김치|쌈|김$|단무지/.test(a) ? 'snack' : 'side', a); }
const miss = Object.keys(X).filter(k => N.음식[k] && !D[k]);
/* 쓰는 재료만, 음식은 번호로 줄여 적음 */
const used = [...new Set(Object.values(D).concat(Object.values(G)).flat().map(x => x[0]))], ix = Object.fromEntries(used.map((k, i) => [k, i])), pk = o => Object.fromEntries(Object.entries(o).map(([k, a]) => [k, a.flatMap(([n, g]) => [ix[n], g])]));
const out = { 설명: '재료마다 [이름, 1kg 값, 지난주, 지난달, 지난해, 종류(1 시세 2 제철 때 시세 0 어림값), 조사일, 품종]. 음식은 [재료 번호, 1인분 g, …] 되풀이(중학생 한 몫). tools/meal-cost.js가 만듦', 출처: [P.출처, MP && MP.출처].filter(Boolean), 받은날: P.받은날, 고기: MP ? 1 : 0, 재료: used.map(k => [k, ...I[k]]), 음식: pk(D), 갈래: pk(G) };
const won = a => a.reduce((s, [n, g]) => s + I[n][0] * g / 1000, 0);
/* 이름에 적힌 고기와 재료표의 고기가 다르면 바꿈(화면의 meat()와 같게) */
const swap = (n, a) => { const to = /돼지|돈육|돈불|제육|한돈/.test(n) ? '돼지앞다리' : /쇠고기|소고기|한우|소불고기|차돌|우육/.test(n) ? '소고기' : /닭|치킨/.test(n) ? '닭고기' : /오리/.test(n) ? '오리고기' : ''; const M4 = /^(돼지앞다리|소고기|소양지|닭고기|오리고기)$/; return to && !a.some(x => x[0] === to || (to === '돼지앞다리' && /^돼지/.test(x[0])) || (to === '소고기' && /^소/.test(x[0]) && x[0] !== '소스' && x[0] !== '소시지')) ? a.map(x => M4.test(x[0]) ? [to, x[1]] : x) : a; };
function check() {
  const src = fs.readFileSync(path.join(__dirname, '../common/mealTable.js'), 'utf8'), Meal = new Function(src.slice(src.indexOf('const Meal = (() =>')) + ';return Meal')(); Meal.set(rd('match.json'), X);
  const SL = ['rice', 'soup', 'side', 'snack', 'drink'], H = {}, T = {}; let c = 0;
  for (const l of fs.readFileSync((process.env.NUTRI_DIR || '/tmp/charum-nutri') + '/neis.jsonl', 'utf8').trim().split('\n')) { const r = JSON.parse(l); let t = 0; for (const d of Meal.dips(Meal.parse(r.m))) { if (d.opt === 'sub') continue; const k = d.pic, s = Math.max(0, SL.indexOf(d.slot || 'side')), a = D[k] || G[d.kind] || G['-무침'], f = d.slot === 'drink' ? 1 : N.배율[r.k][s] / N.배율['중학교'][s], w = won(swap(d.name, a)) * f * (d.opt ? .4 : 1); t += w; const o = T[d.name] = T[d.name] || [0, 0]; o[0]++; o[1] += w; } (H[r.k] = H[r.k] || []).push(t); c++; }
  for (const k in H) { const a = H[k].sort((x, y) => x - y), q = p => Math.round(a[Math.floor(a.length * p)]); console.log(k, a.length + '끼', '평균', Math.round(a.reduce((x, y) => x + y, 0) / a.length), '10%', q(.1), '가운데', q(.5), '90%', q(.9)); }
  console.log('돈이 많이 드는 음식:', Object.entries(T).sort((a, b) => b[1][1] - a[1][1]).slice(0, 40).map(([n, o]) => `${n} ${Math.round(o[1] / o[0])}×${o[0]}`).join(', '));
}
module.exports = { D, G, I, won, X, N };
if (require.main === module) {
  if (process.argv[2] !== '--check') { fs.writeFileSync(M + 'cost.json', JSON.stringify(out)); console.log('재료', used.length, '(시세', used.filter(k => I[k][4]).length + ')', '음식', Object.keys(D).length, '크기', fs.statSync(M + 'cost.json').size); }
  if (process.argv[2] === '--check') check();
  console.log('빠진 음식', miss.length, miss.map(k => k + '=' + X[k].name).join(' ')); console.log([...new Set(warn)].join('\n'));
}
