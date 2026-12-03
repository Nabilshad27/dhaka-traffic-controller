'use strict';
/* Everything the road has to say. Lines are shuffled so they do not repeat quickly. */
const LINES={
  shout:['Oi mama!','Brake koi?','Side den!','Dekhe chalan!','Rasta ki apnar abbur?','Chokh koi bhai?','Amar rong-side na!','Paint uthe gelo!'],
  argue:['Rasta ki apnar abbur?','Indicator dilen na keno, mon e mon e disen?','Dui jon-i bolche dosh onno joner.','Majh rastay shalish boshe gese.','Gari theke beshi gola cholche.'],
  whistle:['PHWEEEP! Jhogra pore, age jaiga charen!','PHWEEEP! Kotha kom, gari age!','PHWEEEP! Moti bhai eshe gese, shobai chup.'],
  bubble:['PHWEEEP! Cholen!','PHWEEEP! Jaiga charen!','PHWEEEP! Ar na!'],
  noArgue:['Keu jhogra korche na. Bashi ta rakhen.','Shanti ache, whistle noshto koiren na.'],
  cart:['Thela asche... cha kheye ashen.','Thela gari: dheere, kintu nischit.','Thela wala mama tara-huro te biswas kore na.'],
  vipSoon:['VIP ashche! Apnar meeting? Kalke.','VIP movement! Shobai ektu wait.','Boro sir jaben, rasta khali koren.'],
  vipShut:['Rasta bondho. VIP-er jonno ful-chondon.','Ekhon shudhu VIP ar dhoirjo.'],
  vipOpen:['VIP gese! Nisshash nen.','Rasta khula. Abar shobar.'],
  rain:['Brishti! Rasta ekhon nodi.','Monsoon elo, chata koi?','Rickshaw-r hood tulen, brishti!'],
  dry:['Brishti thamlo. Kada roye gelo.','Rod uthlo, jam uthlo-i na.'],
  ambulance:['Ambulance! Age oke jete den!','Siren shunen? Rasta den, taratari!'],
  saved:['Shabash! Ei jonnoi apni boss.','Ambulance par! Moti bhai-r salute.'],
  late:['Ambulance gelo... onek deri te.','Eto deri? Moti bhai khushi na.'],
  fire:['Dumkol ashtese! Dui dik bondho!','Agun! Fire Brigade ke jaiga den!'],
  fireSaved:['Agun nibhbe, apnar jonno.','Fire Brigade par! Moti bhai-r double salute.'],
  fireLate:['Dumkol onek deri te pouchlo.','Agun apekkha kore na, boss.'],
  middle:['Majh khane gari ache bhai!','Age majh ta khali houk, pore green.','Tara kisher? Crossing e ekhono gari.'],
  allStop:['Shobai daran! Moti bhai chinta korche.','Freeze! Keu norben na.'],
  panic:['Horn e kaan gelo, kichu koren!','Boss, jam ta bishal hoye jacche!','Pichone gari, shamne gari, mathay horn!'],
  youStart:['Duty apnar. Ke jabe, bolen.','Whistle dhoren, junction apnar.'],
  aiStart:['AI Moti bhai duty te. Dekhen ar shikhen.','Cha khan, AI Moti bhai samlacche.'],
  jam:['Ajke ar basay jawa hobe na.','Jam ekhon national heritage.','Shobai engine off, golpo shuru.'],
  combo:['Ki control, mama!','Ekdom smooth, boss!','Eto shundor jam-chara Dhaka? Shopno!'],
  cow:['Goru rastay! Bashi bajan!','Qurbanir goru ber hoye gese!','Hambaa... rasta ekhon tar.'],
  cowGone:['Goru gese. Salam janalo.','Hambaa bole bidaay.'],
  flood:['Rasta duba gese!','Hatu pani, CNG kandtese.','Nouka lagbe naki?'],
  stall:['CNG bondho! Plug e pani.','Mama, thela den!'],
  hawk:['Balloon, chocolate, mask... signal e bazaar!','Hawker mama dokan khullo.'],
  hawkGone:['Hawker mama footpath e.','Bazaar bondho, gari choluk.'],
  teaYes:['Moti bhai cha-e. Signal er obostha kharap.','Duita biskut o khabo, boss.'],
  teaNo:['Cha chara whistle e jor nai.','Moti bhai mon kharap korse.'],
  teaBack:['Cha shesh. Ami fire eshechi!','Ahh, ki cha! Ekhon duty.'],
  callObey:['Ji sir, ji sir. Shobai dariye thako.','Boro sir age, desh pore.'],
  callBrave:['Shahosh dekhlen? Public taali dilo!','Boro sir chup. Moti bhai hero.'],
  callFined:['Show-cause notice ashlo.','Boro sir raag korse. Penalty.'],
  protest:['Rickshaw union er michil!','Dabi manen, rasta paben!'],
  protestPay:['Cha-singara dilam, michil shesh.'],
  protestTalk:['Kotha shune shobai bari gelo.','Moti bhai neta hoye gelo.'],
  protestFail:['Bujhlo na! Michil aro boro.'],
  protestOver:['Michil shesh. Rasta khola.'],
  motiGoes:['Ami nije jacchi. Junction dekhen!','Darao, Moti bhai ashtese.'],
  motiShouts:['PHWEEEP! Michil bondho, rasta charen!'],
  motiBack:['Michil shesh. Moti bhai undefeated.','Ghame gesi, kintu rasta khola.'],
  motiBusy:['Moti bhai michil e. Whistle pore.']
};
const MOODS=[
  [25,['Shob fit, boss.','Aj junction bhodro.','Cha ta ektu enjoy kori.']],
  [50,['Gari barche...','Hmm, chokh rakhen.','West er mama ta gorom.']],
  [75,['Uff! Eto horn!','Matha ghurtese bhai!','Amar duty kobe shesh?']],
  [101,['Bachao! Total jam!','Ami retire korbo!','Ammu, ami basay jabo!']]
];
const RANKS=[
  [0,'Notun Constable','Whistle ta abar practice koren.'],
  [150,'Signal Mama','Para-r lok apnake chine.'],
  [350,'Jam er Jom','Jam apnake dekhe bhoy pay.'],
  [600,'Dhaka Legend','Rickshaw-r pichone apnar chobi thakbe.']
];
const bags={};
function line(key){
  const id=lang+key;
  if(!bags[id]||!bags[id].length){
    bags[id]=[...(lang==='bn'?LINES_BN:LINES)[key]];
    for(let i=bags[id].length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [bags[id][i],bags[id][j]]=[bags[id][j],bags[id][i]]; }
  }
  return bags[id].pop();
}
/* Harder levels earn a rank with fewer vehicles. */
function rankFor(score,level){
  const worth=score*({easy:.8,normal:1,hard:1.45}[level]||1);
  let i=0; RANKS.forEach((r,k)=>{ if(worth>=r[0]) i=k; });
  return lang==='bn'?[RANKS[i][0],...RANKS_BN[i]]:RANKS[i];
}
function moodLine(tension,time){
  const k=MOODS.findIndex(m=>tension<m[0]), set=lang==='bn'?MOODS_BN[k]:MOODS[k][1];
  return set[Math.floor(time/7)%set.length];
}
