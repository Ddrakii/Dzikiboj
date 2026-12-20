'use strict';
// Same input trace and room seed over the two production transports.
// Count payload bytes after compression, excluding handshakes and headers.
const createServer = require('../server.js');
const { receiver } = require('../src/net/delta.js');
const http = require('node:http');
const zlib = require('node:zlib');
const WS = require('ws');
const sleep = n => new Promise(resolve => setTimeout(resolve, n));
const now = () => performance.now();
const median = values => values.sort((a,b)=>a-b)[Math.floor(values.length/2)];
async function trial(modern, count) {
  const server = createServer(()=>42);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const host = '127.0.0.1:'+server.address().port;
  const close = [], pending = new Map(), delays = [];
  let active = false, bytes = 0, frames = 0;
  async function join(index) {
    const rx = receiver();
    let id, send;
    await new Promise((resolve,reject)=>{
      function read(msg) {
        const s = rx.read(msg);
        if (!s) throw Error('missing baseline');
        if (msg.id) { id = msg.id;resolve();return; }
        if (!active) return;
        frames++;
        const name = s.players[id].name;
        if(pending.has(name)) {
          delays.push(now()-pending.get(name));pending.delete(name);
        }
      }
      if(modern) {
        const socket = new WS('ws://'+host+'/socket?v=2&flow=1&room=bench');
        socket.on('error',reject);
        close.push(()=>socket.terminate());
        socket.on('message',buf=>{
          if(active)bytes+=buf.length;
          const frame=JSON.parse(buf);
          read(frame);
          socket.send(JSON.stringify({ack:frame.seq}));
        });
        send = body=>socket.send(body);
      } else {
        const req = http.get('http://'+host+'/events?room=bench',{headers:{'accept-encoding':'gzip'}},res=>{
          res.on('data',buf=>{if(active)bytes+=buf.length});
          let data='';
          const input=res.pipe(zlib.createGunzip());
          input.setEncoding('utf8');
          input.on('data',part=>{
            data+=part;
            for(let k;(k=data.indexOf('\n\n'))>=0;){
              const msg=JSON.parse(data.slice(6,k));data=data.slice(k+2);
              if(msg.token)send=body=>fetch('http://'+host+'/input',{method:'POST',headers:{Authorization:'Bearer '+msg.token},body});
              read(msg);
            }
          });
        });
        req.on('error',reject);close.push(()=>req.destroy());
      }
    });
    return i=>{
      const username='T'+index+'-'+i;
      pending.set(username,now());
      return send(JSON.stringify({username,x:i%2?1:-1,y:0,a:i/10,mode:0}));
    };
  }
  try {
    const peers = await Promise.all(Array.from({length:count},(_,i)=>join(i)));
    await sleep(600);
    const start=now();active=true;
    for(let i=0;i<24;i++) {
      await Promise.all(peers.map(send=>send(i)));
      await sleep(Math.max(0,start+(i+1)*200-now()));
    }
    active=false;
    const duration=(now()-start)/1000;
    console.log(JSON.stringify({transport:modern?'WS':'SSE gzip',peers:count,
      KBpsPerPlayer:+(bytes/1000/duration/count).toFixed(2),Hz:+(frames/duration/count).toFixed(1),
      inputEchoMedianMs:Math.round(median(delays)),confirmed:delays.length,total:24*count}));
  } finally {active=false;close.forEach(f=>f());server.closeAllConnections();server.close()}
}
(async()=>{for(const players of [1,3])for(const modern of [false,true])await trial(modern,players)})();
