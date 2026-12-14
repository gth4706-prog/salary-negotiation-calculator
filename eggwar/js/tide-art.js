'use strict';
var canvas=document.querySelector('canvas'),front=canvas.getContext('2d',{alpha:false}),surface=document.createElement('canvas'),g=surface.getContext('2d',{alpha:false}),ink='#112d3a',milk='#fff1cc',gold='#ffca43',red='#f65337',aqua='#52e1c8',sea='#126576',blue='#2066b1',time=0;
surface.width=1440;surface.height=720;g.scale(1.5,1.5);g.lineJoin='round';g.lineCap='round';
function at(x,y,k,a,fn){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);fn();g.restore()}
function fill(c,b,w){if(c){g.fillStyle=c;g.fill()}if(b){g.strokeStyle=b;g.lineWidth=w||3;g.stroke()}}
function oval(x,y,w,h,c,b,z){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);fill(c,b,z)}
function box(x,y,w,h,c,b,z){g.beginPath();g.rect(x,y,w,h);fill(c,b,z)}
function poly(a,c,b,w){g.beginPath();g.moveTo(a[0],a[1]);for(var i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);if(c)g.closePath();fill(c,b,w)}
function path(p,c,b,w){var v=new Path2D(p);if(c){g.fillStyle=c;g.fill(v)}if(b){g.strokeStyle=b;g.lineWidth=w||3;g.stroke(v)}}
function text(t,x,y,n,c,align,body){g.font=n+'px '+(body?'Body':'Ink')+',sans-serif';g.fillStyle=c||milk;g.textAlign=align||'center';g.textBaseline='middle';g.fillText(t,x,y)}
function tag(x,y,w,h,c,b){if(c===ink&&w>225&&h>75){rim(x,y,w,h,wash(x,y,w,h,'#1b394b','#0c1c30'),'#deb477',2);rim(x+5,y+5,w-10,h-10,null,'#92724d',1);return}if((c===milk||c===aqua||c===gold)&&h>=48&&w>=96){medal(x,y,w,h,c);return}poly([x+7,y,x+w,y,x+w-7,y+h,x,y+h],c,b)}
function star(x,y,s,c){poly([x,y-s,x+s*.24,y-s*.22,x+s,y,x+s*.24,y+s*.23,x,y+s,x-s*.22,y+s*.2,x-s,y,x-s*.25,y-s*.2],c)}
function egg(x,y,s,c){at(x,y,s,0,function(){path('M0 -22C17 -22 28 20 0 20S-17 -22 0 -22',c,ink,3);oval(-5,-8,4,7,'#ffffdf');path('M-10 11Q3 16 13 4Q10 20 -10 11','#de8434')})}
var paint={};
if(typeof Image!=='undefined')['home','crew','strike','run','beach','deck','king','isles','beasts'].forEach(function(k){
 var img=new Image();paint[k]=img;img.src='assets/'+k+'-84.webp'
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
 var b=Math.min(h*.21,9);
 poly([x+b,y,x+w-b,y,x+w,y+b,x+w,y+h-b,x+w-b,y+h,x+b,y+h,x,y+h-b,x,y+b],c,edge,thick)
}
function medal(x,y,w,h,c){
 var a=c===milk?['#fff4cd','#d3ab70']:c===gold?['#ffed98','#ee9d2b']:c===aqua?['#9cffe7','#39bfaf']:c===ink?['#203d52','#0b1e32']:[c,c];
 rim(x,y+3,w,h,'#281d21',ink,2);
 rim(x,y,w,h,wash(x,y,w,h,a[0],a[1]),'#472922',2);
 rim(x+3,y+3,w-6,h-6,null,c===ink?'#a97942':'#fff2bdad',1);
 if(h>=48&&w>=120){oval(x+11,y+h/2,2,2,'#694328');oval(x+w-11,y+h/2,2,2,'#694328')}
}
function paintedPirate(x,y,size,flip,walk,action,i){
 var kind=action&&painted('strike')?'strike':walk&&Math.sin(walk)>.04&&painted('run')?'run':'crew';
 var im=paint[kind],w=im.naturalWidth/4,h=im.naturalHeight/2,row=i>3?1:0,atk=kind==='strike';
 var y0=(row?(atk?.99:.971):0)*h,y1=(row?2:atk?1:.968)*h;
 var left=atk?[0,1.013,2,3.03]:kind==='run'?[0,1,2,3.032]:[0,1,2,3];
 var ix=i%4,sx=w*left[ix],sw=(w*(left[ix+1]||4)-sx);
 var zoom=atk?1.17:1,z=size*(size<1?119:110)*zoom;
 g.save();g.translate(x,y+size*44);if(flip)g.scale(-1,1);
 var stride=walk?Math.abs(Math.sin(walk)):0;
 if(size>=1)oval(0,-1,z*.37,z*.065,'#170e1e55');
 g.translate(0,-stride*size*5);
 g.drawImage(im,sx+1,y0+1,sw-2,y1-y0-2,-z*(atk?.414:.5),-z*(atk?.89:.987),z,z);
 g.restore()
}
function splash(){
 g.drawImage(paint.home,0,0,960,480);
 var shade=g.createLinearGradient(0,0,510,0);shade.addColorStop(0,'#020e22ac');shade.addColorStop(.65,'#08132775');shade.addColorStop(1,'#09182500');box(0,0,510,480,shade);
 g.save();g.shadowColor='#120a14a0';g.shadowBlur=15;g.shadowOffsetY=9;
 pirate(746,258,2.83,1,true,0,0,4);
 pirate(506,288,2.65,0,false,0,0,0);
 g.restore();
 text('계 란 들 의  전 쟁',196,44,19,'#fde6af');
 poly([50,44,109,44],null,'#c39252',2);poly([283,44,341,44],null,'#c39252',2);
 g.save();g.translate(40,125);g.rotate(-.055);g.font='bold 62px Georgia,serif';g.textBaseline='middle';g.textAlign='left';g.strokeStyle='#24172b';g.lineWidth=9;g.strokeText('EGG WAR',0,2,294);g.fillStyle='#a35c29';g.fillText('EGG WAR',0,5,294);g.fillStyle=wash(0,-36,280,70,'#fffce8','#ffc85c');g.fillText('EGG WAR',0,0,294);g.restore();
 text('II    두 탑의 항해',192,186,29,milk);
 star(78,185,9,gold);star(305,185,9,gold)
}

function pirate(x,y,s,cap,flip,walk,action,variant){
 if(painted('crew'))return paintedPirate(x,y,s,flip,walk,action,variant||0);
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
function ocean(){if(painted('deck')&&screenId!=='play'&&screenId!=='strike'&&screenId!=='replay'&&screenId!=='tv'){var deck=paint.deck;g.drawImage(deck,0,deck.naturalHeight*.505,deck.naturalWidth,deck.naturalHeight*.495,0,0,960,480);box(0,0,960,480,'#081d34a0');return}
 box(0,0,960,480,sea);
 for(var i=0;i<140;i++){
 var x=(17+i*173+(calm?0:time*7))%1010-25,y=i*127%480;
 pathWave(x,y,i%5===0?'#59b6ac':'#227b86')
 }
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
