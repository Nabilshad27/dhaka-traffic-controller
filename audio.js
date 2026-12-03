'use strict';
/* All sound is generated in the browser. No audio files. */
const Sound=(()=>{
  let ctx=null, master, fx, music, noise, hum, rainGain, timer=null, nextNote=0, stepNo=0, active=true;
  const pref=k=>{try{return localStorage.getItem(k)!=='off'}catch(e){return true}};
  const keep=(k,v)=>{try{localStorage.setItem(k,v?'on':'off')}catch(e){}};
  let sfxOn=pref('dtc-sfx'), musicOn=pref('dtc-music');
  let volume=70;
  try{ const v=localStorage.getItem('dtc-vol'); if(v!==null) volume=Math.max(0,Math.min(100,+v||0)); }catch(e){}
  const level=()=>volume/100*1.3;

  function gain(v,to){ const n=ctx.createGain(); n.gain.value=v; n.connect(to); return n; }
  function loopNoise(type,freq,to){
    const src=ctx.createBufferSource(), f=ctx.createBiquadFilter(), g=gain(0,to);
    src.buffer=noise; src.loop=true; f.type=type; f.frequency.value=freq; src.connect(f).connect(g); src.start();
    return g;
  }
  function unlock(){
    if(ctx){ if(ctx.state==='suspended'&&!document.hidden) ctx.resume(); return; }
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
    ctx=new AC();
    master=gain(level(),ctx.destination); fx=gain(sfxOn?1:0,master); music=gain(musicOn?1:0,master);
    noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    const d=noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    hum=loopNoise('lowpass',220,fx); rainGain=loopNoise('highpass',1800,fx);
    nextNote=ctx.currentTime+.1; timer=setInterval(schedule,90);
  }
  function tone(freq,at,len,vol,type,to,endFreq){
    const o=ctx.createOscillator(), g=ctx.createGain();
    o.type=type; o.frequency.setValueAtTime(freq,at);
    if(endFreq) o.frequency.exponentialRampToValueAtTime(endFreq,at+len);
    g.gain.setValueAtTime(.0001,at); g.gain.exponentialRampToValueAtTime(vol,at+.012);
    g.gain.exponentialRampToValueAtTime(.0001,at+len);
    o.connect(g).connect(to); o.start(at); o.stop(at+len+.05);
  }
  function burst(at,len,vol,type,freq,to){
    const s=ctx.createBufferSource(), f=ctx.createBiquadFilter(), g=ctx.createGain();
    s.buffer=noise; f.type=type; f.frequency.value=freq;
    g.gain.setValueAtTime(vol,at); g.gain.exponentialRampToValueAtTime(.0001,at+len);
    s.connect(f).connect(g).connect(to); s.start(at,Math.random()); s.stop(at+len+.05);
  }

  const FX={
    bell(t){ for(const d of [0,.14]){ tone(2100,t+d,.22,.05,'sine',fx); tone(3150,t+d,.16,.025,'sine',fx); } },
    car(t){ tone(392,t,.24,.03,'square',fx); tone(494,t,.24,.025,'square',fx); },
    bus(t){ tone(185,t,.5,.05,'sawtooth',fx); tone(233,t,.5,.045,'sawtooth',fx); },
    cng(t){ for(let i=0;i<3;i++) tone(640,t+i*.09,.07,.035,'square',fx); },
    bike(t){ tone(780,t,.1,.03,'square',fx); tone(780,t+.15,.1,.03,'square',fx); },
    cart(t){ tone(150,t,.18,.05,'triangle',fx,110); burst(t+.05,.12,.04,'bandpass',500,fx); },
    siren(t){ tone(660,t,.5,.04,'triangle',fx,980); tone(980,t+.5,.5,.04,'triangle',fx,660); },
    vip(t){ for(let i=0;i<4;i++) tone(520,t+i*.22,.2,.045,'sawtooth',fx,1040); },
    /* a police pea whistle: a fast warble with some breath in it */
    whistle(t){ for(let i=0;i<10;i++) tone(i%2?2850:2420,t+i*.032,.05,.13,'sine',fx); tone(2700,t+.34,.36,.14,'sine',fx,2600); tone(2760,t+.34,.36,.06,'triangle',fx,2660); burst(t,.7,.07,'bandpass',2700,fx); },
    short(t){ for(let i=0;i<5;i++) tone(i%2?2850:2420,t+i*.032,.05,.1,'sine',fx); burst(t,.18,.05,'bandpass',2700,fx); },
    argue(t){ burst(t,.18,.16,'lowpass',900,fx); for(let i=0;i<5;i++) tone(150+Math.random()*190,t+.15+i*.11,.1,.035,'sawtooth',fx,120+Math.random()*120); },
    bonus(t){ [659,784,988,1319].forEach((f,i)=>tone(f,t+i*.08,.2,.05,'triangle',fx)); },
    click(t){ tone(900,t,.05,.035,'square',fx,500); },
    moo(t){ tone(130,t,.25,.07,'sawtooth',fx,200); tone(200,t+.24,.7,.08,'sawtooth',fx,105); tone(400,t+.24,.6,.018,'square',fx,210); },
    ping(t){ tone(1175,t,.16,.06,'sine',fx); tone(1568,t+.13,.3,.06,'sine',fx); },
    thunder(t){ burst(t,1.6,.22,'lowpass',160,fx); burst(t+.25,1.1,.14,'lowpass',90,fx); },
    jam(t){ [392,370,349,262].forEach((f,i)=>tone(f,t+i*.28,i===3?.8:.26,.07,'sawtooth',fx)); }
  };
  function play(name){ if(ctx&&sfxOn&&ctx.state==='running') FX[name](ctx.currentTime+.01); }

  /* A light original loop: plucked melody, soft bass and hand-drum style taps. */
  const hz=m=>440*Math.pow(2,(m-69)/12);
  const MELODY=[74,0,76,78, 81,0,78,0, 76,78,76,74, 71,0,0,0,
                74,0,78,81, 83,0,81,78, 76,0,74,76, 74,0,0,0,
                81,0,83,81, 78,0,76,0, 78,81,78,76, 74,0,71,0,
                69,0,71,74, 76,0,78,76, 74,0,0,0, 0,0,0,0];
  const BASS=[50,47,43,45];
  const BEAT=.17;
  function schedule(){
    if(!ctx||ctx.state!=='running') return;
    if(nextNote<ctx.currentTime) nextNote=ctx.currentTime+.05;
    while(nextNote<ctx.currentTime+.35){
      if(musicOn&&active){
        const i=stepNo%64, root=BASS[(i/16|0)%4], t=nextNote;
        if(MELODY[i]){ tone(hz(MELODY[i]),t,.42,.035,'triangle',music); tone(hz(MELODY[i]+12),t,.14,.008,'sine',music); }
        if(i%8===0) tone(hz(root),t,.7,.06,'sine',music);
        if(i%8===4) tone(hz(root+7),t,.4,.035,'sine',music);
        if(i%16===0) [root+12,root+16,root+19].forEach(m=>tone(hz(m),t,2.4,.008,'sine',music));
        if(i%4===0) tone(120,t,.12,.05,'sine',music,70);
        if(i%4===2) burst(t,.05,.025,'highpass',4000,music);
        if(i%8===7) tone(240,t,.08,.03,'sine',music,170);
      }
      stepNo++; nextNote+=BEAT;
    }
  }
  function ambience(vehicles,raining,running){
    active=running;
    if(!ctx) return;
    hum.gain.setTargetAtTime(running?Math.min(.09,vehicles*.0035):0,ctx.currentTime,.3);
    rainGain.gain.setTargetAtTime(running&&raining?.07:0,ctx.currentTime,.6);
  }
  addEventListener('pointerdown',unlock,true);
  addEventListener('keydown',unlock,true);
  document.addEventListener('visibilitychange',()=>{ if(ctx) document.hidden?ctx.suspend():ctx.resume(); });
  return {
    play, ambience, unlock,
    get sfxOn(){return sfxOn}, get musicOn(){return musicOn},
    get state(){return ctx?ctx.state:'locked'},
    get volume(){return volume},
    get masterGain(){return master?master.gain.value:null},
    setVolume(v){ volume=Math.max(0,Math.min(100,+v||0)); try{localStorage.setItem('dtc-vol',volume)}catch(e){} if(master) master.gain.value=level(); },
    toggleSfx(){ unlock(); sfxOn=!sfxOn; keep('dtc-sfx',sfxOn); if(ctx) fx.gain.value=sfxOn?1:0; },
    toggleMusic(){ unlock(); musicOn=!musicOn; keep('dtc-music',musicOn); if(ctx) music.gain.value=musicOn?1:0; }
  };
})();
const HORNS={fire:'bus',rickshaw:'bell',car:'car',bus:'bus',cng:'cng',bike:'bike',pushcart:'cart',ambulance:'car'};
