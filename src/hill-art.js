'use strict';
// Dark foot, split face, lit ledge, stone shadows, sunlit cap, turf, flecks, accent.
const cliffColors={
 forest:['#39373b','#5b5960','#77777a','#8e8d86','#b8b7a9','#ddd7bd','#96aa63','#c8d685','#506642'],
 snow:['#29394d','#445973','#68849b','#8ea8bb','#c1d9e7','#f2fdff','#dcecf4','#fff','#6c9eac'],
 desert:['#5c382c','#935139','#bc6840','#cc8750','#e3ab6b','#ffda94','#edc077','#ffe09b','#b87d43'],
 marsh:['#293935','#3f514f','#586861','#71857b','#94a598','#c5c998','#7c9a58','#afbb71','#445e40']
};
function cliffOutline(t){
 c.beginPath();
 for(const a of t.vertices)c.lineTo(a.x,a.y);
 c.closePath()
}
function hillMap(){
 for(const t of Ruins.relief.tiers){
   const pal=cliffColors[t.biome];
   cliffOutline(t);paint(t.level===2?pal[4]:pal[3],pal[0],26);
   if(t.mouth){
     at(t.mouth.x,t.mouth.y);poly([-78,30,-67,-28,-29,-70,24,-70,67,-30,78,30],'#201c2b','#ffca72',18);end()
   }
   for(const a of t.stairs){
     at(a.x,a.y,1,Math.atan2(-a.nx,a.ny));
     box(-54,-56,108,116,6,'#edc782',pal[0],12);
     line([-33,16,0,-22,33,16],pal[0],16);
     end()
   }
 }
}
function hillTile(x,y,unit){
 for(const t of Ruins.relief.tiers){
   if(t.x+t.w+130<x||t.x-t.w-130>x+unit||t.y+t.d+135<y||t.y-t.d-135>y+unit)continue;
   const rand=rng(t.seed^0xb8397a),pal=cliffColors[t.biome];
   const [outline,dark,face,mid,light,hi,grass,fleck,moss]=pal;
   const snow=t.biome==='snow',sand=t.biome==='desert';
   c.save();c.lineJoin='round';c.lineCap='round';
   // Project the shadow and vertical face below the terrace. Rim stones
   // use the collision edges, leaving matching gaps at every stair.
   at(7,34);cliffOutline(t);paint('#211c243b','#211c243b',30);end();
   at(0,22);cliffOutline(t);paint(dark,outline,20);end();
   for(const edge of t.segments){
     const {a,dx,dy,len}=edge;
     const count=Math.ceil(Math.sqrt(len)/42);
     for(let i=0;i<count;i++){
       const x=a.x+dx*i/count,y=a.y+dy*i/count,u=dx/count,v=dy/count;
       at(x,y);
       const b=24+rand()*7;
       poly([0,-14,u,v-14,u+2,v+23,u*.53+1,v*.53+b,0,24],rand()<.52?face:dark,outline,2.4);
       poly([0,-6,u*.66,v*.66+5,u*.53,v*.53+b-2,3,20],rand()<.5?dark:face);
       line([u*.72,v*.72+4,u*.61,v*.61+12,u*.76,v*.76+19],outline,1.6);
       end()
     }
   }
   at(0,-12);
   cliffOutline(t);paint(t.level===1?grass:light,outline,6);c.clip();
   // Broad patches of exposed stone, then sparse chips, seams and ground cover.
   const stone=t.level===1?light:mid;
   for(let j=0;j<Math.ceil(t.w*t.d/8400);j++){
     const px=t.x+(rand()-.5)*t.w*2,py=t.y+(rand()-.5)*t.d*2;
     at(px,py,.55+rand()*.84,rand()*3);
     c.globalAlpha=t.level===1?.4:.18;
     poly([-101,-50,-46,-86,51,-72,110,-12,104,37,42,76,-62,86,-123,32],rand()<.75?stone:fleck);
     end()
   }
   for(let i=0;i<t.w*t.d/555;i++){
     const px=t.x+(rand()-.5)*t.w*2.15,py=t.y+(rand()-.5)*t.d*2.15;
     at(px,py,.46+rand()*.79,rand()*.9-.45);
     c.globalAlpha=.5;
     if(i%13===0){
       line([-14,1,-6,-3,1,-1,7,-4,15,-3],dark,1.6);
       line([1,-1,4,4,10,5],dark,1.2)
     }else if(i%9===0&&!sand&&!snow&&t.level===1){
       poly([-9,3,-13,-5,-4,-1,-1,-13,2,-2,10,-8,6,3],moss);
       line([-2,-6,0,1,6,-5],fleck,2)
     }else{
       const r=rand()*4+1;
       oval(0,1,r*1.6,r*.78,i%2?dark:hi);
       if(i%2)oval(0,0,r*1.24,r*.54,light)
     }
     end()
   }
   end();
   for(const {a,dx,dy,len} of t.segments){
     const length=Math.sqrt(len),count=Math.ceil(length/41),w=length/count;
     at(a.x,a.y-8,1,Math.atan2(dy,dx));
     line([0,0,length,0],outline,31);
     for(let i=0;i<count;i++){
       const u=i*w,q=11+rand()*7,k=12+rand()*7;
       at(u,0);
       poly([-4,-6,4,-q,w*.58,-q-2,w+4,-6,w+3,8,w*.67,k,4,k-3,-5,4],face,outline,2.6);
       poly([-3,-6,5,-q+1,w*.58,-q,w+2,-6,w*.71,3,w*.31,6,-2,1],rand()<.6?light:mid);
       poly([4,-q+1,w*.58,-q-1,w+1,-6,w*.6,-q+4,3,-q+6,-3,-5],hi);
       poly([4,k-4,w*.66,k-1,w+2,8,w*.66,8,w*.51,11,1,6],dark);
       if(rand()<.45)line([w*.36,-q,w*.46,-5,w*.32,0,w*.45,4],dark,1.7);
       if(rand()<.37){
         poly([-4,k-3,1,k+7,11,k+10,15,k+4,8,k-4],mid,outline,1.8);
         line([0,k,6,k-1,12,k+4],light,2.5)
       }
       if(rand()<.45&&!sand){
         poly([1,-q+1,1,-q-5,10,-q-8,18,-q-4,24,-q-5,22,-q+1,16,-q+4,7,-q+3],snow?hi:moss);
         line([6,-q-3,13,-q-4,18,-q+1],snow?grass:fleck,3)
       }
       end()
     }
     end()
   }
   for(const a of t.stairs){
     const w=a.width-12;
     at(a.x,a.y,1,Math.atan2(-a.nx,a.ny));
     poly([-w-12,-62,w+12,-62,w+20,69,w+12,80,-w-10,80,-w-18,68],dark,outline,3);
     for(let i=0;i<8;i++){
       const v=-64+i*17,u=w-7+i*1.5;
       box(-u,v,u*2,19,3,face,outline,2);
       box(-u,v,2*u,12,2,i%3?light:mid,outline,1.5);
       line([3-u,v+2,u-4,v+2],hi,2);
       const k=(rand()-.5)*u;
       line([k,v,k+3,v+5,k-1,v+11,k,v+16],dark,1.6)
     }
     for(const sign of [-1,1]){
       for(let j=0;j<4;j++){
         const v=-66+j*36,u=sign*(w+4+j*3);
         box(u-9,v,18,37,4,mid,outline,3);
         line([u-4,v+27,u-4,v+5,u+6,v+5],light,3)
       }
       for(const v of [-62,74]){
         const u=sign*(w+(v>0?13:4));
         box(u-13,v-13,26,26,5,face,outline,3);
         box(u-10,v-11,20,19,4,light,outline,2);
         poly([u-6,v-2,u,v-9,u+6,v-2,u,v+5],'#ffd268','#614429',2)
       }
     }
     for(const v of [10,27]){
       line([-16,v,0,v-10,16,v],outline,8);
       line([-16,v,0,v-10,16,v],'#ffda82',4)
     }
     end()
   }
   if(t.mouth)hillArch(t);
   c.restore()
 }
}
let archGradient;
function hillArch(t){
 const [edge,dark,face,mid,light,hi,grass]=cliffColors[t.biome];
 at(t.mouth.x,t.mouth.y);
 oval(0,30,123,33,'#21192655');
 poly([-104,27,-99,-30,-70,-80,-19,-96,37,-95,87,-66,109,24],dark,edge,5);
 poly([-72,33,-70,-26,-46,-60,2,-74,53,-56,73,-15,74,35],'#171723','#26212a',5);
 // Fade the path along its length AND across the banks, so no hard wedge sits on the grass.
 if(!archGradient)archGradient=offscreen(460,380,()=>{
   at(230,150,2);
   const g=c.createLinearGradient(0,-64,0,113);
   for(const [stop,color] of [[0,'#070917'],[.27,'#131324'],[.45,'#332831'],[.57,'#634337'],[.73,'#b88c57de'],[1,'#e1bd7500']])g.addColorStop(stop,color);
   poly([-72,-9,-46,-57,0,-74,50,-54,73,-10,100,44,114,114,-114,114,-100,44],g);
   const shade=c.createRadialGradient(0,-31,5,0,-21,94);
   shade.addColorStop(0,'#050410ea');shade.addColorStop(.52,'#110e219e');shade.addColorStop(1,'#180d2300');
   c.save();c.clip();dot(0,-21,94,shade);c.restore();
   const mask=c.createLinearGradient(-99,0,99,0);
   for(const [stop,alpha] of [[0,0],[.09,.25],[.24,1],[.76,1],[.91,.25],[1,0]])mask.addColorStop(stop,'rgba(0,0,0,'+alpha+')');
   c.globalCompositeOperation='destination-in';c.fillStyle=mask;c.fillRect(-115,-75,230,190);
   end()
 });
 c.drawImage(archGradient,-115,-75,230,190);
 for(let i=0;i<11;i++){
   const a=(i/10)*Math.PI;
   at(92*Math.cos(a),8-Math.sin(a)*87,1,-a);
   const v=i%3?21:28;
   poly([-24,-12,-12,-23,v-4,-20,v,5,14,22,-18,17,-24,6],i%2?mid:face,edge,3);
   poly([-17,-11,-10,-20,v-5,-17,v-2,4,8,11,-11,2],i%3?light:mid);
   line([-14,-14,-9,-18,v-9,-16],hi,2.4);
   end()
 }
 for(const i of [-1,1]){
   at(i*91,27);
   poly([-25,-12,-11,-22,14,-20,27,-4,19,17,-13,20,-28,8],face,edge,3);
   poly([-21,-12,-10,-19,12,-16,19,-7,4,0,-13,-2],light);
   end();
   at(i*66,19);line([0,5,0,-22],edge,9);line([0,4,0,-22],'#ad7546',4);
   amberLight(0,-19,45,.75);
   poly([-8,-14,-9,-25,0,-37,9,-25,8,-14],'#ff9022','#733e26',2);
   poly([-5,-17,0,-29,5,-17],'#fff4a8');
   end()
 }
 for(let i=0;i<6;i++)oval((i%2?1:-1)*(28+i*5),43+i*4,5+i%3,3,i%2?mid:light,edge,1);
 end()
}
function insideHill(cave){
 const {tier:t,points,ores,x,y}=cave,rand=rng(t.seed^713);
 c.save();c.lineJoin='round';c.lineCap='round';
 const rock=c.createRadialGradient(t.x,t.y,65,t.x,t.y,t.w*1.17);
 rock.addColorStop(0,'#463645');rock.addColorStop(.66,'#241f30');rock.addColorStop(1,'#15141e');
 cliffOutline(t);paint(rock,'#302939',34);
 const floor=points.flatMap(p=>[p.x,p.y]);
 const g=c.createRadialGradient(t.x,t.y,40,t.x,t.y,t.d*1.1);
 g.addColorStop(0,'#76615a');g.addColorStop(.68,'#534747');g.addColorStop(1,'#867260');
 poly(floor,g);
 c.save();c.clip();
 for(let i=0;i<t.w*t.d/300;i++){
   const u=x+(rand()-.5)*t.w*1.46,v=y+60-rand()*t.d*1.86,k=rand();
   if(i%11===0){
     at(u,v,.7+rand(),rand()*4);
     line([-16,-6,-5,-3,-1,4,6,5,11,10],'#322a354f',2);line([-5,-3,-2,-9,4,-12],'#322a354f',1.8);
     end()
   }else{
     oval(u,v,1+k*7,1+k*4,i%2?'#211e2c35':'#c3ab8d32');
     if(i%2)oval(u,v-1,1+k*5,1+k*2,'#ac978840')
   }
 }
 const dusk=c.createLinearGradient(x,y-245,x,y+100);
 dusk.addColorStop(0,'#1b142000');dusk.addColorStop(.44,'#1e1828a9');
 dusk.addColorStop(.76,'#92613b7a');dusk.addColorStop(1,'#fbde97ac');
 c.fillStyle=dusk;c.fillRect(x-360,y-245,720,345);
 const glow=c.createRadialGradient(x,y+62,6,x,y+54,193);
 glow.addColorStop(0,'#fff6cabf');glow.addColorStop(.34,'#fdd47c80');glow.addColorStop(1,'#ffc98000');
 dot(x,y+54,193,glow);
 for(let i=0;i<36;i++){
   const v=rand()*144;
   dot(x+(rand()-.5)*122,y+54-v,rand()*1.7+.35,'#ffd9899c')
 }
 c.restore();
 line(floor,'#1a1822',35);
 for(const {a,dx,dy,len} of cave.walls){
   const length=Math.sqrt(len),count=Math.ceil(length/34),w=length/count;
   at(a.x,a.y,1,Math.atan2(dy,dx));
   for(let j=0;j<count;j++){
     at(j*w,0);
     const k=16+rand()*12;
     poly([-4,-9,4,-k,w*.67,-k-2,w+2,-9,w+1,7,w*.6,14,4,11,-5,2],rand()<.5?'#514859':'#655765','#211d29',2.5);
     poly([1,0,w*.5,4,w,0,w-2,7,w*.54,11,5,9],'#85717a');
     if(rand()<.4)poly([5,-k,w*.65,-k-15,w-3,-k+4,w*.53,-k+8],'#403b4d','#26222d',2);
     end()
   }
   end()
 }
 for(const i of [-1,1]){
   amberLight(x+i*76,y-57,96,.86);
   dot(x+i*76,y-57,11,'#ffab3d','#402635',3);
   dot(x+i*76,y-60,6,'#ffeaa0')
 }
 for(const ore of ores){
   const color=ore.slot===6?'#33eced44':ore.slot===5?'#f9804544':'#ffd85d32';
   const g=c.createRadialGradient(ore.x,ore.y,0,ore.x,ore.y,93);
   g.addColorStop(0,color);g.addColorStop(1,'#271d2d00');dot(ore.x,ore.y,93,g)
 }
 c.restore()
}
// Keep the surface tile cache intact. One local overlay fades in as the player
// crosses the arch, with the player and loot always drawn on top.
let hillOverlay;
function revealCave(cave,player){
 const t=cave.tier,scale=Math.min(Z*D,1.5);
 const w=t.w+96,h=t.d+106;
 if(hillOverlay?.cave!==cave||hillOverlay.scale!==scale){
   if(hillOverlay)hillOverlay.image.width=0;
   const image=offscreen(Math.ceil(w*2*scale),Math.ceil(h*2*scale),()=>{
     at((w-t.x)*scale,(h-t.y)*scale,scale);insideHill(cave);end()
   });
   hillOverlay={image,scale,cave}
 }
 const k=clamp((cave.y+55-player.y)/108,0,1),fade=k*k*(3-2*k);
 c.save();c.globalAlpha=fade;
 c.drawImage(hillOverlay.image,t.x-w,t.y-h,hillOverlay.image.width/scale,hillOverlay.image.height/scale);
 c.restore();
 return fade
}
