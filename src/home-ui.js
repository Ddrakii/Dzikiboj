'use strict';
// Same artwork is used on the map, the placement preview and the building menu.
let bunkDirection=0;
function rotateBunk(){
 bunkDirection=(bunkDirection+1)%4;
 tone(490,.08,'triangle',720)
}
function fullBed(b){
 at(0,0,1,-b.dir*Math.PI/2);
 box(-25,-26,52,124,7,'#25131a77');
 box(-23,-28,46,120,4,'#91512d',brown,3);
 box(-19,-24,38,109,4,'#fff0c1',brown,2.5);
 box(-16,-20,32,25,6,'#fffbe4','#bf9360',2);
 line([-13,0,10,1,13,-3],'#e8d2aa',2.4);
 box(-20,11,40,72,3,'#932e31','#672323',2.6);
 box(-16,14,32,63,3,'#c84a3e');
 box(-21,9,42,10,3,'#ffc769','#733026',1.8);
 for(const y of [26,67])line([-14,y,14,y],'#ed9772',2);
 poly([0,31,11,46,0,61,-11,46],'#ffbd68','#85372d',1.4);
 poly([0,38,5,46,0,54,-5,46],'#a63939');
 for(const y of [-25,88]){
   box(-23,y-4,46,8,2,'#ac6b38',brown,2);
   for(const x of [-21,21])box(x-4,y-5,8,10,2,'#edae5e',brown,2)
 }
 end()
}
function drawSleeper(p,b){
 at(b.x,b.y,1,-(b.dir||0)*Math.PI/2);
 at(0,-6,.68,Math.PI/2);playerHead(p,p.look||Looks.clean());end();
 end();
 for(let i=0;i<3;i++)label('z',b.x+16+i*8,b.y-26-i*9+3*Math.sin(T*3+i),12+i*2,'#e5eaff')
}
function drawSlumber(p){
 const live=Object.values(s.players).filter(t=>!t.dead),sleeping=live.filter(t=>t.sleep);
 const all=sleeping.length===live.length;
 const elapsed=all?Math.min(...sleeping.map(t=>s.time-t.sleep.since)):s.time-p.sleep.since;
 const fade=clamp(elapsed/(all?1.5:.65),0,1);
 box(0,0,W,H,0,'rgba(9,12,35,'+fade*(all?.94:.48)+')');
 const x=W/2,y=H/2-104;
 box(x-142,y-34,284,72,16,'#151931ed','#646788',2);
 dot(x-107,y,16,'#ffe5a0');dot(x-100,y-5,14,'#151931');
 label(all?'Sen do rana':'Śpiący · '+sleeping.length+' / '+live.length,x+16,y-9,19,'#fff0c5');
 label(all?'E lub ruch, żeby wstać':'Czekasz na resztę drużyny',x+16,y+15,13,'#c3d4ff')
}
function homeArt(o,icon=false){
 const m=o.mode;
 at(o.x,o.y,1,House.edge(m)&&House.vertical(o)?Math.PI/2:0);
 if(House.floor(m)){
   if(m===19){
     box(-32,-32,64,64,0,'#805032');
     for(let i=0;i<4;i++){
       const y=-32+i*16;
       box(-31,y+1,62,14,2,['#d49859','#c88749','#e1aa6c','#d59151'][i]);
       line([-29,y+3,28,y+3],'#ffe7a579',1.8);
       line([-17+i*3,y+10,9+i*4,y+10],'#9c552d88',1.6);
       for(const x of [-26,26])dot(x,y+8,1.3,'#71452c')
     }
   }else{
     box(-32,-32,64,64,0,'#5d5961');
     for(const x of [-31,1])for(const y of [-31,1]){
       box(x,y,30,30,4,x===y?'#999598':'#aca6a2');
       line([x+3,y+23,x+3,y+4,x+24,y+4],'#e1ddcf',2);
       line([x+9,y+26,x+25,y+26,x+26,y+16],'#726f78',2)
     }
   }
 }else if(House.edge(m)){
   box(-33,-7,68,23,4,'#35221966');
   box(-32,-9,64,20,3,'#784326',brown,3);
   box(-32,-10,64,14,3,'#d8924a',brown,2.5);
   line([-30,-7,30,-7],'#ffe19b',2.4);
   line([-21,0,9,0],'#975331',1.7);
   if(m===22){
     box(-21,-10,42,18,3,'#70c7d8','#442d25',3);
     for(const x of [-17,3])line([x,-1,x+6,-7,x+12,-7,x+3,3],'#dbfbff',1,'#dbfbff');
     line([0,-9,0,7],brown,3);line([-19,5,19,5],'#eccc8b',3)
   }
   if(m===23){
     box(-25,-11,50,24,1,'#d5a267',brown,2);
     for(const j of [-17,-7,3,13])line([j,-9,j,10],'#a77348',1.5);
     for(const side of [-1,1]){
       const w=23*(1-(o.open||0));
       if(w<1)continue;
       at(24*side,0);c.scale(-side,1);
       box(0,-10,w,20,2,'#208988','#213331',2.5);
       line([1,-7,w-1,-7],'#66dbbf',2.2);
       if(w>12)dot(w-5,1,3,'#ffdb68','#533421',1.5);
       end()
     }
   }
   for(const x of [-30,30]){
     box(x-8,-10,16,22,3,'#794329',brown,2.4);
     box(x-8,-12,16,16,3,'#ffbe6e',brown,2.4);
     dot(x,-4,4,null,'#b6733e',1.5)
   }
 }else if(m===24&&o.dir!=null){fullBed(o)
 }else if(m===24){
   shadow(23,26,6);
   box(-20,-28,40,58,4,'#985a31',brown,3);
   box(-16,-23,32,45,5,'#fff0bd',brown,2);
   box(-13,-21,26,12,4,'#fffbdf','#bb915e',1.8);
   box(-17,-6,34,29,3,'#be3d3a','#692925',2);
   box(-17,-7,34,7,2,'#ffc769','#733026',1.6);
   poly([0,2,7,10,0,18,-7,10],'#f59759');dot(0,10,3,'#ffda78');
   for(const x of [-18,18])for(const y of [-25,25])box(x-3,y-4,6,8,2,'#e6a658',brown,1.7)
 }else if(m===25){
   shadow(28,21,6);
   box(-26,-15,52,39,4,'#96552c',brown,3);
   for(let i=0;i<3;i++)box(-26,-20+13*i,52,13,3,i===1?'#de9d57':'#efb86a',brown,2);
   dot(-8,0,11,'#ebd498',brown,2);dot(-8,0,7,'#fff3c9','#ad7644',1.5);
   dot(14,-7,6,'#a1bece',ink,2);dot(14,-7,3,'#693629')
 }else if(m===26){
   if(!icon)amberLight(0,0,49,.46);
   dot(0,4,14,'#75462c',brown,3);
   box(-11,-17,22,30,4,'#505363',ink,3);
   box(-8,-12,16,20,3,'#ffc54c','#80391c',2);
   box(-4,-10,8,16,2,'#fffbab');
   box(-13,-20,26,7,3,'#736d68',ink,2.5);
   dot(0,-22,4,'#e2af62',ink,2)
 }
 end();
 if(!icon&&o.hp<items[m].hp)gauge(o.x,o.y+26,42,o.hp/items[m].hp,'#82e77e')
}
let roofCache={signature:null};
function roofPlan(build){
 let signature='';
 for(const b of build)if(House.edge(b.mode)&&b.hp>0)signature+=b.x+','+b.y+';';
 if(signature!==roofCache.signature)roofCache={signature,...House.rooms(build)};
 return roofCache
}
let strawPattern;
function thatch(){
 if(strawPattern)return strawPattern;
 // Seamless bundles. Repeat over the edges as well, so each roof slope
 // can be cut to an irregular room without exposing a square tile seam.
 const rngStraw=rng(1701);
 const tile=offscreen(192,192,()=>{
   c.fillStyle='#95602d';c.fillRect(0,0,192,192);
   const rows=[];
   for(let j=0;j<4;j++){
     const row=[];
     for(let i=0;i<8;i++){
       const x=i*24+(j%2)*12,y=j*48+Math.floor(rngStraw()*10);
       const dx=rngStraw()*8-4;
       const color=['#c58a3d','#d49c49','#c28b40','#d9a855','#da9a39'][Math.floor(rngStraw()*5)];
       const stalks=Array.from({length:6},()=>[rngStraw()*24,rngStraw()*21,rngStraw()*10]);
       row.push({x,y,dx,color,stalks})
     }
     rows.push(row)
   }
   for(const ty of [-192,0])for(const row of rows)for(const tx of [-192,0,192]){
     for(const b of row){
       const {x,y,dx,color,stalks}=b;
       at(tx+x,ty+y);
       poly([-4,-9,20,-7,26+dx,58,18+dx,55,14+dx,62,7+dx,57,dx,60],color,'#754825',2.2);
       for(const [u,v,z] of stalks){
         line([u,9+v,u+dx*.7,39+z,u+dx,54+z*.5],u>15?'#91522699':'#ffe38b9e',2.4)
       }
       line([dx+4,53,dx+8,49,dx+12,55],'#f4c769',2.4);
       end()
     }
   }
 });
 strawPattern=c.createPattern(tile,'repeat');return strawPattern
}
function roofPole(x,y,a,b,w){
 const d=Math.hypot(a-x,b-y);
 if(d<1)return;
 at(x,y,1,Math.atan2(b-y,a-x));
 line([0,2,d,2],'#52301f',w+5);
 line([0,0,d,0],'#99542c',w);
 line([0,-w*.22,d,-w*.22],'#cc8544',w*.32);
 const n=Math.max(1,Math.floor(d/74));
 for(let i=0;i<=n;i++){
   const k=7+(d-14)*i/n;
   for(const delta of [-2,2]){
     line([k+delta-1,-w*.59,k+delta+1,w*.59],'#5d3c26',4);
     line([k+delta-1,-w*.59,k+delta+1,w*.59],'#eed08a',2.2)
   }
 }
 end()
}
function roofSurface(plan,room,visible){
 if(!room.sides){
   let t=Infinity,b=-Infinity,l=Infinity,r=-Infinity;
   const path=new Path2D(),sides=new Path2D();
   const same=(x,y)=>plan.inside.get(House.key(x,y))===room;
   for(const {x,y} of room){
     t=Math.min(t,y-32);b=Math.max(b,y+32);l=Math.min(l,x-32);r=Math.max(r,x+32);
     path.rect(x-32,y-32,64,64);
     for(const d of [-1,1]){
       if(!same(x+d*64,y)){sides.moveTo(x+d*32,y-32);sides.lineTo(x+d*32,y+32)}
       if(!same(x,y+d*64)){sides.moveTo(x-32,y+d*32);sides.lineTo(x+32,y+d*32)}
     }
   }
   room.sides={t,b,l,r,path,sides,rect:room.length*4096===(r-l)*(b-t)}
 }
 const {t,b,l,r,path,sides,rect}=room.sides,mid=(t+b)/2;
 const width=r-l,height=b-t,inset=rect?Math.min(height*.4,width*.27):0;
 const woven=thatch();
 function section(x,y,a,w,h,shade){
   at(x,y,1,a);
   c.scale(.5,.5);
   c.fillStyle=woven;c.fillRect(-w,0,w*2,h*2);
   if(shade){c.fillStyle=shade;c.fillRect(-w,0,w*2,h*2)}
   end()
 }
 c.strokeStyle='#55351e';c.lineWidth=24;c.stroke(sides);
 c.strokeStyle='#b57332';c.lineWidth=17;c.stroke(sides);
 c.save();c.clip(path);
 c.fillStyle='#bd8533';c.fillRect(l,t,width,height);
 section((l+r)/2,mid,Math.PI,width,height/2,'#ffec8c2b');
 section((l+r)/2,mid,0,width,height/2,'#57241529');
 if(rect){
   for(const dir of [-1,1]){
     const x=dir<0?l:r,peak=x-dir*inset;
     c.save();c.beginPath();c.moveTo(x,t);c.lineTo(peak,mid);c.lineTo(x,b);c.closePath();c.clip();
     section(peak,mid,-dir*Math.PI/2,height,inset+1,dir<0?'#ffc64422':'#5724155e');
     c.restore();
     roofPole(x,t,peak,mid,6);roofPole(x,b,peak,mid,6)
   }
 }
 c.strokeStyle='#59301442';c.lineWidth=10;c.stroke(sides);
 roofPole(l+inset,mid,r-inset,mid,10);
 c.restore()
}
function drawRoofs(s,me,visible,editing){
 const plan=roofPlan(s.build),current=House.roomAt(plan,me);
 for(const room of plan.areas){
   if(room===current||!room.some(visible))continue;
   c.save();if(editing)c.globalAlpha=.6;
   roofSurface(plan,room,visible);c.restore()
 }
 // Entrance remains readable outdoors. Restore glass only on walls of
 // the current room if a neighbouring room has covered their shared edge.
 for(const b of s.build){
   if((b.mode!==23&&b.mode!==22)||!visible(b))continue;
   const dx=House.vertical(b)?32:0,dy=32-dx;
   const left=plan.inside.get(House.key(b.x-dx,b.y-dy)),right=plan.inside.get(House.key(b.x+dx,b.y+dy));
   if(!left&&!right)continue;
   if(b.mode===23||editing||current&&(left===current||right===current))homeArt(b)
 }
}
let housePointer=null,barMode=0;
function houseIcon(mode){
 return offscreen(112,112,()=>{at(56,57,1.33);homeArt({mode,x:0,y:0},true);end()})
}
function housePanel(p){
 let html='<div class="packTop"><h2>Budowa domu</h2><button class="closeSub" aria-label="Zamknij">×</button></div>';
 if(s.expanded)html+='<button data-ext-open>Piętra, kopalnie i hodowla · L</button>';
 html+='<p>Wybierz element i wskaż miejsce. Ściany, okna i drzwi stawia się na liniach siatki.</p>';
 const groups=[['Podłogi i naprawy',[19,20,7]],['Ściany i wejście',[21,22,23]],['Wyposażenie',[24,25,26]],['Obrona obozu',[2,3,6]],['Budynki',[4,5,12]]];
 for(const [name,modes] of groups){
   html+='<h3>'+name+'</h3><div class="homeChoices">';
   for(const mode of modes){
     const it=items[mode];
     const cost=it.cost.map((n,i)=>n?'<span class="'+(p.bag[i]>=n?'have':'lack')+'" data-food-icon="'+i+'">'+n+'</span>':'').join('');
     if(mode<19&&mode!==7){
       html+='<button data-camp="'+mode+'" '+(Ruins.below(p)?'disabled':'')+'><strong>'+it.name+'</strong><div>'+cost+'</div></button>';
       continue
     }
     if(mode===7){
       html+='<button id="takeHammer" '+(Ruins.below(p)?'disabled':'')+'><strong>Młotek · R</strong><small>Napraw do '+it.repair+' HP</small><div>'+cost+'</div></button>';
       continue
     }
     html+='<button data-home="'+mode+'" '+(Ruins.below(p)?'disabled':'')+'><strong>'+it.name+'</strong><small>'+it.desc+'</small><div>'+cost+'</div></button>'
   }
   html+='</div>'
 }
 return html+'<p class="roofNote">'+(Ruins.below(p)?'Domy można budować na powierzchni.':'Zamknij obrys, a dach pojawi się sam. Po wejściu zobaczysz wnętrze. Drzwi otwierają się automatycznie.')+'</p>'
}
function wireHouse(){
 for(const b of document.querySelectorAll('[data-camp]')){
   const k=+b.dataset.camp;
   b.prepend(offscreen(112,112,()=>c.drawImage(planIcon(k),0,0,112,112)));
   b.onclick=()=>{resume();select(k)}
 }
 const repair=$('#takeHammer');
 if(repair){
   repair.prepend(offscreen(112,112,()=>{at(56,58,1.52);hammer();end()}));
   repair.onclick=()=>{resume();select(7)}
 }
 for(const button of document.querySelectorAll('[data-home]')){
   const mode=+button.dataset.home;
   button.prepend(houseIcon(mode));button.onclick=()=>beginHouse(mode)
 }
}
function beginHouse(mode){
 if(menu)resume();
 select(0);placing=Object.keys(House.orders).find(k=>House.orders[k]===mode);
 housePointer=null
}
function editHouse(){
 return House.isPart(buildOrder[placing])
}
function updateHouseBar(p){
 const mode=editHouse()?buildOrder[placing]:0;
 if(mode===barMode&&!mode)return;
 const bar=$('#houseBar');
 if(barMode!==mode){
   barMode=mode;bar.hidden=!mode;$('#dock').hidden=!!mode;
   if(!mode)return;
   if(!bar.childElementCount){
     for(const m of Object.values(House.orders)){
       const b=document.createElement('button');b.title=items[m].name;
       b.dataset.part=m;b.setAttribute('aria-label',items[m].name);b.append(houseIcon(m));
       b.onclick=()=>m===24&&placing==='bunk'?rotateBunk():beginHouse(m);bar.append(b)
     }
     const close=document.createElement('button');close.textContent='×';close.title='Zakończ budowę';
     close.onclick=()=>select(0);bar.append(close);
     const caption=document.createElement('div');caption.className='panel';bar.append(caption)
   }
   for(const b of bar.querySelectorAll('[data-part]'))b.classList.toggle('chosen',+b.dataset.part===mode)
 }
 const it=items[mode],text=mode===24?'Łóżko 1×2 · obrót R lub ikona łóżka':it.name+' · '+it.cost.map((n,i)=>n?names[i]+' × '+n:'').filter(Boolean).join(' + ');
 if(bar.lastChild.textContent!==text)bar.lastChild.textContent=text;
 for(const b of bar.querySelectorAll('[data-part]')){
   b.classList.toggle('short',items[+b.dataset.part].cost.some((n,i)=>n>p.bag[i]))
 }
}
function homePreview(p,mode){
 const dx=housePointer?.x??Math.cos(u.a)*98,dy=housePointer?.y??Math.sin(u.a)*98;
 return Forest.homeSite(p,mode,p.x+dx,p.y+dy,s,nodes,bunkDirection)
}
function homePlace(p){
 if(online&&u.intent)return;
 const mode=buildOrder[placing],o=homePreview(p,mode);
 if(!o.ok){notify(o.reason);return}
 if(items[mode].cost.some((v,i)=>v>p.bag[i])){notify('Brak surowców');return}
 command(['house',mode,o.x,o.y,...(mode===24?[o.dir]:[])].join(':'))
}
function homeGrid(p,mode){
 const x=Math.round(p.x/64)*64,y=Math.round(p.y/64)*64;
 for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){
   const tx=x+a*64,ty=y+b*64;
   if(Math.hypot(tx-p.x,ty-p.y)>House.reach+16)continue;
   box(tx-32,ty-32,64,64,0,'#27402b17','#ffffd764',1.2);
   dot(tx-32,ty-32,2.1,'#fffae7bc')
 }
 const o=homePreview(p,mode),good=o.ok&&items[mode].cost.every((n,i)=>p.bag[i]>=n);
 const edge=House.edge(mode),vertical=edge&&House.vertical(o);
 const foot=mode===24?House.foot(o):o;
 at((o.x+foot.x)/2,(o.y+foot.y)/2,1,mode===24?-o.dir*Math.PI/2:vertical?Math.PI/2:0);
 const h=edge?19:mode===24?64:32;
 box(-34,-h,68,h*2,5,good?'#94ff8a80':'#e3394188',good?'#d5ffc6':'#fc4945',3);
 end();
 c.save();c.globalAlpha=.79;homeArt(o,true);c.restore()
}
