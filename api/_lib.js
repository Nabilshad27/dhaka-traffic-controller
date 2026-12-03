'use strict';
/* Shared by the leaderboard functions. Scores are kept in Upstash Redis, reached over its REST address.
   The address and token come from the project's environment variables; without them the online board is off. */
const crypto=require('crypto');

function setting(names,endings){
  const env=process.env;
  const exact=names.find(n=>env[n]);
  if(exact) return env[exact];
  /* the Vercel integration may put its own prefix in front of the names */
  const key=Object.keys(env).find(k=>endings.some(e=>k.endsWith(e))&&env[k]);
  return key?env[key]:'';
}
function store(){
  const url=setting(['UPSTASH_REDIS_REST_URL','KV_REST_API_URL'],['REDIS_REST_URL','KV_REST_API_URL']);
  const token=setting(['UPSTASH_REDIS_REST_TOKEN','KV_REST_API_TOKEN'],['REDIS_REST_TOKEN','KV_REST_API_TOKEN']);
  if(!url||!token) return null;
  return async(...command)=>{
    const res=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command.map(String))});
    const data=await res.json();
    if(!res.ok||data.error) throw new Error(data.error||'store '+res.status);
    return data.result;
  };
}

const MODES=['easy','normal','hard','daily'];
const isDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s);
/* A player's own date can be a day ahead of or behind the server's. */
const nearToday=s=>isDay(s)&&Math.abs(Date.parse(s+'T00:00:00Z')-Date.now())<2*864e5;
const boardKey=(mode,day)=>mode==='daily'?'dtc:board:daily:'+day:'dtc:board:'+mode;

function reply(res,status,body){
  res.statusCode=status;
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  res.end(JSON.stringify(body));
}
async function readBody(req){
  if(req.body!==undefined) return typeof req.body==='string'?JSON.parse(req.body):req.body;
  let text='';
  for await(const chunk of req){ text+=chunk; if(text.length>2000) throw new Error('too long'); }
  return JSON.parse(text||'{}');
}
/* Counts requests from one address for ten minutes. Only a scrambled form of the address is kept. */
async function tooMany(run,req,what,limit){
  const from=String(req.headers['x-forwarded-for']||'?').split(',')[0].trim();
  const key='dtc:rate:'+what+':'+crypto.createHash('sha256').update('dtc'+from).digest('hex').slice(0,24);
  const n=await run('INCR',key);
  if(Number(n)===1) await run('EXPIRE',key,600);
  return Number(n)>limit;
}
/* Says why the board is off, without showing any setting's name or value. */
function missing(){
  const keys=Object.keys(process.env).filter(k=>process.env[k]);
  if(keys.some(k=>/REST(_API)?_(URL|TOKEN)$/.test(k))) return 'only half of the address and token pair is set';
  if(keys.some(k=>/(REDIS|KV)_URL$/.test(k))) return 'a Redis address is set, but not the Upstash REST address and token';
  return 'no database settings reach this deployment';
}
/* Wraps a handler: answers 503 while no database is connected, and never leaks error details. */
const handler=work=>async(req,res)=>{
  try{
    const run=store();
    if(!run) return reply(res,503,{error:'off',why:missing()});
    await work(req,res,run);
  }catch(e){
    console.error(e);
    reply(res,500,{error:'server'});
  }
};

module.exports={MODES,nearToday,boardKey,reply,readBody,tooMany,handler};
