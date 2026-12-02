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
  middle:['Majh khane gari ache bhai!','Age majh ta khali houk, pore green.','Tara kisher? Crossing e ekhono gari.'],
  allStop:['Shobai daran! Moti bhai chinta korche.','Freeze! Keu norben na.'],
  panic:['Horn e kaan gelo, kichu koren!','Boss, jam ta bishal hoye jacche!','Pichone gari, shamne gari, mathay horn!'],
  youStart:['Duty apnar. Ke jabe, bolen.','Whistle dhoren, junction apnar.'],
  aiStart:['AI Moti bhai duty te. Dekhen ar shikhen.','Cha khan, AI Moti bhai samlacche.'],
  jam:['Ajke ar basay jawa hobe na.','Jam ekhon national heritage.','Shobai engine off, golpo shuru.']
};
const MOODS=[
  [25,['Shob fit, boss.','Aj junction bhodro.','Cha ta ektu enjoy kori.']],
  [50,['Gari barche...','Hmm, chokh rakhen.','West er mama ta gorom.']],
  [75,['Uff! Eto horn!','Matha ghurtese bhai!','Amar duty kobe shesh?']],
  [101,['Bachao! Total jam!','Ami retire korbo!','Ammu, ami basay jabo!']]
];
const RANKS=[
  [0,'Notun Constable','Whistle ta abar practice koren.'],
  [80,'Signal Mama','Para-r lok apnake chine.'],
  [180,'Jam er Jom','Jam apnake dekhe bhoy pay.'],
  [320,'Dhaka Legend','Rickshaw-r pichone apnar chobi thakbe.']
];
const bags={};
function line(key){
  if(!bags[key]||!bags[key].length){
    bags[key]=[...LINES[key]];
    for(let i=bags[key].length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [bags[key][i],bags[key][j]]=[bags[key][j],bags[key][i]]; }
  }
  return bags[key].pop();
}
/* Harder levels earn a rank with fewer vehicles. */
function rankFor(score,level){
  const worth=score*({easy:.8,normal:1,hard:1.45}[level]||1);
  return RANKS.filter(r=>worth>=r[0]).pop();
}
function moodLine(tension,time){
  const set=MOODS.find(m=>tension<m[0])[1];
  return set[Math.floor(time/7)%set.length];
}
