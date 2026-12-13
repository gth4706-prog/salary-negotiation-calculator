'use strict';
function ring(x,y,r,k,c){g.beginPath();g.arc(x,y,r,-1.571,-1.571+6.283*Math.max(.001,k));fill(null,c,4)}
function warn(x,y,r,k){oval(x,y,r,r,'#a22d222a','#a3362a',2);ring(x,y,r,k,red)}
var colors=['#2558a7','#13775f','#8150bc','#bd4838','#c94530','#455678','#338979','#8e3d67'];
function fighter(u,b){
 if(!u.hp)return;
 var h=u===b.hero,boss=u===b.chief,c=h?aqua:red,i=h?b.role:boss?4+b.cap:4,st=h?u.dx||u.dy:u.mark||Tide.d(b.hero,u)>145;
 var j=u.hit>=6?5:u.hit===5?3:0;
 oval(u.x,u.y+17,boss||h?32:21,10,'#89562266');
 if(u.id===b.lock)oval(u.x,u.y+16,35,13,null,ink,3);
 if(u.inv||(!h&&b.guard))oval(u.x,u.y-3,37,40,'#38b6ff28',blue,3);
 pirate(u.x+(h?-j:j),u.y+(j?2:0),boss||h?.63:.43,!h,h?Tide.nearest(b).x<u.x:b.hero.x<u.x,st&&!u.hit?time*15:0,u.sw>0,i);
 var w=h||boss?62:42;
 box(u.x-w/2,u.y-47,w,6,ink,ink,2);box(u.x-w/2,u.y-47,w*u.hp/u.max,6,c);
 if(!h){oval(u.x-w/2-7,u.y-44,11,11,ink);text(boss?'장':u.id?'B':'A',u.x-w/2-7,u.y-44,14,milk)}
}
function impact(f){
 if(!audio||!sound)return;
 var big=f[7],t=audio.currentTime,n=audio.createBuffer(1,Math.floor(audio.sampleRate*(big?.105:.048)),audio.sampleRate),a=n.getChannelData(0);
 for(var i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,4)*.28;
 var src=audio.createBufferSource(),filter=audio.createBiquadFilter();filter.frequency.value=big?1700:3300;src.buffer=n;src.connect(filter);filter.connect(audio.destination);src.start(t);beep(big?145:236,big?.22:.11,'triangle',big?38:83)
}
function board(){
 var b=ghost||s,h=b.hero,c=b.chief,job=Tide.jobs[b.role],i;
 ocean();shore();
 oval(480,225,143,110,null,'#c6905366',3);oval(480,225,137,105,null,'#c6905355',2);
 at(480,225,.9,.1,function(){path('M-38 -12L-30 32L30 32L39 -12L14 2L0 -30L-14 2Z','#b0773630')});
 var units=b.teams.concat(c);
 units.forEach(function(u){if(!u.hp)return;if(u.mark&&Tide.d(u,{x:u.tx,y:u.ty})>9){g.setLineDash([5,6]);poly([u.x,u.y,u.tx,u.ty],null,ink,2);g.setLineDash([]);oval(u.tx,u.ty,9,9,red,ink,2)}if(u.wind)warn(u.ax,u.ay,u.rad,1-u.wind/10)});
 b.blasts.forEach(function(v){warn(v[0],v[1],v[3],1-v[2]/36);icon(3,v[0],v[1],.7,ink)});
 if(cast&&cast.k===2&&b.role===1){var ang=Math.atan2(cast.dy,cast.dx);at(h.x,h.y,1,ang,function(){box(0,-18,425,36,'#1363ac55')})}
 units.concat(h).sort(function(a,b){return a.y-b.y}).forEach(function(u){fighter(u,b)});
 s.fx.forEach(function(f){
 if(f[0]>lastFX){impact(f);lastFX=f[0]}
 var a=(s.t-f[1])/15,x=f[4],y=f[5],col=f[8]===3?'#9b2618':'#12364e';
 if(a<.36){
 if(Math.hypot(f[2]-x,f[3]-y)>145)poly([f[2],f[3],x,y],null,f[8]===3?red:blue,3);
 else at(x,y,f[7]?1.3:.85,Math.atan2(y-f[3],x-f[2]),function(){path('M-24 -30Q26 -8 -14 31Q7 -2 -24 -30',f[8]===3?red:milk,ink,1.5)})
 }
 g.save();g.globalAlpha=Math.min(1,2-2*a);text('-'+f[6],x+24,y-24-46*a,f[7]?27:19,col);g.restore()
 });
 box(0,0,960,55,ink);
 function hp(u,x,name,col){text(name,x,17,18,col,'left');text(u.hp+' / '+u.max,x+272,17,16,milk,'right');box(x,33,272,10,'#334d58');box(x,33,272*u.hp/u.max,10,col)}
 hp(h,24,job[0],aqua);hp(c,561,Tide.jobs[b.cap+4][0],'#ff8966');
 tag(405,0,146,55,gold);text(Math.ceil((1800-b.t)/30)+'초',478,28,30,ink);btn(855,7,92,37,'나가기',function(){quit=true;drag=cast=null;if(!side)order(0,0,0)},milk,15);
 if(online||diag)text((online?route+' '+rtt+'ms':'연습'),352,26,13,milk);
 box(0,398,960,82,ink);
 if(side){
 [0,1,4].forEach(function(k,j){var u=k===4?c:b.teams[k];btn(12+105*j,409,100,55,k===4?'대장':k===0?'A 근접':'B 원격',function(){if(u.hp){selected=k;aim=-1}},!u.hp?'#677985':selected===k&&aim<0?gold:milk,17)});
 text(aim===2?'포격할 지점을 누르세요':'이동할 곳을 누르세요',475,439,18,milk);
 [2,3].forEach(function(k,j){btn(628+161*j,404,155,65,b.cd[k]?(b.cd[k]/30).toFixed(1)+'초':j?Tide.jobs[4+b.cap][1]:'포격',function(){if(!b.cd[k]){if(j)order(3,0,0);else aim=aim<0?2:-1}},b.cd[k]?'#6c8a90':aim===k?gold:'#ffad85',19)})
 }else{
 var x=drag?drag.x:117,y=drag?drag.y:387;
 oval(x,y,51,51,'#09283599',milk,2);oval(x+(drag?drag.dx:0),y+(drag?drag.dy:0),23,23,aqua,ink);
 text(b.miss>b.t?'조금 더 가까이!':b.lock<0?'자동 공격   /   적을 탭해 집중 공격':'집중 공격   /   다시 탭하면 해제',375,426,18,gold);
 text('왼손 드래그 이동     ·     오른손 스킬',375,454,15,milk);
 if(b.lock>=0)btn(533,410,89,53,'해제',function(){order(4,b.lock,0)},milk,16);
 for(i=0;i<3;i++){
 var xx=684+i*110,cd=b.cd[i],on=i===2?b.power>=100:!cd;
 oval(xx,420,49,49,on?i===2?gold:aqua:'#45616e',ink,4);
 if(i===2)ring(xx,420,45,b.power/100,gold);
 text(i===0?'회피':i===1?job[1]:'필살기',xx,409,17,on?ink:milk);
 text(i===2?b.power+'%':cd?(cd/30).toFixed(1)+'초':'준비',xx,435,15,on?ink:milk)
 }
 }
 if(b.call>b.t||b.t>1350&&b.t<1400||online&&!host&&performance.now()-netAt>1600){tag(345,61,270,34,ink);text(b.call>b.t?Tide.jobs[4+b.cap][1]:b.t>1350&&b.t<1400?'결전 · 피해 1.5배':'연결 확인 중',480,79,17,gold)}
 if(quit){buttons=[];box(0,0,960,480,'#06161fb0');tag(270,147,420,186,ink);text('이번 판을 끝낼까요?',480,200,24);btn(315,247,155,47,'계속',function(){quit=false},aqua);btn(490,247,155,47,'나가기',function(){leave()},milk)}
}

function draw(){
 buttons=[];
 if(screenId==='home')portHome();else if(screenId==='roles')roles();else if(screenId==='pick')pick();else if(screenId==='play')board();else if(screenId==='result')finish();else lobbyView()
}
function frame(now){
 time=now/1000;
 if(screenId==='play'&&(!quit||online)){
 if(!side&&(drag||Object.keys(keys).length))steer(false);var delta=Math.min(150,now-stamp);clock+=delta;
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
 if(side){if(p.y<405){order(aim<0?selected:aim,p.x,p.y);aim=-1}return}
 if(p.x>630&&p.y>364&&!cast){
 canvas.setPointerCapture(e.pointerId);
 cast={id:e.pointerId,k:p.x<739?1:p.x<849?2:3,x:p.x,y:p.y,dx:0,dy:0};return
 }
 var all=state.teams.concat(state.chief);
 for(i=0;i<all.length;i++)if(all[i].hp&&Tide.d(p,all[i])<39&&p.x>335){order(4,i,0);return}
 if(!drag){canvas.setPointerCapture(e.pointerId);drag={x:p.x,y:p.y,dx:0,dy:0,id:e.pointerId}}
};
canvas.onpointermove=function(e){
 var a=cast&&cast.id===e.pointerId?cast:drag;
 if(!a||a.id!==e.pointerId||quit)return;
 var p=loc(e),v=Tide.d(p,a),r=Math.min(1,36/(v||1));
 a.dx=(p.x-a.x)*r;a.dy=(p.y-a.y)*r;
 if(a===drag){if(v>=6)a.moved=true;steer(false)}
};
function lift(e){
 if(cast&&cast.id===e.pointerId){
 if(e.type==='pointerup')use(cast.k,cast.dx,cast.dy);cast=null
 }
 if(drag&&drag.id===e.pointerId){var tapX=drag.x,tapY=drag.y,moved=drag.moved;drag=null;steer(true);if(!moved&&e.type==='pointerup'){(ghost||s).teams.concat((ghost||s).chief).forEach(function(u){if(u.hp&&Tide.d(u,{x:tapX,y:tapY})<38)order(4,u.id,0)})}}
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=lift;
window.addEventListener('keydown',function(e){if(screenId!=='play'||side||e.repeat)return;var k=e.key.toLowerCase();keys[k]=1;if(k===' '||k==='q'||k==='e')use(k===' '?1:k==='q'?2:3);else steer(true)});
window.addEventListener('keyup',function(e){delete keys[e.key.toLowerCase()];steer(true)});
window.addEventListener('blur',function(){drag=cast=null;keys={};steer(true)});
field.onkeydown=function(e){if(e.key==='Enter'&&/^[a-z0-9]{3,8}$/i.test(field.value.trim()))lobby('join')};
requestAnimationFrame(frame);


