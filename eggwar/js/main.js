window.GAME = window.GAME || {};

//  ⚠ 실시간 입력 지연 «새 식»(편도 기준) 기능 플래그 — 기본 **꺼짐**.
//    2026-09-10 외부 자문 §7. 켜려면 콘솔에서 `GAME.RT_DELAY_V2 = true`.
//    양쪽이 **같은 값**이어야 하므로 A/B 는 두 기기에서 같이 켜고 재야 한다.
GAME.RT_DELAY_V2 = false;
//  ── 실시간 경로 강제 `?rtpath=p2p|turn|ws|auto` (2026-09-10 자문 §9) ──────────
//  ⚠ 시험 전용이다. 안 주면 `auto`(직결 → TURN → WS)로 평소와 같다.
//  ⚠ 두 기기가 **같은 값**이어야 의미가 있다 — 한쪽만 relay 로 두면 그냥 안 붙는다.
GAME.rtPath = function () {
  try {
    var m = /[?&]rtpath=(p2p|turn|ws|auto)/.exec(location.search);
    return m ? m[1] : 'auto';
  } catch (e) { return 'auto'; }
};
GAME.VERSION = 'v4.0.0';

// 주소에 ?admin=1 을 붙이면 닉네임 관리 화면에 들어갈 수 있다
GAME.isAdmin = /[?&]admin=1/.test(location.search || '');

//  ──[ v4-S-BLOCK-BEGIN ]── 헤드리스 관문이 **이 사이를 그대로 읽어 돌린다**
//  (`tools/mode-gate.js` · `tools/firstbattle-clock.js`). 베낀 사본을 두지 않기 위한
//  표식이다 — 베끼면 제품과 관문이 조용히 갈라진다(이 저장소의 반복 교훈).
//  ⚠ 이 사이에는 **Phaser·DOM 없이도 돌 수 있는 것만** 둔다(가로채기는 typeof 로 가린다).
// ═══════════════════════════════════════════════════════════════════════════
//  v4 S 갈래 — **게임을 한 줄기로 좁히는 스위치** (2026-12-05)
//
//  태현님: "게임 여전히 엉망이다. 이전에 내가 만들어둔 버젼과 다를게 없어. 아예
//  재설계를 원했던거야." · 거슬리는 것 = 「무슨 게임인지 모르겠다」·「첫 3분이 지루하다」
//  · 고른 형태 = **비대칭 1:1 대전만**.
//
//  ⚠⚠ **코드를 지우지 않는다.** 되돌리는 비용이 **한 줄**이어야 방향을 다시 틀 수 있다
//    (설계서 `docs/superpowers/plans/2026-12-05-v4-redesign.md` 「화면에서 들어낼 것」).
//    그래서 끈 모드의 씬·데이터·관문은 전부 그대로 있고, **화면에서만** 사라진다.
//  ⚠ 한 줄로 되돌리는 법: 아래 표의 `false` 를 `true` 로. 주소로도 된다 —
//    `?modes=tower,siege` (시험용. 켜면 `tools/mode-gate.js` 가 빨개진다 = 관문이 산다).
//
//  ⚠⚠ **버튼을 지우는 것만으로는 부족하다.** 이 저장소는 「규칙을 뒤집는 변경은 그
//    규칙에 기대던 코드를 전수로 찾아라」를 규율로 적어 뒀다(`fail()` 의 뜻이 바뀌자
//    버튼 두 개가 조용히 죽은 사고). 그래서 **씬 전이를 한 곳에서 가로챈다** —
//    끈 모드의 화면을 부르면 조용히 죽는 대신 로비로 되돌리고 **세어서 알린다**.
//    (`GAME.__modeBlocked` · `?diag=1` 의 `modes` 줄 · `GAME.MODES.strict` 면 throw)
// ═══════════════════════════════════════════════════════════════════════════
GAME.MODES = {
  duel: true,           //  비대칭 1:1 대전 — **유일하게 켜진 모드**(이 게임의 한 줄기)
  tower: false,         //  통곡의 탑(300층) + 특성 트리·스킬 진화·이어하기가 매달려 있다
  defendTower: false,   //  수성의 탑
  siege: false,         //  공성(비동기 PvP) — 전장 목록·기지 2슬롯
  coop: false,          //  협동 보스전(2인)
  meta: false,          //  업적 26·칭호·일일 과제·출석·플레이어 레벨/XP(프로필 씬)
  cloudSave: false,     //  클라우드 세이브
  season: false,        //  시즌/세계 포인트
  strict: false         //  켜면 꺼진 화면 호출이 throw 한다(개발·관문용)
};
//  씬 → 그 씬이 속한 모드. **여기 없는 씬은 언제나 열린 씬**(= 대전 한 줄기의 일부).
//  ⚠ `TowerShop` 은 **일부러 비워 둔다** — 탑 상점과 실시간 장비창이 같은 씬이고
//    (`mode:'arena'`, 2026-08-01 「화면을 복제하지 않았다」) 대전 준비가 그것을 쓴다.
//  ⚠ `Build` 도 비워 둔다 — 진형 짜기는 **전략가 역할 그 자체**지 공성 전용이 아니다.
GAME.SCENE_MODE = {
  Tower: 'tower', TowerLoading: 'tower',
  DefendTower: 'defendTower', Defend: 'defendTower',
  Versus: 'siege', Select: 'siege', Draft: 'siege',
  Profile: 'meta'
};
//  꺼진 화면을 불렀을 때 **대신 갈 곳**. 전부 로비다(한 줄기니까).
GAME.MODE_FALLBACK = {
  Tower: 'Menu', TowerLoading: 'Menu', DefendTower: 'Menu', Defend: 'Menu',
  Versus: 'Menu', Select: 'Menu', Draft: 'Menu', Profile: 'Menu'
};
GAME.modeOn = function (k) { return !k || GAME.MODES[k] !== false; };
GAME.sceneOn = function (key) { return GAME.modeOn(GAME.SCENE_MODE[key]); };
//  랭킹 보드 ↔ 모드. 꺼진 모드의 보드는 탭에서 빠진다(`js/scenes/rank.js` `_kinds`).
GAME.RANK_MODE = { tower: 'tower', dtower: 'defendTower', arena: 'siege', rt: 'duel', season: 'season' };
GAME.rankKindOn = function (k) { return GAME.modeOn(GAME.RANK_MODE[k]); };
//  첫 탭 — 켜진 보드 중 첫 번째. 하나도 없으면 'rt'(대전은 늘 켜진 줄기다).
GAME.rankKind = function () {
  var order = ['rt', 'tower', 'dtower', 'arena'];
  for (var i = 0; i < order.length; i++) if (GAME.rankKindOn(order[i])) return order[i];
  return 'rt';
};
//  꺼진 모드로 가는 길을 **이 함수로만** 쓴다(끈 모드의 옛 입구). 관문이 이 호출을
//  「플래그 뒤의 길」로 세고, 생짜 `scene.start('Tower')` 와 구별한다.
GAME.goMode = function (sc, mode, key, data) {
  if (!GAME.modeOn(mode)) return false;
  sc.scene.start(key, data);
  return true;
};
GAME.__modeBlocked = {};
(function () {
  try {
    var m = /[?&]modes=([a-zA-Z,]+)/.exec(location.search || '');
    if (m) m[1].split(',').forEach(function (k) {
      k = k.trim(); if (k && GAME.MODES[k] !== undefined) GAME.MODES[k] = true;
    });
  } catch (e) {}
  if (typeof Phaser === 'undefined' || !Phaser.Scenes || !Phaser.Scenes.ScenePlugin) return;
  var P = Phaser.Scenes.ScenePlugin.prototype;
  ['start', 'launch', 'run'].forEach(function (fn) {
    var orig = P[fn];
    if (typeof orig !== 'function' || orig.__modeWrapped) return;
    var wrapped = function (key, data) {
      if (typeof key === 'string' && !GAME.sceneOn(key)) {
        var to = GAME.MODE_FALLBACK[key] || 'Menu';
        var msg = '[MODES] 꺼진 모드의 화면 ' + key +
                  ' (모드 ' + GAME.SCENE_MODE[key] + ') → ' + to;
        GAME.__modeBlocked[key] = (GAME.__modeBlocked[key] || 0) + 1;
        if (GAME.MODES.strict) throw new Error(msg);
        if (window.console && console.warn) console.warn(msg);
        key = to; data = undefined;
      }
      return orig.call(this, key, data);
    };
    wrapped.__modeWrapped = true;
    P[fn] = wrapped;
  });
})();

// ── 대전 한 판을 **곧장** 시작한다 (v4 S 갈래 ②) ────────────────────────────
//  목표: 켜고 **30초 안에 첫 전투**. 옛 길은 로비 → 대전 → 실시간 → 연습 → 역할 →
//  난이도 → 준비 → 룰렛 → 전투로 **여섯 번 눌러야** 닿았다.
//  ⚠⚠ **새로 만들지 않는다.** 3단계가 넣은 `RtFlow.beginLocal(level, role)` +
//    `RtBot.botStrategistSetup` 을 그대로 부른다(봇 전략가 = 상대 0명에도 성립).
//  ⚠ 첫 실행은 **고를 것이 없다** — 역할·난이도를 기본값으로 채워 바로 들어간다.
//    고르는 재미는 두 번째 판부터(`GAME.duelPref` 가 기억한다).
//  ⚠⚠ **계산·기본값을 씬에 두지 않는다.** 씬에만 있으면 헤드리스 관문이 그 코드를
//    못 타서 「실제 게임과 다른 것」을 재게 된다(v3.14 소환수 배수에서 겪은 그것).
//    `tools/firstbattle-clock.js` 가 **이 함수들을** 부른다.
GAME.DUEL_LEVEL = 'normal';
//  준비 45초(설계서 기준선). 옛 값 60초. ⚠ `PREP_SHOP_MS`(사람 대 사람)는 **안 건드린다**
//  — 그쪽은 `commitMine` 이 직결(NetRtc)을 최대 4초 기다리는 자리와 맞물려 있다.
GAME.DUEL_PREP_MS = 45000;

GAME.duelPref = function (patch) {
  var id = (GAME.Account && GAME.Account.current && GAME.Account.current()) || 'guest';
  var key = 'eggwar.duel.' + id;
  var cur = null;
  try { cur = GAME.Store.get(key, null); } catch (e) { cur = null; }
  if (!cur || typeof cur !== 'object') cur = { role: null, level: null, plays: 0 };
  if (cur.plays === undefined) cur.plays = 0;
  if (!patch) return cur;
  for (var k in patch) if (patch.hasOwnProperty(k)) cur[k] = patch[k];
  try { GAME.Store.set(key, cur); } catch (e) {}
  return cur;
};
//  저장된 진형이 있는가 — 전략가 역할의 유일한 전제(`RtFlow.commitDefault`).
GAME.duelHasFormation = function () {
  try { return !!(GAME.Formations && GAME.Formations.loadSaved().length); } catch (e) { return false; }
};
//  역할 결정 — **순수 함수**(관문이 이것을 직접 부른다).
//  o = { role, pref, hasFormation }
GAME.duelRoleFor = function (o) {
  o = o || {};
  var r = o.role || o.pref || 'controller';
  if (r !== 'controller' && r !== 'strategist' && r !== 'duel') r = 'controller';
  //  전략가는 진형이 없으면 흐름이 무른다(`commitDefault` 가 abort) → 컨트롤러로.
  if (r === 'strategist' && !o.hasFormation) r = 'controller';
  return r;
};
GAME.DUEL_ROLE_LABEL = { controller: '컨트롤러', strategist: '전략가', duel: '영웅 결투' };

GAME.duelStart = function (sc, o) {
  o = o || {};
  var F = GAME.RtFlow;
  if (!F || !GAME.RtBot) return false;
  var p = GAME.duelPref();
  var role = GAME.duelRoleFor({ role: o.role, pref: p.role,
                                hasFormation: GAME.duelHasFormation() });
  var level = o.level || p.level || GAME.DUEL_LEVEL;
  GAME.duelPref({ role: role, level: level, plays: (p.plays || 0) + 1 });
  F.PREP_MS = GAME.DUEL_PREP_MS;
  F.beginLocal(level, role);
  sc.scene.start('RtPrep');
  return true;
};

// ── 「왜 계속하나」 한 줄 (v4 S 갈래 ③) ──────────────────────────────────────
//  새 시스템을 만들지 않는다 — `RtScore`(역할별 사다리·티어)가 **이미 있다.**
//  로비와 결과 화면이 **다음 목표**를 한 줄로 말하게만 한다.
//  ⚠ 「다음 칸」은 다음 **단계**(실버 3 → 실버 2)다. 마지막 단계면 다음 **티어**.
//  ⚠ 승수 환산은 `Arena.gainFor`(동급 상대 기준) — 같은 식을 베껴 두지 않는다.
GAME.rtGoalLine = function (role) {
  var RS = GAME.RtScore;
  if (!RS || !RS.get || !RS.tierOf) return '';
  role = role || (GAME.duelPref().role) || 'controller';
  if (role === 'duel') role = 'controller';
  var r, t;
  try { r = RS.get(role); t = RS.tierOf(r.score); } catch (e) { return ''; }
  var td = null, i;
  for (i = 0; i < RS.TIERS.length; i++) if (RS.TIERS[i].key === t.key) td = RS.TIERS[i];
  var need = null;
  if (td && td.divs > 0 && t.span > 0 && t.div > 1) {
    var step = t.span / td.divs;
    need = Math.ceil((td.divs - t.div + 1) * step - t.into);
  } else if (t.next !== null) {
    need = t.next - Math.round(r.score);
  }
  var gain = 0;
  try { gain = GAME.Arena.gainFor(r.score, r.score); } catch (e) { gain = 0; }
  var wins = (need !== null && need > 0 && gain > 0) ? Math.ceil(need / gain) : null;
  return t.label + (wins ? ('  —  다음 칸까지 ' + wins + '승') : '  —  최고 단계');
};
//  ──[ v4-S-BLOCK-END ]──

// ── 전역 에러 복구 오버레이 (2026-09-02, C 갈래 — 안정성) ─────────────────────
//  이 저장소는 "씬 update 예외 → Phaser 루프 사망 → 타이머 고정·화면 정지"를 여러 번
//  겪었다(v1.58 수성의 탑 정지, v2.43~46 결과 전환 사망 …). 지금까지는 예외가 나면
//  **아무 안내 없이 얼어붙었다.** 예외를 못 내게 하는 것과 별개로, 났을 때 사람에게
//  출구를 준다: DOM 오버레이 "문제가 생겼어요 — [메뉴로 돌아가기] [새로고침]".
//
//  · 캔버스가 아니라 **DOM** 에 띄운다 — Phaser 가 죽은 뒤에도 그려져야 하니까.
//  · [메뉴로]: 실시간 대전 중이면 방을 먼저 나가고(상대에게 '연결 끊김'이 간다),
//    활성 씬을 전부 stop → Menu 를 start. Phaser 의 rAF 루프는 예외로 끊긴 상태일 수
//    있으므로 loop.sleep()→wake() 로 다시 건다(살아 있었다면 그냥 이어진다).
//  · 같은 에러(문구·파일·줄)는 **1회만** — GAME.Feel.errorGate. 루프가 살아 있는 채
//    같은 줄이 매 프레임 터지면 오버레이가 프레임마다 다시 뜨는 것을 막는다.
//  · `?diag=1` 이면 에러 문구·위치를 오버레이에 그대로 적는다(실기기 원격 진단 —
//    "안 되는 기기가 내 손에 없다"의 해법, api/apiErr 줄과 같은 취지).
//  · unhandledrejection 은 **프로그래밍 오류로 보이는 것만**(TypeError·ReferenceError·
//    RangeError 이고 fetch/network 문구가 아닌 것). 네트워크 실패까지 잡으면 랭킹 서버가
//    잠깐 안 붙을 때마다 "문제가 생겼어요"가 떠 게임보다 오버레이가 더 자주 보인다.
(function () {
  var DIAG = /[?&]diag=1/.test(location.search || '');
  var gate = (GAME.Feel && GAME.Feel.errorGate) ? GAME.Feel.errorGate()
    : (function () { var s = {}; return function (k) { if (s[k]) return false; s[k] = true; return true; }; })();
  var sigOf = (GAME.Feel && GAME.Feel.errorSig) ? GAME.Feel.errorSig
    : function (m, s, l) { return m + '|' + s + '|' + l; };
  var box = null;

  function hide() { if (box) { box.remove(); box = null; } }

  function toMenu() {
    hide();
    try {
      if (GAME.NetRoom && GAME.NetRoom.connected) GAME.NetRoom.leave(true);
    } catch (e) {}
    try {
      var g = GAME.game;
      if (!g || !g.scene) { location.reload(); return; }
      //  순서가 중요하다. ① 죽은 씬을 먼저 내린다(stop 은 즉시 shutdown — 전투의
      //  shutdown 핸들러가 방·콜백을 정리한다). ② Menu start — SceneManager 가 예외
      //  순간 isProcessing 에 갇혀 있으면 큐에 들어가고 다음 프레임 첫머리
      //  (processQueue)에서 실행된다. ③ 루프를 되살린다 — wake 는 즉시 한 스텝을 도는데
      //  그때 죽은 씬이 아직 살아 있으면 같은 예외로 다시 죽는다. 그래서 ①②가 먼저다.
      var live = g.scene.getScenes(true) || [];
      for (var i = 0; i < live.length; i++) {
        try { g.scene.stop(live[i].scene.key); } catch (e3) {}
      }
      g.scene.start('Menu');
      try { if (g.loop) { g.loop.sleep(); g.loop.wake(); } } catch (e2) {}
    } catch (e4) {
      location.reload();
    }
  }

  function show(detail) {
    if (box) return;                      // 이미 떠 있으면 하나만
    var el = document.createElement('div');
    el.id = 'crash';
    el.style.cssText =
      'position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;' +
      'background:rgba(6,4,2,0.72);font:15px/1.5 system-ui,-apple-system,"Malgun Gothic",sans-serif;';
    var card = document.createElement('div');
    card.style.cssText =
      'max-width:min(92vw,420px);padding:22px 22px 18px;border-radius:14px;color:#f4ead6;' +
      'background:#1e1510;border:1px solid #6b5535;box-shadow:0 8px 30px rgba(0,0,0,0.55);text-align:center;';
    var h = document.createElement('div');
    h.textContent = '문제가 생겼어요';
    h.style.cssText = 'font-size:20px;font-weight:700;margin-bottom:6px;color:#ffbf5a;';
    var p = document.createElement('div');
    p.textContent = '게임이 잠시 멈췄습니다. 메뉴로 돌아가면 이어서 할 수 있어요.';
    p.style.cssText = 'color:#d8c9ac;margin-bottom:16px;';
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap;';
    var go = document.createElement('button');
    go.textContent = '메뉴로 돌아가기';
    go.style.cssText = 'cursor:pointer;border:0;border-radius:9px;padding:10px 16px;' +
      'font:inherit;font-weight:700;color:#1b1208;background:#ffbf5a;min-width:44%;';
    go.onclick = toMenu;
    var re = document.createElement('button');
    re.textContent = '새로고침';
    re.style.cssText = 'cursor:pointer;border:1px solid #6b5535;border-radius:9px;padding:10px 16px;' +
      'font:inherit;color:#f4ead6;background:transparent;min-width:36%;';
    re.onclick = function () { location.reload(); };
    row.appendChild(go); row.appendChild(re);
    card.appendChild(h); card.appendChild(p); card.appendChild(row);
    if (DIAG && detail) {
      var pre = document.createElement('pre');
      pre.textContent = detail;
      pre.style.cssText = 'margin:14px 0 0;padding:8px;text-align:left;white-space:pre-wrap;word-break:break-all;' +
        'font:11px/1.5 ui-monospace,Menlo,Consolas,monospace;color:#7ef0d0;background:rgba(0,0,0,0.35);' +
        'border-radius:8px;max-height:30vh;overflow:auto;';
      card.appendChild(pre);
    }
    el.appendChild(card);
    (document.body || document.documentElement).appendChild(el);
    box = el;
  }

  function report(msg, src, line, err) {
    var sig = sigOf(msg, src, line);
    if (!gate(sig)) return;
    var detail = String(msg || '') + (src ? '\n' + src + ':' + (line || '?') : '') +
      (err && err.stack ? '\n' + String(err.stack).split('\n').slice(0, 6).join('\n') : '');
    GAME.lastCrash = detail;              // ?diag=1 이 아니어도 콘솔·도구가 읽을 수 있게
    try { show(detail); } catch (e) { /* 오버레이마저 실패하면 조용히 */ }
  }

  window.addEventListener('error', function (ev) {
    if (!ev) return;
    //  리소스 로드 실패(<img>/<script>)는 여기로 안 온다(버블 안 함). 스크립트 예외만.
    report(ev.message, ev.filename, ev.lineno, ev.error);
  });
  window.addEventListener('unhandledrejection', function (ev) {
    var r = ev && ev.reason;
    if (!r || typeof r !== 'object') return;
    var name = r.name || '';
    var msg = String(r.message || '');
    if (!/^(TypeError|ReferenceError|RangeError|SyntaxError)$/.test(name)) return;
    if (/fetch|network|load failed|NetworkError|abort/i.test(msg)) return;
    var where = '';
    if (r.stack) { var m = /\(?([^\s()]+\.js):(\d+)/.exec(String(r.stack)); if (m) where = m[1] + ':' + m[2]; }
    report(name + ': ' + msg, where, '', r);
  });
  GAME.crashGuard = { show: show, hide: hide, toMenu: toMenu };
})();

window.addEventListener('load', function () {
  if (typeof Phaser === 'undefined') {
    document.getElementById('game').innerHTML =
      '<p style="color:#f0a86a;font-family:sans-serif;padding:2rem">' +
      'Phaser를 불러오지 못했습니다. 인터넷 연결을 확인하세요.</p>';
    return;
  }

  //  ── 부팅 자가 점검 (2026-08-23) — 배포 창의 404 화석에 대한 자기 복구 ────────
  //  배포 직후 몇 초 동안은 새 파일 URL 이 404 를 낼 수 있고, 그 404 가 브라우저·
  //  CDN 에 캐시되면 그 기기만 스크립트 하나가 빠진 채 부팅된다(전 화면이 절름발이 —
  //  "실시간대전이랑 랭킹 작동안해"가 실제로 이렇게 보였다). 필수 모듈이 빠졌으면
  //  **딱 한 번** 캐시 우회 주소로 다시 연다. 그래도 안 되면 안내를 띄운다.
  var coreMissing = ['Combat', 'BossBank', 'BossRig', 'BattleReport', 'Music', 'NetRoom',
                     'Tower', 'Api'].filter(function (k) { return !GAME[k]; });
  if (coreMissing.length) {
    var retried = false;
    try { retried = sessionStorage.getItem('eggwar.bootRetry') === '1'; } catch (e) {}
    if (!retried) {
      try { sessionStorage.setItem('eggwar.bootRetry', '1'); } catch (e) {}
      location.replace(location.pathname + '?cb=' + Date.now() +
        (GAME.isAdmin ? '&admin=1' : ''));
      return;
    }
    document.getElementById('game').innerHTML =
      '<p style="color:#f0a86a;font-family:sans-serif;padding:2rem">' +
      '게임 파일 일부를 받지 못했습니다(' + coreMissing.join(', ') + ').<br>' +
      '잠시 후 앱을 완전히 종료했다가 다시 열어 주세요.</p>';
    return;
  }
  try { sessionStorage.removeItem('eggwar.bootRetry'); } catch (e) {}

  var badge = document.getElementById('ver');
  if (badge) badge.textContent = GAME.VERSION;

  // 저장된 테마 선택을 씬이 만들어지기 **전에** 적용한다.
  // 씬이 생긴 뒤에 바꾸면 이미 그려진 색이 남는다.
  if (GAME.UI && GAME.UI.bootTheme) GAME.UI.bootTheme();

  // 사운드 — 자동재생 정책 때문에 첫 사용자 입력에서 열린다(init 은 리스너만 건다)
  if (GAME.Sound) GAME.Sound.init();
  if (GAME.Music) GAME.Music.init();

  // ── 폰트가 도착한 뒤에 게임을 만든다 ──────────────────────────────────────
  //  Phaser 의 Text 는 캔버스에 **한 번 구워지고 다시 안 그려진다.** 웹폰트가 늦게
  //  오면 첫 화면 글자가 폴백 폰트로 굳어버린다(스크롤로 고칠 수 있는 DOM 과 다르다).
  //  그래서 만들기 전에 기다리되, **기다림에 상한을 둔다** — 구글이 막힌 망에서
  //  게임이 통째로 안 뜨는 것보다 폴백 폰트로라도 뜨는 게 낫다.
  //  config.js 가 스크립트 파싱 시점에 이미 요청을 걸어뒀으므로 보통은 즉시 통과한다.
  var fontGate = (GAME.Font && GAME.Font.ready) ? GAME.Font.ready : Promise.resolve('none');
  Promise.race([
    fontGate,
    new Promise(function (r) { setTimeout(function () { r('cap'); }, 1200); })
  ]).then(boot);

  function boot() {
  GAME.game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#101018',
    scale: {
      mode: Phaser.Scale.FIT,
      // 중앙정렬은 여기서만 한다 (CSS 에서 또 하면 이중으로 밀린다)
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME.CONFIG.WIDTH,
      height: GAME.CONFIG.HEIGHT,
      // expandParent 를 켜면 Phaser 가 부모(#game/body)를 캔버스에 맞춰 부풀리는데,
      // 모바일에서 그 되먹임 때문에 부모 높이가 실제 가시 영역보다 커져 캔버스가
      // 절반 크기로 위쪽에 떠 버렸다(실측 신고). CSS 로 #game 을 가시 뷰포트에
      // 못박았으므로 Phaser 는 부모를 건드리지 말고 그 크기에 맞추기만 하면 된다.
      expandParent: false
    },
    scene: [
      // 첫 화면 = 로딩(3초, 탭하면 건너뜀). 모바일 뷰포트가 정착할 시간을 벌어주기도 한다.
      GAME.LoadingScene,
      GAME.LoginScene,
      GAME.MenuScene,
      GAME.SelectScene,
      GAME.BuildScene,
      GAME.DraftScene,
      GAME.TowerScene,
      GAME.BattleScene,
      GAME.GuideScene,         // 첫 전투 가이드 오버레이 — Battle 위 병렬 (v3.0)
      GAME.DefendScene,
      GAME.DefendTowerScene,
      GAME.VersusScene,
      GAME.RtLobbyScene,
      GAME.RtPrepScene,
      GAME.RtSpinScene,        // 전장 룰렛 (2026-09-11) — 준비 → 룰렛 → 전투
      GAME.ResultScene,
      GAME.TowerShopScene,
      GAME.TowerLoadingScene,
      GAME.RankScene,
      GAME.ProfileScene,       // 프로필·업적·일일 과제 (v3.0, 2026-09-02)
      GAME.AdminScene,
      GAME.FitScene            // 피팅 도구 — ?fit=1 로만 진입(2026-08-21)
    ]
  });

  // ── 화면 전환 애니메이션 + 씬 이력 (전역) ───────────────────────────────
  // 씬이 바뀔 때마다 짧게 페이드인시킨다. 씬 코드는 한 줄도 안 바꾸고
  // Phaser 의 씬 생명주기 이벤트에 한 번만 걸어 전 화면에 적용한다.
  // 값이 크면 조작이 굼떠 보인다 — 160ms 가 '부드럽지만 안 답답한' 선.
  //
  // 같은 훅에서 **뒤로가기용 씬 이력**도 쌓는다(`js/pwa.js` 의 GAME.Nav).
  // 씬마다 코드를 넣지 않는 이유가 그대로다 — 전이를 한 곳에서만 관찰한다.
  //
  //  2026-09-02(C 갈래): 180ms 로 맞추고 **전투·로딩은 뺀다.** 전투(Battle/Defend)는
  //  들어가는 순간 시뮬이 시작되므로 어두운 막이 첫 프레임(예고·스폰)을 가린다 —
  //  전투는 즉시. Loading 은 첫 화면이라 검은 캔버스에서 또 검게 페이드하면 '지연'으로
  //  읽힌다. 자산 로더가 없는 게임이라 페이드는 '전환' 신호 하나로 충분하다.
  (function () {
    var FADE = 180;
    var NO_FADE = { Battle: 1, Defend: 1, Loading: 1 };
    GAME.game.events.on('ready', function () { hook(); });
    function hook() {
      GAME.game.scene.scenes.forEach(function (sc) {
        if (sc.__fadeHooked) return;
        sc.__fadeHooked = true;
        sc.events.on('create', function () {
          var key = sc.scene && sc.scene.key;
          if (!NO_FADE[key] && sc.cameras && sc.cameras.main) sc.cameras.main.fadeIn(FADE, 0, 0, 0);
          if (GAME.Nav) GAME.Nav.onScene(sc);
        });
      });
    }
    hook();
  })();

  // 설치본(standalone)에서만 하드웨어 뒤로가기를 가로챈다.
  // 일반 브라우저 탭에서는 아무것도 하지 않는다 — 켜면 사이트를 못 떠나는 함정이 된다.
  if (GAME.Nav) GAME.Nav.enable();
  }   // ── boot() 끝 ──

  // ?diag=1 진단 오버레이 — 실기기(폰) 값을 눈으로 받기 위한 것.
  //   평상시엔 만들지 않는다. 실측 신고(캔버스가 작게 뜬다)의 원인을 폰에서 직접
  //   확인하려고, innerW/H · clientW/H · DPR · isPortrait · 설계 W×H · 캔버스 실제 px
  //   (getBoundingClientRect) · fitScale 을 화면 좌상단에 실시간으로 띄운다.
  var diag = /[?&]diag=1/.test(location.search || '') ? (function () {
    var el = document.createElement('div');
    el.id = 'diag';
    el.style.cssText =
      'position:fixed;top:0;left:0;z-index:9999;margin:4px;padding:6px 8px;' +
      'font:11px/1.65 ui-monospace,Menlo,Consolas,monospace;white-space:pre;' +
      'color:#7ef0d0;background:rgba(8,8,14,0.82);border:1px solid #35d0a5;' +
      'border-radius:6px;pointer-events:none;max-width:60vw;';
    document.body.appendChild(el);
    return el;
  })() : null;

  function updateDiag() {
    if (!diag) return;
    var d = document.documentElement || {};
    var cv = document.querySelector('#game canvas');
    var r = cv ? cv.getBoundingClientRect() : { width: 0, height: 0, left: 0, top: 0 };
    var iw = window.innerWidth, ih = window.innerHeight;
    var W = GAME.CONFIG.WIDTH, H = GAME.CONFIG.HEIGHT;
    var fit = Math.min(iw / W, ih / H);
    diag.textContent =
      'ver ' + GAME.VERSION + '  ' + GAME.CONFIG.PROFILE +
        '  P=' + GAME.CONFIG.PORTRAIT + ' S=' + GAME.CONFIG.SMALL + '\n' +
      // 프로필 판별이 틀리면 화면이 통째로 어긋난다 → 판별에 쓴 입력값을 그대로 노출한다.
      'touch   ' + GAME.isTouch + '  coarse=' +
        !(window.matchMedia && window.matchMedia('(pointer: fine)').matches) + '\n' +
      'screen  ' + ((screen && screen.width) || 0) + ' x ' + ((screen && screen.height) || 0) + '\n' +
      'inner   ' + iw + ' x ' + ih + '\n' +
      'client  ' + (d.clientWidth || 0) + ' x ' + (d.clientHeight || 0) + '\n' +
      'dpr     ' + (window.devicePixelRatio || 1) + '\n' +
      'design  ' + W + ' x ' + H + '\n' +
      'canvas  ' + Math.round(r.width) + ' x ' + Math.round(r.height) +
        '  @' + Math.round(r.left) + ',' + Math.round(r.top) + '\n' +
      'fill    ' + Math.round(r.width / iw * 100) + '% x ' + Math.round(r.height / ih * 100) + '%\n' +
      'fitScale ' + fit.toFixed(3) + '\n' +
      //  ── 랭킹 서버 (2026-08-05) ────────────────────────────────────────────
      //  "아이폰에서 서버 랭킹에 연결이 안돼" 를 **그 아이폰에서** 확인하기 위한 두 줄.
      //  이 값이 없으면 원격 진단이 불가능하다 — 안 되는 기기가 내 손에 없기 때문에
      //  지금까지 추측(서드파티 차단? CORS? 타임아웃?)만 늘어놨다.
      //  · api    지금 어느 경로로 붙었나. `/api` 면 같은 오리진(라우트가 살아 있다),
      //           `https://arena-api...` 면 예전 주소로 되돌아간 것이다.
      //  · apiErr 마지막 실패 사유. '경로 없음'·'응답 없음(8000ms 초과)'·'연결 실패' 를
      //           구분해서 보여 준다 — 셋의 원인이 서로 다르다.
      'api     ' + (GAME.Api ? GAME.Api.activeBase() : '-') + '\n' +
      'apiErr  ' + ((GAME.Api && GAME.Api.lastError) || '-') + '\n' +
      //  ── 프레임 (2026-08-07) ───────────────────────────────────────────────
      //  이 PC 로는 실사용자 프레임을 못 잰다(vsync 로 창이 1fps 로 스로틀된다 —
      //  CLAUDE.md). 그래서 렉 조사가 계속 "정황상 괜찮다"에서 멈췄다.
      //  **재는 자리를 사람 손에 쥐어 준다** — 폰에서 `?diag=1` 로 열고 난전을 한 판
      //  치른 뒤 이 줄을 읽으면, 추측 없이 어디를 깎을지 정할 수 있다.
      //  p95·최악을 같이 내는 이유: 평균은 스톨을 숨긴다(이 저장소가 이미 겪은 것 —
      //  "느린 프레임의 부하 지표가 평균과 같다"였다).
      'frame   ' + FrameMeter.line() + '\n' +
      //  ── 실시간 지연 (2026-09-04 태현님 ⑧ 「아직도 렉이 존재해」) ─────────────
      //  실시간의 '렉'은 프레임이 아니라 **록스텝 스톨**이다 — 상대의 확정 틱이 안 오면
      //  시뮬이 선다. 그 값을 정하는 것은 넷뿐이다:
      //   · dc    P2P 직결이 붙었나. `off` 면 판 내내 서버 경유다 — 한국 ISP 는
      //           Cloudflare 무료 트래픽을 LAX 로 우회시켜 왕복 ~500ms 다(실측).
      //           이 한 글자가 "렉이 난다"의 원인을 절반으로 가른다.
      //   · rtt   지금 쓰는 경로의 왕복지연(직결이면 DC, 아니면 WS).
      //   · delay 입력 지연 틱(왕복에서 유도) — 크면 조작이 늦게 먹는다.
      //   · stall 시뮬이 서 있던 시간 비율 — 이게 크면 '끊긴다'로 느낀다.
      //  ⚠ 이 PC 로는 실사용자 망을 못 잰다. **폰에서 실제 상대와 한 판** 치른 뒤 이
      //    줄을 읽는 것이 유일한 정직한 측정이다(frame 줄과 같은 취지).
      'rt      ' + (function () {
        try {
          var NR = GAME.NetRoom, RC = GAME.NetRtc;
          if (!NR || !NR.code) return '-';
          var sc = GAME.game.scene.getScene('Battle');
          var ss = sc && sc._rtSession;
          var dc = !!(RC && RC.ready && RC.ready());
          var rtt = dc ? RC.rttMs : (NR.bestRtt ? NR.bestRtt() : null);
          var pct = (ss && ss.tick > 0 && sc.state && sc.state.elapsed > 0)
            ? Math.round(ss.stalledMs / sc.state.elapsed * 100) : 0;
          //  ⚠⚠ **`dc=on` 을 P2P 성공으로 읽지 말 것** — TURN 위에서도 채널은 열린다.
          //    실제 경로는 `getStats()` 의 선택된 candidate pair 가 답한다(netrtc._pollRoute).
          //    route 가 '?' 면 아직 못 정한 것이지 실패가 아니다.
          var route = (RC && RC.route) || (dc ? '?' : (NR.retrying ? 'ws?' : 'ws'));
          var med = RC && RC.rttMs, p95 = RC && RC.rttP95Ms;
          return 'route=' + route +
                 ' pair=' + ((RC && RC.pairKind) || '-') +
                 ' proto=' + ((RC && RC.proto) || '-') +
                 (RC && RC.relayProto ? ('/' + RC.relayProto) : '') +
                 ' rtt50=' + (med == null ? '?' : Math.round(med)) +
                 ' rtt95=' + (p95 == null ? '?' : Math.round(p95)) +
                 ' pairRtt=' + ((RC && RC.pairRttMs != null) ? RC.pairRttMs : '?') +
                 ' iceMs=' + ((RC && RC.iceMs != null) ? RC.iceMs : '?') +
                 (ss ? (' delay=' + ss.delay + ' tick=' + ss.tick + ' stall=' + pct + '%') : '') +
                 ' dc=' + (dc ? 'on' : (RC && RC._dead ? 'dead' : 'off')) +
                 ' wsRtt=' + (NR.rttMs == null ? '?' : Math.round(NR.rttMs)) +
                 (NR.retrying ? ' reconnect' : '');
        } catch (e) { return 'err ' + String(e).slice(0, 40); }
      })() + '\n' +
      //  ── 판 적재 (2026-09-10 태현님 ②) ─────────────────────────
      //  «쌓이고 있는가» 를 폰에서 눈으로 확인한다 — 이 저장소가 반복해서 적어 둔
      //  «기제를 넣으면 먼저 발동 횟수를 세라» 의 이번 판이다.
      (GAME.RtLog ? (GAME.RtLog.diagLine() + String.fromCharCode(10)) : '') +
      //  ── 모드 스위치 (v4 S 갈래, 2026-12-05) ──────────────────────────────
      //  `on` = 켜진 모드 · `blocked` = **꺼진 화면을 부른 횟수**(= 조용히 죽을 뻔한
      //  버튼). 평소에 0 이어야 한다 — 0 이 아니면 로비에 아직 옛 입구가 남아 있다.
      'modes   on=' + (function () {
        var on = []; for (var k in GAME.MODES)
          if (k !== 'strict' && GAME.MODES[k]) on.push(k);
        return on.join(',') || '-';
      })() + '  blocked=' + (function () {
        var b = [], n; for (n in GAME.__modeBlocked) b.push(n + 'x' + GAME.__modeBlocked[n]);
        return b.join(',') || '0';
      })() + '\n' +
      //  ── 입력 (2026-08-20) ────────────────────────────────────────────────
      //  "조이스틱은 움직이는데 캐릭터가 안 움직인다"(영상 신고)를 **그 기기에서**
      //  가르기 위한 줄. 스틱값·이동속도·묶임·히트스톱이 그 순간 무엇이었는지가
      //  전부 여기 나온다 — 시뮬은 헤드리스 실측으로 결백이 확인된 상태다.
      'input   ' + (function () {
        try {
          var sc = GAME.game && GAME.game.scene && GAME.game.scene.getScene('Battle');
          if (!sc || !sc.scene.isActive() || !sc.hero) return '-';
          var p = sc.pad && sc.pad.stick;
          return 'stick=' + (p ? (p.dx.toFixed(2) + ',' + p.dy.toFixed(2) + (p.active ? '*' : '')) : 'none') +
                 ' spd=' + Math.round(GAME.Combat.effSpeed(sc.hero)) +
                 ' root=' + Math.max(0, Math.round(sc.hero.rootedFor || 0)) +
                 ' stop=' + Math.max(0, Math.round(sc._hitStop || 0)) +
                 ' armed=' + ((sc.ctrl && sc.ctrl.armedSkill) || '-') +
                 ' pos=' + Math.round(sc.hero.x) + ',' + Math.round(sc.hero.y);
        } catch (e) { return 'err'; }
      })();
  }

  // ── 프레임 계측기 — `?diag=1` 일 때만 돈다 ────────────────────────────────
  //  ⚠ 꺼져 있으면 **비용이 정확히 0** 이다(rAF 조차 안 건다). 계측이 게임에 남으면
  //    그게 다음 사람의 함정이 된다는 이 저장소 규율(`tools/stall-probe.js`)을 지킨다.
  //  ⚠ Phaser 의 loop 에 끼어들지 않고 별도 rAF 로 **벽시계 간격**만 본다. 게임이
  //    멈춘 것(스톨)을 재려면 게임 밖에서 봐야 한다 — 안에서 재면 멈춘 동안은
  //    아무 표본도 안 남는다.
  var FrameMeter = (function () {
    var on = false, last = 0, n = 0, slow = 0, worst = 0;
    //  히스토그램으로 쌓는다(1ms 칸 × 200). 표본 배열을 계속 늘리면 그 자체가
    //  쓰레기를 만들어 재려던 것을 망친다.
    var H = new Uint32Array(201);
    function tick(t) {
      if (!on) return;
      if (last) {
        var dt = t - last;
        var b = dt < 0 ? 0 : (dt > 200 ? 200 : (dt | 0));
        H[b]++; n++;
        if (dt > 33.4) slow++;             // 30fps 미만 프레임
        if (dt > worst) worst = dt;
      }
      last = t;
      requestAnimationFrame(tick);
    }
    function pct(p) {
      if (!n) return 0;
      var need = n * p, acc = 0;
      for (var i = 0; i <= 200; i++) { acc += H[i]; if (acc >= need) return i; }
      return 200;
    }
    return {
      start: function () { if (on) return; on = true; requestAnimationFrame(tick); },
      reset: function () { H = new Uint32Array(201); n = 0; slow = 0; worst = 0; last = 0; },
      line: function () {
        if (!n) return '재는 중…';
        return 'p50 ' + pct(0.5) + 'ms · p95 ' + pct(0.95) + 'ms · 최악 ' +
               Math.round(worst) + 'ms · 30fps미만 ' +
               (slow / n * 100).toFixed(1) + '% (' + n + '프레임)';
      }
    };
  })();
  //  화면을 탭하면 다시 센다 — "지금부터 이 구간" 을 사람이 정할 수 있어야 한다.
  if (diag) {
    FrameMeter.start();
    window.addEventListener('pointerdown', function () { FrameMeter.reset(); }, true);
  }

  // 창 크기·방향이 바뀌면 다시 맞춘다.
  //
  // 모바일은 뷰포트가 '늦게' 정착한다 — 부팅 순간엔 주소창이 펼쳐져 있어서 보이는 높이가
  // 작고, 스크롤/로딩 뒤에 주소창이 접히며 높이가 커진다. 처음의 작은 값으로 fit 되면
  // 캔버스가 화면 한가운데 작게 떴다가, 뒤늦은 refit 에서야 커진다(실측 신고: "로딩 지나니 확대됨").
  //
  // 해법 둘:
  //  1) #game 을 **실제 보이는 뷰포트**(visualViewport)에 매번 맞춰 못박는다.
  //     CSS 의 100dvh 는 '주소창 접힌 최대 높이'라 주소창이 보일 땐 실제보다 커서 어긋난다.
  //  2) visualViewport 의 resize/scroll(=주소창 접힘 이벤트)에 바로 다시 맞추고,
  //     부팅 직후 ~3초간 크기 변화를 폴링해 즉시 따라잡는다.
  function pinGame() {
    var g = document.getElementById('game');
    if (!g) return;
    var vv = window.visualViewport;
    var w = vv ? Math.round(vv.width) : window.innerWidth;
    var h = vv ? Math.round(vv.height) : window.innerHeight;
    //  rot90(세로에서 게임을 90° 눕힘, js/rot90.js) — 레이아웃 상자는 가로세로를
    //  **바꿔** 잡아야 회전 후 화면을 꽉 채운다. 여기서 안 바꾸면 이 함수가
    //  rot90 의 크기를 매 리핏마다 도로 덮어쓴다(실제 충돌 지점).
    var rot = document.documentElement.classList.contains('rot90');
    g.style.width = (rot ? h : w) + 'px';
    g.style.height = (rot ? w : h) + 'px';
  }
  function refit() {
    pinGame();
    if (GAME.game && GAME.game.scale) GAME.game.scale.refresh();
    //  전투 배경은 성능 때문에 텍스처로 **한 번만 구워** 둔다(js/scenes/battle.js).
    //  화면 크기가 바뀌면 아레나 좌표가 달라지므로 다시 구워야 한다 —
    //  안 그러면 회전하거나 주소창이 접힐 때 배경만 옛 크기로 남는다.
    try {
      var bs = GAME.game && GAME.game.scene && GAME.game.scene.getScene('Battle');
      if (bs && bs._arenaBaked) {
        if (bs._arenaRT) { bs._arenaRT.destroy(); bs._arenaRT = null; }
        bs._arenaBaked = false;
      }
    } catch (e) { /* 씬이 아직 없으면 아무 일도 아니다 */ }
    updateDiag();
    try { checkSmallWindow(); } catch (e) {}
  }
  // ── 좁은 데스크톱 창 안내 (2026-08-03 QA 지적) ────────────────────────────
  //  PC 설계 크기가 1340×900 고정이고 Phaser 는 FIT 이라, 창이 작으면 **화면 전체가
  //  같은 비율로 줄어든다.** 1366×768 노트북(주소창 빼면 세로 ~650)에서 배율이
  //  0.72 까지 떨어져 가장 작은 글자가 11px 가 된다(QA 실측). 폰에는 "가로로
  //  돌려주세요" 안내가 있는데 데스크톱에는 아무 안내가 없었다.
  //
  //  ⚠ **브라우저 확대/축소는 해결책이 아니다.** FIT 캔버스는 CSS 픽셀이 줄면
  //    그만큼 배율이 올라가 물리적 글자 크기가 그대로다 — "축소해서 보세요"는
  //    틀린 안내다. 실제로 효과가 있는 것은 **전체화면**이다(브라우저 크롬이
  //    사라져 세로가 650 → 768 로 늘고 배율이 0.72 → 0.85 로 오른다).
  //
  //  설계 크기를 줄이는 방법도 있지만 그쪽은 **전장 크기가 바뀌어 회피 거리에
  //  영향**을 준다(이 저장소는 WORLD_SCALE 을 건드렸다 겪은 전례가 있다).
  //  그래서 게임 값은 손대지 않고 안내만 띄운다.
  var SMALL_KEY = 'asymgame.smallwin.dismissed';
  var smallBar = null;
  function fitScale() {
    var vv = window.visualViewport;
    var w = vv ? vv.width : window.innerWidth;
    var h = vv ? vv.height : window.innerHeight;
    return Math.min(w / GAME.CONFIG.WIDTH, h / GAME.CONFIG.HEIGHT);
  }
  function checkSmallWindow() {
    // 터치 기기는 이미 방향 안내가 담당한다 — 여기는 데스크톱만.
    if (GAME.isTouch) return;
    var dismissed = false;
    try { dismissed = !!GAME.Store.get(SMALL_KEY, false); } catch (e) {}
    //  가장 작은 글자(micro 15px)가 12.5px 밑으로 내려가면 알린다.
    var tooSmall = fitScale() * 15 < 12.5;
    if (!tooSmall || dismissed) {
      if (smallBar) { smallBar.remove(); smallBar = null; }
      return;
    }
    if (smallBar) return;
    smallBar = document.createElement('div');
    smallBar.style.cssText =
      'position:fixed;left:50%;transform:translateX(-50%);bottom:12px;z-index:9998;' +
      'display:flex;gap:10px;align-items:center;padding:9px 14px;border-radius:10px;' +
      'font:13px/1.4 system-ui,-apple-system,"Malgun Gothic",sans-serif;' +
      'color:#f4ead6;background:rgba(18,12,8,0.92);border:1px solid #6b5535;' +
      'box-shadow:0 3px 14px rgba(0,0,0,0.4);max-width:92vw;';
    var msg = document.createElement('span');
    msg.textContent = '창이 작아 글자가 작게 보입니다. 전체화면으로 보면 커집니다.';
    var go = document.createElement('button');
    go.textContent = '전체화면';
    go.style.cssText = 'cursor:pointer;border:0;border-radius:7px;padding:6px 12px;' +
      'font:inherit;font-weight:700;color:#1b1208;background:#ffbf5a;';
    go.onclick = function () {
      var el = document.documentElement;
      var fn = el.requestFullscreen || el.webkitRequestFullscreen;
      if (fn) { try { fn.call(el); } catch (e) {} }
    };
    var no = document.createElement('button');
    no.textContent = '괜찮아요';
    no.style.cssText = 'cursor:pointer;border:0;border-radius:7px;padding:6px 10px;' +
      'font:inherit;color:#d8c9ac;background:transparent;text-decoration:underline;';
    no.onclick = function () {
      try { GAME.Store.set(SMALL_KEY, true); } catch (e) {}
      if (smallBar) { smallBar.remove(); smallBar = null; }
    };
    smallBar.appendChild(msg); smallBar.appendChild(go); smallBar.appendChild(no);
    document.body.appendChild(smallBar);
  }

  window.__eggRefit = refit;   // rot90.js 가 회전 전환 직후 부른다
  window.addEventListener('resize', refit);
  window.addEventListener('orientationchange', function () { refit(); setTimeout(refit, 300); });
  window.addEventListener('pageshow', refit);
  window.addEventListener('scroll', refit, { passive: true });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refit(); });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', refit);
    window.visualViewport.addEventListener('scroll', refit);
  }
  // 부팅 직후 뷰포트가 정착할 때까지(주소창 접힘 등) 크기 변화를 감지해 즉시 다시 맞춘다.
  (function settle() {
    var lastW = -1, lastH = -1, until = Date.now() + 3000;
    (function tick() {
      var vv = window.visualViewport;
      var w = vv ? Math.round(vv.width) : window.innerWidth;
      var h = vv ? Math.round(vv.height) : window.innerHeight;
      if (w !== lastW || h !== lastH) { lastW = w; lastH = h; refit(); }
      if (Date.now() < until) setTimeout(tick, 100);
    })();
  })();
  if (diag) setInterval(updateDiag, 500);
});
