'use strict';
function ring(x,y,r,k,c){
 g.beginPath();g.arc(x,y,r,-1.571,-1.571+6.283*Math.max(.001,k));fill(null,c,4)
}
function warn(x,y,r,k){
 oval(x,y,r,r,'#ef34334d',red,2);ring(x,y,r,k,ink);icon(3,x,y,.72,red)
}
function troop(u,i){
 var moving=Tide.d(u,{x:u.tx,y:u.ty})>5&&!u.wind&&!u.stun;
 if(moving){
 g.setLineDash([4,6]);poly([u.x,u.y,u.tx,u.ty],null,ink,2);g.setLineDash([]);oval(u.tx,u.ty,10,10,red,ink,2);text(i?'B':'A',u.tx,u.ty,12)
 }
 for(var j=-1;j<2;j++){
 var x=u.x+20*j,y=u.y-(j?10:0);
 oval(x,y+13,14,6,'#75442266');
 pirate(x,y,j?.29:.43,true,u.x>s.hero.x,moving?time*17+j:0,u.wind>0,i)
 }
 tag(u.x-16,u.y-45,32,20,u.stun?ink:red,ink);text(u.stun?'×':i?'B':'A',u.x,u.y-35,15)
}
function hero(h,lure){
 g.save();if(lure)g.globalAlpha=.48;
 oval(h.x,h.y+14,22,9,'#75442277');oval(h.x,h.y+13,22,9,null,'#00877c',3);
 if(h.inv&&h.inv%5>=3)g.globalAlpha=.68;pirate(h.x,h.y-6,.54,false,h.dx<0,Tide.d(h,{x:h.tx,y:h.ty})>3?time*16:0,h.dash,s.role);
 if(h.inv)ring(h.x,h.y,29,h.inv/39,blue);if(h.hold>=0)egg(h.x-17,h.y-28,.66,gold);
 if(!lure)for(var j=0;j<3;j++)box(h.x-20+14*j,h.y-45,13,6,j<h.hp?aqua:'#43535c',ink,1.6);
 g.restore()
}
function board(){
 var b=ghost||s,h=b.hero,i;
 ocean();shore();
 b.rocks.forEach(rock);
 b.eggs.forEach(function(e,j){
 if(e.taken)return;
 oval(e.x,e.y,38,30,'#fdb12e77',ink,2);oval(e.x,e.y,29,21,'#c87431','#fff0a5',3);egg(e.x,e.y-6+Math.sin(time*4)*3,1.12,gold);star(e.x+17,e.y-24,7,milk)
 });
 if(h.hold>=0){ring(139,233,38,.99,ink);ring(139,233,35,.99,aqua);text('◀',136,235,32,ink)}
 if(b.net){var p=b.net;oval(p.x,p.y,97,97,'#22568944',blue);icon(5,p.x,p.y,2.2,blue);ring(p.x,p.y,97,p.n/95,ink)}
 if(b.bomb)warn(b.bomb.x,b.bomb.y,b.bomb.r,1-b.bomb.n/26);
 b.teams.forEach(function(u){if(u.wind)warn(u.ax,u.ay,70,1-u.wind/10)});
 if(b.lure)hero({x:b.lure.x,y:b.lure.y,tx:b.lure.x,ty:b.lure.y,hold:-1},true);
 b.teams.forEach(troop);hero(h,false);
 if(!side&&!drag&&Tide.d(h,{x:h.tx,y:h.ty})>21){oval(h.tx,h.ty,10,8,null,ink,2);oval(h.tx,h.ty,7,5,null,aqua,3)}
 b.fx.forEach(function(f){
 var a=(b.t-f.t)/f.n,c=/strike|hit|blast|aim|rush/.test(f.k)?red:milk;
 if(f.k==='aim')return;
 g.save();g.globalAlpha=1-a;
 oval(f.x,f.y,f.r*(.22+.78*a),f.r*(.22+.78*a),null,c,7*(1-a)+1);
 for(var j=0;j<10;j++)at(f.x,f.y,1,j*.628,function(){star(f.r*a+8,0,(1-a)*11,c)});
 g.restore()});
 s.fx.forEach(function(f){if(f.id<=lastFX)return;lastFX=f.id;
 if(/get|bank/.test(f.k))beep(530,.29,'triangle',1220);else if(/hit|blast|strike/.test(f.k))beep(137,.2,'sawtooth',31);else beep(276,.13,'triangle',470)});
 box(0,0,960,50,ink);text('선적   '+b.score+' / 2',40,26,20,aqua,'left');text('격퇴   '+b.outs+' / 3',209,26,20,'#ff8760','left');
 tag(412,0,136,56,gold,ink);text(Math.ceil((1800-b.t)/30)+'초',480,28,29,ink);
 text(online?route+'   '+(rtt?rtt+' ms':'연결 중'):hard?'노련한 선장':'초보 선원',791,26,16,milk,'right');
 btn(846,6,99,35,'나가기',function(){quit=true},milk,15);
 box(0,407,960,73,ink);
 if(side){
 for(i=0;i<2;i++)(function(k){btn(15+k*115,416,108,51,k?'B 부대':'A 부대',function(){selected=k;aim=-1},selected===k&&aim<0?gold:milk,18)})(i)
 }else{
 if(drag){oval(drag.x,drag.y,43,43,'#10273788',milk,2);oval(drag.x+drag.dx,drag.y+drag.dy,20,20,aqua,ink)}
 text('알 도둑',33,431,18,aqua,'left');text('드래그 이동  /  탭 목적지',33,455,15,milk,'left',true)
 }
 var msg=side?(aim>=0?skill[aim===2?3:4+s.cap]+' 위치를 찍으세요':(selected?'B':'A')+' 부대 이동 지점을 찍으세요'):h.hold>=0?'왼쪽 배로 돌아오세요':'오른쪽 황금알에 닿으세요';
 text(msg,445,443,19,gold);
 for(i=0;i<2;i++)(function(j){
 var k=side?j+2:j,x=653+150*j,id=side?(j?4+s.cap:3):(j?1+s.role:0),cd=b.cd[k];
 btn(x,412,142,59,'',function(){
 if(cd)return;
 if(side)aim=aim===k?-1:k;
 else if(!j)order(1,h.x+h.dx*130,h.y+h.dy*130);else order(2,h.x,h.y)
 },cd?'#78979b':aim===k?gold:side?'#ff9367':aqua);
 icon(id,x+35,442,.85,ink);text(cd?(cd/30).toFixed(1):skill[id],x+94,442,20,ink)
 })(i);
 if(b.reset||online&&performance.now()-netAt>1700&&!host){
 tag(310,201,340,63,ink);text(b.reset?(h.hp?'선적 성공!':'도둑 격퇴!'):'연결 확인 중…',480,234,28,gold)}
 if(diag)text('tick '+s.t+' / '+orders.length+' / '+route+' '+rtt,480,74,14,ink);
 if(!online&&b.t<95&&!b.reset){tag(295,353,370,39,ink);text(side?'빨간 원 안에 들어오면 자동 공격':'빨간 공격 예고를 보고 질주로 피하세요',480,373,16,milk)}if(quit){buttons=[];box(0,0,960,480,'#06161fb0');tag(270,147,420,186,ink);text('이번 판을 끝낼까요?',480,200,24);btn(315,247,155,47,'계속',function(){quit=false},aqua);btn(490,247,155,47,'나가기',function(){leave()},milk)}
}
function draw(){
 buttons=[];
 if(screenId==='home')portHome();else if(screenId==='roles')roles();else if(screenId==='pick')pick();else if(screenId==='play')board();else if(screenId==='result')finish();else lobbyView()
}
function frame(now){
 time=now/1000;
 if(screenId==='play'&&(!quit||online)){
 var delta=Math.min(150,now-stamp);clock+=delta;
 while(clock>=1000/30&&screenId==='play'){
 clock-=1000/30;
 if(!online||host){
 if(!online)Tide.bot(s,1-side,hard);
 Tide.step(s);
 if(online&&(s.t%(route==='WS'?3:2)===0||s.over))pack();
 if(s.over){if(online)wire.sure({m:match,s:s,a:recv});result()}
 }else{
 if(ghost&&!ghost.over&&ghost.t<s.t+6)Tide.step(ghost);
 if(++lag%3===0)sendOrders();
 if(now-netAt>12000)leave('판정 신호가 12초간 도착하지 않았습니다')
 }
 }
 }
 stamp=now;draw();requestAnimationFrame(frame)
}
function loc(e){var r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*480/r.height}}
canvas.onpointerdown=function(e){
 e.preventDefault();if(!audio)try{audio=new(window.AudioContext||window.webkitAudioContext)()}catch(ignore){}if(audio&&audio.state==='suspended')audio.resume();
 var p=loc(e);
 for(var i=buttons.length-1;i>=0;i--){var b=buttons[i];if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){beep(560,.065);b.f();return}}
 if(quit||screenId!=='play'||p.y<50||p.y>406)return;
 if(side){order(aim<0?selected:aim,p.x,p.y);aim=-1}
 else if(!drag){canvas.setPointerCapture(e.pointerId);drag={x:p.x,y:p.y,dx:0,dy:0,id:e.pointerId,active:false};order(0,p.x,p.y)}
};
canvas.onpointermove=function(e){
 if(!drag||drag.id!==e.pointerId||quit)return;
 var p=loc(e),v=Tide.d(p,drag);if(v<6)return;
 if(drag.at&&performance.now()-drag.at<42)return;drag.at=performance.now();drag.active=true;drag.dx=(p.x-drag.x)*32/v;drag.dy=(p.y-drag.y)*32/v;
 steer()
};
function steer(){if(!drag||!drag.active||quit)return;var h=(ghost||s).hero;order(0,h.x+drag.dx*3,h.y+drag.dy*3)}
setInterval(steer,100);
canvas.onpointerup=canvas.onpointercancel=function(e){if(drag&&drag.id===e.pointerId){var h=(ghost||s).hero;if(drag.active)order(0,h.x,h.y);drag=null}};
field.onkeydown=function(e){if(e.key==='Enter'&&/^[a-z0-9]{3,8}$/i.test(field.value.trim()))lobby('join')};
requestAnimationFrame(frame);

