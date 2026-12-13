'use strict';
var Tide=(function(){
var jobs=[
 ['파도 검사','회전 베기','주변의 적을 밀어내며 피해를 줍니다','근접  ·  세 번째 공격이 강해집니다',520,112,20,15],
 ['갈매기 궁수','관통 사격','조준한 방향으로 적을 꿰뚫습니다','원거리  ·  거리를 벌려 연속 사격',378,276,14,16],
 ['서리 마도사','얼음 폭풍','표적 주변에 피해를 주고 둔화시킵니다','광역  ·  기본 공격도 주변에 적중',402,215,21,23],
 ['닻 권투가','흡수 강타','가까운 적을 강타하고 체력을 회복합니다','근접  ·  빠른 연타와 체력 회복',545,92,13,10],
 ['돌격 대장','총돌격','아군 전원이 영웅을 향해 돌진합니다','기동  ·  돌진 중 첫 충돌로 피해',365,138,18,32],
 ['철갑 대장','철벽 진형','아군 전체 피해를 2.5초간 절반으로 줄입니다','방어  ·  체력이 가장 높은 대장',435,110,18,35],
 ['의무 대장','긴급 치료','살아있는 아군의 체력을 회복합니다','지원  ·  부대가 쓰러지기 전에 치료',338,175,13,34],
 ['화산 대장','연쇄 폭발','영웅 주변에 세 번 폭발을 일으킵니다','지역 장악  ·  적의 퇴로를 차단',326,210,18,34]
];
function d(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function bound(a,l,h){return Math.min(h,Math.max(l,a))}
function unit(id,x,y,m){return {id:id,x:x,y:y,hp:m,max:m,dx:0,dy:0,atk:0,wind:0,stun:0,slow:0,hit:0,sw:0,mark:0}}
function make(p,q){
 var h=unit(3,260,228,jobs[p][4]);h.roll=0;h.inv=0;h.combo=0;
 h.hp=h.max=Math.round(h.hp*1.4);return {t:0,role:p,cap:q,hero:h,chief:unit(2,703,225,jobs[4+q][4]*2),teams:[unit(0,583,143,240),unit(1,598,312,200)],cd:[0,0,0,0],fx:[],blasts:[],seq:0,lock:-1,guard:0,power:0,over:0,reason:'',damage:[0,0],rage:0}
}
function targets(s){return s.teams.concat(s.chief).filter(function(u){return u.hp>0})}
function nearest(s){var a=targets(s),h=s.hero;a.sort(function(u,v){return d(u,h)-d(v,h)});return a.filter(function(u){return u.id===s.lock})[0]||a[0]}
function move(u,x,y,v){var a=Math.min(1,v/(Math.hypot(x,y)||1));u.x=bound(u.x+x*a,134,829);u.y=bound(u.y+y*a,106,338)}
function toward(u,t,v){move(u,t.x-u.x,t.y-u.y,v)}
function hurt(s,u,a,n,heavy){
 if(s.over||!u.hp||u.inv)return 0;
 var hero=u===s.hero;
 if(hero)n*=2.7;if(!hero&&s.guard)n*=.5;
 if(hero&&s.easy===1)n*=.36;
 if(!hero&&s.easy===2)n*=.94;
 n=Math.min(u.hp,Math.max(1,Math.round(n*(s.t>1350?1.5:1))));
 s.damage[hero?1:0]+=n;u.hp-=n;u.hit=heavy?7:4;
 if(heavy){u.stun=3;u.wind=0;move(u,(u.x-a.x)*30,(u.y-a.y)*30,19)}
 if(!hero)s.power=Math.min(100,s.power+Math.ceil(n*.28));
 if(!u.hp&&s.lock===u.id)s.lock=-1;
 s.fx.push([++s.seq,s.t,Math.round(a.x),Math.round(a.y),Math.round(u.x),Math.round(u.y),n,heavy?1:0,u.id]);
 if(!u.hp&&(hero||u===s.chief)){s.over=hero?2:1;s.reason=hero?'영웅 격파':'적 대장 격파'}
 return n
}
function facing(s,x,y,k){
 var h=s.hero,t=nearest(s),l=Math.hypot(x,y);
 if(l<7){if(k===1&&Math.hypot(h.dx,h.dy)>.01){x=h.dx;y=h.dy}else{x=t.x-h.x;y=t.y-h.y}}
 l=Math.hypot(x,y)||1;return {x:x/l,y:y/l}
}
function order(s,side,a){
 if(!s.hero.hp||!s.chief.hp||s.over||!Array.isArray(a)||!Number.isFinite(a[1])||!Number.isFinite(a[2]))return;
 var h=s.hero,k=a[0],x=a[1],y=a[2],u,t,v,r=s.role,n=0;
 if(!side){
 if(k===0){h.dx=bound(x,-100,100)/100;h.dy=bound(y,-100,100)/100;return}
 if(k===4){if(x>=0&&x<=2)s.lock=s.lock===x?-1:x;return}
 if(k!==1&&k!==2&&k!==3)return;
 if(k===3?s.power<100:s.cd[k-1])return;
 t=nearest(s);v=facing(s,x,y,k);
 if(k===1){h.roll=6;h.rx=v.x;h.ry=v.y;h.inv=12;h.stun=0;s.cd[0]=64;return}
 var ult=k===3;
 if(ult){if(d(h,t)>355){s.miss=s.t+22;return}toward(h,t,Math.max(0,Math.min(188,d(h,t)-60)))}
 targets(s).forEach(function(b){
 var l=d(b,h),dot=(b.x-h.x)*v.x+(b.y-h.y)*v.y;
 var ok=ult?l<178:r===0?l<161:r===1?l<430&&dot>=0&&Math.abs((b.x-h.x)*v.y-(b.y-h.y)*v.x)<54:r===2?d(t,b)<124&&d(h,t)<320:b===t&&l<144;
 if(ok){n+=hurt(s,b,h,ult?78:[47,58,42,64][r],true);if(r===2)b.slow=70}
 });
 if(n){h.sw=8;if(ult){s.power=0;h.inv=8}else{s.cd[1]=[113,105,126,115][r];if(r===3)h.hp=Math.min(h.max,h.hp+24)}}else s.miss=s.t+22
 }else{
 if(k===0||k===1||k===4){u=k===4?s.chief:s.teams[k];u.tx=bound(x,134,829);u.ty=bound(y,106,338);u.mark=150;return}
 if(k===2&&!s.cd[2]){s.blasts.push([bound(x,130,830),bound(y,100,342),25,86,38]);s.cd[2]=126}
 if(k===3&&!s.cd[3]){
 s.cd[3]=222;
 if(!s.cap)targets(s).forEach(function(u){u.rush=31;u.mark=0;u.stun=0});
 if(s.cap===1)s.guard=75;
 if(s.cap===2)targets(s).forEach(function(u){u.hp=Math.min(u.max,u.hp+(u.id===2?86:51))});
 if(s.cap===3)for(var i=-1;i<=1;i++)s.blasts.push([h.x+i*95,h.y,29+i*7,72,32]);
 s.call=s.t+31
 }
 }}
function step(s){
 if(s.over)return;
 s.t++;s.fx=s.fx.filter(function(f){return s.t-f[1]<15});
 var h=s.hero,c=s.chief,j=jobs[s.role],a=targets(s),t=nearest(s),i;
 for(i=0;i<4;i++)if(s.cd[i])s.cd[i]--;
 if(s.guard)s.guard--;
 [h].concat(a).forEach(function(u){['inv','hit','slow','atk','sw','stun','mark'].forEach(function(k){if(u[k])u[k]--})});
 if(h.roll){h.roll--;move(h,h.rx*22,h.ry*22,22)}
 else if(!h.stun)move(h,h.dx*5.9,h.dy*5.9,5.9);
 if(!h.stun&&!h.atk&&d(t,h)<=j[5]){
 h.atk=j[7];h.sw=6;h.combo++;var big=!s.role&&h.combo%3===0;
 hurt(s,t,h,j[6]*(big?1.75:1),big);
 if(s.role===2)a.forEach(function(u){if(u!==t&&d(t,u)<88)hurt(s,u,h,10,false)})
 }
 if(s.over)return;
 a.forEach(function(u){
 if(!u.hp||s.over||u.stun)return;
 var m=u.id===2?jobs[s.cap+4]:u.id===0?[0,0,0,0,0,89,13,32]:[0,0,0,0,0,199,10,39];
 if(u.rush){u.rush--;toward(u,h,9);if(d(u,h)<68){u.rush=0;hurt(s,h,u,16,false)}return}
 if(u.wind){if(!--u.wind){u.sw=6;u.atk=m[7];if(d(h,{x:u.ax,y:u.ay})<u.rad)hurt(s,h,u,m[6],u.id===2)}return}
 var dest=u.mark?{x:u.tx,y:u.ty}:h;
 if(d(u,dest)>(u.mark?2:m[5]*.68))toward(u,dest,(u.slow?1.55:3.25)*(u.mark?1.5:1));
 if(!u.atk&&d(h,u)<=m[5]){u.ax=h.x;u.ay=h.y;u.wind=10;u.rad=u.id===2?76:59}
 });
 a.forEach(function(u,i){[h].concat(a.slice(0,i)).forEach(function(v){if(d(u,v)<49)move(u,(u.x-v.x)||1,u.y-v.y,4)})});
 s.blasts=s.blasts.filter(function(b){if(--b[2]>0)return true;if(!s.over&&d(h,{x:b[0],y:b[1]})<b[3])hurt(s,h,c,b[4],true);return false});
 if(!s.over&&s.t>=1800){s.over=h.hp/h.max>c.hp/c.max?1:2;s.reason=h.hp/h.max===c.hp/c.max?'동률 · 대장 방어 성공':'남은 체력 비율 판정'}
}
function bot(s,side,hard){
 if(s.t%(hard?5:11))return;
 var h=s.hero,t=nearest(s);
 if(side){
 if(s.t>75&&(!s.easy||s.t%22===0))order(s,1,[2,h.x+(hard?h.dx*67:0),h.y+(hard?h.dy*67:0)]);
 if(s.t>101&&d(h,s.chief)<310&&(s.cap!==2||s.chief.hp<s.chief.max-40))order(s,1,[3,0,0]);
 if(hard&&s.t%95===0)order(s,1,[0,h.x+65,h.y-25])
 }else{
 var v=d(h,t),k=v>jobs[s.role][5]*.76?1:v<jobs[s.role][5]*.5?-1:0;
 order(s,0,[0,(t.x-h.x)*k,(t.y-h.y)*k+Math.cos(s.t/26)*50]);
 if(hard&&s.blasts.length&&s.blasts[0][2]<10)order(s,0,[1,0,h.y>220?-30:30]);
 if(!s.easy||s.t%33===0)order(s,0,[2,0,0]);order(s,0,[3,0,0])
 }}
return {make:make,step:step,order:order,bot:bot,d:d,jobs:jobs,nearest:nearest}
})();
