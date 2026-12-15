'use strict';
function classify820(stats){
 var pair=null;
 stats.forEach(function(r){if(r.type==='transport'&&r.selectedCandidatePairId)pair=stats.get(r.selectedCandidatePairId)});
 if(!pair)return 'RTC';
 var l=stats.get(pair.localCandidateId),r=stats.get(pair.remoteCandidateId);
 if(l&&l.candidateType==='relay'||r&&r.candidateType==='relay')return 'TURN';
 var direct=['host','srflx','prflx'];
 return l&&r&&direct.indexOf(l.candidateType)>=0&&direct.indexOf(r.candidateType)>=0?'P2P':'RTC'
}

function channel(event,tv){
var base=/^(127\.0\.0\.1|localhost)$/.test(location.hostname)?location.origin:'https://arena-room.gth3941.workers.dev';
var id='섬'+Math.random().toString(36).slice(2,9),ws,pc,dc,host,code,dead=false,peers=0,ticket,offer=false,queue=[],buffer=[],remote=false,last=0,started=false,setting=false,ice,seen=0;
var onlyWS=tv||/rtpath=ws/.test(location.search),forceTurn=/rtpath=turn/.test(location.search);
function emit(a,b,transport){
 if(dead)return;
 if(transport)event(a,b,transport);else event(a,b);
 if(a==='path')route895(b==='RTC'&&mode895!=='WS'?mode895:b);
 if(a==='ice820'&&mode895!=='WS'&&b!=='RTC'){
  var initial=mode895==='RTC';
  if(initial)mode895=b;
  else if(mode895!==b){route895(b);probe895()}
 }
}
function post(m){if(ws&&ws.readyState===1&&ws.bufferedAmount<180000){ws.send(JSON.stringify(m));return 'WS'}}
function relay(a){return post({t:'relay',data:a})}
var bypass820=false,reading820=false,lastStats820=0;
// Only accept echoes of probes actually dispatched on the current path.
// Date.now remains the wire token for older peers. Elapsed time is monotonic.
var probes895=[],serial895=0,mode895='WS',epoch895=0,active895=false;
function reset895(){
 probes895=[];epoch895++
}
function visible895(){
 reset895();
 if(!document.hidden){emit('reset895',0);probe895()}
}
function probe895(){
 if(!started||tv||dead||typeof document!=='undefined'&&document.hidden)return;
 var id=serial895=Math.max(Date.now(),serial895+1),at=performance.now();
 var used=send({ping:id});
 if(!used)return;
 probes895.push({id:id,at:at,path:used});
 if(probes895.length>8)probes895.shift()
}
function route895(next){
 if(mode895===next)return;
 mode895=next;reset895();
 emit('reset895',0);
 if(next==='WS'||next==='RTC')probe895()
}
function echo895(id,path){
 var i=0;
 while(i<probes895.length&&probes895[i].id!==id)i++;
 if(i===probes895.length)return;
 var q=probes895.splice(i,1)[0],ms=performance.now()-q.at;
  if(ms<0||ms>10000||typeof document!=='undefined'&&document.hidden)return;
 if(path!==q.path||path!==(mode895==='WS'?'WS':'RTC')){
  emit('mixed895',Math.round(ms));return
 }
 probes895.splice(0,i);
 emit('rtt',Math.round(ms))
}
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('visibilitychange',visible895);active895=true
}


function inspect820(){
 if(!pc||!pc.getStats||!dc||dc.readyState!=='open'||dead||bypass820||reading820)return;
 var epoch=epoch895;reading820=true;lastStats820=Date.now();
 try{pc.getStats().then(function(stats){if(epoch===epoch895&&!dead&&!bypass820&&dc.readyState==='open')emit('ice820',classify820(stats))}).catch(ignore).then(function(){reading820=false})}catch(e){reading820=false}
}
function path820(force){bypass820=force;emit('path',!force&&dc&&dc.readyState==='open'?'RTC':'WS');if(!force)inspect820()}
// Only the host's replaceable scheduled state samples this queue.
function backlog935(){
 var rtc=!bypass820&&dc&&dc.readyState==='open';
 return [rtc?1:0,rtc?dc.bufferedAmount:ws&&ws.readyState===1?ws.bufferedAmount:0,ws&&ws.readyState===1?ws.bufferedAmount:-1]
}
function send(a){if(!bypass820&&dc&&dc.readyState==='open'&&dc.bufferedAmount<24000){try{dc.send(JSON.stringify(a));return 'RTC'}catch(e){}}return relay(a)}
function receive(m,path){if(!m||dead)return;if(m.sig){signal(m.sig);return}
 if(m.ping){send({pong:m.ping});return}
 if(m.pong){echo895(m.pong,path);return}
 emit('data',m,path)
}
// A late /ice reply may arrive after STUN has started. Keep the same
// SCTP channel. Only the offerer may restart ICE, at most once per room.
var late953=false,asked953=false,restarted953=false,stable953=false,permit953=false;
function connected953(){
 return dead||!pc||bypass820||dc&&dc.readyState==='open'||pc.connectionState==='connected'||pc.iceConnectionState==='connected'||pc.iceConnectionState==='completed'
}
function recover953(){
 if(!host||!stable953||!permit953||restarted953||!(asked953||late953)||connected953()||pc.signalingState!=='stable')return;
 restarted953=true;
 pc.createOffer({iceRestart:true}).then(function(s){
  if(connected953())return;
  return describe(s)
 }).catch(ignore)
}
function lateIce953(data){
 if(connected953()||!pc.setConfiguration||!data||!Array.isArray(data.iceServers))return;
 if(!data.iceServers.some(function(s){return s&&[].concat(s.urls).some(function(u){return /^turns?:/i.test(u)})}))return;
 try{pc.setConfiguration({iceServers:data.iceServers,iceTransportPolicy:forceTurn?'relay':'all'})}catch(e){return}
 late953=true;
 if(host)recover953();else relay({sig:{late953:true}})
}
function signal(a){
 if(onlyWS)return;
 if(!pc||!ice){queue.push(a);return}
 if(a.late953===true){if(host){asked953=true;recover953()}return}
 if(a.c){if(remote)pc.addIceCandidate(a.c).catch(ignore);else buffer.push(a.c);return}
 if(!a.s||a.s.type!==(host?'answer':'offer'))return;
 remote=false;pc.setRemoteDescription(a.s).then(function(){if(dead)return;remote=true;buffer.splice(0).forEach(function(c){pc.addIceCandidate(c).catch(ignore)});if(!host)return pc.createAnswer().then(describe);stable953=true;recover953()}).catch(ignore)
}
function ignore(){}
function describe(s){if(dead)return;return pc.setLocalDescription(s).then(function(){if(!dead)relay({sig:{s:s}})})}
function direct841(m){
 if(dead||!dc||dc.readyState!=='open'||dc.bufferedAmount>16384)return false;
 try{dc.send(JSON.stringify(m));return true}catch(e){return false}
}
function bind(c){dc=c;c.onmessage=function(e){var m;try{m=JSON.parse(e.data)}catch(e2){return}if(m&&m.test841){if(c===dc)emit('probe841',m);return}if(c===dc)receive(m,"RTC")};c.onopen=function(){if(!bypass820){emit('path','RTC');inspect820()}};c.onclose=function(){emit('path','WS')}}
function connect(){
 if(setting||onlyWS||!window.RTCPeerConnection)return;setting=true;
 var request953=fetch(base+'/ice',{cache:'no-store',headers:ticket?{Authorization:'Bearer '+ticket}:{}}).then(function(r){return r.json()}).catch(ignore);
 var timeout953={};
 Promise.race([request953,new Promise(function(done){setTimeout(function(){done(timeout953)},1250)})]).then(function(data){
 if(dead)return;
 // Use the same public STUN fallback as arena-room when the ticket response
 // is late. Never invent TURN credentials, retry issuance, or override relay-only.
 var servers=data&&Array.isArray(data.iceServers)?data.iceServers:[];
 if(!servers.length&&!forceTurn)servers=[{urls:['stun:stun.cloudflare.com:3478']}];
 pc=new RTCPeerConnection({iceServers:servers,iceTransportPolicy:forceTurn?'relay':'all'});
 pc.onicecandidate=function(e){if(e.candidate)relay({sig:{c:e.candidate}})};
 pc.ondatachannel=function(e){bind(e.channel)};
 if(data===timeout953)request953.then(lateIce953).catch(ignore);
 if(host)setTimeout(function(){permit953=true;recover953()},forceTurn?0:3000);
 ice=true;queue.forEach(signal);queue=[];
 if(host){bind(pc.createDataChannel('tide',{ordered:false,maxRetransmits:0}));return pc.createOffer().then(describe)}
 }).catch(ignore)
}
function join(c){
 if(dead)return;
 code=c;emit('code',code);
 ws=new WebSocket(base.replace(/^http/,'ws')+'/ws?code='+encodeURIComponent(c)+'&id='+encodeURIComponent(id)+'&cid='+id.slice(1)+Date.now()+'&v=ew2-820'+(tv?'-tv':''));
 ws.onmessage=function(e){
 var m=JSON.parse(e.data);if(dead)return;
 if(m.t==='welcome'){host=m.host===m.you;ticket=m.iceTicket;emit('host',host)}
 if(m.t==='err'||m.t==='error')return emit('fail','입장 실패 · 방 코드와 버전을 확인하세요');
 if(m.t==='relay'){receive(m.data,"WS");return}
 if(m.t==='start'&&!started){started=true;emit('start',m.seed);probe895()}
 if(m.peers){peers=m.peers.length;if(peers===2&&!offer){offer=true;connect();emit('paired');post({t:'ready',ready:true})}
 else if(peers<2&&offer)emit('fail','상대가 섬을 떠났습니다')}
 };
 ws.onclose=function(){emit('fail','연결이 끊어졌습니다')};
 ws.onerror=function(){emit('fail','서버에 연결할 수 없습니다')}
}
function rooms(opts){return fetch(base+'/rooms',opts||{cache:'no-store'}).then(function(r){if(!r.ok)throw Error('room');return r.json()})}
function available(m,name,limit){
 var list=m.rooms.filter(function(r){return r.name===name&&/^[A-Z0-9]{4,8}$/.test(r.code)&&(!limit||r.code<limit)}).sort(function(a,b){return b.createdAt-a.createdAt}).slice(0,6);
 function next(){
 if(dead||offer||!list.length)return Promise.resolve(null);
 var r=list.shift();
 return fetch(base+'/room?code='+r.code,{cache:'no-store'}).then(function(response){return response.json()}).then(function(t){return !t.startedAt&&t.members&&t.members.length===1?r.code:next()},next)
 }
 return next()
}
function converge(name){
 if(dead||offer||!host||seen++>=3)return;
 rooms().then(function(m){return available(m,name,code)}).then(function(other){
 if(!other||dead||offer)return;
 var previous=ws;previous.onclose=previous.onerror=previous.onmessage=null;post({t:'bye'});previous.close();join(other)
 }).catch(ignore)
}
function open(mode,c){
 if(mode==='join')return join(c);
 var name=tv?'tide820-view':mode==='rank'?'tide820-ranked':mode==='quick'?'tide820':'tide820-private';
 (mode==='quick'||mode==='rank'?rooms():Promise.resolve({rooms:[]})).then(function(m){
 if(dead)return;
 return available(m,name).then(function(found){if(dead)return;if(found)return join(found);
 return rooms({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:id,mode:'duel',name:name})}).then(function(r){if(!r.code)throw Error('room');join(r.code);if(mode==='quick'||mode==='rank')[1800,4700,10000].forEach(function(t){setTimeout(function(){converge(name)},t)})})})
 }).catch(function(){emit('fail','방을 열지 못했습니다')})
}

var pulse=setInterval(function(){if(dead)return;if(started&&!tv){if(Date.now()-lastStats820>=6000)inspect820();probe895();}post({t:'ping',n:++last})},2000);
return {backlog935:backlog935,direct841:direct841,path820:path820,open:open,send:send,sure:relay,close:function(){dead=true;reset895();if(active895)document.removeEventListener('visibilitychange',visible895);clearInterval(pulse);post({t:'bye'});if(ws)ws.close();if(pc)pc.close()}}
}
