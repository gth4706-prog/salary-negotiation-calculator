window.GAME = window.GAME || {};

// ═══════════════════════════════════════════════════════════════════════════
//  Egg War · UI HUD 확장 (v1) — ui-theme.js 의 **뒤**에 로드한다
//    <script src="js/ui-theme.js?v=0.13"></script>
//    <script src="js/ui-hud.js?v=0.13"></script>   ← 여기
//    <script src="js/modal.js?v=0.13"></script>
//
//  ui-theme.js 는 손대지 않는다. 여기서 GAME.UI 에 **추가만** 한다.
//  기존 label / button / panel / chip 시그니처는 그대로다.
//
//  ── 이 파일이 하는 일 ──────────────────────────────────────────────────
//   1) TIER  — 6단계 등급 색 사다리. 색=거친 등급, 숫자=세부 등급.
//   2) meter — 라운드 게이지(트랙/필/보조필/칸막이/오버레이 글자).
//              전투 HP·시간·보스 체력이 전부 이 하나를 쓴다.
//   3) battleHud — 전투 상단 HUD 한 덩어리. update(info) 만 매 프레임 부른다.
//   4) rankRow  — 랭킹 2줄 행 (420 폭에 5열을 욱여넣지 않는다).
//   5) verdictPlate / rewardRow / countUp / revealIn — 결과 화면 위계·연출.
//   6) floorBadge / bandMeter — 통곡의 탑 층수 표현.
//
//  ── 설계 근거(레퍼런스에서 **구조만** 가져왔다) ────────────────────────
//   · 탕탕특공대(Survivor.io): 화면 상단 중앙에 **큰 타이머 + 바로 밑 진행 바**.
//     플레이어가 조작하는 건 이동뿐이라 나머지 정보를 HUD가 전담한다.
//     장비 등급이 회색→초록→파랑→보라→노랑→빨강 6단계이고, 같은 색 안에서
//     숫자로 세부 등급을 나눈다(보라1/보라2, 노랑1~3, 빨강1~4).
//   · 운빨존많겜(Lucky Defense): 등급이 곧 유닛의 이름처럼 쓰인다("블루/레어를 팔아라").
//     화면은 버튼·수치로 압도하지 않는다. 유닛을 누르면 **필드 위에 사거리 링**을 그린다.
//   ⚠ 색값 자체는 어느 쪽에서도 베끼지 않았다. 아래 HEX 는 전부 ui-theme.js 의
//     기존 팔레트 토큰(good/accentAlt/crit/danger/textDim)이고, 부족한 파랑 한 칸만
//     같은 대비 기준(#101018 대비 8.9:1)으로 새로 만들었다.
//     회색→초록→파랑→보라→주황→빨강 사다리는 특정 게임 것이 아니라 장르 관용이다.
// ═══════════════════════════════════════════════════════════════════════════

(function () {
  var UI = GAME.UI = GAME.UI || {};
  var CFG = GAME.CONFIG;
  // ui-theme.js 와 같은 이유로 SMALL(작은 화면)을 본다 — 폰 가로도 포함된다.
  var P = CFG.SMALL !== undefined ? CFG.SMALL : CFG.PORTRAIT;

  // ui-theme.js 가 먼저 로드됐는지 확인 — 순서가 뒤집히면 조용히 이상해진다
  if (!UI.FS || !UI.COL) {
    if (window.console) console.error('[ui-hud] ui-theme.js 를 먼저 로드해야 합니다.');
    return;
  }
  var COL = UI.COL, TXT = UI.TXT, FS = UI.FS;

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function num(v, d) { return (typeof v === 'number' && isFinite(v)) ? v : (d || 0); }

  // 긴 문자열을 잘라 옆 칸을 침범하지 않게 한다.
  // setFixedSize 는 경계만 속이고 실제로 자르지 않는다 — 문자열에서 자르는 게 확실하다.
  UI.ellipsize = function (s, maxChars) {
    s = String(s === undefined || s === null ? '' : s);
    if (!maxChars || s.length <= maxChars) return s;
    return s.slice(0, Math.max(1, maxChars - 1)) + '…';
  };

  // ── 한국어 조사 (2026-08-05) ─────────────────────────────────────────────
  //  이름 뒤에 붙는 조사는 **앞 글자의 받침**이 정한다. 그걸 안 하면 화면에
  //  "화살비은(는)" 같은 글자가 그대로 뜬다 — 이 저장소에도 이미 한 군데 있었다
  //  (`js/scenes/build.js` 의 '은(는)'). 로딩 화면 공략이 스킬 이름을 문장에
  //  끼우기 시작하면서 이 문제가 화면 여러 곳으로 번지게 되어 헬퍼로 뺀다.
  //
  //  한글 음절은 0xAC00 + (초성×21 + 중성)×28 + 종성 이라, `(코드-0xAC00) % 28`
  //  이 0 이면 받침이 없다.
  //  ⚠ 'ㄹ' 받침(종성 8)은 예외다 — '으로'가 아니라 **'로'**('칼로', '술로').
  //  ⚠ 한글이 아닌 글자로 끝나면(영문·숫자) 받침을 알 수 없다. 받침 없음으로
  //    친다 — 이 게임의 이름은 전부 한글이라 실제로 걸릴 일이 없고, 걸려도
  //    '는/를/가/로' 쪽이 덜 어색하다.
  UI.josa = function (word, kind) {
    var s = String(word === undefined || word === null ? '' : word);
    var c = s.length ? s.charCodeAt(s.length - 1) : 0;
    var jong = (c >= 0xAC00 && c <= 0xD7A3) ? (c - 0xAC00) % 28 : 0;
    var has = jong > 0;
    if (kind === 'eul') return has ? '을' : '를';
    if (kind === 'i')   return has ? '이' : '가';
    if (kind === 'gwa') return has ? '과' : '와';
    if (kind === 'ro')  return (!has || jong === 8) ? '로' : '으로';
    if (kind === 'ya')  return has ? '아' : '야';   // 호격 — '태현아' / '베론아'... '누리야'
    return has ? '은' : '는';
  };

  //  '{n}' 에 이름을 넣고 '{은}{를}{가}{로}{야}' 를 그 이름에 맞는 조사로 바꾼다.
  UI.fillName = function (tpl, name) {
    return String(tpl)
      .replace(/\{n\}/g, name)
      .replace(/\{은\}/g, UI.josa(name, 'eun'))
      .replace(/\{를\}/g, UI.josa(name, 'eul'))
      .replace(/\{가\}/g, UI.josa(name, 'i'))
      .replace(/\{로\}/g, UI.josa(name, 'ro'))
      .replace(/\{야\}/g, UI.josa(name, 'ya'));
  };

  // ───────────────────────────────────────────────────────────────────────
  //  1. 등급 사다리
  //     이 게임엔 뽑기가 없다. 그래서 등급은 **난이도**에 붙인다
  //     (탑 층수 / 격파 반복으로 오르는 escalation / 유닛 비용).
  //     원리만 가져온다: "색으로 즉시 읽히고, 숫자로 세부를 읽는다."
  // ───────────────────────────────────────────────────────────────────────
  var TIER = UI.TIER = [
    { i: 0, name: '입문', hex: 0xa8a8c2, css: '#a8a8c2', panel: 0x24242f },  //  8.15:1
    { i: 1, name: '기본', hex: 0x4ade80, css: '#4ade80', panel: 0x182c22 },  // 10.86:1
    { i: 2, name: '숙련', hex: 0x6bb8ff, css: '#6bb8ff', panel: 0x152535 },  //  8.95:1
    { i: 3, name: '정예', hex: 0xb3a8ff, css: '#b3a8ff', panel: 0x241f38 },  //  8.98:1
    { i: 4, name: '전설', hex: 0xffd166, css: '#ffd166', panel: 0x33281a },  // 13.13:1
    { i: 5, name: '초월', hex: 0xff7b7b, css: '#ff7b7b', panel: 0x351d1d }   //  7.55:1
  ];
  UI.tier = function (i) { return TIER[clamp(Math.round(num(i, 0)), 0, TIER.length - 1)]; };

  // 구간 배열에서 등급을 찾는다. bands = [경계값…] (오름차순)
  function band(v, bands) {
    var i = 0;
    for (; i < bands.length; i++) if (v < bands[i]) return i;
    return bands.length;
  }

  // 통곡의 탑 — **세계 경계**(시즌2 「다섯 세계」, 2026-09-03 S-A).
  //   0: 1~30 초원 · 1: 31~60 안개늪 · 2: 61~100 잿더미 · 3: 101~150 균열 · 4: 151+ 폭풍 하늘
  //   보스 층은 한 단 위 색(최대 5). `UI.biomeFor`(바닥)·`floorBadge`(배지)·결과 화면이
  //   전부 이 함수를 지나므로 **경계는 여기 한 곳**이다. 옛 [4,10,20,30,40] 은 폐기 —
  //   플랜 §1 S-W: "UI.tierForFloor 경계 = 세계 경계". 이름(입문…초월)은 TIER 표 그대로다
  //   (escalation·cost 도 같은 표를 쓴다). 세계 이름은 `UI.WORLD_BOUNDS` 로 따로 읽는다.
  UI.WORLD_BOUNDS = [31, 61, 101, 151];
  UI.WORLD_NAMES = ['초원', '안개늪', '잿더미', '균열', '폭풍 하늘'];
  UI.worldIndexForFloor = function (floor) {
    return band(Math.max(1, num(floor, 1)), UI.WORLD_BOUNDS);   // 0..4
  };
  UI.tierForFloor = function (floor, isBoss) {
    var t = UI.worldIndexForFloor(floor);        // 0..4
    if (isBoss) t = Math.min(TIER.length - 1, t + 1);
    return UI.tier(t);
  };
  // 반복 격파로 오르는 난이도(0~12단계)
  UI.tierForEscalation = function (n) {
    return UI.tier(band(Math.max(0, num(n, 0)), [1, 3, 5, 8, 11]));
  };
  // 유닛·영웅 비용 (예산 120~260 범위에서 의미가 갈린다)
  UI.tierForCost = function (cost) {
    return UI.tier(band(Math.max(0, num(cost, 0)), [12, 20, 30, 45, 70]));
  };

  // ───────────────────────────────────────────────────────────────────────
  //  2. meter — 이 파일의 심장. 전투 HUD 게이지가 전부 이걸 쓴다.
  //
  //     opts: color, color2(보조/보호막), track, seg(칸 수), radius,
  //           danger(이 비율 이하에서 색이 바뀐다), dangerColor,
  //           label(오버레이 글자 옵션 {size,color,align:'center'|'left'|'right'})
  //     반환: { set(frac, frac2), setText, setColor, setPosition, destroy, gfx, text }
  //
  //     매 프레임 set() 을 불러도 값이 실제로 바뀐 프레임에만 다시 그린다.
  // ───────────────────────────────────────────────────────────────────────
  UI.meter = function (scene, x, y, w, h, opts) {
    opts = opts || {};
    var gfx = scene.add.graphics();
    var st = {
      x: num(x), y: num(y), w: Math.max(2, num(w, 2)), h: Math.max(2, num(h, 2)),
      frac: clamp(num(opts.frac, 1), 0, 1),
      frac2: 0,
      color: opts.color === undefined ? COL.hpGood : opts.color,
      color2: opts.color2 === undefined ? 0x7ec8f0 : opts.color2,
      // 트랙을 순검정으로 박아두면 크림 패널에 구멍이 뚫린 것처럼 보인다(라이트 테마).
      // COL.meterTrack 을 테마가 채우고, 없으면 예전 값 그대로.
      track: opts.track === undefined
        ? (COL.meterTrack === undefined ? 0x0b0b12 : COL.meterTrack) : opts.track,
      line: opts.line === undefined ? COL.border : opts.line,
      seg: Math.max(0, num(opts.seg, 0)),
      danger: clamp(num(opts.danger, -1), -1, 1),
      dangerColor: opts.dangerColor === undefined ? COL.hpBad : opts.dangerColor,
      gloss: opts.gloss !== false
    };
    var radius = opts.radius === undefined ? Math.min(st.h / 2, 8) : num(opts.radius, 4);
    var last = { frac: -1, frac2: -1, color: -1 };

    var text = null;
    if (opts.label) {
      var lp = opts.label;
      var px = UI.size(lp.size, FS.micro);
      text = scene.add.text(0, 0, '', {
        fontFamily: CFG.FONT, fontSize: px + 'px', color: lp.color || TXT.text
      });
      if (text.setResolution && UI.TEXT_RES > 1) text.setResolution(UI.TEXT_RES);
      if (text.setLineSpacing) text.setLineSpacing(0);
      // 게이지 위 글자는 채워진 색 위에 얹히므로 외곽선이 없으면 안 읽힌다.
      // 단, 테두리를 테마값으로 고정하면 밝은 글자에 밝은 테두리가 붙어 사라진다
      // (보스 바의 '보스 처치' 가 크림 테두리에 먹혀 실제로 안 보였다) → 글자색에서 정한다.
      if (lp.outline !== false) {
        text.setStroke(UI.outlineFor(lp.color || TXT.text), 3);
        text.setShadow(0, 1, UI.IS_LIGHT ? 'rgba(50,36,16,0.55)' : 'rgba(0,0,0,0.8)', 2, false, true);
      }
      st.align = lp.align || 'center';
      placeText();
    }

    function placeText() {
      if (!text) return;
      if (st.align === 'left') text.setOrigin(0, 0.5).setPosition(st.x + 8, st.y + st.h / 2);
      else if (st.align === 'right') text.setOrigin(1, 0.5).setPosition(st.x + st.w - 8, st.y + st.h / 2);
      else text.setOrigin(0.5).setPosition(st.x + st.w / 2, st.y + st.h / 2);
    }

    function draw() {
      var col = (st.danger >= 0 && st.frac <= st.danger) ? st.dangerColor : st.color;
      gfx.clear();

      // 트랙
      gfx.fillStyle(st.track, 1);
      gfx.fillRoundedRect(st.x, st.y, st.w, st.h, radius);

      // 필 — 라운드 반경이 폭의 절반을 넘으면 Phaser 가 이상하게 그린다. 여기서 가둔다.
      if (st.frac > 0) {
        var fw = Math.max(st.h * 0.6, st.w * st.frac);
        if (fw > st.w) fw = st.w;
        var fr = Math.min(radius, fw / 2, st.h / 2);
        gfx.fillStyle(col, 1);
        gfx.fillRoundedRect(st.x, st.y, fw, st.h, fr);
        if (st.gloss && st.h >= 8) {
          gfx.fillStyle(0xffffff, 0.16);
          gfx.fillRoundedRect(st.x + 1, st.y + 1, Math.max(2, fw - 2),
            Math.max(3, st.h * 0.40), { tl: fr, tr: fr, bl: 0, br: 0 });
        }
      }

      // 보조 필(보호막) — 본 필의 오른쪽 끝에서 이어 붙는다
      if (st.frac2 > 0) {
        var sx = st.x + st.w * clamp(st.frac, 0, 1);
        var sw = Math.min(st.w - (sx - st.x), st.w * st.frac2);
        if (sw > 1) {
          var sr = Math.min(radius, sw / 2, st.h / 2);
          gfx.fillStyle(st.color2, 0.95);
          gfx.fillRoundedRect(sx, st.y, sw, st.h, sr);
        }
      }

      // 칸막이 — "몇 칸 남았나"가 한눈에 읽힌다.
      // 트랙색을 따라가야 라이트 테마에서 검은 빗금이 튀지 않는다.
      if (st.seg > 1 && st.h >= 8) {
        gfx.fillStyle(st.track, 0.85);
        for (var i = 1; i < st.seg; i++) {
          gfx.fillRect(st.x + (st.w / st.seg) * i - 1, st.y + 1, 2, st.h - 2);
        }
      }

      gfx.lineStyle(1, st.line, 0.9);
      gfx.strokeRoundedRect(st.x + 0.5, st.y + 0.5, st.w - 1, st.h - 1, radius);
    }

    draw();

    var api = {
      gfx: gfx, text: text,
      set: function (frac, frac2) {
        var f = clamp(num(frac, 0), 0, 1);
        var f2 = clamp(num(frac2, 0), 0, 1);
        // 0(비었다)·1(가득)은 상태 변화라 엡실론으로 뭉개면 안 된다.
        // 체력이 0.06% 남았다가 죽으면 변화량이 0.0015 미만이라 다시 그리지 않았고,
        // 필 최소 폭(높이의 60%) 때문에 **죽은 뒤에도 게이지 조각이 남아 있었다**
        // (보스 처치 후 보스 바에 빨간 조각이 계속 보였다 — 실측).
        var edge = (f === 0 && last.frac !== 0) || (f === 1 && last.frac !== 1)
                || (f2 === 0 && last.frac2 !== 0) || (f2 === 1 && last.frac2 !== 1);
        if (!edge && Math.abs(f - last.frac) < 0.0015 && Math.abs(f2 - last.frac2) < 0.0015
            && st.color === last.color) return api;
        st.frac = f; st.frac2 = f2;
        last.frac = f; last.frac2 = f2; last.color = st.color;
        draw();
        return api;
      },
      setColor: function (c) { if (c !== undefined) { st.color = c; last.color = -1; draw(); } return api; },
      setText: function (s) { if (text) text.setText(s === undefined ? '' : String(s)); return api; },
      setTextColor: function (c) { if (text && c) text.setColor(c); return api; },
      setPosition: function (nx, ny) {
        st.x = num(nx, st.x); st.y = num(ny, st.y);
        placeText(); last.frac = -1; draw(); return api;
      },
      setDepth: function (d) { gfx.setDepth(d); if (text) text.setDepth(d + 1); return api; },
      bounds: function () { return { x: st.x, y: st.y, w: st.w, h: st.h, bottom: st.y + st.h }; },
      destroy: function () { if (gfx) gfx.destroy(); if (text) text.destroy(); }
    };
    return api;
  };

  // ───────────────────────────────────────────────────────────────────────
  //  3. battleHud — 전투 상단 HUD 한 덩어리
  //
  //     레퍼런스 구조 차용:
  //       · 타이머를 가장 큰 숫자로 중앙에 두고 **바로 밑에 진행 바**를 깐다.
  //       · 체력은 글자가 아니라 **칸막이 있는 두꺼운 게이지**로 읽는다.
  //       · 보스는 별도 바를 갖는다(무엇을 죽여야 하는지가 목표가 된다).
  //       · 나머지는 억제한다 — 전장을 가리면 회피 게임이 성립하지 않는다.
  //
  //     opts: { top, boss(boolean — 높이가 달라진다), tierLabel, tierIndex }
  //     반환: { update(info), height, bottom, destroy }
  //     info: { hpFrac, shieldFrac, hpText, heroName, shieldText,
  //             timeFrac, timeText, timeLow, enemyText,
  //             bossFrac, bossText, bossName }
  // ───────────────────────────────────────────────────────────────────────
  // 보스 바 색 — 라이트 테마에서 밝은 빨강(#ef4444)에 밝은 분홍 글자(#ffe0e0)를 올려
  // 두 값이 붙어 있었다(대비 2.0:1). 아래 헬퍼가 테마에 맞는 짝을 돌려준다.
  function bossPalette() {
    if (!UI.IS_LIGHT) return { fill: 0xef4444, line: 0xff7b7b, css: '#ffe0e0' };
    // 크림 패널 위 — 딸기 진영과 같은 계열의 깊은 붉은색 + 크림 글자(5.9:1)
    return { fill: 0xB01F35, line: 0x7A1224, css: '#FFF0E4' };
  }

  UI.battleHud = function (scene, opts) {
    opts = opts || {};
    var W = CFG.WIDTH;
    var BOSS = bossPalette();
    var hud = GAME.Layout.hud();
    var pad = hud.pad;
    var top = opts.top === undefined ? hud.top : num(opts.top, hud.top);
    var boss = !!opts.boss;
    var objs = [];
    function keep(o) { objs.push(o); return o; }

    var px = pad, pw = W - pad * 2;
    var ix = px + (P ? 14 : 24);            // 내용 왼쪽
    var iw = pw - (P ? 28 : 48);            // 내용 폭
    var ir = px + pw - (P ? 14 : 24);       // 내용 오른쪽

    // 폰 가로(820×390)는 **쌓을 자리가 없다** → 화면 위 모서리에 얹는 얇은 띠.
    // 높이는 아래에서 만든 부품의 **실측 바닥**으로 다시 잡는다(고정값 금지).
    var PHONE = !!CFG.PHONE;
    var H = PHONE ? 58 : (P ? (boss ? 158 : 128) : 112);
    var railApi = null;

    // ── 패널 ──
    // 폰 가로는 전면 패널을 깔지 않는다 — 전장이 이 띠 **아래**에서 시작하므로
    // 뒤가 이미 비어 있고, 큰 판을 하나 더 깔면 좁은 화면이 더 답답해진다.
    if (!PHONE) keep(UI.panel(scene, px, top, pw, H, { level: 1, radius: UI.R.lg }));

    var tier = UI.tier(opts.tierIndex === undefined ? 0 : opts.tierIndex);

    var timer, timeBar, heroName, shieldTag, hpBar, enemyTxt, bossBar, chip;

    if (PHONE) {
      // ══ 폰 가로 820×390 — **대진 가로대**(v4 재설계 D, 2026-12-05) ════════════
      //
      //  왜 다시 짰나 (실측이 근거다 — tools/d-shot.js):
      //    예전 띠는 높이 **58px** 를 먹었다(화면의 15%). 그런데 이 게임은 회피
      //    게임이고, 전장은 `Iso.setMode('full', hud.bottom+4)` 로 **띠 바로 아래**
      //    에서 시작한다 — 즉 **띠 1px = 전장 1px** 이다. 게다가 전장 높이는
      //    `TILT = (H - SCREEN_TOP - BOTTOM_GAP) / ARENA.h` 로 들어가므로, 띠를
      //    줄이면 아레나가 **길어질 뿐 아니라 덜 눌린다**(원이 덜 찌그러진다).
      //    58px 의 내용물은 ① 크림 패널 한 장 ② 「난이도 0단계 · …」로 잘려
      //    아무것도 안 말하는 칩 ③ 체력바 ④ 시계 ⑤ 시간바 ⑥ 남은 적 — 즉
      //    **패널과 칩이 전장 13px 을 먹고 아무 말도 안 하고 있었다.**
      //
      //  새 모양: 화면을 가로지르는 **뼈 가로대 하나**.
      //    [ 내 체력 슬래브 ]      ◇ 남은 시간 ◇      [ 남은 적 / 목표 ]
      //    ───────────── 시간이 닳는 선(전폭 3px) ─────────────────────
      //  왼쪽 = 나, 오른쪽 = 상대. 가운데가 시계. **비대칭 1:1 이 띠 모양 자체로
      //  읽힌다** — 이 게임이 무엇인지를 전투 화면이 매 프레임 말한다.
      //
      //  ⚠ 패널을 안 깐다 — 가로대가 곧 판이다.
      //  ⚠ 글자 크기는 micro(15)가 아니라 caption(16) 이상만 쓴다. 폰 가로 최악
      //    배율은 아이폰 SE 의 0.813 이라 micro 는 화면 12.2px 로 하한을 깬다.
      //  ⚠ **목표(중립 보스·황금알)가 있으면 한 줄이 더 필요하다.** 오른쪽에 ①골드
      //    배지(28px) ②남은 적 ③목표 바 셋이 들어오는데, 셋을 36 안에 욱여넣으면
      //    골드 배지가 목표 바를 덮는다(실측 스크린샷에서 실제로 덮였다).
      //    그래도 예전 58 보다 낮다: 목표 없는 판 **40** · 있는 판 **52**.
      var RPAD = 6, RH = boss ? 48 : 36;
      railApi = UI.rail(scene, RPAD, top, W - RPAD * 2, RH, {
        notch: true, notchW: 172, notchGrow: 0, alpha: 0.96
      });
      keep(railApi.gfx);
      var nx0 = railApi.notch.x, nx1 = railApi.notch.x + railApi.notch.w;
      var railMid = top + RH / 2;
      //  ⚠ 가로대 양끝은 **깎여 있다** — 그 안에 글자를 두면 잘린 것처럼 보인다
      //    (첫 판에서 「남은 적 1기」가 오른쪽 끝 삼각에 물렸다). 깎인 길이만큼 물러난다.
      var RCAP = Math.max(6, Math.min(RH * 0.9, (W - RPAD * 2) * 0.05));
      var INK = TXT.text;

      // ── 왼쪽: 내 체력 슬래브 ───────────────────────────────────────────
      //  얇은 바 + 패널이 아니라 **두꺼운 한 칸**이다. 이름은 칸 **안에** 새긴다 —
      //  줄을 하나 더 쓰면 그만큼 전장이 줄어든다(이 화면의 유일한 예산).
      //  이름은 **가로대 위(양피지)** 에 둔다 — 체력 칸 **안**에 넣으면 체력이 닳았을 때
      //  잉크 글자가 어두운 트랙(테마 A 0x3B3020) 위에 남아 대비가 1.1:1 로 무너진다.
      //  ⚠ 평소에는 **영웅 이름**이다. 「난이도 0단계 · 입문」은 1:1 에서 아무것도
      //    안 말한다(실측 스크린샷에서 「난이도 0단계 · …」로 잘려 있었다).
      //    다만 층 조건(⚠)·목표(🎯)가 붙은 라벨은 **싸우는 중에 알아야 하는 것**이라
      //    그때는 그쪽을 띄운다 — 정보를 조용히 버리지 않는다.
      //  ⚠ 정규식에 이모지를 쓰지 않는다 — 대리쌍이라 문자 클래스가 쪼개진다.
      //    「층」은 싸우는 중에도 알아야 하는 값이라 탑 라벨도 띄운다.
      var _tl = opts.tierLabel ? String(opts.tierLabel) : '';
      var ruleLbl = (_tl.indexOf('⚠') >= 0 || _tl.indexOf('🎯') >= 0 || _tl.indexOf('탑 ') === 0)
        ? _tl : '';
      var lx0 = RPAD + RCAP * 0.55 + 6;
      heroName = keep(UI.text(scene, lx0, railMid, '', {
        size: 'caption', color: INK, origin: 0, originY: 0.5, lineSpacing: 0
      }));
      heroName.__ruleLabel = ruleLbl;
      //  칸은 **이름 폭을 실측해서** 그 뒤에서 시작한다(고정 오프셋 금지 — 이름 길이가
      //  영웅마다 다르고 조건 라벨이 붙으면 통째로 달라진다).
      heroName.setText(ruleLbl ? UI.ellipsize(ruleLbl, 14) : '광전사');
      var hbx = lx0 + Math.ceil(heroName.width) + 10;
      heroName.setText('');
      var hbw = Math.max(96, nx0 - 14 - hbx), hbh = boss ? 28 : 24;
      hpBar = UI.meter(scene, hbx, railMid - hbh / 2, hbw, hbh, {
        color: COL.hpGood, seg: 4, danger: 0.3, radius: 5,
        label: { size: 'caption', align: 'center' }
      });
      objs.push(hpBar);
      //  보호막은 글자를 따로 쓰지 않는다 — 체력 칸 라벨에 이어 붙인다.
      //  (예전에는 칸 오른쪽 위에 따로 떠 있었고, 그 한 줄 때문에 띠가 두꺼웠다)
      shieldTag = null;

      // ── 가운데: 남은 시간 ──────────────────────────────────────────────
      //  `head`(26) 는 자동으로 간판체 + 잉크 외곽선이 붙는 크기다(ui-theme `isHeadPx`).
      //  예전 34px 보다 작지만 돌칸 안에 앉아 오히려 더 또렷하다.
      timer = keep(UI.text(scene, railApi.notch.cx, railMid, '', {
        size: 'head', color: INK, origin: 0.5, outline: true, lineSpacing: 0
      }));

      // ── 오른쪽: 남은 적(+ 목표 체력) ───────────────────────────────────
      //  ⚠ 골드 배지(28px)가 이 줄 왼쪽에 붙는다(battle.js `goldSlot`) — 목표 바를
      //    그 줄에 같이 두면 배지가 바를 덮는다. 그래서 목표는 **아랫줄**이고,
      //    아랫줄이 필요한 판에서만 가로대가 48 이 된다.
      var rrx = W - RPAD - RCAP * 0.8 - 6;
      var rzx = nx1 + 14;
      if (boss) {
        var r1y = top + 15;                            // 윗줄 중심(골드 배지 28px 가 들어간다)
        enemyTxt = keep(UI.text(scene, rrx, r1y, '', {
          size: 'caption', color: TXT.textMid, origin: 1, originY: 0.5, outline: true, lineSpacing: 0
        }));
        var bbw = Math.max(120, rrx - rzx), bby = top + 29;
        bossBar = UI.meter(scene, rzx, bby, bbw, 16, {
          color: BOSS.fill, seg: 5, danger: -1, line: BOSS.line, radius: 4,
          label: { size: 'caption', align: 'left', color: BOSS.css }
        });
        objs.push(bossBar);
        bossBar.hpText = keep(UI.text(scene, rrx - 6, bby + 8, '', {
          size: 'caption', color: BOSS.css, origin: 1, originY: 0.5, outline: true, lineSpacing: 0
        }));
      } else {
        enemyTxt = keep(UI.text(scene, rrx, railMid, '', {
          size: 'subhead', color: TXT.textMid, origin: 1, originY: 0.5, outline: true, lineSpacing: 0
        }));
      }

      // ── 가로대 아래: 시간이 닳는 선 (전폭) ─────────────────────────────
      //  게이지를 따로 두지 않고 **띠의 밑줄**이 시간이다. 화면 전폭이라 곁눈으로도
      //  읽히고, 높이는 3px 뿐이다.
      var tlY = top + RH + 1;
      timeBar = UI.meter(scene, RPAD, tlY, W - RPAD * 2, 3, {
        color: COL.controller, danger: 0.17, dangerColor: 0xf0a86a,
        radius: 1.5, gloss: false, line: COL.border
      });
      objs.push(timeBar);

      H = (tlY + 3) - top;

    } else if (P) {
      // ── 세로 420 ──
      if (opts.tierLabel) {
        chip = UI.chip(scene, ix, top + 10, UI.ellipsize(opts.tierLabel, 10), {
          size: 'micro', color: tier.css, fill: tier.panel, line: tier.hex
        });
        keep(chip.gfx); keep(chip.text);
      }
      timer = keep(UI.text(scene, W / 2, top + 4, '', {
        size: 'numLg', color: TXT.text, origin: 0.5, originY: 0, outline: true
      }));
      enemyTxt = keep(UI.text(scene, ir, top + 14, '', {
        size: 'caption', color: TXT.textMid, origin: 1, originY: 0
      }));
      timeBar = UI.meter(scene, ix, top + 50, iw, 6, {
        color: COL.controller, danger: 0.17,
        dangerColor: 0xf0a86a, radius: 3, gloss: false
      });
      objs.push(timeBar);
      heroName = keep(UI.text(scene, ix, top + 66, '', {
        size: 'subhead', color: TXT.accent, origin: 0, originY: 0
      }));
      shieldTag = keep(UI.text(scene, ir, top + 70, '', {
        size: 'caption', color: UI.IS_LIGHT ? TXT.accent : '#7ec8f0', origin: 1, originY: 0
      }));
      hpBar = UI.meter(scene, ix, top + 96, iw, 20, {
        color: COL.hpGood, seg: 4, danger: 0.3,
        label: { size: 'micro', align: 'center' }
      });
      objs.push(hpBar);
      if (boss) {
        bossBar = UI.meter(scene, ix, top + 124, iw, 22, {
          color: BOSS.fill, seg: 5, danger: -1, line: BOSS.line,
          label: { size: 'micro', align: 'left', color: BOSS.css }
        });
        objs.push(bossBar);
        bossBar.hpText = keep(UI.text(scene, ir - 8, top + 135, '', {
          size: 'micro', color: BOSS.css, origin: 1, originY: 0.5, outline: true
        }));
      }
    } else {
      // ── 가로 1340 — 같은 부품을 가로로 편다 ──
      var half = Math.floor((iw - 40) / 2);
      if (opts.tierLabel) {
        chip = UI.chip(scene, ix, top + 12, UI.ellipsize(opts.tierLabel, 16), {
          size: 'micro', color: tier.css, fill: tier.panel, line: tier.hex
        });
        keep(chip.gfx); keep(chip.text);
      }
      timer = keep(UI.text(scene, W / 2, top + 6, '', {
        size: 'numLg', color: TXT.text, origin: 0.5, originY: 0, outline: true
      }));
      enemyTxt = keep(UI.text(scene, ir, top + 16, '', {
        size: 'caption', color: TXT.textMid, origin: 1, originY: 0
      }));
      timeBar = UI.meter(scene, W / 2 - 260, top + 52, 520, 6, {
        color: COL.controller, danger: 0.17,
        dangerColor: 0xf0a86a, radius: 3, gloss: false
      });
      objs.push(timeBar);
      heroName = keep(UI.text(scene, ix, top + 48, '', {
        size: 'subhead', color: TXT.accent, origin: 0, originY: 0
      }));
      shieldTag = keep(UI.text(scene, ix + half, top + 50, '', {
        size: 'caption', color: UI.IS_LIGHT ? TXT.accent : '#7ec8f0', origin: 1, originY: 0
      }));
      hpBar = UI.meter(scene, ix, top + 78, half, 20, {
        color: COL.hpGood, seg: 4, danger: 0.3,
        label: { size: 'micro', align: 'center' }
      });
      objs.push(hpBar);
      if (boss) {
        bossBar = UI.meter(scene, ix + half + 40, top + 78, half, 20, {
          color: BOSS.fill, seg: 5, danger: -1, line: BOSS.line,
          label: { size: 'micro', align: 'left', color: BOSS.css }
        });
        objs.push(bossBar);
        bossBar.hpText = keep(UI.text(scene, ix + half * 2 + 32, top + 88, '', {
          size: 'micro', color: BOSS.css, origin: 1, originY: 0.5, outline: true
        }));
      }
    }

    var api = {
      height: H,
      top: top,
      bottom: top + H,
      //  ⚠ 보스 바가 실제로 만들어졌는가 — 전투 씬이 **몸에 붙은 보스 체력바를 지울지**
      //    이걸 보고 정한다(2026-09-09 태현님 ③). 이 HUD 를 안 쓰는 씬(수성의 탑)은
      //    이 값이 없으므로 예전처럼 몸에 바를 그린다 — 정보가 사라지지 않는다.
      bossBar: bossBar || null,
      update: function (info) {
        info = info || {};
        timer.setText(info.timeText === undefined ? '' : String(info.timeText));
        timer.setColor(info.timeLow ? TXT.warn : TXT.text);
        timeBar.set(num(info.timeFrac, 0));

        // 영웅 이름 줄은 프로필마다 다르다 → 있을 때만 쓴다.
        //  ⚠ 폰 가로는 체력 칸 **안에** 새긴다. 층 조건·목표가 붙은 라벨이 있으면
        //    그쪽이 이긴다(싸우는 중에 알아야 하는 것). 칸 폭이 정해져 있으니 자른다.
        if (heroName) {
          var hn = heroName.__ruleLabel
            ? UI.ellipsize(heroName.__ruleLabel, PHONE ? 14 : 24)
            : (info.heroName === undefined ? '' : String(info.heroName));
          heroName.setText(hn);
        }
        //  보호막: 따로 쓸 줄이 있으면 거기에, 없으면(폰 가로) 체력 글자에 이어 붙인다.
        var shTxt = info.shieldText === undefined ? '' : String(info.shieldText);
        if (shieldTag) shieldTag.setText(shTxt);

        hpBar.set(num(info.hpFrac, 0), num(info.shieldFrac, 0));
        var hpTxt = info.hpText === undefined ? '' : String(info.hpText);
        hpBar.setText(hpTxt + (!shieldTag && shTxt ? '  ' + shTxt : ''));

        enemyTxt.setText(info.enemyText === undefined ? '' : String(info.enemyText));

        if (bossBar) {
          bossBar.set(num(info.bossFrac, 0));
          bossBar.setText(UI.ellipsize(info.bossName || '', PHONE ? 8 : (P ? 12 : 20)));
          if (bossBar.hpText) bossBar.hpText.setText(info.bossText || '');
        }
        return api;
      },
      // ── 골드 배지가 붙을 자리 ────────────────────────────────────────────
      //  사용자 요청(2026-08-04): "골드는 남은 적 옆, 상단으로 올려주고".
      //  예전엔 배지를 HUD 띠 **아래**(= 전장 위)에 뒀는데, 폰 가로는 전장이 이 띠
      //  바로 아래에서 시작한다 → 배지가 전장 오른쪽 위를 통째로 가렸다.
      //  ⚠ 폭을 **실측해서** 돌려준다. '남은 적 3기'와 '남은 적 15기'는 폭이 다르고
      //    적이 줄어들면 매 층 달라진다 — 고정값을 박으면 한쪽이 조용히 겹친다.
      //  ⚠ 부르는 쪽(battle.js)이 **매 프레임 값을 다시 읽어** 배지를 따라 옮긴다.
      //  ⚠⚠ **실측 bounds 로 돌려준다.** 예전 식은 `y + height/2` 였는데, 그건
      //    origin 이 (1,0) 일 때만 중심이다. v4 에서 가로대 가운데 정렬(origin 1,0.5)로
      //    바뀌자 배지가 반 칸 아래로 내려가 목표 바를 덮었다(실측). 정렬 규약을
      //    식에 숨겨 두면 그 식이 거짓말을 한다 — 좌표는 물어서 쓴다.
      goldSlot: function () {
        if (!enemyTxt || !enemyTxt.scene) return null;
        var b = enemyTxt.getBounds();
        return { right: Math.round(b.left - 10), cy: Math.round(b.centerY) };
      },
      destroy: function () {
        for (var i = 0; i < objs.length; i++) if (objs[i] && objs[i].destroy) objs[i].destroy();
        objs = [];
      }
    };
    return api;
  };

  // ───────────────────────────────────────────────────────────────────────
  //  4. rankRow — 랭킹 2줄 행
  //     세로 420 에 [순위·닉네임·탑·격파·점수] 5열은 물리적으로 안 들어간다.
  //     "1줄에 정체(순위+닉네임+점수), 2줄에 부연(탑·격파)" 로 나눈다.
  //     행 높이는 UI.TAP(52) 이상 — 손가락으로 누를 수 있는 크기.
  // ───────────────────────────────────────────────────────────────────────
  UI.RANK_ROW_H = P ? 64 : 62;

  UI.rankRow = function (scene, x, y, w, d, opts) {
    opts = opts || {};
    d = d || {};
    var h = num(opts.height, UI.RANK_ROW_H);
    var mine = !!d.mine;
    var rank = num(d.rank, 0);
    var objs = [];
    function keep(o) { objs.push(o); return o; }

    // 1~3위는 등급 색으로 띠를 준다 — 색만으로 상위권이 읽힌다
    var stripe = rank === 1 ? 0xffd166 : rank === 2 ? 0xc6c6d8 : rank === 3 ? 0xf0a86a : null;
    if (mine) stripe = COL.controller;

    keep(UI.panel(scene, x, y, w, h, {
      level: mine ? 3 : 2,
      fill: mine ? COL.panelTeal : COL.surfaceAlt,
      line: mine ? COL.controller : COL.border,
      lineWidth: mine ? 2 : 1,
      radius: UI.R.md,
      shadow: false,
      accent: stripe === null ? undefined : stripe
    }));

    var padL = 12, rankW = P ? 40 : 48;
    var lx = x + padL + rankW;
    var rx = x + w - padL;
    var y1 = y + h * 0.32, y2 = y + h * 0.72;

    var medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : String(rank || '-');
    keep(UI.text(scene, x + padL + rankW / 2, y + h / 2, medal, {
      size: rank <= 3 ? 'subhead' : 'body',
      color: rank <= 3 ? TXT.text : TXT.textDim, origin: 0.5
    }));

    // 점수를 먼저 만들어 실제 폭을 재고, 닉네임은 **그 왼쪽 끝까지만** 쓴다.
    // (CLAUDE.md: 오른쪽 정렬 열은 x 에서 왼쪽으로 뻗는다 — 옆 칸을 피하려면 열폭만큼 물러난다)
    // d.valueText / d.unitText / d.metaText 를 주면 그 문자열을 그대로 쓴다.
    // (분류별 랭킹은 '점'이 아니라 '층'·트로피를 세운다. 안 주면 지금까지와 동일하다.)
    var valStr = d.valueText !== undefined ? String(d.valueText)
               : (num(d.score, 0)).toLocaleString('ko-KR');
    var unitStr = d.unitText !== undefined ? String(d.unitText) : '점';
    // 단위를 따로 안 쓰면 숫자를 세로 가운데로 — 위쪽에 치우쳐 두면 아래가 비어 보인다.
    var scoreTxt = keep(UI.text(scene, rx, unitStr ? y1 : y + h / 2, valStr, {
      size: 'num', color: TXT.crit, origin: 1, originY: 0.5
    }));
    if (unitStr) keep(UI.text(scene, rx, y2, unitStr, {
      size: 'micro', color: TXT.textFaint, origin: 1, originY: 0.5
    }));

    var nameMax = Math.max(40, (rx - Math.ceil(scoreTxt.width) - 14) - lx);
    var nameTxt = keep(UI.text(scene, lx, y1, String(d.id === undefined ? '?' : d.id), {
      size: 'subhead', color: mine ? TXT.accent : TXT.text, origin: 0, originY: 0.5
    }));
    if (nameTxt.width > nameMax) {
      // 실제 폭으로 자른다 — 글자수 기준으로만 자르면 한글/영문 폭 차이로 또 삐져나온다
      var s = String(d.id), cut = s.length;
      while (cut > 1 && nameTxt.width > nameMax) { cut--; nameTxt.setText(s.slice(0, cut) + '…'); }
    }
    nameTxt.setFixedSize(Math.max(40, nameMax), 0);   // 감사 도구용 경계 고정

    var metaStr, metaCol;
    if (d.metaText !== undefined) {
      metaStr = String(d.metaText); metaCol = TXT.warn;
    } else {
      var meta = [];
      if (d.tower) meta.push('탑 ' + d.tower + '층');
      meta.push('격파 ' + num(d.rounds, 0) + '회');
      metaStr = meta.join('  ·  '); metaCol = d.tower ? TXT.warn : TXT.textFaint;
    }
    var metaTxt = keep(UI.text(scene, lx, y2, metaStr, {
      size: 'micro', color: metaCol, origin: 0, originY: 0.5
    }));
    // 부연도 닉네임과 같은 폭 안에서 실측으로 자른다 — 영웅+장비는 쉽게 길어진다
    if (metaTxt.width > nameMax) {
      var ms = metaStr, mc = ms.length;
      while (mc > 1 && metaTxt.width > nameMax) { mc--; metaTxt.setText(ms.slice(0, mc) + '…'); }
    }
    metaTxt.setFixedSize(Math.max(40, nameMax), 0);

    return {
      objs: objs,
      destroy: function () {
        for (var i = 0; i < objs.length; i++) if (objs[i] && objs[i].destroy) objs[i].destroy();
        objs = [];
      }
    };
  };

  // ───────────────────────────────────────────────────────────────────────
  //  5. 결과 화면 — 위계와 단계적 공개
  //     운빨존많겜의 룰렛 연출에서 가져온 건 **한 번에 다 보여주지 않는다**는 원리 하나뿐이다.
  //     (뽑기 UI 자체는 우리 게임에 대응물이 없다 — 껍데기만 남는다)
  //     구현은 "먼저 다 만들고 alpha 0 으로 두었다가 tween 으로 들여보낸다".
  //     나중에 생성하면 씬이 이미 종료된 뒤 파괴된 객체를 건드리게 된다(전에 겪은 사고).
  // ───────────────────────────────────────────────────────────────────────
  UI.verdictPlate = function (scene, cx, y, w, title, sub, opts) {
    opts = opts || {};
    var tier = opts.tier || UI.tier(opts.tierIndex === undefined ? 3 : opts.tierIndex);
    var accent = opts.accentHex === undefined ? tier.hex : opts.accentHex;
    var accentCss = opts.accentCss || tier.css;
    var objs = [];
    function keep(o) { objs.push(o); return o; }

    var titlePx = UI.size(opts.titleSize || 'display');
    var plateH = num(opts.height, titlePx + (P ? 34 : 40));
    var x = cx - w / 2;

    // ══ v4 재설계 (2026-12-05 D) ═══════════════════════════════════════════
    //  예전 판은 **둥근 패널 + 네 귀퉁이 점 + 위아래 가는 선**이었다. 이 저장소의
    //  다른 모든 칸과 모양이 같아서, 결과 화면이 「설정 화면의 제목 줄」처럼 보였다.
    //  게다가 라이트 테마에서는 `tier.panel`(크림)에 제목이 얹히는데 제목급 글자는
    //  **크림 외곽선 4px** 가 자동으로 붙어(ui-theme `finish`) 한글 속공간이 메워졌다
    //  — 실측 스크린샷에서 「실시간 대전 승리」가 파리하게 뭉개져 있었다. 그 두께는
    //  `UI.outlineWidthFor` 가 고쳤고(밝은 후광은 px×0.07), 여기서는 **모양**을 고친다.
    //
    //  새 모양: 한쪽 모서리만 각진 **돌판**(UI.carved) + 각진 쪽 변에 두꺼운 판정색 띠
    //  + 그 띠에서 뻗어 나온 못 하나. 네 귀퉁이에 점을 박지 않는다 — 그게 이 저장소의
    //  「카드마다 같은 장식」 그 자체였다.
    keep(UI.carved(scene, x, y, w, plateH, {
      corner: 'tl', pin: true, lift: 1.25,
      fill: opts.panelHex === undefined ? tier.panel : opts.panelHex,
      line: accent, lineWidth: 2, radius: UI.R.lg
    }));
    var g = keep(scene.add.graphics());
    g.__uiBtnGfx = true;
    //  각진 쪽(왼쪽) 세로 띠 — 판정의 **무게**를 한 변에 몰아 준다(네 변에 고루 주면
    //  다시 「그냥 테두리」가 된다).
    g.fillStyle(accent, 0.92);
    g.fillRect(x, y + 2, P ? 7 : 9, plateH - 4);
    //  바닥 끝에서 사라지는 그림자 선 — 판이 종이가 아니라 돌이라는 신호.
    g.fillStyle(accent, 0.30);
    g.fillRect(x + (P ? 7 : 9), y + plateH - 3, w - (P ? 7 : 9) - 10, 3);

    //  제목은 왼쪽 띠 다음부터 가운데 정렬한다 — 띠가 폭을 먹으므로 그만큼 민다.
    //  ⚠ 외곽선은 **얇은 후광**이다(`outlineWidth`). 크림 판 위 잉크 제목에 두꺼운
    //    크림 윤곽을 두르면 글자가 사라진다 — v3.11 이 버튼 라벨에서 이미 겪은 것.
    var t = keep(UI.text(scene, x + (P ? 7 : 9) + (w - (P ? 7 : 9)) / 2, y + plateH / 2,
      String(title || ''), {
        size: opts.titleSize || 'display', color: accentCss, origin: 0.5,
        outline: true, outlineWidth: UI.IS_LIGHT ? 2 : 3
      }));

    var subTxt = null;
    if (sub) {
      subTxt = keep(UI.text(scene, cx, y + plateH + (P ? 14 : 18), String(sub), {
        size: 'caption', color: TXT.textDim, origin: 0.5, originY: 0,
        align: 'center', wrap: w
      }));
    }

    // bottom 은 **부제의 실제 높이**에서 계산한다. 부제는 길이에 따라 2~3줄로 갈리는데
    // 고정값으로 잡으면 3줄일 때 다음 블록이 부제 위로 올라탄다(실제로 겹쳤다).
    var subGap = P ? 14 : 18;
    return {
      objs: objs, title: t, sub: subTxt,
      bottom: subTxt ? (subTxt.y + subTxt.height + subGap)
                     : (y + plateH + (P ? 12 : 16)),
      destroy: function () {
        for (var i = 0; i < objs.length; i++) if (objs[i] && objs[i].destroy) objs[i].destroy();
        objs = [];
      }
    };
  };

  // 보상/지표 한 줄 — 라벨 왼쪽, 값 오른쪽. 값이 주인공이라 크고 밝다.
  //
  //  ── v4 재설계 (2026-12-05 D) ──────────────────────────────────────────
  //  예전에는 **모든 줄이 같은 패널**이었다(level 2 · 같은 반경 · 같은 테두리).
  //  네 줄이 나란히 서면 그게 곧 "표"가 되어 어느 것이 중요한지 사라진다 —
  //  결과 화면에서 「획득 점수」와 「판 길이」가 똑같은 무게였다.
  //  지금은 **장부 줄**이다: 바탕 없이 밑줄 하나, 값만 크게.
  //  강조할 줄(`opts.primary`)만 돌판을 깔아 위계를 만든다.
  //  ⚠ 높이·반환값은 그대로다 — 호출부(js/scenes/result.js)가 `bottom` 으로 쌓는다.
  UI.rewardRow = function (scene, x, y, w, label, value, opts) {
    opts = opts || {};
    var h = num(opts.height, P ? 46 : 48);
    var objs = [];
    function keep(o) { objs.push(o); return o; }

    if (opts.primary) {
      keep(UI.carved(scene, x, y, w, h, {
        corner: 'br', pin: false, lift: 0.8, radius: UI.R.md,
        accent: opts.accent, line: opts.line === undefined ? UI.matTone().ink : opts.line
      }));
    } else {
      var rg = keep(scene.add.graphics());
      rg.__uiBtnGfx = true;
      //  진영 띠는 **왼쪽 짧은 막대**로만 — 패널 전체를 칠하지 않는다.
      if (opts.accent !== undefined && opts.accent !== null) {
        rg.fillStyle(opts.accent, 0.95);
        rg.fillRect(x, y + h * 0.22, 3, h * 0.56);
      }
      //  밑줄 — 줄과 줄을 가르는 유일한 선. 마지막 줄까지 같은 굵기로 둔다.
      rg.fillStyle(opts.line === undefined ? COL.divider : opts.line, UI.IS_LIGHT ? 0.55 : 0.9);
      rg.fillRect(x + 2, y + h - 1, w - 4, 1);
    }
    // 진영 띠(accent)는 폭 4px 다. 라벨을 x+14 에 두면 띠 바로 옆에 붙어 갑갑했다
    // (결과 화면에서 'AI가 읽은 당신' 이 띠에 올라탄 것처럼 보였다) → 띠가 있으면 4px 더 민다.
    var lx = x + (opts.accent === undefined ? 14 : 18);
    var lab = keep(UI.text(scene, lx, y + h / 2, String(label || ''), {
      size: 'caption', color: opts.labelColor || TXT.textDim, origin: 0, originY: 0.5
    }));
    var v = keep(UI.text(scene, x + w - 14, y + h / 2, String(value === undefined ? '' : value), {
      size: opts.valueSize || 'num', color: opts.valueColor || TXT.crit, origin: 1, originY: 0.5
    }));
    // 값은 오른쪽에서 왼쪽으로 뻗는다 — 길면 왼쪽 라벨을 파고든다.
    // (배치도 이름은 20자까지 가능해서 결과 화면에서 실제로 겹쳤다)
    var limit = (x + w - 14) - (lx + lab.width + 12);
    if (limit > 24 && v.width > limit) {
      var s = String(value);
      while (s.length > 1 && v.width > limit) { s = s.slice(0, -1); v.setText(s + '…'); }
    }
    return {
      objs: objs, value: v, bottom: y + h,
      destroy: function () {
        for (var i = 0; i < objs.length; i++) if (objs[i] && objs[i].destroy) objs[i].destroy();
        objs = [];
      }
    };
  };

  // 숫자 카운트업. 씬이 죽은 뒤 setText 하지 않도록 매 스텝 확인한다.
  UI.countUp = function (scene, txt, to, opts) {
    opts = opts || {};
    var target = num(to, 0);
    if (!txt || !scene.tweens || !scene.tweens.addCounter) {
      if (txt && txt.setText) txt.setText((opts.prefix || '') + target.toLocaleString('ko-KR') + (opts.suffix || ''));
      return null;
    }
    var prefix = opts.prefix || '', suffix = opts.suffix || '';
    txt.setText(prefix + '0' + suffix);
    return scene.tweens.addCounter({
      from: num(opts.from, 0), to: target,
      duration: Math.max(120, num(opts.duration, 700)),
      delay: Math.max(0, num(opts.delay, 0)),
      ease: 'Cubic.easeOut',
      onUpdate: function (tw) {
        if (!txt.scene) return;                    // 씬이 내려갔다
        txt.setText(prefix + Math.round(tw.getValue()).toLocaleString('ko-KR') + suffix);
      },
      onComplete: function () {
        if (!txt.scene) return;
        txt.setText(prefix + target.toLocaleString('ko-KR') + suffix);
      }
    });
  };

  // 단계적 등장. **객체는 이미 다 만들어져 있어야 한다**(생성은 create 에서 끝낸다).
  // groups: [[obj…], [obj…], …] — 그룹 단위로 순서대로 들어온다.
  UI.revealIn = function (scene, groups, opts) {
    opts = opts || {};
    var step = Math.max(0, num(opts.stagger, 130));
    var dur = Math.max(60, num(opts.duration, 260));
    var rise = num(opts.rise, 10);
    var base = Math.max(0, num(opts.delay, 60));
    var canTween = scene.tweens && scene.tweens.add;

    for (var gi = 0; gi < groups.length; gi++) {
      var list = groups[gi] || [];
      // {objs:[…]} 래퍼도 받아준다
      if (list.objs) list = list.objs;
      if (!list.length && list.setAlpha) list = [list];
      for (var i = 0; i < list.length; i++) {
        var o = list[i];
        if (!o || !o.setAlpha) continue;
        if (!canTween) { o.setAlpha(1); continue; }
        var y0 = (typeof o.y === 'number') ? o.y : 0;
        o.setAlpha(0);
        if (typeof o.y === 'number') o.y = y0 + rise;
        scene.tweens.add({
          targets: o, alpha: 1, y: y0,
          duration: dur, delay: base + gi * step, ease: 'Quad.easeOut'
        });
      }
    }
  };

  // ───────────────────────────────────────────────────────────────────────
  //  6. 통곡의 탑 — 층수 배지 + 보스 구간 진행 바
  //     운빨존많겜의 '웨이브/보스 웨이브' 구조에서 가져온 건
  //     "지금 어느 구간의 몇 번째인지, 다음 이벤트까지 얼마나 남았는지"를
  //     한 덩어리로 보여준다는 점이다.
  // ───────────────────────────────────────────────────────────────────────
  //  층수 배지 — 밋밋한 사각 패널이었다. 세 가지를 얹어 '현판'처럼 만든다:
  //   ① 위쪽 어깨 리본 — 등급색 띠가 배지 위로 살짝 튀어나온다
  //   ② 네 귀퉁이 못 — 나무 현판에 박힌 징. 목장/원시 세계관과 붙는다
  //   ③ 숫자 뒤 옅은 원반 — 큰 숫자가 허공에 뜨지 않고 자리를 잡는다
  //  전부 Graphics 도형이라 애셋이 늘지 않는다.
  UI.floorBadge = function (scene, cx, y, floor, opts) {
    opts = opts || {};
    var f = Math.max(1, num(floor, 1));
    var isBoss = !!opts.boss;
    var tier = UI.tierForFloor(f, isBoss);
    var w = num(opts.width, P ? 132 : 168);
    // display(세로 42px) 숫자 + micro 라벨이 둘 다 들어가야 한다.
    // 74 로 두면 숫자 아랫단과 라벨이 9px 겹친다(실측).
    var h = num(opts.height, P ? 84 : 94);
    var x = cx - w / 2;
    var objs = [];
    function keep(o) { objs.push(o); return o; }

    // ① 어깨 리본 — 배지보다 먼저 그려야 뒤로 깔린다
    var rib = keep(scene.add.graphics());
    var rw = w * 0.52, rh = 10;
    rib.fillStyle(tier.hex, 1);
    rib.fillRoundedRect(cx - rw / 2, y - rh + 4, rw, rh + 10, { tl: 6, tr: 6, bl: 0, br: 0 });
    rib.fillStyle(UI.COL.shadow === undefined ? 0x000000 : UI.COL.shadow, UI.IS_LIGHT ? 0.16 : 0.3);
    rib.fillRect(cx - rw / 2, y + 2, rw, 3);

    keep(UI.panel(scene, x, y, w, h, {
      fill: tier.panel, line: tier.hex, lineWidth: 2, radius: UI.R.lg
    }));

    // ③ 숫자 자리 원반 + ② 귀퉁이 못
    var deco = keep(scene.add.graphics());
    deco.fillStyle(tier.hex, UI.IS_LIGHT ? 0.14 : 0.16);
    deco.fillCircle(cx, y + h * 0.36, Math.min(w, h) * 0.30);
    deco.fillStyle(tier.hex, 0.85);
    var nx = 11, ny = 11;
    [[x + nx, y + ny], [x + w - nx, y + ny], [x + nx, y + h - ny], [x + w - nx, y + h - ny]]
      .forEach(function (p) { deco.fillCircle(p[0], p[1], 2.4); });

    keep(UI.text(scene, cx, y + h * 0.36, String(f), {
      size: 'display', color: tier.css, origin: 0.5, outline: true
    }));
    keep(UI.text(scene, cx, y + h - (P ? 12 : 14), (isBoss ? '☠ 보스 층' : '층 · ' + tier.name), {
      size: 'micro', color: isBoss ? TXT.danger : TXT.textDim, origin: 0.5
    }));

    return {
      objs: objs, tier: tier, bottom: y + h,
      destroy: function () {
        for (var i = 0; i < objs.length; i++) if (objs[i] && objs[i].destroy) objs[i].destroy();
        objs = [];
      }
    };
  };

  // 다음 보스까지의 진행 — every 층마다 보스라는 규칙을 눈으로 보여준다.
  //
  //  ※ 여기 글자가 **완전히 안 읽히고 있었다.** 라벨색이 '#e8e8f0'(거의 흰색)로 박혀 있는데
  //    A안의 글자 테두리는 크림(#FFFCF0)이라 흰 글자에 흰 테두리가 붙었고,
  //    바탕은 금색(#ffd166) 게이지였다 — 세 색이 전부 밝아 글자가 사라졌다(스크린샷 확인).
  //    게다가 높이 12px 안에 micro(가로 13 / 세로 15px) 글자를 넣어 위아래가 잘렸다.
  //  → 글자는 게이지 **밖 아래**로 빼고, 색은 테마 본문색을 쓴다. 높이도 14 로 올렸다.
  UI.bandMeter = function (scene, x, y, w, floor, every, opts) {
    opts = opts || {};
    var f = Math.max(1, num(floor, 1));
    var e = Math.max(2, num(every, 10));
    var h = num(opts.height, 14);
    //  ── 한 칸 어긋나 있었다 (2026-08-05) ──────────────────────────────────
    //  보스는 `floor % every === 0` 이다(`Tower.isBossFloor`). 그런데 진행도를
    //  `(f - 1) % e` 로 재고 있어서 한 칸씩 밀렸다:
    //    9층  → "다음 보스까지 2층"(실제로는 1층)
    //    10층 → "다음 보스까지 1층"  ← **보스 층에 서 있는데** 1층 남았다고 한다
    //    게이지도 최대 0.9 라 보스 앞에서 한 번도 안 찬다.
    //  ⚠ 규칙(`% e === 0`)과 표시(`(f-1) % e`)가 **서로 다른 식**이었던 것이 원인이다.
    //    표시는 규칙에서 그대로 유도해야 한다.
    var into = (f % e);              // 이 구간에서 몇 층째인가 (보스 층이면 0)
    var onBoss = (into === 0);
    var togo = onBoss ? 0 : (e - into);
    var m = UI.meter(scene, x, y, w, h, {
      color: UI.tier(4).hex, seg: e, danger: -1, radius: h / 2
    });
    m.set(onBoss ? 1 : (into / e));

    var cap = UI.text(scene, x + w / 2, y + h + 5,
      opts.text === undefined
        ? (onBoss ? '보스 층' : ('다음 보스까지 ' + togo + '층'))
        : opts.text, {
        size: 'micro', color: TXT.textMid, origin: 0.5, originY: 0
      });
    var baseDestroy = m.destroy;
    var bottom = y + h + 5 + cap.height;
    m.caption = cap;
    m.bottom = bottom;
    // 호출부(tower.js)는 bounds().bottom 으로 다음 블록 y 를 잡는다.
    // 글자를 게이지 밖으로 뺐으니 bounds 도 그만큼 늘려야 아래 문구와 겹치지 않는다.
    m.bounds = function () { return { x: x, y: y, w: w, h: bottom - y, bottom: bottom }; };
    m.setText = function (s) { cap.setText(s === undefined ? '' : String(s)); return m; };
    m.destroy = function () { baseDestroy(); if (cap) cap.destroy(); };
    return m;
  };

  // ───────────────────────────────────────────────────────────────────────
  //  7. 구역 제목 — 밋밋한 텍스트 줄 대신 좌측 등급 바 + 제목
  // ───────────────────────────────────────────────────────────────────────
  //  씬 제목 밑 장식 — 짧은 선 · 마름모 · 짧은 선.
  //  큰 제목만 덩그러니 있으면 '앱 화면'이지 '게임 간판'이 아니다. 애셋 없이
  //  기울인 사각형 하나로 목판 간판 느낌을 낸다. Graphics 뿐이라 글자 겹침 감사에 안 걸린다.
  UI.titleRule = function (scene, cx, y, w, opts) {
    opts = opts || {};
    var color = opts.hex === undefined ? COL.borderUi : opts.hex;
    var g = scene.add.graphics();
    var half = Math.max(18, num(w, 120) / 2);
    var gap = 11, th = 2;
    g.fillStyle(color, opts.alpha === undefined ? 0.55 : opts.alpha);
    g.fillRoundedRect(cx - half, y, half - gap, th, th / 2);
    g.fillRoundedRect(cx + gap, y, half - gap, th, th / 2);
    // 가운데 마름모 (45° 회전한 정사각형을 점 4개로)
    var d = 4.5;
    g.fillStyle(color, opts.alpha === undefined ? 0.85 : opts.alpha);
    g.fillPoints([{ x: cx, y: y + th / 2 - d }, { x: cx + d, y: y + th / 2 },
                  { x: cx, y: y + th / 2 + d }, { x: cx - d, y: y + th / 2 }], true);
    return { gfx: g, bottom: y + th, destroy: function () { g.destroy(); } };
  };

  //  구역 제목 — 왼쪽 막대 하나였다. 막대를 **알약**으로 바꾸고 그 아래 옅은 밑줄을 깐다.
  //  밑줄은 제목 폭에 정확히 맞춰 그린다(고정 폭으로 그리면 짧은 제목에서 혼자 튀어나온다).
  //  글자를 먼저 만들어 폭을 재고, Graphics 는 그 뒤에 만들되 **글자를 위로 올려** 덮이지 않게 한다
  //  (Graphics 를 Text 뒤에 add 하면 배경이 글자를 덮는 문제 — 이 파일 chip 에서 이미 겪었다).
  UI.sectionTitle = function (scene, x, y, text, opts) {
    opts = opts || {};
    var color = opts.hex === undefined ? COL.controller : opts.hex;
    var barH = UI.size(opts.size || 'heading');
    var t = UI.text(scene, x + 14, y, String(text || ''), {
      size: opts.size || 'heading', color: opts.color || TXT.text, origin: 0, originY: 0
    });
    var g = scene.add.graphics();
    // 알약 막대
    g.fillStyle(color, 1);
    g.fillRoundedRect(x, y + 3, 5, Math.max(8, barH - 4), 2.5);
    // 밑줄 — 제목 실제 폭 + 막대까지
    if (opts.rule !== false) {
      g.fillStyle(color, UI.IS_LIGHT ? 0.28 : 0.22);
      g.fillRoundedRect(x, y + t.height + 3, Math.max(24, t.width + 14), 2, 1);
    }
    if (scene.children && scene.children.bringToTop) scene.children.bringToTop(t);
    return { gfx: g, text: t, bottom: y + t.height + (opts.rule === false ? 0 : 5),
      destroy: function () { g.destroy(); t.destroy(); } };
  };
})();

// ═══════════════════════════════════════════════════════════════════════════
//  실시간 이모트 (2026-09-02 C 갈래) — 버튼 줄 + 말풍선. **렌더 전용.**
//  battle.js 가 RT 판(관전 제외)에서만 만든다. 록스텝 시뮬에는 한 줄도 안 닿는다 —
//  이모트는 NetRoom.relay 로 오가는 별도 메시지(type:'emote')이지 입력이 아니다.
//  ⚠ 말풍선은 **한 번 그려 두고 위치만 옮긴다.** 프레임마다 다시 그리면 그 자체가
//    쓰레기가 된다(v1.56 매 프레임 할당 금지).
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  var UI = GAME.UI;
  var CFG = GAME.CONFIG;

  //  버튼 줄. opts: { x, y (줄 중심), r, gap, dir:'row'|'col', depth, onPick(k) }
  //  반환: { objs, buttons, setCooling(on), setAlpha(a), destroy }
  UI.emoteBar = function (scene, opts) {
    opts = opts || {};
    var list = (GAME.Feel && GAME.Feel.EMOTES) || ['😀', '👍', '😱', '🔥'];
    var r = opts.r || 17, gap = opts.gap === undefined ? 8 : opts.gap;
    var step = r * 2 + gap, n = list.length;
    var col = opts.dir === 'col';
    var x0 = col ? opts.x : opts.x - step * (n - 1) / 2;
    var y0 = col ? opts.y - step * (n - 1) / 2 : opts.y;
    var depth = opts.depth || 905;
    var objs = [], buttons = [];
    var M = UI.MAT || {};
    var face = 0x1e1510, line = M.bone || 0xe8dcc4;
    list.forEach(function (em, k) {
      var x = col ? x0 : x0 + step * k;
      var y = col ? y0 + step * k : y0;
      //  화면 밖으로 밀리지 않게 — 테두리 두께까지 세서 가둔다(touchpad._addButton 과 같은 이유).
      var pad = Math.max(3, r * 0.2);
      x = Math.max(r + pad, Math.min(CFG.WIDTH - r - pad, x));
      y = Math.max(r + pad, Math.min(CFG.HEIGHT - r - pad, y));
      var c = scene.add.circle(x, y, r, face, 0.66)
        .setStrokeStyle(2, line, 0.85).setDepth(depth).setScrollFactor(0);
      //  판정은 그림보다 조금 넓게(1.15r) — 급하게 누르는 버튼이다.
      c.setInteractive(new Phaser.Geom.Circle(r, r, r * 1.15), Phaser.Geom.Circle.Contains);
      var t = scene.add.text(x, y, em, {
        fontFamily: CFG.FONT, fontSize: Math.round(r * 1.25) + 'px'
      }).setOrigin(0.5).setDepth(depth + 1).setScrollFactor(0);
      c.on('pointerdown', function (p) {
        if (p && p.event && p.event.preventDefault) p.event.preventDefault();
        c.setFillStyle(0x4a3620, 0.92);
        if (opts.onPick) opts.onPick(k);
      });
      c.on('pointerup', function () { c.setFillStyle(face, 0.66); });
      c.on('pointerout', function () { c.setFillStyle(face, 0.66); });
      //  겹침 감사용 표식 — 버튼과 자기 라벨 쌍만 정확히 제외되게(UI.button 의 __uiBtn 과 같은 방식)
      c.__emoteKey = k;
      t.__emoteOwner = k;
      objs.push(c, t);
      buttons.push({ k: k, circle: c, text: t, x: x, y: y, r: r });
    });
    var cooling = false;
    return {
      objs: objs, buttons: buttons,
      //  쿨 중에는 흐리게 — "눌렀는데 왜 안 나가"를 눈으로 답한다. 판정은 battle.js 가 한다.
      setCooling: function (on) {
        on = !!on;
        if (on === cooling) return;
        cooling = on;
        for (var i = 0; i < buttons.length; i++) {
          buttons[i].circle.setAlpha(on ? 0.35 : 1);
          buttons[i].text.setAlpha(on ? 0.35 : 1);
        }
      },
      setAlpha: function (a) { for (var i = 0; i < objs.length; i++) objs[i].setAlpha(a); },
      destroy: function () {
        for (var i = 0; i < objs.length; i++) { if (objs[i] && objs[i].destroy) objs[i].destroy(); }
        objs.length = 0; buttons.length = 0;
      }
    };
  };

  //  말풍선 하나. text 는 이모지 한 글자. opts: { r (영웅 반지름 — 크기 기준), depth }
  //  반환: { setPos(x, y — 꼬리 끝, 즉 머리 위 점), setAlpha(a), addTo(container), destroy }
  UI.emoteBubble = function (scene, text, opts) {
    opts = opts || {};
    var r = opts.r || 17;
    var depth = opts.depth || 9200;
    var fs = Math.max(18, Math.round(r * 1.6));
    var t = scene.add.text(0, 0, text, { fontFamily: CFG.FONT, fontSize: fs + 'px' })
      .setOrigin(0.5).setDepth(depth + 1);
    var w = Math.max(fs + 16, t.width + 16), h = t.height + 10, tail = 9;
    var g = scene.add.graphics().setDepth(depth);
    //  로컬 원점(0,0) = 꼬리 끝. 몸통은 그 위. 한 번만 그린다.
    g.fillStyle(0xfff8ea, 0.96);
    g.lineStyle(2, 0x5a4630, 0.9);
    g.fillRoundedRect(-w / 2, -tail - h, w, h, Math.min(10, h / 2));
    g.strokeRoundedRect(-w / 2, -tail - h, w, h, Math.min(10, h / 2));
    g.fillTriangle(-5, -tail, 5, -tail, 0, 0);
    g.lineBetween(-5, -tail, 0, 0); g.lineBetween(5, -tail, 0, 0);
    return {
      gfx: g, text: t,
      setPos: function (x, y) { g.setPosition(x, y); t.setPosition(x, y - tail - h / 2); },
      setAlpha: function (a) { g.setAlpha(a); t.setAlpha(a); },
      setScale: function (s) { g.setScale(s); t.setScale(s); },
      addTo: function (container) { if (container && container.add) { container.add(g); container.add(t); } },
      destroy: function () { g.destroy(); t.destroy(); }
    };
  };
})();
