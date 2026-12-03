'use strict';
/* English or Bangla. Everything the player reads passes through T(), which falls back to the English. */
let lang=(()=>{ try{ return localStorage.getItem('dtc-lang')==='bn'?'bn':'en'; }catch(e){ return 'en'; } })();
/* iPhone Safari draws centred Bangla on a canvas as if it were left-aligned, and ignores the
   width limit. Its measuring is right, though, so for Bangla text: measure, place it by hand, and squeeze it. */
(()=>{
  const P=CanvasRenderingContext2D.prototype, fill=P.fillText, stroke=P.strokeText, BANGLA=/[ঀ-৿]/;
  const fix=draw=>function(text,x,y,most){
    text=String(text);
    if(!BANGLA.test(text)) return most===undefined?draw.call(this,text,x,y):draw.call(this,text,x,y,most);
    const align=this.textAlign, w=this.measureText(text).width;
    const squeeze=most!==undefined&&w>most?most/w:1, drawn=w*squeeze;
    const rtl=this.direction==='rtl', end=align==='end'?!rtl:align==='start'?rtl:align==='right';
    const left=align==='center'?x-drawn/2:end?x-drawn:x;
    this.save(); this.textAlign='left'; this.direction='ltr'; this.translate(left,y); this.scale(squeeze,1);
    draw.call(this,text,0,0); this.restore();
  };
  P.fillText=fix(fill); P.strokeText=fix(stroke);
})();
const bnNum=s=>String(s).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
function T(text,vars){
  let out=lang==='bn'&&BN[text]!==undefined?BN[text]:text;
  if(vars) out=out.replace(/\{(\w+)\}/g,(m,k)=>lang==='bn'?bnNum(vars[k]):vars[k]);
  return out;
}
const road=a=>T(NAMES[a]);
/* Words fixed in the page: data-t swaps the text, data-th the markup, data-tp a placeholder. The English is kept on first use. */
function applyLang(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-t]').forEach(el=>{ if(!el.dataset.t) el.dataset.t=el.textContent.trim().replace(/\s+/g,' '); el.textContent=T(el.dataset.t); });
  document.querySelectorAll('[data-th]').forEach(el=>{ if(!el.dataset.th) el.dataset.th=el.innerHTML.trim(); el.innerHTML=T(el.dataset.th); });
  document.querySelectorAll('[data-tp]').forEach(el=>{ if(!el.dataset.tp) el.dataset.tp=el.placeholder; el.placeholder=T(el.dataset.tp); });
  document.querySelectorAll('.langbtn').forEach(b=>{ b.textContent=lang==='bn'?'English':'বাংলা'; b.setAttribute('aria-label',lang==='bn'?'Switch to English':'বাংলায় দেখুন'); });
}

const BN={
  /* page */
  'Dhaka <em>Traffic</em> Controller':'ঢাকা <em>ট্রাফিক</em> কন্ট্রোলার',
  'Mohakhali junction. Everyone is in a hurry.':'মহাখালী মোড়। সবারই তাড়া।',
  'Sergeant Moti bhai':'সার্জেন্ট মতি ভাই','Score':'স্কোর','Time':'সময়','Your best':'আপনার সেরা',
  'City tension':'শহরের টেনশন','▼ calming':'▼ কমছে','▲ rising':'▲ বাড়ছে',
  'Difficulty (starts a new shift)':'কঠিনতা (নতুন শিফট শুরু হবে)',
  'Easy':'সহজ','Normal':'সাধারণ','Hard':'কঠিন','Daily':'দৈনিক','All':'সব',
  'Daily challenge':'দৈনিক চ্যালেঞ্জ','Daily: on':'দৈনিক: চালু','Badges':'ব্যাজ','Leaderboard':'লিডারবোর্ড','Practice':'প্র্যাকটিস','How to play':'কীভাবে খেলবেন',
  'Signals (tap, WASD or arrows)':'সিগন্যাল (ট্যাপ, WASD বা অ্যারো)',
  'North':'উত্তর','South':'দক্ষিণ','East':'পূর্ব','West':'পশ্চিম','All stop':'সব থামাও','Space':'স্পেস',
  'North + South':'উত্তর + দক্ষিণ','East + West':'পূর্ব + পশ্চিম',
  'Police whistle (Q)':'পুলিশের বাঁশি (Q)','Police whistle (take over first)':'পুলিশের বাঁশি (আগে ডিউটি নিন)',
  'Moti bhai is at the michil':'মতি ভাই মিছিলে','Whistle ready in {n}s':'{n} সেকেন্ডে বাঁশি তৈরি',
  'Effects: on':'ইফেক্ট: চালু','Effects: off':'ইফেক্ট: বন্ধ','Music: on':'মিউজিক: চালু','Music: off':'মিউজিক: বন্ধ',
  'Volume':'ভলিউম','Pause':'বিরতি','Resume':'আবার চালু',
  'Duty nin':'ডিউটি নিন','Take over from Moti bhai (T)':'মতি ভাইয়ের কাছ থেকে নিন (T)',
  'Moti bhai ke den':'মতি ভাইকে দেন','Hand back to the AI (T)':'এআই-কে ফেরত দিন (T)',
  'AI Moti bhai duty te.':'এআই মতি ভাই ডিউটিতে।','Duty apnar, boss.':'ডিউটি আপনার, বস।',
  'AI ON DUTY':'এআই ডিউটিতে','YOU':'আপনি',
  /* end of a shift */
  'TOTAL JAM!':'টোটাল জ্যাম!','Arekbar, boss':'আরেকবার, বস','Try again':'আবার চেষ্টা করুন',
  'Your name (leaderboard and score card)':'আপনার নাম (লিডারবোর্ড ও স্কোর কার্ড)','Apnar naam (optional)':'আপনার নাম (ঐচ্ছিক)',
  'Download score card':'স্কোর কার্ড ডাউনলোড','Share my score':'স্কোর শেয়ার করুন','Copy my score':'স্কোর কপি করুন','Copied!':'কপি হয়েছে!',
  'You scored {s} in {t}. Best streak {b}.':'আপনি {t} মিনিটে {s} পয়েন্ট পেয়েছেন। সেরা স্ট্রিক {b}।',
  'The AI officer scored {s} in {t}. Best streak {b}.':'এআই অফিসার {t} মিনিটে {s} পয়েন্ট পেয়েছে। সেরা স্ট্রিক {b}।',
  'New best!':'নতুন রেকর্ড!','AI rank: ':'এআই র‍্যাঙ্ক: ','Apnar rank: ':'আপনার র‍্যাঙ্ক: ',
  "#{n} on today's challenge leaderboard":'আজকের চ্যালেঞ্জ লিডারবোর্ডে #{n}','#{n} on the {l} leaderboard':'{l} লিডারবোর্ডে #{n}',
  'I scored {s} at Mohakhali junction, Dhaka ({m}) before the total jam. Rank: {r}. Can you beat it?':'টোটাল জ্যামের আগে ঢাকার মহাখালী মোড়ে আমি {s} পয়েন্ট পেয়েছি ({m})। র‍্যাঙ্ক: {r}। পারবেন হারাতে?',
  'The AI officer scored {s} at Mohakhali junction, Dhaka ({m}) before the total jam. Rank: {r}. Can you beat it?':'টোটাল জ্যামের আগে ঢাকার মহাখালী মোড়ে এআই অফিসার {s} পয়েন্ট পেয়েছে ({m})। র‍্যাঙ্ক: {r}। পারবেন হারাতে?',
  'daily challenge {d}':'দৈনিক চ্যালেঞ্জ {d}',
  /* opening screen */
  'Dhaka Road Cinema presents':'ঢাকা রোড সিনেমা পরিবেশিত','JAM CHARBE NA':'জ্যাম ছাড়বে না',
  'Starring rickshaw · CNG · bus · and Sergeant Moti bhai':'অভিনয়ে রিকশা · সিএনজি · বাস · এবং সার্জেন্ট মতি ভাই',
  'You are on traffic duty from morning to night. Move as many vehicles as you can before the city jams.':'সকাল থেকে রাত পর্যন্ত আপনার ট্রাফিক ডিউটি। শহর জ্যাম হওয়ার আগে যত পারেন গাড়ি পার করুন।',
  'Control the signals':'সিগন্যাল সামলান',
  'Tap a road, use WASD or the arrow keys, or press the signal buttons. Space stops everyone. T takes over from Moti bhai any time.':'রাস্তায় ট্যাপ করুন, WASD বা অ্যারো কী চাপুন, বা সিগন্যাল বাটন চাপুন। স্পেস সবাইকে থামায়। T চাপলে যেকোনো সময় মতি ভাইয়ের কাছ থেকে ডিউটি নেবেন।',
  'Clear the middle first':'আগে মাঝখান খালি করুন',
  'Stop all, wait, then switch. Buses and bikes push in, and crossing vehicles end up arguing.':'সব থামান, অপেক্ষা করুন, তারপর বদলান। বাস আর বাইক ঢুকে পড়ে, আর আড়াআড়ি গাড়িগুলো ঝগড়া বাধায়।',
  'Blow the whistle':'বাঁশি বাজান',
  'Press Q or the whistle button to break up arguments, shoo cows and hawkers, or send Moti bhai to a michil. It needs time to recharge.':'Q বা বাঁশির বাটন চেপে ঝগড়া থামান, গরু আর হকার তাড়ান, বা মতি ভাইকে মিছিলে পাঠান। আবার বাজাতে একটু সময় লাগে।',
  'Watch for trouble':'ঝামেলার দিকে চোখ রাখুন',
  'Get ambulances through fast. Fire engines also need both crossing roads red. Expect turning traffic, VIP closures, rain, floods and hawkers. Whistle cows off the road.':'অ্যাম্বুলেন্স দ্রুত পার করুন। দমকলের জন্য আড়াআড়ি দুই রাস্তাই লাল করতে হবে। মোড় ঘোরা গাড়ি, ভিআইপি, বৃষ্টি, জলাবদ্ধতা আর হকার আসবে। গরুকে বাঁশি দিয়ে রাস্তা থেকে সরান।',
  'Build a combo':'কম্বো বানান','Keep vehicles moving without an argument to multiply your score.':'ঝগড়া ছাড়া গাড়ি চালু রাখুন, স্কোর গুণ হবে।',
  'Make the call':'সিদ্ধান্ত নিন',
  'Tea breaks, VIP phone calls and protests need a quick answer. Tap a choice or press its number. The road slows while you decide.':'চা বিরতি, ভিআইপি ফোন আর মিছিলে দ্রুত উত্তর দিতে হবে। একটি বেছে নিন বা তার নম্বর চাপুন। আপনি ভাবার সময় রাস্তা ধীর হয়ে যায়।',
  'Mind the tension bar':'টেনশন বার খেয়াল করুন',
  'Queues and arguments fill it. Keep traffic moving and empty a busy road to cool it down. When it is full, you get a total jam.':'লাইন আর ঝগড়া এটা ভরায়। গাড়ি চালু রাখুন আর ব্যস্ত রাস্তা খালি করে ঠান্ডা করুন। পুরো ভরলেই টোটাল জ্যাম।',
  'Duty te namen':'ডিউটিতে নামেন','Start playing':'খেলা শুরু করুন','Notun duty':'নতুন ডিউটি','Start a new shift':'নতুন শিফট শুরু করুন',
  'Age Moti bhai ke dekhen':'আগে মতি ভাইকে দেখেন','Watch the AI first':'আগে এআই-এর খেলা দেখুন','Game e firen':'গেমে ফিরেন','Back to the game':'গেমে ফিরে যান',
  'New here? Practice for a minute':'নতুন? এক মিনিট প্র্যাকটিস করুন',
  /* sheets */
  "Rewards: Moti bhai's looks":'পুরস্কার: মতি ভাইয়ের সাজ','All badges':'সব ব্যাজ','Back to the road':'রাস্তায় ফিরুন',
  '{a} of {b} badges · {c} of {d} points.':'{b}টির মধ্যে {a}টি ব্যাজ · {d}-এর মধ্যে {c} পয়েন্ট।','{n} more points unlock {o}.':'আরো {n} পয়েন্টে খুলবে {o}।',
  'Every reward unlocked!':'সব পুরস্কার খোলা!','{n} points':'{n} পয়েন্ট','Wearing':'পরে আছে','Tap to wear':'পরতে ট্যাপ করুন',
  'Badge: {n} · +{p} points':'ব্যাজ: {n} · +{p} পয়েন্ট','🎁 Reward unlocked: {n}. Moti bhai is wearing it!':'🎁 পুরস্কার খুললো: {n}। মতি ভাই পরে আছে!',
  'Classic':'ক্লাসিক','Komola Vest':'কমলা ভেস্ট','Kala Chashma':'কালা চশমা','Cinema Hero':'সিনেমা হিরো','Sonali Cap':'সোনালি ক্যাপ',
  'Notun Duty':'নতুন ডিউটি','Score 100 in one shift':'এক শিফটে ১০০ স্কোর',
  'Goru Bondhu':'গরু বন্ধু','Whistle a cow off the road':'বাঁশি দিয়ে গরু সরান',
  'Union Leader':'ইউনিয়ন লিডার','End a rickshaw michil by talking or sending Moti bhai':'কথা বলে বা মতি ভাইকে পাঠিয়ে রিকশা মিছিল থামান',
  'Shanti Junction':'শান্তির মোড়','Go 60 seconds without an argument':'৬০ সেকেন্ড কোনো ঝগড়া ছাড়া',
  'Roj Hajira':'রোজ হাজিরা','Finish a daily challenge':'একটি দৈনিক চ্যালেঞ্জ শেষ করুন',
  'Ambulance Hero':'অ্যাম্বুলেন্স হিরো','Get 3 ambulances through quickly in one shift':'এক শিফটে ৩টা অ্যাম্বুলেন্স দ্রুত পার করুন',
  'Ki Control, Mama':'কী কন্ট্রোল, মামা','Reach a 40 vehicle streak':'টানা ৪০ গাড়ির স্ট্রিক',
  'Shahoshi Sergeant':'সাহসী সার্জেন্ট','Refuse Boro sir and get away with it':'বড় স্যারকে না বলে পার পেয়ে যান',
  'Bashi Master':'বাঁশি মাস্টার','Whistle apart 30 arguing vehicles, over all shifts':'সব শিফট মিলিয়ে ৩০টা ঝগড়ারত গাড়ি থামান',
  'Jam er Baba':'জ্যামের বাবা','Last 3 minutes in one shift':'এক শিফটে ৩ মিনিট টিকে থাকুন',
  'Eid Survivor':'ঈদ সারভাইভার','Get through the Eid shopping rush':'ঈদের কেনাকাটার ভিড় সামলান',
  'Dhaka Legend':'ঢাকা লিজেন্ড','Score 600 in one shift':'এক শিফটে ৬০০ স্কোর',
  'Junction er Raja':'মোড়ের রাজা','Score 1000 in one shift':'এক শিফটে ১০০০ স্কোর',
  'Hajar Gari':'হাজার গাড়ি','Move 2000 vehicles, over all shifts':'সব শিফট মিলিয়ে ২০০০ গাড়ি পার করুন',
  'Mohakhali junction':'মহাখালী মোড়','Everyone':'সবাই','This device':'এই ডিভাইস','points':'পয়েন্ট','You · ':'আপনি · ',
  'Best shifts played on this device.':'এই ডিভাইসে খেলা সেরা শিফট।',"Nobody has finished today's challenge yet.":'আজকের চ্যালেঞ্জ এখনো কেউ শেষ করেনি।',
  'No shifts here yet. Take over from Moti bhai and set the first score.':'এখনো কোনো শিফট নেই। মতি ভাইয়ের কাছ থেকে ডিউটি নিয়ে প্রথম স্কোর গড়ুন।',
  'Post to the world leaderboard':'বিশ্ব লিডারবোর্ডে পোস্ট করুন','Posted':'পোস্ট হয়েছে','Sending...':'পাঠানো হচ্ছে...',
  'Your name and score will be visible to everyone.':'আপনার নাম আর স্কোর সবাই দেখতে পাবে।',
  'The world leaderboard counts shifts you play from the start.':'বিশ্ব লিডারবোর্ডে শুধু শুরু থেকে খেলা শিফট গোনা হয়।',
  'You are number {n} in the world on {m}!':'{m}-এ আপনি বিশ্বে {n} নম্বরে!','Posted. Not high enough to be listed yet.':'পোস্ট হয়েছে। তালিকায় আসার মতো এখনো হয়নি।',
  'This shift is too old to post.':'এই শিফট পোস্ট করার জন্য অনেক পুরনো।','Too many tries. Wait a few minutes.':'অনেকবার চেষ্টা হয়েছে। কয়েক মিনিট অপেক্ষা করুন।',
  'The leaderboard did not accept that score.':'লিডারবোর্ড এই স্কোর নেয়নি।','Could not reach the leaderboard. Try again.':'লিডারবোর্ডে পৌঁছানো গেল না। আবার চেষ্টা করুন।',
  'Loading...':'লোড হচ্ছে...','Best shifts from all players.':'সব খেলোয়াড়ের সেরা শিফট।','Nobody is on this board yet. Be the first.':'এই বোর্ডে এখনো কেউ নেই। প্রথম হোন।',
  'Could not reach the leaderboard.':'লিডারবোর্ডে পৌঁছানো গেল না।',
  /* on the road */
  'Daily challenge {d}':'দৈনিক চ্যালেঞ্জ {d}','Day {n}':'দিন {n}','Monsoon rain':'বর্ষার বৃষ্টি',
  'VIP in {s}s: {r}':'ভিআইপি {s} সেকেন্ডে: {r}','VIP: {r} closed {s}s':'ভিআইপি: {r} বন্ধ {s} সে.',
  'Slow motion · choose':'স্লো মোশন · বেছে নিন','Cow on {r} · whistle (Q)':'{r} রাস্তায় গরু · বাঁশি (Q)','Waterlogged: {r}':'জলাবদ্ধ: {r}',
  'Hawker: {r}':'হকার: {r}','Michil: {r} {s}s':'মিছিল: {r} {s} সে.','Boro sir: lights locked {s}s':'বড় স্যার: লাইট লক {s} সে.','Cha break {s}s':'চা বিরতি {s} সে.',
  'VIP movement!':'ভিআইপি মুভমেন্ট!','{r} road closes in 5 seconds.':'{r} রাস্তা ৫ সেকেন্ডে বন্ধ হবে।',
  'Brishti!':'বৃষ্টি!','Monsoon rain. Everyone drives slower.':'বর্ষার বৃষ্টি। সবাই ধীরে চালাচ্ছে।',
  'Fire Brigade!':'ফায়ার ব্রিগেড!','{r} road: turn both crossing roads red.':'{r} রাস্তা: আড়াআড়ি দুই রাস্তাই লাল করুন।',
  'Waterlogging!':'জলাবদ্ধতা!','{r} road is under water.':'{r} রাস্তা পানির নিচে।',
  'Goru rastay!':'গরু রাস্তায়!','Cow on the {r} road. Blow the whistle (Q).':'{r} রাস্তায় গরু। বাঁশি বাজান (Q)।',
  'Hawker alert!':'হকার এলার্ট!','Balloons at the {r} signal. Traffic slows.':'{r} সিগন্যালে বেলুন। গাড়ি ধীর।',
  'Cha break?':'চা বিরতি?','Moti bhai: "Boss, ek cup cha kheye ashi?"':'মতি ভাই: "বস, এক কাপ চা খেয়ে আসি?"',
  'Jan, khan':'যান, খান','Calmer city, wild signals':'শহর শান্ত, সিগন্যাল এলোমেলো','Duty age':'ডিউটি আগে','He sulks, slow whistle':'মন খারাপ, বাঁশি ধীরে',
  'Phone ashche!':'ফোন আসছে!','"Boro sir er gari age charen!" ({r})':'"বড় স্যারের গাড়ি আগে ছাড়েন!" ({r})',
  'Ji sir':'জি স্যার','Lights locked, jam grows':'লাইট লক, জ্যাম বাড়বে','Line e ashen':'লাইনে আসেন','Bonus or penalty':'বোনাস নয়তো পেনাল্টি',
  'Rickshaw union michil!':'রিকশা ইউনিয়নের মিছিল!','{r} road is blocked. Stop it fast.':'{r} রাস্তা বন্ধ। জলদি থামান।',
  'Moti bhai jan':'মতি ভাই যান','Sure, but no whistle':'নিশ্চিত, কিন্তু বাঁশি নেই','Cha khawan':'চা খাওয়ান','-10 score, quick':'-১০ স্কোর, দ্রুত',
  'Bujhiye bolen':'বুঝিয়ে বলেন','Free, may fail':'ফ্রি, ব্যর্থ হতে পারে',
  'Michil bondho! Bari jan!':'মিছিল বন্ধ! বাড়ি যান!','Hambaa!':'হাম্বা!','Balloon nen!':'বেলুন নেন!','Fire! Green dorkar':'আগুন! গ্রিন দরকার',
  '{x} bondho korun!':'{x} বন্ধ করুন!','Start hoy na!':'স্টার্ট হয় না!','Cha khacchi...':'চা খাচ্ছি...',
  '+15 Shahosh!':'+১৫ সাহস!','-20 Penalty':'-২০ পেনাল্টি','+15 Boro sir':'+১৫ বড় স্যার','+10 Fire Brigade!':'+১০ ফায়ার ব্রিগেড!','+5 Ambulance!':'+৫ অ্যাম্বুলেন্স!',
  'Rasta clear!':'রাস্তা ক্লিয়ার!','Duty apnar!':'ডিউটি আপনার!','x{n} Combo!':'x{n} কম্বো!','Combo gelo!':'কম্বো গেলো!','x{m}  {n} streak':'x{m}  {n} স্ট্রিক',
  'Shabash!':'শাবাশ!','Take over first (T)':'আগে ডিউটি নিন (T)','Moti bhai is busy':'মতি ভাই ব্যস্ত','Nothing to whistle at':'বাঁশি বাজানোর কিছু নেই',
  'Lights locked':'লাইট লক','Boro sir er gari age! Lights locked.':'বড় স্যারের গাড়ি আগে! লাইট লক।',
  'Pause e ache. Age Resume koren.':'বিরতিতে আছে। আগে আবার চালু করেন।','Ajker challenge! Shobar jonno eki traffic.':'আজকের চ্যালেঞ্জ! সবার জন্য একই ট্রাফিক।',
  /* practice */
  'Green dao':'গ্রিন দাও','Give North and South a green. Press "North + South", or tap W and S.':'উত্তর আর দক্ষিণকে গ্রিন দিন। "উত্তর + দক্ষিণ" চাপুন, বা W আর S চাপুন।',
  'Cholte den':'চলতে দেন','Good. Keep it green until 3 vehicles drive through.':'ভালো। ৩টা গাড়ি পার হওয়া পর্যন্ত গ্রিন রাখুন।',
  'Shobai daran':'সবাই দাঁড়ান','Before switching sides, stop everyone. Press Space or "All stop".':'দিক বদলানোর আগে সবাইকে থামান। স্পেস বা "সব থামাও" চাপুন।',
  'Ekhon onno dik':'এখন অন্য দিক','Wait for the middle to empty, then give East and West a green.':'মাঝখান খালি হওয়া পর্যন্ত অপেক্ষা করুন, তারপর পূর্ব আর পশ্চিমকে গ্রিন দিন।',
  'Bashi bajan':'বাঁশি বাজান','Two drivers are arguing. Press Q or the whistle button.':'দুই ড্রাইভার ঝগড়া করছে। Q বা বাঁশির বাটন চাপুন।',
  'Ambulance!':'অ্যাম্বুলেন্স!','An ambulance is coming from the West. Give West a green and get it through.':'পশ্চিম থেকে অ্যাম্বুলেন্স আসছে। পশ্চিমকে গ্রিন দিয়ে পার করে দিন।',
  'A fire engine is coming from the North. Turn East and West red, then give North a green.':'উত্তর থেকে দমকল আসছে। পূর্ব আর পশ্চিম লাল করুন, তারপর উত্তরকে গ্রিন দিন।',
  'Shabash! Training shesh.':'শাবাশ! ট্রেনিং শেষ।','Practice · lesson {n} of {m}':'প্র্যাকটিস · পাঠ {n}/{m}','Practice complete':'প্র্যাকটিস শেষ',
  'Shabash, boss!':'শাবাশ, বস!','You are ready for a real shift.':'আপনি আসল শিফটের জন্য তৈরি।','Skip lesson':'পাঠ বাদ দিন',
  'Start a real shift':'আসল শিফট শুরু করুন','Leave practice':'প্র্যাকটিস ছাড়ুন','Practice again':'আবার প্র্যাকটিস',
  /* score card */
  'points in {t} · best streak {b}':'{t} মিনিটে পয়েন্ট · সেরা স্ট্রিক {b}','jammed at {c}, day {n}':'জ্যাম {c}, দিন {n}','Khelun: ':'খেলুন: '
};

/* Moti bhai and the road, in Bangla. Same keys as LINES in lines.js. */
const LINES_BN={
  shout:['ওই মামা!','ব্রেক কই?','সাইড দেন!','দেখে চালান!','রাস্তা কি আপনার আব্বুর?','চোখ কই ভাই?','আমার রং-সাইড না!','পেইন্ট উঠে গেল!'],
  argue:['রাস্তা কি আপনার আব্বুর?','ইন্ডিকেটর দিলেন না কেন, মনে মনে দিসেন?','দুই জনই বলছে দোষ অন্য জনের।','মাঝ রাস্তায় সালিশ বসে গেছে।','গাড়ির চেয়ে বেশি গলা চলছে।'],
  whistle:['প্রিইইপ! ঝগড়া পরে, আগে জায়গা ছাড়েন!','প্রিইইপ! কথা কম, গাড়ি আগে!','প্রিইইপ! মতি ভাই এসে গেছে, সবাই চুপ।'],
  bubble:['প্রিইইপ! চলেন!','প্রিইইপ! জায়গা ছাড়েন!','প্রিইইপ! আর না!'],
  noArgue:['কেউ ঝগড়া করছে না। বাঁশিটা রাখেন।','শান্তি আছে, বাঁশি নষ্ট কইরেন না।'],
  cart:['ঠেলা আসছে... চা খেয়ে আসেন।','ঠেলাগাড়ি: ধীরে, কিন্তু নিশ্চিত।','ঠেলাওয়ালা মামা তাড়াহুড়োতে বিশ্বাস করে না।'],
  vipSoon:['ভিআইপি আসছে! আপনার মিটিং? কালকে।','ভিআইপি মুভমেন্ট! সবাই একটু ওয়েট।','বড় স্যার যাবেন, রাস্তা খালি করেন।'],
  vipShut:['রাস্তা বন্ধ। ভিআইপির জন্য ফুল-চন্দন।','এখন শুধু ভিআইপি আর ধৈর্য।'],
  vipOpen:['ভিআইপি গেছে! নিঃশ্বাস নেন।','রাস্তা খোলা। আবার সবার।'],
  rain:['বৃষ্টি! রাস্তা এখন নদী।','বর্ষা এলো, ছাতা কই?','রিকশার হুড তোলেন, বৃষ্টি!'],
  dry:['বৃষ্টি থামলো। কাদা রয়ে গেল।','রোদ উঠলো, জ্যাম উঠলোই না।'],
  ambulance:['অ্যাম্বুলেন্স! আগে ওকে যেতে দেন!','সাইরেন শোনেন? রাস্তা দেন, তাড়াতাড়ি!'],
  saved:['শাবাশ! এই জন্যই আপনি বস।','অ্যাম্বুলেন্স পার! মতি ভাইয়ের স্যালুট।'],
  late:['অ্যাম্বুলেন্স গেল... অনেক দেরিতে।','এত দেরি? মতি ভাই খুশি না।'],
  fire:['দমকল আসতেসে! দুই দিক বন্ধ!','আগুন! ফায়ার ব্রিগেডকে জায়গা দেন!'],
  fireSaved:['আগুন নিভবে, আপনার জন্য।','ফায়ার ব্রিগেড পার! মতি ভাইয়ের ডাবল স্যালুট।'],
  fireLate:['দমকল অনেক দেরিতে পৌঁছালো।','আগুন অপেক্ষা করে না, বস।'],
  middle:['মাঝখানে গাড়ি আছে ভাই!','আগে মাঝটা খালি হোক, পরে গ্রিন।','তাড়া কিসের? ক্রসিংয়ে এখনো গাড়ি।'],
  allStop:['সবাই দাঁড়ান! মতি ভাই চিন্তা করছে।','ফ্রিজ! কেউ নড়বেন না।'],
  panic:['হর্নে কান গেল, কিছু করেন!','বস, জ্যামটা বিশাল হয়ে যাচ্ছে!','পিছনে গাড়ি, সামনে গাড়ি, মাথায় হর্ন!'],
  youStart:['ডিউটি আপনার। কে যাবে, বলেন।','বাঁশি ধরেন, মোড় আপনার।'],
  aiStart:['এআই মতি ভাই ডিউটিতে। দেখেন আর শিখেন।','চা খান, এআই মতি ভাই সামলাচ্ছে।'],
  jam:['আজকে আর বাসায় যাওয়া হবে না।','জ্যাম এখন জাতীয় ঐতিহ্য।','সবাই ইঞ্জিন অফ, গল্প শুরু।'],
  combo:['কী কন্ট্রোল, মামা!','একদম স্মুথ, বস!','এত সুন্দর জ্যাম-ছাড়া ঢাকা? স্বপ্ন!'],
  cow:['গরু রাস্তায়! বাঁশি বাজান!','কোরবানির গরু বের হয়ে গেছে!','হাম্বা... রাস্তা এখন তার।'],
  cowGone:['গরু গেছে। সালাম জানালো।','হাম্বা বলে বিদায়।'],
  flood:['রাস্তা ডুবে গেছে!','হাঁটু পানি, সিএনজি কাঁদতেসে।','নৌকা লাগবে নাকি?'],
  stall:['সিএনজি বন্ধ! প্লাগে পানি।','মামা, ঠেলা দেন!'],
  hawk:['বেলুন, চকলেট, মাস্ক... সিগন্যালে বাজার!','হকার মামা দোকান খুললো।'],
  hawkGone:['হকার মামা ফুটপাতে।','বাজার বন্ধ, গাড়ি চলুক।'],
  teaYes:['মতি ভাই চায়ে। সিগন্যালের অবস্থা খারাপ।','দুইটা বিস্কুটও খাবো, বস।'],
  teaNo:['চা ছাড়া বাঁশিতে জোর নাই।','মতি ভাই মন খারাপ করসে।'],
  teaBack:['চা শেষ। আমি ফিরে এসেছি!','আহ, কী চা! এখন ডিউটি।'],
  callObey:['জি স্যার, জি স্যার। সবাই দাঁড়িয়ে থাকো।','বড় স্যার আগে, দেশ পরে।'],
  callBrave:['সাহস দেখলেন? পাবলিক তালি দিলো!','বড় স্যার চুপ। মতি ভাই হিরো।'],
  callFined:['শো-কজ নোটিশ আসলো।','বড় স্যার রাগ করসে। পেনাল্টি।'],
  protest:['রিকশা ইউনিয়নের মিছিল!','দাবি মানেন, রাস্তা পাবেন!'],
  protestPay:['চা-সিঙ্গারা দিলাম, মিছিল শেষ।'],
  protestTalk:['কথা শুনে সবাই বাড়ি গেল।','মতি ভাই নেতা হয়ে গেল।'],
  protestFail:['বুঝলো না! মিছিল আরো বড়।'],
  protestOver:['মিছিল শেষ। রাস্তা খোলা।'],
  motiGoes:['আমি নিজে যাচ্ছি। মোড় দেখেন!','দাঁড়াও, মতি ভাই আসতেসে।'],
  motiShouts:['প্রিইইপ! মিছিল বন্ধ, রাস্তা ছাড়েন!'],
  motiBack:['মিছিল শেষ। মতি ভাই অপরাজিত।','ঘেমে গেসি, কিন্তু রাস্তা খোলা।'],
  motiBusy:['মতি ভাই মিছিলে। বাঁশি পরে।']
};
const MOODS_BN=[
  ['সব ফিট, বস।','আজ মোড় ভদ্র।','চা-টা একটু এনজয় করি।'],
  ['গাড়ি বাড়ছে...','হুম, চোখ রাখেন।','পশ্চিমের মামাটা গরম।'],
  ['উফ! এত হর্ন!','মাথা ঘুরতেসে ভাই!','আমার ডিউটি কবে শেষ?'],
  ['বাঁচাও! টোটাল জ্যাম!','আমি রিটায়ার করবো!','আম্মু, আমি বাসায় যাবো!']
];
const RANKS_BN=[
  ['নতুন কনস্টেবল','বাঁশিটা আবার প্র্যাকটিস করেন।'],
  ['সিগন্যাল মামা','পাড়ার লোক আপনাকে চেনে।'],
  ['জ্যামের যম','জ্যাম আপনাকে দেখে ভয় পায়।'],
  ['ঢাকা লিজেন্ড','রিকশার পিছনে আপনার ছবি থাকবে।']
];
