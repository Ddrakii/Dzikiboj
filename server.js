'use strict';
// Gra kooperacyjna przez LAN lub serwer online. Klient przesyła tylko komendy gracza.
const http=require('node:http');
const zlib=require('node:zlib');
const {randomUUID,randomBytes}=require('node:crypto');
const fs=require('node:fs');
const os=require('node:os');
const looks=require('./src/looks.js');
const Forest=require('./src/world.js');
const fixedClock=require('./src/timer.js');
const { mergeInput } = require('./src/net/input.js');
const html=fs.readFileSync(__dirname+'/Dzikoboj.html');
function createServer(newSeed=()=>randomBytes(4).readUInt32LE(),makeGame=Forest.createNew,invite='',prewarm=false){
 const rooms=new Map(),clients=new Map();
 // Keep one fresh, unticked world ready on the hosted server. Never generate
 // a spare while someone is playing or recycle the state of a closed room.
 let spare,prepareTimer;
 function prepare(){
   if(!rooms.size&&!spare)spare=makeGame(newSeed())
 }
 if(prewarm)prepare();
 const page=invite?Buffer.from(html.toString().replace('<html lang="pl">','<html lang="pl" data-poll>')):html;
 function leave(client){
   const {room,id,token}=client;
   if(!clients.delete(token))return;
   room.users.delete(client);delete room.g.s.players[id];delete room.inputs[id];
   if(!room.users.size)rooms.delete(room.name);
   if(prewarm&&!rooms.size&&server.listening){
     clearTimeout(prepareTimer);
     prepareTimer=setTimeout(prepare,1200);
     prepareTimer.unref()
   }
 }
 // Quick Tunnels do not forward SSE. Serve one compressed snapshot
 // per update to all peers, independently of their input requests.
 function snapshot(req,res,room,join){
   res.setHeader('Content-Type','application/json');
   const body=()=>JSON.stringify({state:room.g.s,...join});
   if(!/\bgzip\b/i.test(req.headers['accept-encoding']||''))return res.end(body());
   res.setHeader('Content-Encoding','gzip');
   if(join)return res.end(zlib.gzipSync(body(),{level:1}));
   if(room.stamp!==room.g.s.time){
     room.cached=zlib.gzipSync(body(),{level:1});room.stamp=room.g.s.time
   }
   res.end(room.cached)
 }
 function broadcast(room){
   // Only the handshake contains a player's private input token.
   const packet='data: '+JSON.stringify({state:room.g.s})+'\n\n';
   for(const {res,output} of room.users)if(!res.writableNeedDrain&&!output.writableNeedDrain)output.write(packet)
 }
 const server=http.createServer((req,res)=>{
   function reply(status,body=''){res.writeHead(status);res.end(body)}
   const url=new URL('http://game.local'+req.url);
   res.setHeader('Cache-Control','no-store');
   res.setHeader('Cross-Origin-Resource-Policy','same-origin');
   res.setHeader('Referrer-Policy','no-referrer');
   if(invite){
     if(url.pathname==='/state'||url.pathname==='/leave'){
       const peer=clients.get(req.headers.authorization?.replace(/^Bearer /,''));
       if(!peer||req.method!=='POST')return reply(403);
       if(url.pathname==='/leave'){leave(peer);return reply(204)}
       peer.seen=Date.now();return snapshot(req,res,peer.room)
     }
     if(url.pathname!=='/input'&&url.searchParams.get('room')!==invite)return reply(404)
   }
   if(req.method==='GET'&&url.pathname==='/'){
     res.setHeader('Content-Type','text/html; charset=utf-8');return reply(200,page)
   }
   if(invite?req.method==='POST'&&url.pathname==='/join':req.method==='GET'&&url.pathname==='/events'){
     const name=url.searchParams.get('room');
     if(!name||!/^[a-zA-Z0-9_-]{1,24}$/.test(name))return reply(400);
     if(!rooms.has(name)){
       if(rooms.size>=8)return reply(503);
       const g=spare||makeGame(newSeed());
       spare=null;
       rooms.set(name,{name,g,inputs:{},users:new Set()})
     }
     const room=rooms.get(name);
     if(room.users.size>=8)return reply(503);
     if(invite){
       const id=randomUUID(),token=randomUUID(),client={room,id,token,seen:Date.now(),at:Date.now()};
       room.g.join(id,'Gracz '+(room.users.size+1));room.users.add(client);clients.set(token,client);
       room.stamp=null;return snapshot(req,res,room,{id,token})
     }
     const gzip=/\bgzip\b/i.test(req.headers['accept-encoding']||'')&&!/gzip\s*;\s*q=0(?:\.0*)?\s*(?:,|$)/i.test(req.headers['accept-encoding']);
     res.writeHead(200,{'Content-Type':'text/event-stream','Connection':'keep-alive','X-Accel-Buffering':'no',
       'Cache-Control':'no-store, no-transform',Vary:'Accept-Encoding',...(gzip?{'Content-Encoding':'gzip'}:{})});
     const output=gzip?zlib.createGzip({level:1,flush:zlib.constants.Z_SYNC_FLUSH}):res;
     if(gzip){output.on('error',()=>res.destroy());output.pipe(res)}
     const id=randomUUID(),token=randomUUID(),client={room,id,token,res,output,at:Date.now()};
     room.g.join(id,'Gracz '+(room.users.size+1));room.users.add(client);clients.set(token,client);
     res.on('close',()=>{
       if(gzip)output.destroy();
       leave(client)

     });
     output.write('data: '+JSON.stringify({state:room.g.s,token,id})+'\n\n');
     return
   }
   if(req.method==='POST'&&url.pathname==='/input'){
     const user=clients.get(req.headers.authorization?.replace(/^Bearer /,''));
     if(!user)return reply(403);
     let data='';
     req.setEncoding('utf8');
     req.on('data',d=>{if(data.length<1024)data+=d});
     req.on('end',()=>{
       if(data.length>1024)return reply(413);
       let u;
       try{u=JSON.parse(data)}catch{return reply(400)}
       const {room,id}=user,p=room.g.s.players[id];
       const next=mergeInput(u,room.inputs[id],Forest.items);
       if(!next)return reply(400);
       if(!p)return reply(410);
       room.inputs[id]=next;
       if(looks.valid(u.look))p.look=looks.clean(u.look);
       if(typeof u.username==='string')p.name=u.username.trim().slice(0,16)||'Gracz';
       user.at=Date.now();reply(204)
     });return
   }
   reply(404)
 });
 let step=0,send=false;
 const advance=fixedClock(dt=>{
  step++;
  if(step%2===0)send=true;
  for(const room of rooms.values()){
   for(const user of room.users){
     if(invite&&Date.now()-user.seen>20000){leave(user);continue}
     if(Date.now()-user.at>1100)delete room.inputs[user.id]
   }
   room.g.tick(dt,room.inputs)
  }
 });
 const timer=setInterval(()=>{
   send=false;
   advance(performance.now());
   if(send&&!invite)for(const room of rooms.values())broadcast(room)
 },16);
 timer.unref();
 server.on('close',()=>{clearInterval(timer);clearTimeout(prepareTimer)});
 return server
}
module.exports=createServer;
if(require.main===module){
 const lan=process.argv.includes('--lan'),hosted=process.argv.includes('--hosted');
 const port=hosted?Number(process.env.PORT||8787):8787;
 const path=':8787/?room='+randomBytes(4).toString('hex');
 const server=createServer(undefined,undefined,'',hosted);
 server.on('error',e=>console.error('Nie udało się uruchomić serwera.',e.message));
 server.listen(port,lan||hosted?'0.0.0.0':'127.0.0.1',()=>{
   if(hosted){console.log('Dzikobój online · port '+port);return}
   console.log('\nDzikobój  |  Pokój dla maksymalnie 8 graczy\n');
   console.log('Na tym komputerze otwórz  http://127.0.0.1'+path);
   if(lan){
     for(const nic of Object.values(os.networkInterfaces()).flat()){
       if(nic.family==='IPv4'&&!nic.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(nic.address))
        console.log('W tej samej sieci otwórz  http://'+nic.address+path)
     }
   }
   console.log('\nZostaw to okno otwarte na czas gry. Ctrl+C zatrzymuje serwer.')
 })
}
