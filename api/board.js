'use strict';
/* GET lists the best shifts. POST adds one, using the ticket given when the shift began. */
const {MODES,nearToday,boardKey,reply,readBody,tooMany,handler}=require('./_lib');

const SHOWN=20, KEPT=200;
/* The most a shift of this length could plausibly score: every vehicle that can arrive, at the top combo,
   plus every bonus. It is generous on purpose; it only stops impossible numbers. Matches LEVELS in the game. */
const TRAFFIC={easy:[.33,.0034],normal:[.43,.0053],hard:[.65,.0104],daily:[.43,.0053]};
function ceiling(mode,t){
  const [base,ramp]=TRAFFIC[mode];
  const arrivals=Math.min(4*t,1.35*(base*t+ramp*t*t/2))+30;
  return Math.round(4*arrivals+2*t+100);
}
const RUDE=/(fuck|shit|bitch|cunt|nigg|porn|sex|chod|magi|khanki)/i;
function cleanName(value){
  let name=String(value||'').normalize('NFC')
    /* control and invisible characters go, apart from the two joiners Bangla spelling needs */
    .replace(/(?![‌‍])[\p{Cc}\p{Cf}]/gu,'')
    .replace(/[<>]/g,'').replace(/\s+/g,' ').trim();
  name=[...name].slice(0,24).join('');
  if(!name||RUDE.test(name)||/(https?:|www\.|\.(com|net|org|xyz)\b)/i.test(name)) return 'Naam nai';
  return name;
}
const whole=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;

module.exports=handler(async(req,res,run)=>{
  if(req.method==='GET'){
    const query=new URL(req.url,'http://x').searchParams;
    const mode=query.get('mode'), day=query.get('day');
    if(!MODES.includes(mode)||(mode==='daily'&&!nearToday(day))) return reply(res,400,{error:'bad'});
    const members=await run('ZRANGE',boardKey(mode,day),0,SHOWN-1,'REV')||[];
    const list=members.map(m=>{ try{ const e=JSON.parse(m); return {id:e.id,name:e.name,score:e.score,time:e.time,date:e.date}; }catch(x){ return null; } }).filter(Boolean);
    return reply(res,200,{list});
  }
  if(req.method!=='POST') return reply(res,405,{error:'method'});
  let body;
  try{ body=await readBody(req); }catch(e){ return reply(res,400,{error:'bad'}); }
  const {ticket,name,score,time,streak}=body||{};
  if(typeof ticket!=='string'||!/^[0-9a-f-]{36}$/.test(ticket)) return reply(res,400,{error:'ticket'});
  if(!whole(score,1,1e6)||!whole(time,5,3*3600)||!whole(streak,0,1e6)) return reply(res,400,{error:'bad'});
  if(await tooMany(run,req,'score',30)) return reply(res,429,{error:'slow'});
  /* reading the ticket also destroys it, so one shift cannot be posted twice */
  const saved=await run('GETDEL','dtc:ticket:'+ticket);
  if(!saved) return reply(res,400,{error:'ticket'});
  const {mode,day,at}=JSON.parse(saved);
  const passed=(Date.now()-at)/1000;
  if(time>passed+8||streak>score||score>ceiling(mode,time)) return reply(res,422,{error:'refused'});
  const entry={id:ticket.slice(0,8),name:cleanName(name),score,time,date:day};
  const key=boardKey(mode,day), member=JSON.stringify(entry);
  await run('ZADD',key,score,member);
  const rank=await run('ZREVRANK',key,member);
  await run('ZREMRANGEBYRANK',key,0,-(KEPT+1));
  if(mode==='daily') await run('EXPIRE',key,3*86400);
  reply(res,200,{id:entry.id,rank:rank===null||rank>=KEPT?0:Number(rank)+1});
});
module.exports.ceiling=ceiling;
module.exports.cleanName=cleanName;
