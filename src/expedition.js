'use strict';
const savePrefix='dzikoboj_world_v1_';
let lastSave=0,terrainVersion='',lastPanel='',allowAuto=false;
function syncTerrain(p){
 const version=Ruins.layer(p)+'|'+s.dug.length;
 if(terrainVersion===version)return;
 for(let i=Ruins.dug.size;i<s.dug.length;i++)Ruins.dig(...s.dug[i]);
 const changedFloor=terrainVersion.split('|')[0]!==String(Ruins.layer(p));
 terrainVersion=version;castleCellar=mineMap=null;
 if(changedFloor&&!waypoint?.trip)waypoint=null
}
function extraAction(p){
 if(p.dead)return;
 if((p.deckRaid||p.aboard&&s.players[p.aboard]?.deckRaid)&&Forest.sea)return Forest.sea.nav.options(Forest.sea,p,s)[0];
 if(p.sleep)return ['wake','Wstań'];
 if(p.cart!=null)return Trail.wagonAction(p,s,Ruins);
 const sg=Saga.prompt(p,s,Ruins,Forest.town,House);
 if(p.cellar)return sg?['saga',sg[1],sg[0]]:undefined;
 const purse=Forest.nearPurse(p,s);
 if(purse)return ['recover:'+purse.id,'Odzyskaj złoto · '+purse.n];
 const marine=harbourUI.focus(p);
 if(marine)return marine;
 const drop=s.drops.find(t=>t.manual&&s.time-t.t>=.28&&dist(t,p)<93&&Ruins.clear(p,t,s)&&(p.cave||!House.blocked(p,t,s.build))&&
   (t.kind==='stock'||items[t.type].r||!p.inventory[t.type]));
 if(drop)return ['take:'+drop.id,'Podnieś · '+(drop.kind==='stock'?names[drop.type]:items[drop.type].name)+' × '+drop.n];
 if(sg)return ['saga',sg[1],sg[0],sg[2]];
 if(Forest.town.nearGuard(p,s))return ['sentry',s.cryptOpen&&p.lordQuest!=='done'?'Odbierz nagrodę strażnika':'Porozmawiaj ze strażnikiem'];
 const ext=Expansion.action(p,s,Ruins);
 if(ext)return [ext[0]==='farm'?'husbandry':'ext:'+ext[0],ext[1]];
 if(p.deck)return;
 const cache=Forest.nearCache(p,s);
 if(cache)return ['seal','Zbadaj · '+Forest.caches[cache.id].name];
 const travel=trailAction(p);if(travel)return travel;
 if(p.float)return ['fish',s.time>=p.float.bite?'Bierze! Wyciągnij':'Czekaj na branie…'];
 if(!p.pet&&p.bag[7]&&Forest.nearWolf(p,s))return ['tame','Oswój wilka · 1 mięso'];
 if(p.job===2&&!p.medal&&dist(p,Ruins.medal)<92)return ['medal','Podnieś medalion'];
 const site=Forest.station(p,s,u.a);
 if(site){
   if(Farm.isFarm(site))return [...farmAction(p,site),site];
   if(site.mode===24){
     if(Forest.bedtime(s.time))return ['sleep',p.home===site.id?'Śpij do rana':'Śpij i ustaw odrodzenie',site];
     return ['home',p.home===site.id?'Tu się odrodzisz · sen od zmierzchu':'Ustaw odrodzenie',site]
   }
   if(site.mode===16)return ['pack',site.group?'Otwórz · '+Inventory.category(site).name:'Otwórz skrzynię',site];
   if(site.mode===12)return ['workshop','Warsztat',site];
   return ['kitchen','Gotuj przy ognisku',site]
 }
 if(p.rod&&Trail.sound(p,'rod')&&Forest.fishingSpot(p))return ['fish','Zarzuć wędkę'];
 if(!Ruins.below(p)&&p.water<Farm.capacity&&Forest.fishingSpot(p))return ['refill','Napełnij konewkę'];
 if(Forest.warmAt(p,s)&&!Forest.atBench(p,s))return ['kitchen','Gotuj przy ognisku'];
 return ridePrompt(p)
}
function command(cmd){
 const p=s.players[id];
 if(online){
   if(!u.intent)u.intent=cmd
 }else{
   const ok=game.intent(p,cmd);
   if(ok)tone(620,.12,'triangle',860);
   if(menu&&['pack','trade','workshop','garden','kitchen','house','skills'].includes(menu)){
     const pos=$('#menu').scrollTop;
     dialog(menu);$('#menu').scrollTop=pos
   }
   if(!ok&&Object.hasOwn(buildOrder,cmd))notify('Sprawdź zapasy i zostaw więcej miejsca')
 }
}
function actionButton(cmd,title,hint='',disabled=false){
 return '<button data-order="'+cmd+'" '+(disabled?'disabled':'')+'>'+title+(hint?'<small>'+hint+'</small>':'')+'</button>'
}
function sentryPanel(p){
 const task=Forest.town.bounty,active=p.lordQuest==='active',done=p.lordQuest==='done';
 const line=done?'Od tamtej nocy żaden zmarły nie podszedł pod bramę. Dobrze cię widzieć!':
   s.cryptOpen?'Zielony ogień w krypcie zgasł. Władca Umarłych nie żyje! Weź nagrodę od mieszkańców.':
   active?'Zejście do krypty jest pośrodku cmentarza. Uważaj na zielony ogień i przywołane zombie.':
   'Każdej nocy słyszymy, jak coś drapie w palisadę. Zejdź do krypty pod cmentarzem i pokonaj Władcę Umarłych.';
 return '<section class="sentryCard"><header><i id="sentryFace"></i><div>Strażnik północnej bramy<h2>'+task.name+'</h2></div></header>'+
   '<p>'+line+'</p>'+(done?'<b>Zadanie wykonane</b>':
   '<div class="supplies"><i id="lordIcon"></i><span>Władca Umarłych</span><strong>'+(s.cryptOpen?'✓':'0 / 1')+'</strong></div>'+
   '<b>Nagroda · '+task.gold+' złota i zwój technologii</b>'+
   (s.cryptOpen?'<button class="primary" data-order="sentry:claim">Odbierz nagrodę</button>':
    active?'<button class="primary" data-bounty>Wskaż drogę do krypty</button>':
    '<button class="primary" data-order="sentry:start">Przyjmij zadanie</button>'))+'</section>'
}
function jobPanel(p){
 let html='<h3>Zlecenia mieszkańców</h3>';
 Forest.tasks.forEach((job,i)=>{
   if(p.done.includes(i)||p.job!==null&&p.job!==i)return;
   const active=p.job===i,goal=job.amount,progress=Forest.taskProgress(p,i);
   html+=actionButton('job'+i,(active?progress>=goal?'Odbierz':'W toku':'Przyjmij')+' · '+job.name,
     job.goal+(active?' ('+Math.min(progress,goal)+' / '+goal+')':'')+' · '+job.gold+' złota i zwój',active&&progress<goal)
 });
 if(p.job!==null)html+=actionButton('cancel','Porzuć zlecenie');
 if(p.done.length===Forest.tasks.length)html+='<p>Wszystkie zlecenia wykonane.</p>';
 return html
}
function packPanel(p){
 const b=Forest.nearChest(p,s),warm=Forest.warmAt(p,s);
 let html=inventoryPanel(p,b)+(s.saga?'<button data-sg-open="armor">Pancerz i zestawy · O</button><button data-sg-open="brew">Mikstury i alchemia</button>':'')+equipmentList(p,false);
 if(p.boat&&p.hull<Forest.sea.maxHull(p))html=actionButton('sea:repair','Napraw · '+p.hull+' / '+Forest.sea.maxHull(p),p.sailing?'Najpierw zejdź na ląd':'+40 do kadłuba · 4 drewna',p.sailing||p.bag[0]<4)+html;
 const ride=ridePrompt(p);
 if((p.riding||ride?.[0]==='ride')&&p.saddle)html+=actionButton('ride',p.riding?'Zsiądź · X':ride[1]);
 if(!Ruins.below(p)&&p.horse&&!p.riding&&dist(p,p.horse)>=100)html+=actionButton('whistle','Zagwiżdż na konia · Z',dist(p,p.horse)>780?'Poza zasięgiem · skorzystaj ze stajni':meters(p,p.horse),dist(p,p.horse)>780);
 if(!Ruins.below(p)&&p.horse&&!p.riding&&s.build.some(t=>t.mode===36&&dist(t,p)<140))html+=actionButton('recall','Przywołaj konia do stajni');
 html+='<div class="packLinks"><button data-open="skills">Talenty · P</button><button data-open="house">Dom · V</button><button data-open="garden">Ogród · G</button><button data-open="kitchen">Kuchnia</button>';
 if(Forest.atBench(p,s))html+='<button id="openBench">Warsztat</button>';
 html+='</div>';
 if(!Ruins.below(p))html+=actionButton('chest','Postaw skrzynię · 15 drewna','',p.bag[0]<15);
 if(!Ruins.below(p))html+=actionButton('stable','Postaw stajnię · 30 drewna i 10 kamienia','Przywołaj tu swojego konia',p.bag[0]<30||p.bag[1]<10);
 html+=foodPanel(p,warm);
 if(p.job!==null)html+='<p><b>'+Forest.tasks[p.job].name+'</b><br>'+Forest.tasks[p.job].goal+' · '+Forest.taskProgress(p,p.job)+' / '+Forest.tasks[p.job].amount+'</p>';
 if(p.pick||p.inventory[32])html+=actionButton('dig',p.digging?'Wybierz siekierę':'Wybierz kilof · K');
 const list=Object.entries(Forest.gear).filter(([k])=>p[k]).map(([,v])=>v.name);
 if(p.pet)list.push('Oswojony wilk');
 if(p.medal)list.push('Medalion');
 for(const i of Forest.projects)if(p.inventory[i])list.push(items[i].name+(items[i].r?' × '+p.inventory[i]:''));
 html+='<p>'+ (list.join(' · ')||'W warsztacie zrobisz wędkę, kilof i pochodnię.')+'</p>';
 return html
}
function wireExpedition(p){
 if($('#openBench'))$('#openBench').onclick=()=>dialog('workshop');
 wireInventory();wireOutfit(p);wireEquipment(p);wireFarm();
 for(const el of document.querySelectorAll('[data-order]'))el.onclick=()=>{
   const cmd=el.dataset.order;
   if(Object.hasOwn(buildOrder,cmd)){resume();select(0);placing=cmd;return}
   if(cmd==='whistle'||cmd.startsWith('sentry:')){resume();command(cmd);return}
   if(cmd==='dig'){resume();const on=p.digging;select(0);if(!on)command('dig');return}
   command(cmd)
 };
 if($('#saveWorld'))$('#saveWorld').onclick=()=>{saveName();storeGame('manual');dialog('pause')};
 for(const btn of document.querySelectorAll('[data-load]'))btn.onclick=()=>loadWorld(btn.dataset.load,btn.dataset.id);
 
}
function silkWeb(x,y,r,opacity=1){
 at(x,y,r/100);c.globalAlpha=opacity;
 for(let i=0;i<10;i++){
   const a=i*TAU/10;
   line([0,0,Math.cos(a)*100,Math.sin(a)*100],'#e3c9f8',2)
 }
 for(const d of [22,44,68,92]){
   const pts=[];
   for(let j=0;j<=20;j++){
     const a=j*TAU/20,r=d*(j%2?.83:1);
     pts.push(Math.cos(a)*r,Math.sin(a)*r)
   }
   line(pts,'#c4b8e3',2)
 }
 end()
}
function queenArt(m){
 if(m.cast){
   dot(m.cast.x,m.cast.y,94,'#e642662e','#ff6481',3);
   dot(m.cast.x,m.cast.y,94*clamp(1-(m.cast.at-s.time)/.78,0,1),null,'#ffc1b5',3);
   line([m.x,m.y,m.cast.x,m.cast.y],'#ffe7ff80',3)
 }
 at(m.x,m.y);shadow(70,53);c.rotate(m.angle);
 if(m.hit>0)c.globalAlpha=.6;
 for(const d of [-1,1])for(let i=0;i<4;i++){
   const x=i*14-22,b=37+Math.sin(T*5+i)*5;
   const pts=[x,8*d,x*1.7,b*d,x*2.7,(i===1||i===2?65:53)*d];
   line(pts,'#190f28',15);line(pts,'#6d478c',8);
   dot(x*1.7,b*d,7,'#b878c7','#211426',3);
   dot(x*1.7-1,b*d-2,3,'#ecaddc')
 }
 oval(-21,0,38,33,'#402455','#1c1027',5);
 oval(-25,-4,30,25,'#61357e');
 poly([-53,0,-29,-17,-5,0,-29,17],'#9c589b',ink,3);
 poly([-47,0,-29,-10,-14,0,-29,10],'#ff4e83');
 poly([-38,-1,-29,-6,-22,-1,-29,4],'#ffe4bf');
 for(const d of [-1,1])poly([28,d*5,45,d*12,56,d*6,48,d*21,28,d*19],'#fae1ac',ink,3);
 oval(17,0,25,26,'#302138','#180e21',4);
 for(const d of [-1,1])for(const [x,y,r] of [[28,9,7],[17,17,5],[8,10,3]]){
   dot(x,y*d,r,'#ff376b','#140c1c',2);dot(x+1,y*d-1,r*.48,'#ffe488')
 }
 at(-2,0,.81,-Math.PI/2);royalCrown();end();end();
 label('Królowa Pająków',m.x,m.y-88,17,'#ffb9ed','center',5);
 gauge(m.x,m.y-75,152,m.hp/m.max,'#ec488e')
}
function grotto(s,me,visible){
 const deep=Ruins.deep(me),gate=deep?Ruins.landing:Ruins.depthGate;
 if(Ruins.layer(me)!==3&&visible(gate)){
   steps(gate,!deep);
   label(deep?'Tunele · I':'Groty · II',gate.x,gate.y+65,15,'#edc0ff','center',4)
 }
 if(deep){
   for(const t of Ruins.lakes)if(visible(t)){
     at(t.x,t.y);oval(0,0,141,118,'#327583','#172233',5);
     oval(0,0,130,109,'#1c5168','#49c3c4',5);oval(4,4,95,80,'#163c57');
     for(let i=0;i<16;i++){
       const a=TAU*i/16,x=Math.cos(a),y=Math.sin(a);
       if(i%3){at(x*135,y*115,.55,a);rock();end()}
       else{at(x*136,y*117,1.15,a+1.6);oreIcon(6);end()}
       const v=4351*i,dx=Math.sin(v)*78,dy=Math.cos(i)*48;
       line([dx,dy,dx+14+Math.sin(T*2+i)*6,dy],'#93eced88',2.4)
     }
     end()
   }
   const n=Ruins.nest;
   if(dist(n,me)<1400){
     dot(n.x,n.y,386,'#32203d80');
     silkWeb(n.x,n.y,370,.27);
     for(const [i,t] of Ruins.cocoons.entries()){
       if(me.silk.includes(i))continue;
       silkWeb(t.x,t.y,87,.66);at(t.x,t.y,1,i*.53);
       oval(0,0,22,33,'#bdaece','#392b48',3);
       for(let j=-2;j<=2;j++)line([-16,j*10+5,16,j*10-5],'#f4edff',5);
       if(s.queenDead)star(8,-16,11,'#ffdc75');
       end()
     }
   }
   for(const w of s.webs)silkWeb(w.x,w.y,94,.85);
   if(me.job===2&&!me.medal){
     at(Ruins.medal.x,Ruins.medal.y);amberLight(0,0,75,.8);coin();
     label('Medalion',0,-32,15);end()
   }
 }
 if(me.digging){
   const b=Forest.pickWall(me);
   for(const t of Ruins.near(me))if(Ruins.soft(t.col,t.row)){
     const selected=t===b;
     box(t.x-32,t.y-32,64,64,10,selected?'#facd5644':'#c3a5761a',selected?'#ffde72':'#a97f5b',selected?3:1.6);
     line([t.x+7,t.y-22,t.x-5,t.y-3,t.x+5,t.y+6,t.x-8,t.y+22],'#ad805b',3)
   }
 }
}
function expeditionActors(s,p){
 if(p.pet){
   wildAnimal(p.pet);
   at(p.pet.x,p.pet.y,1,p.pet.angle);line([3,-15,3,15],'#38eee3',5);end()
 }
 if(p.float){
   const f=p.float,ready=f.bite<=s.time;
   const y=f.y+Math.sin(T*(ready?17:4))*(ready?5:2);
   const side=f.x>=p.x?1:-1;
   line([p.x,p.y,p.x+side*58,p.y-38],brown,7);
   line([p.x,p.y-2,p.x+side*58,p.y-40],'#eeab54',2.5);
   line([p.x+side*58,p.y-38,f.x,y],'#fff4d9',1.8);
   oval(f.x,f.y+4,ready?26:14,8,null,'#fffbea',2);dot(f.x,y,7,'#f03735','#f8f6df',3);
   if(ready)label('!',f.x,y-29,29,'#ffe37a','center',5)
 }
}
function nightShade(s,p){
 const time=s.time%300;
 const darkness=clamp(Math.min((time-162)/30,(300-time)/23),0,1);
 if(!darkness)return;
 const radius=(p.torch?390:205)*Z;
 shadeScreen('night',darkness,36,radius,'#1f184312','#0d10339e');
 at(W/2,H/2,Z);c.translate(-p.x,-p.y);c.globalAlpha=darkness;
 for(const t of [camp,...s.build.filter(b=>b.mode===4||b.mode===26)]){
   if(dist(t,p)<1400)amberLight(t.x,t.y,167,.52)
 }
 if(p.torch){at(p.x,p.y,1,p.angle);embers(15,-26,.72);end()}
 end()
}
