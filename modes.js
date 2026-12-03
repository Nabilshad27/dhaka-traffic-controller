'use strict';
/* A day in the life of the junction, the daily challenge, pop-ups and the score card picture. */
const DAY_LENGTH=150;
/* at = minutes after midnight on the junction clock. */
const PHASES=[
  {from:0,  id:'morning',at:450, rate:1},
  {from:15, id:'school', at:480, rate:1.05,extra:{rickshaw:.25}},
  {from:38, id:'office', at:570, rate:1.12,extra:{bus:.07,car:.1,bike:.08}},
  {from:60, id:'noon',   at:750, rate:.85},
  {from:80, id:'chhuti', at:960, rate:1.15,extra:{rickshaw:.3,bus:.05}},
  {from:102,id:'eid',    at:1140,rate:1.2,gap:.75,cows:true,extra:{pushcart:.08,cng:.05}},
  {from:130,id:'night',  at:1410,rate:.8}
];
const phaseAt=t=>PHASES.filter(p=>t%DAY_LENGTH>=p.from).pop();
const dayNumber=()=>Math.floor(time/DAY_LENGTH)+1;
/* The clock runs smoothly from one part of the day to the next, in five minute steps. */
function clockMins(){
  const t=time%DAY_LENGTH, i=PHASES.indexOf(phaseAt(time)), p=PHASES[i];
  const next=PHASES[i+1]||{from:DAY_LENGTH,at:PHASES[0].at+1440};
  return Math.floor((p.at+(next.at-p.at)*(t-p.from)/(next.from-p.from))/5)*5%1440;
}
function clockNow(){
  const mins=clockMins(), h=Math.floor(mins/60), hm=(h%12||12)+':'+String(mins%60).padStart(2,'0');
  if(lang!=='bn') return hm+(mins<720?' AM':' PM');
  return (h<4?'রাত':h<12?'সকাল':h<15?'দুপুর':h<18?'বিকাল':h<20?'সন্ধ্যা':'রাত')+' '+bnNum(hm);
}
let daily=false, current=null;

/* Separate random streams, so everyone playing today's challenge gets the same traffic. */
let chance={};
function mulberry(seed){
  return ()=>{ seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
}
const today=()=>{ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
function seedRun(){
  const base=daily?[...today()].reduce((h,ch)=>Math.imul(h,31)+ch.charCodeAt(0)|0,7):Math.random()*2**31|0;
  chance={};
  ['arrive','ambulance','vip','rain','chaos','luck','fire'].forEach((k,i)=>chance[k]=mulberry(base+i*7919));
}
/* Moves the day along quietly; only the clock shows it. Returns how busy the roads are. */
function dayTick(){
  const p=phaseAt(time);
  if(p!==current){
    if(current&&current.id==='eid'&&time-since>=28) award('eid');
    current=p;
    if(p.cows){ chaosBag.push('cow'); nextChaos=Math.min(nextChaos,time+5); }
  }
  return p.rate;
}

/* ---------- pop-up announcements for rain, VIPs, cows, floods and hawkers ---------- */
let banners=[];
function announce(title,sub,color){
  banners.push({title,sub,color,t:3.2,len:3.2});
  if(banners.length>2) banners.splice(1,banners.length-2);
}
function bannerTick(dt){
  if(!banners.length) return;
  /* hurry up when another one is waiting */
  if((banners[0].t-=dt*(banners.length>1?1.7:1))<=0) banners.shift();
}
function drawBanner(){
  const b=banners[0]; if(!b) return;
  const k=Math.max(0,Math.min(1,(b.len-b.t)/.22,b.t/.22));
  g.save(); g.globalAlpha=k; g.translate(MID,150-(1-k)*34); g.textAlign='center'; g.textBaseline='middle';
  g.font='400 30px Bungee,"Baloo Da 2",cursive'; const wide=g.measureText(b.title).width;
  g.font='700 17px "Baloo Da 2",sans-serif';
  const w=Math.min(SIZE-40,Math.max(wide,g.measureText(b.sub).width,300)+56);
  box(-w/2+5,-44+7,w,100,20,'rgba(0,0,0,.4)');
  box(-w/2,-44,w,100,20,'rgba(18,16,58,.96)');
  g.strokeStyle=b.color; g.lineWidth=4; g.beginPath(); g.roundRect(-w/2,-44,w,100,20); g.stroke();
  g.font='400 30px Bungee,"Baloo Da 2",cursive'; g.fillStyle=b.color; g.fillText(b.title,0,-5,w-30);
  g.font='700 17px "Baloo Da 2",sans-serif'; g.fillStyle='#fff'; g.fillText(b.sub,0,31,w-30);
  g.restore();
}

/* ---------- score card picture ---------- */
/* Where the game lives; printed on the score card and added to shared scores. */
const SITE='https://dhaka-traffic-controller.vercel.app/';
function scoreCard(){
  const c=document.createElement('canvas'); c.width=1080; c.height=1350;
  const main=g; g=c.getContext('2d');
  const bg=g.createLinearGradient(0,0,1080,1350); bg.addColorStop(0,'#2a1458'); bg.addColorStop(.55,'#12103a'); bg.addColorStop(1,'#073b45');
  g.fillStyle=bg; g.fillRect(0,0,1080,1350);
  glow(170,200,460,'244,114,182',.45); glow(930,360,460,'94,234,212',.32);
  g.setLineDash([26,18]); g.strokeStyle='#5eead4'; g.lineWidth=8; g.beginPath(); g.roundRect(34,34,1012,1282,44); g.stroke(); g.setLineDash([]);
  for(let x=34,i=0;x<1046;x+=60,i++){ g.fillStyle=i%2?'#1b1b2f':'#f8fafc'; g.fillRect(x,1230,Math.min(60,1046-x),56); }
  g.textAlign='center'; g.textBaseline='middle';
  const text=(t,y,size,col,font,shadow)=>{
    g.font=(font?'400 ':'800 ')+size+'px '+(font||'"Baloo Da 2",sans-serif');
    if(shadow){ g.fillStyle=shadow; g.fillText(t,546,y+7,940); }
    g.fillStyle=col; g.fillText(t,540,y,940);
  };
  const display='Bungee,"Baloo Da 2",cursive';
  text(T('Dhaka Road Cinema presents').toUpperCase(),112,34,'#99f6e4');
  text(T('JAM CHARBE NA'),208,92,'#c6ff4d',display,'#ff3d8b');
  const name=$('pname').value.trim();
  if(name) text(name,288,50,'#fff',null,'#4c1d95');
  g.save(); g.translate(540,525); g.scale(5.4,5.4); figure('whistle',time,20,false); g.restore();
  const rank=rankFor(score,level);
  text(rank[1].toUpperCase(),760,70,'#fde047',display,'#4c1d95');
  text(String(score),905,170,'#fff',display,'#ff3d8b');
  text(T('points in {t} · best streak {b}',{t:clock(time-since),b:bestStreak}),1030,40,'#e9fffb');
  text((daily?T('Daily challenge {d}',{d:today()}):(lang==='bn'?PLACE.bn:PLACE.name)+', '+T(NAMES_LEVEL[level]))+' · '+T('jammed at {c}, day {n}',{c:clockNow(),n:dayNumber()}),1090,36,'#f9a8d4');
  text(rank[2],1158,36,'#99f6e4');
  text(T('Khelun: ')+SITE.replace(/^https:\/\/|\/$/g,''),1206,32,'#fde047');
  g=main;
  return c;
}
function saveCard(){
  scoreCard().toBlob(blob=>{
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob); link.download='jam-charbe-na-'+score+'.png';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),4000);
  },'image/png');
}
