'use strict';
const char='#231c25',sealGold='#ffbf4a',iron='#49404e';
const sparks=[[ -283,-131,1.1],[-215,212,.81],[112,-235,1.25],[303,106,.78],[-96,-220,.7],[269,-216,.83],[26,262,.6]];
let fortFloor,castleCellar;
function scorch(x,y,r){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'#1c1425cc');g.addColorStop(.7,'#23172766');g.addColorStop(1,'#291e2700');dot(x,y,r,g)
}
function amberLight(x,y,r,alpha=1){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'rgba(255,169,36,'+alpha+')');g.addColorStop(.4,'rgba(255,87,12,'+alpha*.55+')');
 g.addColorStop(1,'#ff440000');dot(x,y,r,g)
}
function embers(x,y,k=1){
 at(x,y,k);
 amberLight(0,-7,61+Math.sin(T*6+x)*6,.76);
 for(let i=0;i<5;i++){
   const h=(i*.39+T*.6+Math.abs(x)*.1)%1;
   dot(Math.sin(i*37+x+T*2)*15,-15-h*48,2.4-1.6*h,i%2?'#ffe958':'#ff793b')
 }
 at(0,0,.91+Math.sin(T*7+x)*.085,Math.sin(T*6+y)*.12);
 poly([-14,1,-17,-17,-9,-11,-7,-24,0,-38,3,-18,9,-14,14,-22,13,-3,6,5,-4,6],'#fa5021','#702c25',2.2);
 poly([-10,-2,-4,-18,0,-13,4,-25,7,-4,4,3,-4,4],'#ffb422');
 poly([-4,3,1,-10,5,3],'#fff4a8');
 end();end()
}
function emberSigil(x,y,k){
 at(x,y,k);
 poly([0,-15,11,-1,0,14,-11,-1],'#ffb435',char,2.2);
 poly([-5,1,1,-10,2,-2,6,-3,0,9],'#d73827');
 poly([-2,1,1,-4,2,1,0,6],'#ffffbf');end()
}
function tornBanner(x,y,k=1){
 at(x,y,k);
 poly([-18,0,18,0,17,50,10,43,5,55,0,50,-10,62,-8,44,-17,50],'#862332',char,3);
 poly([-13,4,2,5,-3,42,-10,40],'#bb3440');
 line([-13,7,-12,34],'#e98d3b',2);line([13,5,12,39],'#efac54',2);
 line([-23,0,23,0],char,7);line([-22,-1,22,-1],'#bc8052',3);
 for(let i of [-1,1])dot(i*23,0,4,'#e1a64a',char,2);
 emberSigil(0,23,.85);end()
}
function crackedStone(x,y,w,h,shade,rand){
 const a=w/2,b=h/2;
 at(x,y);
 poly([-a,-b+5,-a+5,-b,a-5,-b,a,-b+6,a,b-5,a-3,b,-a+4,b,-a,b-4],shade,'#292231',1.9);
 line([-a+3,-b+6,-a+6,-b+2,a-6,-b+2],'#e3cfb536',2);
 if(rand()<.32)line([-a,-2,-a*.5,2,-a*.2,-3,2,1],'#2c2431a6',1.6);end()
}
function stoneWall(b,rand){
 const x=b.x-Ruins.fort.x,y=b.y-Ruins.fort.y;
 const len=Math.max(b.w,b.h)*2,width=Math.min(b.w,b.h)*2;
 at(x,y);
 box(-b.w+3,-b.h+7,b.w*2,b.h*2,4,'#2015228c');
 if(b.kind==='wall'){
   at(0,0,1,b.w<b.h?Math.PI/2:0);
   box(-len/2,-width/2,len,width,2,'#352a35',char,4);
   const count=Math.ceil(len/44),size=len/count;
   for(let j=0;j<count;j++){
     const px=-len/2+(j+.5)*size;
     crackedStone(px,0,size-1,width-4,j%2?'#65565a':'#5c525a',rand);
     if(rand()>.15)crackedStone(px,0,size*.62,width*.74,'#83706a',rand);
     if(rand()<.19)poly([px-9,-16,px+6,-17,px,-7,px+5,2,px-8,16,px-3,1,px-7,-3],'#302631')
   }
   end()
 }else{
   const r=b.w;
   at(0,-4,1);c.scale(1,b.h/b.w);
   poly(ring(4,r*1.07,r*1.07,Math.PI/8),'#483946',char,4);
   poly(ring(4,r*.89,r*.89,Math.PI/8),'#25212a',char,2.6);
   for(let j=0;j<8;j++){
     at(0,0,1,j*TAU/8);
     if(j!==1||x<0)crackedStone(r*.81,0,r*.42,r*.62,j%2?'#776264':'#8c7972',rand);
     end()
   }
   if(b.kind==='tower'){
    for(let i of [-1,1])line([-14,-14*i,14,14*i],'#553834',5);
    emberSigil(0,0,.9)
   }
   end()
 }
 end()
}
function burnedOak(x,y,k,dir){
 at(x,y,k);oval(2,7,26,10,'#19132066');c.scale(dir,1);
 poly([-20,8,-9,-2,-10,-20,-28,-35,-32,-53,-22,-40,-10,-34,-15,-67,-6,-54,0,-71,-1,-39,14,-49,21,-66,21,-44,8,-32,23,-33,32,-41,25,-25,6,-19,8,-2,21,6,5,4,-3,13,-7,5],'#412c30',char,3);
 line([-7,-36,-4,-17,-5,0],'#864334',3);line([18,-47,5,-33],'#b85032',2);end()
}
function ruinsFloor(){
 const rand=rng(3071);
 for(let i=0;i<28;i++){
   const pad=102-i*3.5;
   box(-372-pad,-313-pad,744+pad*2,626+pad*2,32+pad,'rgba(49,31,34,'+(.006+i*.007)+')')
 }
 box(-355,-297,710,594,11,'#4e393b');
 for(let i=0;i<850;i++){
   const x=(rand()-.5)*842,y=(rand()-.5)*750;
   at(x,y,.4+rand(),rand()*TAU);
   poly(ring(4,17,9),['#261d2836','#a2563032','#b9846230','#27243255'][i%4]);
   if(i%4===0)line([-5,0,-1,-4,7,-2],'#e190653b',1.4);end()
 }
 for(let ix=-8;ix<8;ix++)for(let iy=-6;iy<6;iy++){
   if(Math.abs(iy+.5)>1.5&&Math.abs(ix+.5)>1.5&&rand()<.66)continue;
   crackedStone((ix+.5)*45,(iy+.5)*45,43,43,rand()<.5?'#695253':'#604b4d',rand)
 }
 // Broken roof beams, masonry and charred ground.
 for(const [x,y,k] of sparks){
   scorch(x,y,82);
   for(let i=0;i<19;i++){
     at(x+rand()*99-49,y+rand()*65-32,.55+rand()*.65,rand()*TAU);
     if(i<4){
       box(-30,-5,60,10,3,'#392529',char,2);line([-26,-2,15,-2],'#894332',2.6)
     }else{
       poly([-8,0,-3,-5,7,-4,10,1,0,6],'#55444c',char,1.8);
       if(i%2===0)line([-5,-1,1,-4],'#f37931',2)
     }
     end()
   }
 }
 for(const [x,y,k,d] of [[-278,-164,1,1],[177,-214,.85,-1],[307,183,.8,1],[-257,106,.82,-1],[-409,184,1,-1],[124,335,.9,1]])burnedOak(x,y,k,d);
 // Ground medallion and chains in the great hall.
 dot(0,0,99,'#2d242d','#261e28',4);
 for(let i=0;i<16;i++){
   at(0,0,1,i*TAU/16);
   poly([67,-13,94,-18,100,-8,98,17,67,13],i%2?'#65545a':'#736161',char,2);
   if(i%2===0)poly([76,0,83,-5,93,0,83,5],'#e89e4a',char,1.8);end()
 }
 dot(0,0,67,'#45323c','#a26a43',3);
 poly(ring(8,62,32),'#8f4735',char,2.5);
 emberSigil(0,0,2.65);
 for(const b of Ruins.walls)stoneWall(b,rand);
 for(const [x,y,k] of [[-350,-91,.72],[-350,100,.72],[-114,-285,1],[139,-285,.9],[95,130,.75],[-126,155,.75]])tornBanner(x,y,k)
}
function basementFloor(l,t,r,b){
 const rand=rng(649),n=Ruins.cell;
 for(let row=t;row<=b;row++)for(let col=l;col<=r;col++){
   const rand=rng(65831+col*9923+row*623);
   const x=col*n,y=row*n;
   if(Ruins.floor(col,row)){
     at(x,y);
     const point=Ruins.underground(col,row);
     const vault=Ruins.inVault(point),old=Ruins.inCrypt(point),mines=!Ruins.zone(point);
     if(mines){
       const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
         !Ruins.floor(col+i,row)&&!Ruins.floor(col,row+j)?30:0);
       box(-36.5,-36.5,73,73,corners,'#554846');
       c.clip();
       for(let i=0;i<30;i++){
         const x=rand()*64-32,y=rand()*64-32;
         oval(x,y,rand()*6+1,rand()*4+1,i%3?'#ccb18c28':'#1c112733')
       }
       if(rand()<.38)line([-24,-11,-7,4,0,2,9,13,22,17],'#2d233467',2);
       end();continue
     }
     box(-36,-36,72,72,0,vault?'#483036':'#242032');
     for(let i of [-18,18])for(let j of [-18,18])
       crackedStone(i,j,35,35,old?(rand()<.5?'#344344':'#33404a'):vault?(rand()<.5?'#735656':'#65484b'):(rand()<.5?'#514c5f':'#474457'),rand);
     if(row===0&&col>-9&&col<10){
       box(-36,-22,72,44,0,'#62273a');
       for(let i of [-1,1])line([-36,i*17,36,i*17],'#c38a53',2);
       if(col%2===0)poly([0,-11,11,0,0,11,-11,0],'#9c5339','#b88254',1.8)
     }else if(rand()<.27){
       for(let i=0;i<7;i++){
         at(rand()*48-24,rand()*48-24,.3+rand()*.7,rand()*TAU);
         poly([-8,1,-3,-5,6,-3,10,3,-4,6],'#70677a','#221d2c',1.6);end()
       }
     }
     end();continue
   }
   if(!Ruins.masonryEdge(col,row))continue;
   at(x,y);
   box(-36,-36,72,72,0,'#110e18');
   for(let i of [-18,18])crackedStone(i,0,35,69,'#241e2e',rand);
   if(Ruins.floor(col,row+1)){
     box(-36,1,72,35,1,'#16111e',char,2);
     for(const i of [-18,18])crackedStone(i,13,34,19,'#49394f',rand);
     line([-35,1,35,1],'#887683',3);
     line([-36,31,36,31],'#0f0d17',8)
   }
   if(Ruins.floor(col,row-1))line([-35,-31,35,-31],'#84718a',5);
   if(Ruins.floor(col-1,row))line([-31,-34,-31,32],'#887593',5);
   if(Ruins.floor(col+1,row))line([31,-34,31,32],'#685575',5);
   end()
 }
 // Cast a soft shadow from every wall onto the adjoining floor.
 for(let row=t;row<=b;row++)for(let col=l;col<=r;col++){
   if(!Ruins.floor(col,row))continue;
   for(const [x,y,a] of [[0,-1,0],[1,0,Math.PI/2],[0,1,Math.PI],[-1,0,-Math.PI/2]]){
     if(Ruins.floor(col+x,row+y))continue;
     at(col*n,row*n,1,a);
     const shade=c.createLinearGradient(0,-36,0,-6);
     shade.addColorStop(0,'#100d1caa');shade.addColorStop(1,'#100d1c00');
     box(-36,-36,72,30,0,shade);end()
   }
 }
 for(const [x,y] of [[-6,-5],[-2,-4],[0,4],[-8,1],[7,2],[9,2],[7,-2],[9,-2]]){
   at(x*n,y*n);
   const rim=x>6?'#bb8253':'#796e84';
   box(-32,-32,64,64,4,'#352b41','#12101c',4);
   poly(ring(4,31,31,Math.PI/8),'#4d4054',rim,3);
   dot(0,0,22,'#251f30',char,2);
   if(x>6)emberSigil(0,0,1.12);
   else{
     graveSkull(0,-1,1.28);
     line([-11,17,-16,11,-11,5],'#100e1a',2)
   }
   end()
 }
 // Only static scenery belongs in the cached floor.
 for(let row=t;row<=b;row++)for(let col=l;col<=r;col++){
   if(!Ruins.floor(col,row)||Ruins.zone(Ruins.underground(col,row)))continue;
   const rand=rng(12732+col*523+row*12833);
   at(col*n,row*n);
   for(const [dx,dy,a] of [[0,-1,0],[1,0,Math.PI/2],[0,1,Math.PI],[-1,0,-Math.PI/2]]){
     if(Ruins.floor(col+dx,row+dy))continue;
     at(0,0,1,a);
     const start=!Ruins.floor(col+dy,row-dx),stop=!Ruins.floor(col-dy,row+dx);
     const profile=[];
     for(let i=-36;i<=36;i+=6){
       const turn=(i<0?start:stop)?Math.max(0,Math.abs(i)-6):0;
       const y=-36+30-Math.sqrt(900-turn*turn);
       profile.push(i,i===-36||i===36?y:y+rand()*5-2.5)
     }
     line([...profile,36,-50,-36,-50],'#17131e',1,'#231e2a');
     line(profile,'#201924',6);line(profile,'#877579',1.8);
     for(let i=0;i<4;i++){
       const x=i*18-27+rand()*8-4;
       const turn=(x<0?start:stop)?Math.max(0,Math.abs(x)-6):0;
       const y=-6-Math.sqrt(900-turn*turn);
       at(x,y-10,.6+rand()*.57,rand()*.6-.3);
       poly([-14,-2,-7,-13,8,-11,15,0,7,10,-10,8],rand()<.5?'#413947':'#524756','#201d26',2.2);
       line([-9,4,-3,6,6,5,11,0],'#85727a',2);
       end()
     }
     end()
   }
   if(!Ruins.floor(col,row-1)&&rand()<.23){
     for(const side of [-1,1])box(side*26-5,-35,10,19,2,'#694137',char,2);
     box(-36,-41,72,13,2,'#88583a',char,3);line([-30,-38,30,-38],'#c99153',2);
     for(const side of [-1,1])dot(side*26,-34,3,'#93919b',char,1.3)
   }
   end()
 }
 at(Ruins.arena.x-Ruins.origin,Ruins.arena.y);
 for(let i=0;i<24;i++){
   at(0,0,1,i*TAU/24);
   poly([103,-12,217,-27,223,0,217,27,103,12],i%2?'#253039':'#29353b','#171f2b',2);
   if(i%2===0)poly([176,0,195,-10,214,0,195,10],'#56736b','#212632',3);
   end()
 }
 dot(0,0,225,null,'#877b57',4);dot(0,0,103,'#1c2030','#918065',4);
 for(const [x,y] of braziers)urn(x,y);
 for(const side of [-1,1]){
   for(const y of [-355,355])for(const x of [70,174,255]){
     at(x*side,y,1,Math.PI/2);
     box(-28,-41,56,82,6,'#222635',graveInk,4);box(-23,-38,46,71,6,'#5b5e69',graveInk,3);
     box(-18,-31,36,59,5,'#414454','#797d7d',2);graveSkull(0,-6,1.07);end()
   }
 }
 familyCrypt(-288,-288);end();
 for(const [x,y] of [[-4,-5],[1,5]]){
   at(x*n,y*n);
   dot(0,0,68,'#332637','#1b1924',3);
   dot(0,0,61,null,'#ba8348',3);
   poly(ring(8,59,39),'#663644','#936447',2);keyArt(0,0,1.8);end()
 }
 for(const [x,y] of [[-9,1],[-7,-1],[-3,-5],[3,4],[-7,6],[1,3],[8,-2],[6,2]]){
   at(x*n,y*n);
   for(let i=0;i<4;i++){at(rand()*44-22,rand()*33-16,.55+rand()*.35,rand()*TAU);graveSkull(0,0,.9);end()}end()
 }
 for(let i=0;i<88;i++){
   const x=rand()*259+425,y=(rand()-.5)*260;
   if(!Ruins.floor(Math.round(x/n),Math.round(y/n)))continue;
   dot(x,y,rand()*4+2,rand()<.6?'#ebaf32':'#ffdb6e','#834224',1.5)
 }
 for(const x of [6,10])for(const y of [-2,2]){
   at(x*n,y*n);oval(0,5,29,21,'#b67a23',char,3);
   for(let i=0;i<28;i++){
     const a=rand()*TAU,r=(1-i/31)*28;
     oval(Math.cos(a)*r,Math.sin(a)*r*.64-i*.5,7,5,i<13?'#ec9c2a':'#ffd766','#a46327',1.6)
   }
   star(-8,-16,6,'#fff8c0');end()
 }
}
function keyArt(x,y,k=1){
 at(x,y,k,.74);
 box(-3,-8,6,24,1,sealGold,char,2);box(0,8,9,6,1,sealGold,char,2);
 dot(0,-8,8,sealGold,char,2);dot(0,-8,3,iron);end()
}
function shaftSteps(t,down){
 at(t.x,t.y,down?1:.58);
 if(down){
   dot(0,6,63,'#30223648');
   for(let i=0;i<12;i++){
     at(0,0,1,i*Math.PI/6);
     poly([-13,-53,-9,-64-i%3*3,11,-62,14,-49,0,-41],['#81736a','#938577','#736860'][i%3],char,2.4);
     end()
   }
 }
 box(-47,-48,94,96,7,'#483429',char,4);
 box(-37,-39,74,78,3,'#15141e',char,2);
 for(let i=0;i<5;i++){
   const j=down?i:4-i,y=-33+i*14,w=22+j*3;
   box(-w,y,2*w,10,2,['#3d302e','#5b4235','#805838','#a87242','#c38e56'][j],char,2);
   line([-w+4,y+2,w-5,y+2],'#ffe49e50',2)
 }
 for(const i of [-1,1]){
   box(i*42-7,-50,14,100,3,'#905632',char,3);
   line([i*42-3,-46,i*42-3,46],'#dd9652',2);
   for(const j of [-1,1]){
     box(i*42-10,j*40-9,20,18,3,'#615760',char,2.5);
     dot(i*42,j*40,3,'#ccbd99',char,1.5)
   }
   if(down){
     dot(i*44,-40,12,'#60351f',char,3);
     embers(i*44,-40,.75)
   }
 }
 at(0,Math.sin(T*4)*3,1,down?0:Math.PI);
 for(const y of [-10,4]){line([-13,y,0,y+9,13,y],char,8);line([-13,y,0,y+9,13,y],down?'#ffe490':'#acfdd6',4)}
 end();end()
}
function steps(t,down,green=false){
 at(t.x,t.y);
 box(-55,-43,110,86,10,'#392f36',char,3);
 box(-42,-39,84,76,6,'#18121e',char,3);
 for(let i=0;i<5;i++){
   const width=26+3*i;
   box(-width,-30+i*14,width*2,11,2,['#252130','#343342','#494654','#605663','#84787a'][i],char,1.7)
 }
 for(const i of [-1,1]){
   box(i*48-8,-43,16,90,3,'#65555a',char,3);
   for(const j of [-1,1])box(i*48-11,j*36-10,22,20,3,'#8e7471',char,2.5);
   if(green)ghostFlame(i*48,-48,.83);else embers(i*48,-41,.67)
 }
 at(0,Math.sin(T*4)*3,1,down?0:Math.PI);
 for(const y of [-9,4]){line([-13,y,0,y+9,13,y],char,8);line([-13,y,0,y+9,13,y],green?'#98ffd0':'#ffe490',4)}
 end();end()
}
function chest(t,opened){
 at(t.x,t.y,t.relic?1.32:1);
 const gold=t.relic?'#ffde67':'#e69b39';
 if(!opened){
   amberLight(0,-3,48+6*Math.sin(T*3),.52);
   for(let i=0;i<3;i++)star(Math.cos(i*13.4+T)*23,-16-(i*7+T*10)%24,3.8,'#ffec93')
 }
 oval(2,13,31,11,'#17101c77');
 box(-25,-14,50,32,4,'#873e29',char,3);
 box(-25,11,50,6,2,gold,char,1.8);
 for(const i of [-1,1])box(i*16-3,-13,7,26,1,gold,char,1.8);
 if(opened){
   box(-25,-26,50,15,4,'#582c29',char,3);box(-23,-10,46,15,2,'#221b27',char,2)
 }else{
   box(-26,-22,52,21,6,'#bd5e32',char,3);line([-22,-17,21,-17],'#f4a458',3);
   for(const i of [-1,1])box(i*16-3,-22,7,19,1,gold,char,1.8);
   box(-26,-7,52,7,1,gold,char,2);
   if(t.relic)emberSigil(0,-3,.92);
   else{box(-6,-9,12,14,2,'#ffda66',char,2);dot(0,-3,2.7,char)}
 }
 end()
}
function drawDeposit(t,state){
 const hp=state?.hp??t.hp,slot=t.slot,color=orePalette[slot][3];
 at(t.x,t.y,1,Math.atan2(-t.dx,t.dy));
 oval(0,6,31,15,'#201927','#17131d',2);
 if(hp){
   if(slot===6){
     const g=c.createRadialGradient(0,0,0,0,0,54);
     g.addColorStop(0,'#2bfde7a1');g.addColorStop(1,'#2bfde700');dot(0,0,54,g)
   }
   line([-28,8,-19,5,-8,10,9,2,25,6],orePalette[slot][2],3);
   const pieces=[[0,-5,1.14,.12],[-17,0,.84,-.63],[16,1,.92,.6],[-5,7,.71,-.25],[-9,-10,1.07,-.35],[10,-9,1.1,.37]];
   for(let j=hp-1;j>=0;j--){
     at(...pieces[j]);oreShard(slot);end()
   }
   const pulse=Math.sin(T*3+(t.cave||t.id));
   if(pulse>.2)star(5,-16,6*pulse,color)
 }else{
   line([-19,4,-8,-2,0,6,14,-4,23,4],'#514951',3)
 }
 end();
 if(hp&&hp<t.hp)gauge(t.x+t.dx*14,t.y+(t.dy<0?-32:27),45,hp/t.hp,color)
}
function drawRuins(s,me,visible){
 const below=Ruins.below(me);
 if(below){
   // Rasterise each floor tile at the canvas' current device scale. The
   // mobile camera and the full-size view share the same world coordinates.
   const side=512,scale=Z*D,unit=side/scale;
   if(!castleCellar||castleCellar.scale!==scale){
     castleCellar=new Map();castleCellar.scale=scale
   }
   const left=Math.round((me.x-Ruins.origin)*scale-canvas.width/2);
   const top=Math.round(me.y*scale-canvas.height/2);
   c.save();c.resetTransform();
   for(let j=Math.floor(top/side);j*side<top+canvas.height;j++)
     for(let i=Math.floor(left/side);i*side<left+canvas.width;i++){
       const id=i+1024*j;
       let tile=castleCellar.get(id);
       if(!tile)tile=offscreen(side,side,()=>{
         const step=unit/Ruins.cell;
         c.fillStyle='#17131e';c.fillRect(0,0,side,side);
         at(-i*side,-j*side,scale);
         basementFloor(Math.floor(i*step)-1,Math.floor(j*step)-1,Math.ceil((i+1)*step)+1,Math.ceil((j+1)*step)+1);end()
       });
       castleCellar.delete(id);castleCellar.set(id,tile);
       c.drawImage(tile,i*side-left,j*side-top)
     }
   c.restore();
   const limit=(Math.ceil(canvas.width/side)+2)*(Math.ceil(canvas.height/side)+2);
   while(castleCellar.size>limit){
     const key=castleCellar.keys().next().value;
     castleCellar.get(key).width=0;castleCellar.delete(key)
   }
   for(const t of Ruins.mineLights)if(visible(t)){
     at(t.x-24,t.y-21);box(-7,-3,14,12,2,'#8e5a36',ink,2);embers(0,-6,.62);end()
   }
   for(const [i,j] of [[-28,-5],[-27,5],[-24,0],[-22,3],[-20,-4],[-18,0],[-17,5],[-14,-6],[-14,1]]){
     const t=Ruins.underground(i,j);if(!Ruins.floor(i,j)||!visible(t))continue;
     at(t.x,t.y-25);box(-7,-3,14,12,2,'#8e5a36',ink,2);embers(0,-6,.62);end()
   }
   for(const t of Ruins.ores)if(visible(t))drawDeposit(t,s.mined[t.id]);
   for(const r of s.rubble)if(visible(r)){
     at(r.x,r.y);
     if(r.hp){
       for(const [x,y,k] of [[-18,-18,.61],[17,-17,.57],[-20,18,.54],[17,19,.62],[0,0,.79]]){
         at(x,y,k);rock();end()
       }
       for(let i=0;i<5-r.hp;i++){
         at(0,0,1,1.7*i);line([0,0,9,-7,14,-4,29,-11],'#221924',3);end()
       }
       gauge(0,41,62,r.hp/r.max,'#ffc450');
       label('Rozbij siekierą',0,-53,14,'#ffdc89','center',4)
     }else for(let i=0;i<7;i++){at(i*11-33,i%2?26:-26,.15);rock();end()}
     end()
   }
   if(visible(Ruins.catacombs)){
     steps(Ruins.catacombs,false,true);
     if(dist(me,Ruins.catacombs)>74)label('Cmentarz',Ruins.catacombs.x,Ruins.catacombs.y+64,15,'#99ffd3','center',4)
   }
   // Dust catches torchlight over the open floor.
   for(let i=0;i<64;i++){
     const x=Ruins.origin+Math.sin(31*i)*710+Math.sin(T+i)*12;
     const y=(i*127+T*12)%892-446;
     if(!Ruins.floor(Math.round((x-Ruins.origin)/72),Math.round(y/72)))continue;
     dot(x,y,1.1+.63*Math.sin(i+T*2),'#ffdf9a6b')
   }
   if(visible(Ruins.door)){
     amberLight(Ruins.origin+592,0,243,.33);
     for(let i=0;i<14;i++){
       const h=(T*.35+i*.62)%1;
       star(Ruins.origin+590+Math.sin(i*42)*133,133-h*260,4*Math.sin(h*Math.PI),'#ffe08e')
     }
   }
   for(const [i,j] of [[-9,-10],[-5,-10],[2,-10],[8,-10],[-9,-5],[-10,-2],[-7,2],[-7,-6],[0,-6],[-4,-3],[3,-6],[2,1],[-10,4],[-4,3],[4,6],[5,-1],[5,1],[8,-3],[8,3]]){
     const t=Ruins.underground(i,j);
     if(!visible(t))continue;
     at(t.x,t.y-19);box(-9,-5,18,15,4,'#895245',char,2.8);embers(0,-4,.79);end()
   }
   const lights=[[Ruins.cx-2,Ruins.cy],[Ruins.cx+2,Ruins.cy],[-33,1]];
   for(let j=4;j<Math.abs(Ruins.cy)-2;j+=5)lights.push([Ruins.cx-1,Math.sign(Ruins.cy)*j]);
   for(const [i,j] of lights){
     const t=Ruins.underground(i,j);
     if(visible(t)){at(t.x,t.y);urn(0,0);ghostFlame(0,-30,.87);end()}
   }
   const door=Ruins.door;
   if(visible(door)){
     at(door.x,door.y);
     if(s.keys<2){
       box(-31,-39,62,78,3,'#452633',char,4);
       for(let i=-2;i<=2;i++)box(i*12-5,-38,10,76,2,'#8e4933',char,2);
       for(let i of [-1,1])box(-33,i*25-5,66,10,1,'#756779',char,2.5);
       dot(0,0,21,sealGold,char,3);dot(0,-4,7,char);poly([-3,0,-6,12,6,12,3,0],char);
       label(s.keys+' / 2',0,-57,16,'#ffe384')
     }else{
       const age=s.time-(s.openedAt??-10);
       amberLight(0,0,70,.34);
       for(const side of [-1,1]){
         box(-34,side*43-5,68,10,2,'#9b7955',char,3);
         for(let j=-2;j<=2;j++)dot(j*13,side*43,2.4,'#ffde82')
       }
       if(age<1){
         c.globalAlpha=1-age;
         for(let i=0;i<18;i++)star(Math.cos(i*2.39)*(29+age*95),Math.sin(i*2.39)*(29+age*95),6,'#ffe267')
       }
     }
     end()
   }
 }else{
   if(Math.abs(me.x-Ruins.fort.x)>W/2/Z+490||Math.abs(me.y-Ruins.fort.y)>H/2/Z+438)return;
   if(!fortFloor)fortFloor=offscreen(1290,1152,()=>{at(645,576,1.32);ruinsFloor();end()});
   at(Ruins.fort.x,Ruins.fort.y);
   c.drawImage(fortFloor,-645/1.32,-576/1.32,1290/1.32,1152/1.32);
   for(const [x,y,k] of sparks)embers(x,y,k);
   for(let i=0;i<58;i++){
     const y=340-(i*57+T*24)%680,x=Math.sin(i*37)*360+Math.sin(T+i)*13;
     dot(x,y,1.1+Math.sin(T*3+i)*.7,i%3?'#ffb56a91':'#2f2235aa')
   }
   end()
 }
 const stair=below?Ruins.exit:Ruins.entrance;
 if(visible(stair)){
   steps(stair,!below);
   if(dist(stair,me)>74)label(below?'Twierdza':'Wejście do lochu',stair.x,stair.y+64,15,'#ffe7a0','center',4)
 }
 Ruins.treasure.forEach((t,i)=>{if(visible(t))chest(t,me.loot.includes(i))})
}
function guardArc(heavy,fill,edge,width,shape){
 if(heavy)dot(0,0,shape.reach,fill,edge,width);
 else{
   c.beginPath();c.moveTo(0,0);c.arc(0,0,shape.reach,-shape.arc,shape.arc);c.closePath();paint(fill,edge,width)
 }
}
function sentry(m){
 const heavy=m.guard==='warden'||m.guard==='chief',archer=m.guard==='bow'||m.undead==='skeleton',k=heavy?1.27:1;
 at(m.x,m.y);
 oval(1,10,31*k,23*k,'#120f1c66');
 at(0,0,1,m.angle);
 if(m.windup>0){
   const f=1-m.windup/(m.followUp?.64:heavy?.85:m.volley?.96:archer?.68:.49);
   if(archer){
     for(const offset of m.volley?[-.23,0,.23]:[0]){
       const a=m.angle+offset;
       let d=30;
       while(d<440&&!Ruins.blocked({x:m.x+d*Math.cos(a),y:m.y+d*Math.sin(a)},4,s))d+=8;
       at(0,0,1,offset);
       line([0,0,d,0],'#ff432866',9);
       c.setLineDash([9,7]);line([0,0,d,0],'#ffba60',3);end()
     }
   }else{
     const shape=Combat.guardStrike(m);
     guardArc(heavy,'#ff401d49','#ff7345',2,shape);
     at(0,0,.35+f*.65);guardArc(heavy,'#ff6a222d','#ffcb75',3,shape);end()
   }
 }
 if(m.undead==='skeleton'){
   skeletonArcher(m);end();
   gauge(0,37,44,m.hp/m.max,'#ffc397');end();return
 }
 c.scale(k,k);
 const gold=heavy?'#f0aa47':'#908793',cape=archer?'#785143':'#a33031';
 poly([-10,-19,-34,-21,-28,-8,-38,3,-30,6,-34,22,-9,17],cape,char,3);
 line([-26,-13,-10,-6,-26,13],heavy?'#ff8b3c':'#d96540',2);
 dot(0,0,22,iron,char,3);
 for(const side of [-1,1]){
   at(0,side*19);
   if(heavy)poly([-8,0,-12,side*16,9,0],gold,char,2);
   box(-10,-8,24,16,6,'#64576a',char,3);box(-7,-6,6,12,2,gold);
   dot(16,0,8,'#766774',char,3);end()
 }
 if(archer){at(32,0,.97);bow();end()}
 else{
   at(15,20,1,m.windup?-1.03:0);
   line([-9,0,30,0],char,10);line([-8,0,30,0],'#c17e48',5);
   if(heavy){
     box(20,-16,16,32,3,'#635469',char,3);
     for(const i of [-1,1])box(17,i*13-4,22,8,2,gold,char,2);
     emberSigil(28,0,.53)
   }else{
     poly([9,-6,37,-5,45,0,37,5,9,6],'#ccd3dd',char,3);
     line([9,-9,9,9],'#ffb44d',4)
   }
   end();
   at(20,-17,1,-.28);poly([-6,-16,7,-15,14,0,7,15,-6,16],'#81303a',char,3);
   line([3,-12,9,0,3,12],gold,3);end()
 }
 if(archer)poly([-30,0,-12,-15,5,0,-12,15],cape,char,3);
 dot(0,0,17,m.hit>0?'#ffe9d0':archer?cape:'#665e70',char,3);
 line([-12,-5,-9,-10,0,-13],'#baabb0',2.5);
 poly([4,-14,14,-10,18,0,14,10,4,14,8,0],'#171320',char,2);
 for(const i of [-1,1])line([9,i*9,12,i*4],'#ff8033',3);
 if(!archer)line([-16,0,9,0,16,0],gold,4);
 if(heavy)for(const i of [-1,1])poly([-13,i*9,-20,i*22,-4,i*13],sealGold,char,2);
 end();
 if(m.band!==undefined){
   if(heavy)label(m.followUp?'Drugi cios!':'Herszt',0,-57,15,m.followUp?'#ff8b67':'#ffb55e','center',4);
   else if(m.volley)label('Salwa!',0,-43,14,'#ffb55e','center',4);
   at(0,0,k,m.angle);
   line([-9,-15,-6,0,-9,15],'#e34235',6);
   poly([-10,-8,-25,-14,-21,-5,-25,0,-8,-2],'#ff5b37',ink,2);
   if(heavy)line([-10,-6,-5,0,-10,6],'#ffdf67',3);end()
 }else if(heavy)keyArt(0,-50+Math.sin(T*3)*3,.88);
 if(heavy||m.anger>0||m.hp<m.max||m.windup>0)gauge(0,35*k,51*k,m.hp/m.max,heavy?'#ffad38':'#ff6953');
 end()
}
