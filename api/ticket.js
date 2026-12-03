'use strict';
/* A ticket is handed out when a shift starts. A score is only accepted with one, once,
   and only if enough real time has passed for the shift to have been played. */
const crypto=require('crypto');
const {MODES,nearToday,reply,readBody,tooMany,handler}=require('./_lib');

module.exports=handler(async(req,res,run)=>{
  if(req.method!=='POST') return reply(res,405,{error:'method'});
  let body;
  try{ body=await readBody(req); }catch(e){ return reply(res,400,{error:'bad'}); }
  const {mode,day}=body||{};
  if(!MODES.includes(mode)||!nearToday(day)) return reply(res,400,{error:'bad'});
  if(await tooMany(run,req,'ticket',80)) return reply(res,429,{error:'slow'});
  const ticket=crypto.randomUUID();
  await run('SET','dtc:ticket:'+ticket,JSON.stringify({mode,day,at:Date.now()}),'EX',3*3600);
  reply(res,200,{ticket});
});
