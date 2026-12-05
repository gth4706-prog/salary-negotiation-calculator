// ============================================================================
//  js/feel.js — 손맛 관측자 (v4 F 갈래, 2026-12-05)
//
//  ## 왜 파일을 새로 만드나
//  `GAME.Feel`(js/sound.js)은 **상태 없는 순수 함수**만 둔다는 규약이 있다. 그런데
//  손맛의 절반은 «프레임 사이의 변화»다 — 예고 원이 **사라지는 순간** 내가 그 밖에
//  있었는가, 야수의 체력이 **방금** 60% 밑으로 내려갔는가. 이건 상태가 필요하다.
//  그 상태를 씬에 또 얹으면(이 저장소의 `_dmgRef`·`_corpse`·`_comboAt` 계열) **씬
//  재사용 사고의 여섯 번째**가 되고, 무엇보다 **헤드리스로 셀 수 없다** —
//  `js/scenes/battle.js` 는 Phaser 없이는 안 실린다.
//
//  그래서 «관측 + 판정» 을 Phaser 참조 0건인 이 파일로 빼고, 씬은 **결과만 그린다**.
//  `tools/handfeel-audit.js` 가 실제 전투를 돌려 **같은 코드**로 발동 횟수를 센다.
//  (규율: "기제를 넣으면 승률이 아니라 먼저 발동 횟수를 세라" — 0회면 안 넣은 것이다.)
//
//  ## 이 파일이 지키는 경계
//  ⚠ **렌더 전용이다.** `state` 를 **읽기만** 한다. 유닛·효과의 값을 바꾸지 않고,
//    `Combat.rand()` 를 한 번도 안 부른다(시뮬 난수를 더 소비하면 그 자리에서 desync).
//  ⚠ **시간은 `state.elapsed`(시뮬 시계)로 센다.** 간격(gap) 판정에 렌더 시계를 쓰면
//    히트스톱·슬로모가 걸릴 때 간격이 늘어나 연출이 띄엄띄엄해진다.
//  ⚠ **Phaser·DOM·window 를 모른다.** 알게 되는 순간 헤드리스 계측이 통째로 죽는다.
// ============================================================================
(function () {
  'use strict';

  var FT = {

    // ────────────────────────────────────────────────────────────────────────
    //  세기 표 — **숫자로 적고 근거를 남긴다**(흔들림·번쩍임은 접근성 위험이다)
    // ────────────────────────────────────────────────────────────────────────

    //  ── ① 임팩트 마크 ──────────────────────────────────────────────────────
    //  왜 필요한가: **대전에는 히트스톱이 없다.** `battle.js` 의 정지는
    //  `if (this._hitStop > 0 && !this.rt)` 라 실시간에서는 한 프레임도 안 멈춘다
    //  (멈추면 록스텝이 상대를 스톨로 끌고 간다 — v3.00 이 못박은 규율).
    //  즉 «정지 길이로 피해 크기를 말한다» 는 채널이 대전에서는 **통째로 없다.**
    //  그 몫을 **그려서** 갚는다 — 길이와 크기가 피해 비율을 말한다.
    IMPACT_MS_MIN: 90,      //  스치는 한 방(최대체력 1%) — 눈에 걸리지만 방해 안 되는 길이
    IMPACT_MS_MAX: 240,     //  판을 바꾸는 한 방(25%+) — 히트스톱 상한(45ms)의 5배를 그림으로
    IMPACT_R_MIN: 9,        //  반경 px(WORLD_SCALE 전). 유닛 반지름(10~20)보다 작게 시작한다
    IMPACT_R_MAX: 34,       //  유닛을 덮지 않는 상한 — 덮으면 «내가 어디 있나»를 잃는다
    IMPACT_MAX_ALIVE: 10,   //  동시 개수 상한. 광역 다단히트에서 화면이 마크밭이 되는 것을 막는다
    IMPACT_FULL_PCT: 0.25,  //  이 비율에서 길이·크기가 상한 — 25% 는 스킬 한 방의 체급

    //  ── ① 결정타 ──────────────────────────────────────────────────────────
    //  `HitFX.crit` 은 2026-08-04 에 만들어졌는데 **호출이 0건이었다**(그 파일 주석이
    //  스스로 적어 두었다). 결정타는 숫자 크기·색·소리로만 달랐고 **화면에는 평타와
    //  같은 양이 튀었다.** 배선은 여기서 판정하고 씬이 쏜다.
    CRIT_GAP: 120,          //  ms. 사냥꾼 3연사가 전부 크리면 한 프레임에 셋이 겹친다
    CRIT_MIN_PCT: 0.0,      //  비율 문턱 없음 — 결정타는 «작아도 결정타»다(색·숫자와 같은 약속)

    //  ── ② 아슬아슬 회피(graze) ────────────────────────────────────────────
    //  이 게임은 논타겟을 피하는 게임인데 **피해도 아무 일도 안 일어났다.**
    //  판정: 예고 원이 **터지는 순간** 내가 ⓐ 한 번은 그 안에 있었고 ⓑ 지금은 밖이고
    //  ⓒ 그 거리가 테두리에서 한 뼘 안쪽이면 «아슬아슬하게 피했다».
    //  ⚠ ⓐ 가 빠지면 **먼 데서 터진 것까지 전부 회피**가 되어 하나도 안 특별해진다.
    GRAZE_MARGIN_K: 0.34,   //  테두리 밖 여유 = 판정반경 × 0.34
    GRAZE_MARGIN_MIN: 12,   //  작은 원(화살비 r≈15)에서도 «한 뼘»이 성립하게
    GRAZE_GAP: 650,         //  ms. 낙뢰 램프 후반(1.3초 간격)에 연속 발동해도 둘에 하나만
    GRAZE_MS: 520,          //  연출 길이 — 회피는 **짧게** 칭찬한다(길면 다음 예고를 가린다)

    //  ── ④ 판의 리듬 ───────────────────────────────────────────────────────
    //  90초가 지루하지 않으려면 **사건이 언제 오는지**가 있어야 한다. 중립 보스와
    //  황금알은 시드로 정해져 **0초에 이미 서 있고 끝까지 그대로다** — 등장이 없으니
    //  박자도 없다. 그래서 «그것들의 상태 변화»를 박자로 만든다.
    BEAT_GAP: 2200,         //  ms. 두 박자가 겹치면 뒤엣것이 자막 큐에서 밀린다
    BEAT_BEAST: [0.60, 0.30],   //  야수 체력 — 60% 「피를 흘린다」 · 30% 「비틀거린다」
    BEAT_EGG: [0.60, 0.30],     //  황금알 — 내 알은 경고, 상대 알은 기회
    BEAT_TIME_S: [30, 10],      //  남은 시간(초) — 90초 판의 1/3 지점과 마지막 열 셈
    BEAT_CLASH_MS: 4000,        //  교전 개시 박자는 4초 뒤부터만(시작 난전은 박자가 아니다)

    // ────────────────────────────────────────────────────────────────────────
    //  추적자 — 판마다 하나. 씬은 `init` 에서 새로 만든다(재사용 사고 방지).
    // ────────────────────────────────────────────────────────────────────────
    make: function () {
      return {
        out: [],          //  이번 프레임의 사건(배열을 재사용한다 — 프레임마다 새로 만들면 쓰레기)
        tg: [],           //  보고 있는 예고 원들
        critAt: -1e9,
        grazeAt: -1e9,
        beatAt: -1e9,
        pend: [],         //  아직 못 띄운 박자(간격에 밀린 것)
        fired: {},        //  한 판에 한 번만 — 박자 id 걸쇠
        //  ⚠⚠ **쿨타임 관측 칸은 반드시 둘이다.** 예전 `battle.js` 는 평타 쿨(숫자)과
        //    스킬 쿨(슬롯별 객체)을 `this._prevCd` **한 칸**에 번갈아 넣었고, 근접
        //    영웅에서 시전 감지가 통째로 죽어 있었다(스킬 셰이크·햅틱 0회).
        //    이름을 갈라 두면 그 사고가 구조적으로 못 일어난다.
        atkCd: undefined, //  평타 쿨 — 숫자
        skCd: {},         //  스킬 쿨 — 슬롯별
        n: { crit: 0, graze: 0, beat: 0, swing: 0, cast: 0, ult: 0 }   //  발동 횟수(감사가 읽는다)
      };
    },

    //  쿨타임이 **되감겼다** = 방금 발사했다.
    //  `fire()`/`castSkill` 이 `cd = cooldown` 으로 리셋하므로 프레임 간 증가가 곧 발사다
    //  (v0.81 규율: 판정을 한 줄도 안 건드리고 *남은 쿨타임*만 읽는다).
    cdRose: function (prev, cur) {
      return typeof prev === 'number' && typeof cur === 'number' && cur > prev + 1;
    },

    //  ── 한 프레임 관측 ──────────────────────────────────────────────────────
    //  t   make() 가 준 추적자
    //  s   전투 상태(읽기만)
    //  c   { hero, mySide, limitMs }  — hero 는 **내가 모는 유닛**(없으면 null:
    //      전략가 시점이다. 그때 회피 보상은 안 돈다 — 피하는 손이 없으니까).
    //  돌려주는 것: `t.out` (같은 배열을 재사용한다)
    step: function (t, s, c) {
      var out = t.out;
      out.length = 0;
      if (!t || !s) return out;
      var now = s.elapsed || 0;
      var hero = c && c.hero;

      //  ① 결정타 — 새로 뜬 피해 숫자에서 찾는다.
      //  ⚠ `state.numbers` 는 **상한 70에서 앞을 자른다**(combat.js pushNumber) —
      //    인덱스로 세면 자른 만큼 밀려 엉뚱한 숫자를 본다. 그래서 **표식**으로 센다.
      //  ⚠⚠ **`t === total` 로 「새 숫자」를 가르면 안 된다**(첫 구현이 그래서 0회였다).
      //    `Combat.update` 는 피해를 넣은 **같은 호출 안에서** 끝에 `numbers[i].t -= dtMs`
      //    를 돌린다 — 렌더가 볼 때 갓 태어난 숫자는 이미 `t = total - 33` 이다.
      //    그 조건은 **영원히 거짓**이고, 그 0 을 "결정타가 없다"로 읽게 된다.
      var nums = s.numbers;
      if (nums && nums.length) {
        for (var ni = 0; ni < nums.length; ni++) {
          var nn = nums[ni];
          if (nn.__fdSeen) continue;              //  이미 본 숫자
          nn.__fdSeen = 1;                        //  ⚠ 렌더 전용 표식(숫자값은 안 건드린다)
          if (!nn.crit) continue;
          //  **내가 준 피해만** — 맞은 쪽 결정타까지 튀기면 "내 한 방"이 묻힌다.
          var mineHit = c && c.heroIsPlayer === false ? !!nn.onHero : !nn.onHero;
          if (!mineHit) continue;
          if (now - t.critAt < this.CRIT_GAP) continue;
          t.critAt = now;
          t.n.crit++;
          out.push({ kind: 'crit', x: nn.x, y: nn.y });
        }
      }

      //  ①-b 평타 발사 · 스킬 시전 — 쿨타임 되감김으로 읽는다(판정 무관).
      //  ⚠ 두 칸을 **따로** 둔다(make 주석의 사고).
      if (hero && hero.alive) {
        if (hero.def && hero.def.attack === 'melee') {
          var acd = hero.cd || 0;
          if (this.cdRose(t.atkCd, acd)) { t.n.swing++; out.push({ kind: 'swing' }); }
          t.atkCd = acd;
        }
        var SS = GAME.SKILL_SLOTS || ['Q', 'W', 'E', 'R'];
        for (var si = 0; si < SS.length; si++) {
          var sl = SS[si], scd = (hero.skillCd && hero.skillCd[sl]) || 0;
          if (this.cdRose(t.skCd[sl], scd)) {
            t.n.cast++;
            if (sl === 'R') t.n.ult++;
            out.push({ kind: 'cast', slot: sl, ult: sl === 'R' });
          }
          t.skCd[sl] = scd;
        }
      }

      //  ② 아슬아슬 회피 — 예고 원의 **생애**를 따라간다.
      if (hero && hero.alive) this._graze(t, s, hero, now, out);
      else if (t.tg.length) t.tg.length = 0;      //  영웅이 없거나 죽었으면 추적을 접는다

      //  ④ 판의 리듬.
      this._beats(t, s, c, now);
      if (t.pend.length && now - t.beatAt >= this.BEAT_GAP) {
        t.beatAt = now;
        t.n.beat++;
        out.push(t.pend.shift());
      }
      return out;
    },

    //  예고 원 추적 — 결심은 «사라지는 순간» 에 한다.
    //  ⚠ 터지는 틱은 시뮬이 처리하고 **그 자리에서 배열에서 뺀다**(combat.js 의
    //    `splice`). 렌더는 그 뒤에 도니 «터지는 프레임의 거리»를 직접 볼 수 없다 —
    //    그래서 매 프레임 거리를 적어 두고, 사라진 것을 **마지막 기록**으로 판정한다.
    //    한 프레임(33ms)에 영웅이 움직이는 거리는 5~6px 이라 이 오차는 여유(12px+)
    //    안쪽이다. 거리를 적어 두지 않으면 판정 자체가 불가능하다.
    _graze: function (t, s, hero, now, out) {
      var eff = s.effects, i, j, e, en;
      var hr = (hero.def && hero.def.radius) || hero.radius || 14;
      for (i = 0; i < t.tg.length; i++) t.tg[i].seen = false;

      for (i = 0; i < (eff ? eff.length : 0); i++) {
        e = eff[i];
        if (!e || e.kind !== 'telegraph') continue;
        //  피해가 없는 예고(돌진 경로 알림 등)는 피할 것이 아니다.
        if (e.damage === undefined || e.damage === null) {
          if (!(e.pctMaxHp > 0)) continue;
        }
        if (e.side === hero.side) continue;       //  내 편이 깐 것은 나를 안 때린다
        en = null;
        for (j = 0; j < t.tg.length; j++) if (t.tg[j].e === e) { en = t.tg[j]; break; }
        if (!en) { en = { e: e, wasIn: false, lastD: 1e9, thr: 0, seen: true }; t.tg.push(en); }
        var dx = hero.x - e.x, dy = hero.y - e.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        en.thr = (e.r || 0) + hr;               //  combat.js 가 쓰는 바로 그 판정식
        en.lastD = d;
        en.dir = Math.atan2(dy, dx);
        if (d <= en.thr) en.wasIn = true;
        en.seen = true;
      }

      for (i = t.tg.length - 1; i >= 0; i--) {
        en = t.tg[i];
        if (en.seen) continue;
        t.tg.splice(i, 1);
        if (!en.wasIn) continue;                                 //  애초에 나를 안 겨눴다
        var margin = Math.max(this.GRAZE_MARGIN_MIN, en.thr * this.GRAZE_MARGIN_K);
        if (!(en.lastD > en.thr && en.lastD <= en.thr + margin)) continue;
        if (now - t.grazeAt < this.GRAZE_GAP) continue;
        t.grazeAt = now;
        t.n.graze++;
        out.push({ kind: 'graze', x: hero.x, y: hero.y, dir: en.dir, r: en.thr });
      }
    },

    //  박자 — 후보를 걸쇠로 한 번만 담고, 간격을 지켜 하나씩 내보낸다.
    //  ⚠ 못 띄운 박자를 **버리지 않는다**(`pend`). 버리면 야수가 쓰러진 순간처럼
    //    가장 중요한 박자가 하필 다른 박자와 겹쳐 사라진다.
    _beats: function (t, s, c, now) {
      var k, r, i;
      //  ⚠ **대전(`pvpRealtime`)에서만 운다.** 박자의 재료(중립 야수·황금알)가 거기에만
      //    있고, 무엇보다 탑·수성의 탑은 **다른 갈래의 화면**이다 — 요청받지 않은
      //    모드에 자막 세 줄을 더하는 것은 손맛이 아니라 남의 화면을 바꾸는 일이다.
      if (!s.pvpRealtime) return;
      //  ⓐ 교전 개시 — `state.engaged` 는 combat 이 첫 피해에 세운다(공짜로 있는 신호다).
      if (s.engaged && now >= this.BEAT_CLASH_MS) this._beat(t, 'clash', '⚔ 교전 시작', false);

      //  ⓑ 중립 야수 — 양쪽 모두의 적이라 «언제 약해지나»가 두 사람의 공통 시계다.
      var b = s.mapBeast;
      if (b) {
        r = b.maxHp > 0 ? b.hp / b.maxHp : 1;
        if (!b.alive) this._beat(t, 'beast-dead', '🐾 야수가 쓰러졌다', true);
        else for (i = 0; i < this.BEAT_BEAST.length; i++) {
          if (r <= this.BEAT_BEAST[i]) {
            this._beat(t, 'beast-' + i,
              i === 0 ? '🐾 야수가 피를 흘린다' : '🐾 야수가 비틀거린다', i === 1);
          }
        }
      }

      //  ⓒ 황금알 — 내 알은 경고, 상대 알은 기회. 같은 숫자에 **뜻이 반대**다.
      var eggs = s.mapEggs, my = (c && c.mySide) || 'controller';
      if (eggs) {
        for (k in eggs) {
          if (!eggs[k]) continue;
          var eu = eggs[k], mineEgg = (k === my);
          r = eu.maxHp > 0 ? eu.hp / eu.maxHp : 1;
          for (i = 0; i < this.BEAT_EGG.length; i++) {
            if (r > this.BEAT_EGG[i]) continue;
            this._beat(t, 'egg-' + k + '-' + i,
              mineEgg ? (i === 0 ? '⚠ 내 황금알에 금이 갔다' : '⚠⚠ 내 알이 깨진다!')
                      : (i === 0 ? '✦ 상대 알에 금이 갔다' : '✦ 상대 알이 깨진다!'),
              mineEgg);
          }
        }
      }

      //  ⓓ 남은 시간 — 90초 판의 1/3 지점과 마지막 열 셈.
      var lim = (c && c.limitMs) || 0;
      if (lim > 0) {
        var left = (lim - now) / 1000;
        for (i = 0; i < this.BEAT_TIME_S.length; i++) {
          var sec = this.BEAT_TIME_S[i];
          if (left <= sec && left > 0) this._beat(t, 'time-' + sec, '⏳ ' + sec + '초 남았다', i === 1);
        }
      }
    },

    _beat: function (t, id, text, big) {
      if (t.fired[id]) return;
      t.fired[id] = 1;
      t.pend.push({ kind: 'beat', id: id, text: text, big: !!big });
    },

    // ────────────────────────────────────────────────────────────────────────
    //  ③ 이긴 판인가 — **순수 판정**
    //
    //  ⚠⚠ 예전 판정(`js/scenes/battle.js` `_playerWon`)은 `winner === 'controller'`
    //    한 줄이었다. 비대칭 1:1 대전에서 **전략가로 이긴 판은 전부 거짓**이 된다
    //    (대전의 절반이다). 게다가 전략가 시점은 `_heroIsPlayer === false` 라 두 번
    //    걸러져 마무리 연출이 **구조적으로 0회**였다.
    //  ⚠ 협동(coop)에서 `rt.meTeam` 은 **록스텝 자리**이지 팀이 아니다 — 두 사람 다
    //    'controller' 팀이다(이 저장소가 은신·점수에서 이미 두 번 겪은 함정).
    // ────────────────────────────────────────────────────────────────────────
    winnerIsMe: function (winner, c) {
      if (!winner || winner === 'draw') return false;
      if (c && c.rt) return winner === (c.coop ? 'controller' : c.meTeam);
      if (c && c.heroIsPlayer === false) return false;   //  수성의 탑 — 영웅이 내가 아니다
      return winner === 'controller';
    },

    //  임팩트 마크의 길이·크기 — 피해 비율 하나가 둘을 같이 정한다(한 축으로 읽히게).
    impactOf: function (pct) {
      var p = (typeof pct === 'number' && pct > 0) ? pct : 0;
      var k = Math.min(1, p / this.IMPACT_FULL_PCT);
      //  √ 로 눕힌다 — 선형이면 평타(2~4%)가 전부 최소치에 붙어 변주가 죽는다
      //  (피해 숫자 크기가 log 를 쓰는 것과 같은 이유다).
      var e = Math.sqrt(k);
      return {
        ms: this.IMPACT_MS_MIN + (this.IMPACT_MS_MAX - this.IMPACT_MS_MIN) * e,
        r: this.IMPACT_R_MIN + (this.IMPACT_R_MAX - this.IMPACT_R_MIN) * e
      };
    }
  };

  GAME.FeelTrack = FT;
})();
