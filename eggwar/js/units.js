window.GAME = window.GAME || {};

// 세계관: Egg War — 계란 캐릭터들의 원시 부족 전쟁. 고증보다 패러디, 12세 이용가 톤.
// 몸통은 전부 달걀이라 **종류 구분은 든 무기와 방어구(실루엣)가 전담한다.**
// art 값은 js/ui.js 의 아트 시스템 키다 (색이 아니라 형태로 구분하기 위한 것).
//
// attack: melee / projectile / aoe = 논타겟(회피 가능), targeted = 자동명중(회피 불가),
//         none = 공격하지 않는 지원 유닛
// armor: 비율 경감 — 100/(100+armor) 만큼만 피해가 들어간다.
//   정액 차감으로 하면 방어력 높은 대상에게 약한 공격 다수(=물량)가 무력화되어
//   '물량' 이라는 전략 축 자체가 죽는다. 그래서 비율 방식을 쓴다.
// chase/aggro: 배치를 깨고 쫓아나갈 수 있는 거리와 반응 범위. chase 0 이면 고정이다.
// spacing: **같은 진영 원거리끼리 유지하는 최소 간격**(거리 스탯 — Combat.DIST_KEYS 에 등록됨).
//   근접에는 넣지 않는다. 근접은 뭉쳐서 벽이 되는 게 일이고, 흩어지면 벽에 구멍이 난다.
//   원거리는 반대로 뭉치면 광역 한 방에 몰살당한다. 값은 radius 기반(약 3.4배)으로 잡았다 —
//   겹침 한계(반지름 합 ≈ 2×radius)보다 확실히 크되, 진형이 흩어질 만큼 크지는 않게.
//   고정물(쇠뇌 진지·둥지 포탑)에는 넣지 않는다. 움직일 수 없어 간격을 만들 수 없다.
GAME.UNITS = {
  bayonet: {
    key: 'bayonet', name: '전사', art: 'warrior',
    voice: 'blade', voicePitch: 1.00,
lore: '부족의 앞줄에 서기로 한 알. 뒤에 선 동료가 활을 당길 시간을 대신 벌어 준다.',
    desc: '청동 단검과 나무 방패. 싸고 튼튼한 벽.',
    // 2026-07-31 · **공격력 버프** (사용자 지시 5번). damage 28→38 (dps 35.0→47.5).
    //   전사는 가장 싸고 가장 많이 깔리는 유닛이라 **진형 전체의 화력 밀도를 사실상 이 값이**
    //   정한다. 컨트롤러가 너무 쉽게 뚫는다는 신고에 대한 가장 직접적인 손잡이다.
    //   체력·방어는 안 올린다 — 더 단단해지면 '오래 걸리는 판'이 되지 '위험한 판'이 안 된다.
    cost: 10, pop: 1, hp: 240, armor: 30, speed: 135, range: 52, damage: 35, cooldown: 800,
    attack: 'melee', coneDeg: 90, radius: 13, shape: 'square', weapon: 'bayonet',
    chase: 270, aggro: 210,
    // 달려들기 — 가장 흔한 유닛이라 **압박의 밀도를 정하는 건 사실상 이 값이다.**
    // 속도 135 로는 사냥꾼(178)을 못 잡아 그냥 뒤를 따라다니는 배경이었다.
    // 쿨 9초로 길게 잡되 초기 쿨이 유닛마다 흩어지므로(runAbility) 여러 기가 있으면
    // 번갈아 들어온다 — "쉴 새 없이 뭔가 온다"는 밀도를 물량이 아니라 시차로 만든다.
    // 피해는 작게(22). 이 능력의 일은 죽이는 게 아니라 **가만히 못 있게 하는 것**이다.
    // `motif` 는 **아트 전용 키**다(js/skillfx.js 의 MOTIF_MAT 팔레트를 고른다).
    // 밸런스에는 한 톨도 안 들어간다 — heroes.js 의 스킬 60종이 이미 같은 키를 쓰고 있고,
    // 유닛 능력 9종만 빠져 있어서 **아홉 가지가 전부 같은 진흙색으로 터지고 있었다.**
    ability: { type: 'charge', motif: 'blade', cooldown: 6600, telegraph: 450,
               minRange: 110, maxRange: 210, dist: 210,
               damage: 54, radius: 36, knockback: 16 }
  },

  rifleman: {
    key: 'rifleman', name: '궁수', art: 'archer',
    voice: 'bone', voicePitch: 1.05,
lore: '숲에서 새알을 노리던 사냥꾼. 화살은 곧게 날아가니 길목을 미리 잡아야 맞는다.',
    desc: '단궁. 논타겟 직선 사격이라 보고 피할 수 있다.',
    cost: 20, pop: 2, hp: 187, armor: 10, speed: 115, range: 330, damage: 51, cooldown: 1300,
    attack: 'projectile', projectileSpeed: 240, projectileRadius: 6,
    radius: 11, shape: 'triangle', weapon: 'rifle',
    chase: 150, aggro: 360, spacing: 38,
    // 정조준 — **멀리 서 있는 것을 벌하는 유일한 수단.**
    // 사용자 신고 1번("궁수가 너무 유리해")의 구조적 원인은 사거리 340 짜리 영웅이
    // 아무 대가 없이 거리를 유지할 수 있다는 것이었다(반응요구 63% vs 근접 90%).
    // 돌진은 원거리 영웅에게 안 통한다 — 붙기 전에 또 물러나면 그만이다.
    // 그래서 **거리를 유지해도 닿는 것**을 하나 만든다: 발밑에 그림자가 지고,
    // 그 자리에 계속 서 있으면 맞는다. 피하는 법은 하나뿐 — 움직이는 것.
    ability: { type: 'barrage', motif: 'feather', cooldown: 7200, telegraph: 640,
               minRange: 150, maxRange: 900,
               damage: 104, radius: 72, repeat: 1,
               // 예측 사격 계수 — 진행 방향으로 미리 쏜다(combat.js 주석 참조)
               aimLead: 0.75 }
  },

  grenadier: {
    key: 'grenadier', name: '투석꾼', art: 'slinger',
    voice: 'stone', voicePitch: 1.10,
lore: '강가의 둥근 돌만 골라 담는 무릿매꾼. 겨눈 자리에 그림자가 지고, 못 피한 것만 부순다.',
    desc: '무릿매로 돌을 날린다. 예고 후 터지는 광역 — 구역을 봉쇄한다.',
    cost: 20, pop: 2, hp: 96, armor: 5, speed: 95, range: 300, damage: 51, cooldown: 2500,
    attack: 'aoe', aoeRadius: 62, telegraph: 900,
    radius: 12, shape: 'diamond', weapon: 'launcher',
    chase: 130, aggro: 330, spacing: 41,
    // 2026-07-31 · 스킬 신설. 정체성(구역 봉쇄)을 그대로 키운다 —
    // 한 발이 아니라 **세 발을 흩어 떨어뜨려** 서 있을 자리를 지운다.
    // 피해는 평타(69)보다 낮게 잡는다. 이 스킬의 일은 죽이는 게 아니라 **쫓아내는 것**이다.
    ability: { type: 'barrage', motif: 'rock', cooldown: 7600, telegraph: 700,
               minRange: 120, maxRange: 900,
               damage: 92, radius: 66, repeat: 3, spread: 190, interval: 380,
               // 예측 사격 계수 — 진행 방향으로 미리 쏜다(combat.js 주석 참조)
               aimLead: 0.55 }
  },

  sniper: {
    key: 'sniper', name: '투창병', art: 'spearman',
    voice: 'bone', voicePitch: 0.92,
lore: '한 번 던지면 반드시 박히는 미늘 작살. 대신 다시 던질 때까지 오래 숨을 고른다.',
    desc: '미늘 작살. 던지면 반드시 맞는다. 비싼 대신 회피 불가.',
    //  damage 75 → 38 (2026-08-23 태현님: "투창병 데미지 너무 쎄, 2배 낮춰줘" —
    //  자동명중이라 PACE ×1.5 와 겹치면 회피 불가 피해가 판을 지배했다)
    cost: 40, pop: 4, hp: 100, armor: 5, speed: 90, range: 420, damage: 38, cooldown: 3000,
    attack: 'targeted', bulletSpeed: 760,
    radius: 11, shape: 'hex', weapon: 'sniperRifle',
    chase: 110, aggro: 440, spacing: 38,
    // 2026-07-31 · 스킬 신설. 이미 자동명중이라 '맞추는 것'을 더 줘도 의미가 없다 →
    // **예고가 보이는 큰 한 방**을 준다. 피할 수 있게 만들어 자동명중과 결이 달라진다.
    ability: { type: 'barrage', motif: 'bone', cooldown: 9000, telegraph: 900,
               minRange: 160, maxRange: 900,
               damage: 188, radius: 82, repeat: 1,
               // 예측 사격 계수 — 진행 방향으로 미리 쏜다(combat.js 주석 참조)
               aimLead: 0.7 }
  },

  // ── 지원 계열 ──────────────────────────────────────────────
  medic: {
    key: 'medic', name: '약초꾼', art: 'herbalist',
    voice: 'leather', voicePitch: 1.06,
lore: '약초를 씹어 상처에 붙이는 손. 스스로는 안 싸우지만 주변의 알들이 잘 안 깨진다.',
    desc: '약초로 주변 아군을 회복시킨다. 같은 연기가 적에게는 상처가 되어 회복을 막는다.',
    cost: 30, pop: 3, hp: 130, armor: 10, speed: 105, range: 0, damage: 0, cooldown: 1000,
    attack: 'none',
    healRadius: 150, healPerTick: 14, healInterval: 1000,
    radius: 11, shape: 'cross', weapon: 'aidkit',
    chase: 140, aggro: 0,
    // 2026-07-31 · 스킬 신설. 공격하지 않는 유닛이라 피해 스킬은 정체성을 깬다 →
    // **주변 아군을 한 번에 크게 회복**시킨다. 진형이 무너지기 직전을 되돌리는 장치라,
    // 컨트롤러에게 '약초꾼을 먼저 끊어야 한다'는 처치 순서를 강제한다.
    // ── 2026-08-02 · **흡혈의 답** (사용자 지시) ────────────────────────────
    //  "흡혈로 인해서 아예 데미지 못 입히는 경우도 있으니 치유 감소 스킬도 필요."
    //  새 유닛을 만들지 않고 **이미 있는 스킬의 반대편**을 쓴다 — 약초꾼의 연기가
    //  아군에게는 약이고 적에게는 독이다. 그래야 아트·팔레트·AI 가중치가 안 늘고,
    //  답이 "약초꾼을 먼저 끊어라"라는 **처치 순서**로 표현된다.
    //  55%/4.5초 — 반으로 깎되 0 으로는 안 만든다. 0 이면 답이 아니라 벽이 되고,
    //  이 게임의 흡혈은 광역 명중 수에 비례해 증폭되므로(표기 25% → 실효 79%)
    //  절반만 깎아도 광역 영웅에게는 체감이 크다.
    ability: { type: 'healBurst', motif: 'sand', cooldown: 14000, telegraph: 500,
               radius: 190, heal: 130,
               enemyHealCut: 0.55, enemyHealCutMs: 4500 }
  },

  shieldman: {
    key: 'shieldman', name: '방패병', art: 'shieldman',
    voice: 'wood', voicePitch: 0.86,
lore: '통나무를 깎아 만든 대방패. 날아오는 것을 대신 받아 뒷줄의 약한 알들을 살린다.',
    desc: '나무 대방패로 아군에게 갈 투사체를 대신 맞는다. 공격력은 낮다.',
    cost: 30, pop: 3, hp: 504, armor: 45, speed: 100, range: 50, damage: 13, cooldown: 1100,
    attack: 'melee', coneDeg: 80,
    //  ── 방패는 정면만 (2026-08-23 태현님) ────────────────────────────────
    //  방어 45는 전방 140° 원호에서 온 피해에만 듣는다. 옆·뒤는 방어 0 에
    //  약점 배수 1.3 — "1대도 안 맞고 3기를 90초 동안 못 잡는" 9층 교착의 답.
    //  shieldWear: 피격마다 방어 -2(영구) — 정면으로만 맞아도 언젠간 뚫린다.
    shieldArc: 140, shieldBackMul: 1.3, shieldWear: 2,
    intercept: 46,          // 이 반경 안을 지나는 적 투사체를 대신 맞는다
    radius: 15, shape: 'shield', weapon: 'riotShield',
    chase: 200, aggro: 240,
    // 방패 돌진 — 사용자 신고("뺑뺑이 돌리다 방패병만 남는다")에 대한 답.
    // 방패병은 유효 체력 609(비보스 최고)에 속도 100 이라, 사거리 340 짜리 영웅에게는
    // **19초짜리 벽**이었다(사냥꾼 유효 피해 16.5 × 쿨 750ms). 체력을 깎으면 존재 이유가
    // 사라지고, 그대로 두면 지루하다. 그래서 **거리를 지우는 수단**을 줬다 —
    // 이제 방패병은 맞아주는 물건이 아니라 '피해야 하는 순간'을 만든다.
    ability: { type: 'charge', motif: 'shield', cooldown: 6400, telegraph: 520,
               minRange: 120, maxRange: 270, dist: 270,
               damage: 66, radius: 44, knockback: 24 }
  },

  sergeant: {
    key: 'sergeant', name: '족장', art: 'chieftain',
    voice: 'bronze', voicePitch: 1.00,
lore: '소뿔 투구를 쓰고 앞장서는 우두머리. 그가 보고 있는 동안 부족이 더 세게 친다.',
    desc: '소뿔 투구를 쓴 우두머리. 주변 아군의 공격력을 올린다. 진형의 심장.',
    cost: 30, pop: 3, hp: 146, armor: 20, speed: 110, range: 240, damage: 18, cooldown: 1500,
    attack: 'projectile', projectileSpeed: 260, projectileRadius: 5,
    buffRadius: 190, buffDamageMul: 1.30,
    radius: 12, shape: 'star', weapon: 'pistol',
    chase: 160, aggro: 300, spacing: 41,
    // 2026-07-31 · 스킬 신설. 상시 버프(1.30)가 정체성이므로 **일시적으로 더 크게** 준다.
    // 포효가 터지면 그 몇 초가 진형의 화력 정점이다 — 그때 붙어 있으면 위험하다는 신호.
    ability: { type: 'warcry', motif: 'rope', cooldown: 15000, telegraph: 600,
               radius: 220, dmgMul: 1.6, ms: 4000 }
  },

  // ── 고정·설치물 ────────────────────────────────────────────
  // 고정 유닛은 움직일 수 없으므로 '맵 끝까지 닿는 사거리'를 갖는다(사각지대 금지 규칙).
  // 논타겟 투사체라 멀수록 날아오는 시간이 길어져 피하기 쉬워진다 —
  // 사거리가 길다고 강해지는 게 아니라 '숨을 곳이 없어지는' 쪽으로 작동한다.
  mgnest: {
    key: 'mgnest', name: '쇠뇌 진지', art: 'ballista',
    voice: 'iron', voicePitch: 0.90,
lore: '통나무로 짜 세운 거치 쇠뇌. 한 발도 못 움직이는 대신 골짜기 끝까지 닿는다.',
    desc: '거치식 연발 쇠뇌. 절대 움직이지 않지만 맵 어디든 닿는다.',
    cost: 50, pop: 5, hp: 333, armor: 25, speed: 0, range: 0, rangeSpan: true, damage: 31, cooldown: 420,
    attack: 'projectile', projectileSpeed: 340, projectileRadius: 5,
    radius: 14, shape: 'bunker', weapon: 'mg',
    chase: 0, aggro: 0,       // 고정
    immobile: true,
    // 2026-07-31 · 스킬 신설. 못 움직이는 대신 **집중 사격**으로 한 구역을 지운다.
    // 고정물이라 컨트롤러가 위치만 바꾸면 피할 수 있다 — 대가가 분명한 스킬이다.
    ability: { type: 'barrage', motif: 'blade', cooldown: 8200, telegraph: 620,
               minRange: 100, maxRange: 900,
               damage: 100, radius: 58, repeat: 4, spread: 150, interval: 300,
               // 예측 사격 계수 — 진행 방향으로 미리 쏜다(combat.js 주석 참조)
               aimLead: 0.6 }
  },

  chemtrooper: {
    key: 'chemtrooper', name: '늪지기', art: 'bogman',
    voice: 'goo', voicePitch: 1.00,
lore: '끈끈한 늪 수액을 단지에 담아 던진다. 맞은 자는 발이 붙어 달아나지 못한다.',
    desc: '끈끈한 수액 단지를 던진다. 맞으면 영웅이 느려진다.',
    // ── 2026-07-31 · **역할 재정의: 뺑뺑이 잡는 유닛** (기여도 실측 근거) ──────
    //   `tools/unit-contribution.js` 로 재니 전 유닛 중 **꼴찌**였다 —
    //   기당 피해 13, 한 번도 못 때린 개체 44%. 이유는 스탯이 아니라 **구조**다:
    //   사거리 300 < 영웅 340, 속도 100 < 영웅 158 → 쏠 수도 붙을 수도 없었다.
    //   숫자를 조금 올려도 여전히 못 닿으니 의미가 없다. **일을 바꾼다.**
    //   range 300→**390** (영웅 340 을 넘긴다) · 둔화 0.55→**0.45**, 2200→**3000ms**.
    //   이제 늪지기는 '거리를 유지하는 것' 자체를 벌준다 — 늪에 걸리면 느려져
    //   전사(135)·방패병 돌진에게 따라잡힌다. 화력(21)은 그대로 — 죽이는 유닛이 아니다.
    //   대신 비용 30→38: 뺑뺑이의 유일한 해답이 싸면 진형이 늪지기만 깔게 된다.
    cost: 40, pop: 4, hp: 137, armor: 10, speed: 100, range: 390, damage: 20, cooldown: 2200,
    attack: 'projectile', projectileSpeed: 210, projectileRadius: 9,
    slowMul: 0.45, slowMs: 3000,
    radius: 12, shape: 'diamond', weapon: 'launcher',
    chase: 140, aggro: 320, spacing: 41,
    // 2026-07-31 · 스킬 신설. 둔화가 정체성이므로 **넓게 한 번에** 건다.
    // 카이팅(거리를 벌리는 답)을 직접 벌주는 유일한 전략 유닛 스킬이다.
    ability: { type: 'barrage', motif: 'bog', cooldown: 8600, telegraph: 760,
               minRange: 120, maxRange: 900,
               damage: 62, radius: 110, repeat: 1, slowMul: 0.5, slowMs: 2600,
               // 예측 사격 계수 — 진행 방향으로 미리 쏜다(combat.js 주석 참조)
               aimLead: 0.85 }
  },

  mine: {
    key: 'mine', name: '가시덫', art: 'snaretrap',
    voice: 'wood', voicePitch: 1.22,
lore: '마른 풀로 덮어둔 뼈 가시 함정. 밟기 전까지는 거기 있는 줄 아무도 모른다.',
    desc: '보이지 않는다. 밟으면 잠깐 뒤 크게 터진다 — 걸어서는 못 벗어난다.',
    cost: 30, pop: 3, hp: 34, armor: 0, speed: 0, range: 0, damage: 0, cooldown: 999999,
    attack: 'none',
    // ── 2026-08-01 · **보이지 않고, 밟으면 예고 뒤에 터진다** (사용자 지시) ───────
    //  "지뢰는 상대방 눈에 안 보이게 하고, 대신 밟으면 피할 수 있는 범위와 시간을
    //   약간만 주고 터트리게 해줘. 피하는 건 최소 이동 스킬을 써야 피할 수 있을 정도."
    //
    //  예전엔 밟는 즉시 피해였다 — 피할 여지가 0 이라 '함정'이 아니라 '지뢰세'였고,
    //  게다가 발밑 점선 링으로 **위치가 다 보여서** 애초에 안 밟으면 그만이었다.
    //  둘 다 뒤집는다: 위치는 숨기고, 밟은 뒤에 짧은 도망 기회를 준다.
    //
    //  ⚠ 시간·범위는 "걸어서는 못 벗어나고 이동 스킬이면 벗어난다"에서 역산했다.
    //    밟는 지점은 중심에서 triggerRadius(52), 안전선은 blastRadius(150) →
    //    걸어서 벗어나려면 98px 를 가야 하고 영웅 속도 142~158 기준 **0.62~0.69초**가
    //    걸린다. 도화선을 0.45초로 두면 걸음으로는 못 빠지고, 돌진류(175~340px)는
    //    한 번에 벗어난다. 세 거리값은 전부 `DIST_KEYS` 라 프로필 배율이 같이 걸려
    //    이 비율은 PC·폰·세로에서 동일하다.
    isMine: true, triggerRadius: 52, pctMaxHp: 0.30, blastRadius: 150,
    fuseMs: 450,
    radius: 9, shape: 'mine', weapon: null,
    chase: 0, aggro: 0, immobile: true,
    maxPerFormation: 1,
    // ⚠ **AI 진형에서는 뺀다** (2026-07-31, 기여도 실측). 뺑뺑이 영웅은 함정을 밟을
    //   일이 없어 못때림 **100%** · 이동 0 이었다 — 비용 35 를 그냥 버리는 칸이었다.
    //   플레이어 배치(대전·수성의 탑)에서는 그대로 쓸 수 있다. 사람은 상대가 지나갈
    //   길을 읽고 놓을 수 있지만, AI 는 그 판단을 못 한다는 것이 데이터의 결론이다.
    aiExclude: true
  }
};

// ── 보스 (통곡의 탑 10층마다) ────────────────────────────────────────────
// 플레이어가 배치할 수 없고 AI 도 뽑지 않는다 — UNIT_ORDER 에 넣지 않는 이유다.
// 새 메커니즘을 만들지 않고 기존 공격 타입만 크게 굴린다(위험을 늘리지 않으려고).
// 체급으로 존재감을 주되 **회피 가능한 논타겟**이라 실력으로 넘을 수 있어야 한다.
GAME.BOSS_UNITS = {
  // ── 40층~ · **계란이 아닌 것들** (2026-08-02 사용자 지시) ────────────────────
  //  "정말 강력해 보이는 몬스터 … 올라갈수록 세계관과 연결된 강한 몹 … 최종 보스는
  //   정말 큰 용 … 50, 100 정도엔 용의 부하나 용의 몸 일부하고 싸우면서 그 강함의
  //   크기를 미리 느꼈으면."
  //
  //  세계관 층위: 계란 부족의 전쟁 **위에 더 오래된 것**이 있다.
  //    40층  재 파수병 — 계란 부족의 마지막. 여기서 '용의 재'가 처음 나온다
  //    50층  잿날개    — 용의 부하. 용이 실재한다는 첫 증거
  //    70/90 서리·폭풍 권속
  //    100층 용의 발톱 — **몸의 일부**. 나머지는 화면 밖이라는 게 요점이다
  //    150층~ 용 본체
  //  ⚠ 새 전투 메커니즘을 만들지 않는다 — 기존 `charge`/`barrage` 만 크게 굴린다.
  //    새 타입을 넣으면 combat.js 전체가 회귀 위험에 들어간다(이 폴더의 오랜 규율).
  //  ⚠ 아트는 `beast:종류:결` 문자열이다(js/bossart.js). eggart 의 ART 표는
  //    계란 전용이라 건드리지 않는다.
  bossAshSentry: {
    key: 'bossAshSentry', name: '재 파수병', art: 'beast:sentry:ash', isBoss: true,
    lore: '탑 위에서 내려온 재를 뒤집어쓴 채 굳어 버린 파수병. 뿔이 돋기 시작했다.',
    desc: '재를 뒤집어쓴 파수병. 재가 쌓인 자리를 넓게 짓밟는다.',
    cost: 0, hp: 2310, armor: 30, speed: 92, range: 420, damage: 35, cooldown: 2500,
    guard: { every: 12500, warn: 900, ms: 3800, cut: 0.15, reflect: 0.50 },    //  ⚠ 2026-09-10 태현님: "타겟스킬은 평타로 간주하여 공격모션을 쓰고 기본
    //    원거리로 때릴 수 있게" → `targeted`(자동명중 원거리, 저격수와 같은 방식).
    //    예전 `melee`(사거리 104~150) 로는 영웅이 안 붙으면 보스가 아무것도
    //    못 했다. 회피 불가인 대신 **주기가 2.5초로 느리다**(이 게임의 스킬
    //    경제 그대로: 타겟은 비싸고 소수, 논타겟은 싸고 회피 가능).

    attack: 'targeted', coneDeg: 120,
    radius: 29, shape: 'star', weapon: 'riotShield',
    chase: 460, aggro: 460,
    //  궁극 「잿더미 붕괴」(2026-08-23 태현님: "맵 과반에 빨간 원, 피하는 플레이") —
    //  전장 절반을 덮는 거대 원 하나. fuse 2.6초 동안 걸어 나가면 피해진다.
    //  ── 궁극기 (2026-09-10 태현님) ─────────────────────────────────────────
    //  "별도 궁극기가 있어야하고 궁극기는 10초에 1번정도 써야하고 논타겟인데
    //   전장 절반가까이에 해당하면서도 피할곳은 있어야해"
    //  ⚠ **도넛**이라 «피할 곳»이 구조로 보장된다 — 가운데(inner)가 안전지대다.
    //    전장은 1300x608 이라 바깥 430(지름 860)이면 폭의 66%, 높이보다 크다.
    //  ⚠ 예고 1.65초 — 영웅 속도 158(가장 느린 축)이면 261px 를 움직인다.
    //    바깥 430에서 안쪽 205까지는 225px 라 **여유 36px** 로 들어간다.
    //    처음엔 1.5초/190 으로 뒀다가 감사가 «이동 237 < 띠 240» 으로 잡았다 —
    //    3px 차이로 «못 피하는 한 방»이었다. 산수로 물었기에 잡혔다.
    //    이 숫자를 만질 때는 그 관계를 같이 볼 것 — 안 그러면 못 피하는 한 방이 된다.
    //  ⚠ `ultimate` 는 **자기 타이머**로 돈다(js/combat.js) — 일반 능력의 5초
    //    주기를 밀지 않는다. 없는 유닛은 아무 일도 안 일어난다(opt-in).
    ultimate: { type: 'donut', motif: 'ash', cooldown: 10000, telegraph: 1650,
                minRange: 0, maxRange: 4000, radius: 430, inner: 205,
                //  평타의 5배 — 큰 한 방이되 «피하면 안 맞는» 것이라 세도 된다.
                damage: 175, knockback: 30 },
    abilities: [
      { type: 'charge', cooldown: 5000, telegraph: 560,
        minRange: 150, maxRange: 500, dist: 500,
        damage: 140, radius: 70, knockback: 58 },
      //  ⚠ 잉걸불 — 예고 자리에 불을 남긴다. 회피 계약은 그대로다(보고 비키면 안 맞는다).
      //    대신 **비킨 그 자리를 몇 초간 못 쓴다** — 피하는 것과 자리를 잃는 것은 다르다.
      { type: 'ember', motif: 'ember', cooldown: 5000, telegraph: 900,
        minRange: 0, maxRange: 4000,
        radius: 150, ms: 5200, dps: 95, maxZones: 3 }
    ]
  },

  bossDrakeAsh: {
    key: 'bossDrakeAsh', name: '잿날개', art: 'beast:drake:ash', isBoss: true,
    lore: '용이 거느린 것 중 가장 작은 것. 그런데도 부족 하나를 하룻밤에 지웠다.',
    desc: '용의 부하. 낮게 날아와 덮치고, 재를 흩뿌린다.',
    cost: 0, hp: 2310, armor: 30, speed: 118, range: 420, damage: 32, cooldown: 2500,
    guard: { every: 12000, warn:  900, ms: 4000, cut: 0.15, reflect: 0.50 },    //  ⚠ 2026-09-10 태현님: "타겟스킬은 평타로 간주하여 공격모션을 쓰고 기본
    //    원거리로 때릴 수 있게" → `targeted`(자동명중 원거리, 저격수와 같은 방식).
    //    예전 `melee`(사거리 104~150) 로는 영웅이 안 붙으면 보스가 아무것도
    //    못 했다. 회피 불가인 대신 **주기가 2.5초로 느리다**(이 게임의 스킬
    //    경제 그대로: 타겟은 비싸고 소수, 논타겟은 싸고 회피 가능).

    attack: 'targeted', coneDeg: 110,
    radius: 30, shape: 'star', weapon: 'rifle',
    chase: 560, aggro: 560,
    // 급강하 — 가장 빠른 놈이라 거리를 더 멀리 지운다. 예고는 짧지만 사거리가 길다.
    //  궁극 「재구름 폭격」 — 중형 원 5개가 시차로 쏟아진다.
    //  ── 궁극기 (2026-09-10 태현님) ─────────────────────────────────────────
    //  "별도 궁극기가 있어야하고 궁극기는 10초에 1번정도 써야하고 논타겟인데
    //   전장 절반가까이에 해당하면서도 피할곳은 있어야해"
    //  ⚠ **도넛**이라 «피할 곳»이 구조로 보장된다 — 가운데(inner)가 안전지대다.
    //    전장은 1300x608 이라 바깥 430(지름 860)이면 폭의 66%, 높이보다 크다.
    //  ⚠ 예고 1.65초 — 영웅 속도 158(가장 느린 축)이면 261px 를 움직인다.
    //    바깥 430에서 안쪽 205까지는 225px 라 **여유 36px** 로 들어간다.
    //    처음엔 1.5초/190 으로 뒀다가 감사가 «이동 237 < 띠 240» 으로 잡았다 —
    //    3px 차이로 «못 피하는 한 방»이었다. 산수로 물었기에 잡혔다.
    //    이 숫자를 만질 때는 그 관계를 같이 볼 것 — 안 그러면 못 피하는 한 방이 된다.
    //  ⚠ `ultimate` 는 **자기 타이머**로 돈다(js/combat.js) — 일반 능력의 5초
    //    주기를 밀지 않는다. 없는 유닛은 아무 일도 안 일어난다(opt-in).
    ultimate: { type: 'donut', motif: 'ash', cooldown: 10000, telegraph: 1650,
                minRange: 0, maxRange: 4000, radius: 430, inner: 205,
                //  평타의 5배 — 큰 한 방이되 «피하면 안 맞는» 것이라 세도 된다.
                damage: 160, knockback: 30 },
    abilities: [
      //  ⚠ desc 가 "낮게 날아와 덮치고, **재를 흩뿌린다**" 인데 흩뿌리는 능력이
      //    없었다(돌진+폭격 둘뿐). 재는 스킬 쿨을 늘린다 — 한 번 쓸 때 확실히 쓰게 만든다.
      { type: 'ashcloud', cooldown: 5000, telegraph: 800,
        minRange: 0, maxRange: 4000,
        radius: 300, ms: 5000, cdMul: 1.4 },
      //  ⚠ 용은 **숨을 뿜는다** — 부채꼴이라 뒤로 도망가면 계속 맞는다. **옆으로** 비켜야 한다.
      //    원형 예고만 겪던 사람이 처음으로 "멀어지기"가 안 통하는 판을 만난다.
      { type: 'breath', motif: 'ember', cooldown: 5000, telegraph: 1300,
        minRange: 0, maxRange: 4000,
        damage: 185, coneDeg: 74, dist: 460, knockback: 30 }
    ]
  },

  bossDrakeFrost: {
    key: 'bossDrakeFrost', name: '서리 권속', art: 'beast:drake:frost', isBoss: true,
    lore: '숨을 뱉으면 골짜기가 하얗게 언다. 얼어붙은 것은 다시 움직이지 못한다.',
    desc: '서리를 뿌리는 권속. 넓은 자리를 얼려 발을 묶는다.',
    cost: 0, hp: 2240, armor: 34, speed: 104, range: 420, damage: 35, cooldown: 2500,
    guard: { every: 11800, warn:  900, ms: 4100, cut: 0.15, reflect: 0.52 },    //  ⚠ 2026-09-10 태현님: "타겟스킬은 평타로 간주하여 공격모션을 쓰고 기본
    //    원거리로 때릴 수 있게" → `targeted`(자동명중 원거리, 저격수와 같은 방식).
    //    예전 `melee`(사거리 104~150) 로는 영웅이 안 붙으면 보스가 아무것도
    //    못 했다. 회피 불가인 대신 **주기가 2.5초로 느리다**(이 게임의 스킬
    //    경제 그대로: 타겟은 비싸고 소수, 논타겟은 싸고 회피 가능).

    attack: 'targeted', coneDeg: 120,
    radius: 30, shape: 'star', weapon: 'riotShield',
    chase: 560, aggro: 560,
    //  상시 한기(2026-08-23 광역 디버프) — 곁에 서 있는 동안만 느려진다(0.6초 갱신).
    auraSlowRadius: 250, auraSlowMul: 0.75,
    // 얼림(2026-08-02 사용자 지시: "불 뿜거나 얼음 뿜거나 등 보스몹다운 스킬") —
    // `slowMul`/`slowMs`는 늪지기 스킬이 이미 쓰는 필드라 combat.js 는 한 글자도
    // 안 바뀐다. "얼어붙은 것은 다시 움직이지 못한다"는 lore 그대로 실현된다.
    //  궁극 「눈사태」 — 전장 절반이 어는 거대 원. 맞으면 발이 거의 멎는다.
    //  ── 궁극기 (2026-09-10 태현님) ─────────────────────────────────────────
    //  "별도 궁극기가 있어야하고 궁극기는 10초에 1번정도 써야하고 논타겟인데
    //   전장 절반가까이에 해당하면서도 피할곳은 있어야해"
    //  ⚠ **도넛**이라 «피할 곳»이 구조로 보장된다 — 가운데(inner)가 안전지대다.
    //    전장은 1300x608 이라 바깥 430(지름 860)이면 폭의 66%, 높이보다 크다.
    //  ⚠ 예고 1.65초 — 영웅 속도 158(가장 느린 축)이면 261px 를 움직인다.
    //    바깥 430에서 안쪽 205까지는 225px 라 **여유 36px** 로 들어간다.
    //    처음엔 1.5초/190 으로 뒀다가 감사가 «이동 237 < 띠 240» 으로 잡았다 —
    //    3px 차이로 «못 피하는 한 방»이었다. 산수로 물었기에 잡혔다.
    //    이 숫자를 만질 때는 그 관계를 같이 볼 것 — 안 그러면 못 피하는 한 방이 된다.
    //  ⚠ `ultimate` 는 **자기 타이머**로 돈다(js/combat.js) — 일반 능력의 5초
    //    주기를 밀지 않는다. 없는 유닛은 아무 일도 안 일어난다(opt-in).
    ultimate: { type: 'donut', motif: 'frost', cooldown: 10000, telegraph: 1650,
                minRange: 0, maxRange: 4000, radius: 430, inner: 205,
                //  평타의 5배 — 큰 한 방이되 «피하면 안 맞는» 것이라 세도 된다.
                damage: 175, knockback: 30 },
    abilities: [
      { type: 'barrage', cooldown: 5000, telegraph: 700,
        minRange: 0, maxRange: 4000,
        damage: 110, radius: 130, repeat: 3, interval: 400, spread: 250,
        slowMul: 0.45, slowMs: 2200 },
      //  ⚠ 얼어붙는 숨결 — 기제는 잿가루꾼(ashcloud)과 같다(적 쿨타임을 늘린다).
      //    서리가 **발을 늦추는 것**(위 barrage 의 slowMul)에 더해 **손도 늦춘다**.
      //    타입 이름은 엔진 것이고 화면엔 안 나온다 — 새 타입을 만들면 포즈·감사·
      //    이펙트를 다섯 자리에 또 채워야 한다(v3.20 교훈).
      { type: 'ashcloud', cooldown: 5000, telegraph: 900,
        minRange: 0, maxRange: 4000,
        radius: 320, ms: 5000, cdMul: 1.45 }
    ]
  },

  bossDrakeStorm: {
    key: 'bossDrakeStorm', name: '폭풍 권속', art: 'beast:drake:storm', isBoss: true,
    lore: '날개 한 번에 하늘이 갈린다. 용이 오기 전에 길을 여는 것이 이것의 일이다.',
    desc: '폭풍을 몰고 오는 권속. 하늘에서 연달아 내리꽂는다.',
    cost: 0, hp: 2240, armor: 34, speed: 126, range: 116, damage: 31, cooldown: 1100,
    guard: { every: 11500, warn:  850, ms: 4200, cut: 0.14, reflect: 0.55 },
    attack: 'melee', coneDeg: 115,
    radius: 31, shape: 'star', weapon: 'rifle',
    chase: 620, aggro: 620,
    // 밀어냄(2026-08-02) — `knockback` 은 `js/combat.js`에 새로 추가한 opt-in
    // 필드(barrage 예고가 터질 때 슬로우처럼 얹는다). "폭풍"이라는 이름값을
    // 실제 물리적 결과로 준다 — 다른 barrage 보스는 이 필드가 없어 그대로다.
    //  궁극 「연쇄 낙뢰」 — 작은 원 9개가 빠르게 연달아 떨어진다. 계속 움직여야 산다.
    abilities: [
      //  ⚠ 폭풍인데 **미는 것**이 없었다(폭격 두 번뿐). 돌풍은 자리를 뺏는 기제라
      //    "어디에 설 것인가"를 묻는다 — 폭풍의 왕과 같은 어휘를 권속이 먼저 쓴다.
      //  ⚠ gust 는 `ms · push · radius · dps` 를 읽는다(`power`/`damage` 가 아니다).
      //    처음에 power/damage 로 적었다가 잡았다 — 엔진이 모르는 키를 적으면
      //    **에러 없이 조용히 아무 일도 안 하는** 능력이 된다(이 저장소 상습 사고).
      { type: 'gust', cooldown: 8000, telegraph: 800,
        minRange: 0, maxRange: 4000,
        ms: 1600, push: 165, radius: 0, dps: 30 },
      { type: 'barrage', cooldown: 14000, telegraph: 640,
        minRange: 0, maxRange: 4000,
        damage: 120, radius: 88, repeat: 9, interval: 130, spread: 470, fuse: 1250,
        knockback: 62, rootMs: 350 }
    ]
  },

  // ── 용의 몸 — 50층마다 한 부위씩 (2026-08-02 사용자 지시) ────────────────────
  //  "50 · 100 · 150 · 200 · 250 에서 각각 용의 발, 용의 손, 용의 날개,
  //   용의 반쪽 얼굴 등으로 보여주다가 결국 300에서 실제 용과 싸우길."
  //
  //  다섯 부위는 **같은 한 마리의 다른 부분**이다. 그래서 셋을 지킨다:
  //   ① 전부 `ember` 결 — 색이 같아야 같은 것으로 읽힌다
  //   ② **위로 갈수록 몸의 중심에 가까워진다**(발 → 손 → 날개 → 얼굴 → 상반신)
  //   ③ 부위는 **움직이지 않는다**(날개만 예외로 조금 움직인다) — 몸의 일부가
  //      따라다니면 그게 한 마리라는 착각이 깨진다. 크기와 사거리로 위협한다.
  //  체력은 300층의 본체(30,000)를 향해 계단으로 오른다. 층 성장 배수가 따로
  //  곱해지므로(`Tower.bossModsFor`) 여기 값은 **계단의 모양**만 정한다.
  //  ⚠ 2026-08-02 9차 — **순서가 뒤집혔다**(사용자 지시: "알을 50,100,150에 넣고
  //    발 손 날개를 300전에 넣자. 알이 깨지고 발이 나오는게 맞지"). 맞는 말이다 —
  //    8차까지는 부위(발·손·날개)를 먼저 보여주고 알을 나중에 뒀는데, 그러면
  //    **이미 다 자란 용의 부위를 본 뒤에 알로 되돌아가는** 시간 역행이 된다.
  //    지금은 알 → 균열 → 눈 → 발 → 손 → 날개 → 본체 순이다(부화 과정 그대로).
  //    그래서 체력 계단도 통째로 다시 매겼다 — 층이 바뀌면 계단도 따라가야 한다.
  bossDragonFoot: {
    key: 'bossDragonFoot', name: '용의 발', art: 'beast:foot:ember', isBoss: true,
    lore: '깨진 껍질을 딛고 발 하나가 먼저 나왔다. 발톱 하나가 계란 부족의 키만 하다.',
    desc: '용의 발. 밟히면 진형 한 줄이 사라진다.',
    cost: 0, hp: 2060, armor: 46, speed: 0, range: 200, damage: 42, cooldown: 1500,
    guard: { every: 11500, warn: 850, ms: 4400, cut: 0.12, reflect: 0.60 },
    attack: 'melee', coneDeg: 160,
    radius: 32, shape: 'bunker', weapon: 'riotShield',
    chase: 0, aggro: 0, immobile: true,
    // 밀어냄 — "밟히면 진형 한 줄이 사라진다"를 실제로 날아가게 만든다(knockback,
    // 폭풍 권속과 같은 opt-in 필드).
    //  궁극 「대지진」 — 발이 구르면 전장 절반이 갈라진다.
    abilities: [
      { type: 'barrage', cooldown: 5600, telegraph: 800,
        minRange: 0, maxRange: 4000,
        damage: 124, radius: 165, repeat: 4, interval: 360, spread: 340,
        knockback: 54 },
      //  ⚠ **발**이다 — 땅을 찍는 게 정체성인데 폭격 두 번이 전부였다.
      //    예고 2.3초 × 158px/s = 363px > 반경 230 × 1.5 → 걸어 나가면 피해진다.
      { type: 'quake', cooldown: 12000, telegraph: 2300,
        minRange: 0, maxRange: 4000,
        damage: 235, radius: 230, rootMs: 700 }
    ]
  },

  bossDragonClaw: {
    key: 'bossDragonClaw', name: '용의 손', art: 'beast:claw:ember', isBoss: true,
    lore: '이번엔 손이다. 무엇을 쥐려고 껍질을 밀어내는지는 아무도 모른다.',
    desc: '용의 손. 다섯 손가락이 전장을 통째로 움켜쥔다.',
    cost: 0, hp: 2000, armor: 50, speed: 0, range: 210, damage: 41, cooldown: 1450,
    guard: { every: 11000, warn: 800, ms: 4600, cut: 0.12, reflect: 0.65 },
    attack: 'melee', coneDeg: 170,
    radius: 34, shape: 'bunker', weapon: 'riotShield',
    chase: 0, aggro: 0, immobile: true,
    // 내리찍기(2026-08-02 사용자 지시: "손이 움직이거나 주먹을 내리치는 등의
    // 스킬이 있어야 해") — 팔이 화면 위로 이어지는 연출이라 이동은 안 어울린다,
    // 대신 제자리에서 **자기 반경 전체를 찍어 누른다.** `shockwave`는 이미 있는
    // 능력 타입이라 combat.js 를 한 줄도 안 건드리고, 반경만 melee 사거리(210)보다
    // 훨씬 크게 잡아 "다섯 손가락이 전장을 통째로 움켜쥔다"는 desc 를 실현한다.
    //  궁극 「움켜쥐기」 — desc 그대로, 다섯 손가락이 다섯 자리를 동시에 찍는다.
    abilities: [
      //  ⚠ desc 가 "다섯 손가락이 전장을 통째로 **움켜쥔다**" 인데 움켜쥐는 능력이
      //    없었다(충격파+폭격). 끌어당김이 그 문장의 기제다.
      { type: 'pull', cooldown: 9000, telegraph: 900,
        minRange: 0, maxRange: 4000,
        dist: 480, coneDeg: 360, power: 230, keep: 100, damage: 150 },
      { type: 'barrage', cooldown: 15000, telegraph: 800,
        minRange: 0, maxRange: 4000,
        damage: 180, radius: 135, repeat: 5, interval: 210, spread: 310, fuse: 2000,
        rootMs: 800 }
    ]
  },

  bossDragonWing: {
    key: 'bossDragonWing', name: '용의 날개', art: 'beast:wingpart:ember', isBoss: true,
    lore: '마지막으로 날개가 펴졌다. 하늘이 한 번 어두워졌다 — 구름이 아니었다.',
    desc: '용의 날개. 한 번 접었다 펴면 전장이 뒤집힌다.',
    // 부위 중 유일하게 움직인다 — 날개는 원래 움직이는 것이다. 다만 아주 느리게.
    cost: 0, hp: 1950, armor: 54, speed: 62, range: 230, damage: 40, cooldown: 1400,
    guard: { every: 11000, warn: 800, ms: 4600, cut: 0.12, reflect: 0.65 },
    attack: 'melee', coneDeg: 180,
    radius: 36, shape: 'star', weapon: 'riotShield',
    chase: 420, aggro: 460,
    // 접었다 펴기(2026-08-02) — "한 번 접었다 펴면 전장이 뒤집힌다"는 자기중심
    // 파동(`shockwave`, 넉백 내장)과 정확히 같은 그림이다. 날개는 부위 중
    // 유일하게 움직이는 존재라는 설정과도 맞는다(퍼덕임 = 자기중심). barrage 의
    // 여러 예고 대신 **한 번의 큰 파동**으로 바꿔 다른 barrage 보스와 구분한다.
    //  궁극 「폭풍 날개」 — 날갯짓이 일으킨 돌풍이 일곱 자리를 찢는다.
    abilities: [
      //  ⚠ **날개**다 — 날갯짓이 바람을 만든다. 충격파(자기중심 파동)로는 그게 안 읽힌다.
      { type: 'gust', cooldown: 8500, telegraph: 800,
        minRange: 0, maxRange: 4000,
        ms: 1900, push: 185, radius: 0, dps: 34 },
      { type: 'barrage', cooldown: 14000, telegraph: 700,
        minRange: 0, maxRange: 4000,
        damage: 150, radius: 105, repeat: 7, interval: 190, spread: 500, fuse: 1500,
        knockback: 80 }
    ]
  },

  // ── 용의 알 세 단계 (2026-08-02 8차 신설 → 9차에서 **앞으로** 옮김) ──────────
  //  8차 사용자 지시: "에그워와 맞게 드래곤 알도 보스에 추가해주고, 알이 깨어져서
  //   깨어지는 알(균열 안에서 반짝이는 눈만 보임)도 과정에 추가."
  //  9차 사용자 지시: "알을 50,100,150에 넣고 발 손 날개를 300전에 넣자.
  //   **알이 깨지고 발이 나오는게 맞지.**"
  //
  //  9차 지적이 순서의 오류를 짚었다. 8차는 부위(발·손·날개)를 50~150에 두고
  //  알을 200~250에 뒀는데, 그러면 **다 자란 용의 부위를 본 뒤에 알로 되돌아가는**
  //  시간 역행이 된다. 지금은 부화 과정 그대로다:
  //    50  용의 알     — 멀쩡한 알. 안에서 뭔가 두근거린다
  //    100 금 간 알    — 균열이 갔다. 아직 안은 안 보인다
  //    150 깨어지는 알 — 그 틈으로 **눈만** 보인다
  //    200 용의 발 · 230 용의 손 · 260 용의 날개 — 껍질을 뚫고 하나씩 나온다
  //    300 태초의 용   — 다 나왔다(얼굴은 여기서 처음 공개된다)
  //
  //  ⚠ **이 게임은 알에서 깨어난 자들의 전쟁이다**(CLAUDE.md 세계관). 모든 유닛이
  //    알에서 나왔는데 정작 최종 보스만 알과 무관했다 — 용도 알에서 나온다고 하면
  //    세계관이 한 바퀴 닫힌다. 계란 부족이 서로 싸우는 동안 산 아래에서
  //    **가장 큰 알**이 깨어나고 있었다는 이야기가 된다.
  bossDragonEgg: {
    key: 'bossDragonEgg', name: '용의 알', art: 'beast:egg:ember', isBoss: true,
    lore: '산보다 오래된 알. 겉은 돌처럼 식었는데 안에서 무언가 계속 두근거린다.',
    desc: '용의 알. 껍질이 단단해 좀처럼 깨지지 않는다.',
    // 알은 **움직이지도 쫓아오지도 않는다** — 두꺼운 껍질 그 자체다. 그래서 방어력을
    // 이 게임 최고로 두고(70), 공격은 '박동'으로 주변을 흔드는 것 하나뿐이다.
    // "때리는 보스"가 아니라 "부수는 데 오래 걸리는 벽"이라는 다른 종류의 층이 된다.
    // ⚠ 2026-08-02 사용자 재신고: "피할수없는 스킬이 10k데미지가 떠서 한번에죽었어."
    //   범인은 스킬이 아니라 **평타**였다 — 104 × 50층 배수 32.6 × 성장 2.9 = **9,834**.
    //   거기에 사거리 210 · 부채꼴 360도 · 1.5초마다라 **예고도 없이 무조건** 맞는다.
    //   지난번엔 abilities 만 고치고 평타를 안 봤다 — 같은 실수를 반복하지 말 것.
    //   알은 **밀치고 때리는 것이 아니다**(팔이 없다). 평타를 1/4 로 줄이고
    //   사거리도 줄여 "붙지만 않으면 안 맞는다"로 바꿈.
    cost: 0, hp: 1980, armor: 52, speed: 0, range: 150, damage: 42, cooldown: 1500,
    guard: { every: 11000, warn: 900, ms: 4200, cut: 0.12, reflect: 0.55 },
    attack: 'melee', coneDeg: 360,
    radius: 38, shape: 'bunker', weapon: 'riotShield',
    chase: 0, aggro: 0, immobile: true,
    // ── 스킬 둘 (2026-08-02 사용자 지시) ────────────────────────────────────
    //  "스킬 한방에 8k가 넘는건 너무해. 2k정도만 해도 될거같고, 차라리 한방스킬도
    //   있되 그건 노력만하면 피할수있게끔 미리 경고를 하거나 해줘."
    //
    //  신고가 맞았다. 예전 박동은 **예고 1초 · 반경 235 · 피해 112** 였다 —
    //  50층 배수(×32.6)에 성장분까지 곱하면 8,000 이 넘는데, 1초 안에 반경 235 를
    //  벗어나려면 초속 235 가 필요하다(영웅은 142~178). **구조적으로 못 피하는
    //  큰 한 방**이었던 것이다. 큰 피해 자체가 문제가 아니라 '못 피하는' 것이 문제다.
    //
    //  그래서 둘로 나눈다:
    //   ① 박동 — 자주(5.2초), 작게(112 → 28 = 예전의 1/4, 실측 ~2,000). 못 피해도 죽지 않는다.
    //   ② 껍질 깨기 — 가끔(13초), 크게. 대신 **예고 2.4초 · 반경 165 · 추적 없음**.
    //      2.4초면 영웅이 340~430px 를 움직인다 — 반경 165 는 걸어 나가기만 해도 벗어난다.
    //      즉 "노력만 하면 피할 수 있는 한 방"이다(사용자 요청 그대로).
    //  ⚠ 2026-08-02 3차 — 위 숫자들은 **보스 층 지수(×35)가 있던 시절 값**이다.
    //    지수를 걷어냈으므로(js/tower.js bossModsFor) 여기 기본값을 사용자가 지정한
    //    체감 목표에 맞춰 다시 잡는다: 평타 1,000 · 스킬 2,000 · 궁극기 5,000.
    //    50층 배수(층1.49 × 성장9.7 × 보스1.5 ≈ 21.6)로 나눈 값이 아래 damage 다.
    abilities: [
      { type: 'shockwave', cooldown: 5200, telegraph: 1000,
        damage: 46, radius: 235 },                    // 박동 — 실측 ~2,000
      { type: 'barrage', cooldown: 13000, telegraph: 2700,
        minRange: 0, maxRange: 4000, aimLead: 0,
        damage: 116, radius: 160, repeat: 1, interval: 0, spread: 0 }  // 껍질 깨기 — 실측 ~5,000
    ]
  },

  bossDragonEggCracked: {
    key: 'bossDragonEggCracked', name: '금 간 알', art: 'beast:eggcrack:ember', isBoss: true,
    lore: '껍질에 금이 갔다. 안쪽은 아직 어둡지만, 열기가 새어 나오기 시작했다.',
    desc: '금 간 알. 틈에서 새는 열기가 주변을 지진다.',
    // 방어력이 알(70)보다 낮다 — 금이 갔으니 당연하다. 대신 체력과 공격이 오른다.
    cost: 0, hp: 2060, armor: 46, speed: 0, range: 158, damage: 40, cooldown: 1400,
    guard: { every: 11000, warn: 850, ms: 4400, cut: 0.12, reflect: 0.60 },
    attack: 'melee', coneDeg: 360,
    radius: 39, shape: 'bunker', weapon: 'riotShield',
    chase: 0, aggro: 0, immobile: true,
    // 50층과 같은 구조(박동 + 피할 수 있는 한 방). 균열이 커진 만큼 둘 다 조금씩 세다.
    abilities: [
      { type: 'shockwave', cooldown: 4800, telegraph: 900,
        damage: 21, radius: 258 },
      //  ⚠⚠ 「껍질 깨기」를 **지우면 안 된다.** v1.13 이 실측으로 잡은 짝이다:
      //    ① 박동 = 못 피해도 안 죽는다 ② 껍질 깨기 = 걸어 나가면 피해진다.
      //    한때 이걸 잉걸불로 갈아치웠다가 `tower-feature-audit` 의 「큰 스킬에 긴
      //    예고가 있다」가 잡았다 — 다양성을 넣겠다고 **약속을 빼면 안 된다.**
      //    그래서 잉걸불은 넷째가 아니라 **셋째로 얹는다**(빼기가 아니라 더하기).
      { type: 'barrage', cooldown: 12500, telegraph: 2600,
        minRange: 0, maxRange: 4000, aimLead: 0,
        damage: 56, radius: 170, repeat: 1, interval: 0, spread: 0 },
      //  금이 갔으니 **틈에서 열이 샌다** — 피할 수는 있지만 그 자리를 잃는다.
      { type: 'ember', motif: 'ember', cooldown: 13000, telegraph: 1100,
        minRange: 0, maxRange: 4000,
        radius: 145, ms: 5000, dps: 30, maxZones: 2 }
    ]
  },

  bossDragonCrack: {
    key: 'bossDragonCrack', name: '깨어지는 알', art: 'beast:eggeye:ember', isBoss: true,
    lore: '껍질이 갈라졌다. 그 틈으로 눈 하나가 이쪽을 보고 있다. 아직 눈뿐이다.',
    desc: '깨어지는 알. 균열에서 새어 나오는 열기가 전장을 태운다.',
    cost: 0, hp: 2110, armor: 42, speed: 0, range: 165, damage: 36, cooldown: 1300,
    guard: { every: 10500, warn: 800, ms: 4600, cut: 0.10, reflect: 0.65 },
    attack: 'melee', coneDeg: 360,
    radius: 40, shape: 'bunker', weapon: 'riotShield',
    chase: 0, aggro: 0, immobile: true,
    // 균열에서 뿜는 열 — 이제 **멀리까지 닿는다**(앞의 두 단계는 자기중심뿐이었다).
    // 150층이 100층보다 무서워지는 이유가 체력이 아니라 **사거리**라는 게 요지다.
    //  ⚠ 이쪽 첫 스킬은 원래부터 **5연발 산개**라 한 발이 작고(피해 142 → 40) 피할
    //    자리가 있다 — 알 두 단계의 '박동'과 같은 자리다. 여기에 같은 규격의
    //    "피할 수 있는 한 방"을 붙여 셋의 문법을 통일한다.
    abilities: [
      { type: 'barrage', cooldown: 4400, telegraph: 700,
        minRange: 0, maxRange: 4000,
        damage: 24, radius: 195, repeat: 5, interval: 300, spread: 360,
        knockback: 38 },
      //  ⚠⚠ 「껍질 깨기」 유지 — 위 금 간 알과 같은 이유(v1.13 의 짝을 깨지 않는다).
      { type: 'barrage', cooldown: 12000, telegraph: 2500,
        minRange: 0, maxRange: 4000, aimLead: 0,
        damage: 69, radius: 180, repeat: 1, interval: 0, spread: 0 },
      //  틈이 넓어져 **열을 멀리까지** 뿜는다 — 250층이 200층보다 무서운 이유가
      //  체력이 아니라 사거리라는 설계 그대로다.
      { type: 'ember', motif: 'ember', cooldown: 12000, telegraph: 1100,
        minRange: 0, maxRange: 4000,
        radius: 170, ms: 5400, dps: 38, maxZones: 2 }
    ]
  },

  bossDragonLord: {
    key: 'bossDragonLord', name: '태초의 용', art: 'beast:dragon:ember', isBoss: true,
    lore: '계란 부족이 서로를 치는 동안, 그것은 산 아래에서 자고 있었다. 이제 다 나왔다.',
    desc: '태초의 용. 날개 한 번에 전장이 뒤집힌다.',
    //  300층. 앞의 다섯 부위가 전부 이 한 마리였다는 것을 여기서 확인한다.
    cost: 0, hp: 1900, armor: 58, speed: 108, range: 260, damage: 35, cooldown: 1250,
    guard: { every: 10000, warn: 750, ms: 5000, cut: 0.10, reflect: 0.75 },
    attack: 'melee', coneDeg: 160,
    radius: 42, shape: 'star', weapon: 'riotShield',
    chase: 760, aggro: 760,
    // 둘을 다 가진 유일한 보스 — 거리도 지우고 설 자리도 지운다.
    //  궁극 「태초의 화염」 — 게임에서 가장 큰 원. 예고 2.9초, 반드시 걸어 나가야 산다.
    abilities: [
      //  ⚠ 최종 보스가 **폭격 두 번**이 전부였다. 용이면 권속을 부른다 —
      //    300층까지 오며 만난 것들이 마지막에 한 번에 나오는 그림이다.
      { type: 'summon', motif: 'ember', cooldown: 12000, telegraph: 900,
        minRange: 0, maxRange: 4000,
        unit: 'sniper', count: 2, maxAlive: 4, spread: 150, life: 16000,
        unitMods: { hp: 2.2, damage: 2.0 } },
      { type: 'barrage', cooldown: 4200, telegraph: 600,
        minRange: 0, maxRange: 4000,
        damage: 98, radius: 220, repeat: 7, interval: 280, spread: 440 },
      //  ⚠ 최종 보스가 **숨을 안 뿜고 있었다**(거대한 원 폭격이 전부였다).
      //    부채꼴은 300층까지 오며 배운 "멀어져라"를 마지막에 한 번 뒤집는다.
      { type: 'breath', motif: 'ember', cooldown: 14000, telegraph: 1500,
        minRange: 0, maxRange: 4000,
        damage: 300, coneDeg: 82, dist: 560, knockback: 60 }
    ]
  },

  bossChief: {
    key: 'bossChief', name: '거대 족장', art: 'chieftain', isBoss: true,
lore: '오래 살아남아 둥지만큼 커진 우두머리. 그가 포효하면 부족 전체가 세게 친다.',
    desc: '부족을 이끄는 거대한 알. 주변 아군을 크게 강화하고 직접 후려친다.',
    // 체력을 **깎았다**(2026-07-29). 사용자 신고: "보스도 그냥 뺑뺑이만 돌리다 끝났어."
    //   원인은 강함이 아니라 **모양**이었다 — 체력 1420~1500 에 위협 수단이 없으니
    //   '길고 안전한 체력 깎기'가 됐다(사냥꾼 20층 꼬리 22.2초).
    //   위 능력으로 위협을 주고 체력을 줄여 **짧고 무서운** 쪽으로 옮긴다.
    //   실측(사냥꾼 20층): hp 1420 꼬리 22.2초 → 1050 17.5초 → 900 13.6초.
    cost: 0, hp: 2380, armor: 26, speed: 96, range: 96, damage: 36, cooldown: 1300,
    guard: { every: 13000, warn: 1100, ms: 3400, cut: 0.20, reflect: 0.35 },
    attack: 'melee', coneDeg: 110,
    buffRadius: 250, buffDamageMul: 1.45,
    radius: 27, shape: 'star', weapon: 'pistol',
    chase: 420, aggro: 420,
    // 성난 돌진 — 속도 96 으로는 사냥꾼(178)을 영원히 못 잡는다. 보스가 '거리를 지우는
    // 수단'을 하나도 안 가진 게 뺑뺑이의 구조적 원인이었다. 예고 520ms 라 피할 수 있다.
    //  궁극 「대지 가르기」 — 몽둥이가 땅을 세 번 갈라 큰 원 셋이 잇따라 터진다.
    abilities: [
      { type: 'charge', cooldown: 6500, telegraph: 520,
        minRange: 150, maxRange: 460, dist: 460,
        damage: 150, radius: 62, knockback: 46 },
      //  ⚠ 포효 — desc 가 "포효하면 부족 전체가 세게 친다"인데 정작 능력에 없었다
      //    (상시 buffDamageMul 뿐이었다). 족장 유닛의 warcry 와 같은 기제다.
      //    위 돌진이 피해를 맡으므로 이빨은 남는다.
      { type: 'warcry', cooldown: 12000, telegraph: 700,
        minRange: 0, maxRange: 4000,
        radius: 300, ms: 5000, dmgMul: 1.7 }
    ]
  },

  bossShell: {
    key: 'bossShell', name: '껍질 골렘', art: 'guardian', isBoss: true,
lore: '버려진 알 껍질을 뒤집어쓴 커다란 것. 느리지만 한 번 스치면 그대로 밀려난다.',
    desc: '두꺼운 껍질 덩어리. 느리지만 닿으면 밀려난다.',
    // 체력을 **깎았다**(2026-07-29). 사용자 신고: "보스도 그냥 뺑뺑이만 돌리다 끝났어."
    //   원인은 강함이 아니라 **모양**이었다 — 체력 1420~1500 에 위협 수단이 없으니
    //   '길고 안전한 체력 깎기'가 됐다(사냥꾼 20층 꼬리 22.2초).
    //   위 능력으로 위협을 주고 체력을 줄여 **짧고 무서운** 쪽으로 옮긴다.
    //   실측(사냥꾼 20층): hp 1420 꼬리 22.2초 → 1050 17.5초 → 900 13.6초.
    cost: 0, hp: 2380, armor: 26, speed: 78, range: 420, damage: 45, cooldown: 2500,
    guard: { every: 12000, warn: 950, ms: 4000, cut: 0.15, reflect: 0.45 },    //  ⚠ 2026-09-10 태현님: "타겟스킬은 평타로 간주하여 공격모션을 쓰고 기본
    //    원거리로 때릴 수 있게" → `targeted`(자동명중 원거리, 저격수와 같은 방식).
    //    예전 `melee`(사거리 104~150) 로는 영웅이 안 붙으면 보스가 아무것도
    //    못 했다. 회피 불가인 대신 **주기가 2.5초로 느리다**(이 게임의 스킬
    //    경제 그대로: 타겟은 비싸고 소수, 논타겟은 싸고 회피 가능).

    attack: 'targeted', coneDeg: 130,
    radius: 30, shape: 'shield', weapon: 'riotShield',
    chase: 460, aggro: 460,
    // 껍질 구르기 — 셋 중 가장 느린 놈(속도 78)이라 거리 지우기가 가장 절실하다.
    // 예고가 길고(900ms) 대신 가장 멀리 굴러오며 가장 세게 민다 —
    // '느리지만 한 번 스치면 그대로 밀려난다'는 소개 문구 그대로다.
    // 쿨 7500 → **5200**. 체력을 950 으로 깎았더니 폰 프로필에서 20층 보스가 이웃보다
    //   쉬워졌다(R-3 +3%p 실패). 되돌리는 길은 둘이었다 — 체력을 1250 으로 올리거나(-4%p)
    //   구르기를 더 자주 하거나(-2%p). **후자를 골랐다**: 체력을 올리면 방금 줄인 꼬리가
    //   도로 길어진다(사냥꾼 20층 14.8초 → 19.8초). 보스는 두꺼워서가 아니라
    //   무서워서 어려워야 한다는 것이 이번 변경의 요지다.
    //  궁극 「산사태」 — 등껍질 조각이 여섯 자리로 쏟아진다.
    //  ── 궁극기 (2026-09-10 태현님) ─────────────────────────────────────────
    //  "별도 궁극기가 있어야하고 궁극기는 10초에 1번정도 써야하고 논타겟인데
    //   전장 절반가까이에 해당하면서도 피할곳은 있어야해"
    //  ⚠ **도넛**이라 «피할 곳»이 구조로 보장된다 — 가운데(inner)가 안전지대다.
    //    전장은 1300x608 이라 바깥 430(지름 860)이면 폭의 66%, 높이보다 크다.
    //  ⚠ 예고 1.65초 — 영웅 속도 158(가장 느린 축)이면 261px 를 움직인다.
    //    바깥 430에서 안쪽 205까지는 225px 라 **여유 36px** 로 들어간다.
    //    처음엔 1.5초/190 으로 뒀다가 감사가 «이동 237 < 띠 240» 으로 잡았다 —
    //    3px 차이로 «못 피하는 한 방»이었다. 산수로 물었기에 잡혔다.
    //    이 숫자를 만질 때는 그 관계를 같이 볼 것 — 안 그러면 못 피하는 한 방이 된다.
    //  ⚠ `ultimate` 는 **자기 타이머**로 돈다(js/combat.js) — 일반 능력의 5초
    //    주기를 밀지 않는다. 없는 유닛은 아무 일도 안 일어난다(opt-in).
    ultimate: { type: 'donut', motif: 'earth', cooldown: 10000, telegraph: 1650,
                minRange: 0, maxRange: 4000, radius: 430, inner: 205,
                //  평타의 5배 — 큰 한 방이되 «피하면 안 맞는» 것이라 세도 된다.
                damage: 225, knockback: 30 },
    abilities: [
      //  ⚠ 내리찍기 — 예고 2.2초 × 158px/s = 348px > 반경 210 × 1.5 이므로
      //    **걸어 나가면 피해진다**(이 저장소의 회피 규격). 속박은 짧아 못 피해도 안 죽는다.
      { type: 'quake', cooldown: 5000, telegraph: 2200,
        minRange: 0, maxRange: 4000,
        damage: 205, radius: 210, rootMs: 620 },
      //  ⚠ 껍질이 사방으로 터진다 — **바깥이 위험하고 중심이 안전하다.**
      //    20층은 두 번째 보스라, 여기서 "원이 아닌 광역"을 처음 만나게 된다.
      //    몸이 기억한 "멀어져라"를 그대로 하면 죽는 판이라 배움이 크다.
      { type: 'donut', cooldown: 5000, telegraph: 1500,
        minRange: 0, maxRange: 4000,
        damage: 175, radius: 360, inner: 150, knockback: 40 }
    ]
  },

  bossNest: {
    key: 'bossNest', name: '둥지 포탑', art: 'ballista', isBoss: true,
lore: '산 위에 놓인 거대한 둥지. 쉬지 않고 온 골짜기에 화살을 뿌린다.',
    desc: '움직이지 않는 거대 둥지. 맵 전체에 쉬지 않고 쏘아댄다.',
    // 체력을 **깎았다**(2026-07-29). 사용자 신고: "보스도 그냥 뺑뺑이만 돌리다 끝났어."
    //   원인은 강함이 아니라 **모양**이었다 — 체력 1420~1500 에 위협 수단이 없으니
    //   '길고 안전한 체력 깎기'가 됐다(사냥꾼 20층 꼬리 22.2초).
    //   위 능력으로 위협을 주고 체력을 줄여 **짧고 무서운** 쪽으로 옮긴다.
    //   실측(사냥꾼 20층): hp 1420 꼬리 22.2초 → 1050 17.5초 → 900 13.6초.
    // ⚠ 체급표 통일(2026-08-02) — 보스 층 지수를 없애면서 기본값을 한 눈금 위에 올렸다.
    //   이 보스만 쿨다운 520ms 로 매우 빠르므로 **한 방 피해는 낮게** 유지한다
    //   (다른 보스 기준으로 30 을 주면 초당 피해가 2.5배가 된다).
    cost: 0, hp: 2460, armor: 22, speed: 0, range: 0, rangeSpan: true,
    guard: { every: 12500, warn: 1000, ms: 3600, cut: 0.18, reflect: 0.40 },
    damage: 14, cooldown: 520,
    attack: 'projectile', projectileSpeed: 300, projectileRadius: 8,
    radius: 26, shape: 'bunker', weapon: 'mg',
    chase: 0, aggro: 0, immobile: true,
    // 화살비 — 움직일 수 없으니 거리를 지우는 대신 **설 자리를 지운다.**
    // 예고 원 3개가 시차를 두고 떨어져서, 서 있으면 맞고 계속 움직이면 피한다.
    //  궁극 「화살 폭우」 — 온 골짜기에 화살이 쏟아진다. 설 자리를 넓게 지운다.
    abilities: [
      //  ⚠ **둥지**인데 아무것도 안 낳고 있었다(폭격 두 번이 전부). 상한 4기 —
      //    화면이 호위로 덮이면 피할 곳이 사라진다(잉걸불 상한과 같은 이유).
      { type: 'summon', cooldown: 11000, telegraph: 800,
        minRange: 0, maxRange: 4000,
        unit: 'rifleman', count: 2, maxAlive: 4, spread: 120, life: 0,
        unitMods: { hp: 0.7, damage: 0.7 } },
      { type: 'barrage', cooldown: 16000, telegraph: 700,
        minRange: 0, maxRange: 4000,
        damage: 85, radius: 82, repeat: 10, interval: 150, spread: 540, fuse: 1400 }
    ]
  },

  // ═══════════════════════════════════════════════════════════════════════════
  //  시즌2 「다섯 세계」 세계 보스 4 (2026-09-03 S-W) — **페이즈형**
  //  초원(30층)은 둥지 포탑이 그대로 맡는다. 아래 넷은 각자 세계의 규칙을 몸에 지닌다:
  //  체력 절반(또는 2/3·1/3)에서 `phases` 로 능력·배수·**전장**이 바뀐다(js/combat.js
  //  `_tickPhase`). 같은 보스를 처음 만났을 때와 반쯤 잡았을 때 다른 싸움이 된다.
  //  규율(CLAUDE.md v1.15 · 한 방 회피 규격):
  //   · 평타 약(30 안팎)·스킬 강 — 평타는 예고가 없어 붙는 순간부터 맞는다.
  //   · 큰 한 방은 telegraph ≥ 2000ms(quake) 또는 fuse 로 158px/s × 예고 > 반경 × 1.5.
  //   · 고층 배수(×30+)를 생각해 damage 는 기존 권속 체급(100~190)을 넘기지 않는다.
  //   · 소환수(`unitMods`)는 그 층의 선형 배수 근처로 맞춘 **정적** 값이다 — 소환은 성장
  //     추종을 못 받는다(엔진 spawnSummons 가 def 의 mods 만 안다). 압박용이지 벽이 아니다.
  //  아트: S-A 가 bossbank.js 에 잡아 둔 pending 시트 키와 **같은 문자열**을 쓴다
  //  (beast:bogmother:frost 등). 시트가 오기 전에는 bossart.parse 가 모르는 종류를
  //  drake 골격 + 그 결(frost/ember/ash/storm)로 그린다(벡터 폴백). 시트 도착 =
  //  `tools/import-boss-art.ps1 -Key w_mist_boss …` 한 번, 이 파일은 안 바뀐다.
  // ═══════════════════════════════════════════════════════════════════════════
  bossSwampMother: {
    key: 'bossSwampMother', name: '늪의 어미', art: 'beast:bogmother:frost', isBoss: true,
    lore: '안개 아래 늪 바닥에서 알들을 품던 것. 늪이 넓어지는 것은 그것이 일어서는 것이다.',
    desc: '안개늪의 주인. 진흙을 던져 발을 묶고, 반쯤 잡히면 늪을 넓혀 새끼를 부른다.',
    cost: 0, hp: 2300, armor: 30, speed: 74, range: 420, damage: 30, cooldown: 2500,
    guard: { every: 12000, warn: 900, ms: 4000, cut: 0.15, reflect: 0.50 },    //  ⚠ 2026-09-10 태현님: "타겟스킬은 평타로 간주하여 공격모션을 쓰고 기본
    //    원거리로 때릴 수 있게" → `targeted`(자동명중 원거리, 저격수와 같은 방식).
    //    예전 `melee`(사거리 104~150) 로는 영웅이 안 붙으면 보스가 아무것도
    //    못 했다. 회피 불가인 대신 **주기가 2.5초로 느리다**(이 게임의 스킬
    //    경제 그대로: 타겟은 비싸고 소수, 논타겟은 싸고 회피 가능).

    attack: 'targeted', coneDeg: 100,
    radius: 30, shape: 'star', weapon: 'launcher',
    chase: 460, aggro: 520,
    //  상시 한기(서리 권속과 같은 배선) — 곁에 서면 늪처럼 느려진다.
    auraSlowRadius: 220, auraSlowMul: 0.8,
    //  ── 궁극기 (2026-09-10 태현님) ─────────────────────────────────────────
    //  "별도 궁극기가 있어야하고 궁극기는 10초에 1번정도 써야하고 논타겟인데
    //   전장 절반가까이에 해당하면서도 피할곳은 있어야해"
    //  ⚠ **도넛**이라 «피할 곳»이 구조로 보장된다 — 가운데(inner)가 안전지대다.
    //    전장은 1300x608 이라 바깥 430(지름 860)이면 폭의 66%, 높이보다 크다.
    //  ⚠ 예고 1.65초 — 영웅 속도 158(가장 느린 축)이면 261px 를 움직인다.
    //    바깥 430에서 안쪽 205까지는 225px 라 **여유 36px** 로 들어간다.
    //    처음엔 1.5초/190 으로 뒀다가 감사가 «이동 237 < 띠 240» 으로 잡았다 —
    //    3px 차이로 «못 피하는 한 방»이었다. 산수로 물었기에 잡혔다.
    //    이 숫자를 만질 때는 그 관계를 같이 볼 것 — 안 그러면 못 피하는 한 방이 된다.
    //  ⚠ `ultimate` 는 **자기 타이머**로 돈다(js/combat.js) — 일반 능력의 5초
    //    주기를 밀지 않는다. 없는 유닛은 아무 일도 안 일어난다(opt-in).
    ultimate: { type: 'donut', motif: 'frost', cooldown: 10000, telegraph: 1650,
                minRange: 0, maxRange: 4000, radius: 430, inner: 205,
                //  평타의 5배 — 큰 한 방이되 «피하면 안 맞는» 것이라 세도 된다.
                damage: 150, knockback: 30 },
    abilities: [
      { type: 'barrage', motif: 'bog', cooldown: 5000, telegraph: 800,
        minRange: 0, maxRange: 4000, aimLead: 0.5,
        damage: 120, radius: 130, repeat: 3, spread: 220, interval: 380,
        slowMul: 0.5, slowMs: 2000 },
      //  궁극 「늪 범람」 — 전장 절반이 늪이 되는 거대 원. fuse 2.5초, 걸어 나가면 피해진다.
      { type: 'pull', motif: 'bog', cooldown: 5000, telegraph: 900,
        minRange: 0, maxRange: 4000,
        dist: 430, coneDeg: 360, power: 190, keep: 110, damage: 165,
        slowMul: 0.4, slowMs: 2600 }
    ],
    phases: [
      { hpBelow: 0.5, name: '늪이 넓어진다',
        abilities: [
          //  소환 쿨 7초 — 다음 차례(지진)가 페이즈 진입 뒤 10초 안에 오게(감사 실측:
          //  9초면 영웅이 센 판에서 지진 전에 보스가 죽어 "페이즈 능력 절반만" 이 된다).
          { type: 'summon', motif: 'bog', cooldown: 5000, telegraph: 900, minRange: 0, maxRange: 4000,
            unit: 'chemtrooper', count: 2, life: 14000, spread: 90, maxAlive: 4,
            unitMods: { hp: 1.7, damage: 1.6 } },
          { type: 'quake', motif: 'bog', cooldown: 5000, telegraph: 2000, minRange: 0, maxRange: 4000,
            damage: 160, radius: 190, rootMs: 600 },
          { type: 'barrage', motif: 'bog', cooldown: 5000, telegraph: 800,
            minRange: 0, maxRange: 4000, aimLead: 0.5,
            damage: 120, radius: 130, repeat: 3, spread: 220, interval: 380,
            slowMul: 0.5, slowMs: 2000 }
        ],
        mods: { damage: 1.15 },
        field: { kind: 'swamp', zones: [{ x: 0.5, y: 0.5, r: 0.22, slowMul: 0.55 }], slowMs: 400 } }
    ]
  },

  bossAshLord: {
    key: 'bossAshLord', name: '재의 군주', art: 'beast:ashlord:ember', isBoss: true,
    lore: '잿더미 한가운데 앉아 재를 다스리는 것. 그가 일어서면 땅이 다시 끓기 시작한다.',
    desc: '잿더미의 주인. 세 단계로 깨어나며 용암 고리를 점점 넓힌다.',
    cost: 0, hp: 2400, armor: 34, speed: 96, range: 420, damage: 33, cooldown: 2500,
    guard: { every: 12000, warn: 900, ms: 4000, cut: 0.15, reflect: 0.52 },    //  ⚠ 2026-09-10 태현님: "타겟스킬은 평타로 간주하여 공격모션을 쓰고 기본
    //    원거리로 때릴 수 있게" → `targeted`(자동명중 원거리, 저격수와 같은 방식).
    //    예전 `melee`(사거리 104~150) 로는 영웅이 안 붙으면 보스가 아무것도
    //    못 했다. 회피 불가인 대신 **주기가 2.5초로 느리다**(이 게임의 스킬
    //    경제 그대로: 타겟은 비싸고 소수, 논타겟은 싸고 회피 가능).

    attack: 'targeted', coneDeg: 120,
    radius: 32, shape: 'star', weapon: 'riotShield',
    chase: 520, aggro: 560,
    //  ── 궁극기 (2026-09-10 태현님) ─────────────────────────────────────────
    //  "별도 궁극기가 있어야하고 궁극기는 10초에 1번정도 써야하고 논타겟인데
    //   전장 절반가까이에 해당하면서도 피할곳은 있어야해"
    //  ⚠ **도넛**이라 «피할 곳»이 구조로 보장된다 — 가운데(inner)가 안전지대다.
    //    전장은 1300x608 이라 바깥 430(지름 860)이면 폭의 66%, 높이보다 크다.
    //  ⚠ 예고 1.65초 — 영웅 속도 158(가장 느린 축)이면 261px 를 움직인다.
    //    바깥 430에서 안쪽 205까지는 225px 라 **여유 36px** 로 들어간다.
    //    처음엔 1.5초/190 으로 뒀다가 감사가 «이동 237 < 띠 240» 으로 잡았다 —
    //    3px 차이로 «못 피하는 한 방»이었다. 산수로 물었기에 잡혔다.
    //    이 숫자를 만질 때는 그 관계를 같이 볼 것 — 안 그러면 못 피하는 한 방이 된다.
    //  ⚠ `ultimate` 는 **자기 타이머**로 돈다(js/combat.js) — 일반 능력의 5초
    //    주기를 밀지 않는다. 없는 유닛은 아무 일도 안 일어난다(opt-in).
    ultimate: { type: 'donut', motif: 'ember', cooldown: 10000, telegraph: 1650,
                minRange: 0, maxRange: 4000, radius: 430, inner: 205,
                //  평타의 5배 — 큰 한 방이되 «피하면 안 맞는» 것이라 세도 된다.
                damage: 165, knockback: 30 },
    abilities: [
      //  ⚠ 군주 — 부하를 세게 만든다. 2페이즈에서 돌진이 돌아오므로(아래 phases)
      //    1페이즈는 "먼저 부하를 끊어라"는 판이 되고, 2페이즈에서 성격이 바뀐다.
      { type: 'warcry', motif: 'ember', cooldown: 5000, telegraph: 700,
        minRange: 0, maxRange: 4000,
        radius: 320, ms: 5000, dmgMul: 1.6 },
      //  ⚠ 잿더미가 전장을 덮고 **한 곳만 숨 쉴 수 있다.** 이 게임에서 유일하게
      //    "도망가는" 예고가 아니라 **"찾아 들어가는"** 예고다 — 답의 방향이 반대다.
      { type: 'safezone', motif: 'ember', cooldown: 5000, telegraph: 1900,
        minRange: 0, maxRange: 4000,
        damage: 185, radius: 175 }
    ],
    //  페이즈 3 — 재가 타오른다(2/3) → 용암 고리(1/3). 전장(lava)이 단계마다 넓어진다.
    phases: [
      { hpBelow: 0.66, name: '재가 타오른다',
        mods: { damage: 1.1 },
        field: { kind: 'lava', zones: [{ x: 0.5, y: 0.5, r: 0.05, maxR: 0.16, growPx: 6 }],
                 pct: 0.02, tickMs: 500 } },
      { hpBelow: 0.33, name: '용암 고리',
        abilities: [
          { type: 'quake', motif: 'ember', cooldown: 5000, telegraph: 2000, minRange: 0, maxRange: 4000,
            damage: 170, radius: 190, rootMs: 600 },
          { type: 'barrage', motif: 'ember', cooldown: 5000, telegraph: 700,
            minRange: 0, maxRange: 4000,
            damage: 150, radius: 120, repeat: 4, interval: 260, spread: 380, fuse: 1500 },
          { type: 'charge', motif: 'ember', cooldown: 5000, telegraph: 560,
            minRange: 150, maxRange: 520, dist: 520,
            damage: 140, radius: 72, knockback: 60 }
        ],
        mods: { damage: 1.15, speed: 1.1 },
        field: { kind: 'lava', pct: 0.025, tickMs: 500,
                 zones: [{ x: 0.5, y: 0.5, r: 0.12, maxR: 0.24, growPx: 8 },
                         { x: 0.2, y: 0.35, r: 0.04, maxR: 0.12, growPx: 5 },
                         { x: 0.8, y: 0.35, r: 0.04, maxR: 0.12, growPx: 5 }] } }
    ]
  },

  bossRiftGiant: {
    key: 'bossRiftGiant', name: '균열 거인', art: 'beast:riftgiant:ash', isBoss: true,
    lore: '갈라진 땅 자체가 일어선 것. 걸음마다 지진이고, 흔들리는 돌은 전부 무기다.',
    desc: '균열의 주인. 지진으로 발을 묶고 낙석을 퍼붓는다. 반쯤 잡히면 돌쌓이를 부른다.',
    //  ── 내구도 밴드 (2026-12-05 v4 4단계) ─────────────────────────────────
    //  ⚠ `combo-ult-audit` 의 「전 보스 평타 38~43대(기준 공격력 50)」는 **보스를
    //    쓰러뜨리는 데 드는 영웅 평타 수**다 — hp × (1+armor/100) ÷ (50 × PACE 1.5).
    //    이 보스만 **45.1 대**로 밴드 밖이었다(hp 2350 · armor 44).
    //  ⚠ 왜 이 보스만인가: `tools/boss-calibrate.js` 의 체급표(WEIGHT)에 **시즌2
    //    세계 보스 넷이 없다**(bossSwampMother·bossAshLord·bossRiftGiant·bossStormKing).
    //    교정을 지난 보스 열넷은 전부 정확히 40.0~40.1 인데, 손으로 적은 넷은
    //    39.9 · 42.9 · 45.1 · 41.1 로 흩어져 있었다 — 셋은 밴드 안에 **우연히**
    //    떨어졌고 이 보스(넷 중 방어가 가장 높다)만 밖으로 나갔다.
    //  → 교정 도구가 쓰는 손잡이와 **같은 손잡이**로 맞춘다: hp 2350 → 2083
    //    (= 40.0 대). `armor` 는 건드리지 않는다 — 교정 도구도 hp·damage 만 쓰고,
    //    44 는 「벙커」 정체성(`shape:'bunker'`·`guard.cut`)에 걸린 값이다.
    //  ⚠ 평타(`damage: 40`)·스킬은 **안 옮겼다.** 이 관문이 재는 축이 아니고,
    //    궁극 피해 200 이 「평타의 5배」로 못박혀 있어(아래 주석) 평타를 건드리면
    //    그 비율까지 같이 다시 재야 한다 — 그건 4단계 밸런스 몫이다.
    cost: 0, hp: 2083, armor: 44, speed: 60, range: 420, damage: 40, cooldown: 2500,
    guard: { every: 11500, warn: 850, ms: 4400, cut: 0.12, reflect: 0.60 },    //  ⚠ 2026-09-10 태현님: "타겟스킬은 평타로 간주하여 공격모션을 쓰고 기본
    //    원거리로 때릴 수 있게" → `targeted`(자동명중 원거리, 저격수와 같은 방식).
    //    예전 `melee`(사거리 104~150) 로는 영웅이 안 붙으면 보스가 아무것도
    //    못 했다. 회피 불가인 대신 **주기가 2.5초로 느리다**(이 게임의 스킬
    //    경제 그대로: 타겟은 비싸고 소수, 논타겟은 싸고 회피 가능).

    attack: 'targeted', coneDeg: 150,
    radius: 36, shape: 'bunker', weapon: 'riotShield',
    chase: 400, aggro: 500,
    //  ── 궁극기 (2026-09-10 태현님) ─────────────────────────────────────────
    //  "별도 궁극기가 있어야하고 궁극기는 10초에 1번정도 써야하고 논타겟인데
    //   전장 절반가까이에 해당하면서도 피할곳은 있어야해"
    //  ⚠ **도넛**이라 «피할 곳»이 구조로 보장된다 — 가운데(inner)가 안전지대다.
    //    전장은 1300x608 이라 바깥 430(지름 860)이면 폭의 66%, 높이보다 크다.
    //  ⚠ 예고 1.65초 — 영웅 속도 158(가장 느린 축)이면 261px 를 움직인다.
    //    바깥 430에서 안쪽 205까지는 225px 라 **여유 36px** 로 들어간다.
    //    처음엔 1.5초/190 으로 뒀다가 감사가 «이동 237 < 띠 240» 으로 잡았다 —
    //    3px 차이로 «못 피하는 한 방»이었다. 산수로 물었기에 잡혔다.
    //    이 숫자를 만질 때는 그 관계를 같이 볼 것 — 안 그러면 못 피하는 한 방이 된다.
    //  ⚠ `ultimate` 는 **자기 타이머**로 돈다(js/combat.js) — 일반 능력의 5초
    //    주기를 밀지 않는다. 없는 유닛은 아무 일도 안 일어난다(opt-in).
    ultimate: { type: 'donut', motif: 'ash', cooldown: 10000, telegraph: 1650,
                minRange: 0, maxRange: 4000, radius: 430, inner: 205,
                //  평타의 5배 — 큰 한 방이되 «피하면 안 맞는» 것이라 세도 된다.
                damage: 200, knockback: 30 },
    abilities: [
      { type: 'quake', motif: 'rock', cooldown: 5000, telegraph: 2000, minRange: 0, maxRange: 4000,
        damage: 150, radius: 190, rootMs: 600 },
      //  ⚠ 균열이 빨아들인다 — 원거리 영웅의 안전거리를 지운다(지진과 짝이다:
      //    끌려온 자리에서 발이 묶인다). `damage` 를 실어 이빨을 남긴다.
      { type: 'pull', motif: 'rock', cooldown: 5000, telegraph: 900,
        minRange: 0, maxRange: 4000,
        dist: 460, coneDeg: 360, power: 210, keep: 110, damage: 140 }
    ],
    phases: [
      //  ⚠ 페이즈 첫 능력은 진입 직후(≤0.9초) 나간다(combat `_tickPhase`) — 소환을 맨 앞에
      //    둬서 "깨어났다"가 곧바로 보이게 한다. 순서가 곧 첫인상이다.
      { hpBelow: 0.5, name: '거인이 깨어난다',
        abilities: [
          { type: 'summon', motif: 'rock', cooldown: 5000, telegraph: 900, minRange: 0, maxRange: 4000,
            unit: 'stonepiler', count: 2, life: 15000, spread: 100, maxAlive: 4,
            unitMods: { hp: 2.8, damage: 2.5 } },
          { type: 'quake', motif: 'rock', cooldown: 5000, telegraph: 2000, minRange: 0, maxRange: 4000,
            damage: 150, radius: 190, rootMs: 600 },
          { type: 'barrage', motif: 'rock', cooldown: 5000, telegraph: 800,
            minRange: 0, maxRange: 4000,
            damage: 130, radius: 110, repeat: 5, interval: 300, spread: 420, fuse: 1400,
            knockback: 40 }
        ],
        mods: { damage: 1.15 },
        field: { kind: 'quake', periodMs: 9000, warnMs: 2000, rootMs: 600, first: 6000 } }
    ]
  },

  bossStormKing: {
    key: 'bossStormKing', name: '폭풍의 왕', art: 'beast:stormking:storm', isBoss: true,
    lore: '하늘 꼭대기의 폭풍 그 자체. 태초의 용이 잠든 사이 하늘을 다스려 온 것이다.',
    desc: '폭풍 하늘의 주인. 낙뢰를 떨어뜨리고 돌풍으로 밀어낸다. 반쯤 잡히면 폭풍의 눈이 열린다.',
    cost: 0, hp: 2300, armor: 34, speed: 120, range: 420, damage: 31, cooldown: 2500,
    guard: { every: 11500, warn: 850, ms: 4200, cut: 0.14, reflect: 0.55 },    //  ⚠ 2026-09-10 태현님: "타겟스킬은 평타로 간주하여 공격모션을 쓰고 기본
    //    원거리로 때릴 수 있게" → `targeted`(자동명중 원거리, 저격수와 같은 방식).
    //    예전 `melee`(사거리 104~150) 로는 영웅이 안 붙으면 보스가 아무것도
    //    못 했다. 회피 불가인 대신 **주기가 2.5초로 느리다**(이 게임의 스킬
    //    경제 그대로: 타겟은 비싸고 소수, 논타겟은 싸고 회피 가능).

    attack: 'targeted', coneDeg: 115,
    radius: 32, shape: 'star', weapon: 'rifle',
    chase: 640, aggro: 640,
    //  ── 궁극기 (2026-09-10 태현님) ─────────────────────────────────────────
    //  "별도 궁극기가 있어야하고 궁극기는 10초에 1번정도 써야하고 논타겟인데
    //   전장 절반가까이에 해당하면서도 피할곳은 있어야해"
    //  ⚠ **도넛**이라 «피할 곳»이 구조로 보장된다 — 가운데(inner)가 안전지대다.
    //    전장은 1300x608 이라 바깥 430(지름 860)이면 폭의 66%, 높이보다 크다.
    //  ⚠ 예고 1.65초 — 영웅 속도 158(가장 느린 축)이면 261px 를 움직인다.
    //    바깥 430에서 안쪽 205까지는 225px 라 **여유 36px** 로 들어간다.
    //    처음엔 1.5초/190 으로 뒀다가 감사가 «이동 237 < 띠 240» 으로 잡았다 —
    //    3px 차이로 «못 피하는 한 방»이었다. 산수로 물었기에 잡혔다.
    //    이 숫자를 만질 때는 그 관계를 같이 볼 것 — 안 그러면 못 피하는 한 방이 된다.
    //  ⚠ `ultimate` 는 **자기 타이머**로 돈다(js/combat.js) — 일반 능력의 5초
    //    주기를 밀지 않는다. 없는 유닛은 아무 일도 안 일어난다(opt-in).
    ultimate: { type: 'donut', motif: 'storm', cooldown: 10000, telegraph: 1650,
                minRange: 0, maxRange: 4000, radius: 430, inner: 205,
                //  평타의 5배 — 큰 한 방이되 «피하면 안 맞는» 것이라 세도 된다.
                damage: 155, knockback: 30 },
    abilities: [
      //  ⚠ **폭풍의 눈** — desc 가 "반쯤 잡히면 폭풍의 눈이 열린다"고 이미 말하고
      //    있었는데 정작 기제가 없었다. 고리는 그 문장 그대로다: 바깥이 폭풍이고
      //    **한가운데(눈)가 안전하다.** 돌풍(gust)이 밖으로 미는 것과 짝이라
      //    "밀려나지 않고 눈 안에 버티기"가 이 보스의 답이 된다.
      { type: 'donut', motif: 'storm', cooldown: 5000, telegraph: 1600,
        minRange: 0, maxRange: 4000,
        damage: 190, radius: 400, inner: 165, knockback: 40 },
      //  돌풍 — 예고 뒤 2.4초 동안 전역으로 민다(보스는 면역). 밀리는 동안 낙뢰 예고를 보라.
      { type: 'gust', motif: 'storm', cooldown: 5000, telegraph: 900, minRange: 0, maxRange: 4000,
        ms: 2400, push: 150, radius: 0, dps: 20 }
    ],
    phases: [
      //  소환이 맨 앞 — 페이즈 진입이 곧 "궁수 셋이 하늘에서 내려온다"로 보인다.
      { hpBelow: 0.5, name: '폭풍의 눈',
        abilities: [
          { type: 'summon', motif: 'storm', cooldown: 5000, telegraph: 900, minRange: 0, maxRange: 4000,
            unit: 'rifleman', count: 3, life: 12000, spread: 110, maxAlive: 6,
            unitMods: { hp: 3.5, damage: 3.0 } },
          { type: 'barrage', motif: 'storm', cooldown: 5000, telegraph: 640,
            minRange: 0, maxRange: 4000,
            damage: 120, radius: 88, repeat: 9, interval: 130, spread: 470, fuse: 1250,
            knockback: 62, rootMs: 350 },
          { type: 'gust', motif: 'storm', cooldown: 5000, telegraph: 900, minRange: 0, maxRange: 4000,
            ms: 2400, push: 150, radius: 0, dps: 20 }
        ],
        mods: { damage: 1.15, speed: 1.15 },
        field: { kind: 'storm', windDir: 0, windPx: 60, boltEveryMs: 4500, boltFirst: 2500,
                 boltRadius: 0.11, boltTelegraph: 2000, boltPct: 0.25 } }
    ]
  }
};

for (var _bk in GAME.BOSS_UNITS) GAME.UNITS[_bk] = GAME.BOSS_UNITS[_bk];

//  세계 보스 5 — 시즌2 표(세계 → 보스 키). 도구·문서가 읽는 사본이고 정본은
//  js/towercurriculum.js `WORLD_INFO`. 초원은 둥지 포탑(현행).
GAME.WORLD_BOSS_KEYS = {
  meadow: 'bossNest', mire: 'bossSwampMother', ash: 'bossAshLord',
  rift: 'bossRiftGiant', storm: 'bossStormKing'
};

GAME.isBoss = function (def) { return !!(def && def.isBoss); };

// 플레이어 팔레트 · AI 뽑기 풀. **보스는 여기 없다.**

// ═══════════════════════════════════════════════════════════════════════════
//  3단계 신규 유닛 — 1차 배치 (2026-08-08)
//  스펙: docs/superpowers/specs/2026-08-07-defend-tower-permanent-progression-design.md §7
//
//  ⚠ **가격은 스탯이 아니라 역할이 정한다.** 기존 10종을 재 보면 합산가치/값이
//    전사 7.78 ↔ 가시덫 0.03 으로 260배 벌어진다 — 싼 범용은 스탯이 좋고, 비싼 전문
//    유닛은 스탯이 낮은 대신 **기제**가 값어치다. 신규는 전부 후자 자리에 놓는다.
//  ⚠ 세계관: 원시 재료만 쓴다(나무·돌·뼈·가죽·밧줄·잎·흙·껍질). 종류 구분은
//    **투구+장비 실루엣**이 전담한다 — 기존 10종과 겹치면 안 된다.
// ═══════════════════════════════════════════════════════════════════════════

//  되받이 — **때리는 행위에 대가를 매긴다.** 지금 진형에는 이 축이 하나도 없었다.
//  ⚠ `def.guard` 는 보스 14종이 이미 쓰는 기제다(`tickGuard` 가 전 유닛 루프에서
//    돈다 — 보스 게이트가 없다). **코드 0줄.**
//  ⚠ `maxPerFormation: 2` 가 핵심이다. 지금 예고(노란 고리)는 보스 전용이라 화면에
//    **하나뿐**인 것을 전제로 그려진다. 15기가 각자 고리를 띄우면 난장판이 된다.
GAME.UNITS.reflector = {
  key: 'reflector', name: '되받이', art: 'reflector',
  lore: '깨진 껍질을 등에 덧대 웅크리는 법을 배운 알. 때린 쪽이 더 아프다.',
  desc: '가끔 웅크린다. 그동안 받는 피해가 줄고, 때린 적이 대신 아프다.',
  voice: 'stone', voicePitch: 0.94,
  cost: 40, pop: 4, hp: 300, armor: 40, speed: 105, range: 52, damage: 26, cooldown: 1000,
  attack: 'melee', coneDeg: 80, radius: 14, shape: 'shield', weapon: 'shellGuard',
  chase: 200, aggro: 230,
  maxPerFormation: 2,
  guard: { every: 9000, first: 4000, warn: 800, ms: 3000, cut: 0.45, reflect: 0.50 }
};

//  울짱꾼 — **공간을 조각한다.** 전략가가 처음으로 '지형'을 만드는 유닛이다.
//  ⚠⚠ 처음 컨셉은 "길을 막는다"였는데 **전제가 틀렸다** — 이 게임에는 유닛끼리
//    충돌이 없어서 영웅이 그냥 지나간다(실측). 막는 대신 **서 있으면 아프게** 한다.
//    물리로 막는 게 아니라 대가로 밀어내는 것이 이 게임의 언어(예고 원)와 맞는다.
//  ⚠ `auraAlways` 가 필요한 이유는 `js/combat.js` 의 오라 주석에 적어 뒀다 —
//    기본 `moveOnly` 는 움직일 때만 발동해서 고정물에는 한 번도 안 걸린다.
GAME.UNITS.palisade = {
  key: 'palisade', name: '울짱꾼', art: 'palisade',
  lore: '뾰족하게 깎은 말뚝을 땅에 박는다. 박고 나면 그도 거기서 움직이지 않는다.',
  desc: '움직이지 않는 가시 울짱. 곁에 서 있는 적을 계속 갉는다. 공격은 하지 않는다.',
  voice: 'wood', voicePitch: 0.94,
  //  2026-08-23 태현님: "하나도 위협적이지 않아" → 오라 15→36 dps · 반경 74→104 ·
  //  hp 260→380. 원거리 영웅이 아예 안 밟는 자리라 '밟으면 정말 아픈 구역'이어야
  //  배치 축(공간 조각)이 성립한다. 통곡의 탑 AI 는 이 유닛을 안 쓴다(UNIT_ORDER 하위
  //  10종은 수성·대전 전용) — 플레이어 배치만 세지는 방향의 버프다.
  cost: 30, pop: 3, hp: 380, armor: 30, speed: 0, range: 0, damage: 0, cooldown: 1000,
  attack: 'melee', radius: 13, shape: 'square', weapon: 'stakes',
  immobile: true, chase: 0, aggro: 0,
  auraRadius: 104, auraDps: 36, auraAlways: true
};

//  껍질장이 — **선불 방어.** 약초꾼은 맞은 **뒤** 채우고, 이쪽은 맞기 **전** 막는다.
//  ⚠ 회복과 축이 다르다 — 영웅의 한 방 버스트가 무효가 되어 두 박자로 나눠 쳐야 한다.
//  ⚠ 공격력 0 은 약초꾼과 같은 규율이다(안 싸우는 유닛에 피해 스킬을 주면 정체성이 깨진다).
GAME.UNITS.shellwright = {
  key: 'shellwright', name: '껍질장이', art: 'shellwright',
  lore: '깨진 알껍질을 주워 모아 다듬는다. 남의 등에 덧대 주는 것이 그의 싸움이다.',
  desc: '주변 아군에게 껍질 보호막을 씌운다. 스스로는 싸우지 않는다.',
  voice: 'shell', voicePitch: 1.00,
  cost: 40, pop: 4, hp: 150, armor: 20, speed: 100, range: 0, damage: 0, cooldown: 1000,
  attack: 'melee', radius: 12, shape: 'round', weapon: 'shellPlate',
  chase: 60, aggro: 0, spacing: 34,
  ability: { type: 'healBurst', motif: 'shell', cooldown: 11000, telegraph: 500,
             radius: 175, shield: 90, shieldMs: 7000 }
};

//  망치잡이 — **상대의 빌드를 벌준다.** AI 영웅은 예산의 42% 를 방어구에 쓰는데
//  (`tools/defend-curve.js` pickItems), 그 선택을 벌주는 유닛이 하나도 없었다.
//  ⚠ 관통은 방어력을 **깎는** 것이지 무시가 아니다 — 무시로 두면 방어 몰빵이 통째로
//    죽어 선택지가 사라진다(js/combat.js 의 `armorPen` 주석 참조).
//  ⚠ 실루엣: 족장(소뿔 투구)과 **우두머리처럼 보이면 안 된다.** 투구 없이 돌머리 망치만.
//  ── 확장 2차 (2026-08-08) ─────────────────────────────────────────────────
//  ⚠ 스펙의 '단지꾼'을 **벌집꾼**으로 바꿔 적는다. 스펙 자신이 "늪지기가 이미 단지를
//    던지니 말벌집으로 간다"고 물건을 바꿨는데 이름만 단지(壇)로 남아 있었다 —
//    손에 벌집을 들고 이름이 단지꾼이면 그림과 이름이 서로 다른 말을 한다.
GAME.UNITS.hivethrower = { key: 'hivethrower', name: '벌집꾼', art: 'hivethrower',
  voice: 'clay', voicePitch: 1.04,
  cost: 30, pop: 3, hp: 200, armor: 15, speed: 102, range: 50, damage: 20, cooldown: 1200,
  attack: 'melee', coneDeg: 70, radius: 13, shape: 'round', weapon: 'hive',
  chase: 200, aggro: 210,
  //  죽으면 터진다 — **아군도 맞는다.** 그래야 "어디에 세울지"가 뜻을 갖는다.
  //  정예 '폭심'과 같은 배선을 쓰므로 크리도 안 뜨고 고리 이펙트도 똑같다.
  deathBlast: { radius: 118, dmgMul: 3.2 } };

GAME.UNITS.vinewhip = { key: 'vinewhip', name: '덩굴채', art: 'vinewhip',
  voice: 'rope', voicePitch: 1.00,
  cost: 40, pop: 4, hp: 230, armor: 25, speed: 96, range: 58, damage: 22, cooldown: 1300,
  attack: 'melee', coneDeg: 75, radius: 13, shape: 'round', weapon: 'vinelash',
  chase: 220, aggro: 240, maxPerFormation: 2,
  //  원거리 영웅의 **안전거리를 지운다.** 붙여 버리진 않는다(keep) — 겹쳐 서면
  //  서로 안 보이고, 이 게임엔 유닛 충돌이 없어 낀 채로 남는다.
  ability: { type: 'pull', motif: 'rope', cooldown: 10000, telegraph: 600,
             dist: 205, coneDeg: 360, power: 130, keep: 96, damage: 18 } };

//  ── 확장 3차 (2026-08-08) ─────────────────────────────────────────────────
GAME.UNITS.ashthrower = { key: 'ashthrower', name: '잿가루꾼', art: 'ashthrower',
  voice: 'dust', voicePitch: 1.00,
  cost: 40, pop: 4, hp: 190, armor: 20, speed: 100, range: 54, damage: 18, cooldown: 1400,
  attack: 'melee', coneDeg: 70, radius: 13, shape: 'round', weapon: 'ashpouch',
  chase: 190, aggro: 230, maxPerFormation: 2,
  //  스킬을 **못 쓰게** 하는 게 아니라 **아껴 쓰게** 만든다(침묵은 버린 후보다).
  ability: { type: 'ashcloud', motif: 'sand', cooldown: 12000, telegraph: 550,
             radius: 150, cdMul: 1.35, ms: 6000 } };

GAME.UNITS.stonepiler = { key: 'stonepiler', name: '돌쌓이', art: 'stonepiler',
  voice: 'stone', voicePitch: 0.84,
  cost: 30, pop: 3, hp: 240, armor: 30, speed: 92, range: 52, damage: 24, cooldown: 1500,
  attack: 'melee', coneDeg: 70, radius: 14, shape: 'square', weapon: 'cairn',
  chase: 170, aggro: 200,
  //  아군이 쓰러질 때마다 커진다 — "싼 것부터 치운다"는 영웅의 기본 전술을 벌준다.
  //  ⚠ 상한이 없으면 마지막 한 기가 보스가 되어 '오래 버티기'가 배치를 이긴다.
  stackOnAllyDeath: { hp: 22, armor: 4, max: 8 } };

GAME.UNITS.knotter = { key: 'knotter', name: '매듭지기', art: 'knotter',
  voice: 'rope', voicePitch: 0.88,
  cost: 40, pop: 4, hp: 210, armor: 25, speed: 98, range: 50, damage: 20, cooldown: 1400,
  attack: 'melee', coneDeg: 70, radius: 13, shape: 'round', weapon: 'knotrope',
  chase: 180, aggro: 210, maxPerFormation: 1,
  //  묶인 아군끼리 피해를 나눠 진다 — 한 기만 집중해서 끊는 전술을 무효로 만든다.
  //  ⚠ 총량은 안 늘린다(나누기만 한다). 상한 3기 — 진형 전체가 묶이면 광역이 유일한
  //    답이 되어 근접 영웅의 선택지가 사라진다.
  knotRadius: 120, knotShare: 0.5, knotMax: 3 };

GAME.UNITS.emberthrower = { key: 'emberthrower', name: '불씨꾼', art: 'emberthrower',
  voice: 'ember', voicePitch: 1.00,
  cost: 40, pop: 4, hp: 180, armor: 15, speed: 100, range: 150, damage: 16, cooldown: 1500,
  //  ⚠ 처음에 'ranged' 라고 적었는데 **fire() 에 그런 분기가 없다** — 평타가 조용히
  //    사라지고 헛스윙 소리만 났다(유니티 이식에서 공격 타입을 세다가 잡음).
  //    존재하는 타입은 melee/projectile/aoe/targeted 넷뿐이다.
  attack: 'projectile', projectileSpeed: 320, projectileRadius: 6,
  radius: 12, shape: 'round', weapon: 'firepot',
  chase: 150, aggro: 260, maxPerFormation: 2,
  //  던진 자리에 불이 남는다 — 전장이 시간에 따라 좁아진다.
  //  ⚠ 심은 쪽은 안 밟는다(아군까지 태우면 진형이 제 불에 녹는다).
  ability: { type: 'ember', motif: 'ember', cooldown: 9000, telegraph: 650,
             maxRange: 260, radius: 82, ms: 5000, dps: 26, maxZones: 3 } };

GAME.UNITS.hammer = {
  key: 'hammer', name: '망치잡이', art: 'hammer',
  lore: '단단한 것을 깨는 데만 쓰는 돌망치. 느리지만 껍질이든 갑옷이든 가리지 않는다.',
  desc: '느리게 치지만 한 방이 크고, 적의 방어를 절반 넘게 뚫는다.',
  voice: 'stone', voicePitch: 0.74,
  cost: 40, pop: 4, hp: 210, armor: 25, speed: 108, range: 56, damage: 68, cooldown: 1600,
  attack: 'melee', coneDeg: 70, radius: 14, shape: 'square', weapon: 'stoneMaul',
  chase: 250, aggro: 220,
  armorPen: 0.55
};

//  ── 보너스 판 황금알 (2026-08-23 태현님: "20% 확률 보너스 판") ────────────────
//  UNIT_ORDER 에 없다 — 배치·뽑기 불가, 통곡의 탑 보너스 판 전용.
//  아트는 보스 알(bossDragonEgg)을 금색으로 리컬러한 시트(bossGoldEgg.png).
GAME.UNITS.bonusEggGuard = {
  key: 'bonusEggGuard', name: '황금알', art: 'goldegg', noHpBar: true,
  desc: '판이 끝날 때까지 지켜내면 큰 보상을 쏟아낸다.',
  cost: 0, pop: 0, hp: 900, armor: 12, speed: 0, immobile: true,
  range: 0, damage: 0, cooldown: 99999, attack: 'melee', radius: 30,
  chase: 0, aggro: 0, noCount: true
};
GAME.UNITS.bonusEggBreak = {
  key: 'bonusEggBreak', name: '황금알', art: 'goldegg', noHpBar: true,
  desc: '때린 피해만큼 골드가 쏟아진다. 마음껏 부숴라!',
  cost: 0, pop: 0, hp: 1000, armor: 0, speed: 0, immobile: true,
  range: 0, damage: 0, cooldown: 99999, attack: 'melee', radius: 34,
  chase: 0, aggro: 0
};

GAME.UNIT_ORDER = [
  'bayonet', 'rifleman', 'grenadier', 'sniper',
  'shieldman', 'medic', 'sergeant', 'chemtrooper', 'mgnest', 'mine',
  //  ── 3단계 신규 (2026-08-08) ──
  'reflector', 'palisade', 'shellwright', 'hammer', 'hivethrower', 'vinewhip', 'ashthrower', 'stonepiler', 'knotter', 'emberthrower'
];

// 이 유닛의 공격이 **자동명중(회피 불가)** 인가. 지금은 투창병 하나뿐이다.
//
// ⚠ 예전 이름은 `isNonTarget` 이었고 그게 **버그 두 개를 만들었다**(2026-07-30, 둘 다 실측).
//   "논타겟 공격을 한다"는 뜻인데 이름이 "조준 대상이 아니다(= 함정·고정물이다)"로 읽혀서:
//     · `battle.js` 의 껍질 금(체력) 가드가 `!isNonTarget` 이라 **투창병에게만** 금이 갔다
//       — "체력을 읽지 않고 보게 한다"는 이 게임의 문법이 사실상 죽어 있었다(호출 1 → 14).
//     · 새로 만든 발밑 진영 링도 같은 가드를 써서 **호출 0** 이었다(대상 14기 전부 걸러짐).
//   게다가 사용처 전부가 `!GAME.isNonTarget(...)` 이중부정이었다 — 부정 없이 쓰는 곳이
//   하나도 없었다. 그래서 뜻대로 뒤집어 이름을 바꿨다. **되돌리지 말 것.**
//   '함정·지면 고정물인가'를 묻고 싶으면 `GAME.UI.artOf(def).ground` 를 쓴다.
GAME.isAutoHit = function (def) {
  return def.attack === 'targeted';
};

// rangeSpan 이 붙은 정의는 사거리를 맵 대각선으로 채운다.
// units.js 가 config.js 뒤에 로드되므로 여기서 한 번만 계산해 박아둔다.
(function () {
  for (var k in GAME.UNITS) {
    if (GAME.UNITS[k].rangeSpan) GAME.UNITS[k].range = GAME.CONFIG.MAP_SPAN;
  }
})();

// 스탯 막대 표시용. max 는 아래에서 유닛 전체 최댓값으로 자동 채운다.
GAME.STAT_DEFS = [
  { key: '공격력', get: function (d) { return d.damage; }, fmt: function (d) { return d.damage ? String(d.damage) : '—'; } },
  { key: '공격속도', get: function (d) { return d.damage ? 1000 / d.cooldown : 0; }, fmt: function (d) { return d.damage ? (1000 / d.cooldown).toFixed(2) + '/s' : '—'; } },
  { key: '체력', get: function (d) { return d.hp; }, fmt: function (d) { return String(d.hp); } },
  { key: '방어력', get: function (d) { return d.armor; }, fmt: function (d) { return String(d.armor); } },
  { key: '이동속도', get: function (d) { return d.speed; }, fmt: function (d) { return d.speed ? String(d.speed) : '고정'; } }
];

(function () {
  for (var i = 0; i < GAME.STAT_DEFS.length; i++) {
    var sd = GAME.STAT_DEFS[i], max = 0;
    for (var k = 0; k < GAME.UNIT_ORDER.length; k++) {
      var v = sd.get(GAME.UNITS[GAME.UNIT_ORDER[k]]);
      if (v > max) max = v;
    }
    sd.max = max || 1;
  }
})();
