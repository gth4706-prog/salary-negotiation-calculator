'use strict';
var canvas=document.querySelector('canvas'),front=canvas.getContext('2d',{alpha:false}),surface=document.createElement('canvas'),g=surface.getContext('2d',{alpha:false}),ink='#081727',milk='#f9f6eb',gold='#f1f0ed',red='#f65337',aqua='#d3ece8',sea='#115b6b',blue='#2066b1',time=0;
surface.width=1440;surface.height=720;g.scale(1.5,1.5);g.lineJoin='round';g.lineCap='round';
function at(x,y,k,a,fn){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);fn();g.restore()}
function fill(c,b,w){if(c){g.fillStyle=c;g.fill()}if(b){g.strokeStyle=b;g.lineWidth=w||3;g.stroke()}}
function oval(x,y,w,h,c,b,z){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);fill(c,b,z)}
function box(x,y,w,h,c,b,z){g.beginPath();g.rect(x,y,w,h);fill(c,b,z)}
function poly(a,c,b,w){g.beginPath();g.moveTo(a[0],a[1]);for(var i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);if(c)g.closePath();fill(c,b,w)}
function path(p,c,b,w){var v=new Path2D(p);if(c){g.fillStyle=c;g.fill(v)}if(b){g.strokeStyle=b;g.lineWidth=w||3;g.stroke(v)}}
function text(t,x,y,n,c,align,body){g.font=n+'px Ink,sans-serif';g.fillStyle=c||milk;g.textAlign=align||'center';g.textBaseline='middle';g.fillText(t,x,y)}
function tag(x,y,w,h,c,b){if(c===ink&&w>225&&h>75){cabin811(x,y,w,h);return}if((c===milk||c===aqua||c===gold)&&h>=48&&w>=96){medal(x,y,w,h,c);return}poly([x+7,y,x+w,y,x+w-7,y+h,x,y+h],c,b)}
function star(x,y,s,c){poly([x,y-s,x+s*.24,y-s*.22,x+s,y,x+s*.24,y+s*.23,x,y+s,x-s*.22,y+s*.2,x-s,y,x-s*.25,y-s*.2],c)}
function egg(x,y,s,c){at(x,y,s,0,function(){path('M0 -22C17 -22 28 20 0 20S-17 -22 0 -22',c,ink,3);oval(-5,-8,4,7,'#ffffdf');path('M-10 11Q3 16 13 4Q10 20 -10 11','#de8434')})}
var paint={};
if(typeof Image!=='undefined')['portraits','claws','mates'].forEach(function(k){
 var img=new Image();paint[k]=img;img.src='assets/'+k+(k==='mates'?'-87.webp':'-85.webp')
});
function tile(name,i,x,y,size){
 var im=paint[name],w=im.naturalWidth/5,h=im.naturalHeight/2;
 g.drawImage(im,i%5*w+2,(i>4?h:0)+2,w-4,h-4,x-size/2,y-size/2,size,size)
}
function painted(k){return paint[k]&&paint[k].complete&&paint[k].naturalWidth}
function wash(x,y,w,h,c,d){
 var a=g.createLinearGradient(x,y,x,y+h);if(!a)return c;
 a.addColorStop(0,c);a.addColorStop(1,d);return a
}
function rim(x,y,w,h,c,edge,thick){
 var b=Math.min(w*.22,h*.27,13);g.beginPath();g.moveTo(x+b,y);g.arcTo(x+w,y,x+w,y+h,b);g.arcTo(x+w,y+h,x,y+h,b);g.arcTo(x,y+h,x,y,b);g.arcTo(x,y,x+w,y,b);g.closePath();fill(c,edge,thick)
}
// Quarterdeck UI. Shared fixtures for the port, chart and combat rails.
var oak811='#0e3d4e',iron811='#081525',brass811='#d2eaea',cloth811='#071a2a';
function tack811(x,y,r){
 oval(x,y+1,r+1,r+1,'#301921');oval(x,y,r,r,brass811);oval(x-.6,y-.8,r*.46,r*.4,'#f4f2ec')
}
function cord811(x,y,w){
 poly([x,y,x+w,y],null,'#351e26',7);poly([x,y,x+w,y],null,'#167d8d',4);
 g.save();g.setLineDash([6,4]);poly([x,y-1,x+w,y-1],null,'#f4f2ec',2);g.restore()
}
function timber811(x,y,w,h){
 box(x,y,w,h,wash(x,y,w,h,'#115767','#115767'),iron811,2);
 for(var i=0;i<4;i++){
  var yy=y+h*(.15+i*.23);
  poly([x,yy,x+w*.26,yy-1,x+w*.58,yy+1,x+w,yy],null,i%2?'#391c2980':'#ffbb6144',1.5)
 }
 box(x,y+1,w,2,'#ffcb70aa');box(x,y+h-4,w,3,'#321c27')
}
function cabin811(x,y,w,h,lit){
 rim(x,y+3,w,h,iron811,iron811,3);
 rim(x,y,w,h,wash(x,y,w,h,'#167d8d','#115767'),iron811,2);
 rim(x+4,y+4,w-8,h-8,wash(x,y,w,h,lit?'#115b6b':'#115b6b',lit?'#115b6b':'#071a2a'),lit?'#f4f2ec':'#167d8d',2);
 if(h>84){
  g.save();g.setLineDash([5,5]);rim(x+10,y+10,w-20,h-20,null,'#ffda943c',1);g.restore();
  for(var j=0;j<4;j++)tack811(x+(j%2?w-10:10),y+(j<2?10:h-10),2.5)
 }
}
function anchor811(x,y,z,c){
 at(x,y,z,0,function(){
  oval(0,-12,4,4,null,c,3);poly([0,-8,0,13],null,c,3);poly([-8,-5,8,-5],null,c,3);
  path('M-13 3Q-10 12 0 14Q11 12 13 3',null,c,3);
  poly([-16,7,-14,-1,-8,5],c);poly([16,7,14,-1,8,5],c)
 })
}
function banner811(x,y,w,h,label){
 var m=x+w/2;
 poly([x-16,y+5,x+20,y+5,x+20,y+h+6,x-16,y+h+6,x-6,y+h/2], '#115767',iron811,2);
 poly([x+w+16,y+5,x+w-20,y+5,x+w-20,y+h+6,x+w+16,y+h+6,x+w+6,y+h/2], '#115767',iron811,2);
 rim(x,y,w,h,wash(x,y,w,h,'#167d8d','#115767'),iron811,2);
 poly([x+8,y+4,x+w-8,y+4],null,'#bde5e8',1.5);poly([x+8,y+h-4,x+w-8,y+h-4],null,'#eda859',1.5);
 text(label,m,y+h/2+1,21,'#f4f2ec')
}
function rail811(y,h,top){
 var edge=top?y+h-5:y+5;
 timber811(0,y,960,h);box(0,y+(top?0:10),960,h-10,wash(0,y,960,h,'#115b6b','#071a2a'));
 cord811(0,edge,960);
 for(var i=0;i<2;i++){
  var x=i?946:0;
  box(x,y,14,h,'#115767',iron811,1.5);box(x+3,y,3,h,'#167d8d');
  tack811(x+7,y+13,3);tack811(x+7,y+h-13,3)
 }
}
function port811(x,y,r,lit){
 oval(x,y+3,r+4,r+4,iron811);
 oval(x,y,r+2,r+2,wash(x,y-r,0,2*r,lit?'#f4f2ec':'#c59755',lit?'#167d8d':'#6e4630'),iron811,2);
 oval(x,y,r-4,r-4,'#071a2a',oak811,2);
 for(var i=0;i<4;i++){var a=(2*i+1)*Math.PI/4;tack811(x+Math.cos(a)*(r-1),y+Math.sin(a)*(r-1),r>70?3:1.6)}
}
function wheel811(x,y){
 at(x,y,1,0,function(){
  for(var i=0;i<8;i++)at(0,0,1,i*.785398,function(){
   poly([0,-35,0,-55],null,iron811,10);poly([0,-35,0,-55],null,'#167d8d',6);oval(0,-55,4,5,brass811,iron811,1.5)
  });
  port811(0,0,45,true);oval(0,0,38,38,'#115b6b',iron811,2);
  for(var i=0;i<8;i++)at(0,0,1,i*.785398,function(){poly([0,-34,3,-24,-3,-24],i%2?'#58969a':milk)});
 })
}
function page811(x,y,w,h){
 rim(x,y+4,w,h,oak811,iron811,2);
 rim(x,y,w,h,wash(x,y,w,h,'#f4f2ec','#bde5e8'),'#6b3525',2.5);
 rim(x+6,y+6,w-12,h-12,null,'#a759335e',1.5);
 for(var i=0;i<2;i++){
  var py=y+(i?h-4:4);
  rim(x-3,py-6,w+6,12,wash(x,py-6,0,12,'#f4f2ec','#cb894d'),'#653225',1.7);
  oval(x+w+1,py,3.7,5,'#b16835','#663c2a',1.4)
 }
}
function medal(x,y,w,h,c){
 var disabled=c==='#407a86',a=disabled?['#42616a','#29424b']:c===milk?['#f4f2ec','#bde5e8']:c===gold?['#f4f2ec','#bde5e8']:c===aqua?['#a6c9cc','#a6c9cc']:c===ink?['#275766','#103140']:[c,c];
 rim(x,y+3,w,h,oak811,iron811,2.4);
 rim(x,y,w,h,wash(x,y,w,h,a[0],a[1]),iron811,2);
 rim(x+3,y+3,w-6,h-6,null,disabled?'#69818a':c===ink?'#cf9256':'#fff5b7bf',1.3);
 if(h>=43&&w>=100){tack811(x+11,y+h/2,2.3);tack811(x+w-11,y+h/2,2.3)}
}

function paintedPirate(x,y,size,flip,walk,action,i){
 if(painted('portraits')){
  var im=paint.portraits,w=im.naturalWidth/4,z=size*145;
  oval(x+size*6,y+size*43,size*34,size*7,'#24142755');
  g.drawImage(im,i%4*w,((i>3?1:0)+(flip?2:0))*w,w,w,x-z/2,y+size*44-z*130/162,z,z)
 }else modelPose(x,y+size*44,size,flip,i,action?12:0)
}
function modelPose(x,base,scale,left,i,pose,sheet){
 sheet=sheet||paint.mates;
 var w=sheet.naturalWidth/7,z=scale*145,k=pose+(left?35:0);
 oval(x+7*scale,base+scale,scale*40,scale*9,'#32162940');
 oval(x,base-1,scale*26,scale*5,'#240e2466');
 g.drawImage(sheet,k%7*w,(10*i+Math.floor(k/7))*w,w,w,x-z/2,base-z*130/162,z,z)
}
function splash(){
 docks88();
 var shade=g.createLinearGradient(0,0,510,0);shade.addColorStop(0,'#020e22ac');shade.addColorStop(.65,'#08132775');shade.addColorStop(1,'#09182500');box(0,0,510,480,shade);
 g.save();g.shadowColor='#120a14a0';g.shadowBlur=15;g.shadowOffsetY=9;
 pirate(752,237,2.61,1,true,0,0,4);
 pirate(521,264,2.39,0,false,0,0,0);
 g.restore();
 text('계 란 들 의  전 쟁',196,44,19,'#fde6af');
 poly([50,44,109,44],null,'#c39252',2);poly([283,44,341,44],null,'#c39252',2);
 g.save();g.translate(40,125);g.rotate(-.055);g.font='62px Logo,serif';g.translate(Math.max(0,(294-g.measureText('EGG WAR').width)/2),0);g.textBaseline='middle';g.textAlign='left';g.strokeStyle='#24172b';g.lineWidth=9;g.strokeText('EGG WAR',0,2,294);g.fillStyle='#a35c29';g.fillText('EGG WAR',0,5,294);g.fillStyle=wash(0,-36,280,70,'#f4f2ec','#bde5e8');g.fillText('EGG WAR',0,0,294);g.restore();
 banner811(70,163,246,44,'II    두 탑의 항해');anchor811(93,185,.63,milk);anchor811(293,185,.63,milk)
}

function pirate(x,y,s,cap,flip,walk,action,variant){
 if(painted('portraits')||painted('mates'))return paintedPirate(x,y,s,flip,walk,action,variant||0);
at(x,y,s,Math.sin(walk)*.05,function(){
 if(flip)g.scale(-1,1);
 var col=colors[variant]||aqua,b=Math.sin(walk)*9;
 oval(-16+b,37,12,7,'#ac583a',ink,4);oval(17-b,37,12,7,'#ac583a',ink,4);
 path('M-25 -12Q-45 4 -60 -7L-50 6L-66 15Q-39 24 -19 3',col,ink,4);
 path('M-38 4C-38 -26 -14 -48 1 -48S39 -20 39 4Q39 37 0 37T-38 4','#ffefc8',ink,4);
 path('M-34 -2Q-27 22 25 23Q-34 44 -34 -2','#efb276');
 path('M-36 10Q-9 25 37 14L33 28Q14 42 -28 31Z',cap?'#873341':blue,ink,4);
 path('M-32 12Q-5 24 34 13L32 21Q0 31 -30 20Z',col,ink,2);
 if(cap){
 path('M-44 -11L-60 -46Q-42 -34 -33 -37Q-5 -90 28 -42L52 -50L43 -20Q17 -8 -44 -11',ink,ink,5);
 path('M-52 -38L-41 -17Q-10 -13 39 -24L46 -43',null,gold,5);
 egg(-4,-40,.58,variant?red:milk);poly([-9,-31,3,-43],null,ink,3)
 }else{
 path('M-35 -12Q-30 -62 14 -48Q32 -44 36 -21L0 -12Z',variant?'#7959a9':blue,ink,4);
 path('M-42 -23Q-18 -10 38 -35L44 -18Q3 -1 -39 -8Z',col,ink,4);
 path('M-37 -22L-48 -49L-36 -42L-34 -60L-18 -25Z',gold,ink,4)
 }
 path('M-13 -7L6 -1L-3 4L-11 0ZM22 -3L36 -13L33 -4L26 2Z',ink);
 poly([3,5,17,0,29,6,16,13],gold,ink,3);
 if(variant%2)path('M-14 -4Q-11 11 4 0L-5 -5Z',ink);
 oval(-32,18,10,9,milk,ink,4);
 at(34,19,1,action?1.45*Math.sin(Math.min(8,action)*.38)-.18:-.3,function(){
 if(!cap&&variant===1)path('M-5 -42Q31 -10 -5 20L-5 -42',null,ink,5);else if(!cap&&variant===2){poly([0,6,0,-48],null,ink,6);oval(0,-50,11,11,aqua,ink,4)}else if(!cap&&variant===3)oval(3,-9,20,19,red,ink,4);else if(cap){path('M-2 -5L1 -67',null,ink,8);path('M-2 -5L1 -67',null,gold,4);path('M3 -63L36 -54L24 -46L31 -35L2 -39Z',col,ink,3)}
 else{path('M-4 -5Q18 -21 8 -52Q35 -30 5 -2Z',milk,ink,4);path('M-10 -9L13 -3',null,ink,8);path('M-10 -9L13 -3',null,gold,4)}
 oval(0,2,9,8,milk,ink,4)})
})}
function ocean(){
 box(0,0,960,480,wash(0,0,960,480,'#115b6b','#071a2a'));
 for(var j=0;j<8;j++)for(var i=0;i<14;i++)pathWave(i*75+(j%2)*33,j*63+42,'#88ebd81f');
 oval(480,226,290,290,null,'#a0dec818',2);
 oval(480,226,274,274,null,'#a0dec818',2);timber811(0,467,960,14);cord811(0,466,960);for(var n=0;n<2;n++)at(n?955:5,0,1,1.570796,function(){cord811(0,0,468)})
}
function pathWave(x,y,c){poly([x-12,y,x-5,y+2,x,y-1,x+6,y+2,x+15,y],null,c,2)}
function palm(x,y,k,a){
at(x,y,k,a,function(){
 path('M-6 8Q9 -19 0 -55L12 -55Q22 -29 6 9Z','#ab5a39',ink,3);
 for(var j=0;j<6;j++)at(6,-49,1,j*1.04,function(){path('M0 0Q22 -28 53 4L33 0L37 6L12 5Z',j%2?'#259478':'#67bc69',ink,2)});
 oval(3,-47,6,7,gold,ink,2);oval(15,-44,5,6,gold,ink,2)
})}
function boat(x,y,k){
at(x,y,k,Math.sin(time*2)*.03,function(){
 path('M-32 -67Q-69 13 -23 75Q18 56 27 0L10 -71Z','#b4653c',ink,5);
 for(var i=-3;i<4;i++)poly([-31,i*16,13,i*16],null,'#6b3e30',3);
 path('M-21 0L-21 -88',null,ink,6);
 path('M-19 -81Q6 -61 6 -16L-34 -20Z',milk,ink,4);
 path('M-21 -83L-61 -73L-20 -63Z',aqua,ink,3)
})}
var island;
function shore(){if(painted('beach')){g.drawImage(paint.beach,0,0,960,480);return}
 if(!island){
 var old=g;island=document.createElement('canvas');island.width=1920;island.height=960;g=island.getContext('2d');g.scale(2,2);g.lineJoin='round';g.lineCap='round';
 var p='M88 160Q74 78 186 73L301 58L439 75Q633 40 823 69Q894 84 879 171L892 276Q899 380 827 393L626 409L440 392L298 414L142 388Q59 382 84 287Z';
 path(p,'#4fc2b0','#329589',46);path(p,'#df9550','#c0efcf',19);path(p,'#df9650',ink,4);
 at(0,-9,1,0,function(){path(p,'#f7ce84',ink,3)});
 path('M144 134Q249 77 378 112T663 96Q874 74 836 209L821 330Q679 392 500 356T227 349Q111 344 144 134','#ffdf9c');
 for(var i=0;i<144;i++){var x=126+i*139%714,y=93+i*83%275;oval(x,y,1+i%4,1.5,'#eab975');if(i%3===0)oval(x+6,y+3,2,1,'#dca465')}
 palm(147,98,.89,-.8);palm(854,126,.96,.43);palm(833,392,.93,2);palm(190,390,.81,-2);
 for(i=0;i<7;i++)box(52,162+i*21,107,21,'#ca8046',ink,2);
 box(151,160,10,151,aqua,ink,3);
 g=old
 }
 g.drawImage(island,0,0,960,480);boat(78,238,.95)
}
function rock(b){
 at(b.x,b.y,1,0,function(){oval(4,13,43,29,'#b977484d');path('M-33 10L-28 -23L-6 -36L27 -24L38 5L21 24L-20 23Z','#5b756f',ink,3);path('M-27 -19L-6 -35L24 -24L14 -8L-15 -4Z','#aac3a1',ink,2);poly([-15,-4,-11,18],null,ink,2);path('M8 -26Q-6 -54 -20 -42L-8 -44L-12 -36L6 -20Q35 -42 13 -43Z','#488968',ink,2)})
}
function icon(k,x,y,z,c){
at(x,y,z,0,function(){
 if(k===0)path('M-20 -13L-10 0L-20 13L-9 13L3 0L-9 -13ZM-2 -13L8 0L-2 13L9 13L21 0L9 -13Z',c);
 if(k===1){oval(0,0,16,16,null,c,3);star(0,0,14,c)}
 if(k===2){path('M-22 2Q0 -27 22 2Q0 26 -22 2Z',null,c,3);oval(0,1,7,8,c)}
 if(k===3){oval(0,0,14,14,null,c,3);oval(0,0,5,5,c);poly([-20,0,-9,0],null,c,3);poly([20,0,9,0],null,c,3);poly([0,-20,0,-9],null,c,3);poly([0,20,0,9],null,c,3)}
 if(k===4)path('M-12 18V-17L15 -9L4 -4L15 4L-10 1',null,c,4);
 if(k===5)for(var i=-1;i<2;i++){poly([i*9-8,-13,i*9+8,13],null,c,3);poly([i*9+8,-13,i*9-8,13],null,c,3)}
})}

var pierImage;
function pier(){if(painted('deck')){var deck=paint.deck;g.drawImage(deck,0,0,deck.naturalWidth,deck.naturalHeight*.495,0,0,960,480);return}
 if(!pierImage){
 var old=g; pierImage=document.createElement('canvas');pierImage.width=1440;pierImage.height=720;
 g=pierImage.getContext('2d');g.scale(1.5,1.5);g.lineJoin='round';g.lineCap='round';
 box(94,86,773,310,'#08354699');box(81,69,798,316,'#764431',ink,5);
 for(var i=0;i<12;i++){
 var y=71+i*25.8,off=0;
 for(var j=0;j<4;j++){
 var w=j===3?794-off:172+((i*89+j*37)%64);
 box(83+off,y,w,25.8,['#eab477','#f1bf82','#e4a66b','#f6c885'][(i*3+j*7)%4],'#a56642',1.6);
 box(85+off,y+1,w-4,2,'#ffe2a5');
 oval(94+off,y+12,2,2,'#915d3d');oval(74+off+w,y+12,2,2,'#915d3d');
 poly([107+off,y+16,144+off,y+14,163+off,y+17,187+off,y+15],null,'#9c602933',2);
 off+=w
 }
 }
 for(i=0;i<2;i++){
 var x=i?871:89;
 box(x-11,75,22,304,'#b0693d',ink,3);
 for(j=0;j<3;j++){
 var yy=84+j*146;
 if(j<2){var bend=i?51:-51;path('M'+x+' '+yy+'q'+bend+' 67 0 146',null,ink,10);path('M'+x+' '+yy+'q'+bend+' 67 0 146',null,gold,5)}
 oval(x,yy,22,20,'#854932',ink,4);oval(x,yy-7,22,17,'#ebaf61',ink,3);oval(x,yy-7,13,10,null,'#af6c43',2);
 poly([x-17,yy+6,x,yy+12,x+18,yy+6],null,milk,4)
 }
 at(i?922:39,214,.59,i?.12:-.12,function(){
 oval(0,0,35,35,red,ink,5);oval(0,0,20,20,sea,ink,4);
 for(var k=0;k<4;k++){box(-7,-35,14,15,milk);g.rotate(Math.PI/2)}
 })
 }
 at(480,225,1,0,function(){
 var stain='#88421d40';oval(0,0,86,86,null,stain,5);oval(0,0,75,75,null,stain,2);
 oval(0,-38,12,12,null,stain,7);box(-5,-26,10,65,stain);box(-30,-20,60,8,stain);
 path('M-50 3L-28 11L-36 16Q0 44 36 16L28 11L50 3Q46 39 0 52Q-46 39 -50 3Z',stain)
 });
 g=old
 }
 g.drawImage(pierImage,0,0,960,480)
}

// Static layers are rasterized once per arena at the game's internal resolution.
var look88=0,coast88=null,sceneKey88='';
function harbor88(deck,map){
 var key=look88+':'+deck+':'+map;
 if(!coast88||sceneKey88!==key){
  var front88=g;
  coast88=document.createElement('canvas');coast88.width=1440;coast88.height=720;
  g=coast88.getContext('2d');g.scale(1.5,1.5);g.lineJoin='round';g.lineCap='round';
  try{isle88(deck,map);sceneKey88=key}finally{g=front88}
 }
 g.drawImage(coast88,0,0,960,480)
}
function isle88(deck,map){
 var pen='#312842',soft=look88===1,drawn=look88===2,width=soft?1.7:drawn?4:2.7;
 var water=drawn?'#407e93':soft?'#1b84a8':'#115b6b',foam=drawn?'#e8e7c5':'#a3fff1';
 var sands=map===2?['#d5f2fb','#92c8df','#6f9cc8']:map===1?['#f3bd8a','#dd9463','#a76050']:drawn?['#f5dcac','#edc590','#cc895c']:soft?['#ffdc92','#eab276','#bf7556']:['#f4ead1','#d8cfab','#7b816d'];
 var seed=177;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 function material(x,y,w,h,a,b){return drawn?a:wash(x,y,w,h,a,b)}
 function gem(x,y,z){
  at(x,y,z,0,function(){
   oval(6,7,22,10,'#24234552');
   path('M-19 0L-13 -14L1 -20L16 -14L20 2L8 10L-7 10Z','#53526d',pen,width);
   path('M-17 0L-12 -13L1 -18L14 -13L7 -3L-6 1Z','#969ab0');
   path('M-13 -10L-5 -16L5 -15L-2 -11Z','#ccced4');
   poly([7,-2,14,-12,17,2,9,7],'#686d8c')
  })
 }
 function plank(x,y,w,h){
  rim(x,y+6,w,h,'#804437',pen,width);
  rim(x,y,w,h,material(x,y,w,h,'#f3b966','#bd663c'),pen,width);
  poly([x+7,y+5,x+w-8,y+5],null,'#ffe1a7',2);
  path('M'+(x+11)+' '+(y+h*.6)+'q26 -4 47 0',null,'#8b4e365c',2)
 }
 function post(x,y,z){
  at(x,y,z,0,function(){
   oval(6,10,21,10,'#30193955');
   path('M-15 -19V4Q0 19 15 4V-19Z','#8a4a36',pen,width);
   box(-11,-16,6,19,'#c37b45');
   oval(0,-18,15,9,'#efb465',pen,width);oval(-1,-18,9,5,null,'#a95833',2);
   path('M-16 -9Q0 4 16 -9',null,'#64322e',7);path('M-16 -9Q0 4 16 -9',null,'#ffd67c',4)
  })
 }
 function palm(x,y,z,r){
  at(x,y,z,r,function(){
   oval(12,7,40,17,'#57313a40');
   path('M-9 5Q9 -28 -7 -64L12 -66Q30 -30 8 6Z','#a04c32',pen,width);
   path('M-4 2Q12 -23 -2 -61L5 -61Q20 -28 2 2Z','#f7a652');
   for(var i=1;i<4;i++)poly([6,-15*i,17,-15*i+2],null,'#673a32',2);
   g.translate(2,-61);
   for(var j=0;j<7;j++)at(0,0,j%2?.81:1,j*.898,function(){
    path('M-4 0Q16 -36 62 6L39 2L34 -4L35 3Q13 12 -4 0',material(0,-14,45,27,j%2?'#76db65':'#abe858','#128363'),pen,width);
    path('M1 -1Q18 -18 50 0Q22 -10 1 -1','#d0ef68')
   });
   oval(0,0,10,8,'#804137',pen,2);oval(-4,-3,4,2,'#f2a65b')
  })
 }
 function surf(x,y){
  at(x,y,1,0,function(){
   for(var i=0;i<5;i++)at(0,0,1,i*1.257,function(){path('M-4 4L0 -12L5 5Z','#f47c58','#a54b49',1.5)});
   oval(-1,-1,3,3,'#ffc987')
  })
 }
 box(0,0,960,480,material(0,0,960,480,'#204d86',water));
 for(var i=0;i<105;i++){
  var x=rnd()*960,y=rnd()*480;
  oval(x,y,5+rnd()*20,1+rnd()*2,'#94fffa50')
 }
 var edge='M112 87 Q172 31 303 55 Q393 66 470 44 Q600 28 744 51 Q864 44 877 127 Q901 160 869 207 Q849 241 879 299 Q900 428 757 409 Q604 401 487 429 Q317 457 187 405 Q65 411 85 305 Q112 260 78 198 Q60 135 112 87Z';
 path(edge,null,'#23ccca',97);path(edge,null,foam,55);path(edge,null,'#ffffff',35);
 path(edge,sands[2],sands[2],24);
 path(edge,material(85,50,820,375,sands[0],sands[1]),sands[1],13);
 if(deck){
  for(var j=0;j<10;j++){
   var y=33+j*38;
   box(71,y,818,38,material(70,y,820,38,j%2?'#e69c60':'#efaf70','#d5834e'),'#ac5f41',2);
   for(var k=0;k<4;k++){var x=114+k*208+j%2*105;if(x>867)continue;box(x,y,2,38,'#b26645');oval(x+8,y+10,2,2,'#914827')}
  }
  for(var i=0;i<2;i++)for(var j=0;j<6;j++)plank(i?860:51,j*67+35,48,60)
 }else{
  for(var j=0;j<130;j++){
   var x=125+rnd()*710,y=65+rnd()*328;
   oval(x,y,rnd()*6+1,1+rnd()*2,j%4?'#9e53251c':'#fff7ce75');
   if(j%6===0)oval(x-7,y-4,2,1,'#93554430')
  }
  if(soft){
   for(var j=0;j<6;j++)for(var k=0;k<9;k++)rim(120+k*82,77+j*52,80,50,'#fff0c525','#985c3020',1)
  }
  if(drawn){
   for(var j=0;j<250;j++){var x=104+rnd()*754,y=55+rnd()*340;poly([x,y,x+8,y-3],null,'#aa573828',1.3)}
  }
 }
 g.save();g.globalAlpha=deck?.19:.12;
 at(480,224,1,0,function(){
  var c=map===2?'#20578a':'#864333';
  oval(0,0,84,84,null,c,3);oval(0,0,74,74,null,c,1.5);
  for(var n=0;n<8;n++)at(0,0,n%2?.62:1,n*Math.PI/4,function(){poly([0,-106,15,-30,0,-42],c);poly([0,-106,-15,-30,0,-42],null,c,2)});
  oval(0,-20,9,9,null,c,5);poly([0,-10,0,27],null,c,6);
  path('M-27 6Q-17 27 0 28Q18 27 27 6M-23 -5H23',null,c,6)
 });g.restore();
 if(!deck){
  for(var j=0;j<4;j++)plank(-12,137+29*j,112,23);
  post(82,146,.86);post(82,247,.9);
  for(var i=0;i<2;i++){
   var x=i?894:78;
   for(var j=0;j<4;j++)gem(x+(rnd()-.5)*74,352+rnd()*51,1+rnd()*.55);
   gem(x,105,1.5);gem(x+(i?-25:31),80,1.13);
   palm(x,i?149:114,1.09,i?.27:-.4);
   palm(x+(i?24:-36),432,1.14,i?-.45:.54);
   surf(i?825:122,i?326:286);
   surf(i?795:158,i?86:95)
  }
  if(!drawn)for(var j=0;j<4;j++)gem(895+12*Math.sin(j),186+j*35,1.1)
 }else for(var i=0;i<2;i++)for(var j=0;j<3;j++)post(i?884:77,106+j*133,1.1)
if(!deck){
  // A treasure route stamped into the sand, behind gameplay cues.
  g.save();g.globalAlpha=.16;g.setLineDash([6,10]);
  path('M138 269Q202 333 306 261T423 226M550 216Q620 210 651 138T823 107',null,map===2?'#245c8a':'#884431',3);
  g.restore();
  for(var bank=0;bank<2;bank++){
   at(bank?960:0,0,1,0,function(){
    if(bank)g.scale(-1,1);
    var tint=map===2?'#326b9d26':'#a34f2021';
    path('M44 55L255 55Q188 77 161 132Q91 177 117 238T215 345L58 407Z',tint);
    for(var i=0;i<4;i++){
     at(109+29*i,71+Math.sin(1.8*i)*7,1-i*.12,0,function(){
      oval(6,5,25,9,'#54314239');
      for(var j=0;j<5;j++)at(0,0,j%2?.68:1,-1.3+.66*j,function(){
       path('M0 3Q-11 -13 1 -24Q10 -10 0 3',map===2?'#98e8f0':map===1?'#ff9959':j%2?'#64be53':'#98de58',pen,1.8)
      })
     })
    }
    for(var j=0;j<4;j++)oval(160+j*12,312+7*Math.sin(j*4),3+j%2,2,tint);
   })
  }
  at(116,278,.94,-.15,function(){
   oval(3,12,30,10,'#54314255');
   path('M-22 -9Q-23 -28 0 -28Q23 -28 22 -9V13H-22Z','#b5552c',pen,3);
   box(-22,-9,44,6,'#ffbf44',pen,2);
   for(var j=-1;j<=1;j+=2)box(j*15-3,-22,6,34,'#f5a844',pen,1.7);
   box(-5,-10,10,12,gold,pen,2);oval(0,-5,2,2,pen)
  });
  at(833,115,.87,.18,function(){
   oval(5,13,24,9,'#54314255');
   path('M-16 -21Q-24 -2 -16 17Q0 27 16 17Q24 -2 16 -21Z','#aa562f',pen,3);
   box(-11,-15,5,31,'#db8941');
   for(var j=-1;j<=1;j+=2)at(0,j*12,1,0,function(){path('M-18 -3Q0 5 18 -3V3Q0 11 -18 3Z','#7f9cab',pen,2)});
   oval(0,-21,16,7,'#f8b662',pen,3);oval(0,-21,10,4,'#9a4c29')
  })
 }

 for(var j=0;j<2;j++){
  at(j?898:48,305,.88,0,function(){
   oval(10,8,35,12,'#30233455');box(-3,-94,6,99,'#844b32',pen,2);oval(0,-95,7,7,gold,pen,2);
   var c=j?'#df5156':'#138d96';g.scale(j?1:-1,1);
   path('M0 -86Q27 -98 55 -83L46 -66L54 -48Q28 -62 0 -48Z',c,pen,3);
   path('M4 -83Q22 -91 49 -82',null,'#ffffff7d',3);
   egg(24,-70,.49,milk)
  })
 }
}


var cover88;
function docks88(){
 if(cover88){g.drawImage(cover88,0,0,960,480);return}
 var old=g;cover88=document.createElement('canvas');cover88.width=1440;cover88.height=720;
 g=cover88.getContext('2d');g.scale(1.5,1.5);g.lineJoin='round';g.lineCap='round';
 box(0,0,960,480,wash(0,0,960,270,'#337cd0','#95f6f3'));
 oval(676,144,93,93,'#fff3b9');
 for(var i=0;i<7;i++){
  var x=110+i*145,y=80+Math.sin(i*8)*40;
  oval(x,y,75,12,'#e6fcff');oval(x-19,y-10,34,21,'#e6fcff');oval(x+12,y-8,28,14,'#e6fcff')
 }
 for(var j=0;j<6;j++){
  var x=j*202+29,y=194;
  at(x,y,.8+.21*Math.cos(j),0,function(){
   path('M-107 16L-74 -35L-43 -38L-26 -68L0 -84L23 -74L59 -30L87 -20L111 19Z','#448294');
   path('M-83 -22L-74 -39L-44 -45L-34 -68L-14 -87L10 -88L31 -73L61 -32L23 -40L-4 -55L-36 -25Z','#41af89')
  })
 }
 box(0,206,960,274,wash(0,206,960,122,'#a6c9cc','#115b6b'));
 for(var i=0;i<42;i++)oval((i*133+170)%960,210+(i*53)%132,11+9*Math.cos(i*12),1.8,'#dffffc88');
 for(var j=0;j<3;j++)at(543+48*j,68+j%2*18,.7+.15*j,0,function(){path('M-10 -4Q-4 -5 0 0Q5 -8 12 -7',null,'#25537c',2.8)});
 for(var i=0;i<7;i++){
  var y=306+i*30;
  box(0,y,960,30,wash(0,y,960,30,'#d6eaeb','#167d8d'),'#6b3b39',2);
  for(var j=0;j<4;j++){var x=180+j*236-i%2*95;box(x,y,3,30,'#773936');oval(x+10,y+10,3,2,'#874533')}
 }
 for(var j=0;j<2;j++){
  var x=j?889:405;
  rim(x-15,214,30,137,wash(0,220,0,125,'#b65e32','#793e39'),'#41263b',4);
  oval(x,214,15,8,'#ffce7a','#41263b',3);
  for(var n=0;n<3;n++)oval(x,236+n*6,21,6,'#f5b74e','#6b3931',2)
 }
 path('M407 236Q623 366 889 236',null,'#623331',12);path('M407 234Q623 364 889 234',null,'#ffd679',6);
 path('M920 -4Q875 42 891 298L957 349L977 -8Z','#743832','#472440',5);
 path('M931 -5Q891 87 911 198L927 224L925 72L947 -4Z','#c67135');
 path('M900 -5Q777 88 676 -12Z','#c13d48','#813043',5);
 path('M896 3Q808 61 694 -5',null,'#ffcc68',7);
 path('M0 0H401L352 480H0Z',wash(0,0,400,480,'#115b6b','#071a2a'));
 poly([394,-5,346,480],null,iron811,19);poly([394,-5,346,480],null,'#167d8d',14);
 at(394,0,1,1.67,function(){cord811(0,0,484)});
 g.setLineDash([5,6]);poly([21,0,21,401,338,401,376,0],null,'#ffde9852',2);g.setLineDash([]);
 anchor811(186,232,5,'#fff0bc0a');
 g=old;g.drawImage(cover88,0,0,960,480)
}

function chartPiece88(i,x,y,z){
 at(x,y,z/94,0,function(){
  var col=['#27a88a','#66ad4b','#8387c4','#b474b6','#835674','#3e94cb','#abddfa','#f4774b','#de5954','#e4aa35'][i];
  oval(0,16,41,15,'#1d8d9f','#82ede8',2);
  oval(0,11,36,15,'#a04a37',ink,2);
  oval(0,6,36,14,'#f6b65d',ink,2);
  path('M-28 1L-20 -13L-12 -16L-7 -29L6 -33L13 -23L24 -15L27 3Q-4 15 -28 1',col,ink,2);
  path('M-24 -3L-16 -14L-9 -13L-6 -26L4 -30L-2 -13L-10 -9L-12 -1Z','#ffffff62');
  if(i===0||i===1)palm(-21,7,.42,-.29);
  if(i===7)path('M-11 -23L-6 -33H6L14 -20L7 -22L9 -4L-1 -22Z','#ffcc42');
  if(i===6)path('M-17 -13L-7 -30L6 -35L20 -14L5 -20L-5 -11L-5 -20Z','#efffff');
  if(i===2||i===4||i===8){box(-21,-28,14,28,milk,ink,2);poly([-26,-28,-14,-40,-2,-28],red,ink,2);box(-16,-20,4,6,ink)}
  if(i===3||i===5)for(var j=-1;j<=1;j++)oval(j*12,-20,13,9,'#d2e9f3',ink,1.5);
  if(i===9)egg(0,-22,.85,gold);
  poly([15,2,15,-44],null,ink,3);poly([15,-44,37,-37,15,-30],gold,ink,2)
 })
}


function loadGiants819(){if(typeof Image!=="undefined"&&!paint.giants){var img=new Image();paint.giants=img;img.src="assets/giants-88.webp"}}
