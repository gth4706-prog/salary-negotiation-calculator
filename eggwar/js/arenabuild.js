window.GAME = window.GAME || {};

// ============================================================================
//  대전 빌드 — **하나의 예산(GAME.Arena.BUDGET)으로 전부 산다.**
//
//  2026-07-30 사용자 지시로 대전이 재설계됐다:
//    · 참여할 때 컨트롤러/전략가를 고른다
//    · 양쪽 예산을 같게 고정한다
//    · 수성의 탑의 **유닛 등급**을 대전으로 가져온다(전략가 쪽)
//
//  2026-08-01 — 통곡의 탑의 아이템·스킬 화면을 그대로 쓰게 바꿨다(아래 절 참조).
//  이때 **능력치 강화는 걷어냈다**(사용자 지시). 그래서 옛 머리말에 있던
//  "TowerRun 가격표를 빌려 쓴다"는 설명도 함께 사라졌다 — 이제 빌려 쓰는 가격표는
//  `UnitLevel.COST`(유닛 등급) 하나뿐이다.
//
//  ⚠ 유닛 등급은 원래 **자기 통화**(수성의 탑 골드)를 쓴다. 대전에는 그런 통화가 없고
//    예산 하나뿐이라 `UnitLevel.levelUp` 을 그대로 부르면 없는 지갑에서 돈을 빼려다
//    조용히 실패한다. 그래서 **가격표만 빌려 쓰고** 지불은 예산으로 한다.
//    가격표를 복제하지 않는 것이 중요하다 — 복제하면 두 모드의 등급 가격이 갈라진다.
//
//  기록은 계정별 하나다. 대전 배치도가 id 당 하나인 것과 짝이 맞는다.
// ============================================================================
GAME.ArenaBuild = {
  KEY: 'asymgame.arenabuild.v1',

  _key: function () { return GAME.Account.current() || 'guest'; },
  _all: function () { return GAME.Store.get(this.KEY, {}); },
  _save: function (rec) {
    if (this._rtRec) { this._rtRec = rec; return; }   // RT 임시 레코드는 저장 안 한다
    var all = this._all();
    all[this._key()] = rec;
    GAME.Store.set(this.KEY, all);
  },

  // ── 실시간 대전 전용 임시 레코드 (2026-08-24 태현님 ④) ──────────────────────
  //  "영웅 고른 다음 무기·능력치 고르는 과정" 을 복원하되 "초기화된 상태" 약속도
  //  지킨다 — 판마다 DEFAULT 에서 새로 시작하고, localStorage 에 안 남기며(위 _save
  //  게이트), 일반 대전(비동기)의 저장 빌드도 안 건드린다. RtFlow.begin 이 켜고
  //  maybeBattle/abort 가 끈다. 켜져 있는 동안 get() 이 이 레코드만 돌려주므로
  //  TowerShop(mode:'arena') 의 구매·스킬픽이 전부 여기로 쌓인다.
  _rtRec: null,
  rtBegin: function (heroKey) {
    this._rtRec = this.DEFAULT();
    this._rtRec.role = 'controller';
    //  실시간 능력치(이 필드가 있어야 구매 가능) — 통곡의 탑 방식 그대로(2026-09-01
    //  태현님: "화면과 기능을 그대로, 행운만 바뀌는거야"): lv = 🎲 누른 횟수,
    //  gain = 굴려서 실제로 받은 누적치, burn = 되팔기 30% 소각분.
    this._rtRec.rtStats = { lv: {}, gain: {}, burn: 0 };
    if (heroKey) this._rtRec.heroKey = heroKey;
    return this._rtRec;
  },
  rtEnd: function () { this._rtRec = null; },

  // ── 2026-08-01 개편 — 대전이 통곡의 탑의 아이템·스킬 화면을 그대로 쓴다 ──────
  //  사용자 지시: "대전도 통곡의 탑에서 업데이트한 아이템UI와 스킬, 전투화면은 모두
  //  가져가야 해. 안 가져오는 건 단 둘 — 모든 스킬은 유사한 밸런스를 가진다,
  //  능력치 업그레이드 기능은 없다."
  //
  //  바뀐 것
  //   · 아이템 카탈로그를 `GAME.TowerShopItems`(4슬롯 × 8단계)로 교체.
  //     **물약 슬롯은 사라지고 장신구가 들어온다**(사용자 확인).
  //   · **능력치 강화 제거.** `stats`/`buyStat`/`sellStat`/`statBonus` 를 걷어냈다.
  //   · 예산을 올렸다(js/arena.js 의 `BUDGET`) — 8단계 아이템은 최고가가 360 이라
  //     300 예산으로는 한 칸도 최상급을 못 채운다.
  //
  //  ⚠ `GAME.ITEMS`(3단계 + 물약)는 **그대로 둔다.** 일반 대전(Select→Draft)과
  //    수성의 탑 AI 자동구매가 계속 쓴다. 대전만 참조를 갈아탄 것이다.
  //  ⚠ 스킬 가격 배수(`GAME.scaleSkillsByPrice`)는 **탑에서만** 걸린다. 대전은 그
  //    함수를 부르지 않으므로 모든 스킬이 표에 적힌 값 그대로다(= 유사 밸런스).
  ITEM_SLOTS: function () {
    return (GAME.TowerShopItems && GAME.TowerShopItems.SLOTS) || [];
  },
  findItem: function (slotKey, itemKey) {
    return GAME.TowerShopItems ? GAME.TowerShopItems.find(slotKey, itemKey) : null;
  },

  DEFAULT: function () {
    return {
      role: null,                                   // 'controller' | 'strategist'
      heroKey: GAME.HERO_ORDER ? GAME.HERO_ORDER[0] : 'vanguard',
      items: { weapon: null, armor: null, boots: null, accessory: null },
      picks: GAME.defaultSkillPicks ? GAME.defaultSkillPicks() : { Q: 0, W: 0, E: 0, R: 0 },
      unitLv: {}                                          // 수성의 탑식 유닛 등급
    };
  },

  get: function () {
    if (this._rtRec) return this._rtRec;              // RT 준비 중엔 임시 레코드만
    var rec = this._all()[this._key()];
    if (!rec) return this.DEFAULT();
    var def = this.DEFAULT();
    if (!rec.items) rec.items = def.items;
    if (!rec.picks) rec.picks = def.picks;
    if (!rec.unitLv) rec.unitLv = {};
    // 옛 기록 정리 — 물약 슬롯과 능력치는 더 이상 존재하지 않는다.
    // 남겨 두면 `heroSpent` 가 없는 카탈로그를 뒤지다 값을 0 으로 세고,
    // 화면의 '남은 예산'이 실제와 어긋난다.
    if (rec.items.potion !== undefined) delete rec.items.potion;
    if (rec.items.accessory === undefined) rec.items.accessory = null;
    if (rec.stats) delete rec.stats;
    return rec;
  },

  setRole: function (role) {
    var rec = this.get();
    rec.role = role;
    this._save(rec);
    return rec;
  },

  // ── 지출 ────────────────────────────────────────────────────────────────
  // 컨트롤러: 영웅 + 아이템 + 능력치 강화
  // 전략가  : 유닛 + 유닛 등급
  // 역할이 다르면 쓰는 항목이 다르지만 **예산 상한은 같다**(GAME.Arena.BUDGET).
  //
  // `statCost`/`statsSpent` 는 **제거했다**(2026-08-01) — 능력치 강화가 없어졌다.
  // 죽은 채로 두면 "대전에도 능력치가 있나"로 읽히고, 지워진 함수를 부르다 터진다.

  // 유닛 등급 가격도 UnitLevel.COST 를 그대로 쓴다.
  unitLvCost: function (lv) {
    var C = (GAME.UnitLevel && GAME.UnitLevel.COST) || [];
    return C[lv] === undefined ? Infinity : C[lv];
  },

  unitLvSpent: function (rec) {
    rec = rec || this.get();
    return this.unitLvMapCost(rec.unitLv);
  },

  //  등급 맵({타입: 렙})의 값 — 레코드가 아니라 **맵**을 받는다.
  //  실시간은 세팅 스냅샷으로 남의 등급 맵을 받으므로(레코드가 없다) 이 입구가 필요하다.
  //  ⚠ 가격은 `unitLvCost`(= `UnitLevel.COST`) 한 곳에서만 나온다 — 복제 금지.
  unitLvMapCost: function (map) {
    var t = 0;
    for (var k in (map || {})) {
      var lv = map[k] || 1;
      for (var l = 2; l <= lv; l++) t += this.unitLvCost(l);
    }
    return t;
  },

  // 컨트롤러 쪽 지출 — 영웅 + 아이템(탑 카탈로그).
  heroSpent: function (rec) {
    rec = rec || this.get();
    var t = (typeof GAME.HERO_BASE_COST === 'number') ? GAME.HERO_BASE_COST : 78;
    t += this.rtStatSpent(rec);              //  실시간 능력치(rtStats 없는 레코드는 0)
    var slots = this.ITEM_SLOTS();
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i].key;
      var key = rec.items[slot];
      if (!key) continue;
      var it = this.findItem(slot, key);
      if (it) t += GAME.TowerShopItems.vsCostOf(it);
    }
    return t;
  },

  // 아이템 착용/해제 — 예산을 넘기면 안 된다. 탑과 달리 **환급 개념이 없다**
  // (대전은 한 판 준비이고 통화가 아니라 예산이라, 되팔기가 아니라 '벗기'다).
  equipItem: function (slotKey, itemKey) {
    var rec = this.get();
    var it = this.findItem(slotKey, itemKey);
    if (!it) return null;
    //  실시간 준비 중엔 단계 상한 위 아이템은 화면에서 걸러지지만, 여기서도 막는다 —
    //  UI 만 거르면 다른 경로(불러오기 등)로 새는 것이 이 저장소의 반복 패턴이다.
    if (this._rtRec && !this.rtItemAllowed(slotKey, itemKey)) return null;
    var prev = rec.items[slotKey];
    rec.items[slotKey] = itemKey;
    if (this.spent(rec) > GAME.Arena.BUDGET) { rec.items[slotKey] = prev; return null; }
    this._save(rec);
    return this.left(rec);
  },

  unequipItem: function (slotKey) {
    var rec = this.get();
    if (!rec.items[slotKey]) return null;
    rec.items[slotKey] = null;
    this._save(rec);
    return this.left(rec);
  },

  // ── 실시간 대전 전용 아이템 효과 배율 (2026-08-31 태현님: "방어구만 올리면
  //    피가 안 단다 … 무조작으로 50% 체력차이만 발생하게") ─────────────────────
  //  탑 카탈로그 수치는 못 깎는다(통곡의 탑 밸런스가 그 위에 서 있다). 실시간만
  //  **효과에 배율**을 걸어 격차를 줄인다. 값은 tools/rt-balance-audit.js 실측으로
  //  잡는다 — 여기 숫자를 바꾸면 그 감사를 반드시 다시 돌릴 것.
  //  2026-08-31 실측 채택(무조작 최악 대진 승자 잔여 50%): 3단 상한 + 이 배율에서
  //  warden balanced vs none = 50% 로 기준선에 정확히 닿는다. speed/흡혈/쿨감은
  //  무조작 결투로 잴 수 없는 축이라 1 로 둔다(3단 값 자체가 작다).
  RT_ITEM_EFF: { damage: 0.4, armor: 0.3, hp: 0.15, speed: 1, lifesteal: 1, cdr: 1 },

  //  실시간에서 **살 수 있는 아이템 단계 상한** (2026-08-31). 탑 카탈로그는 지수라
  //  (10단+ 무기 공+13,500 — 기본 28의 480배) 예산 500으로도 영웅이 다른 생물이
  //  된다. 배율로 깎으면 표기와 실효가 갈라지니, 실시간은 저단계만 판다.
  //  값은 tools/rt-balance-audit.js 가 "무조작 체력차 ≤50%" 로 잡는다.
  RT_TIER_MAX: 3,

  //  ── 실시간 능력치 (2026-08-31 태현님: "아이템 3단뿐이면 능력치도") ──────────
  //  탑의 복권형과 달리 **고정 증가치**다 — 드래프트는 예산 500 안에서 계획을
  //  세우는 자리라 뽑기가 끼면 계획이 안 된다(록스텝 결정론에도 맞다).
  //  luck 은 스탯이 아니라 **구슬 드랍률**이다: 1 렙 = 처치 시 5%, 떨어진 구슬은
  //  **그 행운을 올린 쪽(유발자 팀)만** 주울 수 있다(태현님 사양).
  RT_STATS: {
    damage: { name: '공격력',   add: 6,  cost: 45, max: 5, note: '+6 / 렙' },
    hp:     { name: '체력',     add: 45, cost: 45, max: 5, note: '+45 / 렙' },
    armor:  { name: '방어력',   add: 3,  cost: 40, max: 5, note: '+3 / 렙' },
    speed:  { name: '이동속도', add: 6,  cost: 40, max: 3, note: '+6 / 렙' },
    luck:   { name: '행운',     add: 1,  cost: 35, max: 5, note: '처치 시 구슬 +5% / 렙 (내 팀만 습득)' }
  },
  //  ⚠⚠ **표시 가격과 차감액은 같은 함수에서 나와야 한다** (2026-12-05 · v4 3단계 E).
  //    2026-09-11 ⑤ 「정가제」(구매해도 가격이 안 오른다)로 **청구**는
  //    `RtStats.costOf`(정가 × FLAT_K, 계단 없음)로 바뀌었는데 **회계는 이 함수의
  //    계단(cost + step×lv)에 그대로 남아 있었다.** 두 벌이 갈라진 결과(실측):
  //      · damage 표시 14 고정 / 회계 증분 8·11·14·17·20·23… — 즉 **표시 ≠ 차감**
  //      · 구매 루프는 `left()`(= 회계)로 잔액을 보고 `costOf`(= 정가)로 문턱을
  //        넘으므로, 고렙에서 문턱(14)보다 차감(20+)이 커져 **마지막 구매가 예산을
  //        13~16 넘긴다** → 화면의 「남은 예산」이 음수가 된다.
  //        (`tools/rt-balance-audit.js` 가 15건 초과를 실패로 보고했다.)
  //    → **회계를 정가로 맞춘다.** 태현님이 정한 것은 「가격이 오르지 않는다」이고,
  //      오르는 가격표가 뒤에 하나 더 숨어 있는 상태는 그 지시와 어긋난다.
  //    ⚠ 이 함수와 `RtStats.costOf` 는 **반드시 한 값을 내야 한다** —
  //      `tools/rt-stat-economy.js` ①이 전 능력치·전 레벨에서 그것을 검사한다.
  //      여기 식을 손대려면 `costOf` 를 같이 손대고 그 관문을 다시 돌릴 것.
  rtStatSpent: function (rec) {
    if (!rec || !rec.rtStats) return 0;
    var rs = rec.rtStats;
    //  옛 평면 형태({damage: 렙수})의 스냅샷 — 레거시 가격표로 계산(하위호환).
    //  ⚠ 여기는 `RT_STATS`(2026-08-31 판, cost 35~45)라 **다른 경제**다. 지금 UI 는
    //    이 형태를 만들지 않으므로(구매 경로가 아니다) 정가제와 무관하게 둔다 —
    //    옛 스냅샷의 지출을 지금 가격표로 다시 매기면 그 판의 예산이 달라진다.
    if (!rs.lv) {
      var t0 = 0;
      for (var k0 in rs) {
        var d0 = this.RT_STATS[k0];
        if (d0) t0 += d0.cost * (rs[k0] || 0);
      }
      return t0;
    }
    //  정가제 — 레벨당 `costOf`(계단 없음) × 렙수 + 되팔기 소각분.
    //  ⚠ `levelDown` 의 burn 도 `costOf` 로 계산하므로(paid − back) 환급 산수가
    //    이 식과 정확히 맞는다: 한 렙 내리면 지출이 딱 `back` 만큼 줄어든다.
    var t = rs.burn || 0;
    for (var k in rs.lv) {
      var lv = rs.lv[k] || 0;
      if (lv <= 0) continue;
      var c = this.RtStats.costOf(k);
      if (!isFinite(c)) continue;            //  모르는 키(옛 스냅샷의 지워진 능력치)
      t += c * lv;
    }
    return t;
  },

  //  ── 실시간 능력치 — 통곡의 탑 능력치 탭과 **같은 API** (2026-09-01 태현님) ────
  //  towershop._buildStatsTab 이 GAME.TowerChar 대신 이 객체를 꽂아 쓴다.
  //  가격 곡선·🎲 굴림(0.6~1.4)·등급 배지·이동속도만 되팔기(70%)까지 탑 그대로이고,
  //  지갑만 골드 → 한 판 예산(left)이며 **행운의 뜻만 다르다**(구슬 드랍률).
  //  ⚠ 굴림은 Math.random 이지만 준비 단계(전투 전)라 록스텝 무관 — 결과 누적치가
  //    세팅 스냅샷에 실려 양쪽이 같은 값을 적용한다.
  RtStats: {
    SELL_RATE: 0.70,
    SELLABLE_STATS: { speed: true },
    GRADES: null,          //  탑 것을 그대로 빌린다(_defs 초기화 때)
    _defs: null,
    defs: function () {
      if (this._defs) return this._defs;
      var src = (GAME.TowerChar && GAME.TowerChar.STAT_DEFS) || [];
      var E = GAME.ArenaBuild.RT_ITEM_EFF;
      this._defs = src.map(function (d) {
        var c = {};
        for (var k in d) c[k] = d[k];
        //  ⚠ 실시간은 아이템과 **같은 실효 배율**로 add 를 깎는다(2026-09-02 태현님:
        //    "방어력 좀만 올려도 사냥꾼이 아무리 때려도 못잡음"). 안 깎으면 능력치
        //    방어력이 예산당 아이템의 5배 효율이라(탑 가격표 그대로) 방어 몰빵이
        //    성립한다 — 실측. add 를 깎으면 굴림·배지·기대범위가 전부 따라와
        //    표기 = 실효가 유지된다(굴림 하한 1 은 rollGain 이 지킨다).
        if (d.key === 'damage') c.add = Math.max(1, Math.round(d.add * E.damage));
        if (d.key === 'armor') c.add = Math.max(1, Math.round(d.add * E.armor));
        if (d.key === 'hp') c.add = Math.max(1, Math.round(d.add * E.hp));
        if (d.key === 'luck') c.desc = '레벨당: 처치 시 구슬 드랍 +5% — 내 팀만 줍는다';
        return c;
      });
      this.GRADES = GAME.TowerChar && GAME.TowerChar.GRADES;
      return this._defs;
    },
    statDef: function (key) {
      var D = this.defs();
      for (var i = 0; i < D.length; i++) if (D[i].key === key) return D[i];
      return null;
    },
    //  ⚠⚠ 2026-09-11 태현님 ⑤ — "실시간대전 능력치 구매는 구매한다해서
    //    구매비용이 더 올라가지않게해줘". **계단(step)을 끈다** — 정가로 고정.
    //  ⚠ 탑(TowerChar)은 그대로다 — 거기는 영구 성장이라 오르는 가격이
    //    «무한히 찍지 못하게» 하는 유일한 장치다. 실시간은 판마다 예산이 리셋되고
    //    예산 자체가 상한이라 계단이 두 번 제한하는 셈이었다.
    //  ⚠⚠ 정가 배수 — 계단(step)을 끈 대가로 **정가를 3배**로 올렸다.
    //    계단이 하던 일은 두 가지였는데(① 반복 구매를 비싸게 ② 한 축 몰빙을 막기),
    //    태현님이 빼라고 한 것은 ① 이다. ② 는 정가로도 된다 — 예산 300을 방어에
    //    전부 써도 **방어력 +11**(관문 상한 12)로 예전과 같다(실측).
    //  ⚠ 3.0 은 «예산 300을 방어에 몰아도 열한 번 남지» 에서 역산한 값이다 —
    //    옆 값(1.75·2.1·2.6)은 전부 방어력 +13 이 나왔다.
    //  ⚠⚠ **2026-12-05 (v4 3단계 E) — 1.8 → 3.5. 왜 태현님 값을 바꾸는가.**
    //    1.8 은 2026-09-13 태현님 ④ 「3.0 의 60%」(“개성이 있을듯해” = 능력치를 더
    //    많이 사게)다. 그런데 그 60% 는 **한 번도 효력이 없었다** — 같은 날부터
    //    `rtStatSpent` 가 **계단 가격으로 회계**를 하고 있었고(표시 ≠ 차감, 위 그
    //    함수의 머리말), 구매 루프는 회계로 잔액을 보기 때문에 **실제 구매력은
    //    15렙에 묶여 있었다**(실측 `tools/rt-stat-economy.js sweep`).
    //    즉 60% 로 내린 몫을 숨은 계단이 통째로 걷어가고 있었다.
    //  ⚠ 그래서 회계를 정가로 바로잡는 순간 **같은 K 가 2.0배를 산다**(15렙 → 30렙).
    //    그것은 「가격이 안 오른다」(태현님 ⑤)의 결과가 아니라 **덤**이고, 실측으로
    //    밸런스를 무너뜨린다 — `rt-balance-audit` ② 초과 **30판 → 54판**, 최악 잔여
    //    96% → **99%**, 하드 카운터 88% → 100%. RT 의 모든 손잡이
    //    (`RT_HERO_MOD` 실시간 체력 ×1.62 · `RT_SKILL_MOD` · `RT_SUSTAIN` ·
    //    `RT_ITEM_EFF` · `RT_TIER_MAX`)가 **15렙 구매력 위에서** 잡힌 값이다.
    //  → **구매력을 보존하는 값으로 K 를 다시 잡는다.** 스윕(같은 도구):
    //       K      1.8  2.2  2.6  3.0  3.4  **3.5**  3.6  3.9  4.3
    //       단가    14   18   21   24   27   **28**   29   31   34
    //       렙수    30   23   20   17   15   **15**   14   13   12
    //    3.4·3.5 가 15렙이고 3.5 가 예산을 더 깨끗이 쓴다(498/500 vs 483/500).
    //    실측 확인: 3.5 에서 ② 초과 **23판**(옛 상태 30판보다 오히려 적다 — 옛
    //    빌드는 예산을 13 넘겨 **살 수 없는 세기**였다) · TTK 중앙값 34초(옛 34초와
    //    동일) · 쌍 밖 6/10(옛 7/10). 즉 **경제만 고쳐지고 저울은 제자리다.**
    //  ⚠ 비율 구조(`PRICE_MUL`)는 한 톨도 안 건드렸다 — 능력치끼리의 상대 가격,
    //    즉 태현님이 말한 «개성» 의 축은 그대로다. 바뀐 것은 **절대 눈금**뿐이다.
    //  ⚠⚠ **「능력치를 더 싸게」 를 다시 원하면 이제는 K 를 내리면 정말 싸진다**
    //    (예전엔 안 됐다). 다만 내리는 만큼 TTK 가 짧아지므로 `RT_HERO_MOD` 의
    //    실시간 체력을 같이 재야 한다 — 2026-09-11 3차가 정확히 그 작업이었다.
    //    그 결정은 **밸런스 재구축(4단계) + 태현님 몫**이라 여기서 안 내린다.
    FLAT_K: 3.5,
    PRICE_MUL: { armor: 1.55 },
    costOf: function (key, level) {
      var d = this.statDef(key);
      if (!d) return Infinity;
      //  ⚠ 계단을 끈 대신 **정가를 올렸다**(cost × FLAT_K). 그냥 계단만 끈었더니
      //    같은 예산으로 산 능력치가 1.8배가 돼 `rt-balance` 가 11 → 6 으로 무너졌다.
      //    가격이 **오르지 않는 것**과 값이 싸지는 것은 다른 문제다 — 태현님이 짚은 건 앞쪽이다.
      //  ⚠ K 는 «5회 살 때 옵 가격과 같아지는» 값에서 잡았다(70/40 ≈ 1.75).
      //  ⚠ 방어만 살짝 비싸다(PRICE_MUL) — 가격을 60% 로 내리자 예산 300 을
      //    방어에 다 쓰면 **방어력 +13**(관문 상한 12)이 됐다 — 세 번 돌려 같은 값,
      //    즉 노이즈가 아니다. 나머지 일곱은 그대로 60% 라 «개성» 은 살아 있다.
      return Math.round(d.cost * this.FLAT_K * ((this.PRICE_MUL && this.PRICE_MUL[key]) || 1));
    },
    //  UI 가 읽는 캐릭터 뷰 — gold 자리에 **남은 예산**을 넣는다.
    rec: function () {
      var AB = GAME.ArenaBuild;
      var r = AB.get();
      var rs = (r.rtStats && r.rtStats.lv) ? r.rtStats : { lv: {}, gain: {}, burn: 0 };
      return { stats: rs.lv, statGain: rs.gain, gold: AB.left(r),
               items: r.items, heroKey: r.heroKey };
    },
    statBonus: function (rec) {
      var out = { damage: 0, hp: 0, armor: 0, speed: 0, atkspeed: 0, crit: 0 };
      if (!rec || !rec.statGain) return out;
      for (var k in out) out[k] = rec.statGain[k] || 0;
      //  ⚠ HERO_BASE(영웅별 공짜 선지급)는 안 붙는다 — 그건 탑 캐릭터의 축이고,
      //    실시간 영웅은 "초기화된 스펙" 약속(2026-08-23)이 먼저다.
      return out;
    },
    //  실효(RT_ITEM_EFF 반영) 아이템 보너스 — 요약 막대가 실전값을 말해야 한다.
    itemBonus: function (rec) {
      var AB = GAME.ArenaBuild;
      var ib = AB.itemBonus({ items: (rec && rec.items) || {} }, rec && rec.heroKey);
      var E = AB.RT_ITEM_EFF;
      return { damage: Math.round(ib.damage * E.damage), armor: Math.round(ib.armor * E.armor),
               hp: Math.round(ib.hp * E.hp), speed: Math.round(ib.speed * E.speed),
               lifesteal: ib.lifesteal * E.lifesteal, cdrMul: ib.cdrMul,
               atkspeed: ib.atkspeed || 0, crit: ib.crit || 0, luck: ib.luck || 0,
               spell: ib.spell || 0 };
    },
    luckLevel: function (rec) {
      if (!rec) rec = this.rec();
      return ((rec.statGain && rec.statGain.luck) || 0) + (this.itemBonus(rec).luck || 0);
    },
    critOf: function (pts) { return GAME.TowerChar.critOf(pts); },
    statCeil: function (key, cur) { return GAME.TowerChar.statCeil(key, cur); },
    gradeOf: function (key, gain) { return GAME.TowerChar.gradeOf(key, gain); },
    rollGain: function (key) {
      var d = this.statDef(key);
      if (!d) return 0;
      var val = Math.round(d.add * (0.6 + Math.random() * 0.8));
      return val < 1 ? 1 : val;
    },
    levelUp: function (key) {
      var AB = GAME.ArenaBuild;
      var r = AB.get();
      if (!r.rtStats || !r.rtStats.lv) return null;      //  실시간 준비 중이 아니다
      var d = this.statDef(key);
      if (!d) return null;
      var lv = r.rtStats.lv[key] || 0;
      var cost = this.costOf(key, lv);
      if (AB.left(r) < cost) return null;
      r.rtStats.lv[key] = lv + 1;
      var gain = this.rollGain(key);
      r.rtStats.gain[key] = (r.rtStats.gain[key] || 0) + gain;
      AB._save(r);
      return { rec: this.rec(), gain: gain };
    },
    canSellStat: function (key) {
      var AB = GAME.ArenaBuild;
      var r = AB.get();
      return !!(this.SELLABLE_STATS[key] && r.rtStats && r.rtStats.lv &&
                (r.rtStats.lv[key] || 0) > 0);
    },
    sellStatBack: function (key) {
      var AB = GAME.ArenaBuild;
      var r = AB.get();
      var lv = (r.rtStats && r.rtStats.lv && r.rtStats.lv[key]) || 0;
      if (lv <= 0) return 0;
      return Math.floor(this.costOf(key, lv - 1) * this.SELL_RATE);
    },
    levelDown: function (key) {
      var AB = GAME.ArenaBuild;
      var r = AB.get();
      var d = this.statDef(key);
      if (!r.rtStats || !r.rtStats.lv || !d || !this.SELLABLE_STATS[key]) return null;
      var lv = r.rtStats.lv[key] || 0;
      if (lv <= 0) return null;
      //  빼는 양은 그동안 받은 것의 평균(탑 levelDown 주석 그대로 — 마지막 굴림은
      //  어디에도 안 남는다). 소각분(30%)은 burn 에 쌓아 spent 계산이 맞게 한다.
      var per = (r.rtStats.gain[key] || 0) / lv;
      var paid = this.costOf(key, lv - 1);
      var back = this.sellStatBack(key);
      r.rtStats.lv[key] = lv - 1;
      r.rtStats.gain[key] = Math.max(0, Math.round((r.rtStats.gain[key] || 0) - per));
      r.rtStats.burn = (r.rtStats.burn || 0) + (paid - back);
      AB._save(r);
      return { rec: this.rec(), back: back, lost: Math.round(per) };
    }
  },
  rtItemAllowed: function (slotKey, itemKey) {
    var list = (GAME.TowerShopItems && GAME.TowerShopItems.CATALOG[slotKey]) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].key === itemKey) return i < this.RT_TIER_MAX;
    }
    return false;
  },

  // ══════════════════════════════════════════════════════════════════════════
  //  실시간 전략가의 지갑 — **계약으로 만든다** (2026-12-05 · v4 3단계 E)
  //
  //  1단계 진단이 실측으로 잡은 두 결함을 같이 푼다. 하나만 고치면 안 된다:
  //   ② **유닛 등급을 돈만 내고 못 받았다.** 비동기 경로는 `UnitLevel.createUnitAt`
  //      으로 구매 등급을 세우는데(js/scenes/battle.js 진형 루프) `_rtCompose` 는
  //      `unitLv` 를 안 읽고 `buildStrategistSetup` 도 안 실었다. 그런데 구매는
  //      같은 예산에서 나간다(js/scenes/build.js `BUDGET - unitLvSpent`) —
  //      **강화를 사면 세울 유닛만 줄고 아무것도 안 세졌다.**
  //   ③ **「예산 동일화」(CLAUDE.md)가 실시간에 구현돼 있지 않았다.** `_rtCompose`
  //      가 비용을 검사하지 않아 저장된 배치를 그대로 썼다.
  //  ⚠⚠ **②를 ③ 없이 고치면 그건 수리가 아니라 전략가 버프다** — 돈만 내던 등급이
  //    갑자기 효력을 갖는데 상한이 없으면 총 전투력이 공짜로 오른다. 그래서 한 묶음이다.
  //
  //  무엇을 같게 하나 — **「같은 숫자」가 아니라 「한 숫자에서 나온다」**.
  //   · 두 역할의 지갑은 **다른 통화**다(영웅+아이템+능력치 ↔ 유닛+등급). 1단계
  //     실측에서 비대칭 판의 무게중심은 **전략가 예산 220** 근처였다
  //     (120→99% · 220→53% · 500→2% 컨트롤러 승률). 즉 500 끼리 맞추는 것은
  //     「같은 돈」이지 「같은 전투력」이 아니다.
  //   · 그래서 **환율**을 하나 둔다(`ROLE_K`). 동일화의 뜻은 「두 상한이 같은
  //     `Arena.BUDGET` 에서 나오고, 그 관계가 코드에 **한 곳으로** 적혀 있다」다.
  //   · ⚠⚠ **그 환율의 값은 지금 정하지 않는다(1.00 = 오늘의 제품).** 220 을 낸
  //     측정은 하네스 컨트롤러가 **손이 묶인 상태**에서 잰 것이다 — 1단계가
  //     `order.type:'attack'` **수행 0회 / 버려짐 424회**(대칭 대조군 303/0)를
  //     보고했다. 그 숫자로 0.44 를 박으면 **하네스의 무능을 제품 밸런스로 굳힌다.**
  //     조종이 좋아지면 문턱이 통째로 밀린다는 것은 이 저장소가 2026-07-31 에
  //     이미 규율로 정했다(「절대 승률로 합격을 안 매긴다」).
  //   → 지금 들어가는 것은 **기제와 계약**이고, 숫자는 L 갈래가 봇 컨트롤러를 고친
  //     뒤 **4단계(밸런스 재구축)** 가 교차 예산 실측으로 정한다. 그 자리를
  //     `tools/rt-role-economy.js` 가 관문으로 못박아 둔다(1.00 이 아니게 되면 빨개진다).
  // ══════════════════════════════════════════════════════════════════════════
  RtStrategist: {
    //  전략가 상한 = `Arena.BUDGET × ROLE_K`. 1.00 = 오늘의 제품(둘 다 500).
    ROLE_K: 1.00,
    cap: function () {
      return Math.max(0, Math.round(GAME.Arena.BUDGET * this.ROLE_K));
    },

    //  진형에 놓인 유닛의 값 — `Formations.cost` 와 **같은 함수**를 쓴다(복제 금지).
    unitCost: function (units) {
      return GAME.Formations.cost({ units: units || [] });
    },

    //  전략가 총 지출 = 놓인 유닛 + 유닛 등급. `ArenaBuild.spent`(전략가 분기)와 같은 셈.
    totalCost: function (units, unitLv) {
      return this.unitCost(units) + GAME.ArenaBuild.unitLvMapCost(unitLv);
    },

    //  ── 상한 집행 — **순수 함수여야 한다** ────────────────────────────────────
    //  ⚠⚠ 록스텝: 양쪽 클라이언트가 **같은 스냅샷으로 같은 결과**를 내야 한다.
    //    그래서 난수·시각·저장소를 한 톨도 안 읽는다(정렬 tie-break 까지 결정적).
    //  깎는 순서: **등급을 먼저 내리고 유닛은 마지막에 뺀다.**
    //    등급은 숫자고 유닛은 사람이 화면에 놓은 물건이다 — 보이는 것을 지킨다.
    //    (`BuildScene._trimToBudget` 이 「맨 뒤 유닛을 뽑는다」로 혼란을 낸 전례가 있다.)
    enforce: function (units, unitLv, cap) {
      var AB = GAME.ArenaBuild;
      units = (units || []).slice();
      var lv = {}, k;
      for (k in (unitLv || {})) if (unitLv[k] > 1) lv[k] = Math.min(unitLv[k], (GAME.UnitLevel && GAME.UnitLevel.MAX) || 5);
      if (!(cap > 0)) cap = this.cap();
      var droppedLv = 0, droppedUnits = 0, guard = 0;

      //  ① 등급부터 — 가장 높은 렙을 한 단 내린다(동값이면 타입 키 사전순).
      while (this.totalCost(units, lv) > cap && guard++ < 400) {
        var keys = Object.keys(lv).sort();
        var top = null;
        for (var i = 0; i < keys.length; i++) if (!top || lv[keys[i]] > lv[top]) top = keys[i];
        if (!top) break;
        lv[top] -= 1;
        if (lv[top] <= 1) delete lv[top];
        droppedLv++;
      }
      //  ② 그래도 넘치면 유닛을 맨 뒤부터 뺀다.
      while (units.length && this.totalCost(units, lv) > cap && guard++ < 400) {
        units.pop();
        droppedUnits++;
      }
      return { units: units, unitLv: lv, cost: this.totalCost(units, lv), cap: cap,
               droppedLv: droppedLv, droppedUnits: droppedUnits };
    },

    //  ── 세팅 스냅샷에 실을 경제 칸 ──────────────────────────────────────────
    //  `{ unitLv, budget, cost }` 를 돌려준다. 셋 다 **상대에게 가야** 한다 —
    //  unitLv 는 양쪽이 같은 등급으로 세우기 위해(록스텝), budget·cost 는 받는 쪽이
    //  **검산**할 수 있게(스냅샷은 망에서 오는 값이라 믿을 수 없다).
    //  f = 저장된 배치도. 자기 등급 맵은 레코드에서 읽고(내 구매), 배치도에 실려 온
    //  등급(원격 행 `fromRemote` 가 싣는다)이 있으면 그것을 우선한다.
    payload: function (f) {
      var AB = GAME.ArenaBuild;
      var units = (f && f.units) || [];
      var src = (f && f.unitLv) || (AB.get() || {}).unitLv || {};
      var e = this.enforce(units, src, this.cap());
      return { unitLv: e.unitLv, budget: e.cap, cost: e.cost,
               units: e.units, trimmed: !!(e.droppedLv || e.droppedUnits) };
    }
  },

  //  ── 실시간 전용 영웅 보정표 (2026-09-02 · 대격변 v3 W3) ─────────────────────
  //  heroes.js 는 탑·수성·비동기 대전이 같이 쓰는 한 벌이라 못 깎는다. 실시간 1:1 은
  //  진형 없이 영웅끼리 붙는 판이라 축이 다르다 — 파수꾼은 "여럿을 오래 버틴다"로
  //  잡힌 영웅인데 1:1 에서는 최고 유효체력(1340) + 최고 스킬 dps(24.6) + 흡혈이
  //  전부 이득이 된다. 실측(tools/rt-balance-audit.js 스킬 결투, 보정 1.0):
  //    같은 빌드 영웅 대진 12/12 파수꾼 승 · 파수꾼 vs 광전사 잔여 30~42% ·
  //    무장비 상대 최악 잔여 76%(warden/balanced vs vanguard/none) → 기준 ② 실패.
  //  값은 그 감사가 정한다 — 여기 숫자를 바꾸면 반드시 다시 돌릴 것. 기본 1.0.
  //  applyToHeroRt 첫머리에서만 곱한다(실시간 영웅에게만 — 다른 모드는 이 함수를 안 부른다).
  //
  //  2026-09-02 채택 근거(스킬 결투 156판, 양쪽 소진 빌드 90판 기준 ②):
  //    hp·damage 축은 안 듣는다 — hp 0.85 → 초과 10판 그대로, damage 0.85 → 방어 몰빵
  //    거울전이 88초 무승부(더 못 잡게 된다). 초과 대진이 전부 "방어 몰빵 vs 파수꾼 공격/
  //    균형"이라 원인은 화력이 아니라 **유지력**(흡혈 0.15 이 공격 능력치를 타고 자란다).
  //    | 손잡이                                   | ② 초과 | 최악 잔여 | 같은 빌드 승수(광/사/파) | 파수꾼 방어 거울전 TTK |
  //    | 없음(연계막 RT_SUSTAIN 전)                |  10판 |   73%   | 8 / 0 / 16              | 84초 |
  //    | 연계막 RT_SUSTAIN 만(combat.js)           |   3판 |   59%   | 10 / 0 / 14             | 59초 |
  //    | + lifesteal 0.6                          |   1판 |   58%   | 13 / 0 / 11             | 49초 |
  //    | + lifesteal 0.6 · armor 1.1              |   0판 |   55%   | 12 / 0 / 12             | 51초 |
  //    | **+ lifesteal 0.5 · armor 1.1 (채택)**    |   0판 |   53%   | 12 / 0 / 12             | 50초 |
  //    흡혈을 깎은 만큼 방어를 조금 돌려줘 정체성('안 죽는 것')은 두께로 남긴다.
  //  ⚠ 사냥꾼 0승은 하네스가 사냥꾼을 근접 거리에 **세워 두고**(카이팅 없음) 재기 때문 —
  //    실전 사냥꾼의 축은 '안 맞는 것'이라 여기 숫자로 사냥꾼을 버프하면 안 된다.
  //  ⚠⚠ 2026-09-11 — 태현님 «버프 방향성»(영웅 다섯의 정체성) 뒤 **전면 재산출**했다.
  //    정체성을 날카롭게 하면 상성도 날카로워져 관문이 연쇄로 깨졌다(7/11 까지 떨어졌다).
  //    스윙 순서가 곳 근거다 — 한 번에 하나씩만 움직였고, 매번 «지는 쪽이 누구인가» 를 읽었다:
  //      · TTK 13.5초(목표 18~45) — 버프가 전부 화력 쪽이라 판이 짧아졌다 → **실시간 체력 ×1.30**
  //        (탑은 안 건드린다 — 그게 이 표가 존재하는 이유다). 18초로 돌아왔다.
  //      · 남은 구멍은 전부 **방어형 주술사가 공짜밥**이었다(평타 16→12 + 소환 감쇠).
  //        상대를 깎는 대신 **주술사를 버티게** 했다(hp 1.90 · armor 1.45) — 상대를 깎으면
  //        다른 대진이 대신 깨졌다(암살자 다섯 번 스윙이 전부 9/11 에서 멈춘 이유).
  //      · 마지막 2판(ranger/armorMax vs warden/balanced 58%)은 **이 파일이 이미 적어 둔**
  //        그 대진이고, 기록된 해법(파수꾼 hp)으로 그대로 풀렸다 — 1.12 → **1.04**.
  //  ⚠⚠ 2026-09-11 3차 — 능력치 정가제(태현님 ⑤)로 같은 예산이 더 많이 사져
  //    TTK 가 17초로 내려갔다 → 실시간 체력 ×1.40 → **×1.62**(파수꾼만 0.76).
  //  ⚠ 남은 관문 3건은 어제와 같은 **방어 몰빙 주술사** 묶음이다(거울전 99% ·
  //    사냥꾼이 못 잡는다). 마력 렌즈를 2.5→4.0→5.5 로 올려 봤지만 한 칸도 안 움직여
  //    되돌렸다 — 원인은 «공격 빌드가 값어치 없다» 가 아니라 «단단한 소환사를
  //    못 죽인다» 이다. 제대로 풀려면 주술사 아이템 렌즈를 다시 짜야 한다.
  //  ⚠ 파수꾼 흔혈 0.4→0.28: 그의 광역기가 주술사 소환수 무리를 치면 «대상 수 비례»로
  //    흔혈이 증폭된다(이 저장소가 AOE_LIFESTEAL 에서 이미 잡은 기제). 소환 영웅이 둘이라 더 산다.
  //  ⚠⚠ 2026-09-11 2차 — 파수꾼 체력 2000·밟힐, 주술사 평타 무력화 뒤 **전면 재산출**.
  //  ⚠⚠ 그보다 먼저 — **관문이 주술사를 평타만으로 재고 있었다.** rt-balance-audit 의
  //    autoSkills 가 `damage>0||dps>0` 로 소환 스킬을 통째 걸러냈다(2026-09-10 에
  //    rt-hero-matrix 에서 고친 것과 **같은 버그가 두 번째 도구에** 있었다).
  //    고치니 교차 대진 80판 주술사 **0승 → 32승**. 즉 2026-09-03 에 적은 `damage: 3.0`
  //    은 제품이 약해서가 아니라 **도구가 그의 화력을 안 세서** 붙은 값이었다.
  //    그 값을 이제 내린다(3.4 → 2.0) — 태현님 지시("평타는 정말 약하게")와도 맞는다.
  //  · 실시간 체력 ×1.40 — 영웅 버프로 TTK 가 15초로 짧아졌다(목표 18~45).
  //  · 파수꾼만 **0.66** — 기본 체력이 1000→2000 으로 두 배가 됐기 때문이다.
  //    탑은 지시대로 2000 으로 두고(그 체감을 원하셨다), 실시간만 여기서 줄인다.
  //  ⚠ 남은 관문 2건은 전부 **방어 몰빙 주술사**다(거울전에서 armorMax 가 balanced 를
  //    잔여 98% 로 이긴다). 원인이 구조적이다 — 평타가 약해졌으니 공격 아이템이
  //    가치가 없고, 그러면 방어가 언제나 정답이 된다. 마력을 소환수 화력에도
  //    붙였지만(js/combat.js) 모자란다 — 제대로 풀려면 주술사 아이템 렌즈를 다시 짜야 한다.
  RT_HERO_MOD: {
    vanguard: { hp: 1.62, damage: 0.78, armor: 1.00, speed: 1.00, lifesteal: 1.00 },
    ranger:   { hp: 1.85, damage: 1.00, armor: 1.00, speed: 1.00, lifesteal: 1.00 },
    //  2026-09-03 시즌2 재조정 — S-E 가 파수꾼 R 오라의 `u.damage` NaN(8/23~9/2 열흘간
    //  궁극 피해 0)을 고치자 위 값(armor 1.1·ls 0.5)이 ② 를 다시 깼다(warden vs shaman/armorMax
    //  67%). 스윕 18종(scratchpad/sweepR) 끝에 11/11 을 만든 조합만 채택:
    //    R 오라 dps 0.4(RT_SKILL_MOD) 가 ③ 을 풀고, 남은 ②(ranger/armorMax vs warden/balanced
    //    57~60%·2~5판)는 armor 1.1→1.0·ls 0.4 로 2판까지, **hp 0.95** 가 마지막 2판을 지웠다.
    //    (dmg 0.95 는 안 듣고, R dps 0.3 도 0.4 와 같다 — 잔여는 오라가 아니라 몸 두께였다.)
    warden:   { hp: 0.76, damage: 1.00, armor: 1.00, speed: 1.00, lifesteal: 0.28 },
    //  시즌2 신규 둘(S-H) — 방어 몰빵 빌드가 하네스에서 못 잡는다(shaman/armorMax 승자 잔여
    //  66% · assassin/armorMax 64%). damage 1.2 로 초과 15판 → 1.3 에서 0판. hp 축은 안 듣는다.
    //  ⚠ 2026-09-03 주술사 스킬 전면 재설계 후 1.3 이 다시 깨졌다 — 평타 22→16(다섯 중
    //    최저)에 Q/W/E/R 를 전부 소환/버프형으로 바꾸자 직접피해 스킬이 하나도 안 남아
    //    RT 1v1 에서 사실상 화력이 없어졌다(같은 빌드 교차 대진 80판에서 **0승**,
    //    ② 최악 vanguard/dmgMax 승자 86%). Q/E 쿨(11~14초)이 결투 길이(TTK 중앙값
    //    18~26초)보다 길어 소환수가 한두 기 붙는 정도로는 못 메운다 — RT 전용 배율로
    //    보정한다(탑 밸런스는 heroes.js 값 그대로, 이 표만 실시간에 적용).
    //    스윕(damage 1.5~3.2 · hp/armor/lifesteal 조합, lifesteal 은 기본값 0 이라 배율이
    //    안 듣는다): damage 단독 3.0 에서 ①~⑤ 전항목 통과(2.9 는 ②가 55% 로 아슬아슬,
    //    hp·armor 를 더해도 damage 축 없이는 안 풀린다 — 실측으로 확인). 그 결과 실효
    //    dps 16×3.0/0.9=53.3 로 다섯 중 가장 높아지지만, 교차 대진 승수도 vanguard 30·
    //    ranger 2~8·warden 23·**shaman 6**·assassin 19 로 "여전히 최하위권이지만 0승은
    //    아니다"가 된다 — 탑에서는 여전히 최저 dps(17.8) 그대로다.
    shaman:   { hp: 1.62, damage: 2.00, armor: 1.00, speed: 1.00, lifesteal: 1.00 },
    assassin: { hp: 1.85, damage: 1.30, armor: 1.00, speed: 1.00, lifesteal: 1.00 }
  },

  //  실시간 전용 스킬 배율표 — 스킬 이름 → { damage, shield, heal, dps }. combat.js
  //  `_castSkillInner` 가 **pvpRealtime 일 때만** 읽는다(궁극 하한 뒤, 표에 없으면 1.0).
  //  heroes.js 의 표는 탑 밸런스가 그 위에 서 있어 못 깎으므로 실시간만 여기서 만진다.
  //  값은 tools/rt-balance-audit.js 스킬 결투가 정한다(근거는 그 항목 주석에).
  //  파수꾼 R 오라 3종 — 실시간에서만 dps 0.4(2026-09-03, 위 RT_HERO_MOD 주석의 스윕).
  //  탑에서는 그대로다(탑은 궁극이 정체성이고, 실시간 1:1 에서만 "못 잡는다"가 된다).
  RT_SKILL_MOD: { '파수 구역': { dps: 0.4 }, '경계 화톳불': { dps: 0.4 }, '불굴의 구역': { dps: 0.4 } },

  //  ── 기습 일격의 실시간 감쇠 (2026-09-04 암살자 닌자 개편) ────────────────────
  //  은신 해제 타격 ×2.0~3.2 는 **탑 기준**으로 잡은 값이다. 1:1 실시간에서는
  //  그 한 방이 판을 그대로 끝내 `rt-balance ②`(승자 잔여 ≤55%)가 깨졌다
  //  (실측: 승자 잔여 62% · 초과 4판). 파수꾼 R 오라와 같은 처리 —
  //  **탑은 그대로 두고 실시간만** 여기서 깎는다.
  //  ⚠ 배수 전체가 아니라 **초과분**만 줄인다(2.0 → 1+1.0×k). 배수 자체에 곱하면
  //    k=0.5 일 때 1.0 아래로 내려가 기습이 오히려 약해지는 구간이 생긴다.
  RT_AMBUSH_K: 0.5,

  //  ── 소환의 실시간 감쇠 (2026-09-10 태현님 "주술사가 너무 쓸") ───────────
  //  소환수 수치는 **탑 기준**이다. 탑은 적이 여러기라 소환수가 분산되고 성장
  //  추종(`summonModsFor`)이 난이도와 같이 오른다. 실시간 1:1 은 둘 다 없다 —
  //  상대가 하나라 무리가 **한 명에게 전부** 붙고, 성장이 없으니 상대만 그대로다.
  //  실측(`rt-hero-matrix`, 시드 6 × 자리 2): 주술사 승률 **100%** · 잔여 체력 71% ·
  //  판이 4.7~7.4초에 끝난다(다른 영웅끼리는 14~27초). 태현님 체감 그대로다.
  //  ⚠ 파수꾼 R 오라·기습 일격과 **같은 처리** — 탑은 한 줄도 안 건드리고 실시간만 깎는다.
  //  ⚠ 소환 **수**를 줄이지 않는다. 수를 줄이면 "무리를 부른다"는 주술사의 정체성이
  //    사라진다. 한 기씩의 **체급**만 낮춘다 — 여전히 무리가 나오고, 다만 녹는다.
  //  채택값 — 승률이 아니라 **판 길이와 잔여 체력**로 고른다. 하네스의 자동조종은
  //  무리를 헤치는 법을 모르고 그대로 걸어들어가서 주술사의 **이기느냐**는 과대평가된다.
  //  대신 «몇 초에 끝나느냐 · 이긴 쪽이 얼마나 멀줥하냐» 는 조종 편향이 작다.
  //    전:  4.7초 · 잔여 70% · 다른 넷이 전부 0:12   ← 태현님 체감과 같다
  //    후: 13.2초 · 잔여 37% · 파수꾼과 6:6   (다른 영웅 승자 잔여 16~26% · 14~27초)
  //  ⚠ 단일 축으로는 안 듣는다 — 체력만 0.25 까지 깎아도 승률 98%, 화력만 0.40 에서도 100%.
  //    쓰러지는 것과 녹이는 것을 둘 다 달래야 무리가 «시간을 버는 벽» 이 아니게 된다.
  //  ⚠⚠ 2026-09-11 3차 — 화력 0.95 → **0.55**. 태현님이 짚은 것은 방어력이었지만,
  //    갈라 재보니 그 대진을 결정하는 것은 **소환**이었다:
  //      소환 켬 → 주술사 승(잔여 79%) · 소환 끕 → 사냥꾼 승(잔여 61%)
  //      방어 12 → 0 으로 내려도 79% → 77% (사실상 무관)
  //      아이템 방어를 반으로(렌즈 armorAdd 0.5) 줄여도 관문 숫자가 한 칸도 안 움직였다
  //    → 방어력은 지시대로 낮추되(22→12), 관문을 움직인 것은 이 줄이다(8/11 → 9/11).
  //  ⚠ 수는 여전히 안 줄인다 — «무리를 부른다» 가 그의 정체성이다.
  RT_SUMMON_MUL: { hp: 0.20, damage: 0.24 },

  //  ── 영역전개의 실시간 보정 (2026-09-04) ─────────────────────────────────────
  //  암살자 W 를 대상 표식(`mark`)에서 **영역**(`markZone`)으로 바꾸자 실시간 1:1 의
  //  `rt-balance ②`(승자 잔여 ≤55%)가 깨졌다. **대조군으로 원인을 특정했다** —
  //  W 만 옛 mark 로 되돌리면 게이트가 통과한다(11/11). 즉 다른 변경 탓이 아니다.
  //
  //  왜 깨졌나: 옛 표식은 **대상을 따라다녔고** 영역은 **자리에 고정**된다. 1:1 은
  //  서로 크게 움직여서 탑 기준 반지름(110~165)이 결투를 거의 못 담고, 그래서 증폭이
  //  붙었다 말았다 하며 판이 한쪽으로 크게 기울었다(암살자가 이길 때 57% · 질 때 56%).
  //
  //  ⚠ **스칼라로는 못 잡는다** — 실제로 스윕해 봤다: damage 를 올리면 이기는 쪽이,
  //    내리면 지는 쪽이 넘치고(1.3/1.32/1.35/1.4/1.45 전부 실패), hp 도 같았다.
  //    기습 배수를 0 까지 꺼도 그대로였다(= 기습이 원인이 아니다).
  //    분산의 원천은 **증폭이 붙느냐 마느냐**였지 증폭의 크기가 아니었다.
  //  → 배수를 깎는 대신 실시간에서만 **반지름을 키워 닿게** 만든다. 그래야 스킬의
  //    성격(영역을 잡고 그 안에서 싸운다)이 안 바뀐 채로 안정된다. 실측 1.8 에서 11/11.
  RT_ZONE_K: 1.0,     // 배수는 탑 값 그대로(1.0 = 감쇠 없음). 손잡이만 남겨 둔다.
  RT_ZONE_R: 1.8,     // 반지름만 키운다 — 이 값이 게이트를 통과시킨 손잡이다.

  //  ── 영역 안 회피율의 실시간 감쇠 (2026-09-04) ──────────────────────────────
  //  회피는 1:1 에서 가장 강한 축이다(맞고 안 맞고가 곧 판이다). 게다가 실시간은
  //  위 RT_ZONE_R 로 영역이 1.8배라 **결투 내내** 걸린다 — 탑 값(12~25%)을 그대로
  //  쓰자 rt-balance ② 가 62% 로 깨졌고, 0.4 로 깎아도 62% 였다(스윕으로 확인).
  //  → **실시간에서는 아예 끈다(0).** 탑에서는 태현님 요청대로 그대로 돈다.
  //  ⚠ 0 이 아닌 값을 넣고 싶으면 rt-balance ② 를 반드시 다시 돌릴 것.
  RT_ZONE_EVADE_K: 0,

  //  실시간 전투에 아이템을 얹는다 — battle.js(_rtApplyItems)와 감사 도구가 **같은
  //  함수**를 쓴다(두 벌이면 조용히 갈라진다). 결정론: itemBonus 는 items 의 순수 함수.
  applyToHeroRt: function (hu, items) {
    //  영웅 보정(RT_HERO_MOD) — 아이템·능력치보다 **먼저** 곱한다(기본 스펙만 보정,
    //  산 것은 표기 그대로). 이 함수는 판마다 새 영웅에 한 번 불리므로 중복 적용 없음.
    var M = this.RT_HERO_MOD && this.RT_HERO_MOD[hu.def && hu.def.key];
    if (M) {
      var d0 = hu.def;
      if (M.hp !== undefined && M.hp !== 1) { d0.hp = Math.round(d0.hp * M.hp); hu.maxHp = d0.hp; hu.hp = d0.hp; }
      if (M.damage !== undefined && M.damage !== 1) d0.damage = Math.round(d0.damage * M.damage);
      if (M.armor !== undefined && M.armor !== 1) d0.armor = Math.round(d0.armor * M.armor);
      if (M.speed !== undefined && M.speed !== 1) d0.speed = Math.round(d0.speed * M.speed);
      //  흡혈 — 1:1 에서 "못 잡는다"의 실체는 유지력이라 이 축이 있어야 잡힌다.
      if (M.lifesteal !== undefined && M.lifesteal !== 1 && d0.lifesteal) {
        d0.lifesteal = Math.round(d0.lifesteal * M.lifesteal * 1000) / 1000;
      }
    }
    //  단계 상한 위 아이템은 **적용 단계에서도** 거른다 — 상대가 보낸 세팅 스냅샷을
    //  그대로 믿으면 조작된 클라이언트가 지수 아이템을 실어 보낼 수 있다.
    //  양쪽이 같은 규칙으로 거르므로 결정론은 유지된다.
    var safe = {};
    for (var k in (items || {})) {
      if (items[k] && this.rtItemAllowed(k, items[k])) safe[k] = items[k];
    }
    var heroKey = hu.def && hu.def.key;
    var ib = this.itemBonus({ items: safe }, heroKey);
    var E = this.RT_ITEM_EFF;
    var d = hu.def;
    d.damage += Math.round(ib.damage * E.damage);
    //  ── 마력(주술사) — 아이템 렌즈가 공격력을 마력으로 돌린 몫 (2026-09-04 태현님 ②)
    //  탑처럼 평타에는 0.25 만 얹고, 나머지 값어치는 **소환수**로 간다. 실시간은
    //  `state.summonMods`(탑 성장 추종)가 아예 없으므로 영웅에 직접 배수를 심는다 —
    //  combat.js `_summonMods` 가 `owner.summonMul` 을 본다. 세팅 스냅샷이 양쪽에
    //  같으므로 두 클라이언트가 같은 값을 세운다(결정론 유지).
    if (ib.spell) {
      d.damage += Math.round(ib.spell * 0.25 * E.damage);
      hu.summonMul = (hu.summonMul || 1) * (1 + ib.spell / 100);
    }
    d.armor += Math.round(ib.armor * E.armor);
    d.speed += Math.round(ib.speed * E.speed);
    d.lifesteal = (d.lifesteal || 0) + ib.lifesteal * E.lifesteal;
    hu.cdrMul = (hu.cdrMul || 1) * (1 - (1 - ib.cdrMul) * E.cdr);
    var hp = Math.round(ib.hp * E.hp);
    //  실시간 능력치 — 배율 없이 그대로 붙는다(표기 = 실효).
    var st = (arguments.length > 2 && arguments[2]) || null;
    if (st && st.gain) {
      //  탑 방식(2026-09-01) — gain 은 🎲 굴림의 누적치. 적용식은 battle.js 탑
      //  분기와 같은 규칙(공속 = 평타 간격만, 치명타 = critOf 50% 상한 전환).
      var gn = st.gain;
      d.damage += gn.damage || 0;
      d.armor += gn.armor || 0;
      d.speed += gn.speed || 0;
      hp += gn.hp || 0;
      if (gn.atkspeed > 0) d.cooldown = Math.max(250, Math.round(d.cooldown / (1 + gn.atkspeed / 100)));
      if (gn.crit > 0 && GAME.TowerChar && GAME.TowerChar.critOf) {
        var ce = GAME.TowerChar.critOf(gn.crit);
        hu.critChance = ce.chance / 100;     //  치명 굴림은 Combat.rand()(시드) — 록스텝 안전
        hu.critMul = ce.mul;
      }
      hu.rtLuck = gn.luck || 0;              //  구슬 드랍률(처치 시 5%/렙) — combat 이 읽는다
      //  ── 마력(주술사, 2026-09-04) — 아이템 마력과 **같은 규칙**으로 합류한다 ────
      //  평타는 소환 배수에서 0.25 만 떼고, 나머지 값어치는 소환수 배수로 간다.
      //  ⚠ 아이템 몫(위 `ib.spell`)이 이미 `hu.summonMul` 을 세웠으므로 여기서는
      //    **곱해서** 얹는다 — 덮어쓰면 능력치를 찍는 순간 아이템 마력이 사라진다.
      if (gn.spell > 0) {
        var sm = 1 + gn.spell / 100;
        d.damage += Math.round((d.damage || 0) * (sm - 1) * 0.25);
        hu.summonMul = (hu.summonMul || 1) * sm;
      }
    } else if (st) {
      //  옛 평면 형태({damage: 렙수}) — 구버전 스냅샷 하위호환.
      var R = this.RT_STATS;
      d.damage += R.damage.add * (st.damage || 0);
      d.armor += R.armor.add * (st.armor || 0);
      d.speed += R.speed.add * (st.speed || 0);
      hp += R.hp.add * (st.hp || 0);
      hu.rtLuck = st.luck || 0;
    }
    if (hp) { d.hp += hp; hu.maxHp = d.hp; hu.hp = d.hp; }
    return ib;
  },

  //  실시간 적용 효과 요약 문구 — 화면(RtPrep)이 "산 만큼 실제로 얼마가 붙는가"를
  //  말한다(2026-08-31 태현님: "아이템으로 구매한 능력치가 얼마나 되는지 알아야").
  rtBonusText: function (items, stats, heroKey) {
    var ib = this.itemBonus({ items: items || {} }, heroKey || (this._rtRec && this._rtRec.heroKey));
    var E = this.RT_ITEM_EFF;
    var parts = [];
    //  능력치 합산 — 표기 = 실효
    if (stats && stats.gain) {
      var NM = { damage: '공', hp: '체', armor: '방', speed: '이속',
                 atkspeed: '공속', crit: '치명' };
      for (var gk in NM) {
        if (stats.gain[gk] > 0) parts.push(NM[gk] + '+' + stats.gain[gk]);
      }
      if (stats.gain.luck > 0) parts.push('행운 ' + stats.gain.luck);
    } else if (stats) {
      var R = this.RT_STATS;
      for (var sk in stats) {
        if (R[sk] && stats[sk] > 0) {
          if (sk === 'luck') parts.push('행운 ' + stats[sk]);
          else parts.push(R[sk].name.slice(0, 2) + '+' + (R[sk].add * stats[sk]));
        }
      }
    }
    var dmg = Math.round(ib.damage * E.damage);
    var arm = Math.round(ib.armor * E.armor);
    var hp = Math.round(ib.hp * E.hp);
    var spd = Math.round(ib.speed * E.speed);
    if (dmg) parts.push('공+' + dmg);
    if (ib.spell) parts.push('마력+' + Math.round(ib.spell));
    if (arm) parts.push('방+' + arm);
    if (hp) parts.push('체+' + hp);
    if (spd) parts.push('이속+' + spd);
    if (ib.lifesteal) parts.push('흡혈+' + Math.round(ib.lifesteal * E.lifesteal * 100) + '%');
    if (ib.cdrMul !== 1) parts.push('쿨감 ' + Math.round((1 - ib.cdrMul) * E.cdr * 100) + '%');
    return parts.join(' · ');
  },

  // 아이템이 실제 전투 스탯으로 — 탑의 `TowerChar.itemBonus` 와 **같은 규칙**이다.
  // 두 곳이 갈라지면 같은 아이템이 모드마다 다른 값이 된다.
  itemBonus: function (rec) {
    rec = rec || this.get();
    var out = { hp: 0, armor: 0, damage: 0, speed: 0, lifesteal: 0, cdrMul: 1, luck: 0,
                atkspeed: 0, crit: 0, spell: 0 };
    var slots = this.ITEM_SLOTS();
    //  ⚠ 영웅 렌즈는 `rec.heroKey` 를 본다. 실시간은 상대 세팅으로 남의 영웅 것을
    //    계산할 때도 있으므로(applyToHeroRt), 부르는 쪽이 heroKey 를 실어 준다.
    var hk = (arguments.length > 1 && arguments[1]) || rec.heroKey;
    for (var i = 0; i < slots.length; i++) {
      var it = rec.items[slots[i].key] ? this.findItem(slots[i].key, rec.items[slots[i].key]) : null;
      if (!it) continue;
      if (GAME.TowerShopItems && GAME.TowerShopItems.effOf) it = GAME.TowerShopItems.effOf(it, hk) || it;
      if (it.hpAdd) out.hp += it.hpAdd;
      if (it.armorAdd) out.armor += it.armorAdd;
      if (it.damageAdd) out.damage += it.damageAdd;
      if (it.spellAdd) out.spell += it.spellAdd;
      if (it.speedAdd) out.speed += it.speedAdd;
      if (it.lifestealAdd) out.lifesteal += it.lifestealAdd;
      if (it.cdrMul) out.cdrMul *= it.cdrMul;
      if (it.luckAdd) out.luck += it.luckAdd;
      if (it.atkspeedAdd) out.atkspeed += it.atkspeedAdd;
      if (it.critAdd) out.crit += it.critAdd;
    }
    return out;
  },

  // ── 배치판에 놓인 유닛 총액 ───────────────────────────────────────────────
  // ⚠ **이 값이 없어서 버그가 났다** (2026-07-30 신고: "쇠뇌 진지 업그레이드를 누르니
  //   유닛이 사라지고 돈은 안 써지고 버튼도 안 사라진다").
  //   놓인 유닛은 `BuildScene.placed` 에 있고 이 모듈은 그걸 몰랐다. 그래서
  //   `left()` 가 "300 − 등급값" 을 내놓아 **판이 가득 찼는데도 구매가 통과**했고,
  //   구매로 배치 예산이 줄면 `_trimToBudget` 이 **맨 뒤 유닛을 뽑아버렸다**
  //   (고른 유닛이 아니라서 버튼은 그대로 남고, 사라진 유닛 값이 환원돼 돈이 안 준 듯 보였다).
  //   전략가 예산은 '유닛 + 등급'이 한 주머니이므로 여기서 **같이 세야 한다.**
  // 저장하지 않는다(화면 상태다) — 씬이 매번 알려준다.
  _placedCost: 0,
  setPlacedCost: function (n) { this._placedCost = Math.max(0, n || 0); },

  // 전체 지출(역할에 따라 세는 항목이 다르다)
  spent: function (rec) {
    rec = rec || this.get();
    if (rec.role === 'strategist') return this.unitLvSpent(rec) + this._placedCost;
    return this.heroSpent(rec);          // 능력치 강화 제거(2026-08-01) — 아이템뿐이다
  },

  left: function (rec) {
    return GAME.Arena.BUDGET - this.spent(rec);
  },

  // ── 구매 ────────────────────────────────────────────────────────────────
  // 성공하면 남은 예산, 실패하면 null. **예산을 넘기면 사지 않는다** —
  // 여기서 막지 않으면 화면의 '남은 예산'이 음수가 되어 거짓말이 된다.
  // `buyStat`/`sellStat` 은 **제거했다**(2026-08-01 사용자 지시: "능력치 업그레이드
  // 기능은 없다"). 대전에서 강해지는 길은 아이템 하나뿐이다.

  buyUnitLv: function (typeKey) {
    var rec = this.get();
    var MAXL = (GAME.UnitLevel && GAME.UnitLevel.MAX) || 5;
    var lv = rec.unitLv[typeKey] || 1;
    if (lv >= MAXL) return null;
    if (this.unitLvCost(lv + 1) > this.left(rec)) return null;
    rec.unitLv[typeKey] = lv + 1;
    this._save(rec);
    return this.left(rec);
  },

  sellUnitLv: function (typeKey) {
    var rec = this.get();
    var lv = rec.unitLv[typeKey] || 1;
    if (lv <= 1) return null;
    rec.unitLv[typeKey] = lv - 1;
    if (rec.unitLv[typeKey] <= 1) delete rec.unitLv[typeKey];
    this._save(rec);
    return this.left(rec);
  },

  setHero: function (heroKey, items, picks) {
    var rec = this.get();
    if (heroKey) rec.heroKey = heroKey;
    if (items) rec.items = items;
    if (picks) rec.picks = picks;
    this._save(rec);
    return rec;
  },

  // `statBonus` 는 **제거했다** — 대전에 능력치 강화가 없으므로 더할 것이 없다.
  // (js/scenes/battle.js 의 versus 블록도 같이 걷어냈다. 남겨 두면 0 을 더하는
  //  죽은 코드가 되어 "대전에도 능력치가 있나" 하는 오해를 남긴다.)

  // ── 강화 패널(openUpgrades)은 **제거했다** (2026-08-01) ─────────────────────
  //  능력치 강화가 사라져 'stats' 갈래가 죽었고, 전략가의 유닛 등급은
  //  js/scenes/build.js 가 unitLvCost/unitLvSpent 를 직접 써서 자기 화면에 그린다.
  //  즉 이 함수를 부르는 곳이 한 곳도 없다 — 남겨 두면 지워진 buyStat 을 부르는
  //  시한폭탄이 된다.

  reset: function () {
    var all = this._all();
    delete all[this._key()];
    GAME.Store.set(this.KEY, all);
  }
};

//  towershop._buildStatsTab 이 `TC.STAT_DEFS` 를 직접 읽는다(탑과 같은 코드 경로) —
//  게으른 초기화(defs)를 프로퍼티로도 노출한다.
Object.defineProperty(GAME.ArenaBuild.RtStats, 'STAT_DEFS', {
  get: function () { return this.defs(); }
});

//  ⚠ 영웅마다 목록이 다르다 (2026-09-04 태현님 ② — 주술사는 공격력 자리에 마력).
//  탑은 `TowerChar.statDefsFor` 가 그 일을 하는데, 실시간 상점은 이 어댑터를 보므로
//  **여기에도 같은 이름을 둬야** 화면이 갈라지지 않는다(한쪽만 갈면 실시간 주술사가
//  공격력을 올리게 되고, 그 값은 평타에만 붙어 소환수에는 한 톨도 안 간다).
GAME.ArenaBuild.RtStats.statDefsFor = function (heroKey) {
  var TC = GAME.TowerChar;
  var all = this.defs();
  if (!TC || !TC.SPELL_HEROES) return all;
  var spell = !!TC.SPELL_HEROES[heroKey];
  return all.filter(function (d) {
    if (d.key === 'spell') return spell;         //  주술사만 마력
    if (d.key === 'damage') return !spell;       //  주술사는 공격력 대신 마력
    return true;
  });
};

// ════════════════════════════════════════════════════════════════════════════
//  전략가 세팅 스냅샷에 경제 칸을 싣는다 (2026-12-05 · v4 3단계 E)
//
//  ⚠⚠ **왜 여기서 감싸는가 — 파일 소유권 때문이다.** 실을 자리는
//    `js/rtflow.js` 의 `buildStrategistSetup` 인데 그 파일은 **L 갈래 소유**라
//    이 갈래가 못 고친다(v4 3단계 병렬 규약). `index.html` 이 rtflow 다음에
//    arenabuild 를 싣으므로(106~119줄) 여기서 덧씌우는 것이 유일한 이음매다.
//  ⚠ **통합자 몫**: 갈래를 합칠 때 이 세 줄을 `buildStrategistSetup` 본체로
//    옮기는 것이 맞다. 덧씌우기는 이음매지 설계가 아니다.
//  ⚠ **멱등이다** — 이미 실려 있는 칸은 안 건드리므로, L 갈래가 본체에서 같은
//    칸을 싣게 되어도 두 번 적용되지 않는다(표식 `_v4rtEcon` 으로 이중 감싸기도 막는다).
//  ⚠ `rtprep.js`(T 갈래)와 `commitDefault`(rtflow) 둘 다 이 함수를 지나므로
//    자동 확정 경로도 같이 덮인다 — 한 곳만 고치면 둘이 갈라진다.
//  ⚠ **함수로 꺼내 둔다** — 그러면 헤드리스 관문(`tools/rt-role-economy.js`)이
//    rtflow.js 를 안 싣고도(그 파일은 NetRoom·씬에 매달려 있다) 이음매를 실제로
//  ⚠ 2026-12-05: 전엔 여기서 `RtFlow.buildStrategistSetup` 을 **덮씩웠다**(갈래 소유
//    경계 때문에). 통합하면서 그 세 줄을 `js/rtflow.js` 본체로 옮겨
//    없앤다 — 덮씩기는 **로드 순서에 매달리고**, 순서가 뒤집히면 에러 없이
//    조용히 전략가가 등급을 다시 잃는다. 이음매는 설계가 아니다.
