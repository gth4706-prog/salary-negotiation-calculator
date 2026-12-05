window.GAME = window.GAME || {};

// 랭킹 — **3분류 × 2기간 = 6개 보드.**
//
//   1단계(분류) 통곡의 탑 / 수성의 탑 / 대전     ← 큰 탭. 색이 다르다.
//   2단계(기간) 7일 / 전체                       ← 작은 알약 토글. 단색이다.
//
// 두 단계를 한 줄에 6개로 늘어놓으면 폰 가로(820×390)에서 목록이 두 줄밖에 안 남는다.
// 그래서 **폰 가로는 왼쪽 세로 레일**(분류 3 → 기간 2 → 메뉴)로 접고 오른쪽 전부를
// 목록에 준다(2열 × 5행 = 10등까지 보인다. 예전 1분류 레이아웃이 8등이었다).
// PC·세로는 세로 여유가 있으므로 가운데 정렬 2줄(분류 줄 → 기간 줄)로 둔다.
//
// 서버(Worker)가 살아 있으면 전역 랭킹을, 아니면 로컬 기록을 보여준다.
// 어느 쪽인지 화면에 정확히 표시한다 — 로컬인데 '전체'라고 하면 거짓이 된다.
// ⚠ 서버가 **옛 버전**이면 분류를 모른 채 종합 점수를 돌려준다. 그걸 '탑 랭킹'이라고
//    붙이면 층수 자리에 점수가 뜬다 → `GAME.Api.board` 가 거절하고 여기서 로컬로 폴백한다.
GAME.RankScene = function () {
  Phaser.Scene.call(this, { key: 'Rank' });
};
GAME.RankScene.prototype = Object.create(Phaser.Scene.prototype);
GAME.RankScene.prototype.constructor = GAME.RankScene;

GAME.RankScene.prototype.init = function (data) {
  data = data || {};
  //  '시즌' 탭(S-F, js/season.js)은 Score.KINDS 밖이다 — 서버 보드가 없고 이 기기 기록만 보인다.
  this.kind = (data.kind === 'season' && GAME.Season) ? 'season' : GAME.Score.kindDef(data.kind).k;
  //  ⚠ v4 S — 꺼진 보드로 들어오면(옛 진입 인자·뒤로가기 복원) 켜진 첫 보드로 돌린다.
  //    안 그러면 탭에 없는 보드가 열려 어느 탭도 켜져 보이지 않는다.
  if (GAME.rankKindOn && !GAME.rankKindOn(this.kind)) this.kind = GAME.rankKind();
  // 예전 진입점이 넘기던 'live' 는 이제 없는 기간이다 → 전체로 받는다
  this.scope = (data.scope === 'week') ? 'week' : 'all';
  this.rowObjects = [];
  this.scopeLabel = null;
  this.myLabel = null;
  //  실시간 탭의 '내 순위 줄'이 목록 바닥에 고정돼 있으면 참 — 하단 '내 기록' 문구는
  //  같은 정보라 비운다. 씬 인스턴스는 재사용되므로 여기서 되돌린다.
  this._pinned = false;
};

// ── 공용 조각 ──────────────────────────────────────────────────────────────

// 분류별 색 — 탑은 호박색, 수성(전략가)은 보라, 대전(컨트롤러)은 청록.
// 게임 안에서 이미 그 역할에 쓰는 색을 그대로 가져와야 탭이 '기능'으로 읽힌다.
GAME.RankScene.prototype._kindStyle = function (k) {
  var UI = GAME.UI, C = GAME.CONFIG.COLORS;
  // 테두리 색은 **숫자 토큰**에서만 가져온다(하드코딩하면 라이트 테마에서 안 보인다).
  // 호박색 계열의 숫자 토큰은 UI.COL.focus 하나뿐이라 그걸 쓴다 — 네 테마 모두 대비 검증된 값.
  if (k === 'tower')  return { fill: UI.COL.panelAmber,  hover: UI.COL.panelAmberHi,  line: UI.COL.focus, text: C.crit };
  if (k === 'dtower') return { fill: UI.COL.panelPurple, hover: UI.COL.panelPurpleHi, line: C.strategist, text: C.accentAlt };
  if (k === 'season') return { fill: UI.COL.panelAmber,  hover: UI.COL.panelAmberHi,  line: UI.COL.focus, text: C.warn };
  return { fill: UI.COL.panelTeal, hover: UI.COL.panelTealHi, line: C.controller, text: C.accent };
};

//  탭 목록 — Score.KINDS + (Season 이 실려 있으면) '시즌'. 손으로 5 를 박지 않는다.
GAME.RankScene.prototype._kinds = function () {
  var ks = GAME.Score.KINDS.slice();
  if (GAME.Season) ks.push({ k: 'season', n: '시즌', short: '시즌', unit: '' });
  //  ⚠ v4 S 갈래(2026-12-05) — **꺼진 모드의 보드는 탭에서 뺀다.** 로비에서 모드를
  //    들어냈는데 랭킹에 탭이 남아 있으면 「무슨 게임인지 모르겠다」가 그대로다
  //    (버튼 하나라도 남으면 실패다). 표 자체는 `Score.KINDS` 에 그대로 있다.
  if (GAME.rankKindOn) ks = ks.filter(function (d) { return GAME.rankKindOn(d.k); });
  return ks.length ? ks : GAME.Score.KINDS.slice(0, 1);
};
//  현재 탭의 정의. 시즌은 Score 가 모르므로 여기서 만든다.
GAME.RankScene.prototype._kindDef = function () {
  if (this.kind === 'season') return { k: 'season', n: '시즌', short: '시즌', unit: '' };
  return GAME.Score.kindDef(this.kind);
};

//  ── 시즌 탭 (S-F, js/season.js) ─────────────────────────────────────────────
//  서버는 못 바꾸니 **이 기기의 시즌 기록**만 — 첫 줄이 내 줄(세계 정복 수·최고층·포인트),
//  그 아래 세계 5줄(정복/진입/미도달). rank 는 전부 0('-') — 순위가 아니다.
GAME.RankScene.prototype._seasonRows = function () {
  var S = GAME.Season;
  if (!S || !S.summary) return [];
  var me = GAME.Account.current() || '나';
  var sm = S.summary(), prog = S.progress();
  var rows = [{
    id: me, rank: 0, mine: true,
    valueText: '세계 ' + sm.conquered + '/' + sm.total + ' 정복',
    metaText: '최고 ' + (sm.bestTower || 0) + '층  ·  세계 포인트 ' + sm.points +
              (sm.coopWins ? ('  ·  협동 ' + sm.coopWins + '승') : '')
  }];
  for (var i = 0; i < prog.length; i++) {
    var p = prog[i];
    rows.push({
      id: p.icon + ' ' + p.name, rank: 0, mine: false,
      valueText: p.conquered ? '정복' : (p.entered ? (p.current ? '도전 중' : '진입') : '미도달'),
      metaText: p.from + (isFinite(p.to) ? ('~' + p.to) : '+') + '층  ·  세계 보스 ' + p.boss + '층'
    });
  }
  return rows;
};
GAME.RankScene.prototype._seasonNote = function () {
  var sm = GAME.Season.summary();
  return '시즌 ' + sm.id + ' · ' + sm.name + '  —  ' + sm.start + ' ~ ' + sm.end +
         (sm.ended ? ' (종료)' : ' (D-' + sm.daysLeft + ')') + '  ·  이 기기 기록';
};

// 1단계 탭
GAME.RankScene.prototype._kindTab = function (k, name, cx, cy, w, h, fs) {
  var self = this;
  var on = (k === this.kind);
  var st = this._kindStyle(k);
  var b = GAME.UI.button(this, cx, cy, w, h, name, function () {
    if (k === self.kind) return;
    self.scene.start('Rank', { kind: k, scope: self.scope });
  }, on ? { fill: st.fill, hover: st.hover, color: st.text, fontSize: fs }
        : { fontSize: fs });
  if (on) b.rect.setStrokeStyle(2, st.line);
  return b;
};

// 2단계 토글 — 알약 모양·단색. 1단계와 **모양부터 다르게** 해서 층이 눈에 보이게 한다.
GAME.RankScene.prototype._scopePill = function (s, name, cx, cy, w, h, fs) {
  var self = this;
  var UI = GAME.UI, C = GAME.CONFIG.COLORS;
  var on = (s === this.scope);
  // ⚠ 반경은 **실제 픽셀**로 준다. `UI.R.pill`(999) 같은 CSS 관용 값을 Phaser
  //   Graphics 의 fillRoundedRect 에 그대로 넘기면 헤드리스에서 프레임이 돌아오지 않는다
  //   (실측: loop.step 20회에서 8초 타임아웃). 알약 모양은 반경 = 높이/2 다.
  var rad = Math.max(4, Math.floor(h / 2) - 1);
  var b = UI.button(this, cx, cy, w, h, name, function () {
    if (s === self.scope) return;
    self.scene.start('Rank', { kind: self.kind, scope: s });
  }, on ? { fill: UI.COL.surfaceHi, color: C.text, radius: rad, fontSize: fs, flat: true }
        : { fill: UI.COL.bg, color: C.textDim, radius: rad, fontSize: fs, flat: true });
  b.rect.setStrokeStyle(on ? 2 : 1, on ? UI.COL.borderUi : UI.COL.border);
  return b;
};

GAME.RankScene.prototype._load = function () {
  var self = this;
  if (this.kind === 'season') {
    //  시즌 — 서버 없음. 로컬 요약만 그리고 끝.
    this._setNote(this._seasonNote());
    this._renderRows(this._seasonRows());
    return;
  }
  var local = GAME.Score.kindBoard(this.kind, this.scope);
  this._renderRows(local);

  if (!GAME.Api.enabled()) return;

  //  ── 이 기기 기록을 서버에 한 번 밀어 올린다 (2026-08-05) ──────────────────
  //  사용자 신고: "안드로이드로 접속했을때 아이폰에서 쌓은 기록이 안보여".
  //  점수는 **난 순간에만** 서버로 가고 재시도가 없다 → 그때 서버에 못 붙었던 기기의
  //  기록은 영영 로컬에만 남는다. 랭킹 화면은 사용자가 "내 기록이 없다"를 **바로 그
  //  자리에서 알아채는 화면**이라, 고치기 가장 좋은 지점이 여기다.
  //  ⚠ 멱등하다(`Score.resync` 주석 참조) — 총점·판수는 안 건드리고 최고 기록만 올린다.
  //  ⚠ 목록 갱신을 **기다리지 않는다.** 올린 값이 이번 화면에 반영되지 않아도
  //    다음에 열면 보인다 — 화면이 뜨는 것을 재동기화가 막으면 안 된다.
  //  ⚠ 다시 부를 때 무한히 돌지 않는다: 성공하면 `_resynced` 가 참으로 남아
  //    두 번째 `resync()` 는 곧바로 null 을 돌려준다(= 여기서 멈춘다).
  GAME.Score.resync().then(function (r) {
    if (r && r.sent && self.scene.isActive()) self._load();
  });

  GAME.Api.board(this.kind, this.scope).then(function (res) {
    if (!self.scene.isActive()) return;
    self._setNote(GAME.Score.scopeNote(true));
    var rows = (res && res.rows) || [];
    self._renderRows(rows);
    //  ⚠ **'내 기록' 줄도 같이 갱신해야 한다.** 예전에는 create 때 한 번만 계산해서
    //    목록은 서버(전체 플레이어)인데 순위는 로컬(이 브라우저) 기준으로 남았다 —
    //    나보다 높은 사람이 다섯 명 떠 있는데 "1위"라고 적히는 상태였다(QA 실측).
    //    랭킹 화면에서 '내 순위'가 거짓이면 이 화면의 존재 이유가 무너진다.
    self._setMy(self._myTextFrom(rows));
  }).catch(function (e) {
    // 서버가 죽었거나 아직 분류를 모르는 옛 버전 → 로컬 기록을 그대로 둔다
    if (!self.scene.isActive()) return;
    //  ⚠ **왜 안 붙었는지를 화면에 남긴다** (2026-08-03 아이폰 신고).
    //    예전에는 조용히 로컬로 되돌아가서, 사용자에게는 "그냥 연결이 안 된다"로만
    //    보이고 원인을 물어볼 수가 없었다. 기기에서 재현되는 실패는 그 기기 화면에
    //    이유가 떠 있어야 잡을 수 있다 — 나는 그 아이폰에 못 들어간다.
    //  ⚠ 사유를 **덧붙이지 않고 갈아끼운다.** v1.21 에서 뒤에 이어 붙였더니 문구가
    //    두 줄이 되어 세로 레이아웃에서 제목·탭을 덮었다(QA 실측, 3분류 전부).
    //    안내줄은 한 줄이라는 전제로 배치돼 있으므로 길이를 늘리면 안 된다.
    var note = GAME.Score.scopeNote(e && e.legacy ? 'legacy' : false);
    var why = (GAME.Api && GAME.Api.lastError) || (e && e.message);
    self._setNote(why ? ('서버 연결 실패 — ' + why) : note);
  });
};

//  서버가 준 순위표에서 내 줄을 찾아 문구를 만든다. 못 찾으면(= 순위권 밖)
//  값은 로컬 최고 기록으로 보여 주되 **순위는 붙이지 않는다** — 모르는 것을
//  아는 척하면 안 된다(예전 버그가 정확히 그것이었다).
GAME.RankScene.prototype._myTextFrom = function (rows) {
  var me = GAME.Account.current();
  if (!me) return '로그인하지 않았습니다';
  var d = GAME.Score.kindDef(this.kind);
  for (var i = 0; i < (rows || []).length; i++) {
    if (rows[i] && rows[i].id === me) {
      return me + ' · ' + d.n + ' ' + Number(rows[i].value).toLocaleString('ko-KR') + d.unit +
             ' · ' + (i + 1) + '위';
    }
  }
  var mine = GAME.Score.myBest(me, this.kind, this.scope);
  if (!mine) return me + ' · ' + d.n + ' 기록 없음';
  return me + ' · ' + d.n + ' ' + mine.value.toLocaleString('ko-KR') + d.unit + ' · 순위권 밖';
};

GAME.RankScene.prototype._setMy = function (s) {
  if (this._pinned) s = '';        // 고정된 내 순위 줄이 이미 말하고 있다
  if (this.myLabel && this.myLabel.setText) this.myLabel.setText(s);
};

//  실시간 탭의 고정 줄 재료 — 서버 순위표에 내가 있으면 그 줄(순위 포함), 없으면
//  로컬 최고 기록(순위 없음 → rankRow 가 '-' 로 그린다). 기록이 없으면 null.
GAME.RankScene.prototype._myPin = function (rows) {
  if (this.kind !== 'rt') return null;
  var me = GAME.Account.current();
  if (!me) return null;
  for (var i = 0; i < (rows || []).length; i++) {
    if (rows[i] && rows[i].id === me) return { r: rows[i], rank: i + 1 };
  }
  var mine = GAME.Score.myBest(me, this.kind, this.scope);
  return mine ? { r: mine, rank: 0 } : null;
};

GAME.RankScene.prototype._setNote = function (s) {
  if (this.scopeLabel && this.scopeLabel.setText) this.scopeLabel.setText(s);
};

// '내 기록' 한 줄 — 분류마다 단위가 다르다
GAME.RankScene.prototype._myText = function () {
  var me = GAME.Account.current();
  if (!me) return '로그인하지 않았습니다';
  if (this.kind === 'season') {
    var sm = GAME.Season.summary();
    return me + ' · 세계 ' + sm.conquered + '/' + sm.total + ' 정복 · 최고 ' + (sm.bestTower || 0) + '층 · 세계 포인트 ' + sm.points;
  }
  var d = GAME.Score.kindDef(this.kind);
  var mine = GAME.Score.myBest(me, this.kind, this.scope);
  var rank = GAME.Score.kindRankOf(me, this.kind, this.scope);
  if (!mine) return me + ' · ' + d.n + ' 기록 없음';
  return me + ' · ' + d.n + ' ' + mine.value.toLocaleString('ko-KR') + d.unit +
    (rank ? ' · ' + rank + '위' : '');
};

// ── PC(1340×900) · 세로(420×900) ───────────────────────────────────────────
GAME.RankScene.prototype.create = function () {
  if (GAME.Music) GAME.Music.play('lobby');
  var C = GAME.CONFIG.COLORS;
  var W = GAME.CONFIG.WIDTH, H = GAME.CONFIG.HEIGHT;
  var P = GAME.CONFIG.PORTRAIT;
  var self = this;

  this.cameras.main.setBackgroundColor(C.bg);
  if (GAME.CONFIG.PHONE) { this._buildPhone(); return; }

  //  제목 + 리본 띠 (W4). 말린 끝이 제목 위로 (35-3)·s px 솟으므로 제목은 그만큼
  //  아래에서 시작한다 — 띠 전체 상자(full)가 화면 안에 들도록 top 을 먼저 정하고
  //  제목 y 를 거기서 역산한다. 다음 줄(안내)은 full.bottom 에서 이어 내린다.
  //  s=0.7: 세로 900 에서 목록 8행이 유지되는 끝 크기(1.0 이면 7행으로 준다).
  var ribS = 0.7;
  var ribIns = (GAME.UIBank && GAME.UIBank.DATA.texRibbonSm.inset) || { t: 35 };
  var titleTop = 6 + (ribIns.t - 3) * ribS + 4;
  var title = GAME.UI.label(this, W / 2, titleTop, '랭킹', P ? 26 : 34, '#fff6df', 0.5)
    .setOrigin(0.5, 0);
  var rib = GAME.UI.ribbonBehind(this, title, { padX: P ? 28 : 40, padY: 4, maxW: W - 8, scale: ribS });
  this.scopeLabel = GAME.UI.label(this, W / 2, rib.full.bottom + 2,
    GAME.Api.enabled() ? '서버 확인 중…' : GAME.Score.scopeNote(),
    'micro', C.textDim, 0.5).setOrigin(0.5, 0).setWordWrapWidth(W - 40);

  // ── 1단계: 분류 ──
  var kinds = this._kinds();
  // 탭·버튼 높이는 어느 화면에서도 56 — 폰(설계px×0.929=52 CSS px)과 PC 모두
  // 모바일 최소 규격 위에 둔다. 세로 900 이라 데스크톱도 높이가 아깝지 않다.
  var th = 56;
  var tw = Math.min(W - 24, P ? 396 : 640);
  var tcy = this.scopeLabel.y + this.scopeLabel.height + 6 + th / 2;
  var tc = GAME.Layout.cols(kinds.length, { gap: 8, width: tw, left: (W - tw) / 2, pad: 0 });
  //  세로(396px)에 탭 5개면 칸이 73px — '수성의 탑'(16px ≈ 72px)이 넘친다 → 5개부터 14px.
  //  UI.button 은 라벨을 스스로 줄이지 않는다(넘침 감사가 잡는 계열).
  var tfs = P ? (kinds.length >= 5 ? 14 : 16) : 17;
  for (var i = 0; i < kinds.length; i++) {
    this._kindTab(kinds[i].k, kinds[i].n, tc[i].cx, tcy, tc[i].w, th, tfs);
  }

  // ── 2단계: 기간 ──
  var sh = 56;
  var sw = Math.min(W - 140, 264);
  var scy = tcy + th / 2 + 10 + sh / 2;
  var sLeft = (W - sw) / 2;
  var sc = GAME.Layout.cols(2, { gap: 8, width: sw, left: sLeft, pad: 0 });
  //  시즌 탭에는 기간이 없다(시즌 자체가 기간) — 줄 자리는 그대로 두고 알약만 안 그린다.
  if (this.kind !== 'season') {
    GAME.UI.label(this, sLeft - 10, scy, '기간', 'micro', C.textFaint || C.textDim, 1)
      .setOrigin(1, 0.5);
    for (var s = 0; s < GAME.Score.SCOPES.length; s++) {
      this._scopePill(GAME.Score.SCOPES[s].k, GAME.Score.SCOPES[s].n,
        sc[s].cx, scy, sc[s].w, sh, P ? 16 : 16);
    }
  }

  // 목록 — 1줄 정체(순위·닉네임·값), 2줄 부연(영웅/장비·리그)
  this.geo = {
    top: scy + sh / 2 + 30,
    rowH: GAME.UI.RANK_ROW_H + 6,
    pad: P ? 16 : 60
  };
  this.geo.maxRows = Math.max(3, Math.floor((H - this.geo.top - (P ? 100 : 112)) / this.geo.rowH));

  this._load();

  // 버튼 줄 **위쪽 끝**을 기준으로 아래에서 위로 자란다. 고정 오프셋으로 두면
  // 문구가 2줄이 되는 순간 버튼을 파고들었다(실측 세로 420×900, 겹침 2건).
  var btnH0 = 56;
  var btnCy = H - (P ? 32 : 34);            // 세로 900 에서 바닥이 정확히 896 (밖으로 안 나간다)
  this.myLabel = GAME.UI.label(this, W / 2, btnCy - btnH0 / 2 - 8,
    this._pinned ? '' : this._myText(), P ? 15 : 15, C.text, 0.5)
    .setWordWrapWidth(W - 40).setOrigin(0.5, 1);

  var bw = Math.min(W - 24, 420);
  var bc = GAME.Layout.cols(2, { gap: 10, width: bw, left: (W - bw) / 2, pad: 0 });
  //  ← 화살표는 아이콘(A-2 iconBack)이 대신한다 — 못 서면 글자 화살표로 되돌린다.
  var backBtn = GAME.UI.button(this, bc[0].cx, btnCy, bc[0].w, btnH0, '메뉴', function () {
    self.scene.start('Menu');
  }, { fontSize: P ? 17 : 16 });
  if (!(GAME.LobbyArt && GAME.LobbyArt.iconFor(self, backBtn, 'iconBack'))) backBtn.setLabel('← 메뉴');
  GAME.UI.button(this, bc[1].cx, btnCy, bc[1].w, btnH0, '닉네임 바꾸기', function () {
    GAME.Account.logout();
    self.scene.start('Login');
  }, { fontSize: P ? 15 : 15 });
};

// ── 폰 가로 (820×390) ──────────────────────────────────────────────────────
// 왼쪽 레일에 조작을 전부 접고 오른쪽을 목록에 준다.
GAME.RankScene.prototype._buildPhone = function () {
  var C = GAME.CONFIG.COLORS;
  var UI = GAME.UI;
  var W = GAME.CONFIG.WIDTH, H = GAME.CONFIG.HEIGHT;
  var self = this;
  var PAD = 14;
  var RAILW = 186;
  var TH = 56;                     // 탭·버튼 높이 (터치 타깃 55 이상)

  //  레일 제목 + 리본 띠 (W4) — 레일 폭 안에서 끝을 작게(0.5). 다음 줄은 띠 바닥에서.
  //  레일 예산: 띠 ~61 + 탭 2줄 122 + 기간 20 + 알약 56 + 8 + 버튼 56 = 323 < 390.
  var ribS = 0.5;
  var ribIns = (GAME.UIBank && GAME.UIBank.DATA.texRibbonSm.inset) || { t: 35 };
  var title = UI.label(this, PAD + RAILW / 2, 4 + (ribIns.t - 3) * ribS + 3, '랭킹', 22, '#fff6df', 0.5)
    .setOrigin(0.5, 0);
  //  띠 몸통은 제목 폭이 아니라 **레일 폭**에 맞춘다(제목 폭이면 짧막해서 표식처럼 보인다).
  var rib = UI.ribbon(this, PAD + RAILW / 2, title.getBounds().centerY, RAILW,
    Math.ceil(title.height) + 6, { maxW: RAILW, scale: ribS });
  this.children.moveBelow(rib.obj, title);

  // 1단계 — 분류 탭. 4개가 되면서(실시간 신설, 2026-08-21) 세로 한 줄로는
  // 레일 바닥 버튼이 화면(390) 밖으로 밀린다(실측 잘림) → **2×2 격자**로 접는다.
  //  시즌 탭(5번째, S-F)은 홀수 꼬리라 **셋째 줄에 레일 폭 전체**로 선다.
  //  레일 예산: 띠 ~61 + 탭 3줄 183 + 기간 20 + 알약 56 + 8 + 버튼 56 = 384 < 390.
  var kinds = this._kinds();
  var y = Math.ceil(rib.full.bottom) + 4;
  var ktw = Math.floor((RAILW - 6) / 2);
  for (var i = 0; i < kinds.length; i++) {
    var kc = i % 2, kr = Math.floor(i / 2);
    var lastOdd = (i === kinds.length - 1 && kinds.length % 2 === 1);
    this._kindTab(kinds[i].k, kinds[i].n,
      lastOdd ? (PAD + RAILW / 2) : (PAD + ktw / 2 + kc * (ktw + 6)),
      y + kr * (TH + 5) + TH / 2, lastOdd ? RAILW : ktw, TH, 13);
  }
  y += Math.ceil(kinds.length / 2) * (TH + 5);

  // 2단계 — 기간. 레일 안에서 알약 두 개. 시즌 탭은 기간이 없어 자리만 비운다.
  if (this.kind !== 'season') UI.label(this, PAD, y + 3, '기간', 'micro', C.textFaint || C.textDim, 0).setOrigin(0, 0);
  y += 20;
  var pw = Math.floor((RAILW - 8) / 2);
  if (this.kind !== 'season') {
    for (var s = 0; s < GAME.Score.SCOPES.length; s++) {
      this._scopePill(GAME.Score.SCOPES[s].k, GAME.Score.SCOPES[s].n,
        PAD + pw / 2 + s * (pw + 8), y + TH / 2, pw, TH, 16);
    }
  }
  y += TH + 8;

  // 레일 바닥 — 메뉴 / 닉네임 (← 는 아이콘이 대신, 못 서면 글자 화살표)
  var backBtn = UI.button(this, PAD + pw / 2, y + TH / 2, pw, TH, '메뉴', function () {
    self.scene.start('Menu');
  }, { fontSize: 16 });
  if (!(GAME.LobbyArt && GAME.LobbyArt.iconFor(self, backBtn, 'iconBack'))) backBtn.setLabel('← 메뉴');
  UI.button(this, PAD + pw + 8 + pw / 2, y + TH / 2, pw, TH, '닉네임', function () {
    GAME.Account.logout();
    self.scene.start('Login');
  }, { fontSize: 16 });

  // ── 오른쪽: 안내 한 줄 + 목록 2열 ──
  var lx = PAD + RAILW + 12;
  var lw = W - PAD - lx;
  var colW = Math.floor((lw - 12) / 2);

  this.scopeLabel = UI.label(this, lx, 8,
    GAME.Api.enabled() ? '서버 확인 중…' : GAME.Score.scopeNote(), 'micro', C.textDim, 0)
    .setWordWrapWidth(Math.floor(lw * 0.52));
  this.myLabel = UI.label(this, W - PAD, 8, this._myText(), 'micro', C.text, 1)
    .setOrigin(1, 0).setAlign('right').setWordWrapWidth(Math.floor(lw * 0.44));

  // 안내 두 줄(각 18px)이 들어갈 자리를 미리 비운다. 한 줄로 가정하고 32 로 잡으면
  // 문구가 길어져 두 줄이 되는 순간 1위 행을 파고든다(같은 사고를 이 화면에서 겪었다).
  this.geo = {
    top: 52, rowH: 62, h: 56, colW: colW,
    colX: [lx, lx + colW + 12], perCol: 0
  };
  this.geo.perCol = Math.max(1, Math.floor((H - 8 - this.geo.top) / this.geo.rowH));
  this.geo.maxRows = this.geo.perCol * 2;

  this._load();
};

// ── 행 그리기 ──────────────────────────────────────────────────────────────

// 값 표시 — 분류마다 단위가 다르다. 대전은 자릿수가 커서 콤마를 넣는다.
// 단위를 **같은 줄에 붙인다**: 큰 숫자 아래에 작은 단위를 따로 두면 두 글자상자가
// 세로로 7px 겹친다(실측, 폰 가로 행 높이 56). 붙이면 겹침이 구조적으로 사라진다.
GAME.RankScene.prototype._valueOf = function (r) {
  if (r && r.valueText !== undefined) return { value: String(r.valueText), unit: '' };   // 시즌 줄
  var d = GAME.Score.kindDef(this.kind);
  return {
    value: Math.round(r.value || 0).toLocaleString('ko-KR') + (d.unit || ''),
    unit: ''
  };
};

// 부연 한 줄. **통곡의 탑은 여기에 영웅·장비가 들어간다**(사용자 요구).
GAME.RankScene.prototype._metaOf = function (r) {
  if (r && r.metaText !== undefined) return String(r.metaText);   // 시즌 줄
  if (this.kind === 'tower') {
    var hero = GAME.Score.heroName(r.hero);
    if (hero) return hero + (r.gear ? ' · ' + r.gear : '');
    return r.at ? this._ago(r.at) : '영웅 미기록';
  }
  if (this.kind === 'arena') {
    var lg = (GAME.Arena && GAME.Arena.leagueOf) ? GAME.Arena.leagueOf(r.value) : null;
    return (lg ? lg.name : '대전') + (r.at ? ' · ' + this._ago(r.at) : '');
  }
  if (this.kind === 'rt') {
    //  전적(승/패)이 **있으면** 보인다 — 서버 줄이 wins/losses 를 실어 오면 그것,
    //  내 줄이면 이 기기의 RtScore(서버는 점수만 받는다 — rtscore.js). 둘 다 없으면 시각만.
    var w = r.wins, l = r.losses;
    var me = GAME.Account.current();
    if ((w === undefined || l === undefined) && r.id === me && GAME.RtScore) {
      try { var rec = GAME.RtScore.get(); w = rec.wins; l = rec.losses; } catch (e) {}
    }
    var hasRec = (typeof w === 'number' && typeof l === 'number' && (w + l) > 0);
    var parts = [];
    //  ⚠ 티어를 **맨 앞**에 둔다(2026-09-14) — 점수는 이미 오른쪽 칸에 숫자로 있다.
    //    여기서까지 숫자를 되풀이하면 «이 사람이 어디쯤인가» 는 여전히 안 읽힌다.
    if (GAME.RtScore && GAME.RtScore.tierOf) parts.push(GAME.RtScore.tierOf(r.value).label);
    if (hasRec) parts.push(w + '승 ' + l + '패');
    if (r.at) parts.push(this._ago(r.at));
    return parts.length ? parts.join(' · ') : '실시간 대전';
  }
  return r.at ? this._ago(r.at) : '이전 기록';
};

GAME.RankScene.prototype._ago = function (t) {
  if (!t) return '이전 기록';
  var d = Math.floor((Date.now() - t) / 864e5);
  // 서버가 이상한 시각을 주면(0 에 가까운 값, 미래) '20662일 전' 같은 게 뜬다.
  // 표시는 데이터를 신뢰하지 않는 쪽으로 — 말이 안 되면 그냥 '이전 기록'.
  if (d < 0 || d > 3650) return '이전 기록';
  if (d === 0) return '오늘';
  if (d === 1) return '어제';
  return d + '일 전';
};

GAME.RankScene.prototype._empty = function () {
  if (this.kind === 'season') return '시즌 기록이 아직 없습니다.\n통곡의 탑에서 한 층이라도 오르면 여기에 올라갑니다.';
  var d = GAME.Score.kindDef(this.kind);
  var how = this.kind === 'tower' ? '통곡의 탑에서 한 층이라도 오르면'
          : this.kind === 'dtower' ? '수성의 탑에서 한 층이라도 막아내면'
          : this.kind === 'rt' ? '실시간 대전을 한 판이라도 치르면'
          : '대전에서 한 판이라도 겨루면';
  return '아직 ' + d.n + ' 기록이 없습니다.\n' + how + ' 여기에 올라갑니다.';
};

GAME.RankScene.prototype._clearRows = function () {
  for (var d = 0; d < this.rowObjects.length; d++) {
    if (this.rowObjects[d] && this.rowObjects[d].destroy) this.rowObjects[d].destroy();
  }
  this.rowObjects = [];
};

GAME.RankScene.prototype._renderRows = function (rows) {
  rows = rows || [];
  if (GAME.CONFIG.PHONE) { this._renderRowsPhone(rows); return; }

  var C = GAME.CONFIG.COLORS;
  var W = GAME.CONFIG.WIDTH;
  var P = GAME.CONFIG.PORTRAIT;
  var g = this.geo;
  var me = GAME.Account.current();
  var d = this._kindDef();
  var season = this.kind === 'season';

  this._clearRows();
  var keep = this.rowObjects;
  function add(o) { keep.push(o); return o; }

  if (!rows.length) {
    add(GAME.UI.label(this, W / 2, g.top + 40, this._empty(), 'caption', C.textDim, 0.5)
      .setAlign('center').setLineSpacing(8));
    return;
  }

  var rowW = W - g.pad * 2;
  add(GAME.UI.label(this, g.pad + 4, g.top - 22, season ? '나 · 세계' : '순위 · 닉네임', 'micro', C.textDim, 0));
  add(GAME.UI.label(this, W - g.pad - 4, g.top - 22, season ? '정복' : (d.n + ' 기록'), 'micro', C.textDim, 1)
    .setOrigin(1, 0));

  //  실시간 탭(W4): 내 순위 줄을 **목록 맨 아래에 고정** — 마지막 칸을 그 줄에 비워 둔다.
  //  내가 상위권에 이미 보여도 고정 줄은 남는다(순위표의 관용 — 스크롤 없이 늘 보인다).
  var pin = this._myPin(rows);
  this._pinned = !!pin;
  if (pin) this._setMy('');
  var visible = Math.min(rows.length, g.maxRows - (pin ? 1 : 0));

  for (var i = 0; i < visible; i++) {
    var r = rows[i];
    var v = this._valueOf(r);
    var row = GAME.UI.rankRow(this, g.pad, g.top + i * g.rowH, rowW, {
      rank: r.rank !== undefined ? r.rank : i + 1,      // 시즌 줄은 0('-') — 순위가 아니다
      id: r.id,
      valueText: v.value,
      unitText: v.unit,
      metaText: this._metaOf(r),
      mine: r.mine !== undefined ? !!r.mine : (r.id === me)
    });
    for (var q = 0; q < row.objs.length; q++) keep.push(row.objs[q]);
  }

  var yAfter = g.top + visible * g.rowH;
  if (pin) {
    var pv = this._valueOf(pin.r);
    var prow = GAME.UI.rankRow(this, g.pad, yAfter + 6, rowW, {
      rank: pin.rank,                       // 0 이면 rankRow 가 '-' 로 그린다(순위권 밖)
      id: me,
      valueText: pv.value,
      unitText: pv.unit,
      metaText: this._metaOf(pin.r),
      mine: true
    });
    for (var pq = 0; pq < prow.objs.length; pq++) keep.push(prow.objs[pq]);
    yAfter += 6 + g.rowH;
  }

  if (rows.length > visible) {
    add(GAME.UI.label(this, W / 2, yAfter + 4,
      '외 ' + (rows.length - visible) + '명 더 있음', 'micro', C.textDim, 0.5));
  }
};

// 폰 가로 — 같은 2줄 행을 **2열**로 흘린다. 1~N 위가 왼쪽 열, 그 다음이 오른쪽 열이라
// 위에서 아래로 읽는 순서가 유지된다(행 우선으로 채우면 1위 옆에 2위가 와 순위가 꼬인다).
GAME.RankScene.prototype._renderRowsPhone = function (rows) {
  var C = GAME.CONFIG.COLORS;
  var UI = GAME.UI;
  var g = this.geo;
  var me = GAME.Account.current();

  this._clearRows();
  var keep = this.rowObjects;

  if (!rows.length) {
    keep.push(UI.label(this, g.colX[0], g.top + 40, this._empty(), 'micro', C.textDim, 0)
      .setLineSpacing(8).setWordWrapWidth(g.colW * 2));
    return;
  }

  //  실시간 탭(W4): 내 순위 줄은 **오른쪽 열 맨 아래 칸**에 고정 — 그 칸은 비워 둔다.
  var pin = this._myPin(rows);
  this._pinned = !!pin;
  if (pin) this._setMy('');
  var n = Math.min(rows.length, g.maxRows - (pin ? 1 : 0));
  for (var i = 0; i < n; i++) {
    var col = i < g.perCol ? 0 : 1;
    var idx = i - col * g.perCol;
    var r = rows[i];
    var v = this._valueOf(r);
    var row = UI.rankRow(this, g.colX[col], g.top + idx * g.rowH, g.colW, {
      rank: r.rank !== undefined ? r.rank : i + 1,      // 시즌 줄은 0('-')
      id: r.id,
      valueText: v.value,
      unitText: v.unit,
      metaText: this._metaOf(r),
      mine: r.mine !== undefined ? !!r.mine : (r.id === me)
    }, { height: g.h });
    for (var q = 0; q < row.objs.length; q++) keep.push(row.objs[q]);
  }
  if (pin) {
    var pv = this._valueOf(pin.r);
    var prow = UI.rankRow(this, g.colX[1], g.top + (g.perCol - 1) * g.rowH, g.colW, {
      rank: pin.rank,
      id: me,
      valueText: pv.value,
      unitText: pv.unit,
      metaText: this._metaOf(pin.r),
      mine: true
    }, { height: g.h });
    for (var pq = 0; pq < prow.objs.length; pq++) keep.push(prow.objs[pq]);
  }
};
