window.GAME = window.GAME || {};

// ============================================================================
//  실시간 대전 — 전투 준비 화면
//
//  ── v4 재설계 (2026-12-05, D 갈래) ─────────────────────────────────────────
//  태현님: 「화면이 그대로다 — 로비·HUD·상점·결과가 예전 그대로고 촌스럽다.」
//  이 화면을 실측(`node tools/d-shot.js`)으로 찍어 놓고 보니 지적이 전부 맞았다:
//
//   ① **영웅 이름이 초상에 깔려 있었다.** 이름을 `box.y+44` 에 박았는데 초상은
//      발 위치를 기준으로 **위로** 자라서 머리·활·지팡이가 그 자리를 덮었다.
//      「파수꾼」은 투구에 통째로 먹혀 읽을 수가 없었다(실측 스크린샷).
//      겹침 감사는 이걸 영영 못 잡는다 — 초상은 Text 가 아니라 Graphics 다.
//   ② **남은 초가 제목보다 작았다.** 「준비 화면은 지금 무슨 단계이고 몇 초
//      남았는지가 가장 큰 글자여야 한다」는 기준과 정반대였다(제목 subhead 19 ·
//      시계 subhead 19 · 둘 다 작고 가운데 정렬).
//   ③ **이 게임이 비대칭 1:1 이라는 사실이 화면에 없었다.** 내 역할도 상대
//      역할도 적혀 있지 않고 「나: 준비 중… · 상대: 준비 중…」 한 줄뿐이었다.
//   ④ **전략가 화면이 820px 를 쓰고도 세로 한 줄**이었다. 저장 배치 세 개를
//      이름만 적은 긴 나무판으로 쌓아 놓아, **무슨 진형인지 모른 채** 골라야 했다.
//   ⑤ 이모지가 아홉 개(🛡⚔🛒🚪⏳🎲🤖🤝🗺) — 로비에서 걷어낸 그 기성품들이
//      여기만 그대로 남아 있었다(js/lobbyart.js 머릿글의 그 이유).
//
//  새 구조 — **왼쪽은 나, 오른쪽은 상대, 가운데가 시계.**
//    ┌ 머리 가로대 ────────────────────────────────────────────────┐
//    │ 나 · 컨트롤러        [단계]  **남은 초**        상대 · 전략가 │
//    ├──────────────────────────────────────────────────────────────┤
//    │ 컨트롤러: 영웅 카드(초상 · 이름 · 능력 5축)                   │
//    │ 전략가  : 배치 카드(**진형 미리보기** · 이름 · 기수)          │
//    ├──────────────────────────────────────────────────────────────┤
//    │ 이번 판 스킬 / 장비               [상점으로] [준비 완료]     │
//    └──────────────────────────────────────────────────────────────┘
//
//  ⚠ 교환 상태·타이머는 GAME.RtFlow(전역)가 쥔다 — 이 씬은 그리기와 버튼만.
//    컨트롤러가 상점(TowerShop)을 다녀오는 동안에도 흐름이 살아 있어야 하기 때문.
//  ⚠ 바깥 계약은 그대로다: `_heroBtns`·`_commit()`·`_readyBtn.text`·`_stateTxt`
//    를 `tools/rt-audit.js`·`tools/overlap-audit.js` 가 직접 만진다.
// ============================================================================
GAME.RtPrepScene = function () {
  Phaser.Scene.call(this, { key: 'RtPrep' });
};
GAME.RtPrepScene.prototype = Object.create(Phaser.Scene.prototype);
GAME.RtPrepScene.prototype.constructor = GAME.RtPrepScene;

GAME.RtPrepScene.prototype.init = function () {
  //  ⚠ 씬 인스턴스는 재사용된다 — 파괴된 Text 참조를 막으려면 여기서 전부 되돌린다
  //    (이 저장소가 세 번 겪은 사고 계열).
  this._timerTxt = null;
  this._stepTxt = null;
  this._stateTxt = null;
  this._foeTxt = null;
  this._readyBtn = null;
  this._shopBtn = null;
  this._pickedFormation = null;
  this._loadoutTxt = null;
  this._skillTxt = null;
  this._heroBtns = null;
  this._formBtns = null;
  this._leaving = false;   //  단계 전환이 씬을 다시 짓는 것을 막는다(스킬 카드 보호)
  this._skillCard = null;
  this._warnUntil = 0;     //  ⚠ 안 되돌리면 두 번째 판이 경고가 뜬 채로 시작한다
};

//  ── 역할을 말로 적는다 ────────────────────────────────────────────────────
//  ⚠ 「상태는 글자가 말한다」 — 색이나 표식으로만 역할을 나누면 두 갈래가 같아진다.
//    이 게임은 **비대칭**이 전부라, 두 역할의 이름과 할 일이 화면에 있어야 한다.
GAME.RtPrepScene.ROLE = {
  controller: { name: '컨트롤러', job: '황금알 2개 탈취' },
  strategist: { name: '전략가', job: '55초 수비' }
};

GAME.RtPrepScene.prototype.create = function () {
  var C = GAME.CONFIG.COLORS, UI = GAME.UI;
  var W = GAME.CONFIG.WIDTH, H = GAME.CONFIG.HEIGHT;
  var PHONE = !!GAME.CONFIG.PHONE, PORT = !!GAME.CONFIG.PORTRAIT;
  var SM = PHONE || PORT;
  var self = this;
  var F = GAME.RtFlow;

  this.cameras.main.setBackgroundColor(C.bg);
  if (GAME.Music) GAME.Music.play('versus');

  //  흐름이 죽어 있으면(뒤로가기 복원 등) 대전 화면으로 — 유령 준비 화면 방지.
  if (!F || !F.active) { this.scene.start('Versus'); return; }

  var isStrat = F.myRole === 'strategist';
  var ROLE = GAME.RtPrepScene.ROLE;

  // ── 자리 계산 — 세 프로필을 한 식으로 ────────────────────────────────────
  //  ⚠ 고정 y 를 박지 않는다. 이 파일이 반복해서 겪은 함정이 그것이다
  //    (카드 높이가 바뀌는 순간 아래 줄이 통째로 겹쳤다).
  var PAD = PHONE ? 10 : (PORT ? 12 : 28);
  //  머리 가로대 높이 — 돌칸 안에 [단계 한 줄] + [남은 초 큰 글자]가 **둘 다** 들어가야 한다.
  var HR = PHONE ? 62 : (PORT ? 80 : 104);
  var BTN_H = PHONE ? 56 : (PORT ? 58 : 62);
  //  발 높이 = [할 일 줄] + [버튼] + [이번 판 스킬 줄 / 나가기] 세 단.
  var footH = PHONE ? 112 : (PORT ? 168 : 180);
  var headTop = PAD * 0.6;
  var headBottom = headTop + HR;
  var bodyTop = headBottom + (PHONE ? 8 : 14);
  var bodyBottom = H - footH;

  // ═════ 머리 가로대 ════════════════════════════════════════════════════════
  var rail = UI.rail(this, PAD, headTop, W - PAD * 2, HR,
    { notch: true, notchW: PHONE ? 230 : (PORT ? 190 : 300), notchGrow: 0 });
  var railMid = headTop + HR / 2;

  //  ── 가운데: 단계 + 남은 초 (이 화면에서 **가장 큰 글자**) ────────────────
  //  ⚠ 단계 이름은 짧은 한 낱말이다. 「영웅 선택 — 서로 보입니다」 같은 문장은
  //    읽는 데 시간이 걸려서, 45초 안에 끝나야 하는 화면의 머리글로는 길다.
  //    설명은 아래 상태 줄이 한 번 더 말한다.
  //  ⚠⚠ **시계의 y 는 단계 줄의 실측 바닥에서 잡는다.** 고정 오프셋으로 뒀더니
  //    둘이 3px 겹쳤고 `overlap-audit` 이 세 케이스에서 그걸 잡았다 — 글자 높이는
  //    글꼴·크기·프로필마다 달라서 눈대중이 통하지 않는다(이 폴더의 반복 함정).
  this._stepTxt = UI.text(this, rail.notch.cx, rail.notch.y + (PHONE ? 4 : 6), '', {
    size: 'caption', color: C.textDim, origin: 0.5, originY: 0, lineSpacing: 0
  });
  this._stepTxt.setText('영웅 고르기');              // 높이 재기용(바로 아래서 덮어쓴다)
  var timerTop = this._stepTxt.y + Math.ceil(this._stepTxt.height) + 1;
  this._timerTxt = UI.text(this, rail.notch.cx, timerTop, '', {
    size: (PHONE || PORT) ? 'title' : 'display',
    color: C.accentAlt, origin: 0.5, originY: 0, lineSpacing: 0
  });

  //  ── 왼쪽: 나 ─────────────────────────────────────────────────────────────
  var myRole = ROLE[isStrat ? 'strategist' : 'controller'];
  var sideX = PAD + (PHONE ? 26 : 34);
  UI.text(this, sideX, railMid - (PHONE ? 13 : 17), '나', {
    size: 'micro', color: C.textFaint, origin: 0, originY: 0.5, lineSpacing: 0
  });
  UI.text(this, sideX + (PHONE ? 22 : 28), railMid - (PHONE ? 13 : 17), myRole.name, {
    size: PHONE ? 'subhead' : 'heading', color: C.accent, origin: 0, originY: 0.5, lineSpacing: 0
  });
  //  ⚠ 이 줄은 **맥락에 따라 바뀐다**: 고르는 중에는 역할이 하는 일, 장비를 산 뒤에는
  //    「내가 들고 가는 것」. 발에 줄을 하나 더 두는 대신 이미 있는 자리를 쓴다 —
  //    폰 가로에는 빈 줄이 없다(이 화면이 반복해서 겪은 함정).
  this._myLineTxt = UI.text(this, sideX, railMid + (PHONE ? 11 : 15), myRole.job, {
    size: 'caption', color: C.textDim, origin: 0, originY: 0.5, lineSpacing: 0
  });
  this._myLineW = Math.max(100, rail.notch.x - 10 - sideX);
  this._myJob = myRole.job;

  //  ── 오른쪽: 상대 ─────────────────────────────────────────────────────────
  //  ⚠ 「누구와 붙는가」는 준비 화면에서 가장 알고 싶은 것인데 지금까지 어디에도
  //    안 적혀 있었다(상태 줄의 「상대: 준비 중…」 이 전부였다).
  var foeRoleKey = F.coop ? 'controller' : (isStrat ? 'controller' : 'strategist');
  var foeRole = ROLE[foeRoleKey];
  var foeX = W - PAD - (PHONE ? 26 : 34);
  UI.text(this, foeX, railMid - (PHONE ? 13 : 17), F.coop ? '파트너' : '상대', {
    size: 'micro', color: C.textFaint, origin: 1, originY: 0.5, lineSpacing: 0
  });
  UI.text(this, foeX - (PHONE ? 44 : 56), railMid - (PHONE ? 13 : 17), foeRole.name, {
    size: PHONE ? 'subhead' : 'heading', color: C.accentAlt, origin: 1, originY: 0.5, lineSpacing: 0
  });
  this._foeTxt = UI.text(this, foeX, railMid + (PHONE ? 11 : 15), '', {
    size: 'caption', color: C.textDim, origin: 1, originY: 0.5, lineSpacing: 0
  });

  //  ── 나가기 — **맨 아래 왼쪽 구석.** 준비 완료와 화면 반대편이라 실수로 못 누른다.
  var outW = PHONE ? 92 : 124, outH = PHONE ? 40 : 48;
  var outCx = PAD + outW / 2, outCy = H - (PHONE ? 4 : 10) - outH / 2;
  UI.button(this, outCx, outCy, outW, outH, '나가기',
    function () { GAME.RtFlow.abort(); }, { fontSize: PHONE ? 14 : 16 });

  //  이번 판 맵 — 이름만 쥐고 있다가 상태 줄이 필요할 때 쓴다(룰렛이 보여 줄 몫).
  this._mapName = '';
  if (F.coop) {
    var cbk = GAME.RtCoop ? GAME.RtCoop.bossKeyFor(F.coop.floor) : null;
    var cbd = cbk && GAME.UNITS[cbk];
    var hm = (GAME.RtCoop && GAME.RtCoop.HERO_WORLD_MUL[F.coop.world]) || 1;
    this._mapName = F.coop.floor + '층 ' + (cbd ? cbd.name : '보스') + (hm > 1 ? ' · 영웅 ×' + hm : '');
  } else if (GAME.RtMaps && F.startMsg && F.startMsg.seed !== undefined) {
    this._mapName = GAME.RtMaps.DUEL.forSeed(F.startMsg.seed >>> 0).name;
  }

  // ═════ 몸통 ═══════════════════════════════════════════════════════════════
  if (isStrat) this._buildFormations(bodyTop, bodyBottom);
  else this._buildHeroes(bodyTop, bodyBottom);

  // ═════ 발 ════════════════════════════════════════════════════════════════
  //  ⚠⚠ **여기는 줄을 늘리면 반드시 겹친다.** 폰 가로는 발 영역이 92px 뿐인데
  //    들어가야 하는 것이 넷이다(할 일 · 장비 · 이번 판 스킬 · 버튼). 첫 판에서
  //    세 줄을 전부 wrap 으로 두었더니 두 줄씩 접히며 서로 올라탔다(실측 스크린샷).
  //    → **줄 수를 고정하고 글자를 자른다.** 이 폴더의 규율 그대로다:
  //      「행 높이를 줄여 억지로 욱여넣지 말 것」 + 「넘치면 줄을 늘리지 말고 잘라 넣는다」.
  //  세로(420 폭)는 버튼이 한 줄을 통째로 쓴다 — 옆에 글자를 둘 폭이 없다.
  var FULLW = PORT;
  var rightW = FULLW ? (W - PAD * 2)
                     : (isStrat ? (PHONE ? 300 : 380) : (PHONE ? 400 : 520));
  var rightX = W - PAD - rightW;
  var btnCy = bodyBottom + (FULLW ? 30 : (PHONE ? 10 : 16)) + BTN_H / 2;
  var lx = PAD + 6;

  //  ① 할 일 — 버튼 **왼쪽**(세로는 버튼 **위**). 줄을 늘리지 않는다.
  this._stateTxt = UI.text(this, lx, FULLW ? (bodyBottom + 6) : btnCy, '', {
    size: 'caption', color: C.text, origin: 0, originY: FULLW ? 0 : 0.5, lineSpacing: 0
  });
  this._stateW = FULLW ? (W - PAD * 2 - 12) : Math.max(120, rightX - 14 - lx);

  //  ② 이번 판 스킬 — 맨 아랫줄. 나가기 버튼 **오른쪽**에서 시작해 화면 끝까지 쓴다.
  //  ⚠ 여기만 가로를 길게 쓸 수 있는 자리다(버튼 띠보다 아래라 오른쪽이 비어 있다).
  this._skillTxt = UI.text(this, PAD + outW + 14, outCy, '', {
    size: 'micro', color: C.textFaint, origin: 0, originY: 0.5, lineSpacing: 0
  });
  this._skillW = Math.max(140, W - PAD - (PAD + outW + 14));

  if (isStrat) {
    this._readyBtn = UI.button(this, W - PAD - rightW / 2, btnCy, rightW, BTN_H,
      '전투 준비 완료', function () { self._commit(); }, { fontSize: PHONE ? 17 : 19 });
  } else {
    //  ⚠ 단계마다 아래 버튼이 다르다(2026-09-11 ①):
    //    · 영웅 단계 — [상점으로] 하나. 여기서 준비 완료를 누를 수 있으면 장비를
    //      안 사고 전투로 가는 길이 생겨 「10초 + 60초」 순서가 무너진다.
    //    · 상점 단계 — [장비 다시] + [준비 완료].
    if (F.phase === 'hero') {
      this._readyBtn=UI.button(this,W-PAD-rightW*0.28,btnCy,rightW*.54,BTN_H,'바로 출전',function(){self._commit();},{fontSize:17});
      this._shopBtn = UI.button(this, W - PAD - rightW*.78, btnCy, rightW*.42, BTN_H,
        '장비 선택', function () {
          if (F.mySetup) return;
          if (!self._pickedHero) { self._warn('영웅부터 고르세요'); return; }
          //  상점으로 넘어가는 순간이 「영웅 확정」이다 — 상대 화면에 표시가 뜬다.
          if (GAME.RtFlow.sendPick) GAME.RtFlow.sendPick(self._pickedHero, true);
          //  ⚠ 단계를 먼저 넘긴다(10초 시계를 멈춰야 카드를 보는 동안 안 넘어간다).
          self._leaving = true;
          GAME.RtFlow.toShop();
          GAME.RtFlow.skillCardSeen = true;
          self._showSkillCard(function () {
            self.scene.start('TowerShop', { mode: 'arena', backTo: 'RtPrep', tab: 'item' });
          });
        }, { fontSize: PHONE ? 17 : 19 });
    } else {
      var halfW = (rightW - 12) / 2;
      this._shopBtn = UI.button(this, W - PAD - rightW + halfW / 2, btnCy, halfW, BTN_H,
        '장비 다시', function () {
          if (!self._pickedHero) { self._warn('영웅부터 고르세요'); return; }
          self.scene.start('TowerShop', { mode: 'arena', backTo: 'RtPrep', tab: 'item' });
        }, { fontSize: PHONE ? 15 : 17 });
      this._readyBtn = UI.button(this, W - PAD - halfW / 2, btnCy, halfW, BTN_H,
        '전투 준비 완료', function () { self._commit(); }, { fontSize: PHONE ? 15 : 17 });
    }
  }

  var _self = this;
  GAME.RtFlow.onPick = function () { if (_self.scene && _self.scene.isActive()) _self._refresh(); };
  //  ⚠ 단계가 바뀌면 **화면을 다시 짓는다** — 영웅 단계와 상점 단계는 보여 주는
  //    것이 아예 다르다. 줄만 바꾸려고 하면 안 쓰는 버튼이 남아 오작동한다.
  GAME.RtFlow.onPhase = function () {
    if (_self._leaving) return;
    if (_self.scene && _self.scene.isActive()) _self.scene.restart();
  };
  this.events.once('shutdown', function () {
    if (GAME.RtFlow.onPick) GAME.RtFlow.onPick = null;
    if (GAME.RtFlow.onPhase) GAME.RtFlow.onPhase = null;
  });

  //  Battle 전환은 RtFlow.maybeBattle 이 한다 — 이 씬은 0.4초마다 상태만 다시 그린다.
  this._pump = this.time.addEvent({
    delay: 400, loop: true, callback: function () { self._refresh(); }
  });
  //  ⚠ **발을 다 지은 뒤에** 한 번 채운다. 몸통에서 부르면 「이번 판 스킬」 줄이
  //    아직 없어서 영원히 빈 줄로 남는다(실측 스크린샷에서 그랬다).
  this._refreshLoadout();
  this._refresh();
};

// ═══════════════════════════════════════════════════════════════════════════
//  컨트롤러 — 영웅 카드
//
//  ⚠⚠ **이름은 초상 아래**다. 예전에는 카드 위쪽 고정 y 에 박아 두어 초상의 머리·
//    활·지팡이가 글자를 덮었다(실측). 초상은 `drawUnitFlat` 이 **발 위치**를 받아
//    위로 자라므로, 글자 자리를 고정하면 영웅마다 다른 높이로 침범한다.
//    → 초상 구역과 이름 구역을 **칸으로 나눠** 둘이 만날 수 없게 한다.
// ═══════════════════════════════════════════════════════════════════════════
GAME.RtPrepScene.prototype._buildHeroes = function (top, bottom) {
  var UI = GAME.UI, C = GAME.CONFIG.COLORS;
  var W = GAME.CONFIG.WIDTH;
  var PHONE = !!GAME.CONFIG.PHONE, PORT = !!GAME.CONFIG.PORTRAIT;
  var self = this, F = GAME.RtFlow;

  this._pickedHero = F.myHeroPick || null;
  //  상점 영웅 탭에서 영웅을 바꿔 돌아왔으면 그쪽이 최신이다(이미 골랐던 경우만).
  var AB0 = GAME.ArenaBuild;
  if (this._pickedHero && AB0 && AB0._rtRec && AB0._rtRec.heroKey &&
      AB0._rtRec.heroKey !== this._pickedHero) {
    this._pickedHero = AB0._rtRec.heroKey;
    if (F.setHeroPick) F.setHeroPick(this._pickedHero);
  }

  this._heroBtns = [];
  var hks = GAME.HERO_ORDER || ['vanguard', 'ranger', 'warden'];

  //  게이지 축 — **다섯 영웅 사이의 상대값**이다. 절대치를 보여 줘 봐야
  //  「체력 2000」이 많은 건지 알 수 없다. 최댓값인 영웅이 꽉 차고 나머지는 그 비율.
  var AXES = [
    { k: '체력', f: function (d) { return d.hp * (1 + (d.armor || 0) / 100); } },
    { k: '공격', f: function (d) { return d.damage / (d.cooldown / 1000); } },
    { k: '방어', f: function (d) { return d.armor || 0; } },
    { k: '이속', f: function (d) { return d.speed; } },
    { k: '사거리', f: function (d) { return d.range; } }
  ];
  var mx = AXES.map(function (ax) {
    var m = 0;
    hks.forEach(function (k) { var v = ax.f(GAME.HEROES[k]); if (v > m) m = v; });
    return m || 1;
  });

  var perRow = PORT ? 3 : hks.length;
  var rows = Math.ceil(hks.length / perRow);
  var gap = PHONE ? 8 : 12;
  var cols = GAME.Layout.cols(perRow, { gap: gap, width: W - (PHONE ? 16 : 32),
                                        left: (PHONE ? 8 : 16), pad: 0 });
  var cH = Math.floor(((bottom - top) - gap * (rows - 1)) / rows);

  //  ── 칸 나누기 — **아래에서 위로** 잡는다 ────────────────────────────────
  //  ⚠⚠ 게이지 줄 높이를 **글자 높이보다 작게 잡으면 안 된다.** micro(15) 의 실제
  //    Text 높이는 약 19px 이라, 줄 간격을 17 로 두면 이웃 라벨의 상자가 4px 겹친다 —
  //    겹침 감사(`iy > 2`)가 그걸 전부 결함으로 잡는다. 20 이 안전선이다.
  //  ⚠⚠ 그리고 **초상 구역은 남는 자리**다. 예전에는 초상 자리를 먼저 42% 로 잡고
  //    이름을 그 바로 아래 고정 y 에 뒀는데, `drawUnitFlat` 은 발 위치를 받아
  //    **무기가 발보다 아래로 내려간다**(활 아래팔·단검·지팡이). 그래서 영웅마다
  //    다른 깊이로 이름을 덮었다(실측: 파수꾼은 이름이 통째로 안 보였다).
  //    → 초상은 자기 구역의 **72% 선**에 세우고, 남은 28% 가 무기 여유분이다.
  var gRowH = PHONE ? 20 : 24;
  var nameH = PHONE ? 22 : 28;
  var headH = Math.max(PHONE ? 54 : 70, cH - nameH - (PHONE ? 6 : 10) - gRowH * AXES.length);

  hks.forEach(function (hk, i) {
    var hd = GAME.HEROES[hk];
    if (!hd) return;
    var cx = cols[i % perRow].cx, cw = cols[i % perRow].w;
    var cy0 = top + Math.floor(i / perRow) * (cH + gap);
    var box = { x: cx - cw / 2, y: cy0, w: cw, h: cH };
    var g = self.add.graphics();
    g.__uiBtnGfx = true;
    var T = UI.matTone();

    //  카드마다 **각진 모서리를 번갈아** 둔다 — 다섯 장이 전부 같은 모양이면
    //  그게 「AI 가 만든 티」의 정체다(카드마다 같은 반경·같은 그림자).
    var CORNERS = ['tl', 'tr', 'bl', 'br'];
    var corner = CORNERS[i % CORNERS.length];

    function paint(on) {
      g.clear();
      UI.carved(self, box.x, box.y, box.w, box.h, {
        g: g, corner: corner, pin: on, lift: on ? 1.3 : 0.7,
        fill: on ? T.paperHi : T.paper,
        line: on ? C.controller : T.ink,
        lineWidth: on ? 3 : (UI.IS_LIGHT ? 2 : 1),
        accent: on ? C.controller : null,
        radius: UI.R.lg
      });
      //  초상 — `drawUnitFlat` 은 **발 위치**를 받는다(몸은 그 위로, **무기는 그 아래로도**).
      //  이름이 **위**에 있으므로 발을 초상 구역의 62% 선에 두면 위아래가 다 여유다.
      var pr = PHONE ? 16 : 21;
      UI.drawUnitFlat(g, hd, cx, box.y + nameH + headH * 0.72,
        GAME.CONFIG.COLORS.controller, 1, pr / (hd.radius || 17),
        Math.PI / 2, null, 0);
      //  게이지
      var gy = box.y + headH + nameH + (PHONE ? 2 : 4);
      var gw = cw - (PHONE ? 67 : 81);
      var gx = box.x + (PHONE ? 59 : 69);
      for (var a2 = 0; a2 < AXES.length; a2++) {
        var frac = Math.max(0.06, Math.min(1, AXES[a2].f(hd) / mx[a2]));
        UI.gauge(g, gx, gy + (gRowH - 7) / 2, gw, 7, frac,
          { color: on ? 0xffdf56 : 0x76baff, alpha: on ? 1 : 0.55, seg: 4 });
        gy += gRowH;
      }
    }
    paint(self._pickedHero === hk);

    //  글자는 Graphics 와 따로 — 다시 그릴 때마다 만들지 않는다.
    //  이름은 **카드 맨 위**다 — 초상 아래에 두면 무기(활 아래팔·단검·지팡이)가
    //  영웅마다 다른 깊이로 글자를 덮는다(실측으로 두 번 확인했다).
    var nameT = UI.text(self, cx, box.y + nameH / 2 + (PHONE ? 2 : 3), hd.name, {
      size: PHONE ? 'subhead' : 'heading', color: '#fffaf1', origin: 0.5, lineSpacing: 0
    });
    nameT.__box = { x: box.x, y: box.y, w: box.w, h: nameH + (PHONE ? 4 : 6) };
    var ly = box.y + headH + nameH + (PHONE ? 2 : 4);
    for (var a3 = 0; a3 < AXES.length; a3++) {
      var lt = UI.text(self, box.x + (PHONE ? 8 : 12), ly + gRowH / 2, AXES[a3].k, {
        size: 'micro', color: '#c9d6f4', origin: 0, originY: 0.5, lineSpacing: 0
      });
      lt.__box = { x: box.x, y: ly, w: box.w, h: gRowH };
      ly += gRowH;
    }

    //  탭 — Graphics 에 직접 건다(버튼 원단을 안 쓰므로 내가 잡는다).
    g.setInteractive(new Phaser.Geom.Rectangle(box.x, box.y, box.w, box.h),
                     Phaser.Geom.Rectangle.Contains);
    g.on('pointerdown', function () {
      if (!self._canPickHero()) return;
      self._pickedHero = hk;
      if (GAME.RtFlow.setHeroPick) GAME.RtFlow.setHeroPick(hk);
      if (GAME.RtFlow.sendPick) GAME.RtFlow.sendPick(hk, false);
      self._heroBtns.forEach(function (c) { c.paint(c.key === hk); });
      self._refreshLoadout();
      self._refresh();
    });
    self._heroBtns.push({ key: hk, g: g, paint: paint, rect: g, text: nameT });
  });

  //  고를 수 없는 단계면 고른 것만 선명하게 남기고 나머지는 흐린다(숨기지 않는다).
  if (!this._canPickHero()) {
    this._heroBtns.forEach(function (c) {
      if (c.key !== self._pickedHero) {
        if (c.g.setAlpha) c.g.setAlpha(0.45);
        if (c.text && c.text.setAlpha) c.text.setAlpha(0.45);
      }
    });
  }
  //  ⚠ 여기서 `_refreshLoadout()` 을 부르지 않는다 — 「이번 판 스킬」 줄은 **발**에서
  //    만들어지는데 몸통이 먼저 지어지므로 아직 null 이다. 호출은 `create()` 끝에서.
};

//  ⚠⚠ **연습(봇) 판에는 영웅 단계가 없다.** `RtFlow.beginLocal` 이 `phase` 를
//    곧장 'shop' 으로 세운다 — 그런데 예전 코드는 `phase === 'hero'` 일 때만
//    영웅을 고를 수 있게 막아 두어서, **연습 대전에서는 영웅을 아예 못 골랐다**
//    (카드가 전부 흐려지고 탭이 먹지 않고, 준비 완료는 「영웅을 고르세요」만 냈다).
//    S 갈래가 모드를 끄면 연습 판이 기본 경로가 되므로 그대로 두면 치명적이다.
//  ⚠ 그래도 **방 판(네트워크)에서는 못 바꾼다** — 상대 영웅을 보고 나서 바꾸는
//    길이 생기면 「10초 안에 서로 보며 고른다」가 의미를 잃는다(2026-09-11 규약).
//    그래서 조건은 「영웅 단계이거나, 보여 줄 상대가 없는 판(local)」이다.
GAME.RtPrepScene.prototype._canPickHero = function () {
  var F = GAME.RtFlow;
  if (!F || !F.active || F.mySetup) return false;
  return F.phase === 'hero' || !!F.local;
};

// ═══════════════════════════════════════════════════════════════════════════
//  전략가 — 배치 카드 (**진형 미리보기**가 본체다)
//
//  ⚠ 예전에는 이름만 적은 긴 나무판 세 장을 세로로 쌓았다. 820px 가로를 쓰고도
//    **무슨 진형인지 모른 채** 골라야 했다 — 전략가에게 그건 눈을 감고 고르는 것이다.
//  ⚠ 배치는 정규화 좌표(`nx`/`ny` 0~1, js/formations.js)로 저장돼 있어서
//    그림으로 옮기는 데 환산이 필요 없다. **이미 있는 데이터**다.
// ═══════════════════════════════════════════════════════════════════════════
GAME.RtPrepScene.prototype._buildFormations = function (top, bottom) {
  var UI = GAME.UI, C = GAME.CONFIG.COLORS;
  var W = GAME.CONFIG.WIDTH;
  var PHONE = !!GAME.CONFIG.PHONE, PORT = !!GAME.CONFIG.PORTRAIT;
  var self = this;

  var list = GAME.Formations.loadSaved().slice().sort(function(a,b){return Number(/^starter-/.test(a.id))-Number(/^starter-/.test(b.id));}).slice(0, PORT ? 3 : 4);
  if (!list.length) {
    UI.text(this, W / 2, (top + bottom) / 2,
      '저장된 배치가 없습니다 — 대전 → 내 전장 만들기에서 먼저 만들어 두세요',
      { size: 'caption', color: C.textDim, origin: 0.5, align: 'center', wrap: W - 80 });
    this._formBtns = [];
    return;
  }

  //  재대결 — 지난 판 배치를 미리 고른 채로 둔다(2026-09-10 태현님 ①).
  var keepId = GAME.RtFlow.lastFormation;
  if(!keepId||!list.some(function(f){return f.id===keepId;})){
    this._pickedFormation=list[0];GAME.RtFlow.lastFormation=list[0].id;
  }
  if (keepId) {
    for (var ki = 0; ki < list.length; ki++)
      if ((list[ki].id || list[ki].name) === keepId) { this._pickedFormation = list[ki]; break; }
  }

  this._formBtns = [];
  var gap = PHONE ? 10 : 14;
  var cols = GAME.Layout.cols(list.length, { gap: gap, width: W - (PHONE ? 16 : 40),
                                             left: (PHONE ? 8 : 20), pad: 0 });
  //  ⚠ **내용에서 카드 높이를 역산한다.** 먼저 높이를 정하고 안을 채우면 아래가
  //    통째로 빈 칸이 된다(첫 판에서 카드 아래 60% 가 비었다 — 실측 스크린샷).
  var T = UI.matTone();
  var CORNERS = ['tl', 'tr', 'bl', 'br'];
  //  ⚠⚠ 글자 띠 높이는 **글자 높이에서** 잡는다. 눈대중으로 32/26 을 박았더니
  //    PC(heading 24 → 실제 Text 높이 27)에서 이름이 칸을 4px 넘쳤고 `overlap-audit`
  //    의 「넘침」이 세 칸 전부를 잡았다. Phaser Text 높이는 대략 **크기 ×1.3** 이다 —
  //    그 위에 위아래 여백을 더해야 칸이 된다.
  var nameFs = UI.size(PHONE ? 'subhead' : 'heading');
  var subFs = UI.size('caption');
  var namePadT = PHONE ? 4 : 5;
  var subPadT = PHONE ? 2 : 3;
  var nameH = Math.ceil(nameFs * 1.32) + namePadT + 2;
  var subH = Math.ceil(subFs * 1.32) + subPadT + 2;
  var padIn = PHONE ? 10 : 14;
  //  미리보기 칸 — 전장은 가로가 길다(ARENA 808×378 ≈ 2.14:1). 그 비율을 지킨다.
  var mapW = cols[0].w - padIn * 2;
  var mapH = Math.min(mapW / 2.14, (bottom - top) - padIn * 2 - nameH - subH - 8);
  var cH = Math.min(bottom - top, padIn * 2 + mapH + 6 + nameH + subH);
  var cT = top + Math.max(0, ((bottom - top) - cH) / 2);

  list.forEach(function (f, i) {
    var cx = cols[i].cx, cw = cols[i].w;
    var box = { x: cx - cw / 2, y: cT, w: cw, h: cH };
    var g = self.add.graphics();
    g.__uiBtnGfx = true;
    var corner = CORNERS[i % CORNERS.length];
    var mapX = box.x + padIn, mapY = box.y + padIn;

    function paint(on) {
      g.clear();
      UI.carved(self, box.x, box.y, box.w, box.h, {
        g: g, corner: corner, pin: on, lift: on ? 1.3 : 0.7,
        fill: on ? T.paperHi : T.paper,
        line: on ? C.strategist : T.ink,
        lineWidth: on ? 3 : (UI.IS_LIGHT ? 2 : 1),
        accent: on ? C.strategist : null,
        radius: UI.R.lg
      });
      //  ── 전장 판 ──
      g.fillStyle(T.ink, on ? 0.10 : 0.07);
      g.fillRoundedRect(mapX, mapY, mapW, mapH, 4);
      g.lineStyle(1, T.ink, on ? 0.45 : 0.25);
      g.strokeRoundedRect(mapX + 0.5, mapY + 0.5, mapW - 1, mapH - 1, 4);
      //  내 배치 구역(위쪽 띠) — 전략가는 언제나 위다.
      g.fillStyle(C.strategist, on ? 0.13 : 0.08);
      g.fillRect(mapX + 1, mapY + 1, mapW - 2, mapH * 0.42);
      //  상대가 올라오는 쪽(아래 띠) — 빈 칸이 아니라 **적이 들어오는 자리**라고
      //  말해 준다. 전략가가 고르는 기준이 바로 「어디서 올라오는 것을 막는가」다.
      g.fillStyle(C.controller, on ? 0.11 : 0.06);
      g.fillRect(mapX + 1, mapY + mapH - 1 - mapH * 0.22, mapW - 2, mapH * 0.22);
      //  ── 유닛 점 ──
      //  ⚠ 색이 아니라 **크기**로 체급을 말한다(진영색은 하나뿐이고, 색으로만
      //    가르면 색각 이상에서 통째로 사라진다). 비용이 곧 체급이다.
      var us = f.units || [];
      for (var k = 0; k < us.length; k++) {
        var u = us[k];
        //  ⚠ 빈 칸을 건너뛴다 — 감사 기구(`new Array(24)`)와 옛 저장분에 구멍이 있다.
        //    여기서 안 거르면 준비 화면이 통째로 안 뜬다(실측으로 터뜨려 확인했다).
        if (!u) continue;
        var nx = (u.nx === undefined) ? 0.5 : u.nx;
        var ny = (u.ny === undefined) ? 0.2 : u.ny;
        var ud = GAME.UNITS && GAME.UNITS[GAME.UnitLevel && GAME.UnitLevel.baseKeyOf
                 ? GAME.UnitLevel.baseKeyOf(u.type) : u.type];
        var cost = (ud && ud.cost) || 20;
        var rr = Math.max(1.6, Math.min(PHONE ? 3.6 : 4.6, 1.3 + cost / 14));
        var px = mapX + 2 + (mapW - 4) * Math.max(0, Math.min(1, nx));
        var py = mapY + 2 + (mapH - 4) * Math.max(0, Math.min(1, ny));
        g.fillStyle(T.ink, on ? 0.55 : 0.35);
        g.fillCircle(px, py + 1, rr, 10);
        g.fillStyle(C.strategist, on ? 1 : 0.6);
        g.fillCircle(px, py, rr, 10);
        if(ud && !ud.immobile){g.lineStyle(1,0xffdf56).strokeCircle(px,py,rr+1);}
      }
      [[.295,.32],[.5,.535],[.705,.32]].forEach(function(p){
        var xx=mapX+p[0]*mapW,yy=mapY+p[1]*mapH;
        g.lineStyle(1,0xffdf56,.75).strokeEllipse(xx,yy,mapW*.142,mapH*.3);
        g.fillStyle(0xffdf56,.95).fillEllipse(xx,yy,6,8);
      });

    }
    paint(self._pickedFormation === f);

    var nm = UI.text(self, cx, mapY + mapH + namePadT,
      UI.ellipsize(f.name || '(이름 없음)', PHONE ? 10 : 14), {
        size: PHONE ? 'subhead' : 'heading', color: '#fffaf1', origin: 0.5, originY: 0, lineSpacing: 0
      });
    nm.__box = { x: box.x, y: mapY + mapH, w: box.w, h: nameH };
    var sub = UI.text(self, cx, mapY + mapH + nameH + subPadT,
      (f.units ? f.units.length : 0) + '기', {
        size: 'caption', color: '#c9d6f4', origin: 0.5, originY: 0, lineSpacing: 0
      });
    sub.__box = { x: box.x, y: mapY + mapH + nameH, w: box.w, h: subH };

    g.setInteractive(new Phaser.Geom.Rectangle(box.x, box.y, box.w, box.h),
                     Phaser.Geom.Rectangle.Contains);
    g.on('pointerdown', function () {
      if (GAME.RtFlow.mySetup) return;        // 확정한 뒤에는 못 바꾼다
      self._pickedFormation = f;
      GAME.RtFlow.lastFormation = f.id || f.name || null;   //  재대결이 이어받는다
      self._formBtns.forEach(function (fb) { fb.paint(fb.f === f); });
      self._refreshLoadout();          //  아랫줄의 「구성」을 고른 배치로 갈아끼운다
      self._refresh();
    });
    self._formBtns.push({ f: f, g: g, paint: paint, rect: g, text: nm });
  });
};

//  ── 이번 판 스킬 넷 설명 카드 (2026-09-13 태현님 ①) ───────────────────────
//  ⚠⚠ 실시간은 스킬을 **고를 수 없고 판마다 무작위**다. 그런데 준비 화면은 이름만
//    한 줄로 보여 줘서, 뭐 하는 스킬인지 모른 채 60초 장비를 사고 전투에 들어갔다.
//  ⚠ 설명은 **실제 수치에서 만든다**(js/skillblurb.js) — 손으로 적으면 값이 바뀐 날
//    화면이 거짓말을 하게 된다(상점 note 에서 이미 겪은 사고).
//  ⚠ 닫히면 곧 상점으로 간다 — 태현님이 정한 순서가 「영웅 → 카드 → 상점」이다.
GAME.RtPrepScene.prototype._showSkillCard = function (onClose) {
  var UI = GAME.UI, self = this;
  var W = GAME.CONFIG.WIDTH, H = GAME.CONFIG.HEIGHT, P = !!GAME.CONFIG.PHONE;
  var hk = this._pickedHero || (GAME.RtFlow && GAME.RtFlow.myHeroPick) || 'vanguard';
  var hd = GAME.HEROES[hk];
  var picks = (GAME.RtFlow && GAME.RtFlow.myPicks) || GAME.defaultSkillPicks();
  var sks = [];
  try { sks = GAME.buildSkills(hk, picks) || []; } catch (e) { sks = []; }
  if (!sks.length || !GAME.skillBlurb) { if (onClose) onClose(); return; }

  var INK = '#fffaf1', PAPER = 0x1c233e, EDGE = 0x668ae1, HI = '#ffdf56';
  var cw = Math.min(W - 24, P ? 460 : 620), wrap = cw - (P ? 22 : 30);
  var texts = [], y = 0, objs = [];
  function put(t, o) {
    o.origin = o.origin === undefined ? 0.5 : o.origin;
    o.originY = 0;
    var x = UI.text(self, o.origin === 0 ? (W / 2 - cw / 2 + (P ? 11 : 15)) : W / 2, y, t, o);
    x.setAlign(o.origin === 0 ? 'left' : 'center');
    x.setWordWrapWidth(wrap); x.setDepth(9101); x.__overlay = 1;
    texts.push(x); objs.push(x);
    y += x.height + (P ? 3 : 5);
    return x;
  }
  put((hd ? hd.name : '') + ' — 이번 판 스킬', { size: P ? 'subhead' : 'head', color: HI });
  put('실시간은 스킬을 판마다 무작위로 받는다', { size: 'micro', color: '#c9d6f4' });
  y += (P ? 3 : 5);
  sks.forEach(function (sk) {
    put(sk.slot + '  ' + sk.name, { size: P ? 'caption' : 'body', color: INK, origin: 0 });
    put('      ' + GAME.skillBlurb(sk), { size: 'micro', color: '#c9d6f4', origin: 0 });
    y += (P ? 2 : 4);
  });
  put('화면을 탭하면 상점으로', { size: 'micro', color: INK });

  var pad = P ? 11 : 15, ch = y + pad * 2 - (P ? 3 : 5);
  var top = Math.max(6, H / 2 - ch / 2);
  for (var i = 0; i < texts.length; i++) texts[i].y += top + pad;

  var g = this.add.graphics();
  g.fillStyle(0x1a140c, 0.72).fillRect(0, 0, W, H);
  g.fillStyle(PAPER, 0.99).fillRoundedRect(W / 2 - cw / 2, top, cw, ch, 10);
  g.lineStyle(2, EDGE, 1).strokeRoundedRect(W / 2 - cw / 2, top, cw, ch, 10);
  g.setDepth(9100);
  g.__overlay = 1;
  objs.push(g);
  this._skillCard = objs;

  var done = false;
  function close() {
    if (done) return;
    done = true;
    objs.forEach(function (o) { try { if (o && o.destroy) o.destroy(); } catch (e) {} });
    self._skillCard = null;
    if (onClose) onClose();
  }
  g.setInteractive(new Phaser.Geom.Rectangle(0, 0, W, H), Phaser.Geom.Rectangle.Contains);
  g.once('pointerdown', close);
  //  ⚠ 스스로도 닫힌다 — 안 누르면 상점 60초를 카드 보며 날린다.
  this.time.delayedCall(P ? 7000 : 8000, close);
};

//  ── 한 줄에 맞게 자른다 ───────────────────────────────────────────────────
//  ⚠ `setWordWrapWidth` 로 접으면 줄이 늘어나고, 이 화면에는 늘릴 줄이 없다.
//    `setFixedSize` 는 경계만 속이고 실제로 자르지 않는다(ui-hud `ellipsize` 주석).
//    그래서 **실측하며 글자를 떼어낸다** — 느리지 않다(줄이 몇 개뿐이다).
//  ⚠ 자르는 일은 **글이 바뀐 프레임에만** 한다. `_refresh` 가 0.4초마다 도는데
//    매번 다시 재면 Phaser 가 Text 텍스처를 수십 번 다시 굽는다(한 번 자를 때마다
//    setText 가 한 번씩이다). 이 저장소가 「Text 재굽기」로 이미 한 번 데인 자리다.
GAME.RtPrepScene.prototype._fitOne = function (txt, s, maxW) {
  if (!txt || !txt.scene) return;
  s = String(s === undefined || s === null ? '' : s);
  if (txt.__fitSrc === s) return;
  txt.__fitSrc = s;
  txt.setText(s);
  if (!maxW || txt.width <= maxW) return;
  var guard = 0;
  while (s.length > 1 && txt.width > maxW && guard++ < 200) {
    s = s.slice(0, -1);
    txt.setText(s + '…');
  }
};

//  ── 「지금 그건 안 된다」를 1.6초 보여 준다 ───────────────────────────────
//  ⚠ 상태 줄에 그냥 `setText` 하면 0.4초 뒤 `_refresh` 가 덮어쓴다 — 사람이 읽기
//    전에 사라진다. 반대로 안 덮어쓰게 두면 경고가 영영 남는다. **시한**이 답이다.
GAME.RtPrepScene.prototype._warn = function (msg) {
  if (!this._stateTxt || !this._stateTxt.scene) return;
  this._warnUntil = Date.now() + 1600;
  this._fitOne(this._stateTxt, msg, this._stateW);
  this._stateTxt.setColor(GAME.CONFIG.COLORS.danger);
  if (GAME.Sound) { try { GAME.Sound.play('click'); } catch (e) {} }
};

//  배치 구성 한 줄 — 「전사 6 · 궁수 3 · 방패병 1」.
//  ⚠ `u.type` 은 **원본 키가 아니다** — 탑이 정예 파생(`shieldman#6+charge`)을 만든다.
//    `UnitLevel.baseKeyOf` 로 되돌려서 읽을 것(이 폴더가 두 번 적어 둔 함정).
//  ⚠ 많이 든 것부터 적는다 — 잘릴 때 중요한 것이 남는다.
GAME.RtPrepScene.prototype._compText = function (f) {
  if (!f || !f.units || !f.units.length) return '배치를 고르면 구성이 여기 보입니다';
  var cnt = {}, k, i, u, key;
  for (i = 0; i < f.units.length; i++) {
    u = f.units[i];
    if (!u || !u.type) continue;
    key = (GAME.UnitLevel && GAME.UnitLevel.baseKeyOf) ? GAME.UnitLevel.baseKeyOf(u.type) : u.type;
    cnt[key] = (cnt[key] || 0) + 1;
  }
  var rows = [];
  for (k in cnt) if (cnt.hasOwnProperty(k)) {
    var d = GAME.UNITS && GAME.UNITS[k];
    rows.push({ n: cnt[k], name: (d && d.name) || k });
  }
  if (!rows.length) return '';
  rows.sort(function (a, b) { return b.n - a.n; });
  return '구성   ' + rows.map(function (r) { return r.name + ' ' + r.n; }).join('  ·  ');
};

GAME.RtPrepScene.prototype._refreshLoadout = function () {
  //  ⚠⚠ **전략가에게는 장비도 스킬도 없다.** 그런데 `ArenaBuild.get()` 은 역할과
  //    무관하게 기본 레코드(광전사)를 돌려주므로, 거르지 않으면 전략가 화면에
  //    「이번 판 스킬 — Q 박치기 …」가 떴다(실측 스크린샷). 화면이 거짓말을 하는 것이
  //    빈 줄보다 나쁘다 — 그 사람은 가질 수 없는 스킬이다.
  if (GAME.RtFlow && GAME.RtFlow.myRole === 'strategist') {
    //  그 자리에는 대신 **고른 배치의 구성**을 적는다. 그림(점)은 「어디 서는가」를
    //  말하고 이 줄은 「누가 서는가」를 말한다 — 둘이 있어야 고를 수 있다.
    if (this._skillTxt && this._skillTxt.scene) {
      this._fitOne(this._skillTxt, this._compText(this._pickedFormation), this._skillW);
    }
    return;
  }
  var rec = GAME.ArenaBuild ? GAME.ArenaBuild.get() : {};
  var CAT = GAME.TowerShopItems;
  var parts = [];
  if (CAT && rec.items) {
    ['weapon', 'armor', 'boots', 'accessory'].forEach(function (k) {
      var it = rec.items[k] ? CAT.find(k, rec.items[k]) : null;
      if (it) parts.push(CAT.nameFor(it, rec.heroKey));
    });
  }
  //  「산 만큼 실제로 얼마가 붙는가」(2026-08-31 태현님) — 실시간 효과 배율이 반영된
  //  실효값을 같이 적는다. 상점 표기(원값)와 다른 것이 정상이다.
  var eff = parts.length && GAME.ArenaBuild.rtBonusText
    ? GAME.ArenaBuild.rtBonusText(rec.items, rec.rtStats, rec.heroKey) : '';
  var head = parts.length <= 2 ? '장비 ' + parts.join(' · ')
                               : '장비 ' + parts.length + '종';
  //  가로대 왼쪽 아래 줄 — 아직 안 샀으면 역할이 하는 일, 샀으면 들고 가는 것.
  if (this._myLineTxt && this._myLineTxt.scene) {
    this._fitOne(this._myLineTxt,
      parts.length ? (head + (eff ? '  ' + eff : '')) : this._myJob, this._myLineW);
    this._myLineTxt.setColor(parts.length
      ? GAME.CONFIG.COLORS.text : GAME.CONFIG.COLORS.textDim);
  }
  //  무작위로 받은 스킬 — 받은 줄 모르는 기제는 없는 것과 같다.
  if (this._skillTxt && this._skillTxt.scene) {
    var hk = GAME.RtFlow.myHeroPick || rec.heroKey;
    var sn = (hk && GAME.skillPickNames) ? GAME.skillPickNames(hk, GAME.RtFlow.myPicks || rec.picks) : [];
    this._fitOne(this._skillTxt, sn.length
      ? ('이번 판 기술   '
         + sn.map(function (s) { return s.slot + ' ' + s.name; }).join('  ·  '))
      : '', this._skillW);
  }
};

GAME.RtPrepScene.prototype._commit = function () {
  var F = GAME.RtFlow;
  if (!F.active || F.mySetup) return;
  if (F.myRole === 'strategist') {
    var f = this._pickedFormation || GAME.Formations.loadSaved()[0];
    if (!f) { this._warn('저장된 배치가 없습니다'); return; }
    F.commitMine(F.buildStrategistSetup(f));
  } else {
    if (!this._pickedHero && !F.myHeroPick) {
      this._warn('영웅을 고르세요'); return;
    }
    F.commitMine(F.buildControllerSetup(this._pickedHero));
  }
  this._refresh();
};

//  점수 → 「골드 3 · 」 꼴. 점수가 없으면(연습·옛 클라이언트) 빈 문자열이라
//  문장이 그대로 자연스럽게 읽힌다.
function _tierLab(score) {
  if (!(score > 0) || !GAME.RtScore || !GAME.RtScore.tierOf) return '';
  return GAME.RtScore.tierOf(score).label + ' · ';
}

//  영웅 키 → 보이는 이름. 없거나 모르는 키면 null(화면은 「고르는 중」으로 말한다).
function _heroName(k) {
  if (!k) return null;
  var d = GAME.HEROES && GAME.HEROES[k];
  return d ? d.name : null;
}

GAME.RtPrepScene.prototype._refresh = function () {
  var F = GAME.RtFlow;
  if (!F || !F.active) return;                  // Battle 전환 중이면 손대지 않는다
  if (!this._timerTxt || !this._timerTxt.scene) return;
  var C = GAME.CONFIG.COLORS;
  var s = Math.ceil(F.remainMs() / 1000);
  var isStrat = F.myRole === 'strategist';

  //  ── 가운데: 단계 + 남은 초 ───────────────────────────────────────────────
  //  ⚠ 단계 이름은 **한 낱말**이다. 무엇을 고르는 중인지는 아래 상태 줄이 말한다.
  //  ⚠ 연습(봇) 판은 영웅 단계가 없다(`beginLocal` 이 곧장 'shop'). 그래도 영웅은
  //    여기서 고른다 — 그러니 **아직 안 골랐으면 「영웅 고르기」**라고 말해야 한다.
  //    단계 이름과 할 일이 어긋나면 사람은 화면을 안 믿는다.
  var step = isStrat ? '배치 고르기'
    : ((F.phase === 'hero' || (F.local && !this._pickedHero)) ? '영웅 고르기' : '장비 사기');
  if (F.coop) step = '협동 준비';
  this._stepTxt.setText(step);
  this._timerTxt.setText(s + '초');
  //  ⚠ 자동으로 넘어가기 전에 **먼저 말한다**(2026-09-13 태현님 ②). 숫자만
  //    빨개지는 것으로는 부족하다 — 무엇이 일어날지를 글자가 말해야 한다.
  this._timerTxt.setColor(s <= 5 ? C.crit : C.accentAlt);

  var who = F.coop ? '파트너' : '상대';

  //  ── 오른쪽 가로대: 상대가 지금 무엇인가 ─────────────────────────────────
  var foeLine;
  if (F.local) {
    var lv = (GAME.RtBot && GAME.RtBot.LEVELS[F.botLevel]) || {};
    foeLine = '봇 · ' + (lv.name || F.botLevel || '보통');
  } else if (F.theirSetup) {
    foeLine = _tierLab(F.theirSetup.rtScore) + '준비 완료';
  } else {
    //  ⚠ 전략가에게도 **상대가 무슨 영웅을 고르는지**를 보여 준다 — 그게 배치를
    //    고르는 정보다("서로 어디 고르는지 보이게", 2026-09-11 태현님).
    var thH = _heroName(F.theirPick);
    foeLine = thH ? (thH + (F.theirPickReady ? ' 확정' : ' 고르는 중')) : '준비 중';
  }
  if (this._foeTxt && this._foeTxt.scene) this._foeTxt.setText(foeLine);

  //  ── 상태 줄 — 「내가 지금 할 일」을 먼저 말한다 ─────────────────────────
  //  ⚠ 예전 줄은 「나: 준비 중… · 상대: 준비 중…」 이었다. 둘 다 아무 행동도
  //    가리키지 않아서, 처음 들어온 사람은 무엇을 눌러야 하는지 알 수 없었다.
  var todo;
  if (F.mySetup) {
    todo = who + '를 기다리는 중';
  } else if (isStrat) {
    todo = this._pickedFormation
      ? ('고른 배치 ' + GAME.UI.ellipsize(this._pickedFormation.name || '(이름 없음)', 10))
      : '진형을 선택하세요';
  } else if (!this._pickedHero) {
    todo = '영웅을 고르세요';
  } else if (F.phase === 'hero') {
    todo = _heroName(this._pickedHero) + '  ·  출전하거나 장비를 고르세요';
  } else {
    todo = _heroName(this._pickedHero) + ' 선택 — 장비를 사고 준비를 누르세요';
  }
  var warn = (s > 5 || F.mySetup) ? ''
    : (F.phase === 'hero' ? '   곧 자동 확정됩니다' : '   곧 자동 확정됩니다');
  //  전장은 평소에 안 띄운다(룰렛이 보여 줄 몫). 「이 설정 그대로」 재대결과 협동만
  //  이미 아는 값이라 여기서 말한다 — 안 그러면 아무도 말해 주지 않는 상태가 된다.
  var mapLine = ((F.coop || F._sameMap) && this._mapName)
    ? ('   전장 ' + this._mapName + (F._sameMap ? ' (그대로)' : '')) : '';
  //  경고가 떠 있는 동안에는 상태 줄을 덮지 않는다(위 `_warn` 의 시한).
  if (!(this._warnUntil && Date.now() < this._warnUntil)) {
    this._fitOne(this._stateTxt, todo + mapLine + warn, this._stateW);
    this._stateTxt.setColor(s <= 5 && !F.mySetup ? C.warn : C.text);
  }

  if (F.mySetup && this._readyBtn && this._readyBtn.text) {
    this._readyBtn.text.setText(who + '를 기다리는 중');
  }
};

GAME.RtPrepScene.prototype.shutdown = function () {};
