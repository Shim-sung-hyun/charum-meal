급식 앱 도구 목록 (2026-12-27 web_app/tools/README.txt에서 옮김)
그림 넣는 차례는 016/그림일.txt 맨 위.

  meal-food.py     016 급식 음식(2026-12-22): 여러 조각 한 장(--cells 2x2)을 오려 식판 칸에 꼭 맞게 담음(벽에 닿게 채우고 닿은 자리에만 그늘, 국물은 국그릇에, 과일은 접시에). 투명 바탕의 제미나이 로고도 저절로 지움. 음식이 칸 경계를 넘으면 --box 왼쪽,위,오른쪽,아래로 그 자리만
                   · 빙처럼 바둑판·흰 바탕·접시가 그려져 와도 사진 바탕 지우개로 음식만 떼어 냄 — pip install onnxruntime 한 번(모델은 저절로 받음, 없으면 예전 방법, 2026-12-23)
                   · --kind side|rice|soup · --film 국물 번짐 · --pale 흰 테 · --refit 식판이 바뀌면 모두 다시 · --look 식판에 올린 모습 한 장
  meal-store.py    급식 그림 올리기(2026-12-29) — 새 그림·바뀐 그림을 비공개 백업(charum-meal-backup)에 먼저, 그다음 R2로. charum-meal을 올리기 전에 돌림. --dry 보기만. 그림은 charum-meal에 올리지 않고 목록만.
  meal_pics.py     GitHub에 없는 그림 받기(2026-12-29) — 새 세션에서 맨 먼저 한 번. 다른 도구도 이것으로 그림을 받아 씀. 당번은 --out으로 가지 pic-out에 올림.
  meal-spare.py    예비 그림(media/spare/) 맞추기(2026-12-29) — 앞뒤 한 달 급식에 자주 나온 음식만. 일요일마다 당번이 돌림. --look 보기만.
  meal-sauce.py    016 소스 한 숟가락(2026-12-23): 투명 바탕 여섯 조각 한 장 → media/meal/sauce/(로고 지움·닿은 그늘·폭 240).
  meal-price.py    가격 당번(2026-12-26) — 급식 식재료의 소매가격(한국농수산식품유통공사, 공공데이터포털) → media/meal/price.json. GitHub Actions meal-price.yml이 날마다. 인증키는 저장소 Secrets의 DATA_GO_KR_KEY(없으면 아무 일도 안 함).
  meal-cost.js     한 끼 재료비 자료 만들기(2026-12-26, 016 영양사용) — 가격 당번이 받은 값 + 음식마다 재료·1인분 양 → media/meal/cost.json. --check 실제 급식 1만 끼로 한 끼 값 견주기
  meal-nutri.js    급식 음식 한 몫의 열량·영양소·흔한 알레르기 만들기(2026-12-26, 016 영양사용) → media/meal/nutri.json·names.json. --std 식약처 자료 받기, --neis 실제 급식 받기, 그냥 돌리면 셈하고 얼마나 맞는지 적음. 새 그림을 넣은 뒤 한 번
  meal-line.py     색칠 당번(2026-12-24) — 급식 그림을 색칠 도안으로(Cloudflare FLUX.2 klein) → media/meal/line/. GitHub Actions meal-line.yml이 날마다 남은 무료 사용량만큼. 선생님이 고른 글은 --mark ok=… redo=… no=…, 남은 수 --left
  meal-draw.py     급식 음식 사진 자동 그리기 시험(2026-12-24) — media/meal/next.json의 "en" 설명으로 → media/meal/draft/. GitHub Actions meal-draw.yml을 손으로 부를 때만
  meal-missing.js   식단표에 있는데 그림이 없는 급식 음식 찾기(2026-12-25) — 오늘에서 앞뒤로 가까운 급식날부터 보임(다음 묶음은 meal-day.js로 고름). 나이스에서 급식 더 모으기(--fetch), 학교 번호 목록(--schools), 규칙 시험(--try), 앞 판과 견주어 그림이 달라진 음식 모두 보기(--changed, 규칙·그림을 고치면 꼭), **다음 묶음 고르기(--plan 13: 없는 음식 13장·바꾸기 13장을 오늘에서 가까운 지난날·다가오는 날부터)**, 바꿀 옛 그림(--old), 안 받은 음식(--wait), 새로 받은 음식 이름에 어떤 그림이 붙는지(--who new, 급식을 받으면 꼭)·한 그림에 붙는 이름 모두(--who 그림id), 급식표를 앱이 어떻게 읽는지(--read '밥 | 국 | …'), 끝말에 막혀 글씨로 나오는 음식(--blocked). 모은 것 media/meal/menu-names.json
  meal-day.js      급식날 하루를 통째로 채우기(2026-12-26) — 그날 전국 급식(학교급마다 700곳)을 받아 앱처럼 읽고 찬 정도와 빈 음식 이름을 많이 나온 차례로 냄(한 학교에만 나온 것까지). node tools/meal-day.js 20261228 20261229 --dir 폴더. **다음 묶음은 이것으로 고름**(앞으로 하루씩). 이름만 다른 같은 음식은 match.json same에
  meal-why.js      음식 이름이 왜 글씨로만 나오는지 보기(2026-12-29) — node tools/meal-why.js 이름…, 받아 둔 급식 전체는 --day 폴더. 이름을 다시 푸는 말 목록(match.json alike)을 돌볼 때 씀. 고칠 때는 --add(같은 음식 잇기 same, 철자 vary, 재료 foods …)
  meal-ref.py      음식 참고 사진을 만개의레시피에서 6장씩 찾아 한 장에 모음(주소만 씀)
  meal_part.py     016 급식(2026-12-25): 꽉 차고 가지런한 음식 그림을 한 사람 몫만 자연스럽게 덜어 담기 — 가운데 덩이만 남기거나(pile) 온전한 조각만 골라 흩어 놓음(pick), 하나만 떼어 내거나(one:번호, 간식) 몇 조각만 뺌(less:번호+번호, X자로 놓인 고기). 번호는 --seg 뒤 --nums로 봄. 조각은 SAM 2.1이 알아봄(--seg), --set 이름=pile 이름=pick:4. 오린 그림을 크게 보기(--look)와 조각 사이 흰 자국 지우기(--wipe)
  meal-take.py     016 받은 급식 그림 한 묶음을 앱에 넣기(2026-12-27): open(zip 풀어 한눈에) → cut(오리기, 뒤에서) → look(오린 것 모아 봄) → put(그림·규칙·설명·재료값·영양까지 한 번에, 틀린 이름이 있으면 아무것도 안 바꾸고 멈춤). 차례는 016/그림일.txt 맨 위
  meal-shot.js     016 앱 화면 시험(2026-12-27): 급식 다섯 끼를 차려 식판·영양사용·복사 화면을 띄우고 오류와 없는 파일을 셈. 끼니.json으로 새 음식을 차려 볼 수 있음
  meal-prompt.py   음식 목록 글 → 제미나이 프롬프트 글 + copy.html + 받을 그림 next.json을 한꺼번에(--list id…: 안 받은 음식의 글을 그대로 다시 꺼내 새 묶음에 넣기, --day 번호…: 안 받은 장을 한 글로 엮음)
  tools/meal-line.html             색칠 도안 고르기 — 색칠 당번이 그린 것을 보고 다시 그리기·안 쓰기를 눌러 복사 → Claude가 tools/meal-line.py --mark
  tools/meal-link.html             그림 하나에 이어진 음식 이름(2027-01-02) — 재료가 다른 것부터 보고 맞지 않는 이름을 눌러 복사 → Claude가 match.json을 고침. 목록은 node tools/meal-link.js(media/meal/link.json), 연결을 고친 뒤 다시 돌림
  tools/meal-count.html            하나일까, 서넛일까 — 간식·과일·간식 같은 반찬 93가지를 하나·서넛·기존 그림에서 골라 복사(one=·few=·keep=) → Claude가 media/meal/count.json "pick"에 적고 meal_part.py --set 이름=img:1(하나)·img:3(서넛)·as(기존)로 앱에 넣음

  sync-modules.py  공통 모듈 넣기(원본은 옆에 받아 둔 web_app/common, mealTable·mealPic만 여기 common/)
  check-files.py   화면과 그림 목록이 가리키는 파일이 다 있는지
  trash.py         안 쓰는 그림을 보관함(media/archive)으로
