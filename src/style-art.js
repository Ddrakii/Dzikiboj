'use strict';
const wardrobeLabels={
 sex:['Mężczyzna','Kobieta'],
 hair:['Krótkie','Grzywka','Kok','Warkocz','Irokez','Bez włosów'],
 coat:['Wędrowiec','Tropiciel','Północ','Rycerstwo','Pustynia'],
 hat:['Bez dodatku','Opaska','Pióro','Wianek','Chusta','Rogi'],
 face:['Bez ozdób','Barwy wojenne','Piegi','Blizna','Broda']
};
const pigments={
 skin:[['#ffdbb0','#df996b'],['#ffbe80','#d5814f'],['#e49a62','#af5e39'],['#bf7247','#894429'],['#935036','#64321e'],['#663b30','#48241c']],
 tint:[['#28212a','#524050'],['#613626','#995639'],['#ad4926','#e97638'],['#e5a645','#ffe597'],['#f5f0d7','#bcada1'],['#697289','#aab8cc'],['#713f7c','#b475ba'],['#216966','#48b493']],
 dye:[['#178f9e','#0f5165'],['#56813e','#305130'],['#bd4148','#762a38'],['#466fc1','#2c3d76'],['#8156b2','#4a376e'],['#db8a39','#9b4a2d'],['#424558','#272632'],['#efdfb9','#b68f65']],
 trim:[['#36dbe1','#0da2b8'],['#a8e458','#599d41'],['#ffd055','#e39530'],['#ff8064','#d45036'],['#ff96c6','#c2548a'],['#ad96ff','#7448c3'],['#fff8df','#cab99b'],['#495063','#252732']]
};
const colorNames={
 skin:['Jasny','Brzoskwiniowy','Miodowy','Karmelowy','Brązowy','Ciemny'],
 tint:['Czerń','Brąz','Miedź','Blond','Biel','Popiel','Śliwka','Szmaragd'],
 dye:['Turkus','Las','Karmin','Błękit','Fiolet','Ochra','Grafit','Krem'],
 trim:['Laguna','Limonka','Złoto','Koral','Róż','Lawenda','Kość słoniowa','Grafit']
};
function costume(o,walk,boots){
 const [cloth,deep]=pigments.dye[o.dye],[light,dark]=pigments.trim[o.trim];
 for(const d of [-1,1]){
   oval(walk*14*d-4,d*16,13,9,boots?'#c37837':'#70402c',ink,3);
   if(boots)line([-7+walk*14*d,20*d,4+walk*14*d,21*d],'#ffc568',3)
 }
 at(0,0,1,Math.sin(T*5)*.09+walk*.16);
 if(o.coat===0){
   poly([-9,-5,-49,-17,-41,-6,-48,-1,-16,4],dark,ink,3);
   poly([-11,-5,-40,9,-35,12,-39,19,-7,8],light,ink,3)
 }else if(o.coat===1){
   poly([2,-27,-29,-29,-48,-16,-43,-8,-53,0,-40,14,-43,20,-21,31,2,26],deep,ink,3);
   poly([-11,-27,-35,-18,-46,0,-32,7,-24,24,-3,21],cloth,ink,2.4);
   line([-21,-20,-39,-2,-27,15],light,3)
 }else if(o.coat===2){
   poly([0,-29,-19,-34,-35,-23,-33,-11,-43,-4,-35,7,-38,17,-24,24,-5,31,0,24],deep,ink,3);
   for(let i=0;i<9;i++){
     const a=-1.52+i*.38;
     dot(-Math.cos(a)*28-2,Math.sin(a)*26,9,i%2?'#f9dfae':'#e7c090',ink,2.3)
   }
 }else if(o.coat===3){
   poly([-9,-23,-40,-27,-49,0,-40,27,-9,23],deep,ink,3);
   poly([-14,-17,-36,-18,-44,0,-36,18,-15,17],cloth,light,2.5);
   poly([-32,-7,-37,0,-32,7,-26,0],light,ink,1.8)
 }else{
   poly([-6,-5,-54,-20,-41,-2,-55,16,-14,5],cloth,ink,3);
   line([-14,-2,-44,-10],light,3);line([-14,1,-45,10],dark,3)
 }
 end();
 oval(-3,0,21,29,deep,ink,3);
 for(const d of [-1,1]){
   at(1,d*23,1,d*.24);
   oval(0,0,15,9,cloth,ink,2.7);
   line([-8,d*4,2,d*5,8,d*4],light,2.5);
   if(o.coat===3){box(-10,-8,17,15,4,'#8997a7',ink,2);dot(1,0,2,light)}
   if(o.coat===2||o.coat===4)dot(-6,0,4,light,ink,1.8);
   end()
 }
}
function styledHead(o){
 const [skin,shade]=pigments.skin[o.skin],[hair,glint]=pigments.tint[o.tint];
 const [band,dark]=pigments.trim[o.trim],female=o.sex===1;
 if(o.hair===2){
   dot(-28,0,14,hair,ink,3.2);oval(-32,-4,6,4,glint);
   line([-21,-10,-20,9],band,4)
 }else if(o.hair===3){
   for(let j=3;j>=0;j--){
     at(-24-j*8,Math.sin(T*4+j*.6)*j*.65);
     oval(0,j%2?-2:2,8,11-j*1.6,hair,ink,2.5,.4);line([-3,-4,2,-1],glint,2.7);end()
   }
   line([-45,-6,-45,6],band,4)
 }
 dot(0,0,25,shade,ink,3.8);dot(2,-1,22,skin);
 if(o.face===4){
   poly([6,-22,17,-20,25,-12,31,-6,28,0,32,5,21,18,8,22,12,16,19,10,20,0,18,-12],hair,ink,2.5);
   line([22,-9,25,-4,23,1],glint,2.6)
 }
 if(o.hair<4){
   const ends=o.hair===1?10:4;
   poly([ends,-20,-4,-25,-17,-23,-25,-14,-24,-6,-29,-1,-25,4,-27,13,-21,14,-17,23,-4,25,ends,20,2,10,5,-2,1,-10],hair,ink,3);
   poly([-10,-19,-19,-14,-19,-6,-24,-2,-18,1,-9,-5],glint);
   if(o.hair===1)poly([-13,-20,4,-20,11,-11,6,-13,10,0,4,-2,8,12,3,20,-11,20],hair,ink,2.4)
 }else if(o.hair===4){
   poly([-27,-10,-34,-3,-23,10,-16,7,-8,12,4,6,10,0,1,-9,-12,-12,-15,-9],hair,ink,3);
   line([-26,-3,-18,1,-9,-3,2,0],glint,3.4)
 }
 if(o.hat===1||o.hat===2){
   poly([-7,-25,2,-25,4,-12,1,1,5,16,3,25,-7,25,-10,11,-8,-4],band,ink,2.4);
   line([-5,-21,-4,-11],'#ffffff88',2.4);
   if(o.hat===2){
     poly([-3,-19,-19,-24,-32,-36,-16,-37,-11,-33,-11,-30,-7,-31],band,ink,2.8);
     line([-6,-20,-23,-32],dark,2.3);dot(-4,-21,4,'#ffcb59',ink,2)
   }
 }else if(o.hat===3){
   for(let i=-3;i<=3;i++){
     at(-1-i*i*.33,i*7,1,i*.18);
     oval(-2,0,6,9,'#63aa4c','#263f2b',2,.65);
     if(i%2===0){dot(2,0,5,band,ink,1.9);dot(2,0,2,'#ffdb60')}
     end()
   }
 }else if(o.hat===4){
   poly([1,-24,-11,-24,-23,-16,-28,-5,-27,11,-16,22,-4,26,2,21,-1,8,3,-7],dark,ink,3);
   line([-4,-20,-7,0,-4,19],band,5);line([-15,-16,-20,-5,-19,4],band,3)
 }else if(o.hat===5){
   for(const d of [-1,1]){
     at(-8,d*18);c.scale(1,d);
     poly([-8,1,-6,12,5,19,17,16,7,10,6,1],'#ffe7ac',ink,3);
     box(-10,-2,19,8,3,band,ink,2.4);end()
   }
 }
 for(const d of [-1,1]){
   const y=d*9;
   if(o.face===1)line([13,15*d,9,20*d],dark,4);
   if(o.face===2)for(const [x,j] of [[17,13],[11,16],[13,13]])dot(x,j*d,1.4,'#92472f');
   if(o.face===3&&d===-1)line([9,-14,20,-5],'#ac493c',2.2);
   if(female){line([12,10*d,11,14*d],ink,2);oval(17,12*d,2.4,2,'#f984776f')}
   else line([9,7*d,8,13*d],ink,2.1);
   dot(14,y,3.2,ink);dot(15,y-1,1,'white')
 }
}
function playerHead(p,o){
 styledHead(o);
 if(p.saga?.worn[0]!=null){
   const tone=Saga.sets[p.saga.worn[0]][1];
   poly([5,-25,-12,-25,-25,-14,-30,0,-25,14,-12,25,5,25,0,9,5,0,0,-9],tone,ink,3);
   line([-19,-12,-23,0,-19,12],'#f4fcda',3);
   poly([-9,0,-3,-6,3,0,-3,6],'#ffd065',ink,2)
 }
 if(Forest.equipped(p,31)){at(0,0,1.05,-Math.PI/2);extraArt(31);end()}
 if(Forest.equipped(p,33))dot(-20,0,5,'#77ffce',brown,1.6);
 if(p.crown){at(-13,0,1,-Math.PI/2);royalCrown();end()}
}
