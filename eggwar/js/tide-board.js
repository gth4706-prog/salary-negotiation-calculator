function point835(p){
 return {x:(p.x-viewX)/viewScale,y:((p.y-viewY)/viewScale-34)/.81}
}
function inside835(p){
 return p.x>=404&&p.x<=829&&p.y>=106&&p.y<=338
}
function message835(b,label){hint=label;hintEnd=b.t+37}
function card835(e,i){
 var b=ghost||s,p=loc(e),u=b.teams[i];
 canvas.setPointerCapture(e.pointerId);
 tap={id:e.pointerId,x:p.x,y:p.y,k:11+i,card:i,token847:u.line846&&u.line846.id,alive:!!u.hp,old:selected,oldAim:aim};
 aim=-1;hintEnd=0
}
function settle835(a,b,ok){
 selected=a.old;aim=a.oldAim;
 var i=a.card,u=b.teams[i],cost=Tide.army[i][1];
 if(!ok)return;
 if(a.moved&&a.cancel){aim=-1;message835(b,'지시 취소');return}
 if(!!u.hp!==a.alive){message835(b,u.hp?'이미 출전 중':'선원이 쓰러졌습니다');return}
 if(i===1&&u.hp&&u.line846&&!a.moved){message835(b,b.t<u.line846.lock?'카드를 끌어 조준':'돌격 후 진화 가능');return}
 if(a.moved&&u.hp){aim=-1;selected=a.k;order(a.k,a.tx,a.ty,a.token847);return}
 if(u.hp&&(u.rank===2||i===4)){message835(b,'끌어서 위치를 지시하세요');return}
 if(i===4&&(b.bossUsed||b.t<(b.trip?450:900)||Tide.crew819(b))){message835(b,'거인 상태를 확인하세요');return}
 if(b.energy<cost){message835(b,'지휘력 '+(cost-b.energy)+' 부족');return}
 if(u.hp){aim=-1;order(5+i,u.x,u.y);return}
 if(!a.moved){aim=aim===5+i?-1:5+i;return}
 aim=-1;selected=a.k;var calls=b.calls;order(5+i,a.tx,a.ty);
 if(i!==1&&b.calls===calls+1&&b.teams[i].hp)order(a.k,a.tx,a.ty,a.token847)
}
function reach835(b,u,i,pos){
 if(i===3)return 185;
 if(i===2&&u.braced&&Tide.d(u,pos)<=5)return 310;
 if(u.fused&4)return 277;
 return Tide.army[i][3]
}
function preview835(b){
 var a=tap;
 if(!a||!a.moved||a.cancel||a.k<11||a.k>15)return;
 var i=a.k-11,u=b.teams[i],x=a.tx,y=a.ty,heal=i===3,h=b.hero;
 var pos={x:x,y:y},r=reach835(b,u,i,pos),target=h;
 if(i===1&&b.lane846&&(!u.hp||u.line846)){
  if(!u.hp)stripe846(pos,Tide.lane846(pos,h),aqua,false);
  else if(b.t<u.line846.lock)stripe846(u,Tide.lane846(u,pos),gold,false);
  return
 }
 if(heal)target=b.teams.concat(b.chief).filter(function(v){return v!==u&&v.hp&&v.hp<v.max}).sort(function(v,w){return v.hp/v.max-w.hp/w.max})[0];
 var near=target&&Tide.d(pos,target)<=r,clr=near?aqua:'#ffcd60';
 g.save();g.beginPath();g.rect(0,35,960,331);g.clip();
 oval(x,y,r,r,near?'#0dbba926':'#ffc75b1a',ink,3);
 g.setLineDash([9,6]);oval(x,y,r,r,null,clr,2);
 g.setLineDash([]);
 if(i===2&&b.trip&&r===204){
  g.setLineDash([4,7]);oval(x,y,310,310,null,'#976117',2);g.setLineDash([])
 }
 if(target){
  if(near){poly([x,y,target.x,target.y],null,ink,5);poly([x,y,target.x,target.y],null,clr,2)}
  oval(target.x,target.y+13,32,14,null,ink,5);oval(target.x,target.y+13,32,14,null,clr,2.5)
 }
 oval(x,y+10,23,10,'#06263acc',clr,3);
 g.restore()
}
function label835(b){
 var a=tap;if(!a||!a.moved||a.k<11||a.k>15||a.cancel)return;
 var i=a.k-11,u=b.teams[i],x=a.tx,y=a.ty,r=reach835(b,u,i,{x:x,y:y}),heal=i===3;
 var near=Tide.d({x:x,y:y},b.hero)<=r;
 var label=heal?'치유 범위 '+r:!u.hp&&i===1?'즉시 돌진':near?'사거리 안':'사거리 밖';
 if(i===1&&b.lane846&&(!u.hp||u.line846))label=!u.hp?'돌격 경로':b.t<u.line846.lock?'방향 변경':'진로 고정';
 if(i===2&&b.trip&&!near&&Tide.d({x:x,y:y},b.hero)<=310)label='조준 후 사격';
 var color=heal||near?aqua:'#ffcd60',ly=y<180?y+67:y-74;
 var crowd=b.teams.concat(b.hero,b.chief),best=Infinity,lx=x,preferred=ly;
 [preferred,y+76,y-88,104,316].forEach(function(yy){
  if(yy<100||yy>342)return;
  [0,-124,124,-215,215].forEach(function(dx){
   var xx=Math.max(104,Math.min(856,x+dx)),score=Math.abs(dx)+Math.abs(yy-preferred);
   if(Math.abs(xx-x)<110&&Math.abs(yy-y)<58)return;
   crowd.forEach(function(v){
    if(v.hp&&Math.abs(v.x-xx)<130&&yy>=v.y-86&&yy<=v.y+45)score+=1000
   });
   if(score<best){best=score;lx=xx;ly=yy}
  })
 });
 tag(lx-91,ly-16,182,32,ink);text(Tide.army[i][0]+'  ·  '+label,lx,ly,17,color);
 if(!u.hp){g.save();g.globalAlpha=.83;pirate(x,y,.59,i===4,false,0,0,[5,3,1,6,7][i]);g.restore()}
}
function commandStart(e,k){
 var p=loc(e);
 canvas.setPointerCapture(e.pointerId);
 tap={id:e.pointerId,x:p.x,y:p.y,k:k,token847:k===12&&(ghost||s).teams[1].line846&&(ghost||s).teams[1].line846.id,old:selected,oldAim:aim};
 selected=k;aim=-1
}
function netStart836(e,b){
 var p=loc(e);
 canvas.setPointerCapture(e.pointerId);
 tap={id:e.pointerId,x:p.x,y:p.y,k:23,old:selected,oldAim:aim};
 aim=-1;hintEnd=0
}
function netPick836(b,p){
 var pair=Tide.pair836(b,p);
 if(!pair)return null;
 var u=b.teams[pair.i],v=b.teams[pair.j];
 return Tide.segment816(p,u.x,u.y,v.x,v.y)<=55?pair:null
}
function netRelease836(b,a,ok){
 aim=a.oldAim;
 if(!ok||a.moved&&a.cancel)return;
 if(b.snare||b.tieCd>b.t){message835(b,'포위선 재정비 중');return}
 if(b.energy<2){message835(b,'지휘력 2 필요');return}
 if(!Tide.pair836(b,b.hero)){message835(b,b.teams.filter(function(u){return u.hp}).length<2?'선원 두 명 필요':'선원 간격 조정 필요');return}
 if(!a.moved){aim=-1;order(23,0,0);return}
 if(!a.pair)return;
 aim=-1;order(23,a.pair.i+1,a.pair.j+1)
}
function commandMove(e){
 tap.pointer835={clientX:e.clientX,clientY:e.clientY};var p=loc(e),d=Tide.d(p,tap);
 if(d>(tap.card!=null?19:13))tap.moved=true;
 tap.cancel=d<12||p.y<55||p.y>=343||p.x<0||p.x>=960;
 if(tap.k===23){
  tap.pair=tap.cancel?null:netPick836(ghost||s,point835(p));tap.cancel=!tap.pair;return
 }
 if(tap.card!=null&&!tap.alive){
  var q=point835(p);tap.cancel=tap.cancel||!inside835(q);
  tap.tx=Math.round(Math.max(404,Math.min(813,q.x)));
  tap.ty=Math.round(Math.max(113,Math.min(328,q.y)));return
 }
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
 if(a.k===23){netRelease836(ghost||s,a,ok);return}
 if(a.card!=null){settle835(a,ghost||s,ok);return}
 if(!ok||a.moved&&a.cancel){selected=a.old;aim=a.oldAim;return}
 if(a.moved)order(a.k,a.tx,a.ty,a.token847)
}
function commandRoute(b){
 if(!tap||tap.k===23||!tap.moved||tap.cancel)return;
 label835(b);if(b.lane846&&tap.k===12&&b.teams[1].line846)return;
 var a=commandUnits(b,tap.k),x=tap.tx,y=tap.ty;
 if(!a.length)return;
 g.save();g.lineCap='round';g.setLineDash([9,8]);
 var slots=tap.k===10?Tide.slots825(a,Math.round(x),Math.round(y)):[{x:x,y:y}];
 a.forEach(function(u,i){
  var x=slots[i].x,y=slots[i].y;
  poly([u.x,u.y,x,y],null,ink,5);poly([u.x,u.y,x,y],null,gold,2.5);
  if(a.length>1)oval(x,y,13,10,gold,ink,3)
 });
 g.restore();
 oval(x,y,18,11,'#ffe88c77',ink,5);oval(x,y,18,11,null,gold,3);
 poly([x,y,x,y-38,x+21,y-31,x,y-24],gold,ink,2)
}
var aidSound838=-1;
function confirmed838(b){
 return online&&!host&&b===ghost?s.aid838:b.aid838
}
function healMarks838(b){
 var m=confirmed838(b);if(!m)return;
 var age=b.t-m[0];if(age<0||age>=32)return;
 var pos=[],tone='#79ffcc';
 g.save();g.globalAlpha=Math.min(1,(32-age)/10);
 for(var i=3;i<m.length;i+=3){
  var x=m[i],y=m[i+1],rise=Math.min(1,age/21);
  if(age<18){
   g.save();g.globalAlpha*=1-age/18;
   oval(x,y+12,21+age,9+age*.45,null,tone,3);
   g.restore()
  }
  if(b.fleet866){if(i>3)continue;var tx=474,ty=81}else{tx=x+35;ty=Math.max(78,y-32-26*rise)}
  for(var j=0;j<pos.length;j++)if(Math.abs(pos[j].x-tx)<58&&Math.abs(pos[j].y-ty)<26){ty+=27;j=-1}
  pos.push({x:tx,y:ty});
  rim(tx-26,ty-12,52,25,'#07332f',tone,1.5);text('+'+(b.fleet866?m[1]:m[i+2]),tx,ty+1,18,tone)
 }
 g.restore()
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
 var info=aim===2?'포격 위치 선택':aim>=5?'오른쪽 진영에 배치':selected===10?'전체 이동':selected===4?'선장 이동':Tide.army[selected-11][0]+' 이동';
 if(b.t<142&&b.calls===0&&aim<0)info='오른쪽 진영에 배치';
 if(b.lane846&&b.teams[1].hp&&b.teams[1].line846)info=b.t<b.teams[1].line846.lock?'돌격 방향 수정':'돌격 방향 고정';if(hintEnd>b.t)info=hint;
 if(b.trip&&b.trip.land>b.t&&aim<0)info=b.trip.post857&&b.trip.scout858&&b.trip.post857.mode!==+b.trip.flank857?'화살표 쪽으로 변경':b.trip.post857?(Tide.holds857(b)?'자리 사수 중':'지점으로 이동 중'):b.trip.flank857?'후열에 선원 파견':'전열에 선원 파견';
 if(b.trip&&b.trip.k&&hintEnd<=b.t)info=Formation.tip(b,aim,selected,info);
 if(aim<0&&b.trip&&b.trip.k&&hintEnd<=b.t&&!(b.trip.land>b.t)&&!(b.trip.crab&&b.trip.crab.due)){
  var crew=Tide.crew819(b),g819=b.teams[4];
  if(b.link819&&b.t<b.link819.ordered+36)info="다시 누르면 취소";
  else if(crew)info=mix819(Tide.traits819(crew));
  else if(g819.hp&&g819.fused)info=mix819(g819.fused);
  else if(b.release819>b.t)info='합체 예약 해제';
  else if(!b.bossUsed&&b.teams.some(function(u){return u.hp&&u.rank===2}))info='정예 둘이면 합체 가능';
  else if(b.joined&&b.t-b.joined<50)info='거인 합체 성공';
  else if(b.calls&&b.t<130)info='선원을 끌어 이동'
 }
 if(aim<0&&hintEnd<=b.t&&!(b.trip&&(b.trip.land>b.t||b.trip.crab&&b.trip.crab.due||b.link819))){
  var squad=commandUnits(b,selected),moving=squad.filter(function(u){return u.mark&&Tide.d(u,{x:u.tx,y:u.ty})>10});
  if(online&&!host&&orders.length)info='명령 전달 중';
  else if(moving.length)info=selected===10?'대형 이동 중 · '+moving.length+'명':(selected===4?'선장':Tide.army[selected-11][0])+' 이동 중';
  else if(selected>=11&&squad.length&&squad[0].mark){
   var soldier=squad[0],left=Math.ceil(soldier.mark/30);
   info=soldier.braced?'조준 완료 · '+left+'초':soldier.wind?'공격 중 · '+left+'초':'사수 중 · '+left+'초'
  }else if(squad.some(function(u){return u.mark}))info='위치 사수 중'
 }
 if(tap&&tap.k===23)info=tap.moved?(tap.cancel?'놓으면 취소':'놓아서 연결'):'두 선원 사이로 끌기';
 else if(tap&&tap.moved)info=tap.cancel?'놓으면 취소':!commandUnits(b,tap.k).length?'이동할 아군 없음':tap.k===10?'전원 이동 · 아래로 취소':'이동 · 아래로 취소';
 if(tap&&tap.card!=null)info=tap.moved?(tap.cancel?'놓으면 취소':tap.alive?'이동 · 비용 없음':tap.card===1?'놓으면 돌진':'4초간 위치 사수'):(tap.alive?'끌어서 이동':'오른쪽으로 끌기');
 rail811(332,149,false);timber811(0,394,960,9);
 text('지휘 '+b.energy,60,363,19,brass);
 for(var i=0;i<10;i++)box(21+8*i,379,6,6,i<b.energy?gold:'#324853');
 var note847=b.receipt847&&!tap&&aim<0&&hintEnd<=b.t?notice847(b):'';
 if(b.trip&&b.trip.port859&&!b.trip.port859.end)info=b.trip.port859.progress?"깃발을 지키는 중":b.trip.port859.runner>=0?"지원 병력 이동 중":!Tide.runner859(b)&&b.energy<3?"지휘 3 필요":"깃발에 선원 파견";
 text(note847||info,185,370,15,note847?(waiting847.state===1?'#6af1d3':waiting847.state?'#ffb39b':'#ffce39'):milk);
 if(b.trip&&b.trip.land>b.t)orders857(b,control);else ['전체','선장','포위','집결'].forEach(function(name,i){
  var k=i===0?10:4;
  control(288+i*100,97,name,i<2&&selected===k&&aim<0,function(){
   if(i<2){aim=-1;selected=k}else{order(10,0,i-1);aim=-1;selected=10}
  })
 });
 if(b.trip&&b.trip.port859&&!b.trip.port859.end)portOrder859(b,control);else if(b.trip)control(699,243,b.trip.tower&&b.trip.tower.hp?'방어탑 가동':aim===16?'배치 지점 선택':'방어탑 건설 · 3',aim===16,function(){
  if(b.trip.tower&&b.trip.tower.hp){fortFocus=b.trip.tower;fortUntil=b.t+90;hint='점선 안의 적을 자동 공격';hintEnd=b.t+48}
  else if(b.energy<3){hint='지휘력 '+(3-b.energy)+' 부족';hintEnd=b.t+36}
  else aim=aim===16?-1:16
 });
 else if(b.tactics){control(699,243,b.snare?'포위선 유지 중':b.tieCd>b.t?'재정비 '+Math.ceil((b.tieCd-b.t)/30)+'초':(b.aim836?'포위선 끌기 · 2':'두 선원 연결 · 2'),!!b.snare,function(){order(23,0,0);if(!b.snare){hint=b.energy<2?'지휘력 2 필요':'두 선원을 적 양옆에 배치';hintEnd=b.t+38}});buttons[buttons.length-1].net836=true}
 else text('선원이나 전체 버튼을 끌어 이동',816,370,16,milk);
 Tide.army.forEach(function(z,i){
  var x=12+i*124,u=b.teams[i],cost=z[1],giant=b.trip?450:900,wait=i===4&&!b.bossUsed&&b.t<giant,full=i===4?b.bossUsed:u.hp&&u.rank===2;
  var crew=i===4&&Tide.crew819(b),merge=crew&&Tide.twins(b),bits=crew?Tide.traits819(crew):u.fused;
  if(crew){cost=2;wait=false}
  var active=aim===5+i||tap&&tap.card===i,enabled=!!crew||b.energy>=cost&&!wait&&!full;
  var sub=i===4&&b.bossUsed?u.hp?'출전 중':'전사':crew?b.link819?b.t<300?'예약 '+Math.ceil((300-b.t)/30)+'초':b.energy<2?'충전 대기':'집결 중':merge&&b.energy>=2?'합체':'합체 예약':wait?Math.ceil((giant-b.t)/TICKS_PER_SECOND)+'초 후':full?i===4?'출전 완료':'정예':active?'배치 중':u.hp?'진화 ↑':enabled?'출전':'충전 중';
  if(tap&&tap.card===i&&tap.moved)sub=tap.cancel?'취소':tap.alive?'이동':'출전';
  else if(u.hp&&!crew&&!enabled&&!full)sub='끌어 이동';
  if(i===1&&u.hp&&u.line846&&!(tap&&tap.cancel)){
   sub=b.t<u.line846.lock?'끌어 조준':'진로 고정';enabled=true;active=b.t<u.line846.lock
  }
  if(crew)active=true;panel(x,406,120,66,active,enabled);
  oval(x+27,436,20,20,night,active?ink:enabled?brass:'#546b70',1.5);
  g.save();
  if(!enabled&&!full&&!u.hp)g.globalAlpha=.61;
  if(bits&&painted('giants'))modelPose(x+27,451,.34,false,mixes819.indexOf(bits),0,paint.giants);else pirate(x+27,441,.36,i===4,false,0,0,[5,3,1,6,7][i]);
  g.restore();
  if(u.hp){
   star(x+(u.rank===2?20:27),456,8,brass);
   if(u.rank===2)star(x+34,456,8,brass)
  }
  text(bits?fusionNames819[bits]:z[0],x+67,426,bits?17:z[0].length>3?12:15,active?night:enabled||full||u.hp?pale:muted);
  oval(x+101,425,11,11,night,enabled||active?brass:'#537173',1);
  text(i===4&&b.bossUsed?'✓':cost,x+101,426,16,enabled||active?gold:muted);
  text(sub,x+80,453,17,active?night:full?brass:enabled||u.hp?aqua:muted);
  zone(x,404,120,72,function(){
   if(!enabled){hint=wait?'거인은 '+Math.ceil((giant-b.t)/TICKS_PER_SECOND)+'초 후 합류':full?'이미 최종 단계':'지휘력 '+(cost-b.energy)+' 부족';hintEnd=b.t+36;return}
   if(crew){order(!b.link819&&merge&&b.energy>=2?21:24,0,0);aim=-1;return}
   if(u.hp){order(5+i,u.x,u.y);aim=-1}else aim=active?-1:5+i
  });
  if(!crew&&(enabled||u.hp))buttons[buttons.length-1].card835=i
 });
 [2,3].forEach(function(k,j){
  var x=637+158*j,cd=b.cd[k],active=aim===k,r=1-Math.min(1,cd/(j?222:126));
  var fuse=!j&&b.trip&&b.trip.k&&b.salvo>b.t?b.salvo-b.t:0,perfect=fuse>=3&&fuse<=9;
  if(fuse){active=perfect;cd=0;r=Math.min(1,fuse/25)}
  var aid=j&&b.cap===2?Tide.medic838(b):null,empty=aid&&!aid.total&&!cd;
  var result=aid&&confirmed838(b),done=result&&b.t-result[0]<32;
  var waiting=aid&&online&&!host&&orders.some(function(a){return a[1]===3});
  panel(x,406,151,64,active,!cd&&!empty);
  oval(x+30,436,18,18,night);
  ring(x+30,436,20,1,'#405660');
  ring(x+30,436,20,r,cd?aqua:brass);
  if(aid){
   var tone=empty||cd&&!done?muted:'#79ffcc';
   box(x+20,433,20,6,tone);box(x+27,426,6,20,tone)
  }else icon(j?4:3,x+30,436,.71,cd?muted:brass);
  text(waiting?'치료 확인 중':done?'회복 +'+result[1]:fuse?'기폭':j?Tide.jobs[4+b.cap][1]:'포격',x+98,426,17,done?tone:active?night:cd||empty?muted:pale);
  text(empty?'부상 없음':aid&&!cd?aid.count+'명 +'+aid.total:fuse?(perfect?'지금!':fuse<3?'자동 폭발':'금색에 터치'):cd?(Math.ceil(cd*10/TICKS_PER_SECOND)/10).toFixed(1)+'초':active?'위치 선택':'준비',x+98,449,16,active?night:cd?milk:aqua);
  box(x+15,462,121,3,active?'#b27f29':night);
  if(r>0)box(x+15,462,121*r,3,active?night:cd||fuse?aqua:brass);
  if(fuse&&!perfect)box(x+29,461,30,5,'#ffca43');
  zone(x,406,151,64,function(){if(!j&&b.trip&&b.trip.k&&b.salvo>b.t){order(18,0,0);return}if(!b.cd[k]){if(aid&&!Tide.medic838(ghost||s).total)return;if(j)order(3,0,0);else aim=aim<0?2:-1}});if(aid&&(empty||cd))buttons[buttons.length-1].silent838=true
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
var names826=['파도 가르기','쌍화살','빙하 쇄도','닻 찍기'];
var titles839=['해일참','매의 눈','빙산','철갑닻'],tips839=['돌진 타격 후 회피 즉시 충전','먼 거리에서 쏘면 피해 증가','제자리에 0.6초 뒤 추가 폭발','돌진 후 3초간 보호막'];
var colors839=['#54ebcc','#ffca46','#86d9ff','#ff9864'];
function wake839(b){
 var h=b.hero;if(!b.wake839||!h.roll||calm)return;
 var r=b.role,c=colors839[r];
 g.save();
 for(var i=0;i<4;i++){
  var n=23+i*15;
  g.globalAlpha=.92-i*.16;
  at(h.x-h.rx*n,h.y+12-h.ry*n,1-i*.13,Math.atan2(h.ry,h.rx),function(){
   if(!r){poly([-21,-2,2,-9,12,-3,3,6],c,ink,1.5);poly([-16,-1,9,-4,3,1],milk)}
   if(r===1){poly([-19,0,-6,-9,10,0,-6,9],c,ink,2);poly([-19,0,6,0],null,ink,2)}
   if(r===2){for(var j=0;j<3;j++){poly([-10,0,10,0],null,ink,5);poly([-10,0,10,0],null,c,3);g.rotate(Math.PI/3)}}
   if(r===3){oval(0,0,10,i%2?4:7,null,ink,6);oval(0,0,10,i%2?4:7,null,c,3)}
  })
 }
 g.restore()
}
function art839(b){
 var v=b.duel.fin839;if(!v)return;
 var age=b.t-v.t,r=v.r,c=colors839[r],t=age/14,dx=v.tx-v.x,dy=v.ty-v.y,l=Math.hypot(dx,dy);
 if(age<0)return;
 g.save();
 if(r===3&&b.until839>b.t&&b.shell839>0){
  var h=b.hero;oval(h.x,h.y,36,41,'#ff974512',ink,5);
  oval(h.x,h.y,36,41,null,c,2.5);ring(h.x,h.y,42,Math.min(1,(b.until839-b.t)/v.span),c)
 }
 if(r===2&&age<26){
  var k=Math.min(1,age/18);
  g.globalAlpha=age<18?.88:(26-age)/8;
  oval(v.tx,v.ty,121,121,'#51caff24',ink,4);
  oval(v.tx,v.ty,121,121,null,c,2);
  ring(v.tx,v.ty,116,k,c);
  for(var j=0;j<8;j++)at(v.tx,v.ty,1,j*Math.PI/4,function(){
   var x=calm?92:100-53*k+(age>18?(age-18)*8:0);
   poly([x-20,0,x,-9,x+18,0,x,9],c,ink,2);poly([x-16,0,x,-6,x+9,0],milk)
  })
 }else if(t<1){
  g.globalAlpha=Math.min(1,(1-t)*1.9);
  at(v.x,v.y,1,Math.atan2(dy,dx),function(){
   if(r===0){
    for(var i=-1;i<=1;i+=2){
     var p=calm?1:t;
     g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.68,i*(75-32*p),l+32,0);g.quadraticCurveTo(l*.55,i*17,0,0);
     g.fillStyle=c;g.strokeStyle=ink;g.lineWidth=2;g.fill();g.stroke()
    }
   }else if(r===1){
    poly([0,0,l+44,0],null,ink,10);poly([0,0,l+44,0],null,c,6);poly([0,0,l+44,0],null,milk,2);
    for(var j=-1;j<=1;j+=2)poly([l-64,j*17,l+47,0,l-27,j*3],c,ink,1.5)
   }else if(r===3){
    for(var z=0;z<l-15;z+=18)oval(z,0,11,5,null,c,4);
    at(l,0,1.35,calm?0:t*1.8,function(){anchor811(0,0,1,c)})
   }
  });
  if(!calm)oval(v.tx,v.ty,21+47*t,21+47*t,null,c,5-4*t)
 }
 g.restore()
}
function trail826(b){
 var back=b.duel.push842;
 if(back&&!calm){
  var h=b.hero;at(h.x,h.y+15,1,Math.atan2(back.y,back.x),function(){
   for(var j=-1;j<=1;j++)poly([-18,13*j,-72+12*Math.abs(j),13*j+4,-21,13*j+6],j?'#ff814e':'#ffdda3',ink,1.5)
  })
 }
 var v=b.duel.return826;if(!v||calm)return;
 var p=(b.t-v.t)/13;if(p<0||p>=1)return;
 var dx=v.tx-v.x,dy=v.ty-v.y,d=Math.hypot(dx,dy);
 g.save();g.globalAlpha=Math.min(1,(1-p)*1.45);
 at(v.x,v.y,1,Math.atan2(dy,dx),function(){
  var c=['#37dbcd','#ffbc42','#66cbff','#ff8347'][v.r],tip=d+12,tail=Math.min(d-16,d*p);
  if(v.r===0){
   poly([tail,-3,tip,-19,tip-9,0,tip,19,tail,3],c,ink,2);
   poly([tail,0,tip-3,-10,tip-9,0,tip-3,10],milk)
  }else if(v.r===1){
   for(var j=-1;j<=1;j+=2)poly([tail,j*19,d-9,j*4,d-16,j*13,tip,0,d-18,-j*2],c,ink,1.5)
  }else if(v.r===2){
   for(var i=0;i<6;i++)at(d,0,1,i*1.047+p*.3,function(){
    var k=18+p*41;poly([k-13,0,k,-8,k+24,0,k,8],c,ink,2);poly([k-7,0,k,-5,k+17,0],milk)
   })
  }else{
   for(var x=tail;x<d-10;x+=16)oval(x,0,10,4,null,ink,4);
   at(d,0,.76,p*1.6,function(){anchor811(0,0,1,c)})
  }
 });
 g.restore()
}
function ball827(x,y,k){
 at(x,y,k,0,function(){
  poly([3,-9,9,-17,16,-16],null,ink,5);poly([3,-9,9,-17,16,-16],null,'#e6ad55',2);
  star(16,-16,5,'#ffc745');oval(0,0,12,12,'#203959',ink,3);
  oval(-4,-5,4,2.8,'#97d5de');oval(1,5,7,3,'#152434')
 })
}
function incoming827(b,v){
 var x=v[0],y=v[1],r=v[3],pct=1-v[2]/v[7],on=v===Tide.threat827(b),hot=on&&v[2]<=Tide.window863(b)&&!b.cd[0];
 var hue=v[8]?aqua:hot?'#ffcf42':'#ee453a';
 oval(x,y,r,r,v[8]?'#35eccb28':hot?'#ffb9284a':'#ec443535',ink,4);
 ring(x,y,r-4,pct,hue);
 for(var i=0;i<4;i++)at(x,y,1,i*1.571,function(){
  poly([r+5,-7,r-10,0,r+5,7],hue,ink,2)
 });
 if(!v[8]){
  var sign=x>480?-1:1,dx=on?sign*(r+16):0;
  if(on)poly([x+dx,y-12,x+sign*(r-6),y-1],null,ink,3);
  ball827(x+dx,y-(calm?12:12+62*(1-pct)),.93)
 }
}
function point828(a,t){
 var dist=calm?0:Math.max(0,1-(t-a.t)/(a.due-a.t)*1.9);
 return {x:a.x+(a.ox-a.x)*dist,y:a.y+(a.oy-a.y)*dist-(calm?0:Math.min(1,(a.due-t)/11)*(52+Math.sin(dist*Math.PI)*57)),spin:dist*3}
}
function anchorZone828(b){
 var m=b.deck827,a=m.anchor,t=b.t,d=m.drop,h=b.hero;
 if(b.over)return;
 if(a){
  var p=(t-a.t)/(a.due-a.t),safe=Tide.d(h,a)>=a.r,hot=a.due-t<=12;
  var edge=safe?'#ffc455':'#ff6752',x=a.x,y=a.y,r=a.r;
  g.save();
  oval(x,y,r,r,'#a91f3542',ink,5);ring(x,y,r-4,p,edge);
  g.setLineDash([5,7]);oval(x,y,r-11,r-11,null,'#932634',2);g.setLineDash([]);
  for(var i=0;i<4;i++)at(x,y,1,.785+1.571*i,function(){poly([r+3,-9,r-14,0,r+3,9],edge,ink,2)});
  if(!safe){
   var way=x<480?1:-1;
   at(x,y,1,way>0?0:Math.PI,function(){
    for(var i=0;i<2;i++){var off=r+13+i*17;poly([off-9,-12,off+2,0,off-9,12,off,12,off+12,0,off,-12],aqua,ink,2)}
   })
  }
  var pt=point828(a,t),tx=pt.x,ty=pt.y;
  g.globalAlpha=.65;oval(x,y,20+12*p,10+4*p,'#40172b75');
  g.globalAlpha=1;
  if(!calm){
   for(var j=0;j<6;j++)oval(tx,ty-23-j*11,j%2?2:5,7,null,ink,3)
  }
  at(tx,ty,1,pt.spin,function(){
   oval(0,0,21,21,'#263a4a',ink,3);anchor811(0,0,1.1,hot?gold:milk)
  });
  g.restore()
 }else if(d&&t-d.t<15){
  var k=(t-d.t)/15;
  g.save();g.globalAlpha=1-k;
  oval(d.x,d.y,calm?d.r:d.r*(.4+.6*k),calm?d.r:d.r*(.4+.6*k),null,d.hit?'#ed5844':aqua,6);
  anchor811(d.x,d.y,1.4,ink);g.restore()
 }
 if(screenId!=='play')return;
 if(a&&anchorZone828.tell!==a){anchorZone828.tell=a;sample814(2,.33,.7,0,.38);sample814(2,.21,.9,.14,.32)}
 if(d&&anchorZone828.crash!==d&&t-d.t<5){anchorZone828.crash=d;sample814(3,.54,.61,0,.48);sample814(4,.36,.78,.04,.35)}
}
function arc856(b){
 var m=b.trip.crab,h=b.hero,c=b.chief,f=m.shot856,a=m.impact856;
 if(f){
  var p=(b.t-f.t)/(f.end-f.t);
  var x=f.x+(c.x-f.x)*p,y=f.y+(c.y-f.y)*p-(calm?0:Math.sin(p*Math.PI)*47);
  at(x,y,1,Math.atan2(c.y-f.y,c.x-f.x),function(){
   if(!calm)poly([-55,-2,-14,-8,-14,6],'#ffe7a2');
   oval(-7,0,13,12,'#ce482a',ink,3);
   path('M-9 -9 Q4 -22 22 -11 L6 -6 L0 0 L10 5 L23 3 Q11 20 -9 10 Z','#fa7831',ink,3);
   poly([-6,-10,4,-14,13,-12,-3,-6],'#ffe699')
  })
 }else if(a&&b.t-a.t<12){
  var k=(b.t-a.t)/12;
  g.save();g.globalAlpha=1-k;oval(a.x,a.y-12,calm?42:30+40*k,calm?33:25+27*k,null,'#ffbd46',5);g.restore()
 }
 if(screenId!=='play')return;
 if(m.caught856&&b.t-m.caught856<5&&(arc856.cue!==m||arc856.when!==m.caught856)){arc856.cue=m;arc856.when=m.caught856;sample814(7,.29,1.44,0,.28)}
 if(f&&arc856.fire!==f){arc856.fire=f;sample814(6,.36,.92,0,.32)}
 if(a&&b.t-a.t<6&&arc856.hit!==a){arc856.hit=a;sample814(3,.39,.67,0,.4)}
}

function volley827(b){
 anchorZone828(b);
 var m=b.deck827,h=b.hero,c=b.chief,f=m.shot,a=m.impact;
 if(f){
  var p=(b.t-f.t)/(f.end-f.t);
  function path(k){return [f.x+(c.x-f.x)*k,f.y+(c.y-f.y)*k-(calm?0:Math.sin(k*Math.PI)*62)]}
  var pt=path(p);
  if(!f.auto&&b.role===1)poly([f.x,f.y,c.x,c.y],null,'#ffb132',3);
  if(!calm){var trail=[];for(var i=4;i>=0;i--)trail=trail.concat(path(Math.max(0,p-i*.06)));
   poly(trail,null,ink,8);poly(trail,null,gold,4)}
  ball827(pt[0],pt[1],1.2)
 }else if(a&&b.t-a.t<13){
  var l=(b.t-a.t)/13;
  if(!a.auto){
   var effect=['#ffdf66','#ffae45','#66e6ff','#68ffbb'][b.role];
   g.save();g.globalAlpha=1-l;
   if(b.role===2){
    oval(a.x,a.y,170,170,'#6beaff24',effect,3);
    for(var j=0;j<8;j++)at(a.x,a.y,1,j*Math.PI/4,function(){
     var r=calm?80:55+l*58;poly([r,-7,r+22,0,r,7,r-9,0],effect,ink,2)
    })
   }else if(b.role===1)poly([a.ox,a.oy,a.x,a.y],null,effect,7);
   else if(a.bonus){
    oval(h.x,h.y,43,27,null,effect,4);
    if(b.role===3)text('+'+a.bonus,h.x,h.y-83,19,effect)
   }
   g.restore()
  }
  g.save();g.globalAlpha=1-l;oval(a.x,a.y,calm?115:37+l*94,calm?84:25+l*70,null,gold,6);g.restore()
 }
 if(screenId!=='play'||b.over)return;
 if(volley827.owner!==b){volley827.owner=b;volley827.start=volley827.hit=volley827.chime=-1}
 if(m.at&&m.at!==volley827.chime){volley827.chime=m.at;sample814(7,.31,1.42,0,.32)}
 if(f&&f.t!==volley827.start){volley827.start=f.t;sample814(6,.36,.83,0,.36)}
 if(a&&a.t!==volley827.hit){volley827.hit=a.t;sample814(3,.46,.67,0,.42);sample814(4,.23,.89,.06,.28)}
}
var skill863=['쾌속 장전','관통 포탄','빙결 포탄','흡수 포탄'];
function tip827(b){
 var d=b.deck827,v=Tide.threat827(b);
 if(b.over)return null;
 if(d.anchor){
  var a=d.anchor,safe=Tide.d(b.hero,a)>=a.r;
  return ['닻 낙하  ·  '+((a.due-b.t)/30).toFixed(1)+'초',safe?'안전  ·  적을 원 안에 남겨 두세요':b.cd[0]?'화살표 쪽으로 이동하세요':'원 밖으로 이동하거나 회피하세요']
 }
 if(!v&&d.drop&&b.t-d.drop.t<32){
  var q=d.drop;
  return [q.hit?'닻에 피격':q.pinned?'선장 발 묶기 성공':'닻 회피 성공',q.hit?'다음에는 원 밖으로 이동하세요':q.victims?'적 선원 '+q.victims+'명 명중':b.cd[1]?'선장을 공격하세요':'스킬 재사용 가능']
 }
 if(d.pending863>b.t)return ['포탄 포착',d.tap863?'반격 예약 완료':'금색 반격을 누르세요'];
 if(v)return ['선장 포격',b.cd[0]?'원 밖으로 이동하세요':v[2]<=Tide.window863(b)?'지금 금색 받아치기를 누르세요':'금색에 회피하면 포탄을 잡습니다'];
 if(d.until>b.t)return [skill863[b.role]+'  ·  '+((d.until-b.t)/30).toFixed(1)+'초',d.queued?'반격 예약 완료':['반격을 누르면 기술 재충전','거리를 벌리고 반격하면 피해 증가','반격을 누르면 주변까지 둔화','반격을 누르면 체력 회복'][b.role]];
 if(d.shot)return d.shot.auto?['자동 반격','직접 쏘면 더 강합니다']:[skill863[b.role],'선장 주변의 선원도 함께 맞습니다'];
 if(d.impact&&b.t-d.impact.t<24&&d.impact.n){
  var a=d.impact;
  return [a.auto?'자동 반격  ·  '+a.n:skill863[b.role]+'  ·  '+a.n,a.auto?'다음에는 금색 반격을 누르세요':a.bonus?['기술 재충전 완료','장거리 강화 명중','이동 속도 감소','체력 +'+a.bonus][b.role]:'선장을 계속 공격하세요']
 }
 if(d.impact&&b.t-d.impact.t<24)return ['선장이 막았습니다','보호가 풀릴 때 공격하세요'];
 return null
}
function dodge836(b){
 var l=b.snare;if(!l||b.cd[0]||l.live-b.t>8||b.t>=l.live)return false;
 var a=b.teams[l.i],c=b.teams[l.j];
 return !!(a.hp&&c.hp&&Tide.segment816(b.hero,a.x,a.y,c.x,c.y)<24)
}
// One cue in the existing objective slot. Never duplicate it above the actors.
function cue873(b){
 var m=b.duel,q=m&&m.disc862,a=m&&m.attack;
 if(!b.over){
  if(q&&!q.end){
   if(q.back||q.catchAt)return '방패 반격';
   if(catch862(b))return '금색 받아치기';
   if(q.due>b.t&&Tide.d(q,b.hero)<=q.r&&!b.cd[0]&&!b.lunge)return '금색에 방패 받기'
  }
  if(Tide.target866(b)||Tide.ready826(b)||Tide.link842(b))return a&&a.tap842?'반격 예약':b.drill834?'금색 반격 누르기':'가운데 반격 누르기';
  if(b.drill834&&m.last&&m.last.hit)return '피격';
  if(cue868(b))return '지금 회피 누르기';
  if((spill948(b)||close948(b))&&!warning928(b)&&!(b.hit866>b.t))return '선장도 범위 안';
  if(b.braced900&&Tide.brace900(b)&&!(b.hit866>b.t))return '방패 옆으로 이동';
  if(b.block881&&b.teams[0].hp&&b.block881[3]>=0&&b.t-b.block881[0]<32&&(!b.direct||fire88)&&Tide.intercept881(b,intended939(b)))return b.role===1&&!b.cd[1]?'관통 사격으로 돌파':'방패 옆으로 이동';
  if(a&&a.kind===0&&a.due>b.t&&Tide.danger816(a,b.hero)&&!b.cd[0]&&!b.lunge)return '금색에 회피';
  if(b.fleet866&&b.hit866>b.t||m&&m.return826&&m.return826.damage&&b.t-m.return826.t<36){
   if(b.fleet866)return reward893(b)||'반격 성공';
   var r=m.return826;
   return '반격 '+r.damage+'  ·  '+['회피 충전',r.gain?'필살기 +'+r.gain+'%':'필살기 준비','둔화 2.7초',r.heal?'체력 +'+r.heal:'추가타 준비'][b.role]
  }
 }
 return b.shield814?'방패수 격파':'선장 격파'
}

function prompt866(b){
 if(Tide.target866(b)||Tide.ready826(b)||Tide.link842(b))return '가운데 반격 누르기';
 if(cue868(b))return '금색 회피 누르기';
 if(b.hit866>b.t||b.duel&&b.duel.return826&&b.t-b.duel.return826.t<45)return ['반격  ·  회피 충전','반격  ·  필살기 충전','반격  ·  둔화','반격  ·  체력 회복'][b.role];
 return ''
}
// The first captain attack sets the route medal. Keep one cue in the
// existing footer and defer to the real skill state when a reply opens.
function opener920(b){
 var m=b.duel,a=m&&m.attack;
 if(!m||!a||b.over||b.drill834||b.run822||m.elite||m.attacks||b.shield814||side||!simple870(b)||screenId!=='play')return '';
 if(queued887||slide887||wait887(b)||a.tap842||link937(b)||pending937(b))return '';
 if(Tide.link842(b))return '반격 누르기';
 var left=a.due-b.t,danger=Tide.danger816(a,b.hero);
 if(a.kind===1){
  if(m.throwing)return '차단 후 반격';
  if(Tide.keg816(b))return '돌진 차단 누르기';
  if(left<=0)return '';
  return !danger?'안전':cue868(b)?'지금 회피':'옆으로 이동'
 }
 if(left<=0)return '';
 if(a.kind===2){
  if(Tide.d(b.hero,b.chief)<=82)return a.outside826?'안쪽 유지':'안전';
  if(left*5.45+82<Tide.d(b.hero,b.chief))return !danger?'안전':cue868(b)?'지금 회피':'고리 밖으로 이동';
  return '선장에게 붙기'
 }
 if(!danger)return '안전';
 if(b.cd[0]||b.lunge)return '원 밖으로 이동';
 return cue868(b)?'지금 회피':'금색에 회피 누르기'
}
function guide920(b,line){
 var a=b.duel.attack;
 if(a.kind===0&&(line==='지금 회피'||line==='금색에 회피 누르기')){
  meter920('금색에 회피 → 반격까지 밀기',a,b.t,7);return
 }
 text(line,317,434,22,line==='안전'||line==='안쪽 유지'?aqua:gold)
}
function shield919(b){
 var q=b.duel&&b.duel.disc862;
 if(!q||b.over||b.drill834||q.cancel||!simple870(b))return '';
 if(q.back||q.catchAt)return !q.end||b.t-q.end<12?'방패 반격':'';
 if(q.end||q.due<=b.t)return '';
 if(Tide.d(q,b.hero)>q.r)return '안전';
 if(b.cd[0]||b.lunge)return '원 밖으로 이동';
 return catch862(b)?'지금 받아치기':'금색에 회피 누르기'
}
function guide919(b,line){
 var q=b.duel.disc862,x=317,safe=line==='안전'||line==='방패 반격';
 if(safe||b.cd[0]||b.lunge){
  text(line,x,434,22,safe?aqua:'#ffab90');return
 }
 meter920(line,q,b.t,14)
}
function meter920(line,q,t,windowTicks){
 var x=317,hot=q.due-t<=windowTicks,span=q.due-q.t;
 var l=x-116,y=443,w=232,begin=l+w*(span-windowTicks)/span,pos=l+w*(t-q.t)/span;
 text(line,x,418,22,hot?gold:milk);
 rim(l-2,y-2,w+4,16,ink,ink,2);
 box(l,y,w,12,'#466477');box(begin,y,l+w-begin,12,'#ffbf39');
 box(begin-2,y-3,4,18,ink);
 box(pos-3,y-4,6,20,milk,ink,1.5)
}
// Show one approaching threat. Range estimates never authorize a dodge.
function warning928(b){
 if(!b||!b.fleet866||side||b.over||b.intro866||b.cd[0]||b.lunge||b.dodge867||Tide.target866(b)||screenId!=='play'||quit||drill834||trial878)return null;
 var h=b.hero,pick=null;
 b.teams.concat(b.chief).forEach(function(u){
  if(!u.hp||u.stun||u.kind===3||u.rush||u.mark)return;
  var distance=Tide.d(u,h),span=u.wind;
  if(span){
   if(Tide.d(h,{x:u.ax,y:u.ay})>=u.rad)return
  }else{
   if(u.atk>6||u.kind===1&&!u.sent866)return;
   var reach=u===b.chief?Tide.jobs[b.cap+4][5]:u.kind===2?257:Tide.army[u.kind][3];
   if(u.kind===0&&Tide.d(h,b.chief)>184&&distance>127&&Tide.d(b.chief,u)<146)return;
   var gap=Math.max(0,distance-reach),speed=Tide.speed825(u,b.chief);
   if(gap&&u.braced)return;
   var ticks=Math.max(1,u.atk||0,Math.ceil(gap/speed));
   if(ticks>6)return;
   span=(b.class930&&u.shots930%2===1?15:b.windTicks||12)+ticks
  }
  if(b.sail929&&span>18)return;
  if(!pick||span<pick.left)pick={actor:u,left:span,live:!!u.wind}
 });
 return pick
}
function rim928(b,x,y){
 var v=warning928(b);if(!v)return;
 var live=v.left<=10,color=live?'#ffdc56':'#92edff';
 ring(x,y,49,Math.min(1,v.left/18),ink);
 ring(x,y,47,Math.min(1,v.left/18),color);
 if(!live){
  var a=v.actor,angle=Math.atan2(a.y-b.hero.y,a.x-b.hero.x);
  g.save();g.translate(x,y-68);g.rotate(angle);
  oval(0,0,14,14,ink,color,2);
  poly([-6,-9,10,0,-6,9,-2,0],color,ink,1);g.restore();
  for(var j=0;j<3;j++)box(x-18+j*13,y-48,10,5,v.left>10+j*3?color:ink,ink,1)
 }
}
// Return a display phase only. The second button keeps its original tap action.
function cue955(b){
 if(!b||side||quit||b.over||screenId!=='play'||drill834||b.practice910||b.intro866||b.hero.stun||b.hero.counter||b.duel&&b.duel.attack&&b.duel.attack.tap842||!(b.fleet866||b.duel&&b.trip&&b.trip.f===1))return 0;
 if(queued887||pending937(b)||pending940(b))return 4;
 if(slide887&&(wait887(b)||Tide.target866(b)||Tide.ready826(b)||Tide.link842(b)))return slide887.over?3:2;
 if(cast&&cast.k!==1||swipe928||b.cd[0]||b.lunge||b.hero.roll)return 0;
 if(bridge904(b)||slide940(b)||!cast&&(earlyWindow940(b)||threat937(b)))return cast&&cast.over?3:1;
 return 0
}
function hint956(b){
 var active=cue955(b);
 if(active||!b||!b.duel||b.duel.attacks||b.practice910||b.intro866||drill834||b.hero.counter||swipe928||queued887||slide887)return active;
 var a=danger956(b);
 if(!a||a.kind!==0||a.tap842||a.due-b.t<=9)return 0;
 if(!cast)return 5;
 if(cast.k!==1||cast.cancel||cast.tell937!==a||cast.aimed&&!cast.over)return 0;
 return cast.over?7:6
}
function trace955(v,b){
 if(v>=5){
  var a=b.duel.attack,open=teach966(b,cast),until=cast&&Number.isFinite(cast.at966)?Math.min(a.due-9,Math.max(a.due-18,cast.at966+6)):a.due-18;
  var fill=Math.max(0,Math.min(1,(b.t-a.t)/Math.max(1,until-a.t))),blue=open?'#ffdc68':'#88ede2';
  tag(652,320,174,34,ink,blue);
  text(v===5?'회피 꾹 누르기':v===6?(open?'밀어서 반격':'금색에 밀기'):open?'손 떼기':'그대로 대기',739,336,20,blue);
  if(v===6&&open)poly([721,411,737,411,737,400,755,418,737,436,737,425,721,425,728,418],blue,ink,3);
  box(662,350,154,3,'#32555c');box(662,350,154*fill,3,blue);
  oval(v===5?684:794,418,49,49,null,blue,3);
  return
 }
 var done=v>=3,c=v===3&&b&&b.duel&&!b.duel.attacks?'#ffdc68':done?'#82ffcb':'#ffdc68',x=739,y=337;
 tag(x-87,y-17,174,34,ink,c);
 if(v===4||v===3){
  if(v===3)oval(794,418,49,49,null,c,3);
  poly([678,336,684,341,694,330,698,334,684,347,674,339],c);
  text(v===4?'반격 예약':'손 떼기',x+9,y+1,20,c)
 }else{
  oval(674,y,7,7,c,ink,1);
  poly([788,334,800,334,800,328,811,337,800,346,800,340,788,340],c);
  text('밀어서 반격',x-2,y+1,20,c)
 }
 if(v===1||v===2){
  oval(794,418,49,49,null,c,3);
  poly([721,411,737,411,737,400,755,418,737,436,737,425,721,425,728,418],c,ink,3)
 }
}
// Predict only what the currently aimed skill would hit. Never change targeting.
function smoke959(b){
 if(!b||!b.herb882||!b.fleet866||b.intro866||b.over||!b.hero.hp)return null;
 var a=b.herb882,u=b.teams[3],h=b.hero,left=a.due-b.t,start=a.next-420;
 if(!u)return null;
 // A cancelled cast retains its cooldown but has no bloom in this cycle.
 if(!a.due&&start>0&&b.t>=start&&b.t-start<39&&a.end<start)return {stop:true,u:u};
 if(left<=0||!u.hp||u.stun)return null;
 var inside=Tide.d(h,u)<=175,unsafe=inside&&h.inv<left&&h.roll<left&&(b.role===3||b.map===2);
 var skill=false,evade=false;
 if(!side&&screenId==='play'&&!quit&&!h.stun&&!h.roll&&!b.lunge&&!fire88&&!queued887&&!slide887&&!swipe928&&!Tide.target866(b)&&!hint956(b)&&!wait887(b)&&!warning928(b)&&!(b.hit866>b.t)){
  if(b.aim901&&!b.cd[1]&&!u.inv&&(!cast||cast.k===2&&!cast.cancel)){
   var aim=Tide.aim901(b,cast?cast.dx:0,cast?cast.dy:0);
   skill=aim.ids.indexOf(u.id)>=0
  }
  evade=!skill&&unsafe&&left<=12&&!b.cd[0]&&!cast
 }
 return {u:u,skill:skill,unsafe:unsafe,evade:evade,left:left}
}
function mark960(b,v){
 if(!v||v.stop||side||!b.aim901||b.cd[1]||b.hero.stun||b.hero.roll||b.lunge||v.u.inv||cast||fire88||queued887||slide887||swipe928||screenId!=='play'||quit||Tide.target866(b)||hint956(b)||wait887(b))return null;
 var u=v.u,h=b.hero,dx=u.x-h.x,dy=u.y-h.y,len=Math.hypot(dx,dy)||1;
 var scale=(b.role===2?Math.max(8,Math.min(36,len*36/319)):36)/len;
 var x=Math.round(dx*scale),y=Math.round(dy*scale);
 if(Tide.aim901(b,x,y).ids.indexOf(u.id)<0)return null;
 var off=offset870(u,b),wx=u.x+(off?off[0]:0),wy=Math.max(86,u.y+(off?off[1]:0)-62);
 var p={x:wx*viewScale+viewX,y:wy*viewScale+viewY,dx:x,dy:y,wx:wx,wy:wy};
 if(p.y<69||p.y>338||p.x<208||p.x>928||b.direct&&fireHit921(p))return null;
 return p
}
function tap960(b,p){
 var m=mark960(b,smoke959(b));
 if(!m||p.y<54||p.y>364||p.x<192||b.direct&&fireHit921(p)||Math.hypot(p.x-m.x,p.y-m.y)>28)return false;
 use(2,m.dx,m.dy);return true
}
function stamp959(b){
 var v=smoke959(b);if(!v||v.stop)return;
 var u=v.u,off=offset870(u,b),x=u.x+(off?off[0]:0),y=Math.max(77,u.y+(off?off[1]:0)-48);
 var pin=mark960(b,v);
 if(pin){
  x=pin.wx;y=pin.wy;var amber959='#ffc436';
  oval(x,y,22,22,ink,amber959,3);ring(x,y,26,1-v.left/15,amber959);
  box(x-3,y-11,6,22,amber959);box(x-11,y-3,22,6,amber959);
  poly([x-7,y+22,x+7,y+22,x,y+30],amber959,ink,1);return
 }
 var tone='#88f1d5';
 oval(x,y,15,15,ink,tone,2);ring(x,y,18,1-v.left/15,tone);
 box(x-2,y-8,4,16,tone);box(x-8,y-2,16,4,tone)
}
function beyond967(b){
 if(b.power!==100||!b.duel||!b.direct)return false;
 var spec=Tide.fin839(b);
 return !!(spec.far&&reach968(b))
}
function helm(b){
 var phase955=hint956(b),smoke=smoke959(b);
 for(var i=0;i<3;i++){
  if(b.practice910&&i)continue;
  var x=684+i*110,cd=b.cd[i],armed=i===1&&(b.follow>b.t||b.riposte>b.t),ready=i===2?b.power>=100:!cd;
  var tint=i===0?'#47c6bd':i===2?'#efa646':armed?'#78e8e6':'#67a1fb',pressed=cast&&cast.k===i+1;
  var label=i===0?'회피':i===1?(b.follow>b.t?'마무리':b.riposte>b.t?'돌진 베기':Tide.jobs[b.role][1]):'필살기';
  var wind=i===0&&Tide.wind843(b);
  if(wind){label=sailName844(b.role);ready=true;cd=0;tint='#65e4ff'}
  var shard856=i===1&&b.trip&&b.trip.crab&&(b.trip.crab.ready856>b.t||Tide.grip864(b));
  if(shard856){label=b.trip.crab.tap864?'예약됨':'집게 반격';tint='#ffb92c';ready=true;cd=0}
  if(!i&&catch862(b)){label='받아치기';tint='#ffb92c'}
  if(i===0&&b.trip&&b.trip.crab&&parryNow(b)){label='받아치기';tint='#ffb92c'}
  var signature=i===2&&b.duel&&!b.drill834;
  if(signature){label=titles839[b.role];tint=colors839[b.role]}
  var early=i===1&&Tide.link842(b);
  if(early){ready=true;cd=0;label=b.duel.attack.tap842?'연결!':'반격';tint=b.duel.attack.tap842?'#45e6cc':'#ffac21'}
  var rip=i===1&&Tide.ready826(b);if(rip){label="반격";tint="#ffac21"}
  if(i===1&&!rip&&!early&&ready&&Tide.stop840(b)){label='포격 차단';tint='#ffbb40'}
  var v=Tide.threat827(b),ball=i===1&&b.deck827&&(b.deck827.until>b.t||b.deck827.pending863>b.t);
  if(ball){label=b.deck827.queued||b.deck827.tap863?'예약됨':'반격';tint='#ffad25';ready=true;cd=0}
  if(i===0&&ready&&b.duel&&b.duel.flag850&&b.duel.plates){
   var tell850=b.duel.attack;
   if(tell850&&tell850.kind===0&&Tide.danger816(tell850,b.hero)&&tell850.due-b.t<=7){tint='#ffb129';label='지금 회피'}
  }
  if(!i&&ready&&!b.trip&&(Tide.dodge854(b,b.chief)||b.teams.some(function(u){return Tide.dodge854(b,u)}))){tint='#ffb129';label='지금 회피'}
  if(i===0&&ready&&dodge840(b))tint='#ffb129';
  if(i===0&&ready&&b.lane846&&Tide.danger846(b)&&b.teams[1].line846.live-b.t<=7)tint='#ffb129';
  if(i===0&&ready&&dodge836(b))tint='#ffb129';
  if(i===0&&v&&v[2]<=Tide.window863(b)&&ready){tint='#ffb129';label='받아치기'}
  var gold866=i===0&&cue868(b),reply866=i===1&&Tide.target866(b);
  var pre887=i===1&&wait887(b);if(pre887){ready=true;cd=0;label=queued887?"예약됨":"반격";tint=queued887?aqua:"#ffb129"}
  if(gold866||reply866){ready=true;cd=0;label=i?'반격':'회피';tint='#ffb129'}
  if(drill834&&drill834.lesson873){if(i===2)continue;if(i===1&&!rip&&!early&&!pre887){label='반격';tint='#7090a1';ready=false;cd=0}}
  if(i===1&&cast&&(bridge904(b)||slide940(b))){label='반격';cd=0;ready=true;tint=cast.over?'#79ffcd':'#ffca4d'}
  if(i===1&&(pending937(b)||pending940(b))){label='예약됨';cd=0;ready=true;tint='#79ffcd'}
  var dest955=i===1&&phase955===1&&!ready;
  if(dest955){label='여기까지';tint='#ffbf52'}
  if(i===1&&held962(b)){label='착지 공격';ready=true;cd=0;tint='#79ffcd'}
  if(i===1&&(phase955===6||phase955===7)){label='반격';ready=true;cd=0;tint=teach966(b,cast)?'#ffca4d':'#88ede2'}
  if(i===1&&phase955===4){label='반격';ready=true;cd=0;tint='#82ffcb'}
  var break959=smoke&&(i===1&&smoke.skill||i===0&&smoke.evade);
  if(break959){if(i===1)label='치료 차단';tint='#ffcc5a'}
  var y=pressed?423:418,fg=ready?'#071f38':'#c7d3de';
  var hot921=ready&&i!==2&&(pre887||gold866||reply866||early||rip||tint.indexOf('#ff')===0);
  var top921=!ready?'#355574':hot921||i===2?'#fff2a3':i===0?'#dcffef':'#e0f2ff';
  var far967=i===2&&beyond967(b);
  if(far967){fg='#dfedf6';button921(x,y,49,'#617c93','#294057','#aecbdb',pressed)}
  else button921(x,y,49,top921,!ready?'#102138':i===2?'#f3a435':tint,hot921||i===2?'#ffce60':'#b2eee6',pressed);
  if(!phase955&&(pre887||gold866||reply866||early||rip||!i&&catch862(b))){
   oval(x,y,49,49,null,'#ffba24',4);
   poly([x-10,y-65,x+10,y-65,x,y-53],'#ffba24',ink,2)
  }
  if(break959)ring(x,y,46,1-smoke.left/15,'#ffdc62');
  if(!i&&b.fleet866&&!phase955)rim928(b,x,y);
  if(reply866)ring(x,y,45,(b.reply866-b.t)/54,'#fff7ce');
  if(i===0&&b.run822&&b.run822.sails843&&!wind&&b.run822.walk845){
   tag(x-43,y-84,86,26,ink);text('돛  1 / 2',x,y-71,16,'#88ebff')
  }
  if(wind)ring(x,y,47,(b.run822.wind843-b.t)/39,'#55eeff');
  if(!i&&catch862(b))ring(x,y,47,(b.duel.disc862.due-b.t)/14,'#ffb92c');
  if(shard856)ring(x,y,47,Tide.grip864(b)?1:(b.trip.crab.ready856-b.t)/39,tint);
  if(early)ring(x,y,47,Math.max(.1,(b.duel.attack.due-b.t+1)/7),tint);
  if(rip)ring(x,y,47,(b.open814-b.t)/(b.open814-b.duel.last.t),"#ffcb46");
  if(i===2&&b.power>0&&!far967)ring(x,y,44,b.power/100,'#ffcd53');
  if(!side&&b.fleet866&&b.r893&&b.hit866>b.t&&((i===2&&b.role===1&&b.r893[1]>0&&b.power>=b.r893[1]&&b.hero.special817<=b.hit866-45)||(i===0&&!b.role&&ready&&!gold866))){
   var age941=b.t-b.hit866+45;
   if(age941>=0&&age941<18){
    var end941=i===2?Math.min(100,b.power):100,start941=i===2?Math.max(0,end941-b.r893[1]):0;
    g.save();g.globalAlpha=Math.min(1,(18-age941)/9);g.lineCap='round';
    g.beginPath();g.arc(x,y,44,start941*.06283-1.571,end941*.06283-1.571);
    g.strokeStyle=i?'#af580f':'#056a73';g.lineWidth=9;g.stroke();
    g.strokeStyle=i?'#fff7a5':'#adffef';g.lineWidth=5;g.stroke();g.restore()
   }
  }
  if(cd&&i!==2&&!dest955)ring(x,y,44,1-cd/(i?[113,105,126,115][b.role]:64),tint);
  if(i===0&&v&&ready)ring(x,y,47,1-v[2]/v[7],v[2]<=Tide.window863(b)?gold:'#fa6655');
  if(ball){ring(x,y,47,b.deck827.pending863>b.t?1:(b.deck827.until-b.t)/42,gold);ball827(x-2,y-9,1.07)}
  else if(wind)sailIcon843(x,y-10,.82,fg);else if(ready&&i===2)crown921(x,y-10,fg);
  else if(dest955){
   oval(x,y-10,13,13,null,'#ffdc68',3);oval(x,y-10,6,6,'#ffdc68');fg='#ffeaad'
  }
  else if(ready)emblem(i===0?0:i===2?5:b.role+1,x,y-10,.98,fg);
  else if(drill834&&drill834.lesson873&&i===1)emblem(b.role+1,x,y-10,.98,fg);
  else text(i===2?b.power+'%':(cd/TICKS_PER_SECOND).toFixed(1),x,y-9,24,milk);
  text(label,x,y+19,label.length>5?16:18,fg);
  if(i===1&&phase955===3)oval(x,y,50,50,null,"#91ffcc",5);
  if(!phase955&&i===1&&(pre887||early||rip||reply866)&&slide887&&!queued887){
   if(slide887.over)oval(x,y,50,50,null,'#91ffcc',5);
   poly([726,405,739,405,739,398,756,418,739,438,739,431,726,431,735,418],'#ffcf4f',ink,3)
  }
  if(i===0&&b.trip&&b.trip.crab&&b.trip.crab.due>b.t&&ready){
   var claw=b.trip.crab,now=parryNow(b);if(Math.abs(claw.vertical?b.hero.x-claw.x:b.hero.y-claw.y)>63)continue;
   ring(x,y,51,now?1:(b.t-claw.start)/(claw.due-claw.start-11),now?'#ffca43':'#52e1c8');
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
function target837(b,p){
 var hit=null,best=39;
 var point={x:(p.x-viewX)/viewScale,y:(p.y-viewY)/viewScale};
 b.teams.concat(b.chief).forEach(function(u){
  if(!u.hp)return;
  var o=b.fleet866&&offset870(u,b);
  var dist=Tide.d(point,o?{x:u.x+o[0],y:u.y+o[1]}:u);
  if(dist<best){hit=u;best=dist}
 });
 return hit
}
function weak837(b){
 if(!b.tactics||!b.aim836||!b.snare)return null;
 var a=b.teams[b.snare.i],c=b.teams[b.snare.j],h=b.hero,r=Tide.jobs[b.role][5];
 if(!a.hp||!c.hp)return null;
 if(a.id===b.lock)return a;if(c.id===b.lock)return c;
 var da=Tide.d(a,h),dc=Tide.d(c,h);
 if((da<=r)!==(dc<=r))return da<=r?a:c;
 return a.hp===c.hp?(da<=dc?a:c):a.hp<c.hp?a:c
}
function break837(b,u){
 var current=ghost||s;
 if(!current||current.over||current.offer||!current.snare||!u.hp||side||quit)return;
 if(current.teams[current.snare.i].id!==u.id&&current.teams[current.snare.j].id!==u.id)return;
 if(current.lock!==u.id)order(4,u.id,0)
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
 var prey=weak837(b);
 if(prey&&!b.over){
  var focus=b.lock===prey.id,close=Tide.d(prey,b.hero)<=Tide.jobs[b.role][5];
  var name=Tide.army[prey.kind][0];
  text(focus?name+' 집중 공격 중':'선원을 쓰러뜨리면 포위 해제',307,423,17,focus?'#57e2cc':milk);
  text(name+'  '+prey.hp+' HP   ·   '+(!close?'사거리 밖':b.direct?'공격 버튼으로 타격':'자동 공격 거리'),307,451,16,gold);
  btn(436,408,144,58,focus?'집중 해제':name+' 조준',function(){if(focus){if((ghost||s).lock===prey.id)order(4,prey.id,0)}else break837(b,prey)},focus?'#57e2cc':'#ffca52',18);
  return
 }
 var desc=b.path.map(function(k,i){return Tide.talents[i][k][0]}).join('  ·  ');
 text(!b.trip&&b.hero.counter?'반격 준비   ×2.25    '+(b.hero.counter/30).toFixed(1)+'초':!b.trip&&b.perfect>b.t?'반격 성공':b.follow>b.t?'마무리  '+((b.follow-b.t)/TICKS_PER_SECOND).toFixed(1)+'초':b.riposte>b.t?'돌진 베기  '+((b.riposte-b.t)/TICKS_PER_SECOND).toFixed(1)+'초':b.riposteHit>b.t?'반격 성공':b.refund>b.t?'관통 성공 · 재사용 단축':b.miss>b.t?'조금 더 가까이!':b.perfect>b.t?'완벽 회피  ·  반격 준비':desc||'적을 쓰러뜨리고 특성을 선택하세요',360,425,18,gold);
 text(!b.trip&&b.hero.counter?(b.direct?'공격을 눌러 반격하세요':'적에게 접근하면 자동 반격'):b.lock>=0?'집중 공격 중':b.direct?'공격을 누르고 방향 조준  ·  놓으면 정지':b.trip&&b.role===2?'폭풍을 끌어 적이 올 곳에 놓기':b.trip&&b.role===3?'돌진 적중 후 한 번 더 눌러 마무리':b.trip&&b.role===1?'관통 사격을 끌어 금색 조준선 맞추기':b.trip&&b.role===0?'공격 직전 회피하면 돌진 베기':level===3?'최종 성장 완료':'자동 공격   ·   적을 탭해 집중 공격',360,454,15,milk);
 if(b.lock>=0)btn(533,410,89,53,'해제',function(){order(4,b.lock,0)},milk,16)
 }
}

'use strict';
function ring(x,y,r,k,c){g.beginPath();g.arc(x,y,r,-1.571,-1.571+6.283*Math.max(.001,k));fill(null,c,4)}
function warn(x,y,r,k,friendly,quiet870){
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
 if(!friendly&&quiet870===true){var edgeX=x+(x<480?r:-r);poly([edgeX,y-13,edgeX+13,y+10,edgeX-13,y+10],edge,"#fff9e1",2);text("!",edgeX,y+1,18,milk)}else if(!friendly&&!quiet870){
  var py=y-r>86?y-r:y+r<331?y+r:y,px=py===y?x-r:x;
  poly([px,py-14,px+14,py+11,px-14,py+11],edge,'#fff9e1',2);
  text('!',px,py+2,19,'#ffffff')
 }
 g.restore()
}
function cue810(b){
 if(netActive836(b))return;
 if(!learning810()||b.trip&&(!b.trip.j||b.trip.crab)||b.offer&&!side||b.t>420&&!(side&&b.salvo>b.t))return;
 var danger=!side&&b.teams.concat(b.chief).some(function(u){return u.hp&&u.wind&&Math.hypot(u.ax-b.hero.x,u.ay-b.hero.y)<u.rad});
 var prompt=side?(tap&&tap.moved?'':!b.calls?(aim>=5?'청록색 안을 터치':'카드를 끌어서 출전'):b.t<125?'선원이나 카드를 끌어 이동':''):danger?'빗금 밖으로 이동':b.t<75?'왼쪽을 밀어 이동':b.t<155?(b.direct?'공격을 누르고 조준':'가까이 가면 자동 공격'):'';
 if(side&&b.salvo>b.t)prompt=b.salvo-b.t<=9&&b.salvo-b.t>=3?'지금 기폭!':'포격 버튼을 다시 눌러 기폭';if(!prompt)return;
 var x=480;if((b.hero.y<165&&Math.abs(b.hero.x-x)<150)||(b.chief.y<165&&Math.abs(b.chief.x-x)<150))x=b.hero.x>460?280:700;
 rim(x-110,63,220,36,danger?'#891532':'#071a2a','#fff3d6',2);
 text(prompt,x,82,19,'#fff')
}

var colors=['#2558a7','#13775f','#8160bc','#bd4838','#c94530','#455678','#338979','#8e3d67'];
function fighter(u,b){
 if(!u.hp&&!u.fall)return;
 if(!side||b.fleet866){if(!b.hunt814)return unitArt(u,b);var hit=b.fx.slice().reverse().find(function(f){return f[8]===u.id});g.save();if(hit&&!calm&&!b.duel){var force=Math.max(0,1-(b.t-hit[1])/7),angle=Math.atan2(hit[5]-hit[3],hit[4]-hit[2]);g.translate(7*force*Math.cos(angle),5*force*Math.sin(angle))}if(b.duel)pose815(b,u);unitArt(u,b);g.restore();return}
 g.save();g.translate(0,u.y);g.scale(1,1/.81);g.translate(0,-u.y);unitArt(u,b);g.restore()
}
// Rendering only: deterministic stride, contact and damage history for seven actors.
var footwork={};
// Face the most recent swing during recovery, then track a nearby opponent.
// Direction affects the atlas cycle only, never hero controls or targeting.
function face949(u,b,a){
 if(u!==b.hero||!(b.fleet866||b.duel)||b.over||b.intro866||!u.hp||u.roll||u.stun||u.rush||b.lunge)return null;
 if(!side&&screenId==='play'){
  if(cast&&!cast.cancel&&Math.abs(cast.dx)>6)return cast.dx<0;
  if(fire88&&Math.abs(fire88.dx)>6)return fire88.dx<0
 }
 if(b.direct&&b.stroke&&b.t>=b.stroke.t&&b.t-b.stroke.t<10&&Math.abs(b.stroke.x)>.12)return b.stroke.x<0;
 var chosen=null;
 for(var j=b.fx.length-1;j>=0;j--){
  var f=b.fx[j],age=b.t-f[1];
  if(age<0||age>=10||f[8]===3||f[14]||f[13]||f[12]!=null&&f[12]!==u.id||!f[6])continue;
  if(!chosen||f[1]>chosen[1]||f[1]===chosen[1]&&(f[9]===11||chosen[9]!==11&&f[6]>chosen[6]))chosen=f
 }
 if(chosen&&Math.abs(chosen[4]-chosen[2])>5)return chosen[4]<chosen[2]
 if(b.direct)return null;
 var t=Tide.nearest(b);
 if(!t||!t.hp||Tide.d(u,t)>Tide.jobs[b.role][5]+20)return null;
 return Math.abs(t.x-u.x)<12?a.left:t.x<u.x
}
function drive949(b){
 var h=b.hero;
 if(calm||!h.hp||h.hit||h.roll||h.stun||h.rush||b.lunge||b.over||b.intro866||!h.sw||!(b.fleet866||b.duel))return null;
 var m=move917(b);
 if(!m||m.skill||m.age>=6||m.l<8)return null;
 var p=m.age/6,k=1-p,reach=[3.5,-2.7,-2.1,4.2][b.role]*(m.f[7]?1.35:1);
 var dist=reach*(p<.18?.65+.35*Math.sin(p/.18*1.5708):k*k/.6724);
 return {x:Math.cos(m.angle)*dist,y:Math.sin(m.angle)*dist*.68}
}
function stridePose(u,b,slot,scale,dx){
 var a=footwork[slot],dt=a?b.t-a.t:0;
 if(!a||dt<0||dt>12||b.t===0||(!a.alive&&u.hp)){
  a=footwork[slot]={x:u.x,y:u.y,t:b.t,phase:0,last:-99,left:dx<0,sw:0,land:-99,chip:-99,roll:-99};
  dt=0
 }
 var vx=u.x-a.x,vy=u.y-a.y,len=Math.hypot(vx,vy),target=dx<0,face=face949(u,b,a);
 if(dt>0){
  if(len>.12&&len<dt*13&&!u.stun&&u.hp&&!u.roll){
   if(Math.abs(vx)>.4&&!u.sw&&!u.wind)a.left=vx<0;
   var reverse=face!=null&&Math.abs(vx)>len*.35&&face!==(vx<0);
   var step=a.phase+(reverse?-len:len)/(76*scale*145/162);
   if(!calm&&!u.sw&&!u.wind&&Math.floor(step*2)!==Math.floor(a.phase*2)&&b.t-a.land>=4){
    a.land=b.t;a.px=u.x-vx*.42+(Math.floor(step*2)%2?7:-7)*scale;
    a.py=u.y+18;if(slot>=8){if(!a.steps)a.steps=[];a.steps.push({x:a.px,y:a.py,r:Math.atan2(vy,vx),t:b.t});if(a.steps.length>6)a.steps.shift()}a.drift=-vx/len
   }
   a.phase=step<0?step-Math.floor(step):step%1;a.last=b.t
  }else if(b.t-a.last>2&&Math.abs(dx)>5)a.left=target;
  if(u.sw||u.wind)a.left=target;
  if(u.sw>a.sw)a.start=b.t-Math.max(0,6-u.sw);
  a.sw=u.sw;a.t=b.t;a.x=u.x;a.y=u.y
 }
 if(face!=null)a.left=face;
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
 a.fall=!u.hp?Math.max(0,Math.min(16,screenId==='strike'&&b.over?16*(1-(finishAt-performance.now())/strikeSpan980(b)):17-u.fall)):0;
 a.pose=!u.hp?16+Math.min(3,Math.floor(a.fall/4)):u.sw?Math.min(15,12+Math.floor((b.t-(a.start==null?b.t:a.start))*.68)):u.wind?11:b.t-a.last<2?1+Math.floor(a.phase*10):Math.sin((b.t+slot*5)*.115)>.45?20:0;
 return a
}
// Contact timing is visual only. Anchor the recoil to the confirmed hit,
// never delay the next simulation tick, dodge, wind-up or network message.
function beat916(b,a,heavy){
 if(calm||!(b.duel||b.fleet866)||a.event==null)return null;
 var dt=b.t-a.chip;
 if(dt<0||dt>=(heavy?10:7))return null;
 var t=dt+(screenId==='play'?Math.max(0,Math.min(1,clock*.03)):0);
 var hold=heavy?1.45:.8,end=heavy?10:7;
 var p=Math.min(1,Math.max(0,(t-hold)/(end-hold)));
 // Fast compression, a brief recoil, then settle back onto the planted foot.
 var compression=Math.max(0,1-(t-hold)/2.5);
 var recoil=p<.19?.58+.42*Math.sin(p/.19*1.5708):Math.pow(1-(p-.19)/.81,2);
 return {push:(heavy?9:5)*recoil,squash:(heavy?.095:.052)*compression,hold:t<=hold}
}
function direction916(b,f){
 if(!f||calm||b.over||b.intro866)return;
 var u=side?b.chief:b.hero;
 if(f[8]!==u.id||!u.hp||u.roll||Tide.target866(b))return;
 var dx=f[2]-f[4],dy=f[3]-f[5],t=b.t-f[1];
 if(t<0||t>=8||dx*dx+dy*dy<64)return;
 var p=(t+Math.min(1,Math.max(0,clock*.03)))/8;
 var r=42+6*p,angle=Math.atan2(dy/.52,dx);
 g.save();g.globalAlpha=Math.min(1,1.7*(1-p));
 g.translate(u.x,u.y+17);g.scale(1,.52);
 at(0,0,1,angle,function(){
  g.beginPath();g.arc(0,0,r,-.52,.52);
  g.strokeStyle=ink;g.lineWidth=10;g.stroke();g.strokeStyle='#ff6044';g.lineWidth=5;g.stroke();
  poly([r+15,-11,r+2,0,r+15,11,r+12,0],'#ffe9cc',ink,1.7)
 });g.restore()
}
function chip916(b,u){
 var lost=0;
 for(var i=b.fx.length-1;i>=0;i--){
  var f=b.fx[i],age=b.t-f[1];
  if(f[8]!==u.id||age<0||age>=15||!(f[6]>0))continue;
  lost+=f[6]*Math.min(1,(15-age)/10)
 }
 return Math.min(u.max-u.hp,lost)
}
function rank916(f){
 var self=f[8]===(side?2:3);
 return (f[10]?16:0)+(f[7]||f[9]===7||f[9]===6?8:0)+(self?4:0)+Math.min(3,f[6]/100)
}

// Presentation only. A defeated crew member clears the pickup without moving its hit area.
function launch974(u,b,a){
 if(calm||u.hp||!u.fall||a.event==null||u===b.hero||u===b.chief||u.fused||!(b.duel||b.fleet866))return null;
 var t=Math.max(0,Math.min(1,(a.fall+(screenId==='play'?Math.max(0,Math.min(1,clock*.03)):0))/16));
 var nx=a.nx||0,ny=a.ny||0,dir=nx<0?-1:1;
 var p=1-(1-t)*(1-t),lift=4*t*(1-t),range=b.duel?67:44;
 return {x:(Math.abs(nx)<.32?dir*.32:nx)*range*p,y:ny*range*.52*p-(b.duel?46:31)*lift,
  spin:dir*(.18*p+.93*t),zoom:1+.17*lift-.29*t*t,fade:Math.min(1,3.6*(1-t)),p:t,dir:dir}
}
function debris974(u,v){
 var t=v.p;if(t<=0||t>=1)return;
 g.save();g.translate(u.x,u.y+12);g.globalAlpha=v.fade;
 oval(v.x,4,16-7*t,5-2*t,'#46352a55');
 for(var i=0;i<4;i++){
  var dir=(i%2?-1:1)*v.dir,step=t*(1.8-.8*t),dy=-4*(23+7*i)*t*(1-t);
  at(dir*(8+(18+i*6)*step),dy+5+(i%3-1)*11*t,1,dir*(i+5*t),function(){
   poly([-6,-5,0,-2,3,-5,6,-1,2,5,-4,4],'#fff8d4','#522e29',1.6);
   poly([-4,2,1,2,5,-1,2,4,-3,3],'#e8a849')
  })
 }
 g.restore()
}
function wound974(b,u){
 if(!u.hp||u!==b.hero||side||!b.duel||b.over||!simple870(b))return;
 var loss=chip916(b,u);
 if(loss<=0)return;
 var age=15;
 for(var i=b.fx.length-1;i>=0;i--){var f=b.fx[i];if(f[8]===u.id&&f[6]>0&&b.t>=f[1]){age=b.t-f[1];break}}
 if(age>=15)return;
 var w=58,x=u.x-w/2,y=u.y+30;
 if(y*viewScale+viewY>360)y=u.y-66;
 g.save();g.globalAlpha=Math.min(1,(15-age)/5);
 box(x-2,y-2,w+4,10,ink);
 box(x,y,w*(u.hp+loss)/u.max,6,'#ff7459');
 box(x,y,w*u.hp/u.max,6,'#52efc2');
 box(x+w*u.hp/u.max-1,y-1,2,8,'#fff4cf');
 g.restore()
}
function unitArt(u,b){
 var main=u===b.hero,chief=u===b.chief,kind=main?b.role:chief?4+b.cap:[5,3,1,6,7][u.kind],sz=main||chief?.65:u.kind===4?.77:u.rank===2?.51:.405;
 var boss=b.trip&&!b.trip.j&&u===(b.trip.k?b.hero:b.chief);
 var leader=chief&&b.hunt814&&!boss&&painted('captains');if(leader)sz=b.duel?.84:.74;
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
 if(main)gesture917(b,a);
 var dead=!u.hp,fall=a.fall/16,age=dead?a.fall:b.t-a.chip,heavy=dead||a.hard;
 var size=boss?1.32:sz/.65,impact=a.event!=null&&age>=0&&age<(heavy?12:7);
 var p=impact?age/(heavy?12:7):1,push=calm||!impact?0:(heavy?6:3)*size*Math.max(0,1-p*3);
 var beat=!dead&&!u.roll&&impact&&beat916(b,a,heavy);
 if(beat){
  push=beat.push*size*(chief?.76:1);
  if(beat.hold&&!u.wind&&!u.sw&&!u.stun&&!u.rush)a.pose=23
 }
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
 if(b.fleet866&&(side||!u.wind&&marked979!==u))feet979(u,b);
 if(!dead&&u.id===b.lock&&(!b.fleet866||!side&&!marked979&&!Tide.target866(b)))oval(u.x,u.y+16,35,13,null,ink,3);
 if(!dead&&(u.inv||(!main&&b.guard&&!b.fleet866)))oval(u.x,u.y-3,37,40,'#38b6ff28',blue,3);
 var drive=main&&drive949(b);
 var flight=dead&&launch974(u,b,a);if(flight)debris974(u,flight);
 var change=dead||push||lean;
 if(change){
  g.save();g.translate(u.x+rx,u.y+18+ry);
  if(flight){
   g.globalAlpha*=flight.fade;g.translate(flight.x,flight.y);g.rotate(flight.spin);g.scale(flight.zoom,flight.zoom)
  }else if(dead){
   g.globalAlpha*=Math.min(1,(1-fall)*2.7);
   if(!calm){
    var arc=4*fall*(1-fall);
    g.translate((a.nx||0)*13*fall,-11*arc*size);
    if(boss){g.rotate((a.left?1:-1)*fall*.51);g.scale(1+fall*.12,1-.51*fall)}
   }
  }else{
   g.rotate(lean+(a.nx||0)*push*(beat?.024:.018));
   if(beat)g.scale(1+beat.squash,1-beat.squash);else g.scale(1+push*.009,1-push*.014)
  }
  g.translate(-u.x,-u.y-18)
 }
 
 if(boss)beast(u,b);
 else if(leader)modelPose(u.x,u.y+18,sz,a.left,b.cap,pose823(b,u,a),paint.captains);
 else if(u.fused&&painted('giants'))modelPose(u.x,u.y+18,.86,a.left,[3,5,9,6,10,12].indexOf(u.fused),a.pose,paint.giants);
 else if(painted('mates'))modelPose(u.x,u.y+18,sz,a.left,kind,a.pose,null,drive);
 else{
  oval(u.x,u.y+17,main||chief?32:21,10,'#89562266');
  pirate(u.x,u.y,sz,chief||u.kind===4,a.left,b.t-a.last<2?a.phase*6.283:0,u.sw||0,kind)
 }
 if(change)g.restore();
 if(impact&&!flight){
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
 if(u.kind===3&&!(b.herb882&&b.herb882.due>b.t&&u===b.teams[3]&&!u.stun&&!b.over)){box(u.x-6,u.y-31,12,4,milk);box(u.x-2,u.y-35,4,12,milk)}
 if(u.pop)ring(u.x,u.y,35,u.pop/18,gold);

}
function pathShield(u){at(u.x-13,u.y+5,.51,0,function(){path("M-16 -18L16 -18L13 5L0 20L-13 5Z",blue,ink,4);path("M0 -13L0 10",null,gold,5)})}
function impact(f){
 if(!audio||!sound||screenId==='replay'||audio.state==='closed')return;
 var t=audio.currentTime,k=weight(f),taken=(f[8]===3)!==!!side;
 var voice=f[9]===11?6:f[9]===5||f[9]===8&&f[8]===3?5:f[8]===3?4:s.role,bank=impact.bank;
 if(!bank||bank.ctx!==audio)bank=impact.bank={ctx:audio,samples:{},last:-1,priority:0};
 // Never stack hits from one volley. Let a finisher replace a lighter hit.
 var age=t-bank.last;
 if(age<.032||age<.092&&k<=bank.priority||age<.125&&k<bank.priority)return;
 var key=voice*8+k*2+(taken?1:0),buf=bank.samples[key];
 if(!buf){
  // Blade, bow, ice, glove, crew and cannon. Bake a single bounded mono transient once.
  var rate=audio.sampleRate,duration=[.106,.142,.182,.245][k],tau=Math.PI*2;
  buf=bank.samples[key]=audio.createBuffer(1,Math.ceil(rate*duration),rate);
  var samples=buf.getChannelData(0),base=[202,269,311,156,179,128,134][voice]*(taken?.84:1);
  var chime=[1610,890,2120,395,590,240,1180][voice]*(taken?.7:1);
  var seed=871+key,noise=0,phase=0,ringPhase=0;
  for(var i=0;i<samples.length;i++){
   var z=i/rate,p=z/duration;
   seed=seed*16807%2147483647;
   noise+=((seed/1073741824-1)-noise)*[.58,.46,.32,.2,.26,.15,.38][voice];
   phase+=tau*(base*(.32+1.4*Math.exp(-z*71))-k*3)/rate;
   ringPhase+=tau*chime*(voice===1?1.29-.67*p:1-.09*p)/rate;
   var thud=Math.sin(phase)*(.56+.08*k)*Math.exp(-p*4);
   var tail=Math.sin(ringPhase)+.52*Math.sin(ringPhase*(voice===2?1.499:2.37));
   var overtone=tail*[.15,.19,.22,.09,.11,.07,.18][voice]*Math.exp(-p*(voice===2?3:7));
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
// Keep shake on the render clock. Only smooth uninterrupted follow and zoom.
var camera872=null;
function follow872(b,x,y,z){
 var a=camera872,h=b.hero;
 if(calm||screenId!=='play'||pause829||quit||b.over||h.roll||h.hit||h.stun||b.lunge||b.drill834||prev870&&prev870.roll[h.id]){
  camera872=null;return
 }
 if(!a||a.game!==b||a.t!==b.t){
  var valid=a&&a.game===b&&a.t+1===b.t&&Math.abs(x-a.x)<28&&Math.abs(y-a.y)<28&&Math.abs(z-a.z)<.045;
  camera872=a={game:b,t:b.t,x:x,y:y,z:z,dx:valid?a.x-x:0,dy:valid?a.y-y:0,dz:valid?a.z-z:0,valid:!!valid}
 }
 if(!a.valid){
  var pos=offset870(h,b);
  if(pos){viewX-=pos[0]*z;viewY-=pos[1]*z}
  return
 }
 var left=1-Math.max(0,Math.min(1,clock*.03));
 viewX+=a.dx*left;viewY+=a.dy*left;viewScale+=a.dz*left
}
// Screen-space adjustment after follow smoothing. Keep the HUD and simulation untouched.
function victory980(b){
 return !!(b&&b.hunt814&&b.trip&&!b.trip.k&&!b.drill834&&b.over===1&&!b.chief.hp)
}
function strikeSpan980(b){return !calm&&victory980(b)?420:230}
function lens980(b){
 if(!b.hunt814||!b.trip||b.trip.k||b.drill834)return;
 var hero=b.hero,c=b.chief,old=viewScale;
 var hx=hero.x*old+viewX,hy=hero.y*old+viewY;
 var wide=Math.max(b.duel?.91:1,old*10/11);
 // Preserve the existing wider shot when a throw or route choice already pulls back.
 if(b.duel)wide=Math.min(old,Math.max(Math.min(old,1.08),wide));
 var x=hx-hero.x*wide,y=hy-hero.y*wide;
 if(!b.duel){
  x=Math.max(960*(1-wide),Math.min(0,x));
  y=Math.max(480*(1-wide),Math.min(0,y))
 }
 viewScale=wide;viewX=x;viewY=y;
 if(calm||screenId!=='play'&&screenId!=='strike')return;
 var win=screenId==='strike'&&victory980(b),tx=c.x,ty=c.y,amount=0;
 if(win){
  var progress=1-(finishAt-performance.now())/strikeSpan980(b);
  amount=.085*pulse980(progress,.34)
 }else if(!b.over){
  var v=b.duel&&b.duel.fin839,at=-100;
  if(v){at=v.t;tx=v.tx;ty=v.ty}
  else if(!b.duel&&hero.special817!=null){
   for(var i=b.events814.length-1;i>=0;i--){
    var f=b.events814[i];
    if(f[1]<hero.special817)break;
    if(f[1]===hero.special817&&f[9]===6&&f[12]===hero.id){at=f[1];tx=f[4];ty=f[5];break}
   }
  }
  amount=.055*pulse980((b.t-at+Math.max(0,Math.min(1,clock*.03)))/13,.25)
 }
 if(!amount)return;
 var pick=b.duel&&b.duel.cross855;
 if(!win&&pick&&!pick.pick&&b.t<pick.end)amount*=Math.max(0,1-(b.t-pick.t+1)/8);
 var ax=Math.max(94,Math.min(866,x+wide*(hero.x+(tx-hero.x)*(win?.78:.55))));
 var ay=Math.max(120,Math.min(330,y+wide*(hero.y+(ty-hero.y)*(win?.78:.55))-12));
 // Avoid pushing an edge actor underneath the health or action panels.
 if(!amount)return;
 // Clamp the pan, not the scale, so an actor crossing a margin cannot cause a snap.
 function pan(p,q,a,lo,hi){
  var left=Math.max(Math.min(lo,p)-p*(1+amount),Math.min(lo,q)-q*(1+amount));
  var right=Math.min(Math.max(hi,p)-p*(1+amount),Math.max(hi,q)-q*(1+amount));
  if(left>right)return -p*amount;
  return Math.min(right,Math.max(left,-a*amount))
 }
 var mx=pan(x+wide*hero.x,x+wide*tx,ax,52,908);
 var my=pan(y+wide*hero.y,y+wide*ty,ay,122,350);
 viewX=x*(1+amount)+mx;viewY=y*(1+amount)+my;viewScale=wide*(1+amount)
}
function pulse980(p,peak){
 if(!(p>0&&p<1))return 0;
 var q=p<peak?p/peak:(1-p)/(1-peak);
 return q*q*(3-2*q)
}
function hitCamera(){
 if(screenId==='play'&&s.hunt814)gear831(s);
 if(s.duel&&s.duel.disc862&&screenId==='play'){
  var cue862=s.duel.disc862;
  if(!cue862.end){
   var note862=cue862.back?4:cue862.catchAt?3:cue862.due-s.t<=18?2:1;
   if(hitCamera.shield!==cue862||hitCamera.note!==note862){
    hitCamera.shield=cue862;hitCamera.note=note862;
    sample814([0,3,1,7,2][note862],.32,[0,.78,1.24,1.52,.82][note862],0,.36)
   }
  }
 }
 if(s.duel&&screenId==="play")sound815(s);
 if(s.aid838&&screenId==='play'&&s.t-s.aid838[0]<8&&aidSound838!==s.aid838[0]){
  aidSound838=s.aid838[0];sample814(7,.23,1.18,0,.32);sample814(7,.16,1.48,.085,.29)
 }
 if(s.joined&&screenId==="play"&&glow819.heard!==s){glow819.heard=s;sample814(3,.46,.7,0,.52);sample814(7,.48,1.28,.085,.45)}
 if(s.hunt814&&screenId==='play'&&s.slam814&&(hitCamera.owner!==s||hitCamera.heard!==s.slam814)){hitCamera.owner=s;hitCamera.heard=s.slam814;sample814(3,.4,.65,0,.52);if(s.open814>s.t)sample814(2,.32,1.3,.08,.46)}
 var focus=null,voices821=[null,null];
 s.fx.forEach(function(f){
 if(f[0]<=lastFX)return;
 lastFX=f[0];
 if(screenId!=='play'&&screenId!=='strike')return;
 if(s.t>=f[1]&&s.t-f[1]<=6&&f[6]>0)pick821(voices821,f);
 if(s.duel||s.fleet866){if(s.t>=f[1]&&s.t-f[1]<=6&&f[6]>0&&(!focus||rank916(f)>rank916(focus)))focus=f}else if(!focus||weight(f)>weight(focus))focus=f
 });
 if(focus){
 if(!bank814)impact(focus);else mix821(voices821);
 var n=weight(focus);
 if(s.fleet866||s.duel){
  var self916=focus[8]===(side?2:3),critical916=focus[7]||focus[10]||focus[9]===7||focus[9]===6;
  if(!critical916)n=self916?1:0;
  else n=Math.max(n,2);
  if(!n&&!calm&&haptics&&navigator.vibrate&&time-rumbleAt>.34&&(!side||focus[8]===3)){
   try{navigator.vibrate(8)}catch(e){}rumbleAt=time
  }
 }
 if(n>0&&!calm&&(time-kickAt>.23||n>kickPower)){
 kickAt=time;kickPower=n;kickX=focus[4];kickY=side?34+.81*focus[5]:focus[5];
 if(haptics&&navigator.vibrate&&time-rumbleAt>.28){try{navigator.vibrate(n===3?32:n===2?19:10)}catch(e){}rumbleAt=time}
 }
 }
 var t=(time-kickAt)/(.135+.045*kickPower);
 var k=calm||side&&tap&&tap.moved||t<0||t>=1||screenId!=='play'&&screenId!=='strike'?0:(1-t)*(1-t)*kickPower;
 viewScale=1+.021*k;
 viewX=kickX*(1-viewScale)+1.7*k*Math.cos(22*t);
 viewY=kickY*(1-viewScale)+1.15*k*Math.sin(25*t);
 if(s.hunt814){
 var hero=s.hero,zoom=calm?1.24:1.46;
 var px=Math.min(0,Math.max(960*(1-zoom),470-hero.x*zoom)),py=Math.min(0,Math.max(480*(1-zoom),235-hero.y*zoom));
 if(s.duel||s.deck827||s.trip&&s.trip.crab){zoom=calm?1.15:1.34;var target=Tide.nearest(s),lx=Math.max(-90,Math.min(90,(target.x-hero.x)*.29)),ly=Math.max(-85,Math.min(85,(target.y-hero.y)*.59));
 if(calm){lx=ly=0}else{zoom=Math.max(1.08,Math.min(zoom,240/(Math.abs(target.y-hero.y)||1),510/(Math.abs(target.x-hero.x)||1)))}
 if(hitCamera.game!==s||s.t<hitCamera.tick){hitCamera.pad=0;hitCamera.game=s;hitCamera.zoom=zoom;hitCamera.cx=lx;hitCamera.cy=ly}
 if(s.deck827)zoom=Math.min(zoom,1.32);if(s.trip.crab)zoom=Math.min(zoom,1.21);
 if(!s.shield814&&!calm){var spread=Math.abs(target.y-hero.y);zoom=Math.min(zoom,Math.max(.91,274/(spread+95)))}
 var lerp=1-Math.pow(.79,Math.max(0,s.t-(hitCamera.tick||0)));
 hitCamera.tick=s.t;hitCamera.cx+=(lx-hitCamera.cx)*lerp;hitCamera.cy+=(ly-hitCamera.cy)*lerp;
 hitCamera.zoom+=(zoom-hitCamera.zoom)*lerp;zoom=hitCamera.zoom;px=470-hero.x*zoom-hitCamera.cx;py=225-hero.y*zoom-hitCamera.cy;
 if(!s.shield814&&!calm){
  var floor=68+zoom*77-target.y*zoom,ceiling=355-target.y*zoom;
  var desired=Math.max(133-hero.y*zoom,Math.min(345-hero.y*zoom,Math.max(floor,Math.min(ceiling,py))));hitCamera.pad+=(desired-py-hitCamera.pad)*lerp;py+=hitCamera.pad
 }
 }
 var follow862=s.duel&&s.duel.disc862;
 if(follow862&&follow862.back&&!calm){
  var mix862=Math.max(0,Math.min(1,(s.t-follow862.back)/10,(follow862.back+52-s.t)/15));
  var zz862=Math.min(zoom,796/(Math.abs(s.chief.x-hero.x)||1),198/(Math.abs(s.chief.y-hero.y)||1));
  px+=(480-(hero.x+s.chief.x)*zz862/2-px)*mix862;py+=(235-(hero.y+s.chief.y)*zz862/2-py)*mix862;zoom+=(zz862-zoom)*mix862
 }
 var fork855=s.duel&&s.duel.cross855;
 if(fork855&&!s.drill834){
  var left855=Math.min(fork855.end,fork855.pick?fork855.at:Infinity)-s.t;
  var mix855=Math.min(1,(s.t-fork855.t+1)/8,Math.max(0,(left855+12)/12));
  if(mix855>0){
   var cz855=calm?zoom:Math.min(zoom,1.08),cx855=(fork855.spots[0].x+fork855.spots[1].x)*.5,cy855=(fork855.spots[0].y+fork855.spots[1].y)*.5;
   if(calm){cx855=hero.x;cy855=hero.y} px+=(480-cx855*cz855-px)*mix855;py+=(218-cy855*cz855-py)*mix855;zoom+=(cz855-zoom)*mix855
  }
 }
 if(s.deck827||s.trip&&s.trip.crab){
  px=Math.max(960*(1-zoom),Math.min(0,px));py=Math.max(480*(1-zoom),Math.min(0,py))
 }
 viewScale=zoom;viewX=px+(calm?0:2*k*Math.cos(21*t));viewY=py+(calm?0:k*Math.sin(22*t))
 }

 if(s.hunt814&&s.duel){
  follow872(s,px,py,zoom)
 }
 if(s.hunt814)lens980(s);
 if(screenId==='replay'&&film854&&film854.crew944!=null){
  viewScale=film854.zoom944;viewX=film854.x944;viewY=film854.y944;
  box(0,0,960,480,ink)
 }
 var sweep=ghost||s;
 if(sweep.intro866){
  var t866=90-sweep.intro866+(calm?0:Math.min(1,clock*.03)),p866=Math.max(0,Math.min(1,(t866-16)/37)),end866=Math.min(1,(90-t866)/22);
  p866*=p866*(3-2*p866);end866*=end866*(3-2*end866);
  viewScale=1+(calm?0:.32)*end866;viewX=-960*(viewScale-1)*p866;viewY=-222*(viewScale-1)
 }
 g.translate(viewX,viewY);g.scale(viewScale,viewScale)
}
function weight(f){return f[9]===6||f[9]===7||f[9]===8?3:f[9]?2:f[7]?1:0}
function sparks(f,t,x,y){
 var k=weight(f),p=t/(.26+.078*k);
 if(p>=1||!k&&calm)return;
 var angle=Math.atan2(y-f[3],x-f[2]),style=f[9],enemy=(f[8]===3)!==!!side;
 var job=f[14]===62?6:f[8]===3?4:s.role,ice=job===2,arrow=job===1;
 var col=enemy?'#ff764e':style===7?aqua:ice?'#70e4ff':job===3?'#ff933c':gold;
 if(arrow&&twin849(s,f))col='#ffbc27';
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
// One local health strip. Prefer the action marker, then the last damaged crew member.
function focus979(b){
 if(!b.fleet866||b.over||b.intro866||!b.hero.hp)return null;
 if(!side){
  if(Tide.target866(b))return null;
  var t=target914(b);
  if(t)return t===b.chief?null:t;
  if(b.direct&&fire88&&!fire88.cancel)return null
 }
 for(var i=b.fx.length-1;i>=0;i--){
  var f=b.fx[i];
  if(!(f[6]>0)||f[8]===b.hero.id||b.t<f[1]||b.t-f[1]>=15)continue;
  if(f[8]===b.chief.id)return null;
  for(var j=0;j<b.teams.length;j++)if(b.teams[j].id===f[8])return b.teams[j].hp?b.teams[j]:null
 }
 return null
}
function strip979(b){
 var u=focus979(b);
 if(!u||!u.hp||u.hp>=u.max)return;
 var off=offset870(u,b),x=u.x+(off?off[0]:0),y=u.y+(off?off[1]:0);
 var loss=chip916(b,u);
 for(var i=0;i<4;i++){
  var cy=y+[-46,-59,-33,46][i];
  if(cy*viewScale+viewY<63||cy*viewScale+viewY>373||x*viewScale+viewX<28||x*viewScale+viewX>932)continue;
  if(occupied89.some(function(p){return Math.abs(p.x-x)<p.w+25&&Math.abs(p.y-cy)<p.h+7}))continue;
  occupied89.push({x:x,y:cy,w:24,h:6});
  box(x-23,cy-5,46,10,ink);
  box(x-21,cy-3,42*(u.hp+loss)/u.max,6,milk);
  box(x-21,cy-3,42*u.hp/u.max,6,side?'#50f5cf':'#ff7464');
  return
 }
}
// Open red chevron for opponents, curved teal baseline for friendly crew.
var marked979=null;
function feet979(u,b){
 if(!u.hp||!b.fleet866||b.over||b.intro866||u===b.hero||u===b.chief||u.fall)return;
 var x=u.x,y=u.y+16;
 g.save();g.lineJoin='round';g.lineCap='round';
 g.beginPath();g.moveTo(x-13,y);
 if(side)g.quadraticCurveTo(x,y+8,x+13,y);
 else{g.lineTo(x,y+5);g.lineTo(x+13,y)}
 g.lineWidth=6;g.strokeStyle=ink;g.stroke();g.lineWidth=3;g.strokeStyle=side?'#50f5cf':'#ff7464';g.stroke();g.restore()
}
function crew89(b){
 occupied89=[];
 var men=b.teams.filter(function(u){return u.hp>0});
 men.concat([b.hero,b.chief]).forEach(function(u){
  var big=u===b.hero||u===b.chief||u.kind===4;
  var place=b.fleet866&&offset870(u,b);occupied89.push({x:u.x+(place?place[0]:0),y:u.y+(place?place[1]:0)-(big?17:9),w:big?28:18,h:big?34:23})
 });
 b.blasts.forEach(function(v){
  occupied89.push({x:v[0],y:v[1],w:13,h:14});
  if(b.fleet866&&v[8])occupied89.push({x:shotX867(v),y:v[1],w:17,h:17})
 });
 var h=b.hero;
 occupied89.push({x:h.x,y:side?Math.max(45,h.y-62):h.y<120?h.y+37:h.y-60,w:27,h:13});
 if(b.fleet866){
  occupied89.pop();focusBars870(b,h,b.chief);
  // Reserve the imminent-strike meter, action chevrons and cover badge before seating numbers.
  var actual979=target914(b),protectedUnit979=side&&escort978(b);
  men.concat(b.chief).forEach(function(u){
   var p=offset870(u,b),x=u.x+(p?p[0]:0),y=u.y+(p?p[1]:0);
   if(!side&&u.wind&&!u.stun&&Tide.d(h,{x:u.ax,y:u.ay})<u.rad)occupied89.push({x:x,y:y+35,w:22,h:10});
   if(u===actual979)occupied89.push({x:x,y:y+19,w:u===b.chief?42:32,h:10});
   if(protectedUnit979&&protectedUnit979.unit===u)occupied89.push({x:x+25,y:y+14,w:14,h:15})
  });
  strip979(b);
  return
 }
 if(!b.trip&&b.chief.hp&&h.hp){
  var c854=b.chief,p854=seat89(c854.x,c854.y-64,38,11);
  if(p854){
   var col854=side?aqua:'#ff8174';
   box(p854.x-20,p854.y-3,48,6,ink,ink,3);
   box(p854.x-20,p854.y-3,48*c854.hp/c854.max,6,col854);
   oval(p854.x-28,p854.y,11,11,ink,gold,1.5);text('장',p854.x-28,p854.y,15,gold)
  }
 }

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
 if(!b.fleet866&&(!learning810()||weight(f)>=2))sparks(f,t,f[4],f[5]);
 var row=list.filter(function(q){return (b.trip||!q.f[10]&&!f[10])&&q.id===f[8]&&(!b.fleet866||priority877(b,q.f)===priority877(b,f))&&Math.abs(q.tick-f[1])<=(b.trip?3:6)})[0];
 if(row){row.sum+=f[6];if(!row.f[10]&&weight(f)>weight(row.f))row.f=f}
 else list.push({id:f[8],tick:f[1],f:f,sum:f[6],t:t})
 });
 if(b.fleet866){
  var sides870=[null,null],spill=spill948(b);
  list.forEach(function(q){
   var i=q.id===3?0:1,old=sides870[i];
   if(old&&!q.f[10]&&!old.f[10]&&priority877(b,old.f)!==priority877(b,q.f)){if(priority877(b,q.f))sides870[i]=q;return}
   if(old&&spill&&q.tick===old.tick&&!q.f[10]&&!old.f[10]){
    if(old.id===spill[8]&&old.tick===spill[1])return;
    if(q.id===spill[8]&&q.tick===spill[1]){sides870[i]=q;return}
   }
   if(!old||q.f[10]&&!old.f[10]||!old.f[10]&&q.tick===old.tick&&q.sum>old.sum)sides870[i]=q
  });
  list=sides870.filter(Boolean)
 }
 list.sort(function(a,b){return (!!b.f[10]-!!a.f[10])*8+weight(b.f)-weight(a.f)}).slice(0,learning810()?3:6).forEach(function(q){
 var f=q.f,t=q.t,k=weight(f),taken=(f[8]===3)!==!!side;
 var shift=b.fleet866&&spread934&&spread934.b===b&&spread934.map[f[8]];var x=f[4]+(shift?shift[0]:0)+(spill&&q.id===spill[8]&&q.tick===spill[1]?0:(taken?-1:1)*59),y=f[5]+(shift?shift[1]:0)-43;
 if(y<91)y=f[5]+39;
 var seat=seat89(x,y-(k===3?10:0),q.sum>=100?42:31,k===3||!b.trip&&f[10]?26:16,f);if(!seat)return;x=seat.x;y=seat.y+(k===3?10:0)-(calm?0:7*t);
 var n=(k?22+3*k:18)*(1+(calm?0:b.fleet866?.12:.29)*Math.max(0,1-t*5));
 if(!b.trip)n=Math.max(n,f[10]?30:taken?26:23);
 g.save();g.globalAlpha=Math.min(1,(b.trip?3:5)*(1-t));g.font=n+'px Ink,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4.5;g.strokeStyle=ink;
 var value=(taken?'−':'')+q.sum;
 if(!b.trip){
  g.globalAlpha=f[10]?1:g.globalAlpha;
  var dx854=f[4]-x,dy854=f[5]-y,len854=Math.hypot(dx854,dy854);
  if(!b.fleet866&&len854>73){var a854=24/len854,z854=1-26/len854;
   poly([x+a854*dx854,y+a854*dy854,x+z854*dx854,y+z854*dy854],null,taken?'#b6382999':'#72532588',2)
  }
 }
 g.strokeText(value,x,y);g.fillStyle=taken?'#ff8876':!b.trip?'#ffd459':k?gold:milk;g.fillText(value,x,y);
 if(!b.trip&&f[10]){var loss=taken?'전사':'격파';g.font='17px Ink,sans-serif';g.strokeText(loss,x,y-22);g.fillText(loss,x,y-22)}
 else if(!b.fleet866&&(f[9]===7||f[9]===6||f[9]===8)){var label=f[9]===8?'정타':f[9]===7?'반격':'필살';g.font='15px Ink,sans-serif';g.strokeText(label,x,y-21);g.fillText(label,x,y-21)}
 g.restore()
 })
}
function showPort859(b){
 var h=b.trip&&b.trip.port859;
 return !!(h&&(!h.end||b.t-h.end<55))
}
function dispatch859(b){
 var h=b.trip&&b.trip.port859;
 if(!h||h.end||h.runner>=0||screenId!=='play')return;
 var u=Tide.runner859(b);
 if(!u){
  if(b.energy<3){message835(b,'지휘 3에 방패수 출전');return}
  order(5,h.x,h.y);u=Tide.runner859(b)
 }
 if(!u)return;
 aim=-1;hintEnd=0;selected=11+u.kind;order(27,0,0)
}
function portArt859(b){
 var h=b.trip.port859,x=h.x,y=h.y,ok=h.saved,dy=y<220?1:-1;
 var c=ok?aqua:h.lost?'#ec8371':'#ffc44d',m=h.runner>=0&&b.teams[h.runner];
 if(!h.end&&m&&m.hp&&Tide.d(h,m)>54){
  g.save();g.setLineDash([7,7]);poly([m.x,m.y,x,y],null,ink,6);poly([m.x,m.y,x,y],null,aqua,3);g.restore()
 }
 oval(x,y,54,54,ok?'#00dfb133':'#dd492732',ink,4);
 oval(x,y,51,51,null,c,3);
 if(!h.end){ring(x,y,45,(h.due-b.t)/(h.due-h.start),'#ff6246');if(h.progress)ring(x,y,39,h.progress/15,aqua)}
 var xx=x+45,yy=y+13;
 poly([xx,yy,xx,yy-69],null,ink,7);poly([xx,yy,xx,yy-69],null,'#f4c882',3);
 var lift=calm?0:Math.sin(b.t*.18)*3;
 poly([xx,yy-64,xx+45,yy-64+lift,xx+35,yy-50+lift,xx+45,yy-36+lift,xx,yy-36],ok?'#02766b':'#b82b2b',ink,3);
 oval(xx+17,yy-50,7,8,milk);oval(xx+15,yy-51,2,2,ink);oval(xx+20,yy-51,2,2,ink);
 oval(xx,yy-70,5,5,gold,ink,2);
 
}
function portNote859(b){
 var h=b.trip.port859,secs=((h.due-b.t)/30).toFixed(1),u=Tide.runner859(b);
 var msg=h.saved?'깃발 탈환   ·   지휘 +2':h.lost?h.training?'점령 허용   ·   선장 −'+(h.penalty||0):'항구 점령패':(h.training?'선장 피해까지  ':'점령패까지  ')+secs+'초';
 var y=h.y>220?174:246;
 var action=h.progress?'탈환 중':h.runner>=0?'지원 이동 중':u?'깃발 터치':'방패수 출전  ·  3';
 tag(616,y-20,262,h.end?40:65,ink);text(msg,747,y,19,h.saved?aqua:h.due-b.t<60?'#ff9878':'#ffce73');
 if(!h.end)text(action,747,y+26,17,h.progress?aqua:milk);
 if(screenId==='play'&&(portNote859.owner!==h||portNote859.stage!==(h.end||h.start))){
  portNote859.owner=h;
  portNote859.stage=h.end||h.start;sample814(h.saved?7:2,.36,h.saved?1.24:.78,0,.4)
 }
}
function portOrder859(b,control){
 var h=b.trip.port859,u=h.runner>=0?b.teams[h.runner]:Tide.runner859(b);
 var msg=h.progress?'깃발 탈환 중':!u?'방패수 출전  ·  3':Tide.army[u.kind][0]+(h.runner>=0?' 이동 중':' 보내기');
 control(699,243,msg,true,function(){dispatch859(b)})
}

function path858(a,left){
 var y=a.lane,dy=y<220?1:-1,k=1-left/90;
 var points=a.flank857?[[184,y],[244,y+dy*132],[614,y+dy*132],[626,y+dy*43],[612,y+dy*22]]:[[184,y],[340,y]];
 var line=[];points.forEach(function(p){line.push(p[0],p[1])});
 g.save();g.lineJoin="round";g.lineCap="round";
 poly(line,null,ink,9);poly(line,null,"#ffb557",5);
 var i=points.length-1,q=points[i],v=points[i-1];
 g.translate(q[0],q[1]);g.rotate(Math.atan2(q[1]-v[1],q[0]-v[0]));
 poly([-14,-12,5,0,-14,12],"#ffbe5a",ink,3);g.restore();
 var t=Math.min(i-.001,k*i),j=Math.floor(t),f=t-j;
 v=points[j];q=points[j+1];var x=v[0]+f*(q[0]-v[0]),yy=v[1]+f*(q[1]-v[1]);
 if(!calm){oval(x,yy,10,10,"#ed5638",ink,3);oval(x,yy,4,4,milk)}
}
function landing(b){
 var a=b.trip;if(!a||!a.wave||!a.land)return;
 var left=a.land-b.t,p=a.post857,hit=a.salvo857;
 if(left>0){
  var y=a.lane;
  if(a.scout858)path858(a,left);else{
  poly([187,y,333,y,312,y-16,333,y,312,y+16],null,ink,7);
  poly([187,y,333,y,312,y-16,333,y,312,y+16],null,'#ff9b55',3)}
  for(var i=0;i<2;i++){
   var x=i?554:410,on=p&&p.mode===i,hot=i===+a.flank857;
   var col=on&&a.scout858&&!hot?'#ff856a':on?'#55f9d2':hot?'#ffcb57':'#c3dcdf';
   oval(x,y,62,62,on?'#1288735c':'#11384c40',ink,4);
   oval(x,y,59,59,null,col,2);
   ring(x,y,54,left/90,col);
   if(!on){poly([x-8,y-6,x+8,y-6,x+8,y+8,x,y+15,x-8,y+8],ink,col,2);if(i)poly([x-13,y+13,x+13,y-13,x+7,y-12,x+13,y-13,x+12,y-7],null,col,3)}
   if(on){
    var u=b.teams[p.id];
    if(Tide.d(u,p)>62){g.save();g.setLineDash([8,7]);poly([u.x,u.y,x,y],null,ink,5);poly([u.x,u.y,x,y],null,col,2.5);g.restore()}
   }
  }
 }else if(hit&&b.t-hit.due<11){
  var t=Math.min(1,(b.t-a.land)/12),tx=hit.at?hit.x:b.hero.x,ty=hit.at?hit.y:b.hero.y;
  var px=hit.ox+(tx-hit.ox)*t,py=hit.oy+(ty-hit.oy)*t-(calm?0:Math.sin(t*Math.PI)*73);
  if(t<1){oval(px,py,12,12,ink,'#ffb838',4);oval(px-3,py-4,3,3,milk)}
  else{g.save();g.globalAlpha=1-(b.t-hit.due)/11;oval(tx,ty,calm?49:18+(b.t-hit.due)*6,38,null,'#ffc44e',6);g.restore()}
 }
}
function orders857(b,control){
 var a=b.trip,p=a.post857,held=Tide.holds857(b);
 for(var i=0;i<2;i++)(function(n){
  var q=Tide.post857(b,n),active=p&&p.mode===n,unit=active?p:q;
  var label=(n?'후열':'전열')+'  ·  '+(!unit?'출전 필요':Tide.army[unit.id][0]+(active?held?' 도착':' 이동':q.ticks>=a.land-b.t?' 늦음':' 파견'));
  if(a.scout858&&active&&n!==+a.flank857)label=(n?"후열":"전열")+"  ·  경로 다름";
  control(288+n*200,196,label,!!active,function(){
   if(!q){message835(b,'먼저 선원을 보내세요');return}
   if(active)return;
   aim=-1;selected=11+q.id;hintEnd=0;order(26,n,0)
  })
 })(i)
}
function alert857(b){
 var a=b.trip;
 if(!a||!a.wave||!a.land||b.t>a.land+80)return;
 var left=a.land-b.t,p=a.post857,v=a.salvo857;
 var msg='',tone='#ffcf5b',y=a.lane<220?282:91;
 if(left>0){
  var held=Tide.holds857(b);
  msg=(a.flank857?'원거리 침투  ·  후열':'근접 돌파  ·  전열')+'   '+(left/30).toFixed(1)+'초';
  if(p&&held){tone='#60f4d4';msg=(p.mode===+a.flank857?'반격 준비':'차단 준비')+'  ·  '+Tide.army[p.id][0]+'   '+(left/30).toFixed(1)+'초'}
  if(a.scout858){
   var target=a.flank857?"후열":"전열",seconds="   "+(left/30).toFixed(1)+"초";
   if(!p)msg=(a.flank857?"우회 침투":"정면 돌파")+"  ·  "+target+seconds;
   else if(p.mode!==+a.flank857){tone="#ffac90";msg=target+" 위험  ·  파견 변경"+seconds}
   else if(!held)msg=target+" 이동 중"+seconds
  }
  for(var i=0;i<2;i++){
   var xx=i?554:410,yy=34+.81*a.lane+(a.lane<220?66:-66),active=p&&p.mode===i;
   var miss=a.scout858&&active&&i!==+a.flank857;var c=miss?'#ffac90':active?'#60f4d4':+a.flank857===i?'#ffce59':milk;
   tag(xx-64,yy-15,128,30,ink);text((i?'후열':'전열')+(miss?'  빗나감':active?held?'  ✓':'  이동':+a.flank857===i?a.scout858?'  위험':'  추천':''),xx,yy,17,c)
  }
 }else if(v){
  msg=Tide.army[v.id][0]+'  ·  '+(v.match?v.fit?'완벽 차단':'차단 성공':'교차 방어')+(v.at?'  '+v.n+' 피해':'');
  tone='#60f4d4'
 }else if(a.blocked){msg='일반 차단  ·  지휘 +3';tone=aqua}
 else{msg=(a.glance858?'일부 차단  ·  선장 −':'돌파 허용  ·  선장 −')+a.loss857;tone='#ff9382'}
 tag(312,y-19,336,38,ink);text(msg,480,y,19,tone);
 if(screenId!=='play')return;
 if(alert857.owner!==a){alert857.owner=a;alert857.stage=0}
 var stage=left>0?1:v&&v.at?3:2;
 if(stage!==alert857.stage){
  alert857.stage=stage;
  if(stage===1)sample814(2,.29,.87,0,.32);
  if(stage===2)sample814(a.blocked?7:4,.31,a.blocked?1.24:.82,0,.4);
  if(stage===3)sample814(3,.39,.7,0,.4)
 }
}

function battleNote(b){
 var a=b.trip;
 if(!side&&s.chain>=2&&s.chainEnd>s.t){
 tag(23,70,151,50,ink);text(s.chain+' 연타',35,94,19,gold,'left');text(s.chainDmg,155,94,18,milk,'right')
 }
 if(side&&showPort859(b)){portNote859(b);return}
 if(side&&a&&a.wave){alert857(b);if(a.land&&b.t<=a.land+80)return;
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
function show901(b,h,units){
 if(b.ice901){
  var ice=b.ice901,t=(b.t-ice[0])/12;
  if(t>=0&&t<1){
   g.save();g.globalAlpha=1-t;
   var rr=calm?124:95+29*Math.min(1,t*3);
   oval(ice[1],ice[2],rr,rr,'#8ddfff25','#a1efff',3);
   if(calm||!move917(b))for(var j=0;j<8;j++)at(ice[1],ice[2],1,j*Math.PI/4,function(){
    poly([rr-26,0,rr-9,-5,rr,0,rr-9,5],'#e1fcff','#287b9b',2)
   });
   g.restore()
  }
 }
 if(side||!cast||cast.cancel||cast.k!==2||b.cd[1]||b.over)return;
 var p=Tide.aim901(b,cast.dx,cast.dy),tone=p.ids.length?gold:'#9fe9ff';
 if(b.role===1){
  at(h.x,h.y,1,Math.atan2(p.dy,p.dx),function(){
   g.beginPath();g.arc(0,0,430,-Math.PI/2,Math.PI/2);g.clip();box(0,-54,430,108,'#10568544');poly([0,0,430,0],null,ink,6);poly([0,0,430,0],null,tone,3)
  })
 }else if(b.role===2){
  if(!p.manual&&Tide.d(h,p)>=320){oval(h.x,h.y,319,319,null,'#a9dce6',2);return}
  poly([h.x,h.y,p.x,p.y],null,'#a9dce6',2);frostZone(p,1,true)
 }else{
  oval(h.x,h.y,p.r,p.r,'#ffdc4616',ink,4);oval(h.x,h.y,p.r,p.r,null,tone,2)
 }
 units.forEach(function(u){
  if(p.ids.indexOf(u.id)<0)return;
  if(b.role===3)poly([h.x,h.y+13,u.x,u.y+13],null,gold,4);
  oval(u.x,u.y+13,25,9,null,ink,6);oval(u.x,u.y+13,25,9,null,gold,3)
 })
}

function tips901(b,units){
 if(side||!cast||cast.cancel||cast.k!==2||b.cd[1]||b.over)return;
 var p=Tide.aim901(b,cast.dx,cast.dy);
 units.forEach(function(u){
  if(p.ids.indexOf(u.id)<0)return;
  var off=offset870(u,b),y=u.y-7+(off?off[1]:0);
  for(var k=-1;k<=1;k+=2){
   var x=u.x+25*k+(off?off[0]:0);
   poly([x+8*k,y-8,x,y,x+8*k,y+8],null,ink,7);
   poly([x+8*k,y-8,x,y,x+8*k,y+8],null,'#ffce47',3)
  }
 })
}


function rollGuide961(b){
 if(!cast||cast.k!==1||cast.cancel||!b.fleet866||side||quit||screenId!=='play'||swipe928||slide887||queued887||b.practice910||cast.over&&(bridge904(b)||slide940(b)))return null;
 var axis=!cast.aimed&&Math.hypot(cast.dx,cast.dy)<7?stick942(b):null;
 return Tide.landing961(b,axis?axis[0]:cast.dx,axis?axis[1]:cast.dy)
}
function paintRoll961(b,h,units){
 var p=rollGuide961(b);if(!p)return;
 var tint=p.ids.length?'#ffcd50':'#66f4df',d=Tide.d(h,p);
 if(d<18){oval(h.x,h.y+14,31,13,null,'#ff9076',3);return}
 var points=[h.x,h.y];
 p.path.forEach(function(q){points.push(q.x,q.y)});
 poly(points,null,ink,9);poly(points,null,tint,4);
 var q=h;
 for(var i=4;i>=0;i--)if(Tide.d(p.path[i],p)>12){q=p.path[i];break}
 oval(p.x,p.y,19,19,ink,tint,3);
 at(p.x,p.y,1,Math.atan2(p.y-q.y,p.x-q.x),function(){
  poly([-8,-10,10,0,-8,10,-4,0],tint)
 });
 if(p.ids.length)units.forEach(function(u){
  if(p.ids.indexOf(u.id)<0)return;
  var off=offset870(u,b),x=u.x+(off?off[0]:0),y=u.y+15+(off?off[1]:0);
  oval(x,y,26,10,null,ink,6);oval(x,y,26,10,null,tint,3)
 })
}
function tactics(b,h,units){
 if(cast&&cast.k===1)paintRoll961(b,h,units);
 if(b.aim901)show901(b,h,units);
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
  oval(h.x,h.y-5,38,40,'#00f8ee23',aqua,2);ring(h.x,h.y-5,42,Math.min(1,b.ward/(b.run822?b.run822.ward||1:b.supply830&&b.supply830.pick===2?160:32)),milk)
 }
 if(b.follow>b.t)ring(h.x,h.y,40,(b.follow-b.t)/36,gold);
 if(b.aim901||side||!cast||cast.cancel||cast.k!==2||b.cd[1])return;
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
// Render only confirmed hero contacts. A tower disc, a barrel, a blocked
// shot or an ultimate already has its own animation.
function move917(b){
 if(calm||b.intro866||!(b.duel||b.fleet866))return null;
 var h=b.hero,r=b.role,f=null,skill=false;
 for(var i=b.fx.length-1;i>=0;i--){
  var v=b.fx[i],age=b.t-v[1];
  if(age<0||age>=10||v[8]===3||!(v[6]>0)||v[14]||v[13]||v[9]>=5||v[12]!=null&&v[12]!==h.id)continue;
  var special=h.special817===v[1]&&v[9]===r+1;
  if(!special&&age>=6)continue;
  if(f&&f[1]>v[1])break;
  if(f&&f[1]===v[1]&&(skill&&!special||skill===special&&f[6]>=v[6]))continue;
  f=v;skill=special
 }
 if(!f)return null;
 var dx=f[4]-f[2],dy=f[5]-f[3];
 if(skill&&r===2&&b.ice901&&b.ice901[0]===f[1]){dx=b.ice901[1]-f[2];dy=b.ice901[2]-f[3]}
 var l=Math.hypot(dx,dy);
 if(skill&&r===1&&b.arrow&&b.arrow.t===f[1]){dx=b.arrow.dx;dy=b.arrow.dy}
 if(skill&&r===1&&Array.isArray(b.bow917)&&Number.isFinite(b.bow917[1])&&Number.isFinite(b.bow917[2])&&b.bow917[0]===f[1]){dx=b.bow917[1];dy=b.bow917[2]}
 var t=b.t-f[1]+(screenId==='play'?Math.min(1,Math.max(0,clock*.03)):0);
 return {r:r,f:f,age:t,skill:skill,l:l,angle:Math.atan2(dy,dx),p:Math.min(1,t/(skill?10:6))}
}
function gesture917(b,a){
 var h=b.hero;
 if(calm||!h.hp||h.stun||h.roll||b.over||!(b.duel||b.fleet866))return;
 var m=move917(b);
 if(m&&h.special817!=null&&h.special817>m.f[1])return;
 if(!h.hit&&!side&&cast&&cast.k===2&&!cast.cancel&&!b.cd[1]&&(!h.sw||!m||!m.skill)){
  a.pose=29;
  if(Math.abs(cast.dx)>6)a.left=cast.dx<0;
  return
 }
 if(!m||h.hit&&!m.skill||!h.sw&&!m.skill||m.age>=10)return;
 if(Math.abs(m.f[4]-m.f[2])>4)a.left=Math.cos(m.angle)<0;
 var i=Math.floor(m.age);
 if(m.skill){
  i=Math.min(i,7);
  a.pose=[[31,32,32,33,33,34,34,0],[31,32,33,33,34,34,0,0],[32,32,32,33,33,34,34,0],[31,31,32,33,33,34,34,0]][m.r][i];
 }else if(!m.f[7]&&i<6){
  a.pose=[[12,12,13,14,14,15],[12,13,14,15,15,0],[12,12,13,13,14,15],[12,13,14,15,15,0]][m.r][i]
 }
}
// Cutlass wake, feathered arrow, ice splinters and a boxing shock ring.
// Draw behind actors so point-blank attacks never obscure either face.
function trail917(b,m){
 if(!m)return;
 var f=m.f,r=m.r,p=m.p,t=p*(2-p),l=m.l,s=m.skill;
 var edge=Math.max(0,l-(f[8]===2?23:13)),col=side?'#ff7f61':['#54ecd9','#ffbe31','#68deff','#ff8850'][r];
 g.save();g.globalAlpha=Math.min(1,1.45*(1-p));
 at(f[2],f[3]-5,1,m.angle,function(){
  if(r===0){
   var rad=s?138:Math.min(105,Math.max(48,edge)),w=s?14:9;
   function wave(a,span,rad){
    g.save();g.rotate(a);
    g.beginPath();g.arc(0,0,rad,-span,0);
    for(var i=0;i<=16;i++){
     var q=i/16,rr=rad-w*Math.sin(q*Math.PI)*(1.35-.85*q);
     g.lineTo(rr*Math.cos(-span*q),rr*Math.sin(-span*q))
    }
    g.closePath();g.fillStyle=col;g.fill();g.lineWidth=1.5;g.strokeStyle=side?'#ac3525':'#137b89';g.stroke();
    g.beginPath();g.arc(0,0,rad,-span,0);g.lineWidth=s?4:3;g.strokeStyle='#ffffde';g.stroke();
    g.restore()
   }
   if(s){
    wave(.49+t*4.6,1.85,rad);wave(Math.PI+.49+t*4.6,1.6,rad-9)
   }else wave(.24+t*.97,1.28,rad)
  }else if(r===1){
   var end=s?Math.min(430,Math.max(edge+90,370)+60*t):edge,back=22+Math.max(0,edge-45)*t;
   if(end<36)return;
   poly([back,0,end-13,-(s?6:3),end,0,end-13,s?6:3],col,ink,1.5);
   poly([back,0,end,0],null,'#fffad5',2);
   at(end,0,s?1.2:.88,0,function(){
    poly([-20,-9,5,0,-20,9,-14,0],'#fff7cc',ink,2);
    poly([-16,-5,0,0,-16,5,-11,0],col)
   });
   if(s)for(var j=-1;j<=1;j+=2)poly([back-14,j*7,end-42,j*10,end-12,j*6],null,'#fff3a3',2)
  }else if(r===2){
   if(!s&&edge>39){
    poly([23,0,edge,-3,edge,3],'#c2faff');
    for(var j=0;j<3;j++){
     var x=26+(edge-26)*(j+1+t)/4;
     poly([x-11,0,x,-5,x+10,0,x,5],col,'#14609b',1.5)
    }
   }
   at(l,0,1,-m.angle,function(){
    for(var j=0;j<(s?7:4);j++)at(0,0,1,j*6.283/(s?7:4)+.25,function(){
     var d=(s?26:16)+(s?43:20)*t,k=s?1.05:.7;
     at(d,0,k,0,function(){
      poly([-7,0,2,-7,21,0,2,7],col,'#235789',1.8);poly([-5,0,2,-6,20,0],'#f3ffff')
     })
    })
   })
  }else{
   at(edge,0,1,0,function(){
    var rad=(s?22:9)+(s?32:16)*t;
    g.scale(.55,1);
    oval(0,0,rad,rad,null,col,s?6:3);oval(0,0,rad-3,rad-3,null,'#fff5be',2)
   });
   if(s&&b.drain917&&b.drain917[0]===f[1]){
    var heal=24+(edge-24)*(1-t);
    for(var k=-1;k<=1;k+=2)oval(heal,k*19*Math.sin(Math.PI*p),5,5,'#60ffaf',ink,1.5)
   }
   for(var j=-1;j<=1;j++)if(edge>25){
    var far=edge-4-Math.abs(j)*5,near=Math.max(18,far-(s?68:40)*(1-t));
    if(near<far)poly([near,j*16,far,j*9-3,far,j*9+3],j?col:'#fff7bb')
   }
  }
 });g.restore()
}

function fireGuide88(b){
 var h=b.hero;
 if(fire88&&b.direct&&!fire88.cancel){
  var a=Tide.reticle88(b,Math.round(fire88.dx),Math.round(fire88.dy)),c=a.target?gold:milk;
  if(fire88.aimed&&b.fleet866&&(b.role===1||b.role===2)){
   var t=a.target,off=t&&offset870(t,b),x=t?t.x+(off?off[0]:0):h.x+a.r*a.x,y=t?t.y+(off?off[1]:0):h.y+a.r*a.y;
   c=a.covered?'#ff9062':t?'#ffcf54':'#c5dce6';
   at(h.x,h.y,1,Math.atan2(y-h.y,x-h.x),function(){
    var end=Math.max(0,Math.hypot(x-h.x,y-h.y)-(t?24:0));
    if(end<=26)return;
    g.save();if(!t)g.setLineDash([8,7]);
    poly([20,0,end,0],null,ink,6);poly([20,0,end,0],null,c,3);g.restore();
    poly([end,0,end-11,-6,end-11,6],c,ink,1)
   })
  }else if(fire88.aimed)at(h.x,h.y,1,Math.atan2(a.y,a.x),function(){
   poly([0,0,a.r,0],null,ink,6);poly([0,0,a.r,0],null,c,2);
   poly([a.r,0,a.r-14,-8,a.r-14,8],c,ink,2)
  });
  if(a.target){
   var u=a.target;
   if(fire88.aimed&&!(b.fleet866&&(b.role===1||b.role===2)))oval(u.x,u.y,32,32,null,c,3);
   else if(!b.fleet866){
    oval(u.x,u.y+17,26,9,null,ink,5);oval(u.x,u.y+17,26,9,null,c,2.5)
   }
  }
 }
 var z=b.stroke,m917=move917(b);
 if(m917)trail917(b,m917);
 if(z&&b.t-z.t<6&&!calm&&(!m917||m917.f[1]<z.t)){
  var p=(b.t-z.t)/6;
  at(h.x,h.y,1,Math.atan2(z.y,z.x),function(){
   g.globalAlpha=1-p;
   if(b.role===1&&b.duel&&b.far817===z.t+18){
    var point=18+(z.r-18)*p;
    poly([point,0,z.r,0],null,ink,6);poly([point,0,z.r,0],null,'#ffbf29',3);
    poly([z.r-19,-7,z.r,0,z.r-19,7,z.r-14,0],'#ffdf68',ink,1.5)
   }else if(b.role===1||b.role===2)poly([15+z.r*p,0,z.r,0],null,b.role===1?gold:'#9bffff',5);
   else{g.translate(Math.min(74,z.r),0);g.rotate(p*1.7-.85);path('M-22 -50 Q34 -1 -15 50 Q10 1 -22 -50',milk,b.role===0?aqua:gold,2)}
  })
 }
}
// The attack key and the touch exclusion for enemy markers share a centre.
function aimFire921(f,x,y){
 var n=Math.hypot(x,y);
 if(n>=19)f.aimed=true;
 f.cancel=!!f.aimed&&n<12;
 f.dx=f.aimed?x:0;f.dy=f.aimed?y:0
}
function fireHit921(p){return Math.hypot(p.x-580,p.y-344)<=54}
function button921(x,y,r,top,low,edge,down){
 var d=down?1:4;
 oval(x,y+d,r+3,r+3,'#08192a');
 oval(x,y,r+1,r+1,wash(x,y-r,0,r*2,edge,'#63503d'),'#101e30',2);
 oval(x,y,r-3,r-3,'#10243a');
 oval(x,y+1,r-6,r-6,low);
 oval(x,y-2,r-7,r-8,wash(x,y-r,0,r*2,top,low));
 g.beginPath();g.arc(x,y-2,r-10,3.77,5.65);fill(null,'#ffffff66',2);
 for(var i=-1;i<=1;i+=2)oval(x+i*(r-1),y,2,2,edge,ink,1)
}
function blade921(x,y,c){
 at(x,y,.86,0,function(){
  path('M-10 6L12 -12Q18 -17 18 -22Q24 -5 0 14Z',c,ink,2);
  path('M-4 8L14 -8L-1 11Z','#7bc9d1');
  poly([-8,10,-17,19],null,ink,8);poly([-8,10,-17,19],null,'#ffc361',4);
  path('M-17 4Q-3 2 2 18L-3 18Q-7 8 -17 9Z','#ffca58',ink,2)
 })
}
function crown921(x,y,c){
 at(x,y,1,0,function(){
  poly([-18,-11,-8,-4,0,-17,8,-4,18,-11,14,8,-14,8],c);
  box(-14,11,28,4,c);poly([0,-7,4,0,0,5,-4,0],'#ffe39a')
 })
}
// Outside basic range, keep the notice on its own button. A distant
// captain may still be a valid Hawk Eye target. Never disable input.
function bow967(b){return b.role===1?reach968(b):null}
function reach968(b){
 if(!b.direct||b.role<0||b.role>3||!b.duel||b.over||b.drill834||b.duel.leap||b.run822||b.duel.elite||b.practice910||side)return null;
 var u=Tide.nearest(b);
 if(!u||!u.hp||u.inv||u!==(b.shield814?b.teams[0]:b.chief))return null;
 if(b.role===1)return Tide.bow849(b,u);
 var d=Tide.d(b.hero,u),r=Tide.jobs[b.role][5];
 return {distance:d,hi:r,band:d>r?1:-1}
}
function arrow967(x,y,far,boost){
 at(x,y,.93,-.74,function(){
  var col=far?'#c2d2da':boost?'#ffdc68':'#fffbea';
  poly([-19,0,12,0],null,ink,8);
  poly([-19,0,12,0],null,col,4);
  poly([-9,0,-17,-7,-25,-7,-20,0,-25,7,-17,7],far?'#87a0b4':'#5fe4d4',ink,2);
  poly([24,0,5,-10,9,0,5,10],col,ink,2);
  if(far)poly([29,-10,29,10],null,col,3)
 })
}
function frost968(x,y,far){
 at(x,y,1,0,function(){
  var edge=far?'#8097af':'#59d0fc',light=far?'#c2d2da':'#eaffff';
  poly([0,-21,15,-1,0,20,-15,-1],edge,ink,3);
  poly([0,-19,0,3,-13,-1],light);
  poly([0,3,13,-1,0,17],far?'#97a9bd':'#2781c8');
  poly([0,-19,13,-1,0,3],far?'#aebfce':'#8ae9ff');
  poly([-22,-13,-20,-8,-15,-6,-20,-4,-22,1,-24,-4,-29,-6,-24,-8],light,ink,1.5)
 })
}
function fist968(x,y,far){
 at(x,y,.91,-.18,function(){
  var col=far?'#a5b7cb':'#ffce66',light=far?'#c2d2da':'#fff0ba';
  poly([-16,-6,18,-6,17,8,11,14,11,19,-11,19,-11,14,-17,8],col,ink,3);
  for(var i=0;i<4;i++){
   var l=-17+i*9,h=i===1?-19:i===2?-17:-14;
   box(l,h,9,14,light,ink,2)
  }
  poly([-19,7,-20,-4,-14,-8,1,-7,1,0,-9,2,-8,8],col,ink,2.5);
  box(-12,13,25,7,far?'#8da7b7':'#62e6d1',ink,2)
 })
}
function trigger88(b){
 if(!b.direct||side||b.practice910||drill834&&drill834.lesson873)return;
 var h=b.hero,x=580,y=344,held=fire88&&!fire88.cancel,cancel=fire88&&fire88.cancel;
 var step=h.combo%3,strong=step===2;
 var reach=reach968(b),far=reach&&reach.band>0&&!cancel,boost=b.role===1&&reach&&!reach.band&&!cancel;
 var title=cancel?'취소':far?(held&&!fire88.aimed&&!online?'접근 시 공격':beyond967(b)?'공격':'사거리 밖'):strong?'강타':'공격';
 if(held)y+=3;
 button921(x,y,50,far?'#617c93':cancel?'#616f80':held?'#a32928':'#ff8256',far?'#294057':cancel?'#273442':held?'#7f2129':'#c52c32',far?'#aecbdb':strong||boost?'#ffce52':'#ffdf95',held);
 if(far&&held&&!fire88.aimed&&!online){
  // Last 150 world units of approach. Same scale across roles.
  var fill968=Math.max(0,1-(reach.distance-reach.hi)/150);
  if(fill968>0)ring(x,y,46,fill968,'#82e9e4')
 }else if(h.atk)ring(x,y,46,Math.max(0,1-h.atk/Tide.jobs[b.role][7]),'#fff5ca');
 else if(drawing964(b)&&fire88.aimed)ring(x,y,46,Math.max(0,(time-fire88.start)/.25),'#ffdc6b');
 if(b.role===1)arrow967(x,y-11,far,boost);
 else if(b.role===2)frost968(x,y-11,far);
 else if(b.role===3)fist968(x,y-11,far);
 else blade921(x,y-11,far?'#c2d2da':'#fffbe6');
 text(title,x,y+22,title.length>5?15:19,far?ink:'#551d2b');
 text(title,x,y+20,title.length>5?15:19,'#fffbe6');
 for(var i=-1;i<=1;i++)oval(x+i*15,y-44+Math.abs(i)*3,5,5,i+1<step?'#ffce52':ink,'#fff0ca',1.5)
}

function fireMove88(e){
 var f=fire88,p=loc(e),x=p.x-f.x,y=p.y-f.y;
 f.drift964=Math.hypot(x,y)>=7;
 aimFire921(f,x,y)
}

function shotX867(v){
 var sign=v[0]<123?1:v[0]>837?-1:v[8]===1?-1:1;
 return v[0]+sign*(v[3]-17)
}
// Blend only ordinary walking. Never interpolate hit boxes, telegraphs or input.
var prev870=null;
function save870(b){
 if(!b||calm||b.intro866||!(b.fleet866||b.hunt814)){prev870=null;return}
 var samples=prev870||{x:[],y:[],roll:[]};
 samples.t=b.t;samples.match=match;samples.mx=b.hero.dx;samples.my=b.hero.dy;
 function remember(u){samples.x[u.id]=u.x;samples.y[u.id]=u.y;samples.roll[u.id]=u.roll||u.rush||u.hit||u.stun||!u.hp}
 remember(b.hero);remember(b.chief);b.teams.forEach(remember);prev870=samples
}
// Only blend an attacking hero when the displacement matches a normal walking step.
// Pose, cooldowns, impact coordinates and remote corrections stay on the simulation tick.
function walk872(u,b,p){
 if(u!==b.hero||u.special817!=null&&b.t-u.special817<10||b.run822&&b.run822.dashing843)return false;
 var dx=p.mx*5.45,dy=p.my*5.45,ratio=Math.min(1,(u.slow?3.1:5.45)/(Math.hypot(dx,dy)||1));
 return Math.abs(u.x-p.x[u.id]-dx*ratio)<.001&&Math.abs(u.y-p.y[u.id]-dy*ratio)<.001
}
// Guest display clock. A replacement snapshot can repeat or rewind a predicted
// combat tick. Keep visual movement independent of the predicted tick number.
var trail875=null;
function sample875(){
 var b=ghost;
 if(!online||host||!b||!b.fleet866||screenId!=='play'||calm||quit||b.intro866||b.over){
  trail875=null;return
 }
 var u=b.hero,p=prev870,now=stamp,a=trail875;
 if(!u.hp||u.hit||u.roll||u.stun||u.rush||b.lunge||u.special817!=null&&b.t-u.special817<10||
    !p||p.match!==match||p.roll[u.id]||!Number.isFinite(u.x+u.y)){
  trail875=null;return
 }
 var dt=a?now-a.at:0;
 if(!a||a.match!==match||a.side!==side||dt<0||dt>85){
  trail875={x:u.x,y:u.y,at:now,match:match,side:side};return
 }
 if(!dt)return;
 var dx=u.x-a.x,dy=u.y-a.y,dist=Math.hypot(dx,dy);
 if(dist>(side?70:42)){trail875=null;return}
 var vx=u.dx||0,vy=u.dy||0,speed=u.slow?3.1:5.45;
 var rate=Math.min(1,speed/(5.45*Math.hypot(vx,vy)||1))*5.45;
 var moving=vx||vy,step=dt*.03,stale=side?age825:motion824&&motion824.age;
 // The observer tapers the last part of a missing update. The controller
 // follows its own ghost without borrowing future movement from the peer.
 var tx=u.x,ty=u.y;
 if(side&&moving&&s.hero.hp&&!s.hero.hit&&!s.hero.roll&&!s.hero.stun&&s.hero.dx*vx+s.hero.dy*vy>0){
  var age=Math.max(0,now-netAt)*.03;
  var extra=Math.min(age,2)+Math.min(2,Math.max(0,age-2))*.5;
  var x=s.hero.x+extra*vx*rate,y=s.hero.y+extra*vy*rate;
  if(Math.hypot(x-u.x,y-u.y)<39){
   tx=Math.max(95,Math.min(865,x));ty=Math.max(100,Math.min(351,y))
  }
 }
 dx=tx-a.x;dy=ty-a.y;dist=Math.hypot(dx,dy);
 var max=(moving?speed:7)*step;
 if(dist>8)max+=Math.min(5,(dist-8)*.21)*step;
 if(moving&&dx*vx+dy*vy<0&&dist<11&&stale<=8){
  var dot=(dx*vx+dy*vy)/(vx*vx+vy*vy);
  dx-=dot*vx;dy-=dot*vy
 }
 var k=Math.min(1,max/(Math.hypot(dx,dy)||1));
 if(log852&&moving&&visible852()&&a.vx*vx+a.vy*vy>.16&&
    Math.abs(a.vx*vy-a.vy*vx)<.06&&a.x>96&&a.x<864&&a.y>101&&a.y<350){
  var stats=log852.walk875||(log852.walk875=[0,0,0]);
  stats[0]++;
  if(Math.hypot(dx,dy)*k<.1)stats[1]++;
  if((dx*vx+dy*vy)*k<-.1)stats[2]++
 }
 a.x+=dx*k;a.y+=dy*k;a.at=now;a.vx=vx;a.vy=vy
}

// Presentation only. Pin the controller. Ease contact offsets once per tick.
var spread934=null;
function space934(b){
 if(!b.fleet866||b.intro866||b.over||!b.hero.hp||!b.chief.hp){spread934=null;return}
 var old=spread934,dt=old?b.t-old.t:-1;
 if(old&&old.b===b&&dt===0&&old.match===match)return;
 var keep=old&&old.match===match&&old.screen===screenId&&dt>=0&&dt<=4&&(old.b===b||online&&b===ghost);
 var all=[b.hero,b.chief].concat(b.teams),list=[],map={};
 for(var i=0;i<all.length;i++){
  var u=all[i];if(!u.hp)continue;
  var prior=keep&&old.map[u.id],x=u.x,y=u.y-(i<2?12:6);
  var dx=prior?prior[0]:0,dy=prior?prior[1]:0;
  list.push({u:u,x:x,y:y,r:i<2?23:15,cap:i===0?0:26,dx:dx,dy:dy,px:dx,py:dy})
 }
 for(var pass=0;pass<4;pass++){
  for(i=0;i<list.length;i++){
   var v=list[i];v.dx*=.76;v.dy*=.76
  }
  for(i=0;i<list.length;i++)for(var j=i+1;j<list.length;j++){
   var a=list[i],z=list[j],vx=z.x+z.dx-a.x-a.dx,vy=(z.y+z.dy-a.y-a.dy)*.81,reach=a.r+z.r;
   if(vx*vx+vy*vy>=reach*reach)continue;
   if(vx*vx+vy*vy<.01){vx=j%2?1:-1;vy=i%2?.6:-.6}
   var dist=Math.sqrt(vx*vx+vy*vy),force=(reach-dist)/dist,share=i===0?0:i===1?.22:.5;
   a.dx-=share*force*vx;a.dy-=share*force*vy;
   z.dx+=(1-share)*force*vx;z.dy+=(1-share)*force*vy
  }
  for(i=1;i<list.length;i++){
   var q=list[i],len=Math.hypot(q.dx,q.dy);
   if(len>q.cap){q.dx*=q.cap/len;q.dy*=q.cap/len}
   q.dy=Math.max(Math.min(0,94-q.u.y),Math.min(Math.max(0,348-q.u.y),q.dy))
  }
 }
 for(i=1;i<list.length;i++){
  var n=list[i],mx=n.dx-n.px,my=n.dy-n.py,d=Math.hypot(mx,my),max=keep?dt*4:50;
  if(d>max){n.dx=n.px+mx*max/d;n.dy=n.py+my*max/d}
  if(n.dx*n.dx+n.dy*n.dy>.04)map[n.u.id]=[n.dx,n.dy]
 }
 spread934={b:b,t:b.t,map:map,match:match,screen:screenId}
}
function shift934(u,b){
 return typeof spread934!=='undefined'&&spread934&&spread934.b===b&&spread934.t===b.t&&u.hp&&spread934.map[u.id]
}
function offset870(u,b){
 var p=motion934(u,b),q=shift934(u,b);
 return q?(p?[q[0]+p[0],q[1]+p[1]]:q):p
}
function motion934(u,b){
 if(online&&!host&&b===ghost&&b.fleet866&&u===b.hero){
  if(!trail875||screenId!=='play'||quit||calm||b.over||!u.hp||u.hit||u.roll||u.stun||b.lunge)return null;
  return [trail875.x-u.x,trail875.y-u.y]
 }
 var p=prev870;
 if(!p||screenId!=='play'||p.t!==b.t-1||p.match!==match||calm||quit||b.over||!u.hp||p.roll[u.id]||u.roll||u.rush||u.hit||u.stun||u.wind||u.sw&&!walk872(u,b,p)||b.lunge||pause829||choosing810())return null;
 var dx=p.x[u.id]-u.x,dy=p.y[u.id]-u.y,d=dx*dx+dy*dy;
 if(!(d>.001&&d<=44)||clock>=1000/30)return null;
 var left=1-Math.max(0,clock)*.03;
 return [dx*left,dy*left]
}
function drawActor870(u,b){
 var p=offset870(u,b);
 if(!p)return fighter(u,b);
 g.save();g.translate(p[0],p[1]);fighter(u,b);g.restore()
}
function crown870(x,y){
 poly([x-15,y-9,x-7,y-3,x,y-13,x+7,y-3,x+15,y-9,x+11,y+5,x-11,y+5],'#ffbd32',ink,3);
 box(x-10,y+1,20,3,'#ffe99a');oval(x,y-4,2.5,2.5,'#a64226')
}
// The same target predicate drives the reticle, hit area and one-tap action.
function mark877(b){
 if(side||!b||b.over||b.intro866||screenId!=='play'||quit||drill834&&drill834.prepare873)return null;
 var u=Tide.target866(b);
 if(!u&&b.duel&&!(b.duel.attack&&b.duel.attack.tap842)&&(Tide.link842(b)||Tide.ready826(b)))u=b.chief;
 if(!u||!u.hp)return null;
 var d=offset870(u,b),x=(u.x+(d?d[0]:0))*viewScale+viewX,y=(u.y+(d?d[1]:0))*viewScale+viewY;
 var boss=u===b.chief,r=Math.min(49,(boss?45:28)*viewScale);
 return {x:x,y:y-(boss?19:6)*viewScale,r:r,id:u.id}
}
function tap877(b,p){
 if(p.y<64||p.y>363||p.x<202||cast||fire88||b.direct&&fireHit921(p))return false;
 var v=mark877(b);
 return !!(v&&Math.hypot(p.x-v.x,p.y-v.y)<=Math.max(36,v.r+3))
}
// Use confirmed contact coordinates for impact and the living recipient for rewards.
function return941(b){
 if(!b.fleet866||b.intro866||!b.r893||!(b.r893[0]>0))return null;
 var at=b.hit866-45,age=b.t-at;
 if(!(age>=0&&age<15))return null;
 for(var i=b.fx.length-1;i>=0;i--){
  var f=b.fx[i];
  if(f[1]===at&&f[8]!==3&&f[9]===7&&f[6]===b.r893[0])return f
 }
 return null
}
function crest941(b,f){
 var k=b.role,u=k===2?b.teams.concat(b.chief).filter(function(a){return a.id===f[8]})[0]:b.hero;
 if(!u||!u.hp||k>0&&!(b.r893[1]>0)||!k&&b.cd[0])return;
 var off=offset870(u,b),x=u.x+(off?off[0]:0),y=u.y+(off?off[1]:0);
 var t=(b.t-f[1]+(screenId==='play'?Math.max(0,Math.min(1,clock*.03)):0))/15;
 var p=calm?.47:1-Math.pow(1-t,3),scale=calm?.76:Math.min(1,.32+p*2);
 var color=['#52e7df','#ffbc2b','#56cbff','#53e787'][k],edge=['#164965','#83390c','#134877','#075345'][k];
 g.save();g.translate(x,y+16);g.globalAlpha=Math.min(1,(1-t)*3)*(calm?.76:1);
 g.lineJoin='round';g.lineCap='round';
 if(!k){
  g.scale(1,.44);
  for(var j=0;j<2;j++){
   g.save();g.rotate(Math.PI*j+p*2.5);
   var r= 30+16*p;
   g.beginPath();g.arc(0,0,r,-1.6,.53);g.lineWidth=11;g.strokeStyle=edge;g.stroke();
   g.lineWidth=7;g.strokeStyle=color;g.stroke();g.lineWidth=2;g.strokeStyle='#e4fffc';g.stroke();
   poly([r-18,r*.43,r-7,r*.97,r+2,r*.45],color,edge,2);
   g.restore()
  }
 }else if(k===1){
  for(var i=-1;i<=1;i+=2){
   if((f[4]-u.x)*i>0&&Math.abs(f[4]-u.x)<85)continue;
   g.save();g.scale(i,1);g.translate(29+6*p,2-27*p);g.scale(scale,scale);
   for(var j=0;j<3;j++){
    var a=20-j*4;
    poly([0,0,a,-15+j*2,a-4,-5,0,5],color,edge,2);
    poly([1,0,a-2,-12+j*2,2,3],'#fff7bc');g.translate(0,8)
   }
   g.restore()
  }
 }else if(k===2){
  for(var j=-2;j<=2;j++){
   g.save();g.translate(j*16,9-2*j*j);g.rotate(j*.29);g.scale(scale,scale);
   var len=12+j*j*5;
   poly([-7,0,-9,-len*.5,0,-len,7,-len*.45,6,1,0,5],color,edge,2);
   poly([0,-len+2,-7,-len*.48,0,2],'#efffff');
   poly([0,2,6,-len*.44,6,0],'#187bc8');g.restore()
  }
 }else{
  for(var j=-1;j<=1;j+=2){
   g.save();g.translate(j*(36-6*p),8-(j<0?50:32)*p);g.scale(scale,scale);
   poly([-4,-11,4,-11,4,-4,11,-4,11,4,4,4,4,11,-4,11,-4,4,-11,4,-11,-4,-4,-4],color,edge,2.5);
   poly([-2,-8,-2,-1,-8,-1],null,'#e6ffdd',2);g.restore()
  }
 }
 g.restore()
}
function reward893(b){
 var v=b.r893;
 if(!b.fleet866||!v||!(b.hit866>b.t)||b.t<b.hit866-45)return null;
 // The skill gauge includes both ordinary hit charge and class bonus.
 var n=v[1];
 return ['회피 준비',n?'필살기 +'+n+'%':'필살기 최대',n?'둔화 '+(n/30).toFixed(1)+'초':'격파',n?'체력 +'+n:'체력 최대'][b.role]
}
function burst930(b){
 var v=b.bonus930;if(!v||!v[1])return;
 var age=b.t-v[0];if(age<0||age>=16)return;
 var k=age/16,r=b.role,x=v[4],y=v[5],c=['#ffcc62','#affffa','#96e6ff','#90ff99'][r];
 g.save();g.globalAlpha=1-k*k;
 if(!r){
  g.translate(x,y);g.rotate(-.8+k*.4);
  for(var i=-1;i<=1;i+=2)poly([-34-k*14,i*21,10,0,43+k*18,-i*23,2,i*6],c,ink,1.6)
 }else if(r===1){
  var dx=x-v[2],dy=y-v[3],len=Math.hypot(dx,dy);
  g.translate(v[2],v[3]);g.rotate(Math.atan2(dy,dx));
  poly([len*k,0,len+5,-4,len+21,0,len+5,4],c,ink,1.4);
  for(var j=-1;j<=1;j+=2)poly([len-18,j*7,len,j*16,len+6,j*10],c)
 }else if(r===2){
  oval(x,y,52+69*k,31+48*k,null,c,3);
  for(var m=0;m<8;m++){
   var a=m*Math.PI/4,px=x+Math.cos(a)*(41+70*k),py=y+Math.sin(a)*(29+42*k);
   poly([px,py-12,px+5,py,px,py+7,px-5,py],c,'#206994',1.5)
  }
 }else{
  for(var n=-1;n<=1;n++){
   var f=Math.min(1,k*1.45),xx=x+(b.hero.x-x)*f+n*12,yy=y+(b.hero.y-y)*f-27*Math.sin(f*Math.PI)-n*8;
   oval(xx,yy,6,6,c,ink,1.4);box(xx-4,yy-1,8,2,ink);box(xx-1,yy-4,2,8,ink)
  }
 }
 g.restore()
}
function feedback893(b){
 if(hint956(b))return;
 if(b.sail929&&!side&&!Tide.target866(b)&&!wait887(b)&&!queued887&&!slide887&&!bridge904(b)){
  if(b.slip929>b.t){text(b.class930?['공격 준비 중인 적 베기','거리를 벌려 사격','뭉친 적을 공격','붙어서 흡혈'][b.role]:'다음 공격 강화',346,426,20,aqua);box(272,444,148,5,ink);box(272,444,148*(b.slip929-b.t)/60,5,aqua);return}
  if(b.cut929>b.t){text(b.class930&&b.bonus930&&b.bonus930[1]?['공격 차단','장거리 사격','무리 둔화','흡혈 +'+b.bonus930[1]][b.role]:'강화 적중',346,433,21,gold);return}
  text(b.class930&&group870(b)&&group870(b).shots930%2===0?'방향 전환':group870(b)?'붉은 원 밖으로 이동':'선장 격파',346,433,20,milk);return
 }
 var cue=label877(b),reward=reward893(b);
 if(screenId==='play'&&!side&&!queued887&&!slide887&&!cast&&Tide.target866(b)){
  var effect=['회피 충전','필살기 충전','적 둔화','체력 회복'][b.role];
  if(b.role===3&&b.hero.hp>=b.hero.max||b.role===1&&b.power>=100)effect='';
  text('반격'+(effect?'  ·  '+effect:''),346,433,21,gold);return
 }
 if(!reward||cue!==reward){text(cue,346,433,21,gold);return}
 var x=345,y=434;
 var tone=['#82e6fb','#ffd66f','#a6c7ff','#81f3bd'][b.role];
 text('반격  '+b.r893[0],x-17,y,23,'#ffcf62','right');
 box(x-1,y-11,2,22,'#5b828b');
 text(reward,x+17,y,21,tone,'left')
}


function label877(b){
 if(screenId==='play'&&!b.over&&!side){
  if(queued887||pending937(b))return '반격 예약';
  if(pending940(b))return '회피 예약';
  if(slide940(b))return cast.over?'놓으면 회피 후 반격':'반격까지 밀기';
  if(link937(b))return cast.over?'놓으면 반격':'반격까지 밀기';
  if(bridge904(b))return cast&&cast.over?'놓으면 회피 후 반격':'회피에서 오른쪽으로 밀기';
  if(slide887&&(wait887(b)||Tide.target866(b)||Tide.ready826(b)||Tide.link842(b)))return slide887.over?'놓으면 반격':'반격까지 밀기';
  if(wait887(b))return '반격 누르기';
  if(b.fleet866&&!cast&&!(b.hit866>b.t)&&warning928(b)&&!mark960(b,smoke959(b)))return '금색에 회피 → 반격'
 }
 var v=mark877(b);
 if(v&&tap877(b,v))return '금색 표식 또는 반격 버튼';
 var cue=cue873(b),loot=b.duel&&b.duel.loot909;
 var fork975=b.duel&&b.duel.cross855;
 if(cue==='선장 격파'&&fork975&&!b.over&&!b.duel.attack&&!b.drill834){
  if(!fork975.pick&&b.t<=fork975.end)return fork975.carry975?'방패 보존!  강화 장비로 이동':'장비 하나로 이동';
  if(fork975.pick&&b.t-fork975.at<30){
   if(fork975.pick===1&&!fork975.hit)return '다음 기본 공격  +'+(fork975.blade975||150);
   if(fork975.pick===2&&b.ward>0)return '선체 방패  '+b.ward+'  ·  첫 피해 반사'
  }
 }
 if(cue==='선장 격파'&&loot&&loot.t&&!b.over){
  if(loot.spent&&b.t-loot.spent<30)return '방패로 피해 '+loot.saved+' 방어';
  if(!loot.at&&!b.duel.attack)return '방패로 이동  ·  최대 100 방어';
  if(loot.at&&!loot.spent&&b.t-loot.at<36)return '방패를 지키면 장비 강화'
 }
 var heal959=smoke959(b);
 if(heal959&&cue==='선장 격파'&&!side&&screenId==='play'){
  if(heal959.stop&&!cast)return '광역 치료 차단';
  if(heal959.skill)return cast?'놓아서 치료 차단':'스킬로 치료 차단';
  if(mark960(b,heal959))return '금색 십자 눌러 차단';
  if(heal959.evade)return '회피로 연기 피하기'
 }
 if(b.aim901&&cue==='선장 격파'&&cast&&cast.k===2&&!cast.cancel&&!b.cd[1]){var preview=Tide.aim901(b,cast.dx,cast.dy);return preview.ids.length?'적중 예상  '+preview.ids.length+'명':b.role===2?'끌어서 위치 지정':'조준한 곳에 적이 없습니다'}
 if(b.herb882&&cue==='선장 격파'){
  if(heal959&&heal959.unsafe&&!cast)return '연기 범위 밖으로';
  if(b.herb882.cut>b.t&&(b.role===3||b.map===2))return '회복 감소  ·  '+Math.ceil((b.herb882.cut-b.t)/30)+'초'
 }
 if(b.wall881&&cue==='선장 격파'&&(b.role===1||b.role===2)){
  if(b.lock>=0||b.direct&&fire88){
   var target=intended939(b);
   if(!target)return cue;
   if((!b.direct||fire88)&&Tide.intercept881(b,target))return '방패에 막힘';
   if(b.direct&&fire88)return cue;
   if(Tide.d(target,b.hero)>Tide.jobs[b.role][5])return '조준한 적에게 접근';
   return '다시 누르면 조준 해제'
  }
  if(b.t<260)return b.aim901&&b.role===2?'폭풍을 끌어 위치 지정':'적을 눌러 조준'
 }
 return cue
}
function show877(b){
 var v=mark877(b);
 if(!v||v.x<0||v.x>960||v.y<58||v.y>392)return;
 var r=v.r;
 g.save();g.translate(v.x,v.y);
 g.lineCap='round';
 for(var i=0;i<4;i++){
  var a=i*Math.PI/2;
  for(var k=0;k<2;k++){
   g.beginPath();g.arc(0,0,r,a-.39,a+.39);g.strokeStyle=k?'#ffcb37':ink;g.lineWidth=k?4:8;g.stroke()
  }
 }
 g.restore()
}
function priority877(b,f){
 return b.fleet866&&f[8]!==3&&f[9]===7&&b.t-f[1]<11&&b.t>=f[1]
}

// Keep actor positions, target hitboxes and combat calculations independent of badges.
var trace898=null;
function badges898(b){
 var keep=trace898&&trace898.side===side&&trace898.match===match&&trace898.screen===screenId&&b.t>=trace898.t&&b.t-trace898.t<6?trace898.marks:null;
 var marks=[],bodies=[],spots=[],used=[],alert=!side&&group870(b),counter=!side&&Tide.target866(b);
 function point(u){
  var d=offset870(u,b);return {x:u.x+(d?d[0]:0),y:u.y+(d?d[1]:0)}
 }
 b.teams.concat(b.hero,b.chief).forEach(function(u){
  if(!u.hp)return;
  var p=point(u),big=u===b.hero||u===b.chief;
  bodies.push({x:p.x,y:p.y-(big?16:8),w:big?31:21,h:big?36:25})
 });
 var landing=rollGuide961(b);
 if(landing)landing.path.forEach(function(p,i){if(i>=1)spots.push({x:p.x,y:p.y,w:i===5?23:7,h:i===5?23:7})});
 if(counter){
  var m=point(counter),r=counter===b.chief?47:31;
  spots.push({x:m.x,y:m.y-(counter===b.chief?19:6),w:r,h:r})
 }
 b.blasts.forEach(function(v){
  if(v[8])spots.push({x:shotX867(v),y:v[1],w:18,h:18})
 });
 function cost(x,y,w,h){
  var penalty=0;
  if(y<78||y>370||x<27||x>933)return 1e6;
  function overlaps(p){return Math.abs(x-p.x)<w+p.w+3&&Math.abs(y-p.y)<h+p.h+3}
  if(used.some(overlaps))return 1e5;
  if(bodies.some(overlaps))penalty+=2000;
  if(spots.some(overlaps))penalty+=500;
  return penalty
 }
 function badge(u,kind){
  var p=point(u),best=Infinity,chosen,other=u===b.hero?b.chief:b.hero;
  var dir=p.x<other.x||p.x===other.x&&u===b.hero?-1:1;
  var offsets=[[0,-70],[26,-68],[46,-65],[0,-96],[60,-85],[58,-36],[80,-48],[57,-10],[92,0],[0,44],[34,42],[68,27],[95,44],[108,-35],[116,35],[0,85]];
  var last=keep&&keep[marks.length];
  for(var k=0;k<offsets.length;k++)for(var a=0;a<2;a++){
   var dx=offsets[k][0]*(a?-dir:dir),dy=offsets[k][1];
   if(!dx&&a||best<k*3-(last?22:0))continue;
   var x=p.x+dx,y=p.y+dy,score=cost(x,y,17,15)+k*3+a;
   if(last&&last.dx===dx&&last.dy===dy)score-=dy===-70?0:22;
   if(last&&last.dx===dx&&last.dy===dy&&k>0&&cost(p.x,p.y-70,20,23)===0)score+=24;
   if(score<best){chosen={x:x,y:y,w:17,h:15,kind:kind,p:p,dx:dx,dy:dy};best=score}
  }
  used.push(chosen);marks.push(chosen)
 }
 badge(b.hero,side?'foe':'self');badge(b.chief,side?'self':'captain');
 if(alert){
  var best=Infinity,chosen;
  for(var i=0;i<16;i++){
   var angle=-Math.PI/2+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/8;
   var x=alert.ax+alert.rad*Math.cos(angle),y=alert.ay+alert.rad*Math.sin(angle);
   var score=cost(x,y,15,15)+i;
   if(score<best){chosen={x:x,y:y,w:15,h:15,kind:'danger'};best=score}
  }
  if(best>=2000){for(var j=0;j<16;j++){var a2=j*Math.PI/8,rr=alert.rad+24,xx=alert.ax+rr*Math.cos(a2),yy=alert.ay+rr*Math.sin(a2),s2=cost(xx,yy,15,15)+j+100;if(s2<best){best=s2;chosen={x:xx,y:yy,w:15,h:15,kind:"danger"}}}}
  if(best<2000)marks.push(chosen)
 }
 trace898={marks:marks,t:b.t,match:match,side:side,screen:screenId};return marks
}
function paint898(b){
 badges898(b).forEach(function(m){
  var x=m.x,y=m.y;
  if(m.kind==='danger'){
   poly([x,y-14,x+14,y+11,x-14,y+11],'#8d1230','#fff9e1',2);
   text('!',x,y+2,19,milk)
  }else{
   var tone=m.kind==='self'?'#47f9d3':m.kind==='foe'?'#ff645b':'#ffbd32';
   var a=Math.atan2(m.p.y-15-y,m.p.x-x),c=Math.cos(a),s=Math.sin(a);
   if((m.dx||m.dy>0||m.dy<-80)&&!(m.kind==='self'&&rollGuide961(b))){
    var l=Math.max(14,Math.hypot(m.dx,m.dy+15)-30);
    var line=[x+7*c,y+7*s,x+l*c,y+l*s];
    poly(line,null,ink,5);poly(line,null,tone,2)
   }
   if(m.kind==='captain')crown870(x,y);
   else at(x,y,1,a-Math.PI/2,function(){poly([-11,-8,11,-8,0,6],tone,ink,3)})
  }
  occupied89.push(m)
 })
}



function focusBars870(b,h,c){
 var u=side?c:h,v=side?h:c;
 if(!u.hp||!v.hp)return;
 if(b.fleet866){var off=offset870(v,b),xx=v.x+(off?off[0]:0),yy=v.y+17+(off?off[1]:0);if(Tide.d(u,v)>66){oval(xx,yy,31,10,null,ink,4);oval(xx,yy,31,10,null,'#ff625a',2)}paint898(b);return}
 var a=offset870(u,b),d=offset870(v,b);
 var px=u.x+(a?a[0]:0),uy=u.y+(a?a[1]:0),py=uy<141?uy+40:uy-64;
 var qx=v.x+(d?d[0]:0),vy=v.y+(d?d[1]:0),qy=vy<141?vy+40:vy-64;
 if(Math.abs(px-qx)<65&&Math.abs(py-qy)<42)qy=vy>230?vy-90:vy+42;
 if(qy<79)qy=79;
 oval(qx,vy+17,31,10,null,ink,4);oval(qx,vy+17,31,10,null,'#ff625a',2);
 poly([px-11,py-10,px+11,py-10,px,py+2],'#47f9d3',ink,3);
 if(side)poly([qx-11,qy-10,qx+11,qy-10,qx,qy+2],'#ff645b',ink,3);
 else crown870(qx,qy);
 occupied89.push({x:px,y:py,w:17,h:16},{x:qx,y:qy,w:17,h:16})
}
function focusTop870(b,secs){
 var me=side?b.chief:b.hero,enemy=side?b.hero:b.chief;
 function meter(u,x,color,label){
  var lost=chip916(b,u);
  text(label,x,17,18,color,'left');
  var heal=b.duel&&b.duel.heal909;
  var guard975=u===b.hero&&!side&&b.duel&&b.duel.cross855;
  if(guard975&&guard975.pick===2&&b.ward>0&&b.wardEnd>b.t){
   text('선체 방패 '+b.ward,x+124,17,17,'#90ffec')
  }else if(guard975&&guard975.pick===1&&!guard975.hit){
   text('승선검 +'+(guard975.blade975||150),x+124,17,17,'#ffda61')
  }else
  if(u===b.hero&&b.drain917&&b.t-b.drain917[0]<18)text('+'+b.drain917[1],x+125,17,19,'#79ffb0');
  else if(u===b.hero&&heal&&b.t-heal[0]<42)text('성장  +'+heal[1],x+125,17,18,'#79ffb0');
  text((u.hp?Math.max(1,Math.floor(100*u.hp/u.max)):0)+'%',x+256,17,17,milk,'right');
  rim(x,31,256,10,'#071727',ink,2);
  box(x,32,256*Math.min(1,(u.hp+lost)/u.max),8,u===me?'#ff7664':'#ffe090');
  box(x,32,256*u.hp/u.max,8,color)
 }
 meter(me,31,'#5ef8d6',side?'내 선장':'나');
 var guard=b.shield814&&b.teams[0].hp;
 meter(guard?b.teams[0]:enemy,556,'#ff8879',side?'적 영웅':guard?'방패수':b.trip&&!b.trip.j?Sea.names[b.trip.b]:'적 선장');
 if(b.fleet866&&b.guard>0&&!b.over){
  var sx=side?126:651;
  poly([sx,10,sx+8,7,sx+16,10,sx+14,20,sx+8,26,sx+2,20],'#2780a6','#b7f6ff',2);
  text('피해 절반',sx+61,16,16,'#a2efff');
  box(sx+24,26,73*b.guard/75,2,'#a2efff')
 }
 if(!side&&!guard)crown870(533,27);if(b.duel)pace936(b,guard);
 text(b.drill834?'연습':Math.floor(secs/60)+':'+('0'+secs%60).slice(-2),445,27,28,b.drill834?aqua:secs<=10?red:milk);
 if(screenId==='replay')text(film854&&film854.practice?'반격 연습':'다시 보기',898,25,16,gold);
 else{
  rim(859,7,77,41,'#0a2738','#467583',2);
  if(b.practice910)text('나가기',898,27,16,milk);else if(online){poly([890,19,904,33],null,milk,4);poly([904,19,890,33],null,milk,4)}
  else{box(887,17,6,20,milk);box(902,17,6,20,milk)}
  zone(849,0,101,54,function(){if(b.practice910){back834(false);return}quit=true;follow962=null;slide887=queued887=null;fire88=drag=cast=null;if(!side)order(0,0,0)})
 }
}
function simple870(b){return !!(b.fleet866||b.hunt814&&(!b.drill834||b.practice910||drill834&&drill834.lesson873)&&!b.run822&&b.duel&&!b.duel.elite)}
function target914(b){
 if(side||!b.fleet866||b.over||b.intro866||!b.hero.hp||Tide.target866(b)||b.direct&&(!fire88||fire88.cancel))return null;
 var u=b.direct?Tide.reticle88(b,Math.round(fire88.dx),Math.round(fire88.dy)).target:Tide.shot930(b,Tide.nearest(b));
 if(!u||!u.hp||Tide.d(b.hero,u)>Tide.jobs[b.role][5])return null;
 return Tide.intercept881(b,u)||u
}
function marks914(b,prime){
 if(side||b.over||b.intro866)return;
 var t=target914(b);
 if(t){
  var p=offset870(t,b),x=t.x+(p?p[0]:0),y=t.y+(p?p[1]:0)+19,w=t===b.chief?31:21;
  for(var i=-1;i<=1;i+=2){
   var shape=[x+i*(w+8),y-7,x+i*(w-2),y,x+i*(w+8),y+7];
   poly(shape,null,ink,7);poly(shape,null,'#ffdd55',3.5)
  }
 }
 if(!prime)return;
 b.teams.concat(b.chief).forEach(function(u){
  if(!u.hp||!u.wind||u.stun||Tide.d(b.hero,{x:u.ax,y:u.ay})>=u.rad)return;
  var off=offset870(u,b),x=u.x+(off?off[0]:0),y=u.y+(off?off[1]:0)+(u===b.chief?32:30),w=u===prime?19:13;
  box(x-w,y-3,w*2,6,'#631f2b',ink,2);
  box(x-w,y-3,w*2*(1-u.wind/(b.class930&&u.shots930%2===0?15:b.windTicks||10)),6,u===prime?'#ff563f':'#ff9a55');
  if(u===prime)poly([x-7,y+5,x+7,y+5,x,y+12],'#ff493c',ink,2)
 })
}

function gains933(b,labels){
 var a=b.g933;
 if(!Array.isArray(a)||b.intro866||b.over)return;
 var best=null,top=0,k=0;
 for(var i=0;i<Math.min(a.length,15);i+=3){
  var age=b.t-a[i],slot=a[i+1],gain=a[i+2];
  if(!(age>=0&&age<21&&slot>=0&&slot<=4&&slot%1===0&&gain>0&&gain<=70&&gain%1===0))continue;
  var u=slot===4?b.chief:b.teams[slot];
  if(!u||!u.hp)continue;
  var fade=Math.min(1,(21-age)/6);
  if(labels){
   if(a.length>3){
    var off=offset870(u,b),cx=u.x+(off?off[0]:0),cy=u.y+(off?off[1]:0)+27;
    g.save();g.globalAlpha*=fade;
    oval(cx,cy,8,8,'#075747',ink,1);
    poly([cx-5,cy,cx+5,cy],null,'#9effb4',3);
    poly([cx,cy-5,cx,cy+5],null,'#9effb4',3);
    g.restore()
   }else if(gain>top){best=u;top=gain;k=fade}
  }else{
   var d=offset870(u,b),x=u.x+(d?d[0]:0),y=u.y+(d?d[1]:0)+14;
   var r=(slot===4?29:18)+(calm?2:Math.min(6,age*.6));
   g.save();g.globalAlpha*=fade;
   oval(x,y,r,r*.38,null,'#0c493e',5);oval(x,y,r,r*.38,null,'#66ff9d',3);
   if(!calm&&age<10){
    var m=b.teams[3],md=offset870(m,b),mx=m.x+(md?md[0]:0),my=m.y+(md?md[1]:0),dist=Math.hypot(mx-x,my-y);
    if(m.hp&&dist>48)at(x,y,1,Math.atan2(my+12-y,mx-x),function(){
     var end=r+(dist-18-r)*(1-age/10);
     poly([r,0,end,0],null,'#14604c99',5);poly([r,0,end,0],null,'#80ffb7',2)
    })
   }
   g.restore()
  }
 }
 if(!best)return;
 var delta=offset870(best,b),px=best.x+(delta?delta[0]:0),py=best.y+(delta?delta[1]:0),seat=seat89(px,py-52,24,13,[0,0,0,0,px,py]);
 if(!seat)return;
 // A heal number between two bodies can look like the wrong sailor gained HP.
 var gap=Math.hypot(seat.x-px,seat.y-py);
 if(gap>78||b.teams.concat(b.hero,b.chief).some(function(v){
  var dv=offset870(v,b);return v.hp&&v!==best&&Math.hypot(seat.x-v.x-(dv?dv[0]:0),seat.y-v.y-(dv?dv[1]:0))<gap+4
 }))return;
 g.save();g.globalAlpha*=k;
 at(px,py,1,Math.atan2(seat.y-py,seat.x-px),function(){
  var len=Math.hypot(seat.x-px,seat.y-py);
  if(len>48)poly([24,0,len-17,0],null,'#127355',2)
 });
 g.font='22px Ink,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.strokeStyle=ink;
 g.strokeText('+'+top,seat.x,seat.y);g.fillStyle='#89ffad';g.fillText('+'+top,seat.x,seat.y);g.restore()
}
function crew932(b,prime){
 if(b.intro866||b.over)return;
 var u=b.teams[1],a=b.teams[2],m=b.teams[3],h=b.hero,tone=side?aqua:'#ff774e';
 if(u&&u.hp&&u.rush&&!u.stun){
  var dashOff=shift934(u,b);at(u.x+(dashOff?dashOff[0]:0),u.y+9+(dashOff?dashOff[1]:0),1,Math.atan2(h.y-u.y,h.x-u.x),function(){
   var len=calm?32:36+Math.min(6,22-u.rush)*4;
   for(var i=-1;i<=1;i+=2){
    poly([-len,13*i,-10,6*i,-16,14*i],tone,ink,1.5);
    if(!calm)poly([-len+8,14*i,-18,11*i],null,milk,2)
   }
  })
 }
 if(a&&a.hp&&a.wind&&!a.stun){
  var arrowOff=shift934(a,b),ax=a.x+(arrowOff?arrowOff[0]:0),ay=a.y+(arrowOff?arrowOff[1]:0);var dx=a.ax-ax,dy=a.ay-ay,end=Math.hypot(dx,dy)-a.rad-4;
  if(end>45)at(ax,ay,1,Math.atan2(dy,dx),function(){
   g.globalAlpha*=a===prime?.95:.58;
   var p=calm?end:32+(end-32)*(1-Math.min(1,a.wind/(b.class930&&a.shots930%2===0?15:b.windTicks||12)));
   for(var j=22;j<end-4;j+=14){
    var dash=[j,0,Math.min(end,j+8),0];
    poly(dash,null,ink,4);poly(dash,null,tone,2)
   }
   poly([p-8,-6,p+3,0,p-8,6,p-5,0],tone,ink,2)
  })
 }
 if(m&&m.hp&&m.sw>0&&m.sw<=7&&m.atk>=39){
  var healOff=shift934(m,b),y=m.y+(healOff?healOff[1]:0)-25-(calm?4:7-m.sw)*1.6;
  at(m.x+16+(healOff?healOff[0]:0),y,1,0,function(){
   if(!calm)oval(0,0,10+(7-m.sw)*.7,10+(7-m.sw)*.7,null,'#0d8558a8',2);
   poly([-3,-8,3,-8,3,-3,8,-3,8,3,3,3,3,8,-3,8,-3,3,-8,3,-8,-3,-3,-3],'#74ffab',ink,2)
  })
 }
}
function group870(b){
 var pick=null;
 b.teams.concat(b.chief).forEach(function(u){
  if(u.hp&&u.wind&&(!pick||u.wind<pick.wind)&&Tide.d(b.hero,{x:u.ax,y:u.ay})<u.rad)pick=u
 });
 return pick
}

// One confirmed contact per team. Never use the current aim to infer a hit.
function contacts871(b){
 var pair=[null,null];
 for(var i=b.fx.length-1;i>=0;i--){
  var f=b.fx[i],age=b.t-f[1],slot=f[8]===3?1:0,old=pair[slot];
  if(age<0||age>=8||!(f[6]>0))continue;
  if(old&&priority877(b,old)!==priority877(b,f)){if(priority877(b,f))pair[slot]=f;continue}
  if(!old||f[1]>old[1]||f[1]===old[1]&&((!!f[10]-!!old[10])||f[6]-old[6])>0)pair[slot]=f
 }
 return pair
}
function light871(x,y,r,inner,outer){
 if(!g.createRadialGradient)return;
 var l=g.createRadialGradient(x,y,0,x,y,r);
 if(!l||!l.addColorStop)return;
 l.addColorStop(0,inner);l.addColorStop(1,outer);
 g.fillStyle=l;g.fillRect(x-r,y-r,2*r,2*r)
}
function stage871(b){
 if(!b.duel&&!b.fleet866)return;
 g.save();
 var offset=b.duel&&offset870(b.hero,b);
 var x=b.duel?b.hero.x+(offset?offset[0]:0):480,y=b.duel?b.hero.y+(offset?offset[1]:0):236,r=b.duel?555:525;
 var shade=g.createRadialGradient&&g.createRadialGradient(x,y,48,x,y,r);
 if(shade&&shade.addColorStop){
  shade.addColorStop(0,'#21365619');shade.addColorStop(.66,'#1c365536');shade.addColorStop(1,'#0b244b70');
  g.fillStyle=shade;g.fillRect(-400,-250,2150,1250)
 }
 g.restore()
}
function shadows871(b){
 function shadow(u){
  if(!u.hp)return;
  var offset=offset870(u,b),sz=u===b.hero?1:u===b.chief?(b.duel?1.23:1):.63;
  at(u.x+(offset?offset[0]:0),u.y+18+(offset?offset[1]:0),sz,0,function(){
   // The key light comes from the top left, including on a mirrored pose.
   oval(14,4,32,10,'#34234222');
   oval(22,6,19,9,'#34234223');
   oval(5,1,21,7,'#1d1e3730')
  })
 }
 b.teams.forEach(shadow);shadow(b.hero);shadow(b.chief)
}
function intended939(b){
 if(b.direct&&!side&&fire88){
  var shot=Tide.reticle88(b,Math.round(fire88.dx),Math.round(fire88.dy));
  return shot.covered||shot.target
 }
 return Tide.shot930(b,Tide.nearest(b))
}
function flank939(b,t){
 if(!Tide.intercept881(b,t))return null;
 var h=b.hero,r=Tide.d(h,t),dx=(t.x-h.x)/r,dy=(t.y-h.y)/r;
 var probe={wall881:true,fleet866:b.fleet866,teams:b.teams,role:b.role,hero:{}},p=probe.hero;
 var best=null,cost=Infinity,units=b.teams.concat(b.chief);
 for(var sign=-1;sign<=1;sign+=2){
  for(var step=12;step<=108;step+=6){
   if(step>=cost)break;
   var angle=sign*step/r;
   if(Math.abs(angle)>1.24)break;
   var f=r*(1-Math.cos(angle)),l=r*Math.sin(angle);
   p.x=h.x+dx*f-dy*l;p.y=h.y+dy*f+dx*l;
   if(p.x<97||p.x>863||p.y<102||p.y>349||Tide.d(p,t)>Tide.jobs[b.role][5]||Tide.intercept881(probe,t))continue;
   var u=b.teams[0],gap=Math.abs((t.x-p.x)*(u.y-p.y)-(t.y-p.y)*(u.x-p.x))/r;
   if(gap<38)continue;
   var danger=false;
   for(var i=0;i<units.length;i++){
    var a=units[i];if(!a.hp)continue;
    if(Tide.d(a,p)<38||a.wind&&!a.stun&&Math.hypot(p.x-a.ax,p.y-a.ay)<=a.rad+6){danger=true;break}
   }
   if(danger)continue;
   if(b.direct){
    probe.direct=true;probe.chief=b.chief;
    var aim=Tide.reticle88(probe,Math.round(t.x-p.x),Math.round(t.y-p.y));
    if(aim.target!==t)continue
   }
   cost=step;best={x:p.x,y:p.y};break
  }
 }
 return best
}
function lane939(b,prime){
 if(b.over||b.intro866||!b.hero.hp||b.role!==1&&b.role!==2||cast||Tide.target866(b)||b.direct&&(!fire88||fire88.cancel)||!side&&b.lock<0&&!b.direct)return;
 var t=intended939(b),wall=Tide.intercept881(b,t);
 if(!wall||spill948(b)||close948(b))return;
 var off=offset870(t,b),w=offset870(wall,b),h=b.hero;
 var x=wall.x+(w?w[0]:0),y=wall.y+(w?w[1]:0)+12;
 g.save();g.lineCap='round';g.setLineDash([6,7]);
 g.beginPath();g.moveTo(x,y);g.lineTo(t.x+(off?off[0]:0),t.y+(off?off[1]:0)+12);
 g.strokeStyle=ink;g.lineWidth=5;g.stroke();g.strokeStyle='#95eaff';g.lineWidth=2.5;g.stroke();g.setLineDash([]);
 if(!side&&!prime&&!warning928(b)&&!h.stun&&!h.roll&&screenId==='play'){
  var p=flank939(b,t);
  if(p){
   var da=Math.atan2(p.y-h.y,p.x-h.x),up=Math.sin(da)<-.62;
   g.translate(h.x+(up?(Math.cos(da)<0?-38:38):0),h.y+10);g.rotate(da);
   var d=up?42:47;
   for(var j=0;j<2;j++,d+=11)poly([d-7,-9,d+5,0,d-7,9,d-11,6,d-3,0,d-11,-6],aqua,ink,2)
  }
 }
 g.restore()
}
// A catch and a secondary hit must share the attack tick and origin.
function close948(b){
 if(!b.fleet866||b.role!==2||!b.wall881||b.over||b.intro866||b.direct&&!fire88||!b.chief.hp||b.chief.inv||Tide.d(b.chief,b.teams[0])>=88)return false;
 var t=intended939(b);
 return t===b.teams[0]?t.hp>0&&Tide.d(t,b.hero)<=Tide.jobs[2][5]:t===b.chief&&!!Tide.intercept881(b,t)
}
function spill948(b){
 var v=b.block881;
 if(!v||!b.fleet866||b.role!==2||!b.wall881||b.t<v[0]||b.t-v[0]>=15)return null;
 var wall=null,hit=null;
 for(var i=0;i<b.fx.length;i++){
  var f=b.fx[i];
  if(f[1]!==v[0]||!(f[6]>0))continue;
  if(f[8]===b.teams[0].id&&f[9]===11)wall=f;
  if(f[8]===b.chief.id&&f[9]===0)hit=f
 }
 return wall&&hit&&wall[0]<hit[0]&&wall[2]===hit[2]&&wall[3]===hit[3]?hit:null
}
function frost948(b,f){
 var v=b.block881,w=shift934(b.teams[0],b),c=shift934(b.chief,b);
 var x=v[1]+(w?w[0]:0),y=v[2]+(w?w[1]:0)+8;
 var dx=f[4]+(c?c[0]:0)-x,dy=f[5]+(c?c[1]:0)+8-y,d=Math.hypot(dx,dy);
 if(d<34)return;
 var age=b.t-v[0],p=calm?1:Math.min(1,(age+1)/5),r=calm?21:15+9*p;
 g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));
 g.globalAlpha=Math.min(1,(15-age)/6);
 var end=17+(d-35)*p;
 if(end>20){
  poly([17,0,end,0],null,ink,6);poly([17,0,end,0],null,'#ffba50',3);
  if(!calm)poly([end-9,-5,end+2,0,end-9,5,end-6,0],'#fff3c5',ink,1)
 }
 g.translate(d,0);
 for(var i=0;i<3;i++){
  g.rotate(Math.PI*2/3);
  for(var j=0;j<2;j++){
   g.beginPath();g.arc(0,0,r,.21,1.55);g.strokeStyle=j?'#ffb643':ink;g.lineWidth=j?3:6;g.stroke()
  }
 }
 g.restore()
}
// Read the actual intercepted target. A direct shield hit has no protected unit.
// Damage records expire after 15 ticks. Never infer immunity from a missing record.
var screenHit978=null;
function escort978(b){
 var v=b.block881;
 if(!side||!b.fleet866||!b.wall881||b.over||b.intro866||!v||v[3]<0||b.t<v[0]||b.t-v[0]>=30)return null;
 var k=4;
 if(b.chief.id!==v[3]){
  for(k=1;k<4;k++)if(b.teams[k].id===v[3])break;
  if(k===4)return null
 }
 var u=k===4?b.chief:b.teams[k],wall=null,hit=null;
 for(var i=0;i<b.fx.length;i++){
  var f=b.fx[i];
  if(f[1]!==v[0]||!(f[6]>0))continue;
  if(f[8]===b.teams[0].id&&f[9]===11)wall=f;
  if(f[8]===v[3]&&f[9]===0)hit=f
 }
 var splash=!!(wall&&hit&&wall[0]<hit[0]&&wall[2]===hit[2]&&wall[3]===hit[3]);
 // Keep the observed result after the damage list expires, including guest snapshots.
 if(wall)screenHit978={state:b,round:match,live:online&&b===ghost,key:v.join(','),splash:splash};
 else{
  var last=screenHit978;
  if(!last||last.key!==v.join(',')||last.round!==match||last.state!==b&&!(last.live&&online&&b===ghost))return null;
  splash=last.splash
 }
 return {unit:u,k:k,splash:splash,color:splash?'#ffbc64':'#63ffe0',age:b.t-v[0]}
}
function badge978(x,y,e){
 at(x,y,.84,0,function(){
  path('M0 -13 L13 -9 L12 2 Q11 9 0 15 Q-11 9 -12 2 L-13 -9Z',ink,ink,6);
  path('M0 -13 L13 -9 L12 2 Q11 9 0 15 Q-11 9 -12 2 L-13 -9Z',ink,e.color,3);
  path(e.splash?'M3 -9 L-5 0 L2 0 L-3 10':'M-7 -2 L0 -5 L7 -2 M0 -4 L0 8',null,e.color,3)
 })
}
function protected978(b){
 var e=escort978(b);
 if(!e||!e.unit.hp||e.age>=22)return;
 var u=e.unit,q=offset870(u,b),x=u.x+(q?q[0]:0),y=u.y+(q?q[1]:0);
 g.save();
 if(!calm)g.globalAlpha=Math.min(1,(22-e.age)/6);
 badge978(x+25,y+14,e);
 g.restore()
}
function shield881(b){
 protected978(b);
 if(!b.wall881||b.intro866||b.over)return;
 if(!side&&b.lock>=0&&!fire88&&(b.role===1||b.role===2)&&!Tide.target866(b)&&!target914(b)){
  var locked=Tide.nearest(b),p=offset870(locked,b);
  var lx=locked.x+(p?p[0]:0),ly=locked.y+(p?p[1]:0)+17;
  var color=(spill948(b)||close948(b))&&locked===b.chief?'#ffba50':Tide.intercept881(b,locked)?'#63ffe0':'#ff8065';
  for(var dir=-1;dir<=1;dir+=2){
   var x1=lx+dir*35;
   poly([x1,ly,x1+dir*11,ly-7,x1+dir*11,ly+7],color,ink,2)
  }
 }
 var v=b.block881,age=v?b.t-v[0]:99,u=b.teams[0];
 var impact=age>=0&&age<10,brace=Tide.brace900(b),spill=spill948(b);
 if(spill)frost948(b,spill);
 if(!impact){
  var target=intended939(b);
  if(!brace&&!Tide.intercept881(b,target))return
 }
 var sh=offset870(u,b),x=(impact?v[1]:u.x)+(sh?sh[0]:0),y=(impact?v[2]:u.y)+(sh?sh[1]:0),angle=impact?v[4]:Math.atan2(b.hero.y-y,b.hero.x-x);
 g.save();g.translate(x,y-5);g.rotate(angle);g.lineCap='round';
 var r=26+(impact&&!calm?3*(1-age/10):0);
 for(var k=0;k<2;k++){
  g.beginPath();g.arc(0,0,r,-.96,.96);g.lineWidth=k?5:9;
  g.strokeStyle=k?(impact?(spill?'#ffb643':v[3]>=0?'#63ffe0':'#fff3be'):brace?'#ffc85c':'#85e6ff'):ink;g.stroke()
 }
 if(impact&&!calm){
  g.globalAlpha=1-age/10;
  for(var i=-2;i<=2;i++){
   var a=i*.52,l=age*2.5;
   poly([r+Math.cos(a)*l,Math.sin(a)*l,r+Math.cos(a)*(l+9),Math.sin(a)*(l+9)],null,'#fff0a9',3)
  }
 }
 g.restore()
}

function contact871(b,f){
 if(!f)return;
 var age=b.t-f[1],taken=(f[8]===3)!==!!side;
 var receiver=b.fleet866&&b.teams.concat(b.chief).filter(function(u){return u.id===f[8]})[0],off=receiver&&shift934(receiver,b);
 var x=f[4]+(off?off[0]:0),y=f[5]-6+(off?off[1]:0),dx=x-f[2],dy=f[5]-f[3],len=Math.hypot(dx,dy);
 var kind=f[8]===3?4:b.role,heavy=f[7]||f[10]||f[9]>=6;
 var elapsed=age+(screenId==='play'?Math.max(0,Math.min(1,clock*.03)):0);
 var lock=heavy?1.45:.8;
 var p=Math.max(0,elapsed-lock)/((heavy?8:6)-lock);
 if(p>=1||p<0)return;
 if(taken&&f[8]===3)y+=9;
 var color=taken?'#ff583c':f[14]===62||f[9]===7?'#40ffde':kind===2?'#65dcff':'#ffba2e';
 var fade=1-p,travel=p*(2-p);
 g.save();g.globalAlpha=fade*(calm?.46:b.fleet866&&len<85&&!heavy?.68:1);
 at(x,y,1,Math.atan2(dy,dx),function(){
  var edge=Math.min(len*.45,f[8]===2?29:f[8]===3?27:15);
  if(!calm){
   light871(-edge,0,b.fleet866&&len<85?(heavy?44:27):heavy?62:40,color+'b5',color+'00');
   // Stop the trail at the near edge of the target, away from its face.
   if(len>edge+29&&len<480&&f[9]!==5&&f[14]!==62&&(kind===4||!move917(b))){
    var back=len-20-(len-edge-27)*travel,w=heavy?7:4;
    if(b.fleet866&&f[9]===7&&f[8]!==3){
     for(var i=-1;i<=1;i+=2){
      g.beginPath();g.moveTo(-back,0);g.quadraticCurveTo(-(back+edge)/2,i*18,-edge,0);
      g.strokeStyle=color;g.lineWidth=5;g.stroke();g.strokeStyle='#fff6c2';g.lineWidth=2;g.stroke()
     }
    }else if(kind===0&&len<143){
     var sign=dx<0?-1:1;
     g.beginPath();g.moveTo(-back,sign*10);g.quadraticCurveTo(-edge-4,sign*24,-edge,0);
     g.strokeStyle=color;g.lineWidth=w;g.stroke();g.strokeStyle='#fff6cb';g.lineWidth=2;g.stroke()
    }else{
     poly([-back,0,-edge-5,-w,-edge,0,-edge-5,w],color);
     poly([-back,0,-edge-5,-1.5,-edge,0,-edge-5,1.5],'#fff9e4')
    }
   }
  }
  at(-edge,0,calm?.65:heavy?1.2:.9,0,function(){
   var radius=8+travel*19;
   if(!calm)for(var j=-1;j<=1;j++){
    at(0,0,1,Math.PI+j*.76,function(){poly([radius,0,radius+6,-2,radius+16,0,radius+6,2],color,ink,.9)})
   }
   var k=1-.6*p;
   if(taken){
    at(0,0,k,0,function(){
     poly([-15,-12,1,-7,11,0,1,7,-15,12,-4,0],'#ff5947',ink,2);
     if(!calm)poly([-5,-5,4,0,-5,5,0,0],'#ffe8d0')
    });return
   }
   at(0,0,k,.16,function(){
    poly([-17,0,-4,-4,0,-14,4,-4,14,0,4,4,0,14,-4,4],'#fff8dd',color,3)
   })
  })
 });g.restore()
}
function contactsArt871(b){
 if(b.intro866)return;
 var pair=contacts871(b);
 contact871(b,pair[side?1:0]);contact871(b,pair[side?0:1]);direction916(b,pair[side?0:1])
}

function board(){
 var b=ghost||s,h=b.hero,c=b.chief,job=Tide.jobs[b.role],i;
 space934(b);g.save();hitCamera();if(b.duel)shore815(b);else harbor88(!!(b.trip&&b.trip.crab),b.map);
 stage871(b);if(b.duel&&b.duel.loot909&&!b.duel.loot909.at)salvage909(b);
 var cloud959=smoke959(b);if(cloud959&&!cloud959.stop){
  var med=b.teams[3],timer=1-(b.herb882.due-b.t)/15;
  var risk959=!side&&cloud959.unsafe;
  g.save();g.setLineDash([10,7]);oval(med.x,med.y,175,175,risk959?'#ff784022':'#51efb320',risk959?'#b43221':'#55e0af',3);g.restore();
  ring(med.x,med.y,175,timer,risk959?'#ff923d':'#caff9b')
 }
 if(b.map){oval(480,224,112,112,b.map===1?'#c644302e':'#74cecb88',b.map===1?red:blue,2);text(b.map===1?'화산':'회복',480,320,15,ink)}
 g.save();if(!b.fleet866&&(side||screenId==='replay'&&!b.trip)){g.translate(0,34);g.scale(1,.81)}
 if(side&&tap&&tap.k===23&&tap.pointer835)commandMove(tap.pointer835);
 if(!b.over&&b.tactics)chain817(b);if(!b.over&&b.lane846)line846(b);
 if(b.duel||b.fleet866)shadows871(b);
 tracks89(b);supply830(b);wake839(b);
 if(side&&((aim>=5&&aim<=9)||aim===16||tap&&tap.card!=null&&!tap.alive)){rim(404,107,425,231,'#20aca433','#135a69',3);g.setLineDash([9,7]);rim(407,110,415,221,null,milk,2);g.setLineDash([])}
 if(side){
  var pair=Tide.twins(b);
  if(pair&&!b.link819){poly([pair[0].x,pair[0].y+9,pair[1].x,pair[1].y+9],null,gold,4);pair.forEach(function(u){oval(u.x,u.y+10,23,10,null,gold,3)})}
 }
 if(side&&tap&&tap.k!==23&&tap.moved&&tap.pointer835)commandMove(tap.pointer835);if(side)preview835(b);
 if(side&&selected>=11&&b.teams[selected-11].hp){var sel=b.teams[selected-11];oval(sel.x,sel.y+15,28,11,null,blue)}
 
 if(b.trip){hazards(b);landing(b);if(showPort859(b))portArt859(b)}if(b.trip&&b.trip.k)Formation.draw(b);var units=b.teams.concat(c),prime870=b.fleet866&&group870(b);
 units.forEach(function(u){if(!u.hp)return;if(u.mark&&!(b.trip&&b.trip.port859&&!b.trip.port859.end&&b.trip.port859.runner===u.kind)&&Tide.d(u,{x:u.tx,y:u.ty})>9){g.setLineDash([5,6]);poly([u.x,u.y,u.tx,u.ty],null,ink,2);g.setLineDash([]);oval(u.tx,u.ty,9,7,side?gold:red,ink,2);if(side)poly([u.tx,u.ty,u.tx,u.ty-23,u.tx+14,u.ty-18,u.tx,u.ty-13],gold,ink,2)}if(u.wind&&!(b.duel&&u===c)){if(b.fleet866&&u!==prime870){oval(u.ax,u.ay,u.rad,u.rad,null,side?"#067c9766":"#b8313880",2);return}warn(u.ax,u.ay,u.rad,1-u.wind/(b.hunt814&&b.trip.f===1&&u===c?28:b.class930&&u.shots930%2===0?15:b.windTicks||10),side,b.fleet866?'badge':false)}});
 b.blasts.forEach(function(v){if(b.deck827&&v[7])return;var pair=b.fleet866&&v[8];
 warn(v[0],v[1],v[3],1-v[2]/(pair?v[7]:36),side&&!v[5],pair);
 if(pair){
  var px=shotX867(v),py=v[1];
  oval(px,py,14,14,ink,side?aqua:'#ff9473',2);text(String(pair),px,py+1,18,milk)
 }else icon(3,v[0],v[1],.7,ink)});
 if(b.hunt814){loadCaptains823();mark814(b);if(b.duel)disc862(b,true);if(!b.over&&b.duel){if(b.run822)artillery822(b);danger815(b);if(b.run822)guide840(b)}if(!b.duel&&b.slam814&&b.t-b.slam814<12){var wave=(b.t-b.slam814)/12;g.save();g.globalAlpha=1-wave;oval(c.ax,c.ay,85*wave,85*wave,null,'#ab321a',7);oval(c.ax,c.ay,85*wave+4,85*wave+4,null,'#ffcd74',3);g.restore()}}fireGuide88(b);tactics(b,h,units);salvoArt(b);
 if(!b.aim901&&cast&&!cast.cancel&&cast.k===2&&b.role===1&&!b.cd[1]){
 var line=Tide.aim(b,cast.dx,cast.dy),tone=line.reward?'#ffca43':milk;
 at(h.x,h.y,1,Math.atan2(line.y,line.x),function(){box(0,-54,430,108,line.reward?'#ffbf1844':'#10568544');poly([0,0,430,0],null,ink,5);poly([0,0,430,0],null,tone,2)});
 units.forEach(function(u){if(line.ids.indexOf(u.id)>=0)oval(u.x,u.y,35,35,null,tone,4)})
 }
 if(b.sweep&&b.t-b.sweep.t<9){var z=b.sweep;g.save();g.globalAlpha=(9-b.t+z.t)/10;poly([z.x,z.y,z.tx,z.ty],null,gold,15);poly([z.x,z.y,z.tx,z.ty],null,milk,5);oval(z.tx,z.ty,65+12*(b.t-z.t),50+8*(b.t-z.t),null,gold,5);g.restore()}
 if(b.arrow&&b.t-b.arrow.t<7&&!(b.duel&&b.role===1&&b.hero.special817===b.arrow.t&&!calm)){var v=b.arrow;poly([v.x,v.y,v.x+430*v.dx,v.y+430*v.dy],null,v.reward?'#ffca43':milk,4)}
 if(b.sail929&&b.slip929>b.t){
  if(b.class930&&b.role===1){
   var target=Tide.shot930(b,Tide.nearest(b)),dist=Tide.d(h,target),len=Math.max(1,dist);
   var px=h.x+(target.x-h.x)*145/len,py=h.y+(target.y-h.y)*145/len;
   if(dist<145){px=h.x+(h.x-target.x)*40/len;py=h.y+(h.y-target.y)*40/len}
   g.save();g.translate(px,py);g.rotate(Math.atan2(target.y-h.y,target.x-h.x)+(dist<145?Math.PI:0));
   poly([-8,-10,7,0,-8,10,-4,0],dist<145?'#ffba62':aqua,ink,2);g.restore()
  }
  oval(h.x,h.y+13,36,13,null,ink,6);oval(h.x,h.y+13,36,13,null,'#5fffe4',3)
 }
 if(b.riposte>b.t)ring(h.x,h.y,39,(b.riposte-b.t)/54,gold);
 if(b.duel){trail826(b);art839(b)}if(b.deck827){b.blasts.forEach(function(v){if(v[7])incoming827(b,v)});volley827(b)}
 if(b.wall881&&b.fleet866)lane939(b,prime870);
 if(b.fleet866){crew932(b,prime870);gains933(b,false)}
 marked979=b.fleet866?target914(b):null;
 var self=side?c:h;units.concat(h).sort(function(a,b){return a.y-b.y}).forEach(function(u){if(u===self)return;var crowded=u!==h&&u!==c&&(Tide.d(u,h)<38||Tide.d(u,c)<38)&&!shift934(u,b);if(crowded){g.save();g.globalAlpha=.63}drawActor870(u,b);if(crowded)g.restore()});
 if(trial878&&side&&b.fleet866&&!b.intro866){
  var moved878=b.teams[tests878[trial878.i][2]];
  if(moved878.hp){
   var d878=offset870(moved878,b);
   oval(moved878.x+(d878?d878[0]:0),moved878.y+15+(d878?d878[1]:0),23,7,null,ink,5);
   oval(moved878.x+(d878?d878[0]:0),moved878.y+15+(d878?d878[1]:0),23,7,null,'#ffc44f',3)
  }
 }
 var pos872=offset870(self,b);
 if(pos872){g.save();g.translate(pos872[0],pos872[1])}
 oval(self.x,self.y+18,34,11,'#52e1c845',ink,5);oval(self.x,self.y+18,34,11,null,aqua,3);
 if(b.trip&&b.crest865>=0&&self.hp)ring865(self,b);
 if(pos872)g.restore();
 drawActor870(self,b);marked979=null;if(b.trip&&b.trip.crab&&!b.trip.k)arc856(b);if(b.duel&&!b.over)cross855(b);
 var trophy850=b.duel&&typeof records850!=='undefined'&&records850[b.role+'-'+b.duel.route];
 if(b.hunt814&&h.hp&&trophy850)pennant850(h.x-34,h.y-28,.53,trophy850.clean);
 else if(b.hunt814&&h.hp&&sealCount818(b.role)===3)flag818(h.x-33,h.y-28,b.role,.47);
 if(b.class930)burst930(b);
 if(b.fleet866){if(screenId==='replay')focus944(b);var counter941=return941(b);if(counter941)crest941(b,counter941);marks914(b,prime870)}
 if(b.trip&&b.trip.k)glow819(b);
 if(b.duel)disc862(b);
 if(b.duel||b.fleet866)contactsArt871(b);if(b.wall881)shield881(b);if(b.aim901)tips901(b,units);
 if(cloud959&&!cloud959.stop)stamp959(b);
 if(!b.g933&&b.herb882&&b.herb882.end>b.t)b.herb882.marks.forEach(function(i){
  var ally=i===4?b.chief:b.teams[i];
  if(ally.hp)text('+',ally.x+22,ally.y-48+b.herb882.end-b.t,28,'#8affae')
 });
 if(b.intro866){if(b.fleet866){occupied89=[];focusBars870(b,h,c)}}else if(!b.hunt814){if(!b.fleet866)localBars(b,h,c);crew89(b);damageLabels(b);if(b.fleet866)gains933(b,true)}else hits814(b);if(b.duel)wound974(b,h);if(b.duel&&b.duel.loot909&&b.duel.loot909.at)salvage909(b);if(side&&!b.fleet866)commandRoute(b);if(b.cap===2)healMarks838(b);
 if(side&&h.hp&&!b.intro866&&!b.fleet866){
  var ex=h.x,ey=Math.max(45,h.y-62);
  box(ex-22,ey-7,44,6,ink,ink,2);box(ex-22,ey-7,44*h.hp/h.max,6,red);
  poly([ex-9,ey+3,ex+9,ey+3,ex,ey+15,ex-9,ey+3],red,ink,2)
 }
 g.restore();
 g.restore();
 if(b.intro866){
  rail811(393,87,false);
  if(!side&&screenId==='play'&&!viewing){
   var dx950=drag?drag.dx:0,dy950=drag?drag.dy:0;
   wheel811(117,387);oval(117+dx950,387+dy950,22,22,brass811,ink);anchor811(117+dx950,387+dy950,.81,iron811);
   text('밀어서 이동',228,433,19,aqua)
  }else text(Tide.jobs[b.role][0],181,433,22,side?'#ff9685':aqua);
  var goal950=side?'영웅 격파':b.class930?['원 밖에서 공격 끊기','원 밖에서 멀리 쏘기','원 밖에서 무리 얼리기','원 밖에서 붙어 흡혈'][b.role]:b.sail929?'붉은 원 밖으로 이동':'왕관 쓴 선장 격파';
  text(goal950,480,433,23,gold);
  text(side?'배치 완료  ·  자동 전투':screenId==='play'&&!viewing?b.direct?'직접 공격':'자동 공격':Tide.jobs[4+b.cap][0],761,433,20,milk);
  box(0,474,960*(1-b.intro866/90),5,gold);return
 }
 rail811(0,57,true);
 function hp(u,x,name,col){text(name,x,17,18,col,'left');text(Math.ceil(u.hp)+' / '+u.max,x+272,17,16,milk,'right');rim(x,31,272,12,'#091629',null);
 var lost=0;b.fx.forEach(function(f){if(f[8]===u.id)lost+=f[6]*Math.max(0,1-(b.t-f[1])/15)});
 box(x,33,272*Math.min(1,(u.hp+lost)/u.max),8,milk);
 box(x,33,272*u.hp/u.max,8,col);
 for(var m=1;m<5;m++)box(x+54.4*m,33,2,8,'#10243499')}
 if(simple870(b))focusTop870(b,Math.ceil(((b.trip?b.trip.limit:2790)-b.t)/TICKS_PER_SECOND));
 else{
 hp(h,24,'Lv.'+(1+b.path.length)+'  '+(b.trip&&!b.trip.j&&side?Sea.names[b.trip.b]:job[0]),side?'#ff8190':'#59edff');hp(c,561,b.run822?'추격 '+b.run822.leg+'/3  ·  '+Tide.jobs[b.cap+4][0]:b.hunt814&&b.shield814?'선장  ·  방패 보호 중':b.hunt814&&b.trip.j?'격파 목표  ·  '+Tide.jobs[b.cap+4][0]:b.trip&&!b.trip.j&&!side?Sea.names[b.trip.b]:Tide.jobs[b.cap+4][0],side?'#59edff':'#ff8190');
 var secs=Math.ceil(((b.trip?b.trip.limit:b.fleet866?2790:2700)-b.t)/TICKS_PER_SECOND);
 cabin811(405,-16,140,72);tack811(418,25,3);tack811(532,25,3);text(drill834?'연습':Math.floor(secs/60)+':'+('0'+secs%60).slice(-2),475,26,29,drill834?aqua:secs<=10?red:milk);if(screenId==='replay'&&!b.trip)text('다시 보기',901,26,16,gold);else btn(855,7,92,37,'나가기',function(){if(drill834){back834(false);return}quit=true;slide887=queued887=null;fire88=drag=cast=null;if(!side)order(0,0,0)},milk,15);
 }
 if((b.run822||b.supply830&&b.wardEnd>b.t)&&b.ward>0)text('보호막 '+b.ward,350,26,15,aqua);
 if((diag||!simple870(b))&&screenId!=='replay'&&(online||diag&&!b.run822&&!b.supply830))text((online?(route==='RTC'?ice820:route)+' '+(rtt?rtt+'ms':'…'):'연습'),352,26,13,milk);
 if(diag&&online&&rescue820){var q820=rescue820;tag(269,59,422,25,ink);text((host?'호스트':confirm832()+'  ·  간격 최대 '+Math.round(q820.gap||0)+'ms')+(q820.locked?'  ·  WS 전환 '+(q820.reason||''):q820.restored841?'  ·  복귀 '+q820.restored841:'')+(host?'':'  ·  대기 '+orders.length),480,71,14,milk)}
 if(screenId==='replay'&&!b.trip){return}
 if(!side)rail811(394,86,false);
 if(!simple870(b))box(24,47,272*Math.min(1,b.xp/Tide.threshold(b)),4,gold);
 if(side&&!b.fleet866)box(0,343,960,55,ink);
 if(!b.hunt814&&!b.fleet866){battleNote(b);if(!showPort859(b)&&!(b.trip&&b.trip.land&&b.t<=b.trip.land+80))cue810(b)}
 if(!b.over&&b.run822&&!b.run822.shell&&b.duel.attack){
  var run840=b.run822,cut840=run840.cut840,burst840=run840.blast;
  var msg840=cut840&&b.t-cut840.t<22?'포격 차단':burst840&&burst840.bait&&b.t-burst840.t<22?'유인  '+burst840.bait+' 피해':'';
  if(msg840){tag(142,367,149,29,ink);text(msg840,216,382,15,'#60ffda')}
 }
 if(!b.over&&b.run822&&b.run822.shell){
  var sh840=b.run822.shell,time840=sh840.due-b.t,atRisk=Tide.d(sh840,b.hero)<96;
  var col840=atRisk?(time840<=9?'#ffcb49':'#ff9275'):'#56ffda';
  var x840=b.hero.x*viewScale+viewX>480?126:834;
  var cx840=b.chief.x*viewScale+viewX,cy840=b.chief.y*viewScale+viewY;
  var hx840=b.hero.x*viewScale+viewX,hy840=b.hero.y*viewScale+viewY;
  var loss840=Infinity;
  [x840,960-x840,480].forEach(function(ax){
   var cost=Math.max(0,182-Math.abs(cx840-ax))*Math.max(0,280-cy840)+Math.max(0,166-Math.abs(hx840-ax))*Math.max(0,215-hy840);
   if(cost<loss840){loss840=cost;x840=ax}
  });
  tag(x840-93,67,186,38,ink);
  text((atRisk?'포격':'원 밖')+'  '+(Math.ceil(time840/3)/10).toFixed(1)+'초',x840,83,18,col840);
  box(x840-77,98,154*(time840/39),3,col840)
 }
 if(!b.over&&netActive836(b))netHud836(b);else if(!b.over&&b.lane846&&!b.offer&&!(b.call>b.t))hint846(b);if(b.trip&&b.trip.crab)crabNote(b);if(side&&b.fleet866){
  rail811(397,83,false);
  var shield874=b.teams[0],active874=shield874.hp&&b.chief.hp&&Tide.d(shield874,b.chief)<146;
  var ice948=spill948(b),saved978=escort978(b);
  text(ice948?'선장 범위 피격':saved978?crewName883(saved978.k,b.herb882)+(saved978.splash?' 범위 피격':' 엄호'):b.brace900&&shield874.hp&&(b.braced900||0)<5&&active874?'정면 방어  '+(5-(b.braced900||0))+'회 남음':active874?'호위 중':shield874.hp?'호위 거리 밖':'방패수 전사',114,427,19,ice948?'#ffbc64':saved978?saved978.color:active874?aqua:milk);
  text(active874?'선장 피해 −36%':'자동 전투',114,454,16,active874?gold:'#afc6ce');
  b.teams.slice(0,4).forEach(function(v,i){
   var x=245+173*i;
   g.save();if(!v.hp)g.globalAlpha=.32;
   var art=[5,3,1,6][i];
   if(painted('mates'))modelPose(x+20,460,.54,true,art,0);else pirate(x+20,441,.51,1,false,0,0,art);
   var cut902=i===3&&b.herb882&&b.herb882.cut>b.t&&(b.role===3||b.map===2);
   text(cut902?'회복 억제 '+Math.ceil((b.herb882.cut-b.t)/30)+'초':crewName883(i,b.herb882),x+91,426,cut902?15:17,cut902?'#90ffca':trial878&&tests878[trial878.i][2]===i?'#ffc44f':milk);
   box(x+54,442,74,8,ink);box(x+54,442,74*v.hp/v.max,8,aqua);g.restore();
   if(saved978&&saved978.k===i)badge978(x+144,437,saved978)
  })
 }else if(side){commander(b)}else{
 var dock929=drag&&b.fleet866,x=drag&&!dock929?drag.x:117,y=drag&&!dock929?drag.y:387;
 g.save();if(Math.hypot(h.x*viewScale+viewX-x,h.y*viewScale+viewY-y)<104||b.duel&&Math.hypot(c.x*viewScale+viewX-x,c.y*viewScale+viewY-y)<115)g.globalAlpha=drag?.45:.09;if(!b.practice910&&!(drill834&&drill834.lesson873))wheel811(x,y);if(!b.practice910&&!(drill834&&drill834.lesson873))oval(x+(drag?drag.dx:0),y+(drag?drag.dy:0),22,22,brass811,ink);if(!b.practice910&&!(drill834&&drill834.lesson873))anchor811(x+(drag?drag.dx:0),y+(drag?drag.dy:0),.81,iron811);g.restore();
 if(drill834&&drill834.lesson873){btn(40,408,145,48,'직업 변경',function(){leave873(false)},milk,18)}
 if(b.duel||b.fleet866)show877(b);
 if(b.hunt814)hud814(b);else if(b.fleet866)feedback893(b);else if(!choosing810())growth(b);
 if(cast&&cast.aimed&&!bridge904(b)&&!slide940(b)&&!hint956(b)){tag(737,323,213,34,ink);text(cast.cancel?'놓으면 취소':'버튼으로 돌아오면 취소',843,340,16,cast.cancel?red:milk)}
 helm(b);var cuePhase955=hint956(b);if(cuePhase955)trace955(cuePhase955,b);else if(bridge904(b)||pending937(b)||pending940(b)||slide940(b)||!cast&&!slide887&&!queued887&&!swipe928&&threat937(b)&&Tide.gold866(b))route904();if(!b.hunt814&&!b.fleet866)tempo(b);trigger88(b);
 }
 if(!b.fleet866&&!showPort859(b)&&!(b.trip&&b.trip.land&&b.t<=b.trip.land+80)&&!netActive836(b)&&!b.hunt814&&!(b.trip&&b.trip.crab)&&!(b.cap===2&&b.call>b.t&&side)&&(b.call>b.t||b.t>1950&&b.t<2000||online&&!host&&performance.now()-netAt>1600)){var msgX=self.y<170?(self.x<480?729:231):480;var callY=diag&&online?106:79;if(b.cap===2&&confirmed838(b)){var free=Infinity;[480,230,730].forEach(function(x){var cost=Math.abs(480-x)/500;units.concat(h).forEach(function(u){if(u.hp&&u.y<callY+96&&Math.abs(u.x-x)<193)cost+=u===h?4:1});if(cost<free){free=cost;msgX=x}})}tag(msgX-135,callY-18,270,34,ink);text(b.call>b.t?(b.cap===2&&confirmed838(b)?'적 회복  +'+confirmed838(b)[1]:Tide.jobs[4+b.cap][1]):b.t>1950&&b.t<2000?'결전 · 지휘력과 필살기 충전':'연결 확인 중',msgX,callY,17,gold)}
 if(choosing810()&&!quit)readChoice810(b); if(pause829===b&&screenId==='play'&&!online){paused829(b);return} if(quit){buttons=[];box(0,0,960,480,'#06161fb0');tag(270,147,420,186,ink);text('이번 판을 끝낼까요?',480,200,24);btn(315,247,155,47,'계속',function(){quit=false},aqua);btn(490,247,155,47,'나가기',function(){if(duel879&&duel879.four913)back879();else leave()},milk);if(online)btn(275,335,410,48,tvLink?'관전 코드  '+(tvCode||'···')+(tvLive?'   연결됨':'')+'    /    종료':'관전 코드 만들기  ·  1명',function(){if(tvLink)stopTV();else tune()},gold,18)}
}

function draw(){
 g.save();g.setTransform(1.5,0,0,1.5,0,0);box(0,0,960,480,ink);
 buttons=[];
 if(screenId==='opening885')show885();else if(screenId==='fleet879')fleet879();else if(screenId==='digits879')digits879();else if(screenId==='puzzle878')puzzle878();else if(screenId==='crest865')album865();else if(screenId==='drill834')drillEnd834();else if(screenId==='hunt')huntView();else if(screenId==='tv')tvView();else if(screenId==='chart')chart();else if(screenId==='replay')watchView();else if(screenId==='home')portHome();else if(screenId==='roles')roles();else if(screenId==='pick')pick();else if(screenId==='play'||screenId==='strike'){board();if(screenId==='strike')buttons=[]}else if(screenId==='result')finish();else lobbyView();g.restore();if(log852&&screenId==='play')paint852()
}
var rest872=0,pressure907=0,fast907=0,last907=0;
function pace907(now,ms){
 if(screenId!=='play'||calm||quit||now-last907>250||now<last907){
  pressure907=fast907=rest872=0
 }
 last907=now;
 if(screenId!=='play'||calm||quit)return;
 if(ms>10){
  fast907=0;pressure907=Math.min(6,pressure907+2);
  if(pressure907>=5)rest872=now+450
 }else{
  pressure907=Math.max(0,pressure907-1);
  if(ms<=8){if(++fast907>=8)rest872=0}else fast907=0
 }
}
// Only throttle repeat fire. Single taps, aim updates and wire retries remain independent.
// Let a deliberate drag acquire its first target before held fire takes over.
// The release path still fires immediately. No change to stationary repeat.
function drawing964(b){
 var f=fire88;
 return !!(f&&!f.used&&!f.cancel&&b&&b.direct&&b.fleet866&&(b.role===1||b.role===2)&&
  (f.aimed||f.drift964)&&time-f.start<.25)
}
function out969(b){
 if(!b||!b.fleet866||!b.direct||side||!fire88||fire88.aimed||fire88.cancel||time-fire88.start<=.075)return false;
 if(!online||host||!motion824)return !Tide.reticle88(b,0,0).target;
 // Bound anticipation to eight ticks of closing movement. A moving target closes
 // faster than a stationary one while the remote snapshot is in flight.
 var lead=Math.max(0,Math.min(8,Math.ceil((rtt||0)/67)-3));
 var r=Tide.jobs[b.role][5],h=b.hero;
 for(var i=-1;i<b.teams.length;i++){
  var u=i<0?b.chief:b.teams[i];
  if(!u||!u.hp)continue;
  var margin=u.stun>lead||u.wind?0:lead*(u.rush?9:5.45+3.25);
  if(Tide.d(h,u)<=r+margin)return false
 }
 return true
}
function waitContact968(b){
 if(out969(b))return true;
 if(!fire88||fire88.aimed||fire88.cancel||online||!b||time-fire88.start<=.075)return false;
 var range=reach968(b);
 return !!(range&&range.band>0)
}
function held922(b){
 if(drawing964(b))return false;
 // Holding basic fire while closing the gap must not start a six-tick
 // miss cooldown outside basic range. Explicit directional shots are unchanged.
 if(waitContact968(b))return false
 if(!fire88||fire88.cancel||!b||!b.direct||b.over||b.intro866||time-fire88.start<=.075)return false;
 var h=b.hero;
 var lead=online&&!host&&motion824?Math.max(0,Math.min(5,Math.floor(rtt/67))):0;
 if(!h.hp||h.atk||h.roll>lead||h.stun>lead||b.lunge||b.duel&&b.duel.leap)return false;
 var m=motion824;
 if(online&&!host&&m){
  if(m.age>9)return false;
  if(m.shot922>m.ack&&lag<m.next922)return false
 }
 return true
}
function repeat922(b){
 var n=seq;
 use(20,fire88.dx,fire88.dy);
 if(!fire88)return;
 if(online&&!host&&motion824){
  if(seq===n)return;
  motion824.shot922=seq;
  motion824.next922=lag+Math.max(1,b.hero.atk)
 }
 fire88.used=true
}


function frame(now){
 time=now/1000;if(screenId==='pick'&&rival869)tick915();if(trial911)tick911(now-stamp);if(screenId==='opening885')tick885(now-stamp);if(screenId==='strike'&&now>=finishAt)result();if(screenId==='replay'&&film854){if(film854.trial899&&film854.pause&&!unavailable829())run899(film854.trial899);if(film854.practice)advance897(film854.practice,now-stamp);else if(!film854.pause)seek854(film854.at+Math.min(200,Math.max(0,now-stamp))*TICKS_PER_SECOND/(film854.coach?2000:1000))}else if(screenId==='replay')replayAt=Math.min(historyFrames.length-1,replayAt+Math.min(200,now-stamp)*TICKS_PER_SECOND/5000);
 if(screenId==='play'&&!online&&!quit&&unavailable829())hold829();
 if(screenId==='play'&&(!quit||online)&&!choosing810()){
 if(drill834&&(drill834.lesson873||drill834.shield)&&drill834.prepare873){drill834.prepare873=Math.max(0,drill834.prepare873-Math.max(0,now-stamp));stamp=now}
 if(!side&&(drag||Object.keys(keys).length))steer(false);var delta=Math.max(0,Math.min(150,now-stamp));clock+=delta;
 var send896=false;
 while(clock+1e-7>=1000/TICKS_PER_SECOND&&screenId==='play'){
 clock=Math.max(0,clock-1000/TICKS_PER_SECOND);
 if(drag&&drag.launch950&&!side&&!s.intro866&&!(ghost||s).intro866)steer(false);
 save870(ghost||s);flush887(ghost||s);
 if(held922(ghost||s)){
  repeat922(ghost||s);
  if(s.over&&!online){finishBlow();break}
 }
 if(!drill834)broadcast(false);if(!drill834&&(!historyFrames.length||s.t-historyFrames[historyFrames.length-1].t>=5))historyFrames.push(JSON.parse(JSON.stringify(s)));if(!online||host){
 if(s.over&&!online){finishBlow();break}
   if(!online)Tide.bot(s,1-side,s.trip?s.trip.f>35:hard);
 if(past868)remember868();Tide.step(s);if(s.duel)trace936(s);if(drill834){progress834();if(screenId!=='play')break}else if(s.duel)track834(s);if(s.joined&&s.trip&&s.trip.k)logGiant819();
 if(choosing810()){clock=0;cast=drag=fire88=null;keys={};lastDir="";order(0,0,0);break}
 if(online){
  if(due832()){
   send896=true;
   // Preserve the scheduled tick for pacing, but transmit the last simulated state.
   if(sync832){sync832.ack=recv;sync832.local=false;sync832.sent=s.t}
  }
  if(send896&&(s.over||clock+1e-7<1000/TICKS_PER_SECOND)){pack(true);send896=false}
 }
 if(s.over){if(online)wire.sure(final945({m:match,s:s,a:recv}));finishBlow()}
 }else{
 step824();sample868();
 if(++lag%3===0)monitor820(now);bridge853(now);resend833()
 if(now-netAt>12000)leave('판정 신호가 12초간 도착하지 않았습니다')
 }
 }
 }
 stamp=now;tune817();if(!unavailable829()&&now-lastDraw>=(calm&&screenId!=='play'?32:screenId==='play'&&!calm&&!quit&&now>=rest872?10:14)){lastDraw=now;sample875();var began872=performance.now();draw();pace907(now,performance.now()-began872)}requestAnimationFrame(frame)
}
function loc(e){var r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*480/r.height}}
var cast=null,keys={},lastDir='',lastMove=0;
function steer(force){
 // Never queue commands during the camera pass. A guest also waits for the host's start.
 if(s&&s.fleet866&&(s.intro866||(ghost||s).intro866))return;
 if(choosing810()||quit||screenId!=='play'||side)return;
 var x=drag?drag.dx:((keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0))*32;
 var y=drag?drag.dy:((keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0))*32;
 var n=Math.hypot(x,y),k=n<6?0:100/Math.max(n,24);
 x=Math.round(x*k);y=Math.round(y*k);
 var dir=x+','+y,now=performance.now();
 if(drag&&drag.launch950){
  if(!n)return;
  delete drag.launch950;force=true
 }
 if(force||dir!==lastDir&&now-lastMove>32||n&&now-lastMove>160){order(0,x,y);lastMove=now;lastDir=dir}
}
// Gesture and early tap only. Send the regular counter command once the simulation allows it.
var slide887=null,queued887=null;
function pending937(b){return !!(swipe928&&swipe928.tower937&&swipe928.battle===b&&b.duel&&swipe928.tower937===b.duel.attack)}

// A pre-dodge snapshot may temporarily hide the opening while the input is in flight.
// Keep only its identity, never predict damage or grant a reply from this cache.
function grace905(b){
 var m=motion824,q=m&&m.open888;
 // While the dodge is in flight keep the gesture through the same
 // 12-tick deadline as flush887. Never simulate a hit from this cache.
 return online&&!host&&b===ghost&&q&&m.ack<q.seq&&lag<=q.until?12:5
}
function pending888(b){
 var m=motion824,q=m&&m.open888;
 if(b.dodge867)return b.dodge867;
 if(!q||!online||host||side||b!==ghost||lag>q.until||b.t>q.pair[0]+grace905(b))return null;
 if(m.ack>=q.seq&&!s.dodge867&&s.reply866!==q.pair[0]+54){
  // A host can acknowledge a gold dodge up to two ticks before applying it.
  // Only bridge this interval for the same incoming attack.
  var attacker=s.teams.concat(s.chief).filter(function(u){return u.id===q.pair[1]})[0];
  if(!attacker||!attacker.hp||!attacker.wind||s.t<q.at-2||s.t>q.at||s.t+attacker.wind!==q.pair[0])return null
 }
 return q.pair
}
function wait887(b){
 var d=b&&pending888(b);
 if(b&&b.duel&&b.duel.attack&&!b.over&&!side&&!b.duel.plates&&b.duel.rolled===b.t&&b.duel.attack.due-b.t===7)return true;
 return !!(b&&b.fleet866&&!b.over&&!side&&d&&(d[0]>b.t||online&&!host&&b.t-d[0]<=grace905(b))&&d[0]-b.t<=(online&&!host?16:10)&&!Tide.target866(b))
}
// A directional roll may have started before the gold cue. Accept only a
// deliberate slide into the centre action on release, never on pointermove.
function over904(a,p){return p.x-a.x>=52&&Math.hypot(p.x-794,p.y-418)<=58}
// The pointer can go down before the gold cue. Only a finished slide to
// the second button can queue a dodge, bound to this exact captain attack.
function danger956(b){
 if(!b||!b.duel||online||side||quit||screenId!=='play'||b.over||b.drill834||b.run822||b.duel.elite||!b.trip||b.trip.f!==1||b.shield814||b.duel.plates||b.cd[0]||b.lunge||b.hero.stun||b.hero.roll||b.duel.throwing||b.chief.inv)return null;
 var a=b.duel.attack;
 return a&&a.due>b.t&&Tide.danger816(a,b.hero)?a:null
}
// Introductory volley only. Hold for six ticks before committing a slide.
// Keep the original impact tick and discard if the player leaves the danger zone.
function teach966(b,a){
 var hit=danger956(b);
 return !!(hit&&a&&a.k===1&&a.tell937===hit&&a.at966>=hit.t&&b.t-a.at966>=6&&
  hit.kind===0&&!hit.tap842&&!b.duel.attacks&&!b.practice910&&!drill834&&!b.hero.counter&&
  hit.due-b.t<=18&&!a.cancel&&(!a.aimed||a.over))
}
function threat937(b){
 var a=danger956(b);return a&&a.due-b.t<=9?a:null
}
function link937(b){
 return !!(cast&&cast.k===1&&!cast.cancel&&cast.tell937&&b&&b.duel&&cast.tell937===b.duel.attack&&(!cast.aimed||cast.over)&&threat937(b))
}
function trigger937(b){
 if(!Tide.gold866(b))return;
 use(1,0,0);
 if(wait887(b)||Tide.link842(b))counter887(b)
}
function bridge904(b){
 if(link937(b))return true;
 return !!(b&&b.fleet866&&screenId==='play'&&!quit&&!side&&!slide887&&!queued887&&
  !b.over&&!b.intro866&&(!cast||cast.k===1&&!cast.cancel&&(!cast.aimed||cast.over))&&
  !Tide.target866(b)&&cue868(b))
}
// The guest replaces its predicted object after snapshots. Track the match,
// attacker and impact tick instead, and expire even if prediction stalls.
function earlyWindow940(b){
 if(!b||!b.fleet866||b.hero.stun||b.hero.roll||b.hero.counter||queued887||slide887||Tide.gold866(b))return null;
 var v=warning928(b);
 return v&&v.live&&v.left>=11&&v.left<=12?v:null
}
function pending940(b){
 var q=swipe928;
 return !!(q&&!q.tower937&&b&&b.fleet866&&(q.guest?online&&!host&&motion824===q.guest&&b===ghost:q.battle===b))
}
function slide940(b){
 return !!(cast&&cast.k===1&&!cast.cancel&&(!cast.aimed||cast.over)&&earlyWindow940(b))
}
var swipe928=null;
// Sample the stick at the action boundary. A slide onto the counter is a
// command, not an aim vector. Keep the vector in the existing dodge packet
// so host rewind and prediction do not depend on the next movement sample.
function stick942(b){
 if(!b||!b.fleet866||side)return null;
 if(!drag)return cast&&cast.k===1&&cast.axis942&&performance.now()-cast.up942<=40?cast.axis942:null;
 var n=Math.hypot(drag.dx,drag.dy);
 if(!(n>=6))return null;
 return [Math.round(100*drag.dx/n),Math.round(100*drag.dy/n)]
}
function early928(b,a){
 if(!a||a!==cast||a.k!==1||!a.over||!a.aimed||a.cancel||!b)return false;
 var v=earlyWindow940(b);if(!v)return false;
 var axis=stick942(b);
 swipe928={battle:b,id:v.actor.id,at:b.t,due:b.t+v.left,guest:online&&!host?motion824:null,steps:0,dx:axis?axis[0]:a.dx,dy:axis?axis[1]:a.dy};
 return true
}
function flush928(b){
 var q=swipe928;if(!q)return;
 if(q.tower937){
  if(q.battle!==b||b.t<q.at||(q.lesson966?
    b.t-q.at>11||danger956(b)!==q.tower937||b.duel.attacks||b.practice910||b.hero.counter||
    q.tower937.due!==q.due||q.tower937.tap842||unavailable829():
    b.t-q.at>2||threat937(b)!==q.tower937)){swipe928=null;return}
  if(!Tide.gold866(b))return;
  swipe928=null;trigger937(b);return
 }
 if(!pending940(b)||screenId!=='play'||quit||side||b.over||b.intro866||b.cd[0]||b.lunge||b.hero.stun||b.hero.roll||queued887||slide887||Tide.target866(b)){swipe928=null;return}
 var v=warning928(b),same=v&&v.live&&v.actor.id===q.id&&b.t+v.left===q.due;
 if(++q.steps<=2&&same&&v.left>10&&b.t>=q.at&&b.t-q.at<2)return;
 swipe928=null;
 if(b.t<q.at-2||b.t>=q.due)return;
 use(1,q.dx,q.dy);
 if(same&&wait887(b)&&b.dodge867&&b.dodge867[0]===q.due&&b.dodge867[1]===q.id)counter887(b)
}
function release904(b,a){
 if(a&&a===cast&&a.over&&a.aimed&&teach966(b,a)&&!threat937(b)){
  swipe928={battle:b,tower937:a.tell937,at:b.t,lesson966:true,due:a.tell937.due};
  return true
 }
 if(a&&a===cast&&a.over&&a.aimed&&link937(b)){
  if(Tide.gold866(b))trigger937(b);
  else swipe928={battle:b,tower937:b.duel.attack,at:b.t};
  return true
 }
 if(early928(b,a))return true;
 if(!a||!a.over||!a.aimed||a!==cast||!bridge904(b))return false;
 var axis=stick942(b);
 use(1,axis?axis[0]:a.dx,axis?axis[1]:a.dy);
 if(wait887(b))counter887(b);
 return true
}
function route904(){
 var on=cast&&cast.over||pending937(ghost||s)||pending940(ghost||s),col=on?'#79ffcd':'#ffca4d';
 oval(794,418,49,49,null,col,3);
 poly([720,409,736,409,736,398,757,418,736,438,736,427,720,427,728,418],col,ink,3)
}

function begin887(e,p,b){
 var axis=stick942(b);
 use(1,axis?axis[0]:0,axis?axis[1]:0);
 if(!wait887(b)&&!Tide.link842(b)&&!Tide.ready826(b))return;
 canvas.setPointerCapture(e.pointerId);
 slide887={id:e.pointerId,x:p.x,start:b.t,over:false}
}
function aim887(e){
 var a=slide887;if(!a||a.id!==e.pointerId)return false;
 var p=loc(e);
 a.over=over904(a,p);
 return true
}
function counter887(b){
 if(wait887(b)&&b.duel){queued887={tower:true,due:b.duel.attack.due,life:3};return}
 if(wait887(b)){
  var d=pending888(b);queued887={due:d[0],source:d[1],life:online&&!host?27:18,
    inflight905:!!(online&&!host&&motion824&&motion824.open888&&motion824.ack<motion824.open888.seq&&motion824.open888.pair[0]===d[0]&&motion824.open888.pair[1]===d[1])};return
 }
 if(Tide.target866(b)||Tide.ready826(b)||Tide.link842(b)){queued887=null;use(2,0,0)}
}
function end887(e){
 var a=slide887;if(!a||e.pointerId!==a.id)return false;
 if(e.type==='pointerup'&&Number.isFinite(e.clientX)&&Number.isFinite(e.clientY))aim887(e);
 slide887=null;
 var b=ghost||s;
 if(e.type==='pointerup'&&a.over&&screenId==='play'&&!quit&&!side&&b&&!b.over&&b.t-a.start<=54)counter887(b);
 return true
}
// A missed melee tap may finish at the end of this roll. Queue only the
// local intent. Replay and network layers see a single normal skill order.
var follow962=null;
function possible962(b){
 return b&&b.fleet866&&b.aim901&&(b.role===0||b.role===3)&&!side&&!quit&&screenId==='play'&&!b.over&&!b.intro866&&b.hero.hp&&!b.hero.stun&&!b.lunge&&!swipe928&&!queued887&&!slide887&&!wait887(b)&&!Tide.target866(b)
}
function queue962(b,x,y){
 if(!b||!b.hero.roll||!possible962(b)||b.cd[1]>b.hero.roll)return false;
 x=Math.round(x);y=Math.round(y);
 if(!b.cd[1]&&Tide.aim901(b,x,y).ids.length)return false;
 var view=Object.create(b),h=view.hero=Object.create(b.hero);
 for(var k=0;k<b.hero.roll;k++)Tide.project824(h);
 var ids=Tide.aim901(view,x,y).ids;
 if(!ids.length)return false;
 follow962={dash:motion824&&motion824.dashSeq,session:motion824||b,at:b.t,due:b.t+b.hero.roll,rx:h.rx,ry:h.ry,life:9,x:x,y:y,ids:ids};
 return true
}
function held962(b){
 var q=follow962;
 return !!(q&&possible962(b)&&q.session===(motion824||b)&&(q.dash?motion824.dashSeq===q.dash&&lag-motion824.dash<=9:b.t>=q.at&&b.t<=q.due+1)&&Math.abs(b.hero.rx-q.rx)<.001&&Math.abs(b.hero.ry-q.ry)<.001&&b.cd[1]<=b.hero.roll)
}
function flush962(b){
 var q=follow962;if(!q)return;
 if(!held962(b)||--q.life<0||cast||fire88||unavailable829()){follow962=null;return}
 if(b.hero.roll)return;
 if(!q.dash&&b.t<q.due){follow962=null;return}
 if(!Tide.aim901(b,q.x,q.y).ids.some(function(id){return q.ids.indexOf(id)>=0})){
  if(q.dash&&lag-motion824.dash<8&&Math.hypot(motion824.px,motion824.py)>.01)return;
  follow962=null;return
 }
 follow962=null;
 order(2,q.x,q.y)
}
function flush887(b){
 flush962(b);
 flush928(b);
 if(slide887&&(b.over||b.t-slide887.start>54))slide887=null;
 var q=queued887;if(!q)return;
 if(q.tower){queued887=null;if(!side&&!quit&&!b.over&&b.duel&&b.duel.attack&&b.duel.attack.due===q.due){if(Tide.link842(b))use(2,0,0);else if(wait887(b)&&--q.life>0)queued887=q}return}
 if(side||quit||b.over||!b.fleet866||--q.life<0||b.t>q.due+(q.inflight905?24:12)){queued887=null;return}
 if(!Tide.target866(b))return;
 queued887=null;
 if(b.foe866===q.source&&Math.abs(b.reply866-54-q.due)<=(online&&!host?5:0))use(2,0,0)
}

function use(k,x,y){
 if(choosing810()||quit||screenId!=='play')return;
 if(k===1||k===2||k===3)follow962=null;
 if(k===2&&queue962(ghost||s,x||0,y||0))return;
 order(k,x||0,y||0)
}
canvas.onpointerdown=function(e){
 e.preventDefault();if(e.pointerType!=='touch'||audio||!navigator.userActivation||navigator.userActivation.isActive)unlock918();
 if(tap||unavailable829())return;var p=loc(e),i;if(seek931(e,0)||touch897(e,0))return;if(grab884(e,p))return;if(screenId==='opening885'&&opening885){if(opening885.pointer!=null)return;if(p.y>=360&&p.y<409){canvas.setPointerCapture(e.pointerId);opening885.pointer=e.pointerId;scrub885(e);return}}
 if(screenId==='replay'&&film854&&film854.crew944!=null&&p.x>=35&&p.x<=570&&p.y>=408){
  var target944=film854.start+(film854.end-film854.start)*(p.x-50)/504;
  seek854(Math.abs(target944-film854.shown944)<3?film854.shown944:target944);film854.pause=true;draw();return
 }
 if(screenId==='replay'&&duel879&&duel879.preview&&film854&&p.x>=38&&p.x<=579&&p.y>=405){
  seek854(90+(film854.end-90)*Math.min(1,Math.max(0,(p.x-58)/501)));return
 }
 for(i=buttons.length-1;i>=0;i--){var b=buttons[i];if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){if(!b.silent838)beep(560,.065);
 if(side&&screenId==='play'&&!quit&&b.net836&&(ghost||s).aim836){netStart836(e,ghost||s);return}
 if(side&&screenId==='play'&&!quit&&b.card835!=null){card835(e,b.card835);return}
 if(side&&screenId==='play'&&!quit&&b.y===345&&b.w===97&&(b.x===288||b.x===388))commandStart(e,b.x===288?10:4);
 b.f();return}}
 if(choosing810()||quit||screenId!=='play'||p.y<51)return;
 var state=ghost||s;
 if(state.intro866||state.fleet866&&side){
  if(!side&&state.fleet866&&!viewing&&!drag&&p.x<=275&&p.y>=285){
   canvas.setPointerCapture(e.pointerId);drag={x:p.x,y:p.y,dx:0,dy:0,id:e.pointerId,picked837:null,launch950:true}
  }
  return
 }
 if(side){
 if(p.y>=343)return;var tag=state.trip&&state.trip.crab&&state.trip.crab.due?anchorButton(state.trip.crab.anchor):null,onTag=tag&&p.x>=tag.x&&p.x<=tag.x+tag.w&&p.y>=tag.y&&p.y<=tag.y+tag.h;p.x=(p.x-viewX)/viewScale;p.y=((p.y-viewY)/viewScale-34)/.81;
 if(state.trip&&state.trip.crab&&state.trip.crab.due&&(aim<0&&Tide.d(p,state.trip.crab.anchor)<80||onTag)){aim=-1;order(17,0,0);if(!state.trip.crab.sent){hint='선원을 먼저 보내세요';hintEnd=state.t+30}return}
 if(state.trip&&state.trip.port859&&!state.trip.port859.end&&aim<0&&(Tide.d(p,state.trip.port859)<=96||Math.abs(p.x-747)<131&&Math.abs(34+.81*p.y-(state.trip.port859.y>220?186:258))<34)){dispatch859(state);return}
 if(state.trip&&state.trip.land>state.t&&aim<0){
  var post857=p.x>482?1:0;
  if(Tide.d(p,{x:post857?554:410,y:state.trip.lane})<73){
   var q857=Tide.post857(state,post857);
   if(q857){order(26,post857,0);selected=11+state.trip.post857.id}else message835(state,'선원을 먼저 보내세요');
   return
  }
 }
 if(aim<0){
 var pick=state.teams.findIndex(function(u){return u.hp&&Tide.d(p,u)<31});
 if(pick>=0){commandStart(e,11+pick);return}
 if(Tide.d(p,state.chief)<34){commandStart(e,4);return}
 }
 if(aim>=5&&aim<=9){
  if(!inside835(p)){message835(state,'청록색 안에 배치');return}
  if(state.teams[aim-5].hp){aim=-1;message835(state,'이미 출전 중');return}
  selected=aim+6;hintEnd=0
 }
 order(aim<0?selected:aim,p.x,p.y);aim=-1;return
 }
 if(state.practice910){
  if(Math.hypot(p.x-684,p.y-418)<=55)use(1,0,0);
  return
 }
 if(tap877(state,p)){counter887(state);return}
 if(tap960(state,p))return;
 if(drill834&&drill834.lesson873){
  if(drill834.prepare873)return;
  if(p.y>364&&p.x>630&&p.x<739){begin887(e,p,state);return}
  if(p.y>364&&p.x>=739&&p.x<849&&(wait887(state)||Tide.ready826(state)||Tide.link842(state)))counter887(state);
  return
 }
 if(state.direct&&!fire88&&fireHit921(p)){
  follow962=null;
  canvas.setPointerCapture(e.pointerId);fire88={id:e.pointerId,x:p.x,y:p.y,dx:0,dy:0,start:time,used:false};return
 }
 if(p.x>630&&p.y>364&&!cast){
 follow962=null;
 if(p.x<739||pending937(state)||pending940(state))swipe928=null;
 canvas.setPointerCapture(e.pointerId);
 if(p.x<739&&(cue868(state)||catch862(state))){begin887(e,p,state);return}
 if(p.x>=739&&p.x<849&&(wait887(state)||Tide.target866(state)||Tide.ready826(state)||Tide.link842(state))){counter887(state);return}
 // At the end of the claw tell the tap itself is the dodge. No second cast on release.
 if(p.x<739&&dodge840(state)&&state.run822.shell.due-state.t<=3){use(1,0,0);return}
 if(p.x<739&&state.lane846&&!state.snare&&!state.cd[0]&&Tide.danger846(state)&&state.teams[1].line846.live-state.t<=7){use(1,0,0);return}
 if(p.x<739&&dodge836(state)){use(1,0,0);return}
 var falling=Tide.threat827(state);
 if(p.x<739&&falling&&falling[2]<=Tide.window863(state)&&!state.cd[0]){use(1,0,0);return}
 if(p.x<739&&state.trip&&!state.trip.k&&state.trip.crab&&state.trip.crab.due>state.t&&state.trip.crab.due-state.t<=11&&!state.cd[0]){
  use(1,0,0);return
 }
 cast={id:e.pointerId,k:p.x<739?1:p.x<849?2:3,x:p.x,y:p.y,dx:0,dy:0};
 if(cast.k===1&&state.duel){cast.tell937=state.duel.attack;cast.at966=state.t}return
 }
 var picked=target837(state,p);
 if(picked&&p.x>335){order(4,picked.id,0);return}
 if(!drag){canvas.setPointerCapture(e.pointerId);drag={x:p.x,y:p.y,dx:0,dy:0,id:e.pointerId,picked837:picked?picked.id:null}}
};
canvas.onpointermove=function(e){if(seek931(e,1)||touch897(e,1))return;if(aim887(e))return;if(screenId==="opening885"){scrub885(e);return}if(haul884){slide884(e);return}if(fire88&&e.pointerId===fire88.id){fireMove88(e);return}if(tap&&tap.id===e.pointerId){commandMove(e);return}
 var a=cast&&cast.id===e.pointerId?cast:drag;
 if(!a||a.id!==e.pointerId||quit)return;
 var p=loc(e),v=Tide.d(p,a),r=Math.min(1,36/(v||1));
 if(a===cast&&a.k===2&&s.aim901&&s.role===2)r=Math.min(36/88,36/(v||1));
 a.dx=(p.x-a.x)*r;a.dy=(p.y-a.y)*r;if(a===drag&&v>60){a.x=p.x-a.dx*60/36;a.y=p.y-a.dy*60/36}
 if(a===cast){if(a.k===1)a.over=over904(a,p);if(e.getCoalescedEvents)e.getCoalescedEvents().forEach(function(m){if(Tide.d(loc(m),a)>=22)a.aimed=true});if(v>=22)a.aimed=true;a.cancel=a.aimed&&v<14;if(a.cancel)a.dx=a.dy=0}
 if(a===drag){if(v>=6)a.moved=true;steer(false)}
};
function unlock918(){
 if(!sound)return;
 try{
  if(!audio||audio.state==='closed')audio=new(window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended'||audio.state==='interrupted'){
   var resume=audio.resume();if(resume&&resume.catch)resume.catch(function(){})
  }
  prime814();warm918(audio)
 }catch(ignore){}
}
function lift(e){if(e.type==='pointerup'&&sound&&(!audio||audio.state!=='running'||!bank814))unlock918();if(seek931(e,2)||touch897(e,2))return;if(end887(e))return;if(opening885&&opening885.pointer===e.pointerId){if(e.type==='pointerup')scrub885(e);opening885.pointer=null;return}if(haul884){drop884(e);return}
 if(fire88&&fire88.id===e.pointerId){
  if(e.type==='pointerup'&&!quit&&!fire88.used){fireMove88(e);if(!fire88.cancel&&!waitContact968(ghost||s))use(20,fire88.dx,fire88.dy)}
  fire88=null;return
 }if(tap&&tap.id===e.pointerId){commandEnd(e);return}
 if(cast&&cast.id===e.pointerId){
 if(e.type==='pointerup'){if(Number.isFinite(e.clientX)&&Number.isFinite(e.clientY))canvas.onpointermove(e);if(!cast.cancel&&!release904(ghost||s,cast)){if(cast.k===1&&!cast.aimed&&Tide.wind843(s)&&Math.hypot(cast.dx,cast.dy)<14)use(1,0,0);else if(cast.k===2&&!cast.aimed&&(Tide.link842(s)||Tide.ready826(s)||Tide.grip864(s)||s.trip&&s.trip.crab&&s.trip.crab.ready856>s.t||s.deck827&&(s.deck827.until>s.t||s.deck827.pending863>s.t))&&Math.hypot(cast.dx,cast.dy)<14)use(2,0,0);else if(cast.k===1&&!cast.aimed&&Math.hypot(cast.dx,cast.dy)<7&&stick942(ghost||s)){var axis942=stick942(ghost||s);use(1,axis942[0],axis942[1])}else use(cast.k,cast.dx,cast.dy)}}cast=null
 }
 if(drag&&drag.id===e.pointerId){
  if(e.type==='pointerup'&&cast&&cast.k===1){
   cast.axis942=stick942(ghost||s);cast.up942=performance.now()
  }
  var pick=drag.picked837,moved=drag.moved;drag=null;steer(true);if(!moved&&pick!=null&&!s.duel&&!quit&&e.type==='pointerup')order(4,pick,0)}
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=lift;
window.addEventListener('keydown',function(e){if(key891(e))return;if(choosing810()||screenId!=='play'||side||e.repeat)return;var k=e.key.toLowerCase();if(k==='f'&&s.direct){use(20,0,0);return}keys[k]=1;if(k==='q'&&wait887(ghost||s)){counter887(ghost||s);return}if(k===' '||k==='q'||k==='e')use(k===' '?1:k==='q'?2:3);else steer(true)});
window.addEventListener('keyup',function(e){delete keys[e.key.toLowerCase()];steer(true)});
var pause829=null,portrait829=window.matchMedia?window.matchMedia('(orientation: portrait)'):null;
function unavailable829(){return !!(document.hidden||portrait829&&portrait829.matches)}
function release829(){follow962=null;swipe928=null;if(motion824)motion824.open888=null;slide887=queued887=null;
 var active=!!drag||Object.keys(keys).length||lastDir&&lastDir!=='0,0'||s&&s.hero&&(s.hero.dx||s.hero.dy);
 commandEnd();drag=cast=fire88=null;keys={};aim=-1;
 if(screenId==='play'&&!side&&!quit&&!viewing&&active&&(!online||lastDir!=='0,0')){
  lastDir='0,0';lastMove=-999;order(0,0,0)
 }
}
function hold829(){
 if(screenId!=='play'||viewing)return;
 release829();
 if(online||quit||!s||s.over)return;
 pause829=s;quit=true;clock=0;buttons=[];
 if(!unavailable829())draw()
}
function check829(){
 if(log852)visible852();
 if(unavailable829()){hold829();return}
 if(pause829&&screenId==='play'){stamp=performance.now();draw()}
}
function resume829(){
 if(unavailable829()||pause829!==s||online||screenId!=='play')return;
 pause829=null;quit=false;buttons=[];clock=0;stamp=performance.now();lastMove=-999;draw()
}
function paused829(b){
 buttons=[];
 box(0,0,960,480,'#041928b8');
 cabin811(266,113,428,254);
 anchor811(314,160,.84,brass811);anchor811(646,160,.84,brass811);
 text('전투 일시 정지',480,158,30,milk);
 text((b.trip?(side?'수성의 탑':'통곡의 탑')+'  '+b.trip.f+'층':'연습 대전')+'   ·   '+Tide.jobs[(side?4+b.cap:b.role)][0],480,205,20,gold);
 text('계속을 누르면 이 장면부터 이어집니다',480,239,17,milk);
 btn(329,274,302,62,'계속  ›',resume829,gold,25)
}
window.addEventListener('blur',release829);
window.addEventListener('pagehide',hold829);
window.addEventListener('pageshow',check829);
if(document.addEventListener)document.addEventListener('visibilitychange',check829);
if(portrait829){
 if(portrait829.addEventListener)portrait829.addEventListener('change',check829);
 else if(portrait829.addListener)portrait829.addListener(check829)
}
field.onkeydown=function(e){if(e.key==='Enter'&&/^[a-z0-9]{3,8}$/i.test(field.value.trim()))lobby('join')};
function hash879(){
 if(screenId!=='home'||online||duel879||trial878)return;
 var hash=location.hash||'',m=/^#fleet1=(\d{8}|9\d{29})(?:\.r1\.([A-Za-z0-9_-]{9,12009}))?$/.exec(hash.slice(0,12064));
 if(m&&decode879(m[1])){open879(m[1],'home');if(duel879&&m[2])duel879.raw=m[2]}
}
window.addEventListener('hashchange',hash879);
hash879();
requestAnimationFrame(frame);



// Kenney Impact Sounds CC0 https://kenney.nl/assets/impact-sounds
var bank814,loading814=false;
function prime814(){
 if(!audio||!sound||loading814||bank814||!audio.decodeAudioData)return;
 loading814=true;
 try{
 var raw=atob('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//////mIh4QJmJCBhwYGBhiIaYaFhgWYYFGFBAkCGCgpgoGl2XcLwf////////OkxP9KhDpcAZ3YAP/////////////////////+3jS2J2m33G1LHIcRH9nbjq4dyKRfLB/3LfugcDgdPkdjodDoZCoQAwmETrMlqI2zACABswBAArdoRAEJr+HkQZYkUbmBYgYAQBjmA7AJYkAjGxKl75uViaqSAL4KAQRIBch04g9XDwfc6Mqdc5O9tS+zuoPP6bZloJxaFFmRdDKarbTX2H1hn//zSxR8NA0YowASbzPWKrMEYFxyGtthwfH///MLkSQxgR3jEBHLMLEIExbgETGrI+pfksRvb////MCgCEwCQYTEaGpMIMLowOQSTAaFoMNwLX//71Nc////8wNwAzDeFnMD8D4wGALTB5GAMH4EcSCrMOQZUwcwzO/v//OkxOhqM4qKX5/wApll3///////MF0DwwaQ5jBiCVMGIFUwkhDzBpCUMGsGowqxBjBaCnMJgH8wlg6zBJB2x1ruO+a/u9////////mByCAYLIPRgPAomCcB6YJQRJgWgmGCKCQYMoRhgRApmCwC6YOgT5gXgyGDWDUYPIURgaA3mDgDjz//e+f///Nf///////////mB4CWYB4GRgcgaGBuCIYAwEZgTAUmBUBiYAIDRgPgOGAyA0FACzAMALMAQAVPYvEoNALuuzWjTKoKwwAAJzAYgI0wLgC3MDIAJjBWwyQwzo07MU1IUDWhkWkyU8gOMZzFgjK1ybgzVcwOMcWR2zMwAyAwMcAsFAAIwEsBYMAcAIQgApMAEACiIA7M//OkxFI5E3oIA9+AAAPgCcwAoAVMAkAGy9JcEgwdMG3BZEJSC+QNrCLhkUcQgMIWE7FkiBFsnS7OlwvHzp46XTrGxk5skiyLMtE+bLWcdjrZsdRvzi9a+qs47fuib0H7Mtc5nEk9GdTdTZigo9Ms05kY7InjSZmSmoJsy2ao2dTKZ00Z82Wm1k9SLLomzdE2b3fsX1A2lUiYSCLqjRP66iGAIABZgDIAwYBQAYmAbgJRgTwC+YLqEoGJalERgwZo6aM4R5mSPjURh14NqYqAC8mMXjixjwg0yZB8KSn/F8avM5m4YGKBcYNEoADgKGTu2blq71lLTe26znD0ZssVgc0KdszvwJqrGMTRtjYsUxUowWHi44aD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Vamryr///////8SRJlFEGARwZRIBARzAoMMEDsyYRTCxLFkCZNQgBFxk0aDgxAoGAgpppqlwtXZTKcvuXL+Eppf//////////M7GsxYaxJWmZ1cYDHBl8qGCxWYTFgVFZlQzmDh6ZAB5iMsFgAGHxMLB4Gggu+YSDIiAIcAUjrOv1qmpsdb1WtDbcvQCGibMUebPLx867qHnjeodOMYhtwpsGMqBMYiQ2Jj1D5mG+EsCQWTB+B3MFYCsRAJG//OkxDI+q2yhQ954AAYgfGCGB4YGIDxgHgCFwUfYYXcxJ3pdTRp7Wtf//mta/+39rWtb1rvNa1r/8Wta3rWsJ9uCwstFMh0RPHUzXe6hK7T59dhVr2Ri1CfRt5gvXtv//BYVbGzXD6NKnUNjNqdULLRTGkaTK3K5mjbs+YmFWxW5DlE/L6QlyP0nJcVDEYjmOqK3HMaRclUiRJQ1K0T0ekyYjEzSp1XRpU6aKhXQcQKpUCTCHLZKRcVADCAzHiPoXI4mtDVk/idOj+Op2wqGIfxOnFTIdUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//OkxAAAkAQAANAAAD5nUxBTUUzLjEwMFVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//OkxAAAAAAAAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//OkxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//OkxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//OkxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//OkxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//OkxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//OkxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//OkxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//OkxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//OkxAAAAANIAUAAAExBTUUzLjEwMFVVVVVVVVVVVVVVJJZJJI/8Zo1w4jeSs/4cihhgJnPIh/yufONUI5snORMuLA8zewOcp8DAAe81KQ4B2AdkkgGyDAAuFwPLWL5fc3QgceWgBSAA1OlQM8kUKA7/vgoGgMQDgDGgOBERwIB0DIId/tQbgZ+HgGAxuBjcHgAgwDKR+AzoLAMRBD/+m7JuBgklgZdE4GcyGACAADggBj0sgaDSoGdxSBt8l//qQZN3UzLuBmpVAZ+EQG1EEAwPRmgNNkkDChQAyEDgNADQEgUBjIMAHKv//1M3s38DGAuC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qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//OkxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//OkxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//OkxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq'),a=new Uint8Array(raw.length);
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
function pick821(pair,f){
 var i=(f[8]===3)!==!!side?1:0;
 function priority(h){return (h[10]?128:0)+(h[9]===11||h[9]===7||h[9]===6||h[8]!==3&&s.hero.special817===h[1]&&h[9]===s.role+1?48:0)+(h[8]===2||h[8]===3?32:0)+weight(h)*8+Math.min(7,h[6]/24)}
 if(!pair[i]||priority(f)>priority(pair[i]))pair[i]=f
}
function twin849(b,f){
 return b.duel&&b.role===1&&f[8]!==3&&b.far817===f[1]+18&&f[12]===b.hero.id&&f[9]===2
}
// Distinguish a cut, a string release, ice breaking, a punch, an incoming
// hit and a shield catch even on mono speakers. Cache once per context.
function cue918(f){
 if(f[9]===11)return 5;
 if(s.fleet866&&!side&&!f[10]){
  if(f[8]!==3&&f[9]===7)return 8;
  if(f[8]===3&&!f[9]&&!f[7]&&Math.hypot(f[4]-f[2],f[5]-f[3])>=145)return 9
 }
 if((f[8]===3)!==!!side)return 4;
 if(side)return 6;
 return s.role
}
function warm918(ctx){
 if(!ctx||!window.requestIdleCallback||warm918.ctx===ctx)return;
 warm918.ctx=ctx;var i=0;
 function next(){
  if(ctx!==audio||ctx.state==='closed')return;
  if(sound)layer918(i,0,1,0,false);
  if(++i<10)window.requestIdleCallback(next)
 }
 window.requestIdleCallback(next)
}
function layer918(kind,x,rate,level,strong){
 if(!audio.createBuffer||!audio.createBufferSource||!audio.createStereoPanner||!Number.isFinite(audio.sampleRate))return;
 var hz=audio.sampleRate;
 if(layer918.ctx!==audio){layer918.ctx=audio;layer918.clips=[]}
 var buf=layer918.clips[kind];
 if(!buf){
  var dur=[.225,.255,.32,.178,.243,.34,.21,.28,.31,.19][kind],n=Math.ceil(hz*dur);
  buf=audio.createBuffer(1,n,hz);
  var data=buf.getChannelData(0),seed=173+kind*137,slow=0,fast=0,tau=2*Math.PI,peak=.001;
  for(var j=0;j<n;j++){
   var t=j/hz,p=t/dur;
   seed=(seed*16807)%2147483647;
   var noise=seed/1073741824-1;
   fast+=(noise-fast)*.62;slow+=(fast-slow)*.14;
   var hiss=fast-slow,body=slow*3;
   var low=Math.sin(tau*(104*t+1.45*(1-Math.exp(-t*86))));
   var y=0;
   if(kind===0){
    var swish=Math.exp(-Math.pow((t-.032)/.026,2));
    y=hiss*swish*1.8+body*Math.exp(-t*31)*.56;
    y+=(Math.sin(tau*(1770*t-1050*t*t))+.53*Math.sin(tau*2913*t))*.34*Math.exp(-t*18)
   }else if(kind===1){
    var pluck=tau*(386*t+.82*(1-Math.exp(-t*65)));
    y=(Math.sin(pluck)+.53*Math.sin(pluck*2.014)+.24*Math.sin(pluck*4.036))*.58*Math.exp(-t*26);
    y+=hiss*(1.7*Math.exp(-t*128)+.66*Math.exp(-Math.pow((t-.053)/.041,2)))
   }else if(kind===2){
    for(var k=0;k<4;k++){
     var d=t-[0,.018,.051,.085][k];
     if(d>=0)y+=Math.min(1,d*2000)*Math.exp(-d*24)*(.57*Math.sin(tau*d*[1903,2867,2337,3581][k])+hiss*1.4*Math.exp(-d*68))
    }
   }else if(kind===3){
    y=low*Math.exp(-t*29)+body*1.4*Math.exp(-t*49)+hiss*1.2*Math.exp(-t*110);
    if(t>.025)y+=body*.67*Math.exp(-(t-.025)*55)
   }else if(kind===4){
    y=(low*.72+Math.sin(tau*(221*t-165*t*t))*.31+body*.58)*Math.exp(-t*18);
    y+=hiss*1.6*Math.exp(-t*65)
   }else if(kind===5){
    y=body*.9*Math.exp(-t*49)+(.46*Math.sin(tau*684*t)+.33*Math.sin(tau*1127*t)+.21*Math.sin(tau*2471*t))*Math.exp(-t*13)
   }else if(kind===8){
    var reply=t-.048;
    y=(body+.48*Math.sin(tau*910*t)+.29*Math.sin(tau*2131*t))*Math.exp(-t*39);
    if(reply>0)y+=Math.min(1,reply*460)*Math.exp(-reply*19)*(.8*Math.sin(tau*(253*reply-360*reply*reply))+.36*Math.sin(tau*1365*reply)+body*.65)
   }else if(kind===9){
    y=(hiss*1.6+.45*Math.sin(tau*(1410*t-3700*t*t)))*Math.exp(-t*56)+(low*.55+body*.8)*Math.exp(-t*24)
   }else if(kind===7){
    var lag=t-.067;
    y=.56*body*Math.exp(-t*47)+.42*Math.sin(tau*542*t)*Math.exp(-t*36);
    if(lag>0)y+=Math.min(1,lag*600)*Math.exp(-lag*19)*(.44*Math.sin(tau*813*lag)+.14*Math.sin(tau*1637*lag))
   }else y=(body+low*.7)*Math.exp(-t*28)+hiss*Math.exp(-t*67);
   data[j]=y*Math.min(1,t*1500,(dur-t)*80);peak=Math.max(peak,Math.abs(data[j]))
  }
  for(j=0;j<n;j++)data[j]/=peak;
  layer918.clips[kind]=buf
 }
 if(!level)return;
 var src=audio.createBufferSource(),g=audio.createGain();
 src.buffer=buf;src.playbackRate.value=rate*(strong?.88:1);
 g.gain.value=level*[.24,.19,.19,.29,.17,.21,.17,.12,.225,.16][kind]*(strong?1.13:1);
 src.connect(g);stereo817(g,audio.destination,x*.6);src.start(audio.currentTime)
}
// A short aftersound identifies the ability even when a light hit just played.
function answer918(role,x,rate,level){
 var clip=layer918.ctx===audio&&layer918.clips[role];
 if(!clip)return;
 var src=audio.createBufferSource(),g=audio.createGain();
 src.buffer=clip;src.playbackRate.value=rate*[1.38,1.54,1.26,.74][role];
 g.gain.value=level*[.13,.105,.13,.18][role];
 src.connect(g);stereo817(g,audio.destination,role===0?-x*.72:x*.65);
 src.start(audio.currentTime+[.074,.036,.089,.052][role])
}

function mix821(pair){
 if(!bank814||!sound||!audio||audio.state!=='running')return;
 if(mix821.game!==match||mix821.ctx!==audio||mix821.owner!==s){
  mix821.owner=s;mix821.accent=[-1,-1];mix821.fatal=[-1,-1];mix821.id=[-1,-1];mix821.game=match;mix821.ctx=audio;mix821.next=[0,0];mix821.last=[-1,-1]
 }
 var now=audio.currentTime;
 pair.forEach(function(f,i){
  if(!f)return;
  var kill=!!f[10],major=f[8]===2||f[8]===3,heavy=weight(f)===3;
  var skill=f[8]!==3&&s.hero.special817===f[1]&&f[9]===s.role+1;
  var answer=!!(s.fleet866&&!side&&f[8]!==3&&f[9]===7&&f[6]>0&&s.hit866===f[1]+45);
  var accent=answer||skill||heavy||f[9]===11;
  if(f[0]<=mix821.id[i])return;
  mix821.id[i]=f[0];
  if(kill){
   if(!major&&now-mix821.fatal[i]<.105)return;
   mix821.fatal[i]=now
  }else if(now<mix821.next[i]&&(!accent||now-mix821.accent[i]<.085))return;
  if(accent)mix821.accent[i]=now;
  var overlap=now-mix821.last[i]<.058;
  mix821.last[i]=now;mix821.next[i]=now+(kill?.17:major?.095:.14);
  var rate=.94+.034*(f[0]%5),gain=(major?.76:.49)*(pair[1-i]?.8:1)*(overlap?.45:1);
  var x=side?(f[4]-480)/510:(f[4]-s.hero.x)/370;
  var kind=cue918(f),strong=heavy||skill||kill||!!f[7];
  if(i&&!side&&Number.isFinite(f[2]))x=(f[2]-s.hero.x)/300;
  var level=(pair[1-i]?.76:1)*(overlap?.67:1);
  if(!kill||!i)layer918(kill?7:kind,x,rate,level,strong);
  if(answer&&!kill){
   // The counter strike shares its onset. A second, quieter layer carries the class timbre.
   if(layer918.ctx!==audio||!layer918.clips[s.role])layer918(s.role,x,rate,0,false);
   answer918(s.role,x,rate,level*.92)
  }else if(skill&&!kill&&f[9]!==11)answer918(s.role,x,rate,level);
  sample814.pan=i?x*.42:x;
  gain*=i?.79:strong?.96:.84;
  if(f[9]===11){sample814(4,.67*gain,.72*rate,0,.25);sample814(2,.38*gain,.92*rate,.014,.2)}else if(i){
   sample814(4,.55*gain,.81*rate,0,.39);
   if(!major||heavy||kill)sample814(8,.44*gain,.68*rate,.022,.41);
   else sample814(3,.45*gain,.57,.034,.29);
   if(major&&(heavy||kill))sample814(3,.29*gain,.66,.055,.45)
  }else{
   var texture=side?(f[9]===5||f[9]===8?3:6):[2,6,5,8][s.role];
   sample814(heavy?1:f[0]%2?9:0,.45*gain,rate,0,.34);
   sample814(texture,.36*gain,heavy?.8:twin849(s,f)?rate*1.18:rate,.012,.41);
   if(heavy&&texture!==3)sample814(3,.23*gain,.8,.034,.48)
  }
  sample814.pan=0;
  if(kill){
   crack831(i,major,x,rate);
   sample814(11,.26,i?.69:.94,.045,.48);
   if(!i)sample814(7,.28,1.46,.132,.48)
  }
 })
}

// Short brittle fracture, followed by lighter pieces rattling on the deck.
function crack831(incoming,big,x,rate){
 if(!audio.createBuffer||!audio.createBufferSource)return;
 if(crack831.ctx!==audio){
  var hz=audio.sampleRate,buf=audio.createBuffer(1,Math.ceil(hz*.29),hz);
  var v=buf.getChannelData(0),seed=12489;
  function noise(){seed=(seed*16807)%2147483647;return seed/1073741824-1}
  ;[0,.005,.014,.032,.061,.105,.147,.182,.214].forEach(function(start,k){
   var a=1/(1+k*.46),freq=730+(k*587)%2200,prev=0,at=Math.floor(hz*start);
   for(var j=0;j<hz*.06&&at+j<v.length;j++){
    var t=j/hz,z=noise(),p=t*6.283185*freq;
    v[at+j]+=a*((z-prev)*.36*Math.exp(-t*340)+(.42*Math.sin(p)+.21*Math.sin(1.68*p))*Math.exp(-t*105));
    prev=z
   }
  });
  crack831.ctx=audio;crack831.buf=buf
 }
 var src=audio.createBufferSource(),gain=audio.createGain();
 src.buffer=crack831.buf;src.playbackRate.value=rate*(incoming?.68:big?.84:1);
 gain.gain.value=big?.34:.28;
 src.connect(gain);stereo817(gain,audio.destination,incoming?0:x*.65);src.start(audio.currentTime+.026)
}
function gear831(b){
 var a=b.supply830;
 if(gear831.owner!==b){gear831.owner=b;gear831.open=false;gear831.seen=0;gear831.next=0}
 var play=audio&&audio.state==='running'&&sound&&bank814;
 if(a&&a.pick&&!gear831.open){
  gear831.open=true;
  if(play&&b.t-a.at<6){
   sample814(10,.31,.9,0,.21);
   sample814(a.pick===1?7:2,.3,a.pick===1?1.52:.75,.058,.38)
  }
 }
 var h=b.absorb831;
 if(!h||h[0]<=gear831.seen)return;
 gear831.seen=h[0];
 if(!play||b.t-h[0]>5||b.ward&&audio.currentTime<gear831.next)return;
 gear831.next=audio.currentTime+.11;
 sample814(2,.32,b.ward?1.31:.87,0,.27);
 if(!b.ward)sample814(11,.24,.8,.043,.38)
}
function salvage909(b){
 var z=b.duel&&b.duel.loot909;if(!z||!z.t||b.over)return;
 var h=b.hero,x=h.x-28,y=h.y+15;
 if(!z.at){
  var rise=calm?1:Math.min(1,(b.t-z.t+1)/7);
  g.save();g.translate(z.x,z.y);g.scale(.52+.48*rise,.52+.48*rise);g.translate(-z.x,-z.y);
  oval(z.x,z.y,32,32,'#07465799',ink,3);
  ring(z.x,z.y,29,1-(b.t-z.t)/150,aqua);
  prize855(z.x,z.y,2,.94);g.restore()
 }else if(!z.spent){
  var k=calm?1:Math.min(1,(b.t-z.at)/9);
  prize855(z.x+(x-z.x)*k,z.y+(y-z.y)*k-(calm?0:Math.sin(k*Math.PI)*34),2,1-.43*k)
 }else if(!calm&&b.t-z.spent<10){
  var r=(b.t-z.spent)/10;
  oval(h.x,h.y-9,27+17*r,30+17*r,null,'#8dffea',5*(1-r))
 }
}
function prize855(x,y,k,r){
 var col=k===1?'#ffc348':'#50e6dd';
 g.save();g.translate(x,y);g.scale(r,r);
 oval(0,4,22,21,'#75431d',ink,2.5);
 oval(0,0,22,21,col,ink,2.5);
 oval(0,0,18,17,k===1?'#733419':'#0a485d','#fff5cd',1.4);
 if(k===1){
  g.rotate(.63);poly([-4,6,-4,-10,1,-16,5,-10,4,6],'#fff5c3',ink,1.3);
  poly([1,-14,4,-10,3,6,0,6],'#e09341');
  rim(-2,6,4,9,'#bb5623',ink,1);rim(-10,5,20,4,'#ffc748',ink,1.2);oval(0,14,3,3,'#ffd054',ink,1)
 }else{
  poly([-12,-9,0,-13,12,-9,11,3,6,10,0,14,-7,10,-11,3],'#ddfff2',ink,1.5);
  poly([0,-10,9,-7,8,2,5,7,0,11],'#1db6bd');oval(0,-1,3,3,'#fce791',ink,1)
 }
 g.restore()
}
function cross855(b){
 var z=b.duel.cross855,h=b.hero,repel=b.duel.repel855;
 if(repel&&!calm&&b.t-repel.t<10){
  var f=(b.t-repel.t)/10;
  g.save();g.globalAlpha=1-f;
  at(b.chief.x,b.chief.y-10,1,Math.atan2(repel.dy,repel.dx),function(){
   for(var j=-1;j<2;j++)poly([-22,12*j,-60-f*33,20*j],null,'#ffe37a',3)
  });g.restore()
 }
 if(!z||b.drill834||b.over)return;
 if(z.pick){
  if(z.pick===1&&!z.hit)prize855(h.x+34,h.y-32,1,.54);
  if(z.pick===2&&b.ward>0)oval(h.x,h.y-12,33,40,'#30dae51a','#59f5e0',2);
  if(z.back&&b.t-z.back<10&&!calm){
   var t855=(b.t-z.back)/10;
   g.save();g.globalAlpha=1-t855;poly([h.x,h.y-12,b.chief.x,b.chief.y-25],null,'#10445c',6);poly([h.x,h.y-12,b.chief.x,b.chief.y-25],null,'#80fcf2',3);g.restore()
  }
  if(z.hit&&b.t-z.hit<9&&!calm){
   var c=b.chief,k=(b.t-z.hit)/9;
   g.save();g.globalAlpha=1-k;poly([c.x-41,c.y+24,c.x+22+k*25,c.y-57,c.x+18,c.y-34],'#fff3bc','#ffa132',3);g.restore()
  }
  return
 }
 if(b.t>z.end)return;
 z.spots.forEach(function(v,i){
  var col=i?'#55efdb':'#ffca59',x=v.x,y=v.y;
  if(Tide.d(v,h)<58&&b.t-z.t>8){oval(x,y+5,34,11,null,col,3);return}
  g.save();g.globalAlpha=Math.min(1,(z.end-b.t+2)/10);
  oval(x,y+5,36,13,'#08263399',ink,3);oval(x,y+5,34,11,null,col,2);
  prize855(x,y-10+(calm?0:2*Math.sin((b.t-z.t)/7)),i+1,.87);
  var ty=y+27;
  if(ty*viewScale+viewY>345)ty=y-45;
  var plus=z.carry975;
  if(plus){
   oval(x,y-10,24,24,null,ink,5);oval(x,y-10,24,24,null,col,2);
   poly([x-11,y-40,x-6,y-35,x,y-43,x+6,y-35,x+11,y-40,x+8,y-30,x-8,y-30],gold,ink,2)
  }
  tag(x-49,ty-13,98,26,ink);text(i?'방어 '+(z.ward975||180):'추가타 '+(z.blade975||150),x,ty,16,col);
  g.restore()
 })
}

function catch862(b){
 var q=b.duel&&b.duel.disc862;
 return q&&!q.end&&!q.back&&!q.catchAt&&!b.cd[0]&&!b.lunge&&!b.over&&q.due>b.t&&q.due-b.t<=14&&Tide.d(q,b.hero)<=q.r
}
function disc862(b,floor){
 var q=b.duel&&b.duel.disc862;
 if(!q||q.cancel||b.over)return;
 var t=b.t,left=q.due-t,back=q.back,hot=catch862(b),col=back||q.catchAt?'#53ffdb':hot?'#ffc344':'#ff664c';
 if(q.end){
  if(floor)return;
  if(t-q.end<9&&!calm){
   var p=back?b.chief:q,k=(t-q.end)/9;
   g.save();g.globalAlpha=1-k;oval(p.x,p.y,25+65*k,13+31*k,null,col,5);g.restore()
  }
  return
 }
 var a=back?{x:q.x-39,y:q.y}:{x:q.ox-27,y:q.oy-5},z=back?b.chief:q;
 if(floor&&!back&&!q.catchAt){
  warn(q.x,q.y,q.r,(q.span-left)/q.span,false,simple870(b));
  oval(q.x,q.y,q.r,q.r,null,col,hot?5:2);
  ring(q.x,q.y,q.r-7,(q.span-left)/q.span,hot?'#fff4be':ink)
 }
 if(floor)return;
 var f=back?(t-back)/24:Math.max(0,1-left/18);
 var x=a.x+(z.x-a.x)*f,y=a.y+(z.y-a.y)*f,cy=y-17-42*Math.sin(f*Math.PI);
 
 if(!back&&q.catchAt){
  var pull=Math.min(1,(t-q.catchAt+1)/Math.min(4,q.due-q.catchAt));
  x+=(b.hero.x-39-x)*pull;cy+=(b.hero.y-20-cy)*pull
 }
 oval(x,y+9,16,5,'#29180c50');
 at(x,cy,1,calm?0:t*(back?.64:-.42),function(){
  oval(0,0,18,18,ink,ink,2);oval(0,0,16,16,'#24496a',col,3);
  for(var i=0;i<4;i++){g.rotate(Math.PI/2);poly([-3,-13,3,-13,0,-5],col)}
  oval(0,0,5,5,'#fff0b7',ink,1.5)
 })
}
function mark814(b){
 var u=Tide.nearest(b),h=b.hero;
 if(!u.hp)return;
 var inRange=Tide.d(h,u)<=Tide.jobs[b.role][5];
 var aim872=offset870(u,b);if(aim872){g.save();g.translate(aim872[0],aim872[1])}
 oval(u.x,u.y+15,31,11,'#ff5e302c',ink,4);
 oval(u.x,u.y+15,31,11,null,inRange?'#ffbc38':milk,2.4);if(aim872)g.restore()
}
var markers823=[];
function hits814(b){
 markers823=[];
 var h=b.hero,c=b.chief,target=Tide.nearest(b);
 b.teams.concat(c,h).forEach(function(u){
 if(!u.hp||u===c&&b.duel&&b.shield814)return;
 var me=u===h,boss=u===c,x=u.x,y=u.y-(boss&&painted('captains')?(b.duel?78:66):me||boss?55:42);
 if(boss&&Math.abs(x-h.x)<64&&Math.abs(u.y-h.y)<26)y-=10;
 if(boss&&Math.abs(x-h.x)<64&&Math.abs(y-h.y)<49)x+=x<h.x?-66:66;
 if(boss&&b.duel&&b.duel.elite&&x*viewScale+viewX>572&&y*viewScale+viewY<143)y=u.y+39;
 if(y*viewScale+viewY<89){y=u.y+33;if(boss&&Math.abs(x-h.x)<65&&Math.abs(y-h.y+55)<45){x+=x<h.x?-57:57;y=u.y+12}}
 if((b.duel||b.deck827||b.trip&&b.trip.crab)&&(me||boss)){var label=name823(b,u,markers823);x=label[0];y=label[1]}
 var w=me||boss?54:37;
 if(!simple870(b)||!me&&!boss&&(u!==target||b.shield814&&u===b.teams[0])){
  var height979=simple870(b)?6:5;
  box(x-w/2,y,w,height979,ink,ink,2);
  if(simple870(b))box(x-w/2,y,w*(u.hp+chip916(b,u))/u.max,height979,milk);
  box(x-w/2,y,w*u.hp/u.max,height979,me?'#39ffcf':'#ff7464')
 }
 if(boss){
 if((b.duel||b.deck827||b.trip.crab)&&Math.abs(x-u.x)>40&&Math.abs(y-u.y+31)<23){var tip848=x<u.x?1:-1;poly([x+tip848*29,y-5,x+tip848*38,y+1,x+tip848*29,y+7],'#ffbf29',ink,1.5)}
 poly([x-11,y-17,x-5,y-12,x,y-20,x+5,y-12,x+11,y-17,x+8,y-5,x-8,y-5],'#ffbf29',ink,1.5)
 }else if(me&&simple870(b)){
 poly([x-8,y-13,x+8,y-13,x,y-3],'#50f5cf',ink,2)
 }else if(!simple870(b)&&(me||target===u)){
 tag(x-15,y-19,30,16,ink);text(me?'나':'표적',x,y-11,12,me?aqua:gold)
 }
 });
 b.fx.forEach(function(f,i){
  var prev=b.fx[i-1];if(prev&&twin849(b,f)&&prev[8]===f[8]&&prev[1]===f[1]&&prev[12]===f[12])return;
  var v=b.duel&&b.duel.return826;
  var ice=b.run822&&b.run822.shot844;if(ice&&!ice.bow&&ice.damage&&f[8]===2&&Math.abs(ice.due-f[1])<=4)return;
  if(v&&f[8]===2&&Math.abs(v.t-f[1])<=4&&b.t-v.t<9)return;
  if(!b.duel)sparks(f,(b.t-f[1])/15,f[4],f[5])
 });if(b.duel)feet816(b);if(!b.over){var sh=b.shatter817,hp=b.hero;
 if(!calm&&sh&&b.t-sh.t<12){var radius=18+(b.t-sh.t)*3;for(var ii=0;ii<8;ii++){var ang=ii*Math.PI/4;poly([sh.x+radius*Math.cos(ang),sh.y+radius*Math.sin(ang),sh.x+(radius+12)*Math.cos(ang),sh.y+(radius+12)*Math.sin(ang)],null,'#a5fcff',4)}}
 }
}
function sight849(b,u){
 var a=Tide.bow849(b,u),ok=!a.band,held=b.direct&&fire88&&!fire88.cancel;
 var blocked=u.inv||b.duel.leap,off=held&&!Tide.reticle88(b,Math.round(fire88.dx),Math.round(fire88.dy)).target;
 var hazard=b.duel.attack||b.duel.throwing||b.run822&&b.run822.shell;
 if(a.band>0&&bow967(b))return;
 var label=blocked?'공격 대기':a.band>0?'기본 화살 거리 밖':off?'조준 빗나감':ok?'기본 화살 강화':hazard?'일반 화살':'물러서면 강화';
 if(u===b.chief&&!blocked&&!hazard&&!b.run822&&!b.duel.elite&&!b.drill834){
  if(b.duel.repel855&&b.t-b.duel.repel855.t<18)label='밀어내기 성공';
  else if(a.distance<150&&!b.cd[1])label='관통 사격으로 밀기'
 }
 var col=ok&&!blocked&&!off?'#ffd054':milk;
 var px=22,py=67;
 if(u.x*viewScale+viewX<205&&u.y*viewScale+viewY<204)return;
 tag(px,py,163,48,ink);
 text(label,px+81,py+15,17,col);
 var x=px+17,y=py+33;
 function tick(l){return x+Math.min(128,Math.max(0,(l-a.lo+105)*128/(a.hi-a.lo+170)))}
 box(x,y,128,5,'#577889');box(tick(a.lo),y-1,tick(a.hi)-tick(a.lo),7,'#ffc331');
 var p=tick(a.distance);
 poly([p-5,y-5,p+5,y-5,p,y+3],milk,ink,1.5);
 if(ok&&!off&&!blocked&&b.far817>b.t)box(tick(a.lo),y+7,tick(a.hi)-tick(a.lo),2,'#fff4bf')
}
function hud814(b){
 var h=b.hero,c=b.chief,u=Tide.nearest(b),dist=Tide.d(h,u),reach=Tide.jobs[b.role][5],boss=u===c,
 name=boss?'선장':Tide.army[u.kind][0],recent=b.events814.slice().reverse(),alive=recent.filter(function(f){return b.t-f[1]<26});
 var focus=b.shield814?'방패수부터 처치하세요':b.breach&&b.t-b.breach<66?'방패 파괴!  선장을 공격하세요':b.trip.crab?'갑각왕 격파':'왕관을 쓴 선장을 격파하세요';
 var tip=dist>reach?'왼쪽을 끌어 '+name+'에게 접근':b.direct?'공격 버튼을 길게 누르세요':name+' 자동 공격 중';
 if(b.open814>b.t)tip='선장 무방비  ·  지금 공격하면 피해 2배';
 if(b.miss>b.t)tip='사거리 밖입니다  ·  더 가까이!';
 if(!(b.open814>b.t)&&b.grew&&b.t-b.grew<58)tip=['공격력 +16%',b.duel?'회피 대기시간 단축':'주변 적에게도 추가 피해','필살기 즉시 충전'][b.path.length-1]+(b.run822?'':'  ·  체력 회복');
 if(b.teams.concat(c).some(function(v){return v.hp&&v.wind&&Math.hypot(v.ax-h.x,v.ay-h.y)<v.rad})||b.blasts.some(function(a){return Math.hypot(h.x-a[0],h.y-a[1])<a[3]}))tip='위험!  빗금 밖으로 회피';
 if(b.duel&&b.duel.elite&&!b.over)sealHud818(b);
 if(b.deck827){
  var deckHint=tip827(b);if(deckHint){focus=deckHint[0];if(b.deck827.pending863>b.t||b.deck827.anchor||tip.indexOf("위험")!==0||Tide.threat827(b)||b.deck827.until>b.t)tip=deckHint[1]}
 }
 if(b.supply830&&!deckHint&&tip.indexOf('위험')!==0){
  var p830=b.supply830;
  if(!p830.pick&&b.t<65&&h.x<390)tip='상자 하나로 이동하거나 직진하세요';
  if(p830.pick&&b.t-p830.at<39)tip=p830.pick===1&&b.power===100?'충전 완료!  적에게 다가가 필살기':p830.pick===2?'보호막 장착  ·  피해 160 흡수':tip;
  if(p830.block&&b.t-p830.block[0]<23)tip='보호막이 피해 '+p830.block[1]+' 흡수'
 }
 if(b.trip.crab&&!b.trip.k){
  var claw856=b.trip.crab,edge856=Math.abs(claw856.vertical?h.x-claw856.x:h.y-claw856.y);
  if(Tide.grip864(b)){
   focus='집게 포착';tip=claw856.tap864?'반격 예약 완료':'금색 집게 반격을 누르세요'
  }else if(claw856.due){
   focus=edge856>63?'안전 지대':parryNow(b)?'반격 기회':'집게를 피하세요';
   tip=edge856>63?'이 위치를 지키세요':parryNow(b)?'금색 받아치기를 누르세요':b.cd[0]?claw856.vertical?'좌우로 이동하세요':'위아래로 이동하세요':claw856.vertical?'좌우로 이동하거나 금빛에 회피':'위아래로 이동하거나 금빛에 회피'
  }else if(claw856.ready856>b.t){focus='집게 반격   '+((claw856.ready856-b.t)/30).toFixed(1)+'초';tip='금색 기술 버튼을 누르세요'}
  else if(claw856.shot856){focus='집게 반격';tip='이어서 기술로 공격하세요'
  }else if(claw856.impact856&&b.t-claw856.impact856.t<17){focus='집게 반격  ·  '+claw856.impact856.n;tip='갑각왕을 집중 공격하세요'
  }else if(claw856.open>b.t){focus='껍질 파괴';tip='갑각왕을 공격하세요'}
 }
 if(b.duel){deck816(b);var hint815=advice815(b);if(hint815){tip=hint815[1];focus=hint815[0]}}
 if(b.duel&&!b.over&&!b.drill834){
  var v839=b.duel.fin839,age839=v839?b.t-v839.t:99;
  if(!b.duel.flag850&&v839&&age839<32&&!b.duel.attack&&!Tide.ready826(b)&&!b.duel.leap){
   focus=titles839[b.role]+'  ·  '+v839.damage+' 피해';
   tip=[b.cd[0]?'회피 사용 완료':'회피 즉시 충전',v839.bonus?'장거리 강화 적중':'거리를 벌리면 더 강해집니다',age839<18?'빙산 안에 적을 묶어 두세요':v839.echo?'추가 폭발 적중':'추가 폭발 빗나감','보호막 '+(b.shell839||0)][b.role]
  }
  if(b.role===3&&b.until839>b.t&&b.shell839>0){tag(851,331,101,31,ink);text('철갑 '+b.shell839,901,347,16,colors839[3])}
  else if(b.power===100&&!b.duel.leap){
   var spec=Tide.fin839(b);
   if(showFin966(b,spec)&&!(beyond967(b)&&hint956(b))){
   tag(850,331,103,31,ink);text(beyond967(b)?'더 가까이':b.role===1?hawk967(spec):spec.far?'사거리 밖':spec.bonus?'장거리 강화':b.role===3&&b.run822&&b.open814>b.t?'철갑 강화':'발동 가능',901,347,16,spec.far?'#ff9880':colors839[b.role])
   }
  }
 }
 if(b.duel&&!b.drill834&&b.duel.cross855&&b.duel.cross855.hit&&b.t-b.duel.cross855.hit<21&&!b.duel.attack&&!b.over){focus="승선검 추가타";tip="선장에게 "+b.duel.cross855.dealt+" 피해"}
 if(b.duel&&!b.drill834&&b.duel.cross855&&b.duel.cross855.back&&b.t-b.duel.cross855.back<26&&!b.duel.attack&&!b.over){focus='방패 반사';tip='흡수 '+b.duel.cross855.saved+'  ·  반사 피해 '+b.duel.cross855.reflected}
 if(b.drill834&&b.duel.attack&&b.duel.attack.due-b.t>7)focus='연습  ·  '+moves834[b.duel.attack.kind];
 var cue840=advice840(b);if(cue840){focus=cue840[0];tip=cue840[1]}
 var disc=b.duel&&b.duel.disc862;
 if(disc&&!b.over&&!disc.cancel&&!b.duel.attack){
  if(!disc.end){
   focus=disc.back?'방패 반격!':disc.catchAt?'방패 포착!':'방패 투척';
   tip=disc.back?'선장에게 접근하세요':disc.catchAt?'선장에게 되돌려 보냅니다':catch862(b)?'지금 금색 받아치기를 누르세요':Tide.d(disc,h)>disc.r?'안전  ·  방패수를 공격하세요':b.cd[0]?'위험!  원 밖으로 이동하세요':'원 밖으로 이동 또는 금색에 회피'
  }else if(b.t-disc.end<32){
   focus=disc.damage?'방패 반격  ·  선장 −'+disc.damage:disc.lost?'방패 피격  −'+disc.lost:'방패 회피 성공';
   tip=b.shield814?'방패수를 마무리하세요':'선장에게 접근하세요'
  }
 }
 if(b.practice910){
  var d=drill834,q=b.duel.disc862;
  text(q.catchAt?'선장에게 되돌리기':q.end?'방패 피격':d.tap!=null?'조금 빨랐어요':catch862(b)?'지금 누르세요':'금색이 되면 회피 누르기',355,420,22,catch862(b)?gold:milk);
  timing910(d,182,443,346,false)
 }else if(b.drill834&&drill834&&drill834.lesson873){
  text(drill834.prepare873?'금색 회피에서 반격까지 밀기':label877(b),390,433,22,gold)
 }else if(b.drill834||b.trip.crab||b.deck827||b.duel&&b.duel.elite){
  text(focus,b.duel?317:364,418,b.duel?20:22,milk);text(tip,b.duel?317:364,451,b.duel?16:19,tip.indexOf('위험')===0?'#ff9273':gold)
 }else if(hint956(b)){
  // The action prompt is anchored above the two controls.
 }else if(opener920(b)){
  guide920(b,opener920(b))
 }else if(shield919(b)){
  guide919(b,shield919(b))
 }else{
  text(simple870(b)?label877(b):prompt866(b)||(b.shield814?'방패수 격파':b.run822?'도망치는 선장 추격':'선장 격파'),b.duel?317:364,434,21,gold)
 }
 var tx=u.x*viewScale+viewX,ty=u.y*viewScale+viewY;
 if(!b.over&&!(boss&&simple870(b)&&!b.shield814&&(tx<0||tx>960))&&(tx<46||tx>914||ty<72||ty>373)){
 var left=tx<46,px=left?76:tx>914?884:tx,py=Math.max(105,Math.min(300,ty));
 tag(px-60,py-19,120,38,ink);text(name,px,py,20,gold);at(px,py,1,Math.atan2(ty-py,tx-px),function(){poly([63,-9,78,0,63,9],'#ffcf50',ink,2)})
 }
 var rows=[0,0],used={};
 alive.forEach(function(f){
 var taken=f[8]===3?1:0,age=(b.t-f[1])/26;
 var key=f[8]+(f[14]?'-loot':f[13]?'-ult':'');
 if(used[key]||rows[taken]>=(simple870(b)?1:2))return;
 used[key]=true;
 var x=Math.min(850,Math.max(104,viewX+viewScale*f[4]+(f[4]<f[2]?-1:1)*(taken?128:102))),y=Math.min(305,Math.max(98,viewY+viewScale*f[5]-48-rows[taken]++*44))-(calm?0:23*age);
 if(b.duel&&b.duel.elite&&x>565&&y<134){x=Math.max(110,viewX+viewScale*f[4]-128);y=Math.max(97,y)}
 if((b.duel||b.deck827||b.trip&&b.trip.crab)&&!b.shield814&&(taken||f[8]===2)){var loc=number823(b,f,age,markers823);x=loc[0];y=loc[1]}
 if(b.duel&&f[10]&&f[8]!==2&&!taken){
  var ox974=viewX+viewScale*f[4],oy974=viewY+viewScale*f[5],dir974=f[4]<f[2]?-1:1;
  var pos974=label823(b,[[ox974,oy974+82],[ox974,oy974-121],[ox974+dir974*164,oy974+32],[ox974-dir974*122,oy974-92]],71,25,markers823);
  x=pos974[0];y=pos974[1]
 }
 var col=taken?'#ff7365':f[13]?colors839[b.role]:'#ffd44f',scale=calm?1:1+.12*Math.max(0,1-age*4);
 g.save();g.globalAlpha=Math.min(1,4*(1-age));g.translate(x,y);g.scale(scale,scale);
 var amount=f[6];
 if(b.hunt814)alive.forEach(function(q){if(!f[14]&&!q[14]&&!!f[13]===!!q[13]&&f[8]===q[8]&&f[0]>q[0]&&f[1]-q[1]<=4)amount+=q[6]});
 var rip842=b.duel&&b.duel.return826;
 var counter842=rip842&&f[8]===2&&!f[13]&&!f[10]&&f[1]>=rip842.t&&f[1]-rip842.t<=4;
 var windHit=b.run822&&b.run822.shot844;
 if(windHit&&windHit.damage&&f[8]===2&&!f[13]&&!f[10]&&f[1]>=windHit.due&&f[1]-windHit.due<=4)col='#79eaff';else windHit=null;
 if(counter842)col='#60ffdf';
 if(f[14]&&(!taken||f[14]!==62))col=f[14]===1?'#ffc042':'#74fff0';var value=(taken?(simple870(b)?'−':'피격 −'):f[10]?'격파  ':f[13]?'◆':'')+amount;
 g.font=(taken?29:f[10]?25:f[13]?31:f[7]?35:30)+'px Ink,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=6;g.strokeStyle=ink;g.strokeText(value,0,0);g.fillStyle=col;g.fillText(value,0,0);
 if(!simple870(b)&&(f[14]||counter842||windHit)){
  var words842=f[14]?(f[14]===1?'승선검':f[14]===62?taken?'방패 투척':'방패 반격':f[14]===3?'집게 반격':'반사'):windHit?(amount>windHit.damage?'연속 피해':windHit.bow?'질풍':'빙하'):amount>rip842.damage?'연속 피해':'반격';
  g.font='16px Ink,sans-serif';g.lineWidth=4;var yy842=y<112?27:-27;g.strokeText(words842,0,yy842);g.fillText(words842,0,yy842)
 }
 g.restore()
 });
 var sh=b.shatter817,msg=b.leech817>b.t&&b.heal817?'+'+b.heal817:b.far817>b.t?'원거리 명중':b.parry817>b.t?'회피 충전':sh&&b.t-sh.t<18?'쇄빙':'';
 var bowHUD849=b.role===1&&b.duel&&!b.over&&!b.drill834;
 if(bowHUD849&&!b.shield814&&!opener920(b)&&!Tide.ready826(b)&&!Tide.link842(b))sight849(b,u);
 else if(msg&&!b.over&&!simple870(b)){tag(20,66,136,34,ink);text(msg,88,83,18,aqua)}
 var kill=recent.find(function(f){return f[10]&&f[8]!==3&&b.t-f[1]<44});
 if(!simple870(b)&&!bowHUD849&&!msg&&kill&&kill[8]!==2){tag(18,68,177,38,ink);text(kill[11]+' 처치  ×'+b.kills,106,87,20,gold)}
}

// The coastline shares a single static wave path. Its transform follows the camera.
var waves907=null;
function shore815(b){
 var w=1314,h=686;
 box(-400,-250,2150,1250,'#115b6b');
 if(!waves907){
  var shape='';
  for(var i=0;i<16;i++)for(var j=0;j<8;j++){
   var wx=i*140-350+j%2*47,wy=j*145-185;
   shape+='M'+(wx-12)+' '+wy+'l7 2 5 -3 6 3 9 -2'
  }
  waves907=new Path2D(shape)
 }
 g.strokeStyle='#287887';g.lineWidth=2;g.stroke(waves907);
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
 if(a.kind===0){
  warn(a.x,a.y,95,p,false,simple870(b));
  if((b.duel.flag850&&b.duel.plates&&a.due-t<=7)||opener920(b)==='지금 회피')oval(a.x,a.y,95,95,null,'#ffcd38',4)
 }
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
  if((b.duel.flag850&&b.duel.plates||opener920(b)==='선장에게 붙기')&&Tide.d(b.hero,a)>82){
   at(a.x,a.y,1,Math.atan2(b.hero.y-a.y,b.hero.x-a.x),function(){
    for(var j=0;j<2;j++){
     var k=101+j*21;
     poly([k+12,-10,k,0,k+12,10],null,ink,8);poly([k+12,-10,k,0,k+12,10],null,'#55ffe1',4)
    }
   })
  }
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
function advice815(b){if(b.over)return b.over===1?['선장 처치','항로를 확보했습니다']:['패배','다시 도전하세요'];
 var m=b.duel,a=m.attack,h=b.hero,c=b.chief;
 if(b.shield814)return null;
 if(b.run822&&b.run822.shell&&Tide.d(h,b.run822.shell)<96&&(!a||a.due>b.run822.shell.due))return ['적 함선 포격','십자선 밖으로 이동하세요'];
 if(Tide.link842(b))return a.tap842?['반격 준비','방어에 성공하면 즉시 반격합니다']:['반격 기회','금색 반격을 누르세요'];
 if(m.flag850&&m.plates&&m.last&&m.crack!==m.last.t&&!a&&b.t-m.last.t<46){
  var early850=m.last.early850||0;
  return [names850[m.last.kind]+' 재시도',m.last.kind===0?early850>0?(early850/30).toFixed(2)+'초 빨랐어요  ·  금색에 회피':'원 안에서 금색에 회피하세요':m.last.kind===1?'돌진 전에 금색 차단을 누르세요':'청록색 중심으로 이동하세요']
 }
 if(m.flag850&&m.plates&&a&&!a.kind){
  if(m.rolled!=null&&m.rolled>=a.t)return a.due-m.rolled<=7?['정밀 회피 성공','반격을 준비하세요']:['회피가 빨랐어요','다음 공격은 금색에 회피하세요'];
  if(!Tide.danger816(a,h))return ['정밀 회피',a.due-b.t<12?'안전  ·  다음 원 안에서 회피':'원 안에서 금색에 회피하세요'];
  return ['정밀 회피',a.due-b.t<=7?'지금 회피!':'금색으로 바뀔 때 회피하세요']
 }
 if(m.plates&&a&&a.kind===Tide.goal850(m)){if(a.kind===0)return ['내려찍기  ·  정밀 회피',Tide.danger816(a,h)?a.due-b.t<=7?'지금 회피!':'발밑이 금색일 때 회피':'다음 내려찍기 때 원 안에서 회피'];if(a.kind===1)return ['돌진  ·  폭약통 차단',m.throwing?'차단 준비 완료':Tide.keg816(b)?'금색 차단 버튼을 누르세요':'옆으로 회피하세요'];if(a.outer)return ['고리  ·  바깥 탈출',Tide.d(c,h)>=200?'여기서 기다리세요':'선장 반대쪽으로 회피하세요'];return ['고리  ·  중심 점령',Tide.d(c,h)<=82?'이 안에서 공격하세요':'선장에게 바짝 붙으세요']}
 var q855=m.cross855;if(q855&&!a&&!b.drill834){if(!q855.pick&&b.t<=q855.end)return ['전리품 하나를 고르세요','이동해서 획득  ·  추가타 또는 반사'];if(q855.pick&&b.t-q855.at<44&&!q855.hit)return q855.pick===1?['승선검 장착','다음 기본 공격에 추가 피해 '+(q855.blade975||150)]:['선체 방패 장착','첫 방어 시 흡수량의 65% 반사']}
 if(m.leap)return ['선장이 이동합니다','착지 지점을 따라가세요'];
 if(a){
  if(a.kind===1)return m.throwing?['폭약통 배치','돌진 경로에서 벗어나세요']:['선장 돌진',Tide.keg816(b)?'옆으로 피하거나 폭약통으로 차단':'화살표를 가로질러 피하세요'];
  if(a.kind===2)return ['고리 공격',Tide.d(c,h)<=82?a.outside826?'안쪽 유지  ·  반격 준비':'안전  ·  계속 공격하세요':Tide.d(c,h)>=200?'안전  ·  안쪽에 들어가면 반격':'청록색 안쪽으로 파고드세요'];
  return Tide.danger816(a,h)?['내려찍기',b.cd[0]?'붉은 원 밖으로 피하세요':a.due-b.t<=7?'지금 회피!':'금색에 회피하면 반격 가능']:['내려찍기',m.attacks===0&&m.route===0?'반격 도전은 원 안에서 회피':'안전합니다  ·  공격하세요']
 }
 if(Tide.ready826(b))return [m.last.perfect?'정밀 회피 성공':m.last.trap?'돌진 차단 성공':'고리 돌파 성공','금색 반격 버튼을 탭하세요'];
 if(m.return826&&b.t-m.return826.t<25&&m.return826.damage)return [names826[b.role]+(m.first826&&m.attacks===1?'  ·  첫 반격 성공':'  ·  반격 성공'),[b.cd[0]?'추격하세요':'회피 재사용 가능',b.power>=100?'필살기 준비 완료':'필살기 충전 +'+m.return826.gain,'빙결 지대 생성',b.follow>b.t?'마무리 버튼으로 추가타':m.return826.heal?'체력 +'+m.return826.heal:'마무리 성공'][b.role]];
 if(b.open814>b.t)return [m.last.trap?'돌진 차단 성공':m.last.perfect?'정밀 회피  ·  피해 2.5배':'빈틈  ·  피해 2배',b.cd[1]?'지금 집중 공격하세요':['돌진 베기  ·  선장에게 돌진','관통 사격  ·  다시 사용 가능','얼음 폭풍  ·  선장에게 설치','흡수 강타  ·  두 번 눌러 마무리'][b.role]];
 if(b.breach&&b.t-b.breach<60)return null;
 if(m.last&&m.last.hit&&b.t-m.last.t<31)return ['선장에게 피격',['원 밖으로 피하세요','진행 방향 옆으로 회피','안쪽은 안전합니다'][m.last.kind]];
 if(b.power>=100&&!b.drill834){
  var a=Tide.fin839(b);
  return [titles839[b.role]+' 준비',a.far?'선장에게 더 가까이':a.bonus?'장거리 강화  ·  지금 발사하세요':b.run822&&b.role===3?'선장이 무방비일 때 보호막 강화':tips839[b.role]]
 }
 return null
}
function pose815(b,u){if(b.over)return;
 if(calm)return;
 var a=b.duel.attack,k=0,r=0;
 if(u===b.chief&&b.duel.leap)g.translate(0,-48*Math.sin(Math.PI*(b.t-b.duel.leap.t)/17));
 if(u===b.chief&&a&&!painted('captains')){k=Math.min(1,(b.t-a.t)/(a.due-a.t))*.15;r=a.kind===1?(b.t>=a.due?.3:-.17)*(a.x>u.x?1:-1):0}
 else if(u===b.chief&&b.open814>b.t&&!painted("captains")){k=.15;r=-.18}
 else if(u.sw){k=-.08*Math.sin(Math.PI*Math.min(1,u.sw/8));r=(u.x>b.hero.x?-1:1)*.12*(u.sw-3)/4}
 if(k||r){g.translate(u.x,u.y+13);g.rotate(r);g.scale(1+k*.45,1-k);g.translate(-u.x,-u.y-13)}
}
function sound815(b){
 var m=b.duel,a=m.attack;
 var loot=m.loot909;
 if(loot&&loot.at&&b.t-loot.at<6&&sound815.loot!==loot){
  sound815.loot=loot;sample814(2,.32,1.21,0,.23);sample814(7,.21,1.48,.07,.3)
 }
 var prize=m.cross855;if(!b.drill834&&prize&&prize.pick&&b.t-prize.at<6&&sound815.pick855!==prize){sound815.pick855=prize;sample814(prize.pick===1?2:7,.32,1.21,0,.31);sample814(7,.18,1.48,.08,.32)}
 if(sound815.state!==b){sound815.state=b;sound815.cue=0;sound815.hit=0}
 if(m.push842&&sound815.back842!==m.push842){
  sound815.back842=m.push842;sample814(6,.28,.64,.035,.42)
 }
 if(m.fin839&&m.fin839!==sound815.fin839){
  var fin=m.fin839;sound815.fin839=fin;
  if(b.t-fin.t<6){sample814([6,2,7,3][fin.r],.32,[.76,1.23,1.15,.66][fin.r],0,.44);sample814([3,6,5,11][fin.r],.23,1.16,.08,.31)}
 }
 if(m.return826&&m.return826!==sound815.return826){
  sound815.return826=m.return826;
  if(b.t-m.return826.t<6){sample814([2,6,5,8][b.role],.34,1.19,0,.32);sample814(3,.3,.76,.052,.41)}
 }
 if(m.burst&&sound815.burst!==m.burst){sound815.burst=m.burst;sample814(3,.37,.65,0,.4)}
 if(a&&m.flag850&&m.plates&&!a.kind&&a.due-b.t<=11&&a.due-b.t>7&&sound815.gold850!==a){
  sound815.gold850=a;sample814(7,.24,1.34,0,.22)
 }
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

function hawk967(spec){
 return spec.u.inv?'공격 대기':spec.far?'거리 밖':spec.bonus?'매의 눈 강화':'발동 가능'
}
function showFin966(b,spec){
 if(!b.trip||b.trip.f!==1||!simple870(b)||spec.far||spec.bonus||b.run822)return true;
 var r=b.duel&&b.duel.return826;
 return !(hint956(b)||r&&r.damage&&b.t>=r.t&&b.t-r.t<36)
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
 }else if(!simple870(b)){
  rim(x-49,y-18,98,36,'#0a2639','#396074',2);text('폭약통  × '+n,x,y,17,'#cee7df')
 }
}
function feet816(b){if(b.over)return;
 var h=b.hero,m=b.duel,a=m.attack;
 if(a&&b.t<a.due){
  var left=a.due-b.t,hot=left<=7&&!b.cd[0],r=35;
  var safe=!Tide.danger816(a,h);if(m.plates&&a.kind===2&&Tide.goal850(m)===2&&!a.outer)safe=Tide.d(b.chief,h)<=82;
  var hue=safe?'#39ffcf':hot?'#ffe057':'#ff6e5f';
  var pos=1-left/(a.due-a.t);
  g.save();g.translate(h.x,h.y+28);g.scale(1,.72);
  g.beginPath();g.arc(0,-22,r,.19*Math.PI,.81*Math.PI);g.lineWidth=7;g.strokeStyle=ink;g.stroke();
  g.beginPath();g.arc(0,-22,r,.19*Math.PI,(.19+.62*pos)*Math.PI);g.lineWidth=4;g.strokeStyle=hue;g.stroke();
  g.restore();
  if(!simple870(b)&&hot&&!safe&&!m.throwing&&!(m.flag850&&m.plates&&a.kind===2)){
   tag(h.x-25,h.y+42,50,18,ink);text('회피!',h.x,h.y+51,14,hue)
  }
 }else if(!simple870(b)&&b.open814>b.t&&m.last){
  var c=b.chief,k=(b.open814-b.t)/(b.open814-m.last.t);
  var card=label823(b,[[c.x*viewScale+viewX,c.y*viewScale+viewY+44*viewScale],[c.x*viewScale+viewX,c.y*viewScale+viewY-116*viewScale],[c.x*viewScale+viewX+(c.x<h.x?-108:108)*viewScale,c.y*viewScale+viewY+12]],37*viewScale,13*viewScale,markers823);var x=(card[0]-viewX)/viewScale,y=(card[1]-viewY)/viewScale;
  if(y*viewScale+viewY<68)return;
  tag(x-36,y-10,72,22,ink);text(Tide.ready826(b)?'반격!':m.last.perfect?'피해 ×2.5':'피해 ×2',x,y,13,'#ffe264');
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
function netActive836(b){
 return !!(b.tactics&&(b.snare||b.slipped>b.t||b.caught>b.t||b.escape836>b.t||side&&tap&&tap.k===23))
}
function netHud836(b){
 var line=b.snare,txt='',tone=aqua,remain=line&&line.live-b.t;
 if(line){
  var a=b.teams[line.i],c=b.teams[line.j],threat=Tide.segment816(b.hero,a.x,a.y,c.x,c.y)<24;
  var secs=(Math.max(0,remain>0?remain:line.end-b.t)/30).toFixed(1);
  tone=remain>0?'#ffcd55':side?aqua:'#ff8874';
  txt=remain>0?'발동까지 '+secs+'초':'포위선 '+secs+'초';
  txt+='   ·   '+(side?(threat?'적을 선 위에 유지하세요':'선원을 움직여 적을 가두세요'):threat?(b.cd[0]?'선 밖으로 이동하세요':dodge836(b)?'지금 회피!':'선 밖으로 이동하세요'):b.cd[0]?'선을 피하세요':'회피로 통과하면 기술 충전')
  if(!side&&!b.offer&&b.aim836&&threat&&!dodge836(b)){
   var weak=weak837(b);
   if(remain>0&&weak&&Tide.d(weak,b.hero)<=Tide.jobs[b.role][5])txt='발동까지 '+secs+'초   ·   선 이탈 또는 '+Tide.army[weak.kind][0]+' 처치'
  }
 }else if(b.slipped>b.t)txt=side?'돌파 허용   ·   영웅 기술 충전':'돌파 성공   ·   기술 준비'+(b.gain836?'   필살기 +'+b.gain836:'');
 else if(b.caught>b.t){txt=side?'포획 성공   ·   지금 집중 공격하세요':'포획당했습니다   ·   이동 둔화';tone=side?aqua:'#ff9077'}
 else if(b.escape836>b.t)txt=b.broken836?'선원 전사   ·   포위선 해제':side?'포위 종료   ·   적이 빠져나갔습니다':'포위 탈출 성공';
 else if(tap&&tap.k===23){
  var p=tap.pair;
  txt=b.tieCd>b.t?'포위선 재정비 중':b.energy<2?'지휘력 2 필요':p?Tide.army[p.i][0]+'  +  '+Tide.army[p.j][0]+'   ·   놓아서 연결':!Tide.pair836(b,b.hero)?(b.teams.filter(function(u){return u.hp}).length<2?'먼저 선원 두 명을 보내세요':'선원 간격을 68~410으로 맞추세요'):'연결할 두 선원 사이로 끌어 놓으세요'
 }
 var y=diag&&online?106:79,x=480,best=Infinity;
 [480,230,730].forEach(function(cx){
  var score=Math.abs(cx-480)/500;
  b.teams.concat(b.hero,b.chief).forEach(function(u){
   if(!u.hp)return;
   var uy=(side?u.y*.81+34:u.y)*viewScale+viewY;
   if(Math.abs(u.x*viewScale+viewX-cx)<229&&uy>=y-28&&uy<=y+76)score+=u===b.hero?4:1
  });
  if(score<best){x=cx;best=score}
 });
 tag(x-196,y-16,392,32,ink);text(txt,x,y,17,tone)
}
function stripe846(p,end,col,locked){
 g.save();g.lineCap='round';
 poly([p.x,p.y,end.x,end.y],null,col==='#26efca'?'#13bfa130':locked?'#ef392732':'#f9ad2d2e',76);
 if(!locked)g.setLineDash([9,7]);
 poly([p.x,p.y,end.x,end.y],null,ink,7);
 poly([p.x,p.y,end.x,end.y],null,col,3);g.setLineDash([]);
 var len=Tide.d(p,end);
 at(p.x,p.y,1,Math.atan2(end.y-p.y,end.x-p.x),function(){
  for(var i=45;i<len;i+=62)poly([i-8,-12,i+7,0,i-8,12,i,0],col,ink,2)
 });
 oval(end.x,end.y,10,10,ink,col,3);g.restore()
}
function line846(b){
 var u=b.teams[1],a=u.line846;
 if(u.hp&&a){
  var fixed=b.t>=a.lock,clr=side?'#26efca':fixed?'#ff6748':'#ffcc35';
  var wait=side&&b.receipt847&&waiting847&&!waiting847.state&&waiting847.runner===a.id&&screenId==='play'&&online&&!host;
  var actual=wait&&s.teams[1].line846;
  if(wait){
   if(actual&&actual.id===a.id)stripe846(s.teams[1],actual,'#26efca',true);
   var dest=waiting847.target,tx=dest.x,ty=dest.y;
   g.save();g.setLineDash([10,6]);poly([u.x,u.y,tx,ty],null,ink,8);poly([u.x,u.y,tx,ty],null,'#ffce29',4);g.restore();
   poly([tx,ty-11,tx+11,ty,tx,ty+11,tx-11,ty],'#ffce29',ink,3)
  }else stripe846(u,a,clr,fixed);
  if(side&&b.receipt847&&b.t<a.lock){
   var left=Math.max(0,Math.min(1,(a.lock-b.t)/26));
   box(u.x-29,u.y+28,58,6,ink);box(u.x-28,u.y+29,56*left,4,left<.33?'#ffce29':'#26efca')
  }
  if(b.t<a.live)ring(u.x,u.y,36,(a.live-b.t)/42,clr)
 }
 var p=b.result846;
 if(p&&b.t-p.t<10&&!calm)oval(p.x,p.y,16+3*(b.t-p.t),8+1.5*(b.t-p.t),null,p.n?'#ff633f':aqua,3)
}
function hint846(b){
 var u=b.teams[1],a=u.line846,p=b.result846,txt,c=milk;
 if(a&&u.hp){
  var can=b.t<a.lock,danger=Tide.danger846(b);
  c=side?aqua:danger?gold:milk;
  txt=side&&b.receipt847&&waiting847&&!waiting847.state&&screenId==='play'?'노란 점선  ·  변경 요청 중':side?(can?'돌격수 카드를 끌어 방향 수정':danger?'진로 고정  ·  영웅 포착':'진로 고정  ·  영웅 이탈'):
    danger?(b.cd[0]?'돌격선 밖으로 이동':a.live-b.t<=7?'지금 회피!':'돌격 예고  ·  옆으로 이동'):'돌격선 밖  ·  사거리 유지'
 }else if(p&&b.t-p.t<22)txt=p.n?(side?'돌격 적중  ·  집중 공격':'돌격 피격  ·  이동 둔화'):p.slip?(side?'영웅이 돌파했습니다':'회피 성공  ·  필살기 충전'):side?'돌격 빗나감':'돌격 회피 성공';
 if(!txt)return;
 var y=diag&&online?106:79,x=b.hero.x*viewScale+viewX<480?703:257;
 if(a&&u.hp&&a.y<158&&Math.abs(x-(a.x*viewScale+viewX))<166)x=960-x;
 tag(x-150,y-16,300,32,ink);text(txt,x,y,17,c)
}
function chain817(b){
 if(side&&tap&&tap.k===23&&!b.snare&&b.energy>=2&&b.tieCd<=b.t){
  g.save();
  for(var i=0;i<5;i++)for(var j=i+1;j<5;j++){
   if(!Tide.pair836(b,b.hero,i,j))continue;
   var u=b.teams[i],v=b.teams[j],sel=tap.pair&&tap.pair.i===i&&tap.pair.j===j;
   if(sel)continue;
   g.setLineDash([7,6]);poly([u.x,u.y,v.x,v.y],null,'#08374abf',3)
  }
  if(tap.pair){
   var l=b.teams[tap.pair.i],r=b.teams[tap.pair.j];
   g.setLineDash([]);poly([l.x,l.y,r.x,r.y],null,'#08bdb53a',48);poly([l.x,l.y,r.x,r.y],null,ink,8);poly([l.x,l.y,r.x,r.y],null,aqua,4);
   [l,r].forEach(function(q){oval(q.x,q.y+12,29,13,null,aqua,4)})
  }
  g.restore()
 }
 if(!b.snare)return;
 var a=b.teams[b.snare.i],c=b.teams[b.snare.j],hot=b.t>=b.snare.live,col=hot?'#ff4936':'#ffbf44';
 g.save();g.lineCap='round';poly([a.x,a.y,c.x,c.y],null,hot?'#dd362840':'#ffc95430',48);
 if(!hot)g.setLineDash([8,8]);
 poly([a.x,a.y,c.x,c.y],null,ink,8);poly([a.x,a.y,c.x,c.y],null,col,4);
 g.setLineDash([]);
 var prey=!side&&!b.offer&&weak837(b);
 if(prey){
  oval(prey.x,prey.y+13,33,15,null,ink,8);
  oval(prey.x,prey.y+13,33,15,null,b.lock===prey.id?'#57e2cc':'#ffca52',4)
 }
 g.restore()
}

function sealHud818(b){
 var m=b.duel,p=m.plates,flash=m.crack!=null&&b.t-m.crack<32;
 var x=733,y=83;
 if(m.flag850){
  tag(x-135,y-19,270,38,ink);
  for(var slot=0;slot<3;slot++){
   var pos=x+(slot-1)*84,done=slot<3-p,now=slot===3-p;
   if(now)box(pos-38,y-14,76,28,'#ffcd58');
   text(done?'✓ '+names850[m.order850[slot]]:names850[m.order850[slot]],pos,y,done?14:16,now?ink:done?'#3bf9d2':milk)
  }
  if(flash){tag(641,106,184,28,ink);text(p?'갑옷 파괴   '+(3-p)+' / 3':'갑옷 파괴  ·  총공격!',733,120,16,'#ffcd58')}
  return
 }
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

function dodge840(b){
 var v=b.run822&&b.run822.shell;
 return !!(v&&!b.cd[0]&&v.due>b.t&&v.due-b.t<=9&&Tide.d(v,b.hero)<96&&Math.hypot(b.hero.dx,b.hero.dy)<.01)
}
function guide840(b){
 var r=b.run822,v=r.shell,h=b.hero;
 if(!v||b.over)return;
 var left=v.due-b.t,inside=Tide.d(v,h)<96,hot=left<=9;
 var escape=inside&&!h.roll&&Tide.exit840(b);
 if(escape&&escape.clear){
  var dx=escape.px-h.x,dy=escape.py-h.y;
  at(h.x,h.y,1,Math.atan2(dy,dx),function(){
   var len=Math.min(93,Math.hypot(dx,dy)-13);
   if(len<50)return;
   poly([36,-5,len-17,-5,len-17,-14,len,0,len-17,14,len-17,5,36,5],'#56ffda',ink,3)
  })
 }
}
function advice840(b){
 var r=b.run822;if(!r||b.over)return null;
 var v=r.shell,h=b.hero,c=b.chief,a=b.duel.attack;
 var boss=a&&Tide.danger816(a,h)&&a.due-b.t<=8;
 if(!v){
  if(r.walk845&&b.t-r.half845<32&&!a&&!Tide.ready826(b))return ['폭풍 돛  ·  1 / 2','포격 원을 한 번 더 벗어나세요'];
  if(r.dashing843&&!boss)return ['폭풍 돛  ·  돌진 중','선장에게 접근합니다'];
  var shot=r.shot844;
  if(!boss&&Tide.wind843(b)&&(b.role===1||b.role===2)){
   var mark=Tide.storm844(b);
   return b.role===1?['질풍 화살  ·  '+(mark.far?'장거리 강화':'발사 준비'),mark.far?'돛을 눌러 추가 피해 +90':'거리를 벌리면 피해 +90']:['빙하 낙하',mark.lead?'지금 돛 탭  ·  돌진 예측 +75':b.frost&&Tide.d(c,b.frost)<=b.frost.r?'빙결 지대 안에 적중하면 +75':'선장이 멈췄을 때 돛을 누르세요']
  }
  if(shot&&!a&&!Tide.ready826(b)&&b.t-shot.due<21)return [shot.bow?'질풍 화살':'빙하 낙하',shot.miss?'빗나감  ·  선장의 이동을 살피세요':shot.damage?(shot.bow?shot.far?'장거리 강화 적중':'화살 적중':shot.lead?'돌진 예측 성공  ·  둔화':shot.shatter?'쇄빙 성공  ·  둔화':'선장 둔화'):shot.bow?'화살 비행 중':'착탄 지점에 선장을 묶으세요'];
  if(Tide.wind843(b)&&!a)return ['폭풍 돛  ·  돌진 기회','파란 돛 버튼으로 선장에게 돌진'];
   if(a)return null;
  if(r.ride843&&r.ride843.damage&&b.t-r.ride843.t<24&&!Tide.ready826(b))return ['폭풍 돛 적중','돌진 피해 '+r.ride843.damage];
   if(r.cut840&&b.t-r.cut840.t<24&&!boss&&!Tide.ready826(b))return ['포격 차단 성공','관통 사격 적중  ·  포격 취소'];
  if(r.blast&&r.blast.bait&&b.t-r.blast.t<25&&!boss&&!Tide.ready826(b))return ['포격 유인 성공','선장에게 '+r.blast.bait+' 피해'];
  return null
 }
 var left=v.due-b.t,inside=Tide.d(v,h)<96,marked=!c.inv&&Tide.d(v,c)<96;
 if(boss&&a.due<v.due)return null;
 if(!inside&&(a||Tide.ready826(b)))return null;
 if(r.sails843&&inside&&!b.cd[0]&&!h.roll&&!boss)return ['폭풍 돛  ·  포격 회피',left<=9?'지금 회피 후 돛 탭!':'금색에 회피하면 돛 충전'];
 var title=marked?'선장 포착  ·  유인 기회':'함선 포격';
 if(Tide.stop840(b)&&!b.cd[1]&&!Tide.ready826(b))return [title,r.sails843?'포격 차단 후 파란 돛 탭':b.cd[0]?'관통 사격으로 포격 차단':'포격 차단 또는 원 밖으로 회피'];
 if(!inside&&r.sails843&&!marked)return [title,r.walk845?'원 밖을 유지하면 돛 충전':'원 밖을 유지하면 돛 절반 충전'];
 if(!inside)return [title,marked?'선장 포착  ·  원 밖을 유지하세요':'원 밖입니다  ·  여기서 공격하세요'];
 if(h.roll)return [title,'포격 원 밖으로 이동 중'];
 var p=Tide.exit840(b);
 return [title,dodge840(b)?'지금 회피!':p&&p.clear?(b.cd[0]?'민트 화살표 쪽으로 이동':'화살표로 이동 · 금색에 회피'):'포격 원 밖으로 피하세요']
}
function paint844(b,p){
 var t=b.t,age=t-p.t,after=t-p.due;
 if(after>=12)return;
 var k=Math.min(1,age/(p.due-p.t)),x=p.tx,y=p.ty;
 if(screenId==='play'&&age<5&&paint844.launch!==p){
  paint844.launch=p;sample814(p.bow?6:7,.29,p.bow?1.55:.84,0,.35)
 }
 if(screenId==='play'&&p.damage&&after<5&&paint844.hit!==p){
  paint844.hit=p;sample814(p.bow?2:5,.34,p.bow?1.31:.88,0,.39)
 }
 g.save();g.globalAlpha=(calm?.58:1)*(after>0?1-after/12:1);
 if(p.bow){
  var dx=x-p.x,dy=y-p.y;
  at(p.x+dx*k,p.y+dy*k-12-(calm?0:Math.sin(k*Math.PI)*38),1,Math.atan2(dy-(calm?0:119*Math.cos(k*Math.PI)),dx),function(){
   for(var j=-1;j<=1;j++){
    var w=j*(1-k)*26;
    poly([-83,w*1.7-3,-13,w-6,9,w,-13,w+6,-83,w*1.7+3],j?'#68e7ff':'#ffd164',ink,1.6);
    poly([-55,w*1.4,-11,w-3,1,w,-11,w+3],milk)
   }
  })
 }else{
  if(!b.frost||Tide.d(b.frost,{x:x,y:y})>32){oval(x,y,112,112,'#55caff22',ink,4);oval(x,y,112,112,null,'#75eeff',2.5)}
  for(var i=0;i<6;i++)at(x,y,1,i*Math.PI/3,function(){
   var z=after>=0?38+after*5:108-k*21;
   poly([z-12,0,z,-6,z+16,0,z,6],'#8ceaff',ink,1.8)
  });
  var lateral=(x>b.hero.x?1:-1)*Math.min(87,Math.max(0,142-(y*viewScale+viewY-64)/viewScale));
  if(after<0)at(x+lateral*(calm?.8:1-k*k),y+10-(calm?34:49*(1-k)),.72+.25*k,-lateral*.009,function(){
   poly([0,0,-20,-42,0,-64,20,-42],'#4faff7',ink,3);
   poly([0,0,-8,-43,0,-64,9,-43],'#dcfbff')
  });
  if(after>=0&&p.damage)for(var j=0;j<5;j++)at(x,y+12,1,.16+j*.70,function(){
   var push=32+(calm?7:after*3);
   poly([push-8,0,push+11,-6,push+32,0,push+11,6],'#96efff',ink,1.6)
  })
 }
 g.restore()
}
function artillery822(b){
 var r=b.run822,t=b.t,v=r.shell;
 if(r.shot844)paint844(b,r.shot844);
 var sail=r.ride843;
 if(sail&&t>sail.t&&t-sail.t<14){
  var age=(t-sail.t)/14;
  if(screenId==='play'&&artillery822.ride!==sail){artillery822.ride=sail;sample814(6,.33,1.4,0,.38);sample814(2,.31,.82,.15,.4)}
  g.save();g.globalAlpha=(1-age)*(calm?.35:.91);
  at(sail.x,sail.y+12,1,Math.atan2(sail.ty-sail.y,sail.tx-sail.x),function(){
   var len=Math.hypot(sail.tx-sail.x,sail.ty-sail.y);
   for(var j=-1;j<=1;j+=2){
    var w=j*(25+age*22);
    poly([0,w,len*.6,w*.6,len,0,len*.52,w*.28],aqua,ink,2);
    poly([len*.12,w,len*.63,w*.51,len*.42,w*.78],milk)
   }
  });g.restore()
 }
 if(v){
  if(screenId==='play'&&artillery822.warn!==v){artillery822.warn=v;sample814(6,.22,.63,0,.36);sample814(6,.18,.87,.13,.36)}
  var k=(t-v.t)/39;
  shellZone823(v.x,v.y,k);
  if(Tide.d(b.chief,v)<96&&!b.chief.inv){
   oval(b.chief.x,b.chief.y+17,39,16,null,ink,6);
   oval(b.chief.x,b.chief.y+17,39,16,null,'#ffca46',3)
  }
  at(v.x,v.y,1,0,function(){
   for(var i=0;i<4;i++)at(0,0,1,i*Math.PI/2,function(){poly([0,-110,0,-80],null,ink,6);poly([0,-108,0,-82],null,'#ffb94f',3)});
   oval(0,0,9+12*k,6+9*k,'#29091d66');
   if(k>.55){
    var y=-360*(1-k);
    poly([23*(1-k),y-54,-8,y,8,y],'#ff963ba0');
    oval(0,y,12,12,'#294051',ink,3);oval(-4,y-4,4,3,'#aecbd8')
   }
  })
 }
 var cut=r.cut840;
 if(cut&&t-cut.t<14){
  var age=(t-cut.t)/14;
  if(screenId==='play'&&artillery822.cut!==cut){artillery822.cut=cut;sample814(7,.24,1.37,0,.3)}
  g.save();g.globalAlpha=1-age;
  for(var k=0;k<6;k++)at(cut.x,cut.y,1,k*Math.PI/3,function(){
   var radius=calm?50:30+56*age;
   poly([radius,-5,radius+17,0,radius,5],'#ffc74e',ink,2)
  });
  g.restore()
 }
 ;[r.blast,r.counter].forEach(function(q,i){
  if(!q||t-q.t>16)return;
  var p=(t-q.t)/17,hue=i?aqua:q.bait?'#55ffe0':'#ff8c44';
  if(screenId==='play'&&artillery822[i]!==q){artillery822[i]=q;sample814(i?2:3,.23,i?.75:.64,0,.39)}
  g.save();g.globalAlpha=1-p;
  oval(q.x,q.y,18+84*p,11+63*p,null,hue,6);
  for(var j=0;j<8;j++)at(q.x,q.y,1,j*.785,function(){
   poly([0,-15-54*p,5,-24-55*p,0,-60-50*p,-5,-24-55*p],hue,ink,2)
  });
  g.restore()
 })
}

function loadCaptains823(){
 if(typeof Image==='undefined'||paint.captains)return;
 var sheet=new Image();paint.captains=sheet;sheet.src='assets/captains-89.webp'
}
function pose823(b,u,a){
 var m=b.duel,t=b.t;
 if(b.deck827&&b.deck827.anchor&&u.hp&&!b.over&&!calm&&t-b.deck827.anchor.t<10)return 28+Math.min(6,Math.floor((t-b.deck827.anchor.t)*.75));
 if(!m||!u.hp||b.over)return a.pose;
 var attack=m.attack;
 if(m.leap)return t-m.leap.t<10?21:22;
 if(attack){
  var left=attack.due-t;
  if(attack.kind===1)return left>9?25:left>0?26:27;
  if(attack.kind===0)return left>14?11:left>6?12:left>2?13:14;
  return left>20?28:left>10?29:left>3?30:31
 }
 if(m.last){
  var ago=t-m.last.t;
  if(ago<5)return [15,27,31][m.last.kind];
  if(b.open814>t)return 32+Math.floor(ago/5)%3
 }
 return a.pose
}
function shellZone823(x,y,k){
 g.save();
 oval(x,y,96,96,'#ff7a1635','#562332',4);
 g.setLineDash([10,6]);oval(x,y,95,95,null,'#ffbb50',2.5);g.setLineDash([]);
 oval(x,y,90,90,null,'#85322488',4);
 ring(x,y,90,k,'#fff09e');
 for(var j=0;j<4;j++)at(x,y,1,j*Math.PI/2,function(){
  var d=82-57*k;poly([0,-d+6,-7,-d-4,7,-d-4],'#ffde6a','#73282b',2)
 });
 g.restore()
}

function occupied823(b,x,y,w,h,labels){
 var total=0;
 function test(px,py,pw,ph){
  var dx=Math.max(0,Math.min(x+w,px+pw)-Math.max(x-w,px-pw));
  var dy=Math.max(0,Math.min(y+h,py+ph)-Math.max(y-h,py-ph));
  total+=dx*dy
 }
 var s=viewScale;
 [b.hero,b.chief].forEach(function(u){
  var boss=u===b.chief,d=offset870(u,b);test(viewX+(u.x+(d?d[0]:0))*s,viewY+(u.y+(d?d[1]:0)-(boss?28:16))*s,(boss?43:31)*s,(boss?47:34)*s)
 });
 var loot=b.duel&&b.duel.loot909;
 if(loot&&loot.t&&!loot.at&&!b.over)test(viewX+loot.x*s,viewY+loot.y*s,36*s,36*s);
 if(b.deck827&&b.deck827.anchor){var pt=point828(b.deck827.anchor,b.t);test(viewX+pt.x*s,viewY+pt.y*s,23*s,23*s)}
 if(b.deck827||b.trip&&b.trip.crab)b.teams.forEach(function(u){if(u.hp)test(viewX+u.x*s,viewY+(u.y-19)*s,25*s,30*s)});
 var z855=b.duel&&b.duel.cross855;
 if(z855&&!z855.pick&&b.t<=z855.end)z855.spots.forEach(function(v){test(viewX+v.x*s,viewY+v.y*s,38*s,40*s)});
 if(b.trip&&b.trip.crab){
  test(480,77,150,21);
  b.teams.forEach(function(u){if(u.hp)test(viewX+u.x*s,viewY+(u.y-48)*s,23*s,16*s)})
 }
 if(b.duel&&b.duel.elite)test(733,83,138,23);
 labels.forEach(function(q){test(q[0],q[1],q[2],q[3])});
 return total
}
function label823(b,positions,w,h,labels){
 var best,score=Infinity;
 positions.forEach(function(v,i){
  var x=Math.max(w+10,Math.min(950-w,v[0])),y=Math.max(62+h,Math.min(363-h,v[1]));
  var loss=occupied823(b,x,y,w,h,labels)+i*16+Math.abs(x-v[0])+Math.abs(y-v[1]);
  if(loss<score){best=[x,y,w,h];score=loss}
 });
 labels.push(best);return best
}
function name823(b,u,labels){
 var shift872=offset870(u,b);
 var p=viewScale,boss=u===b.chief,x=(u.x+(shift872?shift872[0]:0))*p+viewX,y=(u.y+(shift872?shift872[1]:0))*p+viewY;
 var sign=x<(boss?b.hero:b.chief).x*p+viewX?-1:1;
 var top=y-(boss?90:66)*p,lower=y+(boss?46:58)*p,near=(boss?80:69)*p;
 var spots=[[x,top],[x,lower],[x+sign*near,y-38*p],[x-sign*near,y-38*p]];
 if(boss&&(b.duel||b.deck827||b.trip.crab))spots=[[x,top],[x+sign*near,y-38*p],[x-sign*near,y-38*p],[x,lower]];
 if(b.deck827&&boss){
  spots.splice(1,0,[x+sign*46*p,top+10*p],[x-sign*46*p,top+10*p])
 }
 var q=label823(b,spots,30*p,15*p,labels);
 return [(q[0]-viewX)/p,(q[1]-viewY)/p+7]
}
function number823(b,f,age,labels){
 var take=f[8]===3,u=take?b.hero:b.chief,other=take?b.chief:b.hero;
 var x=u.x*viewScale+viewX,y=u.y*viewScale+viewY-(calm?0:age*16);
 var side=x<other.x*viewScale+viewX?-1:1,reach=(take?34:45)*viewScale+(take||f[10]?79:50);
 return label823(b,[[x+side*reach,y-49],[x+side*reach,y+6],[x-side*reach,y-45],[x+side*reach,y-102],[x,y+80],[x,y-154]],take||f[10]?79:f[13]?63:48,f[14]?36:24,labels)
}

function coin830(x,y,k,r){
 var a=k===1,c=a?'#ffbe45':'#66e6e3',base=a?'#ad441e':'#126081';
 g.save();g.translate(x,y);g.scale(r,r);
 oval(0,3,17,17,base,ink,2);oval(0,0,17,17,c,ink,2);
 oval(0,0,13,13,base,'#fff5c5',1);
 if(a)poly([-1,-11,8,-11,2,-2,8,-2,-6,12,-2,2,-8,2],'#ffef94');
 else{poly([-9,-7,0,-10,9,-7,8,3,0,11,-8,3],'#e4fff3');poly([0,-7,6,-5,5,2,0,7],'#52bfcb')}
 g.restore()
}
function supply830(b){
 var p=b.supply830;if(!p||p.pick||b.t>180)return;
 for(var k=1;k<=2;k++){
 var x=356,y=k===1?153:290,c=k===1?'#ffc449':'#63eeea';
 oval(x,y+4,35,13,'#08203288',c,1.6);
 rim(x-20,y-15,40,20,'#773923',ink,2);
 rim(x-21,y-23,42,13,'#cc7343',ink,2);
 coin830(x,y-12,k,.91);
 var labelY=k===1?y+25:y-44;
 var busy=b.deck827&&(b.blasts.length||b.deck827.pending863>b.t||b.deck827.until>b.t||b.deck827.shot||b.deck827.impact&&b.t-b.deck827.impact.t<24);
 if(busy||[b.hero,b.chief].concat(b.teams).some(function(u){return u.hp&&Math.abs(u.x-x)<76&&Math.abs(u.y-22-labelY)<47}))continue;
 tag(x-40,labelY-10,80,20,ink);
 text(k===1?'필살기 충전':'보호막 160',x,labelY,13,c)
 }
}
