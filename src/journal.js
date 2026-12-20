'use strict';
const pinIcons={pin:'Flaga',home:'Dom',shrine:'Runa',boss:'Wróg',treasure:'Skarb',garden:'Plony'};
const mapLayer=p=>Ruins.layer(p);
const surfacePoint=p=>Ruins.below(p)?Ruins.up(p):p;
const tileIndex=p=>{
 const t=surfacePoint(p);
 return Math.floor((t.x/Forest.span+.5)*120)+120*Math.floor((t.y/Forest.span+.5)*120)
};
let chart;
function initChart(saved){
 const pins=(saved?.pins||[]).filter(t=>t&&Number.isFinite(t.x)&&Number.isFinite(t.y)&&Object.hasOwn(pinIcons,t.icon)&&typeof t.name==='string').slice(0,60);
 // Old expanded charts covered 8400 units, centred on the same origin.
 const migrate=Ruins.expanded&&Ruins.legacyGrid&&!saved?.span;
 const cell=i=>Math.floor(60+(i%120-59.5)*.7)+120*Math.floor(60+(Math.floor(i/120)-59.5)*.7);
 chart={pins,last:-1,maps:[0,1,2,3].map(i=>({seen:new Set((saved?.maps?.[i]||[]).map(j=>migrate?cell(j):j)),mask:null}))}
}
initChart();
function chartSave(){return {span:Forest.span,pins:chart.pins,maps:chart.maps.map(layer=>[...layer.seen])}}
function known(t){return !!t&&chart.maps[mapLayer(t)].seen.has(tileIndex(t))}
function explore(p){
 const layer=mapLayer(p),index=tileIndex(p),key=index+layer*14400+(p.seals?.length===4?57600:0);
 const lookout=p.deck&&s.plus?.floors.some(b=>b.tower&&dist(b,p)<122);
 if(chart.last===key&&chart.lookout===lookout)return;
 chart.lookout=lookout;
 chart.last=key;
 const m=chart.maps[layer],radius=(layer?278:lookout?1480:495)*120/Forest.span*(p.seals?.length===4?1.35:1);
 for(let i=-Math.floor(radius);i<=radius;i++)for(let j=-Math.floor(radius);j<=radius;j++){
   if(Math.hypot(i,j)>radius||index%120+i<0||index%120+i>=120)continue;
   const cell=index+i+j*120;
   if(cell<0||cell>=14400||m.seen.has(cell))continue;
   m.seen.add(cell);
   if(m.mask)reveal(m.mask,cell)
 }
}
function reveal(canvas,cell){
 const brush=canvas.getContext('2d');
 brush.globalCompositeOperation='destination-out';brush.fillStyle='#000';
 brush.beginPath();brush.arc(cell%120*10+5,Math.floor(cell/120)*10+5,9,0,Math.PI*2);brush.fill()
}
function fog(p,mini){
 const m=chart.maps[mapLayer(p)];
 if(!m.mask){
   m.mask=offscreen(1200,1200,()=>{
     const g=c.createLinearGradient(0,0,900,1200);
     g.addColorStop(0,'#1c3440');g.addColorStop(1,'#182433');
     c.fillStyle=g;c.fillRect(0,0,1200,1200);
     for(let i=0;i<1200;i+=100){
       line([i,0,i,1200],'#92bad611',2);line([0,i,1200,i],'#92bad611',2);
       for(let j=0;j<1200;j+=100)dot(i,j,3,'#a9d8e528')
     }
   });
   for(const cell of m.seen)reveal(m.mask,cell)
 }
 const size=mini?320:1200;
 c.drawImage(m.mask,0,0,size,size);
 for(const t of chart.pins)if(Ruins.same(t,p)){
   const q=surfacePoint(t);
   at(size*(.5+q.x/Forest.span),size*(.5+q.y/Forest.span),mini?.24:1.55/Math.sqrt(atlasZoom));landmark(t.icon);
   if(!mini)label(t.name,0,29,14,'#fff0b0','center',4);end()
 }
 huntMap(p,mini,size);
 teamMarkers(p,mini,size);
 const q=surfacePoint(p);
 at(size*(.5+q.x/Forest.span),size*(.5+q.y/Forest.span),mini?.27:1/Math.sqrt(atlasZoom),p.angle);
 poly([18,0,-12,-12,-7,0,-12,12],'white',ink,3);end()
}
function pinPanel(p){
 const options=Object.entries(pinIcons).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
 return '<div class="pinPanel"><input id="pinName" maxlength="24" placeholder="Nazwa znacznika" aria-label="Nazwa znacznika"><select id="pinIcon" aria-label="Ikona">'+options+'</select><button id="pinHere">Dodaj tutaj</button></div><div id="pinList"></div>'
}
function wirePins(p){
 $('#pinHere').onclick=()=>savePin(s.players[id]);
 for(const t of chart.pins){
   const row=document.createElement('div');row.className='pinRow';
   const go=document.createElement('button'),remove=document.createElement('button');
   go.textContent=pinIcons[t.icon]+' · '+t.name+(t.cave?' · Jaskinia':Ruins.same(t,p)?'':' · '+floorTitles[Ruins.layer(t)]);
   go.onclick=()=>startTrip('pin',t,t.name);
   remove.textContent='×';remove.title='Usuń znacznik';
   remove.onclick=()=>{chart.pins.splice(chart.pins.indexOf(t),1);if(waypoint&&(waypoint.trip?.key===t||dist(waypoint,t)<1))waypoint=null;dialog('atlas')};
   row.append(go,remove);$('#pinList').append(row)
 }
}
function savePin(t){
 if(chart.pins.length>=60){notify('Masz już 60 znaczników');return}
 const icon=$('#pinIcon').value,name=$('#pinName').value.trim().slice(0,24)||pinIcons[icon];
 chart.pins.push({x:t.x,y:t.y,cave:t.cave,name,icon});dialog('atlas')
}
function mapClick(t){
 if(!$('#pinName').value.trim()){
   const p=s.players[id],reach=clamp(150/Math.sqrt(atlasZoom),70,150);
   const nearby=q=>Ruins.same(q,t)&&dist(q,t)<reach;
   const purse=p.purses?.find(nearby);
   if(purse){startTrip('purse',purse.id,'Sakiewka');return true}
   if(online){
     const members=Object.values(s.players);
     const rally=members.find(a=>a.signal?.until>s.time&&nearby(a.signal));
     if(rally){startTrip('signal',rally.id,signalStyles[rally.signal.kind].title);return true}
     const ally=members.find(a=>a.id!==id&&!a.dead&&nearby(a));
     if(ally){startTrip('ally',ally.id,ally.name);return true}
   }
 }
 if(!known(t)){notify('Odkryj ten teren podczas wyprawy');return true}
 if($('#pinName').value.trim()){savePin(t);return true}
 const marker=chart.pins.find(q=>Ruins.same(q,t)&&dist(q,t)<108);
 if(marker){startTrip('pin',marker,marker.name);return true}
 return false
}
