'use strict';
function seaPalm(x,y,k,a){
 at(x,y,k,a);
 oval(9,12,52,47,'#21583b48');
 for(let i=0;i<8;i++){
   at(0,0,i%2?.83:1,i*TAU/8);
   poly([-9,3,-17,-24,-10,-44,0,-59,13,-37,7,-34,15,-32,16,-19,10,-16,15,-14,8,2],i%2?'#379951':'#237e52',leaf,3);
   poly([0,-54,0,-7,-13,-22,-9,-41],i%2?'#8ecf45':'#5abb4c');
   line([0,-6,0,-45],'#285c37',2);
   end()
 }
 for(const [x,y] of [[-6,5],[6,4],[0,-5]])dot(x,y,6,'#ac6b38',brown,2);
 end()
}
function seaContour(sea,t,offset,n=240){
 const pts=[];
 for(let i=0;i<n;i++){
   const a=i*TAU/n,r=sea.radius(t,a)+offset;
   pts.push(t.x+Math.cos(a)*r,t.y+Math.sin(a)*r)
 }
 return pts
}
const beachBands=[[116,'#1b91ba'],[85,'#22afc3'],[55,'#37c8c8'],[26,'#74e3d3'],[7,'#ebfff1'],[0,'#ffecaa'],[-16,'#f3cc81'],[-63,'#caab68'],[-69,'#84bc53'],[-80,'#9bce59']];
// Extend each successive beach band along both riverbanks. Paint the
// connected water last, so the high-water line never crosses the channel.
function estuaryBand(index,offset,color,sea){
 const [pad,riverColor]=[[31,'#668f46'],[26,'#edc77c'],[15,'#ffe3aa'],[4,'#fff0c1'],[2,'#90ece3'],[-6,'#54cfd6'],[-16,'#3ebfce'],[-25,'#31b5cf']][index];
 // Trace each bank to the local shoreline, rounding the two corners.
 const shade=c.createLinearGradient(0,5845,0,5978+offset);
 shade.addColorStop(0,riverColor);
 shade.addColorStop(1,color);
 const bank=(y,d)=>{
   const m=Forest.landscape.mouth(y,pad);
   return m.x+d*m.half
 };
 for(const d of [-1,1]){
   let hit=5860;
   while(hit<6200&&hit<sea.shore(bank(hit,d))+offset)hit++;
   const corner=bank(hit,d),pts=[];
   for(let y=5800;y<hit-60;y+=5)pts.push(bank(y,d),y);
   for(let i=0;i<=24;i++){
     const t=i/24,u=1-t,y=hit-60*u,x=corner+d*80*t;
     pts.push(u*bank(y,d)+t*x,u*y+t*(sea.shore(x)+offset))
   }
   pts.push(corner+d*80,6250,Forest.landscape.river(6010),6250);
   for(let y=6200;y>=5800;y-=10)pts.push(Forest.landscape.mouth(y).x-5*d,y);
   poly(pts,shade)
 }
}
function seaTile(x,y,unit){
 const sea=Forest.sea;
 if(!sea||y+unit<5800)return;
 const bottom=y+unit+4;
 if(y<6330){
   let band=0;
   for(const [offset,color] of beachBands.slice(0,8).reverse()){
     const pts=[];
     for(let i=Math.floor(x/10)-2;i<=Math.ceil((x+unit)/10)+2;i++)pts.push(i*10,sea.shore(i*10)+offset);
     pts.push(pts.at(-2),Math.max(bottom,6300),pts[0],Math.max(bottom,6300));
     poly(pts,color);
     if(x<1060&&x+unit>0)estuaryBand(band++,offset,color,sea)
   }
   for(let i=Math.floor(x/32)-1;i<=(x+unit)/32+1;i++){
     const px=i*32,py=sea.shore(px)-29-19*Math.sin(i*53);
     const m=Forest.landscape.mouth(py,14);
     if(Math.abs(px-m.x)<m.half)continue;
     oval(px,py,4,2.4,'#ce9e5c');dot(px+10,py-5,2,'#fff0af')
   }
 }
 // Far water and the shoreline meet outside the foam band.
 if(y+unit>=6100){
   const top=Math.max(y-1,6100);
   const deep=c.createLinearGradient(0,6100,0,6330);
   deep.addColorStop(0,'#1b91ba00');deep.addColorStop(1,'#187fae');
   c.fillStyle=y<6330?deep:'#187fae';c.fillRect(x-2,top,unit+4,bottom-top)
 }
 for(const t of sea.islands){
   if(t.right<x-135||t.left>x+unit+135||t.bottom<y-135||t.top>bottom+135)continue;
   for(const [offset,color] of beachBands){
     const dark={0:'#645662','-16':'#443d4a','-63':'#272639','-69':'#514658','-80':'#403744'};
     poly(seaContour(sea,t,offset),t.id===7&&dark[offset]||color)
   }
   const roll=rng(141*t.id+Ruins.seed);
   for(let i=0;i<106;i++){
     const a=roll()*TAU,r=sea.radius(t,a)-22-roll()*45;
     oval(t.x+Math.cos(a)*r,t.y+Math.sin(a)*r,2+roll()*3,2,t.id===7?'#24202a':i%2?'#d8ad67':'#ffeba0',null,0,a);
     const d=(r-43)*roll(),px=t.x+Math.cos(a)*d,py=t.y+Math.sin(a)*d;
     line([px-4,py-3,px,py,px+4,py-4],t.id===7?'#df622f':i%3?'#85bb50':'#b8db5a',2)
   }
   for(const prop of t.props){
     if(prop.palm)seaPalm(prop.x,prop.y,prop.scale,prop.angle);
     else{at(prop.x,prop.y,prop.scale);rock();end()}
   }
 }
 if(Math.abs(x+unit*.5)<unit*.5+150&&y<6200&&bottom>5800){
   at(sea.port.x,sea.port.y);
   for(let j=-4;j<=6;j++){
     box(-54,j*18,108,18,3,j%2?'#c78447':'#e0a55c',brown,2.5);
     for(const d of [-1,1])dot(d*44,j*18+8,2.5,brown)
   }
   for(const j of [-3,1,6])for(const d of [-1,1])dot(d*51,j*18+8,9,'#ffcb78',brown,4);
   end()
 }
}
function drawSea(p,visible,dx,dy){
 const sea=Forest.sea;
 if(!sea||p.y+dy<5790)return;
 const stride=graphics==='fast'?177:116;
 for(let j=Math.floor((p.y-dy)/stride);j<=(p.y+dy)/stride+1;j++){
   for(let i=Math.floor((p.x-dx)/stride)-1;i<=(p.x+dx)/stride+1;i++){
     const a=i*86+j*62, x=i*stride+Math.sin(a)*46+Math.sin(T+a)*8,y=j*stride+Math.cos(a*2)*42;
     if(y<sea.shore(x)+20||sea.nearest({x,y})?.edge<20)continue;
     const f=Math.sin(T*1.6+a);
     line([x-11,y,x-5,y-2+f,x+4,y,x+12,y-2],'#8ce9f685',3);
     if(f>.6)star(x+17,y-5,5*f,'#d7ffffad')
   }
 }
 if(p.y-dy<6230&&p.x-dx<960&&p.x+dx>100){
   for(let j=0;j<26;j++){
     const u=(T*.45+j*.137)%1,y=5960+u*238,bank=Forest.landscape.mouth(y);
     const k=Math.sin(j*137)*.87,x=bank.x+k*bank.half;
     at(x,y,1,Math.PI/2-Math.atan(bank.slope+.45*k));
     c.globalAlpha=.78*Math.sin(u*Math.PI);
     line([-12,0,3,-1,8,0],'#c9fffa',2.4);dot(14,0,1.8,'#fff');
     end()
   }
 }
 drawSwell(sea,p,dx,dy,s.time);
 for(const w of sea.whirlpools){
   if(Math.abs(w.x-p.x)<dx+w.r+10&&Math.abs(w.y-p.y)<dy+w.r+10)drawWhirlpool(w,T)
 }
 seaEncounters(sea,p,visible);
 for(const q of s.sharks||[]){
   if(q.hp===0)continue;
   const pad=q.stage==='aim'?510:95;
   if(Math.abs(q.x-p.x)<dx+pad&&Math.abs(q.y-p.y)<dy+pad){drawReefShark(q,T,sea);if(q.hp<92)gauge(q.x,q.y+53,62,q.hp/92,'#ff7258')}
 }
 for(const t of sea.islands)if(visible(t)){
   at(t.x,t.y);
   const opened=p.islandLoot?.includes(t.id);
   if(!opened){
     dot(0,0,45+Math.sin(T*3)*3,'#ffdf5855','#fff5a2',2);
     for(let i=0;i<4;i++)star(Math.cos(i*2+T)*36,Math.sin(i*2+T)*32,7,'#ffffcd')
   }
   shadow(31,13,16);
   box(-26,-13,52,33,5,'#a4562d',brown,4);
   box(-27,opened?-32:-19,54,18,5,opened?'#9c532e':'#f4af41',brown,4);
   if(opened)box(-22,-10,44,13,4,'#422a2b');
   for(const d of [-1,1])box(d*16-3,-14,6,30,1,'#ffcc55',brown,2);
   if(!opened){box(-6,-5,12,14,3,'#ffe869',brown,2);dot(0,1,2.5,brown)}
   if(dist(p,t)>142)label(t.name,0,-58,17,'#fff2bd');
   end()
 }
 if(visible(sea.port))label(sea.port.name,0,sea.port.y-109,18,'#ffeb9c')
}
function drawBoat(p){
 if(p.vessel!=null&&p.vessel!==1)return fleetVessel(p);
 at(p.x,p.y,1,p.course);
 const rowing=p.walk>0;
 if(p.surge>0){
   for(const d of [-1,1])poly([-28,27*d,-164,51*d,-86,25*d],'#a2fff485')
 }
 if(rowing)for(const d of [-1,1])for(let i=0;i<3;i++){
   const x=-50-i*24+(T*68)%24,y=d*(29+i*10);
   line([x,y,x-10,y+d*4,x-17,y+d*4],'#c1fff4ab',4-i)
 }
 oval(1,7,69,37,'#11456477');
 poly([-58,-25,-26,-35,27,-32,51,-21,74,0,51,21,27,32,-26,35,-58,25,-65,0],'#b96432',brown,5);
 poly([-50,-19,-25,-26,25,-24,46,-15,61,0,46,15,25,24,-25,26,-50,19,-56,0],'#824129',brown,3);
 for(let i=-3;i<=3;i++){
   const h=Math.abs(i)===3?15:22;
   box(i*14-6,-h,13,h*2,2,i%2?'#c58045':'#d18b4d',brown,2)
 }
 for(const d of [-1,1]){
   line([-52,d*24,-25,d*31,24,d*29,49,d*18,66,d*2],'#ffc474',3);
   at(-9,d*30,1,d*(rowing?Math.sin(T*8)*.55:.4));
   line([0,-d*23,0,d*41],brown,7);line([0,-d*23,0,d*41],'#ffc577',3);
   box(-7,d*46-13,14,26,4,'#df9f53',brown,3);dot(0,0,5,'#ffe9a4',brown,2);end()
 }
 box(-56,-20,9,40,2,'#df6754',brown,2);
 if(p.hull<68)line([-46,-26,-40,-17,-46,-13,-39,-9],'#432727',4);
 if(p.hull<36)line([48,19,37,8,42,1,34,-4],'#432727',5);
 end()
}
