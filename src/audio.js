'use strict';
// A single voice bank can run on a live or offline Web Audio context.
function alpineVoices(ctx) {
  const output=ctx.createGain();
  output.gain.value=.78;
  output.connect(ctx.destination);
  // A quiet reflection gives the synthesized effects some space.
  const echo=ctx.createDelay(), send=ctx.createGain();
  echo.delayTime.value=.185;
  send.gain.value=.13;
  output.connect(echo).connect(send).connect(ctx.destination);

  function envelope(t,peak,attack,duration,hold=0) {
    const gain=ctx.createGain();
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(peak,t+attack);
    if(hold) gain.gain.linearRampToValueAtTime(peak*.86,t+attack+hold);
    gain.gain.exponentialRampToValueAtTime(peak*.085,t+(duration+attack+hold)/2);
    gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
    gain.connect(output);
    return gain;
  }
  function note(t,hz,volume,duration,attack=.006,hold=0,type='sine') {
    const osc=ctx.createOscillator();
    osc.type=type;
    osc.frequency.value=hz;
    osc.connect(envelope(t,volume,attack,duration,hold));
    osc.start(t);
    osc.stop(t+duration);
    return osc;
  }
  function bell(t,hz,level,tail) {
    // Inharmonic partials ring down sooner than the low hum.
    for(const [ratio,amp,length] of [[.5,.36,1],[1,1,.95],[1.193,.46,.74],[1.51,.19,.53],
      [2.007,.45,.48],[2.71,.19,.24],[3.82,.12,.19],[5.3,.07,.08]]) {
      note(t,hz*ratio,level*amp,tail*length,.005);
    }
  }
  function noise(t,frequency,volume,duration) {
    const data=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate);
    const samples=data.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter();
    source.buffer=data;
    filter.type='bandpass';
    filter.frequency.value=frequency;
    source.connect(filter).connect(envelope(t,volume,duration*.18,duration));
    source.start(t);
  }
  // Embed the short recordings so file:// play needs no network or fetch.
  function sample(name) {
    const bytes=atob(CowClips[name]);
    const buffer=ctx.createBuffer(1,bytes.length/2,24000);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++) {
      const value=bytes.charCodeAt(2*i) | (bytes.charCodeAt(2*i+1)<<8);
      data[i]=(value>=32768?value-65536:value)/32768;
    }
    return t=>{
      const source=ctx.createBufferSource();
      source.buffer=buffer;
      source.connect(ctx.destination);
      source.start(t);
    };
  }
  const effects={
    moo:sample('moo'),
    church:sample('church'),
    grave(t) {bell(t,196,.16,4.4);},
    barn(t) {
      noise(t,590,.38,.38);
      for(const hz of [115,174,314]) note(t+.21,hz,.14,.42,.004);
      noise(t+.21,1250,.32,.115);
      for(const delay of [.38,.46]) {
        noise(t+delay,3600,.23,.08);
        note(t+delay,delay===.38?932:1318,.056,.18,.002);
      }
    }
  };

  return {effects};
}

function livePlayer() {
  const ctx=new (globalThis.AudioContext||globalThis.webkitAudioContext)();
  const voices=alpineVoices(ctx);
  return {
    start(){if(ctx.state!=='running') ctx.resume().catch(()=>{});},
    pause(){ctx.suspend().catch(()=>{});},
    stop(){ctx.close().catch(()=>{});},
    play(name){ voices.effects[name](ctx.currentTime+.008); }
  };
}

// Keep playback state separate from attempts, practice and daily totals.
globalThis.GameAudio=button=>{
  const createPlayer=globalThis.createCowsPlayer ||
    ((globalThis.AudioContext||globalThis.webkitAudioContext) && livePlayer);
  if(!createPlayer) {
    const silent=()=>{};
    return {start:silent,stop:silent,play:silent,pause:silent,toggle:silent};
  }
  button.hidden=false;
  const key='my-cows:muted';
  let muted=false, active=false, player;
  try { muted=localStorage.getItem(key)==='yes'; } catch { /* session only */ }
  function sync() {
    button.setAttribute('aria-pressed',String(!muted));
    button.title=(muted?'Enable sound':'Mute sound')+' (M)';
    if(active && !muted && !document.hidden) {
      try {
        player??=createPlayer();
        player.start();
      } catch {
        // Audio context creation can be blocked by browser policy.
        muted=true;
        button.hidden=true;
      }
    } else player?.pause();
  }
  function toggle() {
    muted=!muted;
    try { localStorage.setItem(key,muted?'yes':'no'); } catch { /* session only */ }
    sync();
  }
  button.onclick=toggle;
  sync();
  return {
    toggle,
    start(){active=true;sync();},
    pause(){active=false;player?.pause();},
    stop(){active=false;player?.stop();player=undefined;},
    play(name){if(active && !muted && !document.hidden) player?.play(name);}
  };
};
