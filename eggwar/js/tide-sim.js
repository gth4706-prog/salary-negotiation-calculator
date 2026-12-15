'use strict';
var Tide=(function(){
var jobs=[
 ['파도 검사','회전 베기','주변의 적을 밀어내며 피해를 줍니다','근접  ·  세 번째 공격이 강해집니다',520,112,20,15],
 ['갈매기 궁수','관통 사격','조준한 방향으로 적을 꿰뚫습니다','원거리  ·  거리를 벌려 연속 사격',378,276,14,16],
 ['서리 마법사','얼음 폭풍','표적 주변에 피해를 주고 둔화시킵니다','광역  ·  기본 공격도 주변에 적중',402,215,21,23],
 ['갑판 격투가','흡수 강타','가까운 적을 강타하고 체력을 회복합니다','근접  ·  빠른 연타와 체력 회복',545,92,13,10],
 ['돌격 선장','총돌격','아군 전원이 영웅을 향해 돌진합니다','기동  ·  돌진 중 첫 충돌로 피해',365,138,18,32],
 ['철갑 선장','철벽 진형','잠시 아군이 받는 피해를 절반으로 줄입니다','방어  ·  체력이 가장 높은 선장',435,110,18,35],
 ['구조 선장','긴급 치료','선장 최대 86 · 선원마다 최대 51 회복','지원  ·  선원들이 쓰러지기 전에 치료',338,175,13,34],
 ['화약 선장','연쇄 폭발','영웅 주변에 세 번 폭발을 일으킵니다','지역 장악  ·  적의 퇴로를 차단',326,210,18,34]
];
function d(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function bound(a,l,h){return Math.min(h,Math.max(l,a))}
function unit(id,x,y,m){return {id:id,x:x,y:y,hp:m,max:m,dx:0,dy:0,atk:0,wind:0,stun:0,slow:0,hit:0,sw:0,mark:0}}
var army=[
 ['방패수',3,235,87,11,33],['돌격수',2,129,81,12,25],['활잡이',3,125,204,10,35],['의무관',4,115,154,5,46],['거인',8,488,141,31,39]
];
var talents=[
 [['쌍날','공격 +16%'],['갑각','피해 −22%'],['바람','공속 +25%']],
 [['연쇄','주변 추가타'],['흡혈','피해 6.5% 회복'],['가속','회피 대기 −41%']],
 [['일격','강타 +65%'],['불사','치명상 1회 버팀'],['각성','필살기 즉시 충전']]
];
function crew819(s){
 if(!s.trip||!s.trip.k||s.bossUsed||s.teams[4].hp)return null;
 var a=s.teams.slice(0,4).filter(function(u){return u.hp&&u.rank===2});
 if(s.link819)return [s.teams[s.link819.i],s.teams[s.link819.j]];
 if(a.length<2)return null;
 var near=Infinity,pair;
 a.forEach(function(u,i){a.slice(i+1).forEach(function(v){var len=d(u,v);if(len<near){near=len;pair=[u,v]}})});
 return pair
}
function traits819(pair){return (1<<pair[0].kind)|(1<<pair[1].kind)}
function twins(s){
 if(s.t<300)return null;
 var pair=crew819(s);
 return pair&&pair[0].hp&&pair[1].hp&&d(pair[0],pair[1])<98?pair:null
}
function cancel819(s){
 if(!s.link819)return;
 s.link819=null;s.release819=s.t+45
}
function rendezvous819(s){
 var link=s.link819;if(!link)return;
 var a=crew819(s);
 if(!a||a.some(function(u,i){return !u.hp||u.rank!==2||u.id!==link.ids[i]})||s.t>link.end){cancel819(s);return}
 if(s.t<300||s.energy<2||s.trip.crab&&s.trip.crab.due)return;
 if(twins(s)){order(s,1,[21,0,0]);return}
 var x=(a[0].x+a[1].x)/2,y=(a[0].y+a[1].y)/2;
 a.forEach(function(u){if(!u.stun){u.mark=u.rush=u.wind=0;toward(u,{x:x,y:y},5.6)}})
}
function pulse819(s){
 var u=s.teams[4],m=u.fused;
 if(!m||!u.hp||s.over)return;
 if((m&8)&&s.t>=u.healAt){
  var weak=targets(s).filter(function(v){return v.hp<v.max&&d(v,u)<240}).sort(function(a,b){return a.hp/a.max-b.hp/b.max})[0];
  if(weak){u.healAt=s.t+60;var n=Math.min(38,weak.max-weak.hp);weak.hp+=n;s.healed819={t:s.t,x:weak.x,y:weak.y,n:n}}
 }
}

function lane846(u,target){
 var dx=target.x-u.x,dy=target.y-u.y,l=Math.hypot(dx,dy);
 if(l<1){dx=u.x>480?-1:1;dy=0;l=1}
 dx/=l;dy/=l;
 var range=Math.min(264,dx?(dx>0?829-u.x:134-u.x)/dx:264,dy?(dy>0?338-u.y:106-u.y)/dy:264);
 return {x:u.x+dx*range,y:u.y+dy*range}
}
function danger846(s){
 var u=s.teams[1],a=u.line846;
 return !!(a&&u.hp&&segment816(s.hero,u.x,u.y,a.x,a.y)<=38)
}
function rush846(s,u,h){
 var a=u.line846;
 if(s.t<a.live)return;
 var x=u.x,y=u.y;
 toward(u,a,22);
 var hit=segment816(h,x,y,u.x,u.y)<=38;
 if(hit||d(u,a)<1||s.t>=a.live+12){
  u.line846=null;u.rush=0;u.atk=15;
  var n=hit?hurt(s,h,u,32,false,5):0;
  if(n){h.slow=Math.max(h.slow,18);u.sw=6}
  else if(hit&&h.roll){s.power=Math.min(100,s.power+12)}
  s.result846={t:s.t,x:u.x,y:u.y,n:n,slip:!!(hit&&h.roll&&!n)}
 }
}
function recruit(s,i,x,y){
 var u=s.teams[i],z=army[i],h=s.hero;
 if(u&&u.hp&&u.line846)return;
 if(!z||s.energy<z[1]||i===4&&(s.t<(s.trip&&s.trip.k?450:900)||s.bossUsed)||u.hp&&u.rank>=2)return;
 s.energy-=z[1];s.calls++;
 if(u.hp){u.rank=2;u.max+=Math.round(z[2]*.65);u.hp=Math.min(u.max,u.hp+z[2]);u.pop=18;return}
 if(i===4)s.bossUsed=true;
 var p=unit(u.id,bound(x,404,813),bound(y,113,328),z[2]);p.kind=i;p.rank=1;p.pop=18;p.atk=12;
 if(i===1){
  p.rush=27;
  if(s.lane846&&!s.trip){var lane=lane846(p,h);lane.live=s.t+42;lane.lock=s.t+26;if(s.receipt847)lane.id=s.calls;p.line846=lane}
 }
 s.teams[i]=p
}
function choose(s,i,level){
 if(!s.offer||s.path.length!==level||i<0||i>2||i!==(i|0))return;
 s.path.push(i);s.offer=0;
 if(level===2&&i===1)s.revive=true;
 if(level===2&&i===2)s.power=100;
 if(level===1&&i===2)s.cd[0]=0;
 if(!s.run822){
  var old=s.hero.hp;
  s.hero.hp=Math.min(s.hero.max,old+Math.floor(s.hero.max*.1));
  if(opening909(s)&&s.hero.hp>old)s.duel.heal909=[s.t,s.hero.hp-old]
 }
}
function speed825(u,c){return (u.field866?.86:.92)*(u.slow?1.45:u===c?2.35:u.kind===1?4.6:u.fused&2?5.6:3.25)}
function slots825(a,x,y){
 // Front line faces the opposing hero's spawn. Translate as a group at the shore.
 var front=a.filter(function(u){return u.kind!==2&&u.kind!==3});
 var rear=a.filter(function(u){return u.kind===2||u.kind===3});
 var half=front.length&&rear.length?42:0,h=(Math.max(front.length,rear.length)-1)*36;
 x=bound(x,134+half,829-half);y=bound(y,106+h,338-h);
 return a.map(function(u){
  var row=front.indexOf(u)>=0?front:rear;
  return {x:x+(row===front?-half:half),y:y+72*(row.indexOf(u)-(row.length-1)/2)}
 })
}
function redirect825(u){
 if(u.line846)u.line846=null;
 u.rush=0;u.extra825=65;
 if(u.wind){u.wind=0;u.atk=Math.max(u.atk,5)}
}
// Shore orders are confined to the second wave of solo defence.
function runner859(s){
 var a=s.trip,h=a&&a.port859;
 if(s.over||!a||!a.k||!h||h.end||h.due<=s.t)return null;
 var pick=null,time=Infinity;
 s.teams.forEach(function(u){
  if(!u.hp)return;
  var t=Math.ceil(Math.max(0,d(h,u)-54)/(u.slow?3.5:7))+u.stun;
  if(t<time){time=t;pick=u}
 });
 return pick
}
function send859(s){
 var u=runner859(s);if(!u)return;
 var h=s.trip.port859;
 if(h.runner>=0&&s.teams[h.runner].hp&&s.teams[h.runner].sent859===h.sent&&s.teams[h.runner].tx===h.x&&s.teams[h.runner].ty===h.y)return;
 if(s.link819&&(s.link819.i===u.kind||s.link819.j===u.kind))cancel819(s);
 redirect825(u);u.tx=h.x;u.ty=h.y;u.mark=h.due-s.t+1;
 h.runner=u.kind;h.sent=s.t;u.sent859=s.t
}
function harbor859(s){
 var a=s.trip,h=a.port859;if(!h||h.end||s.over)return;
 var u=s.teams[h.runner];
 if(u&&(!u.hp||u.sent859!==h.sent||u.tx!==h.x||u.ty!==h.y))h.runner=-1;
 var guard=s.teams.filter(function(v){return v.hp&&d(h,v)<=54})[0];
 h.progress=guard?h.progress+1:0;
 if(h.progress>=15){
  h.saved=true;h.end=s.t;h.guard=guard.kind;a.raid857=s.t;
  s.energy=Math.min(10,s.energy+2);
  if(h.runner>=0)u.mark=0;
  s.hero.stun=Math.max(18,s.hero.stun);return
 }
 if(s.t>=h.due){
  if(h.runner>=0)u.mark=0;
  h.lost=true;h.end=s.t;
  if(h.training){
   if(s.chief.hp>1)h.penalty=hurt(s,s.chief,s.hero,Math.min(s.chief.hp-1,Math.ceil(s.chief.max*.22)),false,5,true,false,5);
   return
  }
  s.over=1;s.reason='항구 점령'
 }
}

function route858(s,a){
 var strength=[0,0];
 s.teams.forEach(function(u){
  if(!u.hp)return;
  for(var i=0;i<2;i++){
   var dist=d(u,{x:i?554:410,y:a.lane});
   if(dist<142)strength[i]+=(dist<78?2:1)*(u.rank===2?2:1)
  }
 });
 a.scout858=strength;
 if(strength[0]!==strength[1])a.flank857=strength[0]>strength[1]
}
function post857(s,i){
 var a=s.trip;
 if(s.over||!a||!a.k||!a.wave||!(a.land>s.t)||i!==0&&i!==1)return null;
 var x=i?554:410,y=a.lane;
 var pick=null,score=Infinity;
 s.teams.forEach(function(u){
  if(!u.hp)return;
  var back=u.kind===2||u.kind===3;
  var ticks=Math.ceil(Math.max(0,d(u,{x:x,y:y})-61)/(u.slow?2.18:7))+u.stun;
  var cost=ticks+(back!==!!i?90:0)+(ticks>=a.land-s.t?200:0);
  if(cost<score){score=cost;pick={id:u.kind,x:x,y:y,ticks:ticks,fit:back===!!i}}
 });
 return pick
}
function send857(s,i){
 var a=s.trip,p=post857(s,i);if(!p)return;
 var u=s.teams[p.id],old=a.post857,ox=u.x,oy=u.y;
 if(old){
  var prev=s.teams[old.id];
  if(prev.hp&&prev.post857===old.t&&prev.tx===old.x&&prev.ty===old.y){
   if(old.mode===i&&old.id===p.id)return;
   if(old.id===p.id){ox=old.ox;oy=old.oy}
   prev.tx=old.ox;prev.ty=old.oy;prev.mark=Math.max(1,a.land-s.t);delete prev.post857
  }
 }
 if(s.link819&&(s.link819.i===p.id||s.link819.j===p.id))cancel819(s);
 redirect825(u);u.tx=p.x;u.ty=p.y;u.mark=a.land-s.t+4;
 a.post857={ox:ox,oy:oy,id:p.id,x:p.x,y:p.y,mode:i,t:s.t,fit:p.fit};
 u.post857=s.t
}
function holds857(s){
 var a=s.trip,p=a&&a.post857,u=p&&s.teams[p.id];
 return !!(p&&u.hp&&u.post857===p.t&&u.tx===p.x&&u.ty===p.y&&d(u,p)<=62)
}
function cover857(s){
 var a=s.trip,p=a&&a.post857,u=p&&s.teams[p.id];
 if(!a||!a.k||!a.wave||!a.land)return;
 if(a.land>s.t&&p&&(!u.hp||u.post857!==p.t||u.tx!==p.x||u.ty!==p.y)){a.post857=null;return}
 if(!a.salvo857||a.salvo857.due!==s.t)return;
 var v=a.salvo857;
 v.n=hurt(s,s.hero,{id:v.source,x:v.ox,y:v.oy},Math.ceil(s.hero.max*v.factor),false,7,true,false,4);
 v.at=s.t;v.x=s.hero.x;v.y=s.hero.y
}

function command(s,k,x,y){
 if(k>=5&&k<=9){recruit(s,k-5,x,y);return}
 if(k===10){
 var a=s.teams.filter(function(u){return u.hp}),slots=slots825(a,x,y);
 a.forEach(function(u,i){
 redirect825(u);var f=y===1?6.283*i/a.length:0;
 u.tx=bound(y===1?s.hero.x+85*Math.cos(f):y===2?s.chief.x+67*Math.cos(6.283*i/a.length):slots[i].x,134,829);
 u.ty=bound(y===1?s.hero.y+74*Math.sin(f):y===2?s.chief.y+67*Math.sin(6.283*i/a.length):slots[i].y,106,338);
 u.mark=105;if(s.trip&&s.trip.k&&y===2)Formation.rally(s,u)
 });return
 }
 if(k>=11&&k<=15){var u=s.teams[k-11];
 if(u&&u.hp&&u.line846){
  var a=u.line846;
  if(s.t<a.lock){
   var end=lane846(u,{x:x,y:y});a.x=end.x;a.y=end.y;a.aimed=true
  }
  return
 }if(u&&u.hp){redirect825(u);u.tx=bound(x,134,829);u.ty=bound(y,106,338);u.mark=120}}
}
function threshold(s){return (s.trip&&!s.trip.k?[130,550,1190]:[130,405,825])[s.path.length]||1}
function phase(s){
 var h=s.hero;
 if(s.t%53===0&&s.energy<10)s.energy++;
 if(s.t===(s.trip&&s.trip.k?450:900))s.energy=10;
 if(s.t===1950){s.energy=10;s.power=100}
 if(s.hunt814&&s.path.length<3&&s.xp>=threshold(s)){s.offer=s.t;choose(s,(s.duel?[0,2,2]:[0,0,2])[s.path.length],s.path.length);s.grew=s.t}
 if(!s.hunt814&&!s.offer&&s.path.length<3&&s.xp>=threshold(s))s.offer=s.t;
 if(s.fleet866&&s.offer)choose(s,[2,1,0][s.path.length],s.path.length);
 if(s.offer&&s.t-s.offer>=210)choose(s,h.hp<h.max*.45?1:0,s.path.length);
 if(s.map===1&&s.t%300===0)s.blasts.push([480,220,38,111,27,1]);
 if(s.map===2&&s.t%240===0)targets(s).concat(h).forEach(function(u){if(d(u,{x:480,y:224})<113)u.hp=Math.min(u.max,u.hp+(u===h?recovery882(s,Math.ceil(u.max*.08)):Math.ceil(u.max*.08)))})
}
function herb882(s){
 if(s.fleet866&&col884(s.fleet866[3])===3)s.herb882={due:0,next:0,cut:0,end:0,total:0,count:0,marks:[]}
}
function recovery882(s,n){
 var gain=s.herb882&&s.herb882.cut>s.t?Math.round(n*.45):n;
 if(s.observe902&&gain<n){
  var room=Math.max(0,s.hero.max-s.hero.hp);
  s.observe902(Math.min(room,n)-Math.min(room,gain))
 }
 return gain
}
function gain933(s,v,n){
 if(!s.fleet866||n<=0)return;
 var a=s.g933||(s.g933=[]),k=v===s.chief?4:v.kind;
 if(highlights944.has(s))note944(s,3,'heal',n,k);
 for(var i=0;i<a.length;i+=3)if(a[i+1]===k){
  a[i+2]=n+(a[i]===s.t?a[i+2]:0);a[i]=s.t;return
 }
 a.push(s.t,k,n)
}
function bloom882(s){
 var a=s.herb882,u=s.teams[3],h=s.hero;
 if(!a)return;
 if(!u.hp||u.stun){a.due=0;return}
 if(a.next>s.t&&!a.due)return;
 var near=targets(s).filter(function(v){return v!==u&&v.hp<v.max&&d(u,v)<=175});
 if(!a.due){
  if(near.length<2&&!(near.length&&d(u,h)<=175))return;
  a.due=s.t+15;a.next=s.t+420;return
 }
 if(s.t<a.due)return;
 a.due=0;a.count++;a.end=s.t+21;a.marks=[];
 near.forEach(function(v){
  var n=Math.min(36,v.max-v.hp);v.hp+=n;review869(s)[2]+=n;a.total+=n;gain933(s,v,n);
  a.marks.push(v===s.chief?4:v.kind)
 });
 if(d(u,h)<=175&&!h.inv&&!h.roll)a.cut=s.t+135
}
function support(s,u){
 if(u.kind!==3)return false;
 var a=targets(s).filter(function(p){return p.hp<p.max&&p!==u}).sort(function(p,q){return p.hp/p.max-q.hp/q.max});
 if(!a.length)return false;
 if(!u.mark&&d(u,a[0])>168)toward(u,a[0],2.8);
 if(!u.atk&&d(u,a[0])<=185){u.atk=45;u.sw=7;var old869=a[0].hp;a[0].hp=Math.min(a[0].max,a[0].hp+(u.rank===2?34:s.herb882?16:22));if(s.fleet866){review869(s)[2]+=a[0].hp-old869;gain933(s,a[0],a[0].hp-old869)}}
 return true
}

// One integer per sailor. Legacy plans keep all five cell indices.
function point884(n){
 if(n<12)return {x:480+n%4*111,y:137+Math.floor(n/4)*91};
 return {x:460+(n-100000)%377,y:124+Math.floor((n-100000)/377)}
}
function pack884(p){return 100000+(p.y-124)*377+p.x-460}
function col884(n){return n<12?n%4:bound(Math.round((point884(n).x-480)/111),0,3)}
function valid884(a){
 for(var i=0;i<5;i++){
  var n=a[i];
  if(!Number.isInteger(n)||n<100000||n>=100000+377*209)return false;
  for(var j=0;j<i;j++)if(d(point884(n),point884(a[j]))<54)return false
 }
 return true
}

function valid866(a){
 if(!Array.isArray(a)||a.length!==5)return false;
 if(a[0]>=100000)return valid884(a);
 for(var i=0;i<5;i++)if(a[i]!== (a[i]|0)||a[i]<0||a[i]>=12||a.indexOf(a[i])!==i)return false;
 return true
}
function wing901(a){
 return Math.abs(point884(a[2]).y-point884(a[3]).y)>=192
}
// Steer within the old travel budget. A stationary unit can peel away at walking speed.
function flank901(s,u,x,y){
 var c=s.chief,h=s.hero,k=u.kind,other=s.teams[k===2?3:2];
 if(!other.hp||u.rush||u.wind||u.stun||u.mark||k===3&&s.herb882&&s.herb882.due)return;
 var sign=point884(s.fleet866[k]).y<228?-1:1;
 var gap=(u.y-c.y)*sign;
 if(d(h,c)<160||d(h,u)<120||gap>=90||k===3&&d(u,c)>155||k===2&&d(u,h)>247)return;
 var dx=u.x-x,dy=u.y-y,step=Math.hypot(dx,dy),push=Math.min(u.slow?.6:1.35,90-gap);
 if(sign*dy>=push)return;
 u.x=x;u.y=y;move(u,dx,dy+sign*push,Math.max(step,push))
}


// One target list drives both the fleet skill preview and damage.
function aim901(s,x,y){
 var h=s.hero,t=nearest(s),r=s.role,list=targets(s);
 x=Math.round(x);y=Math.round(y);
 var len=Math.hypot(x,y),manual=!!s.aim901&&len>=7,v=facing(s,x,y,2);
 var p={x:h.x,y:h.y,r:[161,430,124,144][r],ids:[],dx:v.x,dy:v.y,manual:manual};
 if(r===2){
  if(manual){
   var dist=319*Math.min(1,len/36);
   p.x=bound(h.x+v.x*dist,95,865);p.y=bound(h.y+v.y*dist,100,351)
  }else{
   p.x=t.x;p.y=t.y;if(d(h,t)>=320)return p
  }
 }
 if(r===3&&manual){
  var best=0;t=null;
  list.forEach(function(u){
   var l=d(h,u),z=((u.x-h.x)*v.x+(u.y-h.y)*v.y)/(l||1);
   if(!u.inv&&l<144&&z>best){t=u;best=z}
  })
 }
 list.forEach(function(u){
  if(u.inv)return;
  if(r===0?d(h,u)<161:r===1?inline(h,u,v):r===2?d(p,u)<124:u===t&&d(h,u)<144)p.ids.push(u.id)
 });
 return p
}

// Read-only projection for a fleet roll. Freeze other units at their visible positions.
function landing961(s,x,y){
 if(!s.fleet866||s.over||s.intro866||s.cd[0]||s.lunge||!s.hero.hp||s.hero.roll)return null;
 var h=Object.create(s.hero),v=facing(s,Math.round(x),Math.round(y),1),path=[],ids=[];
 for(var i=0;i<6;i++){move(h,v.x*22,v.y*22,22);path.push({x:h.x,y:h.y})}
 if(s.aim901&&(s.role===0||s.role===3)&&s.cd[1]<=6&&!(s.reply866>s.t+6)){
  var view=Object.create(s);view.hero=h;ids=aim901(view,0,0).ids
 }
 return {x:h.x,y:h.y,path:path,ids:ids}
}
function deploy866(s,a,allowBrace,modern){
 if(!valid866(a)||s.t||s.fleet866||s.trip)return false;
 if(modern!==false){s.aim901=true;if(wing901(a))s.wing901=true}
 if(allowBrace!==false&&line900(a))s.brace900=true;
 s.fleet866=a.slice();s.intro866=90;s.energy=20;s.hero.x=173;s.hero.field866=1;
 a.forEach(function(cell,i){
  if(i<4)recruit(s,i,600,225);
  var u=i===4?s.chief:s.teams[i],point=point884(cell);
  u.field866=1;u.x=point.x;u.y=point.y;
  u.pop=u.rush=0;u.atk=0;
  u.max=u.hp=i===4?Math.round(jobs[4+s.cap][4]*5):[360,185,170,152][i];
 });
 s.energy=0;s.calls=0;s.windTicks=12;return true
}
function fleetTick866(s){
 clock894(s);
 bloom882(s);
 var h=s.hero,c=s.chief,t=s.t-90;
 if(s.dodge867&&s.dodge867[0]<=s.t){
  reward854(s,h,{id:s.dodge867[1]});
  delete s.dodge867
 }
 if(t>50&&!s.cd[3]&&(d(h,c)<296||t>130||s.cap===2))order(s,1,[3,0,0],fleetTick866);
 
 var p=pattern867(s.fleet866),cycle=t%144;
 if(t<144)return;
 if(!cycle)review869(s)[6]++;
 if(!cycle)s.blasts.push([bound(h.x+h.dx*38,95,865),bound(h.y+h.dy*38,100,351),25,86,p[1],0,0,25,1]);
 if(cycle===p[0])s.blasts.push([h.x,h.y,24,p[3],p[2],0,0,24,2])
}
function pattern867(a){
 var col=col884(a[2]);
 if(a[2]>=100000){
  var depth=bound((point884(a[2]).x-480)/111,0,3),lo=Math.min(2,Math.floor(depth)),p=pattern867([0,0,lo]),q=pattern867([0,0,lo+1]);
  return p.map(function(v,i){return Math.round(v+(q[i]-v)*(depth-lo))})
 }
 return col===0?[18,26,20,72]:col===1?[21,22,24,80]:col===2?[24,16,32,86]:[29,14,36,91]

}
function make(p,q,map){
 var h=unit(3,260,228,jobs[p][4]);h.roll=0;h.inv=0;h.combo=0;
 h.hp=h.max=Math.round(h.hp*2.3);return {t:0,role:p,cap:q,hero:h,chief:unit(2,703,225,jobs[4+q][4]*8),teams:[0,1,4,5,6].map(function(id){return unit(id,623,220,0)}),map:map===1||map===2?map:0,energy:6,xp:0,path:[],offer:0,calls:0,cd:[0,0,0,0],fx:[],blasts:[],seq:0,lock:-1,guard:0,power:0,over:0,reason:'',damage:[0,0],rage:0}
}
function targets(s){return s.teams.concat(s.chief).filter(function(u){return u.hp>0})}
// First island: named layouts; the route is stored in the replay state.
function island(s,route){
 var h=s.hero,c=s.chief,g=s.teams[0],r=route%3;
 s.duel={route:r,n:0,evades:0,traps:0,clean:0,attacks:0,
  barrels:[{x:635,y:[235,407,310][r]},{x:950,y:[438,220,475][r]}]};
 h.wide=c.wide=g.wide=true;h.y=335;h.x=216;
 g.x=473;g.y=[333,260,398][r];c.x=905;c.y=[315,391,234][r];
 c.max=c.hp=1740;c.atk=0;s.trip.limit=1800
}
// A keg may be rolled onto a charge lane or spent on a vulnerable captain.
function keg816(s){
 var b=s.duel,a=b.attack,c=s.chief;
 if(b.plates&&(b.flag850||b.route===1)&&!a)return null;
 if(!a&&!(s.open814-s.t>6)||a&&(a.kind!==1||a.due-s.t<7))return null;
 var intercept=!!a,px=intercept?a.ox+(a.x-a.ox)*.18:c.x,py=intercept?a.oy+(a.y-a.oy)*.18:c.y;
 var best=null;
 b.barrels.forEach(function(v,i){
  var len=Math.hypot(px-v.x,py-v.y);
  if(!v.gone&&!v.flight&&(!best||len<best.len))best={i:i,len:len,x:px,y:py}
 });
 return best
}
function throw816(s){
 var b=s.duel,p=keg816(s);if(!p||b.throwing||s.shield814)return;
 var v=b.barrels[p.i],save=!!b.attack;
 if(!save&&s.open814-s.t<=6)return;
 v.flight={x:v.x,y:v.y,tx:p.x,ty:p.y,t:s.t,end:s.t+(save?Math.min(13,b.attack.due-s.t):6),intercept:save};
 b.throwing=true;b.fired=(b.fired||0)+1
}
function flight816(s){
 var b=s.duel;
 b.barrels.forEach(function(v){
  var f=v.flight;if(!f)return;
  var p=Math.min(1,(s.t-f.t)/(f.end-f.t));
  v.x=f.x+(f.tx-f.x)*p;v.y=f.y+(f.ty-f.y)*p;
  if(p<1)return;
  v.flight=null;v.placed=true;
  if(!f.intercept){
   v.gone=s.t;b.burst={x:v.x,y:v.y,t:s.t};b.bombs=(b.bombs||0)+1;
   hurt(s,s.chief,s.hero,142,true,6)
  }
 })
}
function danger816(a,h){
 if(a.kind===1)return segment816(h,a.ox,a.oy,a.x,a.y)<48;
 var l=d(a,h);if(a.outer)return l<200;return a.kind===0?l<95:l>82&&l<200
}
function segment816(v,x,y,tx,ty){
 var dx=tx-x,dy=ty-y,k=Math.max(0,Math.min(1,((v.x-x)*dx+(v.y-y)*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(v.x-x-dx*k,v.y-y-dy*k)
}

// The first attack teaches the route. Later attacks use previous answers and position.
function read817(s,l){
 var b=s.duel,n=b.n,last=b.last,r=b.route;
 if(!n||!last)return r;
 if(!b.elite&&!s.run822&&!s.drill834&&last.hit&&l<92)return last.kind===1?0:1;
 if(last.kind===0)return l<121&&b.turned?2:1;
 if(last.kind===1){
  if(last.trap||l>206)return 0;
  return 2
 }
 return l>145||last.hit?1:0
}
// One shared order for the captain and one visible escape window for the hero.
function net817(s){
 var line=s.snare,h=s.hero;
 if(!line)return;
 var a=s.teams[line.i],b=s.teams[line.j];
 if(!a.hp||!b.hp||s.t>line.end){if(s.aim836){s.escape836=s.t+28;s.broken836=!a.hp||!b.hp} s.snare=null;return}
 var gap=segment816(h,a.x,a.y,b.x,b.y);
 if(s.t<line.live||gap>=24)return;
 if(h.inv||h.roll){
  if(s.aim836)s.gain836=Math.min(22,100-s.power);s.slipped=s.t+27;s.power=Math.min(100,s.power+22);s.cd[1]=0
 }else{
  h.slow=33;hurt(s,h,s.chief,19,false,5,false,true);s.caught=s.t+27
 }
 s.snare=null
}
function pair836(s,p,onlyI,onlyJ){
 var pair=null,low=Infinity;
 s.teams.forEach(function(a,i){if(!a.hp)return;s.teams.forEach(function(b,j){
  if(j<=i||!b.hp||d(a,b)<68||d(a,b)>410)return;
  if(onlyI!=null&&(onlyI!==i||onlyJ!==j))return;
  var score=segment816(p,a.x,a.y,b.x,b.y);
  if(score<low){low=score;pair={i:i,j:j,live:s.t+30,end:s.t+84}}
 })});
 return pair
}
function tie817(s,i,j){
 if(!s.tactics||s.snare||s.t<s.tieCd||s.energy<2)return;
 var pair=pair836(s,s.hero,i,j);
 if(!pair)return;
 s.energy-=2;s.snare=pair;s.tieCd=s.t+210
}
function bowMin849(s){return s.deck827&&s.trip.f>=5?170:215}
function bow849(s,u){
 var l=d(s.hero,u),lo=bowMin849(s),hi=jobs[1][5];
 return {distance:l,lo:lo,hi:hi,band:l>hi?1:l<lo?-1:0}
}
function edge817(s,t){
 if(!s.hunt814||!t.hp||s.over||t.inv)return;
 var h=s.hero,role=s.role;
 if(role===1&&d(h,t)>=bowMin849(s)){
  hurt(s,t,h,11,false,2);s.far817=s.t+18
 }
 if(role===2&&s.frost&&d(s.frost,t)<=s.frost.r&&t.slow){
  s.frozen817=(s.frozen817||0)+1;
  if(s.frozen817>=2){
   s.frozen817=0;s.shatter817={x:t.x,y:t.y,t:s.t};
   hurt(s,t,h,39,false,3);s.cd[1]=Math.max(0,s.cd[1]-35)
  }
 }
 if(role===3&&d(h,t)<78&&(!s.deck827||s.trip.f<5||h.combo%3===0)){
  s.heal817=Math.min(s.deck827&&s.trip.f>=5?15:7,h.max-h.hp);h.hp+=s.heal817;s.leech817=s.t+15;
  if(s.follow>s.t)s.power=Math.min(100,s.power+5)
 }
 if(role===0&&s.riposte>s.t){s.cd[0]=0;s.parry817=s.t+16}
}

function challenge850(s){
 if(!s.duel||s.duel.elite||s.run822||s.t||s.over)return;
 seal818(s);
 var m=s.duel;
 m.flag850=true;m.plates=3;m.faults850=0;
 m.order850=[[0,1,2],[1,2,0],[2,0,1]][m.route].slice()
}
function goal850(m){return m.flag850?m.order850[3-m.plates]:m.route}
function floor850(m){return m.flag850?[0,.14,.39,.66][m.plates]:m.plates===2?.56:.18}
function seal818(s){
 var b=s.duel;if(!b||b.elite||s.t||s.over)return;
 b.elite=true;b.plates=2
}
function break818(s,a,perfect,trap){
 var b=s.duel;
 if(b.flag850){
  if(a.kind!==goal850(b)||!(a.kind===0?perfect:a.kind===1?trap&&b.burst.placed:d(s.hero,s.chief)<=82))return
 }else if(a.kind!==b.route||!(a.kind===0?perfect:a.kind===1?trap&&b.burst.placed:b.plates===2?d(s.hero,s.chief)<=82:d(s.hero,s.chief)>=200))return;
 b.plates--;b.crack=s.t;
 s.power=Math.min(100,s.power+30);s.cd[0]=0
}

function pursuit822(s,run){
 if(!s.duel||s.duel.elite||s.t||s.over||s.run822||!run)return;
 s.run822=run;s.hero.hp=run.hp;s.ward=run.ward||0;s.wardEnd=1350;s.shield814=false;s.teams[0].hp=0;
 s.chief.x=750;s.chief.hp=s.chief.max=run.leg===2?2700:3450;
 s.trip.limit=1350;s.chief.atk=0
}
function stop840(s){
 var v=s.run822&&s.run822.shell;
 return !!(s.role===1&&v&&v.due>s.t&&v.due-s.t<=25&&d(s.hero,v)<96&&!s.chief.inv&&!s.duel.leap&&d(s.hero,s.chief)<430)
}
function exit840(s){
 var v=s.run822&&s.run822.shell,h=s.hero,a=s.duel&&s.duel.attack;
 if(!v||d(v,h)>=96||v.due<=s.t)return null;
 var best=null,c=s.chief,low=Infinity;
 for(var i=0;i<24;i++){
  var x=Math.cos(i*Math.PI/12),y=Math.sin(i*Math.PI/12);
  var p={x:bound(h.x+x*132,134,1180),y:bound(h.y+y*132,106,580)};
  var gap=d(v,p),dist=d(c,p),penalty=Math.max(0,116-gap)*12+Math.max(0,132-d(h,p))*3;
  if(gap<96)penalty+=5000;
  if(a&&danger816(a,p))penalty+=1600;
  if(dist<56)penalty+=480;
  penalty+=Math.abs(dist-(s.role===1?243:jobs[s.role][5]*.8))*.45;
  penalty+=Math.hypot(p.x-657,p.y-343)*.09;
  if(penalty<low){low=penalty;best={x:x,y:y,px:p.x,py:p.y,clear:gap>=96&&(!a||!danger816(a,p))}}
 }
 return best
}
function wind843(s){
 var r=s.run822;
 return !!(r&&r.sails843&&r.wind843>s.t&&!(s.duel.attack&&s.duel.attack.due-s.t<=8&&danger816(s.duel.attack,s.hero)&&!s.cd[0])&&!s.over&&!s.hero.stun&&!s.hero.roll&&!s.lunge&&!s.chief.inv&&d(s.hero,s.chief)<=460)
}
function storm844(s){
 var h=s.hero,c=s.chief,a=s.duel.attack,x=c.x,y=c.y;
 var lead=s.role===2&&a&&a.kind===1&&a.due-s.t<=5&&!s.duel.throwing;
 if(lead){x=a.x;y=a.y}
 return {x:x,y:y,lead:!!lead,far:d(c,h)>=210}
}
function launch844(s){
 var r=s.run822,h=s.hero,c=s.chief,a=storm844(s),bow=s.role===1;
 r.wind843=0;
 r.shot844={t:s.t,x:h.x,y:h.y,tx:a.x,ty:a.y,lead:a.lead,far:a.far,bow:bow,due:s.t+(bow?6:14)};
 h.special817=s.t;h.sw=6
}
function land844(s,r,t){
 var p=r.shot844,c=s.chief;
 if(!p||p.done)return;
 if(p.bow){p.tx=c.x;p.ty=c.y}
 if(t<p.due)return;
 p.done=true;
 if(c.inv||!p.bow&&d(c,{x:p.tx,y:p.ty})>112){p.miss=true;return}
 var base=r.sails843===2?350:205;
 p.shatter=!!(!p.bow&&s.frost&&t-s.frost.t<72&&d(c,s.frost)<=s.frost.r);
 var bonus=p.bow?(p.far?90:0):75+(p.lead||p.shatter?75:0);
 p.damage=hurt(s,c,s.hero,base+bonus,false,7,true);
 if(p.damage){
  r.rides843=(r.rides843||0)+1;
  if(!p.bow)c.slow=Math.max(c.slow||0,60)
 }
}
function ride843(s){
 if(s.role===1||s.role===2){launch844(s);return}
 var r=s.run822,h=s.hero,c=s.chief;
 r.wind843=0;s.duel.push842=null;s.duel.queued=null;
 var p=r.ride843={x:h.x,y:h.y,tx:h.x,ty:h.y,t:s.t};
 r.dashing843=true;h.inv=Math.max(h.inv,9);h.special817=s.t
}
function glide843(s){
 var r=s.run822,h=s.hero,c=s.chief,p=r.ride843;
 var left=5-(s.t-p.t);
 toward(h,c,Math.max(0,d(h,c)-65)/(left+1));
 p.tx=h.x;p.ty=h.y;
 if(left>0)return;
 r.dashing843=false;h.sw=7;h.special817=s.t;
 p.damage=hurt(s,c,h,r.sails843===2?350:205,false,7,true);
 if(p.damage)r.rides843=(r.rides843||0)+1
}
function salvo822(s){
 var r=s.run822,h=s.hero,c=s.chief,t=s.t,b=s.duel;
 land844(s,r,t);if(s.over)return;
 if(r.returnAt&&t>=r.returnAt){
  r.returnAt=--r.pending?t+6:0;r.counter={x:c.x,y:c.y,t:t};
  if(!c.inv){r.hits++;hurt(s,c,h,75,false,6)}
  if(s.over)return
 }
 if(!r.shell&&t>=r.next&&!b.leap&&d(h,c)<330){
  r.shell={x:h.x,y:h.y,t:t,due:t+39};r.next=t+(r.leg===2?119:96)
 }
 var v=r.shell;
 if(!v||v.due>t)return;
 r.shell=null;r.blast={x:v.x,y:v.y,t:t};
 if(d(v,h)<96&&!h.inv){
  r.burn++;hurt(s,h,c,315,false,5);if(s.over===2)r.cause=3
 }else{
  r.escaped++;
  if(r.sails843){
   if(v.sail843||d(v,h)>=96&&r.walk845){
    r.walk845=0;r.wind843=t+39;r.charged845=t
   }else if(d(v,h)>=96){r.walk845=1;r.half845=t}
  }
  if(d(v,h)>=96&&d(v,c)<96&&!c.inv){
   var n=hurt(s,c,h,100,false,6);
   if(n){
    r.baits840=(r.baits840||0)+1;r.blast.bait=n;
    r.total840=(r.total840||0)+n
   }
  }
 }
}

// One tap after an earned opening. Aimed skills and the ultimate stay independent.
// Only the captain's marked salvo on regular attack floors can be returned.
// A thrown anchor has its own deadline, independent of the captain's melee windup.
function anchor828(s){
 var b=s.deck827,t=s.t,h=s.hero,c=s.chief,a=b.anchor,f=s.trip.f;
 if(f<5)return;
 if(!a){
  if(t<(b.next828||145)||b.shot||b.until>t||s.trip.w.length||s.blasts.length||s.trip.next-t<53||c.rush||c.wind||c.stun||d(h,c)>365)return;
  var span=f<11?48:f<41?42:37;
  b.anchor={t:t,due:t+span,x:h.x,y:h.y,r:104,ox:c.x,oy:c.y};
  b.next828=t+(f<11?256:f<41?214:183);return
 }
 if(t<a.due)return;
 b.anchor=null;b.drop={x:a.x,y:a.y,t:t,r:a.r,victims:0};
 var hit=d(h,a)<a.r&&!h.inv;
 if(hit){
  b.misses=(b.misses||0)+1;b.drop.hit=true;
  hurt(s,h,c,h.max*(f<11?.10:f<41?.165:.23),true,5,true);
  if(s.over){s.reason='닻에 피격';return}
 }else{
  b.escapes=(b.escapes||0)+1;
  s.cd[1]=0;s.power=Math.min(100,s.power+18)
 }
 s.teams.forEach(function(u){
  if(!u.hp||d(u,a)>=a.r)return;
  if(hurt(s,u,h,132,true,7)){
   b.drop.victims++;b.victims=(b.victims||0)+1;
   if(u.hp)u.stun=24
  }
 });
 if(!hit&&d(c,a)<a.r){
  b.drop.pinned=true;c.wind=c.rush=0;c.stun=33;b.pins=(b.pins||0)+1;
  hurt(s,c,h,98,false,7)
 }
}
function threat827(s){
 var best=null;
 if(!s.deck827||s.over)return null;
 s.blasts.forEach(function(v){
  if(v[7]&&!v[8]&&Math.hypot(s.hero.x-v[0],s.hero.y-v[1])<v[3]&&(!best||best[2]>v[2]))best=v
 });
 return best
}
function dodge827(s){
 var h=s.hero,c=s.chief,score=Infinity,best,live=targets(s);
 for(var i=0;i<16;i++){
  var x=Math.cos(i*Math.PI/8),y=Math.sin(i*Math.PI/8);
  var p={x:bound(h.x+132*x,134,829),y:bound(h.y+132*y,106,338)};
  var loss=Math.abs(d(p,c)-jobs[s.role][5]*.85)+(132-d(h,p))*3;
  live.forEach(function(u){loss+=Math.max(0,90-d(p,u))*6});
  s.blasts.concat(s.trip.w).forEach(function(v){
   if(Math.hypot(p.x-v[0],p.y-v[1])<(v[7]?v[3]:v[2])+10)loss+=360
  });
  if(loss<score){score=loss;best={x:x,y:y}}
 }
 return best
}
// The catch is awarded on the accepted dodge. Invulnerability may end before impact.
function window863(s){
 var f=s.trip.f;return f<5?14:f<10?11:f<21?9:7
}
function catch827(s){
 var v=threat827(s);
 if(v&&v[2]<=window863(s)){v[8]=1;s.deck827.pending863=s.t+v[2];s.deck827.tap863=false}
}
function launch827(s,auto){
 var b=s.deck827,h=s.hero;
 b.until=0;b.queued=false;b.returns++;h.sw=7;h.special817=s.t;
 b.shot={x:h.x,y:h.y,t:s.t,end:s.t+10,auto:!!auto};
 if(auto)b.auto863=(b.auto863||0)+1;else b.skill863=(b.skill863||0)+1
}
function shell827(s){
 var b=s.deck827,v=b.shot,c=s.chief,h=s.hero;
 if(!v||s.t<v.end)return;
 b.shot=null;
 var role=s.role,manual=!v.auto,pierce=manual&&role===1&&d(v,c)>=200;
 var n=hurt(s,c,h,v.auto?84:pierce?211:156,true,7);
 var bonus=0;
 if(n&&manual&&!s.over){
  if(role===0){bonus=s.cd[1];s.cd[1]=0}
  if(role===1)bonus=pierce?1:0;
  if(role===2){c.slow=Math.max(c.slow||0,66);bonus=1}
  if(role===3){bonus=Math.min(60,h.max-h.hp);h.hp+=bonus}
 }
 if(manual)s.teams.forEach(function(u){
  if(!u.hp||s.over)return;
  var near=d(c,u)<121;
  if(role===2&&d(c,u)<170){near=true;u.slow=Math.max(u.slow||0,66)}
  if(near||role===1&&segment816(u,v.x,v.y,c.x,c.y)<42)n+=hurt(s,u,h,76,true,7)
 });
 b.damage+=n;b.impact={t:s.t,x:c.x,y:c.y,n:n,auto:v.auto,bonus:bonus,ox:v.x,oy:v.y}
}
// A tap during the last six ticks belongs only to the defence already in motion.
function link842(s){
 var b=s.duel,a=b&&b.attack,h=s.hero;
 if(!a||s.over||h.stun||s.lunge||s.chief.inv||a.due-s.t>6||s.t>a.due+3||b.plates)return false;
 return !!(b.rolled>=a.t&&a.due-b.rolled<=7||a.kind===1&&b.throwing||
  a.kind===2&&a.outside826&&!a.outer&&d(h,s.chief)<=82)
}
function ready826(s){
 var b=s.duel;
 return !!(b&&!s.over&&b.last&&b.last.earned&&!b.last.spent&&s.t<s.open814&&!s.cd[1]&&!s.lunge&&!s.chief.inv&&!s.hero.stun&&d(s.hero,s.chief)<=460)
}
function return826(s){
 var b=s.duel,h=s.hero,u=s.chief,r=s.role,t=s.t;
 var v={t:t,x:h.x,y:h.y,tx:u.x,ty:u.y,r:r};
 b.last.spent=true;b.return826=v;b.queued=null;
 h.roll=0;h.sw=8;h.special817=t;s.riposte=s.follow=0;s.miss=0;
 if(r===0||r===3)toward(h,u,Math.max(0,d(h,u)-62));
 v.hx=h.x;v.hy=h.y;
 s.cd[1]=[90,60,90,78][r];
 var n=hurt(s,u,h,[99,93,84,75][r],true,7);
 v.damage=n;
 if(n){
  if(b.attacks===1&&b.route===b.last.kind&&b.last.goal826)b.first826=true;
  b.returns=(b.returns||0)+1;b.returnDamage=(b.returnDamage||0)+n;
  if(r===0)s.cd[0]=0;
  if(r===1){v.gain=Math.min(22,100-s.power);s.power+=v.gain}
  if(r===2){s.frost={x:u.x,y:u.y,r:116,t:t};s.frozen817=0;u.slow=80}
  if(r===3){v.heal=Math.min(90,h.max-h.hp);h.hp+=v.heal;s.follow=t+36;s.cd[1]=0}
 }
}
// A single fork in the approach to the second half of a normal island duel.
function spawn855(s,p){
 var m=s.duel,h=s.hero;
 if(m.elite||s.run822||s.drill834||m.cross855)return;
 var dx=p.tx-h.x,dy=p.ty-h.y,l=Math.hypot(dx,dy)||1;
 var sign=m.route===1?-1:1,spots=[];
 for(var i=0;i<2;i++){
  var side=i?sign:-sign;
  spots.push({x:bound(h.x+104*dx/l-86*side*dy/l,148,1166),y:bound(h.y+104*dy/l+86*side*dx/l,120,566)})
 }
 var loot=m.loot909,carry=!!(opening909(s)&&loot&&loot.at&&!loot.spent);
 m.cross855={t:s.t,end:s.t+112,pick:0,saved:0,spots:spots,carry975:carry,saved975:loot&&loot.saved||0,blade975:carry?200:150,ward975:carry?280:180};
 m.loot909=null
}
function claim855(s){
 var m=s.duel,z=m.cross855,h=s.hero;
 if(s.drill834)return;
 if(z.bounce&&!s.chief.inv){
  var n=z.bounce;z.bounce=0;z.back=s.t;
  z.reflected=hurt(s,s.chief,h,n,false,3,true,false,2)
 }
 if(z.pick||s.t>z.end||m.push842||s.t-z.t<6||!h.roll&&!h.dx&&!h.dy||h.stun||s.lunge)return;
 for(var i=0;i<2;i++)if(d(h,z.spots[i])<=36){
  z.pick=i+1;z.at=s.t;
  if(i){s.ward=z.ward975||180;s.wardEnd=s.trip.limit}
  else h.atk=0;
  return
 }
}
function blade855(s,t){
 var z=s.duel&&s.duel.cross855;
 if(!z||s.drill834||z.pick!==1||z.hit||s.over||t!==s.chief||t.inv)return;
 z.hit=s.t;z.dealt=hurt(s,t,s.hero,z.blade975||150,true,1,true,false,1)
}

// One opening throw. Target locks before release. Once airborne the shield is independent.
function opening909(s){
 return s.duel&&!s.duel.elite&&!s.run822&&!s.drill834&&soloHero(s)&&s.trip.f===1
}
function salvage909(s){
 var b=s.duel,z=b.loot909,q=b.disc862;
 if(z.spent)return;
 if(b.cross855||q&&(q.catchAt||q.back)){b.loot909=null;return}
 if(q&&!q.end)return;
 if(!z.t)z.t=s.t;
 if(z.at)return;
 if(s.t-z.t>=150){b.loot909=null;return}
 if(d(z,s.hero)<=54)z.at=s.t
}
function guard862(s){
 var b=s.duel,h=s.hero,u=s.teams[0],q=b.disc862,t=s.t;
 if(b.elite||s.run822||s.drill834&&!s.practice910||!soloHero(s)||s.trip.f!==1)return;
 if(!q){
  if(!s.shield814||t<13)return;
  var span=[45,53,39][b.route];
  q=b.disc862={t:t,span:span,due:t+span,r:84,x:h.x,y:h.y,ox:u.x,oy:u.y};
 }
 if(q.end)return;
 if(q.back){
  if(t===q.back+24){
   q.end=t;q.damage=hurt(s,s.chief,h,220,true,7,true,false,62);
   if(q.damage)s.chief.stun=12
  }
  return
 }
 if(!u.hp&&t<=q.due-18){q.end=t;q.cancel=true;return}
 if(t<=q.due-30){q.x=h.x;q.y=h.y}
 if(t<=q.due-18){q.ox=u.x;q.oy=u.y}
 if(t===q.due){
  if(q.catchAt){
   q.back=t;q.x=h.x;q.y=h.y;
   if(u.hp)hurt(s,u,h,u.hp,true,7,true,false,62);
   s.cd[0]=0
  }else{
   q.end=t;
   q.lost=d(q,h)<=q.r?hurt(s,h,u,92,true,0,true,false,62):0
  }
 }
}
function captain(s,u){
 var h=s.hero,b=s.duel,t=s.t,a=b.attack,l=d(h,u);
 if(b.leap){
  var p=b.leap,k=Math.min(1,(t-p.t)/17);
  u.x=p.x+(p.tx-p.x)*k;u.y=p.y+(p.ty-p.y)*k;
  if(k>=1){b.leap=null;u.inv=0;u.atk=6}
  return
 }
 if(!a&&b.repel855&&t-b.repel855.t<=8)return;
 if(!a&&u.hp<u.max*.56&&(!b.push842||b.elite||s.run822||s.drill834)&&!b.turned&&!(s.run822&&s.run822.dashing843)){
  b.turned=true;b.leap={t:t,x:u.x,y:u.y,tx:bound(h.x+(h.x>650?-287:287),180,1130),ty:bound(h.y+(h.y>335?-122:122),158,529)};
  spawn855(s,b.leap);u.inv=19;u.wind=0;s.open814=0;return
 }
 if(!a){
  if(l>299||u.atk){
   if(l>115)toward(u,h,u.slow?1.9:3.85);
   return
  }
  var kind=b.flag850&&b.plates?goal850(b):b.plates&&b.n%2===0?b.route:read817(s,l);b.n++;
  if(kind===2&&l>190){if(l>270&&b.route!==2&&!(b.flag850&&b.plates))kind=1;else{b.n--;toward(u,h,6.3);return}}
  if(b.plates&&kind===1&&goal850(b)===1&&!b.barrels.some(function(v){return !v.gone})){b.barrels[0]={x:635,y:407}}
  var length=Math.min(420,l+144),x=u.x+(h.x-u.x)*length/(l||1),y=u.y+(h.y-u.y)*length/(l||1);
  var span=kind===1?36:kind===0?30:34;
  b.throwing=false;a=b.attack={outside826:kind===2&&l>82,kind:kind,t:t,due:t+span,ox:u.x,oy:u.y,x:kind===0?h.x:kind===1?bound(x,134,1180):u.x,y:kind===0?h.y:kind===1?bound(y,106,580):u.y};
  if(b.flag850&&b.plates&&kind===0){var wait850=b.faults850%2?5:10;span+=wait850;a.due+=wait850}
  if(b.plates&&kind===goal850(b)){s.cd[0]=0;if(!b.flag850&&kind===2&&b.plates===1){a.outer=true;a.due+=10;span+=10}}
  u.wind=span;u.ax=a.x;u.ay=a.y;u.rad=kind===0?95:kind===1?46:200;
  return
 }
 if(a.kind===2&&l>82)a.outside826=true;
 u.wind=Math.max(0,a.due-t);
 if(t<a.due)return;
 var hit=false,trap=false,rolling=h.inv>0;
 if(a.kind===1){
  var prevX=u.x,prevY=u.y,k=Math.min(1,(t-a.due+1)/11);
  u.x=a.ox+(a.x-a.ox)*k;u.y=a.oy+(a.y-a.oy)*k;
  b.barrels.forEach(function(v){if(!trap&&!v.gone&&!v.flight&&(!(b.flag850&&b.plates&&b.throwing)||v.placed)&&segment816(v,prevX,prevY,u.x,u.y)<54){v.gone=t;trap=true;b.traps++;if(v.placed)b.blocks=(b.blocks||0)+1;b.burst={x:v.x,y:v.y,t:t,placed:!!v.placed}}});
  if(!trap&&segment816(h,prevX,prevY,u.x,u.y)<48){if(!rolling)hit=true;else a.slip=true}
  if(!trap&&!hit&&k<1)return
 }else hit=!rolling&&danger816(a,h);
 u.sw=8;u.wind=0;u.atk=48;b.attack=null;s.slam814=t;b.attacks++;
 b.last={kind:a.kind,t:t,x:a.kind===0?a.x:u.x,y:a.kind===0?a.y:u.y,hit:hit,trap:trap};
 if(b.flag850&&b.plates){
  if(hit)b.faults850++;
  if(a.kind===0&&b.rolled!=null&&b.rolled>=a.t)b.last.early850=Math.max(0,a.due-b.rolled-7)
 }
 if(hit){
  var taken842=hurt(s,h,u,a.kind===1?235:202,true,5);
  if(taken842&&h.hp&&!s.drill834){
   var dx=h.x-u.x,dy=h.y-u.y,len=Math.hypot(dx,dy)||1;
   if(a.kind===1){dx=a.x-a.ox;dy=a.y-a.oy;len=Math.hypot(dx,dy)||1}
   b.push842={x:dx/len,y:dy/len,t:t}
  }if(s.over===2&&s.run822)s.run822.cause=a.kind;
  return
 }
 var perfect=!trap&&b.rolled!=null&&b.rolled>=a.t&&a.due-b.rolled>=0&&a.due-b.rolled<=7;
 if(b.plates){
  break818(s,a,perfect,trap);
  if(b.flag850&&b.crack!==t)b.faults850++
 }
 b.last.goal826=a.kind===0?perfect:a.kind===1?trap&&b.burst.placed:a.outside826&&l<=82;
 b.last.earned=b.flag850&&b.crack===t||!b.plates&&(perfect||trap&&b.burst.placed||a.kind===2&&!a.outer&&a.outside826&&l<=82);
 b.last.perfect=perfect;b.evades++;b.throwing=trap;s.open814=t+(trap?(b.burst.placed?28:43):perfect?40:24);u.stun=s.open814-t;
 if(trap){hurt(s,u,h,b.burst.placed?62:135,true,6);h.inv=Math.max(h.inv,5)}
 if(s.run822&&s.run822.guns&&(trap||perfect||a.kind===2&&l<=82)){s.run822.pending=s.run822.guns;s.run822.returnAt=t+5}
 if(perfect){b.clean++;s.power=Math.min(100,s.power+24);s.cd[0]=0;h.atk=0}
 s.cd[1]=0;
 if(s.role===0){s.riposte=s.open814}
 if(s.role===1){h.atk=0;h.counter=35}
 if(s.role===2){u.slow=80;s.power=Math.min(100,s.power+16)}
 if(s.role===3){h.hp=Math.min(h.max,h.hp+recovery882(s,52));s.follow=0}
 if(a.tap842&&ready826(s)){return826(s);b.return826.linked=true}
}

function hunt814(s,route){
 s.hunt814=true;s.kills=0;s.bossDamage=0;s.events814=[];
 if(s.trip.f>1&&s.trip.f<100&&!s.trip.k&&s.trip.j)s.supply830={pick:0};
 if(s.trip.f!==1){if(!s.trip.k&&s.trip.j)s.deck827={returns:0,caught:0,damage:0,until:0};return}
 s.chief.x=765;s.hero.x=209;s.hero.inv=0;
 recruit(s,0,487,222);
 var guard=s.teams[0];guard.max=guard.hp=116;
 s.chief.hp=s.chief.max=880;s.shield814=true;island(s,route||0)
}

function nearest(s){if(s.trip&&s.trip.k&&s.trip.raid857>s.t)return s.chief;var a=targets(s),h=s.hero;a.sort(function(u,v){return d(u,h)-d(v,h)});if(s.shield814)return s.teams[0];return a.filter(function(u){return u.id===s.lock&&(!s.hunt814||d(u,h)<=jobs[s.role][5]||d(a[0],h)>jobs[s.role][5])})[0]||a[0]||s.chief}
function move(u,x,y,v){var a=Math.min(1,v/(Math.hypot(x,y)||1));u.x=bound(u.x+x*a,u.field866?95:134,u.wide?1180:u.field866?865:829);u.y=bound(u.y+y*a,u.field866?100:106,u.wide?580:u.field866?351:338)}
function toward(u,t,v){move(u,t.x-u.x,t.y-u.y,v)}
function soloHero(s){return s.trip&&!s.trip.k}
function grantRiposte(s){
 if(s.role!==0||!soloHero(s)||s.lastRoll===undefined||s.t-s.lastRoll>5||s.lastGrant===s.lastRoll)return;
 s.lastGrant=s.lastRoll;s.riposte=s.t+54;s.cd[1]=0
}
// Local event index. Only a remote strategist receives a compact copy at match end.
var highlights944=new WeakMap();
function observe944(b){
 if(!b.fleet866||b.t||highlights944.has(b))return;
 highlights944.set(b,[[],[],[],[],[]])
}
function note944(b,i,kind,value,target){
 var book=highlights944.get(b);if(!book||!book[i]||b.t<90)return;
 var row=book[i],old=row.filter(function(e){return e.kind===kind})[0];
 if(old&&old.value>=value)return;
 if(old)row.splice(row.indexOf(old),1);
 row.push({tick:b.t,kind:kind,value:value,target:target})
}
function moments944(b,i){
 var a=highlights944.get(b);return a&&a[i]?a[i].map(function(e){return Object.assign({},e)}).sort(function(x,y){return x.tick-y.tick}):[]
}
var ledger854=new WeakMap(),reviews869=new WeakMap();
// [guarded captain hits, total captain hits, effective medic heals,
// landed counters, first shell hits, second shell hits, fleet volleys]
function review869(s){
 var a=reviews869.get(s);
 if(!a){a=[0,0,0,0,0,0,0];reviews869.set(s,a)}
 return a
}
// Per-battle coaching stays local until the host sends the final result.
var timings894=new WeakMap();
function timing894(s){
 var v=timings894.get(s);
 if(!v){v={opened:0,expired:0,early:0};timings894.set(s,v)}
 return v
}
function roll894(s){
 var v=timing894(s),wind=Infinity;
 s.teams.concat(s.chief).forEach(function(u){
  if(u.hp&&!u.stun&&u.wind>0&&d(s.hero,{x:u.ax,y:u.ay})<u.rad)wind=Math.min(wind,u.wind)
 });
 if(wind>10&&wind<=18)v.pending=[s.t,wind-10]
}
function clock894(s){
 var v=timings894.get(s);if(!v)return;
 if(v.pending&&s.t-v.pending[0]>12){
  v.early++;v.fast=v.pending;delete v.pending
 }
 if(v.open!=null&&s.reply866===s.t){
  if(v.available>=6){v.expired++;v.miss=v.open}
  delete v.open
 }
 if(v.open!=null&&target866(s))v.available++
}
function finish894(s){
 var v=timings894.get(s);if(!v)return;
 s.timing894=[v.opened,v.expired,v.early,v.miss==null?-1:v.miss,v.fast?v.fast[0]:-1,v.fast?v.fast[1]:0]
}


// Keep one representative hit. Prefer an actionable range gap over a KO or success.
var guards899=new WeakMap(),falls899=new WeakMap();
function note899(s,n){
 var u=s.teams[0],c=s.chief,k=!u.hp?2:d(c,u)<146?0:1,old=guards899.get(s);
 if(!old||old[1]===0&&k||old[1]===2&&k===1||old[1]===k&&n>old[6])guards899.set(s,[s.t,k,c.x,c.y,u.x,u.y,n,c.hp,u.hp])
}
function close869(s){
 if(guards899.has(s)){
  var a=guards899.get(s);s.guard899=(a[1]===2&&falls899.has(s)?falls899.get(s):a).slice()
 }
 if(s.fleet866)finish894(s);
 if(s.fleet866)s.review869=review869(s).slice()
}
function dodge854(s,u){
 return !s.trip&&u.hp&&!u.stun&&u.wind>0&&u.wind<=(s.fleet866?10:6)&&d(s.hero,{x:u.ax,y:u.ay})<u.rad
}
function gold866(s){
 if(!s||s.over||s.intro866||s.cd[0]||s.lunge)return false;
 if(s.fleet866)return targets(s).some(function(u){return dodge854(s,u)});
 var a=s.duel&&s.duel.attack;
 return !!(a&&!s.duel.plates&&a.due>s.t&&a.due-s.t<=7&&danger816(a,s.hero))
}
function target866(s){
 if(!s.fleet866||s.over||s.hero.stun||s.lunge||!(s.reply866>s.t))return null;
 return targets(s).filter(function(u){return u.id===s.foe866})[0]||nearest(s)
}
function return866(s,u){
 var h=s.hero,r=s.role;
 delete timing894(s).open;s.reply866=0;h.roll=0;h.sw=8;h.special817=s.t;
 if(r===0||r===3)toward(h,u,Math.max(0,d(h,u)-62));
 var power893=s.power,hp893=h.hp;
 var n=hurt(s,u,h,[57,53,50,45][r],true,7);
 if(!n)return;
 s.hit866=s.t+45;
 if(!r)s.cd[0]=0;
 if(r===1)s.power=Math.min(100,s.power+22);
 if(r===2)u.slow=80;
 if(r===3)h.hp=Math.min(h.max,h.hp+recovery882(s,60));
 s.r893=[n,r===3?h.hp-hp893:r===1?s.power-power893:r===2&&u.hp?u.slow:0]
}
function reward854(s,h,source){
 if(h.parried)return;
 h.parried=true;if(s.fleet866){var v894=timing894(s);v894.opened++;delete v894.pending;v894.open=s.t;v894.available=0;s.reply866=s.t+54;s.foe866=source&&source.id;h.counter=0;return}h.counter=55;s.perfect=s.t+27;s.power=Math.min(100,s.power+18)
}
// The position at contact decides the bonus. No extra attack input or roll required.
function talent930(s,u){
 var h=s.hero,range=d(h,u),r=s.role,extra=0;
 if(r===0&&u.wind&&range<=155){
  extra=1;u.wind=0;u.atk=Math.max(u.atk,18)
 }else if(r===1&&range>=145){
  extra=1;s.power=Math.min(100,s.power+12)
 }else if(r===2){
  targets(s).forEach(function(z){if(z!==u&&!z.inv&&d(u,z)<=128){extra++;z.slow=Math.max(z.slow||0,90)}});
  if(extra)u.slow=Math.max(u.slow||0,90)
 }else if(r===3&&range<=85){
  extra=Math.min(h.max-h.hp,recovery882(s,40));
  h.hp+=extra
 }
 if(extra)s.procs930=(s.procs930||0)+1;
 s.bonus930=[s.t,extra,h.x,h.y,u.x,u.y];
 return extra?[53,62,43,34][r]:14
}
function hurt(s,u,a,n,heavy,style,relative,net854,fixed855){
 if(s.over||!u.hp||s.shield814&&u===s.chief)return 0;
 if(u===s.hero&&s.trip&&s.trip.land>s.t)return 0;
 if(u.inv){
 if(u===s.hero&&!u.parried){
 if(soloHero(s)&&!s.trip.crab&&s.role===0&&s.t-s.lastRoll<=5)grantRiposte(s);
 if(u.roll>=3)reward854(s,u,a)
 }
 return 0
 }
 var hero=u===s.hero;if(!fixed855){if(s.trip&&s.trip.k)n=Formation.damage(s,u,a,n,style);
 if(s.trip&&!relative){
 if(s.trip.crab&&hero===!!s.trip.k&&s.trip.crab.open<=s.t)n*=.58;
 if(hero!==!!s.trip.k)n*=.54+.003*Math.min(s.trip.f,120);
 else n*=1+s.trip.b*(s.trip.k?.048:.032)
 }if(s.duel&&u===s.chief&&s.open814>s.t)n*=s.duel.last.perfect?2.5:2;
 if(hero&&s.run822&&a===s.chief)n*=s.run822.leg===3?1.65:1.38;
 if(!hero&&s.sail929&&s.slip929>s.t&&style!==7&&a===s.hero&&(!s.class930||s.role!==1||d(a,u)>=145)){
  s.slip929=0;s.cut929=s.t+21;
  n+=s.class930?talent930(s,u):30;s.cuts929=(s.cuts929||0)+1
 }
 if(hero){if(s.fleet866)n*=[1.76,1.66,1.78,1.4][s.role]*(s.cap===2?1.21:s.cap===0?.95:s.cap===3?1.19:.93);if(!relative){n*=[1.08,.85,.73,1.2][s.role];
 n*=a===s.chief?1.6:3.5}
 if(a.rank===2)n*=1.5;
 if(s.path[0]===1)n*=.78;
 }else{
 if(s.path[0]===0)n*=1.16;
 if(s.path[2]===0&&heavy)n*=1.65;
 
 
 if(u===s.chief&&s.fleet866){review869(s)[1]++;if(s.observe885)s.observe885(!!s.teams[0].hp&&d(u,s.teams[0])<146)}
 if(u===s.chief&&s.teams[0].hp&&d(u,s.teams[0])<146){n*=.64;if(s.fleet866)review869(s)[0]++}
 if(u!==s.chief)n*=.9
 }if(!hero&&s.guard)n*=.5;
 if(hero&&s.trip&&s.trip.k){if(a===s.chief)n*=.54+.1*Math.min(1,s.trip.f/60);n*=1-.46*Math.max(0,1-(s.trip.f-1)/50)}
 if(s.trip&&s.trip.crab&&hero===!!s.trip.k&&s.trip.crab.open>s.t)n*=2;
 if(u.fused&1)n*=.62;
 if(hero&&s.easy===1)n*=.55;
 if(!hero&&s.easy===2)n*=.94;}
 n=Math.max(1,Math.round(n*(relative?1:s.t>2250?2:s.t>1950?1.28:1)));
 var loot=hero&&s.duel&&s.duel.loot909;
 if(loot&&loot.at&&!loot.spent&&a===s.chief&&!fixed855&&!s.duel.cross855){
  loot.spent=s.t;loot.saved=Math.min(n,100);n-=loot.saved;
  s.savedHp=(s.savedHp||0)+loot.saved;s.absorb831=[s.t,loot.saved];if(!n)return 0
 }
 n=Math.min(u.hp,n);
 if(s.drill834&&u===s.chief&&s.duel.attack){n=Math.min(n,u.hp-1);if(!n)return 0}
 if(u===s.chief&&s.duel&&s.duel.plates){var floorHp=Math.ceil(u.max*floor850(s.duel));n=Math.min(n,u.hp-floorHp);if(n<=0){s.duel.blocked=s.t;return 0}}
 if(hero&&s.shell839>0&&s.until839>s.t){
  var blocked839=Math.min(n,s.shell839);
  n-=blocked839;s.shell839-=blocked839;s.savedHp=(s.savedHp||0)+blocked839;
  s.absorb831=[s.t,blocked839];if(!n)return 0
 }
 if(hero&&s.wardEnd>s.t&&s.ward>0){
  var absorb=Math.min(n,s.ward);n-=absorb;s.ward-=absorb;if(!s.drill834&&s.duel&&s.duel.cross855&&s.duel.cross855.pick===2){var z855=s.duel.cross855;z855.saved+=absorb;if(!z855.back&&!z855.bounce)z855.bounce=Math.round(absorb*.65)}s.savedHp=(s.savedHp||0)+absorb;
  if(s.hunt814)s.absorb831=[s.t,absorb];
  if(s.supply830&&s.supply830.pick===2)s.supply830.block=s.absorb831;
  if(!n)return 0
 }
 if(hero&&n>=u.hp&&s.revive){s.revive=false;u.inv=42;u.hp=Math.round(u.max*.32);return 0}
 if(!hero){s.xp+=n+(u.hp===n&&u!==s.chief?72:0);if(s.path[1]===1)a.hp=Math.min(a.max,a.hp+Math.ceil(n*.065))}
if(!s.trip){
  if(highlights944.has(s)){
   if(hero)note944(s,a===s.chief?4:a.kind,style===5?'shell':'strike',n,-1);
   else{
    var id944=u===s.chief?4:u.kind;
    if(n===u.hp)note944(s,id944,'fall',n,id944);
    else if(u===s.chief)note944(s,4,'hurt',n,4)
   }
  }
  var log854=ledger854.get(s);
  if(!log854){log854=[0,0,0,0,0,0,0];ledger854.set(s,log854)}
  if(hero)log854[a.id===2?5:a.kind]+=n;
  else if(u===s.chief)log854[6]+=n;
  if(s.fleet866&&u===s.teams[0]&&n===u.hp){var m899=s.teams[3];falls899.set(s,[s.t,2,s.chief.x,s.chief.y,u.x,u.y,n,s.chief.hp,u.hp,m899.x,m899.y,m899.hp])}
  if(s.fleet866&&u===s.chief&&!fixed855)note899(s,n);
  if(s.fleet866&&!hero&&style===7)review869(s)[3]++;
  if(n===u.hp&&(hero||u===s.chief)){
   close869(s);
   log854.push(a.id,n,style||0,net854?1:0);
   s.film854=log854
  }
 }

 if(s.block881&&a===s.hero&&style!==11&&s.block881[3]===u.id&&s.block881[0]<s.t)delete s.block881;
 s.damage[hero?1:0]+=n;u.hp-=n;u.hit=heavy?7:4;
 if(heavy&&!(s.duel&&u===s.chief&&(s.duel.attack||s.open814>s.t))){u.stun=hero&&s.trip&&s.trip.k&&s.trip.blocked?Math.max(u.stun,3):3;u.wind=0;move(u,(u.x-a.x)*30,(u.y-a.y)*30,19)}
 if(!hero)s.power=Math.min(100,s.power+Math.ceil(n*(s.path[2]===2?.42:.21)));
 if(s.hunt814){if(u===s.chief){s.bossDamage+=n;if(s.duel&&s.open814>s.t)s.duel.counterDamage=(s.duel.counterDamage||0)+n}if(!hero&&!u.hp&&u!==s.chief){s.kills++;if(s.shield814){s.shield814=false;s.breach=s.t;if(u===s.teams[0]&&fixed855!==62&&opening909(s))s.duel.loot909={x:u.x,y:u.y}}}if(!hero&&!style)style=1+s.role}
 if(!u.hp&&s.link819&&(s.teams[s.link819.i]===u||s.teams[s.link819.j]===u))cancel819(s);
 if(!u.hp)u.fall=17;if(!u.hp&&s.lock===u.id)s.lock=-1;
 if(!hero){s.chain=s.chainEnd>s.t?s.chain+1:1;s.chainEnd=s.t+45;s.chainDmg=s.chain===1?n:s.chainDmg+n;s.best=Math.max(s.best||0,s.chain)}
 s.fx.push([++s.seq,s.t,Math.round(a.x),Math.round(a.y),Math.round(u.x),Math.round(u.y),n,heavy?1:0,u.id,style||0]);
 if(!s.hunt814&&!u.hp)s.fx[s.fx.length-1].push(1);
 if(s.hunt814){var fx=s.fx[s.fx.length-1];fx.push(!u.hp?1:0,u===s.chief?'선장':hero?'나':army[u.kind][0],a.id);if(fixed855)fx[14]=fixed855;s.events814.push(fx);if(s.events814.length>24)s.events814.shift()}
 if(!u.hp&&hero&&s.trip&&s.trip.reserve){
 var a2=s.trip;a2.reserve=false;a2.wave=2;a2.land=s.t+90;a2.flank857=s.role===1||s.role===2;if(a2.f>=4)route858(s,a2);
 u.hp=u.max;u.x=152;u.y=a2.lane;u.inv=90;u.stun=90;u.roll=u.wind=u.counter=0;u.dx=u.dy=0;u.atk=90;u.fall=0;
 s.energy=Math.min(10,s.energy+4);s.salvo=0;s.blasts=[];s.power=0;s.cd[0]=s.cd[1]=0;
 a2.w=[];a2.next=a2.land+60;
 return n
 }
 if(!u.hp&&(hero||u===s.chief)){s.over=hero?2:1;s.reason=hero?'영웅 격파':'적 선장 격파'}
 return n
}
function facing(s,x,y,k){
 var h=s.hero,t=nearest(s),l=Math.hypot(x,y);
 if(l<7){if(k===1&&Math.hypot(h.dx,h.dy)>.01){x=h.dx;y=h.dy}else{x=t.x-h.x;y=t.y-h.y}}
 l=Math.hypot(x,y)||1;return {x:x/l,y:y/l}
}
function inline(h,b,v){
 var x=b.x-h.x,y=b.y-h.y;
 return d(h,b)<430&&x*v.x+y*v.y>=0&&Math.abs(x*v.y-y*v.x)<54
}
function aim(s,x,y){
 var h=s.hero,v=facing(s,Math.round(x),Math.round(y),2),list=targets(s),ids=[];
 list.forEach(function(b){if(!b.inv&&inline(h,b,v))ids.push(b.id)});
 var reward=!!(soloHero(s)&&s.role===1&&ids.indexOf(s.chief.id)>=0&&
  (ids.length>=2||list.length===1&&d(h,s.chief)>=240));
 return {x:v.x,y:v.y,ids:ids,reward:reward}
}
// Only the attacking player's solo tower. Coordinates are quantized like order().
function plan(s,x,y){
 var h=s.hero,t=nearest(s),r=s.role;
 x=Math.round(x);y=Math.round(y);
 var v=facing(s,x,y,2),len=Math.hypot(x,y),ice=r===2;
 var reach=ice?319:153,auto=len<7;
 var travel=auto?Math.min(reach,Math.max(0,d(h,t)-(ice?0:58))):ice?reach*Math.min(1,len/36):reach;
 var p={x:bound(h.x+travel*v.x,134,h.wide?1180:829),y:bound(h.y+travel*v.y,106,h.wide?580:338),r:ice?116:109,ids:[]};
 targets(s).forEach(function(u){if(!u.inv&&d(u,p)<=p.r)p.ids.push(u.id)});
 p.ready=!auto||p.ids.length>0;
 return p
}
function cold(s){
 var a=s.frost,h=s.hero;if(!a)return;
 var age=s.t-a.t;
 if(age>=72){s.frost=null;return}
 targets(s).forEach(function(u){
  if(s.over||u.inv||d(u,a)>a.r)return;
  u.slow=Math.max(u.slow||0,10);
  if(age%18===0)hurt(s,u,h,age?10:34,!age,age?0:3)
 })
}
function uppercut(s){
 var a=s.lunge,h=s.hero;
 var k=Math.min(1,(s.t-a.t)/5),p=1-(1-k)*(1-k);
 h.x=a.ox+(a.x-a.ox)*p;h.y=a.oy+(a.y-a.oy)*p;
 if(k<1)return;
 s.lunge=null;h.sw=6;
 var n=0;
 targets(s).forEach(function(u){if(!s.over&&d(h,u)<=a.r)n+=hurt(s,u,h,42,true,4)});
 if(n){h.hp=Math.min(h.max,h.hp+recovery882(s,24));s.follow=s.t+36;s.cd[1]=0}
 else s.miss=s.t+18
}
function castJob(s,x,y){
 var h=s.hero,p=plan(s,x,y);
 if(s.role===3&&s.follow>s.t){
  var n=0;
  targets(s).forEach(function(u){if(!s.over&&d(h,u)<=144)n+=hurt(s,u,h,39,true,4)});
  if(n){h.sw=7;h.special817=s.t;s.follow=0;s.cd[1]=78;s.finisher=s.t+12}
  else s.miss=s.t+12;
  return
 }
 if(!p.ready){s.miss=s.t+12;return}
 p.t=s.t;h.special817=s.t;s.frozen817=0;
 if(s.role===2){s.frost=p;s.cd[1]=126;h.sw=8;cold(s)}
 else{p.ox=h.x;p.oy=h.y;s.lunge=p;h.roll=0;s.cd[1]=115}
}

// The shield covers the segment in front of the target, not a radius around the captain.
function line900(plan){
 var p=point884(plan[0]),c=point884(plan[4]),x=c.x-p.x;
 return x>=54&&x<=96&&Math.abs(p.y-c.y)<=34
}
// Test the actual line of attack at contact. Side hits, skills and counters bypass the brace.
function brace900(s){
 if(!s.brace900||!s.fleet866||s.intro866||s.over)return false;
 var h=s.hero,c=s.chief,u=s.teams[0];
 if(!u.hp||!c.hp||u.stun||u.inv||u.rush||h.counter||d(u,c)>=146)return false;
 if(!line900(s.fleet866)||(s.braced900||0)>=5)return false;
 var dx=h.x-c.x,dy=h.y-c.y,l=Math.hypot(dx,dy),x=u.x-c.x,y=u.y-c.y;
 return l>32&&dx*x+dy*y>=l*20&&dx*x+dy*y<=l*(l-14)&&Math.abs(dx*y-dy*x)<=l*34
}
function normal900(s,t,n,counter){
 if((s.braced900||0)>=5||counter||t!==s.teams[0]||!brace900(s))return n;
 s.braced900=(s.braced900||0)+1;
 return n*.65
}



function intercept881(s,target){
 if(!s.wall881||!s.fleet866||!target||!target.hp||s.over||s.intro866||s.role!==1&&s.role!==2)return null;
 var u=s.teams[0],h=s.hero;
 if(u===target||!u.hp||u.stun||u.inv||h.counter)return null;
 var dx=target.x-h.x,dy=target.y-h.y,len=Math.hypot(dx,dy);
 if(len>jobs[s.role][5]||len<32)return null;
 var x=u.x-h.x,y=u.y-h.y,along=(dx*x+dy*y)/len;
 if(along<14||along>len-12||Math.abs(dx*y-dy*x)>len*34)return null;
 return u
}
function block881(s,u,t){
 if(t)s.blocks881=(s.blocks881||0)+1;
 if(t&&highlights944.has(s))note944(s,0,'cover',t===s.chief?2:1,t===s.chief?4:t.kind);
 s.block881=[s.t,u.x,u.y,t?t.id:-1,Math.atan2(s.hero.y-u.y,s.hero.x-u.x)]
}
function knocks881(s,u,counter){
 return !!(s.wall881&&s.fleet866&&u===s.teams[0]&&!counter&&!u.stun&&!u.inv&&(s.role===1||s.role===2))
}

function shot930(s,base){
 if(!s.class930||s.role!==1||!(s.slip929>s.t)||s.lock>=0||d(s.hero,base)>=145)return base;
 var pick=null,best=Infinity;
 targets(s).forEach(function(u){
  var range=d(s.hero,u);
  if(u.inv||range<145||range>jobs[1][5]||range>=best||intercept881(s,u))return;
  best=range;pick=u
 });
 return pick||base
}
function reticle88(s,x,y){
 var h=s.hero,j=jobs[s.role],r=j[5],a=targets(s),l=Math.hypot(x,y),best=null,dist=Infinity;
 if(l<7){var near=shot930(s,nearest(s));if(d(near,h)<=r)best=near}
 else a.forEach(function(u){
  var dx=u.x-h.x,dy=u.y-h.y,z=d(u,h),along=(dx*x+dy*y)/l,off=Math.abs(dx*y-dy*x)/l;
  if(s.shield814&&u===s.chief)return;if(z<=r&&along>=0&&off<=(s.role===0||s.role===3?60:42)&&off+.18*z<dist){dist=off+.18*z;best=u}
 });
 var wall=intercept881(s,best);
 var v=best?{x:best.x-h.x,y:best.y-h.y}:l<7?facing(s,0,0,2):{x:x,y:y};
 var n=Math.hypot(v.x,v.y)||1;
 return {target:wall||best,covered:wall?best:null,x:v.x/n,y:v.y/n,r:wall?d(wall,h):r}
}
function swing88(s,x,y){
 var h=s.hero,j=jobs[s.role];
 if(s.duel&&s.duel.leap)return;
 if(!s.direct||h.atk||h.stun||h.roll||s.lunge)return;
 var plan=reticle88(s,x,y),t=plan.target;
 h.sw=6;
 s.stroke={t:s.t,x:plan.x,y:plan.y,r:t?d(h,t):plan.r};
 if(!t){s.miss=s.t+12;h.atk=6;return}
 h.atk=s.path[0]===2?Math.round(j[7]*.8):j[7];h.combo++;
 var big=h.combo%3===0,counter=h.counter;h.counter=0;
 var knock=knocks881(s,t,counter);if(knock)block881(s,t,plan.covered);
 var landed=hurt(s,t,h,normal900(s,t,Math.round(j[6]*(counter?2.25:big?(s.trip?2:1.75):(s.trip?1.22:1))),counter),big||!!counter,knock?11:counter?7:big?8:1+s.role);
 if(landed){blade855(s,t);edge817(s,t)}
 if(!s.hunt814&&soloHero(s)&&landed&&big&&t.hp)s.beat={id:t.id,end:s.t+27};
 targets(s).forEach(function(u){
  if(u===t||s.over)return;
  if(s.path[1]===0&&d(t,u)<166)hurt(s,u,h,9,false);
  if(s.role===2&&d(t,u)<88)hurt(s,u,h,10,false);
  if(soloHero(s)&&big&&s.role===0&&d(u,h)<125)hurt(s,u,h,17,false,1)
 })
}

function timingOrder(s,side,k){
 if(!s.trip||!!s.trip.k!==!!side)return;
 if(!side&&k===19){
  var h=s.hero,w=s.beat;
  if(!w||s.t>=w.end||s.lunge||h.roll||h.stun)return;
  var target=targets(s).filter(function(a){return a.id===w.id})[0];
  if(!target||target.inv||d(h,target)>jobs[s.role][5]+38)return;
  var clean=w.end-s.t<=12;
  s.beat=null;h.sw=6;
  var dmg=hurt(s,target,h,clean?28:13,true,clean?8:9);
  if(dmg){
   s.accents=(s.accents||0)+1;s.clean=(s.clean||0)+(clean?1:0);
   s.beatMark=s.t+18;s.exact=clean;
   if(clean)s.power=Math.min(100,s.power+5);
   else if(!s.ward||s.wardEnd<=s.t||s.wardEnd<=s.t+36){s.ward=32;s.wardEnd=s.t+36}
  }
 }
 if(side&&k===18&&s.salvo>s.t){
  var remaining=s.salvo-s.t,b=s.blasts.filter(function(p){return p[6]===s.salvo})[0];
  if(!b)return;
  var perfect=remaining>=3&&remaining<=9;
  s.salvo=0;s.blasts.splice(s.blasts.indexOf(b),1);
  var pt={x:b[0],y:b[1]},r=perfect?104:b[3];
  s.boom={x:pt.x,y:pt.y,r:r,t:s.t,clean:perfect};
  if(d(s.hero,pt)<r&&hurt(s,s.hero,s.chief,perfect?59:38,true,perfect?8:5)){
   s.accents=(s.accents||0)+1;s.clean=(s.clean||0)+(perfect?1:0);
   if(perfect)s.energy=Math.min(10,s.energy+1)
  }
 }
}

function fin839(s){
 var h=s.hero,u=nearest(s),r=s.role,l=d(h,u),reach=[386,480,408,320][r];
 return {u:u,far:l>reach,bonus:r===1&&l>=210,range:reach,l:l}
}
function cast839(s){
 var a=fin839(s),r=s.role,h=s.hero,u=a.u,m=s.duel;
 if(a.far||u.inv||m.plates&&u===s.chief&&u.hp<=Math.ceil(u.max*floor850(m))){s.miss=s.t+22;return}
 var v={r:r,t:s.t,x:h.x,y:h.y,tx:u.x,ty:u.y,id:u.id,bonus:a.bonus};
 if(r===0||r===3){toward(h,u,Math.max(0,a.l-62));h.roll=0}
 var stun839=u.stun;var n=hurt(s,u,h,[85,a.bonus?108:73,60,80][r],true,6);
 if(!n)return;
 u.stun=Math.max(stun839,u.stun);v.damage=n;m.fin839=v;
 s.events814[s.events814.length-1][13]=true;
 m.total839=(m.total839||0)+n;h.special817=s.t;h.sw=8;s.power=0;s.miss=0;
 if(r===0){s.cd[0]=0;h.inv=Math.max(h.inv,10)}
 if(r===2){u.slow=Math.max(u.slow,66);v.due=s.t+18}
 if(r===3){
  v.shield=Math.min(200,100+Math.round((h.max-h.hp)*.22));
  v.span=s.run822?24:90;
  if(s.run822&&!(s.open814>s.t))v.shield=18;
  s.shell839=v.shield;s.until839=s.t+v.span
 }
}
function echo839(s){
 var v=s.duel.fin839;if(!v||v.r!==2||s.t!==v.due)return;
 var u=v.id===s.chief.id?s.chief:s.teams[0];
 v.echo=u.hp&&d(u,{x:v.tx,y:v.ty})<=121?hurt(s,u,s.hero,55,true,3):0;
 if(v.echo){s.events814[s.events814.length-1][13]=true;s.duel.total839+=v.echo}
 v.damage+=v.echo
}
function medic838(s){
 var m={count:0,total:0,chief:0,crew:0,amount:[]};
 s.teams.concat(s.chief).forEach(function(u,i){
  var n=u.hp>0?Math.max(0,Math.min(u.max-u.hp,i===5?86:51)):0;
  m.amount.push(n);if(!n)return;
  m.total+=n;m.count++;if(i===5)m.chief=n;else m.crew+=n
 });
 return m
}
function aid838(s){
 if(s.cap!==2)return true;
 if(!s.aim836||s.trip||s.easy)return s.chief.hp<s.chief.max-40;
 var m=medic838(s);
 return s.chief.hp<s.chief.max*.5||s.chief.hp<s.chief.max-86&&m.crew>=41
}
function grip864(s){
 var m=s.trip&&s.trip.crab;
 return !!(m&&!s.trip.k&&m.due>s.t&&m.evade856===m.due)
}
function throw864(s,m){
 m.ready856=0;m.tap864=false;m.shot856={x:s.hero.x,y:s.hero.y,t:s.t,end:s.t+10};
 m.returns856=(m.returns856||0)+1;s.hero.sw=7;s.hero.special817=s.t
}
function order(s,side,a,auto866){
 if(s.intro866||s.fleet866&&side&&auto866!==fleetTick866)return;
 if(!s.hero.hp||!s.chief.hp||s.over||!Array.isArray(a)||!Number.isFinite(a[1])||!Number.isFinite(a[2]))return;
 if(!side&&s.trip&&s.trip.k&&s.trip.blocked&&s.t<s.trip.land+(s.trip.salvo857&&s.trip.salvo857.match?48:34))return;
 if(a[0]===27){if(side)send859(s);return}
 if(a[0]===26){if(side)send857(s,a[1]);return}
 if(side&&s.receipt847&&a[0]===25){
  var runner=s.teams[1],line=runner.line846;
  if(!(a[3]>0&&a[3]===(a[3]|0)&&a[4]>0&&a[4]===(a[4]|0)))return;
  var status=!runner.hp||!line?3:line.id!==a[3]?4:s.t>=line.lock?2:1;
  if(status===1)command(s,12,a[1],a[2]);
  s.reply847=[a[4],status];return
 }
 if(side&&s.receipt847&&a[0]===6&&a[3]>0&&a[3]===(a[3]|0)){
  var born=s.calls;
  command(s,6,a[1],a[2]);
  if(s.calls!==born&&s.teams[1].line846)s.teams[1].line846.id=a[3];
  return
 }
 if(!side&&s.run822&&s.run822.dashing843&&a[0]!==0)return;
 if(!side&&s.duel&&a[0]===22){throw816(s);return}
 if(side&&a[0]===23){
  if(a[1]===0&&a[2]===0)tie817(s);
  else if(s.aim836)tie817(s,a[1]-1,a[2]-1);
  return
 }
 if(side&&a[0]===24){
  if(s.link819){cancel819(s);return}
  var team=crew819(s);if(!team)return;
  s.link819={ordered:s.t,i:team[0].kind,j:team[1].kind,ids:[team[0].id,team[1].id],end:Math.max(s.t,300)+180};return
 }
 if(a[0]===21&&side){
  var pair=twins(s);if(!pair||s.teams[4].hp||s.energy<2)return;
  var x0=(pair[0].x+pair[1].x)/2,y0=(pair[0].y+pair[1].y)/2;
  pair.forEach(function(z){z.hp=0;z.fall=0;if(s.lock===z.id)s.lock=-1});
  s.energy-=2;s.calls++;s.bossUsed=true;
  var giant=unit(6,x0,y0,army[4][2]);giant.kind=4;giant.rank=1;giant.pop=18;giant.atk=8;s.teams[4]=giant;
  giant.fused=traits819(pair);giant.healAt=s.t+12;s.link819=null;s.joined=s.t;return
 }
 if(a[0]===20&&!side&&s.direct){swing88(s,a[1],a[2]);return}
 if(a[0]===18||a[0]===19){timingOrder(s,side,a[0]);return}
 if(s.trip&&s.trip.crab&&side&&a[0]===17){
 var crab=s.trip.crab;if(!crab.due)return;
 var pick=s.teams.filter(function(u){return u.hp>0}).sort(function(u,v){return d(u,crab.anchor)-d(v,crab.anchor)})[0];
 if(pick){if(s.link819&&(s.link819.i===pick.kind||s.link819.j===pick.kind))cancel819(s);pick.tx=crab.anchor.x;pick.ty=crab.anchor.y;pick.mark=crab.due-s.t+4;pick.rush=pick.wind=0;crab.sent=true;crab.binder=pick.kind;pick.binding=s.t}return
 }
 if(s.trip&&side&&a[0]===16){if(s.energy>=3&&(!s.trip.tower||s.trip.tower.hp<=0)){s.energy-=3;s.trip.tower={x:bound(a[1],404,820),y:bound(a[2],114,310),hp:160}}return}var h=s.hero,k=a[0],x=a[1],y=a[2],u,t,v,r=s.role,n=0;
 if(!side){
 if(s.trip&&(s.trip.land>s.t||s.trip.crab&&s.trip.k&&(s.trip.crab.due||s.trip.crab.open>s.t)&&k!==5))return;
 if(k===0){h.dx=bound(x,-100,100)/100;h.dy=bound(y,-100,100)/100;return}
 if(k===5){choose(s,x,y);return}if(k===4){if(targets(s).some(function(z){return z.id===x}))s.lock=s.lock===x?-1:x;return}
 if(k===2&&s.fleet866&&Math.hypot(x,y)<7&&target866(s)){return866(s,target866(s));return}
 if(k===2&&s.trip&&!s.trip.k&&s.trip.crab&&Math.hypot(x,y)<7){
  var armor856=s.trip.crab;
  if(grip864(s)){armor856.tap864=true;return}
  if(armor856.ready856>s.t){if(s.lunge||h.stun)armor856.tap864=true;else throw864(s,armor856);return}
 }
 if(k===2&&s.deck827&&s.deck827.pending863>s.t&&Math.hypot(x,y)<7){s.deck827.tap863=true;return}
 if(k===2&&s.deck827&&s.deck827.until>s.t&&Math.hypot(x,y)<7){if(s.lunge||h.stun)s.deck827.queued=true;else launch827(s);return}
 if(k===1&&Math.hypot(x,y)<7&&wind843(s)){ride843(s);return}
 if(k===2&&link842(s)&&Math.hypot(x,y)<7){s.duel.attack.tap842=true;s.duel.queued=null;return}
 if(k===2&&Math.hypot(x,y)<7&&ready826(s)){return826(s);return}
 if(s.duel&&(k===1||k===2)){
 var remaining=s.cd[k-1],jump=s.duel.leap;
 if((remaining>0&&remaining<=4||jump&&k===2&&s.t-jump.t>=13)&&!s.lunge){
 s.duel.queued={k:k,x:x,y:y,until:s.t+4};return
 }
 if(!remaining)s.duel.queued=null
 }
 if(s.lunge||s.duel&&s.duel.leap&&k!==1)return;
 if(k!==1&&k!==2&&k!==3)return;
 if(k===3?s.power<100:s.cd[k-1])return;
 if(k===3&&s.duel&&!s.drill834){cast839(s);return}
 if(k===2&&soloHero(s)&&r>=2){castJob(s,x,y);return}
 t=nearest(s);v=facing(s,x,y,k);
 if(k===1){
 var crab856=s.trip&&s.trip.crab;
 if(crab856&&!s.trip.k&&crab856.due>s.t&&crab856.due-s.t<=11&&Math.abs(crab856.vertical?h.x-crab856.x:h.y-crab856.y)<=63)crab856.evade856=crab856.due;
 if(crab856&&!s.trip.k&&crab856.due>s.t&&Math.hypot(x,y)<7&&Math.hypot(h.dx,h.dy)<.01){
  v=crab856.vertical?{x:h.x<480?1:-1,y:0}:{x:0,y:h.y<222?1:-1}
 }
 if(s.lane846&&danger846(s)&&!s.snare&&Math.hypot(x,y)<7&&Math.hypot(h.dx,h.dy)<.01){
  var unit846=s.teams[1],track=unit846.line846;
  var ux=track.x-unit846.x,uy=track.y-unit846.y,size=Math.hypot(ux,uy)||1;
  var dir=(222-h.y)*ux-(480-h.x)*uy<0?-1:1;
  if(size>1)v={x:-dir*uy/size,y:dir*ux/size}
 }
 if(s.duel&&s.duel.attack&&Math.hypot(x,y)<7&&Math.hypot(h.dx,h.dy)<.01){
 var tell=s.duel.attack,dx=tell.x-tell.ox,dy=tell.y-tell.oy,len=Math.hypot(dx,dy)||1;
 if(tell.outer){var away=d(h,tell)||1;v={x:(h.x-tell.x)/away,y:(h.y-tell.y)/away};if(away<2)v={x:h.x>657?-1:1,y:0}}
 else if(tell.kind===1){
 var sign=(337-h.y)*dx-(657-h.x)*dy>0?1:-1;
 v={x:-sign*dy/len,y:sign*dx/len}
 }else if(tell.kind===0){
 var gap=d(tell,h);
 if(gap>6)v={x:(h.x-tell.x)/gap,y:(h.y-tell.y)/gap};
 else v={x:0,y:h.y>337?-1:1}
 }
 }
 if(s.deck827){
  if(Math.hypot(x,y)<7&&Math.hypot(h.dx,h.dy)<.01){
   var hook=s.deck827.anchor;
   if(hook&&d(h,hook)<hook.r)v={x:hook.x<480?1:-1,y:0};
   else if(threat827(s))v=dodge827(s)
  }
  catch827(s)
 }
 if(s.run822&&Math.hypot(x,y)<7&&Math.hypot(h.dx,h.dy)<.01){
  var escape=s.run822.shell&&s.run822.shell.due-s.t<=9&&exit840(s);if(escape)v=escape
 }
 if(s.run822&&s.run822.sails843){
   var shell843=s.run822.shell;
   if(shell843&&shell843.due>s.t&&shell843.due-s.t<=9&&d(h,shell843)<96)shell843.sail843=true
  }
  var disc862=s.duel&&s.duel.disc862;
  if(disc862&&!disc862.end&&!disc862.back&&disc862.due>s.t&&disc862.due-s.t<=14&&d(h,disc862)<=disc862.r){
   disc862.catchAt=s.t
  }
  if(s.duel)s.duel.rolled=s.duel.attack&&s.duel.attack.due>s.t&&danger816(s.duel.attack,h)?s.t:null;if(soloHero(s)&&r===0)s.lastRoll=s.t;if(!s.trip)s.teams.concat(s.chief).forEach(function(enemy){
  if(dodge854(s,enemy)){
   enemy.evade854=s.t+enemy.wind;
   if(s.fleet866&&(!s.dodge867||s.dodge867[0]>enemy.evade854))s.dodge867=[enemy.evade854,enemy.id]
  }
 });
 if(s.fleet866)roll894(s);
 h.parried=false;h.roll=6;h.rx=v.x;h.ry=v.y;h.inv=12;h.stun=0;s.cd[0]=s.path[1]===2?38:64;return}
 var ult=k===3,sweep=k===2&&r===0&&soloHero(s)&&s.riposte>s.t;
 var shot=k===2&&r===1&&soloHero(s)?aim(s,x,y):null;
 if(sweep){
 var focus=d(h,s.chief)<355?s.chief:t;
 if(d(h,focus)>=355){s.miss=s.t+22;return}
 var ox=h.x,oy=h.y;
 toward(h,focus,Math.min(162,Math.max(0,d(h,focus)-57)));
 h.roll=0;s.riposte=0;h.special817=s.t;s.riposteHit=s.t+25;
 s.sweep={x:ox,y:oy,tx:h.x,ty:h.y,t:s.t}
 }
 if(ult){if(d(h,t)>355){s.miss=s.t+22;return}toward(h,t,Math.max(0,Math.min(188,d(h,t)-60)))}
 var aimed901=s.aim901&&!ult?aim901(s,x,y):null;
 targets(s).forEach(function(b){
 var l=d(b,h);
 var ok=ult?l<178:aimed901?aimed901.ids.indexOf(b.id)>=0:r===0?l<(sweep?214:161):r===1?shot?shot.ids.indexOf(b.id)>=0:inline(h,b,v):r===2?d(t,b)<124&&d(h,t)<320:b===t&&l<144;
 if(ok){n+=hurt(s,b,h,ult?78:sweep?66:[47,58,42,64][r],true,ult?6:sweep?7:r+1);if(r===2)b.slow=70}
 });
 if(shot&&n&&stop840(s)&&shot.ids.indexOf(s.chief.id)>=0){
  var r840=s.run822;
  r840.stopped840=(r840.stopped840||0)+1;
  r840.cut840={x:r840.shell.x,y:r840.shell.y,t:s.t};
  if(r840.sails843){r840.walk845=0;r840.wind843=s.t+39}
  r840.shell=null
 }
 if(shot&&n){
 s.arrow={x:h.x,y:h.y,dx:shot.x,dy:shot.y,t:s.t,reward:shot.reward};
 if(shot.reward)s.refund=s.t+30
 }
 if(aimed901&&r===1&&n)s.bow917=[s.t,Math.round(aimed901.dx*1000),Math.round(aimed901.dy*1000)];
 if(aimed901&&r===2&&n)s.ice901=[s.t,aimed901.x,aimed901.y];
 if(n){h.sw=8;h.special817=s.t;if(ult){s.power=0;h.inv=8}else{s.cd[1]=[113,105,126,115][r];if(r===3){var prior917=h.hp;h.hp=Math.min(h.max,h.hp+recovery882(s,24));if(h.hp>prior917&&(s.duel||s.fleet866))s.drain917=[s.t,h.hp-prior917]}}}else s.miss=s.t+22
 if(n&&shot&&shot.reward)s.cd[1]=60
 if(n&&shot&&!s.shield814&&!s.over&&s.duel&&!s.duel.elite&&!s.run822&&!s.drill834&&shot.ids.indexOf(s.chief.id)>=0&&!s.duel.attack&&!s.duel.leap&&d(h,s.chief)<150){
  s.duel.repel855={t:s.t,x:s.chief.x,y:s.chief.y,dx:shot.x,dy:shot.y};
  s.cd[1]=60
 }
 }else{
 if(k>=5&&Number.isInteger(k)){if(s.link819&&(k===9||k===10||k===11+s.link819.i||k===11+s.link819.j))cancel819(s);command(s,k,x,y);return}if(k===0||k===1||k===4){u=k===4?s.chief:s.teams[k];redirect825(u);u.tx=bound(x,134,829);u.ty=bound(y,106,338);u.mark=150;return}
 if(k===2&&!s.cd[2]){var blast=[bound(x,130,830),bound(y,100,342),25,86,38];
 if(s.trip&&s.trip.k){s.salvo=s.t+25;blast[6]=s.salvo}
 if(s.deck827){blast[2]=33;blast[6]=0;blast[5]=0;blast[7]=33}
 s.blasts.push(blast);s.cd[2]=126}
 if(k===3&&!s.cd[3]){
 var aid=s.cap===2?medic838(s):null;
 if(aid&&!aid.total)return;
 s.cd[3]=222;
 if(!s.cap)targets(s).forEach(function(u){if(u.line846)return;u.rush=31;u.mark=0;u.stun=0});
 if(s.cap===1)s.guard=75;
 if(aid){
  s.aid838=[s.t,aid.total,aid.count];
  s.teams.concat(s.chief).forEach(function(u,i){
   var n=aid.amount[i];if(!n)return;
   u.hp+=n;s.aid838.push(Math.round(u.x),Math.round(u.y),n)
  })
 }
 if(s.cap===3)for(var i=-1;i<=1;i++)s.blasts.push([h.x+i*95,h.y,29+i*7,72,32]);
 s.call=s.t+31
 }
 }}
function step(s){
 if(s.over)return;
 s.t++;if(s.g933){for(var gi=s.g933.length-3;gi>=0;gi-=3)if(s.t-s.g933[gi]>=21)s.g933.splice(gi,3);if(!s.g933.length)delete s.g933}if(s.bow917&&s.t-s.bow917[0]>=10)delete s.bow917;if(s.drain917&&s.t-s.drain917[0]>=18)delete s.drain917;if(s.r893&&s.t>=s.hit866)delete s.r893;if(s.intro866){s.intro866--;return}if(s.fleet866)fleetTick866(s);if(s.chief.evade854<s.t)delete s.chief.evade854;if(s.trip){Sea.tick(s);if(s.over)return}s.teams.forEach(function(u){if(u.evade854<s.t)delete u.evade854;if(u.fall)u.fall--});phase(s);s.fx=s.fx.filter(function(f){return s.t-f[1]<15});
 if(s.trip&&s.trip.k){rendezvous819(s);pulse819(s);cover857(s);harbor859(s);if(s.over)return}
 var h=s.hero,c=s.chief,j=jobs[s.role],a=targets(s),t=nearest(s),i;
 for(i=0;i<4;i++)if(s.cd[i])s.cd[i]--;
 if(s.duel){
 guard862(s);if(s.over)return;
 if(s.until839<=s.t)s.shell839=0;
 var recoil855=s.duel.repel855;
 if(recoil855&&!s.duel.leap&&!s.duel.attack&&s.t-recoil855.t<=8){
  var push855=(9-s.t+recoil855.t)*3.7;
  move(s.chief,recoil855.dx*push855,recoil855.dy*push855,push855)
 }
  var shove=s.duel.push842;
  if(shove&&s.t-shove.t<=6&&!h.roll&&!s.lunge){
   var force=(7-s.t+shove.t)*5;move(h,shove.x*force,shove.y*force,force)
  }else s.duel.push842=null;
 if(s.run822){salvo822(s);if(s.over)return}
 flight816(s);if(s.over)return;echo839(s);if(s.over)return;
 var q=s.duel.queued;
 if(q&&s.t>q.until)s.duel.queued=null;
 else if(q&&!s.cd[q.k-1]&&!s.lunge&&!(q.k===2&&s.duel.leap)){
  s.duel.queued=null;order(s,0,[q.k,q.x,q.y]);if(s.over)return
 }
 }
 var boss856=s.trip&&!s.trip.k&&s.trip.crab;
 if(boss856&&boss856.tap864&&boss856.ready856>s.t&&!s.lunge&&!h.stun)throw864(s,boss856);
 if(boss856&&boss856.shot856&&s.t>=boss856.shot856.end){
  boss856.shot856=null;
  var hit856=hurt(s,c,h,145,false,7,true,false,3);
  boss856.impact856={x:c.x,y:c.y,t:s.t,n:hit856};
  if(s.over)return
 }
 if(s.deck827){
  var deck=s.deck827;
  if(deck.queued&&deck.until>=s.t&&!s.lunge&&!h.stun)launch827(s);
  else if(deck.until===s.t&&s.trip.f<10)launch827(s,true);
  shell827(s);if(s.over)return
 }
 if(s.guard)s.guard--;if(s.trip&&s.trip.k)Formation.tick(s);
 [h].concat(a).forEach(function(u){['counter','pop','inv','hit','slow','atk','sw','stun','mark'].forEach(function(k){if(u[k])u[k]--})});
 if(s.follow&&s.t>=s.follow){s.follow=0;s.cd[1]=74}
 if(s.frost)cold(s);if(s.over)return;
 if(s.run822&&s.run822.dashing843)glide843(s);else if(s.lunge)uppercut(s);else if(h.roll){h.roll--;move(h,h.rx*22,h.ry*22,22)}
 else if(!h.stun)move(h,h.dx*5.45,h.dy*5.45,h.slow?3.1:5.45);
 if(s.over)return;
 if(s.duel&&s.duel.loot909)salvage909(s);
 if(s.duel&&s.duel.cross855){claim855(s);if(s.over)return}
 if(s.supply830&&!s.supply830.pick&&s.t<=180){
 var box=s.supply830;
 if(d(h,{x:356,y:153})<=39){box.pick=1;s.power=100}
 else if(d(h,{x:356,y:290})<=39){box.pick=2;s.ward=160;s.wardEnd=99999}
 if(box.pick)box.at=s.t
 }
 if(s.deck827){anchor828(s);if(s.over)return}
 if(!t.hp)t=nearest(s);
 if(s.hunt814)t=nearest(s);
 if(!s.direct&&!(s.run822&&s.run822.dashing843)&&!(s.duel&&s.duel.leap)&&!s.lunge&&!h.stun&&!h.atk&&d(t,h)<=j[5]){
 h.atk=s.path[0]===2?Math.round(j[7]*.8):j[7];h.sw=6;h.combo++;if(s.hunt814){var len=d(h,t)||1;s.stroke={t:s.t,x:(t.x-h.x)/len,y:(t.y-h.y)/len,r:len}}var counter=h.counter,big=counter||h.combo%3===0;h.counter=0;
 if(!counter)t=shot930(s,t);
 var wall=counter?null:intercept881(s,t);var covered=wall?t:null;if(wall)t=wall;var knock=knocks881(s,t,counter);if(knock)block881(s,t,covered)
 var landed=hurt(s,t,h,normal900(s,t,j[6]*(counter?2.25:big?1.75:1),counter),big,knock?11:counter?7:0);
 if(landed){blade855(s,t);edge817(s,t)}
 if(!s.hunt814&&landed&&soloHero(s)&&h.combo%3===0&&t.hp)s.beat={id:t.id,end:s.t+27};
 if(s.path[1]===0)a.forEach(function(u){if(u!==t&&d(t,u)<166)hurt(s,u,h,9,false)});if(s.role===2)a.forEach(function(u){if(u!==t&&d(t,u)<88)hurt(s,u,h,10,false)})
 }
 if(s.over)return;
 var wings=s.wing901?[s.teams[2].x,s.teams[2].y,s.teams[3].x,s.teams[3].y]:null;
 a.forEach(function(u){
 if(!u.hp||s.over||u.stun)return;
 if(s.duel&&s.duel.disc862&&u===s.teams[0]&&!s.duel.disc862.end)return;
 if(s.shield814&&u===c)return;
 var z=army[u.kind],m=u.id===2?jobs[s.cap+4]:[0,0,0,0,0,z[3],z[4],z[5]];if(u.kind===2&&u.braced)m[5]=310;
 if(u.fused&4)m[5]=277;if(u.fused&2)m[7]=23;
 if(s.link819&&s.t>=300&&s.energy>=2&&!(s.trip.crab&&s.trip.crab.due)&&(u.kind===s.link819.i||u.kind===s.link819.j))return;
 
 if(s.trip&&s.trip.crab&&s.trip.crab.due&&s.trip.crab.binder===u.kind&&u.binding>=s.trip.crab.start){toward(u,s.trip.crab.anchor,5.7);return}
 if(s.trip&&s.trip.k&&s.trip.land>s.t&&s.trip.post857&&s.trip.post857.id===u.kind&&u.post857===s.trip.post857.t){
  toward(u,s.trip.post857,u.slow?2.18:7);return
 }
 if(s.trip&&s.trip.port859&&s.trip.port859.runner===u.kind&&!s.trip.port859.end){toward(u,s.trip.port859,u.slow?3.5:7);return}
 if(s.fleet866){
  var start884=s.fleet866[u===c?4:u.kind],col=start884<12?start884%4:bound((point884(start884).x-480)/111,0,3);
  if(!u.wind&&!u.rush&&s.t<90+col*35&&d(u,h)>m[5])return;
  if(u.kind===3){if(s.herb882&&s.herb882.due)return;support(s,u);if(d(c,u)>125&&!u.atk)toward(u,c,2.4);return}
  if(u.kind===0&&d(c,h)>184&&d(u,h)>127&&d(c,u)<146){if(d(c,u)>118)toward(u,c,2.3);else if(d(c,u)<93)toward(u,h,2.3);return}
  if(u.kind===1&&!u.sent866&&d(u,h)<203){u.sent866=1;u.rush=22}
  if(u.kind===2){m[5]=257;if(!u.wind&&d(u,h)<125)move(u,u.x-h.x,u.y-h.y,2.6)}
 }
 if(support(s,u)&&!u.mark)return;
 if(u.line846){rush846(s,u,h);return}
 if(u.rush){u.rush--;toward(u,h,9);if(d(u,h)<68){u.rush=0;hurt(s,h,u,16,false)}return}
 if(s.duel&&u===c){captain(s,u);return}
 if(u.wind){if(!--u.wind){u.sw=6;u.atk=m[7];if(!s.trip&&u.evade854===s.t&&h.inv)reward854(s,h,u);if(d(h,{x:u.ax,y:u.ay})<u.rad)hurt(s,h,u,m[6],u.id===2);else if(s.sail929&&h.dx*h.dx+h.dy*h.dy>.25&&!h.inv&&!h.roll&&!s.dodge867&&u.evade854!==s.t&&!(s.slip929>s.t)){s.slip929=s.t+60;s.slips929=(s.slips929||0)+1}}return}
 var dest=u.mark?{x:u.tx,y:u.ty}:h;
 if(s.trip&&s.trip.land>s.t&&!u.mark)return;
 if(u===c&&s.trip&&s.trip.k&&!u.mark&&d(u,h)>m[5]&&s.trip.tower&&s.trip.tower.hp&&d(s.trip.tower,h)>226)dest=s.trip.tower;
 if(u.mark===1&&d(u,dest)>10&&!s.duel&&u.extra825>0){u.extra825--;u.mark=2}
 if(d(u,dest)>(u.mark?2:u.braced?m[5]:m[5]*.68))toward(u,dest,speed825(u,c)*(u.mark?1.5:1));
 if(!(s.trip&&s.trip.crab&&!s.trip.k&&(s.trip.crab.due||s.trip.crab.ready856>s.t||s.trip.crab.shot856||s.trip.crab.next-s.t<17))&&(!s.deck827||!s.deck827.anchor&&!s.blasts.length&&!s.trip.w.length&&(!s.deck827.at||s.t-s.deck827.at>9))&&(!u.mark||d(u,dest)<10)&&!u.atk&&d(h,u)<=m[5]&&!(s.hunt814&&s.trip.f===1&&u===c)){u.ax=h.x;u.ay=h.y;
 if(s.class930){
  u.shots930=(u.shots930||0)+1;
  if(u.shots930%2===0){
   u.ax=bound(h.x+48*h.dx,95,865);u.ay=bound(h.y+48*h.dy,100,351)
  }
 }
 u.wind=s.class930&&u.shots930%2===0?15:s.windTicks||10;u.rad=s.sail929?(u.id===2?72:66):u.id===2?76:u.kind===4?116:70}
 });
 if(wings&&!s.over)for(var idx=2;idx<=3;idx++){
  var wing=s.teams[idx];
  if(wing.hp&&s.t>=90+bound((point884(s.fleet866[idx]).x-480)/111,0,3)*35)flank901(s,wing,wings[idx*2-4],wings[idx*2-3])
 }
 if(s.ice901&&s.t-s.ice901[0]>=12)delete s.ice901;
 a.forEach(function(u,i){[h].concat(a.slice(0,i)).forEach(function(v){if(!u.line846&&!(s.duel&&u===c&&s.duel.attack)&&d(u,v)<49)move(u,(u.x-v.x)||1,u.y-v.y,4)})});
 if(s.aid838&&s.t-s.aid838[0]>=32)delete s.aid838;
 if(s.tactics){net817(s);if(s.over)return}
 s.blasts=s.blasts.filter(function(b){if(--b[2]>0)return true;
 if(s.deck827&&b[8]&&!s.over){s.deck827.pending863=0;s.deck827.queued=!!s.deck827.tap863;s.deck827.tap863=false;s.deck827.until=s.t+42;s.deck827.caught++;s.deck827.at=s.t;return false}
 if(b[5])targets(s).forEach(function(u){if(d(u,{x:b[0],y:b[1]})<b[3])hurt(s,u,h,38,true)});if(!s.over&&d(h,{x:b[0],y:b[1]})<b[3]){
  var dealt869=hurt(s,h,c,b[4],true,5);
  if(s.fleet866&&dealt869&&b[8]){review869(s)[3+b[8]]++;if(s.over)close869(s)}
 }return false});
 if(!s.over&&s.duel&&s.t>=s.trip.limit){s.over=2;s.reason='시간 초과';return}
 if(!s.over&&s.t>=(s.fleet866?2790:2700)){close869(s);if(!s.trip)s.film854=ledger854.get(s)||[0,0,0,0,0,0,0];s.over=h.hp/h.max>c.hp/c.max?1:2;s.reason=h.hp/h.max===c.hp/c.max?'동률 · 선장 방어 성공':'남은 체력 비율 판정'}
}
function sweep836(s,hard){
 var h=s.hero,line=s.snare,u=s.teams[line.i],v=s.teams[line.j];
 if(!u.hp||!v.hp||line.live-s.t< -30)return;
 var cx=bound(h.x+(hard?32*h.dx:0),140,820),cy=bound(h.y+(hard?32*h.dy:0),111,332);
 var vertical=Math.abs(u.y-v.y)>Math.abs(u.x-v.x);
 if(h.x<218||h.x>745)vertical=true;
 if(h.y<177||h.y>267)vertical=false;
 var first=vertical?u.y<v.y:u.x<v.x;
 [u,v].forEach(function(m,i){
  var dir=(i===0)===first?-1:1;
  var x=bound(cx+(vertical?0:dir*83),134,829),y=bound(cy+(vertical?78*dir:0),106,338);
  if(!m.mark||Math.hypot(m.tx-x,m.ty-y)>27)command(s,11+m.kind,x,y)
 })
}
function bot(s,side,hard){if(s.over||s.intro866||s.fleet866&&side)return;
 if(hard===2&&s.fleet866&&!side)hard=false;
 if(side&&s.hunt814&&s.trip.f===1)return;
 if(s.t%(hard?5:s.fleet866?7:11))return;
 if(side&&s.trip&&s.trip.k&&s.trip.port859&&!s.trip.port859.end){
  var port=s.trip.port859;
  if(s.t-port.start>=45&&port.runner<0&&!port.progress){
   if(!runner859(s))order(s,1,[5,port.x,port.y]);
   order(s,1,[27,0,0])
  }
  return
 }
 if(s.trip&&s.trip.crab&&!side&&!s.trip.k&&s.trip.crab.vertical&&s.trip.crab.due){order(s,0,[0,s.hero.x<480?100:-100,0]);return}
 if(s.trip&&s.trip.crab&&side===s.trip.k&&s.trip.crab.due){if(side)order(s,1,[17,0,0]);else {order(s,0,[0,0,s.trip.crab.y<220?100:-100]);return}}
 var h=s.hero,t=nearest(s);
 if(side){
 if(s.trip&&s.trip.j===6&&s.t%150===0)order(s,1,[8,640,260]);if(s.t>=900&&!s.bossUsed&&s.energy>=8)order(s,1,[9,512,220]);
 if(s.t%(hard?25:66)===0&&(!s.easy||s.t>50)){
 var ids=[0,2,1,3,2,0,1,3],index=ids[(s.calls+s.cap)%8];if(hard&&s.aim836&&!s.trip&&(s.cap===3||s.cap===2)&&!s.teams[0].hp)index=0;
 if(s.teams[index].hp&&s.teams[index].rank===2)index=s.teams.slice(0,4).findIndex(function(u){return !u.hp||u.rank<2});
 if(hard&&s.aim836&&!s.trip&&s.cap===2&&s.teams[0].hp&&s.teams[0].rank===1&&s.teams[0].hp<190)index=0;
 if(index>=0)order(s,1,[5+index,index===0?s.chief.x-55:index===1?h.x+111:645,index%2?145:300])
 }
 if(s.tactics&&s.aim836&&s.t>=90&&s.t>=s.tieCd&&!s.snare&&s.energy>=2){
  var pair=pair836(s,h);
  if(pair){var left=s.teams[pair.i],right=s.teams[pair.j];
   if(segment816(h,left.x,left.y,right.x,right.y)<(hard?110:74))tie817(s)
  }
 }
 if(hard&&s.aim836&&!s.trip&&s.cap>=2&&!s.snare&&s.teams[0].hp&&d(s.chief,s.teams[0])>115&&s.t%20===0){order(s,1,[11,s.chief.x-50,s.chief.y])}
 if(s.aim836&&s.snare)sweep836(s,hard);
 if(s.deck827&&(s.deck827.anchor||s.deck827.drop&&s.t-s.deck827.drop.t<16))return;
 if(s.trip&&s.trip.crab&&!s.trip.k&&(s.trip.crab.due||s.trip.crab.open>s.t||s.trip.crab.next-s.t<39))return;
 if(s.t>75&&(!s.easy||s.t%22===0)&&(!s.deck827||!s.blasts.length&&!s.trip.w.length&&s.trip.next-s.t>39))order(s,1,[2,h.x+(hard?h.dx*67:0),h.y+(hard?h.dy*67:0)]);
 var rush837=hard&&s.aim836&&!s.trip&&s.cap===0;
 var ready837=!rush837||s.chief.hp<s.chief.max*.3||s.teams.some(function(u){return u.hp>0});
 if(ready837&&s.t>101&&(!s.deck827||s.cap!==3||!s.blasts.length&&!s.trip.w.length&&s.trip.next-s.t>40)&&d(h,s.chief)<(rush837?210:310)&&!s.cd[3]&&aid838(s))order(s,1,[3,0,0]);
 if((!s.aim836||s.trip||s.cap<2)&&hard&&!s.snare&&s.t%145===0)order(s,1,[10,0,1])
 }else{
 if(s.offer)order(s,0,[5,h.hp<h.max*.5?1:0,s.path.length]);var v=d(h,t),k=v>jobs[s.role][5]*.76?1:v<jobs[s.role][5]*.5?-1:0;
 var vx=(t.x-h.x)*k,vy=(t.y-h.y)*k+Math.cos(s.t/26)*50;
 if(s.deck827&&s.deck827.anchor){
  var anchor=s.deck827.anchor;
  order(s,0,[0,d(h,anchor)<anchor.r+12?(anchor.x<480?100:-100):0,0]);return
 }
 if(s.trip&&s.trip.k){
 if(h.x<175&&vx<=0||h.x>785&&vx>=0){vx=h.x<480?40:-40;vy=h.y<220?90:-90}
 if(h.y<135&&vy<=0||h.y>308&&vy>=0){vy=h.y<220?44:-44;vx=h.x<480?90:-90}
 }
 if(hard&&s.aim836&&!s.trip&&s.role===1){
  // Sidestep telegraphed danger. Keep normal bow spacing outside the warning.
  var danger=s.blasts.some(function(b){return b[2]<=25&&Math.hypot(b[0]-h.x,b[1]-h.y)<b[3]+30})||
   targets(s).some(function(u){return u.wind&&Math.hypot(u.ax-h.x,u.ay-h.y)<u.rad+15});
  if(danger){
   vy=h.y<=139?100:h.y>=305?-100:(h.dy<0?-95:95);
   
  }
 }
 order(s,0,[0,vx,vy]);
 if(hard&&s.aim836&&s.snare&&s.snare.live-s.t<=5&&!s.cd[0]){
  var left=s.teams[s.snare.i],right=s.teams[s.snare.j];
  if(segment816(h,left.x,left.y,right.x,right.y)<35)order(s,0,[1,0,0])
 }
 if((hard||s.fleet866&&s.t%432<300)&&s.blasts.length&&s.blasts[0][2]<10)order(s,0,[1,0,h.y>220?-30:30]);
 if(!s.easy||s.fleet866||s.t%33===0)order(s,0,[2,0,0]);order(s,0,[3,0,0])
 }}
function project824(h){
 if(h.stun)h.stun--;if(h.slow)h.slow--;
 if(h.roll){h.roll--;move(h,h.rx*22,h.ry*22,22)}else if(!h.stun)move(h,h.dx*5.45,h.dy*5.45,h.slow?3.1:5.45)
}
function copy868(s){
 var copy=JSON.parse(JSON.stringify(s)),log=ledger854.get(s);
 if(log)ledger854.set(copy,log.slice());
 // Records are immutable once added. A correction branches the five lists.
 if(highlights944.has(s))highlights944.set(copy,highlights944.get(s).map(function(row){return row.slice()}));
 if(falls899.has(s))falls899.set(copy,falls899.get(s).slice());
 if(guards899.has(s))guards899.set(copy,guards899.get(s).slice());
 if(timings894.has(s))timings894.set(copy,Object.assign({},timings894.get(s)));
 if(reviews869.has(s))reviews869.set(copy,reviews869.get(s).slice());
 return copy
}
return {observe944:observe944,landing961:landing961,moments944:moments944,shot930:shot930,aim901:aim901,wing901:wing901,line900:line900,brace900:brace900,point884:point884,pack884:pack884,col884:col884,herb882:herb882,intercept881:intercept881,copy868:copy868,pattern867:pattern867,gold866:gold866,target866:target866,deploy866:deploy866,valid866:valid866,grip864:grip864,runner859:runner859,post857:post857,holds857:holds857,dodge854:dodge854,challenge850:challenge850,goal850:goal850,bow849:bow849,lane846:lane846,danger846:danger846,storm844:storm844,wind843:wind843,link842:link842,stop840:stop840,exit840:exit840,fin839:fin839,medic838:medic838,pair836:pair836,window863:window863,threat827:threat827,ready826:ready826,speed825:speed825,slots825:slots825,project824:project824,pursuit822:pursuit822,crew819:crew819,traits819:traits819,seal818:seal818,danger816:danger816,keg816:keg816,segment816:segment816,hunt814:hunt814,twins:twins,reticle88:reticle88,plan:plan,aim:aim,grantRiposte:grantRiposte,threshold:threshold,strike:hurt,army:army,talents:talents,make:make,step:step,order:order,bot:bot,d:d,jobs:jobs,nearest:nearest}
})();

var Sea=(function(){
var names=['갑각왕 크라비','밀림의 여왕','유령 선장','심해의 문어','타락한 영웅','폭풍의 군주','빙결의 제독','용암의 거인','불멸의 해적왕','태초의 황금알'];
var islands=['가위바위 항구','가시덩굴 숲','안개의 만','침몰한 성','검은 등대','돌풍 해협','유리 빙하','붉은 화구','망자의 왕좌','태초의 둥지'];
var story=['항구의 닻줄이 밤마다 잘린다. 모래 속을 살펴라.','덩굴이 뱃길을 집어삼켰다. 독꽃이 피기 전에 건너라.','사라진 배의 종소리가 안개 속에 울린다.','바다 밑에서 솟은 성벽 사이로 촉수가 보인다.','등대 위에 너와 같은 얼굴의 그림자가 서 있다.','바람의 눈을 찾아 번개 사이를 가로질러라.','얼어붙은 함대가 마지막 신호를 보냈다.','검은 모래가 끓어오른다. 화구에서 벗어나라.','왕관이 두 번째 심장을 숨기고 있다.','바다의 첫 생명이 눈을 뜬다. 세 번의 변화를 견뎌라.'];
var rule=['전선 돌파','돌격대','원거리 매복','철갑 진형','정예 습격','의무선','포격전','속전속결','폭주','섬의 주인'];
var color=['#ee6347','#55bc77','#9697c9','#955ac1','#4269a6','#36bcd5','#9ce1ed','#e64b32','#663b66','#ffcf52'];
function setup(s,k,f){
 var n=(f-1)%100+1,b=Math.floor((n-1)/10),j=n%10,foe=k?s.hero:s.chief;
 s.trip={k:k,f:f,b:b,j:j,w:[],phase:1,next:92};var a=s.trip;
 var scale=.48+Math.min(100,f)*.005+Math.max(0,f-100)*.007;
 foe.hp=foe.max=Math.round(foe.max*scale*(j===0?1.18:j===5?1.15:1));
 if(k&&j&&j!==8&&f<=35){
 a.wave=1;a.reserve=true;a.lane=f%2?147:292;
 }
 if(k){foe.hp=foe.max=Math.round(foe.max*(1+.27*Math.max(0,1-(f-1)/70)));s.energy=9;s.chief.hp=s.chief.max=Math.round(s.chief.max*(f===100?1.2:.81));s.hero.atk=48}
 else {s.energy=4;s.hero.inv=45;if(j&&j!==1)Tide.order(s,1,[5+([0,0,1,2,0,1,3,2,1,0][j]),575,165])}
 if(k){if(j===2)foe.dx=1;if(j===3)foe.atk=0;if(j===6)foe.hp=foe.max=Math.round(foe.max*1.17);if(j===5)foe.inv=32}if(j===4){if(k)foe.inv=65;else s.guard=100}
 if(a.reserve)foe.hp=foe.max=Math.round(foe.max*.88);if(j===9)s.power=60;
 if(f===10){a.crab={next:60,due:0,open:0,count:0,breaks:0,misses:0};foe.hp=foe.max=Math.round(foe.max*(k?1.76:1.24))}
 a.limit=j===8?1350:2700;a.open=1;
}
function clawTick(s,a,bad,good){
 var c=a.crab,t=s.t;
 if(t===c.next){
 if(!a.k)c.tap864=false;
 c.start=t;c.count++;c.y=good.y;c.x=good.x;c.vertical=!a.k&&c.count%2===0;c.hot=bad.hp<bad.max*.5;
 c.due=t+(a.k?72:43)-(c.hot?9:0);
 c.anchor={x:502,y:good.y>220?151:293};c.sent=false;
 }
 if(c.due>t){
 bad.wind=0;bad.roll=0;bad.stun=2;
 if(!a.k)bad.mark=0
 }
 if(c.due===t){
 var held=a.k?c.sent&&s.teams.some(function(u){return u.hp&&u.kind===c.binder&&u.binding>=c.start&&Tide.d(u,c.anchor)<78}):(c.vertical?Math.abs(good.x-c.x):Math.abs(good.y-c.y))>63||good.inv>0;
 c.due=0;c.next=t+(c.hot?76:98);c.success=held;
 if(held){
 c.breaks++;c.open=t+54;
 bad.inv=0;bad.wind=0;bad.stun=30;
 if(a.k){s.energy=Math.min(10,s.energy+3);s.cd[2]=0}
 else {
  if(c.evade856===t&&good.inv){c.ready856=t+39;c.caught856=t}
  good.counter=54;s.power=Math.min(100,s.power+30);s.cd[1]=0;Tide.grantRiposte(s)}
 }else{
 c.misses++;c.fail=t+32;
 Tide.strike(s,good,bad,a.k?240:87,true,5)
 }
 }
}

function towardShip(u,p){u.x+=(p.x-u.x)*.46;u.y+=(p.y-u.y)*.46}
function tick(s){
 var a=s.trip;if(!a||s.over)return;
 var bad=a.k?s.hero:s.chief,good=a.k?s.chief:s.hero,t=s.t,b=a.b,j=a.j;
 if(a.k&&a.land&&t===a.land){
 var guard=s.teams.filter(function(u){return u.hp&&Tide.d(u,{x:410,y:a.lane})<101});
 var posted=Tide.holds857(s),p=a.post857;
 var tactical=!!a.scout858,correct=posted&&p.mode===+a.flank857;
 var nearby=tactical?s.teams.some(function(u){return u.hp&&Tide.d(u,{x:a.flank857?554:410,y:a.lane})<=70}):guard.length>0;
 a.blocked=nearby||!!(posted&&(!tactical||correct));
 a.glance858=!!(tactical&&posted&&!a.blocked);
 if(posted&&a.blocked){
  var u=s.teams[p.id],match=p.mode===+a.flank857;
  a.salvo857={due:t+12,source:u.id,ox:u.x,oy:u.y,match:match,fit:p.fit,factor:match?(p.fit?.37:.24):.12,id:p.id};
  u.mark=0;u.sw=10
 }
 if(a.blocked){bad.inv=0;bad.stun=posted&&a.salvo857.match?48:34;s.energy=Math.min(10,s.energy+3);bad.x=345;bad.y=a.lane}
 else{
  bad.x=570;bad.y=a.lane;
  a.raid857=t+(a.glance858?45:99);bad.inv=0;
  var loss= Math.round(good.max*(a.f<=3?.14:a.glance858?.105:.21));
  a.loss857=Tide.strike(s,good,bad,loss,true,5,true,false,5);
  if(!s.over&&a.scout858&&a.f>=11)a.port859={x:747,y:a.lane<220?292:147,start:t,training:a.f<=15,due:t+(a.f<=15?210:a.glance858?195:165),runner:-1,progress:0}
 }
 }
 if(a.k&&a.tower&&a.tower.hp>0&&t%39===0&&Tide.d(a.tower,bad)<226){a.tower.shot=t;Tide.strike(s,bad,a.tower,14,false)}
 if(s.over)return;
 var previousPhase=a.phase;
 if(!j&&b===8&&!a.rose&&bad.hp<bad.max*.24){a.rose=1;bad.hp=Math.ceil(bad.max*.64)}
 if(!j&&b===9){
 a.phase=Math.max(previousPhase,1+(bad.hp<bad.max*.67?1:0)+(bad.hp<bad.max*.34?1:0));
 if(a.phase>previousPhase){bad.inv=20;a.next=t+12}
 }
 if(t>=a.limit-1&&j===8){s.over=s.hero.hp/s.hero.max>s.chief.hp/s.chief.max?1:2;s.reason='속전속결 · 체력 판정';return}
 if(a.k&&a.land&&(t<a.land||a.blocked&&t<a.land+(a.salvo857&&a.salvo857.match?48:34)))return;
 if(a.k&&j===2&&t%132===0){bad.inv=16;towardShip(bad,good)}
 if(a.k&&j===3&&t%128===0)a.w.push([good.x,good.y,66,t+28,5]);
 if(a.k&&j===1&&t%200===0)bad.atk=0;
 if(a.crab){clawTick(s,a,bad,good);return}
 if(t>=a.next){
 a.next=t+(j?164:119-a.phase*12);
 var pat=j?j===5?b:j===7?5:j===9?3:-1:b===9?(Math.floor(t/75)+a.phase*2)%9:b;
 function add(x,y,r,delay){a.w.push([Math.max(130,Math.min(835,x)),Math.max(100,Math.min(332,y)),r,t+delay,pat])}
 if(pat===0){add(good.x-48,good.y,69,27);add(good.x+48,good.y,69,27)}
 if(pat===1)for(var i=-1;i<=1;i++)add(good.x+95*i,good.y+i*50,61,32+i*7);
 if(pat===2){bad.x=good.x>490?good.x-132:good.x+132;bad.mark=0;add(good.x,good.y,85,26)}
 if(pat===3)for(var m=0;m<4;m++)add(good.x,110+m*75,52,17+m*6);
 if(pat===4){bad.inv=15;add(good.x+good.dx*55,good.y+good.dy*55,90,25)}
 if(pat===5)for(var l=-1;l<=1;l++)add(good.x+119*l,good.y,57,27+6*l);
 if(pat===6)add(good.x,good.y,116,39);
 if(pat===7){add(good.x,good.y,112,38);add(480,225,123,50)}
 if(pat===8)add(good.x,good.y,92,24);
 if(a.phase>1)add(480,220,81,39);
 if(a.phase===3)add(good.x,good.y,108,46);
 }
 a.w=a.w.filter(function(z){
 if(z[3]>t)return true;
 var p={x:z[0],y:z[1]};
 if(a.k&&a.tower&&Tide.d(a.tower,p)<z[2])a.tower.hp=Math.max(0,a.tower.hp-40);
 if(Tide.d(p,good)<z[2]&&!s.over){Tide.strike(s,good,bad,a.k?53:16,true);if(z[4]===6)good.slow=55}
 return false
 })
}
return {names:names,islands:islands,story:story,rule:rule,color:color,setup:setup,tick:tick}
})();

'use strict';
// Solo defense only. All timers are simulation ticks, and state lives on the
// units so the same cues are available in a recorded fight.
var Formation=(function(){
 var HOLD=24;
 function enabled(s){return !!(s.trip&&s.trip.k)}
 function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
 function dist(p,q){return Math.hypot(q.x-p.x,q.y-p.y)}
 function rally(s,u){
  if(!enabled(s)||!u.hp)return;
  var c=s.chief,dx=s.hero.x-c.x,dy=s.hero.y-c.y,l=Math.hypot(dx,dy);
  var front=[76,47,-79,-67,47][u.kind],across=[0,72,0,68,-72][u.kind];
  if(l<1){dx=-1;dy=0;l=1}
  var tx=c.x+(front*dx-across*dy)/l,ty=c.y+(front*dy+across*dx)/l;
  // Use a side slot when the captain has reached a wall.
  if(Math.hypot(clamp(tx,134,829)-c.x,clamp(ty,106,338)-c.y)<42){
   tx=c.x+(c.x<480?54:-54);ty=c.y+(c.y<222?56:-56)
  }
  u.tx=clamp(tx,134,829);u.ty=clamp(ty,106,338);
  u.mark=150;u.rush=0
 }
 function tick(s){
  if(!enabled(s))return;
  var m=s.teams[2];
  if(!m.hp)return;
  if(m.setX===undefined||m.stun||m.rush||Math.hypot(m.x-m.setX,m.y-m.setY)>5){
   m.setX=m.x;m.setY=m.y;m.hold=0
  }else m.hold=Math.min(HOLD,m.hold+1);
  m.braced=m.hold===HOLD
 }
 // A shield screens only the lane behind it, not an all-direction aura.
 function covered(s,u){
  var p=s.teams[0],h=s.hero;
  if(!p.hp||p.stun||p.rush||!u.hp||u===p||dist(p,u)>193)return false;
  var dx=u.x-h.x,dy=u.y-h.y,l=Math.hypot(dx,dy);
  if(l<105)return false;
  var along=((p.x-h.x)*dx+(p.y-h.y)*dy)/l;
  return along>18&&along<l-18&&Math.abs((p.x-h.x)*dy-(p.y-h.y)*dx)<59*l
 }
 function damage(s,u,a,n,style){
  if(!enabled(s))return n;
  if(a===s.teams[2]&&a.braced&&u===s.hero&&dist(a,u)<=310){
   a.aimShot=s.t;
   return n*1.3
  }
  if(a!==s.hero||(s.role!==1&&s.role!==2)||(style&&style!==2&&style!==3))return n;
  var p=s.teams[0];
  if(covered(s,u)){
   p.blockTick=s.t;u.coverTick=s.t;
   return n*.50
  }
  if(u===p&&!p.rush&&!p.stun&&dist(p,s.hero)>=105){
   p.blockTick=s.t;
   return n*.76
  }
  return n
 }
 function draw(s){
  if(!enabled(s))return;
  var h=s.hero,p=s.teams[0],m=s.teams[2],ranged=s.role===1||s.role===2;
  g.save();
  if(ranged&&p.hp&&!p.stun&&!p.rush){
   var bright=s.t-p.blockTick<12,angle=Math.atan2(h.y-p.y,h.x-p.x);
   s.teams.concat(s.chief).forEach(function(u){
    if(!covered(s,u))return;
    var pts=[p.x,p.y+13,u.x,u.y+13];
    poly(pts,null,'#07313fa6',5);poly(pts,null,aqua,2);
    oval(u.x,u.y+14,24,10,null,aqua,2)
   });
   at(p.x,p.y,1,angle,function(){
    path('M17 -30 Q43 0 17 30',null,ink,8);
    path('M17 -30 Q43 0 17 30',null,bright?milk:aqua,5)
   })
  }
  if(m.hp&&m.hold){
   var k=m.hold/HOLD;
   ring(m.x,m.y+1,30,k,ink);
   ring(m.x,m.y+1,28,k,m.braced?gold:milk);
   if(m.braced){
    var a=Math.atan2(h.y-m.y,h.x-m.x),x=m.x+Math.cos(a)*41,y=m.y+Math.sin(a)*41;
    at(x,y,1,a,function(){path('M-6 -7L5 0L-6 7L-2 0Z',gold,ink,2)});
    if(s.t-m.aimShot<5)poly([m.x,m.y,h.x,h.y],null,gold,3)
   }
  }
  g.restore()
 }
 function tip(s,aim,selected,fallback){
  if(!enabled(s)||s.trip.land>s.t||s.trip.crab&&s.trip.crab.due)return fallback;
  var p=s.teams[0],m=s.teams[2],ranged=s.role===1||s.role===2;
  if(aim===5&&ranged)return '적과 아군 사이에 배치';
  if(aim===7)return '활잡이는 후방에 배치';
  if(aim>=0)return fallback;
  if(s.t-p.blockTick<21)return '방패로 원거리 피해 감소';
  if(m.hp&&s.t-m.aimShot<22)return '조준 명중  ·  피해 +30%';
  if(selected===11&&ranged)return '적과 아군 사이로 이동';
  if(selected===13)return m.braced?'조준 완료  ·  사거리 310':'0.8초 정지하면 조준';
  if(!s.calls||selected!==4&&selected!==10)return fallback;
  if(m.hp&&p.hp&&s.t<245&&ranged)return '집결  ·  방패수 앞, 활잡이 뒤';
  if(m.hp&&s.t<220)return '활잡이 0.8초 정지 시 조준';
  if(p.hp&&ranged&&s.t<220)return '집결로 후방 보호';
  return fallback
 }
 return {tick:tick,damage:damage,rally:rally,draw:draw,tip:tip,covered:covered}
})();
