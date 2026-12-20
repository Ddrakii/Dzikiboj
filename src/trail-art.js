'use strict';
function saddlery(bags){
 if(!bags){
   box(-20,-16,40,32,8,'#863e25',ink,3);
   for(const i of [-1,1]){
     box(-23,i*16-4,46,8,4,'#e39747',ink,2.4);
     box(i*18-4,-9,8,18,3,'#ffc460',ink,2)
   }
   box(-12,-9,24,18,5,'#b55f32',ink,2);line([-7,-5,6,-5],'#fca75c',2)
 }else{
   box(-19,-18,38,36,7,'#87432c',ink,3);
   box(-19,-18,38,20,6,'#c27b3d',ink,2);
   for(const d of [-1,1]){
     box(10*d-3,-17,6,29,2,'#633726',ink,1.8);
     box(10*d-5,-3,10,8,2,'#ffd472',ink,2)
   }
   line([-14,-14,13,-14],'#f9b561',2)
 }
}
function travelGear(p,walk){
 if(Forest.equipped(p,28))for(const d of [-1,1]){
   at(7+walk*12*d,d*20,.95,d*.25);
   box(-12,-7,26,15,6,'#a3582c',ink,2.6);
   box(-6,-7,7,15,1,'#ffb945',ink,1.7);line([7,-4,10,-2,10,3],'#ed8c46',2);end()
 }
 if(Forest.equipped(p,14)){
   oval(-6,0,19,30,'#677c90',ink,3);
   for(const d of [-1,1])line([-13,d*18,-5,d*21,8,d*16],'#bed9e4',3)
 }
 if(p.packVisible!==false){
   at(-27,0,.79,-Math.PI/2);saddlery(true);
   box(-23,-19,46,10,5,'#5d9995',ink,2.6);
   for(const d of [-1,1])line([d*13,-18,d*13,-10],'#ffce87',4);end()
 }
 if(!p.block&&Forest.equipped(p,13)){at(15,-31,.73,.32);shield();end()}
}
function horseShape(h,saddled=false,bags=false,pace=0){
 const [coat,mane,light]=[['#bb6835','#492a26','#ec9754'],['#ebd7ad','#9f6842','#fff3d4'],['#556078','#211f34','#8794a2'],['#884739','#332235','#cf7b53']][h.coat]||['#bb6835','#492a26','#ec9754'];
 const gait=Math.sin(pace);
 oval(0,7,62,29,'#1f231d4b');
 for(const d of [-1,1])for(const x of [-32,30]){
   at(x+gait*d*Math.sign(x)*13,d*21,1,d*.08);
   box(-12,-7,25,14,6,coat,ink,3);box(5,-7,10,14,5,mane,ink,2);end()
 }
 at(-40,0,1,.12*Math.sin(T*3)+.18*gait);
 poly([0,-6,-22,-9,-38,0,-28,1,-35,7,-13,10,2,6],mane,ink,3);
 line([-4,0,-18,-3,-28,0],light,2);end();
 oval(-6,0,47,24,coat,ink,3.5);
 oval(-29,0,20,20,coat);
 line([-39,-11,-31,-16,-20,-16],light,4);
 if(saddled){at(-3,0,1.16);saddlery(false);end()}
 if(bags)for(const d of [-1,1]){at(-27,d*21,.65,d*.1);saddlery(true);end()}
 at(31,0,1,.05*Math.sin(T*2)+gait*.06);
 oval(4,0,27,17,coat,ink,3);
 poly([-15,-2,-10,-10,0,-7,13,-12,24,-6,16,6,-5,10,-12,5],mane,ink,2);
 for(const d of [-1,1])poly([16,d*6,7,d*18,23,d*13,26,d*6],light,ink,2.4);
 oval(29,0,20,13,coat,ink,3);
 for(const d of [-1,1])dot(28,d*9,2.7,ink);
 poly([14,0,23,-4,39,0,22,4],'#ffefd0');
 oval(44,0,9,11,mane,ink,2);
 for(const d of [-1,1])dot(47,d*5,1.8,'#e5aca2');
 if(saddled)line([36,-10,38,0,36,10],'#e8b955',3);
 end()
}
function stableArt(){
 box(-54,-47,108,94,8,'#75462c',ink,4);
 for(let i=-3;i<=3;i++)box(i*14-6,-37,12,76,2,'#bc7f46',brown,2);
 for(const x of [-48,48])for(const y of [-40,40])dot(x,y,8,'#e2a35a',ink,3);
 box(-43,-47,86,38,6,'#e0a544',brown,3);
 for(let x=-38;x<=38;x+=8)line([x,-44,x+3,-11],'#ffe080',3);
 for(const x of [-24,24])line([x,-46,x,-9],brown,4);
 for(const w of [12,7]){
   c.beginPath();c.arc(0,13,16,-.6,Math.PI+.6);
   c.strokeStyle=w===12?ink:'#d9e8e9';c.lineWidth=w;c.stroke()
 }
}
function banner(x,y,dye,alert){
 at(x,y,1);
 oval(2,10,20,10,'#38241e55');
 line([0,13,0,-53],ink,8);line([0,13,0,-53],'#e1ac59',4);
 const k=Math.sin(T*3+x)*4;
 poly([0,-48,20,-45+k,45,-49,36,-32,45,-19,22,-16+k,0,-21],dye,ink,2.4);
 poly([12,-32+k,21,-40+k,29,-32+k,21,-25+k],'#ffdc99',ink,1.9);
 dot(0,-53,5,'#ffce79',ink,2);
 if(alert){
   amberLight(0,-55,55,.8);
   label('!',0,-65+Math.sin(T*8)*3,21,'#ffdf72','center',4)
 }
 end()
}
function campArt(t,p){
 const cleared=!s.mobs.some(m=>m.band===t.id);
 at(t.x,t.y);
 const rand=rng(t.id+573);
 const dye=cleared?'#388765':['#aa3837','#8d4666','#33626a','#77478b','#b55126'][t.id%5];
 const edge=[];
 for(let i=0;i<64;i++){
   const a=TAU*i/64,x=Math.cos(a),y=Math.sin(a);
   const radius=216/Math.pow(x**6+y**6,1/6)+rand()*13;
   edge.push(x*radius,y*radius)
 }
 poly(edge,'#ab8657','#74593c',4);
 for(let j=0;j<122;j++){
   const x=rand()*396-198,y=rand()*396-198;
   oval(x,y,rand()*13+2,rand()*5+1,j%4?'#53392421':'#f6d59335',null,1,rand()*3)
 }
 for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
   at(0,0,1,a);
   for(let i=0;i<9;i++){
     const x=42+i*19,y=Math.sin(i*.68)*9+(i%2?7:-7);
     oval(x,y,7,3.8,'#51321a49',null,1,i%2?.28:-.28)
   }
   end()
 }
 at(0,0,1,.08);
 box(-47,-38,94,76,3,dye,brown,3);box(-39,-30,78,60,2,null,'#edae68',3);
 for(const d of [-1,1])for(let i=-3;i<=3;i++)line([48*d,i*10,54*d,i*10+1],'#efc581',3);end();
 end();
 for(const b of Ruins.near(t)){
   at(b.x,b.y);
   if(b.kind==='tent'){
     box(-46,-40,92,80,7,'#783827',ink,3);
     poly([-45,-39,45,-39,32,6,-32,6],dye,ink,2);
     poly([-45,39,45,39,32,0,-32,0],'#ed9760',ink,2);
     poly([-19,38,0,8,19,38],'#392633',ink,2);
     for(const d of [-1,1]){
       line([d*25,-36,d*23,-6,d*31,34],'#603b36',4);
       line([d*24,-35,d*22,-7,d*30,33],'#f4b478',2)
     }
     line([-44,0,44,0],ink,7);line([-44,-1,44,-1],'#f8c46d',3);
     for(const i of [-1,1])dot(i*44,0,5,'#cd9752',ink,2)
   }else{
     if(b.h>b.w)c.rotate(Math.PI/2);
     const w=Math.max(b.h,b.w);
     box(-w,-12,w*2,24,5,brown,ink,3);
     for(let i=-w+10;i<w;i+=21){
       dot(i,0,12,'#935632',ink,2.7);dot(i,-2,8,'#e4b974',brown,1.7);dot(i+1,-2,3,'#b77746')
     }
   }
   end()
 }
 at(t.x-86,t.y+15,.84);fire();end();
 at(t.x+114,t.y+22,1,.16);
 for(const [x,y,a] of [[-12,-9,0],[16,8,.35],[-14,20,-.26]]){
   at(x,y,1,a);box(-13,-12,26,24,3,'#b37642',brown,3);
   line([-9,-9,9,9],'#ffd087',3);line([-9,9,9,-9],'#dd9954',3);end()
 }
 end();
 banner(t.x-53,t.y+185,dye,!cleared&&t.alertUntil>s.time);
 chest(t,p.raids?.includes(t.id));
 if(dist(t,p)>320)label(cleared?'Obóz zdobyty':'Obóz bandytów',t.x,t.y-236,18,cleared?'#bef5a0':'#ffb18a','center',4)
}
function surfaceTravels(me,visible){
 for(const t of s.outposts)if(dist(t,me)<Math.hypot(W,H)/Z/2+360)campArt(t,me);
 for(const h of s.horses)if(visible(h)){
   at(h.x,h.y,.83,h.angle);horseShape(h);end();
   if(dist(h,me)<220)label('Dziki koń',h.x,h.y-43,14,'#ffeda1')
 }
 for(const p of Object.values(s.players))if(p.horse&&!p.riding&&visible(p.horse)){
   const h=p.horse;
   at(h.x,h.y,.85,h.angle);horseShape(h,p.saddle,p.panniers,h.walk||0);end();
   if(dist(h,me)>60)label(p===me?'Twój koń':'Koń · '+p.name,h.x,h.y-43,13,'#c6f5ff')
 }
}
function mineArt(me,visible){
 const mine=Ruins.mine,third=Ruins.layer(me)===3,stairs=third?mine.entry:mine.gate;
 if(!third){
   if(visible(stairs)){steps(stairs,true);label('Kopalnia · III',stairs.x,stairs.y+66,16,'#ffe29c')}
   return
 }
 for(const path of mine.paths){
   for(let i=2;i<path.length;i+=4){
     const x=path[i],y=path[i+1];
     if(!visible({x,y}))continue;
     const dx=x-path[i-2],dy=y-path[i-1];
     at(x,y,1,Math.atan2(dy,dx));
     box(-5,-21,10,42,2,'#935633','#30222b',2);
     for(const d of [-1,1]){
       line([-44,d*12,2,d*12],'#26212b',6);
       line([-44,d*12,2,d*12],'#9c9491',3)
     }
     if(i%36===10)for(const d of [-1,1]){
       const h=d*59;
       box(-13,h-12,26,24,3,'#85502c','#251c24',3);
       box(-9,h-7,18,14,2,'#cf904c',brown,2);
       line([-21,h,21,h],'#674432',6);
       if(d===1){amberLight(0,h,74,.86);embers(0,h,.73)}
     }
     end()
   }
 }
 for(const t of mine.lava)if(visible(t)){
   at(t.x,t.y,t.r/70);amberLight(0,0,147,.95);
   dot(0,0,72,'#953324','#271b27',4);
   dot(0,0,66,'#ff7629','#ee4322',4);
   dot(0,0,54,'#ffae22');
   for(let j=0;j<15;j++){
     const a=j*TAU/15;
     at(Math.cos(a)*70,Math.sin(a)*70,1,a);
     const k=8+Math.sin(j*32)*4;
     poly([-k,-8,2,-14,8,-9,10,6,0,13,-k-3,4],'#4c3541','#2a1e2b',2);
     line([-k,-6,-k-2,3,-4,9],'#be4828',2);end()
   }
   for(let i=0;i<5;i++){
     const y=(i-2)*18;
     line([-35,y,-20,y+Math.sin(i+T)*8,2,y-2,27,y+4*Math.cos(i-T),38,y],'#ffda535e',5)
   }
   for(let i=0;i<13;i++){
     const x=Math.cos(i*13)*45,y=Math.sin(i*37)*39;
     dot(x,y,4+Math.sin(T*3+i)*3,'#fff291');
     dot(x,y-(T*18+i*47)%55,2,'#fff3ad')
   }
   end()
 }
 for(const [i,rail] of mine.carts.entries()){
   const w=s.wagons[i];
   for(const stop of [rail.track[0],rail.track.at(-1)]){
     if(!visible(stop))continue;
     const waiting=dist(w,stop)<64;
     at(stop.x,stop.y,1,stop.angle);
     for(const side of [-1,1]){
       box(-47,side*33-11,94,22,4,'#875435',ink,2.5);
       for(let j=-2;j<=2;j++)box(j*18-8,side*33-9,16,18,2,'#b67b45',brown,1.8);
       line([-43,side*24,43,side*24],'#ffd064',3)
     }
     box(-10,-51,20,19,4,'#504453',ink,3);
     line([0,-40,waiting?-8:8,-52],ink,5);
     dot(waiting?-8:8,-52,6,w.dir?'#fa6d46':'#7ef3c6',ink,2);
     end();
     if(!waiting&&dist(me,stop)<205&&me.cart==null)label(w.dir?'W drodze':'Dźwignia',stop.x,stop.y+65,13,'#fff0bf')
   }
   if(!visible(w))continue;
   at(w.x,w.y,w.rider?1.19:1,w.angle);
   oval(2,7,48,31,'#15141c66');
   for(const d of [-1,1])for(const x of [-24,24]){
     box(x-10,d*25-5,20,10,3,'#9b95a9',ink,3);
     if(w.dir)line([x,d*27,x-w.dir*(8+8*Math.sin(T*34+x)),d*29],'#ffd775',2)
   }
   box(-39,-26,78,52,6,'#7f8299',ink,3.8);
   box(-32,-19,64,38,4,'#302938',ink,2.6);
   for(const x of [-34,34])for(const y of [-20,20])dot(x,y,2.4,'#ffd680',ink,1.1);
   if(!w.rider){
     at(0,0,1,w.next===1?0:Math.PI);
     for(const x of [-10,4])line([x-5,-10,x+6,0,x-5,10],'#ffda79',4);end()
   }
   end()
 }
 if(visible(stairs)){steps(stairs,false);label('Groty · II',stairs.x,stairs.y+66,16,'#ffe29c')}
 if(s.golemDead&&visible(mine.heart))chest({...mine.heart,relic:true},me.motherlode)
}
function stoneGuardian(m){
 if(m.warning)for(const t of m.warning.zones){
   const warning=m.warning,ratio=clamp(1-warning.left/(warning.crush?.83:1.06),0,1);
   dot(t.x,t.y,t.r,'#ff251844',warning.left<.3?'#fff39b':'#ff8854',3);
   if(!warning.crush){
     const y=t.y-(1-ratio*ratio)*185;
     oval(t.x,t.y,12+ratio*16,9+ratio*10,'#2a192a80');
     at(t.x,y,.5+ratio*.6,ratio*3.4);
     poly([-17,-7,-5,-19,12,-14,20,3,7,16,-12,14],'#5d5059',ink,3);
     poly([-14,-6,-5,-16,10,-12,0,-1],'#bc9781');line([-12,9,0,4,10,10],'#ff973d',3);
     end()
   }
   dot(t.x,t.y,t.r*ratio,'#ff792659','#ffd071',2)
 }
 at(m.x,m.y);shadow(58,45,14);at(0,0,1,m.angle);
 const glow=m.hp<m.max/2?'#ff6436':'#ffbd42';
 poly(ring(9,44,37),'#504654',ink,5);
 for(const d of [-1,1]){
   at(0,d*36,1,d*.25);
   poly(ring(7,26,22),'#716778',ink,4);line([-17,-6,-6,-18,12,-16],'#b19b99',4);
   at(m.warning?0:30,d*12,1,Math.sin(T*3)*.1);
   box(-19,-20,42,40,9,'#514753',ink,4);
   for(let i=-1;i<=1;i++)box(3,i*12-5,20,11,3,'#8b8084',ink,2);
   line([-11,-7,-4,1,-9,7],glow,3);end();end()
 }
 poly([-21,-18,-6,-26,21,-21,31,-5,25,20,0,26,-21,16],m.hit>0?'#ead6cd':'#8d8183',ink,4);
 line([-17,-13,-5,-19,16,-15],'#c6a9a0',4);
 line([13,-17,9,0,13,17],ink,11);
 for(const d of [-1,1])line([11,6*d,14,14*d],glow,5);
 poly([-19,0,-8,-10,2,0,-8,10],glow,ink,3);end();
 label('Kamienny Golem',0,-82,17,'#ffe1a3','center',4);gauge(0,-65,124,m.hp/m.max,glow);end()
}
