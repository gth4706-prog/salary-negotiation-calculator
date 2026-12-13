'use strict';
var screenId='home',buttons=[],side=0,kit=0,hard=false,s,online=false,wire,host,code='',phase='',route='WS',rtt=0,notice='',audio,sound=true,match=0,stamp=0,clock=0,lastFX=0,ready=false,remoteKit,again=false,otherAgain=false,meReady=false,opReady=false,recv=0,seq=0,orders=[],lag=0,lastSnap=0,netAt=0,ghost,drag,tap,selected=0,aim=-1,quit=false,diag=/diag=1/.test(location.search),field=document.querySelector('input'),record=[0,0];
function jobId(n){return Number.isInteger(n)&&n>=0&&n<4?n:0}
try{sound=localStorage.getItem('tide.sfx')!=='off';record=JSON.parse(localStorage.getItem('tide.legion')||'[0,0]')}catch(e){}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js?v=700',{updateViaCache:'none'}).catch(function(){});
function beep(f,d,n,v){
 if(!sound||!audio)return;
 var o=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime;
 o.type=n||'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(v||f*.6,t+d);a.gain.setValueAtTime(.075,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(audio.destination);o.start(t);o.stop(t+d)
}
function chime(win){[0,1,2,3].forEach(function(i){setTimeout(function(){beep((win?[440,554,659,880]:[392,330,262,196])[i],.32,'triangle')},i*95)})}
function go(k){screenId=k;cast=null;keys={};lastDir='';buttons=[];drag=tap=null;quit=false;aim=-1;selected=4;field.style.display=k==='enter'?'block':'none';if(k==='enter'){field.value='';field.focus()}draw()}
function leave(msg){if(wire)wire.close();wire=null;online=false;ready=false;notice=msg||'';go(msg?'lobby':'home')}
var terrain=0;function start(p,q,map){selected=4;s=Tide.make(p,q,map===undefined?terrain:map);s.easy=online||hard?0:side+1;ghost=null;lastSnap=lastFX=seq=recv=clock=lag=0;orders=[];stamp=performance.now();netAt=stamp;again=otherAgain=false;go('play');beep(390,.24,'triangle',780)}
function result(){
 if(screenId==='result')return;
 var win=s.over===side+1;record[win?0:1]++;try{localStorage.setItem('tide.legion',JSON.stringify(record))}catch(e){}
 go('result');chime(win)
}
function pack(){wire.send({m:match,s:JSON.parse(JSON.stringify(s,function(k,v){return typeof v==='number'?Math.round(v*100)/100:v})),a:recv})}
function sendOrders(){if(orders.length)wire.send({m:match,o:orders.slice(0,14)})}
function beginNet(){
 if(!host||!meReady||!opReady||ready)return;
 ready=true;match++;wire.sure({play:match,map:terrain,h:side,p:side?remoteKit:kit,q:side?kit:remoteKit});start(side?remoteKit:kit,side?kit:remoteKit)
}
function nextNet(){
 if(!again||!otherAgain)return;
 side=1-side;again=otherAgain=ready=meReady=opReady=false;kit=0;go('pick')
}
function network(k,v){
 if(k==='code')code=v;
 if(k==='host')host=v;
 if(k==='path')route=v;
 if(k==='rtt')rtt=v;
 if(k==='fail'){if(screenId==='result'){wire.close();wire=null;otherAgain=false;return}leave(v);return}
 if(k==='paired')phase='상대 발견 · 출항 준비 중';
 if(k==='start'){match=0;side=host?side:1;ready=opReady=meReady=false;if(host)wire.sure({seat:side});else phase='역할 배정 중';if(host)go('pick')}
 if(k!=='data'||!v)return;
 if(v.seat!==undefined&&!host&&screenId==='waiting'){side=v.seat?0:1;go('pick')}
 if(v.pick!==undefined&&host&&screenId==='pick'&&v.m===match){remoteKit=jobId(v.pick);opReady=true;beginNet()}
 if(v.play===match+1&&!host&&meReady&&screenId==='pick'){match=v.play;side=v.h?0:1;ready=true;start(jobId(v.p),jobId(v.q),v.map)}
 if(v.resync&&host&&screenId==='play'){wire.sure({m:match,s:s,a:recv});return}if(v.m!==match)return;
 if(v.again){otherAgain=true;nextNet()}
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
function lobby(mode){
 code='';route='WS';rtt=0;phase=mode==='quick'?'빠른 대전 · 상대를 찾는 중':'친구에게 방 코드를 알려 주세요';online=true;wire=channel(network);go('waiting');wire.open(mode,field.value.toUpperCase().trim())
}
function order(k,x,y){
 var a=[k,Math.round(x),Math.round(y)];
 if(online&&!host){if(orders.length>=45)return;orders.push([++seq].concat(a));Tide.order(ghost||s,side,a);sendOrders()}
 else Tide.order(s,side,a)
}
function zone(x,y,w,h,fn){buttons.push({x:x,y:y,w:w,h:h,f:fn})}
function btn(x,y,w,h,t,fn,c,n){
 tag(x,y+4,w,h,'#081e29');tag(x,y,w,h,c||gold,ink);text(t,x+w/2,y+h/2+1,n||20,c===red||c===blue?milk:ink);zone(x,y,w,h,fn)
}
function titleBar(label,back){
 box(0,0,960,58,ink);text(label,480,31,23);text('EGG WAR   /   II',930,31,14,gold,'right');btn(19,8,103,38,'‹  돌아가기',back,milk,16)
}
function portHome(){
 ocean();
 oval(716,242,277,263,'#0b5366');oval(716,242,251,239,'#fde39b');oval(716,242,232,222,'#ffad4b');
 for(var i=0;i<18;i++)at(716,242,1,i*.349,function(){poly([0,0,213,-24,213,24],'#ffbf57')});
 palm(930,240,2.2,.6);boat(662,370,1.55);pirate(793,251,2.65,1,true,0,0,0);pirate(544,294+Math.sin(time*2)*4,2.54,0,false,0,0,0);
 text('VS',669,144,55,ink);
 poly([0,0,450,0,365,480,0,480],ink);
 text('계란들의 전쟁     /     90초 결투',45,53,17,aqua,'left');
 at(43,131,1,-.065,function(){text('EGG WAR',3,7,72,'#041c2b','left');text('EGG WAR',0,0,72,milk,'left');text('II',307,0,72,gold,'left')});
 text('군단의 격돌',44,204,42,gold,'left');
 btn(39,260,303,62,'혼자 플레이     ›',function(){go('roles')},gold,24);
 btn(39,337,303,58,'실시간 대전     ›',function(){notice='';go('lobby')},aqua,23);
 btn(42,420,117,37,sound?'소리 켜짐':'소리 꺼짐',function(){sound=!sound;try{localStorage.setItem('tide.sfx',sound?'on':'off')}catch(e){}},milk,15);
 btn(168,420,113,37,'전체 화면',function(){var e=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(e.requestFullscreen)e.requestFullscreen().catch(function(){})},milk,15);
 tag(503,411,412,43,ink);text('영웅 성장   VS   군단 소환',709,433,19)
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
 ocean();titleBar((side?'전략가':'영웅')+'  /  직업 선택',function(){if(online)leave();else go('roles')});
 var a=Tide.jobs[side*4+kit];
 tag(36,79,345,362,side?'#ff996d':aqua,ink);
 pirate(197,234,2.18,side,false,0,0,kit+side*4);
 text(a[0],204,341,32,ink);text('체력 '+Math.round(a[4]*(side?8:2.3))+'    /    사거리 '+a[5],204,374,17,ink);
 for(var i=0;i<4;i++)(function(j){
 var x=397+264*(j%2),y=80+85*Math.floor(j/2),k=4*side+j;
 tag(x,y,252,72,kit===j?gold:milk,ink);pirate(x+46,y+39,.48,side,false,0,0,k);text(Tide.jobs[k][0],x+153,y+38,21,ink);
 zone(x,y,252,72,function(){if(!meReady)kit=j})
 })(i);
 tag(397,257,516,92,ink);text(a[1],422,284,20,gold,'left');text(a[2],422,320,17,milk,'left');text(a[3],889,285,15,aqua,'right');
 if(!online||host)btn(55,392,293,43,['해변 · 기본','화산 · 중앙 폭발','설원 · 중앙 회복'][terrain]+'  ↻',function(){if(!meReady)terrain=(terrain+1)%3},milk,17);
 btn(397,368,515,66,online&&meReady?'상대 선택 대기 중…':'전투 시작     ›',function(){
 var enemy=Math.floor(Math.random()*4);
 if(!online)start(side?enemy:kit,side?kit:enemy);
 else if(!meReady){meReady=true;if(host)beginNet();else wire.sure({m:match,pick:kit})}
 },aqua,24)
}

function lobbyView(){
 ocean();titleBar('실시간 대전  /  1 대 1',function(){leave()});
 tag(133,92,695,323,ink);
 if(screenId==='waiting'){text(phase,480,147,23);text(code||'···',480,228,62,gold);text('서로 다른 두 기기에서 접속하세요',480,296,17);btn(356,339,248,48,'대기 취소',function(){leave()},milk)}
 else if(screenId==='enter'){text('친구의 방 코드를 입력하세요',480,158,25);btn(360,320,240,53,'입장하기',function(){if(/^[a-z0-9]{3,8}$/i.test(field.value.trim()))lobby('join');else field.focus()})}
 else{
 text('먼저 방을 연 사람이 역할을 선택합니다',480,137,19);
 btn(260,171,440,48,'방장 역할     '+(side?'전략가':'영웅')+'   ↻',function(){side=1-side},milk);
 btn(260,238,440,54,'빠른 대전',function(){lobby('quick')});
 btn(260,310,213,50,'친구 방 만들기',function(){lobby('create')},aqua,18);
 btn(487,310,213,50,'코드로 입장',function(){go('enter')},aqua,18);
 text(notice||'친선전 · 전적은 이 기기에만 저장됩니다',480,391,16,gold)
 }}
function finish(){
 ocean();var win=s.over===side+1;
 tag(99,43,762,387,ink);
 oval(271,228,124,124,win?gold:'#87a6a2');pirate(274,238,2.15,side,false,0,win,kit+side*4);
 text(win?'승리!':'패배',594,116,61,win?gold:milk);text(s.reason,594,176,23);
 text('준 피해  '+s.damage[side]+'     받은 피해  '+s.damage[1-side]+'     '+Math.ceil(s.t/30)+'초',594,224,18,aqua);
 text('영웅 Lv.'+(1+s.path.length)+'    /    소환·진화 '+s.calls+'회',594,202,15,gold);text('이 기기 누적     '+record[0]+'승   '+record[1]+'패',594,259,15,milk);
 if(!online||wire)btn(422,289,350,53,online?(again?'상대 응답 대기 중':otherAgain?'재대전 수락 · 역할 교대':'역할 바꿔 재대전'):'다시 도전',function(){if(online){again=true;wire.sure({m:match,again:1});nextNet()}else start(s.role,s.cap,s.map)});
 else text('상대가 떠났습니다',594,314,18);
 btn(423,358,166,43,'처음으로',function(){leave()},milk,17);
 if(!online)btn(600,358,173,43,'역할 바꾸기',function(){side=1-side;kit=0;go('pick')},aqua,17)
}



