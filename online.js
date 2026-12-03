'use strict';
/* The leaderboard shared by everyone. It stays hidden unless the site has its database connected.
   Only shifts you play from the start can be posted, and only when you press the button. */
let worldOn=false, shift={asked:false,ticket:null,posted:null}, boardScope='device', worldAsk=0;

async function api(path,body){
  const res=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:undefined);
  const data=await res.json();
  if(!res.ok) throw new Error(data.error||'server');
  return data;
}
if(location.protocol.startsWith('http'))
  api('board?mode=normal').then(()=>{ worldOn=true; boardScope='world'; document.getElementById('scopes').hidden=false; }).catch(()=>{});

/* A new shift, or a hand-over: whatever ticket there was no longer counts. */
function worldReset(){ shift={asked:false,ticket:null,posted:null}; paintPost(); }
/* Called while you play. A takeover in the first few seconds still counts as playing from the start. */
function worldTick(){
  if(!worldOn||shift.asked||ai||tutorial||since>15) return;
  shift.asked=true;
  const mine=shift;
  mine.mode=daily?'daily':level;
  api('ticket',{mode:mine.mode,day:today()}).then(d=>{ mine.ticket=d.ticket; if(over) paintPost(); }).catch(()=>{});
}

const WHY={ticket:'This shift is too old to post.',slow:'Too many tries. Wait a few minutes.',refused:'The leaderboard did not accept that score.'};
function paintPost(){
  const button=$('post'), note=$('postnote');
  const ready=over&&!ai&&!tutorial&&score>0&&!!shift.ticket;
  button.hidden=!ready; button.disabled=!!shift.posted;
  const p=shift.posted;
  button.textContent=T(p?'Posted':'Post to the world leaderboard');
  note.textContent=!worldOn||!over||ai?''
    :p?T(p.k,{n:p.n,m:p.mode?T(MODE_NAMES[p.mode]):''})
    :ready?T('Your name and score will be visible to everyone.')
    :score>0&&since>15?T('The world leaderboard counts shifts you play from the start.'):'';
}
async function postScore(){
  const mine=shift;
  if(!mine.ticket||mine.posted) return;
  $('post').disabled=true; $('postnote').textContent=T('Sending...');
  try{
    const done=await api('board',{ticket:mine.ticket,name:$('pname').value.trim(),score,time:Math.floor(time-since),streak:bestStreak});
    mine.posted=done.rank?{k:'You are number {n} in the world on {m}!',n:done.rank,mode:mine.mode}:{k:'Posted. Not high enough to be listed yet.'};
    mine.id=done.id;
  }catch(e){
    if(WHY[e.message]) mine.posted={k:WHY[e.message]};
    else if(mine===shift){ $('post').disabled=false; $('postnote').textContent=T('Could not reach the leaderboard. Try again.'); return; }
  }
  if(mine===shift) paintPost();
}

/* The "Everyone" side of the leaderboard sheet. */
async function paintWorld(){
  const rows=$('boardrows'), note=$('boardnote'), asked=++worldAsk;
  rows.textContent=''; note.textContent=T('Loading...');
  try{
    const lists=await Promise.all(modesShown().map(async mode=>{
      const {list}=await api('board?mode='+mode+(mode==='daily'?'&day='+today():''));
      return list.map(e=>({...e,mode}));
    }));
    if(asked!==worldAsk||boardScope!=='world') return;
    const list=bestOf(lists,20);
    fillBoard(list,e=>e.id===shift.id);
    note.textContent=T(list.length?'Best shifts from all players.':'Nobody is on this board yet. Be the first.');
  }catch(e){
    if(asked===worldAsk) note.textContent=T('Could not reach the leaderboard.');
  }
}
