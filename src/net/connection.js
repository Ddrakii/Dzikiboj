'use strict';
const { hasPending, markSent } = require('./input.js');

// The temporary internet relay delivers regular HTTP responses, not SSE.
function pollRoom(room, getToken){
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
     const res=await fetch(token?'/state':'/join?room='+encodeURIComponent(room),{
       method:'POST',headers:token?{Authorization:'Bearer '+token}:{},signal:AbortSignal.timeout(10000)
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
  let token = '', previous = 0, packet = '', posting = false, closed = false;
  const stream = polling ? pollRoom(room, () => token)
    : new EventSource('/events?room=' + encodeURIComponent(room));
  const joinTimeout = setTimeout(fail, 45000);

  function close() {
    if (closed) return;
    closed = true;
    clearTimeout(joinTimeout);
    clearInterval(timer);
    stream.close();
    token = '';
    window.removeEventListener('pagehide', close);
  }
  function fail() {
    if (closed) return;
    close();
    onError();
  }
  stream.onmessage = event => {
    if (closed) return;
    const message = JSON.parse(event.data);
    if (message.token) {
      clearTimeout(joinTimeout);
      token = message.token;
      onJoin(message.id, message.state);
    } else {
      onState(message.state);
    }
  };
  stream.onerror = fail;

  async function transmit() {
    if (!token || posting) return;
    const data = JSON.stringify({ ...input, ...identity() });
    const now = performance.now();
    if (packet === data && !hasPending(input) && now - previous < 350) return;
    packet = data;
    previous = now;
    posting = true;
    markSent(input);
    try {
      const result = await fetch('/input', {
        method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: data
      });
      if (!result.ok) fail();
    } catch {
      fail();
    } finally {
      posting = false;
    }
  }

  const timer = setInterval(transmit, 33);
  window.addEventListener('pagehide', close, { once: true });
  return { close, get connected() { return !!token; } };
}

module.exports = connect;
