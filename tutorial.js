'use strict';
/* A guided first shift of about a minute. Nothing here counts toward scores, badges or the leaderboard. */
let tutorial=null;
const staged=()=>cars.filter(c=>c.argue>100);
const LESSONS=[
  {title:'Green dao',text:'Give North and South a green. Press "North + South", or tap W and S.',glow:'#ns',
    done:()=>signal.N||signal.S},
  {title:'Cholte den',text:'Good. Keep it green until 3 vehicles drive through.',
    enter:()=>{ tutorial.mark=tutorial.passed; },done:()=>tutorial.passed-tutorial.mark>=3},
  {title:'Shobai daran',text:'Before switching sides, stop everyone. Press Space or "All stop".',glow:'#stopall',
    done:()=>APPS.every(a=>!signal[a])},
  {title:'Ekhon onno dik',text:'Wait for the middle to empty, then give East and West a green.',glow:'#ew',
    done:()=>(signal.E||signal.W)&&!signal.N&&!signal.S},
  {title:'Bashi bajan',text:'Two drivers are arguing. Press Q or the whistle button.',glow:'#whistle',
    enter:()=>{ tutorial.arguing=false; },
    tick:()=>{
      if(tutorial.arguing) return;
      const two=cars.filter(c=>!emergency(c)&&c.s>50&&c.s<SIZE-40).slice(0,2);
      if(two.length<2) return;
      two.forEach(c=>c.argue=999); tutorial.arguing=true; whistleCd=0; Sound.play('argue'); say(line('argue'));
    },
    done:()=>tutorial.arguing&&!staged().length},
  {title:'Ambulance!',text:'An ambulance is coming from the West. Give West a green and get it through.',glow:'[data-a="W"]',
    enter:()=>{ tutorial.out.ambulance=false; ambulanceDue={a:'W',plan:design('ambulance',chance.ambulance)}; },
    done:()=>tutorial.out.ambulance},
  {title:'Fire Brigade!',text:'A fire engine is coming from the North. Turn East and West red, then give North a green.',glow:'[data-a="N"]',
    enter:()=>{ tutorial.out.fire=false; sendFire('N'); },
    done:()=>tutorial.out.fire}
];
function startTutorial(){
  daily=false; ai=false; reset(true);
  tutorial={step:-1,wait:0,passed:0,mark:0,out:{},arguing:false};
  nextAmb=nextVip=nextRain=nextFire=nextChaos=Infinity;
  bgCache=null;
  nextLesson();
}
function nextLesson(){
  cars.forEach(c=>{ if(c.argue>100) c.argue=0; });
  tutorial.step++; tutorial.wait=0;
  const l=LESSONS[tutorial.step];
  if(l){ if(l.enter) l.enter(); say(T(l.title)); } else say(T('Shabash! Training shesh.'));
  paintCoach();
}
function tutorialTick(dt){
  if(!tutorial) return;
  tension=Math.min(tension,40);
  const l=LESSONS[tutorial.step];
  if(!l) return;
  if(tutorial.wait>0){ if((tutorial.wait-=dt)<=0) nextLesson(); return; }
  if(l.tick) l.tick();
  if(l.done()){ tutorial.wait=1.3; pop(MID,MID-96,T('Shabash!'),'#4ade80'); Sound.play('bonus'); }
}
/* The instruction card, and a pulse on the button it talks about. */
function paintCoach(){
  document.querySelectorAll('[data-hint]').forEach(b=>b.removeAttribute('data-hint'));
  const card=$('coach');
  card.classList.toggle('show',!!tutorial);
  if(!tutorial) return;
  const l=LESSONS[tutorial.step];
  $('lstep').textContent=l?T('Practice · lesson {n} of {m}',{n:tutorial.step+1,m:LESSONS.length}):T('Practice complete');
  $('ltitle').textContent=T(l?l.title:'Shabash, boss!');
  $('ltext').textContent=T(l?l.text:'You are ready for a real shift.');
  $('lskip').textContent=T(l?'Skip lesson':'Start a real shift');
  $('lexit').textContent=T(l?'Leave practice':'Practice again');
  if(l&&l.glow) document.querySelector(l.glow).setAttribute('data-hint','');
}
function coachButton(first){
  if(!tutorial) return;
  const finished=!LESSONS[tutorial.step];
  Sound.play('click');
  if(first){ if(finished){ ai=false; reset(true); } else nextLesson(); }
  else if(finished) startTutorial(); else reset(true);
}
