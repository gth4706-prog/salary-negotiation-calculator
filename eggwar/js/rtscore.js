window.GAME = window.GAME || {};

// ============================================================================
//  실시간 대전 점수 (2026-08-21 태현님: "실시간대전의 점수와 공성전의 점수가
//  각각 달라야함") — 공성전 트로피(js/arena.js)와 **완전히 다른 축**이다.
//
//  · 로컬이 원본, 서버(agg.rt/rtBest)는 랭킹용 보고 — 점수·트로피와 같은 구도.
//  · 등락 공식은 Arena 의 gainFor/lossFor 를 그대로 빌린다(상대가 강할수록 많이
//    얻고, 내가 강한데 지면 많이 잃는다). 상대 점수는 로비 세팅 교환(rtSetup)에
//    실려 온다 — 없으면(옛 클라) 시작값으로 친다.
//  · 데싱크 판(승자 null)은 **무정산** — 판 무효는 점수 무효다.
//  · 서버 보고는 score:0/won:false 로 보낸다(총점·판수를 안 부풀리는 멱등 패턴,
//    js/score.js resync 와 같은 규약).
// ============================================================================
GAME.RtScore = {
  KEY: 'eggwar.rtscore',

  //  ⚠⚠ **2026-09-14 사다리를 새로 깐다** (태현님: "지금 시간부로 모두 1000점에서
  //    시작하게해"). 예전 시작값은 600 이었고 그 위에 쌓인 점수가 섞이면 티어가
  //    뜻을 잃는다 — 같은 «골드» 가 옛 600 기준인지 새 1000 기준인지 알 수 없다.
  //  ⚠ 그래서 **도장(EPOCH)** 을 찍는다. 기록의 도장이 다르면 처음 읽는 순간
  //    사다리를 1000 으로 되돌린다. 값을 지우는 게 아니라 **한 번만** 되돌리는
  //    것이라, 되돌린 뒤에는 평소대로 쌓인다(다시 밀어도 도장이 같아 안 움직인다).
  //  ⚠ 협동 기록(`coop`)은 **안 건드린다** — 그건 점수 사다리가 아니라 다른 축이고
  //    (세계별 승수·최단 시간), 여기 초기화에 딸려 지우면 남의 축을 지우는 것이다.
  //  ⚠ 서버(agg.rt)는 **다음 실시간 판에서** 따라온다(`record` 가 보고한다).
  //    여기서 서버에 밀지 않는 이유: 게임을 켜기만 한 사람까지 랭킹에 올라간다.
  EPOCH: 20260914,
  START: 1000,

  // ══════════════════════════════════════════════════════════════════════════
  //  역할별 레이팅 분리 (2026-12-05 · v4 3단계 E)
  //
  //  왜: 이 게임은 **완전 비대칭**이다 — 승패 축조차 좌우로 다르다(전략가는 전멸,
  //  컨트롤러는 영웅 사망, js/combat.js `pvpRealtime`). 그런데 `record` 가 역할을
  //  **인자로 안 받아** 전략가로 이긴 판과 컨트롤러로 이긴 판이 **같은 사다리**를
  //  움직였다(1단계 실측: 두 역할의 delta·점수가 완전히 같다).
  //  그러면 한 역할을 잘하는 사람의 점수가 다른 역할의 실력을 **거짓으로 증명**한다.
  //  선례: 비대칭 게임은 역할별 레이팅을 분리하고 역할 편중은 **보상으로** 푼다
  //  (Dead by Daylight — 살인마/생존자 등급이 독립이다). v4 1단계 못박은 결정 4번.
  //
  //  ⚠⚠ **티어 사다리(EPOCH 20260914 · 전원 1000 시작)를 깨지 않는다.**
  //    `EPOCH` 를 올리면 전원이 1000 으로 되돌아간다 — 그것은 이번 변경이 요구하는
  //    일이 아니다. 그래서 **별도 도장**(`ROLE_EPOCH`)을 찍고 한 번만 이전한다.
  //  이전 규칙 — **점수를 한 톨도 잃지 않는다**:
  //    · `score`·`best` 는 **두 사다리에 그대로 복사**한다. 올라온 점수가 어느 역할
  //      것인지 알 방법이 없으니, 어느 쪽도 잃지 않는 쪽을 택한다(한 사다리를
  //      1000 으로 되돌리면 그건 벌이다).
  //    · `wins`·`losses` 는 **controller 칸에 전부** 넣는다. 합을 보존해야 하므로
  //      양쪽에 복사할 수 없고(두 배가 된다), 제품이 컨트롤러로 기울어 있었다
  //      (`RtFlow.beginLocal` 이 양쪽을 controller 로 박고, 1단계 조사에서
  //      하네스 역할 쌍 전부가 controller/controller 였다).
  //    · `coop` 은 **안 건드린다** — 점수 사다리가 아니라 다른 축이다(세계별 승수).
  ROLES: ['controller', 'strategist'],
  ROLE_EPOCH: 20261205,

  _key: function () { return (GAME.Account && GAME.Account.current()) || 'guest'; },

  //  지금 어느 사다리를 보고 있는가 — 역할을 **안 받은 호출**의 기본값.
  //  ⚠ `record` 는 역할을 받는 것이 정식이고, 이 해석기는 **읽기 쪽 호환**을 위한
  //    것이다(versus·profile·rank·score 가 `get().score` 를 역할 없이 읽는다).
  //  ⚠ 전투 중·결과 화면에서는 `RtFlow.myRole` 이 그 판의 역할이다(`begin` 이 세우고
  //    다음 `begin` 까지 안 지운다). 밖에서는 마지막으로 플레이한 역할을 쓴다.
  viewRole: function (rec) {
    var r = (GAME.RtFlow && GAME.RtFlow.myRole) || null;
    if (r === 'strategist' || r === 'controller') return r;
    //  판 밖(랭킹·프로필)에서는 **마지막으로 플레이한 역할**을 보여 준다.
    r = rec && rec.lastRole;
    if (r === 'strategist' || r === 'controller') return r;
    return 'controller';
  },
  _normRole: function (role) {
    return role === 'strategist' ? 'strategist' : 'controller';
  },

  get: function (role) {
    var all = GAME.Store.get(this.KEY, {});
    var rec = all[this._key()];
    if (!rec) rec = { score: this.START, best: this.START, wins: 0, losses: 0, epoch: this.EPOCH };
    if (rec.score === undefined) rec.score = this.START;
    //  ⚠ 새 사다리로 갈아타는 자리 — 도장이 다르면 **한 번만** 되돌린다.
    //    전적(승·패)도 같이 비운다: 600 기준 판과 1000 기준 판을 한 줄에 세면
    //    승률이 두 사다리의 평균이 되어 아무것도 안 말한다.
    if (rec.epoch !== this.EPOCH) {
      rec.epoch = this.EPOCH;
      rec.score = this.START;
      rec.best = this.START;
      rec.wins = 0;
      rec.losses = 0;
      delete rec.roles;                    //  옛 사다리의 역할 칸도 같이 비운다
      delete rec.roleEpoch;
      this._save(rec);
    }
    //  역할 칸 이전 — **한 번만**(도장이 같으면 안 움직인다).
    if (rec.roleEpoch !== this.ROLE_EPOCH || !rec.roles) {
      rec.roles = {
        controller: { score: rec.score, best: rec.best || rec.score,
                      wins: rec.wins || 0, losses: rec.losses || 0 },
        strategist: { score: rec.score, best: rec.best || rec.score, wins: 0, losses: 0 }
      };
      rec.roleEpoch = this.ROLE_EPOCH;
      this._save(rec);
    }
    if (role) return this._roleRec(rec, role);
    this._syncView(rec);
    return rec;
  },

  //  한 역할의 사다리 — 없으면 시작값으로 만든다(저장은 하지 않는다).
  _roleRec: function (rec, role) {
    role = this._normRole(role);
    if (!rec.roles) rec.roles = {};
    var r = rec.roles[role];
    if (!r) r = rec.roles[role] = { score: this.START, best: this.START, wins: 0, losses: 0 };
    if (r.score === undefined) r.score = this.START;
    if (r.best === undefined) r.best = r.score;
    return r;
  },

  //  ── 윗칸은 이제 **파생 뷰**다 ─────────────────────────────────────────────
  //  `score/best/wins/losses` 를 읽는 곳이 여럿이다(versus·profile·rank·score·
  //  heroes·towerchar·cloudsave·rtflow). 전부 고치는 대신 **뜻을 정하고 맞춰 둔다**:
  //    score  = **지금 보고 있는 역할**의 사다리 점수(= 내 현재 랭크)
  //    best   = 두 사다리 최고점 중 큰 값
  //    wins/losses = 두 사다리 **합**(평생 전적 — 영웅 진화 조건 `rtWins` 가 이것을
  //                  읽는다. 사다리를 쪼갰다고 진화가 멀어지면 그건 벌이다)
  //  ⚠ 이 함수는 저장하지 않는다 — 파생값을 저장하면 어느 쪽이 정본인지 흐려진다.
  _syncView: function (rec) {
    var c = this._roleRec(rec, 'controller'), s = this._roleRec(rec, 'strategist');
    rec.score = this._roleRec(rec, this.viewRole(rec)).score;
    rec.best = Math.max(c.best || 0, s.best || 0);
    rec.wins = (c.wins || 0) + (s.wins || 0);
    rec.losses = (c.losses || 0) + (s.losses || 0);
    return rec;
  },

  //  역할별 요약 — 프로필·랭킹이 「두 사다리」를 나란히 보여 줄 때 쓴다.
  roleSummary: function () {
    var rec = this.get(), out = {};
    for (var i = 0; i < this.ROLES.length; i++) {
      var k = this.ROLES[i], r = this._roleRec(rec, k);
      out[k] = { score: r.score, best: r.best, wins: r.wins || 0, losses: r.losses || 0,
                 tier: this.tierOf(r.score) };
    }
    return out;
  },

  // ── 티어 (2026-09-14 태현님: "티어시스템과 랭크점수… 모두 1000점에서 시작…
  //    브론즈실버골드 식으로 적절히 차용") ──────────────────────────────────
  //
  //  ⚠⚠ **구간 폭은 실측에서 나왔다.** 동급끼리 붙으면 승 +22 · 패 −16 이다
  //    (`Arena.gainFor/lossFor`, BASE_GAIN 22 · BASE_LOSS 16). 그래서
  //    티어 하나 = **300점 ≈ 순승 7판**, 단계 하나 = 100점 ≈ 순승 2~3판으로 잡았다.
  //    이보다 좁으면 한 판에 두 단계가 오르내려 «올랐다» 가 안 남고, 넓으면
  //    한 저녁 내내 같은 칸에 있어서 «오르는 중» 이 안 보인다.
  //  ⚠ 시작 1000 은 **실버 2** — 일부러 바닥이 아니다. 브론즈까지 내려가려면
  //    순패 10판이라 «몇 판 졌다고 최하위» 가 안 되고, 위로는 여섯 티어가 남는다.
  //  ⚠ 단계 번호는 **내려갈수록 큰 수**다(실버 3 → 실버 1 → 골드 3). 이 방향이
  //    널리 쓰이는 규약이라 설명 없이 읽힌다. 마스터 위로는 단계가 없다 —
  //    거기서부터는 점수 자체가 순위다.
  //  ⚠ 로마 숫자(Ⅲ)를 안 쓴다 — 글꼴 서브셋(835자) 밖이라 실기기에서 두부가 된다.
  TIERS: [
    { key: 'bronze',   name: '브론즈',   min: 0,    color: '#a5703c', divs: 3 },
    { key: 'silver',   name: '실버',     min: 850,  color: '#b9c2cc', divs: 3 },
    { key: 'gold',     name: '골드',     min: 1150, color: '#e0b64a', divs: 3 },
    { key: 'platinum', name: '플래티넘', min: 1450, color: '#6fcfc0', divs: 3 },
    { key: 'diamond',  name: '다이아',   min: 1750, color: '#7db9f0', divs: 3 },
    { key: 'master',   name: '마스터',   min: 2100, color: '#b98ae0', divs: 0 },
    { key: 'legend',   name: '전설',     min: 2500, color: '#ef8f4a', divs: 0 }
  ],

  //  점수 → 티어. `{ key, name, div, label, color, min, next, into, span, pct }`
  //  ⚠ `next` 는 **다음 티어의 시작점**이다(마지막 티어는 null). 화면이 «승급까지
  //    몇 점» 을 말할 때 쓴다 — 숫자만 띄우면 그 점수가 높은 건지 모른다.
  tierOf: function (score) {
    var s = Math.max(0, Math.round(score || 0));
    var T = this.TIERS, i = 0, k;
    for (k = 0; k < T.length; k++) if (s >= T[k].min) i = k;
    var t = T[i];
    var next = (i + 1 < T.length) ? T[i + 1].min : null;
    var span = (next === null) ? 0 : (next - t.min);
    var into = s - t.min;
    //  단계 — 안쪽일수록 작은 번호. 구간을 divs 등분한다.
    var div = 0;
    if (t.divs > 0 && span > 0) {
      div = t.divs - Math.floor(into / (span / t.divs));
      if (div < 1) div = 1;
      if (div > t.divs) div = t.divs;
    }
    return {
      key: t.key, name: t.name, color: t.color, div: div,
      label: t.name + (div ? (' ' + div) : ''),
      min: t.min, next: next, into: into, span: span,
      pct: span > 0 ? Math.max(0, Math.min(1, into / span)) : 1
    };
  },

  //  «승급까지 N점» — 최고 티어면 null.
  toNext: function (score) {
    var t = this.tierOf(score);
    return t.next === null ? null : Math.max(0, t.next - Math.round(score || 0));
  },


  _save: function (rec) {
    var all = GAME.Store.get(this.KEY, {});
    all[this._key()] = rec;
    GAME.Store.set(this.KEY, all);
  },

  //  판이 끝나면 한 번. oppScore 는 상대의 실시간 점수(rtSetup 교환값).
  //  ⚠⚠ role = 그 판에서 내가 맡은 역할('controller' | 'strategist'). **그 역할의
  //    사다리만** 움직인다. 안 넘기면 `viewRole()`(= `RtFlow.myRole`)로 해석한다 —
  //    `js/scenes/battle.js` 의 호출부는 다른 갈래 소유라 못 고쳤고, 역할의 정본은
  //    어차피 `RtFlow` 가 들고 있다(세팅 스냅샷의 `role` 과 같은 값).
  //  ⚠ **상대 점수도 상대의 역할 사다리 것이다** — `rtflow.js` 가 싣는
  //    `setup.rtScore = RtScore.get().score` 가 `viewRole()` 을 지나므로 그렇다.
  //    비대칭 판에서 두 사람은 서로 **다른 사다리**에 있고, 등락 공식은 「상대가
  //    강하면 많이 얻는다」만 보므로 다른 사다리의 점수를 비교하는 것이 맞다.
  record: function (won, oppScore, role) {
    var rec = this.get();
    role = this._normRole(role || this.viewRole());
    var me = this._roleRec(rec, role);
    var before = me.score;
    var opp = (oppScore > 0) ? oppScore : this.START;
    var delta = won ? GAME.Arena.gainFor(me.score, opp)
                    : -GAME.Arena.lossFor(me.score, opp);
    me.score = Math.max(0, me.score + delta);
    if (me.score > me.best) me.best = me.score;
    if (won) me.wins = (me.wins || 0) + 1; else me.losses = (me.losses || 0) + 1;
    rec.lastRole = role;
    this._syncView(rec);
    this._save(rec);
    //  서버 랭킹 보고 — 실패해도 로컬은 이미 반영됐다(다음 판에 또 보고된다).
    //  ⚠ 서버 `agg.rt` 칸은 **하나**다(역할 칸이 없다 — server/ 는 이 갈래 소유가
    //    아니라 스키마를 못 늘린다). 그래서 **두 사다리 중 높은 쪽**을 보낸다:
    //    단조롭게 자라므로 서버의 max 병합(js/cloudsave.js `rt`)과 어긋나지 않고,
    //    랭킹판이 「이 사람의 가장 높은 사다리」를 보여 준다.
    //    역할별 랭킹은 서버 칸이 생겨야 한다(5단계 서버 작업 몫).
    if (GAME.Api && GAME.Api.enabled && GAME.Api.enabled()) {
      var id = GAME.Account.current();
      if (id) {
        var top = Math.max(this._roleRec(rec, 'controller').score,
                           this._roleRec(rec, 'strategist').score);
        GAME.Api._fetch('/score', {
          method: 'POST',
          body: JSON.stringify({ id: id, score: 0, won: false, rt: top })
        })['catch'](function () { return null; });
      }
    }
    //  ⚠ **승급·강등을 여기서 판정해 돌려준다.** 화면이 점수만 받으면 «올랐다» 를
    //    말할 수 없고, 결과 화면이 스스로 티어를 다시 계산하면 판정이 두 벌이 된다.
    var pv = this.tierOf(before), nw = this.tierOf(me.score);
    return { delta: delta, score: me.score, role: role,
             tier: nw, prevTier: pv,
             promoted: (nw.min > pv.min) || (nw.min === pv.min && nw.div < pv.div),
             demoted:  (nw.min < pv.min) || (nw.min === pv.min && nw.div > pv.div) };
  },

  // ── 협동 보스전 기록 (시즌 2 S-C) — 세계별 승수·판수·최단 시간, 로컬만 ──────────
  //  실시간 점수와 **다른 축**이다(협동은 점수가 오르내리지 않는다). 서버 필드는 요청만
  //  (통합자 보고서: agg.coop = { [world]: { wins, best } }) — 지금은 보고하지 않는다.
  coopGet: function (world) {
    var rec = this.get();
    if (!rec.coop) rec.coop = {};
    if (world) return rec.coop[world] || { wins: 0, plays: 0, best: 0 };
    return rec.coop;
  },
  //  판이 끝나면 한 번. sec = 판 길이(초). 반환: 그 세계의 갱신된 기록.
  coopRecord: function (world, won, sec) {
    var rec = this.get();
    if (!rec.coop) rec.coop = {};
    var w = rec.coop[world] || { wins: 0, plays: 0, best: 0 };
    w.plays++;
    if (won) {
      w.wins++;
      var s = Math.max(1, Math.round(sec || 0));
      if (!w.best || s < w.best) w.best = s;
    }
    rec.coop[world] = w;
    this._save(rec);
    return { wins: w.wins, plays: w.plays, best: w.best };
  }
};
