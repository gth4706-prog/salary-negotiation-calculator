window.GAME = window.GAME || {};

GAME.MenuScene = function () {
  Phaser.Scene.call(this, { key: 'Menu' });
};
GAME.MenuScene.prototype = Object.create(Phaser.Scene.prototype);
GAME.MenuScene.prototype.constructor = GAME.MenuScene;

GAME.MenuScene.prototype.create = function () {
  //  피팅 도구(?fit=1) — 로그인 검사보다 먼저(도구는 계정이 필요없다).
  if (location.search.indexOf('fit=1') >= 0) { this.scene.start('Fit'); return; }
  if (GAME.Music) GAME.Music.play('lobby');
  var C = GAME.CONFIG.COLORS;
  var W = GAME.CONFIG.WIDTH, H = GAME.CONFIG.HEIGHT;
  var P = GAME.CONFIG.PORTRAIT;
  var self = this;

  // 로그인하지 않았으면 로그인 화면으로 보낸다
  if (!GAME.Account.current()) { this.scene.start('Login'); return; }

  //  메타(v3.0) — 보류된 일일 과제 골드 정산 + 못 띄운 업적 토스트를 여기서 흘린다.
  //  ⚠ v4 S 갈래 — 메타(업적·칭호·일일 과제·출석·레벨/XP)·시즌·클라우드 세이브는
  //    `GAME.MODES` 로 꺼져 있다. **정산까지 막는다** — 토스트만 막으면 상태는 계속
  //    움직여서, 나중에 켰을 때 「받은 적 없는 보상이 이미 받은 것」이 된다.
  if (GAME.modeOn('meta')) {
    if (GAME.Daily && GAME.Daily.settle) { try { GAME.Daily.settle(); } catch (e) {} }
    if (GAME.Progress && GAME.Progress.settle) { try { GAME.Progress.settle(); } catch (e) {} }   //  출석·보류 보상
  }
  //  시즌 2(js/season.js) — 탑 최고층으로 세계 정복을 맞추고 시즌 보상을 지급한다. 토스트는
  //  아래 delayedCall 의 Achievements.flush 가 함께 흘린다(같은 MetaToast 큐).
  if (GAME.modeOn('season') && GAME.Season && GAME.Season.settle) { try { GAME.Season.settle(); } catch (e) {} }
  if (GAME.modeOn('cloudSave') && GAME.CloudSave && GAME.CloudSave.push) { try { GAME.CloudSave.push(); } catch (e) {} }   //  진행 밀어 올리기(디바운스)
  if (GAME.modeOn('meta')) this.time.delayedCall(900, function () {
    if (!self.scene.isActive()) return;
    if (GAME.Achievements && GAME.Achievements.flush) GAME.Achievements.flush(self);
    if (GAME.Progress && GAME.Progress.flush) GAME.Progress.flush(self);
  });

  //  운영 지급(js/gift.js) — 다른 팝업(튜토리얼 등)이 열려 있으면 이번엔 건너뛰고
  //  다음 메뉴 진입에 다시 확인한다. 캐릭터가 없어도 마찬가지로 미룬다.
  //  ⚠ v4 S — 운영 지급은 **통곡의 탑 골드**(TowerChar)로 들어간다(js/gift.js 머릿글).
  //    탑이 꺼지면 쓸 데가 없는 돈이라 받는 팝업이 보상이 아니라 방해가 된다.
  this.time.delayedCall(600, function () {
    if (GAME.modeOn('tower') && GAME.Gift && self.scene.isActive()) GAME.Gift.claim(self);
  });

  this.cameras.main.setBackgroundColor(C.bg);
  if(GAME.Duel){ GAME.Duel.home(this); this._tail(); return; }

  // ── 로비 배경: 계란들이 걸어다닌다 (2026-08-01) ─────────────────────────────
  //  이 게임의 아트를 첫 화면이 하나도 안 보여 주고 있었다. 순수 렌더라 다른 데는
  //  아무 영향이 없다(js/lobbyart.js 주석 참조).
  //  ⚠ 씬 인스턴스는 재사용된다 — 매번 새로 만들고, 나갈 때 반드시 지운다.
  //  배경은 **전 프로필**에서 그린다(영웅 아트와 달리 글자 뒤라 겹칠 일이 없다).
  //  ⚠ `start` 보다 먼저 불러야 depth 순서가 맞는다(배경 -60 → 영웅 -50).
  //  생성 배경 일러스트가 도착해 있으면 그걸 깔고 절차 배경은 접는다(uibank —
  //  소재 전에는 ready() false 라 지금 화면 그대로). 영웅 퍼레이드는 그 위에 그대로.
  this._bgImg = GAME.UIBank ? GAME.UIBank.cover(this, 'bgMenu', W / 2, H / 2, W, H,
    { depth: -70 }) : null;
  //  일러스트가 깔리면 데모의 절차 능선·목책도 접는다(그림 위 흰 말뚝 이중 방지).
  if (GAME.LobbyArt) GAME.LobbyArt.noScenery = !!this._bgImg;
  this._backdrop = (!this._bgImg && GAME.LobbyArt) ? GAME.LobbyArt.backdrop(this) : null;
  this._parade = GAME.LobbyArt ? GAME.LobbyArt.start(this) : null;
  this.events.off('shutdown', this._paradeStop, this);
  this.events.once('shutdown', this._paradeStop, this);

  // 폰 가로(820×390)는 세로로 쌓을 높이가 없다 → 좌(간판)/우(모드 그리드)로 펼친다.
  if (GAME.CONFIG.PHONE) { this._buildPhone(); this._tail(); return; }

  var u = H / 100;

  //  로고 — 화면 이름 정책은 「계란들의 전쟁」 하나다(스토어·타이틀과 통일, 2026-08-21).
  //  간판체: 굵은 잉크 테두리 + 낙하 그림자. UI.label 은 스트로크가 없어 직접 만든다.
  var titleTx = this.add.text(W / 2, u * 12, '계란들의 전쟁', {
    fontFamily: (GAME.CONFIG.FONT_DISPLAY || GAME.CONFIG.FONT) + ', ' + GAME.CONFIG.FONT,
    fontSize: (P ? 30 : 52) + 'px', color: '#fff6df',
    stroke: '#3a2c16', strokeThickness: P ? 7 : 10
  }).setOrigin(0.5);
  titleTx.setShadow(0, P ? 4 : 6, 'rgba(46,32,14,0.45)', 6, false, true);
  //  타이틀 옆 계란 — 이모지(🥚) 대신 이 게임의 재료로 그린다.
  if (GAME.LobbyArt) {
    var tg = this.add.graphics().setDepth((titleTx.depth || 0) + 1);
    var ts = (P ? 28 : 50) * 1.15;
    GAME.LobbyArt.mark(tg, 'egg', titleTx.x - titleTx.width / 2 - ts * 0.62, titleTx.y, ts);
  }
  GAME.UI.label(this, W / 2, u * 18, '계란 부족 비대칭 실시간 대전', P ? 15 : 18, C.textDim, 0.5);
  // 제목 밑 작은 장식 — 간판처럼 보이게. Graphics 라 글자 겹침에 영향이 없다.
  GAME.UI.titleRule(this, W / 2, u * 21, P ? 170 : 240);

  var me = GAME.Account.current();
  var rec = GAME.Score.of(me);
  var rank = GAME.Score.rankOf(me, 'all');
  GAME.UI.label(this, W / 2, u * 25,
    me + '  ·  누적 ' + rec.total.toLocaleString('ko-KR') + '점  ·  격파 ' + rec.rounds + '회' +
    (rank ? '  ·  ' + rank + '위' : ''),
    P ? 15 : 15, C.accent, 0.5);
  //  ── 이어하기를 **찾을 수 있게** 한다 (2026-08-05 사용자 지시) ────────────────
  //  기능을 만들어 두고 탑 허브 안쪽에만 두면 아무도 못 찾는다. 닉네임 바로 아래가
  //  "이 계정은 이 기기 것"이라는 사실을 읽는 자리라, 그 한계를 말할 자리도 여기다.
  //  ⚠ v4 S — 이어하기는 **통곡의 탑 안**에 있다. 탑이 꺼지면 **가는 길이 없는 안내**가
  //    되므로 줄도 안내창도 같이 접는다(없는 길을 가리키는 글은 없는 것보다 나쁘다).
  //    그 자리는 ③ 「왜 계속하나」 한 줄이 받는다.
  var carryLbl;
  if (GAME.modeOn('tower')) {
    carryLbl = GAME.UI.label(this, W / 2, u * 28,
      '기기를 바꾸려면  통곡의 탑 → 이어하기', P ? 13 : 13, C.textFaint, 0.5);
    this._carryNotice();
  } else {
    //  ③ 「왜 계속하나」 — 있는 것을 보이게 한다(RtScore 의 역할별 사다리·티어).
    var pref = GAME.duelPref ? GAME.duelPref() : { role: 'controller' };
    var goal = GAME.rtGoalLine ? GAME.rtGoalLine(pref.role) : '';
    carryLbl = GAME.UI.label(this, W / 2, u * 28,
      goal ? (GAME.DUEL_ROLE_LABEL[pref.role || 'controller'] + '  ·  ' + goal) : ' ',
      P ? 14 : 15, C.warn, 0.5);
  }
  this._dailyReward();

  var bw = Math.min(W - 60, 440);

  //  🌋 시즌 배너 + 세계 진행 5칸 (시즌 2 · js/season.js) — 이어하기 줄 아래에 **실측 높이로**
  //  이어 내리고, 모드 버튼 흐름(by)은 그 바닥에서 시작한다. Season 이 없으면 by 는 예전 값
  //  그대로다(u*31). 아래 안내 두 줄은 바닥을 넘으면 버튼 줄 아래로만 당겨진다(기존 로직).
  //  (carryLbl 은 origin 0.5 — 바닥 = y + height/2)
  var seasonBottom = GAME.modeOn('season')
    ? this._seasonStrip(W / 2, carryLbl.y + carryLbl.height / 2 + u * 0.7, bw, { small: P })
    : null;

  //  ⚠ v4 S — 탑 기록을 **여기서 읽지 않는다.** `GAME.Tower.get()`·`DefendTower.get()` 은
  //    없으면 레코드를 만들어 저장한다 — 꺼진 모드의 상태를 로비가 움직이면 안 된다.
  //    필요한 쪽(아래 각 모드 블록)이 자기 안에서 읽는다.

  // 두 탑(컨트롤러/전략가)이 나란히 서고 그 아래 자유 모드 둘.
  // 버튼이 4개로 늘어 고정 좌표(u*34/49/63)로는 아래 안내문과 겹친다
  // → **위에서 아래로 흐르는 배치**로 바꾼다. 버튼 높이가 바뀌어도 안 겹친다.
  var BH = GAME.UI.BTN_H || 58;            // 설계 px
  var SUB = u * 4.6;                       // 버튼 아래 설명 한 줄이 차지하는 여백
  var by = Math.max(u * 31, seasonBottom ? seasonBottom + u * 0.9 : 0) + BH / 2;
  //  ⚠ 만든 버튼을 **돌려준다**. 표식(js/lobbyart.js `markFor`)이 라벨 폭을 읽어
  //    왼쪽에 붙는데, 그러려면 버튼을 만든 뒤의 `text` 를 잡을 수 있어야 한다.
  function modeButton(label, desc, opts, onTap, mark) {
    var btn = GAME.UI.button(self, W / 2, by, bw, BH, label, onTap, opts);
    if (mark && GAME.LobbyArt) GAME.LobbyArt.markFor(self, btn, mark, 1);
    // 설명문은 **위 기준(origin y=0)**으로 버튼 바로 아래에 붙이고, **반드시 한 줄**로 둔다.
    // 두 줄이 되면 아래 버튼을 덮었다(세로에서 3건 실측). 행 간격(SUB)은 한 줄 기준이라
    // 줄이 늘어나는 순간 그만큼 그대로 겹친다 → 넘치면 줄을 늘리지 말고 잘라 넣는다.
    var lbl = GAME.UI.label(self, W / 2, by + BH / 2 + 6, desc, P ? 13 : 13, C.textDim, 0.5)
      .setOrigin(0.5, 0);
    var maxW = W - 40, guard = 0;
    while (lbl.width > maxW && guard++ < 80) {
      var t = lbl.text;
      lbl.setText(t.slice(0, Math.max(6, t.length - 2 - (t.slice(-1) === '…' ? 1 : 0))) + '…');
    }
    by += BH + SUB;
  }
  //  작은 버튼 한 줄(설명 없음) — 흐름(by)을 같이 쓴다. 칸 수는 **배열에서 센다**
  //  (이 저장소가 반복해 겪은 「칸 번호를 손으로 박기」 사고를 피한다).
  function modeRow(items, h, fs) {
    var cc = GAME.Layout.cols(items.length, { gap: 10, width: bw, left: (W - bw) / 2, pad: 0 });
    items.forEach(function (it, i) {
      GAME.UI.button(self, cc[i].cx, by, cc[i].w, h, it[0], it[1], { fontSize: fs });
    });
    by += h + u * 2.2;
  }

  // ── ⚔ 대전 — v4 S 갈래: **이 게임의 유일한 줄기** (2026-12-05) ──────────────
  //  태현님: "무슨 게임인지 모르겠다 / 첫 3분이 지루하다". 원인은 모드가 많은 것과
  //  켜서 첫 판까지 여섯 번을 눌러야 하는 것이었다. 그래서 **큰 버튼 하나**가
  //  곧장 전투 준비로 들어간다(`GAME.duelStart` — 봇 전략가가 상대로 선다).
  //  ⚠ 역할·난이도는 기본값으로 채워져 있다(첫 실행은 고를 것이 없다).
  //    두 번째 판부터 아래 작은 줄에서 바꾼다 — `GAME.duelPref` 가 기억한다.
  if (GAME.MODES.duel) {
    var dp = GAME.duelPref();
    var rl = GAME.DUEL_ROLE_LABEL[dp.role || 'controller'];
    //  ⚠ 설명은 **반드시 한 줄**이고, 넘치면 `modeButton` 이 잘라 버린다(…). 세로
    //    (420px)에서 긴 문구는 뜻이 날아가므로 프로필마다 다른 길이를 준다.
    modeButton('대전 시작',
      P ? ((dp.plays ? ('역할 ' + rl + '  ·  ') : '') + '진형 vs 영웅  ·  3분 승부')
        : ((dp.plays ? ('역할 ' + rl + '  ·  ') : '') +
           '진형을 짜는 사람과 영웅을 모는 사람이 3분 안에 승부를 낸다'),
      { fill: GAME.UI.COL.panelTeal, line: GAME.CONFIG.COLORS.controller,
        hover: GAME.UI.COL.panelTealHi, color: C.accent, fontSize: P ? 20 : 26 },
      function () { GAME.duelStart(self); }, 'spears');
    //  ⚠ 첫 실행에는 **이 줄을 안 만든다** — 고를 것을 들이밀면 「첫 판까지 30초」가
    //    다시 길어진다. 한 판을 해 본 사람에게만 선택지가 생긴다.
    if (dp.plays) {
      modeRow([
        ['🎭 역할 · 난이도', function () { self._duelSetup(); }],
        ['🌐 사람과 대전', function () { self.scene.start('RtLobby'); }]
      ], GAME.UI.BTN_H_SM || 52, P ? 14 : 15);
    }
  }

  //  ── 아래 셋은 **플래그 뒤**다(v4 S). 지우지 않았다 — `GAME.MODES` 한 줄이면 돌아온다.
  if (GAME.modeOn('tower')) {
    var tower = GAME.Tower.get();
    modeButton('통곡의 탑  ' + tower.floor + '층',
      'AI가 당신을 분석해 배치를 짠다 — ' + (GAME.Tower.EARLY_FLOORS + 1) + '층부터는 조작 없이 못 이긴다' +
      (tower.best ? '   (최고 ' + tower.best + '층)' : ''),
      // line 을 0xf0a86a 로 박아뒀더니 크림 배경에서 1.08:1 로 사라졌다 → focus 토큰(테마별 값)
      { fill: GAME.UI.COL.panelAmber, line: GAME.UI.COL.focus, hover: GAME.UI.COL.panelAmberHi,
        color: C.warn, fontSize: P ? 17 : 21 },
      function () { GAME.goMode(self, 'tower', 'Tower'); }, 'tower');
  }

  // 통곡의 탑 바로 아래 — 전략가판 거울 모드
  if (GAME.modeOn('defendTower')) {
    var dtower = GAME.DefendTower.get();
    modeButton('수성의 탑  ' + dtower.floor + '층',
      '진형으로 영웅을 막아라 — 층이 오를수록 더 센 영웅이 온다' +
      (dtower.best ? '   (최고 ' + dtower.best + '층)' : ''),
      { fill: GAME.UI.COL.panelPurple, line: GAME.CONFIG.COLORS.strategist,
        hover: GAME.UI.COL.panelPurpleHi, color: C.accentAlt, fontSize: P ? 17 : 21 },
      function () { GAME.goMode(self, 'defendTower', 'DefendTower'); }, 'shield');
  }

  // 공성 — 비동기 PvP. 근거: 페르소나 리포트에서 "겨룰 상대가 없음"이 최대 이탈 사유(11/50)였다.
  if (GAME.modeOn('siege')) {
    var arena = GAME.Arena ? GAME.Arena.get() : null;
    var unseen = GAME.Arena ? GAME.Arena.unseenCount() : 0;
    modeButton('공성전' + (arena ? ('   ' + arena.trophy) : '') + (unseen ? ('   ● ' + unseen) : ''),
      '내 진형을 기지로 두고 서로 공격 — 자리를 비운 사이에도 싸운다',
      { fill: GAME.UI.COL.panelPurple, line: GAME.CONFIG.COLORS.strategist,
        hover: GAME.UI.COL.panelPurpleHi, color: C.accentAlt, fontSize: P ? 17 : 21 },
      function () { GAME.goMode(self, 'siege', 'Versus'); }, 'spears');
  }

  // ── '컨트롤러로 도전' · '전략가로 방어전' 을 뺐다 (2026-07-29, 사용자 지시) ──
  // 다섯 개 모드가 나란히 서 있으니 **무엇부터 눌러야 하는지**가 안 보였다.
  // 둘 다 대전(⚔)이 하는 일과 겹친다 — 남의 진형을 치고, 내 진형이 방어한다.
  // 자리는 비우지 않고 **두 탑이 무엇을 연습하는 곳인지** 알리는 데 쓴다.
  // ⚠ 문구의 모든 글자는 config.js 의 800자 서브셋 안이어야 한다(확인함).
  //   '익혔으면 · 겨룬다' 는 익·혔·룬 이 밖이라 '연습이 끝나면 · 싸운다' 로 바꿨다.
  //   (씬 자체는 남아 있다. Build 는 수성의 탑·기지 만들기가 계속 쓰고,
  //    Select 는 나중에 대전이 다듬어질 때 다시 붙일 수 있다.)
  //  ⚠ 2026-08-01 — 여기 있던 **설명 두 줄을 지웠다**(사용자: "로비화면도 좀 구려").
  //    "🗼 통곡의 탑은 컨트롤러 연습장 — 영웅 하나로 진형을 뚫는다" 는 바로 위
  //    버튼 밑에 이미 붙어 있는 말이다. 같은 말을 두 번 하면 화면이 설명서가 되고,
  //    글이 늘어날수록 **정작 눌러야 할 버튼이 안 보인다.**
  //    남긴 한 줄은 중복이 아니다 — 두 탑과 대전의 **관계**를 말하는 유일한 줄이다.
  //  ⚠ v4 S — 탑이 꺼지면 「연습이 끝나면 대전에서」는 **거짓말**이 된다(연습장이 없다).
  var guideY = by + u * 0.6;
  GAME.UI.text(this, W / 2, guideY,
    GAME.modeOn('tower') ? '연습이 끝나면 대전에서 사람과 싸운다'
                         : '상대가 없으면 봇이 대신 선다 — 언제든 바로 한 판',
    { size: P ? 'micro' : 'caption', color: C.textDim, origin: 0.5, originY: 0 });
  by = guideY + (P ? 30 : 36);

  //  왕좌 한 줄 (2026-08-21 태현님) — 각 모드의 전체 1위. 서버 응답이 오면 채워진다.
  //  ⚠ v4 S — **켜진 모드만** 적는다. 꺼진 모드의 1위를 띄우면 「그 모드는 어디 있지」가 된다.
  var crownTxt = GAME.UI.text(this, W / 2, by - (P ? 8 : 10), '',
    { size: P ? 'micro' : 'caption', color: C.warn, origin: 0.5, originY: 0 });
  this._loadRankers(function (map) {
    if (!self.scene || !self.scene.isActive() || !crownTxt.scene) return;
    if (!map) return;
    var parts = [];
    if (map.rt && GAME.MODES.duel) parts.push('대전 👑 ' + String(map.rt.id).slice(0, 7) + ' ' + map.rt.value + '점');
    if (map.tower && GAME.modeOn('tower')) parts.push('통곡 👑 ' + String(map.tower.id).slice(0, 7) + ' ' + map.tower.value + '층');
    if (map.dtower && GAME.modeOn('defendTower')) parts.push('수성 👑 ' + String(map.dtower.id).slice(0, 7) + ' ' + map.dtower.value + '회차');
    if (map.arena && GAME.modeOn('siege')) parts.push('공성 👑 ' + String(map.arena.id).slice(0, 7) + ' ' + map.arena.value + '점');
    if (parts.length) crownTxt.setText(parts.join('   ·   '));
  });
  by += (P ? 22 : 26);

  //  보조 버튼 줄 — 👤 프로필(대격변 v3 · W2)이 들어와 4칸(관리자 5칸)이다.
  //  모드 버튼 폭(bw=440)에 4칸을 넣으면 칸이 102px 라 '닉네임 변경'이 넘친다 →
  //  **이 줄만** 560 까지 넓힌다(위 모드 버튼·아래 유틸 줄은 그대로).
  //  ⚠ 칸 번호를 손으로 박지 않고 순서 배열에서 뽑는다 — 예전엔 관리자 버튼이
  //    '❓ 안내'와 같은 칸(rc[2])에 겹쳐 그려졌다.
  //  ⚠ v4 S — 👤 프로필은 메타(업적·칭호·일일 과제·출석·레벨)의 집이다. 메타가 꺼지면
  //    칸도 뺀다(빈 화면으로 가는 버튼이 남으면 「무슨 게임인지 모르겠다」가 그대로다).
  var rslots = ['rank'];
  if (GAME.modeOn('meta')) rslots.push('profile');
  rslots.push('nick', 'help');
  if (GAME.isAdmin) rslots.push('admin');
  var rbw = Math.min(W - 40, rslots.length >= 5 ? 680 : 560);
  var rc = GAME.Layout.cols(rslots.length, {
    gap: 10, width: rbw, left: (W - rbw) / 2, pad: 0
  });
  var rAt = function (k) { return rc[rslots.indexOf(k)]; };
  var smallH = GAME.UI.BTN_H_SM || 52;
  var ry = by + smallH / 2 - u * 1.4;
  // 랭킹은 3분류(통곡의 탑 / 수성의 탑 / 대전) × 2기간이다.
  // 첫 화면은 **통곡의 탑 · 전체** — 이 게임에서 가장 많이 쌓이는 기록이다.
  //  ⚠ v4 S — 첫 탭은 **켜진 모드의 보드**다(`GAME.rankKind()`). 탑이 꺼진 채로
  //    'tower' 를 열면 없는 모드의 순위가 첫 화면이 된다.
  var rkb = GAME.UI.button(this, rAt('rank').cx, ry, rAt('rank').w, smallH, '랭킹', function () {
    self.scene.start('Rank', { kind: GAME.rankKind ? GAME.rankKind() : 'tower', scope: 'all' });
  }, { fontSize: P ? 15 : 15 });
  //  깃발 꽂힌 뼈 기둥 — 이긴 자가 꽂는 것이다(옛 🏅 을 대신한다).
  if (GAME.LobbyArt) GAME.LobbyArt.iconFor(self, rkb, 'iconFlag', 'banner');
  //  👤 프로필 — 업적·칭호·오늘의 과제·통계(js/scenes/profile.js).
  if (GAME.modeOn('meta')) {
    GAME.UI.button(this, rAt('profile').cx, ry, rAt('profile').w, smallH, '👤 프로필', function () {
      GAME.goMode(self, 'meta', 'Profile', { tab: 'main', page: 0 });
    }, { fontSize: P ? 15 : 14 });
  }
  //  세로(420)는 4칸이면 칸 폭 87 — '닉네임 변경'(6자)이 넘쳐 '닉네임'으로 줄인다.
  GAME.UI.button(this, rAt('nick').cx, ry, rAt('nick').w, smallH, P ? '닉네임' : '닉네임 변경', function () {
    if (GAME.CloudSave && GAME.CloudSave.end) GAME.CloudSave.end(); GAME.Account.logout();
    self.scene.start('Login');
  }, { fontSize: P ? 15 : 14 });
  GAME.UI.button(this, rAt('help').cx, ry, rAt('help').w, smallH, '❓ 안내', function () {
    if (GAME.Tutorial) GAME.Tutorial.openPicker(self);
  }, { fontSize: P ? 15 : 14 });

  // 사운드 켜기/끄기 + 전체화면. 버튼 줄 아래에 작게 둔다(주요 동선을 밀어내지 않게).
  //
  // 전체화면은 **보조 수단**이다. 지원하지 않는 브라우저에서는 버튼을 아예 만들지 않고,
  // 눌렀는데 실패하면 조용히 지운다 — 에러를 띄우지 않는다. iOS 사파리는 이 API 가
  // 부분 지원이고 입력창 포커스에서 풀리는 문제가 있어, 닉네임 입력이 끝난
  // **메뉴 이후에만** 노출한다(이 화면이 그 첫 지점이다).
  // 자세한 근거: docs/proposals/2026-07-28-mobile-strategy.md
  var utilY = ry + smallH + u * 1.4;
  var utilH = smallH * 0.86;
  var hasFs = GAME.PWA && GAME.PWA.canFullscreen() && !GAME.PWA.isStandalone();
  // 아이폰은 전체화면 API 가 (일반 요소에 대해) 없어서 위 버튼이 아예 안 만들어진다.
  // 빈자리로 두면 "내 폰만 버튼이 없다"가 되므로, 같은 칸에 **가는 길**을 넣는다.
  var iosGuide = !hasFs && GAME.PWA && GAME.PWA.isIOS() && !GAME.PWA.isStandalone();
  //  ⚠ 칸 수를 손으로 박지 않는다. 예전엔 `(hasFs||iosGuide) ? 2 : 1` 이라
  //    버튼이 하나 늘 때마다 이 식을 같이 고쳐야 했고, 안 고치면 두 버튼이
  //    같은 칸에 겹쳐 그려진다(이 저장소가 반복해 겪은 '좌표를 손으로 박기' 계열).
  //    이제 **있는 버튼을 세어** 배분한다.
  var uslots = [];
  if (GAME.Sound) uslots.push('sound');
  if (GAME.Music) uslots.push('music');
  if (GAME.UI.toggleNight) uslots.push('theme');
  if (hasFs || iosGuide) uslots.push('fs');
  var utilW = Math.min(W - 40, [200, 320, 430, 540][Math.min(uslots.length, 4) - 1] || 200);
  var uc = GAME.Layout.cols(Math.max(1, uslots.length),
    { gap: 10, width: utilW, left: (W - utilW) / 2, pad: 0 });
  var uAt = function (k) { var i = uslots.indexOf(k); return i < 0 ? null : uc[i]; };

  if (GAME.Sound) {
    var scol = uAt('sound');
    // 라벨이 짧아졌다 — 세 칸이 되면 '소리 켜짐'은 폭을 넘긴다(세로 420px 기준).
    var sndLbl = function () { return GAME.Sound.enabled ? '효과음 켜짐' : '효과음 꺼짐'; };
    var sb = GAME.UI.button(this, scol.cx, utilY, scol.w, utilH, sndLbl(), function () {
      GAME.Sound.toggle();
      sb.text.setText(sndLbl());
      syncSndIc();
    }, { fontSize: P ? 13 : 13 });
    //  스피커/음소거 아이콘(A-2 시트)이 상태를 그림으로도 말한다 — 글자는 계속 말한다
    //  (표식만으로 상태를 나타내면 두 갈래가 똑같아진다 — 이모지를 걷다가 이미 겪었다).
    //  둘 중 하나라도 못 서면(자리 없음·텍스처 미로드) 옛 벡터 뿔피리로 되돌린다 —
    //  한쪽만 뜨면 아이콘이 상태에 대해 거짓말을 하게 된다.
    var sIcOn = GAME.LobbyArt ? GAME.LobbyArt.iconFor(self, sb, 'iconSound') : null;
    var sIcOff = GAME.LobbyArt ? GAME.LobbyArt.iconFor(self, sb, 'iconMute') : null;
    if (!sIcOn || !sIcOff) {
      if (sIcOn && sIcOn.destroy) sIcOn.destroy();
      if (sIcOff && sIcOff.destroy) sIcOff.destroy();
      sIcOn = sIcOff = null;
      if (GAME.LobbyArt) GAME.LobbyArt.markFor(self, sb, 'horn', 1);
    }
    var syncSndIc = function () {
      if (!sIcOn || !sIcOff) return;
      sIcOn.setVisible(GAME.Sound.enabled);
      sIcOff.setVisible(!GAME.Sound.enabled);
    };
    syncSndIc();
    this._soundBtnBottom = utilY + utilH / 2;
  }

  if (GAME.Music) {
    var mcol = uAt('music');
    var musLbl = function () { return GAME.Music.enabled ? '음악 켜짐' : '음악 꺼짐'; };
    var mb = GAME.UI.button(this, mcol.cx, utilY, mcol.w, utilH, musLbl(), function () {
      GAME.Music.toggle();
      mb.text.setText(musLbl());
    }, { fontSize: P ? 13 : 13 });
    //  음표 아이콘(A-2 시트) — 못 서면 옛 벡터 북으로(이 게임의 음악은 북에서 시작한다).
    if (GAME.LobbyArt) GAME.LobbyArt.iconFor(self, mb, 'iconMusic', 'drum');
    this._soundBtnBottom = utilY + utilH / 2;
  }

  //  🌙 야간 모드 — stock(어두운 남색) 테마를 정식 선택지로 (2026-08-23 태현님 채택).
  //  라벨은 "누르면 이렇게 된다"를 말한다 — applyTheme 이 씬을 다시 시작해 라벨도 새로 선다.
  if (GAME.UI.toggleNight) {
    var tcol = uAt('theme');
    var thLbl = GAME.UI.isDarkTheme()
      ? (P ? '☀ 주간' : '☀ 주간 모드')
      : (P ? '🌙 야간' : '🌙 야간 모드');
    GAME.UI.button(this, tcol.cx, utilY, tcol.w, utilH, thLbl, function () {
      GAME.UI.toggleNight();
    }, { fontSize: P ? 13 : 13 });
    this._soundBtnBottom = utilY + utilH / 2;
  }

  if (hasFs) {
    var fsLbl = function () { return GAME.PWA.isFullscreen() ? '⤡ 전체화면 해제' : '⛶ 전체화면'; };
    var fb = GAME.UI.button(this, uAt('fs').cx, utilY, uAt('fs').w, utilH, fsLbl(), function () {
      GAME.PWA.toggleFullscreen(function (ok) {
        if (!fb.text || !fb.text.scene) return;
        // 껐다 켜기 둘 다 실패(= 브라우저가 거부)면 이 버튼은 쓸모가 없다 → 치운다.
        if (!ok && !fb._everOn) { fb.rect.destroy(); fb.text.destroy(); return; }
        fb._everOn = fb._everOn || ok;
        fb.text.setText(fsLbl());
      });
    }, { fontSize: P ? 13 : 13 });
    this._soundBtnBottom = utilY + utilH / 2;
  } else if (iosGuide) {
    // 아이폰 — 누르면 '홈 화면에 추가' 방법을 띄운다. 한 번 눌러 설치시키는 API 가
    // 아이폰에는 없으므로(beforeinstallprompt 부재) 안내가 최선이다.
    GAME.UI.button(this, uAt('fs').cx, utilY, uAt('fs').w, utilH, '⛶ 전체화면 방법', function () {
      GAME.PWA.showHomeScreenGuide();
    }, { fontSize: P ? 13 : 13 });
    this._soundBtnBottom = utilY + utilH / 2;
  }
  if (GAME.isAdmin) {
    GAME.UI.button(this, rAt('admin').cx, ry, rAt('admin').w, smallH, '닉네임 관리', function () {
      self.scene.start('Admin', { page: 0 });
    }, { fontSize: P ? 15 : 14, line: GAME.UI.COL.focus, color: C.warn });
  }
  this._menuBottom = this._soundBtnBottom || (ry + smallH / 2);

  var hint = GAME.isTouch
    ? '조작  ─  한 번 탭: 이동하며 교전   |   두 번 탭: 이동만   |   스킬 버튼: 바라보는 방향 시전'
    : '조작  ─  우클릭: 이동 / 적 클릭 공격   |   방향키: 직접 이동   |   Q W E R: 바라보는 방향 시전';
  // 버튼 흐름 바닥 아래에 붙인다(고정 u*86 이면 모드 버튼이 늘어날 때 겹친다)
  var hy = Math.max((this._menuBottom || u * 80) + u * 3, u * 82);
  var hintLbl = GAME.UI.label(this, W / 2, hy, hint, P ? 13 : 13, C.textDim, 0.5)
    .setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(W - 40);

  var tagLbl = GAME.UI.label(this, W / 2, hintLbl.y + hintLbl.height + u * 1.6,
    P ? '논타겟은 피할 수 있고, 타겟은 피할 수 없다.'
      : '논타겟 공격은 피할 수 있고, 타겟 공격은 피할 수 없다. 그것이 이 게임의 균형이다.',
    P ? 13 : 13, GAME.CONFIG.COLORS.textFaint, 0.5)
    .setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(W - 40);

  // 흐름의 끝이 바닥을 넘으면 두 줄을 통째로 위로 당긴다.
  // (실측 1340×900: 마지막 줄 바닥이 904.5 로 4.5px 삐져나와 있었다)
  // 단 **버튼 줄 아래로만** 당긴다 — 더 올리면 넘침이 겹침으로 바뀔 뿐이다
  // (세로 420×900 에서 실제로 그렇게 됐다: 화면밖 4건 → 겹침 6건).
  var over = (tagLbl.y + tagLbl.height) - (H - 6);
  var room = hy - ((this._menuBottom || 0) + 6);
  over = Math.min(over, room);
  if (over > 0) { hintLbl.setY(hintLbl.y - over); tagLbl.setY(tagLbl.y - over); }

  // 버전 표시는 DOM 배지(#ver) 하나로 통일했다 — 캔버스에도 그리면 우하단에서 겹친다.

  this._tail();
};

// 설치 유도 배너 — 인트로·닉네임 입력을 가로막지 않도록 여기서 처음 띄운다.
// 잠깐 뜸을 들여야 화면 전환과 겹쳐 튀지 않는다. 메뉴를 떠날 때 반드시 걷어낸다.
GAME.MenuScene.prototype._tail = function () {
  if (!GAME.PWA) return;
  this.time.delayedCall(1400, function () { GAME.PWA.maybeShowInstall(); });
  this.events.once('shutdown', function () {
    GAME.PWA.hideInstall();
    // 안내창은 DOM 이라 씬이 바뀌어도 남는다 — 배너와 같은 이유로 반드시 걷어낸다.
    if (GAME.PWA.hideHomeScreenGuide) GAME.PWA.hideHomeScreenGuide();
  });
};

// ═══════════════════════════════════════════════════════════════════════
//  폰 가로 전용 메뉴 (820×390)
//
//  높이 390 에 [제목 + 설명 + 모드 5개 + 유틸 4개 + 안내 2줄] 을 세로로 쌓으면
//  실측 화면밖 15건 · 겹침 5건이 났다(844×390). 롤토체스처럼 **가로로 펼친다**:
//   · 왼쪽 = 간판(로고·닉네임·전적·조작 안내) — 정적인 정보
//   · 오른쪽 = 모드 그리드 3줄 + 유틸 한 줄  — 손가락이 가는 곳
//  버튼 밑 한 줄 설명은 전부 뺐다. 높이 390 에서 그 한 줄이 곧 겹침이었다.
// ═══════════════════════════════════════════════════════════════════════
//  ── 폰 가로 로비 (A안, 2026-08-21 태현님 확정) ─────────────────────────────
//  "영웅이 주인공" — 좌상단 간판+칩, 왼쪽에 걸어다니는 내 영웅(parade 재사용),
//  하단 한 줄에 모드 카드 3장(대전이 가장 큼), 우상단에 랭킹·설정.
//  소리/음악/닉네임/전체화면은 ⚙ 설정 팝업(GAME.Modal)으로 한 단계 안으로 —
//  버튼 일곱 개가 늘어서던 유틸 줄이 사라져 화면이 게임 로비로 읽힌다.
GAME.MenuScene.prototype._buildPhone = function () {
  var C = GAME.CONFIG.COLORS;
  var W = GAME.CONFIG.WIDTH, H = GAME.CONFIG.HEIGHT;
  var UI = GAME.UI;
  var self = this;
  var PAD = 16;

  // ── 좌상단 간판 ──
  var title = this.add.text(PAD + 6, 14, '계란들의 전쟁', {
    fontFamily: (GAME.CONFIG.FONT_DISPLAY || GAME.CONFIG.FONT) + ', ' + GAME.CONFIG.FONT,
    fontSize: '30px', color: '#fff6df', stroke: '#3a2c16', strokeThickness: 7
  }).setOrigin(0, 0);
  title.setShadow(0, 4, 'rgba(46,32,14,0.45)', 5, false, true);

  var me = GAME.Account.current();
  var rec = GAME.Score.of(me);
  var rank = GAME.Score.rankOf(me, 'all');
  var arena = (GAME.modeOn('siege') && GAME.Arena) ? GAME.Arena.get() : null;
  //  칩 한 줄 — 닉네임(강조) + 기록. 값이 길어질 수 있어 한 텍스트로 흘린다.
  var chipY = title.y + title.height + 6;
  UI.text(this, PAD + 8, chipY, me,
    { size: 18, color: C.accent, origin: 0, originY: 0 });
  UI.text(this, PAD + 8, chipY + 24,
    '누적 ' + rec.total.toLocaleString('ko-KR') + '점  ·  격파 ' + rec.rounds + '회' +
    (rank ? ('  ·  ' + rank + '위') : '') +
    (arena && GAME.modeOn('siege') ? ('  ·  🏅 ' + arena.trophy) : ''),
    { size: 13, color: C.textDim, origin: 0, originY: 0 });
  //  ③ 「왜 계속하나」 — 칩 아래 한 줄(RtScore 의 역할별 사다리·티어. 새 시스템 아님).
  if (GAME.MODES.duel && GAME.rtGoalLine) {
    var dpP = GAME.duelPref();
    var glP = GAME.rtGoalLine(dpP.role);
    if (glP) UI.text(this, PAD + 8, chipY + 44,
      GAME.DUEL_ROLE_LABEL[dpP.role || 'controller'] + '  ·  ' + glP,
      { size: 14, color: C.warn, origin: 0, originY: 0 });
  }
  if (GAME.modeOn('tower')) this._carryNotice();
  this._dailyReward();

  // ── 우상단: 랭킹 · 설정 ──
  //  ⚠ 칸을 손으로 박지 않는다 — 👤 프로필이 모드에 따라 사라지므로 **오른쪽 끝에서
  //    왼쪽으로 쌓는다**(이 저장소의 「있는 버튼을 세어 배분한다」 규율).
  var topH = Math.max(UI.BTN_H_SM || 52, 48), topW = 108;
  var topX = W - PAD, topY = 14 + topH / 2;
  function topBtn(w, label, onTap, fs) {
    var b = UI.button(self, topX - w / 2, topY, w, topH, label, onTap, { fontSize: fs || 16 });
    topX -= w + 10;
    return b;
  }
  var rkb = topBtn(topW, '랭킹', function () {
    self.scene.start('Rank', { kind: GAME.rankKind ? GAME.rankKind() : 'tower', scope: 'all' });
  });
  if (GAME.LobbyArt) GAME.LobbyArt.iconFor(self, rkb, 'iconFlag', 'banner');
  //  톱니 아이콘(A-2 시트) — 못 서면 옛 ⚙ 이모지 라벨로 되돌린다.
  var stb = topBtn(topW, '설정', function () { self._openSettings(); });
  if (!(GAME.LobbyArt && GAME.LobbyArt.iconFor(self, stb, 'iconGear'))) stb.setLabel('⚙ 설정');
  //  ❓ 게임 안내 다시 보기 (2026-08-21 태현님: "메인화면에 버튼 추가")
  topBtn(60, '❓', function () {
    if (GAME.Tutorial) GAME.Tutorial.openPicker(self);
  }, 18);
  //  👤 프로필 (대격변 v3 · W2) — 메타가 꺼지면 칸째로 빠진다(v4 S).
  if (GAME.modeOn('meta')) {
    topBtn(topW, '👤 프로필',
      function () { GAME.goMode(self, 'meta', 'Profile', { tab: 'main', page: 0 }); });
  }

  //  🌋 시즌 배너 + 세계 진행 (시즌 2 · js/season.js) — 우측 레일의 빈 곳: 상단 버튼 줄
  //  (바닥 ≈ 66) 아래 ~ 왕좌 줄(≈ 258, 카드 위) 위. 폭 300 을 오른쪽 끝에 붙이면 W=820 에서
  //  x ∈ [504, 804] 라 왼쪽 간판(≈ 260 까지)·퍼레이드와 안 만난다. 높이 ≈ 44.
  if (GAME.modeOn('season')) this._seasonStrip(W - PAD - 150, 14 + topH + 10, 300, { small: true });

  // ── 하단 모드 카드 한 줄 — 대전이 가장 크다 ──
  //  ⚠⚠ v4 S — 카드는 **목록에서 센다.** 예전엔 x1/x2/x3 를 손으로 박아 두어 모드가
  //    하나만 남으면 좌표가 통째로 어긋났다(이 저장소가 반복해 겪은 계열).
  //    목록이 하나면 그 하나가 화면 폭을 다 쓴다 — 그게 「한 줄기」의 모습이다.
  var cardH = 96, cy = H - PAD - cardH / 2;
  var gap = 10;
  var tower = GAME.modeOn('tower') ? GAME.Tower.get() : null;
  var dtower = GAME.modeOn('defendTower') ? GAME.DefendTower.get() : null;
  var unseen = (GAME.modeOn('siege') && GAME.Arena) ? GAME.Arena.unseenCount() : 0;
  var dpc = GAME.duelPref ? GAME.duelPref() : { role: 'controller', plays: 0 };

  var cards = [];
  if (dtower) cards.push({ key: 'dtower', weight: 1, art: 'cardDefend', mark: 'shield',
    label: '수성의 탑\n' + dtower.floor + '회차' + (dtower.best ? ('  ·  최고 ' + dtower.best) : ''),
    style: { fill: UI.COL.panelPurple, line: GAME.CONFIG.COLORS.strategist,
             hover: UI.COL.panelPurpleHi, color: C.accentAlt, fontSize: 18 },
    tap: function () { GAME.goMode(self, 'defendTower', 'DefendTower'); } });
  if (tower) cards.push({ key: 'tower', weight: 1, art: 'cardTower', mark: 'tower',
    label: '통곡의 탑\n' + tower.floor + '층' + (tower.best ? ('  ·  최고 ' + tower.best) : ''),
    style: { fill: UI.COL.panelAmber, line: UI.COL.focus, hover: UI.COL.panelAmberHi,
             color: C.warn, fontSize: 18 },
    tap: function () { GAME.goMode(self, 'tower', 'Tower'); } });
  if (GAME.modeOn('siege')) cards.push({ key: 'arena', weight: 1, art: 'cardVersus', mark: 'spears',
    label: '공성전' + (arena ? ('   ' + arena.trophy) : '') + (unseen ? ('   ● ' + unseen) : '') +
           '\n기지를 깨고 지킨다',
    style: { fill: UI.COL.panelPurple, line: GAME.CONFIG.COLORS.strategist,
             hover: UI.COL.panelPurpleHi, color: C.accentAlt, fontSize: 18 },
    tap: function () { GAME.goMode(self, 'siege', 'Versus'); } });
  //  ⚔ 대전 — 가장 큰 칸. 혼자일 때 가장 크다(한 줄기니까).
  if (GAME.MODES.duel) cards.push({ key: 'rt', weight: cards.length ? 1.6 : 3, art: 'cardVersus', mark: 'spears',
    label: '대전 시작\n' + (dpc.plays ? ('역할 ' + GAME.DUEL_ROLE_LABEL[dpc.role || 'controller'] +
                                          '  ·  상대가 없으면 봇')
                                       : '진형 vs 영웅 · 3분 안에 승부'),
    //  ⚠ 색판을 안 준다 — `opts.fill` 이 있으면 ui-theme 가 **나무 원단을 안 깐다**(절차 그리기).
    //    모드가 여럿일 때는 색이 모드를 갈랐지만 한 줄기가 된 지금은 가를 것이 없고,
    //    배경 그림 위에 뜬 납작한 파란 판이 이 화면에서 가장 약한 자리였다(실측 스크린샷).
    style: { line: GAME.CONFIG.COLORS.controller, fontSize: 22 },
    tap: function () { GAME.duelStart(self); } });

  //  ── 폭을 가중치로 나눈다 ──
  var totalW = W - PAD * 2 - gap * Math.max(0, cards.length - 1);
  var wSum = cards.reduce(function (a, c) { return a + c.weight; }, 0) || 1;
  var cx0 = PAD;
  cards.forEach(function (c) {
    c.w = Math.round(totalW * c.weight / wSum);
    c.cx = cx0 + c.w / 2;
    cx0 += c.w + gap;
    c.btn = UI.button(self, c.cx, cy, c.w, cardH, c.label, c.tap, c.style);
    if (GAME.LobbyArt && c.mark) GAME.LobbyArt.markFor(self, c.btn, c.mark, 1);
  });

  //  생성 모드 카드 일러스트(도착 시 자동 활성 — uibank). 버튼 판 위·글자 아래에
  //  옅게 얹는다: 이미지는 버튼 뒤에 만들어져(생성 순서) 글자 depth 만 올리면 된다.
  if (GAME.UIBank) {
    //  카드 아트는 세로형(472×624 · 가로세로비 0.756)이다. cover 는 가운데 띠를 올리므로
    //  버튼이 너무 납작하면 원본의 한 줄기만 남아 **그림이 아니라 섬광으로** 읽힌다.
    //  ⚠⚠ 2026-12-05 실측: v4 재설계로 카드가 **한 장**만 남자 폭이 화면 전체가 돼
    //    820×390 로비에서 비율비가 10.6 → 원본 폭의 **9%**(card-versus 가운데의 주황
    //    불티)만 남아 가장 큰 버튼이 하얀 섬광 판때기가 됐다. 글자 대비까지 죽였다.
    //    → 살아남는 폭이 **원본의 1/3 미만**이면 얻는 것보다 잃는 것이 크다 — 안 얹는다.
    //    (그 버튼은 원단 질감 + `LobbyArt.markFor` 의 표식이 이미 맡고 있다.)
    //  ⚠ contain 은 우표처럼 좁게 떠서 예전에 폐기했다(실측 스크린샷) — 대안이 아니다.
    var ART_AR = 472 / 624;                 //  카드 원본 가로세로비(세 장 전부 같다)
    var KEEP_MIN = 1 / 3;                   //  이보다 적게 남으면 그림이 아니다
    cards.forEach(function (c) {
      var bw2 = c.w - 8, bh2 = cardH - 8;
      var keep = ART_AR / (bw2 / bh2);      //  cover 가 살려 쓰는 원본 폭의 비율
      if (keep < KEEP_MIN) return;
      var img = GAME.UIBank.cover(self, c.art, c.cx, cy, bw2, bh2, { alpha: 0.38 });
      if (img && c.btn.text) c.btn.text.setDepth(1);
    });
  }

  //  ── 역할·난이도 / 사람과 — 대전 카드 **위**에 작은 두 칸 (v4 S) ──────────────
  //  ⚠ 첫 실행에는 안 만든다(고를 것을 들이밀면 「첫 판까지 30초」가 길어진다).
  var subTop = cy - cardH / 2 - 8;      //  카드 윗변 위
  if (GAME.MODES.duel && dpc.plays) {
    var rtCard = cards[cards.length - 1];
    var sh = 40, sw = (rtCard.w - 8) / 2;
    UI.button(this, rtCard.cx - sw / 2 - 4, subTop - sh / 2, sw, sh, '🎭 역할',
      function () { self._duelSetup(); }, { fontSize: 13 });
    UI.button(this, rtCard.cx + sw / 2 + 4, subTop - sh / 2, sw, sh, '🌐 사람과',
      function () { self.scene.start('RtLobby'); }, { fontSize: 13 });
    subTop -= sh + 6;
  }

  //  조작 안내는 로비에서 뺐다(A안 — 온보딩·전투 화면이 이미 가르친다).
  //  퍼레이드가 지나는 들판을 글자가 가로지르던 것도 함께 해결된다.

  //  ── 왕좌 줄 (2026-08-21 태현님: "각 랭커들을 보여줘서 점수 올리라는 자극") ──
  //  카드 바로 위에 그 모드의 **전체 1위**를 적는다. 서버 응답이 오면 채워진다 —
  //  화면은 기다리지 않는다(서버가 죽어 있으면 그냥 빈 줄이다).
  var ry = subTop;
  var crowns = {};
  cards.forEach(function (c) {
    crowns[c.key] = UI.text(self, c.cx, ry, '', { size: 12, color: C.warn, origin: 0.5, originY: 1 });
  });
  this._loadRankers(function (map) {
    if (!self.scene || !self.scene.isActive()) return;
    var unitOf = { tower: '층', dtower: '회차', arena: '점', rt: '점' };
    Object.keys(crowns).forEach(function (k) {
      var top = map && map[k];
      var t = crowns[k];
      if (!top || !t || !t.scene) return;
      var nick = String(top.id || '').slice(0, 7);
      t.setText('👑 ' + (top.id === me ? '나 — 왕좌 방어 중' : (nick + ' ' + top.value + unitOf[k])));
      if (top.id === me) t.setColor(C.accent);
    });
  });
};

// ── 🎭 역할 · 난이도 (v4 S 갈래 ②) ──────────────────────────────────────────
//  ⚠ 이 화면은 **두 번째 판부터** 나온다. 첫 실행은 기본값(컨트롤러 · 보통)으로
//    곧장 들어간다 — 「켜고 30초 안에 첫 전투」가 그 값보다 비싸다.
//  ⚠ 컨vs컨을 지우지 않는다(2026-08-21 태현님 "컨트롤러끼리도 싸울 수 있어야 한다").
//  ⚠ 전략가는 **저장된 진형**이 전제다(`RtFlow.commitDefault`). 없으면 잠긴 줄로
//    보여 주고 진형 만들기로 보낸다 — 숨기면 그 역할이 없는 것이 된다.
GAME.MenuScene.prototype._duelSetup = function () {
  var self = this;
  if (!GAME.Modal) { GAME.duelStart(this); return; }
  var p = GAME.duelPref();
  var has = GAME.duelHasFormation();
  var mark = function (k) { return (p.role || 'controller') === k ? '● ' : ''; };
  GAME.Modal.open(this, {
    title: '🎭 내 역할',
    items: [
      { key: 'controller', name: mark('controller') + '⚔ 컨트롤러 — 영웅 하나로 뚫는다',
        note: '봇이 전략가 — 진형으로 막는다' },
      { key: 'strategist', name: mark('strategist') + (has ? '' : '🔒 ') + '🛡 전략가 — 진형으로 막는다',
        note: has ? '봇이 컨트롤러 — 내 진형으로 막는다' : '먼저 내 진형을 만들어야 합니다' },
      { key: 'duel', name: mark('duel') + '⚔ 컨트롤러끼리 — 영웅 결투',
        note: '둘 다 영웅 하나 · 조작만 겨룬다' },
      { key: 'build', name: '🛡 내 진형 만들기 / 고치기',
        note: '전략가로 싸울 진형을 짠다' },
      { key: 'level', name: '🤖 난이도 — ' + self._levelName(p.level) ,
        note: '비대칭이면 난이도가 곧 진형 예산이다' }
    ],
    onPick: function (it) {
      GAME.Modal.close();
      if (it.key === 'build') { self.scene.start('Build', { arena: true }); return; }
      if (it.key === 'level') { self._duelLevel(); return; }
      if (it.key === 'strategist' && !has) { self.scene.start('Build', { arena: true }); return; }
      GAME.duelStart(self, { role: it.key });
    }
  });
};

GAME.MenuScene.prototype._levelName = function (k) {
  var B = GAME.RtBot;
  if (!B || !B.LEVELS) return k || GAME.DUEL_LEVEL;
  var L = B.LEVELS[k || GAME.DUEL_LEVEL];
  return (L && L.name) || (k || GAME.DUEL_LEVEL);
};

GAME.MenuScene.prototype._duelLevel = function () {
  var self = this, B = GAME.RtBot;
  if (!B || !GAME.Modal) return;
  var p = GAME.duelPref();
  GAME.Modal.open(this, {
    title: '🤖 난이도',
    items: B.ORDER.map(function (k) {
      var L = B.LEVELS[k];
      //  비대칭이면 난이도가 곧 **진형 예산**이다 — 무엇이 세지는지 화면이 말한다.
      var note = ((p.role || 'controller') === 'controller')
        ? ('진형 예산 ' + (B.STRAT_BUDGET[k] || '?') +
           (k === 'hard' ? ' · 내 영웅의 카운터를 읽는다' : ''))
        : L.note;
      return { key: k, name: ((p.level || GAME.DUEL_LEVEL) === k ? '● ' : '') + L.name, note: note };
    }),
    onPick: function (it) {
      GAME.Modal.close();
      GAME.duelPref({ level: it.key });
      GAME.duelStart(self, { level: it.key });
    }
  });
};

//  🌋 시즌 배너 한 줄 + 세계 진행 5칸 (시즌 2 「다섯 세계」, js/season.js).
//  반환: 그린 것의 바닥 y — Season 이 안 실려 있으면 null(호출부는 예전 좌표를 쓴다).
//  · 배너는 caption/micro(간판체 아님) — 로비의 위계는 로고 > 모드 버튼 > 나머지다.
//  · 칸: 정복 = 세계 색으로 채움 · 진입 = 밝은 면 · 미도달 = 회색(meterTrack) · 현재 = focus 테두리.
//    이름은 칸 폭에 맞춰 축소한다(폰 300px 에서 '폭풍 하늘'이 넘친다).
//  · 탭하면 프로필(세계 정복·포인트 상세). 보이지 않는 사각형 하나가 띠 전체를 받는다.
GAME.MenuScene.prototype._seasonStrip = function (cx, top, w, opts) {
  var S = GAME.Season;
  if (!S || !S.progress) return null;
  opts = opts || {};
  var C = GAME.CONFIG.COLORS, UI = GAME.UI, self = this;
  var small = !!opts.small;
  var prog, banner;
  try { prog = S.progress(); banner = S.bannerText(); } catch (e) { return null; }
  var txt = UI.text(this, cx, top, banner,
    { size: small ? 'micro' : 'caption', color: C.warn, origin: 0.5, originY: 0 });
  if (txt.width > w) txt.setScale(w / txt.width);
  var y = top + txt.height + (small ? 3 : 4);
  var gap = 4, n = prog.length;
  var cw = (w - gap * (n - 1)) / n;
  var ch = small ? 20 : 22;
  var x0 = cx - w / 2;
  var g = this.add.graphics();
  for (var i = 0; i < n; i++) {
    var p = prog[i];
    var x = x0 + i * (cw + gap);
    g.fillStyle(p.conquered ? p.color : (p.entered ? UI.COL.surfaceHi : UI.COL.meterTrack), 1);
    g.fillRoundedRect(x, y, cw, ch, 4);
    if (p.current) { g.lineStyle(2, UI.COL.focus, 1); g.strokeRoundedRect(x + 1, y + 1, cw - 2, ch - 2, 4); }
    else { g.lineStyle(1, p.conquered ? p.color : UI.COL.border, 1); g.strokeRoundedRect(x + 0.5, y + 0.5, cw - 1, ch - 1, 4); }
    //  정복 칸은 밝은 세계 색 위라 어두운 글자(테마 무관) — 나머지는 테마 글자색.
    var nt = UI.text(this, x + cw / 2, y + ch / 2, p.name,
      { size: 'micro', color: p.conquered ? '#101018' : (p.entered ? C.text : C.textFaint), origin: 0.5 });
    if (nt.width > cw - 6) nt.setScale((cw - 6) / nt.width);
  }
  var bottom = y + ch;
  var hit = this.add.rectangle(cx, (top + bottom) / 2, w, bottom - top, 0x000000, 0)
    .setInteractive({ useHandCursor: true });
  hit.on('pointerdown', function () { GAME.goMode(self, 'meta', 'Profile', { tab: 'main', page: 0 }); });
  return bottom;
};

//  각 분야 전체 1위 — 5분 캐시(메뉴 재진입이 잦다). 실패한 분야는 그냥 빈다.
GAME.MenuScene.prototype._loadRankers = function (cb) {
  var cache = GAME.__rankers;
  if (cache && Date.now() - cache.t < 300e3) { cb(cache.map); return; }
  if (!GAME.Api || !GAME.Api.enabled || !GAME.Api.enabled()) { cb(null); return; }
  //  ⚠ v4 S — **켜진 모드의 보드만** 묻는다. 꺼진 모드를 물으면 요청 3개가 헛돈다.
  var kinds = ['rt', 'tower', 'dtower', 'arena'].filter(function (k) {
    return !GAME.rankKindOn || GAME.rankKindOn(k);
  });
  if (!kinds.length) { cb(null); return; }
  var map = {}, left = kinds.length;
  kinds.forEach(function (k) {
    GAME.Api.board(k, 'all').then(function (res) {
      if (res && res.rows && res.rows.length) map[k] = res.rows[0];
    })['catch'](function () { return null; }).then(function () {
      if (--left === 0) { GAME.__rankers = { t: Date.now(), map: map }; cb(map); }
    });
  });
};

//  ⚙ 설정 팝업 — 유틸 줄을 대체한다(A안). Modal 은 고르면 닫히므로 토글은
//  현재 상태를 이름에 적어 "누르면 반대로 된다"가 읽히게 한다.
//  🎁 일일 보상 — 하루 첫 접속에 골드 60 (2026-08-21 태현님 지시).
//  잔존 장치의 최소 단위다: 받는 행동(버튼)을 시켜야 보상이 몸에 남는다(구슬의 교훈).
//  날짜는 기기 로컬 기준(KST 사용자 전제) · 계정별로 따로 센다.
GAME.MenuScene.prototype._dailyReward = function () {
  //  ⚠ v4 S — 보상이 들어갈 지갑이 **둘 다 꺼진 모드의 것**이다(통곡 TowerChar.gold ·
  //    수성 DefendTower.gold). 쓸 데가 없는 골드를 주는 팝업은 보상이 아니라 방해다.
  if (!GAME.modeOn('tower') && !GAME.modeOn('defendTower')) return;
  if (!GAME.TowerChar || !GAME.TowerChar.exists || !GAME.TowerChar.exists()) return;
  if (!GAME.Modal) return;
  var me = GAME.Account.current();
  if (!me) return;
  var d = new Date();
  var stamp = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  var key = 'eggwar.daily.' + me;
  try { if (GAME.Store.get(key, '') === stamp) return; } catch (e) { return; }
  var AMT = 60;
  var self = this;
  //  씬이 그려진 뒤에 띄운다(_carryNotice 와 같은 이유). 이어하기 안내와 겹치면
  //  Modal.open 이 기존 것을 닫고 열므로 순서 충돌은 없다.
  this.time.delayedCall(600, function () {
    if (!self.scene.isActive() || GAME.Modal.isOpen()) return;
    //  2026-08-21 태현님: "어느 쪽으로 들어가는지 알아야 하고 선택해서 받는 게 좋다."
    //  예전엔 말없이 통곡의 탑 지갑으로만 들어갔다. 두 지갑은 경제가 분리돼 있어
    //  (통곡=TowerChar.gold, 수성=DefendTower.gold) 받는 쪽을 고르게 한다.
    //  금액은 양쪽 같게 둔다 — 초반 몇 판 어치라는 체감이 양쪽에서 비슷하다
    //  (통곡 초반 판당 11~30골드, 수성 판당 34+층당 6골드).
    GAME.Modal.open(self, {
      title: '🎁 오늘의 접속 보상 — 받을 곳을 고르세요',
      items: [
        { key: 'tower', name: '⚔ 통곡의 탑 골드 +' + AMT },
        { key: 'dtower', name: '🛡 수성의 탑 골드 +' + AMT }
      ],
      onPick: function (it) {
        try { GAME.Store.set(key, stamp); } catch (e) {}
        if (it.key === 'dtower' && GAME.DefendTower && GAME.DefendTower.addGold)
          GAME.DefendTower.addGold(AMT);
        else
          GAME.TowerChar.addGold(AMT);
        if (GAME.Sound) GAME.Sound.play('coin');
      }
    });
  });
};

GAME.MenuScene.prototype._openSettings = function () {
  var self = this;
  if (!GAME.Modal) return;
  var items = [];
  if (GAME.Sound) items.push({ key: 'sound',
    name: GAME.Sound.enabled ? '🔊 소리 끄기' : '🔈 소리 켜기' });
  if (GAME.Music) items.push({ key: 'music',
    name: GAME.Music.enabled ? '🥁 음악 끄기' : '🥁 음악 켜기' });
  //  📳 진동 — 기기가 지원할 때만(iOS 사파리는 navigator.vibrate 가 없다 — 있지도 않은
  //  것을 끄는 항목은 "왜 아무 일도 안 나지"가 된다). 저장 키 eggwar.haptic (js/sound.js).
  if (GAME.Sound && GAME.Sound.toggleHaptic && GAME.Sound.hapticSupported())
    items.push({ key: 'haptic', name: GAME.Sound.hapticOn ? '📳 진동 끄기' : '📳 진동 켜기' });
  if (!GAME.Duel && GAME.UI.toggleNight) items.push({ key: 'theme',
    name: GAME.UI.isDarkTheme() ? '☀ 주간 모드로 전환' : '🌙 야간 모드로 전환' });
  items.push({ key: 'nick', name: '✏ 닉네임 변경' });
  var hasFs = GAME.PWA && GAME.PWA.canFullscreen() && !GAME.PWA.isStandalone();
  if (hasFs) items.push({ key: 'fs',
    name: GAME.PWA.isFullscreen() ? '⤡ 전체화면 해제' : '⛶ 전체화면' });
  else if (GAME.PWA && GAME.PWA.isIOS() && !GAME.PWA.isStandalone())
    items.push({ key: 'iosfs', name: '⛶ 전체화면 방법(홈 화면 추가)' });
  if (GAME.isAdmin) items.push({ key: 'admin', name: '관리자' });

  GAME.Modal.open(this, {
    title: '설정',
    items: items,
    onPick: function (it) {
      if (it.key === 'padflip') {
        GAME.TouchPad.setCfg({ flip: !GAME.TouchPad.cfg().flip });
        self._openSettings();                    // 바뀐 문구로 다시 연다
        return;
      }
      if (it.key === 'padscale') {
        var cur = GAME.TouchPad.cfg().scale;
        GAME.TouchPad.setCfg({ scale: cur === 1 ? 1.18 : (cur === 1.18 ? 0.85 : 1) });
        self._openSettings();
        return;
      }
      if (it.key === 'sound') GAME.Sound.toggle();
      else if (it.key === 'music') GAME.Music.toggle();
      //  켜는 순간 한 번 울려 준다 — 소리 토글이 소리로 답하듯, 진동은 진동으로 답한다.
      else if (it.key === 'haptic') { if (GAME.Sound.toggleHaptic()) GAME.Sound.haptic('skill'); }
      else if (it.key === 'theme') GAME.UI.toggleNight();   // 씬을 다시 시작한다
      else if (it.key === 'nick') { if (GAME.CloudSave && GAME.CloudSave.end) GAME.CloudSave.end(); GAME.Account.logout(); self.scene.start('Login'); }
      else if (it.key === 'fs') GAME.PWA.toggleFullscreen(function () {});
      else if (it.key === 'iosfs') GAME.PWA.showHomeScreenGuide();
      else if (it.key === 'admin') self.scene.start('Admin');
    }
  });
};

GAME.MenuScene.prototype.update = function (time, delta) {
  if (this._parade && GAME.LobbyArt) GAME.LobbyArt.update(this._parade, delta);
};
GAME.MenuScene.prototype._paradeStop = function () {
  if (this._parade && GAME.LobbyArt) GAME.LobbyArt.stop(this._parade);
  this._parade = null;
  //  ⚠ 배경도 반드시 지운다. 씬 인스턴스는 재사용되는데 표시객체는 씬을 나갈 때
  //    파괴되므로, 참조를 들고 있으면 다시 들어왔을 때 죽은 객체를 만진다
  //    (이 저장소가 '지연생성 가드'에서 반복해 겪은 사고).
  if (this._backdrop && this._backdrop.destroy) this._backdrop.destroy();
  this._backdrop = null;
};

// ── 이어하기 한 번 안내 (2026-08-05 사용자 지시: "옮기기 시스템 알려주거나") ──────
//  기능을 만들어 놓고 안 알리면 없는 것과 같다. 다만 **한 번만** 말한다 —
//  들어올 때마다 팝업이 뜨면 그건 안내가 아니라 방해다.
//  ⚠ '봤음' 표시는 `GAME.Onboard` 의 저장소를 **그대로 빌려 쓴다**. 같은 성격의
//    기록을 키 두 개로 나눠 두면 계정을 지울 때 한쪽만 남는다.
//  ⚠ **이미 진행이 있는 사람에게만** 띄운다. 방금 시작한 사람에게 "옮기는 법"은
//    아직 아무 뜻이 없다.
//  ⚠ PIN(비밀번호) 은 **아직 서버에 없다.** 없는 기능을 안내하지 않는다 —
//    올라가면 그때 이 문구에 덧붙인다.
GAME.MenuScene.prototype._carryNotice = function () {
  var ID = 'carry-code-v1';
  //  ⚠ v4 S — 이어하기는 통곡의 탑 안에 있다. 탑이 꺼지면 **갈 곳이 없는 안내**다.
  if (!GAME.modeOn('tower')) return;
  if (!GAME.Onboard || !GAME.Modal) return;
  if (GAME.Onboard.seen().indexOf(ID) >= 0) return;
  var t = GAME.Tower && GAME.Tower.get ? GAME.Tower.get() : null;
  var hasProgress = !!(t && ((t.best || 0) > 1 || (t.floor || 1) > 1));
  if (!hasProgress) return;

  var self = this;
  //  씬이 다 그려진 뒤에 띄운다 — create 도중에 열면 뒤 화면이 아직 없어 어색하다.
  this.time.delayedCall(400, function () {
    if (!self.scene.isActive()) return;
    GAME.Onboard.markSeen(ID);
    GAME.Modal.open(self, {
      title: '기기를 바꿔도 이어서 할 수 있습니다',
      items: [
        { key: 'go', name: '지금 코드 만들기',
          note: '통곡의 탑 → 이어하기 에서 언제든 다시 열 수 있습니다' },
        { key: 'no', name: '나중에',
          note: '골드·장비·능력치·층은 이 기기에만 저장됩니다' }
      ],
      onPick: function (it) {
        if (it && it.key === 'go') GAME.goMode(self, 'tower', 'Tower', {});
      }
    });
  });
};
