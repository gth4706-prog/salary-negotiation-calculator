window.GAME = window.GAME || {};

// ============================================================================
//  2인 협동 보스전 — 순수 조립 계층 (시즌 2 S-C, 2026-09-03)
//
//  둘 다 컨트롤러, 같은 팀('controller')으로 **세계 보스 층**(호위 진형 포함)을 친다.
//  승 = 보스 사망 · 패 = 둘 다 사망 또는 TIME_MS. 판정은 combat.js `state.coop` 이 한다.
//
//  ## 왜 tower.js `formationFor` 를 그대로 못 쓰나
//  그 함수는 **내 계정**을 읽는다 — Profile(성향), TowerChar(climbSeed·성장 추종),
//  AutoFormation._recent(교리 기억). 두 클라이언트가 각자 부르면 서로 다른 진형이 나와
//  첫 digest 부터 갈린다. 여기서는 같은 부품(AutoFormation.generate · TowerPlan.apply ·
//  Tower.budgetFor/modsFor · 보스 사다리)을 **시드만으로** 부른다:
//   · 예산·배수는 `skipPower=true`(신선한 캐릭터 기준) — 협동 영웅은 탑 성장이 아니라
//     실시간 빌드(ArenaBuild/RtStats)를 쓰므로 그게 맞는 기준이다.
//   · AutoFormation 의 Math.random 은 generate 동안만 시드 난수로 갈아 끼운다(동기,
//     finally 복구). 교리는 시드로 고른다(_recent 기억을 안 탄다).
//   · 보스 층은 층 조건이 없다(towerrule.ruleFor 가 보스 층에 null) — 그대로 따른다.
//   · 세계 전장 규칙은 S-W 의 `TowerCurriculum.fieldFor(floor, seed)` 가 있으면 얹는다.
//
//  ## 록스텝 자리(seat)와 영웅 번호(h)
//  두 사람이 같은 팀이라도 록스텝 큐는 **자리**로 갈린다(방장 = 'controller' 자리 ·
//  손님 = 'strategist' 자리 — 1:1 대전의 팀 라벨과 같은 값이라 전송 계층이 한 비트도
//  안 바뀐다). 명령마다 `h`(0=방장 영웅, 1=손님/봇 영웅)를 실어 `heroOf(seat, h)` 가
//  영웅을 고른다. 봇 파트너(로컬)는 'controller' 자리 큐에 h:1 로 넣는다.
//
//  ⚠ Phaser·씬에 의존하지 않는다 — tools/rt-coop-audit.js 가 sim 샌드박스에 얹어 잰다.
// ============================================================================
GAME.RtCoop = {
  TIME_MS: 180000,
  //  보스 체력 배수(2인 기준). tools/rt-coop-audit.js 가 봇 둘의 승률(목표 60~80%)로 잰다.
  COOP_BOSS_HP_MUL: 1.0,
  COOP_BOSS_DMG_MUL: 1.0,
  //  호위 예산 배율 — 협동 영웅은 신선한 실시간 빌드라 고층 호위를 원래 예산대로 세우면
  //  보스에 닿기도 전에 녹는다. 세계가 올라갈수록 호위를 조금 눌러 "보스전"으로 남긴다.
  ESCORT_MUL: 0.35,
  //  호위 배수는 층 곡선(1+0.012t)을 이 층까지만 태운다 — 200층 폭풍 보스의 호위가
  //  ×3.4 면 실시간 빌드로는 성립하지 않는다(실측은 감사가 찍는다).
  ESCORT_FLOOR_CAP: 40,
  //  호위 공격 배율 — 신선한 실시간 영웅(체력 ~900) 기준. 감사가 승률로 잰다.
  ESCORT_DMG_MUL: 1.0,
  //  보상 골드 = 그 층 골드(TowerRun.goldFor, 보스 배수 포함) × 이 비율.
  GOLD_SHARE: 0.4,
  BOT_LEVEL: 'normal',
  //  ── 영웅 세계 배율 — "그 세계까지 올라온 영웅"으로 세운다 ──────────────────────
  //  협동 영웅은 실시간 빌드(예산 500 드래프트, 성장 없음)라 그대로 두면 60층 보스의
  //  탄막 한 발(120~190)이 체력의 15~20% 다 — 세계 보스·전장 규칙은 그 세계까지 **성장한**
  //  영웅을 전제로 설계됐다(탑은 boss hp 가 atkIndex 를 따라간다). 세계 내용(보스 능력·
  //  전장 규칙·호위)을 깎는 대신 영웅 체력·공격을 세계별 상수로 올린다. 값은
  //  tools/rt-coop-audit.js 가 봇 둘 승률 60~80% 로 잰다. 세계별 스윕(2026-09-03, rep=4)에서
  //  0→100% 가 0.5 폭 안에서 뒤집히므로 그 중간값을 택했다(초원 1.5→25%·2.0→100% 등).
  //  2026-09-03 통합: RT_HERO_MOD 재조정(파수꾼 hp 0.95·ls 0.4·R 오라 0.4) 뒤 봇 둘 승률이
  //  73%→55% 로 내려와 다섯 값을 약 10% 올렸다(rt-coop-audit (f) 로 재확인).
  //  +10% 는 85%(초원·폭풍 8/8) 로 넘쳐서 절반만(+5%) → 65%(26/40), 세계마다 승·패 다 있음.
  //  2026-09-04 재조정: 암살자·주술사 개편(v3.20/3.21)과 아이템 렌즈로 승률이 다시
  //  85%(34/40) 로 올라 게이트가 빨개졌다. 다섯 값을 일괄 −8% 해 목표 대역으로 되돌린다
  //  (개별 세계를 손대면 세계 간 상대 난이도가 흐트러진다 — 일괄이 맞다).
  //  일괄 −8% 뒤 균열·폭풍만 8/8 로 남아(그 둘은 원래 여유가 컸다) 두 값만 한 번 더
  //  −8% 했다 — 「세계마다 승·패가 다 있어야 한다」는 게이트가 그 둘을 지목한다.
  //  ⚠⚠ 2026-09-10 재조정 — **내가 이번 세션에 만든 뺚을 갑는 것**이다.
  //    보스 단독화(BOSS_ESCORT 0) + 보스 보상 강화(×1.23) + 새 리듬(평타 2.5초·
  //    논타겟 5초·궁극 10초)이 협동 보스에도 그대로 걸렸는데, 그쪽 손잡이를
  //    안 만졌다. 실측: 봇 둘 승률 68% → **50%**(rt-coop 관문 실패).
  //  ⚠ 일괄 배수로는 안 맞는다 — ×1.05 면 총합은 75% 로 맞는데 ash·storm 이
  //    8/8(패가 없는 세계)이 된다. 그 둘은 원래 값 그대로 두고 나머지만 올렸다.
  //    결과: 70%(28/40) · meadow 4/8 · mire 4/8 · ash 7/8 · rift 6/8 · storm 7/8.
  //  ⚠⚠ 2026-09-11 다시 한 번 — 영웅 다섯의 정체성 버프(공속·치명타·스킬배수)가
  //    협동에도 그대로 걸려 봇 둘 승률이 70% → **98%**(거의 전승)으로 튀었다.
  //    일괄 ×0.86 으로 63% — 세계마다 승·패가 공존한다(meadow 3/8 … ash 7/8).
  //  ⚠ 이게 **두 번째**다 — 보스를 만져도, 영웅을 만져도 이 표가 같이 움직인다.
  //    영웅·보스 수치를 건드리면 `rt-coop-audit` 을 반드시 같이 돌릴 것.
  //  ⚠⚠ 2026-09-11 2차 — 파수꾼 체력 2000·밟힐, 사냥꾼 공속, 광전사 스킬 1.5배가
  //    또 협동으로 샐다 — 봇 둘 승률 63% → **98%**. 다시 ×0.76 (전반 ×0.86에서 또 내렸다).
  //    **세 번째**다. 영웅이든 보스든 수치를 건드리면 이 표도 같이 움직인다.
  //  ⚠⚠ 2026-09-11 3차 — 능력치 정가제 + 실시간 체력 ×1.62 가 협동에도 그대로 걸렸다.
  //    일괄 ×0.74 로 내리고, **ash 만 따로** 더 낮추었다(그 세계만 8/8 로 패가 없었다).
  //    일괄 배수만으로는 한 세계의 치우침을 못 고친다 — 세 번 헛쥁2해 보고 알았다.
  //  ⚠ 표본이 세계당 8판뿐이라 해상도가 12.5%p 다 — 소수점 둘째까지 맞추려들지 말 것.
  //    (단조도 아니다 — 영웅을 약하게 했는데 승수가 늘는 구간이 있었다. 180초 제한과
  //     보스 페이즈 전환이 섞인다.)
  HERO_WORLD_MUL: { meadow: 1.44, mire: 1.85, ash: 2.28, rift: 2.72, storm: 2.43 },
  scaleHero: function (hu, world) {
    var m = this.HERO_WORLD_MUL[world];
    if (!(m > 0) || m === 1 || !hu || !hu.def) return hu;
    hu.def.damage = Math.round(hu.def.damage * m);
    hu.def.hp = Math.round(hu.def.hp * m);
    hu.maxHp = hu.def.hp;
    hu.hp = hu.def.hp;
    return hu;
  },

  // ── 세계 표 — 열린 세계까지만 고를 수 있다(잠긴 것은 숨기지 않는다) ─────────
  //  ⚠ 해금 기준이 바뀌었다 (2026-09-04 태현님 ⑥): "보스를 고르는 기준은 통곡의탑 깬
  //  기준이 아니라 그냥 협동보스전에서 깼다면 다음꺼 도전할수있게해주면돼."
  //  → **앞 세계를 협동으로 한 번이라도 이기면 다음 세계가 열린다.** 탑 기록·시즌
  //  진입은 지우지 않고 **또 하나의 길**로 남긴다 — 이미 200층을 오른 사람에게
  //  협동을 처음부터 다시 밟게 하는 것은 벌이지 보상이 아니다.
  //  기록은 `RtScore.coopGet(world).wins`(로컬, 세계별). 서버 필드는 아직 없다.
  worlds: function () {
    var S = GAME.Season;
    if (!S || !S.WORLDS) return [];
    var best = 0;
    try { best = (GAME.Tower && GAME.Tower.get && GAME.Tower.get().best) || 0; } catch (e) {}
    var prog = null;
    try { prog = S.progress(1); } catch (e2) {}
    function coopWins(key) {
      if (!GAME.RtScore || !GAME.RtScore.coopGet) return 0;
      try { return (GAME.RtScore.coopGet(key) || {}).wins || 0; } catch (e3) { return 0; }
    }
    var out = [];
    for (var i = 0; i < S.WORLDS.length; i++) {
      var w = S.WORLDS[i], p = prog && prog[i];
      var prev = i > 0 ? S.WORLDS[i - 1] : null;
      var byCoop = i === 0 || (prev && coopWins(prev.key) > 0);
      out.push({
        key: w.key, name: w.name, icon: w.icon || '', from: w.from, floor: w.boss, index: i,
        prevName: prev ? (prev.icon + ' ' + prev.name) : null,
        wins: coopWins(w.key),
        open: byCoop || best >= w.from || !!(p && p.entered)
      });
    }
    return out;
  },
  worldOf: function (key) {
    var ws = this.worlds();
    for (var i = 0; i < ws.length; i++) if (ws[i].key === key) return ws[i];
    return null;
  },
  floorOf: function (key) { var w = this.worldOf(key); return w ? w.floor : 30; },
  label: function (key) {
    var w = this.worldOf(key);
    return w ? (w.icon + ' ' + w.name) : String(key || '');
  },

  //  세계 보스 키 — S-W 가 `TowerCurriculum.worldBossKeyFor(floor)` 를 주면 그것,
  //  없으면 탑 보스 사다리(tower.js BOSS_SCHEDULE).
  bossKeyFor: function (floor) {
    var TC = GAME.TowerCurriculum;
    if (TC && typeof TC.worldBossKeyFor === 'function') {
      try { var k = TC.worldBossKeyFor(floor); if (k && GAME.UNITS[k]) return k; } catch (e) {}
    }
    if (GAME.Tower && GAME.Tower.bossKeyFor) {
      var k2 = GAME.Tower.bossKeyFor(floor);
      if (k2 && GAME.UNITS[k2]) return k2;
    }
    return 'bossChief';
  },
  fieldFor: function (floor, seed) {
    var TC = GAME.TowerCurriculum;
    if (TC && typeof TC.fieldFor === 'function') {
      try { return TC.fieldFor(floor, seed) || null; } catch (e) { return null; }
    }
    return null;
  },

  //  방 이름 페이로드 — 서버(arena-room)는 name 을 24자까지 그대로 보관·목록에 싣는다.
  roomName: function (world, floor) { return 'coop:' + world + ':' + floor; },
  parseRoomName: function (name) {
    var m = /^coop:([a-z]+):(\d+)$/.exec(String(name || ''));
    return m ? { world: m[1], floor: parseInt(m[2], 10) } : null;
  },

  //  결정적 난수(xorshift) — 시드가 같으면 같은 진형.
  _rng: function (seed) {
    var s = (seed | 0) || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return (s >>> 0) / 4294967296;
    };
  },

  // ── 진형 — 그 층의 호위 + 세계 보스 (시드 결정적) ─────────────────────────
  formationFor: function (world, floor, seed) {
    var T = GAME.Tower, AF = GAME.AutoFormation, TC = GAME.TowerCurriculum;
    seed = seed >>> 0;
    var budget = Math.round(T.budgetFor(floor, true) * T.BOSS_ESCORT * this.ESCORT_MUL);
    var unitCap = T.unitCapFor(floor);
    var allowTypes = null, maxUnits = 0;
    if (TC && TC.fullFloor && floor <= TC.fullFloor()) {
      allowTypes = TC.typesFor(floor);
      maxUnits = TC.maxUnitsFor(floor);
    }
    if (!maxUnits || maxUnits > unitCap) maxUnits = unitCap;
    var docs = Object.keys(AF.DOCTRINES || {}).sort();
    var dr = this._rng(seed ^ 0x5eed);
    var doctrine = docs.length ? docs[Math.floor(dr() * docs.length) % docs.length] : undefined;
    var origRandom = Math.random, f;
    Math.random = this._rng(seed);
    try {
      f = AF.generate(budget, null, {
        id: 'coop-' + world + '-' + floor, name: this.label(world) + ' 보스',
        tier: '협동 ' + floor + '층', heroKey: null,
        allowTypes: allowTypes, maxUnits: maxUnits, capUnits: unitCap,
        readMul: 1, doctrine: doctrine
      });
    } finally { Math.random = origRandom; }
    if (GAME.TowerPlan && GAME.TowerPlan.apply) GAME.TowerPlan.apply(f, floor, seed);
    //  질 배수 — tower.js formationFor 와 같은 식(머릿수 상한이 남긴 예산을 스탯으로).
    var spent = 0;
    for (var i = 0; i < f.units.length; i++) {
      var d = GAME.UNITS[f.units[i].type];
      if (d && d.cost) spent += d.cost;
    }
    var qCap = floor <= 10 ? 1.6 : 5;
    f.qualityMul = Math.max(1, Math.min(qCap, budget / Math.max(1, spent)));
    var bossKey = this.bossKeyFor(floor);
    f.units.push({ type: bossKey, nx: 0.5, ny: 0.13 });
    f.boss = bossKey;
    f.field = this.fieldFor(floor, seed);
    f.world = world; f.floor = floor; f.seed = seed; f.coop = true;
    f.escortBudget = budget;
    return f;
  },

  //  호위 배수 — 신선 기준·조건 없음(보스 층). 층은 ESCORT_FLOOR_CAP 까지만.
  escortMods: function (floor) {
    return GAME.Tower.modsFor(Math.min(floor, this.ESCORT_FLOOR_CAP), true, true);
  },
  bossMods: function () {
    var T = GAME.Tower;
    return { hp: T.BOSS_HP_PREMIUM * this.COOP_BOSS_HP_MUL,
             damage: T.BOSS_DMG_PREMIUM * this.COOP_BOSS_DMG_MUL };
  },

  //  진형을 state 에 세운다(전략가 편) + 협동 판정 스위치. 반환: 보스 유닛.
  //  ⚠ 유닛 생성 순서가 곧 결정론이다 — 양쪽이 같은 f 를 같은 순서로 민다.
  spawn: function (state, f) {
    var C = GAME.Combat, mods = this.escortMods(f.floor), boss = null;
    var q = f.qualityMul > 1 ? f.qualityMul : 1;
    var qm = { hp: mods.hp * Math.pow(q, 1.25), damage: mods.damage * Math.pow(q, 0.75) * this.ESCORT_DMG_MUL };
    for (var i = 0; i < f.units.length; i++) {
      var e = f.units[i], def = GAME.UNITS[e.type];
      if (!def) continue;
      var w = GAME.Formations.toWorld(e);
      var u = C.createUnit(e.type, w.x, w.y, 'strategist', def.isBoss ? this.bossMods() : qm);
      state.units.push(u);
      if (def.isBoss) boss = u;
    }
    state.coop = true;
    state.coopTimeMs = this.TIME_MS;
    state.coopWorld = f.world;
    state.coopFloor = f.floor;
    if (f.field && C.setField) C.setField(state, f.field);
    return boss;
  },

  //  피해 기여 추적 — applyDamage 를 감싸 영웅별 `_coopDealt` 를 쌓는다(결과 화면용).
  //  상태를 바꾸지 않는다(결정론 무관). 반환: 원복 함수.
  trackDamage: function () {
    var C = GAME.Combat;
    if (C._coopDmgWrapped) return function () {};
    var orig = C.applyDamage;
    C._coopDmgWrapped = true;
    C.applyDamage = function (unit, dmg, source, state) {
      var before = unit ? Math.max(0, unit.hp) : 0;
      var r = orig.apply(this, arguments);
      if (state && state.coop && source && source.isHero && source.side === 'controller' &&
          unit && unit.side !== source.side) {
        source._coopDealt = (source._coopDealt || 0) + Math.max(0, before - Math.max(0, unit.hp));
      }
      return r;
    };
    return function () { C.applyDamage = orig; C._coopDmgWrapped = false; };
  },

  //  보상 골드(승리 시). 캐릭터가 없으면 0(줄 곳이 없다 — 결과 화면이 그렇게 말한다).
  goldFor: function (floor) {
    if (!GAME.TowerRun || !GAME.TowerRun.goldFor) return 0;
    return Math.max(1, Math.round(GAME.TowerRun.goldFor(floor) * this.GOLD_SHARE));
  }
};

// ============================================================================
//  실시간 대전 준비 흐름 (2026-08-22 태현님 사양)
//
//  "각각 컨트롤러할지 전략가할지 고른 다음, 둘 다 준비 완료하면 같은 골드 수준에서
//   전략가는 배치를 고르고 컨트롤러는 영웅·아이템·스킬을 사는 시간을 1분 줘야 해.
//   그다음 전투 준비 완료하면 게임으로 들어가는 거야."
//
//  ## 왜 씬이 아니라 전역 모듈인가
//  준비 단계에서 컨트롤러는 **상점(TowerShop)을 다녀온다** — 씬이 바뀌는 동안에도
//  상대의 세팅(rtSetup)이 도착할 수 있다. 씬에 상태를 두면 상점을 다녀오는 사이
//  받은 세팅이 유실된다(씬 shutdown 이 NetRoom 콜백을 뗀다). 그래서 교환 상태와
//  타이머를 여기(전역)에 두고, 씬(RtPrep)은 그리기만 한다.
//
//  ## 흐름
//  로비: 역할 선택 → [준비 완료] → 서버 start(seed) → RtFlow.begin() → RtPrep 씬
//  RtPrep: 60초 안에 전략가 = 배치 선택 / 컨트롤러 = 대전 준비창(예산 500)
//          → [전투 준비 완료] → commitMine() → 양쪽 세팅이 모이면 Battle
//  시간이 다 되면 자동 확정(컨트롤러 = 대전 준비창 마지막 구성 · 전략가 = 첫 저장 배치).
// ============================================================================
GAME.RtFlow = {
  //  ── 준비를 두 단계로 (2026-09-11 태현님 ①) ─────────────────────
  //  "유닛선택 10초, 서로 뭐고르는지 보이게하고 상점 60초 이건 서로 모르게"
  //  ⚠ 두 시계를 따로 둔다 — 70초 하나로 두면 «영웅을 55초 고르고 상점을 15초»
  //    가 가능해져 «서로 보이는 구간» 이 늘어난다.
  PREP_HERO_MS: 15000,
  PREP_SHOP_MS: 60000,
  //  ⚠⚠ 2026-12-05 v4 재설계: 연습·봇 판은 **상점 35초**다(영웅 10 + 상점 35 = 45초).
  //    계획서의 판 모양이 45초고, 봇 상대는 기다려 줄 사람이 없다.
  //  ⚠ 사람 대 사람(`PREP_SHOP_MS` 60초)는 **안 건드렸다** — `commitMine` 의
  //    직결 4초 대기와 맞물린 자리라 줄이면 입력 지연이 굳는다.
  PREP_MS: 35000,          //  협동·연습 상점 단계(영웅 10초 뒤)
  phase: 'shop',           //  'hero' | 'shop'
  onPhase: null,           //  씨가 걸어 두는 훅 — 단계가 바뀌면 화면을 다시 짓는다

  active: false,
  myRole: null,
  theirRole: null,
  startMsg: null,
  mySetup: null,
  theirSetup: null,
  deadline: 0,
  _started: false,
  _lastRec: null,
  _lastSeed: null,  //  지난 판 시드 — «전장 그대로» 인지 가리는 데 쓴다

  //  재대결 시드 — **«이 설정 그대로» 는 전장까지 그대로다**(2026-09-13 태현님).
  //  ⚠ 시드 하나가 전장·중립보스·황금알 자리를 전부 정한다. 새로 굴리면 영웅·장비·
  //    스킬을 지켜도 «전장만 딴 판» 이 되어 «같은 판 한 번 더» 가 성립하지 않는다.
  //  ⚠⚠ **이 계산을 씬에 두지 않는다.** 씬 안에 두면 헤드리스 도구가 그 코드를 못 타
  //    «실제 게임과 다른 것» 을 재게 된다(v3.14 에서 소환수 배수로 겪은 그것).
  //    result.js 와 tools/rtprep-audit.js 가 **이 함수 하나**를 부른다.
  //  ⚠ 시드가 없던 옛 판(prev == null)은 새로 굴린다 — 없는 값으로 판을 만들면
  //    양쪽이 서로 다른 전장에 들어간다.
  rematchSeed: function (keep, prev, roll) {
    if (keep && prev !== undefined && prev !== null) return prev >>> 0;
    var r = (typeof roll === 'number') ? roll : Math.floor(Math.random() * 0x7fffffff);
    return ((r | 0) || 1) >>> 0;
  },
  _sameMap: false,  //  이번 판이 지난 판과 **같은 전장**인가(룰렛을 건너뛴다)   //  전투 직전의 임시 빌드 — 재대결 «설정 그대로» 전용

  _rttFrozen: null,
  _p95Frozen: null,
  _tickId: null,

  //  ⚠ `keep` — **재대결 전용**(2026-09-10 태현님 ① "한판 더할때 지금 설정
  //    그대로"). 지난 판의 영웅·빌드·스킬·배치를 그대로 이어받는다.
  //  ⚠ 기본값은 여전히 **전부 초기화**다 — 새 상대와 붙는 판까지 이월되면
  //    "판마다 초기화된 스펙"(2026-08-23 태현님)이라는 약속이 깨진다.
  //  ⚠ 스킬도 같이 이어받는다. «판마다 무작위»(v3.23 ①)와 부딪혀 보이지만
  //    재대결은 «같은 판을 한 번 더» 이라 그쪽이 맞는 드이다(새 판은 새로 굴린다).
  //    결정성은 그대로다 — 굴린 값은 세팅 스냅샷에 실려 양쪽이 같은 것을 본다.
  begin: function (myRole, theirRole, startMsg, keep) {
    var K = keep ? {
      hero: this.myHeroPick || (GAME.ArenaBuild && GAME.ArenaBuild._rtRec && GAME.ArenaBuild._rtRec.heroKey) || null,
      picks: this.myPicks, rollFor: this.myRollFor,
      //  ⚠⚠ **`_rtRec` 은 이 시점에 이미 null 이다** (2026-09-13 태현님 ① 신고).
      //    `maybeBattle` 이 전투에 들어가면서 `rtEnd()` 로 지우기 때문이다. 그래서
      //    «이 설정 그대로» 가 영웅·장비·능력치를 **하나도** 못 이어받고 있었고,
      //    비어 있는 DEFAULT(heroKey: vanguard)가 남아 재대결마다 광전사로 굳었다.
      //    → 전투로 들어가기 직전의 레코드를 `_lastRec` 에 남겨 두고 여기서 되찾는다.
      rec: (GAME.ArenaBuild && GAME.ArenaBuild._rtRec) || this._lastRec || null,
      form: this.lastFormation || null
    } : null;
    this.active = true;
    this.local = false;
    this.coop = null;
    this.botLevel = null;
    this.myRole = myRole;
    this.theirRole = theirRole;
    this.startMsg = startMsg;
    this._seat=GAME.NetRoom.me===GAME.NetRoom.host?'controller':'strategist';
    this._rttWaiting=false; this._rttWaitDone=false;
    this.mySetup = null;
    this.theirSetup = null;
    this.myHeroPick = null;     //  지난 판의 영웅 선택이 새 판에 새지 않게
    this.myRollFor = null; this.myPicks = null;   //  스킬도 판마다 새로 굴린다
    this.theirPick = null; this.theirPickReady = false; this.myPickReady = false;
    //  컨트롤러 — 판마다 **초기화된** 임시 빌드(예산 500 드래프트, 2026-08-24 태현님 ④).
    //  이월 없음 · 저장 안 됨. TowerShop(mode:'arena') 왕복이 전부 여기에 쌓인다.
    if (GAME.ArenaBuild) {
      if (myRole === 'controller') GAME.ArenaBuild.rtBegin();
      else GAME.ArenaBuild.rtEnd();
    }
    //  재대결 — 방금 지운 것을 그대로 되돌려 놓는다(위 `keep` 주석).
    if (K) {
      if (K.hero) this.myHeroPick = K.hero;
      if (K.picks) { this.myPicks = K.picks; this.myRollFor = K.rollFor; }
      if (myRole === 'controller' && K.rec) GAME.ArenaBuild._rtRec = K.rec;
      //  ⚠⚠ **두 곳이 같은 영웅을 가리켜야 한다.** 준비 화면(rtprep)은 «상점에서
      //    영웅을 바꿔 놓고 돌아온 경우» 를 위해 `_rtRec.heroKey` 를 정본으로 읽는데,
      //    여기서 `myHeroPick` 만 되돌리면 그 둘이 어긋나 화면이 레코드 쪽(광전사)을
      //    골라 버린다. 평소에는 `setHeroPick` 이 둘을 같이 쓰므로 안 갈라진다 —
      //    재대결만 그 함수를 안 지나서 생긴 구멍이었다.
      if (myRole === 'controller' && GAME.ArenaBuild && GAME.ArenaBuild._rtRec) {
        if (this.myHeroPick) GAME.ArenaBuild._rtRec.heroKey = this.myHeroPick;
        if (this.myPicks) GAME.ArenaBuild._rtRec.picks = this.myPicks;
      }
      this.lastFormation = K.form;
    } else {
      this.lastFormation = null;
    }
    this._started = false;
    this._rttFrozen = null;
    this._p95Frozen = null;
    //  ⚠ 1:1 은 **영웅 선택부터** 시작한다. 재대결에서 설정을 그대로 이어받았으면
    //    고를 것이 없으므로 바로 상점 단계로 간다(그게 «설정 그대로 한판 더» 의 뜻이다).
    //  ⚠ **같은 전장인가** — 시드가 전장을 정하므로 시드가 같으면 전장이 같다.
    //    같으면 전장 룰렛을 건너뛴다: 이미 아는 답을 4.8초 동안 돌려 보여 주는 것은
    //    연출이 아니라 기다림이다. 양쪽이 같은 값으로 같이 건너뛰므로 록스텝이
    //    어긋날 자리는 없다(한쪽만 건너뛰면 그 시간을 스톨로 먹는다 — rtspin.js 머릿글).
    this._sameMap = !!(K && this._lastSeed !== null && startMsg &&
                       (startMsg.seed >>> 0) === (this._lastSeed >>> 0));
    this.phase = (K && K.hero) ? 'shop' : 'hero';
    this.deadline = Date.now() + (this.phase === 'hero' ? this.PREP_HERO_MS : this.PREP_SHOP_MS);
    var self = this;
    //  ⚠ NetRoom 콜백을 **여기서 쥔다** — RtPrep 이 상점을 다녀와도 안 끊긴다.
    //    Battle 이 시작되면 battle.js 가 다시 가져간다(교대 계약).
    GAME.NetRoom.on.message = function (from, data) {
      if (data && data.type === 'rtSetup' && data.setup) {
        //  ⚠⚠ **관문 넷** (2026-09-13 태현님 ② «한명이 준비완료를 누르면 상대는
        //    준비 안 됐는데도 강제시작»). 예전에는 `rtSetup` 이 오면 **조건 없이**
        //    상대 세팅으로 앉혔다 — 판 식별자도, 보낸 사람도, 지금이 어느 단계인지도
        //    안 봤다. 그래서 **지난 판·지난 방의 세팅 한 장**이 뒤늦게 도착하면
        //    (폰이 깜빡였다 붙으면서 재전송되는 경로가 실제로 있다) 그 자리에서
        //    «상대는 준비됐다» 가 되고, 내가 누르는 순간 전투가 시작된다 —
        //    상대는 아직 상점에 있으므로 그 판은 시작부터 어긋나 있다.
        var _sd = self.startMsg && self.startMsg.seed;
        if (!self.active || self._started) return;
        if (from === GAME.NetRoom.me) return;
        if (data.seed === undefined || _sd === undefined ||
            (data.seed >>> 0) !== (_sd >>> 0)) return;
        if(!data.setup.roundToken || (self.theirSetup && self.theirSetup.roundToken!==data.setup.roundToken)) return;
        self.theirSetup = data.setup;
        self.maybeBattle();
      } else if (data && data.type === 'rtPick') {
        //  ── 영웅 선택 단계 (2026-09-11 태현님) ────────────────────
        //  "게임시작할때 영웅유닛을 뭔고르는지 먼저 선택하는걸 **실시간으로 서로
        //   어디고르는지 보이게**해주고 그다음 넘어가면 상점에서 각자 구매"
        //  ⚠ 선택은 **확정이 아니다** — 고르는 중에도 계속 바뀌고, 그게 보이는 것이
        //    이 단계의 재미다(상대가 망설이는 것까지 보인다). 확정은 `ready` 가 한다.
        self.theirPick = data.hero || null;
        self.theirPickReady = !!data.ready;
        if (self.onPick) self.onPick();
      }
    };
    //  ⚠ 준비 화면은 최대 60초 머무는 자리다 — 폰은 그 사이 화면이 꺼지고 소켓이
    //  끊긴다. 예전에는 그 한 번의 깜빡임으로 판을 통째로 물렀다(협동 "시작하자마자
    //  파트너가 떠났다"의 절반). 되붙는 중(`drop`)이면 기다리고, 정말 끝났을 때만 무른다.
    GAME.NetRoom.on.drop = function () { self._netDrop = true; };
    GAME.NetRoom.on.reopen = function () {
      self._netDrop = false;
      //  끊긴 동안 보낸 내 세팅이 유실됐을 수 있다 — 값 불변으로 다시 보낸다(멱등).
      self.resend();
    };
    GAME.NetRoom.on.close = function (info) {
      if (!info || !info.byUser) self.abort('상대의 연결이 끊겼습니다');
    };
    if (this._tickId) clearInterval(this._tickId);
    this._tickId = setInterval(function () { self._check(); }, 500);
  },

  //  ── 연습 대전(봇) — 방·서버 없이 같은 준비 흐름을 탄다 (v3.0, 2026-09-02) ──
  //  NetRoom 콜백을 **하나도 안 건다.** 상대 세팅은 commitMine 이 봇 세팅으로 채운다.
  local: false,
  botLevel: null,
  //  연습 대전에서 마지막으로 고른 역할 — 결과 화면의 [다시]가 역할을 안 넘기므로
  //  (js/scenes/result.js `beginLocal(this.rtResult.practice)`) 여기서 이어받는다.
  //  ⚠ 협동은 이 기억을 건드리지 않는다(beginLocalCoop 이 저장·복원한다).
  _localRole: null,
  //  ⚠⚠ `myRole` — **기본값이 비대칭이다**(v4 3단계, 2026-12-05). 예전에는 두 역할을
  //    `'controller'` 로 박아 두어, 상대가 없는 사람은 이 게임의 본 모습(진형 vs 영웅)을
  //    **한 번도 볼 수 없었다.** 지금은 인자를 안 주면 「나=컨트롤러 · 봇=전략가」다.
  //  ⚠ 받는 값 셋: `'controller'`(봇이 전략가) · `'strategist'`(봇이 컨트롤러 · 내가
  //    배치로 막는다) · `'duel'`(둘 다 컨트롤러 — 영웅 결투).
  //  ⚠ `'duel'` 을 **막지 않는다**: 2026-08-21 태현님 "컨트롤러끼리도, 전략가가
  //    손님이어도 싸울 수 있어야 한다". 비대칭을 기본값으로 올리는 것이지 컨vs컨을
  //    없애는 것이 아니다. 협동(beginLocalCoop)도 이 값으로 들어온다.
  beginLocal: function (level, myRole) {
    var role = myRole || this._localRole || 'controller';
    this._localRole = role;
    this._sameMap=false;this.lastFormation=null;this.skillCardSeen=false;
    this._rttWaiting=false; this._rttWaitDone=false;
    this.active = true;
    this.local = true;
    this.coop = null;
    this.botLevel = level || 'normal';
    this.myRole = (role === 'strategist') ? 'strategist' : 'controller';
    this.theirRole = (role === 'controller') ? 'strategist' : 'controller';
    this.startMsg = { seed: (Math.floor(Math.random() * 0xffffffff) >>> 0) };
    this.mySetup = null;
    this.theirSetup = null;
    this.myHeroPick = null;
    this.myRollFor = null; this.myPicks = null;
    //  ⚠ 전략가는 영웅 지갑(임시 빌드)을 쓰지 않는다 — `begin()`(네트워크 판)이
    //    역할로 갈라 주는 것과 같은 규칙. 안 갈라 주면 전략가가 상점 레코드를 들고
    //    들어가 일반 대전까지 오염된다.
    if (GAME.ArenaBuild) {
      if (this.myRole === 'controller') GAME.ArenaBuild.rtBegin();
      else GAME.ArenaBuild.rtEnd();
    }
    this._started = false;
    this._rttFrozen = 0;
    this._p95Frozen = 0;
    //  ⚠⚠ 2026-12-05: 예전엔 곧바로 'shop' 이라 **연습 판에서 영웅을 아예 못 골랐다**
    //    (카드가 흐려지고 탭이 안 먹고 준비 완료는 「영웅을 고르세요」만 냈다).
    //    모드를 좁힌 지금은 이 경로가 **기본길**이라 치명적이다.
    //  → 방 판과 같은 리듬을 준다: 영웅 10초 → 상점 35초.
    this.phase = 'hero';
    this.deadline = Date.now() + this.PREP_HERO_MS;
    var self = this;
    if (this._tickId) clearInterval(this._tickId);
    this._tickId = setInterval(function () { self._check(); }, 500);
  },

  //  ── 협동 보스전 (시즌 2 S-C) — 둘 다 컨트롤러, 같은 준비 흐름 ──────────────
  //  coop = { world, floor }. 방 판은 서버 start(seed) 를, 봇 판은 로컬 시드를 쓴다 —
  //  진형은 `RtCoop.formationFor(world, floor, seed)` 가 그 시드로 결정적으로 만든다.
  coop: null,
  _netDrop: false,          //  준비 화면에서 소켓이 끊겼다 되붙는 중인가(화면 문구용)
  beginCoop: function (coop, startMsg) {
    this.begin('controller', 'controller', startMsg);
    this.coop = { world: coop.world, floor: coop.floor || GAME.RtCoop.floorOf(coop.world) };
    //  ⚠ 협동은 영웅 선택 단계를 안 쓴다(둘 다 영웅이고 서로 보여 줄 상대가 없다).
    //    begin() 이 'hero' 로 세워 놓았으므로 여기서 되돌린다 — 안 하면 10초만 주고 넘어간다.
    this.phase = 'shop';
    this.deadline = Date.now() + this.PREP_SHOP_MS;
  },
  beginLocalCoop: function (coop, level) {
    //  협동은 둘 다 컨트롤러다 — `'duel'` 을 **명시**한다(기본값이 비대칭이 된 뒤에는
    //  인자를 비우면 봇이 전략가가 되어 협동이 통째로 깨진다).
    //  ⚠ 연습 대전의 역할 기억은 건드리지 않는다 — 협동을 한 판 하고 나서 연습
    //    [다시]를 누르면 「둘 다 컨트롤러」로 조용히 바뀌어 버린다.
    var keepRole = this._localRole;
    this.beginLocal(level || GAME.RtCoop.BOT_LEVEL, 'duel');
    this._localRole = keepRole;
    this.coop = { world: coop.world, floor: coop.floor || GAME.RtCoop.floorOf(coop.world) };
  },

  remainMs: function () { return Math.max(0, this.deadline - Date.now()); },

  //  영웅 단계 → 상점 단계. 시간이 다 되거나 사람이 [상점으로] 를 누를 때.
  //  ⚠ 되돌아가지 않는다 — 오가면 상대 영웅을 보고 나서 바꾸는 것이 되어
  //    «10초 안에 고른다» 가 의미를 잃는다.
  toShop: function () {
    if (this.phase === 'shop' || !this.active) return false;
    this.phase = 'shop';
    //  ⚠ 2026-12-05: 연습·봇 판은 짧은 시계를 쓴다(`PREP_MS` 35초) — 기다려 줄
    //    사람이 없다. 사람 대 사람은 60초 그대로(입력 지연 얼리는 자리와 맞물린다).
    this.deadline = Date.now() + (this.local ? this.PREP_MS : this.PREP_SHOP_MS);
    if (this.onPhase) this.onPhase();
    return true;
  },

  _check: function () {
    if (!this.active) { this._stopTick(); return; }
    //  시간이 다 되면 내 세팅을 자동 확정한다 — 상대만 기다리는 상태로는 안 넘어간다.
    //  영웅 단계가 끝나면 상점 단계로 — 안 고른 사람은 기본값으로 들어간다.
    if (this.phase === 'hero' && this.remainMs() <= 0) {
      if(!this.coop){if(!this.mySetup)this.commitDefault();return;}
      if (!this.myHeroPick && this.myRole !== 'strategist') {
        var hks = GAME.HERO_ORDER || ['vanguard'];
        this.setHeroPick(hks[0]);
        this.sendPick(hks[0], true);
      }
      this.toShop();
      return;
    }
    if (!this.mySetup && this.remainMs() <= 0) this.commitDefault();
  },

  _stopTick: function () {
    if (this._tickId) { clearInterval(this._tickId); this._tickId = null; }
  },

  //  자동 확정 — 컨트롤러: 대전 준비창의 마지막 구성. 전략가: 첫 저장 배치.
  commitDefault: function () {
    if (this.mySetup || !this.active) return;
    if (this.myRole === 'strategist') {
      var list = GAME.Formations.loadSaved();
      var wanted=this.lastFormation;
      var f = list && (list.filter(function(v){return v.id===wanted;})[0]||list[0]);
      if (!f) { this.abort('저장된 배치가 없습니다'); return; }
      this.commitMine(this.buildStrategistSetup(f));
    } else {
      this.commitMine(this.buildControllerSetup());
    }
  },

  //  세팅 조립 — 양쪽 클라이언트가 이 스냅샷만으로 같은 영웅/진형을 만든다(결정론).
  //  2026-08-23 태현님: "영웅은 모두 초기화된 상태로 서로 골라야 한다" —
  //  대전 상점(예산·아이템)을 접고, 준비 화면에서 고른 영웅 + 기본 스킬픽만.
  myHeroPick: null,
  setHeroPick: function (k) {
    this.myHeroPick = k;
    //  스킬은 **고르는 게 아니라 받는다**(2026-09-04 태현님 ①) — 영웅을 고르는 그
    //  순간 굴려서 준비 화면이 바로 보여 준다. 확정 때 굴리면 무엇을 받았는지 모르는
    //  채로 전투에 들어간다. 같은 영웅을 다시 눌러도 다시 굴리지 않는다(리롤 금지).
    if (this.myRollFor !== k) {
      this.myRollFor = k;
      this.myPicks = GAME.randomSkillPicks ? GAME.randomSkillPicks(k) : GAME.defaultSkillPicks();
    }
    //  임시 빌드에도 같은 영웅을 — 상점(TowerShop)이 rec.heroKey 를 보고 그린다.
    if (GAME.ArenaBuild && GAME.ArenaBuild._rtRec) {
      GAME.ArenaBuild._rtRec.heroKey = k;
      GAME.ArenaBuild._rtRec.picks = this.myPicks;
    }
  },
  myRollFor: null,
  myPicks: null,
  buildControllerSetup: function (heroKey) {
    //  드래프트 반영(2026-08-24 태현님 ④) — 준비 중 상점에서 산 아이템·스킬픽을
    //  세팅 스냅샷에 싣는다. 상점을 안 다녀왔으면 DEFAULT 그대로 = 기본 스펙.
    var rec = (GAME.ArenaBuild && GAME.ArenaBuild._rtRec) || null;
    return {
      role: 'controller',
      heroKey: heroKey || this.myHeroPick || (rec && rec.heroKey) || 'vanguard',
      picks: (rec && rec.picks) || GAME.defaultSkillPicks(),
      items: (rec && rec.items) || {},
      stats: (rec && rec.rtStats) || {}      //  실시간 능력치(행운 포함) — 2026-08-31
    };
  },
  //  전략가 세팅 — 진형 + **경제**(2026-12-05 v4 3단계).
  //  ⚠⚠ 예전엔 진형 목록만 실었다 — `unitLv`·`budget`·`cost` 가 안 실려
  //    **산 유닛 등급을 돈만 내고 못 받았고**(`_rtCompose` 가 읽을 값이 없었다),
  //    「예산 동일화」도 실시간에서는 검사할 숫자 자체가 없었다.
  //  ⚠ 진형 목록은 **집행된 것**으로 바꾼다 — 상한을 넘긴 배치가 그대로 가면
  //    받는 쪽은 깎고 보내는 쪽은 안 깎아 화면이 갈라진다.
  buildStrategistSetup: function (f) {
    var su = { role: 'strategist',
               formation: { name: f.name || '', units: f.units } };
    var AB = GAME.ArenaBuild;
    if (AB && AB.RtStrategist) {
      var pay = AB.RtStrategist.payload(f);
      su.formation.units = pay.units;
      su.unitLv = pay.unitLv;
      su.budget = pay.budget;
      su.cost   = pay.cost;
    }
    return su;
  },

  commitMine: function (setup) {
    if (!this.active || this.mySetup || this._rttWaiting) return;
    //  입력 지연은 여기서 얼리는 rtt 로 정해진다. P2P 직결이 아직 안 붙었으면 서버
    //  경유 rtt(수백 ms)가 판 내내 굳는다 — "렉" 신고의 한 축(2026-09-02). 직결이
    //  붙을 때까지 **최대 1.5초**만 기다렸다가 얼린다(양쪽 같은 규칙이라 안전하고,
    //  기다리는 동안도 준비 시간은 흐른다).
    //  ⚠⚠ 기다리는 시간을 1.5 → **4초**로 늘렸다 (2026-09-04 태현님 ⑧).
    //  실측(두 브라우저): 직결이 붙은 뒤 왕복은 2ms 인데 `delay` 는 6틱(200ms)으로
    //  굳어 있었다 — 확정 시점에 직결이 아직 안 붙어 **서버 경유 왕복(126ms)** 을 얼린
    //  것이다. ICE 협상은 흔히 2~3초가 걸리므로 1.5초는 거의 언제나 짧다. 그 한 번의
    //  이른 확정이 판 전체의 입력 지연을 정한다(얼린 값은 결정론 때문에 못 바꾼다).
    //  준비 화면은 60초라 4초를 더 기다려도 사람에게 비용이 없다.
    if (!this.local && this._rttFrozen == null && GAME.NetRtc && GAME.NetRtc.measurementReady && !GAME.NetRtc.measurementReady() && !GAME.NetRtc._dead &&
        GAME.NetRoom.peers && GAME.NetRoom.peers.length >= 2 && !this._rttWaitDone && (!GAME.NetRtc.supported || GAME.NetRtc.supported())) {
      var selfW = this, waited = 0, match=this.startMsg;
      this._rttWaiting = true;
      var iv = setInterval(function () {
        if(selfW.startMsg!==match){clearInterval(iv);return;}
        waited += 100;
        if (GAME.NetRtc.measurementReady() || GAME.NetRtc._dead || waited >= 4000 || !selfW.active) {
          clearInterval(iv);
          selfW._rttWaiting = false; selfW._rttWaitDone=true;
          if (selfW.active) selfW.commitMine(setup);
        }
      }, 100);
      return;
    }
    //  rtt 는 한 번만 얼린다 — 양쪽이 (내 rtt, 상대 rtt)의 같은 쌍으로 같은 지연을
    //  계산해야 한다. 재전송 때 값이 바뀌면 세션 지연이 갈라져 desync 다.
    if (this._rttFrozen == null)
      this._rttFrozen = Math.max(1,Math.round(GAME.NetRoom.bestRtt()==null?180:GAME.NetRoom.bestRtt()));
    setup.rtt = this._rttFrozen;
    setup.dcMeasured=!!(GAME.NetRtc && GAME.NetRtc.measurementReady && GAME.NetRtc.measurementReady());
    //  ⚠ 지터 계산용 p95 도 **같이 얼려서 싣는다.** 안 실으면 `RT_DELAY_V2` 의
    //    지터가 늘 최소값(8ms)이 되어 «지터를 본다»는 말만 남는다.
    //  ⚠ 양쪽이 같은 값을 봐야 하므로 스냅샷에 실어 보낸다(런타임 참조 금지).
    if (this._p95Frozen == null) {
      var rc95 = GAME.NetRtc && GAME.NetRtc.ready() ? GAME.NetRtc.rttP95Ms : null;
      this._p95Frozen = Math.round(rc95 != null ? rc95 : (this._rttFrozen || 180));
    }
    setup.rttP95 = this._p95Frozen;
    setup.rtScore = GAME.RtScore ? GAME.RtScore.get().score : 0;
    if(!this.local)setup.roundToken=Date.now().toString(36)+'-'+Math.floor(Math.random()*0x1000000).toString(36);
    this.mySetup = setup;
    if (this.local) {
      //  연습 대전 — 상대는 봇.
      //  ⚠ 역할이 비대칭이면 **진형 세팅**을 만든다(`botStrategistSetup`). 스폰은
      //    사람 전략가와 똑같이 `_rtCompose` 가 하므로 battle.js 는 한 줄도 안 바뀐다.
      //    대칭(duel)이면 예전 그대로 영웅 세팅 — 내 영웅과 다른 영웅을 우선 고른다.
      this.theirSetup = (this.theirRole === 'strategist')
        ? GAME.RtBot.botStrategistSetup(this.botLevel, this.startMsg.seed, setup.heroKey)
        : GAME.RtBot.botSetup(this.botLevel, this.startMsg.seed, setup.heroKey);
      this.maybeBattle();
      return;
    }
    //  ⚠ 판 도장 — 받는 쪽이 «이 판의 세팅인가» 를 가릴 수 있게 한다(위 관문).
    GAME.NetRoom.relay({ type: 'rtSetup', setup: setup,
                         seed: this.startMsg && this.startMsg.seed });
    this.maybeBattle();
  },

  //  유실 대비 재전송 — 값 불변으로 그대로 다시.
  resend: function () {
    if (this.mySetup) GAME.NetRoom.relay({ type: 'rtSetup', setup: this.mySetup,
                                           seed: this.startMsg && this.startMsg.seed });
    if (this.myHeroPick) this.sendPick(this.myHeroPick, this.myPickReady);
  },

  //  ── 영웅 선택 단계 (2026-09-11 태현님) ───────────────────────
  //  ⚠ **록스텝과 무관하다.** 이건 준비 화면의 서로 보기일 뿐이고, 판에 쓰이는 값은
  //    여전히 `rtSetup` 스냅샷 하나다. 그래서 이 메시지가 유실돼도 판은 안 갈라진다.
  //  ⚠ 연습·협동(local)에서는 보낼 곳이 없다 — 조용히 지나간다.
  theirPick: null,
  theirPickReady: false,
  myPickReady: false,
  onPick: null,
  sendPick: function (heroKey, ready) {
    this.myPickReady = !!ready;
    if (this.local || !GAME.NetRoom || !GAME.NetRoom.connected) return;
    GAME.NetRoom.relay({ type: 'rtPick', hero: heroKey || null, ready: !!ready });
  },
  //  둘 다 고르고 둘 다 «이거로 할래» 를 누르면 상점으로 넘어간다.
  //  ⚠ 상대를 기다리지 만 만들지 않는다 — 상대가 자리를 비우면 60초를 통째 버리게 된다.
  //    내가 준비되면 혼자도 상점으로 간다(상대 선택은 거기서도 계속 띄운다).
  bothPicked: function () {
    return !!(this.myHeroPick && this.myPickReady);
  },

  maybeBattle: function () {
    if (this._started || !this.active) return;
    if (!this.mySetup || !this.theirSetup || !this.startMsg) return;
    this._started = true;
    this._stopTick();
    //  세팅 스냅샷에 이미 실렸다 — 임시 빌드는 여기서 닫는다(전투·일반 대전 오염 방지).
    //  ⚠ 지우기 **전에** 사본을 남긴다 — 재대결(«설정 그대로»)이 이것으로 되돌린다.
    //    남기지 않으면 다음 판이 빈 DEFAULT 에서 시작한다(위 `begin` 의 K 주석).
    this._lastRec = (GAME.ArenaBuild && GAME.ArenaBuild._rtRec) || this._lastRec || null;
    this._lastSeed = this.startMsg.seed >>> 0;   //  다음 판이 «전장 그대로» 인지 가릴 근거
    if (GAME.ArenaBuild) GAME.ArenaBuild.rtEnd();
    var NR = GAME.NetRoom;
    //  팀 라벨: 방장 = 'controller' 팀 · 손님 = 'strategist' 팀 (역할과 무관한 자리 이름).
    //  연습 대전은 언제나 내가 'controller' 팀 · 지연 2틱(네트워크 없음).
    var meTeam = this.local ? 'controller' : this._seat;
    //  ⚠⚠ **2026-09-09 되돌림 — 여기를 다시 키우지 말 것.**
    //    오전에 "지터를 버퍼가 삼키게" 하려고 세 가지를 한꺼번에 키웠다:
    //      ① rtt 를 중앙값 → p95   ② 두 사람 평균 → **최댓값**   ③ 계수 1.15 → 1.25
    //    셋이 곱해져 입력 지연이 9틱(300ms) → 14~21틱(470~700ms)이 됐고, 태현님이
    //    "움직이고나면 1초있다가 움직여 … 게임을할수가없는 지경"으로 신고했다.
    //    **지연을 늘리는 것은 공짜가 아니다** — 간헐적 스톨을 줄이려다 매 순간을
    //    느리게 만들면 그건 개선이 아니라 다른 종류의 렉이다.
    //  ⚠ 지터가 정말 문제라면 **평균 위에 작게 얹는 것**이 맞지, 기준선을 p95 로
    //    갈아치우는 것이 아니다. 그리고 그 값은 실기기에서 재고 나서 정해야 한다
    //    (`?diag=1` 의 `rt` 줄) — 지금은 그 숫자가 없다.
    //  ⚠ 두 값은 **세팅 스냅샷에 실려 양쪽이 같은 값을 본다** — 결정적이다.
    //    런타임에 한쪽만 delay 를 바꾸면 즉시 갈라진다(미래 틱 합의 프로토콜이 따로 필요).
    //  ⚠⚠ **이름이 `oneWay` 지만 편도가 아니었다** — 두 사람 «왕복»의 평균이다.
    //    록스텝이 요구하는 것은 "상대가 내 입력을 실행 전에 받는가" = **편도**인데,
    //    왕복 전체를 지연으로 잡고 있었으니 **필요한 것의 두 배**를 걸어 온 셈이다.
    //    (2026-09-10 외부 자문이 짚었고, 코드로 확인했다.)
    var rttAvg = ((this.mySetup.rtt || 180) + (this.theirSetup.rtt || 180)) / 2;
    var delay;
    if (this.local) delay = 2;
    else if (rttAvg<=24 && this.mySetup.dcMeasured && this.theirSetup.dcMeasured) delay=2;
    else if (GAME.RT_DELAY_V2) {
      //  ── 새 식 (플래그 뒤) ────────────────────────────────────────────────
      //    편도(rtt/2) + 지터 여유. 상한을 8틱(267ms)으로 낮게 잡는다 — 그보다 큰
      //    지연은 «느린 게임»이지 «안정된 게임»이 아니다(9/10 신고에서 배운 것).
      //  ⚠ 지터는 p95−p50 의 절반으로 잡되 최소 8ms — 0 이면 표본이 모자란 것이지
      //    지터가 없는 것이 아니다.
      var jit = Math.max(8, (Math.max(this.mySetup.rttP95 || rttAvg,this.theirSetup.rttP95 || rttAvg) - rttAvg) / 2);
      delay = Math.max(2, Math.min(8, Math.ceil((rttAvg / 2 + jit) / 33.4) + 1));
    } else {
      //  옛 식 — 되돌릴 자리를 남겨 둔다(A/B 비교용).
      delay = Math.max(3, Math.min(24, Math.ceil(rttAvg * 1.15 / 33.4) + 2));
    }
    var heroKey = this.mySetup.heroKey || this.theirSetup.heroKey || 'vanguard';
    var rt = {
      seed: this.startMsg.seed >>> 0,
      matchId:this.local?'local':(meTeam==='controller'?this.mySetup.roundToken+'-'+this.theirSetup.roundToken:this.theirSetup.roundToken+'-'+this.mySetup.roundToken),
      meTeam: meTeam,
      delay: delay,
      my: this.mySetup,
      their: this.theirSetup,
      local: !!this.local,
      botLevel: this.local ? this.botLevel : null,
      //  협동(S-C) — 세계·층·시드. meTeam 은 여기서 **록스텝 자리**다(둘 다 같은 팀).
      coop: this.coop ? { world: this.coop.world, floor: this.coop.floor,
                          seed: this.startMsg.seed >>> 0 } : null
    };
    this.coop = null;
    this.active = false;
    var sm = GAME.game.scene;
    sm.getScenes(true).forEach(function (s) { sm.stop(s.scene.key); });
    //  ⚠ 장비까지 다 고른 뒤에 **전장 룰렛**을 한 번 돌린다(2026-09-11 태현님).
    //    협동은 전장이 아니라 세계 보스 층이라 건너뛴다.
    //  ⚠ 결과는 이미 시드로 정해져 있다 — 룰렛은 보여 주기만 한다(rtspin.js 머릿글).
    //  ⚠ 전장이 지난 판 그대로면 룰렛을 건너뛴다(2026-09-13 태현님) — 준비 화면이
    //    이미 «전장 OOO (그대로)» 라고 말해 두었다.
    if (GAME.RtSpinScene && !rt.coop && !this._sameMap)
      sm.start('RtSpin', { rt: rt, heroKey: heroKey });
    else sm.start('Battle', { rt: rt, heroKey: heroKey, formationId: null });
  },

  abort: function (msg) {
    this._stopTick();
    if (GAME.ArenaBuild) GAME.ArenaBuild.rtEnd();
    if (!this.active) return;
    this.active = false;
    this.coop = null;
    if (!this.local) {
      GAME.NetRoom.on.message = null;
      GAME.NetRoom.on.close = null;
      GAME.NetRoom.on.drop = null;
      GAME.NetRoom.on.reopen = null;
      GAME.NetRoom.leave(true);
    }
    this.local = false;
    var sm = GAME.game && GAME.game.scene;
    if (sm) {
      var prep = sm.getScene('RtPrep');
      if (prep && prep.scene.isActive()) {
        sm.getScenes(true).forEach(function (s) { sm.stop(s.scene.key); });
        sm.start('Versus');
      }
    }
    this.lastAbort = msg || null;
  }
};
