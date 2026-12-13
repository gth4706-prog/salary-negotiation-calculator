// 2 of 3. Everything affecting victory runs on simulation ticks.
GAME.Nest=(function(){
  function setup(sc,side){
    var A=GAME.CONFIG.ARENA, st=sc.state;
    var points=[.295,.5,.705].map(function(x,i){
      var y=i===1 ? .535 : .32;
      return {x:A.x+x*A.w,y:A.y+(side==='strategist'?y:1-y)*A.h,charge:0,done:false};
    });
    st.nest={side:side,guard:0,points:points,score:0,r:Math.round(A.w*.071),ticks:0,hero:sc.hero};
  }
  function step(st){
    var n=st.nest,h=n.hero;
    n.ticks++;
    if(n.guard>0)n.guard--;
    function win(team,why){st.winner=team;st.over=true;n.reason=why;}
    if(!h.alive){win(n.side,'영웅 전사');return;}
    if(!GAME.Combat.aliveCount(st,n.side)){win(h.side,'수비대 전멸');return;}
    for(var i=0;i<3;i++){
      var p=n.points[i];
      if(p.done)continue;
      var inside=!(n.lock>n.ticks)&&GAME.Combat.dist(h,p)<=n.r;
      p.contested=false; p.blocked=false;
      if(inside){
        for(var j=0;j<st.units.length;j++){
          var u=st.units[j];
          if(u.alive&&u.side===n.side&&!GAME.Combat.isHazard(u)&&GAME.Combat.dist(u,p)<=n.r){p.blocked=p.contested;p.contested=true;if(p.blocked)break;}
        }
        p.charge+=p.blocked?0:p.contested?1:2;
        if(p.charge>=180){
          p.done=true; n.lock=n.ticks+90;n.score++;n.flash=n.ticks;
          if(n.score===2){win(h.side,'황금알 2개 탈취');return;}
          n.guard=60;h.hp=Math.min(h.maxHp,h.hp+Math.round(h.maxHp*.18));
        }
      }else p.charge=Math.max(0,p.charge-1);
    }
    if(n.ticks>=1650){st.timeUp=true;win(n.side,'55초 수비 성공');}
  }
  function draw(g,n){
    var tilt=GAME.Iso.TILT, r=n.r;
    n.points.forEach(function(p){
      var x=p.x,y=GAME.Iso.toScreenY(p.y),col=n.lock>n.ticks&&!p.done?0xb9cae0:p.done?0x53ded0:p.contested?0xff725c:0xffda62;
      g.fillStyle(0x322225,p.done?.14:.35).fillEllipse(x,y,2*r,r*2*tilt);
      g.lineStyle(4,0x352120,.7).strokeEllipse(x,y,2*r,r*2*tilt);
      g.lineStyle(2,col,.98).strokeEllipse(x,y,2*r,r*2*tilt);
      if(!p.done){
        if(p.contested){g.lineStyle(3,p.blocked?0xff644b:0xffc070).strokeEllipse(x,y,2*r+9,2*r*tilt+9);}
        g.lineStyle(3,0x65421f,.92).strokeEllipse(x,y+12,49,18);
        g.lineStyle(2,0xfad483,.95).strokeEllipse(x,y+9,44,14);
        g.fillStyle(0x623018,.95).fillEllipse(x,y,31,40);
        g.fillStyle(col).fillEllipse(x,y-1,26,35);
        g.fillStyle(0xfffeed).fillEllipse(x-4,y-8,7,10);
        if(p.charge){
          g.lineStyle(7,col).beginPath();
          for(var i=0;i<=p.charge;i+=3){
            var a=i*Math.PI/90-Math.PI/2,xx=x+r*Math.cos(a),yy=y+r*tilt*Math.sin(a);
            if(i)g.lineTo(xx,yy);else g.moveTo(xx,yy);
          }
          g.strokePath();
        }
      }else g.lineStyle(6,col).beginPath().moveTo(x-13,y).lineTo(x-3,y+10).lineTo(x+15,y-12).strokePath();
    });
  }
  function goal(st,h){
    var n=st.nest,best=null,cost=Infinity;
    n.points.forEach(function(p){
      if(p.done)return;
      var d=GAME.Combat.dist(h,p)-p.charge*2+(p.blocked?420:0);
      if(d<cost){best=p;cost=d;}
    });
    return best;
  }
  function field(g){
    var a=GAME.Iso.screenRect(),x=a.x,y=a.y,w=a.w,h=a.h;
    g.fillStyle(0x101326).fillRect(0,0,GAME.CONFIG.WIDTH,GAME.CONFIG.HEIGHT);
    g.fillStyle(0x293856).fillRect(x,y,w,h);
    for(var i=0;i<12;i++){
      if(i%2===0)g.fillStyle(0x344563,.58).fillRect(x+w*i/12,y,w/12,h);
      for(var j=1;j<8;j++)g.fillStyle(0x728bb0,.55).fillCircle(x+w*i/12,y+h*j/8,1.2);
    }
    g.lineStyle(2,0x8fa3c7,.46).strokeRect(x+5,y+5,w-10,h-10);
    g.lineStyle(2,0x8fa3c7,.25).strokeEllipse(x+w/2,y+h/2,w*.36,h*.7);
    for(i=0;i<2;i++){
      var yy=y+(i?h-7:0),c=i?0x609aff:0xff674c;
      g.fillStyle(c).fillRect(x+w*.36,yy,w*.28,7);
      for(j=0;j<5;j++){
        g.fillTriangle(x+12+j*14,yy,x+22+j*14,yy,x+12+j*14,yy+7);
        g.fillTriangle(x+w-12-j*14,yy,x+w-22-j*14,yy,x+w-12-j*14,yy+7);
      }
    }
  }
  return {field:field,setup:setup,step:step,draw:draw,goal:goal};
})();
