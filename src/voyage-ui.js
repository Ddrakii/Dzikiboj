'use strict';
const voyageUI = (() => {
 const skills=gameAPI.Skills;
 const medals={
   blade:'M7 25 22 5 28 4 28 11 11 27ZM5 16 17 28M4 29 9 23',
   bow:'M4 5Q33 0 27 28L4 5ZM4 28 25 7M15 7H25V17',
   shield:'M16 3 28 8V15Q27 24 16 30Q5 24 4 15V8ZM16 4V28',
   hammer:'M4 10 12 3 29 17 22 24ZM14 14 4 27 7 30 18 18',
   leaf:'M6 24Q0 6 29 3Q27 30 6 24ZM4 29 22 10M13 18 13 12M13 18H20'
 };
 function skillPanel(p){
   const points=skills.points(p);
   const branches=skills.paths.map(path=>{
     const icon='<svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+medals[path.icon]+'"/></svg>';
     const buttons=path.nodes.map(node=>{
       const active=skills.has(p,node.key), locked=node.parent&&!skills.has(p,node.parent);
       const status=active?'✓ Aktywne':locked?'Wymaga · '+path.nodes[0].name:points?'Odblokuj · 1 pkt':'Brak punktów';
       return '<button class="perk '+(active?'active':locked?'locked':'')+'" data-order="skill:'+node.key+'" '+(active||locked||!points?'disabled':'')+'><b>'+node.name+'</b><span>'+node.effect+'</span><small>'+status+'</small></button>'
     });
     return '<section style="--path:'+path.color+'"><header>'+icon+path.name+'</header>'+buttons[0]+'<div class="fork"></div><div class="leaves">'+buttons.slice(1).join('')+'</div></section>'
   }).join('');
   return '<div class="packTop"><h2>Drzewko umiejętności</h2><button class="closeSub" aria-label="Wróć do gry">×</button></div>'+
     '<div class="pointLine"><b>Poziom '+p.level+'</b><span>'+p.xp+' / '+(60*p.level)+' PD</span><strong>Wolne punkty · '+points+'</strong></div>'+
     '<p>Każdy awans daje 1 punkt. Wybierz pierwszą zdolność, aby otworzyć dwie kolejne. Możesz rozwijać kilka ścieżek.</p>'+
     '<div class="skillForest">'+branches+'</div>'
 }
 function course(t){
   waypoint={x:t.x,y:t.y,name:t.name};
   resume();notify('Kurs · '+t.name)
 }
 function shipyard(p){
   return harbourUI.panel(p)
 }
 function drawChart(p,ctx,mini){
   const old=c;c=ctx;
   const sea=Forest.sea,w=c.canvas.width,h=c.canvas.height;
   const scale=mini?w/3100:w/12000;
   const x0=mini?clamp(p.x,-4450,4450):0,y0=mini?clamp(p.y,6740,8270):7550;
   c.save();c.resetTransform();c.fillStyle='#175e84';c.fillRect(0,0,w,h);
   at(w/2,h/2,scale);c.translate(-x0,-y0);
   for(let j=5800;j<10000;j+=500)line([-6000,j,6000,j],'#93d5ea22',2/scale);
   for(let j=-6000;j<=6000;j+=500)line([j,5000,j,10000],'#93d5ea22',2/scale);
   const coast=[-6000,4800];
   for(let x=-6000;x<=6000;x+=65)coast.push(x,sea.shore(x));
   coast.push(6000,4800);poly(coast,'#739b4a','#edd494',55);
   const channel=[];
   for(let y=4840;y<=6060;y+=20)channel.push(Forest.landscape.river(y),y);
   line(channel,'#175e84',Forest.landscape.streams[0].radius*2);
   for(const t of sea.islands){
     if(!sea.known(p,t))continue;
     const n=mini?48:120;
     poly(seaContour(sea,t,70,n),'#2d96ac');
     poly(seaContour(sea,t,32,n),'#63c7c4');
     poly(seaContour(sea,t,0,n),'#f8d98c','#fff0b2',13);
     poly(seaContour(sea,t,-34,n),t.style==='reef'?'#9ac453':'#78b455');
     if(!mini)for(const o of t.props)dot(o.x,o.y,o.palm?29:19,o.palm?'#39794b':'#867c60');
   }
   harbourUI.mist(p);
   for(const w of sea.whirlpools){
     if(dist(p,w)>960&&!p.logbook?.fog[Math.floor((w.y-5500)/400)*32+Math.floor((w.x+6000)/400)])continue;
     at(w.x,w.y,1);
     dot(0,0,w.r*.65,'#122c50','#6bd3e1',16);
     const curve=[];
     for(let j=0;j<=32;j++){
       const a=j*.34*w.spin,d=w.r*.017*j;
       curve.push(d*Math.cos(a),d*Math.sin(a))
     }
     line(curve,'#b3f6f7',18);
     end()
   }
   for(const q of s.sharks||[])if(q.hp!==0&&dist(q,p)<850){
     at(q.x,q.y,1,q.angle);
     poly([-74,-53,93,0,-74,53,-44,0],'#ff845f','#662b2d',15);
     end()
   }
   harbourUI.marks(p,scale);
   if(waypoint){
     c.setLineDash([80,70]);line([p.x,p.y,waypoint.x,waypoint.y],'#ffe186',3/scale);c.setLineDash([]);
     dot(waypoint.x,waypoint.y,110,null,'#fff7ab',3/scale)
   }
   for(const t of sea.islands){
     if(!sea.known(p,t))continue;
     const done=p.islandLoot?.includes(t.id);
     dot(t.x,t.y,t.bound<300?96:125,done?'#227354':'#493b2d',done?'#89ffbd':'#ffe393',22);
     label(done?'✓':String(t.id+1),t.x,t.y,t.bound<300?132:157,done?'#abffd6':'#ffdf81','center',0)
   }
   label('PRZYSTAŃ',0,5810,150,'#fff4bf','center',35);
   for(const q of Object.values(s.players))if(q.y>5500&&!Ruins.below(q)&&!q.dead){
     at(q.x,q.y,1,q.sailing?q.course:q.angle);
     poly([126,0,-94,-80,-54,0,-94,80],q===p?'#fff':'#8af5ff',ink,24);end()
   }
   end();c.restore();c=old
 }
 function seaPanel(p){
   const sea=Forest.sea;
   const routes=sea.islands.filter(t=>sea.known(p,t)).map(t=>'<button data-isle="'+t.id+'"><b>'+(t.id+1)+' · '+t.name+'</b><small>'+(p.islandLoot?.includes(t.id)?'✓ Skarb zabrany':meters(p,t))+'</small></button>');
   return '<div class="packTop"><h2>Morze Południowe</h2><button class="closeSub" aria-label="Zamknij">×</button></div>'+
     '<canvas id="seaChart" width="1200" height="410"></canvas><div class="navChoices"><button id="sailHome">Przystań · '+meters(p,sea.port)+'</button><button data-nav="journal">Wyprawa · F</button></div><h3>Odkryte wyspy · '+routes.length+' / 10</h3>'+
     '<div class="isleRoutes">'+routes.join('')+'</div><p>◇ rafa · ⚓ wrak · ☠ piraci · × skarb · spirala oznacza wir. Płyń przez mgłę, żeby odkryć wyspy.</p>'
 }
 function wire(p){
   if($('#seaRoute'))$('#seaRoute').onclick=()=>course(Forest.sea.port);
   if($('#seaChart')){
     const chart=$('#seaChart');
     drawChart(p,chart.getContext('2d'),false);
     chart.onclick=e=>{
       const r=chart.getBoundingClientRect();
       const point={x:(e.clientX-r.left)/r.width*12000-6000,y:(e.clientY-r.top)/r.height*4100+5500};
       const t=Forest.sea.nearest(point)?.t;
       if(t&&Forest.sea.known(p,t))course(t);else if(dist(point,Forest.sea.port)<680)course(Forest.sea.port)
     };
     $('#sailHome').onclick=()=>course(Forest.sea.port);
     for(const btn of document.querySelectorAll('[data-isle]'))btn.onclick=()=>course(Forest.sea.islands[+btn.dataset.isle])
   }
   harbourUI.wire(p);
 }
 return {skillPanel,shipyard,seaPanel,wire,drawChart}
})();
