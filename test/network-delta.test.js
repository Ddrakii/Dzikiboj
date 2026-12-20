'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const publisher = require('../src/net/broadcast.js');
const { receiver } = require('../src/net/delta.js');
const server = require('../server.js');
const forest = require('../src/world.js');
const predict = require('../src/net/predict.js');
const ws = require('ws');
const json = x => JSON.parse(JSON.stringify(x));

test('nested changes: append, remove, null, deletion and fresh player on an existing baseline', () => {
  const s = { players:{ a:{ x:0,y:0,slots:[0,null,5],extra:{x:true} } }, mobs:[], build:[] };
  const pub = publisher(), a = receiver(), b = receiver();
  pub.publish(s);
  const original = a.read(JSON.parse(pub.encode(0,{id:'a'})));
  const before = json(s);
  s.players.a.slots.splice(0,1);
  delete s.players.a.extra;
  s.players.b = { x:70,y:20 };
  s.build.push({hp:1,items:[2,3]});
  pub.publish(s);
  const second = b.read(JSON.parse(pub.encode(0,{id:'b'})));
  assert.deepEqual(second,s);
  s.build[0].items[1]=0;
  s.players.a.slots.length=0;
  s.players.b=null;
  pub.publish(s);
  assert.deepEqual(a.read(JSON.parse(pub.encode(a.seq))),s);
  assert.deepEqual(b.read(JSON.parse(pub.encode(b.seq))),s);
  assert.deepEqual(second.build[0].items,[2,3]);
  assert.deepEqual(original,before);
  for (let i=0;i<12;i++) { s.time=i;pub.publish(s); }
  assert.equal(a.read(JSON.parse(pub.encode(pub.seq-1))),null);
  const reset = JSON.parse(pub.encode(a.seq));
  assert.ok(reset.state);
  assert.deepEqual(a.read(reset),s);
});

test('far monsters, health, identity, approaching party members and independent snapshots', () => {
  const s={time:1,players:{a:{x:0,y:0}},mobs:[{id:2,x:5000,y:0,hp:3},{id:4,x:50,y:0,hp:20}]};
  const pub=publisher(),rx=receiver();
  const next=()=>{ s.time++;pub.publish(s);return rx.read(JSON.parse(pub.encode(rx.seq))); };
  next();s.mobs[0].x+=8;s.mobs[1].x+=10;
  assert.deepEqual(next().mobs.map(m=>m.x),[5000,60]);
  s.players.b={x:5100,y:20};
  assert.equal(next().mobs[0].x,5008);
  delete s.players.b;s.mobs[0].hp=0;
  assert.equal(next().mobs[0].hp,0);
  s.mobs.shift();assert.deepEqual(next().mobs,s.mobs);
});

test('local walk starts before remote response, respects walls, plateaus and correction bound', () => {
  const g=forest.createNew(42),p=g.join('me','Local'),f=forest.makeForest(g.layout);
  const predictWalk=predict(f,g.layout,g.nodes);
  const frame={players:{me:{...p}}},input={x:1,y:0};
  for(let i=0;i<12;i++)predictWalk(frame,g.s,'me',input,.016,100);
  assert.ok(frame.players.me.x>0 && frame.players.me.x<=29);
  assert.equal(p.x,0);
  const stopped={players:{me:{...p}}};
  p.dead=1;predictWalk(stopped,g.s,'me',input,.016,100);
  assert.equal(stopped.players.me.x,0);
  p.dead=0;g.s.build.push({mode:3,x:54,y:0,r:32,hp:100});
  for(let i=0;i<12;i++)predictWalk(stopped,g.s,'me',input,.016,100);
  assert.ok(stopped.players.me.x<.5);
});

test('WebSocket sync, resync, room isolation and authenticated input fallback', {timeout:14000}, async t=>{
  const srv=server(()=>42,seed=>forest.create(seed));
  await new Promise(done=>srv.listen(0,'127.0.0.1',done));
  const host='127.0.0.1:'+srv.address().port;
  const clients=[];
  t.after(()=>{for(const socket of clients)socket.terminate();srv.closeAllConnections();srv.close()});
  async function join(room) {
    const socket=new ws('ws://'+host+'/socket?v=2&room='+room);
    clients.push(socket);
    const queue=[],waiters=[];
    socket.on('message',buf=>{
      const msg=JSON.parse(buf);
      if(waiters.length)waiters.shift()(msg);else queue.push(msg);
    });
    const read=()=>queue.length?Promise.resolve(queue.shift()):new Promise(resolve=>waiters.push(resolve));
    const first=await read(),rx=receiver();
    assert.ok(first.id && !first.token);
    return {read,rx,socket,id:first.id,state:rx.read(first)};
  }
  const a=await join('a'),b=await join('a'),c=await join('c');
  assert.equal(Object.keys(b.state.players).length,2);
  assert.equal(Object.keys(c.state.players).length,1);
  a.socket.send(JSON.stringify({x:1,y:0,a:.5,mode:0,username:'Test'}));
  async function until(user,check) {
    for(let i=0;i<32;i++){
      const msg=await user.read();
      assert.equal(msg.token,undefined);
      const state=user.rx.read(msg);
      assert.ok(state);
      if(check(state,msg))return;
    }
    assert.fail('Timed out waiting for shared state');
  }
  await until(b,s=>s.players[a.id].name==='Test'&&s.players[a.id].x>0);
  b.socket.send(JSON.stringify({resync:true}));
  await until(b,(_,msg)=>msg.state);
  a.socket.close();
  await until(b,s=>!s.players[a.id]);
});

test('slow WebSocket stops after three frames and catches up in one diff without delaying peers', {timeout:10000}, async t=>{
  const srv=server(()=>42,seed=>forest.create(seed));
  await new Promise(done=>srv.listen(0,'127.0.0.1',done));
  const url='ws://127.0.0.1:'+srv.address().port+'/socket?v=2&flow=1&room=backlog';
  const slow=new ws(url),fast=new ws(url),rx=receiver();
  t.after(()=>{slow.terminate();fast.terminate();srv.closeAllConnections();srv.close()});
  const log=[];
  let live=0;
  await new Promise((resolve,reject)=>{
    slow.on('error',reject);fast.on('error',reject);
    slow.on('message',buf=>{
      const m=JSON.parse(buf);
      assert.ok(rx.read(m));
      log.push(m);
      if(log.length===4)resolve();
    });
    fast.on('message',buf=>{
      const m=JSON.parse(buf);
      fast.send(JSON.stringify({ack:m.seq}));
      if(++live===18){
        assert.equal(log.length,3);
        slow.send(JSON.stringify({ack:log[2].seq}));
      }
    });
  });
  assert.ok(live>=18);
  assert.equal(log[3].base,log[2].seq);
  assert.ok(log[3].seq-log[2].seq>8);
  assert.equal(log[3].changes.length,1);
});

test('relay delta polling respects invite and requested frame', {timeout:10000}, async t=>{
  const srv=server(()=>42,seed=>forest.create(seed),'testInvite');
  await new Promise(done=>srv.listen(0,'127.0.0.1',done));
  t.after(()=>{srv.closeAllConnections();srv.close()});
  const base='http://127.0.0.1:'+srv.address().port;
  const post=(path,token)=>fetch(base+path,{method:'POST',headers:{Authorization:'Bearer '+token}});
  assert.equal((await post('/join?room=wrong&v=2')).status,404);
  const first=await (await post('/join?room=testInvite&v=2')).json();
  const rx=receiver();rx.read(first);
  const peer=new ws(base.replace('http:', 'ws:')+'/socket?room=testInvite&v=2');
  t.after(()=>peer.terminate());
  const second=receiver();
  await new Promise((resolve,reject)=>{
    peer.on('error',reject);
    peer.on('message',buf=>{
      const state=second.read(JSON.parse(buf));
      if(state.time>0&&second.seq>2&&Object.keys(state.players).length===2)resolve();
    });
  });
  await new Promise(r=>setTimeout(r,160));
  const patch=await (await post('/state?since='+rx.seq,first.token)).json();
  assert.ok(patch.changes);
  assert.ok(rx.read(patch).time>0);
  assert.equal((await post('/leave',first.token)).status,204);
  assert.equal((await post('/state?since=1',first.token)).status,403);
});
