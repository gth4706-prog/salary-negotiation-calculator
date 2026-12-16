'use strict';
var screenId='home',buttons=[],side=0,kit=0,hard=false,s,online=false,wire,host,code='',phase='',route='WS',rtt=0,notice='',audio,sound=true,match=0,stamp=0,clock=0,lastFX=0,ready=false,remoteKit,again=false,otherAgain=false,meReady=false,opReady=false,recv=0,seq=0,orders=[],lag=0,lastSnap=0,netAt=0,ghost,drag,tap,selected=0,aim=-1,quit=false,diag=/diag=1/.test(location.search),field=document.querySelector('input'),record=[0,0];
function jobId(n){return Number.isInteger(n)&&n>=0&&n<4?n:0}
try{sound=localStorage.getItem('tide.sfx')!=='off';record=JSON.parse(localStorage.getItem('tide.legion')||'[0,0]')}catch(e){}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js?v=9800',{updateViaCache:'none'}).catch(function(){});
function beep(f,d,n,v){
 if(!sound||!audio)return;
 if(typeof sample814==='function'&&sample814(f===560?10:7,.16,Math.pow(f/540,.52),0,.15))return;
 var o=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime;
 o.type=n||'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(v||f*.6,t+d);a.gain.setValueAtTime(.075,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(audio.destination);o.start(t);o.stop(t+d)
}
function chime(win){[0,1,2,3].forEach(function(i){setTimeout(function(){beep((win?[440,554,659,880]:[392,330,262,196])[i],.32,'triangle')},i*95)})}
var peer853=false,peer851=false,peer847=false,waiting847=null,serial847=0,peer846=false,peer836=false,partner817=false,compact833=false,retry833=null;
// Independent snapshots. Keep the first slots immutable for v1. Extend only via the tail object.
var fields833='id x y hp max dx dy atk wind stun slow hit sw mark roll inv combo kind tx ty ax ay rad rank fall rush counter'.split(' ');
function unit833(u){
 var values=[],extra={},bits=0;
 Object.keys(u).forEach(function(k){
  if(fields833.indexOf(k)<0)extra[k]=u[k]
 });
 for(var i=0;i<fields833.length;i++){
  var v=u[fields833[i]];
  if(v!==undefined){bits|=1<<i;values.push(v)}
 }
 values.unshift(bits);if(Object.keys(extra).length)values.push(extra);
 return values
}
function expand833(a){
 if(!Array.isArray(a)||!Number.isInteger(a[0])||a[0]<31||a[0]>=134217728||(a[0]&31)!==31)return null;
 var u={},j=1;
 for(var i=0;i<fields833.length;i++)if(a[0]&(1<<i))u[fields833[i]]=a[j++];
 if(j===a.length-1){
  var ext=a[j];if(!ext||typeof ext!=='object'||Array.isArray(ext))return null;
  Object.keys(ext).forEach(function(k){if(k!=='__proto__'&&k!=='constructor'&&k!=='prototype'&&fields833.indexOf(k)<0)u[k]=ext[k]})
 }else if(j!==a.length)return null;
 return [u.id,u.x,u.y,u.hp,u.max].every(Number.isFinite)?u:null
}
function shape833(b,fn){
 if(!b||!Array.isArray(b.teams)||b.teams.length!==5)return null;
 var q=Object.assign({},b);
 q.hero=fn(b.hero);q.chief=fn(b.chief);q.teams=b.teams.map(fn);
 return q.hero&&q.chief&&q.teams.every(Boolean)?q:null
}
// Immutable v1 tables. Zeroes use a separate mask so absent fields stay absent.
// Every packet is independent of earlier snapshots, including lost RTC packets.
var compact912=false;
function schema912(keys){
 var fields=keys.split(' '),index=Object.create(null);
 fields.forEach(function(k,i){index[k]=i});
 return {fields:fields,index:index,n:Math.ceil(fields.length/26)}
}
var state912=schema912('t role cap hero chief teams map energy xp path offer calls cd fx blasts seq lock guard power over reason damage rage aim901 fleet866 intro866 windTicks wall881 miss chain chainEnd chainDmg best call dodge867 reply866 foe866 hit866 r893 guard899 timing894 review869 film854 aid838 block881 ice901 brace900 braced900 wing901 herb882 easy direct');
var unit912=schema912('id x y hp max dx dy atk wind stun slow hit sw mark roll inv combo field866 rush pop kind rank sent866 special817 counter ax ay rad fall parried rx ry evade854 tx ty');
function row912(o,table){
 var a=[0,0,0,0],extra=null,fields=table.fields;
 for(var i=0;i<fields.length;i++){
  var v=o[fields[i]];
  if(v===undefined)continue;
  var slot=i<26?0:1,bit=1<<(i%26);
  a[slot]|=bit;
  if(v===0)a[slot+2]|=bit;
  else a.push(v)
 }
 for(var k in o)if(Object.prototype.hasOwnProperty.call(o,k)&&table.index[k]===undefined&&o[k]!==undefined){
  if(!extra)extra=Object.create(null);extra[k]=o[k]
 }
 if(extra)a.push(extra);
 return a
}
function unrow912(a,table){
 if(!Array.isArray(a)||a.length<4||a.length>table.fields.length+5)return null;
 var fields=table.fields,j=4,u={},i;
 for(i=0;i<4;i++)if(!Number.isInteger(a[i])||a[i]<0||a[i]>=Math.pow(2,i%2?fields.length-26:26))return null;
 if(a[2]&~a[0]||a[3]&~a[1])return null;
 for(i=0;i<fields.length;i++){
  var slot=i<26?0:1,bit=1<<(i%26);
  if(a[slot]&bit)u[fields[i]]=a[slot+2]&bit?0:a[j++]
 }
 if(j===a.length-1){
  var ext=a[j];if(!ext||typeof ext!=='object'||Array.isArray(ext))return null;
  for(var k in ext)if(Object.prototype.hasOwnProperty.call(ext,k)){
   if(k==='__proto__'||k==='constructor'||k==='prototype'||table.index[k]!==undefined)return null;
   u[k]=ext[k]
  }
 }else if(j!==a.length)return null;
 return u
}
function unpackUnit912(a){
 var u=unrow912(a,unit912);
 return u&&[u.id,u.x,u.y,u.hp,u.max].every(Number.isFinite)?u:null
}
function unpack912(a){
 var b=unrow912(a,state912);
 if(!b||!Number.isInteger(b.t)||!Tide.valid866(b.fleet866)||!Array.isArray(b.teams)||b.teams.length!==5)return null;
 b.hero=unpackUnit912(b.hero);b.chief=unpackUnit912(b.chief);b.teams=b.teams.map(unpackUnit912);
 return b.hero&&b.chief&&b.teams.every(Boolean)?b:null
}
function packUnit912(u){return row912(u,unit912)}
// Only the final state to a remote strategist needs the event index.
var book945=null,kinds945=['strike','fall','heal','hurt','shell','cover'];
function final945(msg){
 if(!online||!host||side||!s.over||!s.fleet866)return msg;
 var a=[];
 for(var i=0;i<5;i++)Tide.moments944(s,i).forEach(function(e){
  a.push(i,kinds945.indexOf(e.kind),e.tick,e.value,e.target)
 });
 if(a.length)msg.events945=a;
 return msg
}
function stateMessage912(msg){
 if(s.over)final945(msg);
 if(compact912&&compact833&&s.fleet866)msg.z=row912(shape833(s,packUnit912),state912);
 else msg[compact833?'c833':'s']=compact833?shape833(s,unit833):s;
 // Detach before dispatch for transports that buffer references.
 var k=msg.z?'z':compact833?'c833':'s';
 msg[k]=JSON.parse(JSON.stringify(msg[k],function(key,n){return typeof n==='number'?Math.round(n*100)/100:n}))
}

function cancel860(){
 var old=retry833;retry833=null;
 if(old&&old.timer!=null&&typeof clearTimeout==='function')clearTimeout(old.timer)
}
function early833(token){
 if(retry833!==token||!online||host||screenId!=='play'||route!=='RTC'||!wire||!orders.length)return;
 if(orders[0][0]<=token.last&&(token.attempt===0||!unavailable829()))sendOrders()
}
function resend833(){
 if(!orders.length){cancel860();return}
 if(route!=='RTC'){
  cancel860();
  if(stream976()){
   if(!ws861||orders[orders.length-1][0]>ws861.last||performance.now()-ws861.at>=wait976())sendOrders()
  }else if(!ws861||orders[0][0]>ws861.last||performance.now()-ws861.at>=90)sendOrders();
  return
 }
 if(!retry833||lag>=retry833.next&&performance.now()-retry833.at>=(retry833.pace?retry833.wait||23:23))sendOrders()
}
var partner88=false,guestDirect88=false,manual88=readPort('ew.manual88',false);
function go(k){cover972=-1;chart971=false;follow962=null;role947=0;if(isle925)leave925();forecast915=null;trial911=null;book902=null;trim891=null;slide887=queued887=null;locker886=null;haul884=null;if(k!=='opening885'&&screenId!=='opening885')last884=null;trail875=null;book874=false;settings870=details870=false;prev870=null;report869=false;if(k!=='play'&&k!=='strike'&&k!=='replay'&&k!=='result'&&k!=='opening885')rival869=null;edit866=false;sel866=-1;panel852=false;pause829=null;fire88=null;screenId=k;hintEnd=0;cast=null;keys={};lastDir='';buttons=[];drag=tap=null;quit=false;aim=-1;selected=4;field.style.display=k==='enter'?'block':'none';if(k==='enter'){field.value='';field.focus()}draw()}
function leave(msg){stop879();exit878();end852(msg?2:1);drill834=null;review834=null;book819=false;hunt=false;meReady=opReady=false;stopTV();viewing=false;voyage=false;season=[0,0];if(wire)wire.close();wire=null;online=false;ready=false;notice=msg||'';go(msg?'lobby':'home')}
var TICKS_PER_SECOND=30;
function learning810(){return !online&&!viewing}
function choosing810(){return learning810()&&!side&&s&&s.offer&&s.path.length<3&&!s.over&&screenId==='play'}
var black850=false,records850=readPort('ew.black850',{})||{},names850=['정밀 회피','돌진 차단','고리 안쪽'];
function active850(){return elite818&&black850&&sealCount818(kit)>0}
function record850(b,win){
 var m=b.duel,key=b.role+'-'+m.route;
 if(!win||b.over!==1||m.plates||!m.flag850)return;
 var old=records850[key];
 m.clean850=!m.faults850;
 m.best850=!old||b.t<old.time;
 m.gold850=m.clean850&&!(old&&old.clean);
 records850[key]={time:m.best850?b.t:old.time,clean:!!(m.clean850||old&&old.clean)};
 savePort('ew.black850',records850)
}
function pennant850(x,y,z,bright){
 at(x,y,z,0,function(){
  poly([-22,28,-22,-27],null,ink,7);poly([-22,28,-22,-27],null,'#ffbd46',3);
  poly([-20,-25,29,-19,17,-6,28,10,-20,5],'#0b1d30',bright?'#ffc645':milk,2);
  oval(-3,-9,9,10,bright?'#ffca48':milk,ink,1.5);
  oval(-6,-9,2,2,ink);oval(0,-9,2,2,ink);
  poly([-11,-16,4,-3],null,ink,2);poly([-4,-10,2,-10],null,ink,4);
  star(-22,-28,6,'#ffcd59')
 })
}
function blackPick850(){
 var v=records850[kit+'-'+route815];
 tag(397,257,516,92,ink);
 text([0,1,2].map(function(i){return names850[(route815+i)%3]}).join('   ›   '),420,283,20,'#ffcb52','left');
 text('세 동작으로 갑옷 파괴  ·  실수 없이 깨면 금빛 깃발',420,319,17,milk,'left');
 pennant850(99,180,1.38,v&&v.clean)
}
function blackResult850(win){
 var m=s.duel,v=records850[s.role+'-'+m.route];
 banner811(323,69,314,44,'검은 깃발   /   '+routeNames815[m.route]);
 pennant850(248,204,2.6,win&&m.clean850);
 text(win?m.clean850?m.gold850?'금빛 깃발 획득':'무실수 성공':'검은 깃발 완주':'도전 실패',565,154,34,win?'#ffcc59':'#ff9987');
 text(win?(m.faults850?'실패 없이 세 동작을 연결해 보세요':'세 동작 모두 첫 시도 성공'):m.plates?names850[Tide.goal850(m)]+'에 실패  ·  세 동작에 재도전':'갑옷 파괴 완료  ·  마무리 공격을 노리세요',565,198,18,milk);
 text((s.t/30).toFixed(1)+'초    ·    갑옷 '+(3-m.plates)+'/3    ·    실수 '+m.faults850+'회',565,237,18,aqua);
 text(!saved?'기록 저장 실패':v?(m.best850?'개인 최고 갱신   ':'최고 기록   ')+(v.time/30).toFixed(1)+'초': '금색 순간에 회피  ·  돌진은 폭약통으로 차단',565,278,17,gold);
 btn(173,326,174,53,'항해도',function(){black850=false;elite818=false;go('chart')},milk);
 btn(357,326,220,53,'다른 항로',function(){route815=(m.route+1)%3;go('pick')},aqua);
 btn(587,326,203,53,'다시 도전',raidStart,'#ffcd60');
 btn(389,385,182,32,'다시 보기',watch,milk,16)
}
var elite818=false,flags818=readPort('ew.flags818',{})||{};
var goals818=['내려찍기 정밀 회피','폭약통으로 돌진 차단','고리 안 → 밖 순서로 이동'];
function sealCount818(role){
 var n=0;for(var i=0;i<3;i++)if(flags818[role+'-'+i])n++;return n
}
function award818(b,win){
 if(!win||b.over!==1||b.duel.plates||!b.duel.elite)return;
 var key=b.role+'-'+b.duel.route,old=flags818[key];
 b.duel.record=!old||b.t<old;
 if(b.duel.record){
  flags818[key]=b.t;b.duel.unlocked=!old&&sealCount818(b.role)===3;savePort('ew.flags818',flags818)
 }
}
function sealPick818(){
 tag(397,257,516,92,ink);
 text(goals818[route815]+(route815===2?'':'   × 2'),417,283,21,gold,'left');
 text(sealCount818(kit)?'갑옷을 두 번 파괴  ·  모드 변경은 수배전 버튼':'갑옷을 두 번 깨고 승리하면 검은 깃발 해금',417,320,17,milk,'left');
 for(var n=0;n<3;n++)star(808+n*35,283,13,flags818[kit+'-'+n]?gold:'#48677d');
 text('세 항로 완주 보상',849,318,15,aqua);
 flag818(96,173,kit,1.35)
}
function flag818(x,y,k,z){
 at(x,y,z,0,function(){
 var col=['#1971ae','#ae4428','#583896','#176152'][k];
 poly([-18,25,-18,-26],null,ink,7);poly([-18,25,-18,-26],null,gold,3);
 poly([-16,-23,24,-18,13,-4,24,11,-16,6],col,ink,5);
 poly([-16,-23,24,-18,13,-4,24,11,-16,6],col,gold,2);
 star(-18,-27,6,gold);
 if(k===0)poly([-9,0,5,-16,6,-11,-5,1],milk);
 else if(k===1)poly([-10,1,5,-13,0,-13,8,-16,6,-8,5,-11,-8,2],milk);
 else if(k===2)star(-2,-7,11,milk);
 else anchor811(-2,-7,.35,milk)
 })
}

var opener826=['원 안에서 금색에 회피','폭약통으로 돌진 차단','고리 밖에서 안으로 진입'];
var wakes839=['파도','깃털','눈꽃','사슬'];
function marks839(job){
 var n=0;for(var j=0;j<3;j++)if(best815['wake'+job+'-'+j])n++;
 return n
}
function marks826(job){
 var count=0;
 for(var i=0;i<3;i++)if(best815['first'+job+'-'+i])count++;
 return count
}
function badge826(x,y,r,lit){
 var edge=lit?'#ffd466':'#637f88',color=lit?'#ad5428':'#10283b';
 at(x,y,r/24,0,function(){
  poly([-17,6,-20,35,-8,29,0,37,2,9,15,34,19,26,28,29,16,0],lit?'#b43a32':'#374953',ink,3);
  oval(0,0,22,22,color,ink,5);oval(0,0,20,20,null,edge,4);
  anchor811(0,0,.54,edge)
 })
}
var route815=0,routeNames815=['닻의 만','폭약 부두','소용돌이'],best815=readPort('ew.island815',{});
var peer901=false,peer900=false,peer882=false,peer881=false;var terrain=0;function start(p,q,map,direct,run,fleet){waiting847=null;serial847=0;drill834=null;review834=null;aidSound838=-1;kickAt=-10;selected=4;s=Tide.make(p,q,map===undefined?terrain:map);if(!fleet&&!voyage&&(!online||partner817)){s.tactics=true;if(!online||peer846)s.lane846=true;if(s.lane846&&(!online||peer847))s.receipt847=true;if(!online||peer836)s.aim836=true;s.tieCd=0}if(!online&&!side)s.windTicks=16;s.easy=online||hard?0:side+1;if(fleet){Tide.deploy866(s,fleet,!trial878&&(!online||peer900),!trial878&&(!online||peer901));if(!online||peer881)s.wall881=true;if(!trial878&&(!online||peer882))Tide.herb882(s)}historyFrames=[];book945=null;if(fleet&&(online?host:side)&&!duel879&&!trial878)Tide.observe944(s);if(voyage&&!online){Sea.setup(s,side,floorNo);if(book865.wear>=0){s.crest865=book865.wear;s.grade865=rank865(book865.wear).rank}if(!side){Tide.hunt814(s,route815);if(marks839(p)===3)s.wake839=true}if(s.duel&&elite818){if(active850())Tide.challenge850(s);else Tide.seal818(s)}else if(run)Tide.pursuit822(s,run);s.easy=0}if(online?direct:!side&&(duel879?duel879.manual:manual88))s.direct=true;ghost=null;lastSnap=lastFX=seq=recv=clock=lag=0;orders=[];begin824();stamp=performance.now();netAt=stamp;if(online){rescue820={round841:0,id841:0,locked:false,ack:0,pending:null,last:stamp-2000,rtc:stamp};if(wire&&wire.path820)wire.path820(false)}reset946();begin936(s);go('play');beep(390,.24,'triangle',780)}
var finishAt=0;function finishBlow(){if(drill834){stop834();return}if(online){result();return}finishAt=performance.now()+strikeSpan980(s);go('strike')}
function result(){
 if(drill834){stop834();return}
 if(screenId==='result')return;
 end852(0);var win=s.over===side+1;historyFrames.push(JSON.parse(JSON.stringify(s)));
 if(duel879){note879(s);go("result");chime(win);return}
 if(trial878){done878();go("result");chime(win);return}
 broadcast(true);record874(s);if(s.trip)raidResult(win);
 if(online){season[win?0:1]++;if(Math.max.apply(null,season)===2){if(ranked)rating=Math.max(0,rating+(win?20:-14));savePort(seasonKey,rating)}}
 record[win?0:1]++;try{localStorage.setItem('tide.legion',JSON.stringify(record))}catch(e){}
 go('result');chime(win)
}
// A fresh order can advance the next scheduled snapshot. Keep the gap
// bounded and cap sustained traffic even with a continuous stick drag.
var sync832,meter832;
// Guest-only: first HUD draw containing the cumulative host acknowledgement.
// Never attach timing metadata to the simulation, wire packets or replays.
function confirm832(){
 var m=meter832;
 if(!m||!rescue820||host||!online||screenId!=='play')return '';
 var now=performance.now(),n=m.recent.length;
 while(m.wait.length&&m.wait[0][0]<=rescue820.ack){
  m.recent.push(Math.round(now-m.wait.shift()[1]));
  if(m.recent.length>80)m.recent.shift();
  n=-1
 }
 if(n<0){
  var v=m.recent.slice().sort(function(a,b){return a-b});
  m.label='확인 '+v[Math.ceil(v.length*.5)-1]+' / '+v[Math.ceil(v.length*.95)-1]+'ms  ('+v.length+')'
 }
 return m.label
}
function due832(){
 var d=sync832,span=route==='WS'?3:2;
 if(!d||s.over)return true;
 var age=s.t-d.tick;
 if(age<=0)return false;
 d.credit=Math.min(60,d.credit+(span===3?12:17)*age);
 d.tick=s.t;
 if(s.t-d.sent<span&&(!(d.local||recv!==d.ack)||d.credit<30))return false;
 d.credit-=30;
 return true
}
// Each scheduled snapshot is self-contained. Keep controls and recovery independent.
function congested935(){
 var q=wire.backlog935(),d=sync832,t=performance.now(),n=q[1];
 if(log852&&Number.isFinite(n))log852.peak935=Math.max(log852.peak935||0,n);
 if(n<600||!Number.isFinite(n)){d.wait935=null;return 0}
 if(d.wait935==null||q[0]!==d.path935){d.wait935=t;d.path935=q[0]}
 // A wedged RTC channel must not starve the guest. One fresh relay state per 250 ms.
 if(q[0]&&t-d.wait935>=250&&q[2]>=0&&q[2]<1200){
  d.wait935=t;if(log852)log852.relay935=(log852.relay935||0)+1;return 2
 }
 if(log852)log852.skip935=(log852.skip935||0)+1;
 return 1
}
function pack(scheduled896){
 var flow935=scheduled896&&host&&online&&sync832&&compact912&&s.fleet866&&!s.over&&wire&&wire.backlog935?congested935():0;
 if(flow935===1)return;
 if(sync832&&!scheduled896){sync832.ack=recv;sync832.local=false;sync832.sent=s.t}
 var msg={m:match,a:recv,tick824:received824};
 if(sync832&&compact833){
  var now896=Math.round(performance.now());
  sync832.index896=(sync832.index896||0)+1;
  var diff896=sync832.time896==null?0:Math.max(0,now896-sync832.time896);
  msg.g=sync832.index896*4096+Math.min(4095,diff896);
  sync832.time896=now896
 }
 stateMessage912(msg);
 if(flow935===2){msg.bridge935=1;wire.sure(msg)}else wire.send(msg)}
var rescue820=null,ice820='RTC';
function lock820(){
 if(!rescue820||rescue820.locked)return;
 var q=rescue820;
 q.round841++;q.good841=0;q.echo841=q.wait841=q.proof841=null;
 q.next841=performance.now()+Math.min(30000,500*Math.pow(3,q.round841-1));
 rescue820.locked=true;rescue820.when=performance.now();
 if(wire.path820)wire.path820(true)
}
// Probe only the bypassed data channel. Route commits use the ordered relay.
function probe841(q,now){
 if(!q.locked||!wire.direct841||now<q.next841)return;
 if(q.wait841||q.echo841||now-q.next841>600)q.good841=0;
 if(q.wait841||now-(q.sync841||q.when)>5000){if(q.wait841)q.round841++;q.sync841=now;wire.sure({resync:true,m:match,fallback820:true,round:q.round841})}
 q.wait841=null;q.next841=now+450;
 q.echo841=++q.id841;q.sent841=now;
 if(!wire.direct841({m:match,test841:1,id:q.echo841,round:q.round841})){q.good841=0;q.echo841=null}
}
function restore841(q,now){
 if(!q.locked)return;
 q.before853=null;q.locked=false;q.wait841=null;q.last=now;q.restored841=(q.restored841||0)+1;
 if(q.pending!==null)q.pending=now;
 wire.path820(false)
}
function rescueMsg841(k,v){
 var q=rescue820,now=performance.now();
 if(!q||!online||screenId!=='play'||!wire||!wire.direct841||!v||v.m!==match||v.round!==q.round841||!(v.id>0&&v.id===(v.id|0)))return;
 if(k==='probe841'){
  if(host&&v.test841===1&&v.id>q.id841&&now-(q.answer841||-1000)>=200){
   q.id841=v.id;q.answer841=now;
   q.proof841=v.id;if(!wire.direct841({m:match,test841:2,id:v.id,round:q.round841}))q.proof841=null
  }else if(!host&&q.locked&&v.test841===2&&v.id===q.echo841){
   q.echo841=null;
   if(now-q.sent841>Math.min(150,rtt?Math.max(35,rtt):150)){q.good841=0;return}
   if(++q.good841>=4){
    q.wait841=v.id;q.next841=now+2000;
    wire.sure({m:match,recover841:1,id:v.id,round:q.round841})
   }
  }
 }else if(host&&v.recover841===1&&q.proof841===v.id&&now-q.answer841<1200){
  q.proof841=null;
  wire.sure({m:match,recover841:2,id:v.id,round:q.round841});
  restore841(q,now)
 }else if(!host&&v.recover841===2&&q.wait841===v.id&&now<q.next841)restore841(q,now)
}
// A one-shot WS snapshot can fill a hole before the nine-tick prediction
// horizon. It is not proof that RTC recovered. Never delay the hard fallback.
function bridge853(now){
 var q=rescue820;
 if(!peer853||!q||q.locked||host||!wire||!online||screenId!=='play'||route!=='RTC'||!lastSnap||s.over||unavailable829())return;
 var gap=now-netAt,delay=Math.min(390,Math.max(205,rtt+110));
 if(gap<delay||gap>550||now-q.rtc<delay||q.sent853!=null&&now-q.sent853<900)return;
 q.base853=lastSnap;q.sent853=now;q.want853=(q.want853||0)+1;
 wire.sure({m:match,patch853:q.want853,round:q.round841,after:lastSnap})
}
function reply853(v){
 var q=rescue820,t=performance.now();
 if(!peer853||!host||!q||!wire||!online||q.locked||route!=='RTC'||screenId!=='play'||s.over||
    v.m!==match||v.round!==q.round841||!Number.isSafeInteger(v.patch853)||v.patch853<1||
    !Number.isSafeInteger(v.after)||v.after<1||v.after>=s.t||
    v.patch853<=(q.replied853||0)||q.at853!=null&&t-q.at853<750)return;
 q.at853=t;q.replied853=v.patch853;
 var msg={m:match,fill853:v.patch853,round:q.round841,a:recv,tick824:received824};
 stateMessage912(msg);
 wire.sure(msg)
}
function monitor820(now){
 var q=rescue820;
 if(!q||!wire||host||!online||screenId!=='play' )return;
 probe841(q,now);
 // Hedge only outstanding input. The host accepts each numbered order once.
 if(wire.direct841&&route==='RTC'&&!q.locked&&orders.length&&q.pending!==null&&
    now-q.pending>=Math.min(400,Math.max(155,2*rtt+50))&&now-(q.backup841||-500)>=400){
  q.backup841=now;var back861=batch851();sent861(back861[back861.length-1][0],true);sent923(back861,wire.sure({m:match,o:back861}))
 }
 if(now-q.last<1000)return;
 var limit=Math.min(1450,Math.max(560,3*rtt+220));
 var silent=now-(route==='RTC'&&q.before853!=null?q.before853:netAt)>limit,stuck=q.pending!==null&&now-q.pending>limit;
 if(!silent&&!stuck)return;
 if(route==='RTC'&&now-q.rtc<limit)return;
 if(!q.locked&&route==='RTC'){q.reason=stuck?'입력':'상태';lock820()}
 q.last=now;
 wire.sure({resync:true,m:match,fallback820:q.locked,round:q.round841})
}

// Retain every prediction timestamp locally. Only an uninterrupted run of
// stick states can be reduced to its last value on the wire. A skill, target
// selection or shot always ends the run, even inside a retransmission.
function batch851(start976){
 if(!peer851||side||orders.length<2)return orders.slice(0,14);
 var out=[],i=start976||0;
 while(i<orders.length&&out.length<14){
  var first=orders[i++],end=first;
  if(first[1]===0){
   while(i<orders.length&&orders[i][1]===0&&orders[i][0]===end[0]+1&&orders[i][0]-first[0]<64)end=orders[i++];
   if(first!==end){out.push([end[0],0,end[2],end[3],first[0]]);continue}
  }
  out.push(first)
 }
 return out
}
// Only the remote controller can act in a deployed duel. Keep the host timeline
// private, with all later movement inputs, and never reopen a finished match.
var past868=null;
// Preserve the final two displayed ticks when a snapshot skips the impact.
// Only the host can validate the indicated past frame.
function cue868(b){
 if(Tide.gold866(b))return true;
 var m=motion824;
 return !!(online&&!host&&!side&&b===ghost&&m&&m.gold868&&b.fleet866&&!b.over&&
  !b.cd[0]&&!b.lunge&&lag<=m.until868&&b.t>=m.gold868&&b.t-m.gold868<=5)
}
function sample868(){
 var m=motion824;
 if(!m||!ghost||!ghost.fleet866||!Tide.gold866(ghost))return;
 m.sample905=m.gold868=ghost.t;m.until868=lag+2;
 // Keep the same earliest threat and tie order as Tide.order's dodge.
 m.threat905=null;
 ghost.teams.concat(ghost.chief).forEach(function(u){
  if(Tide.dodge854(ghost,u)&&(!m.threat905||ghost.t+u.wind<m.threat905[0]))m.threat905=[ghost.t+u.wind,u.id]
 })
}
// Only a host can move a missed ordinary guest skill to the end of the same roll.
function buffer963(e){
 if(!past868||!host||!side||e.length!==4||e[1]!==2||!Number.isInteger(e[2])||!Number.isInteger(e[3])||Math.abs(e[2])>100||Math.abs(e[3])>100)return false;
 var h=s.hero;
 if(!h.roll||!s.aim901||s.intro866||s.over||h.stun||!h.hp||s.dodge867||Tide.target866(s)||s.lunge||s.role!==0&&s.role!==3||s.cd[1]>h.roll)return false;
 if(!s.cd[1]&&Tide.aim901(s,e[2],e[3]).ids.length)return false;
 var view=Object.create(s),copy=view.hero=Object.create(h);
 for(var i=0;i<h.roll;i++)Tide.project824(copy);
 var ids=Tide.aim901(view,e[2],e[3]).ids;
 if(!ids.length)return false;
 past868.land963={at:s.t+h.roll,x:e[2],y:e[3],ids:ids};
 return true
}
function land963(){
 var a=past868.land963;if(!a)return;
 var h=s.hero;
 if(h.stun||!h.hp||s.dodge867||Tide.target866(s)||s.lunge||s.t+h.roll!==a.at||s.cd[1]>h.roll){delete past868.land963;return}
 if(h.roll)return;
 delete past868.land963;
 if(!Tide.aim901(s,a.x,a.y).ids.some(function(id){return a.ids.indexOf(id)>=0}))return;
 past868.length=0;Tide.order(s,0,[2,a.x,a.y])
}
function remember868(){
 if(!past868||s.over||s.intro866)return;
 // A missing release must not leave a remote hero running. Record the
 // neutral move for replay, without acknowledging any unseen packet.
 if(past868.until977&&s.t>=past868.until977){
  past868.until977=0;
  apply868([recv,0,0,0],true);
  if(sync832)sync832.local=true;
  if(log852)log852.stop977=(log852.stop977||0)+1
 }
 land963();
 var early=past868.early876;
 if(early&&early[1]===2){
  if(s.t>=early[4]){
   delete past868.early876;
   reply876(early)
  }
 }else if(early&&(s.t>=early[4]||Tide.gold866(s))){
  delete past868.early876;
  past868.length=0;
  Tide.order(s,0,early.slice(1,4))
 }
 var point={t:s.t,before:(Tide.gold866(s)||(s.reply866-s.t<=12&&Tide.target866(s)))?Tide.copy868(s):null,moves:[]};
 past868.push(point);
 if(past868.length>12)past868.shift()
}
// A gold follow-up is bound to one opening. Never turn a stale tap into a paid cooldown.
function reply876(e){
 // On a fast path the guest can be up to six ticks ahead. Only accept
 // a pending reply for the exact dodge already verified on this host.
 if(past868&&s.dodge867&&!s.over&&!s.intro866&&e.length===6&&e[1]===2&&e[2]===0&&e[3]===0&&
    Number.isSafeInteger(e[4])&&Number.isSafeInteger(e[5])&&e[5]===s.dodge867[0]+54&&
    e[4]>=s.dodge867[0]&&e[4]<=s.t+6&&s.t<s.dodge867[0]){
  past868.early876=e.slice();return
 }
 if(!past868||s.over||s.intro866||e.length!==6||e[2]!==0||e[3]!==0||
    !Number.isSafeInteger(e[4])||!Number.isSafeInteger(e[5])||e[5]!==s.reply866||
    e[4]>=e[5]||e[4]<e[5]-54)return;
 var age=s.t-e[4],limit=rtt>0?Math.min(12,Math.ceil(rtt/52)+3):6;
 // A still-live matching reply needs no rewind. Use the host's current
 // position and status. The twelve-tick history limit applies only to replay.
 if(age< -6)return;
 if(age>limit){
  if(s.t<e[5]&&Tide.target866(s)){past868.length=0;Tide.order(s,0,[2,0,0])}
  return
 }
 if(age<0&&age>=-2&&!Tide.target866(s)){past868.early876=e.slice();return}
 if(Tide.target866(s)){
  past868.length=0;Tide.order(s,0,[2,0,0]);return
 }
 if(s.t<e[5]||age<1)return;
 var idx=past868.length-age,point=past868[idx];
 if(!point||point.t!==e[4]||!point.before||point.before.reply866!==e[5]||!Tide.target866(point.before))return;
 var trial=Tide.copy868(point.before);
 Tide.order(trial,0,[2,0,0]);
 if(!trial.reply866)replay876(trial,idx,e[4])
}
function defend868(e){
 if(!past868||s.over||s.intro866||s.cd[0]||e.length!==5||e[1]!==1||
    !Number.isSafeInteger(e[4])||!Number.isFinite(e[2])||!Number.isFinite(e[3])||
    Math.abs(e[2])>100||Math.abs(e[3])>100)return false;
 var at=e[4],age=s.t-at,max=rtt>0?Math.min(12,Math.ceil(rtt/52)+3):6;
 if(age<1||age>max)return false;
 var idx=past868.length-age,point=past868[idx];
 if(!point||point.t!==at||!point.before||!Tide.gold866(point.before))return false;
 var trial=Tide.copy868(point.before);
 Tide.order(trial,0,e.slice(1,4));
 if(!trial.dodge867)return false;
 return replay876(trial,idx,at)
}
function replay876(trial,idx,at){
 for(var i=idx;i<past868.length;i++){
  var frame=past868[i];
  if(frame.t!==trial.t)return false;
  Tide.step(trial);
  if(trial.over)return false;
  for(var j=0;j<frame.moves.length;j++)Tide.order(trial,0,frame.moves[j])
 }
 if(trial.t!==s.t)return false;
 s=trial;past868.length=0;
 // Discard obsolete replay frames. The new state is sent by the usual ACK.
 while(historyFrames.length&&historyFrames[historyFrames.length-1].t>at)historyFrames.pop();
 return true
}
function apply868(e,steer){
 if(past868&&e[1]!==0)delete past868.land963;
 if(past868&&e[1]!==0&&past868.early876){
  var queued=past868.early876;
  delete past868.early876;
  past868.length=0;
  if(queued[1]===1)Tide.order(s,0,queued.slice(1,4))
 }
 if(past868&&e[1]===1&&e.length===5&&!s.over&&!s.intro866&&!s.cd[0]&&!s.lunge&&
    Number.isSafeInteger(e[4])&&e[4]>s.t&&e[4]<=s.t+2&&
    Number.isFinite(e[2])&&Number.isFinite(e[3])&&Math.abs(e[2])<=100&&Math.abs(e[3])<=100&&
    !Tide.gold866(s)&&s.teams.concat(s.chief).some(function(u){
     return u.hp&&!u.stun&&u.wind>10&&u.wind<=10+e[4]-s.t&&Math.hypot(s.hero.x-u.ax,s.hero.y-u.ay)<u.rad
    })){
  past868.early876=e.slice();return
 }
 if(past868&&e[1]===2&&e.length>4){reply876(e);return}
 if(defend868(e)||buffer963(e))return;
 var input=e.slice(1,steer?4:e.length);
 if(past868&&past868.length){
  var moves=past868[past868.length-1].moves;
  if(e[1]===0&&moves.length<8)moves.push(input);
  else past868.length=0
 }
 Tide.order(s,1-side,input)
}

function accept851(e){
 if(!Array.isArray(e))return;
 var n=e[0],steer=e[1]===0&&peer851&&side;
 if(steer){
  if(!Number.isSafeInteger(n)||n<=recv||!Number.isFinite(e[2])||!Number.isFinite(e[3])||Math.abs(e[2])>100||Math.abs(e[3])>100)return;
  if(e.length===5){
   var first=e[4];
   if(!Number.isSafeInteger(first)||first<1||first>recv+1||first>=n||n-first>=64)return
  }else if(e.length!==4||n!==recv+1)return
 }else if(n!==recv+1)return;
 recv=n;received824=s.t;apply868(e,steer);
 if(steer&&past868&&!s.intro866&&!s.over){
  past868.until977=e[2]||e[3]?s.t+13+Math.min(5,Math.floor(Math.max(0,rtt||0)/100)):0
 }
}
var flow861=null,ws861=null;
// Count logical send attempts only. A retry does not prove packet loss.
function sent861(last,backup){
 var l=log852;if(!l||!l.guest||!visible852())return;
 l.sent861++;if(last<=l.last861)l.retries861++;
 if(backup)l.backups861++;l.last861=Math.max(last,l.last861)
}
function pace861(batch){
 if(!peer851||side||rtt>=95||batch.length!==1){flow861=null;return 0}
 var e=batch[0];
 if(e[1]!==0||!e[2]&&!e[3]){flow861=null;return 0}
 var t=performance.now(),old=flow861,dt=old?t-old.at:Infinity;
 flow861={at:t,count:dt<=42?old.count+1:1};
 if(flow861.count<3)return 0;
 return 39
}

// Never discard an unacknowledged order. Suppress redundant submissions to
// the transport only. The next tick will rebuild the batch from orders.
function uplink943(batch,last){
 if(host||side||!online||!s||!s.fleet866||!peer851||!rescue820||!wire||!wire.backlog935)return 0;
 var q=wire.backlog935(),n=q[1],d=rescue820,t=performance.now();
 if(!Number.isFinite(n))return 0;
 if(log852)log852.peak943=Math.max(log852.peak943||0,n);
 if(n<256){d.busy943=null;return 0}
 var w=d.busy943;
 if(!w||w.path!==q[0])w=d.busy943={path:q[0],at:t,last:0,sent:-Infinity};
 var urgent=batch.some(function(e){return e[0]>w.last&&(e[1]!==0||!e[2]&&!e[3])});
 var fresh=last>w.last,elapsed=t-w.sent;
 if(q[0]&&q[2]>=0&&q[2]<1024&&wire.sure){
  // Allow the first action or release immediately. Limit movement copies.
  if(fresh&&urgent||t-w.at>=65&&elapsed>=(fresh?85:200)){
   w.sent=t;w.last=last;return urgent&&n<1200?3:2
  }
 }else if(fresh&&urgent||elapsed>=120){
  w.sent=t;w.last=last;return 0
 }
 if(log852)log852.defer943=(log852.defer943||0)+1;
 return 1
}
// A release can be lost even when the RTC send buffer is empty.
// One numbered WS copy only while the stop is still outstanding.
function arm951(id,skill954){
 if(!rescue820||!wire||!wire.backlog935||!wire.sure||route!=='RTC')return;
 var q=rescue820,m=match;
 var key=skill954?'skill954':'stop951';q[key]=id;
 setTimeout(function(){
  if(rescue820!==q||q[key]!==id||!online||host||side||!wire||!wire.sure||!wire.backlog935||
     match!==m||screenId!=='play'||route!=='RTC'||!orders.length||orders[0][0]>id||s.over)return;
  var buf=wire.backlog935();
  if(!buf[0]||!(buf[2]>=0&&buf[2]<1024)||q.backup841!=null&&performance.now()-q.backup841<180)return;
  var batch=batch851(),last=batch[batch.length-1][0];
  if(last<id||!batch.some(function(e){return e[0]===id&&(skill954?e[1]===1&&e.length===5:e[1]===0&&!e[2]&&!e[3])}))return;
  if(wire.sure({m:match,o:batch})==='WS'){
   q.backup841=performance.now();
   sent861(last,true);sent923(batch,'WS')
  }
 },skill954?Math.min(220,rtt+50):Math.max(72,Math.min(190,Math.round((rtt||55)*1.25+35))))
}
// WS is ordered on one connection. Keep all pending ids until the host confirms.
// Advance only after a successful write. Retry the oldest gap on its own clock.
function stream976(){
 return route==='WS'&&online&&!host&&!side&&peer851&&s&&s.fleet866&&!!(wire&&wire.backlog935)
}
function wait976(){return rtt>0?Math.min(600,Math.max(140,rtt+125)):150}
function sendOrders(){
 if(!orders.length)return;
 var ordered=stream976(),now=performance.now(),first=0,repair=false;
 if(ordered&&ws861){
  while(first<orders.length&&orders[first][0]<=ws861.last)first++;
  repair=first>0&&now-ws861.at>=wait976();
  if(!repair&&first===orders.length)return;
  if(repair)first=0
 }
 var batch=batch851(first),last=batch[batch.length-1][0];
 var flow943=uplink943(batch,last);
 if(flow943===1)return;
 if(flow943>=2){
  var sent943=wire.sure({m:match,o:batch});
  if(sent943==='WS'){
   cancel860();rescue820.backup841=performance.now();
   if(log852)log852.relay943=(log852.relay943||0)+1;
   sent861(last,true);sent923(batch,sent943);
   // A short RTC hiccup can clear before the relay arrives. Race one
   // numbered urgent batch on both paths, never duplicate the simulation.
   if(flow943===3){sent861(last,false);sent923(batch,wire.send({m:match,o:batch}))}
   return
  }
  rescue820.busy943=null
 }
 if(route==='RTC'){
  var fresh=!retry833||last>retry833.last;
  if(fresh&&motion824&&batch[batch.length-1][1]!==0)motion824.flow889=null;
  // The RTC channel is unreliable. Bound the extra copies to a single burst.
  // Newer batches already include every unacknowledged action.
  var attempt=fresh?0:retry833.attempt+1;
  var pace=fresh?pace861(batch):retry833.pace;
  cancel860();
  var token=retry833={last:last,next:lag+(fresh?1:3),at:performance.now(),attempt:attempt,pace:pace};
  // A moving stick sends the entire unacknowledged batch on each change.
  // Keep the first three transmissions of each action fast, then wait for
  // the next movement or a short quiet interval before repeating the batch.
  var tail889=batch[batch.length-1],moving889=s&&s.fleet866&&!side&&peer851&&tail889[1]===0&&(tail889[2]||tail889[3]);
  if(moving889&&fresh){
   var prev889=motion824&&motion824.flow889;
   var run889=prev889&&token.at-prev889.at<=70&&last>prev889.last?prev889.run+1:1;
   if(motion824)motion824.flow889={at:token.at,last:last,run:run889};
   if(run889>=3)token.pace=pace=56
  }
  var urgent888=attempt<=1&&rtt>=95&&s&&s.fleet866&&!side&&batch.some(function(e){return e[1]===1&&e.length===5||e[1]===2&&e.length===6});
  if(attempt===0||attempt<3&&rtt<95||urgent888){
   var delay=attempt===0?24:attempt===1?Math.max(30,Math.round(rtt*.8+9)):Math.max(38,Math.round(rtt*.6+15));
   if(moving889&&pace===56&&attempt===0)delay=56;else if(urgent888)delay=15;else if(pace&&attempt===0)delay=pace;
   token.wait=delay;token.timer=setTimeout(early833.bind(null,token),delay)
  }
 }
 if(route==='WS'&&!ordered)ws861={at:performance.now(),last:last};
 sent861(last,false);
 var path976=wire.send({m:match,o:batch});
 if(ordered&&path976==='WS'){
  var previous=ws861;
  ws861={at:!previous||repair||orders[0][0]>previous.last?now:previous.at,last:last,ack:orders[0][0]-1};
  // Do not make a newly arrived dodge wait behind a full repair packet.
  if(repair&&last<orders[orders.length-1][0]){
   sent923(batch,path976);sendOrders();return
  }
 }
 if(!ordered||path976)sent923(batch,path976)
}
function beginNet(){
 if(!host||!meReady||!opReady||ready)return;
 var fleet=net866?(side?plan866.slice():remote866):null;var direct=partner88&&(side?guestDirect88:manual88);ready=true;match++;wire.sure({aim901:peer901,brace900:peer900,herb882:peer882,wall881:peer881,n866:2,fleet866:fleet,direct88:direct,n853:peer853?1:0,n851:peer851?1:0,n847:peer847?1:0,n846:peer846?1:0,n836:peer836?1:0,w833:compact833?1:0,z912:compact912?1:0,crew817:partner817,play:match,map:terrain,h:side,p:side?remoteKit:kit,q:side?kit:remoteKit});start(side?remoteKit:kit,side?kit:remoteKit,terrain,direct,null,fleet)
}
var failed946=false,answered946=-Infinity;
function reset946(){
 again=otherAgain=failed946=false;answered946=-Infinity
}
function recover946(v){
 if(!online||!host||!wire||!s||!s.over||v.m!==match||
    (screenId!=='result'&&screenId!=='strike'&&screenId!=='replay'))return;
 var now=performance.now();
 if(now-answered946<400)return;
 answered946=now;
 wire.sure(final945({m:match,s:s,a:recv,tick824:received824}))
}
function request946(){
 if(!online||!wire||screenId!=='result'||again)return;
 var sent=false;
 try{sent=wire.sure({m:match,again:1})==='WS'}catch(e){}
 failed946=!sent;
 if(!sent)return;
 again=true;nextNet()
}
function label946(){
 var role=side?'영웅으로':'전략가로';
 if(failed946)return '전송 실패 · 다시 시도';
 if(again)return '상대 응답 대기 중';
 if(otherAgain)return '수락 · '+role+' 교대';
 return (Math.max.apply(null,season)===2?'새 시리즈':'재대전')+' · '+role+' 교대'
}
function nextNet(){
 if(!again||!otherAgain)return;if(Math.max.apply(null,season)===2)season=[0,0];
 side=1-side;again=otherAgain=ready=meReady=opReady=false;kit=0;go('pick')
}
function network(k,v,transport906){
 if(k==='code')code=v;
 if(k==='host')host=v;
 if(k==='ice820'&&route==='RTC')ice820=v;
 if(k==='path'){if(route!==v){ws861=flow861=null;cancel860();ice820='RTC';rtt=0}route=v;if(v==='RTC'&&rescue820)rescue820.rtc=performance.now()}
 if(k==='reset895')rtt=0;
 if(k==='rtt'){rtt=v;if(log852&&visible852()&&Number.isFinite(v)&&v>=0){log852.rtt.push(v);log852.byPath[log852.path].push(v)}}
 if(k==='mixed895'&&log852&&visible852())log852.mixed895.push(v);
 if(k==='ice820'||k==='path')path852();
 if(k==='fail'){if(screenId==='result'||screenId==='replay'){stopTV();var lost946=wire;wire=null;reset946();if(lost946)lost946.close();return}leave(v);return}
 if(k==='paired')phase='상대 발견 · 출항 준비 중';
 if(k==='start'){reset946();peer901=peer900=peer882=peer881=false;net866=true;remote866=null;peer853=false;peer851=false;peer847=false;peer846=false;peer836=false;compact912=compact833=false;match=0;side=host?side:1;ready=opReady=meReady=false;if(host)wire.sure({seat:side,ranked:ranked,n866:2});else phase='역할 배정 중';if(host)go('pick')}
 if(k==='probe841'||(k==='data'&&v&&v.recover841)){rescueMsg841(k,v);return}
 if(k!=='data'||!v)return;
 if(v.seat!==undefined&&!host&&screenId==='waiting'){if(v.n866!==2)return leave('대전 버전이 다릅니다. 양쪽 모두 최신 버전으로 접속하세요');ranked=ranked&&!!v.ranked;side=v.seat?0:1;go('pick')}
 if(v.pick!==undefined&&host&&screenId==='pick'&&v.m===match){if(net866&&(v.n866!==2||!side&&!Tide.valid866(v.fleet866)))return leave('대전 버전이 다릅니다. 양쪽 모두 최신 버전으로 접속하세요');remote866=v.fleet866;peer881=v.wall881===true;peer882=peer881&&v.herb882===true;peer900=peer882&&v.brace900===true;peer901=peer900&&v.aim901===true;peer853=v.n853===1;peer851=v.n851===1;peer847=v.n847===1;peer846=v.n846===1;peer836=v.n836===1;compact833=v.w833===1;compact912=compact833&&v.z912===1;partner88=v.v88===1;partner817=v.crew817===true;guestDirect88=v.direct88===true;remoteKit=jobId(v.pick);opReady=true;beginNet()}
 if(v.play===match+1&&!host&&meReady&&screenId==='pick'){if(net866&&(v.n866!==2||!Tide.valid866(v.fleet866)||side&&String(plan866)!==String(v.fleet866)))return leave('대전 버전이 다릅니다. 양쪽 모두 최신 버전으로 접속하세요');match=v.play;peer881=v.wall881===true;peer882=peer881&&v.herb882===true;peer900=peer882&&v.brace900===true;peer901=peer900&&v.aim901===true;peer853=v.n853===1;peer851=v.n851===1;peer847=v.n847===1;peer846=v.n846===1;peer836=v.n836===1;compact833=v.w833===1;compact912=compact833&&v.z912===1;partner817=v.crew817===true;side=v.h?0:1;ready=true;start(jobId(v.p),jobId(v.q),v.map,v.direct88===true,null,v.fleet866)}
 if(v.patch853!==undefined){reply853(v);return}
 if(v.fill853!==undefined&&(!peer853||host||!rescue820||rescue820.locked||route!=='RTC'||v.round!==rescue820.round841||!rescue820.want853||lastSnap!==rescue820.base853||v.fill853!==rescue820.want853||v.fill853===rescue820.used853))return;
 if(v.resync&&screenId!=='play'){recover946(v);return}if(v.resync&&host&&screenId==='play'&&(v.m===match||v.m===undefined)){if(v.fallback820&&(v.round===undefined||v.round>rescue820.round841)){lock820();if(v.round>0&&v.round===(v.round|0)){rescue820.round841=v.round;rescue820.proof841=null}}wire.sure({m:match,s:s,a:recv,tick824:received824});return}if(v.m!==match)return;
 if(v.again){if(!wire||screenId==='pick')return;otherAgain=true;if(screenId==='result')nextNet();return}
 if(screenId!=='play')return;
 if(host&&Array.isArray(v.o)){
 v.o.slice(0,14).forEach(accept851);netAt=performance.now()
 }
 if(!host&&compact912&&v.z&&!v.s)v.s=unpack912(v.z);
 if(!host&&compact833&&v.c833&&!v.s)v.s=shape833(v.c833,expand833);
 if(!host&&v.s&&Array.isArray(v.s.teams)&&v.s.teams.length===5&&Array.isArray(v.s.path)&&v.s.chief&&Array.isArray(v.s.blasts)&&Array.isArray(v.s.fx)&&Array.isArray(v.s.cd)&&v.s.hero&&(v.s.t>lastSnap||v.s.over&&v.s.t===lastSnap)&&v.s.t<=(s.fleet866?2790:2700)){
 if(rescue820){
  if(v.bridge935===1&&route==="RTC"){if(rescue820.before853==null)rescue820.before853=netAt}
  else if(v.fill853!==undefined){
   rescue820.used853=v.fill853;if(rescue820.before853==null)rescue820.before853=netAt;
   if(log852)log852.fill853=(log852.fill853||0)+1
  }else rescue820.before853=null
 }
 snapshot852(v.a,v,transport906);if(rescue820){rescue820.gap=Math.max(rescue820.gap||0,performance.now()-netAt)}
 if(rescue820&&v.a>rescue820.ack&&v.a<=seq){rescue820.ack=v.a;rescue820.pending=v.a<seq?performance.now():null}
 var old=ghost;lastSnap=v.s.t;netAt=performance.now();s=v.s;if(side&&s.receipt847)confirm847(s,v.a);orders=orders.filter(function(e){return e[0]>v.a});
 if(retry833&&v.a>=retry833.last)cancel860();
 if(ws861&&stream976()&&v.a>(ws861.ack||0)){
  if(!orders.length)ws861=null;
  else{ws861.ack=v.a;ws861.at=performance.now()}
 }
 // Preserve accepted snapshots even when several arrive between draws.
 if(side&&s.fleet866&&!s.over&&(!historyFrames.length||s.t-historyFrames[historyFrames.length-1].t>=5))historyFrames.push(JSON.parse(JSON.stringify(s)));
 ghost=JSON.parse(JSON.stringify(s));if(s.over){
  if(side&&s.fleet866)book945=receive945(s,v.events945);
  result();return
 }orders.forEach(function(a){
  if(!side&&a[1]===2&&a.length===6&&(ghost.reply866!==a[5]||!Tide.target866(ghost)))return;
  Tide.order(ghost,side,a.slice(1))
 });
 for(var i=0;i<Math.min(5,Math.round(rtt/67));i++)Tide.step(ghost);
 if(motion824)correct824(v,old);else if(side&&old)correct825(old);else if(old){var list=side?ghost.teams.concat(ghost.chief):[ghost.hero],prev=side?old.teams.concat(old.chief):[old.hero];list.forEach(function(u,j){if(u.hp&&prev[j].hp&&Tide.d(u,prev[j])<65){u.x=u.x*.5+prev[j].x*.5;u.y=u.y*.5+prev[j].y*.5}})}
  }
}
var ranked=false;function tier(){return rating>=1100?'제독':rating>=1040?'선장':rating>=1000?'항해사':'선원'}
function lobby(mode){if(viewing&&mode==='join')return tune(field.value.trim().toUpperCase());ranked=mode==='rank';voyage=false;season=[0,0];
 code='';route='WS';ice820='RTC';rtt=0;phase=mode==='rank'?'등급전 · 상대를 찾는 중':mode==='quick'?'빠른 대전 · 상대를 찾는 중':mode==='join'?'친구 방에 입장 중':'친구에게 방 코드를 알려 주세요';online=true;wire=channel(network);go('waiting');wire.open(mode,field.value.toUpperCase().trim())
}
function notice847(b){
 var q=waiting847;
 if(!q||!side||!b.receipt847||screenId!=='play'||b.over)return '';
 if(q.state===0)return '진로 확인 중';
 if(b.t>=q.until)return '';
 return q.state===1?'진로 변경 완료':q.state===2?'마감 · 기존 진로':q.state===3?'돌격 종료':'지시 대상 변경'
}
function confirm847(b,id){
 var q=waiting847,v=b.reply847;
 if(!q||q.state||!(id>=q.id))return;
 q.state=v&&v[0]===q.id?v[1]:4;q.until=b.t+32
}
function order(k,x,y,token){
 if(drill834&&drill834.shield){
  var d=drill834,q=s.duel.disc862;
  if(k!==1||d.prepare873||d.tap!=null||!q||q.back||quit||screenId!=='play')return;
  d.tap=s.t;if(q.end)return
 }
 if(s&&s.fleet866&&(side||(ghost||s).intro866))return;
 var state847=ghost||s,u847=state847.teams[1],lane847=u847.line846;
 if(side&&state847.receipt847&&k===12&&(token||lane847)){
  if(!lane847||!u847.hp||token&&token!==lane847.id){
   waiting847={state:3,until:state847.t+32};return
  }
  if(state847.t>=lane847.lock){waiting847={state:2,until:state847.t+32};return}
  k=25
 }
 if(side&&(k===10||k>=11&&k<=15)&&!(ghost||s).teams.some(function(u,i){return u.hp&&(k===10||k===11+i)})){
  hint='선원 먼저 배치';hintEnd=(ghost||s).t+36;return
 }
 var a=[k,Math.round(x),Math.round(y)];
 if(side&&state847.receipt847&&k===10)waiting847=null;
 if(side&&state847.receipt847&&(k===6||k===25)){
  if(online&&!host&&orders.length>=45){hint='연결 대기 · 다시 지시';hintEnd=state847.t+36;return}
  var id847=online&&!host?seq+1:++serial847;
  if(k===6){a.push(id847);if(!u847.hp)waiting847=null}
  else{a.push(lane847.id,id847);waiting847={id:id847,state:0,runner:lane847.id,target:Tide.lane846(u847,{x:a[1],y:a[2]})}}
 }
 if(online&&!host){
 var fleet951=peer851&&!side&&s.fleet866&&motion824;
 var stop951=fleet951&&k===0&&!a[1]&&!a[2];
 // Keep the existing 64 input window. Only a stop may occupy the extra slot.
 if(stop951&&orders.length>=64&&orders[orders.length-1][1]===0&&!orders[orders.length-1][2]&&!orders[orders.length-1][3])return;
 if(orders.length>=(peer851&&!side?(stop951?65:64):45)){if(log852)log852.full++;if(side){hint="연결 대기 · 다시 지시";hintEnd=(ghost||s).t+36}if(motion824&&k===0&&!x&&!y)motion824.release=true;return}if(rescue820&&!orders.length)rescue820.pending=performance.now();if(!side&&k===1&&s.fleet866&&cue868(ghost||s)){a.push(Tide.gold866(ghost||s)?(ghost||s).t:motion824.gold868);if(motion824)motion824.gold868=0};if(!side&&k===2&&!a[1]&&!a[2]&&Tide.target866(state847))a.push(state847.t,state847.reply866);orders.push([++seq].concat(a));input852(seq,k,!side&&!k&&!a[1]&&!a[2],k===2&&a.length===5);if(diag&&meter832)meter832.wait.push([seq,performance.now()]);input824(a);sendOrders();if(fleet951&&k===0&&rescue820){rescue820.stop951=null;if(stop951)arm951(seq)}else if(fleet951&&rtt>=95&&rtt<=200&&k===1&&a.length===4)arm951(seq,true)}
 else{if(duel879)write880(s,a);Tide.order(s,side,a);if(k===25)confirm847(s,id847);if(online&&host&&sync832)sync832.local=true}
}
function zone(x,y,w,h,fn){buttons.push({x:x,y:y,w:w,h:h,f:fn})}
function btn(x,y,w,h,t,fn,c,n){
 medal(x,y,w,h,c||gold);text(t,x+w/2,y+h/2+1,n||20,c===red||c===blue||c==='#407a86'?milk:ink);zone(x,y,w,h,fn)
}
function titleBar(label,back){
 rail811(0,58,true);anchor811(169,25,.75,brass811);text(label,480,26,23);if(!(screenId==='pick'&&voyage&&!side&&floorNo===1)){anchor811(782,25,.75,brass811);text('EGG WAR   /   II',930,26,14,gold,'right')}btn(19,8,103,38,'‹  돌아가기',back,milk,16)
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
 text('갑각왕 크라비',238,352,28,gold);
 text('10층 미리 도전  ·  탑 진행도 유지',238,108,15,milk);
 [0,1].forEach(function(k){
 var y=81+k*182,rec=trophies[k]||{},col=k?gold:aqua;
 tag(460,y,466,169,ink);
 text(k?'전략가   /   닻으로 묶기':'영웅   /   집게 반격',485,y+29,23,col,'left');
 text(k?'선원을 보내고 닻을 눌러 한 명을 보낸다.':'붉은 띠를 벗어나거나 집게가 닫힐 때 회피한다.',485,y+65,16,milk,'left');
 text(k?'성공 시 포격 재충전':'금빛에 회피 후 기술로 집게 반격',485,y+96,16,col,'left');
 text(rec.best?'최단 '+(rec.best/30).toFixed(1)+'초':'첫 승리 도전',485,y+129,17,milk,'left');
 for(var i=0;i<3;i++)star(620+i*25,y+129,11,i<(rec.stars||0)?gold:'#45626a');
 btn(707,y+91,195,60,k?'함대 지휘  ›':'직접 전투  ›',function(){side=k;kit=0;floorNo=10;voyage=hunt=true;go('pick')},col,20)
 });
 text('훈장   첫 승  /  두 번 저지  /  집게 무피격',681,447,16,milk);btn(72,379,334,45,'보스 문장   ·   '+rank865(0).n+' / 8 직업',function(){open865('hunt',0)},gold,18)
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
 var locked=Tide.grip864(b),hot=parryNow(b),tint=locked?'#50f3ce':hot?'#ffdc59':'#ff665c';
 var len=c.vertical?310:758;
 g.save();
 if(c.vertical){g.translate(c.x,67);g.rotate(Math.PI/2)}else g.translate(101,c.y);
 box(0,-63,len,126,locked?'#14747845':hot?'#73391355':'#71142c66');
 g.save();g.beginPath();g.rect(0,-61,len,122);g.clip();
 for(var j=-120;j<len;j+=25)poly([j,-62,j+122,62],null,'#21182f30',5);
 g.restore();
 for(var n=-1;n<=1;n+=2){
  var edge=n*63;
  poly([0,edge,len,edge],null,ink,6);
  poly([0,edge,len,edge],null,tint,3);
  for(var i=9;i<len-24;i+=52)poly([i,edge-n*15,i+10,edge-n*5,i+20,edge-n*15],null,tint,3)
 }
 if(!locked){
  box(0,-59,len*.5*k,118,'#55153230');box(len-len*.5*k,-59,len*.5*k,118,'#55153230')
 }
 g.restore()
 }
}
function anchorButton(p){return {x:p.x+84,y:34+.81*p.y-22,w:132,h:44}}
function parryNow(b){
 var c=b.trip&&b.trip.crab;
 return c&&!b.trip.k&&Math.abs(c.vertical?b.hero.x-c.x:b.hero.y-c.y)<=63&&!b.cd[0]&&c.due>b.t&&c.due-b.t<=11
}
function crabNote(b){
 var c=b.trip.crab;
 if(b.trip.k&&c.due){
 var p=anchorButton(c.anchor),u=b.teams[c.binder],alive=c.sent&&u&&u.hp&&u.binding>=c.start,held=alive&&Tide.d(u,c.anchor)<78;
 medal(p.x,p.y,p.w,p.h,held?aqua:gold);text(held?'고정 완료':alive?'이동 중':'닻 터치',p.x+66,p.y+22,18,ink)
 }
 var msg=parryNow(b)?'지금 받아치기!  ·  집게 잡기':c.due?(b.trip.k?'닻으로 선원 보내기':c.vertical?'좌우로 피하기':'위아래로 피하기')+'  '+((c.due-b.t)/TICKS_PER_SECOND).toFixed(1)+'초':c.open>b.t?'껍질 파괴   ·   피해 2배':c.fail>b.t?'집게에 잡혔다!':'갑각왕   ·   집게 저지 '+c.breaks+'회';if(!b.trip.k&&c.due&&Math.abs(c.vertical?b.hero.x-c.x:b.hero.y-c.y)>63)msg='집게 밖  ·  안전';
 if(Tide.grip864(b))msg=c.tap864?'집게 반격 예약 완료':'집게 포착  ·  반격을 누르세요';else if(!b.trip.k&&c.ready856>b.t)msg='집게 획득  ·  기술로 반격';else if(c.impact856&&b.t-c.impact856.t<24)msg='집게 반격  ·  '+c.impact856.n+' 피해';
 if(!b.trip.k){
  if(Tide.grip864(b))msg='집게 고정  ·  '+((c.due-b.t)/30).toFixed(1)+'초';
  else if(c.due)msg=(c.vertical?'세로 집게':'가로 집게')+'  ·  '+((c.due-b.t)/30).toFixed(1)+'초';
  else if(c.open>b.t)msg='피해 2배  ·  '+((c.open-b.t)/30).toFixed(1)+'초'
 }
 var hx=480;if(b.trip.k&&(b.hero.y<155&&Math.abs(b.hero.x-480)<195||b.chief.y<155&&Math.abs(b.chief.x-480)<195))hx=(b.trip.k?b.chief:b.hero).x>531?337:746;if(b.trip.k&&c.due&&c.sent){var unit=b.teams[c.binder];msg=unit&&unit.hp&&unit.binding>=c.start?(Tide.d(unit,c.anchor)<78?'닻 고정 · 유지하세요':'닻으로 이동 중'):'선원 손실 · 닻을 다시 눌러요'}if(c.due&&b.trip.k&&!b.teams.some(function(u){return u.hp}))msg='먼저 선원을 보내세요';tag(hx-145,59,290,35,ink);text(msg,hx,76,17,c.due?'#ffca43':c.open>b.t?aqua:milk)
}

var settings870=false,details870=false;
function portHome(){if(painted('portraits'))splash();else{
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
  cabin811(x,238,148,74,true);
  text(k?'수성의 탑':'통곡의 탑',x+74,261,21,c);text((k?'전략가':'영웅')+'  ·  '+(logbook[k]+1)+'층',x+74,289,16,milk);
  zone(x,238,148,74,function(){setSail(k)})
 }
 towerTab(39,0);towerTab(195,1);

 btn(39,322,180,66,'실시간 대전',function(){notice='';go('lobby')},'#ffca62',22);
 btn(226,322,118,66,'연습 메뉴',function(){voyage=false;go('roles')},milk,18);
 function toggle(x,y,w,h,t,fn,c,n){
  rim(x,y,w,h,'#071a2a','#167d8d',1.6);text(t,x+w/2,y+h/2+1,n,t.indexOf('켜짐')>=0?aqua:milk);zone(x,y,w,h,fn)
 }
 rail811(405,75,false);
 if(!settings870){
  btn(39,419,148,47,'환경 설정',function(){settings870=true},milk,18);
  btn(212,417,243,50,'영웅 연습  ›',function(){side=0;kit=0;voyage=false;go('pick')},aqua,18);
  btn(465,417,226,50,'전략가 연습  ›',function(){side=1;kit=0;voyage=false;go('pick')},aqua,18);
  btn(709,418,209,47,'보스 도전   ›',function(){go('hunt')},gold,20);return
 }
 buttons=[];box(0,0,960,480,'#06161f99');cabin811(228,64,504,346);text('환경 설정',480,109,26,gold);
 toggle(261,150,207,55,sound?'소리 켜짐':'소리 꺼짐',function(){sound=!sound;try{localStorage.setItem('tide.sfx',sound?'on':'off')}catch(e){}},milk,19);
 toggle(492,150,207,55,music817?'음악 켜짐':'음악 꺼짐',function(){music817=!music817;savePort('ew.music817',music817)},milk,19);
 toggle(261,220,207,55,calm?'저자극 켜짐':'저자극 꺼짐',function(){calm=!calm;savePort('ew.calm',calm)},milk,19);
 toggle(492,220,207,55,calm?'진동 중지':haptics?'진동 켜짐':'진동 꺼짐',function(){if(calm){calm=false;haptics=true}else haptics=!haptics;savePort('ew.vibe',haptics)},milk,19);
 btn(261,310,207,58,'전체 화면',function(){var e=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(e.requestFullscreen)e.requestFullscreen().catch(function(){})},milk,19);
 btn(492,310,207,58,'닫기',function(){settings870=false},gold,20)

}
// A single movable sailor, standard hard AI, no alternate combat rules.
var tests878=[
 [0,1,0,[5,0,11,10,6],'검사의 길목','검사와 먼저 맞붙을 곳을 찾아보세요',45],
 [1,0,2,[9,4,0,8,6],'궁수 추격','활잡이가 뒤로 갈수록 두 번째 포격이 강해집니다',55],
 [2,3,3,[10,4,3,0,6],'얼음 폭풍','의무관을 선장 곁으로 피신시키세요',21],
 [3,2,1,[10,4,3,0,6],'닻의 사각','돌진할 때까지 거리를 두세요',75]
],trial878=null,units878=Tide.army.slice(0,4).map(function(a){return a[0]}).concat('선장');
function crewName883(i,smoke){return i===3&&smoke?'약제사':units878[i]}
function scores878(){
 var a=readPort('ew.puzzles.878',[]);
 return tests878.map(function(t,i){
  var row=Array.isArray(a)&&a[i],v=[];
  for(var k=0;k<12;k++)v.push(t[3].indexOf(k)<0&&Array.isArray(row)&&Number.isSafeInteger(row[k])&&Math.abs(row[k])<=100?row[k]:0);
  return v
 })
}
function open878(i){
 if(online||voyage||!tests878[i])return;
 if(!trial878)trial878={hard:hard,kit:kit,side:side,scores:scores878()};
 var a=trial878;
 a.i=i;a.cell=-1;a.playing=false;a.best=Math.max.apply(null,a.scores[i]);
 side=1;kit=tests878[i][1];hard=true;go('puzzle878')
}
function exit878(){
 if(!trial878)return;
 hard=trial878.hard;kit=trial878.kit;side=trial878.side;trial878=null
}
function run878(){
 var a=trial878;if(!a||a.playing||online||voyage||screenId!=='puzzle878')return;
 var t=tests878[a.i],plan=t[3].slice();
 if(a.cell<0||a.cell>11||!Number.isInteger(a.cell)||plan.indexOf(a.cell)>=0)return;
 plan[t[2]]=a.cell;a.playing=true;
 start(t[0],t[1],0,false,null,plan)
}
function done878(){
 var a=trial878;if(!a||!a.playing||online||!s.over)return;
 a.playing=false;
 var u=s.over===2?s.chief:s.hero;
 a.score=(s.over===2?1:-1)*Math.max(1,Math.floor(u.hp*100/u.max));
 var row=a.scores[a.i];row[a.cell]=a.score;
 a.best=Math.max.apply(null,row);
 savePort('ew.puzzles.878',a.scores)
}
function puzzle878(){
 var a=trial878,t=tests878[a.i],row=a.scores[a.i],i=t[2],plan=t[3].slice();
 ocean();titleBar('한 수 역전    /    '+t[4],function(){exit878();go('roles')});
 cabin811(32,78,241,365);
 text('상대   '+Tide.jobs[t[0]][0],152,110,20,milk);
 if(painted('mates'))modelPose(152,215,.82,false,t[0],0);else pirate(152,176,.8,false,false,0,0,t[0]);
 text('금별  ·  선장 체력 '+t[6]+'%',152,244,18,'#ffd265');
 text(a.best?'최고   '+a.best+'%':'원래 배치로는 패배',152,276,18,aqua);
 tests878.forEach(function(q,j){
  var x=49+53*j,best=Math.max.apply(null,a.scores[j]);
  btn(x,322,48,54,String(j+1),function(){open878(j)},j===a.i?'#ffc44f':best?aqua:milk,20);
  if(best>=q[6])star(x+24,397,12,'#ffc44f');else if(best)oval(x+24,397,5,5,aqua)
 });
 var origin=plan[i];if(a.cell>=0)plan[i]=a.cell;
 text(units878[i]+(i===3||i===4?'을':'를')+' 옮길 빈칸 선택',305,90,21,'#ffd265','left');
 text('← 적 진영',903,90,17,milk,'right');
 for(var n=0;n<12;n++)(function(cell){
  var x=301+cell%4*154,y=116+Math.floor(cell/4)*80,j=plan.indexOf(cell),on=a.cell===cell;
  var available=t[3].indexOf(cell)<0,score=row[cell];
  rim(x,y,146,72,j===i?'#67431d':available?'#155865':'#0a2c3a',j===i?'#ffc44f':available?aqua:'#42657b',j===i?3:2);
  if(j>=0){
   var art=j===4?t[1]+4:[5,3,1,6][j];
   if(painted('mates'))modelPose(x+37,y+57,.54,true,art,0);else pirate(x+37,y+39,.51,1,false,0,0,art);
   if(j===4)crown870(x+104,y+20);
   text(units878[j],x+103,y+(j===4?48:36),18,j===i?'#ffe294':milk)
  }else if(cell===origin)text('출발점',x+73,y+36,17,'#8eacb6');
  else text(score?(score>0?'승 '+score+'%':'적 '+(-score)+'%'):'＋',x+73,y+36,score?18:25,score>0?'#ffda78':score?'#ffb7aa':milk);
  if(available)zone(x,y,146,72,function(){a.cell=cell})
 })(n);
 text(t[5],300,387,17,milk,'left');
 if(a.cell>=0)btn(673,369,237,68,'출전   ›',run878,'#ffc44f',23);
 else text('배치 후 자동 전투',793,403,19,aqua)
}
function outcome878(){
 var a=trial878,t=tests878[a.i],win=a.score>0,starred=a.score>=t[6],r=s.review869||[];
 ocean();titleBar('한 수 역전    /    '+t[4],function(){exit878();go('roles')});
 cabin811(120,80,720,302,true);
 var u=win?t[1]+4:t[0];
 port811(275,227,96,win);
 if(painted('mates'))modelPose(275,282,1.26,win,u,0);else pirate(275,241,1.25,win,true,0,0,u);
 if(starred)star(275,135,22,'#ffc44f');
 text(starred?'금별 획득':win?'역전 승리':'패배',592,145,39,win?gold:milk);
 text((win?'선장':'상대')+' 체력 '+Math.abs(a.score)+'%   ·   '+Math.ceil((s.t-90)/30)+'초',592,199,20,milk);
 var idx=[1,5,2,1][a.i],base=[61,0,119,60][a.i];
 text(['선장 피격','후속 포격 적중','치유량','선장 피격'][a.i]+'    '+base+' → '+r[idx]+(idx===2?'':'회'),592,247,21,aqua);
 text('원래 배치   →   이번 배치',592,274,15,milk);
 text(win?'금별 목표   선장 체력 '+t[6]+'% 이상':t[5],592,304,18,gold);
 btn(122,396,198,58,'다시 보기',watch,milk,19);
 btn(338,396,234,58,'다른 칸 시도',function(){open878(a.i)},win?milk:'#ffc44f',19);
 btn(589,396,249,58,a.i===3?'첫 도전으로':'다음 도전   ›',function(){open878((a.i+1)%4)},win?'#ffc44f':milk,19)
}

// Seven decimal digits rank a map, two jobs and an ordered selection of 5 of 12. Last digit is Luhn.
var duel879=null;
// URL fragments contain only bounded game commands. Never deserialize a remote game state.
var abc880='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function num880(n){
 var z='';
 do{z+=abc880[(n&31)+(n>=32?32:0)];n=n>>>5}while(n);
 return z
}
function write880(b,a){
 var v=duel879,d=v&&v.tape;
 if(!d||!v.round||online||side||b.over||b.intro866)return;
 var k=a[0]===20?5:a[0],x=a[1],y=a[2];
 if(k===0&&x===d.x&&y===d.y&&b.hero.dx===x/100&&b.hero.dy===y/100)return;
 if(k===0){d.x=x;d.y=y}
 if(k<0||k>5||!Number.isInteger(x)||!Number.isInteger(y)||Math.abs(x)>4095||Math.abs(y)>4095||++d.count>3072){
  v.tape=null;return
 }
 d.data+=num880((b.t-d.t)*8+k)+num880(x<0?-2*x-1:2*x)+num880(y<0?-2*y-1:2*y);
 d.t=b.t
}
function sum880(z){
 var h=2166136261;
 for(var i=0;i<z.length;i++)h=Math.imul(h^z.charCodeAt(i),16777619);
 return ('00000000'+(h>>>0).toString(16)).slice(-8)
}
function seal880(code,data,b){
 return sum880([code,data,b.t,b.over,b.hero.hp,b.chief.hp,b.damage,b.review869,b.teams.map(function(u){return u.hp})].join('/'))
}
function link880(b){
 var a=duel879;
 if(!a||!a.tape||!b.over||a.tape.data.length>12000)return '';
 var z=(b.class930?b.direct?'D':'C':b.sail929?b.direct?'B':'A':b.aim901?b.direct?'9':'8':b.brace900?b.direct?'7':'6':b.herb882?b.direct?'5':'4':b.wall881?b.direct?'3':'2':b.direct?'1':'0')+a.tape.data;
 return 'https://joeltool.com/eggwar/#fleet1='+a.code+'.r1.'+seal880(a.code,z,b)+z
}
function copy880(){
 var a=duel879,url=link880(s);
 function fail(){a.msg880='복사 실패 · 진형 코드로 도전 가능'}
 if(!url){a.msg880='입력 기록이 길어 진형만 공유할 수 있어요';return}
 try{navigator.clipboard.writeText(url).then(function(){a.msg880='다시 보기 링크 복사 완료'},fail)}catch(e){fail()}
}
function read880(z){
 if(!/^[0-9A-D][A-Za-z0-9_-]{0,12000}$/.test(z))return null;
 var i=1,t=0,list=[];
 function next(){
  var n=0;
  for(var p=0;p<3&&i<z.length;p++){
   var v=abc880.indexOf(z[i++]);n+=(v&31)<<(5*p);
   if(v<32)return n
  }
  return NaN
 }
 while(i<z.length){
  var v=next(),x=next(),y=next(),k=v%8;t+=Math.floor(v/8);
  if(!Number.isFinite(v+x+y)||t<90||t>=2790||k>5||x>8190||y>8190||list.length>=3072)return null;
  x=x%2?-(x+1)/2:x/2;y=y%2?-(y+1)/2:y/2;
  if(k===0&&(Math.abs(x)>100||Math.abs(y)>100)||k===4&&(x<0||x>6||y)||k===5&&!(parseInt(z[0],14)&1))return null;
  list.push([t,[k===5?20:k,x,y]])
 }
 return list
}
function build880(code,raw){return simulateTape938(code,raw,null,2790)}
function simulateTape938(code,raw,plan,limit){
 var v=decode879(code);
 if(!v||typeof raw!=='string'||raw.length>12009)return null;
 var z=raw.slice(8),events=read880(z);
 if(!events)return null;
 var b=Tide.make(v.role,v.cap,v.map),frames=[],i=0,marks=[];
 var mode=parseInt(z[0],14);
 b.easy=0;Tide.deploy866(b,plan||v.plan,mode>=6,mode>=8);if(mode>=2)b.wall881=true;if(mode>=4)Tide.herb882(b);if(mode&1)b.direct=true;
 if(mode>=10){b.sail929=true;b.windTicks=18;if(mode>=12)b.class930=true}
 while(!b.over&&b.t<2790&&b.t<=limit){
  while(i<events.length&&events[i][0]===b.t&&!b.over){
   var e=events[i++][1],dash=b.cd[0],counter=b.hit866,ult=b.power,skill=b.cd[1];
   Tide.order(b,0,e);
   var action=b.hit866&&b.hit866!==counter?'반격':e[0]===1&&b.cd[0]>dash?'회피':e[0]===3&&b.power<ult?'필살기':e[0]===2&&b.cd[1]>skill?Tide.jobs[b.role][1]:'';
   if(action)marks.push([b.t,action])
  }
  if(b.over||b.t===limit)break;
  if(b.t>=90&&b.t%5===0)frames.push(JSON.parse(JSON.stringify(b)));
  Tide.step(b)
 }
 if(!plan&&(!b.over||i!==events.length||seal880(code,z,b)!==raw.slice(0,8)))return null;
 frames.push(b);frames.marks=marks;return frames
}
function watch880(){
 var a=duel879;
 if(!a||a.round||online||!a.raw)return;
 var list=build880(a.code,a.raw);
 if(!list){a.raw='';a.msg='기록 불일치 · 진형만 열었습니다';return}
 a.preview=true;a.oldSide=side;a.oldKit=kit;side=0;kit=a.v.role;s=list[list.length-1];ghost=null;
 a.benchmark=!s.sail929&&s.over===1&&!s.chief.hp?s.t:0;
 a.source938=/^[89]$/.test(a.raw[8])?{code:a.code,raw:a.raw,end:s}:null;
 a.marks=list.marks;
 historyFrames=list;run854(true);go('replay')
}
function panel880(b){
 var f=film854,a=duel879,last=null,next=null;
 a.marks.forEach(function(m){
  if(m[0]<=f.at)last=m;
  if(m[1]==='반격'&&m[0]>f.at+16&&!next)next=m
 });
 box(0,351,960,129,ink);
 text(a.sim938?'모의전':'친구의 플레이',55,381,19,aqua,'left');
 text(((f.at-90)/30).toFixed(1)+' / '+((f.end-90)/30).toFixed(1)+'초',567,381,17,milk,'right');
 if(a.sim938){
  text(f.at===f.end?(b.over?(b.over===1?'영웅 우세':'함대 우세'):'기록 종료 · 승패 미정'):'친구의 조작 재현',272,381,19,gold);
  if(f.at===f.end)text('선장 최종 체력   원본 '+Math.max(0,Math.ceil(a.source938.end.chief.hp))+'   →   새 배치 '+Math.max(0,Math.ceil(s.chief.hp)),302,458,16,milk);else text('선장 체력  '+Math.max(0,Math.ceil(historyFrames[replayAt].chief.hp)),302,458,16,milk)
 }else text(f.at===f.end?(b.over===1?'영웅 승리':'함대 승리'):last&&f.at-last[0]<24?last[1]:'',318,381,21,'#ffca49');
 box(58,430,501,6,sea);box(58,430,501*(f.at-90)/Math.max(1,f.end-90),6,aqua);
 a.marks.forEach(function(m){
  if(m[1]==='반격')oval(58+501*(m[0]-90)/Math.max(1,f.end-90),433,5,5,'#ffca49')
 });
 oval(58+501*(f.at-90)/Math.max(1,f.end-90),433,9,9,milk);
 btn(597,360,155,47,f.at===f.end?'한 번 더':f.pause?'이어 보기':'일시 정지',function(){
  if(f.at===f.end)run854(true);else f.pause=!f.pause
 },milk,17);
 btn(597,416,155,46,next?'다음 반격':'마지막 장면',function(){
  seek854(next?next[0]-15:f.end-120);f.pause=false
 },milk,17);
 if(a.sim938)btn(771,365,144,94,'다시 배치',return880,'#ffc44f',19);
 else if(a.source938){
  btn(771,360,144,49,'도전하기',return880,milk,18);
  btn(771,415,144,49,'재배치',edit938,'#ffc44f',18)
 }else btn(771,365,144,94,'도전하기',return880,'#ffc44f',19)
}
function return880(){
 var a=duel879;
 if(a&&a.sim938){a.sim938=a.preview=false;film854=null;openChart938(a);return}
 if(a&&a.preview){a.preview=false;side=a.oldSide;kit=a.oldKit;film854=null;go('fleet879');return}
 go('result')
}

function mod884(body){
 var m=0;for(var i=0;i<body.length;i++)m=(m*10+Number(body[i]))%97;
 return ('0'+m).slice(-2)
}
function check879(body){
 var sum=0;
 for(var i=0;i<7;i++){var v=+body[i]*(i%2?1:2);sum+=v>9?v-9:v}
 return (10-sum%10)%10
}
function encode879(role,cap,map,plan){
 if(jobId(role)!==role||jobId(cap)!==cap||!Number.isInteger(map)||map<0||map>2||!Tide.valid866(plan))return '';
 var n=(map*4+cap)*4+role,cells=[0,1,2,3,4,5,6,7,8,9,10,11];
 if(plan[0]>=100000){
  var full='9'+('0'+n).slice(-2)+plan.map(function(v){return String(v).slice(1)}).join('');
  return full+mod884(full)
 }
 plan.forEach(function(j){var k=cells.indexOf(j);n=n*cells.length+k;cells.splice(k,1)});
 var body=('0000000'+n).slice(-7);return body+check879(body)
}
function decode879(code){
 if(typeof code==='string'&&/^9\d{29}$/.test(code)){
  var r=+code.slice(1,3),a=[];
  if(r>=48||mod884(code.slice(0,28))!==code.slice(28))return null;
  for(var j=3;j<28;j+=5)a.push(100000+Number(code.slice(j,j+5)));
  return Tide.valid866(a)?{role:r%4,cap:Math.floor(r/4)%4,map:Math.floor(r/16),plan:a}:null
 }
 if(typeof code!=='string'||!/^\d{8}$/.test(code)||check879(code)!==+code[7])return null;
 var n=+code.slice(0,7),cells=[0,1,2,3,4,5,6,7,8,9,10,11],idx=[];
 for(var k=8;k<=12;k++){idx.unshift(n%k);n=Math.floor(n/k)}
 if(n>=48)return null;
 return {role:n%4,cap:Math.floor(n/4)%4,map:Math.floor(n/16),plan:idx.map(function(i){return cells.splice(i,1)[0]})}
}
function recent879(){
 var a=readPort('ew.fleets.879',[]);
 return Array.isArray(a)?a.slice(0,12).filter(function(e){return e&&decode879(e.code)&&Number.isInteger(e.t)&&(e.t===0||e.t>90&&e.t<=2790)}):[]
}
function badges926(i,sail){
 var m=readPort((sail?'ew.sail929.':'ew.raid926.')+i,0);
 return Number.isInteger(m)&&m>=0&&m<16?m:0
}
function count926(m){return (m&1)+(m>>1&1)+(m>>2&1)+(m>>3&1)}
function note879(b){
 var a=duel879;
 if(!a||!a.round||online||side||!b.over||a.code!==encode879(b.role,b.cap,b.map,b.fleet866))return;
 a.round=false;
 if(a.isle926){
  var j=a.isle926.i,bit=1<<b.role,m=badges926(j,b.sail929);
  a.first926=false;
  if(b.over===1&&!b.chief.hp&&a.four913.rows[b.role].b.over===2&&!(m&bit)){
   savePort((b.sail929?'ew.sail929.':'ew.raid926.')+j,m|bit);a.first926=!!(badges926(j,b.sail929)&bit)
  }
  return
 }
 var old=a.best,rows=recent879().filter(function(e){return e.code!==a.code});
 a.record=b.over===1&&!b.chief.hp&&(!old||b.t<old);if(a.record)a.best=b.t;
 rows.unshift({code:a.code,t:a.best});savePort('ew.fleets.879',rows.slice(0,12))
}
function verified938(a){
 return a&&!online&&!a.round&&a.source938&&a.source938.code===a.code&&a.source938.raw===a.raw
}
function edit938(){
 var a=duel879;if(!verified938(a)||!a.preview||a.edit938)return;
 return880();
 a.edit938={side:side,kit:kit,map:terrain,enemy:enemy874,plan:plan866,state:s,frames:historyFrames,marks:a.marks};
 side=1;kit=a.v.cap;terrain=a.v.map;enemy874=a.v.role;plan866=a.v.plan.slice();openChart938(a)
}
function openChart938(a){
 var e=a.edit938;
 go('pick');edit866=true;sel866=e.sel==null?-1:e.sel;last884=e.undo||null;draw()
}
function exit938(silent){
 var a=duel879,e=a.edit938;
 side=e.side;kit=e.kit;terrain=e.map;enemy874=e.enemy;plan866=e.plan;s=e.state;historyFrames=e.frames;a.marks=e.marks;
 film854=null;a.edit938=null;a.sim938=a.preview=false;
 if(silent!==true)go('fleet879')
}
function reset938(){
 last884=plan866.slice();plan866=duel879.v.plan.slice();sel866=-1;trim891=null
}
function replay938(a,plan){
 if(!verified938(a)||!a.edit938||!Tide.valid866(plan))return null;
 return simulateTape938(a.code,a.raw,plan.slice(),a.source938.end.t)
}
function simulate938(){
 var a=duel879,list=replay938(a,plan866);if(!list)return;
 var e=a.edit938;e.sel=sel866;e.undo=last884;e.msg='';
 a.sim938=a.preview=true;a.marks=list.marks;s=list[list.length-1];historyFrames=list;ghost=null;
 run854(true);go('replay')
}
function copy938(){
 var a=duel879,v=a.v,e=a.edit938,code=encode879(v.role,v.cap,v.map,plan866);
 if(!code)return;
 e.code=code;
 function done(msg){if(a.edit938===e&&e.code===code)e.msg=msg}
 function fail(){done('친구 진형 코드   '+code)}
 try{navigator.clipboard.writeText('https://joeltool.com/eggwar/#fleet1='+code).then(function(){done('도전 링크 복사 완료')},fail)}catch(err){fail()}
}
function view938(){
 var a=duel879,e=a.edit938,b=a.source938.end;
 ocean();rail811(0,58,true);
 btn(18,7,127,42,'‹ 돌아가기',exit938,milk,17);
 text('재배치    /    '+Tide.jobs[b.role][0]+'   VS   '+Tide.jobs[b.cap+4][0],473,29,22,gold);
 btn(782,7,149,42,'원본 복원',reset938,milk,17);
 cabin811(35,79,235,348);
 if(haul884&&haul884.moved){seaChart884();return}
 if(sel866>=0)helm891();
 else{
  text('친구의 기록',152,129,21,aqua);
  text(b.over===1?'영웅 승리':'함대 승리',152,186,29,gold);
  text(((b.t-90)/30).toFixed(1)+'초',152,225,22,milk);
  text('선장 체력  '+Math.max(0,Math.ceil(b.chief.hp)),152,290,18,milk);
  text('영웅 체력  '+Math.max(0,Math.ceil(b.hero.hp)),152,322,18,milk)
 }
 seaChart884();
 btn(650,365,126,62,'모의전',simulate938,'#ffc44f',20);
 btn(784,365,130,62,'링크 복사',copy938,milk,18);
 text(e.msg&&e.code===encode879(b.role,b.cap,b.map,plan866)?e.msg:'모의전은 친구가 조작한 시간까지만 진행됩니다',480,455,16,aqua)
}
function stop879(){
 if(duel879&&duel879.edit938)exit938(true);
 var a=duel879;if(!a)return;
 side=a.side;kit=a.kit;hard=a.hard;duel879=null;if(a.isle926){isle925=a.isle926;leave925()}
}
function back879(){
 var a=duel879;if(!a)return;
 var island=a.isle926;a.isle926=null;
 stop879();
 if(a.from==='pick'){
  go('pick');edit866=true;rival869=a.rival;sel866=-1;if(a.four913){trial911=a.four913;last884=a.undo913;if(island){isle925=island;plan866=a.four913.plan.slice();sel866=island.k}}draw()
 }else if(a.from==='home')go('home');else go('roles')
}
function open879(code,from){
 if(online||voyage||trial878||viewing||duel879)return;
 var v=decode879(code);
 if(code&&!v)return;
 duel879={from:from,kit:kit,side:side,hard:hard,rival:rival869,digits:'',manual:!!manual88};
 if(v)load879(code);else go('digits879')
}
function load879(code){
 var a=duel879,v=decode879(code);if(!a||!v)return;
 var prev=recent879().filter(function(e){return e.code===code})[0];
 a.best=prev?prev.t:0;a.code=code;a.show884=false;a.v=v;a.msg='';a.round=false;go('fleet879')
}
function launch879(){
 var a=duel879;if(!a||a.round||online||voyage||!a.v)return;
 var v=decode879(a.code);if(!v)return;
 a.frames927=a.lesson927=null;a.tape={data:"",count:0,t:0};a.msg880="";a.round=true;a.record=false;side=0;kit=v.role;hard=true;
 start(v.role,v.cap,v.map,false,null,v.plan);if(a.sail929&&a.isle926){s.sail929=true;s.class930=true;s.windTicks=18;draw()}
}
function copy879(){
 var a=duel879,url='https://joeltool.com/eggwar/#fleet1='+a.code;
 function fail(){a.show884=true;a.msg='위 숫자 코드를 공유하세요'}
 try{navigator.clipboard.writeText(url).then(function(){a.msg='도전 링크 복사 완료'},fail)}catch(e){fail()}
}
function digits879(){
 var a=duel879;
 ocean();titleBar('친구 진형   /   코드 입력',back879);
 cabin811(60,84,412,342);
 text('최근 도전',266,118,22,gold);
 var recent=recent879().slice(0,4);
 if(!recent.length){
  anchor811(267,211,1.9,brass811);
  text('전략가의 함대 배치 화면에서',266,298,19,milk);
  text('도전 코드를 만들 수 있어요',266,333,19,aqua)
 }
 recent.forEach(function(e,i){
  btn(91,151+i*64,350,52,(e.code.length>8?'자유 배치 · '+e.code.slice(-5):e.code)+'    '+(e.t?((e.t-90)/30).toFixed(1)+'초':'재도전'),function(){load879(e.code)},milk,20)
 });
 text(a.bad?'코드를 다시 확인하세요':(a.digits[0]==='9'?a.digits:(a.digits+'────────').slice(0,8)),702,103,a.bad?20:a.digits.length>15?16:28,a.bad?'#ff987f':milk);
 for(var j=0;j<12;j++)(function(k){
  var digit=k===10?'0':String(k+1);
  btn(509+131*(k%3),146+Math.floor(k/3)*73,120,59,k===9?'지우기':k===11?'확인':digit,function(){
   if(k===11){if(decode879(a.digits))load879(a.digits);else a.bad=true;return}
   if(a.bad){a.digits='';a.bad=false;if(k===9)return}
   if(k===9)a.digits=a.digits.slice(0,-1);else if(a.digits.length<(a.digits[0]==='9'?30:8))a.digits+=digit
  },k===11?'#ffc44f':milk,k===9?18:22)
 })(j)
}
function fleet879(){
 var a=duel879,v=a.v;
 ocean();titleBar('진형 돌파   /   '+['해변','화산','설원'][v.map],back879);
 cabin811(39,78,318,346);
 text(a.code.length>8?'자유 배치  ·  링크로 공유':'도전 코드',198,114,18,aqua);
 if(a.code.length>8&&!a.show884)btn(103,137,190,40,'숫자 코드 보기',function(){a.show884=true},milk,16);else if(a.code.length>8){text(a.code.slice(0,15),198,149,21,gold);text(a.code.slice(15),198,175,21,gold)}else text(a.code,198,163,39,'#ffd268');
 btn(77,201,241,54,'도전 링크 복사',copy879,milk,19);
 text(a.msg||(a.code.length>8?'링크를 열면 이 위치 그대로 도전':'연습 → 친구 진형에서 입력'),198,288,17,aqua);
 text(a.benchmark?'친구 기록   '+((a.benchmark-90)/30).toFixed(1)+'초':a.best?'최고 기록   '+((a.best-90)/30).toFixed(1)+'초':'선장을 쓰러뜨리세요',198,346,20,milk);
 if(a.raw)btn(66,369,263,46,/[A-D]/.test(a.raw[8])?'파도 타기 기록 보기':'친구의 플레이 보기',watch880,'#ffc44f',18);
 else text('시간 기록은 이 기기에 저장',198,389,16,aqua);
 text(Tide.jobs[v.role][0]+'    VS    '+Tide.jobs[v.cap+4][0],649,95,23,gold);
 mini884(v.plan,v.cap,385,122,542,216,null,Tide.col884(v.plan[3])===3);
 btn(388,363,190,60,a.manual?'직접 공격  ↻':'자동 공격  ↻',function(){a.manual=!a.manual},milk,18);
 btn(592,363,330,60,a.raw&&/[A-D]/.test(a.raw[8])?'대전 규칙으로 돌파':'영웅으로 돌파   ›',launch879,'#ffc44f',22)
}
// Find a usable danger window in the finished battle. Never change live input or scores.
function drill927(){
 if(!duel879||!duel879.four913||online||side||!s.over||!s.chief.hp||!historyFrames.length)return null;
 var a=duel879;if(a.frames927===historyFrames)return a.lesson927;
 a.frames927=historyFrames;a.lesson927=null;
 var c=coach894(s);
 if(c&&c.tick>=historyFrames[0].t&&c.tick<s.t&&scene897({coach:c}))a.lesson927=c;
 if(!a.lesson927)for(var i=0;i<historyFrames.length;i++){
  var b=historyFrames[i];
  if(!b.fleet866||b.hero.stun||!Tide.gold866(b))continue;
  var u=b.teams.slice(0,3).concat(b.chief).filter(function(z){
   return z.hp&&!z.stun&&z.wind>0&&z.wind<=10&&Tide.d(b.hero,{x:z.ax,y:z.ay})<z.rad
  })[0];
  if(!u)continue;
  c={tick:b.t,end:u.wind,head:'금색일 때 회피',tip:'회피에서 반격까지 밀고 놓으세요'};
  var v=scene897({coach:c});
  if(v&&!v.fallback){a.lesson927=c;break}
 }
 return a.lesson927
}
function start927(){
 var c=drill927();if(!c||screenId!=='result')return;
 clip894(c);
 if(screenId==='replay'&&film854&&film854.coach===c){film854.raid927=true;practice897(film854);draw()}
}
function end879(){
 var a=duel879,win=s.over===1,lesson=drill927();
 ocean();titleBar(s.sail929?'파도 타기  /  '+Tide.jobs[s.role][0]:a.four913?'내 함대 돌파  /  '+Tide.jobs[s.role][0]:'진형 돌파    /    '+(a.code.length>8?'자유 배치':a.code),back879);
 cabin811(127,85,706,267,true);
 port811(276,218,94,win);
 if(painted('mates'))modelPose(276,277,1.24,!win,win?s.role:s.cap+4,0);else pirate(276,237,1.32,!win,true,0,0,win?s.role:s.cap+4);
 var timed=s.chief.hp&&s.hero.hp;
 text(timed?win?'판정 승리':'판정 패배':win?a.record?'최고 기록!':'돌파 성공':'돌파 실패',578,145,37,'#ffd268');
 text(s.class930&&!timed&&win?'선장 격파   ·   '+['공격 차단','장거리 사격','무리 둔화','근접 흡혈'][s.role]+' '+(s.procs930||0)+'회':s.sail929&&!timed&&win?'선장 격파   ·   강화 적중 '+(s.cuts929||0)+'회':a.four913&&!timed&&win?'선장 격파  ·  남은 체력 '+Math.max(1,Math.floor(s.hero.hp*100/s.hero.max))+'%':timed?'시간 종료   ·   남은 체력 비율 판정':win?'돌파 시간   '+((s.t-90)/30).toFixed(1)+'초':'적 선장 체력   '+Math.max(1,Math.floor(100*s.chief.hp/s.chief.max))+'%',578,203,23,milk);
 text(s.class930&&s.chief.hp?['원을 벗어나 공격을 준비하는 적을 베세요','원을 벗어난 뒤 거리를 벌리고 쏘세요','원을 벗어나 적이 모인 곳을 얼리세요','원을 벗어나 적에게 붙어서 체력을 빼앗으세요'][s.role]:s.sail929&&s.chief.hp?'붉은 원을 걸어서 벗어나면 다음 공격이 강해져요':lesson?['반격하면 바로 다시 회피할 수 있어요','반격으로 필살기를 충전하세요','반격으로 적의 발을 늦추세요','선원부터 반격해 체력을 채우세요'][s.role]:a.isle926?(win&&!s.chief.hp?(a.first926?'첫 돌파!':'돌파 완료')+'   ·   '+ports925[a.isle926.i][0]+'  '+count926(badges926(a.isle926.i,s.sail929))+'/4':'제한 시간 안에 내 함대의 선장을 쓰러뜨리세요'):a.four913?'내 함대가 버틴 시간  '+(Math.max(0,s.t-90)/30).toFixed(1)+'초   ·   남은 선원 '+s.teams.slice(0,4).filter(function(u){return u.hp}).length+'명':timed?'선장을 격파해야 기록이 남습니다':win?'개인 최고   '+((a.best-90)/30).toFixed(1)+'초':advice869(s),578,264,18,aqua);
 if(lesson&&!s.sail929){
  btn(390,290,183,46,'반격 연습',start927,aqua,18);
  if(a.msg880)text(a.msg880.indexOf('길어')>=0?'기록이 너무 길어요':a.msg880.indexOf('실패')>=0?'링크 복사 실패':'링크 복사 완료',687,313,15,milk);else btn(586,290,198,46,'다시 보기 링크',copy880,milk,17)
 }
 else if(a.msg880)text(a.msg880,578,313,17,'#ffdf92');
 else btn(414,290,328,46,'다시 보기 링크 복사',copy880,milk,18);
 btn(123,379,196,61,'다시 보기',watch,milk,19);
 btn(333,379,230,61,a.isle926?'항로 결과로':a.four913?'4연전으로':'진형 확인',function(){if(a.four913)back879();else load879(a.code)},milk,20);
 btn(577,379,260,61,'한 번 더',launch879,'#ffc44f',22)
}

function role913(x,y,w,h,i,selected){
 var c=i?'#ffbf69':'#66e6d4',cx=x+w-96,cy=y+h/2;
 rim(x,y+5,w,h,ink,ink,2);
 rim(x,y,w,h,wash(x,y,w,h,i?'#663944':'#11576c','#0a2337'),selected?'#ffcd63':'#62989d',selected?4:2);
 g.save();g.beginPath();g.rect(x+5,y+6,w-10,h-12);g.clip();
 oval(cx,cy,82,82,i?'#a85839':'#167e91',ink,5);oval(cx,cy,76,76,null,c,2);
 if(i){
  pirate(cx-55,cy+25,.78,1,true,0,0,5);
  pirate(cx+46,cy+24,.77,1,true,0,0,6);
  pirate(cx,cy-8,1.15,1,true,0,0,4)
 }else pirate(cx,cy+15,1.49,0,false,0,0,0);
 g.restore();
 text(i?'전략가':'영웅',x+23,cy-31,32,c,'left');
 text(i?'직접 배치 · 자동 전투':'직접 조작 · 선장 격파',x+23,cy+9,18,milk,'left');
 if(selected!=null)text(selected?'선택한 역할':'눌러서 선택',x+23,cy+47,17,selected?'#ffdc88':aqua,'left');
 else text(i?'선장 선택  ›':'영웅 선택  ›',x+23,cy+54,20,c,'left');
 if(selected==null)text(!hard?'받는 피해 감소':(i?(hard===2?'느린 반응':'빠른 반응'):(hard===2?'기본 진형':'무작위 진형'))+' · 대전 피해량',x+23,cy+107,16,milk,'left')
}
function room913(){
 var y=73;
 for(var i=0;i<2;i++)(function(k){
  var x=42+k*448;role913(x,y,428,168,k,side===k);
  zone(x,y,428,168,function(){side=k})
 })(i);
 text('방장이 첫 역할 선택   ·   매 판 역할 교대',480,267,18,milk);
 btn(43,293,210,68,'빠른 대전',function(){lobby('quick')},'#ffca62',23);
 btn(264,293,210,68,'등급전',function(){lobby('rank')},milk,22);
 btn(485,293,210,68,'친구 방 만들기',function(){lobby('create')},milk,20);
 btn(706,293,210,68,'코드로 입장',function(){viewing=false;go('enter')},aqua,20);
 btn(43,386,152,54,'관전',function(){viewing=true;go('enter')},aqua,18);
 if(last852)btn(723,386,193,54,'지난 대전 진단',open852,milk,17);
 text(notice||'3판 2선승   ·   이달의 기기 등급   '+tier()+'  '+rating,458,414,18,notice?'#ffbd89':milk)
}
function invade913(i){
 var a=trial911;
 if(!a||!a.done||online||voyage||!side||duel879||!a.rows[i])return;
 var code=encode879(i,kit,terrain,a.plan),undo=last884;
 var v=isle925;
 if(v&&(a.rows[i].b.over!==2||trial878||viewing||!decode879(code)))return;
 isle925=null;
 open879(code,'pick');
 if(duel879){duel879.four913=a;duel879.undo913=undo;duel879.isle926=v;duel879.sail929=!!(v&&a.sail929);launch879()}
 else isle925=v
}


function level952(){return hard===2?'중급':hard?'고급':'초급'}
function roles(){
 ocean();titleBar('혼자 연습  /  역할 선택',function(){leave()});
 for(var j=0;j<2;j++)(function(i){
 var x=50+441*i;
 role913(x,89,418,293,i,null);
 zone(x,89,418,293,function(){side=i;kit=0;go('pick')})
 })(j);
 if(!online&&!voyage)btn(582,400,270,59,'한 수 역전   ›',function(){open878(0)},gold,21);
 if(!online&&!voyage)btn(56,400,221,59,'친구 진형   ›',function(){open879('','roles')},aqua,19);
 btn(292,400,273,59,'연습 난이도    '+level952()+'   ↻',function(){hard=!hard?2:hard===2?true:false},milk,19)
}
var book819=false,discovered819=readPort('ew.giants819',{})||{},mixes819=[3,5,9,6,10,12];
function logGiant819(){
 var u=s.teams[4];
 if(u.fused&&!discovered819[u.fused]){
  discovered819[u.fused]=true;savePort('ew.giants819',discovered819)
 }
}
function guide819(){
 ocean();titleBar('거인 도감   ·   '+mixes819.filter(function(k){return discovered819[k]}).length+' / 6',function(){book819=false;go('pick')});
 text('같은 병종을 다시 눌러 정예로 만드세요. 정예 둘이 모이면 거인 카드에서 합체 예약  ·  지휘력 2',480,83,19,milk);
 mixes819.forEach(function(mask,i){
  var x=35+300*(i%3),y=108+155*Math.floor(i/3),known=discovered819[mask];
  cabin811(x,y,288,145,known);
  oval(x+65,y+70,49,50,'#10384b',known?gold:'#376a7a',3);
  if(painted('giants'))modelPose(x+63,y+107,.86,false,i,calm?0:1+Math.floor(time*8+i)%10,paint.giants);
  var names=Tide.army.slice(0,4).filter(function(v,j){return mask&(1<<j)}).map(function(v){return v[0]});
  text(fusionNames819[mask]+' 거인',x+191,y+38,22,known?gold:milk);
  text(names.join(' + '),x+191,y+71,19,milk);
  text(mix819(mask),x+191,y+100,17,aqua);
  if(known)star(x+36,y+32,13,gold)
 });
 text('10초부터 합체  ·  가까운 정예 둘을 소모합니다. 전선을 지켜야 한다면 둘을 유지하세요.',480,442,18,gold)
}

var presets866=[[5,0,11,10,6],[4,8,1,10,5],[5,3,2,10,6]],plan866=presets866[0].slice(),remote866=null,edit866=false,sel866=-1,net866=false;
// Local practice only. Keep challenges separate for each captain, terrain and difficulty.
var enemy874=-1,book874=false,cache874={},changed874=false;
function key874(cap,map,mode,role){
 return 'ew.fleet874.'+[cap,map,+mode,role].join('.')
}
function best874(cap,map,mode,role){
 var key=key874(cap,map,mode,role);
 if(!(key in cache874)){
  var v=readPort(key,null);
  cache874[key]=v&&Tide.valid866(v.plan)&&Number.isInteger(v.hp)&&v.hp>=0&&v.hp<=100&&Number.isFinite(v.life)&&v.life>0&&v.life<=1&&Number.isInteger(v.t)&&v.t>=0&&v.t<=2700?v:null
 }
 return cache874[key]
}
function count874(){
 var n=0;
 for(var i=0;i<4;i++)if(best874(kit,terrain,hard,i))n++;
 return n
}
function record874(b){
 changed874=false;
 if(!b.fleet866||online||viewing||!side||voyage||b.over!==2||!Tide.valid866(b.fleet866))return;
 var old=best874(b.cap,b.map,hard,b.role),key=key874(b.cap,b.map,hard,b.role);
 var hp=Math.ceil(100*b.chief.hp/b.chief.max),t=Math.max(0,b.t-90);
 var life=b.chief.hp/b.chief.max;
 if(old&&(old.life>life||old.life===life&&old.t<=t))return;
 changed874=true;
 var v={plan:b.fleet866.slice(),hp:hp,life:life,t:t};
 cache874[key]=v;savePort(key,v)
}
function open874(){
 if(online||!side||voyage)return;
 sel866=-1;book874=true
}
function select874(i,restore){last884=null;
 if(online||!side||voyage)return;
 var v=best874(kit,terrain,hard,i);
 if(restore&&v)plan866=v.plan.slice();
 if(rival869&&rival869.role!==i)rival869=null;
 enemy874=i;book874=false;sel866=-1
}
function next874(){
 if(online||!side||!s.fleet866)return;
 var role=s.role;
 kit=s.cap;terrain=s.map;plan866=s.fleet866.slice();
 go('pick');edit866=true;
 for(var i=1;i<4;i++)if(!best874(kit,terrain,hard,(role+i)%4))break;
 select874((role+(i===4?1:i))%4,false);open874();draw()
}
function rivals874(){
 ocean();titleBar(count874()===4?'네 영웅 격파   ·   제독':'상대 선택   ·   '+count874()+' / 4',function(){book874=false});
 text(Tide.jobs[kit+4][0]+'    /    '+['해변','화산','설원'][terrain]+'    /    '+level952(),480,87,20,milk);
 for(var j=0;j<4;j++)(function(i){
  var x=35+i*225,y=114,v=best874(kit,terrain,hard,i),on=enemy874===i;
  cabin811(x,y,212,298,on);
  if(on)rim(x+2,y+2,208,294,null,gold,3);
  text(Tide.jobs[i][0],x+106,y+33,22,milk);
  if(painted('mates'))modelPose(x+106,y+135,.78,false,i,0);else pirate(x+106,y+99,.76,false,false,0,0,i);
  if(v)star(x+169,y+77,14,gold);
  text(['근접 연속 베기','원거리 관통','광역 둔화','연타와 회복'][i],x+106,y+157,18,aqua);
  text(v?'승리  ·  선장 체력 '+v.hp+'%':'첫 승리 도전',x+106,y+192,17,v?gold:milk);
  zone(x,y,212,215,function(){select874(i,false)});
  btn(x+16,y+221,180,53,on?'배치 계속':'상대 선택',function(){select874(i,false)},on?gold:milk,19)
 })(j);
 text(count874()===4?'제독 달성   ·   더 많은 체력을 남겨 기록을 경신하세요':'같은 선장과 전장, 난이도로 네 영웅을 모두 이기면 제독 달성',480,445,18,gold)
}
// Only a local rematch has a deterministic opponent. Never simulate the live state.
var forecast915=null;
function context915(){
 var r=rival869;
 return r&&!online&&side&&r.role===enemy874&&r.cap===kit&&r.map===terrain&&allowed884()?r:null
}
function fresh915(r){
 var a=forecast915;
 return a&&a.r===r&&a.plan.every(function(n,i){return plan866[i]===n})?a:null
}
function tick915(){
 var r=context915();
 if(!r||same886(r.plan,plan866)){forecast915=null;return}
 if(haul884||unavailable829())return;
 var a=fresh915(r);
 if(!a){
  forecast915={r:r,plan:plan866.slice(),due:performance.now()+110};
  return
 }
 if(a.score||performance.now()<a.due)return;
 var start=performance.now();
 if(!a.b){
  var v=a.b=Tide.make(r.role,r.cap,r.map);
  v.easy=r.hard?0:2;Tide.deploy866(v,a.plan);v.wall881=true;Tide.herb882(v)
 }
 var b=a.b;
 for(var i=0;i<120&&!b.over;i++){
  Tide.bot(b,0,r.hard);Tide.step(b);
  if(i%5===4&&performance.now()-start>=2.5)break
 }
 if(b.over){a.label=life915(b);a.score=score869(b);a.won=b.over===2;a.b=null}
}
function compare915(){
 var r=context915();
 if(!r||haul884||same886(r.plan,plan866))return;
 open885();
 if(opening885&&opening885.tracks.length===2){
  opening885.rematch915=true;scan892(opening885);opening885.scan=1
 }
}
function life915(b){
 var win=b.over===2,u=win?b.chief:b.hero;
 return (win?'승 · 선장 ':'패 · 적 ')+Math.ceil(u.hp*100/u.max)+'%'
}
// Earliest continuous 1 s with opposite health-ratio leaders. Ignore narrow leads.
function split915(ts){
 var since=0,dir=0;
 function gap(f){
  var c=f.crew[4],h=f.crew[5];
  return c.hp/c.max-h.hp/h.max
 }
 for(var n=1;n<Math.min(ts[0].frames.length,ts[1].frames.length);n++){
  var v=gap(ts[0].frames[n]),w=gap(ts[1].frames[n]);
  var next=v>=.05&&w<=-.05?1:v<=-.05&&w>=.05?-1:0;
  if(next!==dir){dir=next;since=n}
  if(dir&&n-since>=30)return {t:n,k:4,lead915:dir,what:'체력 우세'}
 }
 return null
}
function preview915(r){
 var changed=!same886(r.plan,plan866),a=fresh915(r);
 if(!changed||haul884&&haul884.moved){
  text('직전  '+(r.life915||r.score),449,27,20,milk);return
 }
 var label=a&&a.score?'예상 '+a.label:'모의전 중';
 text('직전 '+(r.life915||r.score),375,28,16,milk);
 text(label,519,28,17,a&&a.score?a.won?aqua:'#ffac88':milk)
}


function header874(){
 rail811(0,58,true);
 btn(19,8,103,38,'‹  돌아가기',function(){edit866=false;rival869=null;sel866=-1},milk,16);
 btn(143,7,161,43,'함대 4연전',begin911,'#ffc44f',18);
 var v=best874(kit,terrain,hard,enemy874);
 if(context915()&&(!v||!same886(rival869.plan,plan866)))preview915(rival869);else if(v)btn(328,7,230,43,'최고 진형   '+v.hp+'%   ↺',function(){select874(enemy874,true)},aqua,17);
 else text('첫 승리 도전',448,28,17,gold);
 btn(595,6,330,45,'상대  ·  '+Tide.jobs[enemy874][0]+'     '+count874()+'/4   ›',open874,gold,19)
}
var haul884=null,last884=null;
// Find the fewest legal button presses near a support boundary.
var route891=null;
function course891(k){
 if(k!==0&&k!==3)return null;
 var id=k+':'+plan866.join(',');
 if(route891&&route891.id===id)return route891.hint;
 route891={id:id,hint:null};
 var a=plan866.map(function(n){return Tide.pack884(Tide.point884(n))}),u=Tide.point884(a[k]),c=Tide.point884(a[4]);
 var slot=k===0?0:1;
 if(links884(a)[slot]||Tide.d(u,c)>(slot?185:146)+8)return null;
 var nodes=[{x:u.x,y:u.y,n:0}],seen={};seen[a[k]]=true;
 var dirs=[[1,0,'→'],[-1,0,'←'],[0,1,'↓'],[0,-1,'↑']];
 for(var j=0;j<nodes.length;j++){
  var p=nodes[j];if(p.n>=8)break;
  for(var i=0;i<4;i++){
   var d=dirs[i],x=p.x+d[0],y=p.y+d[1];
   if(x<460||x>836||y<124||y>332)continue;
   var n=Tide.pack884({x:x,y:y});if(seen[n])continue;seen[n]=true;a[k]=n;
   if(!Tide.valid866(a))continue;
   var v={x:x,y:y,n:p.n+1,first:p.first||d};
   if(links884(a)[slot]){route891.hint=v;return v}
   nodes.push(v)
  }
 }
 return null
}

var trim891=null;
function next891(i,dx,dy){
 if(i<0||i>4||Math.abs(dx)+Math.abs(dy)!==1)return null;
 var u=Tide.point884(plan866[i]),x=u.x+dx,y=u.y+dy;
 // Guard row edges before packing, otherwise x=837 wraps to the next row.
 if(x<460||x>836||y<124||y>332)return null;
 var a=plan866.map(function(n){return Tide.pack884(Tide.point884(n))});
 a[i]=Tide.pack884({x:x,y:y});return Tide.valid866(a)?a:null
}
function trimStep891(i,dx,dy){
 if(!allowed884()||haul884||i!==sel866)return false;
 var a=next891(i,dx,dy);if(!a)return false;
 if(!trim891||trim891.i!==i||trim891.plan!==plan866){
  trim891={i:i,base:plan866.slice(),before:last884};last884=trim891.base
 }
 if(Tide.d(Tide.point884(a[i]),Tide.point884(trim891.base[i]))===0){
  plan866=trim891.base;last884=trim891.before;trim891=null
 }else{plan866=trim891.plan=a}
 return true
}
function helm891(){
 var i=sel866,guide=course891(i);
 function arrow(dx,dy){
  var x=152+dx*67,y=233+dy*64,ok=next891(i,dx,dy);
  medal(x-30,y-28,60,56,ok?(guide&&guide.first[0]===dx&&guide.first[1]===dy?'#ffc44f':aqua):'#315361');
  at(x,y,1,Math.atan2(dy,dx),function(){
   poly([-12,-4,0,-4,0,-12,14,0,0,12,0,4,-12,4],ok?ink:'#77949a')
  });
  if(ok)zone(x-31,y-30,62,60,function(){trimStep891(i,dx,dy)})
 }
 arrow(0,-1);arrow(-1,0);arrow(1,0);arrow(0,1);
 oval(152,233,34,32,'#104753','#f5ca75',2);text('정밀',152,222,16,gold);text('드래그',152,243,16,milk)
}
function key891(e){
 if(screenId!=='pick'||sel866<0||!allowed884()||haul884||e.ctrlKey||e.altKey||e.metaKey||unavailable829())return false;
 var i=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.key);
 if(i<0)return false;
 e.preventDefault();if(!e.repeat)trimStep891(sel866,[0,0,-1,1][i],[-1,1,0,0][i]);return true
}


function chart884(i,a){
 var p=Tide.point884(a[i]);return {x:368+(p.x-460)*1.25,y:108+(p.y-124)*1.02}
}
function allowed884(){return !trial911&&!book902&&!locker886&&screenId==='pick'&&edit866&&side&&!voyage&&!book874&&!(online&&meReady)}
function grab884(e,p){
 if(haul884)return true;
 if(!allowed884())return false;
 if(sel866>=0&&Math.abs(p.x-152)<=34&&Math.abs(p.y-233)<=32){
  canvas.setPointerCapture(e.pointerId);
  haul884={fine:true,id:e.pointerId,i:sel866,start:p,old:plan866.slice(),base:Tide.point884(plan866[sel866])};
  return true
 }
 if(p.x<302||p.x>914||p.y<62||p.y>360)return false;
 var id=-1,dist=41;
 plan866.forEach(function(n,i){var r=Tide.d(p,chart884(i,plan866));if(r<dist){dist=r;id=i}});
 if(isle925&&id!==isle925.k)return true;
 if(sel866!==id){trim891=null;cover972=-1}
 sel866=id;
 if(id>=0){
  canvas.setPointerCapture(e.pointerId);
  haul884={id:e.pointerId,i:id,start:p,old:plan866.slice(),base:Tide.point884(plan866[id])}
 }
 return true
}
// After a deliberate pause, fine movement is relative to the last displayed point.
// Blend back to the original drag at a distance so all edges remain reachable.
function steady908(h){
 if(h.moved&&!h.fine&&!h.bad&&!h.lock908&&performance.now()-h.still908>=480){
  h.lock908={p:h.last908,u:Tide.point884(h.preview[h.i])}
 }
}
function drag908(h,p){
 var l=h.lock908,a=l||h.anchor953;
 if(l)h.anchor953=l;
 function axis(k,scale,min,max){
  var delta=p[k]-(a?a.p:h.start)[k],v=delta/(h.fine?6:scale);
  if(l){
   var r=Math.abs(delta),mix=Math.max(0,(r-30)/66);
   if(r<96) v=delta/6+(v-delta/6)*mix
  }
  return Math.max(min,Math.min(max,Math.round((a?a.u:h.base)[k]+v)))
 }
 var q={x:axis('x',1.25,460,836),y:axis('y',1.02,124,332)};
 if(l&&Math.max(Math.abs(p.x-l.p.x),Math.abs(p.y-l.p.y))>=96){
  h.anchor953={p:p,u:q};h.lock908=null
 }
 return q
}
function slide884(e){
 var h=haul884;if(!h||e.pointerId!==h.id)return;
 if(!allowed884()){haul884=null;return}
 var p=loc(e);if(!h.moved&&Tide.d(p,h.start)<1)return;
 h.moved=true;
 steady908(h);
 if(!h.rest908||Tide.d(p,h.rest908)>3||h.bad){h.still908=performance.now();h.rest908=p}
 h.last908=p;
 var n=drag908(h,p);
 var a=h.old.map(function(k){return Tide.pack884(Tide.point884(k))});
 a[h.i]=Tide.pack884(n);h.preview=a;
 h.out=h.fine?(p.x<10||p.x>288||p.y<62||p.y>440):p.x<292||p.x>927||p.y<54||p.y>366;
 h.bad=h.out||!Tide.valid866(a);h.edge=false;
 // Shallow overlap only. Show and commit the very same nearest legal point.
 if(h.bad&&!h.out&&focus890(h,a).gap<=8){
  var step=escape890(h.i,a);
  if(step&&step.x*step.x+step.y*step.y<=64){
   a[h.i]=Tide.pack884({x:n.x+step.x,y:n.y+step.y});
   h.bad=!Tide.valid866(a);h.edge=!h.bad
  }
 }
}
function drop884(e){
 if(!haul884||haul884.id!==e.pointerId)return;
 if(e.type==='pointerup'&&Number.isFinite(e.clientX)&&Number.isFinite(e.clientY)){
  slide884(e);
  var h=haul884;
  if(h&&h.moved&&!h.bad&&Tide.d(h.base,Tide.point884(h.preview[h.i]))){
   trim891=null;last884=h.old;plan866=h.preview
  }
 }
 haul884=null
}
function links884(a){
 var c=Tide.point884(a[4]);
 return [Tide.d(c,Tide.point884(a[0]))<146,Tide.d(c,Tide.point884(a[3]))<=185]
}
function mini884(a,cap,x,y,w,h,prev,smoke){
 rim(x,y,w,h,'#0b303e','#407381',2);
 for(var i=0;i<5;i++){
  var p=Tide.point884(a[i]),small=w<300,cx=x+22+(p.x-460)*(w-44)/376,cy=y+25+(p.y-124)*(h-50)/208;
  var art=i===4?cap+4:[5,3,1,6][i],changed=prev&&Tide.d(p,Tide.point884(prev[i]))>0;
  if(small){oval(cx,cy,13,13,'#102639',i===4?gold:'#51859a',2);if(painted('mates'))modelPose(cx,cy+11,.32,true,art,0);else pirate(cx,cy,.32,true,false,0,0,art);continue}
  oval(cx,cy,21,21,'#0c2536',changed?'#64f5df':i===4?'#ffcb55':'#46798b',2);
  if(painted('mates'))modelPose(cx,cy+14,.44,true,art,0);else pirate(cx,cy,.42,true,false,0,0,art);
  
  text(crewName883(i,smoke),cx,cy+22,14,i===4?gold:milk)
 }
}
// Coordinates are relative to the moving sailor in simulation units.
function focus890(h,a){
 var p=Tide.point884(a[h.i]),near=Infinity,who=-1,spots=[];
 a.forEach(function(n,i){
  var u=Tide.point884(n),r=Tide.d(p,u);
  spots.push({x:152+(u.x-p.x)*2,y:225+(u.y-p.y)*2});
  if(i!==h.i&&r<near){near=r;who=i}
 });
 return {p:p,spots:spots,who:who,gap:Math.max(0,Math.ceil(54-near))}
}
// Search outward on integer rings. The nearest valid point cannot be
// outside the current square once its distance is <= the ring radius.
function escape890(k,a){
 var v=a.map(Tide.point884),p=v[k],best=null,score=Infinity;
 function tryAt(x,y){
  var d=x*x+y*y;
  if(d>=score||p.x+x<460||p.x+x>836||p.y+y<124||p.y+y>332)return;
  for(var i=0;i<5;i++)if(i!==k){
   var dx=p.x+x-v[i].x,dy=p.y+y-v[i].y;
   if(dx*dx+dy*dy<2916)return
  }
  best={x:x,y:y};score=d
 }
 for(var r=1;r<=376&&score>(r-1)*(r-1);r++){
  for(var i=-r;i<r;i++){tryAt(i,-r);tryAt(r,i);tryAt(-i,r);tryAt(-r,-i)}
 }
 return best
}
// Only suggest a horizontal adjustment when it keeps the front block and the brace.
// Verify the changed plan with the actual three opening shots. Never move the crew for the player.
var gapCache965=[null,null,null,null,null];
function gap965(a,k){
 if(k!==0&&k!==4||!Tide.line900(a))return null;
 var v=volley947(a);
 if(v.role!==2||!v.rays[1].stop||!v.rays[1].hit)return null;
 if(gapCache965[k]&&gapCache965[k].v===v)return gapCache965[k].tip;
 var cache=gapCache965[k]={v:v,k:k,tip:null},p=Tide.point884(a[k]),dir=k===0?-1:1;
 var mate=Tide.point884(a[4-k]),healer=Tide.point884(a[3]),before=Tide.d(p,healer);
 var next=a.map(function(n){return Tide.pack884(Tide.point884(n))});
 for(var n=1;n<=42;n++){
  var q={x:p.x+dir*n,y:p.y};
  if(q.x<460||q.x>836||Math.abs(q.x-mate.x)>96)break;
  if(Tide.d(q,mate)<88)continue;
  next[k]=Tide.pack884(q);
  if(!Tide.valid866(next)||!Tide.line900(next))continue;
  var after=Tide.d(q,healer);
  if(before<=185&&after>185||Tide.col884(a[3])===3&&before<=175&&after>175)continue;
  var check=volley947(next);cache947=v;
  if(!check.rays[1].stop||check.rays[1].hit||check.safe<=v.safe)return null;
  return cache.tip={dx:dir*n,label:(dir<0?'← ':'→ ')+n+'  정면 무피해'}
 }
 return null
}
function lens890(h,a,smoke,ok){
 var k=h.i,f=focus890(h,a),p=f.p,spots=f.spots,green='#69e6ca',warn='#ffa18a',col=h.bad?warn:green;
 var title=crewName883(k,smoke),caption='놓아서 배치',detail='';
 if(h.out){caption='놓으면 취소';detail='지도 안으로 돌아오세요'}
 else if(f.gap){caption=crewName883(f.who,smoke)+'와 겹침';
  if(!h.route||h.route.key!==a[k])h.route={key:a[k],step:escape890(k,a)};
  var step=h.route.step;detail='화살표 방향으로 이동'}
 else if(k===0||k===3){
  var guard=k===0,r=guard?146:185,span=Tide.d(p,Tide.point884(a[4])),inside=ok[guard?0:1];
  caption=guard?(inside?'선장 호위 중':'호위 범위 밖'):(inside?'치료 거리 안':'치료 거리 밖');
  detail=inside?(guard?'선장 피해 −36%':smoke?'약초 연기':'한 명 치료'):((guard?Math.floor(span-r)+1:Math.ceil(span-r))+' 더 가까이');
  if(!inside)col=warn;
  if(guard&&Tide.line900(a)){caption='밀착 호위';detail='정면 기본 공격 −35% · 5회';col='#ffcd61'}
 }else if(k===4){
  caption=ok[0]?'호위 중':'호위 범위 밖';var lead957=reach957(a);detail=lead957?lead957.label:ok[1]?'치료 거리 안':'치료 거리 밖'
 }else if(k===2){
  var q=Tide.pattern867(a);caption='포격 '+((q[0]-1)/30).toFixed(2)+'초 간격';detail='피해 '+q[1]+' → '+q[2]
 }else detail='적에게 접근하면 돌진';
 if(!h.bad&&(k===2||k===3)&&Tide.wing901(a)){caption='후열 분산';detail='근접전에서는 분산 해제';col='#ffcd61'}
 if(k===3&&!h.bad){
  var area957=reach957(a);
  if(area957){
   caption='연기 범위  '+area957.n+'명';detail=area957.label;
   col=area957.hits[4]?green:warn
  }
 }
 var tip965=!h.bad&&gap965(a,k);
 if(tip965){caption='선장도 맞아요';detail=tip965.label;col='#ffb472'}
 text(title+(h.lock908?'  ·  정밀':''),152,107,22,h.lock908?gold:milk);
 oval(152,225,101,101,ink,'#c79c65',3);
 g.save();g.beginPath();g.arc(152,225,96,0,Math.PI*2);g.clip();
 box(152+(460-p.x)*2,225+(124-p.y)*2,752,416,'#104456','#74a8af',2);
 if(k===3)box(152+(758-p.x)*2,225+(124-p.y)*2,156,416,'#267564','#8de9d3',2);
 for(var i=0;i<5;i++){
  if(i===k)continue;
  var m=spots[i],clash=Tide.d(m,spots[k])<108;
  if(k===4&&(i===0||i===3)||i===4&&(k===0||k===3)){
   var guard=i===0||k===0;
   g.setLineDash([7,5]);oval(m.x,m.y,guard?292:area957||lead957?350:370,guard?292:area957||lead957?350:370,'#40e8c51a',(!guard&&(area957||lead957)?(area957||lead957).hits[4]:ok[guard?0:1])?green:warn,3);g.setLineDash([])
  }
  oval(m.x,m.y,108,108,clash?'#dc534952':'#e488631f',clash?warn:'#b58274',2);
  oval(m.x,m.y,12,12,ink,warn,2)
 }
 if(k===0||k===4){
  var mate=spots[k===0?4:0];
  box(mate.x+(k===0?-192:108),mate.y-68,84,136,'#ffca5233','#ffce61',2)
 }
 var old=h.base;oval(152+(old.x-p.x)*2,225+(old.y-p.y)*2,6,6,ink,'#ffc76d',2);
 g.restore();
 for(var j=0;j<4;j++)at(152,225,1,j*Math.PI/2,function(){poly([-5,-95,0,-84,5,-95],'#f3cd87')});
 oval(152,225,9,9,ink,col,2);oval(152,225,3,3,col);
 if(tip965){
  var sign965=tip965.dx<0?-1:1;
  at(152,225,1,sign965<0?Math.PI:0,function(){
   var end=Math.abs(tip965.dx)*2;
   oval(end,0,8,8,ink,'#69e6ca',3);
   if(end>30)poly([10,-3,end-17,-3,end-17,-8,end-9,0,end-17,8,end-17,3,10,3],'#69e6ca',ink,1)
  })
 }
 if(h.bad){poly([140,213,164,237],null,warn,4);poly([164,213,140,237],null,warn,4)}
 if(step)at(152,225,1,Math.atan2(step.y,step.x),function(){
  var x=Math.min(77,Math.max(36,2*Math.sqrt(step.x*step.x+step.y*step.y)));
  poly([17,-4,x-14,-4,x-14,-11,x,0,x-14,11,x-14,4,17,4],'#ffce74',ink,2)
 });
 text(caption,152,352,21,k===4&&!ok[0]&&!h.bad?warn:col);
 text(detail,152,388,18,k===4&&!(lead957?lead957.hits[4]:ok[1])&&!h.bad?warn:milk);

 if(f.gap&&!h.out){
  var other=chart884(f.who,a);oval(other.x,other.y,35,32,null,warn,3)
 }
 var dx=p.x-old.x,dy=p.y-old.y;
 if(step){dx=step.x;dy=step.y}

 if(!h.bad&&rear972(k)&&cover972===k){
  var shot=volley947(a,k),tip972=clear972(a,k,shot);
  if(tip972){text(tip972.label,606,395,19,gold);return}
  text((shot.role===2?'마법사':'궁수')+' → '+title+'    '+caption947(shot),606,395,19,shot.safe===3?green:warn);return
 }
 if(!h.bad&&(k===0||k===4)&&!h.fine&&!h.lock908){text((volley947(a).role===2?'마법사':'궁수')+' 가상 사격  ·  '+caption947(volley947(a)),606,395,19,milk);return}
 if(!h.bad&&!h.fine&&!h.lock908){text('잠깐 멈추면 정밀 배치',606,395,19,milk);return}
 text(h.out?'이동 취소':h.bad?'겹침 · 놓으면 취소':(h.edge?'가장자리  ':h.fine||h.lock908?'정밀  ':'')+(step?'빈자리까지   ':'이동   ')+(dx<0?'← ':dx>0?'→ ':'↔ ')+Math.abs(dx)+'      '+(dy<0?'↑ ':dy>0?'↓ ':'↕ ')+Math.abs(dy),606,395,19,h.bad?warn:milk)
}

// Three hypothetical archer shots. Use combat geometry, never edit the plan.
function lanes914(a){
 var c=Tide.point884(a[4]),u=Tide.point884(a[0]);
 c.hp=u.hp=1;
 var b={wall881:true,fleet866:a,role:1,teams:[u]};
 return [-1,0,1].map(function(i){
  var h=b.hero={x:c.x-200,y:c.y+i*103},stop=!!Tide.intercept881(b,c);
  var f=stop?((u.x-h.x)*200+(u.y-h.y)*(c.y-h.y))/(40000+Math.pow(c.y-h.y,2)):1;
  var end={x:h.x+200*f,y:h.y+(c.y-h.y)*f};
  return {stop:stop,x:368+(h.x-460)*1.25,y:108+(h.y-124)*1.02,tx:368+(end.x-460)*1.25,ty:108+(end.y-124)*1.02}
 })
}
var role947=0,cache947=null;
var cover972=-1;
// Preserve healing links and existing blocks when suggesting a horizontal escape.
function clear972(a,k,v){
 if(!v.splash||v.role!==2||k!==2&&k!==3)return null;
 if(v.checked972)return v.tip972;
 v.checked972=true;v.tip972=null;
 var p=Tide.point884(a[k]),w=Tide.point884(a[0]);
 var x=w.x+Math.ceil(Math.sqrt(Math.max(0,7744-(p.y-w.y)*(p.y-w.y))));
 if(x<=p.x||x>836||k===3&&(p.x<758)!==(x<758))return null;
 var next=a.map(function(n){return Tide.pack884(Tide.point884(n))});
 var q={x:x,y:p.y};next[k]=Tide.pack884(q);
 if(!Tide.valid866(next))return null;
 if((k===3?[0,1,2,4]:[3]).some(function(i){
  var mate=Tide.point884(a[i]),r=Tide.col884(a[3])===3?175:185;
  return Tide.d(p,mate)<=r&&Tide.d(q,mate)>r||Tide.d(p,mate)<=185&&Tide.d(q,mate)>185
 }))return null;
 var before=cache947,after=volley947(next,k);cache947=before;
 if(after.safe<=v.safe||after.splash||after.rays.some(function(ray,i){return !ray.stop&&v.rays[i].stop}))return null;
 return v.tip972={dx:x-p.x,label:'오른쪽으로 '+(x-p.x)+'  →  범위 탈출'}
}
function rear972(k){
 return (k===2||k===3)&&!isle925&&allowed884()&&(!online||peer881)
}
function volley947(a,target){
 target=target===2||target===3?target:4;
 var role=role947||(!online&&enemy874===2?2:1),key=role+':'+kit+':'+target+':'+a.join(',');
 if(cache947&&cache947.key===key)return cache947;
 var c=Tide.point884(a[target]),u=Tide.point884(a[0]),safe=0,splash=0;
 var rays=[-1,0,1].map(function(i){
  var b=Tide.make(role,kit,0);Tide.deploy866(b,a);b.t=90;b.intro866=0;b.wall881=true;b.easy=0;
  var h=b.hero,dx=role===2?180:200;
  h.x=c.x-dx;h.y=Math.max(100,Math.min(351,c.y+103*i));var mark=target===4?b.chief:b.teams[target];b.lock=mark.id;
  var x=h.x,y=h.y,hp=mark.hp;
  Tide.step(b);
  var stop=!!b.blocks881,hit=hp-mark.hp;
  if(stop&&hit)splash++;if(stop&&!hit)safe++;
  var f=stop?((u.x-x)*dx+(u.y-y)*(c.y-y))/(dx*dx+(c.y-y)*(c.y-y)):1;
  var end={x:x+dx*f,y:y+(c.y-y)*f};
  return {stop:stop,hit:hit,x:368+(x-460)*1.25,y:108+(y-124)*1.02,tx:368+(end.x-460)*1.25,ty:108+(end.y-124)*1.02}
 });
 return cache947={key:key,target:target,role:role,safe:safe,splash:splash,rays:rays}
}
function caption947(v){
 var who=v.target===2||v.target===3?'':'선장 ';
 return v.safe===3?who+'무피해  3 / 3':who+'피격 '+(3-v.safe)+'/3'+(v.splash?' · 범위 '+v.splash:'')
}
function salvo914(a,target){
 g.save();
 g.beginPath();g.rect(337,81,553,264);g.clip();
 var shot=volley947(a,target);
 if(shot.splash){
  var w=chart884(0,a);
  g.setLineDash([4,4]);oval(w.x,w.y,110,89.76,'#ffad3519','#ffb447',2);g.setLineDash([])
 }
 shot.rays.forEach(function(v){
  var col=v.stop?v.hit?'#ffc358':'#63ffe0':'#ff8674',dx=v.x-v.tx,dy=v.y-v.ty;
  var f=Math.min(1,(v.tx-340)/-dx,dy>0?(342-v.ty)/dy:dy<0?(v.ty-84)/-dy:1);
  if(!(f>0)||dx>=0)return;
  var x=v.tx+dx*f,y=v.ty+dy*f;
  g.setLineDash(v.stop?[]:[7,5]);
  poly([x,y,v.tx,v.ty],null,ink,5);poly([x,y,v.tx,v.ty],null,col,2.6);g.setLineDash([]);
  if(v.stop&&Math.hypot(dx,dy)*f>40)at(v.tx,v.ty,1,Math.atan2(dy,dx),function(){
    poly([33,-7,33,7],null,ink,7);poly([33,-7,33,7],null,col,4)
   });
  if(Math.hypot(dx,dy)*f>52)at(v.tx+dx*f*.79,v.ty+dy*f*.79,1,Math.atan2(-dy,-dx),function(){
   poly([-7,-7,9,0,-7,7,-4,0],col,ink,1.5)
  })
 });
 g.restore()
}

// Opening geometry only. Bloom checks injuries and positions again at cast time.
function reach957(a){
 if(trial878||online&&!peer882||Tide.col884(a[3])!==3)return null;
 var u=Tide.point884(a[3]),hits=[],n=0;
 for(var i=0;i<5;i++){
  hits[i]=i!==3&&Tide.d(u,Tide.point884(a[i]))<=175;
  if(hits[i])n++
 }
 return {hits:hits,n:n,label:hits[4]?'선장 범위 내':links884(a)[1]?'선장 단일 치료만':'선장 치료 밖'}
}
function smokeMap957(a,area){
 var o=chart884(3,a);
 oval(o.x,o.y,175*1.25,175*1.02,'#36dabb22','#6eefd5',2);
 for(var i=0;i<5;i++)if(area.hits[i]){
  var p=chart884(i,a);oval(p.x,p.y,31,29,null,'#6eefd5',2)
 }
}
function cross957(x,y){
 oval(x,y,11,11,'#063139','#75fdd7',2);
 box(x-2,y-7,4,14,'#98ffde');box(x-7,y-2,14,4,'#98ffde')
}
function seaChart884(){
 var h=haul884,a=h&&h.preview||plan866,k=sel866,smoke=Tide.col884(a[3])===3;
 var ok=links884(a),c=chart884(4,a),bad=h&&h.bad;
 var rear=rear972(k),test=rear&&cover972===k;
 var area957=!test&&!bad&&k===3&&reach957(a),capt957=k===4&&!bad&&reach957(a);
 var tint=bad?'#ff8168':aqua;
 if(rear&&(!h||!h.moved))btn(53,384,198,38,test?'사격 예측 닫기':'방패 차단 시험',function(){cover972=test?-1:k},test?aqua:milk,17);
 else if(!h||!h.moved)text(online&&meReady?'상대 대기 중':k<0?'자유 배치  ·  자동 전투':crewName883(k,smoke)+'  ·  '+['선장 호위','근접 돌진','원거리 사격',smoke?'광역 치료':'한 명 치료','함대 지휘'][k],152,401,16,milk);
 rim(300,72,612,282,'#0b3041','#497888',3);
 g.save();g.beginPath();g.rect(303,75,606,276);g.clip();
 if(h&&h.moved){
  for(var idx=0;idx<5;idx++)if(idx!==k){
   var near=chart884(idx,a);
   if(Tide.d(Tide.point884(a[k]),Tide.point884(a[idx]))<95)
    oval(near.x,near.y,67.5,55.08,'#ff816817',bad?'#ff8168':'#e3ae76',1.8)
  }
 }
 var end=368+(758-460)*1.25;
 g.fillStyle=smoke||k===3?'#22625b':'#163f50';g.fillRect(end,73,914-end,282);
 g.setLineDash([6,7]);g.beginPath();g.moveTo(end,73);g.lineTo(end,354);g.strokeStyle='#67b9b5';g.lineWidth=1.5;g.stroke();g.setLineDash([]);
 for(var j=0;j<3;j++)poly([329,193+j*16,319,201+j*16,329,209+j*16,336,209+j*16,326,201+j*16,336,193+j*16],'#57929e');
 g.save();g.globalAlpha=.085;anchor811(584,209,2.6,brass811);g.restore();if(area957)smokeMap957(a,area957);else if(!test&&(k===0||k===3||k===4)){
  [0,3].forEach(function(i){
   if(k!==4&&k!==i)return;
   var m=chart884(i,a),r=i===0?146:capt957?175:185,o=k===4?m:c,col=(i===3&&capt957?capt957.hits[4]:ok[i===0?0:1])?'#69e6ca':'#ff987a';
   g.setLineDash([7,6]);oval(o.x,o.y,r*1.25,r*1.02,'#44e2ce0c',col,2);
   g.beginPath();g.moveTo(m.x,m.y);g.lineTo(c.x,c.y);g.lineWidth=3;g.strokeStyle=col;g.stroke();g.setLineDash([])
  })
 }
 if(!test&&(k===2||k===3)){
  var mate=Tide.point884(a[5-k]),top=mate.y>=316,bottom=mate.y<=140;
  g.setLineDash([6,4]);
  if(top||bottom){
   var edge=top?108:108+(mate.y+192-124)*1.02;
   box(368,edge,470,Math.max(2,(top?mate.y-316:140-mate.y)*1.02),'#ffcc4c42','#ffcf62',2)
  }else{
   poly([368,108,838,108],null,'#ffcf62',2);poly([368,320,838,320],null,'#ffcf62',2)
  }
  g.setLineDash([])
 }
 if((k===0||k===4)&&Tide.point884(a[4]).x>=514){
  g.save();var slotX=c.x-120,slotY=c.y-34.68;g.beginPath();g.rect(367,107,472,215);g.clip();
  g.setLineDash([5,3]);box(slotX,slotY,52.5,69.36,'#ffc85540','#ffcf62',2);g.setLineDash([]);g.restore()
 }
 if(!bad&&(k===0||k===4||test))salvo914(a,k);
 g.restore();
 text('적',319,250,16,'#ffc1ab');text('예비',889,93,15,smoke||k===3?aqua:milk);
 for(var j=0;j<6;j++){
  var i=j===5?k:j;if(i<0||j<5&&i===k)continue;
  var p=chart884(i,a),x=p.x,y=p.y,art=i===4?kit+4:[5,3,1,6][i],col=i===k?tint:i===4?gold:'#528897';
  if(isle925&&i===k&&!h){
   oval(x,y+2,34,32,null,ink,6);oval(x,y+2,34,32,null,'#ffcf52',3);
   for(var sign=-1;sign<=1;sign+=2)poly([x+sign*37,y-8,x+sign*47,y,x+sign*37,y+8],'#ffcf52',ink,2)
  }
  oval(x,y+3,26,24,'#092336',col,i===k?3:2);
  if(painted('mates'))modelPose(x,y+17,.56,true,art,0);else pirate(x,y,.55,true,false,0,0,art);
  tag(x-28,y+11,56,20,ink);text(crewName883(i,smoke),x,y+21,15,i===k||i===4?col:milk)
 }
 if(capt957&&capt957.hits[4])cross957(c.x+18,c.y-18);
 if(area957)for(var j957=0;j957<5;j957++)if(area957.hits[j957]){var dot957=chart884(j957,a);cross957(dot957.x+18,dot957.y-18)}
 if(h&&h.moved){steady908(h);lens890(h,a,smoke,ok);return}
 var note=k===3?smoke?'약초 연기  ·  아군 치료 / 적 회복 감소':'오른쪽 예비 구역에서 약제사로 전환':k===2?'뒤로 갈수록 후속 포격이 강해집니다':k===1?'적과 가까워지면 한 번 돌진합니다':k===0?Tide.line900(a)?'정면 기본 공격 −35% · 5회':Tide.point884(a[4]).x<514?'선장을 뒤로 옮기면 밀착 호위 가능':'금색 영역에서 밀착 호위':k===4?'선장이 쓰러지면 패배합니다':'선원을 누른 채 원하는 곳에 놓으세요';
 if(!isle925&&(k===2||k===3))note=Tide.wing901(a)?!online&&enemy874===3?'후열 분산  ·  격투가의 접근에 주의':'후열 분산  ·  가까워지면 해제':'활잡이와 치료 선원을 위아래 끝에 배치';
 if(isle925&&k===3)note=smoke?'약초 연기  ·  범위 회복':'의무관  ·  체력 비율이 낮은 아군 우선';else if(k===3&&smoke&&!Tide.wing901(a))note='연기로 아군 치료 · 적 회복량 55% 감소';
 if((k===0||k===4)&&!bad)note=caption947(volley947(a));
 if(k<0)note='선원을 끌다가 멈추면 정밀 배치';
 if(area957)note='연기 범위  '+area957.n+'명  ·  부상자 둘 또는 부상자 + 적';
 var guide=!area957&&allowed884()&&course891(k);
 if((k===0||k===4||test)&&!bad&&allowed884()&&!isle925){
  var v=volley947(a,k);
  btn(302,361,129,36,v.role===2?'가상 마법사 ⇄':'가상 궁수 ⇄',function(){role947=3-v.role},milk,17);
  text(caption947(v),442,379,16,v.splash?'#ffc358':v.safe===3?aqua:'#ffad99','left')
 }else {if(guide)note=(k===0?'호위':'치료')+'까지 '+guide.n+'번  ·  '+guide.first[2]+' 방향부터';text(note,302,380,17,guide?'#ffcc6c':milk,'left');}
 if(test){
  var hint972=clear972(a,k,v);text(hint972?hint972.label:crewName883(k,smoke)+'  ·  기본 공격 3방향',302,411,16,hint972?gold:milk,'left')
 }else if(k===2){
  var pat=Tide.pattern867(a);
  text('포격 '+((pat[0]-1)/30).toFixed(2)+'초  ·  피해 '+pat[1]+' → '+pat[2],302,411,16,aqua,'left')
 }else{
  var gapTip965=!bad&&!isle925&&allowed884()&&gap965(a,k);
  var switch965=!gapTip965&&!bad&&!isle925&&allowed884()&&(k===0||k===4)&&gap965(a,4-k);
  text(gapTip965?gapTip965.label:switch965?(k===0?'선장 이동 →':'← 방패수 이동'):Tide.line900(a)?'밀착 호위':ok[0]?'호위  −36%':'호위 밖',302,411,gapTip965||switch965?15:17,ok[0]?aqua:'#ffad88','left');
  area957=area957||capt957;
  text(area957?area957.label:ok[1]?'치료 거리 안':'치료 거리 밖',435,411,area957?15:17,(area957?area957.hits[4]:ok[1])?aqua:'#ffad88','left')
 }
 if(!isle925&&last884&&String(last884)!==String(plan866)&&!(online&&meReady))btn(548,397,91,33,'되돌리기',function(){plan866=last884;last884=null;sel866=-1},milk,15)
}

function posts874(){
 return links884(plan866)
}
function range874(cell){
 if(sel866!==0&&sel866!==3&&sel866!==4)return false;
 var a=plan866.slice(),i=a.indexOf(cell);
 if(i>=0)a[i]=a[sel866];
 a[sel866]=cell;
 var other=sel866===4?a[0]:cell,c=a[4],d=Math.hypot((other%4-c%4)*111,(Math.floor(other/4)-Math.floor(c/4))*91);
 return sel866===3?d<=185:d<146
}

var rival869=null,report869=false;
function score869(b){
 return b.over===2?'승리  '+Math.ceil(100*b.chief.hp/b.chief.max)+'%':'패배  '+Math.round(100*b.hero.hp/b.hero.max)+'%'
}
function retry869(){
 var prev={data924:ledger924(s),role:s.role,cap:s.cap,map:s.map,hard:hard,score:score869(s),life915:life915(s),report:s.review869&&s.review869.slice(),plan:s.fleet866.slice()};
 kit=s.cap;terrain=s.map;plan866=prev.plan.slice();enemy874=s.role;
 go('pick');rival869=prev;edit866=true;draw()
}
function advice869(b){
 var a=b.review869;
 if(b.over===side+1){
  if(side&&b.blocks881)return '방패수가 원거리 공격 '+b.blocks881+'발을 막았습니다';
  if(side&&a[0])return '방패수가 선장을 '+a[0]+'번 지켰습니다';
  if(side&&a[2])return crewName883(3,b.herb882)+(b.herb882?'가':'이')+' 체력 '+a[2]+'을 회복했습니다';
  if(!side&&a[3])return '반격 '+a[3]+'회 적중  ·  승리';
  return killer854(b)
 }
 if(!side){
  if(b.blocks881)return b.role===1?'옆으로 돌아가거나 관통 사격을 쓰세요':'방패 옆으로 돌아가 얼음 폭풍을 쓰세요';
  if(a[5]>=2)return '첫 포격을 피한 뒤에도 이동하세요';
  if(!a[3])return '금색 회피 후 가운데 반격을 누르세요';
  if(a[0]*2>a[1])return '방패수부터 쓰러뜨려 호위를 끊으세요';
  return '선장에게 화력을 집중하세요'
 }
 var plan=b.fleet866;
 if(a[1]>=3&&a[0]*3<a[1]&&!links884(plan)[0])return '방패수를 선장 가까이에 놓아 보세요';
 if(!a[2]&&!links884(plan)[1])return crewName883(3,b.herb882)+(b.herb882?'를':'을')+' 선장 옆에 배치해 보세요';
 if(a[6]&&a[5]*2<a[6])return Tide.col884(b.fleet866[2])<3?'활잡이를 뒤로 옮겨 후속 포격을 강화하세요':'활잡이를 앞으로 옮겨 간격을 좁혀 보세요';
 return '돌격수를 더 앞이나 뒤에 놓아 보세요'
}
function guard899(b){
 var a=b.guard899;
 if(!side||!b.fleet866||!Array.isArray(a)||(a.length!==9&&a.length!==12)||!a.every(Number.isFinite)||a[0]<90||a[0]>b.t||[0,1,2].indexOf(a[1])<0||!a.slice(2,6).every(function(n,i){return n>=0&&n<=(i%2?480:960)}))return null;
 var state=a[1],linked=links884(b.fleet866)[0];
 if(a.length===12){
  var near=Math.hypot(a[9]-a[4],a[10]-a[5])<=185;
  return {guard:a,tick:a[0],end:0,loss:true,near:near,
   head:!a[11]?'치료 선원이 먼저 쓰러졌습니다':near?'방패수 전사  ·  치료 거리 안':'방패수 전사  ·  치료 거리 밖',
   tip:!a[11]?'치료 선원을 뒤쪽으로 옮겨 보세요':near?'방패수 앞에 돌격수를 세워 보세요':'치료 선원을 방패수 쪽으로 옮겨 보세요'}
 }
 return {guard:a,tick:a[0],end:0,head:['호위 성공  ·  피해 36% 감소',linked?'교전 중 호위 범위 이탈':'호위 범위 밖에서 피격','방패수 전투 불능'][state],
 tip:state===0?'선장과 방패수가 가까워 피해가 줄었습니다':state===2?'방패수 곁에 치료 선원을 배치해 보세요':linked?'두 선원의 출발 간격을 좁혀 보세요':'방패수를 선장 쪽으로 옮겨 보세요'}
}
// Find the smallest legal adjustment leaving some room for movement.
function suggest899(b){
 var a=b.fleet866.map(function(n){return Tide.pack884(Tide.point884(n))}),p=Tide.point884(a[0]),c=Tide.point884(a[4]),best=Infinity,choice=null;
 if(Tide.d(p,c)<=122)return null;
 var others=a.slice(1).map(Tide.point884);
 for(var x=Math.max(460,c.x-122);x<=Math.min(836,c.x+122);x++){
  var h=Math.floor(Math.sqrt(14884-(x-c.x)*(x-c.x)));
  for(var y=Math.max(124,c.y-h);y<=Math.min(332,c.y+h);y++){
   var score=(p.x-x)*(p.x-x)+(p.y-y)*(p.y-y);
   if(score>=best)continue;
   var j=0;
   for(;j<4;j++){var u=others[j];if((u.x-x)*(u.x-x)+(u.y-y)*(u.y-y)<2916)break}
   if(j===4){choice=Tide.pack884({x:x,y:y});best=score}
  }
 }
 if(choice==null)return null;
 a[0]=choice;return Tide.valid866(a)?a:null
}
function variants899(b){
 var a=b.fleet866.map(function(n){return Tide.pack884(Tide.point884(n))}),out=[],k=b.guard899[1],u=Tide.point884(a[0]);
 function add(i,x,y){
  var plan=a.slice();plan[i]=Tide.pack884({x:Math.max(460,Math.min(836,x)),y:Math.max(124,Math.min(332,y))});
  if(plan[i]!==a[i]&&Tide.valid866(plan)&&!out.some(function(v){return v.plan[i]===plan[i]}))out.push({i:i,plan:plan})
 }
 if(k===1){var best=suggest899(b);if(best)out.push({i:0,plan:best})}
 add(1,u.x-72,u.y);add(1,u.x-52,u.y+60);add(1,u.x-52,u.y-60);
 add(3,u.x+84,u.y);add(3,u.x+84,u.y+62);add(3,u.x+84,u.y-62);
 var captain=Tide.point884(a[4]);add(0,captain.x-78,captain.y);add(0,u.x+48,u.y);add(0,u.x-48,u.y);
 return out.slice(0,7)
}
function rating899(b){
 return (b.over===2?3:0)+b.chief.hp/b.chief.max-b.hero.hp/b.hero.max
}
function test899(f,source){
 if(online||!side||!source.over||f.trial899)return;
 f.trial899={source:source,pending:variants899(source),best:rating899(source),done:false,hard:hard}
}
function run899(q){
 if(!q||q.done||online)return;
 var until=performance.now()+3,b=q.source;
 for(var i=0;i<160;i++){
  if(!q.current){
   if(!q.pending.length){q.done=true;return}
   q.current=q.pending.shift();
   var t=q.b=Tide.make(b.role,b.cap,b.map);
   t.easy=q.hard?0:2;Tide.deploy866(t,q.current.plan);t.wall881=true;Tide.herb882(t)
  }
  Tide.bot(q.b,0,q.hard);Tide.step(q.b);
  if(q.b.over){
   var value=rating899(q.b);
   if(value>q.best&&(q.alt||value>=rating899(b)+.03)){
    q.label=score869(q.b);q.best=value;q.alt=q.current;q.smoke=!!q.b.herb882
   }
   q.current=q.b=null
  }
  if(i%8===7&&performance.now()>=until)return
 }
}

function view899(f){
 var c=f.coach,a=c.guard,done=f.at>=f.end,col=a[1]?'#ff9779':aqua;
 var q=f.trial899,alt=done&&q&&q.done&&q.alt;
 if(done){
  var x=a[2],y=a[3]+12,u=a[4],v=a[5]+12;
  if(c.loss){
   x=u;y=v;u=a[9];v=a[10]+12;col=c.near?aqua:'#ff9779'
  }
  if(a[1]!==2||c.loss&&a[11]){
   g.save();if(c.loss?!c.near:a[1])g.setLineDash([8,7]);poly([x,y,u,v],null,ink,6);poly([x,y,u,v],null,col,3);g.restore();
   oval(u,v,25,9,null,ink,6);oval(u,v,25,9,null,col,3)
  }
  oval(x,y,27,10,null,ink,6);oval(x,y,27,10,null,gold,3)
 }
 box(0,363,960,117,ink);
 text(alt?'모의전 결과':done?c.head:c.loss?'방패수가 쓰러지기 직전':'선장이 맞기 직전',242,399,22,alt?gold:done?col:gold);
 var line=q?!q.done?'같은 상대와 모의전 중':alt?crewName883(alt.i,q.smoke)+' 이동  ·  승자 체력   '+score869(q.source)+'  →  '+q.label:'더 나은 배치를 찾지 못했습니다':c.tip;
 text(done?line:c.loss?'금색은 방패수  ·  점선은 치료 거리 밖':'금색은 선장  ·  호위가 끊기면 붉은 점선',242,438,alt?16:17,milk);
 btn(480,384,134,72,done?'다시 보기':f.pause?'이어 보기':'일시 정지',function(){
  if(done){seek854(f.start);f.pause=false}else f.pause=!f.pause
 },milk,17);
 btn(626,384,124,72,'기록으로',function(){film854=null;go('result');report869=true},aqua,17);
 if(!online)btn(762,384,182,72,!done?'직접 재배치':!q?'다른 배치 실험':alt?'배치 살펴보기':'직접 재배치',function(){
  if(done&&!q){test899(f,s);return}
  film854=null;retry869();if(alt){last884=plan866.slice();plan866=alt.plan.slice();sel866=alt.i;draw()}
 },gold,18)
}


function coach894(b){
 var a=b.timing894;
 if(side||!a||a.length!==6||!b.fleet866)return null;
 if(a[1]&&a[3]>=0)return {tick:a[3],head:'반격 기회  ·  '+a[1]+'회 놓침',tip:'회피에서 반격까지 밀고 놓으세요',end:54};
 if(a[2]&&a[4]>=0)return {tick:a[4],head:'판정 구간보다 '+(a[5]/30).toFixed(2)+'초 빠른 회피',tip:'반격하려면 금색이 될 때 회피하세요',end:10+a[5]};
 return null
}
function clip894(c){
 if(!c||!historyFrames.length||again)return;
 var lo=historyFrames[0].t,hi=historyFrames[historyFrames.length-1].t;
 if(lo>c.tick||hi<c.tick||hi===c.tick&&!c.guard)return;
 film854={coach:c,start:Math.max(lo,c.tick-32),end:c.guard?c.tick:Math.min(hi,c.tick+c.end+13),pause:false};
 seek854(film854.start);go('replay')
}
// Rebuild a single telegraph from recorded positions, never resume the live match.
function scene897(f){
 var c=f.coach,at=c.tick-(c.end===54?6:0),frame=null;
 historyFrames.forEach(function(v){if(v.t<=at&&!v.over&&v.fleet866)frame=v});
 if(!frame)frame=historyFrames.filter(function(v){return v.fleet866&&!v.over&&v.t<=c.tick})[0];
 if(!frame)return null;
 var b=Tide.make(frame.role,frame.cap,frame.map);
 Tide.deploy866(b,frame.fleet866,!!frame.brace900,!!frame.aim901);b.direct=true;b.intro866=0;b.t=90;b.cd[3]=300;
 var h=b.hero;
 h.x=frame.hero.x;h.y=frame.hero.y;h.hp=Math.max(1,h.max-100);
 var src=frame.teams.slice(0,4).concat(frame.chief),actor=4,best=99;
 src.forEach(function(u,i){
  var z=i===4?b.chief:b.teams[i];
  z.x=u.x;z.y=u.y;z.hp=u.hp;z.stun=200;z.atk=200;z.sent866=1;
  if(!u.hp||u.stun||!u.wind||i===3||Tide.d(h,{x:u.ax,y:u.ay})>=u.rad)return;
  if(i===0&&Tide.d(h,frame.chief)>184) return;
  var err=Math.abs(frame.t+u.wind-c.tick-(c.end===54?0:c.end));
  if(err<best&&err<=2){best=err;actor=i}
 });
 var enemy=actor===4?b.chief:b.teams[actor];
 enemy.stun=0;enemy.ax=h.x;enemy.ay=h.y;enemy.rad=best===99?76:src[actor].rad;enemy.wind=36;
 return {b:b,due:126,actor:actor,elapsed:0,fallback:best===99}
}
function practice897(f){
 var v=scene897(f);if(!v)return;
 if(f.at===f.end)seek854(f.start);f.pause=true;f.practice=v
}
function action897(v,k){
 if(v.done)return;
 var b=v.b;
 if(k===1){
  if(v.rolled||b.t>=v.due)return;
  v.rolled=b.t;Tide.order(b,0,[1,0,0])
 }else if(k===2&&v.rolled){
  if(b.dodge867){v.queue=true;return}
  if(!Tide.target866(b))return;
  Tide.order(b,0,[2,0,0]);if(b.hit866)v.done='반격 '+b.r893[0]+'  ·  '+reward893(b)
 }
}
function advance897(v,ms){
 if(v.done||unavailable829())return;
 v.elapsed+=Math.max(0,Math.min(100,ms))*.03;
 var b=v.b;
 while(v.elapsed>=1&&!v.done){
  v.elapsed--;Tide.step(b);
  if(v.queue&&Tide.target866(b)){v.queue=false;action897(v,2)}
  if(!v.done&&b.t>=v.due&&!Tide.target866(b))v.done=b.reply866?'반격 기회를 놓쳤어요':v.rolled?'조금 더 늦게 회피하세요':'금색일 때 회피하세요'
 }
}
function touch897(e,kind){
 var f=screenId==='replay'&&film854,v=f&&f.practice;
 if(!v||v.done)return false;
 var p=loc(e),near=Math.hypot(p.x-794,p.y-418)<=58;
 if(kind===0){
  if(near){action897(v,2);return true}
  if(Math.hypot(p.x-684,p.y-418)>54||v.id!=null)return false;
  canvas.setPointerCapture(e.pointerId);v.id=e.pointerId;v.x=p.x;action897(v,1);return true
 }
 if(v.id!==e.pointerId)return false;
 v.over=near&&p.x-v.x>=52;
 if(kind===2){
  if(e.type==='pointerup'&&v.over)action897(v,2);
  v.id=null;v.over=false
 }
 return true
}
function panel897(f){
 var v=f.practice,b=v.b,goldNow=Tide.gold866(b),can=!!(b.dodge867||Tide.target866(b));
 box(0,345,960,135,ink);
 text((v.fallback?'선장 공격 연습':crewName883(v.actor,false)+' 공격 연습')+'  ·  결과 미반영',224,377,17,aqua);
 var msg=v.done||(v.queue?'반격 예약':can?'가운데 반격을 누르세요':goldNow?'지금 회피에서 반격까지 밀기':v.rolled?'회피 입력':'금색을 기다리세요');
 text(msg,224,420,22,goldNow||v.done&&b.hit866?'#ffce54':milk);
 if(f.raid927){
  btn(415,380,141,66,v.done&&b.hit866?'다시 출전':'결과로',function(){
   film854=null;if(v.done&&b.hit866)launch879();else go('result')
  },v.done&&b.hit866?gold:milk,17)
 }else btn(415,380,141,66,'복습으로',function(){f.practice=null;f.pause=false},milk,17);
 if(v.done){btn(610,380,242,66,'다시 연습',function(){practice897(f)},'#ffcb58',21);return}
 for(var i=0;i<2;i++){
  var x=684+110*i,on=i?can:goldNow;
  port811(x,418,49,on);oval(x,418,43,43,on?'#ffca4f':'#285267',on?'#ffe69c':'#53788b',3);
  text(i?'반격':'회피',x,418,20,on?ink:milk);
  if(i&&v.over)oval(x,418,49,49,null,aqua,4);
  if(i&&b.reply866>b.t)ring(x,418,45,(b.reply866-b.t)/54,'#fff7ce')
 }
 if(!v.rolled)ring(684,418,46,(v.due-b.t)/36,goldNow?'#ffe79e':milk)
}




function view894(f){
 if(f.coach.guard)return view899(f);
 if(f.practice)return panel897(f);
 var c=f.coach,dt=f.at-c.tick;
 box(0,345,960,135,ink);
 text(c.head,310,372,21,gold);
  var live=dt>=0&&dt<c.end,swipe=c.end===54;
 var msg=dt<0?(swipe?'금색 회피 후 반격으로 밀기':'붉은 점은 회피 입력  ·  금색은 반격용 회피 구간'):c.tip;
 if(swipe&&dt<0){
  text('회피',145,408,19,milk);text('반격',454,408,19,'#ffcf62');
  box(181,405,233,5,'#49737e');
  var progress=Math.min(1,(dt+32)/30);
  box(181,405,233*progress,5,'#ffcf62');
  poly([409,398,421,407,409,416],'#ffcf62');
  oval(181+progress*233,407,10,10,milk,ink,2)
 }else text(live&&swipe?'지금은 가운데 반격을 탭하세요':msg,310,410,19,milk);
 var x=function(t){return 54+513*(t-f.start)/(f.end-f.start)};
 box(54,441,513,7,'#48636f');
 var begin=c.tick+(c.end===54?0:c.end-10);
 box(x(begin),441,x(c.tick+c.end)-x(begin),7,'#ffc44f');
 oval(x(c.tick),444,6,6,'#ff8769',ink,2);
 oval(x(f.at),444,9,9,milk,ink,2);
 btn(778,349,154,46,'직접 연습',function(){practice897(f)},'#ffca4f',18);
 btn(600,368,151,76,f.at===f.end?'한 번 더':f.pause?'이어 보기':'일시 정지',function(){
  if(f.at===f.end){seek854(f.start);f.pause=false}else f.pause=!f.pause
 },gold,18);
 btn(778,398,154,62,'기록으로',function(){film854=null;go('result');report869=true},aqua,18)
}



function ledger924(b){
 var f=b.film854,a=b.review869;
 if(!a||!b.fleet866||!Array.isArray(f)||f.length<7)return null;
 var data=[f[0],f[1],f[2],a[2],f[5]];
 if(!data.every(function(n){return Number.isSafeInteger(n)&&n>=0})||f[3]||f[4]||f[0]+f[1]+f[2]+f[5]!==b.damage[1])return null;
 return data
}
function select924(i){
 if(online||!side||screenId!=='result'||!report869||!s.fleet866||i<0||i>4)return;
 retry869();sel866=i;draw()
}
// Skip gaps instead of showing a replay without the action it promises.
function receive945(b,a){
 if(!Array.isArray(a)||a.length>60||a.length%5||!ledger924(b))return null;
 var rows=[[],[],[],[],[]],seen={},frames=historyFrames.concat([b]);
 for(var j=0;j<a.length;j+=5){
  var v=a.slice(j,j+5);if(!v.every(Number.isSafeInteger))return null;
  var i=v[0],k=v[1],t=v[2],n=v[3],target=v[4],key=i+'-'+k;
  if(i<0||i>4||k<0||k>=kinds945.length||t<90||t>b.t||n<1||n>9999||target< -1||target>4||seen[key])return null;
  seen[key]=true;
  if(k===0&&(i===3||target!==-1)||k===1&&target!==i||k===2&&(i!==3||target<0)||k===3&&(i!==4||target!==4)||k===4&&(i!==4||target!==-1)||k===5&&(i!==0||target<1))return null;
  var u=i===4?b.chief:b.teams[i];
  if(!u||k===1&&u.hp||k===2&&n>b.review869[2]||k===5&&!b.blocks881)continue;
  var at=0;
  for(var r=0;r<frames.length;r++){
   var x=frames[r];if(x.t<t||x.t===t&&!x.over)continue;
   if(!r||x.t-t>10||t-frames[r-1].t>10)break;
   if(k===2){
    var g=x.g933||[];
    for(var m=0;m<g.length;m+=3)if(g[m]===t&&g[m+1]===target&&g[m+2]>=n)at=x.t
   }else if(k===5){
    var ally=target===4?b.chief:b.teams[target];
    if(x.block881&&x.block881[0]===t&&ally&&x.block881[3]===ally.id)at=x.t
   }else if(Array.isArray(x.fx)&&x.fx.some(function(f){
    return f&&f[1]===t&&f[6]===n&&f[8]===(target<0?3:u.id)&&(k!==1||!!f[10])&&(k!==4||f[9]===5)
   }))at=x.t;
   break
  }
  if(at)rows[i].push({kind:kinds945[k],tick:t,value:n,target:target})
 }
 return {owner:b,rows:rows}
}
function moments944(i){
 if(!side||again||!s.fleet866||!s.over||!historyFrames.length)return [];
 if(online&&!host)return book945&&book945.owner===s&&book945.rows[i]||[];
 return Tide.moments944(s,i).filter(function(e){return e.tick>=historyFrames[0].t&&e.tick<=historyFrames[historyFrames.length-1].t})
}
function open944(i,n){
 var events=moments944(i),e=events[n];if(!e)return;
 var end=historyFrames[historyFrames.length-1].t;
 var shown=end;
 for(var m=0;m<historyFrames.length;m++){
  var frame=historyFrames[m];
  if(frame.t<e.tick)continue;
  if(frame.t>e.tick||frame.over){shown=frame.t;break}
 }
 film854={shown944:shown,crew944:i,events944:events,index944:n,start:Math.max(90,historyFrames[0].t,e.tick-46),end:Math.min(end,e.tick+19),pause:false};
 var f=film854,low=999,high=0,left=999,right=0;
 function include(u){
  low=Math.min(low,u.y);high=Math.max(high,u.y);left=Math.min(left,u.x);right=Math.max(right,u.x)
 }
 for(var j=0;j<historyFrames.length;j++){
  var b=historyFrames[j];if(b.t<f.start-5||b.t>f.end+5)continue;
  include(i===4?b.chief:b.teams[i]);
  include(e.target<0||e.kind==='fall'||e.kind==='hurt'?b.hero:e.target===4?b.chief:b.teams[e.target])
 }
 var z=Math.min(calm?1:1.4,273/(high-low+84),810/(right-left+120));
 f.zoom944=z;f.x944=Math.max(960-960*z,Math.min(0,480-(left+right)*z/2));
 if(z<1)f.x944=480*(1-z);
 f.y944=Math.max(354-480*z,Math.min(57,216-(low+high)*z/2));
 seek854(film854.start);go('replay')
}
function focus944(b){
 var f=film854;if(screenId!=='replay'||!f||f.crew944==null)return;
 var i=f.crew944,e=f.events944[f.index944],k=e.target;
 function mark(j,color){
  var u=j===4?b.chief:b.teams[j],off=offset870(u,b);
  var x=u.x+(off?off[0]:0),y=u.y+17+(off?off[1]:0),w=j===4?36:26;
  oval(x,y,w,11,null,ink,7);oval(x,y,w,11,null,color,4);
  if(j===i){
   for(var sign=-1;sign<=1;sign+=2)poly([x+sign*(w+3),y,x+sign*(w+14),y-8,x+sign*(w+14),y+8],color,ink,2)
  }else if(e.kind==='heal'){
   var px=x+w,py=y-12;
   poly([px-3,py-9,px+3,py-9,px+3,py-3,px+9,py-3,px+9,py+3,px+3,py+3,px+3,py+9,px-3,py+9,px-3,py+3,px-9,py+3,px-9,py-3,px-3,py-3],color,ink,2)
  }
 }
 mark(i,e.kind==='fall'&&f.at>=f.shown944?'#ff8664':'#ffbe29');
 if(k>=0&&k!==i&&f.at>=f.shown944)mark(k,'#45ffd0')
}
function panel944(f){
 var i=f.crew944,a=f.events944,e=a[f.index944],t=e.tick;
 var name=crewName883(i,s.herb882),target=e.target>=0?crewName883(e.target,s.herb882):'';
 var label={cover:target+' 대신 차단',heal:target+' 회복 +'+e.value,fall:'전투 불능  ·  피해 '+e.value,hurt:'선장 피격  −'+e.value,strike:'영웅에게 피해 '+e.value,shell:'포격 피해 '+e.value}[e.kind];
 box(0,354,960,126,ink);
 text(name,48,386,21,'#ffbe29','left');text(f.at<f.shown944?{fall:'마지막 교전',heal:'치료 직전',cover:'차단 직전',strike:'공격 직전',hurt:'피격 직전',shell:'포격 직전'}[e.kind]:label,316,386,21,f.at<f.shown944?milk:e.kind==='fall'||e.kind==='hurt'?'#ff967b':'#69efd5');
 text(((t-90)/30).toFixed(1)+'초',556,386,18,milk,'right');
 var span=Math.max(1,f.end-f.start);
 box(50,432,504,6,sea);box(50,432,504*(f.at-f.start)/span,6,aqua);
 box(47+504*(f.shown944-f.start)/span,423,6,24,'#ffbe29',ink,1);
 oval(50+504*(f.at-f.start)/span,435,9,9,milk,ink,2);
 btn(589,365,157,44,f.at===f.end?'다시 보기':f.pause?'이어 보기':'일시 정지',function(){
  if(f.at===f.end){seek854(f.start);f.pause=false}else f.pause=!f.pause
 },milk,17);
 btn(589,416,157,47,a.length>1?'다음 장면  '+(f.index944+1)+'/'+a.length:'처음부터',function(){open944(i,(f.index944+1)%a.length)},aqua,16);
 btn(762,365,164,44,'선원별 기록',function(){film854=null;go('result');report869=2;draw()},milk,17);
 if(online)btn(762,416,164,47,otherAgain?'재대전 요청 확인':'결과로',function(){film854=null;go('result')},gold,17);
 else btn(762,416,164,47,'재배치',function(){film854=null;retry869();sel866=i;draw()},gold,18)
}
function crew924(data){
 var prev=rival869&&rival869.data924,edit=!online&&side;
 var peak=Math.max.apply(null,[1].concat(data,prev||[]));
 var guarded=s.review869;
 text('선원',129,91,18,milk);
 text('전투 기여',341,91,18,milk);
 text(prev?'직전 대비':'남은 체력',539,91,18,milk);
 text(edit?'위치 조정':prev?'남은 체력':'배치 위치',813,91,18,milk);
 data.forEach(function(n,i){
  var y=137+i*62,u=i===4?s.chief:s.teams[i],healer=i===3;
  var shade=healer?'#61dfbb':i===4?'#ffcc62':'#88d8ff';
  rim(47,y-27,866,54,'#102f41','#386379',1.5);
  if(painted('mates'))modelPose(88,y+20,.55,true,i===4?s.cap+4:[5,3,1,6][i],0);
  text(crewName883(i,s.herb882),119,y,19,i===4?gold:milk,'left');
  var label=healer?'회복':i===4?'포격 포함 피해':'피해';
  text(label,224,y-6,16,milk,'left');text(''+n,446,y-6,20,shade,'right');
  box(224,y+10,222,6,ink);
  if(n)box(224,y+10,222*n/peak,6,shade);
  if(prev)box(222+222*prev[i]/peak,y+6,4,14,milk,ink,1);
  var delta=prev?n-prev[i]:0;
  var status=u.hp?'체력 '+Math.ceil(100*u.hp/u.max)+'%':'전투 불능';
  if(prev)text(delta?(delta>0?'+':'')+delta:'동일',539,y,19,delta>0?aqua:delta<0?'#ffac91':milk);
  else text(status,539,y,18,u.hp?aqua:'#ffac91');
  if(side&&moments944(i).length)btn(624,y-22,99,44,'▶ 장면',function(){open944(i,0)},aqua,16);
  if(edit)btn(728,y-22,166,44,'재배치  ›',function(){select924(i)},milk,17);
  else text(prev?status:['최전방','전방','후방','최후방'][Tide.col884(s.fleet866[i])],813,y,18,prev&&!u.hp?'#ffac91':milk)
 });
 text((prev?'흰 선은 직전 기록     ·     ':'')+'선장 호위 '+guarded[0]+' / '+guarded[1]+'회     ·     투사체 차단 '+(s.blocks881||0)+'발',480,445,18,gold)
}


function reportView869(){
 var a=s.review869,prev=rival869&&rival869.report;
 var data=ledger924(s);
 ocean();rail811(0,58,true);
 btn(19,8,125,40,'‹  돌아가기',function(){report869=false},milk,16);
 if(online&&otherAgain&&!again&&wire)btn(162,7,188,44,'재대전 요청  ›',function(){go('result')},'#ffc44f',16);
 text(report869===2?'선원별 기록':'전투 기록',480,26,23);
 if(data){
  btn(720,7,193,44,report869===2?'진형 보기':'선원별 기록  ›',function(){report869=report869===2?true:2},aqua,17);
  if(report869===2)return crew924(data)
 }
 cabin811(37,77,423,321);cabin811(477,77,444,321);
 text(s.brace900?'정면 방어 '+(s.braced900||0)+'/5'+(s.blocks881?'  ·  차단 '+s.blocks881+'발':''):s.blocks881?'방패수  ·  '+s.blocks881+'발 차단':'출전 진형',248,109,22,gold);
 mini884(s.fleet866,s.cap,62,136,376,242,prev&&rival869.plan,s.herb882);
 if(prev){
  text('배치 비교',513,111,20,gold,'left');text('직전',751,111,17,milk);text('이번',851,111,17,aqua)
 }else text(Tide.jobs[s.role][0]+'   VS   '+Tide.jobs[s.cap+4][0],699,111,21,gold);
 var list=[['선장 호위',a[0]+' / '+a[1]+'회'],[s.herb882?'약제사 회복량':'의무관 회복량','+'+a[2]+(s.herb882?' (연기 '+s.herb882.total+')':'')],['첫 포격 적중',a[4]+'회'],['후속 포격 적중',a[5]+'회'],['영웅 반격 적중',a[3]+'회']];
 list.forEach(function(row,i){
  var y=160+46*i;
  text(row[0],513,y,18,milk,'left');
  if(prev){
   text([prev[0]+' / '+prev[1]+'회','+'+prev[2],prev[4]+'회',prev[5]+'회',prev[3]+'회'][i],751,y,17,'#c3d3da');
   text(row[1],851,y,18,aqua)
  }else text(row[1],883,y,20,i===4?'#ffa28e':aqua,'right');
  if(i<4)box(513,y+22,370,1,'#38546a')
 });
 var coach=coach894(s),gc=guard899(s);
 if(gc&&!again&&historyFrames.length&&historyFrames[0].t<gc.tick&&historyFrames[historyFrames.length-1].t>=gc.tick){
  btn(42,407,201,53,'호위 장면 보기',function(){clip894(gc)},aqua,18);
  text(['호위 성공','거리 이탈','방패수 쓰러짐'][gc.guard[1]],351,434,17,milk)
 }else gc=null;
 if(coach&&!again&&historyFrames.length&&historyFrames[0].t<=coach.tick&&historyFrames[historyFrames.length-1].t>coach.tick)btn(422,407,204,53,'반격 장면 보기',function(){clip894(coach)},'#ffc44f',18);
 if(!gc)text(coach?coach.head:advice869(s),44,434,16,milk,'left');
 if(!online&&side){btn(464,407,203,53,'상대 선택',next874,milk,18);btn(682,407,235,53,'같은 상대  ·  재배치',retry869,gold,18)}
 else btn(644,407,267,53,'결과로 돌아가기',function(){report869=false},gold,19)
}
function ready866(){
 if(!online&&side&&rival869){
  var x869=rival869;
  hard=x869.hard;start(x869.role,x869.cap,x869.map,false,null,plan866);return
 }
 var enemy=!online&&side&&enemy874>=0?enemy874:Math.floor(Math.random()*4);
 if(!online){start(side?enemy:kit,side?kit:enemy,terrain,false,null,side?plan866:presets866[hard===2?0:Math.floor(Math.random()*3)]);return}
 if(meReady)return;
 meReady=true;if(host)beginNet();else wire.sure({m:match,pick:kit,aim901:true,brace900:true,herb882:true,wall881:true,n866:2,fleet866:side?plan866.slice():null,n853:1,n851:1,n847:1,n846:1,n836:1,w833:1,z912:1,v88:1,crew817:true,direct88:!side&&manual88})
}
// Local opening rehearsal. No battle, history, transport or reward state is shared.
var opening885=null;
function voyage891(plan,role,cap,map,difficulty){
 var b=Tide.make(role,cap,map),track={plan:plan.slice(),b:b,hard:difficulty,frames:[],contact:-1,first:-1,guarded:false};
 b.easy=difficulty?0:2;Tide.deploy866(b,plan);b.wall881=true;Tide.herb882(b);
 track.denied=0;
 b.observe902=function(n){track.denied+=n};
 b.observe885=function(protectedHit){
  if(track.first<0){track.first=b.t-90;track.guarded=protectedHit}
 };
 while(b.intro866)Tide.step(b);
 sample885(track);
 return track
}
function sample885(track){
 var b=track.b,prev=track.frames[track.frames.length-1],tick=b.t-90;
 if(track.contact<0&&(b.damage[0]||b.damage[1]))track.contact=tick;
 var crew=b.teams.slice(0,4).concat(b.chief,b.hero).map(function(u,i){
  var a=prev&&prev.crew[i],len=a?Tide.d(a,u):0,phase=(a?a.phase:0)+len/(i>=4?43:28);
  var left=len>.1&&Math.abs(u.x-a.x)>.3&&!u.sw&&!u.wind?u.x<a.x:i===5?b.chief.x<u.x:b.hero.x<u.x;
  var pose=u.roll?21:u.hit?23:u.sw?12+Math.min(3,Math.floor((8-Math.min(8,u.sw))/2)):u.wind?11:len>.1?1+Math.floor((phase%1)*10):0;
  return {x:u.x,y:u.y,phase:phase,left:left,hp:u.hp,max:u.max,pose:pose,hit:u.hit}
 });
 track.frames.push({coverTick972:b.block881&&b.lock>=0&&b.block881[3]===b.lock?b.block881[0]-90:null,aided959:b.herb882&&b.herb882.end>b.t?b.herb882.marks:null,bloom958:b.herb882?b.herb882.total:0,denied:track.denied,cut:!!(b.herb882&&b.herb882.cut>b.t),crew:crew,guard:!!crew[0].hp&&Tide.d(crew[0],crew[4])<146,blocks:b.blocks881||0,blasts:b.blasts.map(function(p){return p.slice(0,4)})})
}
// Local only. Advance both rehearsals in bounded slices, preserving the
// same tick on both sides even when one round finishes before the other.
function scan892(a){
 if(a.pointer!=null||a.scan||a.limit||a.tracks.length!==2)return;
 a.scan=300;a.running=false;a.pointer=null
}
function frame892(t,n){return t.frames[Math.min(n,t.frames.length-1)]}
function compare973(a){
 var k=a.focus972,ts=a.tracks;
 if(!(k>=0)||ts.length!==2)return null;
 var first=null,block=null,loss=null,peak=null;
 for(var n=1;n<Math.min(ts[0].frames.length,ts[1].frames.length);n++){
  var f=ts[0].frames[n],g=ts[1].frames[n],x=f.crew[k].hp,y=g.crew[k].hp;
  if(!block&&(f.coverTick972===n)!==(g.coverTick972===n))block={t:n,k:k,what:'표적 차단 시점',focus973:true};
  if(x!==y){
   if(!first)first={t:n,k:k,what:'첫 표적 체력 차이',focus973:true};
   if(!loss&&(!x||!y))loss={t:n,k:k,what:'표적 생존 차이',focus973:true};
   if(!peak||peak.gap<Math.abs(x-y))peak={t:n,k:k,what:'최대 표적 체력 차이',gap:Math.abs(x-y),focus973:true}
  }
 }
 return [first,block,loss,peak].filter(Boolean)
}
function dual973(a,frames,n){
 var k=a.focus972,lo=960,hi=0;
 frames.forEach(function(f){
  [0,k,5].forEach(function(i){var u=f.crew[i];lo=Math.min(lo,u.x);hi=Math.max(hi,u.x)})
 });
 var scale=Math.min(.64,382/Math.max(1,hi-lo)),cx=Math.max(224/scale,Math.min(960-224/scale,(hi+lo)/2));
 function drawSide(i,x){
  var f=frames[i],track=a.tracks[i],b=track.b,t=f.crew[k],h=f.crew[5],w=f.crew[0],tone=i?milk:aqua;
  var tick=Math.min(n,track.frames.length-1),then=frame892(track,Math.max(0,tick-14)),diff=t.hp-then.crew[k].hp;
  var blocked=f.coverTick972!=null&&tick-f.coverTick972<14;
  var label=n>tick||b.over&&tick===track.frames.length-1?'종료':!t.hp?'전투 불능':blocked?'방패 차단':diff<0?'체력 감소':'';
  rim(x,66,450,288,ink,i?'#627d88':'#56d8c4',3);
  text(i?'이전 배치':'현재 배치',x+16,88,19,tone,'left');
  text(label,x+218,88,17,blocked?aqua:diff<0?'#ff9583':milk);
  text('표적 HP  '+t.hp,x+432,88,18,milk,'right');
  box(x+4,105,442,5,'#425061');box(x+4,105,442*t.hp/t.max,5,tone);
  g.save();g.beginPath();g.rect(x+3,112,444,238);g.clip();
  g.translate(x+225,231);g.scale(scale,scale);g.translate(-cx,-223);
  box(-80,-160,1120,790,'#155569');
  g.save();g.translate(-74,-25);g.scale(1.16,1.09);harbor88(false,b.map);g.restore();
  if(b.map)oval(480,224,112,112,b.map===1?'#c644302e':'#74cecb88',b.map===1?red:blue,2);
  f.blasts.forEach(function(p){oval(p[0],p[1],p[3],p[3],'#f2784333','#c44c36',3)});
  if(t.hp&&h.hp){
   g.setLineDash([9,6]);poly([h.x,h.y,t.x,t.y],null,ink,5);poly([h.x,h.y,t.x,t.y],null,'#ffe07b',2);g.setLineDash([]);
   if(blocked)oval(w.x,w.y,34,36,'#54ffe53d','#158879',5)
  }
  [1,2,3,4,5,0,k].forEach(function(j,id){
   var u=f.crew[j];if(!u.hp||j===k&&id!==6)return;
   var size=j>=4?.73:j===k||!j?.65:.51,art=j===5?b.role:j===4?b.cap+4:[5,3,1,6][j];
   g.save();if(j!==0&&j!==5&&j!==k)g.globalAlpha=.59;
   oval(u.x,u.y+19,size*51,size*18,'#18333e55',j===k?'#ffcf43':j===5?red:ink,4);
   if(painted('mates'))modelPose(u.x,u.y+20,size,u.left,art,u.pose);else pirate(u.x,u.y,size,false,u.left,u.phase*6,u.pose===12,art);
   if(j===k)poly([u.x-12,u.y-59,u.x+12,u.y-59,u.x,u.y-42],'#ffdd54',ink,3);
   g.restore()
  });
  if(!t.hp)poly([t.x-12,t.y-12,t.x+12,t.y+12,t.x,t.y,t.x+12,t.y-12,t.x-12,t.y+12],null,ink,5);
  g.restore()
 }
 drawSide(1,23);drawSide(0,487)
}
function marks892(a){
 var ts=a.tracks,end=Math.max(ts[0].frames.length,ts[1].frames.length)-1;
 var first=null,best=null,loss=null,block=null,cut=null,bloom958=null;
 for(var n=1;n<=Math.min(ts[0].frames.length,ts[1].frames.length)-1;n++){
  var f=frame892(ts[0],n),g=frame892(ts[1],n);
  if(a.moved&&!bloom958&&f.bloom958!==g.bloom958)bloom958={t:n,k:3,what:'연기 누적 회복'};
  if(a.example902!=null&&!cut&&f.denied!==g.denied)cut={t:n,k:5,what:'회복 차단'};
  if(!block&&f.blocks!==g.blocks)block={t:n,k:0,what:'차단 횟수 차이'};
  for(var j=0;j<6;j++){
   var u=f.crew[j],v=g.crew[j],gap=Math.abs(u.hp-v.hp);
   if(!gap)continue;
   if(!first)first={t:n,k:j,what:'첫 체력 차이'};
   if(!loss&&j<4&&(!u.hp||!v.hp))loss={t:n,k:j,what:'생존 차이'};
   if(j>=4&&(!best||gap/u.max>best.r))best={t:n,k:j,what:'체력 비율 격차',r:gap/u.max}
  }
 }
 a.limit=end;a.scan=0;a.marks=[];
 (compare973(a)||[a.rematch915&&split915(ts),bloom958,cut,first,loss,block,best]).concat([{t:end,k:-1,what:'최종 결과'}]).filter(Boolean).sort(function(x,y){return x.t-y.t}).forEach(function(e){
  if(e.k<0||e.t!==end&&!a.marks.some(function(v){return v.t===e.t}))a.marks.push(e)
 });
 a.at=a.example902!=null||a.rematch915?end:a.marks[0].t
}
function pump892(a){
 var start=performance.now(),to=Math.min(2700,a.scan+75);
 do{
  a.scan=Math.min(to,a.scan+5);
  a.tracks.forEach(function(t){advance885(t,a.scan,2700)});
  if(a.scan>=2700||a.tracks.every(function(t){return t.b.over})){marks892(a);return}
 }while(a.scan<to&&performance.now()-start<5)
}
function rewind973(a){
 var end=Math.floor(a.at);
 if(end<1||!a.dual973||a.pointer!=null)return;
 a.stop973=end;a.at=Math.max(0,end-60);a.running=true
}
function jump892(a){
 a.stop973=null;
 var v=a.marks.filter(function(e){return e.t>Math.floor(a.at)})[0]||a.marks[0];
 a.running=false;a.at=v.t
}
function label892(a,v){
 if(v.focus973){
  var now=frame892(a.tracks[0],v.t),old=frame892(a.tracks[1],v.t);
  if(v.what==='표적 차단 시점')return (now.coverTick972===v.t?'현재':'이전')+' 배치에서만 이 순간 차단';
  return v.what+'    이전 '+old.crew[v.k].hp+'   /   현재 '+now.crew[v.k].hp
 }
 if(v.lead915)return v.lead915>0?'체력 비율 우세    직전은 적  /  지금은 선장':'체력 비율 우세    직전은 선장  /  지금은 적';
 if(v.k===-1&&a.rematch915)return '직전  '+life915(a.tracks[1].b)+'      /      예상  '+life915(a.tracks[0].b);
 if(v.k===-1&&a.example902!=null)return a.tracks.map(function(t,i){
  var u=t.b.over===2?t.b.chief:t.b.hero;
  return (i?'예시':'내 배치')+'  '+(t.b.over===2?'승  ·  선장 ':'패  ·  영웅 ')+Math.ceil(100*u.hp/u.max)+'%'
 }).join('     /     ');
 if(v.what==='회복 차단')return '약초 연기로 막은 회복량    내 배치 '+frame892(a.tracks[0],v.t).denied+'    /    예시 '+frame892(a.tracks[1],v.t).denied;
 if(v.k===-1&&a.focus972>=0)return [1,0].map(function(i){var t=a.tracks[i];return (i?'이전':'현재')+' '+(t.b.over===2?'승':'패')+'  '+((t.frames.length-1)/30).toFixed(1)+'초'}).join('     /     ');
 if(v.k===-1)return a.tracks.map(function(t,i){return (i?a.ref:'현재')+' '+(t.b.over===2?'승':'패')+'  '+((t.frames.length-1)/30).toFixed(1)+'초'}).join('     /     ');
 var k=v.k,f=frame892(a.tracks[0],v.t),g=frame892(a.tracks[1],v.t);
 var name=k===5?'적 영웅':k===3&&!!a.tracks[0].b.herb882!==!!a.tracks[1].b.herb882?'치료역':crewName883(k,a.tracks[0].b.herb882);
 var hp=v.what==='차단 횟수 차이'?[f.blocks,g.blocks]:[f.crew[k].hp,g.crew[k].hp];
 return name+'  ·  '+v.what+'     현재 '+hp[0]+'   /   '+a.ref+' '+hp[1]
}


function advance885(track,to,limit){
 var b=track.b;
 while(!b.over&&track.frames.length<=Math.min(limit||300,to)){
  Tide.bot(b,0,track.hard);Tide.step(b);sample885(track)
 }
 return track.frames[Math.min(track.frames.length-1,Math.floor(to))]
}
function focus972(){
 if(!rear972(sel866)||sel866!==cover972||online||haul884||opening885||enemy874<0)return;
 var k=sel866,role=volley947(plan866,k).role;
 var a={at:0,running:true,old:false,tracks:[],focus972:k,role972:role,ref:'이전 배치'};
 function add(plan){
  var track=voyage891(plan,role,kit,terrain,true);
  track.b.lock=track.b.teams[k].id;
  a.tracks.push(track)
 }
 add(plan866);
 if(Tide.valid866(last884)&&!same886(last884,plan866))add(last884);
 a.dual973=a.tracks.length===2;opening885=a;go('opening885')
}
function showTarget972(a,f){
 var u=f.crew[a.focus972],h=f.crew[5];
 if(!u.hp||!h.hp)return;
 g.save();g.setLineDash([7,6]);poly([h.x,h.y,u.x,u.y],null,'#ffed98',2.5);g.setLineDash([]);
 oval(u.x,u.y+15,35,17,null,ink,6);oval(u.x,u.y+15,35,17,null,'#ffed98',3);g.restore()
}
function open885(other886,index886){
 if(!allowed884()||online||enemy874<0||haul884||opening885)return;
 var saved886=Tide.valid866(other886),prev=saved886?other886:rival869&&rival869.plan||last884;
 var a=opening885={at:0,running:true,old:false,tracks:[]};
 [plan866,prev].forEach(function(v,i){
  if(v&&(!i||v.some(function(n,j){return Tide.d(Tide.point884(n),Tide.point884(plan866[j]))>0})))a.tracks.push(voyage891(v,enemy874,kit,terrain,rival869?rival869.hard:hard))
 });
 a.saved886=saved886;a.ref=saved886?(index886+1)+'번 진형':rival869?'직전 경기':'이전 배치';go('opening885')
}
function close885(){
 var old=rival869,trial=opening885;opening885=null;go('pick');edit866=true;rival869=old;if(trial&&trial.focus972>=0){cover972=sel866=trial.focus972;role947=trial.role972}draw()
}
function tick885(ms){
 var a=opening885;if(a&&a.scan){pump892(a);return}if(!a||!a.running||a.pointer!=null)return;
 a.at=Math.min(a.limit||300,a.at+Math.max(0,Math.min(ms,100))*.03);
 if(a.stop973!=null&&a.at>=a.stop973){a.at=a.stop973;a.running=false;a.stop973=null}
 if(a.at>=(a.limit||300))a.running=false
}
function scrub885(e){
 var a=opening885;if(!a||a.pointer!==e.pointerId)return;
 a.stop973=null;a.running=false;a.at=Math.round(Math.max(0,Math.min(1,(loc(e).x-62)/836))*(a.limit||300))
}
function header903(a,b){
 rail811(0,58,true);
 btn(19,6,104,43,'‹  돌아가기',close885,milk,16);
 if(!(a.follow>=0)){
  if(a.focus972>=0&&a.tracks.length===2)btn(135,5,142,45,a.dual973?'한 화면씩':'나란히 보기',function(){a.dual973=!a.dual973;a.old=false},milk,17);
  text(a.focus972>=0?(a.role972===2?'가상 마법사':'가상 궁수')+'  →  '+crewName883(a.focus972,b.herb882)+' 집중 사격':a.rematch915?'같은 상대  ·  모의전':a.limit?'전투 비교':'첫 10초  ·  모의전',a.focus972>=0?500:436,26,23);
  btn(724,5,201,45,'선원 동선 보기',function(){
   var k=0;
   if(a.tracks.length>1)for(var j=0;j<5;j++){
    if(Tide.d(Tide.point884(a.tracks[0].plan[j]),Tide.point884(a.tracks[1].plan[j]))){k=j;break}
   }
   a.stop973=null;a.follow=k;a.running=false
  },'#ffc44f',18);return
 }
 for(var i=0;i<5;i++)(function(k){
  btn(137+129*k,5,122,45,crewName883(k,b.herb882),function(){a.follow=k;a.running=false},k===a.follow?'#ffc44f':milk,17);if(k===a.follow)poly([193+129*k,47,203+129*k,47,198+129*k,54],ink)
 })(i);
 btn(787,5,144,45,'동선 끄기',function(){a.follow=-1},aqua,17)
}
// The pause point is inclusive. Never reveal future samples while scrubbing.
function path903(track,k,at){
 var end=Math.min(track.frames.length-1,Math.floor(at)),points=[],start=-1,dead=-1;
 if(track.route903&&track.route903.k===k&&track.route903.end===end)return track.route903;
 for(var j=0;j<=end;j++){
  var u=track.frames[j].crew[k];
  if(start<0&&j&&Tide.d(points[0],u)>=1)start=j;
  if(!j||j===end||j%3===0&&Tide.d(points[points.length-1],u)>=1||!u.hp)points.push(u);
  if(!u.hp){dead=j;break}
 }
 return track.route903={k:k,end:end,points:points,start:start,dead:dead}
}
function trace903(a,at,idx){
 function line(track,main){
  var points=path903(track,a.follow,at).points,p=points[0],q=points[points.length-1],col=main?'#ffd15d':'#80f8fa';
  g.save();g.lineJoin='round';g.lineCap='round';
  if(!main)g.setLineDash([10,11]);
  g.beginPath();g.moveTo(p.x,p.y+16);
  for(var i=1;i<points.length;i++)g.lineTo(points[i].x,points[i].y+16);
  g.strokeStyle=ink;g.lineWidth=main?10:8;g.stroke();g.strokeStyle=col;g.lineWidth=main?5:4;g.stroke();g.setLineDash([]);
  oval(p.x,p.y+16,11,11,col,ink,4);
  if(!main){oval(q.x,q.y+16,27,18,null,ink,7);oval(q.x,q.y+16,27,18,null,col,4)}
  g.restore()
 }
 if(a.tracks.length===2)line(a.tracks[1-idx],false);
 line(a.tracks[idx],true)
}
function caption903(a,at,idx){
 function timing(i){
  var v=path903(a.tracks[i],a.follow,at);
  return v.dead>=0?(v.dead/30).toFixed(1)+'초 전사':v.start<0?'제자리':(v.start/30).toFixed(1)+'초 첫 이동'
 }
 var names=['현재',a.ref];
 return names[idx]+'  '+timing(idx)+(a.tracks.length===2?'     /     점선  '+names[1-idx]+'  '+timing(1-idx):'')
}


function show885(){
 var a=opening885,at=Math.floor(a.at),idx=+a.old,track=a.tracks[idx],b=track.b;
 var frames=a.tracks.map(function(t){return advance885(t,at)}),f=frames[idx];
 var limit=a.limit||300,mark=a.marks&&a.marks.filter(function(e){return e.t===at})[0];
 if(!a.limit&&!a.scan&&a.tracks.every(function(t){return t.b.over&&t.frames.length<=at+1})){a.at=300;a.running=false}
 ocean();if(a.scan)titleBar('전투 비교',close885);else header903(a,b);
 if(a.scan){text('두 배치로 전투 중',480,198,24,milk);box(280,244,400,9,ink);box(280,244,400*a.scan/2700,9,aqua);return}
 if(a.dual973&&!(a.follow>=0))dual973(a,frames,at);else {
 rim(36,69,666,286,'#0b3041','#537a85',3);cabin811(714,69,210,286);
 g.save();g.beginPath();g.rect(40,73,658,278);g.clip();
 g.translate(40,65);g.scale(.6875,.65);
 g.save();g.translate(-74,-25);g.scale(1.16,1.09);harbor88(false,b.map);g.restore();
 if(b.map)oval(480,224,112,112,b.map===1?'#c644302e':'#74cecb88',b.map===1?red:blue,2);
 if(f.cut){
  var hero902=f.crew[5];oval(hero902.x,hero902.y+16,38,15,'#09635260','#80ffd1',4)
 }
 f.blasts.forEach(function(p){oval(p[0],p[1],p[3],p[3],'#f2784333','#c44c36',3)});
 var c=f.crew[4],sh=f.crew[0];
 if(sh.hp&&c.hp){
  g.setLineDash([9,7]);g.strokeStyle=f.guard?'#096b6b':'#b74128';g.lineWidth=4;g.beginPath();g.moveTo(sh.x,sh.y);g.lineTo(c.x,c.y);g.stroke();g.setLineDash([])
 }
 if(a.follow>=0)trace903(a,at,idx);else if(a.focus972>=0)showTarget972(a,f);
 f.crew.map(function(u,i){return i}).sort(function(i,j){return (i===a.focus972?1:0)-(j===a.focus972?1:0)||f.crew[i].y-f.crew[j].y}).forEach(function(i){
  var u=f.crew[i];
  if(a.follow===i||!(a.follow>=0)&&mark&&mark.k===i&&!a.running){
   oval(u.x,u.y+15,39,19,'#f8bc3c44',ink,7);oval(u.x,u.y+15,39,19,null,'#ffc947',4);
   if(!u.hp){poly([u.x-9,u.y+6,u.x+9,u.y+24],null,ink,5);poly([u.x+9,u.y+6,u.x-9,u.y+24],null,ink,5)}
  }
  if(!u.hp)return;
  var art=i===5?b.role:i===4?b.cap+4:[5,3,1,6][i],size=i>=4?.72:.52,tone=i===5?'#ff6853':i===4?'#ffcc50':'#45dbc5';
  oval(u.x,u.y+19,size*51,size*18,'#18333e55',ink,5);oval(u.x,u.y+19,size*51,size*18,null,tone,3);
  if(painted('mates'))modelPose(u.x,u.y+20,size,u.left,art,u.pose);else pirate(u.x,u.y,size,false,u.left,u.phase*6,u.pose===12,art);
  var w=i>=4?71:48,y=u.y-(i>=4?47:33);
  box(u.x-w/2-2,y-2,w+4,10,ink);box(u.x-w/2,y,w*u.hp/u.max,6,tone);
  if(i===4)crown870(u.x-49,y+2);
  if(i===a.focus972){
   poly([u.x-10,y-20,u.x+10,y-20,u.x,y-6],'#ffed98',ink,3)
  }
 });
 g.restore();
 var example=a.example902!=null,showCut=example&&(b.role===3||b.map===2)&&a.tracks.some(function(t){return !!t.denied});
 var done=a.limit&&track.b.over&&at>=track.frames.length-1; text((a.old?a.ref:'현재 배치')+(done?'  ·  '+((track.frames.length-1)/30).toFixed(1)+'초 종료':''),819,98,done?17:22,gold);
 function stats(v){return [v.crew[4].hp,v.crew[5].hp,a.focus972>=0?v.crew[a.focus972].hp:v.crew.slice(0,4).filter(function(u){return u.hp}).length,!v.crew[0].hp?'전사':v.guard?'유지':'이탈',showCut?v.denied:v.blocks]}
 var left=stats(f),right=frames.length>1?stats(frames[1-idx]):null;
 if(right){text(example?'예시':a.saved886?a.ref[0]+'번':'이전',826,123,15,a.old?gold:'#b9cfde');text('현재',883,123,15,a.old?'#b9cfde':gold)}
 ;['선장 HP','적 HP',a.focus972>=0?'표적 HP':'선원 수','호위',showCut?'회복 차단':'차단'].forEach(function(label,i){
  var y=148+i*27;
  text(label,730,y,16,milk,'left');
  if(right)text(String(right[i]),a.old?883:826,y,16,'#b9cfde');
  var tone=i===3&&!f.guard?'#ffac8d':aqua;
  if(right&&i!==3&&left[i]!==right[i])tone=(left[i]>right[i])!==(i===1)?'#83fac0':'#ff9f80';
  text(String(left[i]),a.old?826:883,y,18,tone)
 });
 if(a.tracks.length===2)btn(730,284,178,50,a.old?'현재 배치 보기':a.ref+' 보기',function(){a.old=!a.old;a.running=false},milk,17);
 else text('배치를 바꿔 비교하세요',819,311,16,aqua);
 }
 var event972='';
 if(a.focus972>=0){
  var target972=f.crew[a.focus972],last972=frame892(track,Math.max(0,at-14));
  event972=!target972.hp?'표적 전투 불능':f.coverTick972!=null&&at-f.coverTick972<14?(target972.hp<last972.crew[a.focus972].hp?'차단 중 표적 피해':'방패 차단'):target972.hp<last972.crew[a.focus972].hp?'표적 피격':'노란 표식  ·  집중 사격 대상'
 }
 var first=track.first,sec=function(t){return (t/30).toFixed(1)+'초'};
 text(sec(at)+' / '+(a.limit?sec(limit):'10초'),56,370,18,milk,'left');
 text(a.follow>=0?caption903(a,at,idx):mark&&!a.running?label892(a,mark):a.dual973?'노란 표식  ·  '+crewName883(a.focus972,a.tracks[0].b.herb882)+' 집중 사격':event972&&!a.limit?event972:a.limit?(a.running?'전투 재생 중':'다음 장면으로 차이 확인'):first>=0&&first<=at?'선장 첫 피격  '+sec(first)+'   ·   '+(track.guarded?'호위 성공':'호위 없음'):track.contact>=0&&track.contact<=at?'첫 교전  '+sec(track.contact):'전투 시작',480,370,17,gold);
 text('끌어서 탐색',903,370,16,milk,'right');
 box(62,388,836,7,'#365769');box(62,388,836*at/limit,7,aqua);
 if(a.marks)a.marks.forEach(function(e){oval(62+836*e.t/limit,391,7,7,"#ffc947",ink,2)});else if(first>=0)oval(62+836*first/300,391,6,6,gold,ink,2);
 oval(62+836*at/limit,391,10,10,milk,ink,3);
 btn(44,411,163,52,a.running?'일시 정지':at>=limit?'다시 재생':'재생',function(){a.stop973=null;if(at>=limit)a.at=0;a.running=!a.running},milk,19);
 if(a.limit&&a.marks.length>1)btn(221,411,160,52,at>=limit?'첫 차이 보기':'다음 장면',function(){jump892(a)},'#ffc44f',18);
 else if(!a.limit&&a.tracks.length===2)btn(221,411,160,52,'끝까지 비교',function(){scan892(a)},'#ffc44f',18);
 else btn(221,411,160,52,'처음부터',function(){a.at=0;a.running=true},milk,18);
 btn(397,411,218,52,a.follow>=0?crewName883(a.follow,a.tracks[0].b.herb882)+' 재배치':example?'내 배치 유지':'배치 수정',function(){var k=a.follow;close885();if(k>=0){sel866=k;draw()}},aqua,20);
 if(example){
  btn(631,411,283,52,'예시 가져와 편집',function(){var candidate=a.tracks[1].plan;close885();apply886(candidate);draw()},gold,19);
  return
 }
 if(a.dual973&&a.limit&&!(a.follow>=0)){
  btn(631,411,136,52,'직전 재생',function(){rewind973(a)},milk,18);
  btn(777,411,137,52,'일반 모의전',function(){close885();cover972=-1;open885()},gold,17);return
 }
 if(a.focus972>=0){btn(631,411,283,52,'일반 모의전',function(){close885();cover972=-1;open885()},gold,20);return}
 btn(631,411,283,52,a.old?a.saved886?'이 진형 불러오기':'현재 배치로 돌아가기':'이대로 출전',function(){if(a.old&&a.saved886){var chosen=a.tracks[1].plan;close885();apply886(chosen);return}if(a.old){a.old=false;a.running=false;return}opening885=null;ready866()},gold,20)
}

// Keep formation storage separate from rankings and opponent-specific bests.
var locker886=null;
function read886(i){
 if(i<0||i>2||!Number.isInteger(i))return null;
 var v=readPort('ew.chart886.'+kit+'.'+i,null);
 return Tide.valid866(v)?v.slice():null
}
function same886(a,b){
 return !!(a&&b&&a.every(function(n,i){return Tide.d(Tide.point884(n),Tide.point884(b[i]))===0}))
}
function open886(){
 if(!allowed884()||haul884)return;
 sel866=-1;trim891=null;locker886={slots:[0,1,2].map(read886),ask:-1,msg:''}
}
function save886(i){
 var v=locker886;
 if(!v||!Number.isInteger(i)||i<0||i>2||online&&meReady||!Tide.valid866(plan866))return;
 var old=read886(i);
 if(old&&(!same886(old,v.slots[i])||v.ask!==i)){
  v.slots[i]=old;v.ask=i;v.msg='';return
 }
 v.ask=-1;
 try{
  localStorage.setItem('ew.chart886.'+kit+'.'+i,JSON.stringify(plan866));
  var stored=read886(i);
  if(!same886(stored,plan866))throw Error();
  v.slots[i]=stored;v.msg=(i+1)+'번에 저장했습니다'
 }catch(err){v.msg='저장 실패  ·  기기 저장 공간을 확인하세요'}
}
function apply886(plan){
 if(!Tide.valid866(plan)||online&&meReady)return;
 if(!same886(plan,plan866)){last884=plan866.slice();plan866=plan.slice()}
 sel866=-1;locker886=null
}
function compare886(i){
 if(!locker886||online||enemy874<0)return;
 var plan=locker886.slots[i];
 if(!plan||same886(plan,plan866))return;
 locker886=null;open885(plan,i)
}
function label886(a){
 for(var k=0;k<4;k++)if(same886(a,layout902(k)))return tactics902[k][0];
 var preset=presets866.findIndex(function(v){return same886(a,v)});
 if(preset>=0)return ['선장 호위','선제 압박','후방 기습'][preset];
 var first=0;
 for(var j=1;j<5;j++)if(Tide.point884(a[j]).x<Tide.point884(a[first]).x)first=j;
 return crewName883(first,Tide.col884(a[3])===3)+' 선봉'
}
function view886(){
 var v=locker886;
 ocean();titleBar('내 진형   /   '+Tide.jobs[kit+4][0],function(){locker886=null});
 if(v.ask>=0){
  var i=v.ask;
  text((i+1)+'번 진형을 교체할까요?',480,100,26,gold);
  [v.slots[i],plan866].forEach(function(a,j){
   var x=68+j*428;
   text(j?'새로 저장할 배치':'저장된 배치',x+198,142,19,j?aqua:milk);
   mini884(a,kit,x,165,396,183,null,Tide.col884(a[3])===3)
  });
  btn(152,378,290,60,'취소',function(){v.ask=-1},milk,21);
  btn(518,378,290,60,'교체 저장',function(){save886(i)},gold,21);return
 }
 v.slots.forEach(function(a,i){
  var x=28+i*305,active=same886(a,plan866),tone=active?gold:milk;
  cabin811(x,77,294,330,active);
  text((i+1)+'번   '+(a?label886(a):'빈자리'),x+147,103,20,tone);
  if(!a){
   anchor811(x+147,206,2.4,'#427489');
   btn(x+20,310,254,62,'현재 배치 저장',function(){save886(i)},aqua,19);return
  }
  var ok=links884(a);
  mini884(a,kit,x+13,126,268,136,null,Tide.col884(a[3])===3);
  text((ok[0]?'호위 가능':'호위 밖')+'    ·    '+(Tide.col884(a[3])===3?'약제사':ok[1]?'치료 가능':'치료 밖'),x+147,281,16,milk);
  if(active){text('현재 배치',x+147,343,22,gold);return}
  btn(x+17,303,124,47,'불러오기',function(){apply886(a)},gold,17);
  if(!online&&enemy874>=0)btn(x+150,303,126,47,'모의전 비교',function(){compare886(i)},milk,16);
  btn(x+20,357,254,39,'현재 배치로 교체',function(){save886(i)},'#407a86',16)
 });
 text(v.msg||'이 기기에 선장별로 세 진형을 보관합니다',480,440,18,aqua)
}

// A tactical starting point. The battle uses the same five editable points as a hand-built fleet.
var book902=null;
var tactics902=[
 ['앞바다 봉쇄','검사가 붙기 전에 돌격수로 길목을 막습니다.','활잡이는 뒤에서 후속 포격을 강화합니다.',[[525,228],[475,163],[805,310],[670,144],[600,228]]],
 ['엇갈린 진입','돌격수가 아래쪽에서 궁수에게 접근합니다.','선장 앞 방패수가 정면 화살을 받습니다.',[[626,228],[520,306],[806,140],[663,313],[701,228]]],
 ['양쪽 갑판','활잡이와 의무관이 위아래로 벌어집니다.','광역 공격에 함께 맞을 위험을 줄입니다.',[[630,228],[510,171],[722,124],[724,332],[708,228]]],
 ['선미 방어','선미에 모여 접근한 격투가를 함께 공격합니다.','약제사는 흡수 강타의 회복량을 줄입니다.',[[745,228],[695,163],[805,310],[774,144],[820,228]]]
];
function layout902(i){
 return tactics902[i][3].map(function(p){return Tide.pack884({x:p[0],y:p[1]})})
}
function open902(){
 if(!allowed884()||haul884)return;
 book902={i:!online&&enemy874>=0?enemy874:0};sel866=-1;trim891=null
}
function choose902(compare){
 var v=book902;
 if(!v||!edit866||online&&meReady||compare&&(online||enemy874<0))return;
 var plan=layout902(v.i);
 if(!Tide.valid866(plan)||same886(plan,plan866))return;
 book902=null;
 if(!compare){apply886(plan);return}
 open885(plan,-1);
 if(opening885&&opening885.tracks.length===2){
  opening885.ref='예시';opening885.example902=v.i;
  scan892(opening885)
 }
}
function view902(){
 var i=book902.i,t=tactics902[i],plan=layout902(i),same=same886(plan866,plan),can=!online&&enemy874>=0;
 ocean();titleBar('상대별 전술',function(){book902=null});
 for(var j=0;j<4;j++)(function(r){
  btn(38+r*223,71,211,48,Tide.jobs[r][0],function(){book902.i=r},i===r?'#ffc44f':milk,19)
 })(j);
 cabin811(37,134,404,302);cabin811(452,134,470,302);
 text(t[0],239,165,23,gold);
 mini884(plan,kit,56,189,366,215,plan866,Tide.col884(plan[3])===3);
 text(same?'현재 배치와 같음':'빛나는 테두리  ·  위치 변경',243,420,15,'#77efde');
 text(['근접전 대비','관통 사격 대비','얼음 폭풍 대비','흡수 강타 대비'][i],687,171,22,'#ffcd67');
 text(t[1],687,215,18,milk);text(t[2],687,246,17,milk);
 box(481,274,411,1,'#416372');
 text(same?'이미 이 진형입니다':can?'모의전 상대  ·  '+Tide.jobs[enemy874][0]:'적용 후 선원을 직접 옮길 수 있습니다',687,307,19,aqua);
 if(same)btn(483,349,407,58,'배치로 돌아가기',function(){book902=null},milk,20);
 else{
  if(can)btn(480,349,195,58,'내 배치와 비교',function(){choose902(true)},milk,18);
  btn(can?690:483,349,can?203:407,58,'배치 가져오기',function(){choose902(false)},'#ffc44f',19)
 }
}

// One immutable formation, four local opponents. No live match, rewards or history.
var trial911=null,previous911=null;
// One sailor, four opponents. Keep the editor and its undo state intact.
var isle925=null,ports925=[
 ['해변 돌파',0,4,1,'돌격수를 선장 앞쪽에 세워 보세요'],
 ['빙하 구조',2,4,3,'치료 선원을 전열 가까이에 놓아 보세요'],
 ['화산 진입',1,4,1,'돌격수가 출발할 높이를 바꿔 보세요'],
 ['최후의 호위',0,0,0,'선장 앞에 방패수를 밀착시켜 보세요']
];
function open925(){
 if(!allowed884()||online||enemy874<0||haul884||isle925)return;
 isle925={drafts:[],wins:ports925.map(function(_,j){
  var v=readPort('ew.isle925.'+j,null);return v&&Number.isInteger(v.w)&&v.w>=0&&v.w<=4?v.w:0
 }),keep:{plan:plan866,undo:last884,sel:sel866,trim:trim891,cap:kit,map:terrain,hard:hard,rival:rival869},i:-1};
 next925(0)
}
function next925(i){
 var v=isle925,p=ports925[i];if(!v||!p||online||haul884)return;
 if(v.i>=0)v.drafts[v.i]={plan:plan866.slice(),prev:v.prev};
 trial911=null;rival869=null;kit=0;terrain=p[1];hard=true;
 v.i=i;v.k=p[3];v.base=(p[2]<3?presets866[p[2]]:layout902(p[2]-3)).map(function(n){return Tide.pack884(Tide.point884(n))});
 plan866=v.base.slice();sel866=v.k;last884=trim891=null;
 v.key='ew.isle925.'+i;
 var best=readPort(v.key,null);
 v.best=best&&Number.isInteger(best.w)&&best.w>=0&&best.w<=4&&Number.isFinite(best.score)&&Tide.valid866(best.plan)&&v.base.every(function(n,k){return k===v.k||best.plan[k]===n})?best:null;
 var d=v.drafts[i];v.prev=d?d.prev:null;if(d)plan866=d.plan.slice()
}
function leave925(){
 if(!isle925)return;
 var a=isle925.keep;
 trial911=isle925=haul884=null;
 plan866=a.plan;last884=a.undo;sel866=a.sel;trim891=a.trim;kit=a.cap;terrain=a.map;hard=a.hard;rival869=a.rival
}
function test925(){
 var v=isle925;
 if(!v||!allowed884()||online||haul884||!Tide.valid866(plan866)||!v.base.every(function(n,k){return k===v.k||plan866[k]===n}))return;
 begin911()
}
function edit925(){
 var v=isle925,p=ports925[v.i];
 ocean();rail811(0,58,true);btn(18,8,122,42,'‹  내 함대',leave925,milk,17);
 text('한 명의 승부',248,28,22,gold);crown870(344,30);text(v.wins.filter(function(n){return n===4}).length+'/4',379,29,17,milk);
 for(var n=0;n<4;n++)(function(j){
  btn(407+j*130,7,118,44,ports925[j][0],function(){next925(j)},j===v.i?'#ffc44f':milk,17);
  if(v.wins[j]===4)crown870(416+j*130,18);else if(v.wins[j]===3)star(415+j*130,13,11,aqua)
 })(n);
 if(haul884&&haul884.moved){seaChart884();return}
 cabin811(35,79,235,348);
 text(crewName883(v.k,Tide.col884(plan866[3])===3)+'만 이동',151,113,22,gold);
 helm891();
 btn(56,333,193,46,'원위치',function(){plan866=v.base.slice();last884=trim891=null},milk,18);
 seaChart884();
 text(p[4],302,451,17,gold,'left');
 text(v.best?'최고 '+v.best.w+'승  ·  '+(v.best.w<3?'목표 3승':'왕관 4승'):'목표 3승 · 왕관 4승',150,454,18,aqua);
 btn(659,370,247,63,'네 영웅과 대결',test925,gold,20)
}
function back925(restore){
 var v=isle925;trial911=null;sel866=v.k;trim891=null;
 if(restore&&v.best){last884=plan866.slice();plan866=v.best.plan.slice()}
}
function end925(a){
 var v=isle925,w=a.result.w;
 if(w===4)crown870(52,433);
 text(w===4?'왕관 획득!':w===3?'항로 돌파!':'3승까지 '+(3-w)+'승',145,430,24,w>=3?gold:milk);
 if(v.best&&!same886(v.best.plan,a.plan))btn(267,401,192,55,'최고 '+v.best.w+'승 복원',function(){back925(true)},milk,17);
 btn(478,401,204,55,'다시 배치',function(){back925(false)},aqua,19);
 if(w>=3&&v.i<3)btn(695,401,217,55,'다음 항로  ›',function(){next925(v.i+1)},gold,19);
 else btn(695,401,217,55,'내 함대 복귀',leave925,milk,18)
}


// Compare actual bot battles; these temporary tracks never submit a result.
function ref931(a){
 if(!a||!a.done||online||!side||a.sail929)return null;
 if(!isle925){
  if(!a.prev||a.key!==key911()||a.prev.key!==a.key||!Tide.valid866(a.prev.plan)||same886(a.prev.plan,a.plan))return null;
  var moved=[];
  a.plan.forEach(function(n,i){if(Tide.d(Tide.point884(n),Tide.point884(a.prev.plan[i])))moved.push(i)});
  return {plan:a.prev.plan,name:'직전',moved:moved}
 }
 if(a.prev&&!same886(a.prev.plan,a.plan))return {plan:a.prev.plan,name:'직전'};
 if(!same886(isle925.base,a.plan))return {plan:isle925.base,name:'처음'};
 return null
}
function open931(i){
 var a=trial911,r=ref931(a);
 if(!r||a.pair931&&a.pair931.role===i||!a.rows[i]||!Number.isInteger(i)||screenId!=='pick')return;
 var v=a.pair931={ref:r.name,role:i,moved:r.moved,k:r.moved?a.pair931&&r.moved.indexOf(a.pair931.k)>=0?a.pair931.k:r.moved[0]:isle925.k,batch931:0,scan:1,at:0,running:false,tracks:[]};
 [a.plan,r.plan].forEach(function(plan){v.tracks.push(voyage891(plan,i,kit,terrain,hard))});
 draw()
}
function tick931(a,ms){
 if(unavailable829()||screenId!=='pick')return;
 if(a.scan){
  var start=performance.now();
  do{
   a.scan=Math.min(2700,a.scan+5);
   a.tracks.forEach(function(t){advance885(t,a.scan,2700);if(t.b.over&&t.frames.length===t.b.t-88)t.frames.splice(-2,1)});
   if(a.scan===2700||a.tracks.every(function(t){return t.b.over})){
    marks892(a);
    var first=a.marks[0];
    a.at=first.k<0?0:first.t;
    return
   }
  }while(performance.now()-start<3&&++a.batch931<16);
  a.batch931=0;return
 }
 if(a.running){
  a.at=Math.min(a.limit,a.at+Math.max(0,Math.min(100,ms))*.03);
  if(a.at>=a.limit)a.running=false
 }
}
function panel931(a,idx,x){
 var t=a.tracks[idx],b=t.b,at=Math.floor(a.at),f=frame892(t,at),tone=idx?'#94dfff':'#ffcf60',who=idx?a.ref:'현재';
 var k=a.k,j=f.crew[k],c=f.crew[4],h=f.crew[5];
 rim(x,67,444,264,'#0a2937',tone,2);
 text(who+' 배치',x+14,89,20,tone,'left');
 var u=b.over===2?b.chief:b.hero;
 text((b.over===2?'최종 승  ·  선장 ':'최종 패  ·  적 ')+Math.max(1,Math.floor(u.hp*100/u.max))+'%',x+427,89,18,b.over===2?aqua:'#ffa48b','right');
 g.save();g.beginPath();g.rect(x+3,109,438,176);g.clip();
 g.translate(x+3,96);g.scale(438/960,.46);
 harbor88(false,b.map);
 f.blasts.forEach(function(p){oval(p[0],p[1],p[3],p[3],'#ff533c33','#ab3030',4)});
 if(c.hp&&f.crew[0].hp)poly([c.x,c.y,f.crew[0].x,f.crew[0].y],null,f.guard?'#168474':'#993b2c',4);
 var points=path903(t,k,at).points;
 g.beginPath();points.forEach(function(p,i){if(i)g.lineTo(p.x,p.y+14);else g.moveTo(p.x,p.y+14)});
 g.strokeStyle=ink;g.lineWidth=13;g.stroke();g.strokeStyle=tone;g.lineWidth=7;g.stroke();
 oval(points[0].x,points[0].y+14,10,10,tone,ink,4);
 var ids=[0,1,2,3,4,5].sort(function(l,r){return f.crew[l].y-f.crew[r].y});
 ids.forEach(function(i){
  var z=f.crew[i];if(!z.hp)return;
  var art=i===5?b.role:i===4?b.cap+4:[5,3,1,6][i],size=i>=4?1.04:i===k?.96:.74;
  var col=i===5?'#ff745d':i===4?'#ffe264':i===k?tone:aqua;
  oval(z.x,z.y+16,35*size,15*size,'#17314380',ink,6);
  oval(z.x,z.y+16,35*size,15*size,null,col,4);
  if(painted('mates'))modelPose(z.x,z.y+18,size,z.left,art,z.pose);else pirate(z.x,z.y,size,z.left,i!==5,z.phase,z.pose===12,art);
  if(i===4)crown870(z.x+40,z.y-38)
 });
 if(a.moved&&f.aided959)f.aided959.forEach(function(id){
  var ally=f.crew[id];if(!ally||!ally.hp)return;
  g.save();g.translate(ally.x+24,Math.max(52,ally.y-51));g.scale(1.8,1.8);cross957(0,0);g.restore()
 });
 if(j.hp)poly([j.x-14,j.y-72,j.x+14,j.y-72,j.x,j.y-53],tone,ink,4);
 else {poly([j.x-14,j.y-10,j.x+14,j.y+18],null,ink,7);poly([j.x-14,j.y+18,j.x+14,j.y-10],null,ink,7)}
 g.restore();
 [c,h].forEach(function(z,i){
  var xx=x+14+i*213,col=i?'#ff9079':aqua;
  text(i?'적':'선장',xx,307,16,milk,'left');box(xx+42,301,105,11,ink);box(xx+42,301,105*z.hp/z.max,11,col);
  text((z.hp?Math.max(1,Math.floor(100*z.hp/z.max)):0)+'%',xx+198,307,16,col,'right')
 })
}
function caption931(a,m){
 var prev=frame892(a.tracks[1],m.t),now=frame892(a.tracks[0],m.t),k=m.k;
 if(k<0)return [1,0].map(function(i){var tr=a.tracks[i];return (i?a.ref:'현재')+(tr.b.over===2?' 승 ':' 패 ')+((tr.b.t-90)/30).toFixed(1)+'초'}).join('    /    ');
 if(m.what==='연기 누적 회복')return m.what+'    '+a.ref+' '+prev.bloom958+'   →   현재 '+now.bloom958;
 var nm=k===5?'적 영웅':k===4?'선장':k===3?'치료 선원':crewName883(k,false);
 var block=m.what==='차단 횟수 차이';
 return nm+'  ·  '+m.what+'     '+a.ref+' '+(block?prev.blocks:prev.crew[k].hp)+'   →   현재 '+(block?now.blocks:now.crew[k].hp)
}
function show931(a){
 ocean();rail811(0,58,true);
 btn(18,7,134,44,'‹  결과로',function(){trial911.pair931=null},milk,17);
 var heading=Tide.jobs[a.role][0]+' 상대  ·  '+(a.k===3&&!!a.tracks[0].b.herb882!==!!a.tracks[1].b.herb882?'치료 선원':crewName883(a.k,!!a.tracks[0].b.herb882))+' 동선';
 if(a.moved&&a.moved.length>1)btn(250,7,460,44,heading+'  ⇄',function(){a.k=a.moved[(a.moved.indexOf(a.k)+1)%a.moved.length]},milk,19);
 else text(heading,488,29,22,gold);
 btn(775,7,160,44,'다음 영웅  ›',function(){open931((a.role+1)%4)},'#ffca62',18);
 if(a.scan){text('두 배치 비교 중',480,201,22,milk);box(290,241,380,9,ink);box(290,241,380*a.scan/2700,9,aqua);return}
 panel931(a,1,27);panel931(a,0,489);
 var at=Math.floor(a.at),mark=a.marks.filter(function(m){return m.t===at})[0];
 text((at/30).toFixed(1)+'초',37,354,18,milk,'left');
 text(mark&&!a.running?caption931(a,mark):'표시를 누르면 차이가 생긴 장면으로 이동',500,354,17,gold);
 box(47,378,866,6,ink);box(47,378,866*at/a.limit,6,aqua);
 a.marks.forEach(function(m){oval(47+866*m.t/a.limit,381,7,7,gold,ink,2)});
 oval(47+866*at/a.limit,381,10,10,milk,ink,2);
 btn(32,407,170,54,a.running?'일시 정지':at>=a.limit?'처음부터':'재생',function(){if(a.at>=a.limit)a.at=0;a.running=!a.running},milk,18);
 btn(214,407,168,54,'다음 장면',function(){jump892(a)},'#ffca62',18);
 btn(396,407,232,54,a.ref+' 배치로 편집',function(){var old=a.tracks[1].plan.slice();if(a.moved){exit911();apply886(old);sel866=a.k;draw();return}back925(false);last884=plan866.slice();plan866=old},milk,18);
 btn(642,407,284,54,'현재 배치로 편집',function(){if(a.moved){exit911();sel866=a.k;draw();return}back925(false)},aqua,18)
}
function seek931(e,kind){
 var v=trial911&&trial911.pair931;
 if(!v||screenId!=='pick'||v.scan)return false;
 var p=loc(e);
 if(kind===0){
  if(p.y<362||p.y>=405||v.pointer!=null)return false;
  canvas.setPointerCapture(e.pointerId);v.pointer=e.pointerId
 }else if(v.pointer!==e.pointerId)return false;
 if(kind!==2||e.type==='pointerup'){
  v.running=false;v.at=Math.round(v.limit*Math.max(0,Math.min(1,(p.x-47)/866)));
  var best=14;
  v.marks.forEach(function(m){var d=Math.abs(p.x-47-866*m.t/v.limit);if(d<best){best=d;v.at=m.t}})
 }
 if(kind===2)v.pointer=null;
 return true
}

function key911(){return 'ew.trial911.'+[kit,terrain,+hard].join('.')}
function retry952(a,up){
 if(!a||trial911!==a||!a.done||online||isle925||a.pair931||voyage||screenId!=='pick'||!edit866||!side||enemy874<0||haul884||book902||locker886||book874)return;
 hard=hard===2?up:2;trial911=null;rival869=null;forecast915=null;begin911()
}
function begin911(){
 if(!allowed884()||online||enemy874<0||haul884||trial911)return;
 var key=isle925?isle925.key:key911(),best=isle925?isle925.best:readPort(key,null);
 if(!best||!Array.isArray(best.plan)||!Tide.valid866(best.plan)||!Number.isInteger(best.w)||best.w<0||best.w>4||!Number.isFinite(best.score))best=null;
 var a=trial911={plan:plan866.slice(),key:key,prev:isle925?isle925.prev:previous911&&previous911.key===key?previous911:null,best:best,rows:[],tick:0,fast:false,paused:false,bank:0};
 for(var i=0;i<4;i++){
  var b=Tide.make(i,kit,terrain);b.easy=hard?0:2;
  Tide.deploy866(b,a.plan);b.wall881=true;Tide.herb882(b);
  while(b.intro866)Tide.step(b);
  a.rows.push({b:b,hard:hard,units:b.teams.slice(0,4).concat(b.chief,b.hero),phase:[0,0,0,0,0,0]})
 }
 draw()
}
function exit911(i,restore){
 var a=trial911;if(!a)return;
 trial911=null;
 if(restore&&a.best)apply886(a.best.plan);
 if(Number.isInteger(i)&&i>=0)select874(i,false);
 draw()
}
function finish911(a){
 var vals=a.rows.map(function(r){
  var b=r.b,w=b.over===2,u=w?b.chief:b.hero;
  return (w?1:-1)*Math.max(1,Math.floor(u.hp*100/u.max))
 });
 var w=vals.filter(function(v){return v>0}).length;
 var score=1000*w+vals.reduce(function(n,v){return n+v},0);
 a.done=true;a.result={key:a.key,plan:a.plan.slice(),w:w,score:score,vals:vals};
 if(isle925)isle925.prev=a.result;else previous911=a.result;
 if(!a.best||score>a.best.score){
  if(isle925){isle925.best=a.result;isle925.wins[isle925.i]=w;}
  a.best=a.result;savePort(a.key,a.result)
 }
}
function tick911(ms){
 if(trial911&&trial911.pair931)return tick931(trial911.pair931,ms);
 var a=trial911;
 if(!a||screenId!=='pick'||a.paused||a.done||unavailable829())return;
 a.bank=a.skip?90:Math.min(30,a.bank+Math.max(0,Math.min(100,ms))*(a.fast?.12:.03));
 var start=performance.now();
 while(a.bank>=1){
  var all=true;
  for(var j=0;j<4;j++){
   var r=a.rows[j],b=r.b;
   if(b.over)continue;
   for(var i=0;i<6;i++){r.phase[i+6]=r.units[i].x;r.phase[i+12]=r.units[i].y}
   Tide.bot(b,0,r.hard);Tide.step(b);
   for(i=0;i<6;i++){
    var u=r.units[i],dx=u.x-r.phase[i+6],dy=u.y-r.phase[i+12];
    r.phase[i+18]=Math.hypot(dx,dy);r.phase[i]+=r.phase[i+18]/(i>=4?43:28)
   }
   if(!b.over)all=false
  }
  a.bank--;a.tick++;
  if(all){finish911(a);break}
  if(performance.now()-start>=5)break
 }
}
function summary911(a,r,i,x,y){
 var b=r.b,now=a.result.vals[i],before=a.prev&&a.prev.vals[i];
 var art=i;
 g.save();g.translate(x,y);
 oval(59,119,31,9,'#061f30','#ff907e',2);
 if(painted('mates'))modelPose(59,119,.75,false,art,0);
 else pirate(59,95,.72,false,false,0,0,art);if(!isle925)text('선택  ›',59,133,14,aqua);
 function bar(v,label,yy){
  text(label,107,yy,16,milk,'left');
  if(v==null){text('첫 도전',166,yy,16,'#9ebcc5','left');return}
  var col=v>0?'#57e9c8':'#ff937e';
  box(159,yy-6,145,12,'#071e2d');
  box(159,yy-6,145*Math.abs(v)/100,12,col);
  text((v>0?'선장 ':'적 ')+Math.abs(v)+'%',418,yy,17,col,'right')
 }
 bar(before,'직전',46);bar(now,'이번',72);
 var diff=before==null||before*now<0?null:Math.abs(now)-Math.abs(before);
 var msg=diff!=null&&diff?(now>0?'선장':'적')+' 체력 '+(diff>0?'↑ ':'↓ ')+Math.abs(diff)+'%p':
  before!=null&&before*now<0?(now>0?'승리로 역전':'패배로 전환'):((b.t-90)/30).toFixed(1)+'초';
 if(ref931(a)){g.restore();return}if(isle925&&a.sail929&&r.b.over===2)text(['공격 끊기','장거리 사격','무리 둔화','근접 흡혈'][i],107,120,17,aqua,'left');else text(msg,107,120,16,before!=null&&now!==before?(now>before?'#7bf3cd':'#ffad90'):milk,'left');
 
 g.restore()
}
function lane911(a,r,i){
 var b=r.b,x=33+(i%2)*454,y=79+Math.floor(i/2)*153;
 var w=b.over===2,tone=!b.over?'#47768b':w?aqua:'#ff907e';
 rim(x,y,440,144,'#092c40',tone,2);
 text(Tide.jobs[i][0],x+14,y+19,19,milk,'left');
 if(b.over){
  var prev=a.prev&&a.prev.vals[i],flip=prev&&(prev>0)!==w;
  text((flip?(w?'역전승':'승 → 패'):w?'승리':'패배')+(a.done?'':'  '+Math.max(1,Math.floor(100*(w?b.chief.hp/b.chief.max:b.hero.hp/b.hero.max)))+'%'),x+424,y+19,18,tone,'right')
 }else{
  text('적',x+168,y+19,15,'#ff9d8d');box(x+184,y+15,89,8,ink);box(x+184,y+15,89*b.hero.hp/b.hero.max,8,'#ff8e79');
  text('선장',x+307,y+19,15,aqua);box(x+332,y+15,89,8,ink);box(x+332,y+15,89*b.chief.hp/b.chief.max,8,aqua)
 }
 if(a.done){
  summary911(a,r,i,x,y);
  if(isle925&&ref931(a))btn(x+98,y+90,177,46,'동선 비교',function(){open931(i)},aqua,17);
  if(isle925){
   var earned=badges926(isle925.i,a.sail929)&(1<<i);
   if(w)btn(x+293,y+90,134,46,a.sail929?earned?'다시 타기':'파도 타기  ›':earned?'다시 돌파':'직접 돌파  ›',function(){invade913(i)},earned?aqua:gold,17);
   else text(earned?'돌파 완료':'방어 실패',x+361,y+112,17,earned?aqua:'#ffac91');
   return
  }
  zone(x,y,291,144,function(){exit911(i)});
  if(ref931(a))btn(x+98,y+90,177,46,'동선 비교',function(){open931(i)},aqua,17);
  btn(x+293,y+90,134,46,'직접 돌파  ›',function(){invade913(i)},'#ffca62',17);return
 }
 g.save();g.beginPath();g.rect(x+5,y+35,430,104);g.clip();
 box(x+5,y+35,430,104,'#174657');
 for(var j=0;j<7;j++)box(x+5,y+36+j*16,430,1,'#245264');
 if(b.map)oval(x+220,y+88,52,31,b.map===1?'#b9504666':'#6decd955',b.map===1?'#d18363':'#65bcbc',1);
 if(!b.over)b.blasts.forEach(function(p){oval(x+220+(p[0]-480)*.47,y+88+(p[1]-225)*.18+17,p[3]*.47,p[3]*.18,'#ffac4633','#ffb95c',2)});
 r.units.forEach(function(u,k){
  if(!u.hp)return;
  var px=x+220+(u.x-480)*.47,py=y+105+(u.y-225)*.18;
  var big=k>=4,col=k===5?'#ff705e':k===4?gold:aqua,size=big?.53:.37,art=k===5?i:k===4?b.cap+4:[5,3,1,6][k];
  var pose=u.roll?21:u.hit?23:u.sw?13:u.wind?11:r.phase[k+18]>.1?1+Math.floor(r.phase[k]%1*10):0;
  oval(px,py,big?19:13,big?7:5,ink,col,2);
  if(painted('mates'))modelPose(px,py,size,k===5?b.chief.x<u.x:b.hero.x<u.x,art,pose);else pirate(px,py-13,size,false,k!==5,0,0,art);
  if(!big){box(px-11,py+3,22,4,ink);box(px-10,py+4,u.hp/u.max*20,2,col)}
  if(k===4)crown870(px+23,py-26)
 });
 g.restore();

}
function show911(){
 var a=trial911;if(a.pair931)return show931(a.pair931);ocean();rail811(0,58,true);
 btn(20,8,128,42,'‹  배치 수정',function(){if(isle925)back925(false);else exit911()},milk,17);
 text(isle925?ports925[isle925.i][0]:'함대 4연전',260,28,25,gold);
 text(a.done?(a.result.w===4?'전승!':'이번 '+a.result.w+'승')+(a.prev?'    직전 '+a.prev.w+'승':''):'한 진형으로 네 영웅 상대',505,28,20,milk);
 if(isle925&&a.done){
  btn(661,6,126,46,'대전 '+count926(badges926(isle925.i))+'/4',function(){a.sail929=false},a.sail929?'#407a86':'#ffca62',17);
  btn(793,6,148,46,'파도 타기 '+count926(badges926(isle925.i,true))+'/4',function(){a.sail929=true},a.sail929?'#ffca62':'#407a86',17)
 }else text(Tide.jobs[kit+4][0]+'   /   '+level952(),909,28,18,aqua,'right');
 a.rows.forEach(function(r,i){lane911(a,r,i)});
 if(a.done){
  if(isle925)return end925(a);
  if(a.result.w>=3&&hard!==true)btn(38,402,245,54,hard===2?'고급에 도전  ›':'중급에 도전  ›',function(){retry952(a,true)},aqua,19);
  else if(a.result.w<=1&&hard)btn(38,402,245,54,hard===2?'초급에서 연습':'중급에서 연습',function(){retry952(a,false)},milk,19);
  else text('직접 돌파는 대전 규칙',43,427,18,milk,'left');
  if(!same886(a.best.plan,a.plan))btn(304,402,242,54,'최고 '+a.best.w+'승 진형 복원',function(){exit911(null,true)},aqua,18);
  else text('최고 기록  '+a.best.w+'승',435,428,20,gold);
  btn(596,402,317,54,'진형 다듬기',function(){exit911()},gold,20)
 }else if(a.skip){text('전투 결과 계산 중',480,425,20,gold)}else{
  text((a.tick/30).toFixed(1)+'초',52,428,22,milk,'left');
  btn(255,402,192,54,a.paused?'계속':'일시 정지',function(){a.paused=!a.paused},milk,18);
  btn(466,402,200,54,a.fast?'관전 속도  ×4':'관전 속도  ×1',function(){a.fast=!a.fast;a.skip=false;a.bank=0},aqua,18);
  btn(686,402,226,54,'결과까지 진행',function(){a.fast=true;a.paused=false;a.skip=true},gold,19)
 }
}



function editor866(){
 if(duel879&&duel879.edit938)return view938();
 if(trial911)return show911();
 if(isle925)return edit925();
 if(book902)return view902();
 if(locker886)return view886();
 if(!online&&book874)return rivals874();
 ocean();if(!online&&enemy874>=0)header874();else titleBar(rival869?'재배치   /   '+Tide.jobs[rival869.role][0]:'함대 배치',function(){if(online&&meReady)leave();else{edit866=false;rival869=null}});
 
 cabin811(35,79,235,348);
 if(haul884&&haul884.moved){seaChart884();return}
 if(online&&meReady)text('추천 진형',152,111,21,milk);else if(sel866>=0){btn(54,89,103,43,'내 진형',open886,aqua,17);btn(162,89,89,43,'추천',function(){sel866=-1;trim891=null},milk,17)}else{btn(51,89,103,43,'내 진형',open886,aqua,17);btn(160,89,96,43,'전술',open902,'#ffc44f',18)}
 if(sel866>=0&&allowed884())helm891();else ['선장 호위','선제 압박','후방 기습'].forEach(function(n,i){
  btn(54,140+i*65,197,51,n,function(){if(online&&meReady)return;last884=plan866.slice();plan866=presets866[i].slice();sel866=-1},String(plan866)===String(presets866[i])?gold:milk,20)
 });
 if(rival869)btn(54,336,197,45,'직전 배치 복원',function(){last884=plan866.slice();plan866=rival869.plan.slice();sel866=-1},aqua,17);else if(!online&&enemy874>=0)btn(54,336,197,45,'진형 돌파 · 공유',function(){open879(encode879(enemy874,kit,terrain,plan866),'pick')},'#ffc44f',17);else text('전투는 자동 진행',152,369,18,aqua);
 seaChart884();
 if(!online&&enemy874>=0){
  btn(54,428,197,42,'한 명의 승부',open925,'#ffc44f',17);
  var compare=context915()&&!same886(rival869.plan,plan866);
  if(rear972(sel866)&&cover972===sel866)btn(650,365,103,64,'집중 사격',focus972,aqua,18);else btn(650,365,103,64,compare?'결과 비교':'모의전',compare?compare915:open885,milk,18)
 }
 btn(!online&&enemy874>=0?760:651,365,!online&&enemy874>=0?152:261,64,online&&meReady?'상대 대기 중':'배치 확정   ›',ready866,gold,19)
}

var chart971=false;
function routes971(){
 ocean();titleBar('통곡의 탑   /   1층     ·     선장의 첫 공격',function(){chart971=false});
 function card(i){
  var x=33+i*302,k=kit+'-'+i,old=best815[k],lit=best815['wake'+k],safe='#79f6cf',danger='#ff725d';
  cabin811(x,75,290,330);
  text(routeNames815[i],x+145,112,25,milk);
  at(x+145,182,1,0,function(){
   oval(0,0,103,45,'#0d2636','#477580',2);
   if(i===1){
    poly([-78,-15,51,-15,51,-27,84,0,51,27,51,15,-78,15],'#973e36',danger,3);
    for(var n=-1;n<2;n++)box(9,n*14-6,26,12,n?'#bc7336':'#facc62');
    box(7,-16,30,4,ink);box(7,12,30,4,ink);
   }else{
    oval(0,0,i?81:46,i?39:29,'#973e36',danger,3);
    if(i)oval(0,0,42,23,'#184746',safe,2)
   }
   var a=i===1?-62:0;
   oval(a,0,14,14,danger,ink,3);oval(a-5,0,3,4,ink);oval(a+5,0,3,4,ink);
   if(i!==1)at(i?65:21,0,1,i?Math.PI:0,function(){poly([0,-3,24,-3,24,-10,38,0,24,10,24,3,0,3],safe,ink,1)});
   oval([76,71,25][i],i===1?31:0,9,9,safe,ink,3)
  });
  text(['닻이 떨어지면 바깥으로 회피','돌진 경로에 폭약통 놓기','물결이 퍼지면 안쪽으로'][i],x+145,251,19,safe);
  for(var j=0;j<3;j++)star(x+57+j*24,295,10,j<(best815['stars'+k]||0)?gold:'#526e77');
  text(old?seconds936(old):'미점령',x+211,295,19,old?gold:milk);
  btn(x+27,327,236,53,(lit?'항적 획득  ·  ':'')+(old?'재도전':'출항'),function(){route815=i;elite818=black850=false;raidStart()},i===route815?gold:milk,19)
 }
 for(var i=0;i<3;i++)card(i);
 text(marks839(kit)===3?'전용 회피 항적 획득':'궁극기를 맞히고 세 항로에서 승리하면 전용 회피 항적 획득    '+marks839(kit)+' / 3',480,440,19,aqua)
}
function pick(){if(chart971)return routes971();
 if(edit866&&!voyage&&side)return editor866();
 if(voyage&&!side)loadCaptains823();
 if(voyage&&side){loadGiants819();if(book819){guide819();return}}
 ocean();titleBar((side?'전략가':'영웅')+'  /  직업 선택',function(){if(online)leave();else go(hunt?'hunt':voyage?'chart':'roles')});

 var a=Tide.jobs[side*4+kit],accent=[aqua,gold,'#a0dcff','#ff9574'][kit],key=kit+side*4;
 cabin811(35,73,342,370);
 g.save();g.beginPath();g.rect(49,86,314,292);g.clip();
 var glow=g.createRadialGradient&&g.createRadialGradient(203,215,8,203,215,162);
 if(glow){glow.addColorStop(0,accent);glow.addColorStop(1,'#14334a');box(42,80,328,302,glow)}
 for(var v=0;v<16;v++)at(205,215,1,v*Math.PI/8,function(){poly([0,0,230,5,230,25],'#ffffff0d')});
 port811(204,216,122,true);oval(204,216,115,115,wash(0,101,0,230,'#a6c9cc','#115b6b'));
 pirate(204,231,1.9,side,false,0,0,key);g.restore();
 
 rim(48,321,315,60,'#071a2a',null);text(a[0],204,340,28,milk);
 text('체력 '+Math.round(a[4]*(side?(voyage?8:5):2.3)*(side&&voyage?(floorNo===100?1.2:.81):1))+'     /     사거리 '+a[5],204,368,16,accent);
 if(voyage&&floorNo%10===0&&floorNo<=100){var medal865=rank865(floorNo/10-1);tag(62,265,280,38,ink);text(medal865.list[key]?'격파 기록  '+time830(medal865.list[key]):'첫 격파 도전  ·  '+names865[floorNo/10-1],202,284,18,gold)}
 if(voyage&&!side&&floorNo===1){if(!elite818&&medals822['job'+kit]){compass822(85,164,23,true);tag(51,194,72,24,ink);text((medals822['job'+kit]/30).toFixed(1)+'초',87,206,15,gold)}btn(55,383,297,51,routeNames815[route815]+'   ·   항로 변경  ›',function(){if(elite818)route815=(route815+1)%3;else chart971=true},milk,19)}else if(voyage&&side)btn(55,383,297,51,'거인 합체 도감    ›',function(){book819=true;go('pick')},gold,19);else if(voyage)text(learning810()?(side?'병종 선택 후 오른쪽에 배치':'왕관을 쓴 선장을 쓰러뜨리세요'):side?'정예 두 명을 모아 거인으로 합체':'3타 뒤  ·  청록은 방어, 금빛은 강타',204,409,18,gold);
 if(!side){
  btn(224,85,139,42,manual88?'직접 공격  ↻':'자동 공격  ↻',function(){if(meReady)return;manual88=!manual88;savePort('ew.manual88',manual88)},manual88?gold:aqua,17)
 }
 else if(online&&!host)text('상대가 전장을 선택합니다',204,409,16,milk);
 for(var i=0;i<4;i++)(function(j){
 var x=397+264*(j%2),y=80+85*Math.floor(j/2),k=4*side+j,on=kit===j;
 cabin811(x,y,250,73,on);if(on)rim(x+2,y+2,246,69,null,gold,3);
 if(on){box(x+6,y+13,4,47,accent);star(x+229,y+16,8,accent)}
 pirate(x+49,y+40,.55,side,false,0,0,k);
 text(Tide.jobs[k][0],x+90,y+25,20,on?accent:milk,'left');if(voyage&&floorNo%10===0&&floorNo<=100&&rank865(floorNo/10-1).list[k])star(x+225,y+49,10,gold);
 text(['회피 반격','관통 사격','범위 제어','연속 강타','기동전','피해 감소','아군 회복','연쇄 포격'][k],x+90,y+51,16,'#bad2de','left');
 zone(x,y,252,72,function(){if(!meReady){kit=j;if(black850&&!sealCount818(kit))black850=false}})
 })(i);

 if(voyage&&!side&&floorNo===1&&!elite818){
  if(!details870){
   text('회피 → 반격',411,280,21,gold,'left');
   text(['회피 즉시 충전','필살기 충전','적 이동 둔화','체력 회복'][kit],411,319,19,milk,'left');
   btn(574,270,152,56,'반격 연습',lesson873,gold,18);
   btn(738,270,169,56,'직업 기록',function(){details870=true},milk,18)
  }else{
  btn(55,85,145,42,'요약 보기',function(){details870=false},milk,16);
  tag(397,257,516,92,ink);
  text('반격  '+names826[kit]+'    /    필살기  '+titles839[kit],417,276,18,colors839[kit],'left');
  text(kit===1?'가까운 선장은 관통 사격으로 밀어내세요':tips839[kit],417,300,16,milk,'left');
  var have839=marks839(kit),owned839=best815['wake'+kit+'-'+route815];
  tag(53,262,308,48,ink);
  text(wakes839[kit]+' 항적  '+have839+'/3'+(owned839?'   ·   이 항로 완료':''),207,276,17,colors839[kit]);
  text(have839===3?'회피할 때 전용 항적 표시':'세 항로에서 필살기 적중 후 승리',207,297,15,milk);
  text(opener826[route815]+' → 반격 후 승리',417,331,16,milk,'left');
  for(var j=0;j<3;j++){badge826(799+40*j,278,13,!!best815['first'+kit+'-'+j]);if(j===route815)box(788+40*j,302,22,2,gold)}
  text('항로 훈장  '+marks826(kit)+'/3',839,325,15,aqua);
  if(marks826(kit)===3)badge826(304,176,29,true)
  }
 }else if(!(voyage&&!side&&floorNo===1&&elite818)){tag(397,257,516,92,ink);text(a[1],422,284,20,gold,'left');text(voyage&&!side&&floorNo>=5&&floorNo%10&&kit===3?'근접 기본 공격 3타마다 체력 15 회복  ·  강타 후 다시 눌러 마무리':voyage&&!side&&floorNo>=5&&floorNo%10&&kit===1?'거리 170 이상에서 기본 공격을 맞히면 추가 피해를 줍니다':voyage&&!side&&kit===0?'반격 중 기본 공격이 적중하면 회피가 충전됩니다':voyage&&!side&&kit===2?'폭풍 속 두 번 명중 시 쇄빙 피해와 재사용 시간 단축':voyage&&!side&&kit===3?'근접 타격으로 회복합니다. 돌진 후 다시 눌러 마무리하세요':voyage&&!side&&kit===1?'사거리 끝에서 맞히면 추가 피해를 줍니다':a[2],422,320,16,milk,'left');text(!side&&!voyage?'금색 회피 → 반격  ·  '+['회피 충전','필살기 충전','둔화','체력 회복'][kit]:a[3],889,285,15,aqua,'right')}
 if(voyage&&!side&&floorNo===1){var score=best815[kit+'-'+route815];if(!elite818&&!score){}else if(active850()){var times850=records850[kit+'-'+route815];text(times850?'최고 '+(times850.time/30).toFixed(1)+'초':'검은 깃발 도전',786,26,17,gold)}else if(elite818)text('현상 수배   ·   '+sealCount818(kit)+' / 3',786,26,19,gold);else if(score)text('최고 '+(score/30).toFixed(1)+'초   ★ '+best815['stars'+kit+'-'+route815]+'/3',787,26,18,gold)}
 if(!voyage&&(!online||host))btn(55,392,293,43,['해변 · 기본','화산 · 중앙 폭발','설원 · 중앙 회복'][terrain]+'  ↻',function(){if(!meReady)terrain=(terrain+1)%3},milk,17);
 var island818=voyage&&!side&&floorNo===1;
 if(island818){btn(397,368,160,66,active850()?'검은 깃발  ↻':elite818?'수배전  ↻':'일반전  ↻',function(){if(elite818&&!active850()&&sealCount818(kit)){black850=true}else{elite818=!elite818;black850=false}},elite818?gold:milk,20);if(active850())blackPick850();else if(elite818)sealPick818();else if(sealCount818(kit)===3)flag818(97,177,kit,1.3)}
 btn(island818?569:397,368,island818?343:515,66,online&&meReady?'상대 선택 대기 중…':!voyage&&side?'함대 배치    ›':'전투 시작     ›',function(){
 if(voyage)raidStart();else if(side){edit866=true;sel866=-1;if(!online)enemy874=Math.floor(Math.random()*4);draw()}else ready866()
 },aqua,24)
}

function lobbyView(){
 if(panel852&&screenId==='lobby')return view852();
 ocean();titleBar('실시간 대전  /  1 대 1',function(){if(screenId==='enter'){viewing=false;go('lobby')}else leave()});
 if(screenId==='lobby')return room913();
 tag(133,92,695,323,ink);
 if(screenId==='waiting'){text(phase,480,147,23);text(code||'···',480,228,62,gold);text('서로 다른 두 기기에서 접속하세요',480,296,17);btn(356,339,248,48,'대기 취소',function(){leave()},milk)}
 else if(screenId==='enter'){text(viewing?'관전 코드를 입력하세요':'친구의 방 코드를 입력하세요',480,158,25);btn(360,320,240,53,'입장하기',function(){if(/^[a-z0-9]{3,8}$/i.test(field.value.trim()))lobby('join');else field.focus()})}
}
function finish(){if(duel879)return end879();if(trial878)return outcome878();if(report869&&s.review869)return reportView869();if(panel852&&online)return view852();if(s.trip){recap();return}
 ocean();var win=s.over===side+1;
 tag(99,43,762,387,ink);
 port811(271,228,131,win);oval(271,228,124,124,win?gold:'#87a6a2');pirate(274,238,2.15,side,false,0,win,kit+side*4);
 text(win?'승리!':'패배',594,116,61,win?gold:milk);text(killer854(s),594,171,22);
 text('준 피해  '+s.damage[side]+'     받은 피해  '+s.damage[1-side]+'     '+Math.ceil((s.t-(s.fleet866?90:0))/TICKS_PER_SECOND)+'초',594,224,18,aqua);
 text(s.fleet866?'함대 생존   '+s.teams.slice(0,4).concat(s.chief).filter(function(u){return u.hp>0}).length+' / 5':'영웅 Lv.'+(1+s.path.length)+'    /    출전·진화 '+s.calls+'회',594,202,15,gold);if(!online&&side&&s.fleet866&&win&&changed874){
 text((count874()===4?'제독 달성':'최고 진형')+'   ·   선장 체력 '+Math.ceil(s.chief.hp*100/s.chief.max)+'%     '+count874()+' / 4',594,259,18,gold)
 }else if(!online&&side&&rival869&&s.fleet866){
 text('승자 체력    직전  '+rival869.score+'   →   이번  '+score869(s),594,259,16,aqua)
 }else text(online?('시리즈   '+season[0]+' : '+season[1]+'     /    기기 점수 '+rating):'이 기기 누적     '+record[0]+'승   '+record[1]+'패',594,259,15,milk);if(online&&again){
  text('두 사람 모두 수락하면 출항합니다',264,379,16,milk)
 }else if(s.review869&&s.fleet866){
  btn(123,356,141,46,'전투 기록',function(){report869=true},gold,18);
  btn(273,356,129,46,'다시 보기',watch,milk,17)
 }else btn(180,356,184,46,'마지막 장면',watch,milk,17);
 if(online&&again)text(label946(),594,314,21,gold);else if(!online||wire)btn(422,289,350,53,online?label946():side&&s.fleet866?'재배치  ·  결과 예측':'다시 도전',function(){if(online){request946()}else if(s.fleet866&&side){retry869()}else start(s.role,s.cap,s.map,false,null,s.fleet866)});
 else text('상대가 떠났습니다',594,314,18);
 btn(423,358,166,43,'처음으로',function(){leave()},milk,17);
 if(online&&last852)btn(600,358,173,43,'대전 진단',open852,milk,17);
 if(!online&&side&&s.fleet866)btn(644,55,196,44,'진형 돌파 · 공유',function(){kit=s.cap;terrain=s.map;enemy874=s.role;plan866=s.fleet866.slice();open879(encode879(s.role,s.cap,s.map,s.fleet866),'pick')},'#ffc44f',17);
 if(!online&&side&&s.fleet866)btn(117,55,220,44,'상대 선택   '+count874()+' / 4',next874,aqua,18);
 if(!online)btn(600,358,173,43,'역할 바꾸기',function(){side=1-side;kit=0;go('pick')},aqua,17)
}




var voyage=false,floorNo=1,logbook=[0,0],season=[0,0],rating=1000,seasonKey='sea.'+new Date().toISOString().slice(0,7),saved=true;
function readPort(key,def){try{return (function(v){return v===null?def:v})(JSON.parse(localStorage.getItem(key)))}catch(e){return def}}
function savePort(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch(e){saved=false}}
logbook=readPort('ew.towers',logbook);rating=readPort(seasonKey,1000);
var haptics=readPort('ew.vibe',true),calm=readPort('ew.calm',!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)),lastDraw=0,historyFrames=[],replayAt=0;
var prizes858=readPort("ew.intercepts858",{});
if(!prizes858||typeof prizes858!=="object"||Array.isArray(prizes858))prizes858={};
function medals858(f){return (prizes858[f]|0)&3}
function mark858(b,win){
 var a=b.trip,v=a.salvo857;
 if(!win||b.over!==2||!a.scout858||!v||!v.match||!v.fit||!(v.n>0))return;
 var bit=a.flank857?2:1,had=medals858(a.f);
 if(had&bit)return;
 prizes858[a.f]=had|bit;savePort("ew.intercepts858",prizes858);a.medal858=bit
}
// Boss crests belong to the profile. Store only best ticks per boss and job.
var names865=['집게의 인장','가시꽃','유령의 눈','심해의 소용돌이','검은 별','폭풍의 날개','빙하의 결정','화산의 송곳니','해적왕의 왕관','황금알'];
var hues865=['#ff8967','#9bdf87','#c4aeff','#83cffc','#eca8d7','#6af4de','#b7eeff','#ff9553','#ff6381','#ffda58'];
var page865=0,back865='chart',book865=clean865(readPort('ew.crests865',null));
function clean865(raw){
 var data={wear:-1,rows:[]};
 for(var i=0;i<10;i++){
  var row=raw&&Array.isArray(raw.rows)&&raw.rows[i],out=[];
  for(var k=0;k<8;k++){var t=Array.isArray(row)&&row[k];out.push(t===(t|0)&&t>0&&t<=2700?t:0)}
  data.rows.push(out)
 }
 if(raw&&raw.wear===(raw.wear|0)&&raw.wear>=0&&raw.wear<10&&data.rows[raw.wear].some(Boolean))data.wear=raw.wear;
 return data
}
function sync865(){
 var latest=clean865(readPort('ew.crests865',book865));
 for(var i=0;i<10;i++)for(var k=0;k<8;k++){
  var t=latest.rows[i][k],old=book865.rows[i][k];
  if(t&&(!old||old>t))book865.rows[i][k]=t
 }
 book865.wear=latest.wear
}
function rank865(i){
 var a=book865.rows[i],n=a.filter(Boolean).length;
 return {list:a,n:n,rank:n===8?3:n>=4?2:n?1:0}
}
function total865(){return book865.rows.filter(function(row){return row.some(Boolean)}).length}
function award865(b){
 var a=b.trip;
 if(!a||b.over!==a.k+1||a.f<10||a.f>100||a.f%10||b.t<=0||b.t>2700||a.crest865||online)return;
 sync865();
 var i=a.f/10-1,k=a.k?4+b.cap:b.role,prev=rank865(i),old=prev.list[k];
 if(!old||old>b.t)prev.list[k]=b.t;
 var rec=rank865(i);
 a.crest865={i:i,n:rec.n,rank:rec.rank,up:prev.rank>0&&prev.rank<rec.rank,fresh:!old,best:old>b.t};
 if(!old||old>b.t)savePort('ew.crests865',book865)
}
function open865(source,i){sync865();back865=source;page865=i;go('crest865')}
function crest865(x,y,scale,i,rank){
 at(x,y,scale,0,function(){
  var tone=rank?hues865[i]:'#7b96a5',metal=rank===3?'#ffda70':rank===2?'#c3ebf8':rank?'#ce8952':'#476375';
  if(rank>1)for(var d=-1;d<=1;d+=2){
   g.save();g.scale(d,1);
   poly([17,8,46,-14,43,2,34,5,40,7,31,17,17,21],metal,ink,3);g.restore()
  }
  if(rank===3)poly([-18,-24,-23,-44,-9,-37,0,-51,9,-37,23,-44,18,-24],metal,ink,3);
  poly([-24,16,-28,44,-12,37,-4,45,0,24,4,45,12,37,28,44,24,16],tone,ink,3);
  oval(0,0,32,32,metal,ink,3);oval(0,0,26,26,'#0b3245',ink,2);oval(0,0,23,23,null,tone,1.6);
  if(i===0){
   for(var h=-1;h<=1;h+=2)at(10*h,-6,.83,h*.35,function(){path('M-8 -10L0 -2L7 -12Q15 2 1 9L3 17L-3 17L-2 9Q-14 5 -8 -10Z',tone,ink,1.6)});
   oval(0,8,10,7,tone,ink,2);oval(-4,5,2,2,milk);oval(4,5,2,2,milk)
  }else if(i===1||i===6){
   for(var j=0;j<6;j++)at(0,0,1,j*Math.PI/3,function(){if(i===1)oval(0,-11,5,9,tone,ink,1);else poly([0,-4,-4,-13,0,-21,4,-13],tone,ink,1)});
   oval(0,0,6,6,milk,ink,1.5)
  }else if(i===2){path('M-21 0 Q0 -25 21 0 Q0 25 -21 0Z',tone);oval(0,0,7,10,ink);oval(-2,-4,2,3,milk)}
  else if(i===3){for(var k=0;k<4;k++)at(0,0,1,k*Math.PI/2,function(){path('M0 -4 Q21 -12 4 -20 Q26 -16 12 -3 L4 0Z',tone)})}
  else if(i===4){star(0,0,21,tone);star(0,0,11,ink)}
  else if(i===5){poly([2,-19,-15,3,-4,3,-8,20,16,-6,5,-6,12,-19],tone)}
  else if(i===7){path('M-16 4 Q-12 18 0 19 Q25 13 8 -10 L6 0 Q4 -15 -5 -20 Q-2 -5 -11 -1 L-12 -9Z',tone);oval(0,10,6,7,milk)}
  else if(i===8){poly([-19,-11,-8,-3,0,-16,8,-3,19,-11,13,12,-13,12],tone);star(0,3,6,milk)}
  else{oval(0,0,13,19,tone,ink,2);oval(-5,-8,4,6,milk);star(3,5,7,'#ba7533')}
 })
}
function ring865(u,b){
 var c=hues865[b.crest865],rank=b.grade865;
 oval(u.x,u.y+18,31,9,null,c,2.5);
 for(var k=0;k<rank;k++)star(u.x+(k-(rank-1)*.5)*10,u.y+29,4.4,rank===3?gold:c);
 if(b.t<54&&!b.over)crest865(u.x-50,u.y-13,.42,b.crest865,rank)
}
function album865(){
 var i=page865,rec=rank865(i),owned=!!rec.rank,f=(i+1)*10,equipped=book865.wear===i;
 ocean();titleBar('보스 문장    /    '+total865()+'개 수집',function(){go(back865)});
 for(var j=0;j<10;j++)(function(n){
  var x=85+88*n,r=rank865(n),on=n===i;
  if(on)rim(x-39,66,78,93,'#124c5c',gold,2);
  crest865(x,103,.76,n,r.rank);
  text((n+1)*10+'층',x,144,16,on?gold:r.n?milk:'#9bbfcc');
  if(book865.wear===n)star(x+29,79,8,gold);
  zone(x-42,65,84,95,function(){page865=n})
 })(j);
 cabin811(37,174,300,280);cabin811(349,174,572,280);
 text(Sea.names[i],187,201,21,milk);
 crest865(187,280,1.29,i,rec.rank);
 text(names865[i],187,361,23,owned?hues865[i]:milk);
 if(owned)btn(68,388,237,47,equipped?'착용 해제':'두 탑에서 착용',function(){sync865();book865.wear=equipped?-1:i;savePort('ew.crests865',book865)},equipped?milk:gold,18);
 else text('한 직업으로 승리하면 획득',187,410,17,aqua);
 text('직업별 최단 기록    '+rec.n+' / 8',378,203,21,milk,'left');
 text(['미획득','동 문장','은 문장','금 문장'][rec.rank],887,203,18,gold,'right');
 for(var n=0;n<8;n++)(function(k){
  var x=372+k%4*131,y=k<4?226:288,t=rec.list[k],open=i===0||logbook[k<4?0:1]>=f-1;
  rim(x,y,124,56,t?'#195b65':'#0a273a',t?gold:open?'#649baa':'#355366',1.5);
  text(Tide.jobs[k][0],x+62,y+17,16,t?gold:milk);
  text(t?time830(t):open?'도전  ›':'미개방',x+62,y+39,15,open?aqua:'#98b5c3');
  if(open)zone(x,y,124,56,function(){
   side=k<4?0:1;kit=k%4;floorNo=f;voyage=true;hunt=i===0&&(back865==='hunt'||back865==='result'&&hunt||logbook[side]<9);elite818=black850=book819=false;go('pick')
  })
 })(n);
 text(rec.n===8?'여덟 직업 제패  ·  왕관 완성':rec.n<4?'네 직업으로 격파하면 은빛 날개 획득':'여덟 직업으로 격파하면 황금 왕관 획득',635,372,18,gold);
 text(!saved?'기기 저장 실패':i===0?'직업을 눌러 도전  ·  미리 도전도 기록됩니다':'각 탑에서 '+f+'층을 열고 직업을 눌러 도전하세요',635,410,16,milk)
}

function chart(){
 ocean();titleBar(side?'수성의 탑  /  요새를 지켜라':'통곡의 탑  /  섬을 탈환하라',function(){leave()});
 var b=Math.floor(((floorNo-1)%100)/10),hi=logbook[side]+1;
 var points=[[86,297],[183,215],[94,122],[239,109],[319,195],[270,304],[409,298],[510,224],[396,111],[528,110]];
 g.setLineDash([6,7]);poly(points.flat(),null,'#ffdd91',3);g.setLineDash([]);
 points.forEach(function(p,i){
 var open=i*10<hi;
 {
 if(i===b)oval(p[0],p[1]+12,48,23,'#ffd45977',gold,3);
 g.save();g.globalAlpha=open?1:.7;chartPiece88(i,p[0],p[1]-7,i===b?97:84);g.restore()
 }
 tag(p[0]-38,p[1]+23,76,22,ink);
 text((i*10+1)+'–'+(i*10+10),p[0],p[1]+34,15,i===b?gold:milk);
 if(open){zone(p[0]-45,p[1]-45,90,90,function(){floorNo=Math.min(hi,i*10+10)})}
 });
 cabin811(591,78,347,314);anchor811(627,113,.7,brass811);anchor811(897,113,.7,brass811);
 text(floorNo>100?'무한 심연   +'+(floorNo-100):Sea.islands[b],763,116,29,gold);
 text(floorNo+'층    '+(floorNo%10?Sea.rule[(floorNo-1)%10]:Sea.names[b]),763,158,21);
 if(side&&floorNo>=4&&floorNo<=35&&floorNo%10&&floorNo%10!==8){
 var medals=medals858(floorNo);
 if(floorNo>=11)text(floorNo<=15?"돌파당하면 깃발을 눌러 선장을 보호하세요":"깃발을 빼앗기면 패배 · 눌러서 탈환",763,196,16,aqua);else text(medals===1?"전열에 병력을 모아 우회를 유도하세요":medals===2?"후열에 병력을 모아 정면전을 유도하세요":"적은 방어가 약한 쪽으로 상륙합니다",763,196,16,aqua);
 text("정면은 방패수·돌격수   /   우회는 활잡이·의무관",763,223,16,milk);
 text(medals===3?"두 경로 완벽 차단!":"완벽 차단 후 승리하면 별 획득",763,251,16,gold);
 star(669,280,10,medals&1?gold:"#51636a");text("전열",707,280,17,milk);
 star(792,280,10,medals&2?aqua:"#51636a");text("후열",830,280,17,milk)
}else if(!side&&ordinary830(floorNo)){
 var rec=entry830(floorNo);
 text('6초 안에 상자 하나를 열거나 직진하세요',763,199,16,milk);
 coin830(646,232,1,.7);coin830(780,232,2,.7);
 text(rec[1]?'돌격  '+time830(rec[1]):'필살기 충전',707,232,16,'#ffcb57');
 text(rec[2]?'수호  '+time830(rec[2]):'보호막 160',848,232,16,aqua);
 text(rec[0]?'최단  '+time830(rec[0])+'   ·   '+Tide.jobs[rec[3]][0]:'목표   ·   왕관을 쓴 선장 처치',763,271,17,gold)
 }else{
 if(!side&&floorNo===1){
  pirate(678,208,.69,1,true,0,0,5);pirate(843,208,.78,1,true,0,0,4);
  text('→',761,205,32,gold);text('방패수',678,257,19,milk);text('선장 격파',843,257,19,gold)
 }else{
 text(floorNo===10?(side?'닻을 눌러 집게를 묶어라.':'집게가 닫히기 전에 붉은 띠를 벗어나라.'):side?(floorNo<=35&&floorNo%10&&floorNo%10!==8?'두 번째 상륙 때 선원 한 명을 보내세요.':'침공 함대가 접근한다. 방어탑을 세워라.'):floorNo===1?'방패수를 잡으면 선장의 보호가 풀립니다.':Sea.story[b].split('. ')[0],763,204,16,aqua);
 text(floorNo===10?'껍질이 깨지면 받는 피해가 두 배가 된다.':side?(floorNo<=35&&floorNo%10&&floorNo%10!==8?'근접은 전열, 원거리는 후열에서 반격합니다.':'선장 곁의 방패수가 피해를 줄인다.'):floorNo===1?'폭약통으로 돌진을 막거나 반격하세요.':Sea.story[b].split('. ')[1]||'섬의 주인을 쓰러뜨려라.',763,231,16);
 text(side&&floorNo<=35&&floorNo%10&&floorNo%10!==8?([1,2].indexOf((floorNo+Math.floor(floorNo/10))%4)>=0?'후열 추천  ·  활잡이 또는 의무관':'전열 추천  ·  방패수 또는 돌격수'):!side&&floorNo===1?'금색에 회피하면 반격 피해 2.5배':!side&&floorNo%10&&floorNo>=5?'닻이 떨어질 때 적만 원 안에 남겨 두세요':!side&&floorNo%10?'금색에 회피 → 반격으로 포탄 돌려주기':'보스  '+Sea.names[b]+'    ·    공격 +'+Math.round(b*(side?4.8:3.2))+'%',763,270,16,gold);
 }
 }
 btn(617,308,288,57,'직업 선택    ›',function(){go('pick')},aqua);
 for(var j=0;j<10;j++)(function(k){
 var n=10*b+k+1;
 btn(23+65*k,407,61,50,''+n,function(){if(n<=hi)floorNo=n},n===floorNo?gold:n<=hi?milk:'#407a86',18)
 if(side&&medals858(n)){if(medals858(n)&1)star(45+65*k,400,8,gold);if(medals858(n)&2)star(62+65*k,400,8,aqua)}
 if(!side&&ordinary830(n)){
 var q=entry830(n);
 if(q[1])star(47+65*k,466,7,'#ffc449');
 if(q[2])star(61+65*k,466,7,aqua)
 }
 })(j);
 btn(696,407,239,50,hi>100?'심연  +'+(hi-101+1):'이어서   '+hi+'층',function(){floorNo=hi},gold);
 text(saved?'점령  '+logbook[side]+'층    /    100층 돌파 후 심연 개방':'저장 공간 부족 · 기기 저장 실패',188,379,16,milk);btn(381,353,192,45,'보스 문장   '+total865()+' / 10',function(){open865('chart',b)},gold,18)
}
// Local time trial. The previous best is immutable for the whole attempt.
var race936=null;
function normal936(b){
 return !online&&!side&&b&&b.duel&&b.trip&&b.trip.f===1&&!b.duel.elite&&!b.run822&&!b.drill834&&!b.practice910
}
function read936(k,t){
 if(!t)return null;var a=best815['pace'+k];
 if(!Array.isArray(a)||a.length<5||a.length>2405||a.length%2!==1||a[0]!==t||a[a.length-2]!==t||a[a.length-1]!==0)return null;
 for(var i=1;i<a.length;i+=2){
  if(i===1&&a[i]!==0||!Number.isInteger(a[i])||a[i]<0||a[i]>t||!Number.isInteger(a[i+1])||a[i+1]<0||a[i+1]>2000||i>1&&a[i]<=a[i-2])return null
 }
 return a
}
function begin936(b){
 race936=null;if(!normal936(b))return;
 var key=b.role+'-'+b.duel.route,old=best815[key];
 if(!Number.isInteger(old)||old<1||old>1800)old=0;
 race936={owner:b,key:key,old:old,prior:old?read936(key,old):null,track:[0],at:1};
 trace936(b)
}
function trace936(b){
 var v=race936;if(!v||v.owner!==b||v.done||!normal936(b))return;
 var a=v.track,n=b.shield814&&b.teams[0].hp?1000+Math.ceil(1000*b.teams[0].hp/b.teams[0].max):Math.ceil(1000*b.chief.hp/b.chief.max);
 if(a.length>1&&a[a.length-2]===b.t)a.splice(-2);
 if(a.length===1||a[a.length-1]!==n)a.push(b.t,n)
}
function finish936(b){
 var v=race936;if(!v||v.owner!==b||v.done||!normal936(b))return;
 trace936(b);v.done=true;v.track[0]=b.t;
 if((!v.old||b.t<v.old||b.t===v.old&&!v.prior)&&v.track.length<=2405&&v.track[v.track.length-1]===0)best815['pace'+v.key]=v.track.slice()
}
function seconds936(t){return (t/30).toFixed(2)+'초'}
function split936(a,n){
 if(a)for(var i=1;i<a.length;i+=2)if(a[i+1]<=n)return a[i];
 return null
}
function pace936(b,guard){
 var v=race936;
 if(!v||v.owner!==b||!v.prior||v.done||screenId!=='play'||b.over||!normal936(b))return;
 var a=v.prior;
 while(v.at+2<a.length&&a[v.at+2]<=b.t)v.at+=2;
 while(v.at>1&&a[v.at]>b.t)v.at-=2;
 var amount=a[v.at+1]-(guard?1000:0);
 var x=556+256*Math.max(0,Math.min(1000,amount))/1000;
 poly([x,31,x,42],null,ink,6);poly([x,31,x,42],null,'#ffce55',3);
 poly([x-6,45,x,38,x+6,45],'#ffce55',ink,1.5);
 text('최고 '+seconds936(v.old),690,16,16,'#ffce55')
}
function loot975(d){
 var z=d.cross855,l=d.loot909,n=z&&z.saved975||l&&l.saved||0;
 var first=n?'첫 방어 '+n:z&&z.carry975?'방패 보존':l&&l.at?'방패 장착':'';
 var second=!z||!z.pick?'':z.pick===1?(z.hit?'승선검 +'+z.dealt:'승선검 미사용'):z.saved?'선체 방패 흡수 '+z.saved:'선체 방패 미사용';
 return first&&second?first+'  ·  '+second:first||second||'획득 없음'
}
function podium936(){if(chart971)return routes971();
 var v=race936,d=s.duel,amber='#ffce55',teal='#69f0ce';
 ocean();cabin811(70,22,820,433);
 text('통곡의 탑   /   1층     ·     '+routeNames815[d.route],480,58,20,aqua);
 port811(243,158,73,true);
 pirate(243,153,1.32,false,false,0,0,s.role);
 if(d.first826)badge826(308,118,21,true);
 for(var j=0;j<3;j++)star(209+j*34,245,13,j<d.badges?amber:'#567375');
 text(!saved?'기록 저장 실패':!v.old?'첫 점령':s.t<v.old?'최고 기록 경신':s.t===v.old?'최고 기록과 동률':'점령 성공',574,104,31,amber);
 var log=v.loot===true;
 var title=v.old?'이전 최고':'구간 시간',cuts=[1000,500,0],names=['방패수 격파','선장 체력 절반','선장 격파'];
 if(log){
  var z=d.cross855;
  var lines=[['무피해',s.damage[1]?'받은 피해 '+s.damage[1]:'성공'],['폭약 활용',d.blocks||d.bombs?'성공':'미사용'],['반격',(d.returns||0)+'회   ·   '+(d.returnDamage||0)+' 피해'],['전리품',loot975(d)]];
  lines.forEach(function(q,j){var y=151+j*34;box(360,y-17,430,1,'#447280');text(q[0],370,y,18,aqua,'left');text(q[1],773,y,19,q[1]==='성공'?teal:milk,'right')})
 }else{
 text(v.old?'이번 기록':'누적 시간',567,145,16,aqua);text(title,718,145,16,aqua);
 var lastTick=0;
 for(var i=0;i<3;i++){
  var y=178+38*i,tick=split936(v.track,cuts[i]),prev=i===2?v.old:split936(v.prior,cuts[i]);
  box(360,y-19,434,1,'#447280');
  text(names[i],370,y,19,milk,'left');
  text(tick==null?'–':seconds936(tick),567,y,20,prev&&tick<prev?teal:milk);
  text(v.old?(prev?seconds936(prev):'–'):tick==null?'–':seconds936(tick-lastTick),718,y,18,v.old?gold:aqua);if(tick!=null)lastTick=tick
 }
  }
 var diff=s.t-v.old;
 var hint=!v.old?'재도전 시 금색 눈금은 최고 기록의 적 체력입니다':diff===0?'최고 기록과 같은 시간에 도착했습니다':seconds936(Math.abs(diff))+(diff<0?' 단축':' 더 걸렸습니다');
 if(v.old&&!v.prior&&s.t>v.old)hint='이전 구간 기록 없음   ·   '+hint;
 if(!saved)hint='이 기기에서 저장 공간을 확인하세요';
 var reward=d.newWake839?'항적 '+marks839(s.role)+'/3':d.new826?'항로 훈장 '+marks826(s.role)+'/3':'';
 if(d.newWake839&&marks839(s.role)===3)reward='전용 항적 획득';
 if(v.old&&reward&&saved)hint+='   ·   '+reward;
 text(hint,579,298,17,teal);
 if(!v.old&&reward&&saved)text(reward,750,103,15,teal);
 btn(151,275,196,43,'선장 추격전  ›',function(){s.offer822=true;go('result')},milk,18);
 btn(136,332,190,55,'항해도',function(){go('chart')},milk,20);
 btn(337,332,231,55,'내 기록에 도전',raidStart,amber,21);
 btn(579,332,246,55,'다음 층  ›',function(){floorNo=2;elite818=false;raidStart()},aqua,22);
 btn(140,396,163,38,'다른 항로',function(){chart971=true},milk,17);
 btn(312,396,163,38,'다시 보기',watch,milk,17);
 btn(484,396,163,38,log?'기록 비교':'전투 내역',function(){v.loot=!log;draw()},milk,17);
 btn(656,396,164,38,'수배전 도전',function(){elite818=true;go('pick')},milk,17)
}
function raidStart(){if(side||floorNo!==1)elite818=false;if(!elite818||!sealCount818(kit))black850=false;
 var enemy=(floorNo+Math.floor(floorNo/10))%4;
 start(side?enemy:kit,side?kit:enemy,Math.floor((floorNo-1)/10)%3)
}
function raidResult(win){
 if(s.run822){award822(s,win);return}
 var f=s.trip.f;
 if(s.duel&&s.duel.elite){if(s.duel.flag850)record850(s,win);else award818(s,win);return}
 if(win&&s.duel){finish936(s);var d=s.duel;d.badges=1+(s.damage[1]===0?1:0)+(d.blocks>0||d.bombs>0?1:0);var k=s.role+'-'+s.duel.route;if(d.total839>0){d.newWake839=!best815['wake'+k];best815['wake'+k]=true}if(d.first826){d.new826=!best815['first'+k];best815['first'+k]=true}best815['stars'+k]=Math.max(best815['stars'+k]||0,d.badges);var oldTime=best815[k];s.duel.record=!oldTime||s.t<oldTime;if(s.duel.record)best815[k]=s.t;savePort('ew.island815',best815)}
 if(win&&s.trip.crab){
 var c=s.trip.crab,old=trophies[side]||{};
 c.stars=1+(c.breaks>=2?1:0)+(c.misses===0&&c.breaks?1:0);
 trophies[side]={best:Math.min(s.t,old.best||Infinity),stars:Math.max(old.stars||0,c.stars)};savePort('ew.harbor83',trophies)
 }
 if(win)award865(s);
 if(hunt)return;
 if(side&&s.trip.scout858)mark858(s,win);
 if(win&&s.supply830)record830(s);
 if(win&&f>logbook[side]){logbook[side]=f;savePort('ew.towers',logbook)}
}
function recap(){
 if(s.offer822){offer822();return}
 if(s.run822){end822(s.over===1);return}
 var win=s.over===side+1,f=s.trip.f;
 if(win&&normal936(s)&&race936&&race936.owner===s&&race936.done){podium936();return}
 ocean();tag(116,51,725,s.trip.crest865?399:370,ink);
 if(!win&&review834&&review834.owner===s&&review834.worst){loss834(review834.selected||review834.worst);return}
 if(s.duel&&s.duel.flag850){blackResult850(win);return}
 if(s.supply830){result830(win,f);return}
 var accent=win?gold:'#ff9071';
 var link822=s.duel&&win&&!s.duel.elite;
 port811(249,link822?150:176,link822?68:83,win);
 pirate(249,link822?166:196,link822?1.09:1.26,side,false,0,0,kit+side*4);
 text(Tide.jobs[kit+side*4][0],249,link822?232:280,19,milk);
 banner811(437,75,256,43,(side?'수성의 탑':'통곡의 탑')+'   /   '+f+'층');
 if(s.duel&&s.duel.elite){if(sealCount818(s.role)===3)flag818(185,109,s.role,1);for(var j=0;j<3;j++)star(215+34*j,313,14,flags818[s.role+'-'+j]?gold:'#557787')}
 else if(s.duel){if(win&&s.duel.first826)badge826(310,154,24,true);for(var j=0;j<3;j++)star(215+34*j,link822?257:313,14,j<(s.duel.badges||0)?'#ffcb45':'#557787')}
 if(s.duel&&win&&!s.duel.elite)btn(151,275,196,43,'선장 추격전  ›',function(){s.offer822=true;go('result')},'#ffcd60',19);
 var elite=!!(s.duel&&s.duel.elite);text(elite?(win?'수배 완료':'수배 실패'):hunt?(win?'갑각왕 격파':'도전 실패'):win?(f===100?'태초의 봉인 해제':side?'방어 성공':'점령 성공'):'패배',565,150,42,accent);
 if(side&&s.trip.land&&s.t>=s.trip.land){
 var shot857=s.trip.salvo857,port859=s.trip.port859;
 if(port859)text(port859.saved?Tide.army[port859.guard][0]+'  ·  항구 탈환 성공':port859.lost?port859.training?'깃발 상실  ·  선장 −'+(port859.penalty||0):'항구 점령패':win?'점령 전 영웅 격파':'선장 방어 실패',565,198,19,port859.saved?aqua:gold);else text(shot857?Tide.army[shot857.id][0]+'  ·  '+(shot857.match?'상륙 반격':'교차 방어')+'   '+(shot857.n||0)+' 피해':s.trip.blocked?'일반 차단  ·  지휘 +3':(s.trip.glance858?'일부 차단   ·   선장 −':'침투 허용   ·   선장 −')+s.trip.loss857,565,198,19,shot857?aqua:gold)
 }else text(elite?(win?(s.duel.unlocked?'세 항로 제패  ·  직업 깃발 획득!':routeNames815[s.duel.route]+'   ·   깃발 조각 '+sealCount818(s.role)+'/3'):goals818[s.duel.route]+'   '+(2-s.duel.plates)+'/2'):s.duel?(win?'승리  ✓     '+(s.damage[1]===0?'무피해  ✓':'무피해  –')+'     '+(s.duel.blocks||s.duel.bombs?'폭약 활용  ✓':'폭약 활용  –'):s.reason==='시간 초과'?'시간 초과  ·  반격 기회를 노리세요':'선장의 공격을 피하고 반격하세요'):s.trip.crab?('집게 저지 '+s.trip.crab.breaks+'회    ·    '+(s.trip.k?'실패 '+s.trip.crab.misses:'반격 '+(s.trip.crab.returns856||0))+'회    ·    훈장 '+(s.trip.crab.stars||0)+'/3'):win?(f===100?'무한 심연이 열렸습니다':f%10?'다음 항로를 발견했습니다':Sea.names[s.trip.b]+' 격파'):side?'방패수를 선장 근처에 배치해 보세요':s.reason==='닻에 피격'?'닻에 피격  ·  적을 원 안에 두고 빠져나오세요':'위험 구역을 벗어나며 반격하세요',565,198,17);
 if(elite)text((s.t/30).toFixed(1)+'초    ·    받은 피해 '+s.damage[1]+'    ·    '+(saved?win?'기록 저장':'항로 재도전':'저장 실패'),565,237,17,aqua);else if(s.deck827&&s.deck827.drop)text((s.t/30).toFixed(1)+'초   ·   받은 피해 '+s.damage[1]+'   ·   포탄 반격 '+s.deck827.returns+'회'+(win?saved?'   ·   저장 완료':'   ·   저장 실패':''),565,237,16,aqua);else if((s.duel||s.deck827)&&!win)text((s.t/30).toFixed(1)+'초    ·    받은 피해 '+s.damage[1]+'    ·    선장 체력 '+s.chief.hp,565,237,17,aqua);else if(link822){
  var count839=marks839(s.role);
  var prize839=!saved?'저장 실패':count839===3?(s.duel.newWake839?'항적 획득!':'항적 보유'):s.duel.total839?'항적 '+count839+'/3':'필살기 적중 도전';
  var q855=s.duel.cross855;var trophy855=q855&&q855.pick?(q855.pick===1?'승선검 +'+(q855.dealt||0):'방패 흡수 '+q855.saved):'받은 피해 '+s.damage[1];text((s.t/30).toFixed(1)+'초  ·  '+trophy855+'  ·  '+prize839,565,237,17,colors839[s.role]);
 }else if(s.trip.crab&&!side)text((s.t/30).toFixed(1)+'초   ·   받은 피해 '+s.damage[1]+'   ·   '+(saved?(hunt?'탑 진행도 유지':'진행도 저장'):'저장 실패'),565,237,17,aqua);else text('전투 '+(s.t/TICKS_PER_SECOND).toFixed(1)+'초     ·     피해 '+s.damage[side]+(side?'     ·     출전 '+s.calls+'회':'     ·     선장 피해 '+(s.bossDamage||0))+'     ·     '+(saved?(hunt?'탑 진행도 유지':'이 기기에 진행도 저장'):'저장 실패'),565,237,15,aqua);
 if(side&&s.trip.land&&s.t>=s.trip.land)text(port859&&port859.saved?"탈환까지  "+((port859.end-port859.start)/30).toFixed(1)+"초   ·   선장 체력  "+Math.ceil(s.chief.hp*100/s.chief.max)+"%":port859&&port859.lost?"깃발을 눌러 선원을 보내고 0.5초 지키세요":s.trip.medal858&&saved?(s.trip.medal858===2?'후열':'전열')+' 별 획득   ·   '+(medals858(f)===3?'양쪽 경로 정복!':'완벽 차단  1 / 2'):shot857&&shot857.match&&shot857.fit?'완벽 차단   ·   지휘 +3   ·   선장 체력 '+Math.ceil(100*s.chief.hp/s.chief.max)+'%':s.trip.flank857?'우회 침투   ·   후열에 활잡이나 의무관을 보내세요':'정면 돌파   ·   전열에 방패수나 돌격수를 보내세요',565,278,17,gold);else if(elite)text(win?(s.duel.record?'수배전 개인 최고 기록!':'수배전 최고 '+(flags818[s.role+'-'+s.duel.route]/30).toFixed(1)+'초'):s.duel.plates?'두 번 성공하면 선장의 갑옷이 깨집니다':'갑옷 파괴 성공  ·  선장을 마무리하세요',565,278,18,gold);else if(s.duel)text((win&&s.duel.first826?(s.duel.new826?'항로 훈장 획득  ':'첫 반격 성공  ')+marks826(s.role)+'/3':!s.duel.returns?opener826[s.duel.route]+' → 반격':'반격 '+s.duel.returns+'회  ·  '+s.duel.returnDamage+' 피해')+'   ·   '+(s.duel.record?'개인 최고 기록!':best815[s.role+'-'+s.duel.route]?'최고 '+(best815[s.role+'-'+s.duel.route]/30).toFixed(1)+'초':'재도전'),565,278,18,gold);else if(s.deck827&&s.deck827.drop)text('닻 회피 '+(s.deck827.escapes||0)+'회   ·   선장 속박 '+(s.deck827.pins||0)+'회   ·   선원 명중 '+(s.deck827.victims||0)+'회',565,278,17,gold);else if(s.deck827)text(s.deck827.returns?'포탄 반격 '+s.deck827.returns+'회   ·   총 '+s.deck827.damage+' 피해   ·   선원 처치 '+s.kills+'명':'포격 원이 금색일 때 회피하고 반격하세요',565,278,17,gold);else if(s.hunt814&&!s.trip.crab)text('선원 처치  '+s.kills+'명     ·     받은 피해  '+s.damage[1]+'     ·     남은 체력  '+s.hero.hp,565,278,17,gold);else if(side&&s.teams[4].fused&&!s.trip.crab)text(fusionNames819[s.teams[4].fused]+' 거인    ·    '+mix819(s.teams[4].fused),565,278,18,gold);else if(!s.trip.crab)text((side?'기폭':'추가타')+' 적중  '+(s.accents||0)+'회      정타  '+(s.clean||0)+'회'+(side?'':'      방어 '+(s.savedHp||0)),565,278,17,gold);if(s.trip.crab)for(var si=0;si<3;si++)star(527+si*38,278,15,si<s.trip.crab.stars?gold:'#53697a');btn(179,326,177,53,hunt?'도전 목록':'항해도',function(){go(hunt?'hunt':'chart')},milk);
 if(s.trip.crest865){
  var earned=s.trip.crest865;
  crest865(338,108,.79,earned.i,earned.rank);
  btn(155,385,650,45,(saved?(earned.up?'문장 강화!':earned.fresh?'새 직업으로 격파!':earned.best?'직업 최고 기록!':'보스 문장'):'기기 저장 실패')+'   ·   '+names865[earned.i]+'   '+earned.n+'/8     도감 보기   ›',function(){open865('result',earned.i)},gold,18)
 }
 if(s.duel){btn(367,326,196,53,'다른 항로 도전',function(){route815=(route815+1)%3;go('pick')},aqua);btn(285,385,140,32,'다시 보기',watch,milk,16);if(win)btn(461,385,210,32,'같은 항로 재도전',raidStart,milk,16)}else btn(367,326,196,53,'다시 보기',watch,aqua);
 if(s.duel&&win){btn(574,326,208,53,elite?'일반전으로':'다음 층  ›',function(){if(!elite)floorNo=f+1;elite818=false;raidStart()});if(elite)btn(128,385,150,32,'검은 깃발  ›',function(){elite818=black850=true;go('pick')},'#ffcd60',16);if(!elite)btn(684,385,132,32,'수배전 도전',function(){elite818=true;go('pick')},gold,16);return}
 btn(574,326,208,53,win&&!hunt?'다음 층  ›':'다시 도전',function(){if(win&&!hunt)floorNo=f+1;raidStart()})
}
var film854=null;
function killer854(b){
 var a=b.film854;
 if(!a||a.length!==11)return b.reason;
 var name=[units878[0],units878[1],'선장','영웅',units878[2],crewName883(3,b.herb882),'거인'][a[7]];
 if(a[7]===2&&a[9]===5)name=a[10]?'포위망':'포격';
 if(a[7]===3&&a[9]>=6)name=a[9]===6?'영웅 필살기':a[9]===7?'영웅 반격':'영웅 정타';
 return name+'  →  '+(a[7]===3?'선장':'영웅')+' 격파   ·   '+a[8]+' 피해'
}
function seek854(t){
 var f=film854,i=0,j=historyFrames.length;
 f.at=Math.max(f.start,Math.min(f.end,t));
 while(i<j){var mid=(i+j)>>1;if(historyFrames[mid].t<=f.at)i=mid+1;else j=mid}
 replayAt=Math.max(0,i-1);
 if(f.at===f.end)f.pause=true
}
function run854(full){
 var end=historyFrames[historyFrames.length-1].t;
 film854={full:full,end:end,start:Math.max(historyFrames[0].t,full?0:end-120),pause:false};
 seek854(film854.start)
}
function watch(){if(!historyFrames.length||again)return;replayAt=0;film854=null;if(!s.trip)run854(false);go('replay')}
function controls854(b){if(duel879&&duel879.preview)return panel880(b);
 var f=film854,a=b.film854,i=0,v=0;if(f.crew944!=null)return panel944(f);if(f.coach)return view894(f);
 box(0,345,960,135,ink);
 text(f.full?'전체 경기':'마지막 장면',99,370,19,gold);
 if(f.at===f.end){text(killer854(b),399,430,16,gold)}
 text((f.at/30).toFixed(1)+' / '+(f.end/30).toFixed(1)+'초',104,410,17,milk);
 if(a){
  for(var j=0;j<5;j++)if(a[j]>a[i])i=j;
  v=b.damage[1]-a[5];
  text('영웅   →   선장 '+a[6]+'   ·   선원 '+(b.damage[0]-a[6]),399,370,18,side?'#ff9988':aqua);
  text('선장 '+a[5]+'   ·   선원 '+v+(v?'   /   최다 '+Tide.army[i][0]+' '+a[i]:''),399,399,18,side?aqua:'#ff9988')
 }else text(b.reason,399,389,22,milk);
 box(53,443,525,6,sea);box(53,443,525*(f.at-f.start)/Math.max(1,f.end-f.start),6,gold);
 btn(607,366,145,44,f.at===f.end?'한 번 더':f.pause?'이어 보기':'일시 정지',function(){
 if(f.at===f.end)run854(f.full);else f.pause=!f.pause
 },gold,17);
 btn(607,418,145,44,f.full?'마지막 장면':'처음부터',function(){run854(!f.full)},milk,17);
 btn(771,366,140,96,duel879&&duel879.preview?'도전하기':online&&wire&&otherAgain?'재대전 요청':'결과로',return880,aqua,19)
}

function sample854(frame,next,t){
 if(!next||t<=frame.t||next.t-frame.t>10)return frame;
 var p=(t-frame.t)/(next.t-frame.t);
 function blend(u,v){
  if(!u.hp||!v.hp||Math.hypot(u.x-v.x,u.y-v.y)>96)return u;
  return Object.assign({},u,{x:u.x+(v.x-u.x)*p,y:u.y+(v.y-u.y)*p})
 }
 return Object.assign({},frame,{hero:blend(frame.hero,next.hero),chief:blend(frame.chief,next.chief),teams:frame.teams.map(function(u,i){return blend(u,next.teams[i])})})
}
function watchView(){
 var hold=s,prev=ghost,keep=lastFX,old=quit;quit=false;
 s=historyFrames[Math.min(historyFrames.length-1,Math.floor(replayAt))];if(film854&&film854.practice)s=film854.practice.b;else if(film854)s=sample854(s,historyFrames[replayAt+1],film854.at);if(film854&&film854.coach&&film854.coach.guard&&film854.at===film854.end){
  var a899=film854.coach.guard,crew899=s.teams.slice();
  crew899[0]=Object.assign({},crew899[0],{x:a899[4],y:a899[5],hp:a899[8]});
  if(a899.length===12)crew899[3]=Object.assign({},crew899[3],{x:a899[9],y:a899[10],hp:a899[11]});
  s=Object.assign({},s,{teams:crew899,chief:Object.assign({},s.chief,{x:a899[2],y:a899[3],hp:a899[7]}),fx:[],over:0})
 }
 lastFX=Infinity;ghost=null;board();
 s=hold;ghost=prev;lastFX=keep;quit=old;buttons=[];
 if(film854)return controls854(hold);
 box(0,345,960,135,ink);text('다시 보기    /    '+Math.floor(replayAt*5/TICKS_PER_SECOND)+'초',200,408,22);
 box(341,405,316,6,sea);box(341,405,316*replayAt/historyFrames.length,6,gold);
 btn(702,378,213,55,'결과로',function(){go('result')},milk)
}
// Island guardians. Screen-space lighting is independent of their facing direction.
function islandBoss88(u,b){
 var a=b.trip,i=a.b,t=b.t||0,ph=a.phase||1,main=u===b.hero;
 var ft=typeof footwork==='object'&&footwork[main?8:9],foe=main?b.chief:b.hero;
 var dir=ft?(ft.left?-1:1):(foe&&foe.x<u.x?-1:1);
 var walk=ft&&t-ft.last<3?Math.sin(ft.phase*6.283):0;
 var soft=typeof calm!=='undefined'&&calm,scale=soft?.58:1;
 var wind=u.wind?Math.max(.25,1-u.wind/((b.windTicks||10)+4)):0,hit=Math.min(1,(u.hit||0)/6);
 var strike=Math.sin(Math.min(1,(u.sw||0)/8)*2.65),pulse=Math.sin(t*.113)*scale;
 var bob=(i===2||i===5||i===9)?3*pulse:-Math.abs(walk)*3*scale+pulse*.75;
 var lean=(strike*5-wind*4-hit*4)*dir*scale;
 var P='#221c39',C='#fff2c7',Y='#ffc441',R='#e84947',O='#ba532c',W='#fffbed';
 var hi=['','#9eee69','#b8ffed','#ff9cda','#bb94ff','#92e7ff','#eeffff','#ff9f3d','#ff8862','#fff7ae'][i];
 var mid=['','#2fbc77','#4cd4d1','#be54b4','#56437f','#3b7dc7','#76d7fd','#c64c2f','#ad284d','#ffb52d'][i];
 var dark=['','#126055','#33578d','#622563','#342456','#344386','#357dc2','#67263c','#5c2149','#c45b27'][i];
 var cache=islandBoss88.cache||(islandBoss88.cache=Object.create(null));
 function shape(d,c,l,w){
  var p=cache[d]||(cache[d]=new Path2D(d));
  if(c){g.fillStyle=c;g.fill(p)}
  if(l){g.strokeStyle=l;g.lineWidth=w||3;g.stroke(p)}
 }
 function shade(l,m,d){
  if(typeof g.createLinearGradient!=='function')return m;
  var v=g.createLinearGradient(-18,-32,15,16);if(!v||!v.addColorStop)return m;
  v.addColorStop(0,l);v.addColorStop(.42,m);v.addColorStop(.77,m);v.addColorStop(1,d);return v
 }
 function twins(fn){for(var j=-1;j<=1;j+=2){g.save();g.scale(j,1);fn(j);g.restore()}}
 function gem(x,y,r,c){
  at(x,y,r/8,0,function(){shape('M0 -10L8 0L0 10L-8 0Z',c,P,2.4);shape('M0 -7L0 1L-5 0Z',W)})
 }
 function crest(){
  shape('M-29 -25L-35 -52L-15 -42L0 -66L15 -42L35 -52L29 -25Q0 -31 -29 -25Z',metal,P,4);
  shape('M-29 -43L-17 -35L-1 -57L-12 -34L-25 -32Z',W);
  shape('M-29 -27Q0 -34 29 -27',null,O,3);gem(0,-41,8,i===9&&ph<3?mid:R)
 }
 function tricorn(){
  shape('M-29 -19Q-44 -22 -49 -47L-27 -41Q0 -83 27 -41L49 -47Q44 -22 29 -19Q0 -27 -29 -19Z',shade(dark,'#35304f',P),P,4);
  shape('M-44 -41Q-38 -28 -28 -27Q0 -35 28 -27Q38 -28 44 -41',null,Y,3);
  oval(0,-42,11,10,C,P,2);twins(function(){oval(4,-41,2.5,3,P)});shape('M-5 -35L-5 -31H5V-35',C)
 }
 function flower(x,y,r,c){
  at(x,y,r,.17+pulse*.09,function(){
   for(var j=0;j<5;j++){g.rotate(1.257);oval(0,-8,6,8,c,P,2)}
   oval(0,0,6,6,Y,P,2);oval(-1,-2,2.5,2,W)
  })
 }
 function arm(d){
  var front=d===dir,load=front?wind:.3*wind,jab=front?strike:.25*strike;
  var x=31+18*jab-4*load,y=3-20*load-9*jab+d*walk*5+1.5*pulse;
  poly([21,6,x,y],null,P,16);poly([21,6,x,y],null,dark,10);
  at(x,y,1,.22-.7*load+jab*.44,function(){
   if(i===7){
    shape('M-12 -8L-2 -16L13 -13L19 -2L16 11L1 16L-11 11Z','#54324a',P,4);
    shape('M-8 -6L0 -12L10 -10L1 -7L0 0Z',Y);
    shape('M14 -6L6 2L9 7L0 12',null,'#ff8736',3)
   }else{
    oval(0,0,12,12,front?mid:dark,P,3.5);oval(0,-2,9,8,hi);
    shape('M-10 4Q0 9 10 4L9 9Q0 14 -9 9Z',Y,P,1.8);
    if(d<0)oval(3,-5,4,2.5,W)
   }
  })
 }
 function tentacle(n,d){
  var sway=Math.sin(t*.18+n*2+d)*scale;
  at(15+n*6,12-n*6,1,.2*n+sway*.17+strike*.31-wind*.36,function(){
   var q=n===0?'M0 0Q4 21 18 13Q23 8 21 4':n===1?'M0 0Q29 22 30 -8Q31 -18 23 -13':'M0 0Q22 0 12 -28Q8 -38 20 -38';
   shape(q,null,P,15);shape(q,null,dark,10);g.translate(0,-1.7);shape(q,null,mid,7);
   if(n===1){oval(20,9,3,3,C);oval(26,5,2.5,2.5,C)}
  })
 }
 var metal=shade('#fff5a0',Y,O),coat=shade(hi,mid,dark);
 var size=i===9?.86+ph*.035:i===3?.85:.92;
 oval(u.x+4,u.y+21,size*43,size*8,'#371c3766');
 if(u.inv||b.guard&&!main)oval(u.x,u.y-7,42,45,'#78eeff33','#76d9f3',2);
 if(b.lock===u.id)oval(u.x,u.y+19,42,11,null,'#b12e30',3);
 at(u.x+lean,u.y-6+bob,size,dir*(strike*.12-wind*.09-hit*.07)*scale,function(){
  g.lineJoin='round';g.lineCap='round';
  twins(function(d){
   if(i===3){tentacle(2,d);tentacle(1,d);return}
   if(i===2){
    shape('M9 -4Q64 -18 46 -48Q71 -14 36 11L46 8Q44 34 0 30Z',coat,P,3);
    shape('M32 11Q52 -3 51 -15Q55 1 32 11',hi)
   }else if(i===5||i===9){
    at(21,-4,1,-.22+pulse*.12+strike*.4,function(){
     shape('M0 -6Q28 -8 43 -31Q45 -11 31 -4L41 -5Q35 9 21 10L28 13Q15 20 0 15Z',i===9?metal:C,P,3.5);
     shape('M11 5Q31 -1 37 -17Q26 -6 11 -4Z',W)
    })
   }else{
    shape('M0 1L30 -10Q30 10 44 24L18 27L12 17L0 28Z',dark,P,3);
    at(14+d*walk*4,24-7*Math.max(0,d*walk)-bob*.6,1,d*walk*.24,function(){
     oval(0,0,13,8,O,P,3.5);oval(1,-2,9,4,Y);oval(3,-4,4,2,C)
    })
   }
   if(i===1)at(18,-18,1,pulse*.09,function(){
    shape('M-6 6Q-3 -40 35 -36L27 -23L38 -25Q35 -4 -6 6Z',coat,P,3);
    shape('M0 1L25 -26',null,hi,3)
   });
   if(i===4||i===7){
    shape('M12 -22Q42 -28 43 -55Q57 -20 24 -8Z',i===4?metal:'#563555',P,4);
    shape('M30 -20L42 -35L36 -20Z',i===4?W:Y)
   }
   if(i===6)at(21,-9,1,.45+pulse*.04,function(){
    shape('M-13 0L-9 -31L0 -57L11 -30L13 0Z',coat,P,3);shape('M0 -49L0 -8L-7 -29Z',W)
   })
  });
  shape('M0 -39C32 -39 53 24 0 24C-53 24 -32 -39 0 -39Z',coat,P,4);
  shape('M-29 -4Q-23 -32 -4 -35Q-22 -24 -29 -4',hi);
  shape('M-26 3Q0 24 27 1Q22 22 0 21Q-22 21 -26 3',dark);
  shape('M-27 -1Q-26 -20 -15 -21Q0 -16 15 -21Q26 -20 27 -1Q26 15 0 15Q-26 15 -27 -1Z',i===4||i===7?P:i===9?metal:shade(W,C,'#f1ad6e'),P,2.4);
  shape('M-28 7Q0 22 28 7L24 16Q0 30 -24 16Z',i===9?P:mid,P,2.6);
  gem(0,17,5,i===9?R:Y);
  twins(function(d){
   if(i===3){tentacle(0,d);return}
   arm(d)
  });
  at(dir*2,-2,1,0,function(){
   twins(function(d){
    var eye=i===4||i===7?(i===4?'#f89ce3':Y):P;
    if(hit>.35)shape('M18 -9L9 -5L18 -1',null,eye,3.5);
    else if(i===8&&d>0){shape('M4 -12L24 -16L19 -1Q6 5 4 -12',P);star(13,-8,4,Y)}
    else{
     oval(12,-6,5,6,eye);oval(12-d*2,-8,1.7,1.8,W);
     shape('M5 -10L21 -16',null,eye,3.5)
    }
    if(i===1)oval(18,1,4,2,'#f99186')
   });
   if(i===3){oval(0,4,8,7,'#ed819a',P,2);oval(0,4,4,3,P)}
   else{shape('M-9 3L0 -1L9 3L0 10Z',Y,P,2.5);shape('M-6 4L0 5L6 4L0 8Z',O)}
  });
  if(i===1){shape('M-29 -18Q0 -29 29 -18',null,Y,5);flower(0,-32,1.1,R);flower(-20,-26,.65,'#ffab53');flower(20,-26,.65,'#ffab53')}
  if(i===2||i===8){tricorn();if(i===8){at(0,-27,.57,0,crest);shape('M0 8Q25 18 28 2Q32 25 0 13Q-32 25 -28 2Q-25 18 0 8Z',C,P,2.4)}}
  if(i===3){at(0,-11,.79,.23,tricorn);oval(-20,-20,4,3,hi)}
  if(i===4){shape('M-29 -18L-26 -35L-7 -40L0 -58L7 -40L26 -35L29 -18L0 -9Z',coat,P,3.5);gem(0,-26,8,'#ff5f88')}
  if(i===5){
   shape('M-30 -18C-52 -24 -40 -46 -25 -41C-24 -64 11 -67 15 -49C29 -59 47 -42 36 -30Q33 -17 17 -19Z',shade(W,'#c8f5fc','#769aca'),P,3.5);
   shape('M-2 -49H14L3 -35H13L-10 -13L-4 -29H-14Z',Y,P,2.5)
  }
  if(i===6){shape('M-29 -20L-35 -44Q0 -55 35 -44L29 -20Z',coat,P,3);shape('M-28 -21Q0 -30 28 -21Q0 -10 -28 -21Z',P,Y,2);gem(0,-35,8,W)}
  if(i===7){shape('M-24 -19L-30 -40L-14 -34L-4 -59L11 -35L26 -45L24 -19L4 -12L-3 -23L-10 -14Z','#613247',P,3);shape('M-20 -31L-11 -26L-4 -47L4 -30L15 -35L2 -20L-5 -29L-10 -20Z',Y)}
  if(i===9){crest();for(var n=0;n<ph;n++)star((n-(ph-1)/2)*14,-76+pulse*2,6,C)}
 })
}

function beast(u,b){
 if(b.trip.b){islandBoss88(u,b);return}if(b.trip.crab){var cc=b.trip.crab;harborCrab(u.x,u.y,b.trip.k?.79:.91,b.t,cc.due?1-(cc.due-b.t)/(cc.due-cc.start):0,cc.open>b.t,Math.floor(footwork[u===b.hero?8:9].phase*8),cc.count&&b.t-cc.due>=0&&!cc.due&&b.t-cc.start<(b.trip.k?72:43)-(cc.hot?9:0)+4);return}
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
 if(a.crab){crabZone(b);return}if((a.open&&b.t<65&&!learning810()||!a.j)&&!(b.call>b.t)){tag(310,55,340,32,ink);text(a.f+'층   '+(a.j?Sea.rule[(a.f-1)%10]:Sea.names[a.b]+(a.b===9?'   '+a.phase+'단계':'')),480,71,17,gold)}
}

function setSail(k){black850=false;book819=false;elite818=false;side=k;voyage=true;kit=0;floorNo=logbook[k]+1;go('chart')}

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

var medals822=readPort('ew.pursuit822',{})||{};
function next822(prev,cannon){
 var old=prev.run822,h=prev.hero,wind=cannon===2;
 var sails=Math.min(2,(old&&old.sails843||0)+(wind?1:0));
 return {leg:old?3:2,first:old?old.first:prev.duel.route,elapsed:(old?old.elapsed:0)+prev.t,
  hp:Math.min(h.max,h.hp+(cannon?0:Math.ceil(.38*h.max))),ward:cannon?0:Math.max(0,h.hp+Math.ceil(.38*h.max)-h.max),sails843:sails,guns:(old?old.guns:0)+(cannon&&!wind?1:0),
  next:15,burn:0,hits:0,escaped:0}
}
function sail822(cannon){
 if(screenId!=='result'||!s.duel||s.duel.elite||s.over!==1||s.run822&&s.run822.leg===3)return;
 var run=next822(s,cannon);
 route815=(s.duel.route+1)%3;elite818=false;kit=s.role;
 start(kit,run.leg===2?3:0,0,null,run)
}
function award822(b,win){
 if(!win||b.run822.leg!==3)return;
 var key='job'+b.role,n=b.run822.elapsed+b.t,old=medals822[key];
 b.run822.record=!old||n<old;
 if(b.run822.record){medals822[key]=n;savePort('ew.pursuit822',medals822)}
}
function compass822(x,y,r,lit){
 at(x,y,r/40,0,function(){
  oval(0,0,42,42,ink,ink,4);oval(0,0,39,39,'#13394a',lit?'#ffc143':'#73969b',4);
  for(var i=0;i<8;i++)at(0,0,1,i*Math.PI/4,function(){poly([-3,-32,0,-36,3,-32],lit?'#ffd361':milk)});
  at(0,0,1,.53,function(){
   poly([-9,0,0,-32,9,0,0,32],milk,ink,2);poly([-9,0,0,-32,9,0],lit?'#ff6539':'#7794a1');
   poly([0,-32,9,0,0,32],'#10233a45');oval(0,0,5,5,gold,ink,2)
  })
 })
}
function sailIcon843(x,y,k,col){
 at(x,y,k,0,function(){
  poly([-24,12,24,12,14,22,-14,22],col,ink,2);
  box(-3,-25,3,37,milk);
  path('M3 -24 Q22 -12 23 8 L3 8 Q12 -5 3 -24Z',col,ink,1.6);
  poly([-7,-15,-21,8,-7,8],milk,ink,1.5)
 })
}
function sailName844(role){return ['돛 돌진','질풍','빙하','돛 돌진'][role]}
function offer822(){
 var r=s.run822,leg=r?3:2,h=s.hero,n=next822(s,false),guns=r?r.guns:0,sails=r&&r.sails843||0;
 ocean();cabin811(49,18,862,444);
 banner811(328,36,304,44,'선장 추격전    /    '+leg+'차전');
 btn(75,39,130,42,'‹  결과로',function(){s.offer822=false;go('result')},milk,17);
 text(routeNames815[(s.duel.route+1)%3]+'    ·    체력 '+h.hp+' / '+h.max,480,109,22,milk);
 text(leg===2?'다음 전투에 가져갈 보급품을 하나 고르세요':(guns?'함포 1발 유지':sails?sailName844(s.role)+' 유지':'이전 보호막 소멸')+'   ·   마지막 보급을 고르세요',480,141,18,aqua);
 [0,2,1].forEach(function(k,i){
  var x=75+274*i,cx=x+131,col=['#70eac9','#ffcd61','#82d8ff'][k];
  rim(x,166,262,194,'#092233','#42697a',2);
  if(k===1)anchor811(cx,199,.93,col);
  else if(k===2)sailIcon843(cx,199,1,col);
  else{oval(cx,199,19,19,'#16634d',col,2);box(cx-12,195,24,8,milk);box(cx-4,187,8,24,milk)}
  text(['응급 치료','함포 지원',(s.role===1?'질풍 화살':s.role===2?'빙하 낙하':'폭풍 돛')+(sails?' 강화':'')][k],cx,247,25,col);
  text(['최대 체력의 38% 회복','방어 성공 시 자동 포격','금색 회피 1회 또는 이탈 2회'][k],cx,286,18,milk);
  text(['남는 회복량은 보호막으로','정밀 회피 · 차단 · 고리 진입',s.role===1?'차단도 충전 · 원거리 +90':s.role===2?'돛 탭 · 빙결 지대에 +75':'회피를 다시 눌러 돌진'][k],cx,311,17,milk);
  text(['체력 '+n.hp+(n.ward?'  +  보호막 '+n.ward:''),'지원 포탄 '+guns+' → '+(guns+1)+'발',s.role===2?(sails?'피해 280 → 425':'기본 피해 280'):sails?'기본 피해 205 → 350':'기본 피해 205'][k],cx,340,18,col);
  btn(x,371,262,55,['치료 후 출항','함포 싣기','돛 올리기'][k],function(){sail822(k)},col,21)
 })
}
function end822(win){
 var r=s.run822,won=win&&r.leg===3,key='job'+s.role;
 ocean();cabin811(98,42,764,396);
 banner811(348,65,264,42,'선장 추격전   /   '+r.leg+'차전');
 compass822(242,197,62,won);
 text(won?'황금 나침반 획득':win?'선장 격파':'추격 종료',561,161,36,win?gold:milk);
 text('체력 '+s.hero.hp+'  ·  회피 '+r.escaped+'  ·  유인 '+(r.baits840||0)+(s.role===1?'  ·  차단 '+(r.stopped840||0):'')+(r.sails843?'  ·  '+sailName844(s.role)+' '+(r.rides843||0)+'회':'')+(r.guns?'  ·  함포 '+r.hits+'발':''),561,210,17,milk);
 text('누적 '+((r.elapsed+s.t)/30).toFixed(1)+'초   /   '+(won?(saved?r.record?'직업 최고 기록!':'최고 '+(medals822[key]/30).toFixed(1)+'초':'저장 실패'):win?'마지막 선장이 기다립니다':s.reason==='시간 초과'?'시간 초과':['내려찍기  ·  원 밖으로 회피','돌진  ·  옆으로 피하거나 차단','고리  ·  안쪽으로 들어가세요','포격  ·  십자선 밖으로 이동'][r.cause]||'선장 공격을 피하고 반격하세요'),561,248,19,aqua);
 text(Tide.jobs[s.role][0],242,294,21,milk);
 btn(162,333,170,55,'항해도',function(){go('chart')},milk);
 btn(347,333,190,55,'다시 보기',watch,milk);
 btn(552,333,243,55,win&&!won?'마지막 추격  ›':'첫 선장부터 재도전',function(){
  if(win&&!won){s.offer822=true;go('result')}else{route815=r.first;raidStart()}
 },gold,20)
}

var motion824=null,received824=0;
function begin824(){
 past868=online&&host&&side&&s.fleet866?[]:null;
 begin852();
 ws861=flow861=null;received824=0;cancel860();meter832=diag&&online&&!host?{recent:[],wait:[],label:'입력 대기'}:null;sync832=online&&host?{tick:0,sent:0,credit:30,ack:0,local:false}:null;
 motion824=online&&!host&&!side?{when:{},ack:0,at:0,px:0,py:0,age:0,offsets:{}}:null;
 age825=0;offset825=[];if(online&&!host)ghost=JSON.parse(JSON.stringify(s))
}
function input824(a){
 var m=motion824;
 if(!m){offset825=[];Tide.order(ghost||s,side,a);return}
 m.when[seq]=lag;if(!a[0])m.release=false;
 var h=ghost.hero,x=h.x,y=h.y,roll=h.roll;
 Tide.order(ghost,side,a);
 if(a[0]===1&&ghost.dodge867&&ghost.fleet866)m.open888={at:ghost.t,pair:ghost.dodge867.slice(),seq:seq,until:lag+20};
 else if(a[0]===1&&a.length===4&&ghost.fleet866&&m.threat905&&a[3]===m.sample905&&lag<=m.until868&&ghost.t>=a[3]&&ghost.t-a[3]<=5)
  m.open888={at:a[3],pair:m.threat905.slice(),seq:seq,until:lag+20};
 if(a[0]===2&&a.length===5)m.open888=null;
 if(a[0]===1&&h.roll===6&&roll!==6){m.dash=lag;m.dashSeq=seq;m.rx=h.rx;m.ry=h.ry}
 if(a[0]===3&&(x!==h.x||y!==h.y))m.offsets[seq]=[h.x-x,h.y-y]
}
// Project only movement. The combat clock, remote units and authority stay on the original timeline.
function correct824(v,old){
 var m=motion824;
 if(!m||!old||s.over)return;
 if(v.a>m.ack&&m.when[v.a]!=null){
  m.ack=v.a;m.at=m.when[v.a];
  Object.keys(m.when).forEach(function(k){if(+k<=m.ack){delete m.when[k];delete m.offsets[k]}})
 }
 var h=s.hero,copy=Object.assign({},h),prior=old.hero,step=0,idx=0,tail=orders.length;
 if(m.ack===v.a&&m.ack&&Number.isInteger(v.tick824)&&v.tick824>=0&&v.tick824<=s.t)
  step=lag-m.at-(s.t-v.tick824);
 else if(tail||h.roll)step=Math.round(rtt/33.33334);
 var count=Math.max(0,Math.min(18,step));
 for(var n=lag-count;n<=lag;n++){
  while(idx<tail&&m.when[orders[idx][0]]<=n){
   var a=orders[idx++];
   if(!a[1]){copy.dx=a[2]/100;copy.dy=a[3]/100}
   var jump=m.offsets[a[0]];
   if(jump){copy.x+=jump[0];copy.y+=jump[1]}
   if(a[0]===m.dashSeq){copy.rx=m.rx;copy.ry=m.ry;copy.roll=6;copy.stun=0}
  }
  if(n<lag)Tide.project824(copy)
 }
 var g=ghost.hero;
 m.age=0;
 if(!h.hp||!prior.hp||s.over){m.px=m.py=0;return}
 m.px=Math.max(s.fleet866?95:134,Math.min(s.fleet866?865:829,copy.x))-prior.x;m.py=Math.max(s.fleet866?100:106,Math.min(s.fleet866?351:338,copy.y))-prior.y;
  // Once released, ignore small speculative corrections until the stop is acknowledged.
  if(s.fleet866&&tail&&!copy.dx&&!copy.dy&&!prior.dx&&!prior.dy&&!h.hit&&!h.stun&&!h.roll&&Math.hypot(m.px,m.py)<16){
   for(var j=tail-1;j>=0;j--)if(orders[j][1]===0){
    if(!orders[j][2]&&!orders[j][3])m.px=m.py=0;
    break
   }
  }
 if(Math.hypot(m.px,m.py)>195){g.x=prior.x+m.px;g.y=prior.y+m.py;m.px=m.py=0}
 else{g.x=prior.x;g.y=prior.y}
 if(m.dash!=null&&lag-m.dash<24&&(m.dashSeq>m.ack||s.cd[0]>0)){
  g.roll=Math.max(0,6-(lag-m.dash));g.rx=m.rx;g.ry=m.ry
 }
}
function step824(){
 var m=motion824;
 if(!ghost||ghost.over)return;
 if(!m){step825();return}
 if(m.release&&orders.length<(peer851?64:45))order(0,0,0);if(++m.age>9)return;
 if(ghost.t<s.t+6)Tide.step(ghost);
 else Tide.project824(ghost.hero);
 var u=ghost.hero,d=Math.hypot(m.px,m.py);
 if(d>.01&&!u.roll){
  var speed=d>50?7:d>16?3.3:1.6;
  // Avoid accelerating a healthy stride to chase a noisy forward estimate.
  if(s.fleet866&&d<16&&!u.hit&&!u.stun&&(u.dx*m.px+u.dy*m.py)>0)speed=.08;
  var ratio=d<.5?1:Math.min(.32,speed/d);
  var x=m.px*ratio,y=m.py*ratio;
  u.x=Math.max(s.fleet866?95:134,Math.min(s.fleet866?865:829,u.x+x));u.y=Math.max(s.fleet866?100:106,Math.min(s.fleet866?351:338,u.y+y));
  m.px-=x;m.py-=y
 }
}

// Keep the display of an uninterrupted march on the local clock.
// Never project damage, resource changes or command acknowledgements.
var age825=0,offset825=[];
function marching825(u){
 return u.hp&&u.mark&&!u.stun&&!u.wind&&!u.rush&&!u.hit&&Number.isFinite(u.tx)&&Number.isFinite(u.ty)
}
function correct825(old){
 age825=0;offset825=[];
 var prev=old.teams.concat(old.chief);
 ghost.teams.concat(ghost.chief).forEach(function(u,i){
  var p=prev[i],delta=Tide.d(p,u);
  if(!p.hp||!u.hp)return;
  if(p.rush&&u.rush&&delta<160&&!u.hit&&!u.stun){u.x=p.x;u.y=p.y;return}
  if(marching825(p)&&marching825(u)&&p.tx===u.tx&&p.ty===u.ty&&delta<200){
   var dx=u.tx-u.x,dy=u.ty-u.y,l=Math.hypot(dx,dy)||1;
   var lead=Math.min(l,Tide.speed825(u,ghost.chief)*1.5*Math.min(9,Math.max(0,rtt/33.333-5)));
   offset825[i]=[u.x+dx*lead/l-p.x,u.y+dy*lead/l-p.y];
   u.x=p.x;u.y=p.y
  }else if(delta<65){u.x=(u.x+p.x)*.5;u.y=(u.y+p.y)*.5}
 })
}
function step825(){
 var tick=ghost.t<s.t+6;
 if(++age825>9)return;
 if(tick)Tide.step(ghost);
 ghost.teams.concat(ghost.chief).forEach(function(u,i){
  if(!marching825(u))return;
  var v=Tide.speed825(u,ghost.chief)*1.5,dx=u.tx-u.x,dy=u.ty-u.y,l=Math.hypot(dx,dy);
  if(!tick&&l>2){var t=Math.min(1,v/l);u.x+=dx*t;u.y+=dy*t;l*=1-t}
  var q=offset825[i];
  if(!q||l<9)return;
  var n=Math.hypot(q[0],q[1])||1,k=Math.min(1,.38*v/n);
  u.x=Math.max(s.fleet866?95:134,Math.min(s.fleet866?865:829,u.x+q[0]*k));u.y=Math.max(s.fleet866?100:106,Math.min(s.fleet866?351:338,u.y+q[1]*k));
  q[0]*=1-k;q[1]*=1-k
 })
}

function ordinary830(f){return f>1&&f<100&&f%10!==0}
var book830=readPort('ew.supplies830',{});
if(!book830||typeof book830!=='object'||Array.isArray(book830))book830={};
function entry830(f){
 var a=book830[f];
 if(!Array.isArray(a)||a.length!==4||!a.every(function(v){return v>=0&&v===(v|0)})||a[3]>3)return [0,0,0,0];
 return a.slice()
}
function time830(t){return (t/30).toFixed(2)+'초'}
function record830(b){
 var p=b.supply830,f=b.trip.f,k=p.pick,a=entry830(f);
 p.before=a[k];p.newBest=!a[0]||b.t<a[0];
 if(p.newBest){a[0]=b.t;a[3]=b.role}
 if(k&&(!a[k]||b.t<a[k]))a[k]=b.t;
 book830[f]=a;savePort('ew.supplies830',book830)
}
function result830(win,f){
 var a=entry830(f),p=s.supply830,k=p.pick;
 text(f+'층   '+(win?'점령 성공':'재정비'),480,95,32,win?gold:'#ff9271');
 text(['무보급','돌격','수호'][k]+'   ·   '+time830(s.t)+'     '+(win&&p.newBest?'최단 기록!':a[0]?'최단 '+time830(a[0]):'선장 체력 '+Math.ceil(s.chief.hp)),480,136,21,milk);
 for(var i=1;i<=2;i++){
 var x=188+(i-1)*300,c=i===1?'#ffcc57':aqua;
 rim(x,168,284,77,'#122f41',k===i?c:'#466470',2);
 coin830(x+40,204,i,1.2);
 text(i===1?'돌격   ·   필살기 충전':'수호   ·   보호막 160',x+168,191,18,c);
 text(a[i]?time830(a[i])+(win&&k===i&&p.before>s.t?'   −'+time830(p.before-s.t):''):i===1?'위쪽 상자로 도전':'아래쪽 상자로 도전',x+168,220,17,milk)
 }
 text('처치 '+s.kills+'   ·   받은 피해 '+s.damage[1]+'   ·   흡수 '+(s.savedHp||0)+'   ·   포탄 반격 '+s.deck827.returns+'회',480,262,16,milk);
 text(!saved?'기기 저장 실패':!win?(s.hero.hp?'시간 초과  ·  왕관을 쓴 선장을 집중 공격하세요':'붉은 공격 범위를 빠져나온 뒤 반격하세요'):a[1]&&a[2]?'두 항로 점령!   ·   '+Tide.jobs[a[3]][0]+' 최단 기록':a[1]?'아래 상자를 열어 피해를 막고 돌파해 보세요':'위 상자를 열면 시작부터 필살기를 쓸 수 있어요',480,289,17,gold);
 btn(163,315,165,56,'항해도',function(){go('chart')},milk);
 btn(343,315,257,56,'같은 층 재도전',raidStart,aqua);
 btn(615,315,185,56,win?'다음 층  ›':'직업 변경',function(){if(win){floorNo=f+1;raidStart()}else go('pick')},gold);
 btn(390,381,180,33,'다시 보기',watch,milk,16)
}

// A single live move with the production captain, timing and job rules.
function lesson873(){
 if(online||side||!voyage||floorNo!==1||elite818)return;
 var b=Tide.make(kit,1);
 Sea.setup(b,0,1);Tide.hunt814(b,0);
 b.direct=true;b.windTicks=16;b.drill834=true;
 b.hero.x=600;b.hero.y=b.chief.y=320;b.chief.x=740;
 if(kit===3)b.hero.hp-=180;
 b.teams[0].hp=0;b.shield814=false;b.power=0;
 b.duel.barrels=[];Tide.step(b);
 b.fx.length=0;b.events814.length=0;
 drill834={lesson873:true,original:s,item:{kind:0,scene:JSON.stringify(b)},tries:0,streak:0};
 reset834()
}
function leave873(play){
 var d=drill834;
 if(!d||!d.lesson873)return;
 s=d.original;drill834=null;lastFX=s?s.seq:0;
 if(play)raidStart();else go('pick')
}
function lessonEnd873(d){
 var a=s.duel.last,v=s.duel.return826;
 var title=d.counter?'반격 성공':a&&a.earned?'회피 성공':d.ok?'공격을 피했어요':'선장에게 맞았어요';
 var next=d.counter?['회피 다시 사용 가능','필살기 충전 +'+v.gain+'%','선장 이동 둔화','체력 +'+v.heal+'  ·  추가타 준비'][s.role]:
  a&&a.earned?'회피 후 금색 반격을 누르세요':
  s.duel.rolled!=null?'회피가 빨랐어요. 금색이 될 때 누르세요':'붉은 원 안에서 회피가 금색이 될 때 누르세요';
 ocean();cabin811(150,54,660,373);
 banner811(316,77,328,43,Tide.jobs[s.role][0]+'  /  반격 연습');
 text(title,480,168,34,d.counter?aqua:milk);
 text(d.counter?names826[s.role]+'   ·   피해 '+v.damage:'금색 회피에서 반격까지 밀기',480,216,22,gold);
 text(next,480,258,19,milk);
 btn(194,298,273,59,'다시 연습',reset834,milk);
 btn(490,298,273,59,'1층 출항',function(){leave873(true)},gold);
 btn(360,370,240,40,'직업 변경',function(){leave873(false)},milk,17)
}

var review834=null,drill834=null;
var moves834=['내려찍기','돌진','고리 공격'];
function track834(b){
 if(!b.duel||b.duel.elite||b.run822||drill834||online||side)return;
 if(!review834||review834.owner!==b)review834={owner:b,counts:[],damage:b.damage[1]};
 var r=review834,m=b.duel,a=m.attack,l=m.last;
 if(a&&a.t===b.t)r.scene=JSON.stringify(b);
 if(l&&l.t===b.t&&l.hit&&r.scene&&b.damage[1]>r.damage){
  var k=l.kind,item=r.counts[k]||(r.counts[k]={kind:k,hits:0,damage:0});
  item.hits++;item.damage+=b.damage[1]-r.damage;item.scene=r.scene;item.barrel=hasKeg834(JSON.parse(r.scene));
  if(!r.worst||item.damage>=r.worst.damage)r.worst=item
 }
 r.damage=b.damage[1]
}
function tip834(kind,barrel){
 return kind===0?'발밑이 금색이 되면 회피를 누르세요':kind===1?(barrel?'돌진 차단을 눌러 폭약통을 던지세요':'붉은 길을 가로질러 옆으로 피하세요'):'청록색 원 안으로 선장에게 붙으세요'
}
function hasKeg834(b){return b.duel.barrels.some(function(k){return !k.gone&&!k.flight})}
function start910(){
 if(!s||!s.duel||!s.duel.disc862||!s.duel.disc862.lost||online||side||drill834)return;
 var b=Tide.make(s.role,s.cap);Sea.setup(b,0,1);Tide.hunt814(b,s.duel.route);
 b.direct=true;b.windTicks=16;b.drill834=true;b.practice910=true;
 while(b.t<13)Tide.step(b);
 drill834={shield:true,original:s,item:{scene:JSON.stringify(b)},tries:0,streak:0};
 reset834()
}
function timing910(d,x,y,w,end){
 var q=s.duel.disc862,begin=q.due-14;
 function pos(t){return x+w*Math.max(0,Math.min(1,(t-q.t)/(q.span+15)))}
 var a=pos(begin),m=pos(d.tap==null?s.t:d.tap);
 rim(x,y,w,14,ink,ink,2);
 box(x,y+2,w,10,'#526b80');box(a,y+2,pos(q.due)-a,10,'#ffbe39');
 if(!end||d.tap!=null){
  box(m-3,y-5,6,24,d.tap!=null&&!q.catchAt?'#ff816c':milk,ink,1.5)
 }
}
function end910(d){
 var q=s.duel.disc862,early=d.tap!=null&&d.tap<q.due-14,late=d.tap!=null&&d.tap>=q.due;
 ocean();cabin811(150,54,660,373);
 banner811(316,77,328,43,'방패 받아치기  /  '+d.tries+'회');
 text(d.counter?'반격 성공  ·  선장 −'+q.damage:early?'조금 빨랐어요':late?'조금 늦었어요':'방패에 맞았어요',480,158,32,d.counter?aqua:'#ffab90');
 timing910(d,280,201,400,true);
 text(d.counter?d.streak+'회 연속 성공  ·  회피 다시 사용 가능':early?((q.due-14-d.tap)/30).toFixed(2)+'초 더 기다려 보세요':late?((d.tap-q.due+1)/30).toFixed(2)+'초 더 일찍 눌러 보세요':'회피 버튼이 금색으로 바뀌면 누르세요',480,255,20,milk);
 btn(194,298,273,59,'한 번 더 연습',reset834,aqua);
 btn(490,298,273,59,'1층 다시 도전',function(){back834(true)},gold);
 btn(360,370,240,40,'결과로 돌아가기',function(){back834(false)},milk,17)
}
function loss834(item){
 var name=moves834[item.kind];
 banner811(328,73,304,43,s.reason==='시간 초과'?'시간 초과':'통곡의 탑   /   1층 패배');
 var missed=s.duel.disc862&&s.duel.disc862.lost;
 if(missed)btn(158,129,184,41,'방패 받아치기  ›',start910,aqua,17);
 else text('연습할 공격 선택',250,133,17,gold);
 for(var i=0;i<3;i++)(function(k){
  var a=review834.counts[k],y=missed?177+46*k:153+52*k;
  if(a)btn(158,y,184,missed?40:45,moves834[k]+'   '+a.hits+'회',function(){review834.selected=a;draw()},item===a?'#ffcc54':milk,18);
  else text(moves834[k]+'   0회',250,y+23,17,'#9dafb5')
 })(i);
 text(name+'에 '+item.hits+'번 맞았어요',565,157,30,'#ffab90');
 text('받은 피해 '+item.damage+'   ·   선장 체력 '+s.chief.hp+'   ·   '+(s.t/30).toFixed(1)+'초',565,197,17,milk);
 text(tip834(item.kind,item.barrel),565,235,18,aqua);
 btn(400,260,330,48,name+' 연습하기',function(){drill834={original:s,item:item,tries:0,streak:0};reset834()},'#ffcc54',21);
 btn(179,326,177,53,'항해도',function(){go('chart')},milk);
 btn(367,326,196,53,'다른 항로 도전',function(){route815=(route815+1)%3;go('pick')},milk);
 btn(574,326,208,53,'다시 도전',raidStart,aqua);
 btn(396,384,168,33,'다시 보기',watch,milk,16)
}
function reset834(){
 var d=drill834;
 s=JSON.parse(d.item.scene);d.tries++;d.start=s.t;d.done=false;s.duel.return826=null;s.chief.hp=s.chief.max;s.drill834=true;
 s.hero.dx=s.hero.dy=0;s.hero.roll=s.hero.inv=s.hero.stun=0;
 s.cd[0]=s.cd[1]=0;s.duel.rolled=null;s.duel.queued=null;
 d.hold=0;if(d.shield){d.tap=null;d.counter=false;d.prepare873=d.tries===1?1050:400}if(d.lesson873)d.prepare873=d.tries===1?1200:0;s.trip.limit=s.t+180;lastFX=s.seq;clock=0;stamp=performance.now();kickAt=-10;
 go('play')
}
function back834(retry){
 s=drill834.original;drill834=null;lastFX=s.seq;
 if(retry)raidStart();else go('result')
}
function progress834(){
 var d=drill834,l=s.duel.last;
 if(!d)return;
 if(d.shield){
  var q=s.duel.disc862;
  if(q.end&&s.t>=q.end+15||s.over)stop834();
  return
 }
 if(s.over){stop834();return}
 if(l&&l.t>d.start){
  if(l.hit||l.spent){
   if(!d.hold)d.hold=s.t+12;
   if(s.t>=d.hold)stop834()
  }else if(s.t>=s.open814-1)stop834()
 }
}
function stop834(){
 var d=drill834;if(!d||d.done)return;
 var l=s.duel.last;
 if(d.shield){
  d.done=true;d.counter=!!s.duel.disc862.damage;d.streak=d.counter?d.streak+1:0;go('drill834');return
 }
 d.done=true;d.counter=!!(l&&l.t>d.start&&l.spent&&s.duel.return826&&s.duel.return826.damage);
 d.ok=!!(l&&l.t>d.start&&!l.hit);
 d.streak=d.ok?d.streak+1:0;
 go('drill834')
}
function drillEnd834(){
 if(drill834.shield)return end910(drill834);
 if(drill834.lesson873)return lessonEnd873(drill834);
 var d=drill834,k=d.item.kind,l=s.duel.last;
 ocean();cabin811(150,54,660,373);
 banner811(316,77,328,43,moves834[k]+' 연습   /   '+d.tries+'회');
 text(d.counter?'반격 적중!   ·   '+d.streak+'연속 성공':d.ok?(l&&l.trap?'돌진 차단 성공':'공격을 피했습니다'):'공격에 맞았습니다',480,169,33,d.ok?aqua:'#ffa38a');
 text(d.counter?'선장에게 준 총 피해 '+(s.chief.max-s.chief.hp)+'    ·    그중 반격 '+s.duel.return826.damage:d.ok?'연속 성공   '+d.streak+'회':tip834(k,d.item.barrel),480,216,20,milk);
 text(d.ok&&!d.counter&&l&&l.t>d.start?(l.earned?'금색 반격 버튼을 누르면 추가 피해를 줍니다':'다음엔 반격까지 노려보세요'):'연습은 승패와 기록에 반영되지 않습니다',480,257,17,gold);
 btn(194,298,273,59,'한 번 더 연습',reset834,aqua);
 btn(490,298,273,59,'1층 다시 도전',function(){back834(true)},gold);
 btn(360,370,240,40,'결과로 돌아가기',function(){back834(false)},milk,17)
}

// Local diagnostics only. No player IDs, addresses, rooms or commands are retained.
var log852=null,panel852=false,last852=readPort('ew.last852',null);
if(!last852||last852.v!==1||!['rtt','frame','gap','move','act','paths'].every(function(k){return Array.isArray(last852[k])&&last852[k].length===4&&last852[k].every(function(n){return Number.isFinite(n)&&n>=0})}))last852=null;
function pathId852(){return route==='WS'?3:ice820==='P2P'?0:ice820==='TURN'?1:2}
var panel906=false,copyState906='';
// Measure guest actions through the first completed game draw after host ACK.
// No clock sync, coordinates, candidate addresses or per-input data on disk.
function path923(l,transport){
 return transport==='WS'?3:transport==='RTC'&&l.path!==3?l.path:-1
}
function sent923(batch,transport){
 var l=log852;if(!l||!l.guest||l.hidden||!l.queue)return;
 var p=path923(l,transport);
 for(var i=0;i<batch.length;i++){
  var e=batch[i];if(!e[1])continue;
  for(var j=0;j<l.queue.length;j++){
   var w=l.queue[j];if(w[0]!==e[0])continue;
   if(w[4]==null)w[4]=p;else if(w[4]!==p)w[4]=-1;
   break
  }
 }
}
function ack923(l,w,t,transport){
 if(w[2]!=='act'||!l.guest)return;
 var p=w[4];
 if(p==null||p<0||p!==path923(l,transport)||w[5]!==l.epoch923){
  l.skip923++;return
 }
 l.draw923.push([p,w[1],t,w[6]])
}
function finish923(l,t){
 var q=l.draw923;if(!q)return;
 for(var i=0;i<q.length;i++){
  var w=q[i],a=l.timing923[w[0]];
  a[0].push(w[2]-w[1]);a[1].push(t-w[2]);a[2].push(t-w[1]);
  if(l.action970&&w[3]!=null)l.action970[w[0]][w[3]].push(t-w[1])
 }
 q.length=0
}
function valid923(r){
 var v=r.timing923;
 return !!r.guest&&Number.isSafeInteger(r.skip923)&&r.skip923>=0&&Array.isArray(v)&&v.length===4&&v.every(function(a){
  return Array.isArray(a)&&a.length===3&&a.every(function(s){
   return Array.isArray(s)&&s.length===4&&s.every(function(n){return Number.isSafeInteger(n)&&n>=0})&&s[0]===a[0][0]&&s[1]<=s[2]&&s[2]<=s[3]
  })
 })
}
var tail970=false,names970=['기본 공격','회피','반격','기술·필살기','지시'];
function valid970(r){
 return valid923(r)&&Array.isArray(r.action970)&&r.action970.length===4&&r.action970.every(function(row,i){
  var n=0;
  return Array.isArray(row)&&row.length===5&&row.every(function(v){
   if(!Array.isArray(v)||v.length!==4||!v.every(function(x){return Number.isSafeInteger(x)&&x>=0}))return false;
   n+=v[0];return v[1]<=v[2]&&v[2]<=v[3]&&(v[0]>0||!v[3])
  })&&n===r.timing923[i][0][0]
 })
}
function view970(r){
 var cols=[135,312,480,648,816];
 btn(161,8,141,40,tail970?'중앙값 보기':'최댓값 보기',function(){tail970=!tail970;draw()},aqua,17);
 text('명령 등록부터 방장 확인 후 첫 화면 갱신까지',480,88,22,gold);
 ['행동','직결','TURN','RTC 미분류','WS'].forEach(function(s,i){text(s,cols[i],133,18,milk)});
 names970.forEach(function(s,j){
  var y=174+j*45;rim(55,y-20,850,41,j%2?'#14374a':'#0d293a',ink,1);text(s,cols[0],y,17,milk);
  r.action970.forEach(function(row,i){
   var v=row[j];text(v[0]?v[tail970?3:1]+' ms  ·  '+v[0]+'건':'—',cols[i+1],y,17,v[0]?(tail970?gold:aqua):'#91acbb')
  })
 });
 text((tail970?'최댓값':'중앙값')+'과 표본 수   ·   이동 제외   ·   경로 혼합 등 '+r.skip923+'건 제외',480,406,17,milk);
 text('길게 눌러 연사한 공격도 포함합니다. 명중 여부나 손가락을 댄 시각은 측정하지 않습니다.',480,442,16,aqua)
}
function report923(r,rows){
 if(!valid923(r))return;
 rows.push('행동 입력 · 표본/중앙값/p95/최대 ms · 제외 '+r.skip923);
 r.timing923.forEach(function(a,i){
  if(!a[0][0])return;
  a.forEach(function(v,j){rows.push(['P2P','TURN','RTC','WS'][i]+' '+['입력→확인','확인→갱신','입력→갱신'][j]+' '+[v[0],v[1],v[0]>=20?v[2]:'-',v[3]].join('/'))})
 })
}
function view923(r){
 text('행동 입력 후 방장 확인과 첫 화면 갱신',480,87,23,gold);
 var cols=[143,297,464,630,801];
 ['경로','표본','방장 확인','이후 갱신','전체'].forEach(function(s,i){text(s,cols[i],133,18,milk)});
 r.timing923.forEach(function(a,i){
  var y=177+i*49;
  rim(65,y-20,830,42,i%2?'#14374a':'#0d293a',ink,1);
  text(['직결','TURN','RTC 미분류','WS'][i],cols[0],y,18,milk);
  text(a[0][0]+'건',cols[1],y,18,a[0][0]?milk:'#91acbb');
  a.forEach(function(v,j){text(v[0]?v[1]+' ms':'—',cols[j+2],y,20,j===2?gold:aqua)})
 });
 text('각 열은 중앙값   ·   이동과 정지 제외   ·   경로 혼합·표본 부족 등 '+r.skip923+'건 제외',480,384,16,milk);
 text('방장 확인은 응답이 도착할 때까지, 이후 갱신은 다음 화면을 그릴 때까지 걸린 시간입니다.',480,418,16,aqua);
 text('끊김 분석에서 측정값을 복사하면 최대 지연도 확인할 수 있습니다.',480,449,16,milk)
}


function record906(l,t,send,recv){
 if(l.snap==null||l.break906||recv<250)return;
 l.count906++;
 if(l.bad906&&l.bad906.recv>=recv)return;
 l.bad906={path:l.path,at:Math.round(t-l.start),recv:recv,send:send,frame:l.peak906||0,
  ticks:l.draws906||0,waiting:l.queue.length,tail:l.draw==null?0:Math.round(t-Math.max(l.draw||0,l.snap))};
 
}
function frame906(l,t){
 
 
 if(l.snap!=null){
  l.peak906=Math.max(l.peak906||0,Math.round(t-Math.max(l.draw||0,l.snap)));
  l.draws906=(l.draws906||0)+1
 }
}
function valid906(v){
 return !!v&&['path','at','recv','send','frame','ticks','waiting','tail'].every(function(k){
  return Number.isSafeInteger(v[k])&&v[k]>=0
 })&&v.path<4&&v.recv>=250&&v.send<4095&&v.frame<=v.recv&&v.tail<=v.recv
}
function summary906(r){
 var v=r.bad906;
 if(!valid906(v))return r.guest?'같은 경로에서 비교 가능한 250ms 이상 수신 공백이 없습니다':'수신 공백은 참가자 기기의 대전 진단에서 확인하세요';
 var frame=Math.max(v.frame,v.tail);
 if(v.ticks&&frame>=150&&v.send>=250)return '양쪽 간격이 함께 길었습니다. 방장 기기의 화면 기록도 확인하세요';
 if(v.ticks&&frame>=150)return '같은 구간에 이 기기의 화면 갱신도 지연됐습니다';
 if(v.send>=250)return '방장 전송 간격도 길었습니다. 방장 기기의 화면 기록을 확인하세요';
 if(!v.ticks)return '이 구간의 화면 갱신 표본이 없습니다';
 return '방장 전송보다 수신 간격이 길었습니다. 통신 경로와 수신 처리를 확인하세요'
}
// Export only aggregated numeric fields. Do not serialize a saved object.
function report906(r){
 function n(v){return Number.isSafeInteger(v)&&v>=0?v:'-'}
 function list(a,len){
  var out=[];for(var j=0;j<len;j++)out.push(n(Array.isArray(a)?a[j]:null));
  return out.join('/')
 }
 var rows=['Egg War '+(r.rev906===906?(typeof r.build907==='string'&&/^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}$/.test(r.build907)?r.build907:['9','6','0'].join('.')):'이전 기록')+' · '+(r.guest?'참가자':'방장')+' · '+(r.role?'전략가':'영웅'),
  '경로 ms 직결/TURN/미분류/WS '+list(r.paths,4),
  '표본/중앙값/p95/최대 ms'];
 if(r.guest&&Array.isArray(r.buffer943))rows.push('입력 대기 최대 B/전송 보류/WS 보완 '+list(r.buffer943,3));
 if(!r.guest&&Number.isSafeInteger(r.stop977)&&r.stop977>0)rows.push('방향 갱신 공백으로 정지 '+r.stop977+'회');
 if(!r.guest&&Array.isArray(r.buffer935))rows.push('송신 대기 최대 B/중간 상태 생략/WS 보완 '+list(r.buffer935,3));
 ['frame','rtt','gap','move','act'].forEach(function(key,i){
  var v=r[key];if(!Array.isArray(v)||!n(v[0])||n(v[0])==='-')return;
  rows.push(['화면','왕복','수신','이동 확인','기술 확인'][i]+' '+[n(v[0]),n(v[1]),v[0]>=20?n(v[2]):'-',n(v[3])].join('/'))
 });
 if(r.rev906===906&&r.guest)rows.push('비교 가능 공백 '+n(r.count906)+'회');
 var v=r.bad906;
 if(valid906(v))rows.push(['P2P','TURN','RTC','WS'][v.path]+' 종료시점 '+v.at+'ms 수신 '+v.recv+'ms 전송 '+v.send+'ms 화면 '+(v.ticks?Math.max(v.frame,v.tail)+'ms':'-')+' 대기 '+v.waiting+'건');
 report923(r,rows);
 if(Array.isArray(r.byPath)&&r.byPath.length===4)r.byPath.forEach(function(v,i){
  if(Array.isArray(v)&&v.length===4&&n(v[0])!=='-'&&v[0]>0)rows.push(['P2P','TURN','RTC','WS'][i]+' 왕복 '+[v[0],n(v[1]),v[0]>=20?n(v[2]):'-',n(v[3])].join('/'))
 });
 if(valid970(r))r.action970.forEach(function(row,i){
  row.forEach(function(v,j){
   if(v[0])rows.push(['P2P','TURN','RTC','WS'][i]+' '+names970[j]+' 입력→갱신 '+[v[0],v[1],v[0]>=20?v[2]:'-',v[3]].join('/'))
  })
 });
 rows.push('화면 이탈 '+n(r.interrupt)+'회');
 return rows.join('\n')
}
function copy906(r){
 var report=report906(r);
 function done(msg){if(panel906&&last852===r){copyState906=msg;draw()}}
 function fail(){done('복사 불가 · 화면을 캡처하세요')}
 try{navigator.clipboard.writeText(report).then(function(){done('복사 완료')},fail)}catch(e){fail()}
}
function view906(r){
 ocean();rail811(0,58,true);text('끊김 분석',480,26,23);
 btn(19,8,126,40,'‹  돌아가기',function(){panel906=false;draw()},milk,16);
 btn(727,8,197,40,'측정값 복사',function(){copy906(r)},aqua,17);
 var v=r.bad906,ok=valid906(v);
 text(ok?'가장 긴 수신 공백   ·   '+['직결','TURN','RTC 미분류','WS'][v.path]+'   ·   시작 후 '+(v.at/1000).toFixed(1)+'초 시점':r.guest?'상태 수신 기록':'방장 기기 기록',480,99,21,gold);
 var titles=ok?['방장 전송 간격','참가자 수신 간격','구간 내 화면 공백']:['화면 갱신 최대','왕복 시간 중앙값',r.guest?'상태 수신 최대':'화면 이탈'];
 var values=ok?[v.send,v.recv,v.ticks?Math.max(v.frame,v.tail):null]:[r.frame[0]?r.frame[3]:null,r.rtt[0]?r.rtt[1]:null,r.guest?r.gap[0]?r.gap[3]:null:r.interrupt];
 titles.forEach(function(label,i){
  var x=63+i*282;cabin811(x,128,270,119);text(label,x+135,161,19,milk);
  text(values[i]==null?'표본 없음':values[i]+(!ok&&!r.guest&&i===2?'회':'ms'),x+135,207,29,i===1?gold:aqua)
 });
 text(r.rev906===906?summary906(r):'이전 버전 기록입니다. 다음 대전부터 같은 구간의 수치를 비교합니다',480,291,20,milk);
 if(ok)text('비교 가능한 공백 '+r.count906+'회    ·    화면 갱신 '+v.ticks+'회    ·    수신 직전 확인 대기 '+v.waiting+'건',480,335,17,aqua);
 text('같은 경로의 연속 수신만 비교합니다. 화면 이탈 구간은 제외합니다.',480,382,16,'#afcbd3');
 text(copyState906||'복사 내용에는 방 코드와 닉네임이 포함되지 않습니다',480,431,17,gold)
}



function begin852(){
 log852=null;
 if(!online||viewing)return;
 var now=performance.now();
 log852={action970:[0,1,2,3].map(function(){return [[],[],[],[],[]]}),epoch923:0,skip923:0,draw923:[],timing923:[0,1,2,3].map(function(){return [[],[],[]]}),count906:0,long896:[0,0,0],mixed895:[],sent861:0,retries861:0,backups861:0,last861:0,stops861:[],start:now,at:now,path:pathId852(),paths:[0,0,0,0],changes:0,hidden:false,interrupt:0,rtt:[],byPath:[[],[],[],[]],frame:[],gap:[],move:[],act:[],queue:[],peak:0,full:0,held:0,guest:!host,role:side};
 visible852()
}
function visible852(){
 var l=log852;if(!l)return false;
 var hide=unavailable829();
 if(l.hidden!==hide){
  var t=performance.now();
  if(hide){l.paths[l.path]+=Math.max(0,t-l.at);l.interrupt++;l.skip923+=l.draw923.length+l.queue.filter(function(w){return w[2]==='act'}).length;l.draw923=[];l.queue=[]}
  l.hidden=hide;l.at=t;l.draw=l.snap=null;l.visibleAt=t
 }
 return !hide
}
function path852(){
 var l=log852;if(!l)return;
 var p=pathId852();if(p===l.path)return;
 var t=performance.now();
 if(visible852()){
  l.paths[l.path]+=Math.max(0,t-l.at);
  if(p!==2&&l.path!==2)l.changes++
 }
 l.epoch923++;l.break906=true;l.path=p;l.at=t
}
function input852(id,k,stop,counter){
 if(!log852||!visible852())return;
 var l=log852;
 l.peak=Math.max(l.peak,orders.length);
 l.queue.push([id,performance.now(),k===0?'move':'act',!!stop,null,l.epoch923,l.role?4:k===20?0:k===1?1:counter?2:3])
}
// Compare elapsed intervals on each clock, never absolute time across peers.
// Only consecutive regular snapshots permit a sender/receiver comparison.
function gap896(l,t,v){
 var old=l.prev896;
 l.prev896=null;
 if(!v||!Number.isSafeInteger(v.g)||v.g<4096||v.g>=4096*4096)return;
 var id=Math.floor(v.g/4096),sent=v.g%4096;
 l.prev896=id;
 if(l.snap==null||!old||old+1!==id||sent===4095)return;
 var recvMs=Math.round(t-l.snap);
 if(recvMs<250||l.break906)return;
 record906(l,t,sent,recvMs);
 var pair=l.long896;
 pair[0]++;
 if(recvMs>pair[1]){pair[1]=recvMs;pair[2]=sent}
}
function hint896(r){
 var a=r.long896;
 if(!Array.isArray(a)||a.length!==3||!a.every(function(v){return Number.isSafeInteger(v)&&v>=0})||!a[0])return '';
 return '연속 상태 수신 중 최장 간격 '+a[1]+'ms   ·   같은 구간 방장 전송 간격 '+a[2]+'ms'
}


function snapshot852(ack,v,transport){
 var l=log852;if(!l||!visible852())return;
 var t=performance.now();
 if(transport&&transport!==(l.path===3?'WS':'RTC')){
  // An individual fallback packet can arrive on WS without changing the preferred route.
  l.prev896=null
 }else gap896(l,t,v);l.break906=false;l.peak906=l.draws906=0;
 if(l.snap!=null)l.gap.push(t-l.snap);
 l.snap=t;
 if(!Number.isSafeInteger(ack)||ack>seq)return;
 while(l.queue.length&&l.queue[0][0]<=ack){
  var w=l.queue.shift();ack923(l,w,t,transport);l[w[2]].push(t-w[1]);if(w[3])l.stops861.push(t-w[1])
 }
}
function paint852(){
 if(!visible852())return;
 var l=log852,t=performance.now();
 finish923(l,t);frame906(l,t);if(l.draw!=null)l.frame.push(t-l.draw);
 l.draw=t
}
function stats852(a){
 if(!a.length)return [0,0,0,0];
 a.sort(function(x,y){return x-y});
 return [a.length,Math.round(a[Math.ceil(a.length*.5)-1]),Math.round(a[Math.ceil(a.length*.95)-1]),Math.round(a[a.length-1])]
}
function end852(reason){
 var l=log852;if(!l)return;
 var t=performance.now(),visible=visible852();
 if(visible)l.paths[l.path]+=Math.max(0,t-l.at);
 var r={v:1,rev906:906,build907:'9.80.0',count906:l.count906,bad906:l.bad906,long896:l.long896.slice(),mixed895:stats852(l.mixed895),fill853:l.fill853||0,reason:reason,guest:l.guest,role:l.role,paths:l.paths.map(Math.round),changes:l.changes,peak:l.peak,full:l.full,interrupt:l.interrupt,
  pending:l.guest?orders.length:0,silence:l.guest&&visible?Math.round(t-(l.snap==null?(l.visibleAt||l.start):l.snap)):0};
 ['rtt','frame','gap','move','act'].forEach(function(k){r[k]=stats852(l[k])});
 if(l.guest){r.skip923=l.skip923+l.draw923.length+l.queue.filter(function(w){return w[2]==='act'}).length;r.action970=l.action970.map(function(a){return a.map(stats852)});r.timing923=l.timing923.map(function(a){return a.map(stats852)})}
 if(l.guest)r.buffer943=[l.peak943||0,l.defer943||0,l.relay943||0];
 if(!l.guest)r.buffer935=[l.peak935||0,l.skip935||0,l.relay935||0];
 if(l.guest)r.flow861=[l.sent861,l.retries861,l.backups861].concat(stats852(l.stops861));
 if(l.walk875)r.walk875=l.walk875.slice();
 if(!l.guest&&l.stop977)r.stop977=l.stop977;
 r.byPath=l.byPath.map(stats852);log852=null;last852=r;
 try{localStorage.setItem('ew.last852',JSON.stringify(r))}catch(e){}
}
var flowPanel861=false,filter852=-1;
function open852(){panel906=false;copyState906='';panel852=true;flowPanel861=false;filter852=-1;draw()}
function insight852(r){
 if(r.full)return '입력 대기열이 가득 찬 횟수 '+r.full+'회  ·  일부 입력은 전송되지 않았습니다';
 if(r.guest&&r.silence>1000)return '마지막 상태 수신이 끊겼습니다. 상대 기기의 화면 갱신 간격도 확인하세요.';
 if(r.guest&&hint896(r))return hint896(r);
 if(r.frame[3]>=150)return '화면 갱신이 0.15초 이상 멈춘 구간이 있습니다. 통신 수치에도 영향을 줄 수 있습니다.';
 if(r.guest&&r.gap[3]>=250)return '상태 수신이 0.25초 이상 비었습니다. 방장 화면과 통신 경로를 함께 확인하세요.';
 if(r.mixed895&&r.mixed895[0]>0)return '경로가 달라 제외한 왕복 '+r.mixed895[0]+'회   ·   최대 '+r.mixed895[3]+'ms';
 if(r.guest&&r.peak>=14)return '확인을 기다린 입력이 14건 이상 쌓였습니다.';
 return r.guest?'확인은 입력부터 방장 응답까지입니다. 연속 이동은 묶어서 보냅니다.':'상태 수신과 입력 확인 시간은 참가자 기기에서 측정합니다.'
}
function view852(){
 var r=last852;
 if(panel906)return view906(r);
 
 ocean();rail811(0,58,true);text('대전 진단   /   '+(r.guest?'참가자':'방장')+' · '+(r.role?'전략가':'영웅'),480,26,23);
 btn(19,8,126,40,'‹  돌아가기',function(){if(flowPanel861===3)flowPanel861=2;else if(flowPanel861)flowPanel861=false;else panel852=false;draw()},milk,16);
 if(!flowPanel861)btn(161,8,141,40,'끊김 분석',function(){panel906=true;copyState906='';draw()},aqua,17);
 var path=[],labels=['직결','TURN','RTC 미분류','WS'];
 r.paths.forEach(function(n,i){if(n>=50)path.push(labels[i]+' '+(n/1000).toFixed(1)+'초')});
 var choices=[-1];
 if(Array.isArray(r.byPath)&&r.byPath.length===4)r.byPath.forEach(function(v,i){if(Array.isArray(v)&&v.length===4&&v[0])choices.push(i)});
 var multi=choices.length>2,flow=r.guest&&Array.isArray(r.flow861)&&r.flow861.length===7&&r.flow861.every(function(n){return Number.isSafeInteger(n)&&n>=0})?r.flow861:null;
 if(flow&&!flowPanel861)btn(715,8,202,40,"입력 상세  ›",function(){flowPanel861=true;draw()},milk,17);
 if(flow&&flowPanel861){
  if(valid923(r)){
   btn(714,8,205,40,flowPanel861===2?'입력 묶음 보기':'경로별 지연 보기',function(){flowPanel861=flowPanel861===2?true:2;draw()},aqua,17);
   if(flowPanel861===2&&valid970(r))btn(161,8,141,40,'행동별 지연',function(){tail970=false;flowPanel861=3;draw()},aqua,17);
   if(flowPanel861===3&&valid970(r))return view970(r);
   if(flowPanel861===2)return view923(r)
  }
  text("이 기기에서 보낸 입력 묶음",480,91,22,gold);
  var values=flow.slice(0,3);
  values.forEach(function(n,i){var x=70+278*i;cabin811(x,121,262,104);text(["전송 시도","같은 묶음 재시도","WS 보완 전송"][i],x+131,149,18,milk);text(n+"회",x+131,192,29,i===1?gold:aqua)});
  text("재시도와 보완 전송은 서로 겹칠 수 있습니다. 재시도 횟수로 유실률을 알 수 없습니다.",480,254,16,milk);
  cabin811(70,282,818,115);
  text(r.role?"기술·병력 지시 확인":"정지 입력 확인  ·  손 떼기와 중앙 복귀",480,309,20,gold);
  var stats=r.role?r.act:flow.slice(3);
  text(stats[0]?"표본 "+stats[0]+"건    ·    중앙값 "+stats[1]+"ms    ·    "+(stats[0]>=20?"상위 5% "+stats[2]+"ms    ·    ":"")+"최대 "+stats[3]+"ms":"확인된 입력이 없습니다",480,356,20,milk);
  text("확인은 방장 응답이 도착한 시점입니다. 화면 이탈 중 기록은 제외합니다.",480,435,16,aqua);return
 }
 text(path.join('   /   ')||'경로 표본 없음',multi?393:478,84,18,'#ffce54');
 if(multi)btn(705,63,199,39,'왕복  '+(filter852<0?'전체':labels[filter852])+'  ↻',function(){filter852=choices[(choices.indexOf(filter852)+1)%choices.length]},milk,17);
 cabin811(50,107,860,244);
 var x=[368,500,632,795];
 ['표본 수','중앙값','상위 5% 경계','최대'].forEach(function(label,i){text(label,x[i],133,17,'#a2d5dc')});
 text('측정 항목  ·  ms',84,133,17,'#a2d5dc','left');
 var rows=[['화면 갱신 간격','frame'],['상대 왕복 시간','rtt'],['상태 수신 간격','gap'],['이동 확인','move'],['기술·지시 확인','act']];
 rows.forEach(function(row,j){
  var a=j===1&&filter852>=0?r.byPath[filter852]:r[row[1]],y=171+j*38;
  box(75,y-19,810,1,'#376576');text(j===1&&filter852>=0?labels[filter852]+' 왕복 시간':row[0],84,y,19,milk,'left');
  if(!a[0]){text(j>=2&&!r.guest?'참가자 기기에서 측정':'표본 없음',580,y,16,'#afcbd3');return}
  a.forEach(function(v,i){text(i===2&&a[0]<20?'—':String(v),x[i],y,20,i===3?'#ffce54':milk)})
 });
 var details=[['종료','중도 종료','연결 종료'][r.reason],'화면 이탈 '+r.interrupt+'회'];
 if(r.guest){if(r.fill853)details.push('보완 '+r.fill853+'회');details.push('최대 대기 '+r.peak+'건','미확인 '+r.pending+'건','마지막 수신 후 '+r.silence+'ms')}
 text(details.join('   ·   '),480,375,17,milk);
 text(insight852(r),480,407,16,'#a2d5dc');
 if(r.guest&&Array.isArray(r.walk875)&&r.walk875.length===3&&r.walk875.every(function(n){return Number.isSafeInteger(n)&&n>=0&&n<100000})){
  text('직진 표본 '+r.walk875[0]+'프레임    ·    제자리 '+r.walk875[1]+'    ·    역방향 '+r.walk875[2]+'    /    최근 한 판만 기기에 저장',480,440,16,aqua)
 }else text('이 기기에 최근 한 판만 기록   ·   왕복은 같은 경로의 응답만   ·   20개 미만은 상위 5% 생략',480,440,16,'#a2d5dc')
}
