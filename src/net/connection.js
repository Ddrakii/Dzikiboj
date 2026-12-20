'use strict';
const { hasPending, markSent } = require('./input.js');

const { receiver } = require('./delta.js');

// The temporary relay cannot stream SSE. Ask for changes since the last
// confirmed frame when a browser or proxy cannot open a WebSocket.
function pollRoom(room, getToken, since){
 let stopped=false,timeout,failures=0;
 const channel={close(){
   if(stopped)return;
   stopped=true;clearTimeout(timeout);
   const token=getToken();
   if(token)fetch('/leave',{method:'POST',headers:{Authorization:'Bearer '+token},keepalive:true}).catch(()=>{})
 }};
 async function refresh(){
   const start=performance.now();
   try{
     const token=getToken();
     const res=await fetch(token?'/state?since='+since():'/join?v=2&room='+encodeURIComponent(room),{
       method:'POST',headers:token?{Authorization:'Bearer '+token}:{},signal:AbortSignal.timeout(token?10000:40000)
     });
     if(!res.ok)throw Error('Pokój niedostępny');
     const data=await res.text();
     if(stopped)return;
     channel.onmessage({data});failures=0
   }catch{
     if(stopped)return;
     if(!getToken()||++failures>3){channel.onerror();return}
   }
   if(!stopped)timeout=setTimeout(refresh,failures?350:Math.max(0,66-(performance.now()-start)))
 }
 queueMicrotask(refresh);
 return channel
}

function connect({ room, polling, input, identity, onJoin, onState, onError }) {
  let token = '', previous = -Infinity, packet = '', posting = false, closed = false;
  let channel, socket, joined = false, ping, sentPing = -Infinity, lastState;
  const frames = receiver();
  const url = '?v=2&flow=1&room=' + encodeURIComponent(room);
  const joinTimeout = setTimeout(fail, 45000);
  const timer = setInterval(transmit, 16);

  function close() {
    if (closed) return;
    closed = true;
    clearTimeout(joinTimeout);
    clearInterval(timer);
    channel?.close();
    token = '';
    window.removeEventListener('pagehide', close);
  }
  function fail() {
    if (closed) return;
    close();
    onError();
  }
  function recordPing(start) {
    const sample = performance.now() - start;
    ping = ping == null ? sample : .75 * ping + .25 * sample;
  }
  function incoming(event) {
    if (closed || (event.target && event.target !== channel)) return;
    const message = JSON.parse(event.data);
    if (message.pong != null) { recordPing(message.pong); return; }
    const state = frames.read(message);
    if (!state) {
      if (socket) socket.send('{"resync":true}');
      else fail();
      return;
    }
    lastState = performance.now();
    if (!joined) {
      if (!message.id || !state.players[message.id]) return fail();
      clearTimeout(joinTimeout);
      token = message.token;
      joined = true;
      onJoin(message.id, state);
      transmit();
    } else onState(state);
    if (socket?.readyState === 1 && frames.seq) socket.send(JSON.stringify({ ack: frames.seq }));
  }
  function fallback() {
    if (closed || joined) return;
    if (socket) {
      socket.onclose = socket.onmessage = null;
      socket.close();
      socket = null;
    }
    channel = polling ? pollRoom(room, () => token, () => frames.seq)
      : new EventSource('/events' + url);
    channel.onmessage = incoming;
    channel.onerror = fail;
  }

  async function transmit() {
    if (!joined || closed || posting) return;
    const now = performance.now();
    if (now - lastState > 20000) return fail();
    if (socket) {
      if (socket.readyState !== 1 || socket.bufferedAmount > 8192) return;
      if (now - sentPing > 2500) {
        socket.send(JSON.stringify({ ping: now }));
        sentPing = now;
      }
    }
    const command = { ...input, ...identity() };
    const data = JSON.stringify(command);
    const keepalive = !socket && !polling && frames.seq ? 110 : 350;
    if (packet === data && !hasPending(input) && now - previous < keepalive) return;
    if (!hasPending(input) && now - previous < 25 &&
        input.x === lastX && input.y === lastY && input.fire === lastFire && input.block === lastBlock) return;
    packet = data;
    previous = now;
    lastX = input.x; lastY = input.y; lastFire = input.fire; lastBlock = input.block;
    if (socket) {
      socket.send(data);
      markSent(input);
      return;
    }
    posting = true;
    markSent(input);
    try {
      const result = await fetch('/input', {
        method: 'POST', headers: { Authorization: 'Bearer ' + token },
        body: polling ? data : JSON.stringify({ ...command, ack: frames.seq }),
        signal: AbortSignal.timeout(10000)
      });
      if (!result.ok) fail();
      else recordPing(now);
    } catch { fail(); }
    finally { posting = false; }
  }

  let lastX, lastY, lastFire, lastBlock;
  window.addEventListener('pagehide', close, { once: true });
  try {
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    channel = socket = new WebSocket(protocol + '//' + location.host + '/socket' + url);
    socket.onmessage = incoming;
    socket.onclose = () => joined ? fail() : fallback();
  } catch { fallback(); }
  return {
    close, get connected() { return joined && !closed; },
    get ping() { return ping == null ? null : Math.round(ping); },
    get transport() { return socket ? 'WS' : polling ? 'HTTP' : 'SSE'; }
  };
}

module.exports = connect;
