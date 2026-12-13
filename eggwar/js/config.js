window.GAME = window.GAME || {};

// 터치 기기 판별 — 조작 스킴이 완전히 달라진다(마우스+QWER vs 탭+스킬버튼)
GAME.isTouch = (function () {
  return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
})();

// 세로 화면이면 클래시로얄처럼 위아래로 긴 전장을 쓴다.
// 배치도는 정규화 좌표(0~1)로 저장되므로 두 레이아웃 사이에서 호환된다.
// ?portrait=1 / ?portrait=0 으로 강제할 수 있다(개발·검증용).
GAME.isPortrait = (function () {
  var q = (location.search || '').match(/[?&]portrait=([01])/);
  if (q) return q[1] === '1';

  // 물리적 세로 방향이 1차 신호다. 폭 조건은 '진짜 큰 화면(데스크톱/태블릿 가로)'만
  // 거르는 보조로만 쓴다.
  //
  // 왜 이렇게까지 하나(실측 신고): 어떤 폰은 CSS 뷰포트 폭을 물리 픽셀에 가깝게(예 1080)
  // 보고한다 — 디스플레이 배율/줌 설정으로 devicePixelRatio 가 낮게 잡히는 경우다.
  // 그때 예전 `w < 900` 조건이 깨져 **세로 폰이 가로 레이아웃(1340×900)으로 굳고**,
  // 그 가로 캔버스가 세로 화면에 폭 기준으로 욱여넣어져 화면 한가운데 작게 떠 버렸다.
  // 폭 보고값에 기대지 말고, 터치 기기가 세로 방향이면 무조건 세로로 간다.
  var mqPortrait = window.matchMedia && window.matchMedia('(orientation: portrait)').matches;
  var d = document.documentElement || {};
  var w = d.clientWidth || window.innerWidth || 1200;
  var h = d.clientHeight || window.innerHeight || 800;

  // 터치 기기(폰·태블릿)가 세로 방향 → 무조건 세로 레이아웃.
  if (GAME.isTouch && (mqPortrait || h > w)) return true;
  // 비터치(데스크톱) → 창이 세로로 길고 좁을 때만 세로.
  return h > w && w < 900;
})();

// 지금 기기를 세로로 들고 있는가 — **레이아웃 판단이 아니라 '돌려주세요' 안내용**이다.
// (레이아웃은 아래 PROFILE 이 정한다. 모바일은 가로 전용이다.)
GAME.heldPortrait = function () {
  var d = document.documentElement || {};
  var w = d.clientWidth || window.innerWidth || 1200;
  var h = d.clientHeight || window.innerHeight || 800;
  var mq = window.matchMedia && window.matchMedia('(orientation: portrait)').matches;
  return !!(mq || h > w);
};

GAME.CONFIG = (function () {
  // ── 레이아웃 프로필 ───────────────────────────────────────────────────────
  //  'pc'    데스크톱 · 태블릿 가로   1340×900
  //  'phone' 폰 가로 (터치)           820×390
  //  'tall'  세로 (은퇴 예정)          420×900   — ?portrait=1 로만 진입한다
  //
  //  2026-07-28 결정: **모바일은 가로 전용**(롤토체스와 같은 방식).
  //  근거(실측):
  //   · 세로 전장은 면적이 46% 라 기동 공간이 없어 **같은 층이 두 배 어렵다**
  //     (1층 무조작 88%→50%, 프로 20층 50%→25%). 논타겟을 피하는 게 이 게임의
  //     핵심인데 피할 자리가 없다.
  //   · 회귀 스위트가 `?portrait=0`(가로)만 봐 왔다 → 폰 사용자는 측정된 적 없는
  //     더 어려운 게임을 하고 있었다. 가로로 통일하면 측정과 실제가 일치한다.
  //  세로로 든 폰에는 '돌려주세요' 안내를 띄운다(index.html #rotate).
  //  판별에 `isTouch` 만 쓰면 **터치 노트북**이 폰으로 잡힌다(윈도우 터치 랩톱에서
  //  창을 반만 띄우면 max 변이 1100 미만이 된다). `(pointer: coarse)` 를 함께 본다 —
  //  손가락이 주 포인터인 기기만 true 다. 마우스가 달린 터치 랩톱은 fine 이라 걸러진다.
  //  이 조건이 틀리면 기기별로 화면이 통째로 어긋나므로, `?diag=1` 에 PROFILE 을 찍는다.
  var forced = (location.search || '').match(/[?&]portrait=([01])/);
  var coarse = !(window.matchMedia && window.matchMedia('(pointer: fine)').matches);
  var maxDim = Math.max(window.innerWidth || 0, window.innerHeight || 0,
                        // ⚠ 선언되지 않은 식별자는 `screen && ...` 로도 ReferenceError 가 난다.
                        //   이 한 줄 때문에 헤드리스 시뮬(tools/sim.js)이 통째로 죽었다 —
                        //   게임 코드는 window 가 없는 환경에서도 로드될 수 있어야 한다.
                        (typeof screen !== 'undefined' && screen.width) || 0,
                        (typeof screen !== 'undefined' && screen.height) || 0);
  var PROFILE;
  if (forced) PROFILE = forced[1] === '1' ? 'tall' : 'pc';
  else if (GAME.isTouch && coarse && maxDim < 1100) PROFILE = 'phone';
  else PROFILE = 'phone';

  var P = (PROFILE === 'tall');

  // 설계 해상도.
  //
  // 세로는 **폰 화면 크기에 가깝게** 잡는다. 예전 660×1160 은 폰 뷰포트(390×844)보다
  // 훨씬 커서 Phaser FIT 이 0.59 배로 줄여버렸고, 그 결과 설계 10px 글자가 화면에서
  // 5.9px 로 찍혀 아무것도 안 보였다(실측). 비율도 안 맞아 위아래 159px 가 버려졌다.
  //
  // 420×900 은 폰 비율(≈0.46)에 맞아 letterbox 가 8px 로 줄고 축소율이 0.93 이 된다
  // → 설계 px 가 거의 그대로 화면 px 다. **세로 폰트는 이 전제 위에서 잡는다.**
  // 이 값을 다시 키우려면 폰에서 실측한 글자 크기부터 확인할 것.
  //
  // 폰 가로(820×390)는 실제 폰 가로 뷰포트에 맞춰 잡았다. FIT 배율 실측:
  //   iPhone 14 844×390 → 1.00 · 15 Pro Max 932×430 → 1.10
  //   iPhone SE 667×375 → 0.81 (최악) · iPad 1024×768 → 1.25
  // 1340×900 을 그대로 쓰면 폰 가로에서 배율 0.43 이라 13px 글자가 5.6px 이 된다(실측).
  var PHONE = (PROFILE === 'phone');
  var W = P ? 420 : (PHONE ? 820 : 1340);
  var H = P ? 900 : (PHONE ? 390 : 900);

  // ── 기준 전장은 **폰 가로**다 (2026-07-31 사용자 지시) ────────────────────────
  //  "PC 에서와 모바일에서 전장 크기가 달라. 모바일 기준으로 똑같게 해줘."
  //
  //  신고가 맞았다. 실측하면 두 프로필은 **모양부터 다른 전장**이었다:
  //    PC  1300×760  가로세로비 1.711 · 사거리 400 이 폭의 30.8% · 높이의 52.6%
  //    폰   808×378  가로세로비 2.138 · 사거리 400 이 폭의 27.5% · 높이의 58.8%
  //  `WORLD_SCALE` 은 **면적**만 맞춰 놨을 뿐 비율은 안 맞췄고, 그 사실이 바로 아래
  //  옛 주석에도 적혀 있었다("가로세로 비까지 같아지는 건 아니다"). 즉 같은 배치도가
  //  기기에 따라 다른 게임이었다 — 회피 게임에서 이건 그냥 다른 난이도다.
  //
  //  이제 폰 가로 전장을 **원본**으로 삼고 PC 는 그것을 그대로 확대한다:
  //  가로세로비를 폰에 맞추고, 거리 배율도 폭 비율만큼만 키운다. 그러면 사거리·이동·
  //  추격이 전장에서 차지하는 비율이 두 프로필에서 **완전히 같아진다**(아래 실측 주석).
  //  ⚠ 세로(PORTRAIT)는 건드리지 않는다 — 화면 비 자체가 세로라 같은 비율을 강요하면
  //    긴 화면에 납작한 띠만 남는다. 그 프로필은 원래부터 따로 재는 대상이다.
  var REF = { w: 808, h: 378 };                       // 기준 전장(폰 가로)
  var REF_SCALE = Math.sqrt((REF.w * REF.h) / (1300 * 760));   // = 0.5560, 기존 폰 값 그대로
  var PC_W = 1300;
  var PC_H = Math.round(PC_W * REF.h / REF.w);        // 1300 × 608 — 폰과 같은 가로세로비

  // 폰 가로는 HUD·조작을 전장 **위에 겹쳐** 올린다(롤토체스 방식) — 높이 390 에
  // 막대를 쌓을 여유가 없다. 그래서 아레나가 캔버스를 거의 다 쓴다.
  var arena = P
    ? { x: 9, y: 9, w: 402, h: 694 }
    : (PHONE ? { x: 6, y: 6, w: REF.w, h: REF.h }
             : { x: 20, y: 20, w: PC_W, h: PC_H });

  // 배치 구역: 위 30%가 전략가, 아래 30%가 컨트롤러
  var zoneH = Math.round(arena.h * 0.30);

  return {
    PROFILE: PROFILE,
    PORTRAIT: P,
    // '작은 화면' — 글자를 상대적으로 크게, 터치 타깃을 두껍게 가져가야 하는가.
    // PORTRAIT 와 분리한 이유: 폰 가로는 **세로 레이아웃이 아니지만 작은 화면**이다.
    // 예전엔 이 둘이 한 플래그(PORTRAIT)에 뭉쳐 있어서, 가로로 바꾸는 순간
    // 폰이 데스크톱용 글자 크기를 받게 된다.
    SMALL: P || PHONE,
    PHONE: PHONE,
    WIDTH: W,
    HEIGHT: H,
    ARENA: arena,

    //  ── 실시간 전용 기하 (2026-09-12 태현님 ②) ─────────────────────
    //  > "게임시작하자마자 동기화가 어긋났다며 게임이 끝나버리는 경우가 너무 자주"
    //
    //  ⚠⚠ **원인을 찾았다 — 프로필이 다르면 아예 다른 크기의 전장을 돌린다.**
    //    PC  ARENA 1300×608 · WORLD_SCALE 0.895 · 스폰 670,546
    //    폰  ARENA  808×378 · WORLD_SCALE 0.556 · 스폰 410,333
    //    록스텝 digest 는 x/y/hp 를 그대로 해시하므로 첫 교환(30틱=1초)에서
    //    **반드시** 갈라진다. 폰↔PC 로 붙으면 100% 재현된다.
    //  ⚠ 둘은 **비율이 같고 크기만 1.609배** 다(위 REF 절). 그래서 실시간은
    //    «폰 기하» 하나로 고정하고 화면은 카메라가 맞춰 키우면 된다 — 게임이 바뀌지 않는다.
    //  ⚠ 세로(PORTRAIT)도 같은 값을 쓴다 — 어느 프로필이든 실시간은 한 종류의 전장이어야 한다.
    RT_GEO: (function () {
      var a = { x: 6, y: 6, w: REF.w, h: REF.h };
      //  ⚠⚠ 2026-12-05: `right`·`bottom` 을 **여기서** 같이 얹는다.
      //    아래쪽에서 `GAME.CONFIG.ARENA.right/bottom` 을 더해 주는 줄은 **그 객체에만**
      //    붙는데, 실시간은 `battle.js create` 가 `CF.ARENA` 를 이 객체로 **통째로**
      //    갈아끼운다(`PROFILE !== 'phone'`). 그래서 PC·`?tall=1` 실시간에서 둘이
      //    **undefined** 가 되고, `_rtCompose` 의 아래쪽 진형 거울(`A.y + A.bottom - w.y`)·
      //    `Iso.toScreenY`·동전 흘뿌리기·봇 안전지점이 전부 **NaN** 을 받았다(실측).
      //    폰(제품 프로필)은 기하를 안 갈아끼워 무사했다 — 1단계가 고친
      //    「PC·?tall 기하 잔류」와 **같은 계열의 형제 결함**이다.
      //  ⚠ 기하 객체를 새로 만들 때는 **파생값까지 같이** 넣어라.
      a.right = a.x + a.w;
      a.bottom = a.y + a.h;
      var zh = Math.round(a.h * 0.30);
      return {
        ARENA: a,
        WORLD_SCALE: REF_SCALE,
        ZONE_STRATEGIST: { x: a.x, y: a.y, w: a.w, h: zh },
        ZONE_CONTROLLER: { x: a.x, y: a.y + a.h - zh, w: a.w, h: zh },
        MAP_SPAN: Math.ceil(Math.sqrt(a.w * a.w + a.h * a.h))
      };
    })(),

    ZONE_STRATEGIST: { x: arena.x, y: arena.y, w: arena.w, h: zoneH },
    ZONE_CONTROLLER: { x: arena.x, y: arena.y + arena.h - zoneH, w: arena.w, h: zoneH },

    BATTLE_TIME: 90,

    //  ── 전투 속도 (2026-08-23 태현님: "데미지 2배·체력 절반, 더 빠른 진행") ────
    //  **유닛에게만** 적용한다(영웅 제외): 유닛 체력 ×HP·유닛이 내는 피해 ×DMG·
    //  유닛이 받는 회복 ×HEAL. 플레이어 체감 = "적이 두 배 빨리 죽고, 적의 공격은
    //  두 배 아프다" — 판은 당겨지고 회피의 값어치는 오히려 올라간다.
    //  2026-08-23 2차 조정(태현님): 적 공격 3 → 1.5, **영웅 공격 ×1.5(HERO_DMG)** 신설.
    //  ⚠ 같은 날 태현님 지시로 **무조작 필패(R-1) 약속은 폐기**됐다:
    //    "무조작 필패 조건은 빼자. 내가 원하는 건 적당한 컨트롤을 해야만 깨는 조건."
    //    regress 의 R-1 은 참고 지표로만 남는다(합격 게이트 아님).
    //  3차 조정(2026-08-23 태현님: "13층 파수꾼이 300씩 4방에 죽는다") — 적 공격
    //  1.5 → 1.2. 성장 추종(dmgMul이 내 유효체력을 따라옴) 위에 PACE 가 얹히는
    //  구조라 탱커 빌드일수록 체감이 배가된다. 여기 숫자가 그 최종 손잡이다.
    PACE: { DMG: 1.2, HP: 0.5, HEAL: 0.5, HERO_DMG: 1.5 },

    // 예산은 전략가가 배치도를 만들 때 고른다.
    // 컨트롤러는 그 배치도와 '같은 예산'으로 영웅+아이템을 산다 → 항상 동등한 조건.
    BUDGETS: { '저예산': 120, '중예산': 160, '고예산': 220 },
    BUDGET_TIERS: ['저예산', '중예산', '고예산'],
    DEFAULT_TIER: '중예산',

    // 배치 지점에서 벗어날 수 있는 기본 거리(유닛별 chase 가 있으면 그걸 쓴다)
    LEASH: 115,

    // 월드 거리 배율.
    //
    // 이 게임은 월드 좌표 = 화면 좌표라, **설계 해상도를 줄이면 전장도 같이 줄어든다.**
    // 세로를 660→420 으로 줄였을 때 아레나 면적이 46% 가 됐고, 투창병 사거리(420)가
    // 아레나 폭(402)을 통째로 덮어버렸다 — 도망칠 공간이 사라지는 것이다.
    // 그래서 거리성 스탯(사거리·이동속도·추격·범위)에 이 배율을 곱해
    // **아레나 대비 상대 기하를 예전 그대로 보존**한다. 밸런스 수치를 다시 안 뽑아도 된다.
    // 기준은 예전 세로 아레나 폭 632(PORTRAIT 전용).
    //
    // 가로 두 프로필(PC·폰 가로)은 **폰을 원본으로 삼아 같은 전장**을 쓴다(위 REF 주석).
    // 가로세로비를 이미 맞췄으므로 배율은 **폭 비율 하나**로 끝난다 — 폭을 맞추면
    // 높이는 저절로 맞는다. 그래서 예전처럼 면적 제곱근을 쓸 필요가 없어졌다.
    //   폰 : REF_SCALE × (808/808) = 0.5560   (기존 값과 동일 — 폰은 무변경)
    //   PC  : REF_SCALE × (1300/808) = 0.8946 (기존 1.0 에서 내려온다)
    // 실측(같은 사거리 400 이 전장에서 차지하는 비율):
    //   변경 전  PC 폭 30.8% · 높이 52.6%   ↔  폰 폭 27.5% · 높이 58.8%
    //   변경 후  PC 폭 27.5% · 높이 58.8%   ↔  폰 폭 27.5% · 높이 58.8%  (완전 일치)
    // ⚠ PC 곡선은 이제 **폰 곡선과 같아진다.** 옛 PC 기준선 표는 이 시점부로 무효다 —
    //   `node tools/regress.js` 로 다시 뽑을 것.
    WORLD_SCALE: P ? arena.w / 632
                   : REF_SCALE * (arena.w / REF.w),

    // 맵 대각선 = '맵 끝까지 닿는다'의 기준값.
    // 원칙: **영웅에게 쉬는 시간도 사각지대도 없다.** 모든 전략가 유닛은 둘 중 하나여야 한다
    //   · 영웅에게 접근할 수 있다 (압박이 차오르면 추격 범위가 이 값까지 늘어난다)
    //   · 고정이라면 사거리가 이 값이라 맵 어디든 닿는다
    // 지뢰만 예외다 — 밟아야 터지는 게 지뢰의 정체성이라 추격도 사거리도 없다.
    MAP_SPAN: Math.ceil(Math.sqrt(arena.w * arena.w + arena.h * arena.h)),

    // 크리티컬 — 모든 공격에 적용된다
    CRIT_CHANCE: 0.25,
    CRIT_MULT: 1.5,

    // 광역 흡혈 감쇠 — 한 번의 공격이 여러 기를 때릴 때 **두 번째 대상부터** 흡혈에 곱해진다.
    // 1.0 이면 명중 수만큼 흡혈이 그대로 곱해져서, 진형이 촘촘할수록 영웅이 더 회복한다
    // (= 전략가의 물량이 영웅의 밥이 된다). 그 역전을 막는 값이다.
    AOE_LIFESTEAL: 0.25,

    // 흡혈 스윙 총량 상한 — **한 번 휘두르기(부채꼴·광역 스킬)에서 회복할 수 있는 총량**을
    // 최대체력의 이 비율로 묶는다. 배선은 `Combat._lsBudget` / `applyDamage(opts.lsBudget)` 에
    // 살아 있고 값만 0(=상한 없음)이다.
    //
    // ⚠ **0 은 "아직 안 정했다"가 아니라 실측으로 고른 값이다. 올리지 말 것.**
    //
    // 원래 의도: "흡혈이 명중 대상 수에 비례해 증폭된다"는 증폭을 끊는 장치.
    // 2026-07-28 계측 결과 **그 증폭은 이미 없다.** AOE_LIFESTEAL(0.25) 감쇠와
    // 파수꾼 부채꼴 너프(120°/72 → 90°/64)가 합쳐져 이미 잡혀 있었다.
    // 파수꾼 스윙별 회복 분포(수성의 탑 8·15·30층, 최대체력 대비):
    //     명중 1기  → 평균 0.33~0.53%   ← 가장 크다
    //     명중 6~11기 → 평균 0.09~0.15%  ← **오히려 더 작다**
    // 다중 명중 스윙은 근접 부채꼴이 아니라 '파수 구역'(aura, dps 21) 틱이라
    // 대상당 피해가 작아 총 회복도 작다. 스윙당 회복은 최대 0.92% 를 넘지 않았다.
    //
    // 그래서 상한을 걸 **창이 없다**: 0.008 이상은 어떤 스윙도 건드리지 못하고(무효),
    // 실제로 물리려면 단일 대상 회복(0.33~0.53%)보다 낮게 잡아야 하는데 그러면
    // 증폭 차단이 아니라 그냥 흡혈 너프다. 실측(수성의 탑, 파수꾼 고정, rep=16,
    // '제대로 배치' 방어율 4·6·8·10·15·20·30·40층):
    //     cap=0     : 13 0 0 0 0 0 0 0
    //     cap=0.008 : 13 0 0 0 0 0 0 0   ← 완전 무효
    //     cap=0.004 : 13 0 0 0 0 0 0 0   ← 완전 무효
    //     cap=0.002 : 31 0 0 0 0 0 0 0   ← 4층만 흔들고 곡선은 그대로
    //     흡혈 전면 제거: 63 6 0 0 44 6 44 0   ← 이래도 곡선이 안 잡힌다
    // 즉 **흡혈은 수성의 탑 난이도 곡선의 원인이 아니다.** 진짜 원인은 따로 있다
    // (영웅별 유효 내구도 격차 ≈ 2.7배, 그리고 쇠뇌 진지 편중) — docs 의 조사 기록 참조.
    //
    // 다시 켤 조건: **넓은 부채꼴 + 대상당 높은 피해**를 가진 영웅/스킬이 새로 들어올 때.
    // 그때는 위 분포를 다시 뽑아 '단일 대상 회복 < cap < 다중 합계'인 창이 생겼는지 확인하고,
    // 창이 있을 때만 값을 넣는다. 창이 없으면 상한은 흡혈 너프일 뿐이다.
    LIFESTEAL_SWING_CAP: 0,

    // 게임 폰트 — 아래 GAME.Font 가 Jua(구글 폰트, 정확 서브셋 1파일)를 미리 받아둔다.
    // Jua 가 못 오면 이 스택의 다음 후보로 자동 폴백하므로 화면이 깨지지 않는다.
    FONT: '"DuelText", "Malgun Gothic", "Apple SD Gothic Neo", "맑은 고딕", sans-serif',

    COLORS: {
      bg: 0x101018,
      arenaFill: 0x1e1e2c,
      arenaLine: 0x3a3a52,
      zoneStrategist: 0x2a2440,
      zoneController: 0x1c3038,
      controller: 0x35d0a5,
      strategist: 0x9b8cf0,
      selectBox: 0x7ed957,
      hpGood: 0x4ade80,
      hpBad: 0xef4444,
      text: '#e8e8f0',
      textDim: '#9a9ab0',
      accent: '#35d0a5',
      accentAlt: '#9b8cf0',
      warn: '#f0a86a',
      crit: '#ffd166'
    }
  };
})();

GAME.CONFIG.ARENA.right = GAME.CONFIG.ARENA.x + GAME.CONFIG.ARENA.w;
GAME.CONFIG.ARENA.bottom = GAME.CONFIG.ARENA.y + GAME.CONFIG.ARENA.h;

// 아레나 수직 중심을 기준으로 y를 뒤집는다.
// 전략가가 아래(사람 자리)에서 만든 배치도를 위쪽(전투 기준)으로 변환할 때 쓴다.
GAME.mirrorY = function (y) {
  var A = GAME.CONFIG.ARENA;
  return Math.round(2 * (A.y + A.h / 2) - y);
};

// ═══════════════════════════════════════════════════════════════════════════
//  게임 폰트 — Jua (구글 폰트, 정확 서브셋)
//  ---------------------------------------------------------------------------
//  왜 웹폰트인가: 기본값이던 "Malgun Gothic" 은 윈도우의 **문서용** UI 폰트다.
//  캐주얼 게임 톤과 안 맞는다는 지적이 실제로 나왔다.
//
//  왜 Jua 인가: 둥근 종결·두툼한 획이라 계란 아트와 톤이 맞고, 같은 px 에서
//  Malgun 보다 **줄 폭이 0.81 배**로 좁아 좁은 세로 화면에서 줄바꿈이 줄어든다
//  (실측: '예산 유닛 배치' 100px 기준 advance 670→544). 메뉴 설명문이 2줄로
//  넘쳐 다음 버튼을 덮던 겹침 3건이 이 폭 차이만으로 사라진다.
//
//  왜 text= 정확 서브셋인가 (빌드 단계 없이 GitHub Pages 로 나가는 게임이라 중요):
//    · 동적 서브셋(unicode-range)  = woff2 25개 / 491 KB
//    · text= 정확 서브셋           = woff2  1개 / 146 KB   ← 이걸 쓴다
//  캔버스(Phaser) 텍스트는 폰트가 늦게 와도 **다시 그려지지 않는다.** 그래서 어차피
//  화면에 쓸 글자를 전부 미리 받아둬야 하고, 그러면 동적 서브셋의 이점이 사라진다.
//  (실측치는 dz2-fontsize2.js. 게임 자체 첫 로딩이 약 3 MB(인트로 영상)라 5% 수준.)
//
//  SUBSET 구성: 소스 문자열 리터럴의 글자 610자 + 남는 자리에 흔한 받침 없는 조합 190자.
//  ⚠ **구글 폰트 text= 는 고유 800자까지만 파일 하나로 준다**(실측: 800 → @font-face 1개,
//    802 → 87개로 동적 서브셋 복귀). 지금이 정확히 800자로 꽉 찬 상태다.
//    글자를 더 넣으려면 다른 글자를 빼거나, @font-face 수가 1인지 반드시 확인할 것.
//  여기 없는 글자(예: 사용자 닉네임의 드문 음절)는 **그 글자만** 폴백 폰트로 그려진다
//  — 깨지지 않는다. 재생성: scratchpad/dz2-mksubset.js
// ═══════════════════════════════════════════════════════════════════════════
GAME.Font = (function () {
  var FAMILY = 'DuelText';
  // ── 2026-07-30 · **구글 폰트 → 자체 호스팅 서브셋으로 옮겼다** ────────────────
  // 여기 있던 `SUBSET` 문자열(고유 800자)은 삭제했다. 이유:
  //   구글 폰트 `text=` 는 **고유 800자까지만 파일 하나**로 준다(802자면 25개/491KB).
  //   문구가 늘어 실제로 쓰는 글자가 851자가 되자 넘친 51자가 폴백 폰트로 그려져
  //   **한 낱말 안에서 글꼴이 갈렸다** — 사용자 신고 "'레벨업'의 '벨업'이 다른 폰트"
  //   (실제로 벨·업 둘 다 서브셋 밖이었다). 서브셋에 빼도 되는 칸은 0자였다.
  //   → `fonts/Pretendard-Bold.woff2` 를 직접 만들어 같은 도메인에서 준다.
  //     900자를 담고도 **90KB** 다(구글 800자 판이 146KB 였다). 상한이 없어졌다.
  //   만드는 법: `node tools/font-build.js` · 빠진 글자 검사: `node tools/font-audit.js`
  //   라이선스: Jua 는 SIL OFL 1.1 — 서브셋·재배포 허용. `fonts/OFL.txt` 를 함께 배포한다.
  // ⚠ 문구를 늘리면 서브셋을 다시 만들어야 한다. 감사 도구가 빠진 글자를 잡아 준다.

  var d = document, head = d.head || d.getElementsByTagName('head')[0];

  function addLink(rel, href, cross) {
    var l = d.createElement('link');
    l.rel = rel; l.href = href;
    if (cross) l.crossOrigin = 'anonymous';
    head.appendChild(l);
    return l;
  }

  // 같은 도메인에서 주므로 preconnect 가 필요 없다(DNS·TLS 왕복이 아예 없다).
  // `?v=` 는 index.html 이 다른 자산에 붙이는 것과 같은 규칙으로 손으로 올린다 —
  // 여기만 캐시가 남으면 새 글자를 넣어도 옛 폰트가 계속 쓰인다.
  //  ── 궁극기 배너 전용 디스플레이 폰트 (2026-08-03) ─────────────────────────
  //  사용자 지시: "타이포그라피처럼 무료생성가능한곳을 찾아서 생성해와"
  //  Black Han Sans(검은고딕, Zess Type) — **SIL Open Font License 1.1** 이라
  //  상업적 이용이 된다(이 사이트는 애드센스가 붙는다). 구글 폰트의 `text=` 로
  //  **실제로 쓰는 112자만** 잘라 받았다 → 14KB.
  //  ⚠ 본문 폰트(Jua)를 갈아치우지 않는다. 이 폰트는 **궁극기 배너 한 곳**에만 쓴다 —
  //    무거운 디스플레이 폰트를 전면에 쓰면 작은 글자에서 가독성이 무너진다.
  //  ⚠ 라이선스 문서(`fonts/OFL.txt`)를 **함께 배포해야 한다**(OFL 요건).
  //  ⚠ 글자를 더 넣으려면 `?text=` 로 다시 받아야 한다. 없는 글자는 폴백으로 떨어져
  //    배너만 다른 글씨체가 되어 어색해진다.
  GAME.CONFIG.FONT_DISPLAY = 'DuelBlack';
  var style2 = d.createElement('style');
  style2.textContent =
    '@font-face{font-family:"DuelBlack";' +
    'src:url("fonts/Pretendard-Black.woff2?v=3.00") format("woff2");' +
    'font-weight:400;font-style:normal;font-display:swap}';
  head.appendChild(style2);

  var URL = 'fonts/Pretendard-Bold.woff2?v=0.65';
  var style = d.createElement('style');
  style.textContent =
    '@font-face{font-family:"' + FAMILY + '";' +
    'src:url("' + URL + '") format("woff2");' +
    'font-weight:400;font-style:normal;font-display:swap}';
  head.appendChild(style);

  // 준비 완료 약속. **절대 영원히 pending 이 되지 않는다** — 오프라인이거나 구글이
  // 막힌 망(사내망 등)에서 게임이 통째로 안 뜨는 게 최악이므로 상한을 둔다.
  // 준비 완료 약속. **절대 영원히 pending 이 되지 않는다** — 폰트를 못 받아도
  // 게임은 폴백 폰트로 떠야 한다(예전에 구글이 막힌 망을 대비해 둔 규칙 그대로다).
  // `<style>` 은 onload 가 없으므로 FontFace 로딩을 직접 기다린다.
  var ready = new Promise(function (resolve) {
    var settled = false;
    function done(why) { if (!settled) { settled = true; GAME.Font.state = why; resolve(why); } }
    setTimeout(function () { done('timeout'); }, 2500);
    if (!d.fonts || !d.fonts.load) { done('no-font-api'); return; }
    // 파일이 하나라 글자 몇 개만 요청해도 통째로 받아진다.
    Promise.all([d.fonts.load('16px DuelText','가나다ABC123'),d.fonts.load('16px DuelBlack','가나다ABC123')])
      .then(function () { done('ok'); })
      .catch(function () { done('load-failed'); });
  });

  return { FAMILY: FAMILY, url: URL, ready: ready, state: 'pending' };
})();

// 문서 루트에 상태 클래스를 심는다 — CSS 가 '터치 기기인가'를 알 방법이 없기 때문.
//   .touch          터치 기기 (폰·태블릿)
//   .allow-portrait 세로 레이아웃을 명시적으로 허용(?portrait=1) — 회전 안내를 띄우지 않는다
// 이 두 클래스로 index.html 의 #rotate(가로로 돌려주세요) 노출을 제어한다.
(function () {
  var el = document.documentElement;
  if (!el || !el.classList) return;
  if (GAME.isTouch) el.classList.add('touch');
  if (GAME.CONFIG.PORTRAIT) el.classList.add('allow-portrait');
})();
