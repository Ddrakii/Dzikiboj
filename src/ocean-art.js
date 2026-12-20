'use strict';
function drawSwell(sea,p,dx,dy,time){
 const wave=sea.swell,step=graphics==='fast'?24:12;
 const start=wave.rowAt(p.y-dy-230,time),last=wave.rowAt(p.y+dy+230,time);
 for(let row=start;row<=last;row++){
   const front=[],back=[],body=[],foam=[],spray=[];
   for(let i=Math.floor((p.x-dx)/step)-1;i<=Math.ceil((p.x+dx)/step)+1;i++){
     const x=i*step,{y,slope,strength}=wave.crest(x,row,time);
     const k=strength*wave.exposure(x,y);
     const phase=x*.057+row*23+time*2.6;
     const lip=y+k*(3*Math.sin(phase)+1.5*Math.sin(phase*3));
     front.push(x,lip);
     back.unshift(x,lip+k*(48+8*Math.cos(phase*.4)));
     body.unshift(x,lip+k*(29+4*Math.sin(phase)));
     foam.unshift(x,lip+k*(7+3*Math.sin(phase*2)));
     if(k>.25&&Math.cos(phase)>.1)spray.push([x,lip+k*(10+4*Math.cos(phase)),k,phase,slope]);
   }
   poly(front.concat(back),'#075d9080');
   poly(front.concat(body),'#1bb4c9c4');
   poly(front.concat(foam),'#cbfff5');
   for(const [x,y,k,a,slope] of spray){
     dot(x,y,2.6*k,'#ecffff');
     if(graphics!=='fast'){
       dot(x+6,y+k*(6+4*Math.sin(a)),1.6*k,'#b3fff8');
       line([x-7*k,y+11*k-7*k*slope,x+4*k,y+11*k+4*k*slope],'#69e7ed',2*k);
     }
   }
 }
}
// A tapered band curves into the eye rather than rotating a flat sprite.
function drawWhirlpool(w,time){
  at(w.x,w.y,w.r);
  c.scale(1,w.spin);
  const water=c.createRadialGradient(0,0,.03,0,0,1.04);
  for(const [r,color] of [[0,'#07162e'],[.24,'#142d5c'],[.53,'#18517e'],[.8,'#087ea3cc'],[1,'#43ced000']])water.addColorStop(r,color);
  dot(0,0,1.04,water);
  c.rotate(time*1.52);
  for(let i=0;i<5;i++){
    c.rotate(TAU/5);
    const outer=[],inner=[],lip=[];
    for(let j=0;j<=40;j++){
      const t=j/40,r=.1+t*.91,angle=-t*3.85+.052*Math.sin(13*t+i+time*2);
      const width=.59*Math.sin(Math.PI*t);
      outer.push(Math.cos(angle)*r,Math.sin(angle)*r);
      inner.unshift(Math.cos(angle-width)*r,Math.sin(angle-width)*r);
      if(j>6&&j<34)lip.push(Math.cos(angle-width*.22)*r,Math.sin(angle-width*.22)*r);
    }
    poly(outer.concat(inner),i%2?'#279abd':'#1f88ae');
    line(lip,'#69dfde',.038);
    line(lip.slice(12,40),'#b2f7e7',.016);
    for(let j=0;j<10;j++){
      const f=(j*.279+time*.34+i*.43)%1,r=1.04-f*.89;
      dot(r*Math.cos(-r*4.27+j*.24),r*Math.sin(-r*4.27+j*.24),.008+.009*Math.sin(f*Math.PI),'#c5f8eeaf');
    }
  }
  dot(0,0,.14,'#071b37','#1a446b',.028);
  for(let i=0;i<3;i++){
    c.rotate(TAU/3);
    c.beginPath();c.arc(0,0,.185+.011*Math.sin(time*5),0,1.5);
    paint(null,'#6eb6ce',.018);
  }
  end()
}

function drawReefShark(q,time,sea){
  const wind=q.stage==='aim',rush=q.stage==='rush';
  at(q.x,q.y,1,q.angle);
  if(wind){
    const len=sea.rushSpeed*sea.rushTime+42;
    box(10,-53,len,106,47,'#eb434438');
    c.save();c.setLineDash([14,11]);c.lineDashOffset=-time*54;
    for(const d of [-1,1])line([36,d*51,len-22,d*51],'#ffc198',3);
    c.restore();
    for(let j=0;j<3;j++){
      const x=len*(.36+j*.22);
      line([x-9,-12,x+3,0,x-9,12],'#ffe4b2',4);
    }
  }
  const beat=Math.sin(time*(rush?18:wind?11:6)+q.x*.005),flex=beat*(rush?.43:.28);
  if(rush){
    for(const d of [-1,1])for(let i=0;i<4;i++){
      const x=-40-((i*24+time*230)%95);
      line([x,d*23,x-22,d*30],'#b2faffb8',3)
    }
  }
  oval(-8,7,67,23,'#0c385e80');
  at(-24,0,1,flex);
  poly([4,-14,-32,-5,-54,-21,-48,-4,-57,0,-49,5,-55,23,-30,6,6,14],'#3e677e','#173648',3);
  line([-44,-10,-33,-2,-18,-2],'#80a5b7',2);
  end();
  for(const d of [-1,1]){
    poly([14,d*11,1,d*34,-24,d*42,-9,d*17],'#476d88','#173648',3);
    line([7,d*18,-1,d*30,-16,d*37],'#93b7c8',2);
  }
  const edge=[-38,beat*5-9,-20,-16,3,-23,27,-21,46,-12,56,-3,56,4,43,15,21,22,1,22,-24,15,-38,beat*5+9];
  poly(edge,'#b1d5de','#152e41',3.3);
  poly([-39,beat*5-6,-14,-15,4,-20,32,-16,54,0,33,13,10,18,-15,13,-39,beat*5+6],'#486f8b');
  line([-22,-5,-3,-12,21,-12,40,-5],'#719bb3',5);
  for(const d of [-1,1]){
    for(let i=0;i<3;i++)line([10+i*5,d*11,7+i*5,d*17],'#25475c',2);
    dot(36,d*12,4,wind||rush?'#ff643e':'#101b28','#dce9e9',1.5);
  }
  if(rush||wind){
    poly([39,-8,52,-7,59,0,52,7,39,9,46,0],'#952c30','#321e27',2);
    for(const d of [-1,1])for(const x of [44,50])poly([x,d*7,x+4,d*7,x+2,d*2],'#fff4cd');
  }
  poly([4,-5,-20,-13,-10,0,-18,8,7,3],'#284a65','#152e41',2);
  line([-17,-11,-6,-7,2,-4],'#a0c4d2',2);
  if(wind){
    at(0,0,1,-q.angle);
    dot(0,-62,15,'#af3531','#371e2a',3);
    label('!',0,-63,21,'#fff0bb','center',0);
    end()
  }
  end()
}
