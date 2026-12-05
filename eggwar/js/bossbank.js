window.GAME = window.GAME || {};
// ============================================================================
//  보스 시트 은행 — 태현님이 생성기로 만들어 온 보스 그림(유니티에서 검증된 그
//  자산)을 웹에서 그대로 재생한다. (2026-08-19 아트 승급 1단계)
//
//  · 메타는 유니티 bossmeta JSON 을 그대로 옮긴 표다(도구: 이 파일 상단 생성 주석).
//    drawScale = px ÷ 게임px (유니티 pixelsPerUnit 과 같은 뜻) —
//    표시 크기 = 타일px ÷ drawScale × (지금 반지름 ÷ 기본 반지름).
//    기본 반지름은 GAME.UNITS 의 원본 radius(프로필 축척 전)다. 세로/폰에서
//    WORLD_SCALE 로 반지름이 줄면 그림도 같은 비율로 준다.
//  · 접지점 앵커 = 타일 아래-가운데(유니티 기본과 동일. pivot 메타가 오면 그 값).
//  · 로드는 판마다 필요한 한 장만(scene.load.image, 비동기) — 준비 전엔 호출부가
//    벡터 폴백으로 그린다(화면이 비지 않는 것이 우선).
//  · phases>1(애니메이션 시트)은 **왕복 재생**(pingpong, 2026-09-03 시즌2 S-A) —
//    유니티 BossView 와 같은 규칙: 한 바퀴 = 2×(N−1) 칸, loopMs 가 한 바퀴 길이.
//    시계는 **렌더 시계**(scene.time.now)다. 시뮬 시계(state.elapsed)를 쓰면 배속·
//    히트스톱·록스텝 지연이 그림에 섞이고, 시뮬이 멈춘 프레임(결과 화면 직전)에
//    그림도 얼어붙는다 — 이 게임의 절차 모션(호흡·걸음)이 렌더 시계를 쓰는 것과 같다.
//    칸은 텍스처 **프레임**으로 등록한다(`_ensureFrames`) — `setCrop` 은 표시 크기를
//    안 줄이는 함정(CLAUDE.md, dragonasset 사고)이라 쓰지 않는다.
//    ⚠ 관절 리깅(BossRig)은 시트 **전체**를 굽는다 — 다칸 시트는 리그를 타지 않는다
//      (칸 재생이 리그를 대신한다). 두 개를 겹치면 부위마다 이웃 칸이 비친다.
// ============================================================================
GAME.BossBank = (function () {
  'use strict';
  //  모션 시트 접미사. `B.MOTIONS` 가 이 배열을 그대로 내보낸다 — 아래 저울 맞추기가
  //  DATA 보다 먼저 이것을 읽어야 해서 위로 올렸다(두 벌로 두면 조용히 갈라진다).
  var MOTIONS = ['death', 'skill', 'attack', 'walk'];

  var DATA = {
    //  pivotY: 바닥 효과(먼지·흙판)를 시트에서 지우며 실측한 **새 접지선**(px).
    //  안 주면 타일 바닥 — 지운 시트는 바닥에 투명 띠가 남아 발이 떠 보인다.
    //  sizeMul 0.8 — 2026-08-23 태현님: "40층 재파수병 크기를 20% 정도 줄여줘".
    "bossAshSentry": {"art":"beast:sentry:ash","tileW":341,"tileH":344,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":1.9925,"pivotY":343,"sizeMul":0.8,"fitH":0.9971,"footY":0.9971},
    "bossAshSentry-death": {"art":"beast:sentry:ash","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2600,"play":"once","drawScale":1.8605,"pivotY":320,"sizeMul":0.8,"headY":0.078,"fitH":0.8187,"footY":1},
    "bossAshSentry-skill": {"art":"beast:sentry:ash","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1900,"play":"once","drawScale":1.8605,"pivotY":320,"sizeMul":0.8,"headY":0.078,"fitH":0.8781,"footY":0.9938},
    "bossAshSentry-attack": {"art":"beast:sentry:ash","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1400,"play":"once","drawScale":1.8605,"pivotY":320,"sizeMul":0.8,"headY":0.078,"fitH":0.8656,"footY":1},
    "bossAshSentry-walk": {"art":"beast:sentry:ash","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2400,"play":"loop","drawScale":1.8605,"pivotY":320,"sizeMul":0.8,"headY":0.078,"fitH":0.8156,"footY":0.9531},
    "bossChief": {"art":"chieftain","tileW":429,"tileH":429,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":2.4865,"pivotY":428,"fitH":1,"footY":1},
    "bossDragonClaw": {"art":"beast:claw:ember","tileW":381,"tileH":429,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":2.4865,"pivotY":428,"fitH":1,"footY":1},
    "bossDragonCrack": {"art":"beast:eggeye:ember","tileW":507,"tileH":428,"cols":1,"rows":1,"phases":1,"loopMs":0,"drawScale":2.488,"pivotY":428,"fitH":1,"footY":1},
    "bossDragonEgg": {"art":"beast:egg:ember","tileW":322,"tileH":429,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":2.4848,"pivotY":428,"fitH":1,"footY":1},
    "bossDragonEggCracked": {"art":"beast:eggcrack:ember","tileW":542,"tileH":428,"cols":1,"rows":1,"phases":1,"loopMs":0,"drawScale":2.487,"pivotY":428,"fitH":0.9977,"footY":0.9977},
    "bossDragonLord": {"art":"beast:dragon:ember","tileW":732,"tileH":602,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":3.486,"pivotY":601,"sizeMul":1.4,"fitH":0.9967,"footY":0.9983},
    "bossDrakeAsh": {"art":"beast:drake:ash","tileW":463,"tileH":429,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":2.4878,"pivotY":429,"fitH":1,"footY":1},
    "bossDrakeAsh-death": {"art":"beast:drake:ash","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2600,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0,"fitH":0.825,"footY":0.9812},
    "bossDrakeAsh-skill": {"art":"beast:drake:ash","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1900,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0,"fitH":0.8594,"footY":0.9812},
    "bossDrakeAsh-attack": {"art":"beast:drake:ash","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1400,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0,"fitH":0.9063,"footY":0.9844},
    "bossDrakeAsh-walk": {"art":"beast:drake:ash","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2400,"play":"loop","drawScale":1.8605,"pivotY":320,"headY":0,"fitH":0.8187,"footY":0.9938},
    "bossDrakeFrost": {"art":"beast:drake:frost","tileW":457,"tileH":430,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":2.4882,"pivotY":429,"fitH":0.9977,"footY":1},
    "bossDrakeFrost-death": {"art":"beast:drake:frost","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2600,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8313,"footY":0.9781},
    "bossDrakeFrost-skill": {"art":"beast:drake:frost","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1900,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8938,"footY":0.9719},
    "bossDrakeFrost-attack": {"art":"beast:drake:frost","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1400,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.9219,"footY":1},
    "bossDrakeFrost-walk": {"art":"beast:drake:frost","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2400,"play":"loop","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.85,"footY":0.9812},
    "bossDrakeStorm": {"art":"beast:drake:storm","tileW":495,"tileH":430,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":2.4872,"pivotY":429,"fitH":0.9953,"footY":0.9977},
    //  ⚠ 둥지 포탑 — **일부러 끈다**(2026-09-05 태현님: "둥지에서 화살쏘는건 롤백해").
    //     벡터 발리스타로 돌아간다. 시트 파일(assets/boss/bossNest.png)과 실측값은 남긴다.
    "bossNest": {"off":true,"art":"ballista","tileW":757,"tileH":428,"cols":1,"rows":1,"phases":1,"loopMs":0,"drawScale":2.4888,"pivotY":428,"fitH":1,"footY":1},
    "bossShell": {"art":"guardian","tileW":403,"tileH":429,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":2.4868,"pivotY":428,"fitH":1,"footY":1},
    "bossShell-death": {"art":"guardian","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2600,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8562,"footY":1},
    "bossShell-skill": {"art":"guardian","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1900,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8594,"footY":0.9875},
    "bossShell-attack": {"art":"guardian","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1400,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.9,"footY":1},
    "bossShell-walk": {"art":"guardian","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2400,"play":"loop","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8688,"footY":0.9969},

    //  ── 시즌2 「다섯 세계」 세계 보스 (2026-09-03 S-A) ─────────────────────────
    //  초원(1~30)은 현행 셋(bossChief·bossShell·bossNest)이 그대로 맡는다.
    //  아래 넷은 **자리만** 잡아 둔 것이다 — `pending: true` 인 동안은 ensure() 가
    //  파일을 요청하지 않는다(없는 URL 을 매 프레임 GET 하면 404 가 CDN 에 눌어붙는다 —
    //  CLAUDE.md 배포 함정). 그동안은 bossart 벡터 폴백이 그린다(화면이 비지 않는다).
    //  규격(브리프 docs/proposals/2026-09-03-season2-art-brief.md §2): 시트 1행 × 3칸
    //  왕복, 1536×512 검은 배경, 옆모습 1방향. 도착하면
    //    tools/import-boss-art.ps1 -In <파일> -Key w_mist_boss -Cols 3 -Web
    //  가 잘라 assets/boss/ 에 넣고 **이 줄을 실측값으로 덮어쓴다**(pending 이 빠진다).
    //  tileW/tileH/drawScale 은 그때까지 브리프 규격의 계산값(512×512, 512/172).
    //  ⚠ art 문자열은 S-W(units.js)가 def.art 에 적는 값과 같아야 벡터 폴백이 결을 탄다
    //    (bossart.parse 가 모르는 결은 ash 로, 모르는 종류는 drake 골격으로 그린다)
    //  2차 S-A(2026-09-03) 대조 — units.js 의 세계 보스 키 ↔ 이 표의 키(metaOf 는 def.key 가
    //  표에 없으면 **art 문자열**로 찾는다 — 그래서 units 키와 표 키가 달라도 시트가 붙는다):
    //    bossSwampMother(늪의 어미)  → w_mist_boss  (beast:bogmother:frost)
    //    bossAshLord(재의 군주)      → w_ash_boss   (beast:ashlord:ember)
    //    bossRiftGiant(균열 거인)    → w_rift_boss  (beast:riftgiant:ash)
    //    bossStormKing(폭풍의 왕)    → w_storm_boss (beast:stormking:storm)
    //    초원(1~30) 보스 셋은 위 bossChief/bossShell/bossNest 그대로.
    //  boss-shot 35/60/100/150 실측(2026-09-03): pending 넷은 drake 골격 벡터 폴백으로 뜬다(예외 0).
    //  phases>1 왕복 재생은 `frameIndex` 를 tools/render-audit.js 가 0 1 2 1 0… 으로 검사한다 —
    //  실제 시트가 오면 `-Cols 3 -Phases 3 -Web` 로 들여온 뒤 boss-shot 으로 칸이 도는지 다시 볼 것..
    //  ⚠⚠ **`art` 를 비우지 말 것.** units 키(bossSwampMother)와 이 표의 키(w_mist_boss)가
    //  다르므로 `metaOf` 는 **art 문자열로** 둘을 잇는다(위 61~64줄). 2026-09-08 임포트에서
    //  `import-boss-art.ps1` 이 storm 만 제자리에 덮고 나머지 셋은 뒤에 새로 붙였는데,
    //  그 새 항목들의 art 가 `""` 였다 — 시트는 들어왔는데 **아무 보스도 그걸 못 찾는**
    //  상태였다(중복 키라 뒤엣것이 이겨서 조용히 그렇게 된다). 임포터를 쓸 때마다 확인할 것.
    "w_mist_boss": {"art":"beast:bogmother:frost","tileW":388,"tileH":429,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":2.4852,"pivotY":428,"fitH":1,"footY":1},
    "w_mist_boss-attack": {"art":"beast:bogmother:frost","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1400,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.9,"footY":0.9812},
    "w_mist_boss-death": {"art":"beast:bogmother:frost","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2600,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8562,"footY":1},
    "w_mist_boss-skill": {"art":"beast:bogmother:frost","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1900,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.875,"footY":0.975},
    "w_mist_boss-walk": {"art":"beast:bogmother:frost","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2400,"play":"loop","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8812,"footY":0.9938},
    "w_ash_boss": {"art":"beast:ashlord:ember","tileW":348,"tileH":429,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":2.4889,"pivotY":428,"fitH":1,"footY":1},
    "w_ash_boss-death": {"art":"beast:ashlord:ember","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2600,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8938,"footY":1},
    "w_ash_boss-skill": {"art":"beast:ashlord:ember","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1900,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.875,"footY":0.9812},
    "w_ash_boss-attack": {"art":"beast:ashlord:ember","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1400,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.9,"footY":1},
    "w_ash_boss-walk": {"art":"beast:ashlord:ember","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2400,"play":"loop","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8875,"footY":0.9844},
    "w_rift_boss": {"art":"beast:riftgiant:ash","tileW":463,"tileH":430,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":2.4882,"pivotY":429,"fitH":1,"footY":1},
    "w_rift_boss-death": {"art":"beast:riftgiant:ash","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2600,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.825,"footY":1},
    "w_rift_boss-skill": {"art":"beast:riftgiant:ash","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1900,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8906,"footY":0.9844},
    "w_rift_boss-attack": {"art":"beast:riftgiant:ash","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1400,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8875,"footY":1},
    "w_rift_boss-walk": {"art":"beast:riftgiant:ash","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2400,"play":"loop","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8625,"footY":0.9781},
    "w_storm_boss": {"art":"beast:stormking:storm","tileW":419,"tileH":430,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":2.4906,"pivotY":429,"fitH":1,"footY":1},
    "w_storm_boss-death": {"art":"beast:stormking:storm","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2600,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8625,"footY":0.975},
    "w_storm_boss-skill": {"art":"beast:stormking:storm","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1900,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.9187,"footY":1},
    "w_storm_boss-attack": {"art":"beast:stormking:storm","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":1400,"play":"once","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.9156,"footY":1},
    "w_storm_boss-walk": {"art":"beast:stormking:storm","tileW":320,"tileH":320,"cols":12,"rows":1,"phases":12,"loopMs":2400,"play":"loop","drawScale":1.8605,"pivotY":320,"headY":0.078,"fitH":0.8594,"footY":0.975},
    //  용의 발·날개 (2026-09-09) — v1.07 에서 래스터를 접고 벡터로 되돌렸던 둘이다.
    //  이번에 제대로 된 그림이 나와 다시 시트로 돌아왔다(태현님: "동그라미 등 도형으로만
    //  만들어진 용, 이거 깔끔히 다 교체해"). 임포터가 `-Radius` 를 줘야 들어간다 —
    //  balance.json 에 이 둘의 유닛 키가 없어서 반경을 스스로 못 찾는다.
    //  ⚠ 임포터가 `art` 를 `""` 로 넣는다. 이 둘은 units 키와 표 키가 같아 키 조회로
    //    찾아지지만, 위 규약대로 손으로 채워 둔다(다음 사람이 규칙을 의심하지 않게).
    "bossDragonFoot": {"art":"beast:foot:ember","tileW":401,"tileH":428,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":2.4872,"pivotY":427,"fitH":0.9977,"footY":0.9977},
    "bossDragonWing": {"art":"beast:wingpart:ember","tileW":434,"tileH":429,"cols":1,"rows":1,"phases":1,"loopMs":0,"play":"static","drawScale":2.4874,"pivotY":428,"fitH":0.9977,"footY":0.9977}
  };

  //  보스 인트로 대사 (2026-08-23 4차 — battle._setupBossIntro 가 읽는다).
  //  ⚠ 12세 이용가 톤 — 위협은 하되 잔혹 묘사는 없다. 없는 키는 def.desc 폴백.
  var LINES = {
    bossChief: '내 부족의 알들을 밟고 여기까지 왔느냐.',
    bossShell: '……단단한 것만이, 남는다.',
    bossNest: '둥지가 침입자를 겨눈다 — 화살이 쏟아진다!',
    bossAshSentry: '잿길을 밟은 값은, 재가 되어 치르는 법.',
    bossDrakeAsh: '하늘이 어두워진다 — 잿날개가 내려앉는다.',
    bossDrakeFrost: '숨이 얼어붙는다…… 느려진 발은 먹잇감일 뿐.',
    bossDrakeStorm: '바람이 운다. 서 있는 것부터 날려주마.',
    bossDragonFoot: '이것은 겨우…… 발끝이다.',
    bossDragonClaw: '다섯 손가락이 전장을 통째로 움켜쥔다.',
    bossDragonWing: '날갯짓 한 번에 하늘이 접힌다.',
    bossDragonEgg: '알 속에서 무언가 뛰고 있다…… 두근. 두근.',
    bossDragonEggCracked: '껍질에 금이 갔다. 안의 것이 밀어내고 있다.',
    bossDragonCrack: '틈새의 눈이 — 너를 보았다.',
    bossDragonLord: '태초의 용이 눈을 떴다. 모든 알의 어버이가.'
  };

  //  ── 전장 레이어 탑승 (2026-08-23 4차) ─────────────────────────────────────
  //  전투 씬은 전장 그림을 worldLayer 컨테이너에 담아 줌을 건다. 보스 이미지가
  //  씬 직속으로 남으면 **줌과 따로 놀아** 확대 중 보스만 제자리에 남는다
  //  (인트로 실측 — PC 휠 줌에도 있던 잠복 버그다). 컨테이너는 자식 depth 를
  //  무시하고 add 순서로 그리므로(v2.41 규율), 넣는 순서가 곧 층이다.
  //  ⚠⚠ **add 만 하면 보스가 유닛·영웅 위에 얹힌다** (2026-09-09 실측).
  //    컨테이너는 자식 depth 를 무시하므로 `img.setDepth(-0.5)` 는 여기서 아무 일도
  //    안 한다. 실제 순서를 뽑아 보니 `this.g`(아레나+유닛+영웅+이펙트) 가 index 6,
  //    보스 이미지가 index 62 였다 — **영웅이 보스 앞에 서면 보스 그림 뒤로 사라진다**
  //    (scratchpad/overlap-proof.png 로 픽셀 확인). 2026-09-08 에 "보스를 뒤 레이어로"
  //    고쳤다고 한 것이 실제로는 안 걸려 있었다.
  //  → `scene.g` **바로 아래**로 내린다. 구운 배경(RenderTexture, index 0)보다는
  //    위라 배경에 묻히지도 않는다. `gearbank._order(img, g, behind)` 와 같은 수법이고
  //    그쪽 주석이 이 함정을 이미 적어 두고 있었다(등짐·화살통이 몸 뒤로 가는 그 코드).
  //  ⚠ **이미 아래에 있으면 건드리지 않는다.** 매 프레임 옮기면 보스끼리(본체·리그
  //    부위)의 순서가 뒤집힌다 — gearbank 가 같은 이유로 같은 가드를 둔다.
  function mount(scene, img) {
    var wl = scene.worldLayer;
    if (!wl) return;
    if (img.parentContainer !== wl) wl.add(img);
    var g = scene.g;
    if (!g || g.parentContainer !== wl) return;
    var gi = wl.getIndex(g), ii = wl.getIndex(img);
    if (gi < 0 || ii < 0) return;
    if (ii > gi) wl.moveTo(img, gi);       // 유닛보다 위면 바로 아래로 내린다
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  저울 맞추기 — 배율은 **타일이 아니라 내용** 기준 (v4 2단계 B, 2026-12-05)
  // ══════════════════════════════════════════════════════════════════════════
  //  ## 무엇이 틀렸나 (`tools/asset-hygiene-audit.js gate=4` 가 체급 29/32 · 발바닥
  //     16/32 로 잡아낸 것)
  //  `drawScale` 은 「시트 px ÷ 게임 px」인데 그 분자가 **타일**이다. 정지 시트는 그림이
  //  타일을 **1.000** 채우지만 모션 시트 36장은 **0.82~0.92** 만 채운다 → 같은 보스가
  //  상태에 따라 **−17.4%~+5.9%** 로 체급이 흔들렸다(`bossAshSentry` −13.7% ·
  //  `w_rift_boss-death` −17.4%). `pivotY` 도 같은 뿌리다 — 타일 바닥(320)에 박혀 있어
  //  그림 아래 투명 띠만큼 **발이 떴다**(걷기 시트 최대 **6.4 그려지는px**).
  //
  //  ## 고침 — 분자를 **내용 bbox** 로 옮긴다
  //      유효 drawScale = drawScale(타일 기준) × fitH    fitH  = 내용 세로 **최대** ÷ tileH
  //      pivotY         = tileH × footY                 footY = **가장 낮은** 내용 바닥 ÷ tileH
  //  이러면 그려지는 **몸** 높이가
  //      fitH × tileH × k  =  tileH ÷ drawScale × sizeMul × (지금 반지름 ÷ 기본 반지름)
  //  로 정리돼 **fitH 가 식에서 떨어져 나간다.** 임포터가 모든 시트를
  //  `tileH ÷ drawScale = 172` 로 맞춰 놨으므로(정지 171.98~172.00 · 모션 172.00) 한 보스의
  //  정지·모션이 **같은 몸 높이**를 갖는다 — 시트 해상도와 무관하게 성립하는 이유다.
  //
  //  ⚠⚠ **픽셀 절대값을 코드에 박지 않는다.** `fitH`·`footY` 는 **무차원 비율**이라
  //    시트를 균등 리사이즈해도 그대로 맞고, px 환산은 **같은 표의 `tileH`** 가 한다
  //    (= 임포터가 tileH·drawScale 을 고치면 pivotY 가 저절로 따라온다). 값은
  //    `node tools/boss-fit-bake.js --write` 가 PNG 알파를 재서 적는다 — **내용을 다시
  //    자르거나 재키잉하면 그 도구를 다시 돌린다.** 손으로 고치지 말 것.
  //  ⚠ `fitH`/`footY` 가 없는 줄은 **한 톨도 안 바뀐다**(opt-in — 이 저장소의
  //    `slowMul`·`knockback` 과 같은 패턴).
  //  ⚠ 접지선을 「가장 낮은 칸」으로 잡는 근거는 `tools/boss-fit-bake.js` 머리 주석에
  //    있다(가운데값은 절반의 칸을 땅 밑에 넣는다 — 관문을 통과시키려고 제품을 더
  //    틀리게 만드는 쪽이라 쓰지 않았다).
  //
  //  ## 같은 수술의 나머지 절반 — 시트의 **임자 유닛**이 직접 조회되게 둔다
  //  `draw` 의 `base` 는 `GAME.UNITS[시트키].radius` 다 — 「지금 반지름 ÷ 기본 반지름」의
  //  분모이고 그 비가 프로필 축척(WORLD_SCALE·UNIT_DRAW_SCALE)을 그림에 옮긴다. 그런데
  //  **모션 시트 36장과 세계 보스 정지 시트 4장은 시트 키가 유닛 키가 아니다**
  //  (`bossAshSentry-walk` · `w_mist_boss` ↔ `bossSwampMother`) → 조회가 실패해
  //  `base = rScaled` 로 떨어지고 비가 **1 로 무너진다** = 프로필 배율이 통째로 사라진다
  //  (실측: PC·폰·세로 전부 172px. 정지 시트는 프로필마다 줄어드는데 모션은 안 줄었다).
  //  체급 점프의 남은 5.8%p 가 바로 이것이라 **배율과 한 자리에서 같이 고친다.**
  //  → 시트 키로도 임자 def 가 찾아지게 색인을 깐다. 찾는 규칙은 `metaOf` 와 **같다**:
  //    모션은 기본 시트를 따르고, 키가 다른 세계 보스는 `art` 로 잇되 **보스끼리만**.
  //  ⚠⚠ **열거되지 않게**(`enumerable: false`) 깐다. `GAME.UNITS` 를 `for..in` 으로 훑는
  //    곳이 **시뮬에 있다**(`js/combat.js` 의 보스 무작위 뽑기) — 거기 걸리면 시트 키가
  //    스폰 후보가 된다. 직접 조회(`UNITS[키]`)만 찾아지고 열거·`Object.keys`·
  //    `JSON.stringify` 에는 안 보인다.
  //  ⚠ 값은 **원본 def 를 그대로 가리킨다.** 사본을 두면 밸런스가 두 벌로 갈라진다.
  //  ⚠ `def.radius` 는 **읽기만** 한다 — 사거리 판정(`range + 대상반지름`)이 그 값을
  //    쓰므로 건드리면 밸런스가 조용히 움직인다(파수꾼 radius 실측이 그 증거다).
  function _ownerDefOf(sheetKey) {
    var U = GAME.UNITS;
    if (!U) return null;
    if (U[sheetKey]) return U[sheetKey];
    var baseKey = sheetKey;
    for (var i = 0; i < MOTIONS.length; i++) {
      var suf = '-' + MOTIONS[i];
      if (sheetKey.length > suf.length && sheetKey.slice(-suf.length) === suf) {
        baseKey = sheetKey.slice(0, -suf.length);
        break;
      }
    }
    if (U[baseKey]) return U[baseKey];
    var art = DATA[baseKey] && DATA[baseKey].art;
    if (!art) return null;
    for (var k in U) if (U[k] && U[k].isBoss && U[k].art === art) return U[k];
    return null;
  }

  (function _calibrate() {
    var U = GAME.UNITS;
    for (var key in DATA) {
      var m = DATA[key];
      if (!m || m._fitted) continue;
      m._fitted = 1;
      //  비율이 0~1 밖이면 잘못 구운 값이다 — 쓰지 않는다(조용히 몸을 부풀리지 않게).
      if (m.fitH > 0 && m.fitH <= 1) m.drawScale = m.drawScale * m.fitH;
      if (m.footY > 0 && m.footY <= 1) m.pivotY = m.tileH * m.footY;
      if (!U || U[key]) continue;
      var own = _ownerDefOf(key);
      if (!own || typeof own.radius !== 'number') continue;
      try {
        Object.defineProperty(U, key, {
          value: own, enumerable: false, writable: false, configurable: true
        });
      } catch (e) {}
    }
  })();

  var B = {
    DATA: DATA,
    LINES: LINES,
    _img: {},          // unit키 → 영속 Phaser.Image (매 프레임 재생성 금지 — v1.66 규율)

    //  ── 아직 그림이 없는 세계 보스의 **대역** (2026-09-04 태현님 ⑤) ──────────────
    //  "주술사 궁극기나 협동보스전에서 옛날 보스이미지가 나와 — 새로 추가했던
    //   보스이미지만 나오게해"
    //  시즌2 세계 보스 넷은 아직 시트가 없어(`pending`) 벡터 폴백(옛 그림)으로 떴다.
    //  능력·페이즈·이름은 그대로 두고 **그리는 시트만** 결이 맞는 실물로 대신 세운다.
    //  ⚠ 용의 얼굴 계열은 안 쓴다 — 「얼굴은 300층에서 처음」이라는 사다리를 깨면
    //    안 된다(v1.10 결정). 권속(드레이크)·발톱만 쓴다.
    //  ⚠ 진짜 시트가 도착해 `pending` 이 빠지면 이 표는 **저절로 안 쓰인다.**
    STANDIN: {
      "w_mist_boss":  "bossDrakeFrost",   // 늪의 어미 — 서리 권속
      "w_ash_boss":   "bossDrakeAsh",     // 재의 군주 — 재 권속
      "w_rift_boss":  "bossDragonClaw",   // 균열 거인 — 거대한 손(얼굴 없음)
      "w_storm_boss": "bossDrakeStorm"    // 폭풍의 왕 — 폭풍 권속
    },
    _resolve: function (key) {
      var m = DATA[key];
      //  `off` — 시트는 있지만 **안 쓰기로 한 것**(태현님 롤백 지시). 지우지 않는 이유는
      //  실측해 둔 tile·pivot·drawScale 값을 잃지 않기 위해서다. 되살리려면 이 줄만 지운다.
      if (m && m.off) return null;
      if (m && m.pending) {
        var alt = this.STANDIN[key];
        if (alt && DATA[alt] && !DATA[alt].pending) return { key: alt, m: DATA[alt], standIn: key };
      }
      return { key: key, m: m };
    },

    metaOf: function (def) {
      if (!def) return null;
      if (def.key && DATA[def.key]) return this._resolve(def.key);
      //  ⚠⚠ **art 문자열로 찾지 않는다** (2026-09-05 태현님: "쇠뇌진지랑 둥지에서
      //    화살쏘는건 롤백해 새로만든 이미지는 너무 안어울려").
      //    `art` 는 **그리는 결**이지 신원이 아니다 — 보스와 일반 유닛이 같은 결을
      //    나눠 쓴다. 실측하면 겹치는 짝이 둘이었다:
      //        쇠뇌 진지(mgnest, art 'ballista') ↔ 둥지 포탑(bossNest)
      //        족장(sergeant,  art 'chieftain') ↔ 거대 족장(bossChief)
      //    그래서 v3.23 에서 이 되찾기를 `parse` 보다 앞으로 옮긴 순간, **일반 유닛
      //    두 종류가 1298×734 짜리 보스 그림으로 그려지기 시작했다.** 태현님은 쇠뇌
      //    진지만 짚었지만 족장도 같은 상태였다 — 값이 아니라 **찾는 방법**이 틀렸다.
      //  → 파생 def(정예 `mgnest#6+charge` 같은 키)는 원본 키로 되돌려 찾는다.
      //    `baseKeyOf` 가 그 되돌리기의 정본이다(이 저장소가 로딩 팁에서 이미 겪은 자리).
      if (def.key && GAME.UnitLevel && GAME.UnitLevel.baseKeyOf) {
        var base = GAME.UnitLevel.baseKeyOf(def.key);
        if (base && DATA[base]) return this._resolve(base);
      }
      //  ⚠⚠ **art 되찾기는 보스끼리만 허용한다** (2026-09-08 회귀 수정).
      //    v3.25 에서 이 되찾기를 통째로 없앴다 — 쇠뇌 진지·족장이 보스 시트를 훔쳐
      //    가는 것을 막으려는 것이었고 그 목적은 맞았다. 그런데 세계 보스 넷은
      //    **시트 키가 def 키와 다르다**(`bossAshLord` ↔ `w_ash_boss`). 그래서 키
      //    조회만 남기자 넷이 통째로 시트를 잃고 벡터로 떨어졌다 —
      //    60·100·150·200층이 그 뒤로 계속 민짜 벡터였다(boss-shot 이 잡았다).
      //  → 되찾기를 **`def.isBoss` 일 때만** 연다. 일반 유닛은 여전히 못 훔친다.
      if (def.isBoss && def.art) {
        for (var k in DATA) if (DATA[k].art === def.art) return this._resolve(k);
      }
      return null;
    },

    //  파일이 없어 로드에 실패한 키. **한 번 실패하면 다시 안 묻는다** — 안 그러면
    //  draw() 가 매 프레임 ensure() 를 불러 같은 URL 을 초당 60번 GET 한다.
    _missing: {},
    _hookLoadError: function (scene) {
      if (scene._bossbankLoadErr || !scene.load || !scene.load.on) return;
      scene._bossbankLoadErr = true;
      var self = this;
      scene.load.on('loaderror', function (file) {
        if (file && file.key && String(file.key).indexOf('bossbank:') === 0) self._missing[file.key] = true;
      });
      scene.events.once('shutdown', function () { scene._bossbankLoadErr = false; });
    },

    //  이 판의 보스 시트를 미리 불러 둔다 — battle 씬 create 에서 부른다.
    ensure: function (scene, def) {
      var e = this.metaOf(def);
      if (!e || !scene || !scene.load) return;
      //  자리만 잡힌 키(pending) — 파일이 아직 없다. 요청 자체를 안 한다(벡터 폴백).
      if (e.m.pending) return;
      this.ensureKey(scene, e.key);
    },

    //  한 뱅크 키를 불러온다. `ensure` 가 def 로 찾은 뒤 이걸 부르고, 모션 시트도
    //  같은 자리를 쓴다(`w_mist_boss-death` 처럼 키가 곧 파일명이다).
    // ── 세계 색 (2026-09-09 태현님 지시: 골격 여덟 × 세계 다섯 = 마흔) ─────────
    //  ⚠⚠ **색은 파일로 굽지 않는다.** 8골격 × 4모션 × 5세계 = 160장 = **260MB** 라
    //    배포 저장소가 터진다(실측). 원본 32장(55MB)만 두고 **로드된 뒤 여기서** 돌린다.
    //    결과는 같고 용량은 1/5 이며, 색을 바꾸고 싶으면 이 표 한 줄만 고치면 된다.
    //  ⚠ 값은 `Season.WORLDS` 와 같아야 한다 — 갈라지면 메뉴는 「용암」인데 보스는
    //    다른 주황이 된다. Season 이 있으면 그걸 읽고, 없을 때만 아래 사본을 쓴다.
    //  ⚠ 저장 키는 `ash` 그대로다(진행 기록이 읽는다). 화면 이름만 「용암」이다.
    WORLD_TINT: { meadow: 0x5CD971, mire: 0x7EC8E8, ash: 0xFF2E12, rift: 0x8A5230, storm: 0xFFD400 },

    worldOf: function (scene) {
      var f = scene && scene.tower;
      if (!f) return '';                      // 대전·실시간은 색을 안 입힌다(양쪽이 같아야 한다)
      var TC = GAME.TowerCurriculum;
      if (!TC || !TC.worldFor) return '';
      //  ⚠ `worldFor` 는 **세계 객체**(`{key,name,from,to,color…}`)를 돌려준다 —
      //    문자열로 알고 쓰면 색이 조용히 안 걸린다(2026-09-09 실측: 어미가 늪에서
      //    원본 초록 그대로 떴다). `world-shot` 이 「세계 [object Object]」를 찍고
      //    있었는데 그게 같은 신호였다.
      var w = TC.worldFor(f);
      return (w && w.key) ? w.key : (typeof w === 'string' ? w : '');
    },

    _tintOf: function (world) {
      var S = GAME.Season;
      if (S && S.WORLDS) {
        for (var i = 0; i < S.WORLDS.length; i++) {
          if (S.WORLDS[i].key === world && S.WORLDS[i].color) return S.WORLDS[i].color;
        }
      }
      return this.WORLD_TINT[world] || 0;
    },

    //  원본 텍스처를 그 세계 색으로 돌려 **새 텍스처**로 굽는다. 한 번만.
    //  ⚠ 돌(채도 낮음)은 그대로 두고 빛나는 부분만 물들인다 — 전부 물들이면 색종이가 된다.
    //  ⚠ 색조뿐 아니라 **채도·명도**도 옮긴다. 갈색(균열)은 채도 낮은 주황이라
    //    색조만 돌리면 황금빛이 되어 노랑(벼락)과 안 갈린다(실측).
    _tintTex: function (scene, srcKey, world) {
      var dstKey = srcKey + '@' + world;
      if (scene.textures.exists(dstKey)) return dstKey;
      if (!scene.textures.exists(srcKey)) return null;
      var hex = this._tintOf(world);
      if (!hex) return null;
      var src = scene.textures.get(srcKey).getSourceImage();
      var w = src.width, h = src.height;
      var cv = scene.textures.createCanvas(dstKey, w, h);
      if (!cv) return null;
      var ctx = cv.getContext();
      ctx.drawImage(src, 0, 0);
      var img = ctx.getImageData(0, 0, w, h), d = img.data;

      function toHsv(r, g, b) {
        r /= 255; g /= 255; b /= 255;
        var mx = Math.max(r, g, b), mn = Math.min(r, g, b), df = mx - mn, hh = 0;
        if (df) {
          if (mx === r) hh = ((g - b) / df + (g < b ? 6 : 0)) / 6;
          else if (mx === g) hh = ((b - r) / df + 2) / 6;
          else hh = ((r - g) / df + 4) / 6;
        }
        return [hh, mx ? df / mx : 0, mx];
      }
      function toRgb(hh, s, v) {
        var i = Math.floor(hh * 6), f = hh * 6 - i, p = v * (1 - s),
            q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
        switch (i % 6) {
          case 0: return [v, t, p];
          case 1: return [q, v, p];
          case 2: return [p, v, t];
          case 3: return [p, q, v];
          case 4: return [t, p, v];
          default: return [v, p, q];
        }
      }
      //  이 시트의 '빛나는 부분' 대표 색조·채도·명도 — 여기서 목표까지의 이동량이 나온다.
      var sx = 0, sy = 0, ss = 0, sv = 0, n = 0, i, c;
      for (i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 40) continue;
        c = toHsv(d[i], d[i + 1], d[i + 2]);
        if (c[1] > 0.30 && c[2] > 0.30) {
          sx += Math.cos(c[0] * 6.283185); sy += Math.sin(c[0] * 6.283185);
          ss += c[1]; sv += c[2]; n++;
        }
      }
      if (!n) { return srcKey; }               // 물들일 색이 없다 — 원본 그대로
      var bh = Math.atan2(sy, sx) / 6.283185; if (bh < 0) bh += 1;
      var bs = ss / n, bv = sv / n;
      var t = toHsv((hex >> 16) & 255, (hex >> 8) & 255, hex & 255);
      var shift = ((t[0] - bh) % 1 + 1) % 1;
      var smul = Math.max(0.35, Math.min(2.0, t[1] / Math.max(0.25, bs)));
      var vmul = Math.max(0.45, Math.min(1.15, t[2] / Math.max(0.55, bv)));
      for (i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 8) continue;
        c = toHsv(d[i], d[i + 1], d[i + 2]);
        if (c[1] <= 0.14) continue;
        var o = toRgb((c[0] + shift) % 1, Math.min(1, c[1] * smul), Math.min(1, c[2] * vmul));
        d[i] = Math.round(o[0] * 255); d[i + 1] = Math.round(o[1] * 255); d[i + 2] = Math.round(o[2] * 255);
      }
      ctx.putImageData(img, 0, 0);
      cv.refresh();
      //  ⚠ 칸(프레임)은 **색 텍스처에도 따로 등록**해야 한다 — 원본의 프레임은 안 따라온다.
      this._ensureFrames(scene, dstKey, DATA[srcKey.replace('bossbank:', '')]);
      return dstKey;
    },

    ensureKey: function (scene, key) {
      var m = DATA[key];
      if (!m || m.pending || m.off || !scene || !scene.load) return;
      var texKey = 'bossbank:' + key;
      if (scene.textures.exists(texKey) || this._missing[texKey]) return;
      this._hookLoadError(scene);
      scene.load.image(texKey, 'assets/boss/' + key + '.png?v=' + (GAME.VERSION || '').replace('v', ''));
      scene.load.start();
    },

    // ── 모션 시트 (2026-09-09) ────────────────────────────────────────────────
    //  보스 하나가 상태에 따라 **다른 시트**를 쓴다. 키 규칙은 임포터와 같다:
    //  `<키>-walk` · `-attack` · `-skill` · `-death` (`tools/import-boss-art.ps1 -Motion`).
    //
    //  ⚠ **없으면 아무 일도 안 일어난다.** 시트가 없는 모션은 기본 시트로 떨어지므로,
    //    보스 18종 중 한 종에 death 만 넣어도 나머지는 한 픽셀도 안 바뀐다(opt-in).
    //  ⚠ 상태는 **이미 있는 것을 읽는다** — `_atkOf` 가 예고(wind)·발사(strike)·
    //    이동(moving)을 이미 계산한다. 새 상태를 만들지 않는다(두 벌이 갈라질 자리).
    //  ⚠ 사망은 **걸리면 안 풀린다**(latch). 그리고 `play:'once'` 는 시작 시각이
    //    필요하므로 모션이 바뀐 순간을 `_bbMo.at` 에 적어 두고 그걸 오프셋으로 쓴다.
    MOTIONS: MOTIONS,

    _motionWant: function (unit, atk) {
      if (!unit) return '';
      if (unit.alive === false || (unit.hp !== undefined && unit.hp <= 0)) return 'death';
      if (!atk) return '';
      if (atk.wind > 0.02) return 'skill';        // 예고 중 = 스킬 준비
      if (atk.strike > 0.02) return 'attack';     // 발사 직후 0.42초
      if (atk.moving > 0.45) return 'walk';
      return '';
    },

    //  한 보스의 시트가 여럿(기본 + 모션)이라 `_img` 도 여럿이다. 지금 쓰는 것만
    //  남기고 나머지를 숨긴다 — 안 그러면 갈아탄 뒤에도 옛 그림이 그 자리에 남는다.
    _hideOthers: function (baseKey, keepKey) {
      var pre = baseKey + '-';
      for (var k in this._img) {
        if (k === keepKey) continue;
        if (k !== baseKey && k.lastIndexOf(pre, 0) !== 0) continue;
        var im = this._img[k];
        if (im && im.setVisible) im.setVisible(false);
      }
    },

    //  e(기본 시트)를 지금 상태에 맞는 모션 시트로 바꿔 돌려준다. 없으면 null.
    _withMotion: function (scene, e, unit, atk) {
      if (!unit || !scene) return null;
      var want = this._motionWant(unit, atk);
      var st = unit._bbMo || (unit._bbMo = { name: '', at: 0 });
      //  사망은 한 번 걸리면 안 풀린다 — 시체가 다시 걷기 시작하면 안 된다.
      if (st.name === 'death') want = 'death';
      //  ⚠⚠ **공격·스킬은 한 바퀴를 다 돌고 나서 넘긴다** (2026-09-09 태현님 ④
      //    "스킬이 너무 빨라서 뭐가뭔지 잘 보이지가않아").
      //    `_motionWant` 는 `atk.strike > 0.02` 처럼 **순간값**을 읽는다 — 그 창이
      //    닫히는 즉시 걷기로 돌아가 버려서, 공격 시트 12칸 중 앞 서너 칸만 스치고
      //    사라졌다. 동작이 시작됐으면 **끝까지 보여준다**(사망은 위에서 이미 latch).
      else if (st.name === 'attack' || st.name === 'skill') {
        //  ⚠⚠ **스킬은 공격을 끊고 들어간다** (2026-09-10 실측으로 잡음).
        //    홀드를 넣었더니 진행 중인 `attack` 이 스킬 **예고**를 막았다 — 예고가
        //    지나간 뒤에야 홀드가 풀리니 스킬 시트가 1~3칸만 스치고 사라졌다
        //    (여덟 층 중 셋이 그렇게 빨간불이었다). 예고는 「피하라」는 신호라
        //    평타보다 급하다. 반대(공격이 스킬을 끊는 것)는 막는다.
        //  ⚠⚠ **사망은 어떤 홀드도 막지 못한다** (2026-09-10 실측으로 잡음).
        //    스킬 도중에 죽으면 홀드가 최대 1.9초 동안 `skill` 을 붙들어 그 사이
        //    사망 모션이 아예 안 나왔다(160층에서 「사망 모션 안 나옴」으로 잡혔다).
        //    죽는 것은 «다음에 보여줄 동작»이 아니라 **지금 벌어진 일**이다.
        var jump = (want === 'death') || (want === 'skill' && st.name === 'attack');
        if (!jump) {
          var mHold = DATA[e.key + '-' + st.name];
          if (mHold && scene.time.now - st.at < (mHold.loopMs || 900)) want = st.name;
        }
      }
      //  ⚠⚠ `once` 로 바뀌면서 생긴 자리: 공격 중에 **또 때리면** 모션이 안 바뀌므로
      //    `st.at` 이 그대로라 두 번째 타격은 이미 끝난 마지막 칸에 머문다(= 안 움직인다).
      //    새 동작이 시작되는 순간을 잡아 처음부터 다시 튼다.
      if (want === st.name && want === 'attack' && atk.struck) st.at = scene.time.now;
      if (want === st.name && want === 'skill' && atk.wind > 0.02 && !(st.pw > 0.02)) st.at = scene.time.now;
      st.pw = atk ? (atk.wind || 0) : 0;
      if (want !== st.name) { st.name = want; st.at = scene.time.now; }
      if (!want) return null;
      var key = e.key + '-' + want;
      var m = DATA[key];
      if (!m || m.pending || m.off) return null;
      if (!scene.textures.exists('bossbank:' + key)) { this.ensureKey(scene, key); return null; }
      return { key: key, m: m, motion: want, motionAt: st.at };
    },

    //  준비됐는가 — 그림자를 먼저 그릴지 판단할 때 쓴다(로드 전이면 벡터 폴백).
    ready: function (scene, def) {
      var e = this.metaOf(def);
      return !!(e && !e.m.pending && scene && scene.textures && scene.textures.exists('bossbank:' + e.key));
    },

    //  ── 「아직 안 붙었을 뿐」과 「영영 안 온다」를 가른다 (v4 2단계 B) ──────────
    //  `ready` 가 거짓인 이유는 둘이고 **답이 반대다**:
    //    ① 시트가 오는 중이다            → 기다린다(폴백으로 **옛 그림**을 세우면 안 된다)
    //    ② 파일이 없거나 로드가 실패했다 → 벡터 폴백이 맞다(안 그러면 영영 안 보인다)
    //  ②를 가르는 것이 `_missing`(loaderror 가 한 번만 세운다) 과 `pending`·`off` 다.
    //  ⚠ 호출부(`bossart.draw`)는 이 값이 참일 때 **그림자만** 그린다. 1단계 실측에서
    //    처음 붙는 시트가 21.9~61.9초(평균 35초)였고, 그동안 옛 벡터 용이 서 있었다.
    pendingSheet: function (scene, def) {
      if (!scene || !scene.textures) return false;
      var e = this.metaOf(def);
      if (!e || !e.m || e.m.pending || e.m.off) return false;
      var texKey = 'bossbank:' + e.key;
      if (scene.textures.exists(texKey)) return false;      // 이미 붙었다
      return !this._missing[texKey];                        // 실패한 것은 기다리지 않는다
    },

    //  ── 다칸 시트의 칸을 텍스처 프레임으로 등록한다 (시즌2 S-A) ────────────────
    //  프레임 이름 'p0'..'p{N-1}'. 한 텍스처에 한 번만. cols×rows 격자, 위상 i 는
    //  (i % cols, floor(i / cols)) 칸 — bake-boss-art.js `tileRect` 와 같은 식이다.
    //  ⚠ 시트 실물 크기가 표(tileW×cols)와 안 맞으면 등록하지 않고 정지 그림으로 둔다
    //    (잘못 잘린 칸이 번갈아 나오는 것보다 한 장이 낫다). 콘솔에 한 번만 알린다.
    _ensureFrames: function (scene, texKey, m) {
      var tex = scene.textures.get(texKey);
      if (!tex || tex.frames.p0) return !!(tex && tex.frames.p0);
      var src = tex.getSourceImage();
      var cols = m.cols || 1, rows = m.rows || 1, n = m.phases || 1;
      if (!src || src.width < m.tileW * cols - 1 || src.height < m.tileH * rows - 1) {
        if (!m._sizeWarned && window.console) {
          m._sizeWarned = true;
          console.warn('[bossbank] ' + texKey + ' 시트 크기가 표와 다르다 — 정지 그림으로 둔다',
                       src && (src.width + 'x' + src.height), '표 ' + (m.tileW * cols) + 'x' + (m.tileH * rows));
        }
        return false;
      }
      for (var i = 0; i < n; i++) {
        tex.add('p' + i, 0, (i % cols) * m.tileW, Math.floor(i / cols) * m.tileH, m.tileW, m.tileH);
      }
      return true;
    },

    //  왕복 재생 위상 → 칸 번호. 순수 함수(도구가 직접 검사한다).
    //    nowMs  렌더 시계 · loopMs 한 바퀴(0..N-1..1) · n 칸 수 · play 'pingpong'|'once'|'static'
    //    offset 보스마다 다른 위상 시작(둘이 같은 박자로 움직이면 인형극이 된다)
    frameIndex: function (nowMs, loopMs, n, play, offset) {
      if (!n || n <= 1 || !loopMs || play === 'static') return 0;
      var t = (nowMs + (offset || 0)) / loopMs;
      if (play === 'once') return Math.min(n - 1, Math.floor(Math.max(0, t) * n));
      //  ⚠ `loop` = **앞으로만** 도는 반복. 걷기가 이걸 쓴다 — 왕복은 「갔다 되감기」라
      //    원본이 순환 구간일 때조차 무게가 아니라 떨림으로 읽힌다(태현님 "경박하다").
      //    구간은 `tools/motion-window.js` 가 첫 칸↔끝 칸이 가장 닮은 곳으로 잡아 주므로
      //    이음매가 안 튄다(실측 끝→첫 2.5~5.8 vs 이웃 칸 21~29).
      if (play === 'loop') { var q = Math.floor(t * n) % n; return q < 0 ? q + n : q; }
      var seq = 2 * (n - 1);
      var k = Math.floor(t * seq) % seq;
      if (k < 0) k += seq;
      return k < n ? k : seq - k;
    },

    //  씬마다 한 번, 매 프레임 끝에 「이번 프레임에 안 그린 시트」를 숨기는 스윕을
    //  건다. 보스가 죽으면 drawUnit 이 더는 안 불리는데, 영속 Image 는 스스로 안
    //  사라진다 — 이 스윕이 없으면 죽은 보스 그림이 화면에 박제된다(DragonAsset
    //  계열의 알려진 함정).
    _hookSweep: function (scene) {
      if (scene._bossbankSweep) return;
      scene._bossbankSweep = true;
      var self = this;
      scene.events.on('postupdate', function () {
        var fr = scene.game.loop.frame;
        for (var k in self._img) {
          var im = self._img[k];
          if (im && im.visible && im._bbStamp !== undefined && fr - im._bbStamp > 1)
            im.setVisible(false);
        }
        //  리그 부위 이미지도 같은 규칙으로 거둔다(죽은 보스의 날개가 남으면 유령).
        if (GAME.BossRig) {
          for (var rk in GAME.BossRig._img) {
            var rim = GAME.BossRig._img[rk];
            if (rim && rim.visible && rim._bbStamp !== undefined && fr - rim._bbStamp > 1)
              rim.setVisible(false);
          }
        }
        //  발사 이펙트 그래픽도 — 죽은 보스의 불티가 남으면 유령.
        for (var fk in self._fxg) {
          var fg = self._fxg[fk] && self._fxg[fk].g;
          if (fg && fg.visible && fg._bbStamp !== undefined && fr - fg._bbStamp > 1)
            fg.setVisible(false);
        }
      });
      scene.events.once('shutdown', function () { scene._bossbankSweep = false; });
    },

    //  그린다 — 준비돼 있으면 true(호출부는 벡터를 건너뛴다), 아니면 false.
    //  ── 공격 신호 (2026-08-22 생동화) — 시뮬 상태를 **읽기만** 해서 모션 위상을 만든다.
    //  wind: 예고 중 0→1 (몸을 젖힌다) · strike: 발사 직후 1→0 (내리꽂는 임펄스) ·
    //  threat: 날갯짓 가속용 합성값. 전부 렌더 전용 — 유닛에 남기는 필드도 렌더 캐시다.
    //  공격 타입 → 모션 스타일. 같은 젖힘이라도 어느 부위가 주역인지가 갈린다.
    _STYLE_OF_TYPE: { barrage: 'breath', shockwave: 'slam', charge: 'slam',
                      healBurst: 'spread', warcry: 'spread' },
    _styleOf: function (def) {
      var ab = (def && def.ability) || (def && def.abilities && def.abilities[0]) || null;
      return (ab && this._STYLE_OF_TYPE[ab.type]) || null;
    },

    _atkOf: function (scene, u, def) {
      if (!u) return { wind: 0, strike: 0, threat: 0, walk: 0, moving: 0, intro: 1, struck: false };
      var now = scene.time.now;
      var st = u._bbAtk || (u._bbAtk = { prevAbil: 0, prevCd: 0, strikeAt: -1e9,
        px: u.x, py: u.y, walk: 0, mv: 0, introAt: now });
      //  ⚠ 궁극기(`ultT`)도 **예고**다 — 모션이 이걸 못 보면 궁극을 쓰는 동안
      //    보스가 걷기 시트로 서 있게 된다(2026-09-10 궁극 도입과 짝).
      var abilT = Math.max(u.abilT || 0, u.ultT || 0);
      //  예고 총 길이 — def 에서 읽는다(복수 스킬이면 붙잡힌 현재 스킬).
      var ab = u._abilCur || (u.def && u.def.ability) || null;
      var tel = (ab && ab.telegraph) || 600;
      var wind = abilT > 0 ? Math.max(0, Math.min(1, 1 - abilT / tel)) : 0;
      var struck = false;
      if (st.prevAbil > 0 && abilT <= 0) { st.strikeAt = now; struck = true; }   // 스킬 발사 순간
      if ((u.cd || 0) > st.prevCd + 200) { st.strikeAt = now; struck = true; }   // 평타 발사 순간
      st.prevAbil = abilT;
      st.prevCd = u.cd || 0;
      var strike = Math.max(0, 1 - (now - st.strikeAt) / 420);
      //  걷기 위상 — 시뮬 좌표의 **이동량**만 읽는다(렌더 전용). 멈추면 다리가
      //  중립으로 돌아오도록 이동 게이트(mv)를 부드럽게 붙였다 뗀다.
      var dx = (u.x || 0) - st.px, dy = (u.y || 0) - st.py;
      st.px = u.x; st.py = u.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0.05 && dist < 200) st.walk += dist * 0.055;      // 200+ 는 순간이동(스폰)
      st.mv += ((dist > 0.05 && dist < 200 ? 1 : 0) - st.mv) * 0.22;
      //  ── 발이 땅을 딛는 순간 (2026-08-23 4차 — 먼지·발구름 소리의 근원) ────────
      //  다리 위상 sin(walk) 이 마루/골을 지날 때가 곧 착지다(다리 둘이 반대 위상이라
      //  마루=앞다리, 골=뒷다리). 이동 중일 때만 센다.
      var ph = Math.sin(st.walk);
      var step = 0;
      if (st.mv > 0.45 && st.phPrev !== undefined) {
        if (st.phPrev < 0.72 && ph >= 0.72) step = 1;          // 앞다리 착지
        else if (st.phPrev > -0.72 && ph <= -0.72) step = -1;  // 뒷다리 착지
      }
      st.phPrev = ph;
      //  스킬 모으기 시작(예고 점화) 순간 — 소리·집속 이펙트의 트리거.
      var charge = wind > 0 && !(st.windPrev > 0);
      st.windPrev = wind;
      //  ── 자연스러운 곡선 (2026-08-23 5차) ──────────────────────────────────
      //  windE: 빠르게 감고 → 팽팽하게 유지(easeOut). 맹수의 웅크림은 천천히
      //    깊어지는 게 아니라 순간에 감기고 터질 때까지 긴장을 유지한다.
      //  tremble: 완전히 감긴 뒤의 미세 떨림 — "곧 터진다"의 몸 신호.
      //  spring: 발사 = 감쇠 진동. 목표를 지나쳤다가 되돌아와 잦아든다(오버슈트).
      //    선형 감쇠(strike)는 fx 트리거·게이지용으로 남긴다.
      var iw = 1 - wind;
      var windE = 1 - iw * iw * iw;
      var tremble = windE > 0.85 ? Math.sin(now * 0.05) * 0.012 : 0;
      var tSt = Math.max(0, now - st.strikeAt) / 1000;
      var spring = tSt < 0.62 ? Math.exp(-tSt * 5.2) * Math.cos(tSt * 16) : 0;
      //  등장 연출 — 처음 그려진 순간부터 1.1초.
      var intro = Math.max(0, Math.min(1, (now - st.introAt) / 1100));
      //  스타일은 **이번에 붙잡힌 스킬**(_abilCur — 궁극기 포함)을 우선한다.
      //  def 의 첫 능력만 보면 궁극기를 쓰는 순간에도 평소 자세로 움직인다.
      var styleNow = (ab && this._STYLE_OF_TYPE[ab.type]) || this._styleOf(def || u.def);
      return { wind: wind, windE: windE, tremble: tremble, spring: spring,
               strike: strike,
               threat: Math.min(1, wind * 0.7 + strike),
               walk: st.walk, moving: st.mv, intro: intro, struck: struck,
               step: step, charge: charge,
               style: styleNow };
    },

    //  그린다 — 준비돼 있으면 true(호출부는 벡터를 건너뛴다), 아니면 false.
    //  unit: 렌더 전용 참조(공격 모션 위상) — 없으면(카드·로딩 화면) 숨쉬기만 한다.
    draw: function (scene, def, sx, sy, rScaled, alpha, facing, depth, unit) {
      var e = this.metaOf(def);
      if (!e || e.m.pending) return false;
      //  ⚠ `_atkOf` 는 프레임마다 **한 번만** 불러야 한다(내부 상태 st 를 굴린다).
      //    모션 선택이 그 값을 읽으므로 여기로 끌어올렸다 — 아래에서 다시 안 부른다.
      var atk = this._atkOf(scene, unit, def);
      //  모션 시트가 있으면 갈아탄다(없으면 기본 시트 — 지금까지와 완전히 동일).
      var baseKey = e.key;
      var mo = this._withMotion(scene, e, unit, atk);
      if (mo) {
        e = mo;
        //  ⚠ 갈아탄 순간 **이전 시트의 이미지를 숨긴다.** `_img` 는 키마다 따로라
        //    안 숨기면 기본 시트와 모션 시트가 겹쳐 두 겹으로 보인다.
        this._hideOthers(baseKey, e.key);
      } else {
        this._hideOthers(baseKey, baseKey);
      }
      var texKey = 'bossbank:' + e.key;
      if (!scene.textures.exists(texKey)) { this.ensure(scene, def); return false; }

      //  ── 세계 색 (2026-09-09) ────────────────────────────────────────────
      //  같은 골격이 세계마다 다른 색으로 선다. **파일이 아니라 여기서** 돌린다
      //  (`_tintTex` 주석 — 파일로 구우면 260MB 다). 한 번 구우면 텍스처가 남는다.
      //  ⚠ 탑에서만 — 대전·실시간은 `worldOf` 가 '' 를 돌려준다(양쪽이 같아야 한다).
      var _w = this.worldOf(scene);
      if (_w) {
        var tinted = this._tintTex(scene, texKey, _w);
        if (tinted) texKey = tinted;
      }

      var m = e.m;
      //  다칸 시트인가 — 프레임이 등록돼야 참이다(크기가 어긋나면 정지 그림으로 남는다).
      var multi = (m.phases || 1) > 1 && this._ensureFrames(scene, texKey, m);
      var base = (GAME.UNITS && GAME.UNITS[e.key] && GAME.UNITS[e.key].radius) || rScaled;
      //  sizeMul: 표시 전용 확대(태초의 용 1.4 — 태현님: "화면에 잘려도 된다").
      //  판정 반지름은 안 건드린다.
      var k = (rScaled / base) / m.drawScale * (m.sizeMul || 1);
      var w = m.tileW * k, h = m.tileH * k;
      var px = m.pivotX !== undefined ? m.pivotX / m.tileW : 0.5;
      var py = m.pivotY !== undefined ? m.pivotY / m.tileH : 1.0;
      var flip = facing !== undefined && Math.cos(facing) < 0;
      var a = alpha === undefined ? 1 : alpha;
      this._hookSweep(scene);

      //  화면 위 넘침 보정(렌더 전용) — 확대 보스는 잘리는 것이 의도라 안 민다.
      var top0 = sy - h * py;
      //  ⚠⚠ 넘침 기준은 **화면 위(4px)가 아니라 아레나 위**다 (2026-09-09).
      //    2026-09-08 에 들여온 새 보스 그림은 **세로로 길다**(1800~2000px, 옛 시트는
      //    1400×650 가로형). 보스는 진형 맨 위(뒷줄)에 서므로 세로가 길어진 만큼
      //    머리가 아레나 테두리를 넘어 **HUD 띠를 침범**했다 — 100·300층 실측.
      //    화면 기준으로 재면 아레나 위의 HUD 자리도 "화면 안"이라 보정이 안 걸린다.
      //  ⚠ 태초의 용(sizeMul 1.4)은 "화면에 잘려도 된다"(v1.09 태현님)라 예외였는데,
      //    그건 **가로형 시트**일 때의 결정이다. 세로형으로 바뀐 지금은 잘리는 것이
      //    아니라 HUD 를 덮는 것이라 예외를 좁힌다 — 아레나 위로 자기 키의 22%까지만
      //    넘치게 두고 그 위는 내린다(거대함은 남기되 화면은 안 가린다).
      var aTop = (scene._zoomRect ? scene._zoomRect.y : 0) + 2;
      var allow = m.sizeMul ? h * 0.22 : 0;      // 확대 보스만 조금 넘치게 둔다
      //  ⚠ 한때 «머리 위 체력바» 자리로 18px 를 비워 뒀다가 되돌렸다 (2026-09-10) —
      //    바를 HUD 하나로 일원화했으므로 비워 둘 이유가 사라졌다.
      var limit = aTop - allow;
      var yFix = (top0 < limit) ? (limit - top0) : 0;

      //  ⚠ **그린 높이를 유닛에 적어 둔다** (2026-09-09 태현님 ②).
      //    타격 이펙트는 `radius`(판정 반지름)로 자리를 잡는데, 보스는 판정 반지름이
      //    40 남짓인데 그림은 200px 이 넘는다 → 이펙트가 거대한 몸 **발치에서만** 터져
      //    "히트박스가 따로 논다"로 읽혔다. 그린 높이를 알면 하반신을 짚을 수 있다.
      //    렌더 전용 값이다 — 판정은 여전히 `def.radius` 가 정한다.
      //  ⚠⚠ `_bbTop` 은 타일의 위가 아니라 **그림이 실제로 시작되는 곳**이다
      //    (2026-09-10). 타일은 정사각인데 보스는 그 안 아래쪽에만 그려져 있어서,
      //    타일 위를 머리로 알고 체력바를 올렸더니 **화면 위쪽에 떠 버렸다**.
      //    `headY`(그림 시작 비율)는 `tools/boss-headline.js` 가 시트 알파를 훑어
      //    적어 둔 값이다 — 없으면 0(타일 위)이라 예전과 같게 동작한다.
      if (unit) {
        unit._bbH = h;
        unit._bbTop = sy + yFix - h * py + h * (m.headY || 0);
      }

      //  발사 순간 이펙트(불티·먼지) — 리그/단일 공통, 렌더 전용.
      this._strikeFx(scene, e.key, def, sx, sy + yFix, w, h, py, flip, depth || 0, atk);

      //  ── 관절 리깅 보스(태초의 용 등) — 부위 층으로 그린다 ──────────────────
      //  ⚠ 다칸 시트는 리그를 타지 않는다(파일 머리 주석) — 칸 재생이 리그를 대신한다.
      if (!multi && GAME.BossRig && GAME.BossRig.has(e.key)) {
        if (GAME.BossRig.draw(scene, e.key, texKey,
              { sx: sx, sy: sy + yFix, w: w, h: h, px: px, py: py,
                flip: flip, alpha: a, depth: (depth || 0) }, atk)) {
          var old2 = this._img[e.key];
          if (old2) old2.setVisible(false);
          //  발사 이펙트는 리그 부위들 위로 — 컨테이너 순서 보증(add 순서가 층이다).
          if (scene.worldLayer && this._fxg[e.key] && this._fxg[e.key].g &&
              this._fxg[e.key].g.parentContainer === scene.worldLayer)
            scene.worldLayer.bringToTop(this._fxg[e.key].g);
          return true;
        }
      }

      var img = this._img[e.key];
      if (!img || !img.scene || img.scene !== scene) {
        if (img && img.destroy) { try { img.destroy(); } catch (err) {} }
        img = scene.add.image(0, 0, texKey);
        this._img[e.key] = img;
      }
      mount(scene, img);
      //  발사 이펙트는 언제나 보스 위 — 컨테이너 순서를 매 프레임 보증한다.
      if (scene.worldLayer && this._fxg[e.key] && this._fxg[e.key].g &&
          this._fxg[e.key].g.parentContainer === scene.worldLayer)
        scene.worldLayer.bringToTop(this._fxg[e.key].g);
      img.setVisible(true);
      img._bbStamp = scene.game.loop.frame;
      //  ── 왕복 재생 (시즌2 S-A) — 렌더 시계로 칸을 고른다. 절차 모션(아래 호흡·
      //  젖힘·런지)은 그 위에 그대로 얹힌다 — 칸이 셋뿐이어도 그래서 살아 보인다.
      //  이동 중에는 걸음 위상(atk.walk)에 맞춰 조금 빨리 돈다(발과 그림이 맞물리게).
      if (multi) {
        var seedMs = ((e.key.charCodeAt(2) || 0) * 37 + (e.key.charCodeAt(e.key.length - 1) || 0) * 11) % 700;
        var play = m.play || 'pingpong';
        //  ⚠⚠ `once`(사망)는 **모션이 시작된 순간부터** 세야 한다. 렌더 시계를 그대로
        //    넘기면 `t = now/loopMs` 가 이미 수천이라 `floor(t*n)` 이 언제나 상한에
        //    걸려 **처음부터 다 쓰러진 마지막 칸**만 나온다(쓰러지는 과정이 통째로
        //    사라진다). 왕복 재생은 주기 함수라 상관없지만 `once` 는 시작점이 전부다.
        //  ⚠⚠ **걷기는 시계가 아니라 «걸어간 거리»로 돈다** (2026-09-09 태현님 ④
        //    "보스 걷는모션을 좀 더 보폭 관점으로 느리게해주거나").
        //    시계로 돌리면 제자리에 서 있어도 다리가 같은 속도로 젓고, 느리게 움직여도
        //    빨리 젓는다 — 발이 땅에서 미끄러진다. `st.walk` 는 **이동량 누적**이라
        //    (`walk += dist * 0.055`) 여기에 묶으면 한 걸음이 곧 한 보폭이 된다:
        //    천천히 걸으면 천천히, 멈추면 멈춘다.
        //  ⚠ STRIDE 는 «한 바퀴에 나아가는 거리». 90px ≈ 보스 제 몸 너비 — 이보다
        //    작으면 종종걸음, 크면 미끄러진다. 90 → **150**(2026-09-09 2차 지시:
        //    "보스몹의 모든 프레임이 너무 빨라") — 거대한 것은 성큼성큼 걸어야 무겁다.
        var isWalk = e.key.length > 5 && e.key.lastIndexOf('-walk') === e.key.length - 5;
        var clock;
        if (isWalk) clock = (atk.walk || 0) * (m.loopMs / (0.055 * 150));
        else if (play === 'once') clock = scene.time.now - (e.motionAt || 0);
        else clock = scene.time.now;
        //  ⚠ 옛 코드는 **이동 중이면 모든 모션을 25% 빠르게** 돌렸다. 걷기는 이제
        //    거리로 도니 필요 없고, 공격·스킬까지 빨라지던 것이 "너무 빨라서 뭐가뭔지
        //    안 보인다"에 그대로 얹히고 있었다. 배수를 걷어낸다.
        var loopNow = m.loopMs;
        var fi = this.frameIndex(clock, loopNow, m.phases, play, play === 'once' ? 0 : seedMs);
        var fname = 'p' + fi;
        if (!img.frame || img.frame.name !== fname) img.setFrame(fname);
      }
      img.setOrigin(px, py);

      //  ── 절차 모션 (2026-08-22 태현님: "판넬이면 안 된다") ────────────────────
      //  리깅이 없는 보스도 전원 살아 숨쉰다: 호흡(바닥 기준 세로 맥동 + 부피 보존
      //  가로 역맥동) · 미세 흔들림 · 공격 예고 젖힘 → 발사 런지. 알 3종은 심장처럼
      //  더 크게 두근거린다(세계관: 안에서 뭔가 산다).
      var t = scene.time.now / 1000;
      var seed = (e.key.charCodeAt(4) || 0) * 0.7;       // 보스마다 위상이 다르게
      var isEgg = /Egg|Crack/.test(e.key);
      var isTurret = e.key === 'bossNest';
      //  등장 팝 — 처음 1.1초 동안 0.92 → 1.0 (포탑은 구조물이라 제외).
      var introPop = isTurret ? 1 : (0.92 + 0.08 * (1 - Math.pow(1 - atk.intro, 2)));
      var ky, kx, rot;
      if (isTurret) {
        //  둥지 포탑은 고정 구조물 — 숨쉬지 않는다(태현님: "안 움직이는 게 맞고").
        //  살아있는 건 발사 반동뿐이다(아래 lunge/strike 항만 남는다).
        ky = 1 + atk.strike * 0.02;
        kx = 1;
        rot = 0;
      } else if (isEgg) {
        //  알 3종 — 좌우로 '늘어나는' 게 아니라 **심장이 친다**: sin 을 5제곱해
        //  두근-쉼-두근의 뾰족한 박동파를 만들고, 박동 순간에만 위로 부푼다.
        //  껍질이 흔들리는 미세 락킹(저주파 회전)이 "안에서 뭔가 민다"를 만든다.
        //  5차: 예고 중에는 **심박이 세진다**(안의 것이 흥분한다) + 미세 떨림.
        var raw = Math.sin(t * 3.1 + seed);
        var th = Math.max(0, raw); th = th * th * th * th * th;
        var race = 1 + (atk.windE !== undefined ? atk.windE : atk.wind) * 1.2;
        ky = 1 + th * 0.055 * race + atk.strike * 0.02;
        kx = 1 - th * 0.028 * race;
        rot = Math.sin(t * 1.15 + seed) * 0.014 + th * 0.006 + (atk.tremble || 0);
      } else {
        //  그 외(리깅 없는 폴백) — 호흡 + 스웨이 + 걸음 바운스·전진 기울기(4차)
        //  + windE/spring 곡선(5차 — 리깅 보스와 같은 성격의 감기·튕김).
        var br = Math.sin(t * 1.8 + seed);
        var gwk = atk.moving || 0;
        var wEf = atk.windE !== undefined ? atk.windE : atk.wind;
        var spf = atk.spring !== undefined ? atk.spring : atk.strike;
        ky = 1 + br * 0.016 + spf * 0.03 - wEf * 0.02 +
             Math.abs(Math.sin(atk.walk)) * 0.022 * gwk;
        kx = 1 - br * 0.016 * 0.55 + wEf * 0.015;
        rot = Math.sin(t * 0.9 + seed) * 0.010 + (spf * 0.035 - wEf * 0.020) +
              gwk * 0.045 + (atk.tremble || 0);
      }
      img.setDisplaySize(w * kx * introPop, h * ky * introPop);
      img.setRotation(rot * (flip ? -1 : 1));
      var lunge = isTurret ? 0 :
        (atk.strike * 0.05 - atk.wind * 0.022) * w * (flip ? -1 : 1);
      img.setPosition(sx + lunge, sy + yFix);
      img.setFlipX(flip);
      img.setAlpha(a);
      img.setDepth((depth || 0) + 0.5);
      return true;
    },

    //  ── 발사 순간 이펙트 (2026-08-23 3차: "이펙트 동기화") ────────────────────
    //  렌더 전용 파티클 — strike 전이 프레임에 입가에서 불티, slam 스타일은 바닥
    //  먼지. Math.random 을 써도 되는 곳이다(시뮬 무접촉·digest 무관).
    _fxg: {},           // key → { g: Graphics, ps: [...] }
    _strikeFx: function (scene, key, def, sx, syG, w, h, py, flip, depth, atk) {
      var fx = this._fxg[key];
      if (!fx || !fx.g || !fx.g.scene || fx.g.scene !== scene) {
        if (fx && fx.g && fx.g.destroy) { try { fx.g.destroy(); } catch (e) {} }
        fx = this._fxg[key] = { g: scene.add.graphics(), ps: [] };
      }
      mount(scene, fx.g);
      var g = fx.g;
      g.setDepth(depth + 0.62);
      g.setVisible(true);
      g._bbStamp = scene.game.loop.frame;
      var now = scene.time.now;
      var dir = flip ? -1 : 1;
      var isEgg = /Egg|Crack/.test(key);
      //  입 위치 — 턱 리그가 있는 보스는 **턱 관절(경첩) 좌표가 곧 입가**다
      //  (2026-08-23 태현님: "브레스는 입에서 나오게"). 관절에서 앞으로 6% 밀어
      //  벌어진 입끝에 맞춘다. 리그 없는 보스만 기존 근사(앞쪽 1/3)로 남는다.
      var mx = sx + dir * w * 0.34, my = syG - h * py + h * 0.34;
      var mMeta = DATA[key];
      var mRig = GAME.BossRig && GAME.BossRig.RIGS && GAME.BossRig.RIGS[key];
      if (mRig && mRig.parts && mMeta && mMeta.tileW) {
        for (var mj = 0; mj < mRig.parts.length; mj++) {
          if (!mRig.parts[mj].jaw) continue;
          var ju = mRig.parts[mj].joint[0] / mMeta.tileW + 0.06;
          var jv = mRig.parts[mj].joint[1] / mMeta.tileH;
          mx = sx + dir * w * (ju - 0.5);
          my = (syG - h * py) + h * jv;
          break;
        }
      }
      if (isEgg) { mx = sx; my = syG - h * py + h * 0.5; }
      var glow = 0xffa243;
      try {
        if (GAME.BossArt && GAME.BossArt.TONE && def && def.art) {
          var kind = def.art.split(':')[2];
          if (GAME.BossArt.TONE[kind] && GAME.BossArt.TONE[kind].glow)
            glow = GAME.BossArt.TONE[kind].glow;
        }
      } catch (e2) {}

      //  ── 발이 땅을 딛는 순간 — 발치 먼지 + 낮은 발구름 (2026-08-23 4차) ──────
      //  step: +1 앞다리 / -1 뒷다리. 발 위치는 접지선 위 몸 폭의 ±15% 근사.
      if (atk.step) {
        var fxx = sx + dir * atk.step * w * 0.15;
        for (var s2 = 0; s2 < 4; s2++) {
          var sd = s2 % 2 ? 1 : -1;
          fx.ps.push({ x: fxx + sd * Math.random() * 8, y: syG - 3,
                       vx: sd * (26 + Math.random() * 60), vy: -(14 + Math.random() * 34),
                       t0: now, life: 380 + Math.random() * 160,
                       r: 2 + Math.random() * 3, col: 0x9b8f7c });
        }
        if (GAME.Sound) GAME.Sound.play('bossStep');
      }
      //  ── 스킬 모으기 — 예고 동안 입가로 **모여드는** 불티(밖→안). 시작 순간 소리 ──
      if (atk.charge && GAME.Sound) GAME.Sound.play('bossCharge');
      if (atk.wind > 0 && !isEgg) {
        var ca = Math.random() * Math.PI * 2;
        var cr = 26 + Math.random() * 30;
        var cx0 = mx + Math.cos(ca) * cr, cy0 = my + Math.sin(ca) * cr;
        fx.ps.push({ x: cx0, y: cy0, vx: (mx - cx0) * 3.2, vy: (my - cy0) * 3.2,
                     t0: now, life: 300, r: 1.6 + Math.random() * 2, col: glow, noGrav: true });
      }

      //  원소 결 — 파티클의 **물성**이 갈린다(5차: 색만 다른 건 개성이 아니다).
      //  서리 = 무겁게 깔려 떨어진다 · 폭풍 = 지그재그로 튄다 · 불/재 = 떠오른다.
      var kindStr = '';
      try { kindStr = (def && def.art) ? String(def.art).split(':')[2] || '' : ''; } catch (e3) {}
      var pGrav = kindStr === 'frost' ? 55 : (kindStr === 'storm' ? 0 : -25);

      if (atk.struck) {
        //  ── 발사 순간 — 스타일마다 다른 그림 (태현님: "스킬이 각각 개성이 있어야") ──
        if (atk.style === 'breath' && !isEgg) {
          //  브레스: 한 방 터짐이 아니라 **0.4초 지속 분사**(아래 스트림이 잇는다).
          fx.breathUntil = now + 400;
          fx.ps.push({ kind: 'ring', x: mx, y: my, r0: 8, r1: h * 0.30,
                       t0: now, life: 340, col: glow });
          if (GAME.Sound) GAME.Sound.play('bossBreath');
        } else if (atk.style === 'slam') {
          //  내리찍기: 먼지 + 땅 균열 + **이중 충격파**(본파 뒤 0.15초에 잔파).
          for (var d2 = 0; d2 < 12; d2++) {
            var side = d2 % 2 ? 1 : -1;
            fx.ps.push({ x: sx + side * (10 + Math.random() * w * 0.22), y: syG - 4,
                         vx: side * (50 + Math.random() * 110), vy: -(24 + Math.random() * 60),
                         t0: now, life: 480 + Math.random() * 220, r: 3 + Math.random() * 4, col: 0x9b8f7c });
          }
          for (var c3 = 0; c3 < 6; c3++) {
            var ca3 = (c3 / 6) * Math.PI + Math.PI * 0.06 * (Math.random() - 0.5);
            fx.ps.push({ kind: 'crack', x: sx, y: syG - 2, ang: ca3,
                         len: 30 + Math.random() * w * 0.30, t0: now, life: 520, col: 0x2b241c });
          }
          fx.ps.push({ kind: 'ring', x: sx, y: syG - 3, r0: 10, r1: w * 0.42,
                       t0: now, life: 380, col: 0xcbbfa5, flat: true });
          fx.ps.push({ kind: 'ring', x: sx, y: syG - 3, r0: 8, r1: w * 0.28,
                       t0: now + 150, life: 320, col: 0xcbbfa5, flat: true });
          if (GAME.Sound) GAME.Sound.play('bossSlam');
        } else {
          //  소환/포효(spread)·알·기본: 방사 불티 + **삼중 파동**(북소리처럼 밀려난다).
          for (var i = 0; i < 12; i++) {
            var an = isEgg ? Math.random() * Math.PI * 2
                           : (Math.random() - 0.5) * 1.6 + (dir > 0 ? 0 : Math.PI);
            var sp = 60 + Math.random() * 160;
            fx.ps.push({ x: mx, y: my, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 40,
                         t0: now, life: 380 + Math.random() * 240, r: 2 + Math.random() * 3,
                         col: glow, mode: kindStr, grav: kindStr ? pGrav : undefined,
                         jit: kindStr === 'storm' ? 1 : 0 });
          }
          if (atk.style === 'spread') {
            var scy = syG - h * py + h * 0.5;
            fx.ps.push({ kind: 'ring', x: sx, y: scy, r0: 12, r1: w * 0.5, t0: now, life: 420, col: glow });
            fx.ps.push({ kind: 'ring', x: sx, y: scy, r0: 10, r1: w * 0.42, t0: now + 160, life: 380, col: glow });
            fx.ps.push({ kind: 'ring', x: sx, y: scy, r0: 8, r1: w * 0.34, t0: now + 320, life: 340, col: glow });
          }
        }
      }
      //  ── 브레스 스트림 — 발사 후 0.4초간 원소 물성대로 뿜는다 ──────────────────
      if (fx.breathUntil && now < fx.breathUntil && !isEgg) {
        for (var bi2 = 0; bi2 < 3; bi2++) {
          var ba2 = (Math.random() - 0.5) * 0.8 + (dir > 0 ? 0 : Math.PI);
          var spd2 = (kindStr === 'frost' ? 90 : 140) + Math.random() * (kindStr === 'frost' ? 140 : 240);
          fx.ps.push({ x: mx, y: my, vx: Math.cos(ba2) * spd2, vy: Math.sin(ba2) * spd2 * 0.5 - 10,
                       t0: now, life: 380 + Math.random() * 240, r: 2.5 + Math.random() * 3.5,
                       col: glow, mode: kindStr, grav: pGrav,
                       jit: kindStr === 'storm' ? 1 : 0 });
        }
      }
      g.clear();
      if (!fx.ps.length) return;
      var keep = [];
      for (var j = 0; j < fx.ps.length; j++) {
        var p = fx.ps[j];
        var age = (now - p.t0) / p.life;
        if (age >= 1) continue;
        keep.push(p);
        if (age < 0) continue;          //  잔파(t0 미래) — 태어날 때까지 기다린다
        if (p.kind === 'ring') {
          //  확장 링 — flat 이면 지면(눕힌 타원), 아니면 정면 원.
          var rr = p.r0 + (p.r1 - p.r0) * age;
          g.lineStyle(2.5 * (1 - age) + 0.5, p.col, 0.7 * (1 - age));
          if (p.flat) g.strokeEllipse(p.x, p.y, rr * 2, rr * 0.66);
          else g.strokeCircle(p.x, p.y, rr);
          continue;
        }
        if (p.kind === 'crack') {
          //  땅 균열 — 지면에 방사형 실금(원근으로 세로를 눌러 그린다).
          var cl = p.len * Math.min(1, age * 3);
          g.lineStyle(2, p.col, 0.8 * (1 - age));
          g.lineBetween(p.x, p.y, p.x + Math.cos(p.ang) * cl, p.y - Math.sin(p.ang) * cl * 0.30);
          g.lineBetween(p.x, p.y, p.x - Math.cos(p.ang) * cl * 0.8, p.y - Math.sin(p.ang) * cl * 0.22);
          continue;
        }
        var dt2 = (now - p.t0) / 1000;
        var grav = p.grav !== undefined ? p.grav : (p.noGrav ? 0 : 90);
        //  폭풍 결 — 직선이 아니라 지그재그로 튄다(전하가 튀는 느낌).
        var jx = p.jit ? Math.sin((now + j * 137) * 0.045) * 6 : 0;
        var x2 = p.x + p.vx * dt2 + jx, y2 = p.y + p.vy * dt2 + grav * dt2 * dt2;
        g.fillStyle(p.col, 0.85 * (1 - age));
        g.fillCircle(x2, y2, p.r * (1 - age * 0.5));
        //  서리 결 — 흰 심이 박힌다(찬 입김의 결정).
        if (p.mode === 'frost') {
          g.fillStyle(0xffffff, 0.5 * (1 - age));
          g.fillCircle(x2, y2, p.r * 0.45 * (1 - age * 0.5));
        }
      }
      fx.ps = keep;
    },

    //  씬이 바뀔 때 잔상 정리(씬 인스턴스 캐시 함정 — init 에서 부른다).
    reset: function () {
      for (var k in this._img) {
        var im = this._img[k];
        if (im && im.destroy) { try { im.destroy(); } catch (err) {} }
      }
      this._img = {};
      for (var k2 in this._fxg) {
        var f2 = this._fxg[k2];
        if (f2 && f2.g && f2.g.destroy) { try { f2.g.destroy(); } catch (err2) {} }
      }
      this._fxg = {};
      if (GAME.BossRig) GAME.BossRig.reset();
    }
  };
  return B;
})();
