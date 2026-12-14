function commander(b){
 var c=b.chief;
 var info=aim===2?'포격 위치 선택':aim>=5?'오른쪽 진영에 배치':selected===10?'전체 이동':selected===4?'대장 이동':Tide.army[selected-11][0]+' 이동';
 if(b.t<142&&b.calls===0&&aim<0)info='병종 선택 후 오른쪽 터치';if(hintEnd>b.t)info=hint;if(b.trip&&b.trip.land>b.t&&aim<0)info='상륙 지점 터치로 차단';
 if(b.trip&&b.trip.k&&hintEnd<=b.t)info=Formation.tip(b,aim,selected,info);tag(7,346,273,46,ink);text('지휘 '+b.energy,55,370,18,gold);text(info,180,370,15,milk);
 ['전체','대장','포위','집결'].forEach(function(name,i){
 var k=i===0?10:4;
 btn(288+i*100,345,97,46,name,function(){
 if(i<2){aim=-1;selected=k}else{order(10,0,i-1);aim=-1;selected=10}
 },i<2&&selected===k&&aim<0?gold:milk,17)
 });
 box(684,344,276,51,ink);if(b.trip)btn(699,345,243,45,b.trip.tower&&b.trip.tower.hp?'방어탑 가동':aim===16?'배치 지점 선택':'방어탑 건설 · 3',function(){if(b.trip.tower&&b.trip.tower.hp){hint='점선 안의 적을 자동 공격';hintEnd=b.t+48}else if(b.energy<3){hint='지휘력 '+(3-b.energy)+' 부족';hintEnd=b.t+36}else aim=aim===16?-1:16},aim===16?gold:milk,17);else text('아군 탭으로 개별 지휘',816,370,16,milk);
 Tide.army.forEach(function(z,i){
 var x=10+i*124,u=b.teams[i],cost=z[1],giant=b.trip?450:900,wait=i===4&&b.t<giant,full=i===4?b.bossUsed:u.hp&&u.rank===2;
 var active=aim===5+i,enabled=b.energy>=cost&&!wait&&!full;
 tag(x,406,120,66,active?gold:enabled?milk:'#627b83',ink);
 text(z[0]+'  '+cost,x+60,426,19,enabled?ink:milk);
 text(wait?Math.ceil((giant-b.t)/30)+'초 후':full?i===4?'소환 완료':'정예':u.hp?'진화 ↑':enabled?'소환':'충전 중',x+59,454,15,active?ink:enabled?blue:milk);
 zone(x,404,120,72,function(){
 if(!enabled){hint=wait?'거신은 '+Math.ceil((giant-b.t)/30)+'초 후 합류':full?'이미 최종 단계':'지휘력 '+(cost-b.energy)+' 부족';hintEnd=b.t+36;return}
 if(u.hp){order(5+i,u.x,u.y);aim=-1}else aim=active?-1:5+i
 })
 });
 [2,3].forEach(function(k,j){btn(637+158*j,406,151,64,b.cd[k]?(b.cd[k]/30).toFixed(1)+'초':j?Tide.jobs[4+b.cap][1]:'포격',function(){if(!b.cd[k]){if(j)order(3,0,0);else aim=aim<0?2:-1}},b.cd[k]?'#6c8a90':aim===k?gold:'#ffad85',19)})
}
function growth(b){
 var level=b.path.length;
 if(b.offer&&level<3){
 Tide.talents[level].forEach(function(a,i){
 var x=174+i*151;
 tag(x,404,148,69,i===0?gold:i===1?aqua:milk,ink);
 text(a[0],x+73,426,21,ink);text(a[1],x+73,453,15,ink);
 zone(x,403,146,71,function(){order(5,i,level)})
 });
 tag(285,358,238,35,ink);text('성장 선택   ·   '+Math.ceil((210-b.t+b.offer)/30)+'초',403,376,17,gold);
 }else{
 var desc=b.path.map(function(k,i){return Tide.talents[i][k][0]}).join('  ·  ');
 text(b.follow>b.t?'마무리  '+((b.follow-b.t)/30).toFixed(1)+'초':b.riposte>b.t?'돌진 베기  '+((b.riposte-b.t)/30).toFixed(1)+'초':b.riposteHit>b.t?'반격 성공':b.refund>b.t?'관통 보상   −1.5초':b.miss>b.t?'조금 더 가까이!':b.perfect>b.t?'완벽 회피  ·  반격 준비':desc||'적을 쓰러뜨리고 특성을 선택하세요',360,425,18,gold);
 text(b.lock>=0?'집중 공격 중':b.trip&&b.role===2?'폭풍을 끌어 적이 올 곳에 놓기':b.trip&&b.role===3?'돌진 적중 후 한 번 더 눌러 마무리':b.trip&&b.role===1?'관통 사격을 끌어 금색 조준선 맞추기':b.trip&&b.role===0?'공격 직전 회피하면 돌진 베기':level===3?'최종 성장 완료':'자동 공격   ·   적을 탭해 집중 공격',360,454,15,milk);
 if(b.lock>=0)btn(533,410,89,53,'해제',function(){order(4,b.lock,0)},milk,16)
 }
}

'use strict';
function ring(x,y,r,k,c){g.beginPath();g.arc(x,y,r,-1.571,-1.571+6.283*Math.max(.001,k));fill(null,c,4)}
function warn(x,y,r,k){oval(x,y,r,r,'#a22d222a','#a3362a',2);ring(x,y,r,k,red)}
var colors=['#2558a7','#13775f','#8150bc','#bd4838','#c94530','#455678','#338979','#8e3d67'];
function fighter(u,b){
 if(!side)return unitArt(u,b);
 g.save();g.translate(0,u.y);g.scale(1,1/.81);g.translate(0,-u.y);unitArt(u,b);g.restore()
}
// Rendering only. Never add motion data to a simulation snapshot.
var footwork={};
function stridePose(u,b,slot,scale,dx){
 var a=footwork[slot],dt=a?b.t-a.t:0;
 if(!a||dt<0||dt>12||b.t===0||(!a.alive&&u.hp)){
  a=footwork[slot]={x:u.x,y:u.y,t:b.t,phase:0,last:-99,left:dx<0,sw:0};
 }
 var target=dx<0,vx=u.x-a.x,vy=u.y-a.y,len=Math.hypot(vx,vy);
 if(dt>0){
  if(len>.12&&len<dt*13&&!u.stun){
   if(Math.abs(vx)>.4&&!u.sw&&!u.wind)a.left=vx<0;
   a.phase=(a.phase+len/(76*scale*145/162))%1;
   a.last=b.t
  }else if(b.t-a.last>2&&Math.abs(dx)>5)a.left=target;
  if(u.sw||u.wind)a.left=target;
  if(u.sw>a.sw)a.start=b.t;
  a.sw=u.sw;a.t=b.t;a.x=u.x;a.y=u.y
 }
 a.alive=!!u.hp;
 var pose=!u.hp?16+Math.min(3,Math.floor((17-u.fall)/4)):u.sw?Math.min(15,12+Math.floor((b.t-(a.start==null?b.t:a.start))*.68)):u.wind?11:b.t-a.last<2?1+Math.floor(a.phase*10):Math.sin((b.t+slot*5)*.115)>.45?20:0;
 return {pose:pose,left:a.left}
}
function unitArt(u,b){
 var main=u===b.hero,chief=u===b.chief,kind=main?b.role:chief?4+b.cap:[5,3,1,6,7][u.kind],sz=main||chief?.65:u.kind===4?.77:u.rank===2?.51:.405;
 if(!u.hp&&!u.fall)return;
 var foe=main?Tide.nearest(b):b.hero,move=stridePose(u,b,main?8:chief?9:u.kind,sz,foe.x-u.x);
 if(main&&!u.sw&&!u.stun&&u.atk>0&&u.atk<=2&&Tide.d(u,foe)<=Tide.jobs[b.role][5]){
  move.pose=11;move.left=foe.x<u.x
 }
 if(!u.hp&&painted('mates')){
  g.save();g.globalAlpha=Math.min(1,u.fall/6);modelPose(u.x,u.y+17,sz,move.left,kind,move.pose);g.restore();return
 }
 if(!u.hp){if(u.fall>0){g.save();g.globalAlpha=u.fall/17;at(u.x,u.y,1,(17-u.fall)*.095,function(){pirate(0,0,.46,false,false,0,0,0)});g.restore()}return}
 if(b.trip&&!b.trip.j&&u===(b.trip.k?b.hero:b.chief)){beast(u,b);return}var h=u===b.hero,boss=u===b.chief,c=h!==!!side?aqua:red,i=h?b.role:boss?4+b.cap:[5,3,1,6,7][u.kind],st=h?u.dx||u.dy:u.mark&&Tide.d(u,{x:u.tx,y:u.ty})>4||!u.mark&&!u.braced&&Tide.d(b.hero,u)>145;
 var j=u.hit>=6?6:u.hit===5?3:0;
 if(!painted("mates"))oval(u.x,u.y+17,boss||h?32:21,10,'#89562266');
 if(u.id===b.lock)oval(u.x,u.y+16,35,13,null,ink,3);
 if(u.inv||(!h&&b.guard))oval(u.x,u.y-3,37,40,'#38b6ff28',blue,3);
 if(painted('mates'))modelPose(u.x+(move.left?j:-j),u.y+18,sz,move.left,kind,move.pose);
 else pirate(u.x+(h?-j:j),u.y+(j?2:0),boss||h?.63:u.kind===4?.77:u.rank===2?.51:.39,boss||u.kind===4,h?Tide.nearest(b).x<u.x:b.hero.x<u.x,st&&!u.hit?time*15:0,u.sw>0?u.sw:0,i);
 if(h||boss)return;var w=28;
 box(u.x-w/2,u.y-47,w,6,ink,ink,2);box(u.x-w/2,u.y-47,w*u.hp/u.max,6,c);
 if(!boss&&!h){if(u.kind===0)pathShield(u);if(u.kind===3){box(u.x-6,u.y-31,12,4,milk);box(u.x-2,u.y-35,4,12,milk)}if(u.pop)ring(u.x,u.y,35,u.pop/18,gold)}if(!h){oval(u.x-w/2-7,u.y-44,11,11,ink);text(boss?'장':u.rank===2?'★':Tide.army[u.kind][0][0],u.x-w/2-7,u.y-44,14,milk)}
}
function pathShield(u){at(u.x-13,u.y+5,.51,0,function(){path("M-16 -18L16 -18L13 5L0 20L-13 5Z",blue,ink,4);path("M0 -13L0 10",null,gold,5)})}
function impact(f){
 if(!audio||!sound||screenId==='replay'||!f[9]&&audio.currentTime-(impact.last||-1)<.06)return;impact.last=audio.currentTime;
 if(f[9]===6||f[9]===7)beep(170,.28,'sine',29);var big=f[7],t=audio.currentTime,n=audio.createBuffer(1,Math.floor(audio.sampleRate*(big?.105:.048)),audio.sampleRate),a=n.getChannelData(0);
 for(var i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,4)*.28;
 var src=audio.createBufferSource(),filter=audio.createBiquadFilter();filter.frequency.value=big?1700:3300;src.buffer=n;src.connect(filter);filter.connect(audio.destination);src.start(t);if(big)beep(92,.15,'sine',30);beep(big?145:236,big?.22:.11,'triangle',big?38:83)
}
var hint='',hintEnd=0;
function drawFort(p,b){
 var x=p.x,y=p.y;
 g.save();g.setLineDash([7,9]);oval(x,y,226,226,'#17777a0a','#12657696',2);g.restore();
 if(p.shot&&b.t-p.shot<7)poly([x,y-13,b.hero.x,b.hero.y],null,sea,4);
 if(painted('beasts')){tile('beasts',0,x,y-7,67);box(x-21,y+23,42,6,ink);box(x-20,y+24,p.hp/4,4,aqua);return}at(x,y,1,0,function(){
 oval(0,19,29,10,'#583a2866');
 path('M-21 18L-14 -14H14L21 18Z',milk,ink,3);
 path('M-19 9L-17 1H17L19 9Z',blue);
 path('M-18 -12V-29L0 -39L18 -29V-12Z',gold,ink,3);
 box(-6,-27,12,11,ink);box(-22,-14,44,6,aqua,ink,3);
 box(-21,23,42,6,ink);box(-20,24,p.hp/4,4,aqua)
 })
}

var kickAt=-10,kickX=0,kickY=0,kickPower=0,viewScale=1,viewX=0,viewY=0,rumbleAt=-10;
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
function weight(f){return f[9]===6||f[9]===7?3:f[9]?2:f[7]?1:0}
function sparks(f,t,x,y){
 var k=weight(f),angle=Math.atan2(y-f[3],x-f[2]),style=f[9],enemy=(f[8]===3)!==!!side;
 var col=style===3?'#88f4ff':enemy?'#ff7857':style===7?aqua:gold;
 if(t<.48&&(k||!calm)){
 var p=t/.48;
 g.save();g.globalAlpha=(1-p)*(calm?.55:1);
 if(style===2||Math.hypot(f[2]-x,f[3]-y)>145&&style!==5){
 poly([f[2],f[3],x,y],null,ink,k?7:3);poly([f[2],f[3],x,y],null,col,k?4:2)
 }
 if(style===4&&f[8]!==3){
  at(x,y,.65+p*.6,angle,function(){path('M-39 -4L-13 -11L-14 -30L4 -14L26 -24L18 -3L32 15L8 11L-4 30L-9 12L-32 16Z','#ff7637',ink,3);oval(0,0,13,11,'#ffe083')})
 }
 if(style===1||style===6){
 at(f[2],f[3],style===6?1.3:1,angle+p*2,function(){
 for(var i=0;i<2;i++){g.rotate(Math.PI);path('M-90 -17 Q-67 -105 51 -64 Q-41 -81 -90 -17',col,ink,2)}
 })
 }
 if(k){
 if(k>1)oval(x,y,20+p*53,15+p*41,null,col,4*(1-p)+1);
 for(var j=0;j<(calm?4:5+k*2);j++){
 var a=angle+j*2.4+f[0]*.37,r=13+p*(35+6*(j%3))+k*3;
 at(x+Math.cos(a)*r,y+Math.sin(a)*r,1,a,function(){
 poly([-5,-3,style===3?17:7+k*4,0,-5,3,-2,0],j%2?milk:col,ink,1.25)
 })
 }
 }
 g.restore()
 }
}
function damageLabels(){
 var list=[];
 s.fx.slice().reverse().forEach(function(f){
 var t=(s.t-f[1])/15;
 if(t<0||t>=1)return;
 sparks(f,t,f[4],f[5]);
 var row=list.filter(function(q){return q.id===f[8]&&Math.abs(q.tick-f[1])<=3})[0];
 if(row){row.sum+=f[6];if(weight(f)>weight(row.f))row.f=f}
 else list.push({id:f[8],tick:f[1],f:f,sum:f[6],t:t})
 });
 var used=[];
 list.slice(0,9).forEach(function(q){
 var f=q.f,t=q.t,k=weight(f),taken=(f[8]===3)!==!!side;
 var x=f[4]+(taken?-1:1)*(39+19*t),y=f[5]-24-50*t;
 if(y<91)y=f[5]+31+22*t;
 for(var i=0;i<4&&used.some(function(p){return Math.abs(x-p.x)<56&&Math.abs(y-p.y)<26});i++)x+=x<480?55:-55;
 used.push({x:x,y:y});
 var n=(k?22+3*k:18)*(1+(calm?.07:.29)*Math.max(0,1-t*5));
 g.save();g.globalAlpha=Math.min(1,3*(1-t));g.font=n+'px Ink,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4.5;g.strokeStyle=ink;
 var value=(taken?'−':'')+q.sum;
 g.strokeText(value,x,y);g.fillStyle=taken?'#ff9872':k?gold:milk;g.fillText(value,x,y);
 if(f[9]===7||f[9]===6){var label=f[9]===7?'반격':'필살';g.font='15px Ink,sans-serif';g.strokeText(label,x,y-21);g.fillText(label,x,y-21)}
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
 tag(311,a.lane-21,198,42,ink);text((held?'차단 준비':'병력을 여기로')+'  '+(left/30).toFixed(1),410,a.lane,18,col)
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
  box(x-24,y,48,6,ink,ink,3);box(x-24,y,48*h.hp/h.max,6,h.hp<h.max*.28?red:aqua);
  if(b.follow>b.t||b.riposte>b.t)box(x-24,y+8,48*Math.max((b.follow-b.t)/36||0,(b.riposte-b.t)/54||0),3,gold)
 }
 if(!side&&!(b.trip&&!b.trip.j)){
  oval(c.x,c.y+17,29,10,null,'#963530',5);oval(c.x,c.y+17,29,10,null,'#ff8563',2)
 }
}

function board(){
 var b=ghost||s,h=b.hero,c=b.chief,job=Tide.jobs[b.role],i;
 ocean();g.save();hitCamera();if(b.trip&&b.trip.crab)pier();else shore();
 if(b.map){oval(480,224,112,112,b.map===1?'#c644302e':'#74cecb88',b.map===1?red:blue,2);text(b.map===1?'화산':'회복',480,320,15,ink)}
 g.save();if(side){g.translate(0,34);g.scale(1,.81)}
 if(side&&aim>=5)box(404,107,421,227,'#3cbaa955',ink,2);
 if(side&&selected>=11&&b.teams[selected-11].hp){var sel=b.teams[selected-11];oval(sel.x,sel.y+15,28,11,null,blue)}
 
 if(!painted('beach')&&(!b.trip||!b.trip.crab)){oval(480,225,143,110,null,'#c6905366',3);oval(480,225,137,105,null,'#c6905355',2);
 at(480,225,.9,.1,function(){path('M-38 -12L-30 32L30 32L39 -12L14 2L0 -30L-14 2Z','#b0773630')});
 }if(b.trip){hazards(b);landing(b)}if(b.trip&&b.trip.k)Formation.draw(b);var units=b.teams.concat(c);
 units.forEach(function(u){if(!u.hp)return;if(u.mark&&Tide.d(u,{x:u.tx,y:u.ty})>9){g.setLineDash([5,6]);poly([u.x,u.y,u.tx,u.ty],null,ink,2);g.setLineDash([]);oval(u.tx,u.ty,9,9,red,ink,2)}if(u.wind)warn(u.ax,u.ay,u.rad,1-u.wind/10)});
 b.blasts.forEach(function(v){warn(v[0],v[1],v[3],1-v[2]/36);icon(3,v[0],v[1],.7,ink)});
 tactics(b,h,units);
 if(cast&&!cast.cancel&&cast.k===2&&b.role===1&&!b.cd[1]){
 var line=Tide.aim(b,cast.dx,cast.dy),tone=line.reward?gold:milk;
 at(h.x,h.y,1,Math.atan2(line.y,line.x),function(){box(0,-54,430,108,line.reward?'#ffbf1844':'#10568544');poly([0,0,430,0],null,ink,5);poly([0,0,430,0],null,tone,2)});
 units.forEach(function(u){if(line.ids.indexOf(u.id)>=0)oval(u.x,u.y,35,35,null,tone,4)})
 }
 if(b.sweep&&b.t-b.sweep.t<9){var z=b.sweep;g.save();g.globalAlpha=(9-b.t+z.t)/10;poly([z.x,z.y,z.tx,z.ty],null,gold,15);poly([z.x,z.y,z.tx,z.ty],null,milk,5);oval(z.tx,z.ty,65+12*(b.t-z.t),50+8*(b.t-z.t),null,gold,5);g.restore()}
 if(b.arrow&&b.t-b.arrow.t<7){var v=b.arrow;poly([v.x,v.y,v.x+430*v.dx,v.y+430*v.dy],null,v.reward?gold:milk,4)}
 if(b.riposte>b.t)ring(h.x,h.y,39,(b.riposte-b.t)/54,gold);
 var self=side?c:h;units.concat(h).sort(function(a,b){return a.y-b.y}).forEach(function(u){if(u!==self)fighter(u,b)});oval(self.x,self.y+18,34,11,'#52e1c845',ink,5);oval(self.x,self.y+18,34,11,null,aqua,3);fighter(self,b);
 localBars(b,h,c);damageLabels();
 if(side&&h.hp){
  var ex=h.x,ey=Math.max(45,h.y-62);
  box(ex-22,ey-7,44,6,ink,ink,2);box(ex-22,ey-7,44*h.hp/h.max,6,red);
  poly([ex-9,ey+3,ex+9,ey+3,ex,ey+15,ex-9,ey+3],red,ink,2)
 }
 g.restore();
 g.restore();box(0,0,960,55,ink);
 function hp(u,x,name,col){text(name,x,17,18,col,'left');text(Math.ceil(u.hp)+' / '+u.max,x+272,17,16,milk,'right');box(x,33,272,10,'#334d58');box(x,33,272*u.hp/u.max,10,col)}
 hp(h,24,'Lv.'+(1+b.path.length)+'  '+(b.trip&&!b.trip.j&&side?Sea.names[b.trip.b]:job[0]),side?'#ff8966':aqua);hp(c,561,b.trip&&!b.trip.j&&!side?Sea.names[b.trip.b]:Tide.jobs[b.cap+4][0],side?aqua:'#ff8966');
 tag(405,0,146,55,gold);text(Math.ceil(((b.trip?b.trip.limit:2700)-b.t)/30)+'초',478,28,30,ink);btn(855,7,92,37,'나가기',function(){quit=true;drag=cast=null;if(!side)order(0,0,0)},milk,15);
 if(online||diag)text((online?route+' '+rtt+'ms':'연습'),352,26,13,milk);
 box(0,398,960,82,ink);
 box(24,47,272*Math.min(1,b.xp/Tide.threshold(b)),4,gold);
 if(side)box(0,343,960,55,ink);
 battleNote(b);if(b.trip&&b.trip.crab)crabNote(b);if(side){commander(b)}else{
 var x=drag?drag.x:117,y=drag?drag.y:387;
 g.save();if(Math.hypot(h.x-x,h.y-y)<104)g.globalAlpha=drag?.45:.09;oval(x,y,51,51,'#09283599',milk,2);oval(x+(drag?drag.dx:0),y+(drag?drag.dy:0),23,23,aqua,ink);g.restore();
 growth(b);
 if(cast&&cast.aimed){tag(675,323,240,34,ink);text(cast.cancel?'놓으면 취소':'버튼으로 돌아오면 취소',795,340,16,cast.cancel?red:milk)}
 for(i=0;i<3;i++){
 var xx=684+i*110,cd=b.cd[i],on=i===2?b.power>=100:!cd;
 oval(xx,420,49,49,wash(xx,370,96,100,'#ffe2a0','#915228'),ink,3);oval(xx,420,43,43,on?i===2||i===1&&(b.riposte>b.t||b.follow>b.t)?wash(xx,380,88,80,'#fff0a1','#ffa32b'):wash(xx,380,88,80,'#a0ffeb','#35baa5'):wash(xx,380,88,80,'#425566','#11283c'),ink,2);
 if(i===0&&b.trip&&b.trip.crab&&b.trip.crab.due>b.t&&b.role===0&&on){
  var claw=b.trip.crab,perfectNow=parryNow(b);
  oval(xx,420,53,53,null,ink,6);
  ring(xx,420,53,perfectNow?1:(b.t-claw.start)/(claw.due-claw.start-5),perfectNow?gold:aqua);
  text(perfectNow?'지금!':'금빛에 회피',xx,354,16,perfectNow?gold:milk)
 }
 if(i===2)ring(xx,420,45,b.power/100,gold);
 text(i===0?'회피':i===1?(b.follow>b.t?'마무리':b.riposte>b.t?'돌진 베기':job[1]):'필살기',xx,409,17,on?ink:milk);
 text(i===2?b.power+'%':cd?(cd/30).toFixed(1)+'초':'준비',xx,435,15,on?ink:milk)
 }
 }
 if(!(b.trip&&b.trip.crab)&&(b.call>b.t||b.t>1950&&b.t<2000||online&&!host&&performance.now()-netAt>1600)){var msgX=self.y<170?(self.x<480?729:231):480;tag(msgX-135,61,270,34,ink);text(b.call>b.t?Tide.jobs[4+b.cap][1]:b.t>1950&&b.t<2000?'결전 · 지휘력과 필살기 충전':'연결 확인 중',msgX,79,17,gold)}
 if(quit){buttons=[];box(0,0,960,480,'#06161fb0');tag(270,147,420,186,ink);text('이번 판을 끝낼까요?',480,200,24);btn(315,247,155,47,'계속',function(){quit=false},aqua);btn(490,247,155,47,'나가기',function(){leave()},milk);if(online)btn(275,335,410,48,tvLink?'관전 코드  '+(tvCode||'···')+(tvLive?'   연결됨':'')+'    /    종료':'관전 코드 만들기  ·  1명',function(){if(tvLink)stopTV();else tune()},gold,18)}
}

function draw(){
 g.save();g.setTransform(1.5,0,0,1.5,0,0);box(0,0,960,480,ink);
 buttons=[];
 if(screenId==='hunt')huntView();else if(screenId==='tv')tvView();else if(screenId==='chart')chart();else if(screenId==='replay')watchView();else if(screenId==='home')portHome();else if(screenId==='roles')roles();else if(screenId==='pick')pick();else if(screenId==='play'||screenId==='strike'){board();if(screenId==='strike')buttons=[]}else if(screenId==='result')finish();else lobbyView();g.restore();front.drawImage(surface,0,0,canvas.width,canvas.height)
}
function frame(now){
 time=now/1000;if(screenId==='strike'&&now>=finishAt)result();if(screenId==='replay')replayAt=Math.min(historyFrames.length-1,replayAt+Math.min(200,now-stamp)*.006);
 if(screenId==='play'&&(!quit||online)){
 if(!side&&(drag||Object.keys(keys).length))steer(false);var delta=Math.min(150,now-stamp);clock+=delta;
 while(clock>=1000/30&&screenId==='play'){
 clock-=1000/30;
 broadcast(false);if(!historyFrames.length||s.t-historyFrames[historyFrames.length-1].t>=5)historyFrames.push(JSON.parse(JSON.stringify(s)));if(!online||host){
 if(!online)Tide.bot(s,1-side,s.trip?s.trip.f>35:hard);
 Tide.step(s);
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
 if(quit||screenId!=='play'||side)return;
 var x=drag?drag.dx:((keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0))*32;
 var y=drag?drag.dy:((keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0))*32;
 var n=Math.hypot(x,y),k=n<6?0:100/Math.max(n,24);
 x=Math.round(x*k);y=Math.round(y*k);
 var dir=x+','+y,now=performance.now();
 if(force||dir!==lastDir&&now-lastMove>32||n&&now-lastMove>160){order(0,x,y);lastMove=now;lastDir=dir}
}
function use(k,x,y){
 if(quit||screenId!=='play')return;
 order(k,x||0,y||0)
}
canvas.onpointerdown=function(e){
 e.preventDefault();if(!audio)try{audio=new(window.AudioContext||window.webkitAudioContext)()}catch(ignore){}if(audio&&audio.state==='suspended')audio.resume();
 var p=loc(e),i;
 for(i=buttons.length-1;i>=0;i--){var b=buttons[i];if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){beep(560,.065);b.f();return}}
 if(quit||screenId!=='play'||p.y<51)return;
 var state=ghost||s;
 if(side){
 if(p.y>=343)return;var tag=state.trip&&state.trip.crab&&state.trip.crab.due?anchorButton(state.trip.crab.anchor):null,onTag=tag&&p.x>=tag.x&&p.x<=tag.x+tag.w&&p.y>=tag.y&&p.y<=tag.y+tag.h;p.x=(p.x-viewX)/viewScale;p.y=((p.y-viewY)/viewScale-34)/.81;
 if(state.trip&&state.trip.crab&&state.trip.crab.due&&(aim<0&&Tide.d(p,state.trip.crab.anchor)<80||onTag)){aim=-1;order(17,0,0);if(!state.trip.crab.sent){hint='병사를 먼저 소환하세요';hintEnd=state.t+30}return}
 if(state.trip&&state.trip.land>state.t&&aim<0&&Tide.d(p,{x:410,y:state.trip.lane})<101){order(10,410,state.trip.lane);return}
 if(aim<0){
 var pick=state.teams.findIndex(function(u){return u.hp&&Tide.d(p,u)<31});
 if(pick>=0){selected=11+pick;return}
 if(Tide.d(p,state.chief)<34){selected=4;return}
 }
 order(aim<0?selected:aim,p.x,p.y);aim=-1;return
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
canvas.onpointermove=function(e){
 var a=cast&&cast.id===e.pointerId?cast:drag;
 if(!a||a.id!==e.pointerId||quit)return;
 var p=loc(e),v=Tide.d(p,a),r=Math.min(1,36/(v||1));
 a.dx=(p.x-a.x)*r;a.dy=(p.y-a.y)*r;
 if(a===cast){if(e.getCoalescedEvents)e.getCoalescedEvents().forEach(function(m){if(Tide.d(loc(m),a)>=22)a.aimed=true});if(v>=22)a.aimed=true;a.cancel=a.aimed&&v<14;if(a.cancel)a.dx=a.dy=0}
 if(a===drag){if(v>=6)a.moved=true;steer(false)}
};
function lift(e){
 if(cast&&cast.id===e.pointerId){
 if(e.type==='pointerup'){if(Number.isFinite(e.clientX)&&Number.isFinite(e.clientY))canvas.onpointermove(e);if(!cast.cancel)use(cast.k,cast.dx,cast.dy)}cast=null
 }
 if(drag&&drag.id===e.pointerId){var tapX=drag.x,tapY=drag.y,moved=drag.moved;drag=null;steer(true);if(!moved&&e.type==='pointerup'){(ghost||s).teams.concat((ghost||s).chief).forEach(function(u){if(u.hp&&Tide.d(u,{x:tapX,y:tapY})<38)order(4,u.id,0)})}}
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=lift;
window.addEventListener('keydown',function(e){if(screenId!=='play'||side||e.repeat)return;var k=e.key.toLowerCase();keys[k]=1;if(k===' '||k==='q'||k==='e')use(k===' '?1:k==='q'?2:3);else steer(true)});
window.addEventListener('keyup',function(e){delete keys[e.key.toLowerCase()];steer(true)});
window.addEventListener('blur',function(){drag=cast=null;keys={};steer(true)});
field.onkeydown=function(e){if(e.key==='Enter'&&/^[a-z0-9]{3,8}$/i.test(field.value.trim()))lobby('join')};
requestAnimationFrame(frame);


