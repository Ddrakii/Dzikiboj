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
const publisher=require('./src/net/broadcast.js');
let WebSocketServer;
try { ({WebSocketServer}=require('ws')); }
catch (error) { if(error.code!=='MODULE_NOT_FOUND')throw error; }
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
 function admission(name){
   if(!name||!/^[a-zA-Z0-9_-]{1,24}$/.test(name))return 400;
   const room=rooms.get(name);
   if(room?room.users.size>=8:rooms.size>=8)return 503;
   return 0
 }
 function join(name,delta,transport){
   if(!rooms.has(name)){
     const g=spare||makeGame(newSeed());
     spare=null;
     rooms.set(name,{name,g,inputs:{},users:new Set()})
   }
   const room=rooms.get(name),id=randomUUID(),token=randomUUID();
   const user={room,id,token,seen:Date.now(),at:Date.now(),delta,...transport};
   room.g.join(id,'Gracz '+(room.users.size+1));
   room.users.add(user);clients.set(token,user);
   if(delta){
     room.feed ||= publisher();
     room.feed.publish(room.g.s);
     user.seq=room.feed.seq;
     if(user.flow){
       user.pending=[user.seq];
       user.lastSent=room.feed.state
     }
   }
   return user
 }
 function welcome({room,delta,id,token,socket}){
   const identity=socket?{id}:{id,token};
   return delta?room.feed.encode(0,identity):JSON.stringify({state:room.g.s,...identity})
 }
 function acknowledge(user,seq){
   if(!user.flow||!Number.isSafeInteger(seq)||seq>user.seq)return;
   while(user.pending.length&&user.pending[0]<=seq)user.pending.shift()
 }
 function input(user,u){
   const {room,id}=user,p=room.g.s.players[id];
   const next=mergeInput(u,room.inputs[id],Forest.items);
   if(!next)return 400;
   if(!p)return 410;
   acknowledge(user,u.ack);
   room.inputs[id]=next;
   if(looks.valid(u.look))p.look=looks.clean(u.look);
   if(typeof u.username==='string')p.name=u.username.trim().slice(0,16)||'Gracz';
   user.at=user.seen=Date.now();
   return 204
 }
 function json(req,res,body){
   res.setHeader('Content-Type','application/json');
   if(body.length<800||!acceptsGzip(req))return res.end(body);
   res.setHeader('Content-Encoding','gzip');
   res.end(zlib.gzipSync(body,{level:1}))
 }
 function acceptsGzip(req){
   const accept=req.headers['accept-encoding']||'';
   return /\bgzip\b/i.test(accept)&&!/gzip\s*;\s*q=0(?:\.0*)?\s*(?:,|$)/i.test(accept)
 }
 function broadcast(room){
   if(room.feed)room.feed.publish(room.g.s);
   let legacy;
   for(const user of room.users){
     const {res,output,socket}=user;
     // A tunnel room can contain both polling and WebSocket clients.
     if(!socket&&!output)continue;
     // A reverse proxy can drain our socket while a browser is still behind.
     // Cap unconfirmed updates per recipient, never stall the whole room.
     if(user.flow&&user.pending.length>=3)continue;
     if(socket){
       if(socket.readyState!==1||socket.bufferedAmount>32768)continue;
     }else if(res.writableNeedDrain||output.writableNeedDrain)continue;
     const packet=user.delta?room.feed.encode(user.seq,null,user.lastSent):
       (legacy ||= JSON.stringify({state:room.g.s}));
     if(socket)socket.send(packet);
     else output.write('data: '+packet+'\n\n');
     if(user.delta)user.seq=room.feed.seq;
     if(user.flow){
       user.pending.push(user.seq);
       user.lastSent=room.feed.state
     }
   }
 }
 const server=http.createServer((req,res)=>{
   function reply(status,body=''){res.writeHead(status);res.end(body)}
   const url=new URL('http://game.local'+req.url);
   const name=url.searchParams.get('room');
   const delta=url.searchParams.get('v')==='2';
   res.setHeader('Cache-Control','no-store');
   res.setHeader('Cross-Origin-Resource-Policy','same-origin');
   res.setHeader('Referrer-Policy','no-referrer');
   if(invite){
     if(url.pathname==='/state'||url.pathname==='/leave'){
       const peer=clients.get(req.headers.authorization?.replace(/^Bearer /,''));
       if(!peer||peer.socket||req.method!=='POST')return reply(403);
       if(url.pathname==='/leave'){leave(peer);return reply(204)}
       peer.seen=Date.now();
       const since=Number(url.searchParams.get('since'));
       return json(req,res,peer.delta?peer.room.feed.encode(Number.isSafeInteger(since)?since:0):
         JSON.stringify({state:peer.room.g.s}))
     }
     if(url.pathname!=='/input'&&name!==invite)return reply(404)
   }
   if(req.method==='GET'&&url.pathname==='/'){
     res.setHeader('Content-Type','text/html; charset=utf-8');return reply(200,page)
   }
   if(invite?req.method==='POST'&&url.pathname==='/join':req.method==='GET'&&url.pathname==='/events'){
     const error=admission(name);
     if(error)return reply(error);
     if(invite)return json(req,res,welcome(join(name,delta,{})));
     const gzip=acceptsGzip(req);
     res.writeHead(200,{'Content-Type':'text/event-stream','Connection':'keep-alive','X-Accel-Buffering':'no',
       'Cache-Control':'no-store, no-transform',Vary:'Accept-Encoding',...(gzip?{'Content-Encoding':'gzip'}:{})});
     const output=gzip?zlib.createGzip({level:1,flush:zlib.constants.Z_SYNC_FLUSH}):res;
     if(gzip){output.on('error',()=>res.destroy());output.pipe(res)}
     const user=join(name,delta,{res,output,flow:delta&&url.searchParams.get('flow')==='1'});
     res.on('close',()=>{if(gzip)output.destroy();leave(user)});
     output.write('data: '+welcome(user)+'\n\n');
     return
   }
   if(req.method==='POST'&&url.pathname==='/input'){
     const user=clients.get(req.headers.authorization?.replace(/^Bearer /,''));
     if(!user||user.socket)return reply(403);
     let data='';
     req.setEncoding('utf8');
     req.on('data',d=>{if(data.length<1024)data+=d});
     req.on('end',()=>{
       if(data.length>1024)return reply(413);
       let u;
       try{u=JSON.parse(data)}catch{return reply(400)}
       reply(input(user,u))
     });return
   }
   reply(404)
 });
 if(WebSocketServer){
   const ws=new WebSocketServer({noServer:true,maxPayload:2048,clientTracking:false});
   server.on('upgrade',(req,socket,head)=>{
     const url=new URL('http://game.local'+req.url),name=url.searchParams.get('room');
     // Browser clients must originate from the same host as the game.
     const origin=req.headers.origin;
     if(url.pathname!=='/socket'||(invite&&name!==invite)||admission(name)||
       (origin&&origin!=='https://'+req.headers.host&&origin!=='http://'+req.headers.host)){
       socket.destroy();return
     }
     ws.handleUpgrade(req,socket,head,channel=>{
       const user=join(name,true,{socket:channel,flow:url.searchParams.get('flow')==='1'});
       channel.on('error',()=>channel.terminate());
       channel.on('close',()=>leave(user));
       channel.on('message',(data,binary)=>{
         if(binary)return channel.close(1003);
         let msg;
         try{msg=JSON.parse(data.toString())}catch{return channel.close(1007)}
         if(msg?.resync===true){
           user.seq=0;user.lastSent=null;
           if(user.flow)user.pending.length=0;
           return
         }
         if(msg?.ack!=null){acknowledge(user,msg.ack);return}
         if(Number.isFinite(msg?.ping)){
           channel.send(JSON.stringify({pong:msg.ping}));return
         }
         if(input(user,msg)!==204)channel.close(1008)
       });
       channel.send(welcome(user))
     })
   })
 }
 let step=0,send=false;
 const advance=fixedClock(dt=>{
  step++;
  if(step%2===0)send=true;
  for(const room of rooms.values()){
   for(const user of room.users){
     if((invite||user.socket)&&Date.now()-user.seen>20000){user.socket?.terminate();leave(user);continue}
     if(Date.now()-user.at>1100)delete room.inputs[user.id]
   }
   room.g.tick(dt,room.inputs)
  }
 });
 const timer=setInterval(()=>{
   send=false;
   advance(performance.now());
   if(send)for(const room of rooms.values())broadcast(room)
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
