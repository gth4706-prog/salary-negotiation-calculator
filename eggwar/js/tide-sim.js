'use strict';
var Tide=(function(){
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function d(a,b){return Math.sqrt((a.x-b.x)*(a.x-b.x)+(a.y-b.y)*(a.y-b.y))}
function point(x,y){return {x:x,y:y}}
function team(i){return {x:616,y:i?317:149,tx:616,ty:i?317:149,stun:0,wind:0,rest:0,ax:0,ay:0}}
function make(r,c){
return {t:0,score:0,outs:0,role:r,cap:c,over:0,reason:'',hero:{x:133,y:233,tx:133,ty:233,dx:1,dy:0,dash:0,inv:0,hp:3,hold:-1},teams:[team(0),team(1)],rocks:[point(374,159),point(480,300)],eggs:[point(780,135),point(780,331)],cd:[0,0,0,0],fx:[],lure:null,bomb:null,reset:0,seq:0}
}
var cds=[85,155,139,196];
function fx(s,type,p,r,dur){s.fx.push({id:++s.seq,k:type,x:p.x,y:p.y,r:r,t:s.t,n:dur})}
function move(p,x,y,speed,s){
var v=Math.max(1,d(p,point(x,y))),a=Math.min(1,speed/v);
p.x+=(x-p.x)*a;p.y+=(y-p.y)*a;
s.rocks.forEach(function(b){var l=d(p,b);if(l<43){p.x=b.x+(p.x-b.x)*43/(l||1);p.y=b.y+(p.y-b.y)*43/(l||1)}});
p.x=clamp(p.x,108,852);p.y=clamp(p.y,85,382)
}
function order(s,side,a){
if(!a||s.over||s.reset||!Number.isFinite(a[1])||!Number.isFinite(a[2]))return;
var h=s.hero,k=a[0],x=clamp(a[1],106,852),y=clamp(a[2],85,382),l,p;
if(side===0){
 if(k===0){h.tx=x;h.ty=y;return}
 if(k===1&&!s.cd[0]){
  l=d(h,point(x,y));if(l>5){h.dx=(x-h.x)/l;h.dy=(y-h.y)/l}
  h.dash=7;h.inv=Math.max(h.inv,10);s.cd[0]=cds[0];fx(s,'dash',h,45,11)
 }
 if(k===2&&!s.cd[1]){
  s.cd[1]=cds[1];
  if(s.role){s.lure={x:h.x,y:h.y,n:73};fx(s,'mist',h,88,18)}
  else{fx(s,'wave',h,132,18);s.teams.forEach(function(u){if(d(u,h)<132){u.stun=42;u.wind=0;move(u,u.x+(u.x-h.x)*3,u.y+(u.y-h.y)*3,70,s)}})}
 }
}else{
 if(k===0||k===1){p=s.teams[k];p.tx=x;p.ty=y;fx(s,'flag',point(x,y),27,12)}
 if(k===2&&!s.cd[2]){
  s.bomb={x:x,y:y,n:26,r:92};s.cd[2]=cds[2];fx(s,'aim',s.bomb,90,25)
 }
 if(k===3&&!s.cd[3]){
  s.cd[3]=cds[3];
  if(s.cap){s.net={x:x,y:y,n:95};fx(s,'net',s.net,97,16)}
  else s.teams.forEach(function(u){u.stun=0;u.rest=0;u.tx=x;u.ty=y;u.boost=41;fx(s,'rush',u,48,15)})
 }
}}
function end(s,n,msg){s.over=n;s.reason=msg}
function hit(s,p,r){
var h=s.hero;if(h.inv||s.reset||d(h,p)>r)return;
h.inv=32;h.hp--;fx(s,'hit',h,72,16);
move(h,h.x+(h.x-p.x)*3,h.y+(h.y-p.y)*3,52,s);
if(!h.hp){s.outs++;s.reset=38;if(s.outs===3)end(s,2,'침입자 세 번 격퇴')}
}
function step(s){
if(s.over)return;
s.t++;var h=s.hero;
s.fx=s.fx.filter(function(f){return s.t-f.t<f.n});
if(s.t>=1800){end(s,2,'해가 질 때까지 수비 성공');return}
if(s.reset){
 if(!--s.reset){var fresh=make(s.role,s.cap);s.hero=fresh.hero;s.teams=fresh.teams;s.cd=fresh.cd;s.net=s.bomb=s.lure=null}
 return
}
for(var j=0;j<4;j++)if(s.cd[j])s.cd[j]--;
if(h.inv)h.inv--;
if(s.lure&&!--s.lure.n)s.lure=null;
if(s.net&&!--s.net.n)s.net=null;
if(h.dash){h.dash--;move(h,h.x+h.dx*22,h.y+h.dy*22,22,s)}
else{
 var l=d(h,{x:h.tx,y:h.ty});
 if(l>1){h.dx=(h.tx-h.x)/l;h.dy=(h.ty-h.y)/l}
 move(h,h.tx,h.ty,(h.hold<0?5.6:4.35)*(s.net&&d(h,s.net)<97?.48:1),s)
}
if(s.bomb&&!--s.bomb.n){fx(s,'blast',s.bomb,92,19);hit(s,s.bomb,92);s.bomb=null}
s.teams.forEach(function(u){
 if(u.stun){u.stun--;return}
 if(u.wind){if(!--u.wind){var a=point(u.ax,u.ay);fx(s,'strike',a,70,13);hit(s,a,70);u.rest=25}return}
 if(u.rest)u.rest--;if(u.boost)u.boost--;
 var aim=s.lure&&d(s.lure,u)<195?s.lure:h;
 move(u,aim===s.lure?aim.x:u.tx,aim===s.lure?aim.y:u.ty,u.boost?9:4.2,s);
 if(!u.rest&&d(aim,u)<98){u.ax=aim.x;u.ay=aim.y;u.wind=10}
});
if(s.reset)return;
if(h.hold<0)s.eggs.forEach(function(e,i){if(!e.taken&&d(e,h)<39){e.taken=true;h.hold=i;fx(s,'get',h,67,20)}});
else if(h.x<=163&&Math.abs(h.y-233)<74){
 fx(s,'bank',h,108,26);s.score++;s.reset=36;if(s.score===2)end(s,1,'황금알 두 개 선적 완료')
}
if(s.reset&&h.hp===0&&h.hold>=0)s.eggs[h.hold].taken=false
}
function bot(s,side,hard){
var h=s.hero,t=s.t,u=s.teams,near=Math.min(d(h,u[0]),d(h,u[1])),i;
if(s.reset)return;
if(side){
 if(t%(hard?6:15)===0){
 var lead=h.hold>=0?-1:1;
 i=d(h,u[0])<d(h,u[1])?0:1;
 order(s,1,[i,h.x+(hard?42:10)*lead,h.y+(hard?18:0)*h.dy]);
 order(s,1,[1-i,h.x+lead*174,233+(h.y-233)*.53]);
 if(t>36&&!s.bomb)order(s,1,[2,h.x+lead*(hard?124:70),h.y+h.dy*54]);
 if(near>125&&t>55)order(s,1,[3,h.x+lead*86,h.y])
 }
}else if(t%5===0){
 var e=s.eggs[0].taken?1:s.eggs[1].taken?0:(s.outs%2),target=h.hold<0?s.eggs[e]:point(125,233),sign=h.hold<0?1:-1;
 var y=e?361:105;
 if(h.x<260&&sign<0||h.x>686&&sign>0)y=target.y;
 if((h.x<680&&sign>0)||(h.x>275&&sign<0))target=point(h.x+sign*93,y);
 order(s,0,[0,target.x,target.y]);
 if(near<105&&(hard||t%15===0))order(s,0,[2,0,0]);
 if((near<90||s.bomb&&s.bomb.n<12&&d(s.bomb,h)<104)&&(hard||t%20===0))order(s,0,[1,target.x,target.y])
}}
return {make:make,step:function(s){step(s);if(s.reset&&!s.hero.hp&&s.hero.hold>=0)s.eggs[s.hero.hold].taken=false},bot:bot,order:order,cd:cds,d:d}
})();
