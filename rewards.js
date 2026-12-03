'use strict';
/* Badges, the new looks they unlock for Moti bhai, and the leaderboard. All kept on this device. */
const readSaved=(key,fallback)=>{ try{ return JSON.parse(localStorage.getItem(key))??fallback; }catch(e){ return fallback; } };
const writeSaved=(key,value)=>{ try{ localStorage.setItem(key,JSON.stringify(value)); }catch(e){} };

/* ---------- badges ---------- */
const TIERS={bronze:{points:10,medal:'🥉'},silver:{points:25,medal:'🥈'},gold:{points:50,medal:'🥇'}};
/* Totals that carry over from one shift to the next. */
const lifetime=Object.assign({cars:0,whistled:0},readSaved('dtc-stats',{}));
const saveLifetime=()=>writeSaved('dtc-stats',lifetime);
let ambulances=0;
const mine=value=>ai?0:value;
/* id, icon, name, how to earn it, tier, and (when it can be counted) [so far, needed] */
const BADGES=[
  ['starter','🚦','Notun Duty','Score 100 in one shift','bronze',()=>[mine(score),100]],
  ['cow','🐄','Goru Bondhu','Whistle a cow off the road','bronze'],
  ['union','🤝','Union Leader','End a rickshaw michil by talking or sending Moti bhai','bronze'],
  ['clean','🕊️','Shanti Junction','Go 60 seconds without an argument','bronze',()=>[mine(Math.floor(quiet)),60]],
  ['daily','📅','Roj Hajira','Finish a daily challenge','bronze'],
  ['ambulance','🚑','Ambulance Hero','Get 3 ambulances through quickly in one shift','silver',()=>[mine(ambulances),3]],
  ['combo','🔥','Ki Control, Mama','Reach a 40 vehicle streak','silver',()=>[mine(bestStreak),40]],
  ['brave','📞','Shahoshi Sergeant','Refuse Boro sir and get away with it','silver'],
  ['whistle','📣','Bashi Master','Whistle apart 30 arguing vehicles, over all shifts','silver',()=>[lifetime.whistled,30]],
  ['marathon','⏱️','Jam er Baba','Last 3 minutes in one shift','silver',()=>[mine(Math.floor(time-since)),180]],
  ['eid','🌙','Eid Survivor','Get through the Eid shopping rush','silver'],
  ['legend','🏆','Dhaka Legend','Score 600 in one shift','gold',()=>[mine(score),600]],
  ['pro','👑','Junction er Raja','Score 1000 in one shift','gold',()=>[mine(score),1000]],
  ['road','🛺','Hajar Gari','Move 2000 vehicles, over all shifts','gold',()=>[lifetime.cars,2000]]
];
let earned=readSaved('dtc-badges',[]).filter(id=>BADGES.some(b=>b[0]===id));
const badgePoints=()=>earned.reduce((sum,id)=>sum+TIERS[BADGES.find(b=>b[0]===id)[4]].points,0);

/* ---------- rewards: looks for Moti bhai ---------- */
const NAVY=['#17224a','#22306b'];
const OUTFITS=[
  {id:'classic',name:'Classic',at:0,vest:'#b6f23c',cap:NAVY},
  {id:'komola',name:'Komola Vest',at:30,vest:'#fb923c',cap:NAVY},
  {id:'chashma',name:'Kala Chashma',at:80,vest:'#b6f23c',cap:NAVY,shades:true},
  {id:'hero',name:'Cinema Hero',at:150,vest:'#ff3d8b',cap:['#4c1d95','#6d28d9'],shades:true},
  {id:'sonali',name:'Sonali Cap',at:230,vest:'#5eead4',cap:['#b45309','#fbbf24']},
  {id:'legend',name:'Dhaka Legend',at:330,vest:'#fbbf24',cap:['#991b1b','#dc2626'],shades:true,shirt:'#fff3c4'}
];
let wearing=readSaved('dtc-outfit','classic');
const outfit=()=>OUTFITS.find(o=>o.id===wearing&&badgePoints()>=o.at)||OUTFITS[0];
function wear(id){ wearing=id; writeSaved('dtc-outfit',id); }

let toasts=[];
function nextToast(){
  const toast=$('toast');
  if(!toasts.length){ toast.classList.remove('show'); nextToast.busy=false; return; }
  nextToast.busy=true; toast.textContent=toasts.shift(); toast.classList.add('show');
  setTimeout(nextToast,3200);
}
function cheerToast(text){ toasts.push(text); if(!nextToast.busy) nextToast(); }
function award(id){
  if(ai||tutorial||earned.includes(id)) return;
  const before=badgePoints();
  earned.push(id); writeSaved('dtc-badges',earned);
  const [,icon,name,,tier]=BADGES.find(b=>b[0]===id);
  cheerToast(icon+' '+TIERS[tier].medal+' '+T('Badge: {n} · +{p} points',{n:T(name),p:TIERS[tier].points}));
  const unlocked=OUTFITS.filter(o=>o.at>before&&o.at<=badgePoints()).pop();
  if(unlocked){ wear(unlocked.id); cheerToast(T('🎁 Reward unlocked: {n}. Moti bhai is wearing it!',{n:T(unlocked.name)})); }
  Sound.play('bonus');
}
function badgeTick(dt){
  quiet+=dt;
  if(ai||tutorial) return;
  if(score>=100) award('starter');
  if(score>=600) award('legend');
  if(score>=1000) award('pro');
  if(quiet>=60) award('clean');
  if(time-since>=180) award('marathon');
  if(lifetime.whistled>=30) award('whistle');
  if(lifetime.cars>=2000) award('road');
}

/* A small picture of the officer in a given look. */
function outfitPicture(canvas,look){
  const main=g; g=canvas.getContext('2d');
  g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,canvas.width,canvas.height);
  g.translate(canvas.width/2,67); g.scale(1.6,1.6);
  figure('ahead',0,20,false,false,look);
  g=main;
}
function paintBadges(){
  const have=badgePoints(), total=BADGES.reduce((sum,b)=>sum+TIERS[b[4]].points,0);
  const next=OUTFITS.find(o=>o.at>have);
  $('badgecount').textContent=T('{a} of {b} badges · {c} of {d} points.',{a:earned.length,b:BADGES.length,c:have,d:total})+' '+(next?T('{n} more points unlock {o}.',{n:next.at-have,o:T(next.name)}):T('Every reward unlocked!'));
  $('badgebar').style.width=Math.round(have/total*100)+'%';
  const shelf=$('outfits'); shelf.textContent='';
  for(const o of OUTFITS){
    const open=have>=o.at, b=document.createElement('button'), c=document.createElement('canvas');
    c.width=110; c.height=120; outfitPicture(c,o);
    b.type='button'; b.disabled=!open; b.className=outfit().id===o.id?'sel':'';
    b.setAttribute('aria-pressed',outfit().id===o.id);
    b.appendChild(c);
    b.insertAdjacentHTML('beforeend',label(T(o.name),!open?'🔒 '+T('{n} points',{n:o.at}):T(outfit().id===o.id?'Wearing':'Tap to wear')));
    b.onclick=()=>{ wear(o.id); Sound.play('click'); paintBadges(); };
    shelf.appendChild(b);
  }
  $('badgelist').innerHTML=BADGES.map(([id,icon,name,how,tier,count])=>{
    const won=earned.includes(id);
    let meter='';
    if(!won&&count){
      const [at,need]=count(), part=Math.min(at,need);
      meter='<span class="meter"><u style="width:'+Math.round(part/need*100)+'%"></u></span><small>'+part+' / '+need+'</small>';
    }
    return '<li class="'+(won?'won':'')+'"><i aria-hidden="true">'+(won?icon:'🔒')+'</i><span><b>'+TIERS[tier].medal+' '+T(name)+' <em>+'+TIERS[tier].points+'</em></b>'+T(how)+meter+'</span></li>';
  }).join('');
}

/* ---------- leaderboard: the ten best shifts on this device, for each level ---------- */
const BOARD_SIZE=10;
let boards=readSaved('dtc-board',{}), lastEntry=null, shownBoard='all';
const boardKey=()=>daily?'daily-'+today():level;
const playerName=()=>$('pname').value.trim()||'Naam nai';
/* Returns the place taken (1 is the top), or 0 if the shift did not make the list. */
function addToBoard(){
  lastEntry=null;
  if(ai||tutorial||score<=0) return 0;
  const key=boardKey();
  for(const old of Object.keys(boards)) if(old.startsWith('daily-')&&old!=='daily-'+today()) delete boards[old];
  const entry={id:Date.now()+'-'+Math.random().toString(36).slice(2),name:playerName(),score,time:Math.floor(time-since),date:today()};
  const list=(boards[key]||[]).concat(entry).sort((p,q)=>q.score-p.score).slice(0,BOARD_SIZE);
  boards[key]=list; writeSaved('dtc-board',boards);
  const place=list.indexOf(entry)+1;
  if(place) lastEntry={key,id:entry.id};
  return place;
}
function renameEntry(){
  if(!lastEntry) return;
  const entry=(boards[lastEntry.key]||[]).find(e=>e.id===lastEntry.id);
  if(entry){ entry.name=playerName(); writeSaved('dtc-board',boards); }
}
const MODE_NAMES={easy:'Easy',normal:'Normal',hard:'Hard',daily:'Daily'};
/* the boards behind a filter: "All" mixes every difficulty into one list */
const modesShown=()=>shownBoard==='all'?Object.keys(MODE_NAMES):[shownBoard];
const bestOf=(lists,most)=>lists.flat().sort((p,q)=>q.score-p.score).slice(0,most);
const shortDay=date=>{ const d=new Date(date+'T00:00:00'); return isNaN(d)?'':d.toLocaleDateString(lang==='bn'?'bn-BD':'en-GB',{day:'numeric',month:'short'}); };
/* Writes each shift as text, so a name can never be read as markup. */
function fillBoard(list,isMine){
  const rows=$('boardrows'); rows.textContent='';
  const add=(parent,tag,cls,text)=>{ const el=document.createElement(tag); if(cls) el.className=cls; if(text!==undefined) el.textContent=text; parent.appendChild(el); return el; };
  list.forEach((e,i)=>{
    const you=isMine(e), row=add(rows,'li',[['gold','silver','bronze'][i],you?'new':''].filter(Boolean).join(' '));
    add(row,'span','rank',['🥇','🥈','🥉'][i]||i+1);
    const who=add(row,'span','who');
    add(who,'b','',e.name);
    add(who,'small','',(you?T('You · '):'')+'⏱ '+(lang==='bn'?bnNum(clock(e.time)):clock(e.time))+' · '+shortDay(e.date));
    add(row,'span','lvl '+e.mode,T(MODE_NAMES[e.mode]));
    add(add(row,'span','pts',e.score),'small','',T('points'));
  });
}
function paintBoard(){
  document.querySelectorAll('[data-board]').forEach(b=>{
    const on=b.dataset.board===shownBoard; b.className=on?'sel':''; b.setAttribute('aria-pressed',on);
  });
  document.querySelectorAll('[data-scope]').forEach(b=>{
    const on=b.dataset.scope===boardScope; b.className=on?'sel':''; b.setAttribute('aria-pressed',on);
  });
  if(boardScope==='world'){ paintWorld(); return; }
  const list=bestOf(modesShown().map(mode=>(boards[mode==='daily'?'daily-'+today():mode]||[]).map(e=>({...e,mode}))),BOARD_SIZE);
  fillBoard(list,e=>!!lastEntry&&e.id===lastEntry.id);
  $('boardnote').textContent=T(list.length?'Best shifts played on this device.':shownBoard==='daily'?'Nobody has finished today\'s challenge yet.':'No shifts here yet. Take over from Moti bhai and set the first score.');
}
addEventListener('pagehide',saveLifetime);
