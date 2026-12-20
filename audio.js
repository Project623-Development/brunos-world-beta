/* Bruno's World original synthesized soundscape, v0.2.0. No external audio. */
'use strict';
const worldAudio=(()=>{
  let context=null, musicBus=null, effectsBus=null, master=null, timer=null, track='home', beat=0, next=0, enabled=false;
  const prefs={music:.32,effects:.65,musicMuted:false,effectsMuted:false};
  try {const saved=JSON.parse(localStorage.getItem('bw:audio')||'{}');for(const k of ['music','effects'])if(Number.isFinite(saved[k]))prefs[k]=Math.max(0,Math.min(1,saved[k]));for(const k of ['musicMuted','effectsMuted'])if(typeof saved[k]==='boolean')prefs[k]=saved[k]} catch{}
  const midi=n=>440*Math.pow(2,(n-69)/12);
  // Two newly composed looping melodies and chord patterns, in semitone MIDI notation.
  const tracks={
    adventure:{tempo:112,melody:[72,76,79,81,79,76,74,72,74,77,81,84,81,77,76,74,76,79,83,81,79,76,74,72,67,71,74,77,76,74,72,0],bass:[48,45,50,43]},
    creative:{tempo:86,melody:[67,0,72,76,74,0,72,69,65,0,69,72,74,72,69,0,64,67,71,0,72,71,67,0,65,69,74,72,69,0,67,0],bass:[48,53,52,55]}
  };
  function save(){try{localStorage.setItem('bw:audio',JSON.stringify(prefs))}catch{}}
  function apply(){if(!context)return;let t=context.currentTime;musicBus.gain.setTargetAtTime(prefs.musicMuted?0:prefs.music,t,.03);effectsBus.gain.setTargetAtTime(prefs.effectsMuted?0:prefs.effects,t,.03)}
  function note(freq,at,duration,volume,type,bus,endFreq){
    if(!context||context.state!=='running')return;
    const o=context.createOscillator(),g=context.createGain();o.type=type;
    o.frequency.setValueAtTime(Math.max(1,freq),at);if(endFreq)o.frequency.exponentialRampToValueAtTime(Math.max(1,endFreq),at+duration);
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),at+.012);
    g.gain.exponentialRampToValueAtTime(.0001,at+duration);
    o.connect(g);g.connect(bus);o.start(at);o.stop(at+duration+.02);o.onended=()=>{o.disconnect();g.disconnect()};
  }
  function tick(){
    if(!context||!enabled||context.state!=='running'||track==='home'||document.hidden)return;
    const a=tracks[track];if(!a)return;const step=60/a.tempo/2;
    if(next<context.currentTime-.2)next=context.currentTime+.04;
    while(next<context.currentTime+.16){
      const i=beat%a.melody.length,n=a.melody[i];if(n)note(midi(n),next,step*.83,.16,'sine',musicBus);
      if(i%4===0){const root=a.bass[Math.floor(i/8)%4];note(midi(root),next,step*2.7,.12,'triangle',musicBus);note(midi(root+7),next+.04,step*2.3,.055,'sine',musicBus)}
      beat++;next+=step;
    }
  }
  async function unlock(){
    try {
      const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return false;
      if(!context){context=new Audio();master=context.createGain();master.gain.value=.72;master.connect(context.destination);musicBus=context.createGain();effectsBus=context.createGain();musicBus.connect(master);effectsBus.connect(master);apply()}
      if(context.state==='suspended'||context.state==='interrupted')await context.resume();
      enabled=context.state==='running';if(enabled&&!timer)timer=setInterval(tick,50);
      if(enabled)tick();return enabled;
    }catch{return false}
  }
  function scene(name){track=name==='adventure'||name==='creative'?name:'home';beat=0;next=context?context.currentTime+.05:0;tick()}
  const tones={
    step:[[160,.08,.035,'triangle',95]],jump:[[220,.2,.22,'sine',610]],land:[[170,.10,.12,'triangle',65]],
    star:[[661,.105,.18,'sine'],[880,.11,.16,'sine'],[1175,.20,.18,'sine']],
    fall:[[410,.32,.13,'sine',105]],locked:[[196,.17,.15,'triangle'],[147,.22,.11,'triangle']],
    unlock:[[523,.12,.17,'sine'],[659,.12,.17,'sine'],[784,.12,.17,'sine'],[1047,.35,.19,'sine']],
    win:[[523,.11,.18,'triangle'],[659,.11,.18,'triangle'],[784,.13,.19,'triangle'],[1047,.19,.20,'triangle'],[784,.12,.14,'sine'],[1047,.48,.21,'triangle']],
    block:[[150,.09,.19,'triangle',72]],tree:[[340,.16,.13,'sine',710],[840,.16,.11,'sine']],
    remove:[[320,.14,.12,'triangle',130]],save:[[523,.10,.12,'sine'],[783,.19,.12,'sine']]
  };
  function play(name){if(!enabled||!context||prefs.effectsMuted||!tones[name]||document.hidden)return;let t=context.currentTime+.006;for(const [freq,dur,v,type,end] of tones[name]){note(freq,t,dur,v,type,effectsBus,end);t+=dur*.75}}
  function set(k,v){if(k==='music'||k==='effects')prefs[k]=Math.max(0,Math.min(1,Number(v)||0));else if(k==='musicMuted'||k==='effectsMuted')prefs[k]=!!v;apply();save()}
  window.addEventListener('pointerdown',()=>{unlock()},{passive:true});
  window.addEventListener('keydown',()=>{unlock()},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(!context)return;if(document.hidden){context.suspend().catch(()=>{});enabled=false}else{unlock()}});
  return {unlock,scene,play,set,prefs};
})();
