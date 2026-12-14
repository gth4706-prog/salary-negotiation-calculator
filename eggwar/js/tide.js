'use strict';
var screenId='home',buttons=[],side=0,kit=0,hard=false,s,online=false,wire,host,code='',phase='',route='WS',rtt=0,notice='',audio,sound=true,match=0,stamp=0,clock=0,lastFX=0,ready=false,remoteKit,again=false,otherAgain=false,meReady=false,opReady=false,recv=0,seq=0,orders=[],lag=0,lastSnap=0,netAt=0,ghost,drag,tap,selected=0,aim=-1,quit=false,diag=/diag=1/.test(location.search),field=document.querySelector('input'),record=[0,0];
function jobId(n){return Number.isInteger(n)&&n>=0&&n<4?n:0}
try{sound=localStorage.getItem('tide.sfx')!=='off';record=JSON.parse(localStorage.getItem('tide.legion')||'[0,0]')}catch(e){}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js?v=870',{updateViaCache:'none'}).catch(function(){});
function beep(f,d,n,v){
 if(!sound||!audio)return;
 var o=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime;
 o.type=n||'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(v||f*.6,t+d);a.gain.setValueAtTime(.075,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(audio.destination);o.start(t);o.stop(t+d)
}
function chime(win){[0,1,2,3].forEach(function(i){setTimeout(function(){beep((win?[440,554,659,880]:[392,330,262,196])[i],.32,'triangle')},i*95)})}
function go(k){screenId=k;hintEnd=0;cast=null;keys={};lastDir='';buttons=[];drag=tap=null;quit=false;aim=-1;selected=4;field.style.display=k==='enter'?'block':'none';if(k==='enter'){field.value='';field.focus()}draw()}
function leave(msg){hunt=false;meReady=opReady=false;stopTV();viewing=false;voyage=false;season=[0,0];if(wire)wire.close();wire=null;online=false;ready=false;notice=msg||'';go(msg?'lobby':'home')}
var terrain=0;function start(p,q,map){kickAt=-10;contactEnd=0;selected=4;s=Tide.make(p,q,map===undefined?terrain:map);s.easy=online||hard?0:side+1;historyFrames=[];if(voyage&&!online){Sea.setup(s,side,floorNo);s.easy=0}ghost=null;lastSnap=lastFX=seq=recv=clock=lag=0;orders=[];stamp=performance.now();netAt=stamp;again=otherAgain=false;go('play');beep(390,.24,'triangle',780)}
var finishAt=0;function finishBlow(){if(online){result();return}finishAt=performance.now()+230;go('strike')}
function result(){
 if(screenId==='result')return;
 var win=s.over===side+1;historyFrames.push(JSON.parse(JSON.stringify(s)));
 broadcast(true);if(s.trip)raidResult(win);
 if(online){season[win?0:1]++;if(Math.max.apply(null,season)===2){if(ranked)rating=Math.max(0,rating+(win?20:-14));savePort(seasonKey,rating)}}
 record[win?0:1]++;try{localStorage.setItem('tide.legion',JSON.stringify(record))}catch(e){}
 go('result');chime(win)
}
function pack(){wire.send({m:match,s:JSON.parse(JSON.stringify(s,function(k,v){return typeof v==='number'?Math.round(v*100)/100:v})),a:recv})}
function sendOrders(){if(orders.length)wire.send({m:match,o:orders.slice(0,14)})}
function beginNet(){
 if(!host||!meReady||!opReady||ready)return;
 ready=true;match++;wire.sure({play:match,map:terrain,h:side,p:side?remoteKit:kit,q:side?kit:remoteKit});start(side?remoteKit:kit,side?kit:remoteKit)
}
function nextNet(){
 if(!again||!otherAgain)return;if(Math.max.apply(null,season)===2)season=[0,0];
 side=1-side;again=otherAgain=ready=meReady=opReady=false;kit=0;go('pick')
}
function network(k,v){
 if(k==='code')code=v;
 if(k==='host')host=v;
 if(k==='path')route=v;
 if(k==='rtt')rtt=v;
 if(k==='fail'){if(screenId==='result'||screenId==='replay'){stopTV();wire.close();wire=null;otherAgain=false;return}leave(v);return}
 if(k==='paired')phase='상대 발견 · 출항 준비 중';
 if(k==='start'){match=0;side=host?side:1;ready=opReady=meReady=false;if(host)wire.sure({seat:side,ranked:ranked});else phase='역할 배정 중';if(host)go('pick')}
 if(k!=='data'||!v)return;
 if(v.seat!==undefined&&!host&&screenId==='waiting'){ranked=ranked&&!!v.ranked;side=v.seat?0:1;go('pick')}
 if(v.pick!==undefined&&host&&screenId==='pick'&&v.m===match){remoteKit=jobId(v.pick);opReady=true;beginNet()}
 if(v.play===match+1&&!host&&meReady&&screenId==='pick'){match=v.play;side=v.h?0:1;ready=true;start(jobId(v.p),jobId(v.q),v.map)}
 if(v.resync&&host&&screenId==='play'){wire.sure({m:match,s:s,a:recv});return}if(v.m!==match)return;
 if(v.again){otherAgain=true;if(screenId==='result')nextNet()}
 if(screenId!=='play')return;
 if(host&&Array.isArray(v.o)){
 v.o.slice(0,14).forEach(function(e){if(Array.isArray(e)&&e[0]===recv+1){recv++;Tide.order(s,1-side,e.slice(1))}});netAt=performance.now()
 }
 if(!host&&v.s&&Array.isArray(v.s.teams)&&v.s.teams.length===5&&Array.isArray(v.s.path)&&v.s.chief&&Array.isArray(v.s.blasts)&&Array.isArray(v.s.fx)&&Array.isArray(v.s.cd)&&v.s.hero&&(v.s.t>lastSnap||v.s.over&&v.s.t===lastSnap)&&v.s.t<=2700){
 var old=ghost;lastSnap=v.s.t;netAt=performance.now();s=v.s;orders=orders.filter(function(e){return e[0]>v.a});
 ghost=JSON.parse(JSON.stringify(s));orders.forEach(function(a){Tide.order(ghost,side,a.slice(1))});
 for(var i=0;i<Math.min(5,Math.round(rtt/67));i++)Tide.step(ghost);
 if(old){var list=side?ghost.teams.concat(ghost.chief):[ghost.hero],prev=side?old.teams.concat(old.chief):[old.hero];list.forEach(function(u,j){if(u.hp&&prev[j].hp&&Tide.d(u,prev[j])<65){u.x=u.x*.5+prev[j].x*.5;u.y=u.y*.5+prev[j].y*.5}})}
 if(s.over)result()
 }
}
var ranked=false;function tier(){return rating>=1100?'제독':rating>=1040?'선장':rating>=1000?'항해사':'선원'}
function lobby(mode){if(viewing&&mode==='join')return tune(field.value.trim().toUpperCase());ranked=mode==='rank';voyage=false;season=[0,0];
 code='';route='WS';rtt=0;phase=mode!=='create'&&mode!=='join'?'빠른 대전 · 상대를 찾는 중':'친구에게 방 코드를 알려 주세요';online=true;wire=channel(network);go('waiting');wire.open(mode,field.value.toUpperCase().trim())
}
function order(k,x,y){
 var a=[k,Math.round(x),Math.round(y)];
 if(online&&!host){if(orders.length>=45)return;orders.push([++seq].concat(a));Tide.order(ghost||s,side,a);sendOrders()}
 else Tide.order(s,side,a)
}
function zone(x,y,w,h,fn){buttons.push({x:x,y:y,w:w,h:h,f:fn})}
function btn(x,y,w,h,t,fn,c,n){
 medal(x,y,w,h,c||gold);text(t,x+w/2,y+h/2+1,n||20,c===red||c===blue?milk:ink);zone(x,y,w,h,fn)
}
function titleBar(label,back){
 box(0,0,960,58,ink);text(label,480,31,23);text('EGG WAR   /   II',930,31,14,gold,'right');btn(19,8,103,38,'‹  돌아가기',back,milk,16)
}
var hunt=false,trophies=readPort('ew.harbor83',[{},{}]);
function harborCrab(x,y,size,t,pose,broken,step,slam){
 if(painted('claws')){
  var im=paint.claws,w=im.naturalWidth/4,z=136*size,n=slam?14:broken?15:pose>0?8+Math.min(5,Math.floor(pose*6)):step||0;
  oval(x+size*5,y+size*26,z*.37,z*.075,'#30183166');
  g.drawImage(im,n%4*w,Math.floor(n/4)*w,w,w,x-z/2,y+size*26-z*130/162,z,z);
  if(broken){star(x-28,y-30,8,gold);star(x+21,y-25,6,gold)}
  return
 }
 at(x,y,size,0,function(){
 oval(0,30,63,13,'#47152c44');
 var shell=broken?'#e59267':'#eb4b31';
 for(var j=-1;j<=1;j+=2)(function(d){
 g.save();g.scale(d,1);
 for(var i=0;i<3;i++){
 var k=Math.sin(t*.21+i)*4;
 poly([18,3+i*6,48+i*9,4+i*6+k,58+i*9,26+i*4+k],null,ink,10);
 poly([18,3+i*6,48+i*9,4+i*6+k,58+i*9,26+i*4+k],null,'#ce4128',5)
 }
 poly([24,9,54,-1,62,-21],null,ink,17);poly([24,9,54,-1,62,-21],null,shell,10);
 at(59-16*pose,-16-pose*18+(broken?16:0),1,-.2-pose*.45,function(){
 path('M-6 8Q-34 -16 -9 -42L-1 -23L9 -40Q32 -11 8 9Z',shell,ink,4);
 path('M-14 -19L-10 -32L-6 -21Z','#ffae55')
 });
 g.restore()
 })(j);
 path('M-45 0L-39 -17L-24 -29L0 -34L29 -27L45 -10L42 16Q0 43 -42 16Z',shell,ink,4);
 path('M-35 10Q0 22 36 10Q0 45 -35 10Z','#ffbc66',ink,3);
 path('M-22 -29L-25 -49L-10 -41L0 -57L12 -41L27 -50L22 -29Z',gold,ink,4);
 for(var i=-1;i<=1;i+=2){oval(i*18,-7,10,11,milk,ink,3);oval(i*16,-6,5,6,ink);poly([i*6,-12,i*31,-21],null,ink,5)}
 path('M-9 5L0 2L10 5L0 12Z',gold,ink,2);
 if(broken){poly([-12,-31,1,-19,-5,-8,6,1],null,ink,4);star(-33,-37,10,gold);star(37,-28,8,gold)}
 })
}
function huntView(){
 ocean();titleBar('가위바위 항구    /    보스 도전',function(){leave()});
 tag(33,80,412,351,ink);oval(240,226,126,126,'#1c5762');
 for(var j=0;j<3;j++)oval(240,228,128+j*9,128+j*9,null,'#50828a',1);
 harborCrab(239,261,1.68,time*30,calm?.3:.5+.45*Math.sin(time*3),false);
 text('갑각왕 크라비',238,361,31,gold);
 text('10층 미리 도전  ·  탑 진행도 유지',238,409,15,milk);
 [0,1].forEach(function(k){
 var y=81+k*182,rec=trophies[k]||{},col=k?gold:aqua;
 tag(460,y,466,169,ink);
 text(k?'전략가   /   닻으로 묶기':'영웅   /   집게 반격',485,y+29,23,col,'left');
 text(k?'병사를 소환하고 닻을 눌러 한 명을 보낸다.':'붉은 띠를 벗어나거나 집게가 닫힐 때 회피한다.',485,y+65,16,milk,'left');
 text(k?'성공 시 포격 재충전':'성공 시 기술 재충전',485,y+96,16,col,'left');
 text(rec.best?'최단 '+(rec.best/30).toFixed(1)+'초':'첫 승리 도전',485,y+129,17,milk,'left');
 for(var i=0;i<3;i++)star(620+i*25,y+129,11,i<(rec.stars||0)?gold:'#45626a');
 btn(707,y+91,195,60,k?'함대 지휘  ›':'직접 전투  ›',function(){side=k;kit=0;floorNo=10;voyage=hunt=true;go('pick')},col,20)
 });
 text('승리 시 훈장    첫 승   /   두 번 저지   /   집게 무피격',692,458,16,milk)
}
function crabZone(b){
 var c=b.trip.crab;if(!c.due)return;
 var left=c.due-b.t,k=1-left/(c.due-c.start);
 if(b.trip.k){
 var p=c.anchor;
 var held=c.sent&&b.teams.some(function(u){return u.hp&&u.kind===c.binder&&u.binding>=c.start&&Tide.d(u,p)<78});
 oval(p.x,p.y,78,78,held?'#168a8166':'#ef633455',ink,3);ring(p.x,p.y,75,1-k,held?aqua:gold);
 at(p.x,p.y,1,0,function(){
 oval(0,-28,9,9,null,ink,6);poly([0,-20,0,21],null,ink,6);poly([-17,-10,17,-10],null,ink,6);
 path('M-30 -2L-17 4L-23 5Q0 29 23 5L17 4L30 -2Q28 21 0 28Q-28 21 -30 -2Z',ink)
 });
 if(c.sent&&b.teams[c.binder].hp){var u=b.teams[c.binder];poly([u.x,u.y,p.x,p.y],null,ink,5);poly([u.x,u.y,p.x,p.y],null,gold,2)}
 }else{
 box(101,c.y-63,758,126,'#c5312444');
 for(var j=-1;j<=1;j+=2){
 var y=c.y+j*63;
 poly([103,y,857,y],null,'#a32b21',3);
 for(var i=130;i<850;i+=55)poly([i,y-j*12,i+11,y-j*3,i+22,y-j*12],null,'#b83524',3)
 }
 box(102,c.y-63,378*k,126,'#bc302535');box(858-378*k,c.y-63,378*k,126,'#bc302535')
 }
}
function anchorButton(p){return {x:p.x+84,y:34+.81*p.y-22,w:132,h:44}}
function parryNow(b){
 var c=b.trip&&b.trip.crab;
 return c&&!b.trip.k&&b.role===0&&!b.cd[0]&&c.due>b.t&&c.due-b.t<=5
}
function crabNote(b){
 var c=b.trip.crab;
 if(b.trip.k&&c.due){
 var p=anchorButton(c.anchor),u=b.teams[c.binder],alive=c.sent&&u&&u.hp&&u.binding>=c.start,held=alive&&Tide.d(u,c.anchor)<78;
 medal(p.x,p.y,p.w,p.h,held?aqua:gold);text(held?'고정 완료':alive?'이동 중':'닻 터치',p.x+66,p.y+22,18,ink)
 }
 var msg=parryNow(b)?'지금 회피!  ·  돌진 베기':c.due?(b.trip.k?'닻으로 병사 보내기':'위아래로 피하기')+'  '+((c.due-b.t)/30).toFixed(1)+'초':c.open>b.t?'껍질 파괴   ·   피해 2배':c.fail>b.t?'집게에 잡혔다!':'갑각왕   ·   집게 저지 '+c.breaks+'회';
 var hx=480;if(b.hero.y<155&&Math.abs(b.hero.x-480)<195||b.chief.y<155&&Math.abs(b.chief.x-480)<195)hx=(b.trip.k?b.chief:b.hero).x>531?337:746;if(b.trip.k&&c.due&&c.sent){var unit=b.teams[c.binder];msg=unit&&unit.hp&&unit.binding>=c.start?(Tide.d(unit,c.anchor)<78?'닻 고정 · 유지하세요':'닻으로 이동 중'):'병사 손실 · 닻을 다시 눌러요'}if(c.due&&b.trip.k&&!b.teams.some(function(u){return u.hp}))msg='먼저 병사를 소환하세요';tag(hx-145,59,290,35,ink);text(msg,hx,76,17,c.due?gold:c.open>b.t?aqua:milk)
}

function portHome(){if(painted('home')&&painted('portraits'))splash();else{
 ocean();
 oval(716,242,277,263,'#0b5366');oval(716,242,251,239,'#fde39b');oval(716,242,232,222,'#ffad4b');
 for(var i=0;i<18;i++)at(716,242,1,i*.349,function(){poly([0,0,213,-24,213,24],'#ffbf57')});
 palm(930,240,2.2,.6);boat(662,370,1.55);pirate(793,251,2.65,1,true,0,0,0);pirate(544,294+Math.sin(time*2)*4,2.54,0,false,0,0,0);
 text('VS',669,144,55,ink);
 poly([0,0,450,0,365,480,0,480],ink);
 text('계란들의 전쟁     /     90초 결투',45,53,17,aqua,'left');
 at(43,131,1,-.065,function(){text('EGG WAR',3,7,72,'#041c2b','left');text('EGG WAR',0,0,72,milk,'left');text('II',307,0,72,gold,'left')});
 text('두 탑의 항해',44,204,42,gold,'left');}
 function towerTab(x,k){
  var c=k?gold:aqua;
  rim(x,238,148,74,wash(x,238,148,74,'#214459','#0b1c2e'),c,2);
  text(k?'수성의 탑':'통곡의 탑',x+74,261,21,c);text((k?'전략가':'영웅')+'  ·  '+(logbook[k]+1)+'층',x+74,289,16,milk);
  zone(x,238,148,74,function(){setSail(k)})
 }
 towerTab(39,0);towerTab(195,1);

 btn(39,322,204,66,'실시간 대전',function(){notice='';go('lobby')},gold,21);
 btn(246,322,98,66,'연습',function(){voyage=false;go('roles')},milk,18);
 function toggle(x,y,w,h,t,fn,c,n){
  rim(x,y,w,h,'#0c2133ee','#69858e',1.6);text(t,x+w/2,y+h/2+1,n,t.indexOf('켜짐')>=0?aqua:milk);zone(x,y,w,h,fn)
 }
 toggle(42,420,117,37,sound?'소리 켜짐':'소리 꺼짐',function(){sound=!sound;try{localStorage.setItem('tide.sfx',sound?'on':'off')}catch(e){}},milk,15);
 toggle(168,420,104,37,'전체 화면',function(){var e=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(e.requestFullscreen)e.requestFullscreen().catch(function(){})},milk,15);
 toggle(277,420,121,37,calm?'저자극 켜짐':'저자극 꺼짐',function(){calm=!calm;savePort('ew.calm',calm)},milk,15);toggle(505,412,148,41,calm?'진동 중지':haptics?'진동 켜짐':'진동 꺼짐',function(){if(calm){calm=false;haptics=true}else haptics=!haptics;savePort('ew.calm',calm);savePort('ew.vibe',haptics)},milk,16);btn(658,407,260,51,'보스 도전   ·   크라비  ›',function(){go('hunt')},gold,20)
}
function roles(){
 ocean();titleBar('90초 결투  /  생존 시 남은 체력 비율로 승부',function(){leave()});
 for(var j=0;j<2;j++)(function(i){
 var x=50+441*i,c=i?'#ff986a':aqua;
 tag(x,89,419,293,c,ink);
 text(i?'02    /    COMMAND':'01    /    HERO',x+37,125,15,ink,'left');
 text(i?'전략가':'영웅',x+36,176,37,ink,'left');
 text(i?'병사를 소환해':'처치하며 성장해',x+36,226,18,ink,'left',true);
 text(i?'영웅을 쓰러뜨려라':'대장을 쓰러뜨려라',x+36,251,18,ink,'left',true);
 pirate(x+299,245,1.85,i,true,0,0,0);
 tag(x+30,304,137,46,ink);text('선택   ›',x+99,328,20);
 zone(x,89,418,293,function(){side=i;kit=0;go('pick')})
 })(j);
 btn(337,411,286,44,'상대 난이도     '+(hard?'노련한 선장':'초보 선원')+'   ↻',function(){hard=!hard},milk,17)
}
function pick(){
 ocean();titleBar((side?'전략가':'영웅')+'  /  직업 선택',function(){if(online)leave();else go(hunt?'hunt':voyage?'chart':'roles')});
 var a=Tide.jobs[side*4+kit],accent=[aqua,gold,'#a0dcff','#ff9574'][kit],key=kit+side*4;
 rim(35,73,342,370,wash(35,73,342,370,'#214054','#0b1b2e'),gold,2);
 g.save();g.beginPath();g.rect(42,80,328,302);g.clip();
 var glow=g.createRadialGradient&&g.createRadialGradient(203,215,8,203,215,162);
 if(glow){glow.addColorStop(0,accent);glow.addColorStop(1,'#14334a');box(42,80,328,302,glow)}
 for(var v=0;v<16;v++)at(205,215,1,v*Math.PI/8,function(){poly([0,0,230,5,230,25],'#ffffff0d')});
 oval(204,217,121,121,null,'#fff1cc66',2);
 oval(204,217,130,130,null,'#fff1cc52',1);
 pirate(204,231,1.9,side,false,0,0,key);g.restore();
 tag(50,86,95,28,ink);text(side?'함대 지휘':'직접 조작',97,100,15,accent);
 rim(48,321,315,60,'#0b2033',null);text(a[0],204,340,28,milk);
 text('체력 '+Math.round(a[4]*(side?8:2.3)*(side&&voyage?(floorNo===100?1.2:.81):1))+'     /     사거리 '+a[5],204,368,16,accent);
 if(voyage)text(side?'포격 후 금빛에 다시 눌러 기폭':'3타 뒤  ·  청록은 방어, 금빛은 강타',204,409,18,gold);
 else if(online&&!host)text('상대가 전장을 선택합니다',204,409,16,milk);
 for(var i=0;i<4;i++)(function(j){
 var x=397+264*(j%2),y=80+85*Math.floor(j/2),k=4*side+j,on=kit===j;
 rim(x,y,250,73,wash(x,y,250,73,on?'#355659':'#1c3547',on?'#173645':'#0e2034'),on?accent:'#486073',on?3:1);
 if(on){box(x+6,y+13,4,47,accent);star(x+229,y+16,8,accent)}
 pirate(x+49,y+40,.55,side,false,0,0,k);
 text(Tide.jobs[k][0],x+90,y+25,20,on?accent:milk,'left');
 text(['회피 반격','관통 사격','범위 제어','연속 강타','기동전','피해 감소','아군 회복','연쇄 포격'][k],x+90,y+51,16,'#bad2de','left');
 zone(x,y,252,72,function(){if(!meReady)kit=j})
 })(i);

 tag(397,257,516,92,ink);text(a[1],422,284,20,gold,'left');text(voyage&&!side&&kit===0?'공격 직전 회피 → 1.8초 안에 돌진 베기':voyage&&!side&&kit===2?'끌어서 2.4초간 감속과 반복 피해를 주는 폭풍 설치':voyage&&!side&&kit===3?'돌진 적중 시 회복하고 1.2초 안에 다시 눌러 마무리':voyage&&!side&&kit===1?'보스와 병사를 관통하거나 단독 보스를 멀리서 맞히세요.':a[2],422,320,16,milk,'left');text(a[3],889,285,15,aqua,'right');
 if(!voyage&&(!online||host))btn(55,392,293,43,['해변 · 기본','화산 · 중앙 폭발','설원 · 중앙 회복'][terrain]+'  ↻',function(){if(!meReady)terrain=(terrain+1)%3},milk,17);
 btn(397,368,515,66,online&&meReady?'상대 선택 대기 중…':'전투 시작     ›',function(){
 var enemy=Math.floor(Math.random()*4);
 if(voyage)raidStart();else if(!online)start(side?enemy:kit,side?kit:enemy);
 else if(!meReady){meReady=true;if(host)beginNet();else wire.sure({m:match,pick:kit})}
 },aqua,24)
}

function lobbyView(){
 ocean();titleBar('실시간 대전  /  1 대 1',function(){leave()});
 tag(133,92,695,323,ink);
 if(screenId==='waiting'){text(phase,480,147,23);text(code||'···',480,228,62,gold);text('서로 다른 두 기기에서 접속하세요',480,296,17);btn(356,339,248,48,'대기 취소',function(){leave()},milk)}
 else if(screenId==='enter'){text(viewing?'관전 코드를 입력하세요':'친구의 방 코드를 입력하세요',480,158,25);btn(360,320,240,53,'입장하기',function(){if(/^[a-z0-9]{3,8}$/i.test(field.value.trim()))lobby('join');else field.focus()})}
 else{
 text('3판 2선승  /  이달의 기기 등급   '+tier()+'   '+rating,480,137,19);
 btn(260,171,440,48,'방장 역할     '+(side?'전략가':'영웅')+'   ↻',function(){side=1-side},milk);
 btn(260,238,216,54,'빠른 대전',function(){lobby('quick')});btn(485,238,215,54,'등급전',function(){lobby('rank')},gold);
 btn(260,310,157,50,'친구 방 만들기',function(){lobby('create')},aqua,18);
 btn(421,310,148,50,'코드로 입장',function(){viewing=false;go('enter')},aqua,18);
 btn(575,310,125,50,'관전',function(){viewing=true;go('enter')},milk,18);text(notice||'등급전은 기기별 월간 점수 · 친구전은 미반영',480,391,16,gold)
 }}
function finish(){if(s.trip){recap();return}
 ocean();var win=s.over===side+1;
 tag(99,43,762,387,ink);
 oval(271,228,124,124,win?gold:'#87a6a2');pirate(274,238,2.15,side,false,0,win,kit+side*4);
 text(win?'승리!':'패배',594,116,61,win?gold:milk);text(s.reason,594,176,23);
 text('준 피해  '+s.damage[side]+'     받은 피해  '+s.damage[1-side]+'     '+Math.ceil(s.t/30)+'초',594,224,18,aqua);
 text('영웅 Lv.'+(1+s.path.length)+'    /    소환·진화 '+s.calls+'회',594,202,15,gold);text(online?('시리즈   '+season[0]+' : '+season[1]+'     /    기기 점수 '+rating):'이 기기 누적     '+record[0]+'승   '+record[1]+'패',594,259,15,milk);btn(180,356,184,46,'다시 보기',watch,milk,17);
 if(!online||wire)btn(422,289,350,53,online?(again?'상대 응답 대기 중':otherAgain?'재대전 수락 · 역할 교대':(Math.max.apply(null,season)===2?'새 시리즈':'역할 교대 · 다음 판')):'다시 도전',function(){if(online){again=true;wire.sure({m:match,again:1});nextNet()}else start(s.role,s.cap,s.map)});
 else text('상대가 떠났습니다',594,314,18);
 btn(423,358,166,43,'처음으로',function(){leave()},milk,17);
 if(!online)btn(600,358,173,43,'역할 바꾸기',function(){side=1-side;kit=0;go('pick')},aqua,17)
}




var voyage=false,floorNo=1,logbook=[0,0],season=[0,0],rating=1000,seasonKey='sea.'+new Date().toISOString().slice(0,7),saved=true;
function readPort(key,def){try{return (function(v){return v===null?def:v})(JSON.parse(localStorage.getItem(key)))}catch(e){return def}}
function savePort(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch(e){saved=false}}
logbook=readPort('ew.towers',logbook);rating=readPort(seasonKey,1000);
var haptics=readPort('ew.vibe',true),calm=readPort('ew.calm',!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)),lastDraw=0,historyFrames=[],replayAt=0;
function chart(){
 ocean();titleBar(side?'수성의 탑  /  요새를 지켜라':'통곡의 탑  /  섬을 탈환하라',function(){leave()});
 var b=Math.floor(((floorNo-1)%100)/10),hi=logbook[side]+1;
 var points=[[86,297],[183,215],[94,122],[239,109],[319,195],[270,304],[409,298],[510,224],[396,111],[528,110]];
 g.setLineDash([6,7]);poly(points.flat(),null,milk,3);g.setLineDash([]);
 points.forEach(function(p,i){
 var open=i*10<hi;
 if(painted('isles')){
 if(i===b)oval(p[0],p[1]+12,48,23,'#ffd45977',gold,3);
 g.save();g.globalAlpha=open?1:.7;tile('isles',i,p[0],p[1]-7,i===b?97:84);g.restore()
 }
 tag(p[0]-38,p[1]+23,76,22,ink);
 text((i*10+1)+'–'+(i*10+10),p[0],p[1]+34,15,i===b?gold:milk);
 if(open){zone(p[0]-45,p[1]-45,90,90,function(){floorNo=Math.min(hi,i*10+10)})}
 });
 tag(591,78,347,314,ink);
 text(floorNo>100?'무한 심연   +'+(floorNo-100):Sea.islands[b],763,116,29,gold);
 text(floorNo+'층    '+(floorNo%10?Sea.rule[(floorNo-1)%10]:Sea.names[b]),763,158,21);
 text(floorNo===10?(side?'닻을 눌러 집게를 묶어라.':'집게가 닫히기 전에 붉은 띠를 벗어나라.'):side?(floorNo<=35&&floorNo%10&&floorNo%10!==8?'첫 적을 쓰러뜨리면 증원이 온다.':'침공 함대가 접근한다. 방어탑을 세워라.'):Sea.story[b].split('. ')[0],763,204,16,aqua);
 text(floorNo===10?'껍질이 깨지면 받는 피해가 두 배가 된다.':side?(floorNo<=35&&floorNo%10&&floorNo%10!==8?'표시된 원을 눌러 병력을 보내라.':'대장 곁의 방패병이 피해를 줄인다.'):Sea.story[b].split('. ')[1]||'섬의 주인을 쓰러뜨려라.',763,231,16);
 text('보스  '+Sea.names[b]+'    ·    공격 +'+Math.round(b*(side?4.8:3.2))+'%',763,270,16,gold);
 btn(617,308,288,57,'직업 선택    ›',function(){go('pick')},aqua);
 for(var j=0;j<10;j++)(function(k){
 var n=10*b+k+1;
 btn(23+65*k,407,61,50,''+n,function(){if(n<=hi)floorNo=n},n===floorNo?gold:n<=hi?milk:'#407a86',18)
 })(j);
 btn(696,407,239,50,hi>100?'심연  +'+(hi-101+1):'이어서   '+hi+'층',function(){floorNo=hi},gold);
 text(saved?'점령   '+logbook[side]+'층    /    100층 돌파 후 심연 개방':'저장 공간 부족 · 기기 저장 실패',284,379,16,milk)
}
function raidStart(){
 var enemy=(floorNo+Math.floor(floorNo/10))%4;
 start(side?enemy:kit,side?kit:enemy,Math.floor((floorNo-1)/10)%3)
}
function raidResult(win){
 var f=s.trip.f;
 if(win&&s.trip.crab){
 var c=s.trip.crab,old=trophies[side]||{};
 c.stars=1+(c.breaks>=2?1:0)+(c.misses===0&&c.breaks?1:0);
 trophies[side]={best:Math.min(s.t,old.best||s.t),stars:Math.max(old.stars||0,c.stars)};savePort('ew.harbor83',trophies)
 }
 if(hunt)return;
 if(win&&f>logbook[side]){logbook[side]=f;savePort('ew.towers',logbook)}
}
function recap(){
 var win=s.over===side+1,f=s.trip.f;
 ocean();tag(116,51,725,370,ink);
 var accent=win?gold:'#ff9071';
 oval(249,176,80,80,wash(169,96,160,160,'#235873','#101d32'),accent,2);
 pirate(249,196,1.26,side,false,0,0,kit+side*4);
 text(Tide.jobs[kit+side*4][0],249,280,19,milk);
 text((side?'수성의 탑':'통곡의 탑')+'   /   '+f+'층',565,103,20,aqua);
 text(hunt?(win?'갑각왕 격파':'도전 실패'):win?(f===100?'태초의 봉인 해제':side?'방어 성공':'점령 성공'):'패배',565,150,42,accent);
 text(s.trip.crab?('집게 저지 '+s.trip.crab.breaks+'회    ·    실패 '+s.trip.crab.misses+'회    ·    훈장 '+(s.trip.crab.stars||0)+'/3'):win?(f===100?'무한 심연이 열렸습니다':f%10?'다음 항로를 발견했습니다':Sea.names[s.trip.b]+' 격파'):side?'방패병을 대장 근처에 배치해 보세요':'위험 구역을 벗어나며 반격하세요',565,198,17);
 text('전투 '+(s.t/30).toFixed(1)+'초     ·     피해 '+s.damage[side]+(side?'     ·     소환 '+s.calls+'회':'     ·     최고 '+(s.best||0)+'연타')+'     ·     '+(saved?(hunt?'탑 진행도 유지':'이 기기에 진행도 저장'):'저장 실패'),565,237,15,aqua);
 if(!s.trip.crab)text((side?'기폭':'추가타')+' 적중  '+(s.accents||0)+'회      정타  '+(s.clean||0)+'회'+(side?'':'      방어 '+(s.savedHp||0)),565,278,17,gold);if(s.trip.crab)for(var si=0;si<3;si++)star(527+si*38,278,15,si<s.trip.crab.stars?gold:'#53697a');btn(179,326,177,53,hunt?'도전 목록':'항해도',function(){go(hunt?'hunt':'chart')},milk);
 btn(367,326,196,53,'다시 보기',watch,aqua);
 btn(574,326,208,53,win&&!hunt?'다음 층  ›':'다시 도전',function(){if(win&&!hunt)floorNo=f+1;raidStart()})
}
function watch(){if(!historyFrames.length||again)return;replayAt=0;go('replay')}
function watchView(){
 var hold=s,prev=ghost,keep=lastFX,old=quit;quit=false;
 s=historyFrames[Math.min(historyFrames.length-1,Math.floor(replayAt))];lastFX=Infinity;ghost=null;board();
 s=hold;ghost=prev;lastFX=keep;quit=old;buttons=[];
 box(0,345,960,135,ink);text('다시 보기    /    '+Math.floor(replayAt/6)+'초',200,408,22);
 box(341,405,316,6,sea);box(341,405,316*replayAt/historyFrames.length,6,gold);
 btn(702,378,213,55,'결과로',function(){go('result')},milk)
}
function beast(u,b){
 if(b.trip.b&&painted('beasts')){tile('beasts',b.trip.b,u.x,u.y-10-(u.sw?6:0),u.sw?115:99);return}if(b.trip.crab){var cc=b.trip.crab;harborCrab(u.x,u.y,.79,b.t,cc.due?1-(cc.due-b.t)/(cc.due-cc.start):0,cc.open>b.t,Math.floor(footwork[u===b.hero?8:9].phase*8),cc.count&&b.t-cc.due>=0&&!cc.due&&b.t-cc.start<(b.trip.k?72:43)-(cc.hot?9:0)+4);return}
 var a=b.trip,t=b.t,ix=a.b,x=u.x,y=u.y,col=Sea.color[ix],k=.79+.07*a.phase;
 if(t<23)k*=.65+.35*t/23;
 var swing=u.sw?u.sw*.12:0;
 at(x,y,k,u.hit?.08:0,function(){
 oval(0,24,46,12,'#63312055');
 for(var i=0;i<(ix===3?6:2);i++){
 var dir=i%2?1:-1;
 at(dir*(24+i*2),4,1,dir*(.45+swing+Math.sin(t/8+i)*.15),function(){
 path('M0 0Q3 34 20 20L14 34Q-9 42 -9 4Z',col,ink,3)
 })
 }
 egg(0,0,1.7,col);
 for(var j=-1;j<2;j+=2){
 at(j*29,1,1,j*(swing+.13*Math.sin(t/6)),function(){
 if(ix===0||ix===7)path('M0 10Q-22 -5 -13 -25L-2 -14L9 -27Q22 5 0 10',col,ink,3);
 else if(ix!==3)path('M0 8L-11 -11L-18 -30L0 -22L14 -32L11 -4Z',col,ink,3);
 })
 }
 if(ix===9||ix===8)path('M-24 -26L-27 -49L-10 -39L0 -56L11 -38L30 -48L23 -25Z',a.phase===3?red:gold,ink,3);
 else if(ix===2||ix===4)path('M-37 -22L-43 -42L-18 -37L0 -50L18 -37L43 -42L37 -22Z',ink);
 else if(ix!==0)poly([-23,-22,0,-50,22,-22],col,ink,3);
 path('M-25 -10L-4 -4L-12 4L-22 0ZM25 -10L4 -4L12 4L22 0Z',ink);
 poly([-10,8,0,2,10,8,0,17],gold,ink,2)
 });
 box(x-36,y-53,72,7,ink);box(x-36,y-53,72*u.hp/u.max,7,red)
}
function hazards(b){
 var a=b.trip;
 a.w.forEach(function(z){warn(z[0],z[1],z[2],Math.min(.99,Math.max(.02,1-(z[3]-b.t)/46)))});
 if(a.tower&&a.tower.hp){var p=a.tower;drawFort(p,b)}
 if(a.crab){crabZone(b);return}if((a.open&&b.t<65||!a.j)&&!(b.call>b.t)){tag(310,55,340,32,ink);text(a.f+'층   '+(a.j?Sea.rule[(a.f-1)%10]:Sea.names[a.b]+(a.b===9?'   '+a.phase+'단계':'')),480,71,17,gold)}
}

function setSail(k){side=k;voyage=true;kit=0;floorNo=logbook[k]+1;go('chart')}

var tvLink,tvCode='',tvLive=false,viewing=false,tvState=null,tvTick=-1;
function stopTV(){if(tvLink)tvLink.close();tvLink=null;tvCode='';tvLive=false;tvState=null;tvTick=-1}
function broadcast(final){
 if(!tvLive||viewing||!s||(!final&&s.t>=tvTick&&s.t-tvTick<6))return;
 tvTick=s.t;tvLink.sure({view:s})
}
function tune(c){
 stopTV();
 if(c){phase='관전 연결 중';code=c;go('waiting')}
 tvLink=channel(function(k,v){
 if(k==='fail'){stopTV();if(c)leave('관전이 종료되었습니다');return}
 if(k==='code')tvCode=v;
 if(k==='start'){tvLive=true;if(c){phase='다음 전투를 기다리는 중'}else if(screenId==='play')broadcast(true)}
 if(k==='data'&&c&&v&&v.view&&v.view.hero&&v.view.chief&&Array.isArray(v.view.teams)&&v.view.teams.length===5){tvState=v.view;if(screenId!=='tv')go('tv')}
 },true);
 tvLink.open(c?'join':'create',c)
}
function tvView(){
 var old=s,prev=ghost,fx=lastFX,role=side;
 try{s=tvState;side=0;ghost=null;lastFX=Infinity;g.save();board()}
 catch(e){tvState=null}
 finally{g.restore();s=old;ghost=prev;lastFX=fx;side=role}
 buttons=[];box(0,342,960,138,ink);
 text(!tvState?'관전 신호 대기':tvState.over?(tvState.over===1?'영웅 승리':'전략가 승리'):'실시간 관전    /    '+tvCode,480,408,26,gold);
 btn(855,7,92,37,'나가기',function(){leave()},milk,15)
}
