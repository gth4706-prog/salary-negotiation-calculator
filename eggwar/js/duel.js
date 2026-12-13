window.GAME=window.GAME||{};
GAME.Duel=(function(){
  function home(sc){
    var root=document.createElement('section'), p=GAME.duelPref(), level=p.level||'normal';
    if(!GAME.duelHasFormation()){
      [0,1,2].forEach(function(i){
        var f=JSON.parse(JSON.stringify(GAME.SEED_FORMATIONS[i]));
        f.id='starter-'+i; f.isAI=false; f.author=GAME.Account.current();
        GAME.Formations.save(f);
      });
    }
    root.id='duelHome';
    root.setAttribute('aria-label','계란들의 전쟁 메인 메뉴');
root.innerHTML='<header><strong>EGG WAR</strong><span>계란들의 전쟁</span><button id="rank">랭킹</button><button id="audio">설정</button></header>'+
    '<main><button id="hero"><svg class="ink" viewBox="0 0 270 270" preserveAspectRatio="xMidYMax meet" aria-hidden="true">'+
    '<path fill="#739eff" d="M11 242L108 175L66 181L137 145L101 131L135 133L81 76L166 108L221 65L207 148L264 165L230 253L155 270H11Z"/>'+
    '<g stroke="#101326" stroke-width="7" stroke-linejoin="round"><path fill="#ffe15b" d="M168 80Q134 7 55 47L77 48Q54 54 47 86L64 73L65 101Q99 54 142 100Z"/>'+
    '<path fill="#fff6db" d="M100 239C51 224 100 98 161 82C213 69 255 155 239 206Q230 248 166 252Z"/>'+
    '<path fill="#97a0b3" stroke="none" d="M105 148L225 129L231 143L152 174L124 214L105 199Z"/>'+
    '<path fill="#9dd6fb" d="M77 171C85 96 126 57 181 67Q216 72 235 122L173 155L157 213L116 204L114 168Z"/>'+
    '<path fill="#fff" stroke="none" d="M104 133Q124 78 177 81L161 94Q132 104 104 133Z"/>'+
    '<path fill="#385295" d="M76 157L237 112L244 130L175 153L158 213L118 215L124 167L74 182Z"/>'+
    '<path fill="#ffe15b" d="M119 166L159 154L151 174L122 181Z"/>'+
    '<path fill="#101326" d="M178 174L213 187L183 188ZM226 174L237 153L242 162Z"/>'+
    '<path fill="none" d="M205 207L219 197L229 205"/>'+
    '<path fill="#ee4832" d="M93 214Q156 240 222 224L213 250L237 278L77 284L35 245L72 247L48 218Z"/>'+
    '<path fill="#ffdf56" d="M69 196L139 217L127 276L32 277L12 225Z"/><path fill="#3058c9" d="M65 211L120 227L109 282H45L30 232Z"/><path fill="#fff2cb" stroke="none" d="M85 221L57 247L73 247L60 271L99 238L82 238Z"/></g></svg>'+
    '<section><small>01 / RUNNER</small><h1>컨트롤러</h1><p>수비가 없는 원에서 3초<br>황금알 2개를 훔쳐라</p><b>봇 돌파전<i>↗</i></b></section></button>'+
    '<button id="army"><svg class="ink" viewBox="0 0 270 270" preserveAspectRatio="xMidYMax meet" aria-hidden="true">'+
    '<path fill="#ff9461" d="M23 231L74 164L42 124L106 136L189 72L163 122L244 95L194 159L262 142L215 205L269 269H22Z"/>'+
    '<g stroke="#101326" stroke-width="7" stroke-linejoin="round"><path fill="#ffebc5" d="M38 163Q68 72 123 86C186 96 230 201 175 237L77 247Q18 235 38 163Z"/>'+
    '<path fill="#ce8a54" stroke="none" d="M42 153L174 127L189 199L148 179L144 150L86 169L46 164Z"/>'+
    '<path fill="#3b263f" d="M24 123L52 87L42 63L94 76L115 27L141 75L188 62L169 114L195 154L144 151L116 118L30 150Z"/>'+
    '<path fill="#ffda53" d="M25 128L165 91L174 112L27 153Z"/><path fill="#fff6db" d="M73 116L89 80L115 105L94 134Z"/>'+
    '<path fill="#101326" d="M44 157L62 178L47 172ZM76 182L123 156L109 178Z"/>'+
    '<path fill="none" d="M58 200L73 195L84 200"/>'+
    '<path fill="#832d39" d="M55 221L179 198L253 279H47Z"/><path fill="#ffda53" d="M42 213L101 227L172 186L195 208L102 252L38 230Z"/>'+
    '<path fill="#fcf2d9" d="M111 224L154 196L187 221L144 239Z"/>'+
    '<path fill="#cc9656" d="M151 275L201 48L212 51L169 277Z"/><path fill="#ffda53" d="M193 62L211 26L220 65L204 83Z"/>'+
    '<path fill="#313052" d="M202 78L263 104L236 123L253 166L190 137Z"/><path fill="#ffdb59" stroke="none" d="M209 97L228 111L217 133L203 118Z"/>'+
    '<path fill="#fff4d7" d="M140 233Q135 214 166 215L185 224Q203 258 154 255Z"/></g></svg>'+
    '<section><small>02 / COMMANDER</small><h1>전략가</h1><p>병사 둘로 원을 막고<br>55초 동안 지켜라</p><b>봇 수비전<i>↗</i></b></section></button></main>'+
    '<footer><button id="level"></button><button id="room">실시간 대전<small>1 대 1</small></button><button id="build">진형 편집　＋</button></footer>';

    document.getElementById('game').appendChild(root);
    function btn(id,fn){var b=root.querySelector('#'+id); b.onclick=function(){if(root.inert)return;GAME.Sound.play('tap');fn();};return b;}
    function refresh(){lv.textContent='봇 난이도　'+({easy:'쉬움',normal:'보통',hard:'어려움'})[level]+' ↻';}
    btn('rank',function(){sc.scene.start('Rank',{kind:'rt',scope:'all'});});
    btn('audio',function(){
      root.style.visibility='hidden';sc._openSettings();
      var wait=sc.time.addEvent({delay:100,loop:true,callback:function(){if(!GAME.Modal.isOpen()){root.style.visibility='';wait.remove(false);}}});
    });
    var lv=btn('level',function(){level=GAME.RtBot.ORDER[(GAME.RtBot.ORDER.indexOf(level)+1)%3];GAME.duelPref({level:level});refresh();});
    refresh();
    btn('hero',function(){GAME.duelStart(sc,{role:'controller',level:level});});
    btn('army',function(){GAME.duelStart(sc,{role:'strategist',level:level});});
    btn('room',function(){sc.scene.start('RtLobby');});
    btn('build',function(){sc.scene.start('Build',{arena:true});});
    sc.events.once('shutdown',function(){root.remove();});
  }
  function eligible(u,side,g){
    return u.side===side && u.alive && !u.isHero && !u.def.immobile && !u.def.hazard && !u.def.isMine && !GAME.Combat.isHazard(u) &&
      (!g || (u.def.attack==='melee'?1:2)===g);
  }
  function apply(state,side,c,t){
    var A=GAME.CONFIG.ARENA, g=c.group;
    if(g!==(g|0)||g<0||g>2||c.x!==(c.x|0)||c.y!==(c.y|0)||c.x<A.x||c.x>A.right||c.y<A.y||c.y>A.bottom||
       (state.signal && t-state.signal.at<75)) return false;
    var list=state.units.filter(function(u){return eligible(u,side,g);});
    if(!list.length)return false;
    var N=state.nest;
    if(N)N.points.forEach(function(p){if(GAME.Combat.dist(p,c)<N.r+14){c={x:Math.round(p.x),y:Math.round(p.y)};}});
    var cols=Math.min(3,list.length), rows=Math.ceil(list.length/cols);
    list.forEach(function(u,i){
      var row=Math.floor(i/cols), n=Math.min(cols,list.length-row*cols), r=u.radius||18;
      var x=c.x+(i%cols-(n-1)/2)*32,y=c.y+(row-(rows-1)/2)*32;
      u.march={x:Math.max(A.x+r,Math.min(A.right-r,x)),y:Math.max(A.y+r,Math.min(A.bottom-r,y)),end:state.elapsed+2100};
      u.home={x:u.march.x,y:u.march.y};
    });
    if(N)N.orders=(N.orders||0)+1;
    state.signal={at:t,group:g,x:c.x,y:c.y};
    return true;
  }
  function attach(sc){
    var rt=sc.rt,s=sc._rtSession,st=sc.state, mine=rt.my.role==='strategist', other=rt.their.role==='strategist';
    if(rt.coop||mine===other)return;
    var side=mine?rt.meTeam:(rt.meTeam==='controller'?'strategist':'controller');
    GAME.Nest.setup(sc,side);
    var g=0, pingEnd=0, pingX=0, pingY=0, pending=-1,buttons=[],W=GAME.CONFIG.WIDTH,H=GAME.CONFIG.HEIGHT;
    var flag=sc.add.graphics().setDepth(8990);
    s.signal=function(who,c,t){
      if(who!==side||!apply(st,side,c,t))return;
      GAME.Sound.play('banner');
    };
    var status, lastScore=0;
    var brief=sc.add.text(W/2,46,'',{fontFamily:GAME.CONFIG.FONT,fontSize:'16px',color:'#ffdf56',backgroundColor:'#101326',padding:{x:12,y:4}}).setOrigin(.5,0).setDepth(9310);
    if(mine){
      var bw=Math.min(104,Math.floor(W/6));
      [ '전체','전열','후열' ].forEach(function(txt,i){
        var x=W/2+(i-1)*(bw+5), y=H-29;
        var r=sc.add.rectangle(x,y,bw,44,0x261e26,.96).setDepth(9320).setInteractive();
        var label=sc.add.text(x,y,txt,{fontFamily:GAME.CONFIG.FONT,fontSize:'17px',color:'#ffffff'}).setOrigin(.5).setDepth(9321);
        r.on('pointerdown',function(){
          if(!st.units.some(function(u){return eligible(u,side,i);}))return;
          g=i;GAME.Sound.play('tap');
        });
        buttons.push({r:r,label:label,name:txt});
      });
      status=sc.add.text(W/2,H-57,'',{fontFamily:GAME.CONFIG.FONT,fontSize:'14px',color:'#ffdf56',backgroundColor:'#101326',padding:{x:10,y:3}}).setOrigin(.5,1).setDepth(9320);
      var tap=function(p,over){
        if((over&&over.length)||st.over||sc._rtCountdown>0||p.y>H-77||p.y<46||pending>=s.tick||(st.signal&&s.tick-st.signal.at<75))return;
        var pt=sc.screenToWorld(p.x,p.y),A=GAME.CONFIG.ARENA;
        if(pt.x<A.x||pt.x>A.right||pt.y<A.y||pt.y>A.bottom||!st.units.some(function(u){return eligible(u,side,g);}))return;
        pending=s.tick+s.delay;
        pingEnd=Date.now()+320;pingX=p.x;pingY=p.y;GAME.Sound.play('tap');
        s.queueLocal({kind:'signal',group:g,x:Math.round(pt.x),y:Math.round(pt.y)});
      };
      sc.input.on('pointerdown',tap);
      sc.events.once('shutdown',function(){sc.input.off('pointerdown',tap);});
    }
    function render(){
      flag.clear();
      if(mine && Date.now()<pingEnd)flag.lineStyle(3,0xffdf56).strokeCircle(pingX,pingY,11+(pingEnd-Date.now())*.05);
      var n=st.nest;
      if(lastScore!==n.score){GAME.Sound.play('capture');lastScore=n.score;}
      var text=st.over?n.reason:sc._rtCountdown>0?(mine?'황금알을 55초 지키세요':'원 안에 머물러 황금알 2개를 빼앗으세요'):n.lock>n.ticks?'다음 알 개방까지 '+Math.ceil((n.lock-n.ticks)/30)+'초'+(n.guard?'  ·  영웅 보호 중':''):n.points.some(function(p){return p.blocked&&!p.done;})?'수비 2명  ·  점령 차단 중':n.points.some(function(p){return p.contested&&!p.done;})?'경합 중  ·  점령 속도 절반':'';
      brief.setVisible(!!text);if(text)brief.setText(text);
      if(st.over){buttons.forEach(function(b){b.r.setVisible(false);b.label.setVisible(false);});if(status)status.setVisible(false);return;}
      var last=st.signal, age=last?s.tick-last.at:999;
      if(mine){
        if(g && !st.units.some(function(u){return eligible(u,side,g);}))g=0;
        buttons.forEach(function(b,i){
          var count=st.units.filter(function(u){return eligible(u,side,i);}).length;
          b.r.setAlpha(count?1:.45);b.label.setAlpha(count?1:.5);
          b.r.setFillStyle(i===g?0xc93a2b:0x101326,.96).setStrokeStyle(2,i===g?0xffdf56:0x667594);
          var title=b.name+'  '+count;if(title!==b.label.text)b.label.setText(title);
        });
        status.setText(sc._rtCountdown>0?'부대 선택 후 이동할 곳을 터치':pending>=s.tick?'명령 전달 중':age<75?'다음 지휘까지 '+((75-age)/30).toFixed(1)+'초':buttons[g].name+' 이동  ·  전장을 터치하세요');
      }
      if(age<53){
        var x=last.x*sc.worldLayer.scaleX+sc.worldLayer.x,y=GAME.Iso.toScreenY(last.y)*sc.worldLayer.scaleY+sc.worldLayer.y;
        var col=mine?0x68ffd8:0xff8b57;
        flag.lineStyle(3,col,1-age/55).strokeEllipse(x,y,54+age,25+age*.5);
        flag.lineStyle(4,0x27191a).lineBetween(x,y,x,y-46).fillStyle(col).fillTriangle(x,y-46,x+31,y-37,x,y-26);
      }
    }
    sc.events.on('postupdate',render);
    sc.events.once('shutdown',function(){sc.events.off('postupdate',render);});
  }
  return {home:home,apply:apply,attach:attach};
})();
