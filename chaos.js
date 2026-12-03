'use strict';
/* Cows, floods, hawkers, tea breaks, VIP phone calls and rickshaw protests. */
let cow, hawk, flood, tea, protest, call, march, choice, nextChaos, chaosBag;

function resetChaos(){
  cow=hawk=flood=tea=protest=call=march=choice=null; nextChaos=36; chaosBag=[];
  paintChoice();
}
/* Roads nobody (except an ambulance) may enter from. */
const blocked=a=>closed(a)||(!!cow&&cow.a===a&&cow.t>1.4&&!cow.leaving)||(!!protest&&protest.a===a);
const emergency=c=>c.kind==='ambulance'||c.kind==='fire';
/* A fire engine needs both crossing roads at red. */
const crossRed=a=>APPS.every(x=>axis(x)===axis(a)||!signal[x]);
function sendFire(a){
  fireDue={a,plan:design('fire',chance.fire)};
  announce(T('Fire Brigade!'),T('{r} road: turn both crossing roads red.',{r:road(a)}),'#f87171');
  say(line('fire')+' ('+road(a)+')'); Sound.play('siren');
}

/* How much a vehicle is held back by water or a hawker at the window. */
function drag(c){
  let k=1;
  if(flood&&c.a===flood.a&&c.lane===flood.lane&&c.s>20&&c.s<BOX_IN) k*=.42;
  if(hawk&&c.a===hawk.a&&Math.abs(c.s-c.len/2-hawk.d)<40) k*=.3;
  return k;
}
function stalled(c,dt){
  if(c.stall>0){ c.stall-=dt; return true; }
  if(flood&&c.kind==='cng'&&!c.soaked&&c.a===flood.a&&c.lane===flood.lane&&c.s>90&&c.s<LINE-20){
    c.soaked=true;
    if(chance.luck()<.6){ c.stall=3.2; say(line('stall')); return true; }
  }
  return false;
}
function startFlood(){
  if(chance.rain()>.75) return;
  flood={a:APPS[chance.rain()*4|0],lane:chance.rain()<.5?0:1,t:18};
  say(line('flood')+' ('+road(flood.a)+')');
  announce(T('Waterlogging!'),T('{r} road is under water.',{r:road(flood.a)}),'#5aa9ff');
}

/* ---------- choices ---------- */
function ask(spec){
  choice=Object.assign({t:9,max:9,age:0},spec);
  paintChoice(); Sound.play('ping');
}
function paintChoice(){
  const card=$('choice');
  card.classList.toggle('show',!!choice);
  if(!choice) return;
  $('ctitle').textContent=T(choice.title); $('ctext').textContent=T(choice.text,choice.road?{r:road(choice.road)}:null);
  for(let i=0;i<3;i++){
    const o=choice.options[i], b=$('c'+(i+1));
    b.hidden=!o; if(o) b.innerHTML=label(T(o.label),(i+1)+' · '+T(o.hint));
  }
  card.classList.toggle('three',choice.options.length>2);
}
function pick(i){
  if(!choice||paused||over||!choice.options[i]) return;
  const o=choice.options[i];
  choice=null; paintChoice(); Sound.play('click'); o.run();
}
function choiceTick(dt){
  if(!choice) return;
  choice.t-=dt; choice.age+=dt;
  $('ctime').style.width=Math.max(0,choice.t/choice.max*100)+'%';
  /* the AI leaves its card up long enough to read, or for you to answer first */
  if(ai&&choice.age>7){ pick(choice.aiPick); return; }
  if(choice.t<=0){ const fallback=choice.fallback; choice=null; paintChoice(); if(fallback) fallback(); }
}

/* ---------- events ---------- */
const EVENTS={
  cow(){
    cow={a:APPS[chance.chaos()*4|0],t:0,leaving:0};
    Sound.play('moo'); say(line('cow')+' ('+road(cow.a)+')');
    announce(T('Goru rastay!'),T('Cow on the {r} road. Blow the whistle (Q).',{r:road(cow.a)}),'#ffb454');
  },
  hawk(){
    const queue=a=>cars.filter(c=>c.a===a&&c.s<=LINE+1).length+backlog[a];
    const a=APPS.slice().sort((p,q)=>queue(q)-queue(p))[0];
    hawk={a,d:LINE-8,t:11};
    say(line('hawk')+' ('+road(a)+')');
    announce(T('Hawker alert!'),T('Balloons at the {r} signal. Traffic slows.',{r:road(a)}),'#f9a8d4');
  },
  tea(){
    const refuse=()=>{ whistleCd=Math.max(whistleCd,10); tension=Math.min(100,tension+5); say(line('teaNo')); };
    ask({id:'tea',title:'Cha break?',text:'Moti bhai: "Boss, ek cup cha kheye ashi?"',aiPick:1,fallback:refuse,options:[
      {label:'Jan, khan',hint:'Calmer city, wild signals',run:()=>{ if(march){ say(line('motiBusy')); return; } tea={t:8,flip:0}; tension=Math.max(0,tension-18); say(line('teaYes')); }},
      {label:'Duty age',hint:'He sulks, slow whistle',run:refuse}
    ]});
  },
  call(){
    /* Boro sir only calls from a road that is open */
    const open=APPS.filter(x=>!blocked(x)), a=open[chance.chaos()*open.length|0];
    const obey=()=>{
      call={a,t:6}; for(const x of APPS) signal[x]=x===a; paintPad(); tension=Math.min(100,tension+12);
      /* if his road is full to the edge, his car is next in line */
      const car={kind:'car',lane:0,speed:1.1,tint:'#0b0e11',turn:null,boss:true};
      if(!spawn(a,car)) queue[a].unshift(car);
      say(line('callObey'));
    };
    const refuse=()=>{
      if(chance.luck()<.55){ score+=15; pop(MID,MID-96,T('+15 Shahosh!'),'#4ade80'); say(line('callBrave')); award('brave'); }
      else { score=Math.max(0,score-20); whistleCd=15; tension=Math.min(100,tension+6); pop(MID,MID-96,T('-20 Penalty'),'#ff6b6b'); say(line('callFined')); }
    };
    ask({title:'Phone ashche!',text:'"Boro sir er gari age charen!" ({r})',road:a,aiPick:tension<75?1:0,fallback:refuse,options:[
      {label:'Ji sir',hint:'Lights locked, jam grows',run:obey},
      {label:'Line e ashen',hint:'Bonus or penalty',run:refuse}
    ]});
  },
  protest(){
    const a=APPS[chance.chaos()*4|0];
    protest={a,t:22};
    Sound.play('bell'); say(line('protest')+' ('+road(a)+')');
    askProtest(true);
  }
};
/* The card stays up for as long as the michil does. If talking fails, the other two answers remain. */
function askProtest(canTalk){
  const moti={label:'Moti bhai jan',hint:'Sure, but no whistle',run:sendMoti};
  const pay={label:'Cha khawan',hint:'-10 score, quick',run:()=>{ score=Math.max(0,score-10); if(protest) protest.t=.8; say(line('protestPay')); }};
  const talk={label:'Bujhiye bolen',hint:'Free, may fail',run:()=>{
    if(!protest) return;
    if(chance.luck()<.6){ protest.t=2; say(line('protestTalk')); award('union'); }
    else { protest.t+=5; tension=Math.min(100,tension+9); say(line('protestFail')); askProtest(false); }
  }};
  ask({id:'protest',title:'Rickshaw union michil!',text:'{r} road is blocked. Stop it fast.',road:protest.a,aiPick:0,t:protest.t,max:protest.t,
    options:canTalk?[moti,talk,pay]:[moti,pay]});
}
/* Moti bhai leaves the podium, breaks up the michil with his whistle and walks back. */
const MARCH={out:1.4,shout:1.4,back:1.4};
function sendMoti(){
  if(!protest||march) return;
  if(tea){ tea=null; if(!ai&&!call) setSignals(null); }
  if(choice&&choice.id==='tea'){ choice=null; paintChoice(); }
  march={a:protest.a,of:protest,t:0,done:false};
  protest.t=Math.max(protest.t,MARCH.out+MARCH.shout);
  say(line('motiGoes'));
}
function marchTick(dt){
  if(!march) return;
  march.t+=dt;
  if(!march.done&&march.t>=MARCH.out){ march.done=true; whistle(); say(line('motiShouts')); }
  if(protest&&protest===march.of&&march.t>=MARCH.out+MARCH.shout){ protest.t=0; tension=Math.max(0,tension-4); award('union'); }
  if(march.t>=MARCH.out+MARCH.shout+MARCH.back){ march=null; say(line('motiBack')); }
}
function drawMarch(){
  const total=MARCH.out+MARCH.shout+MARCH.back;
  const k=march.t<MARCH.out?march.t/MARCH.out:march.t<MARCH.out+MARCH.shout?1:Math.max(0,(total-march.t)/MARCH.back);
  const [tx,ty]=along(march.a,BOX_IN+40,44);
  const walking=k>0&&k<1, x=MID+(tx-MID)*k, y=MID+(ty-MID)*k-(walking?Math.abs(Math.sin(time*13))*4:0);
  const pose=march.t>=MARCH.out&&k===1?'whistle':'wild';
  g.save(); g.translate(x,y); g.scale(1.12,1.12); figure(pose,time,tension,rain>0,true); g.restore();
  if(k===1) tag(x,y-58,T('Michil bondho! Bari jan!'),'#fde68a');
}
function chaosTick(dt){
  choiceTick(dt);
  if(time>nextChaos&&!choice){
    if(!chaosBag.length){
      chaosBag=['cow','hawk','tea','call','protest'];
      for(let i=chaosBag.length-1;i>0;i--){ const j=chance.chaos()*(i+1)|0; [chaosBag[i],chaosBag[j]]=[chaosBag[j],chaosBag[i]]; }
    }
    const name=chaosBag.pop();
    /* troubles are far apart at first and close in as the shift goes on */
    nextChaos=time+(20+chance.chaos()*12)*(phaseAt(time).gap||1)*(1.5-.5*Math.min(1,time/180));
    const busy={cow,hawk,tea:tea||march,call,protest:protest||march}[name];
    if(!busy&&!(name==='protest'&&vip)) EVENTS[name]();
  }
  if(cow){
    cow.t+=dt;
    if(!cow.leaving&&cow.t>14) cow.leaving=.001;
    if(cow.leaving&&(cow.leaving+=dt)>1.6) cow=null;
    else if(!cow.leaving) tension=Math.min(100,tension+.2*dt);
    if(ai&&!march&&cow&&!cow.leaving&&cow.t>2&&whistleCd<=0) useWhistle();
  }
  if(hawk){ hawk.t-=dt; hawk.d-=15*dt; if(hawk.t<=0||hawk.d<30) hawk=null; }
  /* the AI shoos a hawker too, when no argument needs the whistle more */
  if(ai&&hawk&&hawk.t<9&&!march&&whistleCd<=0&&!cars.some(c=>c.argue>0)) useWhistle();
  if(flood&&(flood.t-=dt)<=0) flood=null;
  if(tea){
    tea.t-=dt;
    if(!ai&&!call&&(tea.flip-=dt)<=0){
      const wild=['NS','EW',null][chance.luck()*3|0];
      setSignals(wild); if(chance.luck()<.35) { signal[APPS[chance.luck()*4|0]]=true; paintPad(); }
      tea.flip=2.3;
    }
    if(tea.t<=0){ tea=null; if(!ai&&!call) setSignals(null); say(line('teaBack')); }
  }
  if(call&&(call.t-=dt)<=0){ call=null; aiAxis=null; aiTimer=0; setSignals(null); }
  marchTick(dt);
  if(protest&&(protest.t-=dt)<=0){ protest=null; if(choice&&choice.id==='protest'){ choice=null; paintChoice(); } if(!march) say(line('protestOver')); }
}
/* The whistle also sends off cows and hawkers. */
function shoo(){
  let done=false;
  if(cow&&!cow.leaving){ cow.leaving=.001; done=true; Sound.play('moo'); say(line('cowGone')); award('cow'); }
  if(hawk){ hawk=null; done=true; say(line('hawkGone')); }
  return done;
}

/* ---------- drawing ---------- */
function drawFlood(){
  if(!flood) return;
  const off=laneOff(flood.lane), fade=Math.min(1,flood.t/2);
  g.save(); g.globalAlpha=fade;
  for(let d=34,i=0;d<BOX_IN-4;d+=26,i++){
    const [x,y]=along(flood.a,d,off+Math.sin(i*2.3)*3), tall=flood.a==='N'||flood.a==='S';
    g.fillStyle='rgba(64,132,170,.62)'; g.beginPath(); g.ellipse(x,y,tall?19+i%3*2:24,tall?24:19+i%3*2,0,0,7); g.fill();
    const k=(time*.8+i*.31)%1;
    g.strokeStyle='rgba(210,240,255,'+(.7*(1-k))+')'; g.lineWidth=1.2; g.beginPath(); g.ellipse(x+Math.sin(i)*6,y,2+k*12,(2+k*12)*.6,0,0,7); g.stroke();
  }
  g.restore();
}
function drawCow(){
  const walk=cow.leaving?cow.leaving/1.6:Math.max(0,1-cow.t/1.6);
  const [x,y]=along(cow.a,BOX_IN-8,53+walk*72), f=FORWARD[cow.a];
  g.save(); g.translate(x,y); g.rotate(Math.atan2(f[0],-f[1])+(cow.leaving?0:Math.PI));
  const step=walk>0?Math.sin(time*12)*3:0;
  g.fillStyle='rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(3,6,31,17,0,0,7); g.fill();
  for(const [lx,ly,s] of [[-15,-13,1],[-15,13,-1],[12,-13,-1],[12,13,1]]) box(lx+step*s,ly-3,8,6,2,'#4a2f1d');
  const sway=Math.sin(time*5)*7;
  g.strokeStyle='#5b3a22'; g.lineWidth=2.5; g.beginPath(); g.moveTo(24,0); g.quadraticCurveTo(34,0,38,sway); g.stroke(); dot(38,sway,3,'#2b1b0f');
  g.fillStyle='#a86a3d'; g.beginPath(); g.ellipse(2,0,25,14,0,0,7); g.fill();
  g.fillStyle='#f4eadc'; for(const [px,py,rx,ry] of [[10,-5,9,6],[-6,6,8,5],[15,7,5,4]]){ g.beginPath(); g.ellipse(px,py,rx,ry,.5,0,7); g.fill(); }
  g.fillStyle='#8a5430'; g.beginPath(); g.ellipse(-27,0,12,9,0,0,7); g.fill();
  box(-41,-6,9,12,5,'#e9b9a0'); dot(-38,-2.5,1.2,'#4a2f1d'); dot(-38,2.5,1.2,'#4a2f1d');
  for(const s of [-1,1]){
    g.fillStyle='#8a5430'; g.beginPath(); g.ellipse(-24,s*12,3.5,6,s*-.6,0,7); g.fill();
    g.strokeStyle='#f1e3c0'; g.lineWidth=3; g.beginPath(); g.moveTo(-29,s*7); g.quadraticCurveTo(-37,s*14,-43,s*10); g.stroke();
    dot(-30,s*4,1.8,'#120a05');
  }
  /* an Eid garland */
  for(let i=-4;i<=4;i++) dot(-16-Math.abs(i)*.7,i*3,2.4,i%2?'#fbbf24':'#ff3d8b');
  g.restore();
  if(!cow.leaving&&cow.t>1.4&&Math.floor(time*1.3)%3===0) tag(x+46,y-48,T('Hambaa!'),'#fff');
}
function tag(x,y,text,fill){
  g.font='800 13px "Baloo Da 2",sans-serif'; g.textAlign='center'; g.textBaseline='middle';
  const w=g.measureText(text).width+14, cx=Math.max(w/2+4,Math.min(SIZE-w/2-4,x));
  box(cx-w/2,y-11,w,22,11,fill); g.fillStyle='#14181b'; g.fillText(text,cx,y+1);
}
function drawHawk(){
  const [x,y]=along(hawk.a,hawk.d,53+Math.sin(time*2.4)*5);
  dot(x+2,y+3,9,'rgba(0,0,0,.35)'); g.fillStyle='#0f9d76'; g.beginPath(); g.ellipse(x,y,6,9,0,0,7); g.fill();
  dot(x,y,4.5,'#a9714b'); dot(x,y-1,3.8,'#1d120b');
  ['#ef4444','#fbbf24','#38bdf8','#f472b6','#a3e635'].forEach((col,i)=>{
    const bx=x+Math.cos(i*1.26+time)*11, by=y-13+Math.sin(i*1.26+time)*6;
    g.strokeStyle='rgba(255,255,255,.6)'; g.lineWidth=.7; g.beginPath(); g.moveTo(x,y); g.lineTo(bx,by); g.stroke();
    dot(bx,by,5,col); dot(bx-1.5,by-1.5,1.4,'rgba(255,255,255,.8)');
  });
  tag(x,y-32,T('Balloon nen!'),'#fde68a');
}
function drawProtest(){
  const turn=HEADING[protest.a]+.95;
  [18,50,80].forEach((off,i)=>{
    const [x,y]=along(protest.a,BOX_IN+2,off);
    g.save(); g.translate(x,y); g.rotate(turn+(i-1)*.12);
    box(-16,-9,36,22,8,'rgba(0,0,0,.35)');
    g.drawImage(sprite({id:i+1,kind:'rickshaw'}),-18-PAD,-11-PAD,36+PAD*2,22+PAD*2);
    g.restore();
    const raise=Math.abs(Math.sin(time*7+i*2))*6;
    const [px,py]=along(protest.a,BOX_IN-19-i%2*6,off+8);
    dot(px,py,6,['#ef4444','#38bdf8','#fbbf24'][i]); dot(px,py,3.4,'#a9714b'); box(px-8,py-18-raise,16,10,2,'#fff'); g.fillStyle='#b91c1c'; g.fillRect(px-5,py-14-raise,10,2);
  });
  const [x,y]=along(protest.a,BOX_IN-54,55);
  tag(x,y,'মিছিল চলছে!','#ff6b6b');
}
function drawChaos(){
  if(protest) drawProtest();
  if(hawk) drawHawk();
  if(cow) drawCow();
  if(march) drawMarch();
  for(const c of cars){
    if(c.kind==='fire'&&c.s<=LINE+1&&!(signal[c.a]&&crossRed(c.a))){
      const p=pose(c); tag(p.x,p.y-30,!signal[c.a]?T('Fire! Green dorkar'):T('{x} bondho korun!',{x:T(axis(c.a)==='NS'?'East + West':'North + South')}),'#fecaca');
    }
    if(c.stall>0){ const p=pose(c); tag(p.x,p.y-24,T('Start hoy na!'),'#bfe3ff'); }
    if(c.boss){ const p=pose(c); g.strokeStyle='#e5e7eb'; g.lineWidth=1.5; g.beginPath(); g.moveTo(p.x,p.y); g.lineTo(p.x,p.y-20); g.stroke(); box(p.x,p.y-20,14,9,1,'#006a4e'); dot(p.x+6,p.y-15.5,2.8,'#f42a41'); }
  }
}
/* While you are deciding, the junction runs in slow motion. */
const pace=()=>choice&&!ai?.35:1;
function chaosNotices(list){
  if(pace()<1) list.push(T('Slow motion · choose'));
  if(cow&&!cow.leaving) list.push(T('Cow on {r} · whistle (Q)',{r:road(cow.a)}));
  if(flood) list.push(T('Waterlogged: {r}',{r:road(flood.a)}));
  if(hawk) list.push(T('Hawker: {r}',{r:road(hawk.a)}));
  if(protest) list.push(T('Michil: {r} {s}s',{r:road(protest.a),s:Math.ceil(protest.t)}));
  if(call) list.push(T('Boro sir: lights locked {s}s',{s:Math.ceil(call.t)}));
  if(tea) list.push(T('Cha break {s}s',{s:Math.ceil(tea.t)}));
}
/* While Moti bhai is away only the cup is left on the podium. */
function emptyPodium(cup){
  g.fillStyle='rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(MID+3,MID+30,25,9,0,0,7); g.fill();
  g.fillStyle='#e5e7eb'; g.beginPath(); g.ellipse(MID,MID+21,21,8,0,0,7); g.fill();
  if(!cup) return;
  box(MID-7,MID+6,14,15,3,'#fff'); box(MID-5,MID+8,10,5,2,'#9a5b2c');
  for(let i=0;i<3;i++){ const k=(time*.8+i/3)%1; dot(MID+Math.sin(k*6+i)*4,MID+3-k*22,2+k*3,'rgba(255,255,255,'+(.5*(1-k))+')'); }
  tag(MID,MID-30,T('Cha khacchi...'),'#fff');
}
