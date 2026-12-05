window.GAME = window.GAME || {};

// ============================================================================
//  보스 관절 리깅 (2026-08-22 태현님 지시 → 2026-08-23 3차 확장)
//
//  "이미지를 관절마다 쪼개 애니메이션화하되, 쪼개진 부분이 빈 공간으로 붕 뜨면
//   안 되고 몸을 벗어나도 안 된다. 실제 보스몹이 살아있다고 느끼게."
//
//  ## 구멍·이탈이 구조적으로 없는 3중 설계
//  ① base = 원본에서 부위 바깥만 지운 층. eraseR 디스크 안쪽은 남겨 관절 뿌리를
//     항상 덮는다.
//  ② filler = **부위 픽셀의 정지 사본 ∩ 몸 근처(base 팽창 마스크)** 를 모든 층
//     아래에 깐다. 부위가 회전해 비켜난 자리(등가시 틈, 폴리곤 초승달)를 원래
//     그림이 채운다 — 몸에서 먼 날개 바깥은 마스크가 걸러 이중상이 안 생긴다.
//     (3차 신설 — 태현님: "관절 움직일 때 투명 보이는 것도 중간을 알아서 메꿔라")
//  ③ 회전 진폭 제한(±3~8°). 부위 캔버스는 원본과 같은 크기(회전 0 = 픽셀 정렬).
//
//  ## 3차에서 들어간 것
//  · parent 체인 — 자식 부위는 부모 회전을 물려받아 관절이 2단으로 접힌다.
//  · tipSplit — 날개 부위에 표시만 하면 바깥 45% 를 자동으로 잘라 손목 자식
//    부위를 만든다(수동 실측 불필요, 8장 날개 공통).
//  · anim 'leg' — 걷기. bossbank 가 유닛 이동량에서 만든 위상(atk.walk)과
//    이동 게이트(atk.moving)를 받아 다리가 실제 이동 중에만 번갈아 흔들린다.
//  · 공격 스타일(atk.style: breath/slam/spread) — 같은 젖힘→내리꽂기라도
//    브레스형은 머리가 크게, 내리찍기형은 팔이 크게, 소환형은 날개가 크게.
//  · 등장 연출(atk.intro 0→1) — 부위가 순차적으로 깨어난다(wake 게이트).
//
//  ## ⚠⚠ 좌표는 **비율**이다 (2026-12-05 · v4 2단계)
//  2026-08 리깅은 좌표를 **원본 픽셀 절대값**으로 적었다. 그래서 2026-09-08/09 에
//  보스 시트를 세로형으로 전면 교체했을 때 폴리곤이 8월 가로형 자리에 그대로 굳었고
//  (폴리곤 최대 좌표가 그때 타일 폭과 한 픽셀도 안 틀렸다), 그 결과 **허공에 박힌
//  관절 11개** · 껍질 골렘의 「다리」가 가슴 위 네모가 됐다. 그림을 바꿀 때 좌표가
//  같이 안 움직이는 것이 그 사고의 뿌리다.
//
//  지금은 `RIG_SRC` 가 **내용 bbox 상대 비율(0~1)** 로만 적힌다:
//    · poly·joint = box 안의 비율       · eraseR = box 기하평균 변(√(bw·bh)) 비율
//    · box = 내용 bbox ÷ 시트 (x,y,w,h) — 지금 시트들은 여백이 없어 전부 [0,0,1,1]
//  `bake()`·`draw()` 는 **그때 그 텍스처의 실제 크기**로 환산한다 → 시트를 리사이즈해도
//  그림이 안 깨진다. 표(`RIGS`)가 내놓는 픽셀 좌표도 `bossbank.DATA` 의 선언 규격에서
//  환산하므로 시트와 표를 같이 고치면 저절로 따라온다.
//
//  ⚠ **시트의 트리밍(여백·크롭)이 바뀌면 `box` 만 다시 잰다.** 재는 법·새 시트에 좌표를
//    잡는 절차는 `tools/bossrig-grid.js` 파일 끝 주석에 있다. 관문은 둘이다:
//      node tools/bossrig-grid.js scalecheck      (해상도 독립 — 축소 사본에서도 유지)
//      node tools/asset-hygiene-audit.js gate=1   (R2 덮음 85% · R3 관절 50%)
// ============================================================================
GAME.BossRig = (function () {
  'use strict';

  //  ── 리그 원본 — 전부 비율(0~1) ────────────────────────────────────────────
  //  2026-12-05 재측정(`tools/bossrig-grid.js`). 부위는 **실제 그림의 팔다리**에
  //  맞춰 다시 짰다 — 8월 리그의 이름(banner·club…)은 그때 그림에만 있던 것이라
  //  지금 시트에 없으면 지웠다. 폴리곤끼리 **겹치지 않게** 잡는다: 같은 픽셀이 두
  //  속도로 움직이면 이중상이 된다(옛 태초의 용 꼬리 주석과 같은 이유).
  var RIG_SRC = {
    //  껍질 골렘 — 정면. 돌 돔(머리) · 팔 둘 · 다리 둘.
    bossShell: {
      box: [0, 0, 1, 1],
      parts: [
        { name: 'head', behind: false, joint: [0.400, 0.258], eraseR: 0.078,
          anim: 'head', phase: 0.3, amp: 0.030, speed: 1.5,
          poly: [[0.175, 0.150], [0.215, 0.055], [0.315, 0.005], [0.450, 0.000], [0.560, 0.045],
                 [0.610, 0.135], [0.605, 0.225], [0.525, 0.282], [0.355, 0.288], [0.235, 0.245]] },
        { name: 'armL', behind: false, joint: [0.150, 0.345], eraseR: 0.072,
          anim: 'arm', phase: 0.0, amp: 0.022, speed: 1.35,
          poly: [[0.015, 0.325], [0.070, 0.265], [0.168, 0.270], [0.212, 0.340], [0.205, 0.520],
                 [0.190, 0.690], [0.178, 0.800], [0.070, 0.818], [0.005, 0.740], [0.000, 0.470]] },
        { name: 'armR', behind: false, joint: [0.850, 0.345], eraseR: 0.072,
          anim: 'arm', phase: 2.1, amp: 0.020, speed: 1.30,
          poly: [[0.795, 0.330], [0.845, 0.265], [0.940, 0.268], [0.990, 0.340], [1.000, 0.520],
                 [0.995, 0.700], [0.975, 0.808], [0.870, 0.820], [0.805, 0.735], [0.792, 0.470]] },
        { name: 'legL', behind: false, joint: [0.300, 0.700], eraseR: 0.048,
          anim: 'leg', phase: 0, amp: 0.085, speed: 1,
          poly: [[0.200, 0.690], [0.300, 0.668], [0.410, 0.690], [0.425, 0.830], [0.428, 0.982],
                 [0.185, 0.985], [0.172, 0.840]] },
        { name: 'legR', behind: false, joint: [0.660, 0.700], eraseR: 0.048,
          anim: 'leg', phase: 3.14, amp: 0.085, speed: 1,
          poly: [[0.555, 0.690], [0.650, 0.665], [0.760, 0.690], [0.786, 0.830], [0.790, 0.982],
                 [0.555, 0.988], [0.545, 0.840]] }
      ]
    },

    //  거대 족장 — 정면. 뿔투구(머리) · 가로로 쥔 두날 도끼 · 다리 둘.
    //  ⚠ 도끼는 **몸 위를 지난다** → eraseR 를 겹침 전체로 키우고 진폭을 죽인다.
    bossChief: {
      box: [0, 0, 1, 1],
      parts: [
        { name: 'head', behind: false, joint: [0.450, 0.320], eraseR: 0.078,
          anim: 'head', phase: 0.4, amp: 0.030, speed: 1.6,
          poly: [[0.215, 0.105], [0.265, 0.012], [0.350, 0.060], [0.420, 0.030], [0.520, 0.030],
                 [0.600, 0.050], [0.700, 0.010], [0.800, 0.050], [0.818, 0.160], [0.730, 0.215],
                 [0.620, 0.195], [0.585, 0.300], [0.500, 0.372], [0.400, 0.372], [0.330, 0.300],
                 [0.300, 0.200], [0.222, 0.190]] },
        { name: 'club', behind: false, joint: [0.470, 0.712], eraseR: 0.145,
          anim: 'arm', phase: 0.6, amp: 0.020, speed: 1.4,
          poly: [[0.000, 0.700], [0.030, 0.620], [0.140, 0.600], [0.190, 0.660], [0.470, 0.655],
                 [0.500, 0.555], [0.600, 0.545], [0.665, 0.630], [0.900, 0.675], [0.945, 0.705],
                 [0.940, 0.765], [0.700, 0.772], [0.660, 0.775], [0.565, 0.782], [0.495, 0.740],
                 [0.205, 0.752], [0.172, 0.860], [0.090, 0.930], [0.020, 0.900], [0.000, 0.800]] },
        { name: 'legL', behind: false, joint: [0.295, 0.805], eraseR: 0.046,
          anim: 'leg', phase: 0, amp: 0.080, speed: 1,
          poly: [[0.208, 0.795], [0.300, 0.782], [0.395, 0.802], [0.405, 0.900], [0.400, 0.990],
                 [0.200, 0.992], [0.192, 0.890]] },
        { name: 'legR', behind: false, joint: [0.525, 0.805], eraseR: 0.046,
          anim: 'leg', phase: 3.14, amp: 0.080, speed: 1,
          poly: [[0.438, 0.800], [0.535, 0.790], [0.618, 0.806], [0.628, 0.900], [0.625, 0.992],
                 [0.435, 0.995], [0.425, 0.880]] }
      ]
    },

    //  재 파수병 — 오른쪽을 보는 네발 바위 짐승. 얼굴(입)이 없어 **턱 부위를 안 둔다**
    //  (없는 입을 벌리면 바위가 갈라진 것으로 읽힌다).
    bossAshSentry: {
      box: [0, 0, 1, 1],
      parts: [
        { name: 'head', behind: false, joint: [0.790, 0.300], eraseR: 0.090,
          anim: 'head', phase: 0.3, amp: 0.030, speed: 1.5,
          poly: [[0.750, 0.230], [0.790, 0.120], [0.870, 0.095], [0.950, 0.150], [0.995, 0.260],
                 [0.990, 0.390], [0.945, 0.462], [0.870, 0.478], [0.800, 0.430], [0.752, 0.340]] },
        { name: 'legFrontR', behind: false, joint: [0.858, 0.528], eraseR: 0.060,
          anim: 'leg', phase: 0, amp: 0.075, speed: 1,
          poly: [[0.745, 0.530], [0.840, 0.495], [0.950, 0.510], [0.980, 0.640], [0.968, 0.800],
                 [0.978, 0.962], [0.800, 0.966], [0.775, 0.800], [0.742, 0.650]] },
        { name: 'legFrontL', behind: false, joint: [0.530, 0.556], eraseR: 0.060,
          anim: 'leg', phase: 3.14, amp: 0.070, speed: 1,
          poly: [[0.436, 0.560], [0.520, 0.505], [0.630, 0.540], [0.665, 0.700], [0.680, 0.860],
                 [0.665, 0.980], [0.462, 0.982], [0.446, 0.800], [0.430, 0.670]] },
        { name: 'legRearL', behind: false, joint: [0.150, 0.432], eraseR: 0.065,
          anim: 'leg', phase: 1.6, amp: 0.062, speed: 1,
          poly: [[0.030, 0.450], [0.130, 0.378], [0.240, 0.405], [0.258, 0.560], [0.220, 0.720],
                 [0.190, 0.845], [0.180, 0.930], [0.035, 0.935], [0.004, 0.800], [0.000, 0.600]] },
        { name: 'legRearR', behind: false, joint: [0.330, 0.602], eraseR: 0.055,
          anim: 'leg', phase: 4.7, amp: 0.058, speed: 1,
          poly: [[0.235, 0.610], [0.322, 0.558], [0.404, 0.602], [0.426, 0.732], [0.414, 0.862],
                 [0.392, 0.930], [0.258, 0.925], [0.228, 0.800]] }
      ]
    },

    //  서리 권속 — 정면으로 선 드레이크. 날개 둘(뒤) · 꼬리(뒤·오른쪽 말림) ·
    //  머리 + 아래턱(원본이 **벌린 그림**이라 restClose 로 평소 다문다) · 다리 둘.
    bossDrakeFrost: {
      box: [0, 0, 1, 1],
      parts: [
        { name: 'wingL', behind: true, joint: [0.322, 0.312], eraseR: 0.090, tipSplit: true,
          anim: 'wing', phase: 0, amp: 0.055, speed: 2.0,
          poly: [[0.165, 0.010], [0.228, 0.078], [0.292, 0.215], [0.332, 0.330], [0.300, 0.432],
                 [0.245, 0.500], [0.185, 0.562], [0.130, 0.660], [0.098, 0.792], [0.055, 0.800],
                 [0.040, 0.640], [0.010, 0.400], [0.000, 0.215], [0.075, 0.055]] },
        //  ⚠ 오른 날개의 **안쪽 가장자리는 x≈0.64 의 거의 수직선**이다(목이 앞을 가린다).
        //    관절을 목 쪽(0.54)에 두면 그 자리가 투명이라 날개가 허공을 축으로 돈다.
        { name: 'wingR', behind: true, joint: [0.660, 0.300], eraseR: 0.090, tipSplit: true,
          anim: 'wing', phase: 2.7, amp: 0.050, speed: 2.0,
          poly: [[0.648, 0.150], [0.700, 0.045], [0.845, 0.008], [0.935, 0.060], [0.998, 0.220],
                 [1.000, 0.400], [0.968, 0.600], [0.930, 0.700], [0.908, 0.660], [0.900, 0.580],
                 [0.840, 0.545], [0.770, 0.522], [0.700, 0.470], [0.655, 0.400], [0.638, 0.300]] },
        //  꼬리는 오른 다리 **뒤가 아니라 오른쪽**으로 말린다 — 다리 폴리곤(x≤0.712)과
        //  겹치지 않게 x0.712 부터 잡는다(같은 픽셀이 두 속도로 움직이면 이중상).
        { name: 'tail', behind: true, joint: [0.748, 0.800], eraseR: 0.065,
          anim: 'tail', phase: 1.1, amp: 0.045, speed: 1.3,
          poly: [[0.715, 0.748], [0.775, 0.778], [0.835, 0.787], [0.880, 0.748], [0.912, 0.762],
                 [0.900, 0.832], [0.840, 0.886], [0.750, 0.903], [0.712, 0.868]] },
        { name: 'head', behind: false, joint: [0.408, 0.272], eraseR: 0.068,
          anim: 'head', phase: 0.5, amp: 0.030, speed: 1.6,
          poly: [[0.300, 0.075], [0.345, 0.018], [0.405, 0.005], [0.462, 0.040], [0.490, 0.110],
                 [0.482, 0.195], [0.440, 0.262], [0.360, 0.288], [0.300, 0.250], [0.282, 0.160]] },
        //  ⚠ 턱 폴리곤은 **머리 폴리곤 안쪽**이어야 한다 — 삐져나온 부분은 base 에도
        //    남고 턱 층에도 들어가 입을 벌리면 그 조각만 이중상이 된다.
        { name: 'jaw', behind: false, parent: 'head', jaw: true, restClose: 0.10,
          joint: [0.428, 0.236], eraseR: 0, anim: 'jaw', phase: 0, amp: 1, speed: 1,
          poly: [[0.420, 0.218], [0.438, 0.238], [0.418, 0.266], [0.368, 0.278], [0.322, 0.262],
                 [0.312, 0.238], [0.352, 0.228]] },
        { name: 'legL', behind: false, joint: [0.418, 0.650], eraseR: 0.048,
          anim: 'leg', phase: 0, amp: 0.072, speed: 1,
          poly: [[0.352, 0.640], [0.425, 0.615], [0.492, 0.650], [0.500, 0.760], [0.478, 0.845],
                 [0.482, 0.925], [0.330, 0.938], [0.322, 0.862], [0.345, 0.760]] },
        { name: 'legR', behind: false, joint: [0.628, 0.645], eraseR: 0.048,
          anim: 'leg', phase: 3.14, amp: 0.072, speed: 1,
          poly: [[0.560, 0.630], [0.632, 0.608], [0.700, 0.645], [0.708, 0.762], [0.700, 0.855],
                 [0.712, 0.942], [0.580, 0.950], [0.560, 0.862], [0.552, 0.758]] }
      ]
    },

    //  폭풍 권속 — 왼쪽을 보는 드레이크(머리가 화면 왼쪽 아래). 날개 둘(뒤) ·
    //  꼬리(뒤·오른쪽) · 머리 + 아래턱 · 앞다리 · 뒷다리.
    //  ⚠ 오른쪽 구름은 **배경 장식**이라 어느 부위에도 안 넣는다(움직이면 구름이 따라온다).
    bossDrakeStorm: {
      box: [0, 0, 1, 1],
      parts: [
        //  ⚠ 두 날개가 맞붙는 **등 마루(y≈0.17~0.20)만** 양쪽 다 불투명하다. 그 위·아래
        //    가운데(x 0.42~0.47)는 날개 사이 틈이라 관절을 거기 두면 허공이 된다.
        { name: 'wingL', behind: true, joint: [0.425, 0.185], eraseR: 0.085, tipSplit: true,
          anim: 'wing', phase: 0, amp: 0.055, speed: 2.1,
          poly: [[0.300, 0.005], [0.430, 0.012], [0.462, 0.120], [0.465, 0.265], [0.420, 0.345],
                 [0.330, 0.372], [0.230, 0.330], [0.130, 0.252], [0.062, 0.200], [0.085, 0.145],
                 [0.165, 0.060]] },
        { name: 'wingR', behind: true, joint: [0.498, 0.188], eraseR: 0.085, tipSplit: true,
          anim: 'wing', phase: 2.5, amp: 0.050, speed: 2.1,
          poly: [[0.510, 0.008], [0.700, 0.005], [0.880, 0.055], [0.962, 0.115], [0.955, 0.190],
                 [0.880, 0.240], [0.760, 0.282], [0.650, 0.330], [0.560, 0.372], [0.500, 0.330],
                 [0.482, 0.180], [0.488, 0.055]] },
        { name: 'tail', behind: true, joint: [0.640, 0.520], eraseR: 0.070,
          anim: 'tail', phase: 1.2, amp: 0.048, speed: 1.35,
          poly: [[0.618, 0.452], [0.700, 0.472], [0.772, 0.540], [0.800, 0.635], [0.770, 0.712],
                 [0.690, 0.735], [0.628, 0.690], [0.605, 0.580]] },
        //  ⚠ 머리가 **앞다리 바로 앞**이라 둘의 폴리곤이 쉽게 겹친다(겹치면 턱이
        //    다리와 함께 두 번 그려진다). 턱선 x≤0.15, 다리 x≥0.155 로 갈라 둔다.
        { name: 'head', behind: false, joint: [0.100, 0.665], eraseR: 0.068,
          anim: 'head', phase: 0.6, amp: 0.030, speed: 1.6,
          poly: [[0.150, 0.570], [0.185, 0.628], [0.178, 0.700], [0.150, 0.765], [0.115, 0.845],
                 [0.058, 0.900], [0.015, 0.880], [0.000, 0.818], [0.015, 0.745], [0.022, 0.660],
                 [0.075, 0.600]] },
        { name: 'jaw', behind: false, parent: 'head', jaw: true, restClose: 0.10,
          joint: [0.132, 0.800], eraseR: 0, anim: 'jaw', phase: 0, amp: 1, speed: 1,
          poly: [[0.138, 0.785], [0.140, 0.812], [0.110, 0.852], [0.058, 0.893], [0.020, 0.872],
                 [0.030, 0.842], [0.085, 0.818]] },
        { name: 'legFront', behind: false, joint: [0.215, 0.762], eraseR: 0.048,
          anim: 'leg', phase: 0, amp: 0.072, speed: 1,
          poly: [[0.158, 0.742], [0.215, 0.730], [0.268, 0.768], [0.272, 0.848], [0.238, 0.900],
                 [0.208, 0.948], [0.138, 0.950], [0.124, 0.888], [0.140, 0.808]] },
        { name: 'legHind', behind: false, joint: [0.488, 0.690], eraseR: 0.052,
          anim: 'leg', phase: 3.14, amp: 0.072, speed: 1,
          poly: [[0.420, 0.655], [0.510, 0.625], [0.595, 0.665], [0.618, 0.742], [0.585, 0.795],
                 [0.505, 0.802], [0.500, 0.880], [0.495, 0.932], [0.395, 0.938], [0.372, 0.860],
                 [0.378, 0.760]] }
      ]
    },

    //  용의 발톱 — 오른쪽 위에서 내려온 거대한 손. 앞팔 하나 + 손가락 넷 + 엄지.
    //  ⚠ 앞팔은 **관절이 시트 밖(어깨)에 가깝다** → 진폭을 아주 작게 둔다. 손가락은
    //    자식(parent)으로 만들지 않는다 — 자식은 덮음 계산에서 빠져 손이 통째로
    //    덮음비 밖이 된다(R2). 대신 앞팔 진폭을 손끝 흔들림보다 작게 잡아 이음새를 죽인다.
    bossDragonClaw: {
      box: [0, 0, 1, 1],
      parts: [
        { name: 'arm', behind: false, joint: [0.800, 0.105], eraseR: 0.090,
          anim: 'sway', phase: 0.2, amp: 0.010, speed: 1.1,
          poly: [[0.515, 0.005], [0.930, 0.005], [0.995, 0.105], [0.985, 0.275], [0.930, 0.400],
                 [0.860, 0.515], [0.760, 0.560], [0.600, 0.562], [0.470, 0.540], [0.380, 0.462],
                 [0.425, 0.330], [0.465, 0.170]] },
        { name: 'finger1', behind: false, joint: [0.232, 0.588], eraseR: 0.048,
          anim: 'finger', phase: 0, amp: 0.020, speed: 1.6,
          poly: [[0.205, 0.545], [0.265, 0.572], [0.258, 0.650], [0.190, 0.712], [0.108, 0.760],
                 [0.042, 0.812], [0.000, 0.790], [0.010, 0.715], [0.090, 0.638], [0.158, 0.582]] },
        { name: 'finger2', behind: false, joint: [0.332, 0.608], eraseR: 0.048,
          anim: 'finger', phase: 0.7, amp: 0.020, speed: 1.6,
          poly: [[0.300, 0.568], [0.370, 0.600], [0.352, 0.680], [0.288, 0.772], [0.215, 0.880],
                 [0.155, 0.948], [0.102, 0.928], [0.130, 0.842], [0.192, 0.742], [0.252, 0.645]] },
        { name: 'finger3', behind: false, joint: [0.470, 0.625], eraseR: 0.048,
          anim: 'finger', phase: 1.4, amp: 0.020, speed: 1.6,
          poly: [[0.440, 0.588], [0.512, 0.618], [0.500, 0.705], [0.472, 0.812], [0.448, 0.922],
                 [0.412, 0.995], [0.352, 0.975], [0.372, 0.870], [0.398, 0.752], [0.418, 0.662]] },
        //  ⚠ 넷째 손가락은 **접혀 있다** — 손등 쪽 마디만 보이고 발톱은 안 보인다.
        //    아래로 길게 잡으면(옛 좌표가 그랬다) 폴리곤의 2/3 가 허공이 된다.
        { name: 'finger4', behind: false, joint: [0.680, 0.630], eraseR: 0.048,
          anim: 'finger', phase: 2.1, amp: 0.018, speed: 1.6,
          poly: [[0.495, 0.595], [0.580, 0.600], [0.660, 0.604], [0.702, 0.624], [0.692, 0.664],
                 [0.600, 0.672], [0.520, 0.660]] },
        { name: 'thumb', behind: false, joint: [0.782, 0.618], eraseR: 0.048,
          anim: 'finger', phase: 2.8, amp: 0.018, speed: 1.6,
          poly: [[0.738, 0.578], [0.820, 0.592], [0.862, 0.650], [0.878, 0.742], [0.855, 0.845],
                 [0.800, 0.890], [0.748, 0.862], [0.742, 0.760], [0.728, 0.665]] }
      ]
    }
  };

  //  ── 시트 재생성 대기 — 좌표를 **일부러 안 잡는다** ─────────────────────────
  //  `bossDrakeAsh` · `bossDragonLord` 은 2026-12-05 현재 정지 시트를 다시 뽑는
  //  중이다(태현님). 옛 8월 좌표를 남겨 두면 **그 좌표대로 몸을 쪼개 그린다** —
  //  지금 눈에 보이는 「보스가 망가졌다」가 정확히 그 상태다. 그래서 리그를 아예
  //  내놓지 않는다: `has()` 가 false 면 `bossbank` 이 **시트 한 장을 통으로** 그려
  //  관절 애니메이션만 없고 그림은 멀쩡하다(퇴행이 아니라 안전한 기본값).
  //  ⚠ `bossDragonLord` 는 지금 시트 자체가 좌·우 변에 알파255 로 55.6%/50.2% 닿아
  //    **날개 끝이 그림 밖**이다 — 어떤 좌표로도 R2 를 통과시킬 수 없다(재생성 선행).
  //  새 시트가 오면: `tools/bossrig-grid.js` 파일 끝 「새 시트에 좌표를 잡는 절차」.
  var RIG_PENDING = ['bossDrakeAsh', 'bossDragonLord'];

  //  ── 세계 보스(`w_mist_boss` 등 4종)에 리그를 **일부러 안 만들었다** ───────────
  //  옛 좌표가 없으니 고칠 것도 없고(이번 결함과 무관), 새로 만들면 그 순간부터
  //  판정자의 R2(덮음 85%)가 그 시트를 재기 시작한다. 그런데 R2 의 전제는
  //  「리그가 생물을 통째로 분해한다 = 땅을 딛는 다리와 양 끝까지 뻗는 날개가 있다」
  //  인데, 늪의 어미는 **다리가 없는 덩어리**(두건·팔 둘뿐, 세로 덮음 ≈68%)라
  //  멀쩡한 리그를 만들어도 관문이 빨개진다. 기준을 느슨하게 하는 대신 **안 만든다** —
  //  세계 보스에 관절을 넣을지는 R2 의 전제를 같이 손봐야 하는 별개 결정이다.

  //  ── 비율 → 픽셀 ───────────────────────────────────────────────────────────
  //  어디서 크기를 얻는가가 이 파일의 핵심이다:
  //    · `bake`/`draw` → **그 텍스처의 실제 크기**(리사이즈를 그 자리에서 따라간다)
  //    · `RIGS`(표 보기) → `bossbank.DATA` 의 선언 규격(판정자·입 좌표가 쓴다)
  //  둘은 R1(선언 규격 = 실물)이 같다고 보증한다.
  function sheetSizeOf(key) {
    var m = GAME.BossBank && GAME.BossBank.DATA && GAME.BossBank.DATA[key];
    if (!m || !m.tileW || !m.tileH) return null;
    return [m.tileW * (m.cols || 1), m.tileH * (m.rows || 1)];
  }
  function resolve(key, W, H) {
    var src = RIG_SRC[key];
    var bx = src.box[0] * W, by = src.box[1] * H;
    var bw = src.box[2] * W, bh = src.box[3] * H;
    var unit = Math.sqrt(bw * bh);     // eraseR 은 원이라 가로·세로 하나로는 못 적는다
    var out = [];
    for (var i = 0; i < src.parts.length; i++) {
      var p = src.parts[i], o = {};
      for (var k in p) if (k !== 'poly' && k !== 'joint' && k !== 'eraseR') o[k] = p[k];
      o.poly = p.poly.map(function (q) { return [bx + q[0] * bw, by + q[1] * bh]; });
      o.joint = [bx + p.joint[0] * bw, by + p.joint[1] * bh];
      o.eraseR = (p.eraseR || 0) * unit;
      out.push(o);
    }
    return out;
  }
  var _rootCache = {};
  function rootsAt(key, W, H) {
    if (!RIG_SRC[key] || !W || !H) return null;
    var ck = key + '@' + W + 'x' + H;
    if (!_rootCache[ck]) _rootCache[ck] = resolve(key, W, H);
    return _rootCache[ck];
  }

  function pathPoly(ctx, poly) {
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (var i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
    ctx.closePath();
  }

  //  tipSplit 자동 자식: 관절→최원점 벡터의 45% 지점부터 바깥을 손목 부위로.
  //  수동 실측이 필요 없고, 어느 날개에든 같은 규칙이 걸린다.
  function makeTip(p) {
    var far = null, best = -1;
    for (var i = 0; i < p.poly.length; i++) {
      var dx = p.poly[i][0] - p.joint[0], dy = p.poly[i][1] - p.joint[1];
      var d = dx * dx + dy * dy;
      if (d > best) { best = d; far = p.poly[i]; }
    }
    var dist = Math.sqrt(best);
    var ux = (far[0] - p.joint[0]) / dist, uy = (far[1] - p.joint[1]) / dist;
    return {
      name: p.name + 'Tip', behind: p.behind, parent: p.name,
      joint: [p.joint[0] + ux * dist * 0.5, p.joint[1] + uy * dist * 0.5],
      eraseR: 0, anim: 'wingtip', phase: p.phase + 0.55,
      amp: p.amp * 0.55, speed: p.speed,
      _half: { x: p.joint[0] + ux * dist * 0.38, y: p.joint[1] + uy * dist * 0.38, ux: ux, uy: uy },
      poly: p.poly            //  클리핑은 부모 폴리곤 ∩ 반평면
    };
  }

  //  확장 부위(입속 maw · 손목 tip 포함) — **크기마다 따로** 푼다.
  var _expCache = {};
  function partsOf(key, W, H) {
    var ck = key + '@' + W + 'x' + H;
    if (_expCache[ck]) return _expCache[ck];
    var roots = rootsAt(key, W, H);
    if (!roots) return null;
    var out = [];
    for (var i = 0; i < roots.length; i++) {
      var pp = roots[i];
      //  입속(maw) — 다문 그림의 턱(restClose 없음)에만 깐다. 턱보다 먼저 그려져
      //  턱이 열릴 때 벌어진 자리에서 어두운 구강이 드러난다(배경 관통 방지).
      //  부모('head') 회전을 같이 물려받아 고개를 돌려도 이음새가 안 어긋난다.
      if (pp.jaw && !pp.restClose) {
        out.push({ name: pp.name + 'Maw', behind: false, parent: pp.parent,
          isMaw: true, joint: pp.joint, eraseR: 0,
          anim: 'none', phase: 0, amp: 0, speed: 0,
          //  축 쪽으로 14% 오므린 폴리곤 — 턱 실루엣 가장자리(턱선)까지 어두우면
          //  열렸을 때 원래 턱 윤곽이 검은 유령으로 남는다.
          _mawPoly: pp.poly.map(function (pt) {
            return [pp.joint[0] + (pt[0] - pp.joint[0]) * 0.86,
                    pp.joint[1] + (pt[1] - pp.joint[1]) * 0.86];
          }),
          poly: pp.poly });
      }
      out.push(pp);
      if (pp.tipSplit) out.push(makeTip(pp));
    }
    _expCache[ck] = out;
    return out;
  }

  //  ── 표 보기(RIGS) — **픽셀 좌표**로 내놓는다 ──────────────────────────────
  //  판정자(`tools/asset-hygiene-audit.js`)와 `bossbank` 의 입 좌표 계산이 이 모양을
  //  기대한다(`RIGS[key].parts[i].joint[0] / DATA.tileW`). 확장 전(루트+턱) 목록이다.
  //  ⚠ 시트 표에 키가 없으면 `sheetSizeOf` 가 null 을 내고 여기서 **1000×1000 가정**
  //    으로 푼다 — 그래야 좌표가 유한하고, 판정자가 「죽은 리그」로 크게 잡아낸다.
  //    조용히 빼면 그 사실 자체가 안 보인다(「통과가 아니라 안 본 것이다」).
  var _rigsView = null;
  function rigsView() {
    if (_rigsView) return _rigsView;
    var v = {};
    for (var key in RIG_SRC) {
      var sz = sheetSizeOf(key) || [1000, 1000];
      v[key] = { box: RIG_SRC[key].box, sheet: sz, parts: rootsAt(key, sz[0], sz[1]) };
    }
    if (GAME.BossBank && GAME.BossBank.DATA) _rigsView = v;   // 표가 아직이면 캐시 안 함
    return v;
  }

  var R = {
    SRC: RIG_SRC,
    PENDING: RIG_PENDING,
    partsAt: partsOf,          // 도구가 임의 크기로 풀어 볼 수 있게(해상도 독립 관문)
    _baked: {},
    _img: {},

    has: function (key) { return !!RIG_SRC[key]; },

    bake: function (scene, key, texKey) {
      if (this._baked[key]) return true;
      var tex = scene.textures.get(texKey);
      if (!tex || texKey === '__MISSING') return false;
      var src = tex.getSourceImage();
      if (!src || !src.width) return false;
      var W = src.width, H = src.height;
      //  ⚠ **실제 텍스처 크기로 환산한다** — 시트를 리사이즈해도 그림이 안 깨지는
      //    유일한 이유가 이 한 줄이다(2026-09 사고의 재발 방지).
      var parts = partsOf(key, W, H);
      if (!parts) return false;
      var canvMap = {};

      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        var pc = scene.textures.createCanvas('rig:' + key + ':' + p.name, W, H);
        var pctx = pc.getContext();
        canvMap[p.name] = { pc: pc, ctx: pctx };
        //  입속 층 — 원본을 안 그린다. 어두운 구강색으로만 채운다(5.5차).
        //  ⚠ 원본의 **불투명 픽셀과 교집합**한다 — 안 하면 폴리곤이 실루엣을
        //    조금만 벗어나도 검은 판이 허공에 뜬다(재파수병·잿날개 실측).
        if (p.isMaw) {
          pctx.save();
          pathPoly(pctx, p._mawPoly);
          pctx.clip();
          pctx.fillStyle = '#170a08';
          pctx.fillRect(0, 0, W, H);
          pctx.restore();
          pctx.save();
          pctx.globalCompositeOperation = 'destination-in';
          pctx.drawImage(src, 0, 0);
          pctx.restore();
          pc.refresh();
          continue;
        }
        pctx.save();
        pathPoly(pctx, p.poly);
        pctx.clip();
        if (p._half) {
          //  반평면(분할선 바깥)을 추가로 클립 — 거대한 사각형을 분할선에 맞춰 놓는다.
          var h2 = p._half, L = 4000;
          pctx.beginPath();
          pctx.moveTo(h2.x - h2.uy * L, h2.y + h2.ux * L);
          pctx.lineTo(h2.x + h2.uy * L, h2.y - h2.ux * L);
          pctx.lineTo(h2.x + h2.uy * L + h2.ux * L, h2.y - h2.ux * L + h2.uy * L);
          pctx.lineTo(h2.x - h2.uy * L + h2.ux * L, h2.y + h2.ux * L + h2.uy * L);
          pctx.closePath();
          pctx.clip();
        }
        pctx.drawImage(src, 0, 0);
        pctx.restore();
        if (p._half) {
          //  분할선 쪽 가장자리를 60px 선형 페이드 — 손목이 부모 날개에 녹아들어
          //  추가 회전 때 직선 이음새가 안 보인다(부모가 아래에서 이어 준다).
          var h3 = p._half;
          var lg = pctx.createLinearGradient(h3.x, h3.y,
                                             h3.x + h3.ux * 60, h3.y + h3.uy * 60);
          lg.addColorStop(0, 'rgba(0,0,0,0)');
          lg.addColorStop(1, 'rgba(0,0,0,1)');
          pctx.save();
          pctx.globalCompositeOperation = 'destination-in';
          pctx.fillStyle = lg;
          pctx.fillRect(0, 0, W, H);
          pctx.restore();
        }
        pc.refresh();
      }

      //  ── 턱 자리 깎기 (5.5차) — 턱 픽셀을 **머리 캔버스에서** 지운다. 안 지우면
      //  턱이 돌 때 원본 자리의 정지 턱이 이중상으로 남는다(용 머리 잔상과 같은 원리).
      //  경첩 주변은 방사 페이드로 남겨 회전축 이음새를 가린다(base 디스크와 같은 원리).
      //  다문 그림 보스는 벌어진 자리를 입속(maw) 층이 받치고, 벌린 그림(용)은
      //  원본의 구강 그림(턱 폴리곤 밖)이 그대로 남아 받친다.
      for (var jz = 0; jz < parts.length; jz++) {
        var mz = parts[jz];
        if (!mz.jaw) continue;
        var host = canvMap[mz.parent];
        if (!host) continue;
        var er = document.createElement('canvas'); er.width = W; er.height = H;
        var ex = er.getContext('2d');
        ex.save(); pathPoly(ex, mz.poly); ex.clip();
        ex.fillStyle = '#000'; ex.fillRect(0, 0, W, H); ex.restore();
        var hg = ex.createRadialGradient(mz.joint[0], mz.joint[1], 6,
                                         mz.joint[0], mz.joint[1], 34);
        hg.addColorStop(0, 'rgba(0,0,0,1)');
        hg.addColorStop(1, 'rgba(0,0,0,0)');
        ex.globalCompositeOperation = 'destination-out';
        ex.fillStyle = hg; ex.fillRect(0, 0, W, H);
        host.ctx.save();
        host.ctx.globalCompositeOperation = 'destination-out';
        host.ctx.drawImage(er, 0, 0);
        host.ctx.restore();
        host.pc.refresh();
      }

      //  base — 원본 부위(자동 손목 제외: 부모 폴리곤이 이미 지운다)만 지운다.
      var bc = scene.textures.createCanvas('rig:' + key + ':base', W, H);
      var ctx = bc.getContext();
      ctx.drawImage(src, 0, 0);
      for (var j = 0; j < parts.length; j++) {
        var q = parts[j];
        if (q.parent) continue;
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        pathPoly(ctx, q.poly);
        ctx.fill();
        ctx.restore();
        //  뿌리 복원 — 디스크 가장자리를 방사형 페이드로 깎는다. 경계가 또렷하면
        //  부위가 크게 돌 때 정지 사본이 '두 번째 머리'로 보인다(용 머리 실측).
        var tmp = document.createElement('canvas');
        tmp.width = W; tmp.height = H;
        var tctx = tmp.getContext('2d');
        tctx.save();
        tctx.beginPath();
        tctx.arc(q.joint[0], q.joint[1], q.eraseR, 0, Math.PI * 2);
        tctx.clip();
        pathPoly(tctx, q.poly);
        tctx.clip();
        tctx.drawImage(src, 0, 0);
        tctx.restore();
        var grad = tctx.createRadialGradient(q.joint[0], q.joint[1], q.eraseR * 0.55,
                                             q.joint[0], q.joint[1], q.eraseR);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        tctx.save();
        tctx.globalCompositeOperation = 'destination-in';
        tctx.fillStyle = grad;
        tctx.fillRect(0, 0, W, H);
        tctx.restore();
        ctx.drawImage(tmp, 0, 0);
      }
      bc.refresh();

      //  filler — 부위 픽셀의 정지 사본을 몸 근처에만 남겨 모든 층 아래에 깐다.
      //  마스크 = base 실루엣을 원형으로 흩뿌린 팽창(반경 ~34px).
      var mask = document.createElement('canvas');
      mask.width = W; mask.height = H;
      var mctx = mask.getContext('2d');
      for (var r = 10; r <= 34; r += 12) {
        for (var aStep = 0; aStep < 8; aStep++) {
          var ang = aStep * Math.PI / 4;
          mctx.drawImage(bc.canvas, Math.cos(ang) * r, Math.sin(ang) * r);
        }
      }
      mctx.drawImage(bc.canvas, 0, 0);
      var fc = scene.textures.createCanvas('rig:' + key + ':filler', W, H);
      var fctx = fc.getContext();
      for (var j2 = 0; j2 < parts.length; j2++) {
        if (parts[j2].parent) continue;
        //  ⚠ 크게 도는 앞층 부위(머리·팔)는 필러에서 뺀다 — 정지 사본이 회전한
        //  부위 뒤로 비쳐 **잔상**이 된다(태초의 용 머리 실측). 이 부위들의 몸 쪽
        //  뿌리는 eraseR 디스크가 base 에 남겨 두므로 구멍도 안 생긴다.
        if (parts[j2].anim === 'head' || parts[j2].anim === 'arm') continue;
        fctx.save();
        pathPoly(fctx, parts[j2].poly);
        fctx.clip();
        fctx.drawImage(src, 0, 0);
        fctx.restore();
      }
      fctx.save();
      fctx.globalCompositeOperation = 'destination-in';
      fctx.drawImage(mask, 0, 0);
      fctx.restore();
      fc.refresh();

      this._baked[key] = true;
      return true;
    },

    //  스타일 배수 — 공격 타입이 어느 부위를 크게 쓰는가 (2026-08-23 4차: 전부 증폭 +
    //  body* 신설 — 몸통 전체가 접지점 둘레로 젖혔다 꽂힌다. 부위 회전과 달리 모든
    //  층이 함께 돌아 **틈이 구조적으로 안 생기는** 가장 싼 큰 모션이다).
    //  crouch(5차): 웅크림 동안 몸이 내려앉는(+) / 부풀어 오르는(−) 세로 이동 비율.
    //  내리찍기는 깊게 웅크리고, 소환·포효는 가슴을 편다 — 스킬의 '자세'가 갈린다.
    _STYLE: {
      breath: { headWind: 0.24, headStrike: 0.34, armWind: 0.10, armStrike: 0.16, wingThreat: 1.3, fingerWind: 0.08, bodyWind: 0.030, bodyStrike: 0.048, crouch: 0.008 },
      slam:   { headWind: 0.14, headStrike: 0.22, armWind: 0.22, armStrike: 0.34, wingThreat: 1.1, fingerWind: 0.16, bodyWind: 0.055, bodyStrike: 0.085, crouch: 0.024 },
      spread: { headWind: 0.20, headStrike: 0.30, armWind: 0.10, armStrike: 0.16, wingThreat: 2.4, fingerWind: 0.08, bodyWind: 0.026, bodyStrike: 0.040, crouch: -0.012 }
    },
    _styleOf: function (atk) {
      return this._STYLE[atk.style] ||
        { headWind: 0.18, headStrike: 0.26, armWind: 0.08, armStrike: 0.13, wingThreat: 1.0, fingerWind: 0.06, bodyWind: 0.024, bodyStrike: 0.038, crouch: 0.010 };
    },

    _animRot: function (p, t, atk) {
      var s = Math.sin(t * p.speed + p.phase);
      var st = this._styleOf(atk);
      var gait = atk.moving || 0;
      //  5차 — 자연스러움의 재료 셋(bossbank._atkOf 가 만든다):
      //  windE(빠르게 감고 유지) · tremble(감긴 뒤 떨림) · spring(발사 오버슈트 진동).
      var wE = atk.windE !== undefined ? atk.windE : atk.wind;
      var sp = atk.spring !== undefined ? atk.spring : atk.strike;
      var tr = atk.tremble || 0;
      if (p.anim === 'wing' || p.anim === 'wingtip') {
        //  걸을 때 날개가 걸음 박자로 살짝 퍼덕인다 — 몸이 무거워 보이는 비결.
        var boost = 1 + atk.threat * st.wingThreat;
        return s * p.amp * boost + Math.sin(atk.walk + p.phase) * 0.030 * gait;
      }
      if (p.anim === 'tail') {
        //  꼬리는 걸음의 **반박자 뒤**를 따라온다(관성) + 발사 때 채찍처럼 진동한다.
        return s * p.amp + Math.sin(atk.walk * 0.5 + p.phase + 1.2) * 0.055 * gait
               - sp * 0.05;
      }
      if (p.anim === 'head') {
        //  걸음마다 고개가 까딱인다 — "사진이 미끄러진다"를 깨는 가장 큰 신호.
        return s * p.amp - wE * st.headWind + sp * st.headStrike + tr
               + Math.sin(atk.walk + 0.9) * 0.024 * gait;
      }
      if (p.anim === 'arm') {
        return s * p.amp - wE * st.armWind + sp * st.armStrike + tr * 0.7
               + Math.sin(atk.walk + 3.14) * 0.045 * gait;
      }
      if (p.anim === 'finger') return s * p.amp + wE * st.fingerWind - sp * 0.05;
      if (p.anim === 'leg') {
        //  걷기 — 비대칭 걸음(5차): 2차 고조파를 섞어 스윙은 빠르고 디딤은 느리다.
        //  사인 하나면 다리가 '진자'처럼 보인다 — 생물의 다리는 앞으로 차고 천천히 민다.
        var wph = atk.walk + p.phase;
        var sw = Math.sin(wph) + 0.35 * Math.sin(wph * 2);
        return sw * p.amp * 1.6 * gait + sp * 0.02;
      }
      if (p.anim === 'jaw') {
        //  ── 입 여닫기 (5.5차 — 태현님: "이동 중·특히 스킬 쓸 때, 매우 자연스럽게") ──
        //  값 = '벌림 각'(원본 그림 기준 0). 걷는 중엔 느린 헐떡임, 브레스는 모으며
        //  크게 벌리고 뿜는 동안 유지, 그 외 스킬은 발사 순간 포효로 벌어졌다
        //  스프링으로 다물린다. 떨림(tremble)이 턱에도 얹혀 "곧 문다"가 보인다.
        var pant = (0.5 + 0.5 * Math.sin(atk.walk * 0.55 + 1.0)) * 0.06 * gait;
        var open;
        if (atk.style === 'breath') open = wE * 0.26 + atk.strike * 0.15;
        else open = wE * 0.10 + Math.max(0, sp) * 0.18;
        open += Math.max(0, tr) * 0.6 + pant;
        //  원본이 벌린 그림(용)은 restClose 만큼 평소 다물어 둔다. 상한: 원본+0.10.
        var rest = p.restClose || 0;
        var cap = rest + (rest > 0 ? 0.10 : 0.20);
        if (open > cap) open = cap;
        return open - rest;
      }
      if (p.anim === 'none') return 0;   // 입속 등 고정 자식 층
      return s * p.amp;   // sway
    },

    draw: function (scene, key, texKey, geom, atk) {
      if (!this.bake(scene, key, texKey)) return false;
      var t = scene.time.now / 1000;
      var W = scene.textures.get(texKey).getSourceImage().width;
      var H = scene.textures.get(texKey).getSourceImage().height;
      //  ⚠ `bake` 와 **같은 크기**로 풀어야 한다 — 다른 크기로 풀면 구운 층과 관절
      //    좌표가 어긋난다(캐시 키가 크기를 포함하는 이유).
      var parts = partsOf(key, W, H);
      if (!parts) return false;

      //  걸음 바운스 — 다리 위상과 같은 시계(atk.walk)를 쓰므로 발과 몸이 맞물린다.
      var gait = atk.moving || 0;
      var stBody = this._styleOf(atk);
      var wEb = atk.windE !== undefined ? atk.windE : atk.wind;
      var spb = atk.spring !== undefined ? atk.spring : atk.strike;
      //  crouch — 스킬 자세(5차): 내리찍기는 웅크리고(+), 소환·포효는 편다(−).
      var bob = Math.sin(t * 1.6) * geom.h * 0.006 +
                wEb * geom.h * stBody.crouch +
                atk.strike * geom.h * 0.02 +
                Math.abs(Math.sin(atk.walk)) * geom.h * 0.013 * gait;
      var lunge = (spb * 0.045 - wEb * 0.02) * geom.w * (geom.flip ? -1 : 1);
      //  몸통 전체 회전 — 전진 기울기(걸음) + 스킬 젖힘(windE)/발사 스프링(spring).
      //  접지점 둘레로 모든 층이 함께 돌아 부위 사이에 틈이 생길 수 없다.
      var bodyRot = (gait * 0.045 - wEb * stBody.bodyWind +
                     spb * stBody.bodyStrike) * (geom.flip ? -1 : 1);
      var ax = geom.sx + lunge, ay = geom.sy + bob;
      var baseLeft = geom.sx - (geom.flip ? 1 - geom.px : geom.px) * geom.w + lunge;
      var baseTop = geom.sy - geom.py * geom.h + bob;
      var intro = atk.intro === undefined ? 1 : atk.intro;

      //  그리는 순서: filler(맨 아래) → behind 부위(부모 먼저) → base → 앞 부위
      var order = [{ name: 'filler' }];
      for (var i = 0; i < parts.length; i++) if (parts[i].behind) order.push(parts[i]);
      order.push(null);
      for (var j = 0; j < parts.length; j++) if (!parts[j].behind) order.push(parts[j]);

      var rotMap = {}, posMap = {};
      //  부위 순차 기상 — 원본 부위 수 기준으로 인덱스를 매긴다.
      var wakeIdx = 0, nOrig = 0;
      for (var c = 0; c < parts.length; c++) if (!parts[c].parent) nOrig++;

      for (var k2 = 0; k2 < order.length; k2++) {
        var p = order[k2];
        var isFiller = p && p.name === 'filler';
        var id = key + ':' + (p ? p.name : 'base');
        var img = this._img[id];
        var tkey = 'rig:' + key + ':' + (p ? p.name : 'base');
        if (!img || !img.scene || img.scene !== scene) {
          if (img && img.destroy) { try { img.destroy(); } catch (e) {} }
          img = scene.add.image(0, 0, tkey);
          this._img[id] = img;
        }
        //  전장 레이어 탑승 — 줌(인트로·휠)이 보스만 빼놓고 확대하지 않게(bossbank 참조).
        //  생성이 그리기 순서(filler→behind→base→front)라 컨테이너 add 순서 = 층이 된다.
        if (scene.worldLayer && img.parentContainer !== scene.worldLayer)
          scene.worldLayer.add(img);
        img.setVisible(true);
        img._bbStamp = scene.game.loop.frame;
        var ox, oy, rot = 0;
        if (p && !isFiller) {
          ox = p.joint[0] / W; oy = p.joint[1] / H;
          //  기상 게이트: 자기 차례가 오기 전엔 안 움직인다(0), 차례가 오면 0→1.
          var wk = 1;
          if (intro < 1 && !p.parent) {
            wk = Math.max(0, Math.min(1, intro * (nOrig + 1) - wakeIdx));
            wakeIdx++;
          } else if (intro < 1) {
            wk = Math.max(0, Math.min(1, intro * (nOrig + 1) - nOrig));
          }
          rot = this._animRot(p, t, atk) * wk * (geom.flip ? -1 : 1);
          if (geom.flip) ox = 1 - ox;
        } else {
          ox = geom.flip ? 1 - geom.px : geom.px; oy = geom.py;
        }
        img.setOrigin(ox, oy);
        img.setDisplaySize(geom.w, geom.h);
        var px0 = baseLeft + ox * geom.w, py0 = baseTop + oy * geom.h;
        //  스윙 중인 다리는 살짝 들린다(5차) — 회전만으로는 발끝이 땅에 끌린다.
        //  들려서 빈 자리는 filler(정지 사본)가 밑에서 받친다.
        if (p && p.anim === 'leg') {
          py0 -= Math.max(0, Math.sin(atk.walk + p.phase + 1.35)) *
                 geom.h * 0.010 * (atk.moving || 0);
        }
        //  parent 체인 — 부모 회전을 물려받고, 관절 위치도 부모 둘레를 돈다.
        if (p && p.parent && rotMap[p.parent] !== undefined) {
          var pr = rotMap[p.parent], pp = posMap[p.parent];
          var dx = px0 - pp.x, dy = py0 - pp.y;
          var cs = Math.cos(pr), sn = Math.sin(pr);
          px0 = pp.x + dx * cs - dy * sn;
          py0 = pp.y + dx * sn + dy * cs;
          rot += pr;
        }
        if (p && !isFiller) { rotMap[p.name] = rot; posMap[p.name] = { x: px0, y: py0 }; }
        //  몸통 전체 회전은 **가장 바깥 변환**이다 — 부모 체인 계산(rotMap/posMap)은
        //  회전 전 좌표로 하고, 화면에 놓을 때만 접지점(ax,ay) 둘레로 함께 돌린다.
        var fx0 = px0, fy0 = py0, frot = rot;
        if (bodyRot) {
          var bdx = px0 - ax, bdy = py0 - ay;
          var bcs = Math.cos(bodyRot), bsn = Math.sin(bodyRot);
          fx0 = ax + bdx * bcs - bdy * bsn;
          fy0 = ay + bdx * bsn + bdy * bcs;
          frot = rot + bodyRot;
        }
        img.setPosition(fx0, fy0);
        img.setRotation(frot);
        img.setFlipX(!!geom.flip);
        img.setAlpha(geom.alpha);
        img.setDepth(geom.depth + (isFiller ? 0.47 :
          p ? (p.behind ? (p.parent ? 0.495 : 0.49) : (p.parent ? 0.515 : 0.51)) : 0.5));
      }
      return true;
    },

    reset: function () {
      for (var k in this._img) {
        var im = this._img[k];
        if (im && im.destroy) { try { im.destroy(); } catch (e) {} }
      }
      this._img = {};
    }
  };
  //  `RIGS` 는 **읽는 순간** 푼다 — 파일 로드 순서(bossbank 가 먼저여야 한다)에
  //  기대지 않기 위해서다. 값은 옛 모양 그대로(픽셀 좌표)라 부르는 쪽은 안 바뀐다.
  Object.defineProperty(R, 'RIGS', { get: rigsView, enumerable: true });
  return R;
})();
