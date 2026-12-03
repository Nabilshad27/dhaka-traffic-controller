'use strict';
/* A day in the life of the junction, the daily challenge, badges and the score card picture. */
const DAY_LENGTH=150;
const PHASES=[
  {from:0,  id:'morning',clock:'7:30 AM', title:'Shubho Shokal!',      sub:'The roads are calm. Warm up.',               color:'#fde047',rate:1},
  {from:15, id:'school', clock:'8:00 AM', title:'School er time!',     sub:'Rickshaws full of school kids.',             color:'#5eead4',rate:1.05,extra:{rickshaw:.25}},
  {from:38, id:'office', clock:'9:30 AM', title:'Office rush!',        sub:'Everyone is late. Buses and cars pour in.',  color:'#5aa9ff',rate:1.12,extra:{bus:.07,car:.1,bike:.08}},
  {from:58, id:'jumma',  clock:'1:00 PM', title:'Jumma time',          sub:'Quiet roads... for now.',                    color:'#c6ff4d',rate:.6,
    wave:{after:15,rate:1.9,title:'Jumma shesh!',sub:'Everyone is back on the road at once.'}},
  {from:80, id:'chhuti', clock:'4:00 PM', title:'School chutir time!', sub:'The rickshaw flood has started.',            color:'#ffb454',rate:1.15,extra:{rickshaw:.3,bus:.05}},
  {from:102,id:'eid',    clock:'7:00 PM', title:'Eid shopping rush!',  sub:'The market is packed. Watch out for cows.',  color:'#ff7ab0',rate:1.2,gap:.75,cows:true,extra:{pushcart:.08,cng:.05}},
  {from:130,id:'night',  clock:'11:30 PM',title:'Raat hoye gelo',      sub:'Fewer vehicles. Take a breath.',             color:'#a78bfa',rate:.8}
];
const phaseAt=t=>PHASES.filter(p=>t%DAY_LENGTH>=p.from).pop();
const dayNumber=()=>Math.floor(time/DAY_LENGTH)+1;
let daily=false, current=null, waving=false;

/* Separate random streams, so everyone playing today's challenge gets the same traffic. */
let chance={};
function mulberry(seed){
  return ()=>{ seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
}
const today=()=>{ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
function seedRun(){
  const base=daily?[...today()].reduce((h,ch)=>Math.imul(h,31)+ch.charCodeAt(0)|0,7):Math.random()*2**31|0;
  chance={};
  ['arrive','ambulance','vip','rain','chaos','luck'].forEach((k,i)=>chance[k]=mulberry(base+i*7919));
}
/* Moves the day along, announcing each new part of it. Returns how busy the roads are. */
function dayTick(){
  const p=phaseAt(time);
  if(p!==current){
    if(current&&current.id==='eid') award('eid');
    current=p; waving=false;
    announce(p.title,p.sub,p.color,(dayNumber()>1?'Din '+dayNumber()+' · ':'')+p.clock);
    if(time>1){ say(p.title+' '+p.sub); Sound.play('ping'); }
    if(p.cows){ chaosBag.push('cow'); nextChaos=Math.min(nextChaos,time+5); }
  }
  if(p.wave&&time%DAY_LENGTH>=p.from+p.wave.after){
    if(!waving){ waving=true; announce(p.wave.title,p.wave.sub,p.color,p.clock); say(p.wave.title+' '+p.wave.sub); Sound.play('ping'); }
    return p.wave.rate;
  }
  return p.rate;
}

/* ---------- pop-up announcements ---------- */
let banners=[];
function announce(title,sub,color,tag){
  banners.push({title,sub,color,tag,t:3.2,len:3.2});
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
  if(b.tag){
    g.font='800 15px "Baloo Da 2",sans-serif'; const tw=g.measureText(b.tag).width+26;
    box(-tw/2,-57,tw,26,13,b.color); g.fillStyle='#12103a'; g.fillText(b.tag,0,-43);
  }
  g.restore();
}

/* ---------- badges ---------- */
const BADGES=[
  ['ambulance','🚑','Ambulance Hero','Get 3 ambulances through quickly in one shift'],
  ['combo','🔥','Ki Control, Mama','Reach a 40 vehicle streak'],
  ['cow','🐄','Goru Bondhu','Whistle a cow off the road'],
  ['union','🤝','Union Leader','Talk a rickshaw michil into leaving'],
  ['brave','📞','Shahoshi Sergeant','Refuse Boro sir and get away with it'],
  ['clean','🕊️','Shanti Junction','Go 60 seconds without an argument'],
  ['marathon','⏱️','Jam er Baba','Last 3 minutes in one shift'],
  ['legend','🏆','Dhaka Legend','Score 600 in one shift'],
  ['eid','🌙','Eid Survivor','Get through the Eid shopping rush'],
  ['daily','📅','Roj Hajira','Finish a daily challenge']
];
let earned=[];
try{ earned=JSON.parse(localStorage.getItem('dtc-badges'))||[]; }catch(e){}
let ambulances=0;
function award(id){
  if(ai||earned.includes(id)) return;
  earned.push(id);
  try{ localStorage.setItem('dtc-badges',JSON.stringify(earned)); }catch(e){}
  const b=BADGES.find(x=>x[0]===id);
  const toast=$('toast'); toast.textContent=b[1]+' Badge: '+b[2]; toast.classList.add('show');
  clearTimeout(award.timer); award.timer=setTimeout(()=>toast.classList.remove('show'),3500);
  Sound.play('bonus');
}
function badgeTick(dt){
  quiet+=dt;
  if(quiet>=60) award('clean');
  if(time>=180) award('marathon');
  if(score>=600) award('legend');
}
function paintBadges(){
  $('badgecount').textContent=earned.length+' of '+BADGES.length+' earned';
  $('badgelist').innerHTML=BADGES.map(([id,icon,name,how])=>'<li class="'+(earned.includes(id)?'won':'')+'"><i aria-hidden="true">'+(earned.includes(id)?icon:'🔒')+'</i><span><b>'+name+'</b>'+how+'</span></li>').join('');
}

/* ---------- score card picture ---------- */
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
  text('DHAKA ROAD CINEMA PRESENTS',112,34,'#99f6e4');
  text('JAM CHARBE NA',208,92,'#c6ff4d','Bungee,cursive','#ff3d8b');
  g.save(); g.translate(540,525); g.scale(5.4,5.4); figure('whistle',time,20,false); g.restore();
  const rank=rankFor(score,level);
  text(rank[1].toUpperCase(),760,70,'#fde047','Bungee,cursive','#4c1d95');
  text(String(score),905,170,'#fff','Bungee,cursive','#ff3d8b');
  text('points in '+clock(time)+' · best streak '+bestStreak,1030,40,'#e9fffb');
  text((daily?'Daily challenge '+today():level+' shift')+' · jammed at '+phaseAt(time).clock+', day '+dayNumber(),1090,36,'#f9a8d4');
  text(rank[2],1165,38,'#99f6e4');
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
