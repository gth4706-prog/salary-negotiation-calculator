function commandStart(e,k){
 var p=loc(e);
 canvas.setPointerCapture(e.pointerId);
 tap={id:e.pointerId,x:p.x,y:p.y,k:k,old:selected,oldAim:aim};
 selected=k;aim=-1
}
function commandMove(e){
 var p=loc(e),d=Tide.d(p,tap);
 if(d>13)tap.moved=true;
 tap.cancel=d<12||p.y<55||p.y>=343||p.x<0||p.x>=960;
 tap.tx=Math.max(134,Math.min(829,(p.x-viewX)/viewScale));
 tap.ty=Math.max(106,Math.min(338,((p.y-viewY)/viewScale-34)/.81))
}
function commandUnits(b,k){
 return (k===10?b.teams:[k===4?b.chief:b.teams[k-11]]).filter(function(u){return u&&u.hp>0})
}
function commandEnd(e){
 var a=tap;
 if(!a)return;
 var ok=e&&e.type==='pointerup'&&side&&!quit&&screenId==='play'&&Number.isFinite(e.clientX)&&Number.isFinite(e.clientY);
 if(ok)commandMove(e);
 tap=null;
 if(!ok||a.moved&&a.cancel){selected=a.old;aim=a.oldAim;return}
 if(a.moved&&commandUnits(ghost||s,a.k).length)order(a.k,a.tx,a.ty)
}
function commandRoute(b){
 if(!tap||!tap.moved||tap.cancel)return;
 var a=commandUnits(b,tap.k),x=tap.tx,y=tap.ty;
 if(!a.length)return;
 g.save();g.lineCap='round';g.setLineDash([9,8]);
 a.forEach(function(u){
  poly([u.x,u.y,x,y],null,ink,5);poly([u.x,u.y,x,y],null,gold,2.5)
 });
 g.restore();
 oval(x,y,18,11,'#ffe88c77',ink,5);oval(x,y,18,11,null,gold,3);
 poly([x,y,x,y-38,x+21,y-31,x,y-24],gold,ink,2)
}
function commander(b){
 if(b.trip&&b.trip.k)loadGiants819();
 var brass='#f2c876',pale='#faf1d5',muted='#b3c8ca',night='#071a2a';
 function panel(x,y,w,h,active,enabled){
  var top=active?'#f4f2ec':enabled?'#115b6b':'#263841',low=active?'#dd9c40':enabled?'#071a2a':'#13232c';
  rim(x,y+3,w,h,night,night,2);
  rim(x,y,w,h,wash(x,y,w,h,top,low),active?'#fff2b0':enabled?'#bde5e8':'#45535c',active?2.5:1.5);
  rim(x+3,y+3,w-6,h-6,null,active?'#bd8536':enabled?'#285156':'#2c434c',1)
 }
 function control(x,w,label,active,fn){
  panel(x,345,w,46,active,true);
  text(label,x+w/2,369,17,active?night:pale);
  zone(x,345,w,46,fn)
 }
 var info=aim===2?'포격 위치 선택':aim>=5?'오른쪽 진영에 배치':selected===10?'전체 이동':selected===4?'대장 이동':Tide.army[selected-11][0]+' 이동';
 if(b.t<142&&b.calls===0&&aim<0)info='병종 선택 후 오른쪽 터치';
 if(hintEnd>b.t)info=hint;
 if(b.trip&&b.trip.land>b.t&&aim<0)info='상륙 지점 터치로 차단';
 if(b.trip&&b.trip.k&&hintEnd<=b.t)info=Formation.tip(b,aim,selected,info);
 if(aim<0&&b.trip&&b.trip.k&&hintEnd<=b.t&&!(b.trip.land>b.t)&&!(b.trip.crab&&b.trip.crab.due)){
  var crew=Tide.crew819(b),g819=b.teams[4];
  if(b.link819&&b.t<b.link819.ordered+36)info="다시 누르면 취소";
  else if(crew)info=mix819(Tide.traits819(crew));
  else if(g819.hp&&g819.fused)info=mix819(g819.fused);
  else if(b.release819>b.t)info='합체 예약 해제';
  else if(!b.bossUsed&&b.teams.some(function(u){return u.hp&&u.rank===2}))info='정예 둘이면 합체 가능';
  else if(b.joined&&b.t-b.joined<50)info='거신 합체 성공';
  else if(b.calls&&b.t<130)info='병사를 끌어 이동'
 }
 if(tap&&tap.moved)info=tap.cancel?'놓으면 취소':!commandUnits(b,tap.k).length?'이동할 아군 없음':tap.k===10?'전원 이동 · 아래로 취소':'이동 · 아래로 취소';
 rail811(332,149,false);timber811(0,394,960,9);
 text('지휘 '+b.energy,60,363,19,brass);
 for(var i=0;i<10;i++)box(21+8*i,379,6,6,i<b.energy?gold:'#324853');
 text(info,185,370,15,milk);
 ['전체','대장','포위','집결'].forEach(function(name,i){
  var k=i===0?10:4;
  control(288+i*100,97,name,i<2&&selected===k&&aim<0,function(){
   if(i<2){aim=-1;selected=k}else{order(10,0,i-1);aim=-1;selected=10}
  })
 });
 if(b.trip)control(699,243,b.trip.tower&&b.trip.tower.hp?'방어탑 가동':aim===16?'배치 지점 선택':'방어탑 건설 · 3',aim===16,function(){
  if(b.trip.tower&&b.trip.tower.hp){fortFocus=b.trip.tower;fortUntil=b.t+90;hint='점선 안의 적을 자동 공격';hintEnd=b.t+48}
  else if(b.energy<3){hint='지휘력 '+(3-b.energy)+' 부족';hintEnd=b.t+36}
  else aim=aim===16?-1:16
 });
 else if(b.tactics)control(699,243,b.snare?'포위선 유지 중':b.tieCd>b.t?'재정비 '+Math.ceil((b.tieCd-b.t)/30)+'초':'두 병사 연결 · 2',!!b.snare,function(){order(23,0,0);if(!b.snare){hint=b.energy<2?'지휘력 2 필요':'두 병사를 적 양옆에 배치';hintEnd=b.t+38}});
 else text('병사나 전체 버튼을 끌어 이동',816,370,16,milk);
 Tide.army.forEach(function(z,i){
  var x=12+i*124,u=b.teams[i],cost=z[1],giant=b.trip?450:900,wait=i===4&&!b.bossUsed&&b.t<giant,full=i===4?b.bossUsed:u.hp&&u.rank===2;
  var crew=i===4&&Tide.crew819(b),merge=crew&&Tide.twins(b),bits=crew?Tide.traits819(crew):u.fused;
  if(crew){cost=2;wait=false}
  var active=aim===5+i,enabled=!!crew||b.energy>=cost&&!wait&&!full;
  var sub=i===4&&b.bossUsed?u.hp?'출전 중':'전사':crew?b.link819?b.t<300?'예약 '+Math.ceil((300-b.t)/30)+'초':b.energy<2?'충전 대기':'집결 중':merge&&b.energy>=2?'합체':'합체 예약':wait?Math.ceil((giant-b.t)/TICKS_PER_SECOND)+'초 후':full?i===4?'소환 완료':'정예':active?'배치 중':u.hp?'진화 ↑':enabled?'소환':'충전 중';
  if(crew)active=true;panel(x,406,120,66,active,enabled);
  oval(x+27,436,20,20,night,active?ink:enabled?brass:'#546b70',1.5);
  g.save();
  if(!enabled&&!full)g.globalAlpha=.61;
  if(bits&&painted('giants'))modelPose(x+27,451,.34,false,mixes819.indexOf(bits),0,paint.giants);else pirate(x+27,441,.36,i===4,false,0,0,[5,3,1,6,7][i]);
  g.restore();
  if(u.hp){
   star(x+(u.rank===2?20:27),456,8,brass);
   if(u.rank===2)star(x+34,456,8,brass)
  }
  text(bits?fusionNames819[bits]:z[0],x+69,426,18,active?night:enabled||full?pale:muted);
  oval(x+101,425,11,11,night,enabled||active?brass:'#537173',1);
  text(i===4&&b.bossUsed?'✓':cost,x+101,426,16,enabled||active?gold:muted);
  text(sub,x+80,453,17,active?night:full?brass:enabled?aqua:muted);
  zone(x,404,120,72,function(){
   if(!enabled){hint=wait?'거신은 '+Math.ceil((giant-b.t)/TICKS_PER_SECOND)+'초 후 합류':full?'이미 최종 단계':'지휘력 '+(cost-b.energy)+' 부족';hintEnd=b.t+36;return}
   if(crew){order(!b.link819&&merge&&b.energy>=2?21:24,0,0);aim=-1;return}
   if(u.hp){order(5+i,u.x,u.y);aim=-1}else aim=active?-1:5+i
  })
 });
 [2,3].forEach(function(k,j){
  var x=637+158*j,cd=b.cd[k],active=aim===k,r=1-Math.min(1,cd/(j?222:126));
  var fuse=!j&&b.trip&&b.trip.k&&b.salvo>b.t?b.salvo-b.t:0,perfect=fuse>=3&&fuse<=9;
  if(fuse){active=perfect;cd=0;r=Math.min(1,fuse/25)}
  panel(x,406,151,64,active,!cd);
  oval(x+30,436,18,18,night);
  ring(x+30,436,20,1,'#405660');
  ring(x+30,436,20,r,cd?aqua:brass);
  icon(j?4:3,x+30,436,.71,cd?muted:brass);
  text(fuse?'기폭':j?Tide.jobs[4+b.cap][1]:'포격',x+98,426,17,active?night:cd?muted:pale);
  text(fuse?(perfect?'지금!':fuse<3?'자동 폭발':'금색에 터치'):cd?(Math.ceil(cd*10/TICKS_PER_SECOND)/10).toFixed(1)+'초':active?'위치 선택':'준비',x+98,449,16,active?night:cd?milk:aqua);
  box(x+15,462,121,3,active?'#b27f29':night);
  if(r>0)box(x+15,462,121*r,3,active?night:cd||fuse?aqua:brass);
  if(fuse&&!perfect)box(x+29,461,30,5,'#ffca43');
  zone(x,406,151,64,function(){if(!j&&b.trip&&b.trip.k&&b.salvo>b.t){order(18,0,0);return}if(!b.cd[k]){if(j)order(3,0,0);else aim=aim<0?2:-1}})
 })
}

function emblem(k,x,y,z,c){
 at(x,y,z,0,function(){
 if(k===0){for(var j=-1;j<=1;j++)poly([-16+j*11,13,-6+j*11,0,-10+j*11,-13,-4+j*11,-13,3+j*11,0,-9+j*11,13],c)}
 if(k===1){path('M-17 16Q-20 -22 20 -14Q-6 -11 -9 16Z',c);path('M-16 -6Q16 -12 18 10Q6 -3 -16 -6',c)}
 if(k===2){poly([-18,10,15,-13,8,0,7,-5,-12,13],c);path('M-18 -12Q12 -6 14 17Q-3 1 -18 -12',null,c,3)}
 if(k===3){for(var j=0;j<6;j++){g.rotate(Math.PI/3);poly([0,0,-4,-11,0,-18,4,-11],c)}}
 if(k===4){box(-10,4,20,10,c);for(var j=0;j<4;j++)box(-13+7*j,-13,6,16,c);poly([-15,0,-18,4,-11,11,-6,4],c)}
 if(k===5){star(0,0,19,c);g.rotate(.785);star(0,0,13,c)}
 })
}
function helm(b){
 for(var i=0;i<3;i++){
  var x=684+i*110,cd=b.cd[i],armed=i===1&&(b.follow>b.t||b.riposte>b.t),ready=i===2?b.power>=100:!cd;
  var tint=i===0?'#a6c9cc':i===2||armed?'#bde5e8':'#c0d7ff',pressed=cast&&cast.k===i+1;
  var label=i===0?'회피':i===1?(b.follow>b.t?'마무리':b.riposte>b.t?'돌진 베기':Tide.jobs[b.role][1]):'필살기';
  var y=pressed?423:418,fg=ready?'#071f38':'#c7d3de';
  port811(x,y,49,ready);oval(x,y,43,43,wash(x,y-43,94,86,ready?'#f4f2ec':'#274354',ready?tint:'#101723'),iron811,2);
  if(ready)oval(x,y,41,41,null,'#ffffff28',1);
  if(i===2)ring(x,y,44,b.power/100,gold);
  if(cd&&i!==2)ring(x,y,44,1-cd/(i?[113,105,126,115][b.role]:64),tint);
  if(ready)emblem(i===0?0:i===2?5:b.role+1,x,y-10,.98,fg);
  else text(i===2?b.power+'%':(cd/TICKS_PER_SECOND).toFixed(1),x,y-9,24,milk);
  text(label,x,y+19,18,fg);
  if(i===0&&b.trip&&b.trip.crab&&b.trip.crab.due>b.t&&b.role===0&&ready){
   var claw=b.trip.crab,now=parryNow(b);
   ring(x,y,51,now?1:(b.t-claw.start)/(claw.due-claw.start-5),now?'#ffca43':'#52e1c8');
   tag(630,336,108,30,ink);text(now?'지금!':'금빛에 회피',684,351,15,now?'#ffca43':milk)
  }
 }
}
function tempo(b){
 var w=b.beat,h=b.hero;
 if(!b.trip||side)return;
 if(w&&w.end>b.t){
  var shift=b.direct?-97:0;g.save();g.translate(shift,0);
  var t=b.teams.concat(b.chief).filter(function(u){return u.id===w.id&&u.hp})[0];
  if(!t){g.restore();return}
  var ok=Tide.d(h,t)<=Tide.jobs[b.role][5]+38&&!t.inv&&!b.lunge&&!h.roll&&!h.stun;
  var n=w.end-b.t,hot=n<=12&&ok,c=hot?'#ffca43':ok?'#52e1c8':'#899ba7';
  rim(472,340,151,51,ink,c,3);ring(498,365,15,n/27,c);
  text(ok?(hot?'강타!':'방어타'):'거리 좁히기',566,365,hot?22:17,c);
  g.restore();if(!learning810())oval(t.x,t.y+14,33,11,null,c,3);
  zone(464+shift,334,165,63,function(){order(19,0,0)})
 }else if(b.beatMark>b.t){
  tag(b.direct?365:460,350,163,37,ink);text(b.exact?'정타  ·  필살 +5':'보호막 +32',b.direct?446:541,369,15,gold)
 }
}
function salvoArt(b){
 if(!side||!b.trip)return;
 var n=b.salvo-b.t,p=b.boom;
 if(n>0)b.blasts.forEach(function(q){if(q[6]===b.salvo){
  var hot=n<=9&&n>=3;
  oval(q[0],q[1],hot?104:86,hot?104:86,null,ink,5);
  ring(q[0],q[1],hot?104:86,1-n/25,hot?'#ffca43':'#52e1c8');
  if(!learning810()||!b.trip.j){tag(q[0]-65,q[1]-59,130,27,ink);text(hot?'지금 기폭!':'금빛에 기폭',q[0],q[1]-45,15,hot?'#ffca43':milk)}
 }});
 if(p&&b.t-p.t<10){var v=(b.t-p.t)/10;g.save();g.globalAlpha=1-v;
 oval(p.x,p.y,p.r*(.6+.4*v),p.r*(.6+.4*v),'#ffbd552f',p.clean?gold:milk,6-4*v);g.restore()}
}

function talentSeal811(x,y,k,i){
 var n=k*3+i;
 at(x,y,.83,0,function(){
  if(n===0)emblem(1,0,0,1,milk);
  if(n===1){path('M0 -16L15 -10Q15 9 0 18Q-15 9 -15 -10Z',milk);path('M0 -10L10 -6Q9 5 0 12Z','#17605c')}
  if(n===2)emblem(0,0,0,.91,milk);
  if(n===3){for(var j=0;j<2;j++)at(-6+12*j,5-10*j,1,-.7,function(){oval(0,0,12,6,null,milk,4)})}
  if(n===4)path('M0 14C-34 -6 -9 -24 0 -10C10 -24 34 -6 0 14',milk);
  if(n===5){oval(0,1,13,13,null,milk,3);poly([0,-8,0,1,8,4],null,milk,3);box(-5,-18,10,4,milk)}
  if(n===6)emblem(4,0,0,.95,milk);
  if(n===7)anchor811(0,0,1.1,milk);
  if(n===8)emblem(5,0,0,1,milk)
 })
}

function readChoice810(b){
 buttons=[];box(0,0,960,480,'#071525b0');
 cabin811(95,102,770,273);
 banner811(365,91,230,42,'전투 일시정지');
 text('이번 전투에 쓸 특성을 고르세요',480,176,29,milk);
 Tide.talents[b.path.length].forEach(function(a,i){
  var x=120+i*243,k=b.path.length;
  page811(x+4,210,225,133);var seal=['#ab3433','#17605c','#215293'][i];oval(x+116,219,21,21,seal,oak811,2);talentSeal811(x+116,219,k,i);
  text(a[0],x+116,266,26,ink);text(a[1],x+116,303,21,ink);
  zone(x,213,233,128,function(){if(choosing810()){order(5,i,k);clock=0;stamp=performance.now()}})
 })
}
function growth(b){
 var level=b.path.length;
 if(b.offer&&level<3){
 Tide.talents[level].forEach(function(a,i){
 var x=174+i*151;
 var accent=[gold,aqua,'#a3ccff'][i];cabin811(x,403,145,70);
 text(a[0],x+73,426,21,accent);text(a[1],x+73,452,16,milk);
 zone(x,403,146,71,function(){order(5,i,level)})
 });
 if(choosing810()){rim(166,349,346,43,ink,gold,2);text('일시정지  ·  아래 특성 하나를 선택',339,371,19,milk)}else{tag(b.direct?145:208,358,b.direct?208:235,35,ink);text('성장 선택   ·   '+Math.ceil((210-b.t+b.offer)/TICKS_PER_SECOND)+'초',b.direct?249:325,376,17,gold)}
 }else{
 var desc=b.path.map(function(k,i){return Tide.talents[i][k][0]}).join('  ·  ');
 text(b.follow>b.t?'마무리  '+((b.follow-b.t)/TICKS_PER_SECOND).toFixed(1)+'초':b.riposte>b.t?'돌진 베기  '+((b.riposte-b.t)/TICKS_PER_SECOND).toFixed(1)+'초':b.riposteHit>b.t?'반격 성공':b.refund>b.t?'관통 성공 · 재사용 단축':b.miss>b.t?'조금 더 가까이!':b.perfect>b.t?'완벽 회피  ·  반격 준비':desc||'적을 쓰러뜨리고 특성을 선택하세요',360,425,18,gold);
 text(b.lock>=0?'집중 공격 중':b.direct?'공격을 누르고 방향 조준  ·  놓으면 정지':b.trip&&b.role===2?'폭풍을 끌어 적이 올 곳에 놓기':b.trip&&b.role===3?'돌진 적중 후 한 번 더 눌러 마무리':b.trip&&b.role===1?'관통 사격을 끌어 금색 조준선 맞추기':b.trip&&b.role===0?'공격 직전 회피하면 돌진 베기':level===3?'최종 성장 완료':'자동 공격   ·   적을 탭해 집중 공격',360,454,15,milk);
 if(b.lock>=0)btn(533,410,89,53,'해제',function(){order(4,b.lock,0)},milk,16)
 }
}

'use strict';
function ring(x,y,r,k,c){g.beginPath();g.arc(x,y,r,-1.571,-1.571+6.283*Math.max(.001,k));fill(null,c,4)}
function warn(x,y,r,k,friendly){
 // Dashed friendly target, striped hostile radius. No flashing fill.
 var edge=friendly?'#004478':'#8d1230',tone=friendly?'#26e6ff':'#ff3d40';
 g.save();
 oval(x,y,r,r,friendly?'#0088de23':'#f52d443b');
 if(!friendly){
  g.save();g.beginPath();g.arc(x,y,r-2,0,Math.PI*2);g.clip();
  g.beginPath();
  for(var n=-2*r;n<=2*r;n+=19){g.moveTo(x+n-r,y+r);g.lineTo(x+n+r,y-r)}
  g.strokeStyle='#9a0c2428';g.lineWidth=3;g.stroke();g.restore()
 }else g.setLineDash([9,6]);
 oval(x,y,r,r,null,edge,4);g.setLineDash([]);
 ring(x,y,r-3,k,tone);
 if(!friendly){
  var py=y-r>86?y-r:y+r<331?y+r:y,px=py===y?x-r:x;
  poly([px,py-14,px+14,py+11,px-14,py+11],edge,'#fff9e1',2);
  text('!',px,py+2,19,'#ffffff')
 }
 g.restore()
}
function cue810(b){
 if(!learning810()||b.trip&&(!b.trip.j||b.trip.crab)||b.offer&&!side||b.t>420&&!(side&&b.salvo>b.t))return;
 var danger=!side&&b.teams.concat(b.chief).some(function(u){return u.hp&&u.wind&&Math.hypot(u.ax-b.hero.x,u.ay-b.hero.y)<u.rad});
 var prompt=side?(!b.calls?(aim>=5?'오른쪽 모래밭을 터치':'아래에서 병종을 선택'):b.t<125?'병사를 끌어 이동':''):danger?'빗금 밖으로 이동':b.t<75?'왼쪽을 밀어 이동':b.t<155?(b.direct?'공격을 누르고 조준':'가까이 가면 자동 공격'):'';
 if(side&&b.salvo>b.t)prompt=b.salvo-b.t<=9&&b.salvo-b.t>=3?'지금 기폭!':'포격 버튼을 다시 눌러 기폭';if(!prompt)return;
 var x=480;if((b.hero.y<165&&Math.abs(b.hero.x-x)<150)||(b.chief.y<165&&Math.abs(b.chief.x-x)<150))x=b.hero.x>460?280:700;
 rim(x-110,63,220,36,danger?'#891532':'#071a2a','#fff3d6',2);
 text(prompt,x,82,19,'#fff')
}

var colors=['#2558a7','#13775f','#8160bc','#bd4838','#c94530','#455678','#338979','#8e3d67'];
function fighter(u,b){
 if(!u.hp&&!u.fall)return;
 if(!side){if(!b.hunt814)return unitArt(u,b);var hit=b.fx.slice().reverse().find(function(f){return f[8]===u.id});g.save();if(hit&&!calm){var force=Math.max(0,1-(b.t-hit[1])/7),angle=Math.atan2(hit[5]-hit[3],hit[4]-hit[2]);g.translate(7*force*Math.cos(angle),5*force*Math.sin(angle))}if(b.duel)pose815(b,u);unitArt(u,b);g.restore();return}
 g.save();g.translate(0,u.y);g.scale(1,1/.81);g.translate(0,-u.y);unitArt(u,b);g.restore()
}
// Rendering only: deterministic stride, contact and damage history for seven actors.
var footwork={};
function stridePose(u,b,slot,scale,dx){
 var a=footwork[slot],dt=a?b.t-a.t:0;
 if(!a||dt<0||dt>12||b.t===0||(!a.alive&&u.hp)){
  a=footwork[slot]={x:u.x,y:u.y,t:b.t,phase:0,last:-99,left:dx<0,sw:0,land:-99,chip:-99,roll:-99};
  dt=0
 }
 var vx=u.x-a.x,vy=u.y-a.y,len=Math.hypot(vx,vy),target=dx<0;
 if(dt>0){
  if(len>.12&&len<dt*13&&!u.stun&&u.hp&&!u.roll){
   if(Math.abs(vx)>.4&&!u.sw&&!u.wind)a.left=vx<0;
   var step=a.phase+len/(76*scale*145/162);
   if(!calm&&!u.sw&&!u.wind&&Math.floor(step*2)!==Math.floor(a.phase*2)&&b.t-a.land>=4){
    a.land=b.t;a.px=u.x-vx*.42+(Math.floor(step*2)%2?7:-7)*scale;
    a.py=u.y+18;if(slot>=8){if(!a.steps)a.steps=[];a.steps.push({x:a.px,y:a.py,r:Math.atan2(vy,vx),t:b.t});if(a.steps.length>6)a.steps.shift()}a.drift=-vx/len
   }
   a.phase=step%1;a.last=b.t
  }else if(b.t-a.last>2&&Math.abs(dx)>5)a.left=target;
  if(u.sw||u.wind)a.left=target;
  if(u.sw>a.sw)a.start=b.t;
  a.sw=u.sw;a.t=b.t;a.x=u.x;a.y=u.y
 }
 if(u.roll&&u.hp){
  a.roll=b.t;a.rx=u.rx||0;a.ry=u.ry||0;
  if(Math.abs(a.rx)>.1)a.left=a.rx<0
 }
 if(u.hit||!u.hp){
  for(var i=b.fx.length-1;i>=0;i--){
   var f=b.fx[i];if(f[8]!==u.id)continue;
   if(f[0]!==a.event){
    a.event=f[0];a.chip=f[1];a.hard=!!f[7];a.sx=f[4];a.sy=f[5];
    var x=f[4]-f[2],y=f[5]-f[3],n=Math.hypot(x,y)||1;
    a.nx=x/n||(!y?(a.left?1:-1):0);a.ny=y/n
   }
   break
  }
 }
 a.alive=!!u.hp;
 // At a solo knockout the simulation clock stops for the 230 ms finish beat.
 a.fall=!u.hp?Math.max(0,Math.min(16,screenId==='strike'&&b.over?16*(1-(finishAt-performance.now())/230):17-u.fall)):0;
 a.pose=!u.hp?16+Math.min(3,Math.floor(a.fall/4)):u.sw?Math.min(15,12+Math.floor((b.t-(a.start==null?b.t:a.start))*.68)):u.wind?11:b.t-a.last<2?1+Math.floor(a.phase*10):Math.sin((b.t+slot*5)*.115)>.45?20:0;
 return a
}
function unitArt(u,b){
 var main=u===b.hero,chief=u===b.chief,kind=main?b.role:chief?4+b.cap:[5,3,1,6,7][u.kind],sz=main||chief?.65:u.kind===4?.77:u.rank===2?.51:.405;
 var boss=b.trip&&!b.trip.j&&u===(b.trip.k?b.hero:b.chief);
 var foe=main?Tide.nearest(b):b.hero,a=stridePose(u,b,main?8:chief?9:u.kind,sz,foe.x-u.x);
 if(main&&!b.direct&&!u.sw&&!u.stun&&u.atk>0&&u.atk<=2&&Tide.d(u,foe)<=Tide.jobs[b.role][5]){
  a.pose=11;a.left=foe.x<u.x
 }
 if(!calm&&u.hp&&!boss){
  if(u.roll)a.pose=u.roll>2?21:22;
  else if(u.sw&&main&&u.combo&&u.combo%3===0)a.pose=u.sw>=3?26:27;
  else if(u.hit&&!u.sw&&!u.wind)a.pose=u.hit>=3?23:24;
  else if(u.wind>6||main&&!u.sw&&!b.direct&&u.atk>0&&u.atk<=2&&a.pose===11&&u.combo%3===2)a.pose=25
 }
 if(!calm&&u.hp&&!u.roll){if(main&&u.special817!=null&&b.t>=u.special817&&b.t-u.special817<10)a.pose=28+Math.min(6,Math.floor((b.t-u.special817)*.75));if(chief&&b.duel&&b.duel.attack&&!b.over&&u.wind<=9)a.pose=28+Math.min(6,Math.floor((9-u.wind)*.75))}
 var dead=!u.hp,fall=a.fall/16,age=dead?a.fall:b.t-a.chip,heavy=dead||a.hard;
 var size=boss?1.32:sz/.65,impact=a.event!=null&&age>=0&&age<(heavy?12:7);
 var p=impact?age/(heavy?12:7):1,push=calm||!impact?0:(heavy?6:3)*size*Math.max(0,1-p*3);
 var rx=push?(a.nx*push):0,ry=push?(a.ny*push):0;
 var dust=(b.t-a.land)/7,roll=b.t-a.roll,lean=0;
 if(!calm&&!dead){
  if(dust>=0&&dust<1&&!boss){
   g.save();g.globalAlpha=.46*(1-dust);
   var px=a.px+a.drift*dust*10,py=a.py-dust*6,r=(2+dust*5)*size;
   oval(px,py+2,r*1.5,r*.63,'#975026');
   oval(px,py,r*1.25,r*.81,'#ffe5b3');oval(px+5*a.drift,py-2,r*.72,r*.72,milk);g.restore()
  }
  if(roll<4&&!boss){
   var trail=u.roll?1:1-roll/4;
   lean=a.rx*.21*trail;
   g.save();g.translate(u.x,u.y+4);g.rotate(Math.atan2(a.ry,a.rx));g.globalAlpha=.68*trail;
   for(var j=-1;j<=1;j++){
    var by=j*11;
    poly([-18,by,-43,by-2,-(65+12*j)*trail-15,by,-40,by+2],j?milk:aqua)
   }
   g.restore()
  }
 }
 if(!dead&&u.id===b.lock)oval(u.x,u.y+16,35,13,null,ink,3);
 if(!dead&&(u.inv||(!main&&b.guard)))oval(u.x,u.y-3,37,40,'#38b6ff28',blue,3);
 var change=dead||push||lean;
 if(change){
  g.save();g.translate(u.x+rx,u.y+18+ry);
  if(dead){
   g.globalAlpha*=Math.min(1,(1-fall)*2.7);
   if(!calm){
    var arc=4*fall*(1-fall);
    g.translate((a.nx||0)*13*fall,-11*arc*size);
    if(boss){g.rotate((a.left?1:-1)*fall*.51);g.scale(1+fall*.12,1-.51*fall)}
   }
  }else{
   g.rotate(lean+(a.nx||0)*push*.018);g.scale(1+push*.009,1-push*.014)
  }
  g.translate(-u.x,-u.y-18)
 }
 if(boss)beast(u,b);
 else if(u.fused&&painted('giants'))modelPose(u.x,u.y+18,.86,a.left,[3,5,9,6,10,12].indexOf(u.fused),a.pose,paint.giants);
 else if(painted('mates'))modelPose(u.x,u.y+18,sz,a.left,kind,a.pose);
 else{
  oval(u.x,u.y+17,main||chief?32:21,10,'#89562266');
  pirate(u.x,u.y,sz,chief||u.kind===4,a.left,b.t-a.last<2?a.phase*6.283:0,u.sw||0,kind)
 }
 if(change)g.restore();
 if(impact){
  // A chipped edge and a short crack stay away from the face. No global bloom.
  g.save();g.globalAlpha=(1-p*p)*(calm?.48:.94);
  g.translate(u.x+rx-a.nx*14*size,u.y+ry+6-a.ny*6*size);g.scale(size,size);
  poly([-5,-7,1,-3,-2,1,5,6],null,'#482a33',3);
  poly([-4,-7,2,-3,-1,1,6,6],null,'#fff5c9',1.3);
  if(heavy)poly([-2,1,-7,2,-9,6],null,'#5a3340',1.7);
  g.restore();
  if(!calm){
   var count=learning810()?(dead?3:heavy?2:0):dead?6:heavy?4:2,sideways=a.nx<0?-1:1;
   g.save();g.globalAlpha=.94*(1-p*p);
   for(var i=0;i<count;i++){
    var dir=(i%2?1:-1)*sideways,ax=dir*(11+p*(15+4*i)),ay=4-p*(56+7*(i%3))+p*p*77;
    g.save();g.translate(a.sx+ax*size,a.sy+ay*size);g.rotate(dir*(i+p*4));g.scale(size,size);
    poly([-4,-3,4,-2,2,4,-3,2],boss?'#ffb461':'#fff4cc','#7e482e',1);
    poly([-3,1,3,-1,2,4,-3,2],boss?'#ec552f':'#eda756');g.restore()
   }
   g.restore()
  }
 }
 if(dead||main||chief)return;
 if(u.kind===4&&!calm&&u.pop)oval(u.x,u.y+14,92-3*u.pop,36-u.pop,null,gold,3);
 if(u.kind===0)pathShield(u);
 if(u.kind===3){box(u.x-6,u.y-31,12,4,milk);box(u.x-2,u.y-35,4,12,milk)}
 if(u.pop)ring(u.x,u.y,35,u.pop/18,gold);

}
function pathShield(u){at(u.x-13,u.y+5,.51,0,function(){path("M-16 -18L16 -18L13 5L0 20L-13 5Z",blue,ink,4);path("M0 -13L0 10",null,gold,5)})}
function impact(f){
 if(!audio||!sound||screenId==='replay'||audio.state==='closed')return;
 var t=audio.currentTime,k=weight(f),taken=(f[8]===3)!==!!side;
 var voice=f[9]===5||f[9]===8&&f[8]===3?5:f[8]===3?4:s.role,bank=impact.bank;
 if(!bank||bank.ctx!==audio)bank=impact.bank={ctx:audio,samples:{},last:-1,priority:0};
 // Never stack hits from one volley. Let a finisher replace a lighter hit.
 var age=t-bank.last;
 if(age<.032||age<.092&&k<=bank.priority||age<.125&&k<bank.priority)return;
 var key=voice*8+k*2+(taken?1:0),buf=bank.samples[key];
 if(!buf){
  // Blade, bow, ice, glove, crew and cannon. Bake a single bounded mono transient once.
  var rate=audio.sampleRate,duration=[.106,.142,.182,.245][k],tau=Math.PI*2;
  buf=bank.samples[key]=audio.createBuffer(1,Math.ceil(rate*duration),rate);
  var samples=buf.getChannelData(0),base=[202,269,311,156,179,128][voice]*(taken?.84:1);
  var chime=[1610,890,2120,395,590,240][voice]*(taken?.7:1);
  var seed=871+key,noise=0,phase=0,ringPhase=0;
  for(var i=0;i<samples.length;i++){
   var z=i/rate,p=z/duration;
   seed=seed*16807%2147483647;
   noise+=((seed/1073741824-1)-noise)*[.58,.46,.32,.2,.26,.15][voice];
   phase+=tau*(base*(.32+1.4*Math.exp(-z*71))-k*3)/rate;
   ringPhase+=tau*chime*(voice===1?1.29-.67*p:1-.09*p)/rate;
   var thud=Math.sin(phase)*(.56+.08*k)*Math.exp(-p*4);
   var tail=Math.sin(ringPhase)+.52*Math.sin(ringPhase*(voice===2?1.499:2.37));
   var overtone=tail*[.15,.19,.22,.09,.11,.07][voice]*Math.exp(-p*(voice===2?3:7));
   var snap=noise*(voice===5?1.8:1.1)*Math.exp(-p*(voice===5?4:10));
   var wave=(thud+overtone+snap)*Math.min(1,z*850)*(1-p*p);
   samples[i]=(.21+.057*k)*wave/(1+Math.abs(wave))
  }
 }
 if(bank.active){
  var gain=bank.active.gain.gain;
  gain.cancelScheduledValues(t);gain.setValueAtTime(gain.value,t);gain.linearRampToValueAtTime(0,t+.006);
  bank.active.src.stop(t+.007)
 }
 var src=audio.createBufferSource(),level=audio.createGain();
 src.buffer=buf;src.playbackRate.value=1+((f[0]*7)%9-4)*.009;
 level.gain.value=(calm?.8:1)*(taken?.86:1);
 src.connect(level);level.connect(audio.destination);
 bank.active={src:src,gain:level};bank.last=t;bank.priority=k;
 src.onended=function(){src.disconnect();level.disconnect();if(bank.active&&bank.active.src===src)bank.active=null};
 src.start(t)
}
var hint='',hintEnd=0;
var fortFocus=null,fortUntil=0;
function fortRange(x,y){
 g.save();g.setLineDash([7,9]);oval(x,y,226,226,'#17777a0a','#12657696',2);g.restore()
}
function drawFort(p,b){
 var x=p.x,y=p.y,age=p.shot?b.t-p.shot:99,fired=age>=0&&age<7;
 var dir=b.hero.x<x?-1:1,kick=fired&&!calm?5*(1-age/7):0;
 var edge='#102d39',brass='#ffc667',light='#fff8d7',deep='#114052';
 if(side&&(aim===16||fortFocus===p&&b.t<fortUntil))fortRange(x,y);
 if(fired){
  poly([x+dir*28,y-16,b.hero.x,b.hero.y],null,deep,5);
  poly([x+dir*28,y-16,b.hero.x,b.hero.y],null,brass,2)
 }
 at(x,y,1,0,function(){
  g.scale(1,1.16);g.lineJoin='round';g.lineCap='round';
  oval(3,17,37,10,'#482f2160');oval(1,15,32,8,'#301d2099');
  path('M-32 8Q-33 19 -25 20Q0 27 25 20Q33 18 32 8Z','#824732',edge,2.5);
  oval(0,8,32,10,wash(0,-2,0,20,'#ffe1a0','#bd703e'),edge,2);
  [-28,28].forEach(function(z){
   path('M'+(z-5)+' 6v10q5 4 10 0V6Z','#aa6038',edge,2);
   oval(z,6,5,3,'#fbc982',edge,1.6)
  });
  g.translate(-dir*kick,0);
  path('M7 -29L9 -57',null,edge,3);
  path('M9 -56Q19 -61 30 -55L24 -51L29 -45Q19 -49 8 -44Z','#e56842',edge,2);
  oval(16,-51,3,3.6,light);
  path('M-25 6C-24 -21 -14 -41 0 -41S24 -21 25 6Q0 22 -25 6Z',wash(0,-41,0,48,light,'#efc388'),edge,3);
  path('M4 -39Q18 -25 11 -7L22 -5Q19 -31 4 -39Z','#ce9461');
  oval(-9,-30,4,3,'#fffff2');
  path('M-24 -18Q0 -10 24 -18L27 -5Q0 5 -27 -5Z',deep,edge,2);
  at(0,-12,1,0,function(){
   g.scale(dir,1);
   path('M6 -6L31 -10V8L6 6Z',wash(0,-9,0,17,'#98bac0',edge),edge,2);
   oval(30,-1,7,10,brass,edge,2);oval(31,-1,4,7,fired?'#ff944a':edge)
  });
  path('M-26 -6Q0 1 26 -6L28 9Q0 21 -28 9Z',wash(0,-6,0,20,'#40cebd','#116270'),edge,2.5);
  path('M-25 -4Q0 3 25 -4',null,brass,3);
  oval(0,5,9,9,brass,edge,2);
  path('M-5 6C-5 3 -2 -2 0 -2S5 3 5 6A5 5 0 1 1 -5 6Z',light,deep,1.6);
  if(p.hp<=80)path('M-13 -35L-9 -28L-14 -26L-11 -19',null,'#894c33',2);
  if(p.hp<=40)path('M20 -1L15 4L20 5L16 12',null,edge,2)
 });
 box(x-21,y+29,42,6,edge);box(x-20,y+30,p.hp/4,4,p.hp<=40?red:aqua)
}

var kickAt=-10,kickX=0,kickY=0,kickPower=0,viewScale=1,viewX=0,viewY=0,rumbleAt=-10;
function hitCamera(){
 if(s.duel&&screenId==="play")sound815(s);
 if(s.joined&&screenId==="play"&&glow819.heard!==s){glow819.heard=s;sample814(3,.46,.7,0,.52);sample814(7,.48,1.28,.085,.45)}
 if(s.hunt814&&screenId==='play'&&s.slam814&&(hitCamera.owner!==s||hitCamera.heard!==s.slam814)){hitCamera.owner=s;hitCamera.heard=s.slam814;sample814(3,.4,.65,0,.52);if(s.open814>s.t)sample814(2,.32,1.3,.08,.46)}
 var focus=null;
 s.fx.forEach(function(f){
 if(f[0]<=lastFX)return;
 lastFX=f[0];
 if(screenId!=='play'&&screenId!=='strike')return;
 if(s.hunt814){sample814.pan=(f[4]-s.hero.x)/340;voice814(f);sample814.pan=0}
 if(!focus||weight(f)>weight(focus))focus=f
 });
 if(focus){
 if(!s.hunt814||!bank814)impact(focus);
 var n=weight(focus);
 if(n>0&&!calm&&(time-kickAt>.23||n>kickPower)){
 kickAt=time;kickPower=n;kickX=focus[4];kickY=side?34+.81*focus[5]:focus[5];
 if(haptics&&navigator.vibrate&&time-rumbleAt>.28){try{navigator.vibrate(n===3?32:n===2?19:10)}catch(e){}rumbleAt=time}
 }
 }
 var t=(time-kickAt)/(.135+.045*kickPower);
 var k=calm||t<0||t>=1||screenId!=='play'&&screenId!=='strike'?0:(1-t)*(1-t)*kickPower;
 viewScale=1+.021*k;
 viewX=kickX*(1-viewScale)+1.7*k*Math.cos(22*t);
 viewY=kickY*(1-viewScale)+1.15*k*Math.sin(25*t);
 if(s.hunt814){
 var hero=s.hero,zoom=calm?1.29:1.62;
 var px=Math.min(0,Math.max(960*(1-zoom),470-hero.x*zoom)),py=Math.min(0,Math.max(480*(1-zoom),235-hero.y*zoom));
 if(s.duel){zoom=calm?1.18:1.48;var target=Tide.nearest(s),lx=Math.max(-90,Math.min(90,(target.x-hero.x)*.29)),ly=Math.max(-85,Math.min(85,(target.y-hero.y)*.59));
 if(calm){lx=ly=0}else{zoom=Math.max(1.08,Math.min(zoom,240/(Math.abs(target.y-hero.y)||1),510/(Math.abs(target.x-hero.x)||1)))}
 if(hitCamera.game!==s||s.t<hitCamera.tick){hitCamera.game=s;hitCamera.zoom=zoom;hitCamera.cx=lx;hitCamera.cy=ly}
 var lerp=1-Math.pow(.79,Math.max(0,s.t-(hitCamera.tick||0)));
 hitCamera.tick=s.t;hitCamera.cx+=(lx-hitCamera.cx)*lerp;hitCamera.cy+=(ly-hitCamera.cy)*lerp;
 hitCamera.zoom+=(zoom-hitCamera.zoom)*lerp;zoom=hitCamera.zoom;px=470-hero.x*zoom-hitCamera.cx;py=225-hero.y*zoom-hitCamera.cy}
 viewScale=zoom;viewX=px+(calm?0:2*k*Math.cos(21*t));viewY=py+(calm?0:k*Math.sin(22*t))
 }

 g.translate(viewX,viewY);g.scale(viewScale,viewScale)
}
function weight(f){return f[9]===6||f[9]===7||f[9]===8?3:f[9]?2:f[7]?1:0}
function sparks(f,t,x,y){
 var k=weight(f),p=t/(.26+.078*k);
 if(p>=1||!k&&calm)return;
 var angle=Math.atan2(y-f[3],x-f[2]),style=f[9],enemy=(f[8]===3)!==!!side;
 var job=f[8]===3?4:s.role,ice=job===2,arrow=job===1;
 var col=enemy?'#ff764e':style===7?aqua:ice?'#70e4ff':job===3?'#ff933c':gold;
 var travel=p*(2-p),zoom=calm?.68:1;
 g.save();g.globalAlpha=(1-p*p)*(calm?.49:.88);
 at(x,y,zoom,angle,function(){
  if((arrow||job===4)&&style!==5){
   var back=Math.min(94,Math.hypot(f[2]-x,f[3]-y))*(1-p);
   poly([-back,0,-9,-2,15+travel*24,0,-9,2],milk,col,1)
  }
  if(k&&job===0){
   at(-22+travel*31,0,.67+k*.15,(f[0]%2?1:-1)*(.65-travel),function(){
    path('M-25 -51Q48 -7 -18 54Q24 -8 -25 -51Z',col,ink,1.6);
    path('M-17 -42Q31 -4 -10 43Q24 -7 -17 -42Z',milk)
   })
  }
  if(k>1&&(job===3||style===5||style===6)){
   oval(travel*12,0,10+travel*30,14+travel*39,null,col,1+3*(1-p));
   oval(travel*9,0,8+travel*18,10+travel*24,null,milk,1.5)
  }
  var total=calm?3:3+k*2;
  for(var j=0;j<total;j++){
   var a=(j/(total-1)-.5)*(arrow?1.34:2.53)+Math.sin(f[0]*4+j)*.13;
   var r=14+travel*(13+7*k+6*((j+f[0])%3)),w=(ice?5:2.6)*(1-p*.6);
   at(Math.cos(a)*r,Math.sin(a)*r+7*p*p,1,a,function(){
    poly([-6,0,0,-w,(ice?15:7)+k*3,0,0,w],j%2?milk:col,ink,1)
   })
  }
 });
 g.restore()
}
// Layout in world coordinates only. Actors and network input are untouched.
var occupied89=[];
function seat89(x,y,w,h,origin){
 var best=null,cost=Infinity;
 var top=side?42:68,bot=side?365:382;
 var offsets=[0,-29,29,-58,58,-87,87],step=w*2+5;
 for(var r=0;r<7;r++)for(var j=0;j<=r*2;j++){
  var xx=x+step*(j%2?-(j+1)/2:j/2),yy=y+offsets[r-Math.ceil(j/2)];
  if(xx<w+12||xx>948-w||yy<top+h||yy>bot-h)continue;
  var ok=true;
  for(var n=0;n<occupied89.length;n++){
   var v=occupied89[n];if(Math.abs(xx-v.x)<w+v.w+3&&Math.abs(yy-v.y)<h+v.h+3){ok=false;break}
  }
  if(ok){var p={x:xx,y:yy,w:w,h:h};if(!origin){occupied89.push(p);return p}
   var score=Math.hypot(xx-origin[4],yy-origin[5])+.22*Math.hypot(xx-x,yy-y);
   if(score<cost){cost=score;best=p}
  }
 }
 if(best)occupied89.push(best);return best
}
function crew89(b){
 occupied89=[];
 var men=b.teams.filter(function(u){return u.hp>0});
 men.concat([b.hero,b.chief]).forEach(function(u){
  var big=u===b.hero||u===b.chief||u.kind===4;
  occupied89.push({x:u.x,y:u.y-(big?17:9),w:big?28:18,h:big?34:23})
 });
 b.blasts.forEach(function(v){occupied89.push({x:v[0],y:v[1],w:13,h:14})});
 var h=b.hero;
 occupied89.push({x:h.x,y:side?Math.max(45,h.y-62):h.y<120?h.y+37:h.y-60,w:27,h:13});
 men.sort(function(a,b){return a.id-b.id}).forEach(function(u){
  var y=u.y-(u.kind===4?68:u.rank===2?52:47);
  var p=seat89(u.x,y,25,11);
  if(!p)return;
  var x=p.x,c=side?'#42eaff':'#ff5266',w=27;
  if(Math.abs(x-u.x)>8||Math.abs(p.y-y)>8){
   var dx=u.x-x,dy=u.y-p.y,k=Math.max(0,1-19/(Math.hypot(dx,dy)||1));
   poly([x,p.y,x+dx*k,p.y+dy*k],null,'#173247a8',2)
  }
  box(x-8,p.y-3,w,6,ink,ink,3);box(x-8,p.y-3,w*u.hp/u.max,6,c);
  oval(x-14,p.y,10,10,ink,u.rank===2?gold:null,2);
  text(u.fused?fusionNames819[u.fused][0]:Tide.army[u.kind][0][0],x-14,p.y,14,u.rank===2?gold:milk)
 })
}
function tracks89(b){
 if(calm)return;
 for(var i=0;i<2;i++){
  var a=footwork[8+i];if(!a||!a.steps)continue;
  a.steps.forEach(function(v){
   var t=(b.t-v.t)/37;if(t<0||t>=1)return;
   g.save();g.globalAlpha=.24*(1-t);
   at(v.x,v.y,1,v.r,function(){oval(0,0,5,2.7,'#633929');oval(4,-1,2,2,'#633929')});
   g.restore()
  })
 }
}

function damageLabels(b){
 var list=[];
 b.fx.slice().reverse().forEach(function(f){
 var t=(b.t-f[1])/15;
 if(t<0||t>=1)return;
 if(!learning810()||weight(f)>=2)sparks(f,t,f[4],f[5]);
 var row=list.filter(function(q){return q.id===f[8]&&Math.abs(q.tick-f[1])<=3})[0];
 if(row){row.sum+=f[6];if(weight(f)>weight(row.f))row.f=f}
 else list.push({id:f[8],tick:f[1],f:f,sum:f[6],t:t})
 });
 list.sort(function(a,b){return weight(b.f)-weight(a.f)}).slice(0,learning810()?3:6).forEach(function(q){
 var f=q.f,t=q.t,k=weight(f),taken=(f[8]===3)!==!!side;
 var x=f[4]+(taken?-1:1)*59,y=f[5]-43;
 if(y<91)y=f[5]+39;
 var seat=seat89(x,y-(k===3?10:0),q.sum>=100?36:27,k===3?25:15,f);if(!seat)return;x=seat.x;y=seat.y+(k===3?10:0)-(calm?0:7*t);
 var n=(k?22+3*k:18)*(1+(calm?.07:.29)*Math.max(0,1-t*5));
 g.save();g.globalAlpha=Math.min(1,3*(1-t));g.font=n+'px Ink,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4.5;g.strokeStyle=ink;
 var value=(taken?'−':'')+q.sum;
 g.strokeText(value,x,y);g.fillStyle=taken?'#ff9872':k?gold:milk;g.fillText(value,x,y);
 if(f[9]===7||f[9]===6||f[9]===8){var label=f[9]===8?'정타':f[9]===7?'반격':'필살';g.font='15px Ink,sans-serif';g.strokeText(label,x,y-21);g.fillText(label,x,y-21)}
 g.restore()
 })
}
function landing(b){
 var a=b.trip;if(!a||!a.wave)return;
 var left=a.land-b.t;
 if(left>0){
 var held=b.teams.some(function(u){return u.hp&&Tide.d(u,{x:410,y:a.lane})<101});
 var col=held?aqua:gold;
 oval(410,a.lane,101,101,held?'#12706a33':'#ee592a30',ink,3);
 ring(410,a.lane,98,left/68,col);
 poly([209,a.lane,299,a.lane,284,a.lane-13,299,a.lane,284,a.lane+13],null,ink,5);
 tag(311,a.lane-21,198,42,ink);text((held?'차단 준비':'병력을 여기로')+'  '+(left/TICKS_PER_SECOND).toFixed(1),410,a.lane,18,col)
 }
}
function battleNote(b){
 var a=b.trip;
 if(!side&&s.chain>=2&&s.chainEnd>s.t){
 tag(23,70,151,50,ink);text(s.chain+' 연타',35,94,19,gold,'left');text(s.chainDmg,155,94,18,milk,'right')
 }
 if(side&&a&&a.wave){
 var msg=a.reserve?'1차 상륙':a.land>b.t?'2차 상륙 예고':a.land+48>b.t?(a.blocked?'차단 성공   +3':'돌파 허용'):'최후 방어';
 tag(15,64,146,34,ink);text(msg,88,81,16,a.blocked?aqua:gold)
 }
}

function frostZone(p,remaining,preview){
 var tone=preview&&p.ids.length?gold:'#9cffff';
 oval(p.x,p.y,p.r,p.r,preview?'#2dbde444':'#3383c466','#123e69',5);
 ring(p.x,p.y,p.r,remaining,tone);
 for(var j=0;j<6;j++){
  var a=j*Math.PI/3;
  at(p.x+Math.cos(a)*89,p.y+Math.sin(a)*89,.9,a,function(){
   poly([-10,0,11,-5,19,0,11,5],tone,ink,1.5)
  })
 }
 if(!preview&&!calm){
  for(var i=0;i<7;i++){
   var angle=i*2.4+remaining*3,r=40+i*8,fx=p.x+Math.cos(angle)*r,fy=p.y+Math.sin(angle)*r;
   poly([fx-4,fy,fx+1,fy-11,fx+4,fy,fx,fy+5],'#c9faff','#1977a1',1.5)
  }
 }
 if(!preview)oval(p.x,p.y,13+76*((1-remaining)*4%1),13+76*((1-remaining)*4%1),null,'#a4ffff88',2)
}
function tactics(b,h,units){
 if(b.frost)frostZone(b.frost,1-(b.t-b.frost.t)/72,false);
 if(b.lunge){
  var l=b.lunge;
  at(h.x,h.y,1,Math.atan2(l.y-l.oy,l.x-l.ox),function(){
   for(var i=-1;i<=1;i++)poly([-80,i*22,-18,i*13,-30,i*13+5],i?milk:gold,ink,1)
  })
 }
 if(b.lunge)poly([b.lunge.ox,b.lunge.oy,h.x,h.y],null,'#ffe39499',18);
 if(b.finisher>b.t)oval(h.x,h.y,144-7*(b.finisher-b.t),144-7*(b.finisher-b.t),null,gold,3);
 if(b.wardEnd>b.t&&b.ward){
  oval(h.x,h.y-5,38,40,'#00f8ee23',aqua,2);ring(h.x,h.y-5,42,b.ward/32,milk)
 }
 if(b.follow>b.t)ring(h.x,h.y,40,(b.follow-b.t)/36,gold);
 if(side||!cast||cast.cancel||cast.k!==2||b.cd[1])return;
 if(b.role===1)return;
 var solo=b.trip&&!b.trip.k;
 var p=solo&&b.role>=2?Tide.plan(b,cast.dx,cast.dy):null;
 if(b.role===2&&p)frostZone(p,1,true);
 else if(b.role===3&&p&&!(b.follow>b.t)){
  poly([h.x,h.y,p.x,p.y],null,'#162645bb',15);
  poly([h.x,h.y,p.x,p.y],null,p.ids.length?gold:milk,7);
  oval(p.x,p.y,p.r,p.r,null,ink,5);oval(p.x,p.y,p.r,p.r,'#ef963444',p.ids.length?gold:milk,3)
 }else if(b.role===0||b.role===3){
  var rad=b.role?144:161;
  if(b.riposte>b.t){
   var t=Tide.d(h,b.chief)<355?b.chief:Tide.nearest(b),l=Tide.d(t,h);
   var f=l<355?Math.min(162,Math.max(0,l-57))/(l||1):0;
   p={x:h.x+(t.x-h.x)*f,y:h.y+(t.y-h.y)*f};rad=214
  }else p=h;
  oval(p.x,p.y,rad,rad,null,ink,4);oval(p.x,p.y,rad,rad,'#ffdc4626',milk,2)
 }
}
function localBars(b,h,c){
 if(!h.hp||!c.hp)return;
 var x=h.x,y=h.y-60;
 if(y<60)y=h.y+37;
 if(!side){
  box(x-24,y,48,6,ink,ink,3);box(x-24,y,48*h.hp/h.max,6,h.hp<h.max*.28?gold:'#42eaff');
  if(b.follow>b.t||b.riposte>b.t)box(x-24,y+8,48*Math.max((b.follow-b.t)/36||0,(b.riposte-b.t)/54||0),3,gold)
 }
 if(!side&&!(b.trip&&!b.trip.j)){
  oval(c.x,c.y+17,29,10,null,'#963530',5);oval(c.x,c.y+17,29,10,null,'#ff8563',2)
 }
}

var fire88=null;
function fireGuide88(b){
 var h=b.hero;
 if(fire88&&b.direct&&!fire88.cancel){
  var a=Tide.reticle88(b,Math.round(fire88.dx),Math.round(fire88.dy)),c=a.target?gold:milk;
  at(h.x,h.y,1,Math.atan2(a.y,a.x),function(){
   poly([0,0,a.r,0],null,ink,6);poly([0,0,a.r,0],null,c,2);
   poly([a.r,0,a.r-14,-8,a.r-14,8],c,ink,2)
  });
  if(a.target)oval(a.target.x,a.target.y,32,32,null,c,3)
 }
 var z=b.stroke;
 if(z&&b.t-z.t<6&&!calm){
  var p=(b.t-z.t)/6;
  at(h.x,h.y,1,Math.atan2(z.y,z.x),function(){
   g.globalAlpha=1-p;
   if(b.role===1||b.role===2)poly([15+z.r*p,0,z.r,0],null,b.role===1?gold:'#9bffff',5);
   else{g.translate(Math.min(74,z.r),0);g.rotate(p*1.7-.85);path('M-22 -50 Q34 -1 -15 50 Q10 1 -22 -50',milk,b.role===0?aqua:gold,2)}
  })
 }
}
function trigger88(b){
 if(!b.direct||side)return;
 var h=b.hero,x=587,y=356,held=fire88&&!fire88.cancel;
 port811(x,y,43,true);
 oval(x,y,39,39,wash(x,y-38,76,76,held?'#ffe669':'#115b6b','#071a2a'),milk,2);
 if(h.atk)ring(x,y,39,1-h.atk/Tide.jobs[b.role][7],aqua);
 emblem(1+b.role,x,y-9,.75,milk);text(fire88&&fire88.cancel?'취소':'공격',x,y+17,16,milk);
 for(var i=0;i<3;i++)oval(x-13+i*13,y-49,5,5,i<h.combo%3?gold:ink,milk,1.5)
}
function fireMove88(e){
 var f=fire88,p=loc(e),x=p.x-f.x,y=p.y-f.y,n=Math.hypot(x,y);
 f.dx=x;f.dy=y;if(n>=19)f.aimed=true;f.cancel=f.aimed&&n<12
}

function board(){
 var b=ghost||s,h=b.hero,c=b.chief,job=Tide.jobs[b.role],i;
 g.save();hitCamera();if(b.duel)shore815(b);else harbor88(!!(b.trip&&b.trip.crab),b.map);
 if(b.map){oval(480,224,112,112,b.map===1?'#c644302e':'#74cecb88',b.map===1?red:blue,2);text(b.map===1?'화산':'회복',480,320,15,ink)}
 g.save();if(side){g.translate(0,34);g.scale(1,.81)}
 if(!b.over&&b.tactics)chain817(b);
 tracks89(b);
 if(side&&aim>=5){rim(404,107,421,227,'#20aca433','#135a69',3);g.setLineDash([9,7]);rim(407,110,415,221,null,milk,2);g.setLineDash([])}
 if(side){
  var pair=Tide.twins(b);
  if(pair&&!b.link819){poly([pair[0].x,pair[0].y+9,pair[1].x,pair[1].y+9],null,gold,4);pair.forEach(function(u){oval(u.x,u.y+10,23,10,null,gold,3)})}
 }
 if(side&&selected>=11&&b.teams[selected-11].hp){var sel=b.teams[selected-11];oval(sel.x,sel.y+15,28,11,null,blue)}
 
 if(b.trip){hazards(b);landing(b)}if(b.trip&&b.trip.k)Formation.draw(b);var units=b.teams.concat(c);
 units.forEach(function(u){if(!u.hp)return;if(u.mark&&Tide.d(u,{x:u.tx,y:u.ty})>9){g.setLineDash([5,6]);poly([u.x,u.y,u.tx,u.ty],null,ink,2);g.setLineDash([]);oval(u.tx,u.ty,9,9,red,ink,2)}if(u.wind&&!(b.duel&&u===c))warn(u.ax,u.ay,u.rad,1-u.wind/(b.hunt814&&b.trip.f===1&&u===c?28:b.windTicks||10),side)});
 b.blasts.forEach(function(v){warn(v[0],v[1],v[3],1-v[2]/36,side&&!v[5]);icon(3,v[0],v[1],.7,ink)});
 if(b.hunt814){mark814(b);if(!b.over&&b.duel)danger815(b);if(!b.duel&&b.slam814&&b.t-b.slam814<12){var wave=(b.t-b.slam814)/12;g.save();g.globalAlpha=1-wave;oval(c.ax,c.ay,85*wave,85*wave,null,'#ab321a',7);oval(c.ax,c.ay,85*wave+4,85*wave+4,null,'#ffcd74',3);g.restore()}}fireGuide88(b);tactics(b,h,units);salvoArt(b);
 if(cast&&!cast.cancel&&cast.k===2&&b.role===1&&!b.cd[1]){
 var line=Tide.aim(b,cast.dx,cast.dy),tone=line.reward?'#ffca43':milk;
 at(h.x,h.y,1,Math.atan2(line.y,line.x),function(){box(0,-54,430,108,line.reward?'#ffbf1844':'#10568544');poly([0,0,430,0],null,ink,5);poly([0,0,430,0],null,tone,2)});
 units.forEach(function(u){if(line.ids.indexOf(u.id)>=0)oval(u.x,u.y,35,35,null,tone,4)})
 }
 if(b.sweep&&b.t-b.sweep.t<9){var z=b.sweep;g.save();g.globalAlpha=(9-b.t+z.t)/10;poly([z.x,z.y,z.tx,z.ty],null,gold,15);poly([z.x,z.y,z.tx,z.ty],null,milk,5);oval(z.tx,z.ty,65+12*(b.t-z.t),50+8*(b.t-z.t),null,gold,5);g.restore()}
 if(b.arrow&&b.t-b.arrow.t<7){var v=b.arrow;poly([v.x,v.y,v.x+430*v.dx,v.y+430*v.dy],null,v.reward?'#ffca43':milk,4)}
 if(b.riposte>b.t)ring(h.x,h.y,39,(b.riposte-b.t)/54,gold);
 var self=side?c:h;units.concat(h).sort(function(a,b){return a.y-b.y}).forEach(function(u){if(u===self)return;var crowded=u!==h&&u!==c&&(Tide.d(u,h)<38||Tide.d(u,c)<38);if(crowded){g.save();g.globalAlpha=.63}fighter(u,b);if(crowded)g.restore()});oval(self.x,self.y+18,34,11,'#52e1c845',ink,5);oval(self.x,self.y+18,34,11,null,aqua,3);fighter(self,b);
 if(b.hunt814&&h.hp&&sealCount818(b.role)===3)flag818(h.x-33,h.y-28,b.role,.47);
 if(b.trip&&b.trip.k)glow819(b);
 if(!b.hunt814){localBars(b,h,c);crew89(b);damageLabels(b)}else hits814(b);if(side)commandRoute(b);
 if(side&&h.hp){
  var ex=h.x,ey=Math.max(45,h.y-62);
  box(ex-22,ey-7,44,6,ink,ink,2);box(ex-22,ey-7,44*h.hp/h.max,6,red);
  poly([ex-9,ey+3,ex+9,ey+3,ex,ey+15,ex-9,ey+3],red,ink,2)
 }
 g.restore();
 g.restore();rail811(0,57,true);
 function hp(u,x,name,col){text(name,x,17,18,col,'left');text(Math.ceil(u.hp)+' / '+u.max,x+272,17,16,milk,'right');rim(x,31,272,12,'#091629',null);
 var lost=0;b.fx.forEach(function(f){if(f[8]===u.id)lost+=f[6]*Math.max(0,1-(b.t-f[1])/15)});
 box(x,33,272*Math.min(1,(u.hp+lost)/u.max),8,milk);
 box(x,33,272*u.hp/u.max,8,col);
 for(var m=1;m<5;m++)box(x+54.4*m,33,2,8,'#10243499')}
 hp(h,24,'Lv.'+(1+b.path.length)+'  '+(b.trip&&!b.trip.j&&side?Sea.names[b.trip.b]:job[0]),side?'#ff8190':'#59edff');hp(c,561,b.hunt814&&b.shield814?'대장  ·  방패 보호 중':b.hunt814&&b.trip.j?'격파 목표  ·  '+Tide.jobs[b.cap+4][0]:b.trip&&!b.trip.j&&!side?Sea.names[b.trip.b]:Tide.jobs[b.cap+4][0],side?'#59edff':'#ff8190');
 var secs=Math.ceil(((b.trip?b.trip.limit:2700)-b.t)/TICKS_PER_SECOND);
 cabin811(405,-16,140,72);tack811(418,25,3);tack811(532,25,3);text(Math.floor(secs/60)+':'+('0'+secs%60).slice(-2),475,26,29,secs<=10?red:milk);btn(855,7,92,37,'나가기',function(){quit=true;fire88=drag=cast=null;if(!side)order(0,0,0)},milk,15);
 if(online||diag)text((online?(route==='RTC'?ice820:route)+' '+(rtt?rtt+'ms':'…'):'연습'),352,26,13,milk);
 if(diag&&online&&rescue820){var q820=rescue820;tag(315,59,330,25,ink);text((host?'호스트':'게스트  ·  최대 간격 '+Math.round(q820.gap||0)+'ms')+(q820.locked?'  ·  WS 전환 '+(q820.reason||''):'')+(host?'':'  ·  대기 '+orders.length),480,71,14,milk)}
 if(!side)rail811(394,86,false);
 box(24,47,272*Math.min(1,b.xp/Tide.threshold(b)),4,gold);
 if(side)box(0,343,960,55,ink);
 if(!b.hunt814){battleNote(b);cue810(b)}
 if(!b.over&&b.tactics&&(b.snare||b.slipped>b.t||b.caught>b.t)){tag(312,74,336,30,ink);text(b.snare?side?'두 병사 사이에 적을 가두세요':'포위선 밖으로 이동하거나 회피하세요':b.slipped>b.t?'돌파  ·  영웅 기술 충전':'포획  ·  영웅 이동 둔화',480,89,17,gold)}if(b.trip&&b.trip.crab)crabNote(b);if(side){commander(b)}else{
 var x=drag?drag.x:117,y=drag?drag.y:387;
 g.save();if(Math.hypot(h.x*viewScale+viewX-x,h.y*viewScale+viewY-y)<104||b.duel&&Math.hypot(c.x*viewScale+viewX-x,c.y*viewScale+viewY-y)<115)g.globalAlpha=drag?.45:.09;wheel811(x,y);oval(x+(drag?drag.dx:0),y+(drag?drag.dy:0),22,22,brass811,ink);anchor811(x+(drag?drag.dx:0),y+(drag?drag.dy:0),.81,iron811);g.restore();
 if(b.hunt814)hud814(b);else if(!choosing810())growth(b);
 if(cast&&cast.aimed){tag(737,323,213,34,ink);text(cast.cancel?'놓으면 취소':'버튼으로 돌아오면 취소',843,340,16,cast.cancel?red:milk)}
 helm(b);if(!b.hunt814)tempo(b);trigger88(b);
 }
 if(!b.hunt814&&!(b.trip&&b.trip.crab)&&(b.call>b.t||b.t>1950&&b.t<2000||online&&!host&&performance.now()-netAt>1600)){var msgX=self.y<170?(self.x<480?729:231):480;tag(msgX-135,61,270,34,ink);text(b.call>b.t?Tide.jobs[4+b.cap][1]:b.t>1950&&b.t<2000?'결전 · 지휘력과 필살기 충전':'연결 확인 중',msgX,79,17,gold)}
 if(choosing810()&&!quit)readChoice810(b); if(quit){buttons=[];box(0,0,960,480,'#06161fb0');tag(270,147,420,186,ink);text('이번 판을 끝낼까요?',480,200,24);btn(315,247,155,47,'계속',function(){quit=false},aqua);btn(490,247,155,47,'나가기',function(){leave()},milk);if(online)btn(275,335,410,48,tvLink?'관전 코드  '+(tvCode||'···')+(tvLive?'   연결됨':'')+'    /    종료':'관전 코드 만들기  ·  1명',function(){if(tvLink)stopTV();else tune()},gold,18)}
}

function draw(){
 g.save();g.setTransform(1.5,0,0,1.5,0,0);box(0,0,960,480,ink);
 buttons=[];
 if(screenId==='hunt')huntView();else if(screenId==='tv')tvView();else if(screenId==='chart')chart();else if(screenId==='replay')watchView();else if(screenId==='home')portHome();else if(screenId==='roles')roles();else if(screenId==='pick')pick();else if(screenId==='play'||screenId==='strike'){board();if(screenId==='strike')buttons=[]}else if(screenId==='result')finish();else lobbyView();g.restore();front.drawImage(surface,0,0,canvas.width,canvas.height)
}
function frame(now){
 time=now/1000;if(screenId==='strike'&&now>=finishAt)result();if(screenId==='replay')replayAt=Math.min(historyFrames.length-1,replayAt+Math.min(200,now-stamp)*TICKS_PER_SECOND/5000);
 if(screenId==='play'&&(!quit||online)&&!choosing810()){
 if(!side&&(drag||Object.keys(keys).length))steer(false);var delta=Math.min(150,now-stamp);clock+=delta;
 while(clock+1e-7>=1000/TICKS_PER_SECOND&&screenId==='play'){
 clock=Math.max(0,clock-1000/TICKS_PER_SECOND);
 if(fire88&&(ghost||s).direct&&!(ghost||s).hero.atk&&!fire88.cancel&&time-fire88.start>.075){
  use(20,fire88.dx,fire88.dy);fire88.used=true;
  if(s.over&&!online){finishBlow();break}
 }
 broadcast(false);if(!historyFrames.length||s.t-historyFrames[historyFrames.length-1].t>=5)historyFrames.push(JSON.parse(JSON.stringify(s)));if(!online||host){
 if(s.over&&!online){finishBlow();break}
   if(!online)Tide.bot(s,1-side,s.trip?s.trip.f>35:hard);
 Tide.step(s);if(s.joined&&s.trip&&s.trip.k)logGiant819();
 if(choosing810()){clock=0;cast=drag=fire88=null;keys={};lastDir="";order(0,0,0);break}
 if(online&&(s.t%(route==='WS'?3:2)===0||s.over))pack();
 if(s.over){if(online)wire.sure({m:match,s:s,a:recv});finishBlow()}
 }else{
 if(ghost&&!ghost.over&&ghost.t<s.t+6)Tide.step(ghost);
 if(++lag%3===0){monitor820(now);sendOrders()}
 if(now-netAt>12000)leave('판정 신호가 12초간 도착하지 않았습니다')
 }
 }
 }
 stamp=now;tune817();if(now-lastDraw>=(calm&&screenId!=='play'?32:14)){lastDraw=now;draw()}requestAnimationFrame(frame)
}
function loc(e){var r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*480/r.height}}
var cast=null,keys={},lastDir='',lastMove=0;
function steer(force){
 if(choosing810()||quit||screenId!=='play'||side)return;
 var x=drag?drag.dx:((keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0))*32;
 var y=drag?drag.dy:((keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0))*32;
 var n=Math.hypot(x,y),k=n<6?0:100/Math.max(n,24);
 x=Math.round(x*k);y=Math.round(y*k);
 var dir=x+','+y,now=performance.now();
 if(force||dir!==lastDir&&now-lastMove>32||n&&now-lastMove>160){order(0,x,y);lastMove=now;lastDir=dir}
}
function use(k,x,y){
 if(choosing810()||quit||screenId!=='play')return;
 order(k,x||0,y||0)
}
canvas.onpointerdown=function(e){
 e.preventDefault();if(!audio)try{audio=new(window.AudioContext||window.webkitAudioContext)()}catch(ignore){}if(audio&&audio.state==='suspended')audio.resume();
 prime814();if(tap)return;var p=loc(e),i;
 for(i=buttons.length-1;i>=0;i--){var b=buttons[i];if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){beep(560,.065);
 if(side&&screenId==='play'&&!quit&&b.y===345&&b.w===97&&(b.x===288||b.x===388))commandStart(e,b.x===288?10:4);
 b.f();return}}
 if(choosing810()||quit||screenId!=='play'||p.y<51)return;
 var state=ghost||s;
 if(side){
 if(p.y>=343)return;var tag=state.trip&&state.trip.crab&&state.trip.crab.due?anchorButton(state.trip.crab.anchor):null,onTag=tag&&p.x>=tag.x&&p.x<=tag.x+tag.w&&p.y>=tag.y&&p.y<=tag.y+tag.h;p.x=(p.x-viewX)/viewScale;p.y=((p.y-viewY)/viewScale-34)/.81;
 if(state.trip&&state.trip.crab&&state.trip.crab.due&&(aim<0&&Tide.d(p,state.trip.crab.anchor)<80||onTag)){aim=-1;order(17,0,0);if(!state.trip.crab.sent){hint='병사를 먼저 소환하세요';hintEnd=state.t+30}return}
 if(state.trip&&state.trip.land>state.t&&aim<0&&Tide.d(p,{x:410,y:state.trip.lane})<101){order(10,410,state.trip.lane);return}
 if(aim<0){
 var pick=state.teams.findIndex(function(u){return u.hp&&Tide.d(p,u)<31});
 if(pick>=0){commandStart(e,11+pick);return}
 if(Tide.d(p,state.chief)<34){commandStart(e,4);return}
 }
 order(aim<0?selected:aim,p.x,p.y);aim=-1;return
 }
 if(state.direct&&!fire88&&Math.hypot(p.x-587,p.y-356)<45){
  canvas.setPointerCapture(e.pointerId);fire88={id:e.pointerId,x:p.x,y:p.y,dx:0,dy:0,start:time,used:false};return
 }
 if(p.x>630&&p.y>364&&!cast){
 canvas.setPointerCapture(e.pointerId);
 // At the end of the claw tell the tap itself is the dodge. No second cast on release.
 if(p.x<739&&state.trip&&!state.trip.k&&state.trip.crab&&state.trip.crab.due>state.t&&state.trip.crab.due-state.t<=10&&!state.cd[0]){
  use(1,0,0);return
 }
 cast={id:e.pointerId,k:p.x<739?1:p.x<849?2:3,x:p.x,y:p.y,dx:0,dy:0};return
 }
 var all=state.teams.concat(state.chief),touch={x:(p.x-viewX)/viewScale,y:(p.y-viewY)/viewScale};
 for(i=0;i<all.length;i++)if(all[i].hp&&Tide.d(touch,all[i])<39&&p.x>335){order(4,all[i].id,0);return}
 if(!drag){canvas.setPointerCapture(e.pointerId);drag={x:p.x,y:p.y,dx:0,dy:0,id:e.pointerId}}
};
canvas.onpointermove=function(e){if(fire88&&e.pointerId===fire88.id){fireMove88(e);return}if(tap&&tap.id===e.pointerId){commandMove(e);return}
 var a=cast&&cast.id===e.pointerId?cast:drag;
 if(!a||a.id!==e.pointerId||quit)return;
 var p=loc(e),v=Tide.d(p,a),r=Math.min(1,36/(v||1));
 a.dx=(p.x-a.x)*r;a.dy=(p.y-a.y)*r;if(a===drag&&v>60){a.x=p.x-a.dx*60/36;a.y=p.y-a.dy*60/36}
 if(a===cast){if(e.getCoalescedEvents)e.getCoalescedEvents().forEach(function(m){if(Tide.d(loc(m),a)>=22)a.aimed=true});if(v>=22)a.aimed=true;a.cancel=a.aimed&&v<14;if(a.cancel)a.dx=a.dy=0}
 if(a===drag){if(v>=6)a.moved=true;steer(false)}
};
function lift(e){
 if(fire88&&fire88.id===e.pointerId){
  if(e.type==='pointerup'&&!quit&&!fire88.used){fireMove88(e);if(!fire88.cancel)use(20,fire88.dx,fire88.dy)}
  fire88=null;return
 }if(tap&&tap.id===e.pointerId){commandEnd(e);return}
 if(cast&&cast.id===e.pointerId){
 if(e.type==='pointerup'){if(Number.isFinite(e.clientX)&&Number.isFinite(e.clientY))canvas.onpointermove(e);if(!cast.cancel)use(cast.k,cast.dx,cast.dy)}cast=null
 }
 if(drag&&drag.id===e.pointerId){var tapX=drag.x,tapY=drag.y,moved=drag.moved;drag=null;steer(true);if(!moved&&!s.duel&&e.type==='pointerup'){(ghost||s).teams.concat((ghost||s).chief).forEach(function(u){if(u.hp&&Tide.d(u,{x:tapX,y:tapY})<38)order(4,u.id,0)})}}
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=lift;
window.addEventListener('keydown',function(e){if(choosing810()||screenId!=='play'||side||e.repeat)return;var k=e.key.toLowerCase();if(k==='f'&&s.direct){use(20,0,0);return}keys[k]=1;if(k===' '||k==='q'||k==='e')use(k===' '?1:k==='q'?2:3);else steer(true)});
window.addEventListener('keyup',function(e){delete keys[e.key.toLowerCase()];steer(true)});
window.addEventListener('blur',function(){commandEnd();fire88=null;drag=cast=null;keys={};steer(true)});
field.onkeydown=function(e){if(e.key==='Enter'&&/^[a-z0-9]{3,8}$/i.test(field.value.trim()))lobby('join')};
requestAnimationFrame(frame);



// Kenney Impact Sounds CC0 https://kenney.nl/assets/impact-sounds
var bank814,loading814=false;
function prime814(){
 if(!audio||!sound||loading814||bank814||!audio.decodeAudioData)return;
 loading814=true;
 try{
 var raw=atob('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VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/o6U7SsTMju/4fgc3kdjqL3/4xw1SeTKof5oZ//OUxBwAAANIAUAAAJuBqiwGstAepl5ugyAHblgbs+BYGBwGH1umpgNQmA0AQDbpwM+bACV/oLd1QNMYAyBAAZABrU4GpVgaEH/ZbuqwdoDBDgDjAGnOgZcmAoXE4//dVuBQkBpBQBR9MSmBliAGKEAMBAMSD//2/4NlhZWBjhQGIEAMBAMSDBtmGMwMMCAwAALHAAg/////+DZsMFgYgEAEADBAAwMLDw6cG2ANqBjAAIODcYYzBswDYM///////wxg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AElAEkwMESBAEAw4EDFCP5PmBomcJw8HGAsHAaABY6FiwbSDbGj/SMDRzQqOgaBkYQlDEIf4SMQhEIA9MY//9Ogt603ZM+JQD5xtiqE5ilhOo0hBYQlGOEJv//33/8ao6B1DljKEwOMZglh6HYOEgxOjmkC///////zExOGZ0wL6Zobnzx82NUi8YqMjrQqYbshzxG2YoUXtLQr1bksKmKkSumil//OUxBcwY/IUAdlYAFNrlTFka5VBXFqQ9NrlTFEEGIEo+lQ7kwIQAR1FI7VkjZ42gPR3Xw51yibGxsevg2JzCUO49LYG4PSxKHcek7A3B6OpE4807BKD0dh1tbpGx2uW1+1E635RNXmpq2HSajttE1bDpJI7TyJ2odJqanpbudtRdf//DnO+HHqSPO2wkbU49cthI2a51y3SNm/zW5za//5a2v2ttra7lE1trah0omrpbxe1E9rBZUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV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VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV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qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqq//OUxBwAAANIAAAAAKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqq//OUxBwAAANIAAAAAKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqq//OUxBwAAANIAAAAAKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqq//OUxBwAAANIAAAAAKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqq//OUxBwAAANIAAAAAKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqq//OUxBwAAANIAAAAAKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqq//OUxBwAAANIAAAAAKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqq//OUxBwAAANIAAAAAKqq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6FJg2AhsohoCQCeg24SFTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAcAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVV//OUxBwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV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p/NgklVGkSkvVHJVeUcS3CRMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqq//OUxOYyfDnVlspMRKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqq//OUxBwAAANIAAAAAKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq'),a=new Uint8Array(raw.length);
 for(var i=0;i<a.length;i++)a[i]=raw.charCodeAt(i);
 audio.decodeAudioData(a.buffer,function(buf){bank814=buf},function(){loading814=false})
 }catch(e){loading814=false}
}
function sample814(i,v,r,d,len){
 if(!bank814||!sound||!audio||audio.state==='closed')return false;
 var o=audio.createBufferSource(),g1=audio.createGain(),t=audio.currentTime+d;
 o.buffer=bank814;o.playbackRate.value=r;o.connect(g1);stereo817(g1,audio.destination,sample814.pan||0);
 g1.gain.setValueAtTime(v,t);g1.gain.setValueAtTime(v,t+len*.58/r);g1.gain.exponentialRampToValueAtTime(.0001,t+len/r);
 o.start(t,.046+i*.6,len);return true
}
function voice814(f){
 if(!bank814||!sound)return;
 var mine=f[8]!==3,k=weight(f),pitch=.92+.042*(f[0]%5),key=mine?'strike':'hurt';
 if(!f[10]&&time-voice814[key]<.087)return;
 voice814[key]=time;
 if(mine){
 sample814(k===3?1:f[0]%2?9:0,.43,pitch,0,.36);
 sample814([2,6,5,8][s.role],.32,k===3?.72:pitch,.013,.44);
 if(k===3)sample814(3,.24,.8,.04,.52)
 }else{
 sample814(4,.52,.78,0,.43);sample814(8,.43,.72,.02,.42)
 }
 if(f[10]){sample814(11,.41,.82,.02,.52);if(mine)sample814(7,.3,1.42,.13,.54)}
}
function mark814(b){
 var u=Tide.nearest(b),h=b.hero;
 if(!u.hp)return;
 var inRange=Tide.d(h,u)<=Tide.jobs[b.role][5];
 oval(u.x,u.y+15,31,11,'#ff5e302c',ink,4);
 oval(u.x,u.y+15,31,11,null,inRange?'#ffbc38':milk,2.4)
}
function hits814(b){
 var h=b.hero,c=b.chief,target=Tide.nearest(b);
 b.teams.concat(c,h).forEach(function(u){
 if(!u.hp)return;
 var me=u===h,boss=u===c,x=u.x,y=u.y-(me||boss?55:42);
 if(boss&&Math.abs(x-h.x)<64&&Math.abs(u.y-h.y)<26)y-=29;
 if(boss&&Math.abs(x-h.x)<64&&Math.abs(y-h.y)<49)x+=x<h.x?-66:66;
 if(boss&&b.duel&&b.duel.elite&&x*viewScale+viewX>572&&y*viewScale+viewY<143)y=u.y+39;
 if(y*viewScale+viewY<89){y=u.y+33;if(boss&&Math.abs(x-h.x)<65&&Math.abs(y-h.y+55)<45){x+=x<h.x?-57:57;y=u.y+12}}
 var w=me||boss?54:37;
 box(x-w/2,y,w,5,ink,ink,2);box(x-w/2,y,w*u.hp/u.max,5,me?'#39ffcf':'#ff4658');
 if(boss){
 poly([x-11,y-17,x-5,y-12,x,y-20,x+5,y-12,x+11,y-17,x+8,y-5,x-8,y-5],'#ffbf29',ink,1.5)
 }else if(me||target===u){
 tag(x-15,y-19,30,16,ink);text(me?'나':'표적',x,y-11,12,me?aqua:gold)
 }
 });
 b.fx.forEach(function(f){sparks(f,(b.t-f[1])/15,f[4],f[5])});if(b.duel)feet816(b);if(!b.over){var sh=b.shatter817,hp=b.hero;
 if(!calm&&sh&&b.t-sh.t<12){var radius=18+(b.t-sh.t)*3;for(var ii=0;ii<8;ii++){var ang=ii*Math.PI/4;poly([sh.x+radius*Math.cos(ang),sh.y+radius*Math.sin(ang),sh.x+(radius+12)*Math.cos(ang),sh.y+(radius+12)*Math.sin(ang)],null,'#a5fcff',4)}}
 }
}
function hud814(b){
 var h=b.hero,c=b.chief,u=Tide.nearest(b),dist=Tide.d(h,u),reach=Tide.jobs[b.role][5],boss=u===c,
 name=boss?'대장':Tide.army[u.kind][0]+'병',recent=b.events814.slice().reverse(),alive=recent.filter(function(f){return b.t-f[1]<26});
 var focus=b.shield814?'방패병부터 처치하세요':b.breach&&b.t-b.breach<66?'방패 파괴!  대장을 공격하세요':b.trip.crab?'갑각왕 격파':'왕관을 쓴 대장을 격파하세요';
 var tip=dist>reach?'왼쪽을 끌어 '+name+'에게 접근':b.direct?'공격 버튼을 길게 누르세요':name+' 자동 공격 중';
 if(b.open814>b.t)tip='대장 무방비  ·  지금 공격하면 피해 2배';
 if(b.miss>b.t)tip='사거리 밖입니다  ·  더 가까이!';
 if(!(b.open814>b.t)&&b.grew&&b.t-b.grew<58)tip=['공격력 +16%',b.duel?'회피 대기시간 단축':'주변 적에게도 추가 피해','필살기 즉시 충전'][b.path.length-1]+'  ·  체력 회복';
 if(b.teams.concat(c).some(function(v){return v.hp&&v.wind&&Math.hypot(v.ax-h.x,v.ay-h.y)<v.rad})||b.blasts.some(function(a){return Math.hypot(h.x-a[0],h.y-a[1])<a[3]}))tip='위험!  빗금 밖으로 회피';
 if(b.duel&&b.duel.elite&&!b.over)sealHud818(b);
 if(b.duel){deck816(b);var hint815=advice815(b);if(hint815){tip=hint815[1];focus=hint815[0]}}
 text(focus,b.duel?317:364,418,b.duel?20:22,milk);text(tip,b.duel?317:364,451,b.duel?16:19,tip.indexOf('위험')===0?'#ff9273':gold);
 var tx=u.x*viewScale+viewX,ty=u.y*viewScale+viewY;
 if(!b.over&&(tx<46||tx>914||ty<72||ty>373)){
 var left=tx<46,px=left?76:tx>914?884:tx,py=Math.max(105,Math.min(300,ty));
 tag(px-60,py-19,120,38,ink);text(name,px,py,20,gold);at(px,py,1,Math.atan2(ty-py,tx-px),function(){poly([63,-9,78,0,63,9],'#ffcf50',ink,2)})
 }
 var rows=[0,0],used={};
 alive.forEach(function(f){
 var taken=f[8]===3?1:0,age=(b.t-f[1])/26;
 if(used[f[8]]||rows[taken]>=2)return;
 used[f[8]]=true;
 var x=Math.min(850,Math.max(104,viewX+viewScale*f[4]+(f[4]<f[2]?-1:1)*(taken?128:102))),y=Math.min(305,Math.max(98,viewY+viewScale*f[5]-48-rows[taken]++*44))-(calm?0:23*age);
 if(b.duel&&b.duel.elite&&x>565&&y<134){x=Math.max(110,viewX+viewScale*f[4]-128);y=Math.max(97,y)}
 var col=taken?'#ff7365':'#ffd44f',scale=calm?1:1+.26*Math.max(0,1-age*4);
 g.save();g.globalAlpha=Math.min(1,4*(1-age));g.translate(x,y);g.scale(scale,scale);
 var amount=f[6];
 if(b.hunt814)alive.forEach(function(q){if(f[8]===q[8]&&f[0]>q[0]&&f[1]-q[1]<=4)amount+=q[6]});
 var value=(taken?'피격 −':f[10]?'격파  ':'')+amount;
 g.font=(taken||f[10]?25:f[7]?38:31)+'px Ink,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=6;g.strokeStyle=ink;g.strokeText(value,0,0);g.fillStyle=col;g.fillText(value,0,0);g.restore()
 });
 var sh=b.shatter817,msg=b.leech817>b.t&&b.heal817?'+'+b.heal817:b.far817>b.t?'원거리 명중':b.parry817>b.t?'회피 충전':sh&&b.t-sh.t<18?'쇄빙':'';
 if(msg&&!b.over){tag(20,66,136,34,ink);text(msg,88,83,18,aqua)}
 var kill=recent.find(function(f){return f[10]&&f[8]!==3&&b.t-f[1]<44});
 if(!msg&&kill&&kill[8]!==2){tag(18,68,177,38,ink);text((kill[11]==='거신'?'거신':kill[11]+'병')+' 처치  ×'+b.kills,106,87,20,gold)}
}

function shore815(b){
 var w=1314,h=686;
 box(-400,-250,2150,1250,'#115b6b');
 for(var i=0;i<16;i++)for(var j=0;j<8;j++)pathWave(i*140-350+j%2*47,j*145-185,'#287887');
 g.save();g.scale(w/960,h/480);harbor88(false,0);g.restore();
 g.setLineDash([8,11]);rim(127,100,1060,488,null,'#86563261',2);g.setLineDash([]);
 b.duel.barrels.forEach(function(v){
 if(v.flight){
  var f=v.flight,arc=calm?0:42*Math.sin(Math.PI*(b.t-f.t)/(f.end-f.t));
  oval(v.x,v.y+6,15,6,'#32162833');oval(f.tx,f.ty,22,11,null,'#92532e',2)
 }
 at(v.x,v.y-(v.flight?arc:0),1,v.flight&&!calm?(b.t-v.flight.t)*.48:0,function(){
  oval(4,12,24,8,'#2b17294d');
  if(v.gone){oval(0,4,22,10,'#7f4d3336');return}
  var p='#41243a';rim(-15,-22,30,39,'#bc3529',p,2);
  box(-10,-19,4,31,'#f97e42');box(8,-18,5,30,'#7d2327');
  oval(0,-22,15,5,'#fa9147',p,2);
  poly([-14,-13,0,-10,14,-13],null,p,4);poly([-14,10,0,13,14,10],null,p,4);
  oval(0,-1,8,8,'#342139');poly([-4,-5,4,3],null,milk,2);poly([4,-5,-4,3],null,milk,2);
  path('M0 -22 Q-3 -33 7 -32',null,ink,3);star(8,-33,5,'#ffca38')
 })
 })
}
function danger815(b){if(b.over)return;
 var c=b.chief,a=b.duel.attack,l=b.duel.last,t=b.t;
 if(b.duel.leap){var z=b.duel.leap;oval(z.tx,z.ty,46,21,'#e2a32137',ink,3);oval(z.tx,z.ty,39,17,null,'#ffcc43',3)}
 if(a){
 var p=Math.min(1,(t-a.t)/(a.due-a.t)),col='#a5192b';
 if(a.kind===0)warn(a.x,a.y,95,p,false);
 if(a.kind===1){
  mTarget815(b,a);
  at(a.ox,a.oy,1,Math.atan2(a.y-a.oy,a.x-a.ox),function(){
   var w=Tide.d(a,{x:a.ox,y:a.oy});
   g.lineCap='round';poly([0,0,w,0],null,'#a71d354a',96);
   poly([0,-48,w,-48],null,col,3);poly([0,48,w,48],null,col,3);
   for(var i=23;i<w;i+=45)poly([i-12,-16,i+3,0,i-12,16],null,i<w*p?'#ad1126':'#fff2c6',5);
  })
 }
 if(a.kind===2){
  g.beginPath();g.arc(a.x,a.y,200,0,Math.PI*2);if(!a.outer)g.arc(a.x,a.y,82,0,Math.PI*2,true);g.fillStyle='#ef2c4354';g.fill('evenodd');
  oval(a.x,a.y,200,200,null,col,3);oval(a.x,a.y,82,82,a.outer?null:'#23cdae33',a.outer?null:'#14786f',4);
  if(a.outer){oval(a.x,a.y,207,207,null,aqua,6);for(var z=0;z<8;z++)at(a.x,a.y,1,z*Math.PI/4,function(){poly([209,-10,222,0,209,10],null,ink,7);poly([209,-10,222,0,209,10],null,aqua,4)})}
  ring(a.x,a.y,a.outer?200:88,p,col);
 }
 }
 if(l&&t-l.t<12){
  var q=(t-l.t)/12;g.save();g.globalAlpha=1-q;
  var z=l.kind===2?82+118*q:l.kind===0?95*q:42*q;
  oval(l.x,l.y,z,z,null,l.hit?'#bb2433':'#fffbe1',6);
  for(var i=0;i<9;i++)at(l.x,l.y,1,i*6.28/9,function(){poly([z,0,z+16,4,z+9,-4],l.hit?'#c84a29':'#ffe191',ink,1)});
  g.restore()
 }
 if(b.duel.burst&&t-b.duel.burst.t<19){
 var v=b.duel.burst,y=(t-v.t)/19;
 g.save();g.globalAlpha=1-y;
 for(var n=0;n<11;n++)at(v.x,v.y,1,n*6.28/11,function(){oval(60*y,0,15+8*y,12,'#f4782c','#aa3727',2);oval(47*y,0,11,9,'#ffdf74')});
 g.restore()
 }
}
function advice815(b){if(b.over)return b.over===1?['대장 처치','항로를 확보했습니다']:['패배','다시 도전하세요'];
 var m=b.duel,a=m.attack,h=b.hero,c=b.chief;
 if(b.shield814)return null;
 if(m.plates&&a&&a.kind===m.route){if(a.kind===0)return ['내려찍기  ·  정밀 회피',Tide.danger816(a,h)?a.due-b.t<=7?'지금 회피!':'발밑이 금색일 때 회피':'다음 내려찍기 때 원 안에서 회피'];if(a.kind===1)return ['돌진  ·  폭약통 차단',m.throwing?'차단 준비 완료':Tide.keg816(b)?'금색 차단 버튼을 누르세요':'옆으로 회피하세요'];if(a.outer)return ['고리  ·  바깥 탈출',Tide.d(c,h)>=200?'여기서 기다리세요':'대장 반대쪽으로 회피하세요'];return ['고리  ·  중심 점령',Tide.d(c,h)<=82?'이 안에서 공격하세요':'대장에게 바짝 붙으세요']}
 if(m.leap)return ['대장이 이동합니다','착지 지점을 따라가세요'];
 if(a){
  if(a.kind===1)return m.throwing?['폭약통 배치','돌진 경로에서 벗어나세요']:['대장 돌진',Tide.keg816(b)?'옆으로 피하거나 폭약통으로 차단':'화살표를 가로질러 피하세요'];
  if(a.kind===2)return ['고리 공격',Tide.d(c,h)<=82||Tide.d(c,h)>=200?'여기는 안전합니다  ·  공격하세요':'청록색 안쪽으로 파고드세요'];
  return Tide.danger816(a,h)?['내려찍기','붉은 원 밖으로 피하세요']:['내려찍기','안전합니다  ·  공격하세요']
 }
 if(b.open814>b.t)return [m.last.trap?'돌진 차단 성공':m.last.perfect?'정밀 회피  ·  피해 2.5배':'반격 기회  ·  피해 2배',b.cd[1]?'지금 집중 공격하세요':['돌진 베기  ·  대장에게 돌진','관통 사격  ·  다시 사용 가능','얼음 폭풍  ·  대장에게 설치','흡수 강타  ·  두 번 눌러 마무리'][b.role]];
 if(b.breach&&b.t-b.breach<60)return null;
 if(m.last&&m.last.hit&&b.t-m.last.t<31)return ['대장에게 피격',['원 밖으로 피하세요','진행 방향 옆으로 회피','안쪽은 안전합니다'][m.last.kind]];
 if(b.power>=100)return ['필살기 준비 완료','오른쪽 필살기로 대장에게 돌진'];
 return null
}
function pose815(b,u){if(b.over)return;
 if(calm)return;
 var a=b.duel.attack,k=0,r=0;
 if(u===b.chief&&b.duel.leap)g.translate(0,-48*Math.sin(Math.PI*(b.t-b.duel.leap.t)/17));
 if(u===b.chief&&a){k=Math.min(1,(b.t-a.t)/(a.due-a.t))*.15;r=a.kind===1?(b.t>=a.due?.3:-.17)*(a.x>u.x?1:-1):0}
 else if(u===b.chief&&b.open814>b.t){k=.15;r=-.18}
 else if(u.sw){k=-.08*Math.sin(Math.PI*Math.min(1,u.sw/8));r=(u.x>b.hero.x?-1:1)*.12*(u.sw-3)/4}
 if(k||r){g.translate(u.x,u.y+13);g.rotate(r);g.scale(1+k*.45,1-k);g.translate(-u.x,-u.y-13)}
}
function sound815(b){
 var m=b.duel,a=m.attack;
 if(sound815.state!==b){sound815.state=b;sound815.cue=0;sound815.hit=0}
 if(m.burst&&sound815.burst!==m.burst){sound815.burst=m.burst;sample814(3,.37,.65,0,.4)}
 if(a&&sound815.cue!==a.due){
 sound815.cue=a.due;sample814([6,3,7][a.kind],.28,[.64,.9,1.14][a.kind],0,.52);
 if(a.kind===1)sample814(6,.27,.75,.18,.4)
 }
 if(m.last&&m.last.t!==sound815.hit){
 sound815.hit=m.last.t;
 if(m.crack===m.last.t){sample814(4,.45,.79,0,.45);sample814(7,.4,m.plates?1.13:1.55,.09,.46)}
 else if(m.last.perfect){sample814(2,.26,1.45,0,.38);sample814(7,.23,1.7,.08,.42)}
 if(m.last.trap){sample814(4,.48,.67,0,.52);sample814(5,.3,.78,.065,.52)}
 if(!m.last.hit&&!m.last.perfect)sample814(7,.2,1.6,.06,.52)
 }
}

function mTarget815(b,a){
 var x=a.x-a.ox,y=a.y-a.oy;
 b.duel.barrels.forEach(function(v){
  if(v.gone||v.flight)return;
  var k=Math.max(0,Math.min(1,((v.x-a.ox)*x+(v.y-a.oy)*y)/(x*x+y*y||1)));
  if(Math.hypot(v.x-a.ox-k*x,v.y-a.oy-k*y)<54){
   oval(v.x,v.y-6,28,31,null,ink,5);oval(v.x,v.y-6,28,31,null,'#ffd44f',3)
  }
 })
}

function deck816(b){if(b.over)return;
 var m=b.duel,h=b.hero,a=m.attack,v=Tide.keg816(b),n=m.barrels.filter(function(p){return !p.gone&&!p.flight}).length;
 var ready=v&&!m.throwing&&!b.shield814&&(a||b.open814-b.t>=6);
 if(!n)return;
 var x=540,y=430;
 if(ready){
  rim(x-61,y-29,122,58,'#fac451',ink,3);
  text(a?'돌진 차단':'폭약 투척',x,y-8,20,ink);
  text('폭약통  × '+n,x,y+13,15,ink);
  zone(x-61,y-29,122,58,function(){use(22,0,0)})
 }else{
  rim(x-49,y-18,98,36,'#0a2639','#396074',2);text('폭약통  × '+n,x,y,17,'#cee7df')
 }
}
function feet816(b){if(b.over)return;
 var h=b.hero,m=b.duel,a=m.attack;
 if(a&&b.t<a.due){
  var left=a.due-b.t,hot=left<=7&&!b.cd[0],r=35;
  var safe=!Tide.danger816(a,h);if(m.plates&&a.kind===2&&m.route===2&&!a.outer)safe=Tide.d(b.chief,h)<=82;
  var hue=safe?'#39ffcf':hot?'#ffe057':'#ff6e5f';
  var pos=1-left/(a.due-a.t);
  g.save();g.translate(h.x,h.y+28);g.scale(1,.72);
  g.beginPath();g.arc(0,-22,r,.19*Math.PI,.81*Math.PI);g.lineWidth=7;g.strokeStyle=ink;g.stroke();
  g.beginPath();g.arc(0,-22,r,.19*Math.PI,(.19+.62*pos)*Math.PI);g.lineWidth=4;g.strokeStyle=hue;g.stroke();
  g.restore();
  if(hot&&!safe&&!m.throwing){
   tag(h.x-25,h.y+42,50,18,ink);text('회피!',h.x,h.y+51,14,hue)
  }
 }else if(b.open814>b.t&&m.last){
  var c=b.chief,k=(b.open814-b.t)/(b.open814-m.last.t);
  var x=c.x,y=c.y+33;if(y*viewScale+viewY>360)y=c.y-87;
  if(y*viewScale+viewY<68)return;
  tag(x-36,y-10,72,22,ink);text(m.last.perfect?'반격 ×2.5':'반격 ×2',x,y,13,'#ffe264');
  box(x-32,y+9,64*k,3,'#ffc34b')
 }
}

// A short original 6/8 score. Schedule ahead of the render clock, never in simulation.
var score817=null,music817=readPort('ew.music817',true);
function stereo817(node,dest,x){
 if(audio.createStereoPanner){
  var pan=audio.createStereoPanner();pan.pan.value=Math.max(-.78,Math.min(.78,x));node.connect(pan);pan.connect(dest)
 }else node.connect(dest)
}
function tune817(){
 if(!audio||!audio.createBiquadFilter||audio.state!=='running')return;
 var enabled=music817&&sound&&!quit&&screenId==='play'&&!document.hidden;
 var now=audio.currentTime;
 if(!enabled){
  if(score817){score817.bus.gain.setTargetAtTime(0,now,.035);score817=null}
  return
 }
 if(!score817||score817.game!==match){
  var bus=audio.createGain();bus.gain.value=.57;bus.connect(audio.destination);
  score817={bus:bus,next:now+.04,i:0,owner:s,game:match}
 }
 var q=score817;
 if(q.next<now)q.next=now+.012;
 function pluck(t,n,len,amp,x,bass){
  var o=audio.createOscillator(),a=audio.createGain(),f=audio.createBiquadFilter();
  o.type=bass?'triangle':'sawtooth';o.frequency.value=440*Math.pow(2,(n-69)/12);
  f.type='lowpass';f.frequency.setValueAtTime(bass?550:2180,t);f.frequency.exponentialRampToValueAtTime(bass?120:460,t+len*.6);
  a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(amp,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(f);f.connect(a);stereo817(a,q.bus,x);o.start(t);o.stop(t+len+.02)
 }
 while(q.next<now+.19){
  var i=q.i++,bar=Math.floor(i/6)%8,k=i%6,root=[38,34,41,36,38,31,34,33][bar],beat=q.next;
  var hot=s.chief.hp<s.chief.max*.5||s.hero.hp<s.hero.max*.4;
  if(!k||k===3)pluck(beat,root+(k?7:0),.49,.107,-.12,true);
  var melody=[69,0,65,62,0,64,65,0,62,60,0,0,60,65,69,72,0,69,67,0,64,60,0,0,62,0,65,69,74,0,70,0,67,62,0,65,65,62,0,58,60,62,64,0,61,57,0,0][i%48];
  if(melody)pluck(beat,melody,.46,.043,.31,false);
  if(k===2||k===5)pluck(beat,root+19,.18,.034,-.41,false);
  if(hot&&k%3===1)pluck(beat,root+12,.2,.054,.05,true);
  q.next+=.167
 }
}
function chain817(b){
 if(!b.snare)return;
 var a=b.teams[b.snare.i],c=b.teams[b.snare.j],hot=b.t>=b.snare.live,col=hot?'#ff4936':'#ffbf44';
 g.save();g.lineCap='round';poly([a.x,a.y,c.x,c.y],null,hot?'#dd362840':'#ffc95430',48);
 if(!hot)g.setLineDash([8,8]);
 poly([a.x,a.y,c.x,c.y],null,ink,8);poly([a.x,a.y,c.x,c.y],null,col,4);
 g.setLineDash([]);g.restore()
}


function sealHud818(b){
 var m=b.duel,p=m.plates,flash=m.crack!=null&&b.t-m.crack<32;
 var x=733,y=83;
 tag(x-135,y-19,270,38,ink);
 text(flash?(p?'갑옷 파괴  ·  한 번 더':'갑옷 파괴  ·  총공격!'):p?m.route===2?(p===2?'고리 안으로':'고리 밖으로'):goals818[m.route]:'갑옷 파괴 완료',x-114,y,17,flash?gold:milk,'left');
 for(var n=0;n<2;n++){
  var px=x+78+n*32;
  poly([px-11,y-11,px+11,y-11,px+10,y+5,px,y+13,px-10,y+5],n<p?'#436684':'#164339',n<p?'#cfecff':aqua,2);
  if(n>=p)poly([px-6,y,px-2,y+5,px+7,y-6],null,aqua,3)
 }
 if(p&&m.blocked&&b.t-m.blocked<10&&!m.attack){
  tag(617,106,232,27,ink);text('갑옷이 피해를 막았습니다',733,119,16,gold)
 }
}

var fusionNames819={3:'쇄도',5:'철포',9:'성채',6:'속사',10:'파도',12:'별빛'};
var trait819=['방어','가속','사거리','치유'];
function mix819(bits){return trait819.filter(function(v,i){return bits&(1<<i)}).join(' + ')}
function glow819(b){
 var u=b.teams[4],m=u.fused,link=b.link819;
 if(link){
  var a=b.teams[link.i],c=b.teams[link.j];
  g.save();g.setLineDash([9,6]);poly([a.x,a.y+15,c.x,c.y+15],null,ink,6);
  poly([a.x,a.y+15,c.x,c.y+15],null,gold,3);g.restore();
  [a,c].forEach(function(v){oval(v.x,v.y+14,30,12,null,gold,3)})
 }
 if(!m||!u.hp)return;
 var col=['#54d6ff','#ff9c48','#ffe675','#61efb0'],age=b.t-b.joined;
 g.save();var k=0;
 for(var i=0;i<4;i++)if(m&(1<<i)){
  var x=u.x+(k++?30:-30),y=u.y+14;
  oval(x,y,12,14,ink,col[i],2);
  if(i===3){box(x-7,y-2,14,4,col[i]);box(x-2,y-7,4,14,col[i])}
  else if(i===0)poly([x-6,y-6,x+6,y-6,x+5,y+3,x,y+8,x-5,y+3],col[i]);
  else if(i===1)poly([x+4,y-9,x-6,y,x,y,x-4,y+9,x+7,y-2,x,y-2],col[i]);
  else{oval(x,y,7,7,null,col[i],2);oval(x,y,2,2,col[i])}
 }
 if(!calm&&age<17){
  g.globalAlpha=1-age/17;
  for(var z=0;z<9;z++)at(u.x,u.y,1,z*Math.PI*2/9,function(){var l=30+age*2;poly([l,0,l+14,-5,l+22,0,l+14,5],gold,ink,1)})
 }
 if(m&4&&u.sw){g.globalAlpha=.7;poly([u.x,u.y,u.ax,u.ay],null,ink,7);poly([u.x,u.y,u.ax,u.ay],null,gold,4)}
 if(b.healed819&&b.t-b.healed819.t<22){var p=b.healed819;g.globalAlpha=1;text('+'+p.n,p.x+32,p.y-32,19,col[3])}
 g.restore()
}
