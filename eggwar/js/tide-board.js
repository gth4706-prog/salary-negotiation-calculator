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
  if(Tide.twins(b))info='거신 합체 · 정예 2명 소모';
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
 else text('병사나 전체 버튼을 끌어 이동',816,370,16,milk);
 Tide.army.forEach(function(z,i){
  var x=12+i*124,u=b.teams[i],cost=z[1],giant=b.trip?450:900,wait=i===4&&b.t<giant,full=i===4?b.bossUsed:u.hp&&u.rank===2;
  var merge=i===4&&Tide.twins(b);
  if(merge){cost=2;wait=false}
  var active=aim===5+i,enabled=b.energy>=cost&&!wait&&!full;
  var sub=merge?'합체':wait?Math.ceil((giant-b.t)/rate810())+'초 후':full?i===4?'소환 완료':'정예':active?'배치 중':u.hp?'진화 ↑':enabled?'소환':'충전 중';
  panel(x,406,120,66,active,enabled);
  oval(x+27,436,20,20,night,active?ink:enabled?brass:'#546b70',1.5);
  g.save();
  if(!enabled&&!full)g.globalAlpha=.61;
  pirate(x+27,441,.36,i===4,false,0,0,[5,3,1,6,7][i]);
  g.restore();
  if(u.hp){
   star(x+(u.rank===2?20:27),456,8,brass);
   if(u.rank===2)star(x+34,456,8,brass)
  }
  text(z[0],x+69,426,18,active?night:enabled||full?pale:muted);
  oval(x+101,425,11,11,night,enabled||active?brass:'#537173',1);
  text(cost,x+101,426,16,enabled||active?gold:muted);
  text(sub,x+80,453,17,active?night:full?brass:enabled?aqua:muted);
  zone(x,404,120,72,function(){
   if(!enabled){hint=wait?'거신은 '+Math.ceil((giant-b.t)/rate810())+'초 후 합류':full?'이미 최종 단계':'지휘력 '+(cost-b.energy)+' 부족';hintEnd=b.t+36;return}
   if(merge){order(21,0,0);aim=-1;return}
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
  text(fuse?(perfect?'지금!':fuse<3?'자동 폭발':'금색에 터치'):cd?(Math.ceil(cd*10/rate810())/10).toFixed(1)+'초':active?'위치 선택':'준비',x+98,449,16,active?night:cd?milk:aqua);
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
  else text(i===2?b.power+'%':(cd/rate810()).toFixed(1),x,y-9,24,milk);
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
 if(choosing810()){rim(166,349,346,43,ink,gold,2);text('일시정지  ·  아래 특성 하나를 선택',339,371,19,milk)}else{tag(b.direct?145:208,358,b.direct?208:235,35,ink);text('성장 선택   ·   '+Math.ceil((210-b.t+b.offer)/rate810())+'초',b.direct?249:325,376,17,gold)}
 }else{
 var desc=b.path.map(function(k,i){return Tide.talents[i][k][0]}).join('  ·  ');
 text(b.follow>b.t?'마무리  '+((b.follow-b.t)/rate810()).toFixed(1)+'초':b.riposte>b.t?'돌진 베기  '+((b.riposte-b.t)/rate810()).toFixed(1)+'초':b.riposteHit>b.t?'반격 성공':b.refund>b.t?'관통 성공 · 재사용 단축':b.miss>b.t?'조금 더 가까이!':b.perfect>b.t?'완벽 회피  ·  반격 준비':desc||'적을 쓰러뜨리고 특성을 선택하세요',360,425,18,gold);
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

var colors=['#2558a7','#13775f','#8150bc','#bd4838','#c94530','#455678','#338979','#8e3d67'];
function fighter(u,b){
 if(!u.hp&&!u.fall)return;
 if(!side)return unitArt(u,b);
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

var contactEnd=0,kickAt=-10,kickX=0,kickY=0,kickPower=0,viewScale=1,viewX=0,viewY=0,rumbleAt=-10;
function hitCamera(){
 var focus=null;
 s.fx.forEach(function(f){
 if(f[0]<=lastFX)return;
 lastFX=f[0];
 if(screenId!=='play'&&screenId!=='strike')return;
 if(!focus||weight(f)>weight(focus))focus=f
 });
 if(focus){
 impact(focus);
 if(!calm&&!online&&screenId==='play'&&weight(focus)===3)contactEnd=time+(focus[9]===8?.052:.038);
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
  text(Tide.army[u.kind][0][0],x-14,p.y,14,u.rank===2?gold:milk)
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
 tag(311,a.lane-21,198,42,ink);text((held?'차단 준비':'병력을 여기로')+'  '+(left/rate810()).toFixed(1),410,a.lane,18,col)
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
 g.save();hitCamera();harbor88(!!(b.trip&&b.trip.crab),b.map);
 if(b.map){oval(480,224,112,112,b.map===1?'#c644302e':'#74cecb88',b.map===1?red:blue,2);text(b.map===1?'화산':'회복',480,320,15,ink)}
 g.save();if(side){g.translate(0,34);g.scale(1,.81)}
 tracks89(b);
 if(side&&aim>=5){rim(404,107,421,227,'#20aca433','#135a69',3);g.setLineDash([9,7]);rim(407,110,415,221,null,milk,2);g.setLineDash([])}
 if(side){
  var pair=Tide.twins(b);
  if(pair){poly([pair[0].x,pair[0].y+9,pair[1].x,pair[1].y+9],null,gold,4);pair.forEach(function(u){oval(u.x,u.y+10,23,10,null,gold,3)})}
 }
 if(side&&selected>=11&&b.teams[selected-11].hp){var sel=b.teams[selected-11];oval(sel.x,sel.y+15,28,11,null,blue)}
 
 if(b.trip){hazards(b);landing(b)}if(b.trip&&b.trip.k)Formation.draw(b);var units=b.teams.concat(c);
 units.forEach(function(u){if(!u.hp)return;if(u.mark&&Tide.d(u,{x:u.tx,y:u.ty})>9){g.setLineDash([5,6]);poly([u.x,u.y,u.tx,u.ty],null,ink,2);g.setLineDash([]);oval(u.tx,u.ty,9,9,red,ink,2)}if(u.wind)warn(u.ax,u.ay,u.rad,1-u.wind/(b.windTicks||10),side)});
 b.blasts.forEach(function(v){warn(v[0],v[1],v[3],1-v[2]/36,side&&!v[5]);icon(3,v[0],v[1],.7,ink)});
 fireGuide88(b);tactics(b,h,units);salvoArt(b);
 if(cast&&!cast.cancel&&cast.k===2&&b.role===1&&!b.cd[1]){
 var line=Tide.aim(b,cast.dx,cast.dy),tone=line.reward?'#ffca43':milk;
 at(h.x,h.y,1,Math.atan2(line.y,line.x),function(){box(0,-54,430,108,line.reward?'#ffbf1844':'#10568544');poly([0,0,430,0],null,ink,5);poly([0,0,430,0],null,tone,2)});
 units.forEach(function(u){if(line.ids.indexOf(u.id)>=0)oval(u.x,u.y,35,35,null,tone,4)})
 }
 if(b.sweep&&b.t-b.sweep.t<9){var z=b.sweep;g.save();g.globalAlpha=(9-b.t+z.t)/10;poly([z.x,z.y,z.tx,z.ty],null,gold,15);poly([z.x,z.y,z.tx,z.ty],null,milk,5);oval(z.tx,z.ty,65+12*(b.t-z.t),50+8*(b.t-z.t),null,gold,5);g.restore()}
 if(b.arrow&&b.t-b.arrow.t<7){var v=b.arrow;poly([v.x,v.y,v.x+430*v.dx,v.y+430*v.dy],null,v.reward?'#ffca43':milk,4)}
 if(b.riposte>b.t)ring(h.x,h.y,39,(b.riposte-b.t)/54,gold);
 var self=side?c:h;units.concat(h).sort(function(a,b){return a.y-b.y}).forEach(function(u){if(u===self)return;var crowded=u!==h&&u!==c&&(Tide.d(u,h)<38||Tide.d(u,c)<38);if(crowded){g.save();g.globalAlpha=.63}fighter(u,b);if(crowded)g.restore()});oval(self.x,self.y+18,34,11,'#52e1c845',ink,5);oval(self.x,self.y+18,34,11,null,aqua,3);fighter(self,b);
 localBars(b,h,c);crew89(b);damageLabels(b);if(side)commandRoute(b);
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
 hp(h,24,'Lv.'+(1+b.path.length)+'  '+(b.trip&&!b.trip.j&&side?Sea.names[b.trip.b]:job[0]),side?'#ff8190':'#59edff');hp(c,561,b.trip&&!b.trip.j&&!side?Sea.names[b.trip.b]:Tide.jobs[b.cap+4][0],side?'#59edff':'#ff8190');
 var secs=Math.ceil(((b.trip?b.trip.limit:2700)-b.t)/rate810());
 cabin811(405,-16,140,72);tack811(418,25,3);tack811(532,25,3);text(Math.floor(secs/60)+':'+('0'+secs%60).slice(-2),475,26,29,secs<=10?red:milk);btn(855,7,92,37,'나가기',function(){quit=true;fire88=drag=cast=null;if(!side)order(0,0,0)},milk,15);
 if(!online&&!diag)text(['입문','적응','표준'][speedPick],352,26,17,aqua);if(online||diag)text((online?route+' '+rtt+'ms':'연습'),352,26,13,milk);
 if(!side)rail811(394,86,false);
 box(24,47,272*Math.min(1,b.xp/Tide.threshold(b)),4,gold);
 if(side)box(0,343,960,55,ink);
 battleNote(b);cue810(b);if(b.trip&&b.trip.crab)crabNote(b);if(side){commander(b)}else{
 var x=drag?drag.x:117,y=drag?drag.y:387;
 g.save();if(Math.hypot(h.x-x,h.y-y)<104)g.globalAlpha=drag?.45:.09;wheel811(x,y);oval(x+(drag?drag.dx:0),y+(drag?drag.dy:0),22,22,brass811,ink);anchor811(x+(drag?drag.dx:0),y+(drag?drag.dy:0),.81,iron811);g.restore();
 if(!choosing810())growth(b);
 if(cast&&cast.aimed){tag(737,323,213,34,ink);text(cast.cancel?'놓으면 취소':'버튼으로 돌아오면 취소',843,340,16,cast.cancel?red:milk)}
 helm(b);tempo(b);trigger88(b);
 }
 if(!(b.trip&&b.trip.crab)&&(b.call>b.t||b.t>1950&&b.t<2000||online&&!host&&performance.now()-netAt>1600)){var msgX=self.y<170?(self.x<480?729:231):480;tag(msgX-135,61,270,34,ink);text(b.call>b.t?Tide.jobs[4+b.cap][1]:b.t>1950&&b.t<2000?'결전 · 지휘력과 필살기 충전':'연결 확인 중',msgX,79,17,gold)}
 if(choosing810()&&!quit)readChoice810(b); if(quit){buttons=[];box(0,0,960,480,'#06161fb0');tag(270,147,420,186,ink);text('이번 판을 끝낼까요?',480,200,24);btn(315,247,155,47,'계속',function(){quit=false},aqua);btn(490,247,155,47,'나가기',function(){leave()},milk);if(online)btn(275,335,410,48,tvLink?'관전 코드  '+(tvCode||'···')+(tvLive?'   연결됨':'')+'    /    종료':'관전 코드 만들기  ·  1명',function(){if(tvLink)stopTV();else tune()},gold,18)}
}

function draw(){
 g.save();g.setTransform(1.5,0,0,1.5,0,0);box(0,0,960,480,ink);
 buttons=[];
 if(screenId==='hunt')huntView();else if(screenId==='tv')tvView();else if(screenId==='chart')chart();else if(screenId==='replay')watchView();else if(screenId==='home')portHome();else if(screenId==='roles')roles();else if(screenId==='pick')pick();else if(screenId==='play'||screenId==='strike'){board();if(screenId==='strike')buttons=[]}else if(screenId==='result')finish();else lobbyView();g.restore();front.drawImage(surface,0,0,canvas.width,canvas.height)
}
function frame(now){
 time=now/1000;if(screenId==='strike'&&now>=finishAt)result();if(screenId==='replay')replayAt=Math.min(historyFrames.length-1,replayAt+Math.min(200,now-stamp)*rate810()/5000);
 if(screenId==='play'&&(!quit||online)&&!choosing810()){
 if(!side&&(drag||Object.keys(keys).length))steer(false);var delta=Math.min(150,now-stamp);if(online||calm||time>=contactEnd)clock+=delta*rate810()/30;
 while(clock>=1000/30&&screenId==='play'){
 clock-=1000/30;
 if(fire88&&(ghost||s).direct&&!(ghost||s).hero.atk&&!fire88.cancel&&time-fire88.start>.075){
  use(20,fire88.dx,fire88.dy);fire88.used=true;
  if(s.over&&!online){finishBlow();break}
 }
 broadcast(false);if(!historyFrames.length||s.t-historyFrames[historyFrames.length-1].t>=5)historyFrames.push(JSON.parse(JSON.stringify(s)));if(!online||host){
 if(s.over&&!online){finishBlow();break}
   if(!online)Tide.bot(s,1-side,s.trip?s.trip.f>35:hard);
 Tide.step(s);
 if(choosing810()){clock=0;cast=drag=fire88=null;keys={};lastDir="";order(0,0,0);break}
 if(online&&(s.t%(route==='WS'?3:2)===0||s.over))pack();
 if(s.over){if(online)wire.sure({m:match,s:s,a:recv});finishBlow()}
 }else{
 if(ghost&&!ghost.over&&ghost.t<s.t+6)Tide.step(ghost);
 if(++lag%3===0)sendOrders();
 if(now-netAt>12000)leave('판정 신호가 12초간 도착하지 않았습니다')
 }
 }
 }
 stamp=now;if(now-lastDraw>=(calm&&screenId!=='play'?32:14)){lastDraw=now;draw()}requestAnimationFrame(frame)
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
 if(tap)return;var p=loc(e),i;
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
 a.dx=(p.x-a.x)*r;a.dy=(p.y-a.y)*r;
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
 if(drag&&drag.id===e.pointerId){var tapX=drag.x,tapY=drag.y,moved=drag.moved;drag=null;steer(true);if(!moved&&e.type==='pointerup'){(ghost||s).teams.concat((ghost||s).chief).forEach(function(u){if(u.hp&&Tide.d(u,{x:tapX,y:tapY})<38)order(4,u.id,0)})}}
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=lift;
window.addEventListener('keydown',function(e){if(choosing810()||screenId!=='play'||side||e.repeat)return;var k=e.key.toLowerCase();if(k==='f'&&s.direct){use(20,0,0);return}keys[k]=1;if(k===' '||k==='q'||k==='e')use(k===' '?1:k==='q'?2:3);else steer(true)});
window.addEventListener('keyup',function(e){delete keys[e.key.toLowerCase()];steer(true)});
window.addEventListener('blur',function(){commandEnd();fire88=null;drag=cast=null;keys={};steer(true)});
field.onkeydown=function(e){if(e.key==='Enter'&&/^[a-z0-9]{3,8}$/i.test(field.value.trim()))lobby('join')};
requestAnimationFrame(frame);


