// Locally synthesised foley for the projection booth. No audio file or network access.
const materials = {
  paper:     {noise: 3300, fall: .16, gain: .19},
  wood:      {noise: 460,  note: 88,  end: 49,  fall: .22, gain: .28},
  key:       {noise: 2700, note: 1640,end: 1200,fall: .16, gain: .12},
  switch:    {noise: 1700, note: 530, end: 160, fall: .06, gain: .18},
  tile:      {noise: 870,  note: 176, end: 89,  fall: .10, gain: .21},
  door:      {noise: 310,  note: 110, end: 39,  fall: .46, gain: .27},
  projector: {noise: 715,  note: 65,  end: 103, fall: .31, gain: .16}
};

export function createRoomSound() {
  let context, master, texture, rain, motor;
  let enabled=false, active=false, projecting=false, disposed=false;
  const transient=new Set();
  function disconnect(source) {
    if(!source)return;
    source.onended=null;
    try {source.stop();} catch { /* A short envelope may already have finished. */ }
    source.disconnect();
  }
  function stop() {
    disconnect(rain);disconnect(motor);rain=null;motor=null;
    for(const source of transient)disconnect(source);
    transient.clear();
  }
  function noise(hz, level) {
    const source=context.createBufferSource(), filter=context.createBiquadFilter(), volume=context.createGain();
    source.buffer=texture;source.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.65;
    source.connect(filter);filter.connect(volume);volume.gain.value=level;volume.connect(master);
    source.start();return {source,volume};
  }
  function sync() {
    if(!context||context.state!=='running'||!enabled||!active||document.hidden||disposed){stop();return;}
    if(!rain)rain=noise(1850,.027).source;
    if(projecting&&!motor) {
      motor=context.createOscillator();const gain=context.createGain();
      motor.type='triangle';motor.frequency.value=56;gain.gain.value=.02;
      motor.connect(gain);gain.connect(master);motor.start();
    }
    if(!projecting&&motor){disconnect(motor);motor=null;}
  }
  // These sounds have no media element. The site's song waits while the room can be
  // heard, and stays quiet if the visitor only switches to another tab for a moment.
  function claim() {window.RavenArchiveAudio?.hold?.('room',enabled&&active&&!disposed);}
  async function setEnabled(value) {
    enabled=Boolean(value);
    if(!enabled){stop();claim();return false;}
    if(disposed)return false;
    try {
      if(!context) {
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio){enabled=false;return false;}
        context=new Audio();master=context.createGain();master.gain.value=.35;master.connect(context.destination);
        texture=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
        const channel=texture.getChannelData(0);
        for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1;
      }
      await context.resume();sync();claim();return enabled&&!disposed;
    } catch {enabled=false;stop();claim();return false;}
  }
  function envelope(source, gain, duration) {
    const start=context.currentTime;
    gain.gain.setValueAtTime(Math.max(.0001,gain.gain.value),start);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    transient.add(source);source.onended=()=>{transient.delete(source);source.disconnect();gain.disconnect();};
    source.stop(start+duration+.02);
  }
  document.addEventListener('visibilitychange',sync);
  return {
    setEnabled,
    setScene({running,projectorOn}) {active=Boolean(running);projecting=Boolean(projectorOn);sync();claim();},
    cue(kind) {
      const m=materials[kind];
      if(!m||disposed||!enabled||document.hidden||context?.state!=='running'||transient.size>=12)return;
      const hit=noise(m.noise,m.gain);envelope(hit.source,hit.volume,m.fall);
      if(m.note) {
        const source=context.createOscillator(),gain=context.createGain();
        source.type='sine';source.frequency.setValueAtTime(m.note,context.currentTime);
        source.frequency.exponentialRampToValueAtTime(m.end,context.currentTime+m.fall);
        gain.gain.value=m.gain*.5;source.connect(gain);gain.connect(master);source.start();
        envelope(source,gain,m.fall);
      }
    },
    destroy() {
      disposed=true;enabled=false;stop();claim();document.removeEventListener('visibilitychange',sync);
      master?.disconnect();if(context&&context.state!=='closed')context.close().catch(()=>{});
    }
  };
}
