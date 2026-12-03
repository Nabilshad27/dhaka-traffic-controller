'use strict';
/* Named junctions. Each has its own traffic; a good score at one opens the next.
   share: how traffic splits between the roads (adds up to 4). extra: extra vehicle mix.
   trouble: events that happen more often there. */
const JUNCTIONS=[
  {id:'home',name:"Para'r Mor",bn:'পাড়ার মোড়',color:'#5eead4',paint:0,
    blurb:'Your local crossing. Even traffic from every side.',
    share:{N:1,E:1,S:1,W:1},rate:1,extra:{},trouble:[],speed:1,vipEvery:1,fireEvery:1,
    shops:['চা স্টল','মিষ্টি ঘর','ফার্মেসি','বিরিয়ানি','মোবাইল','দর্জি','বই ঘর','ফলের দোকান']},
  {id:'farmgate',name:'Farmgate',bn:'ফার্মগেট',color:'#fde047',paint:2,need:{at:'home',score:150},
    blurb:'Bus central. North and South are packed and hawkers are everywhere.',
    share:{N:1.35,S:1.35,E:.65,W:.65},rate:1,extra:{bus:.16,cng:.06},trouble:['hawk','hawk'],speed:1,vipEvery:1,fireEvery:1,
    shops:['কোচিং সেন্টার','বাস কাউন্টার','হোটেল','জুতার দোকান','ঘড়ি ঘর','ফটোকপি','ব্যাগ হাউস','শরবত']},
  {id:'shahbag',name:'Shahbag',bn:'শাহবাগ',color:'#f9a8d4',paint:5,need:{at:'farmgate',score:220},
    blurb:'Rickshaws, students and michils. East and West are the busy roads.',
    share:{E:1.35,W:1.35,N:.65,S:.65},rate:1.04,extra:{rickshaw:.22,bike:.06},trouble:['protest','protest'],speed:1,vipEvery:1,fireEvery:1,
    shops:['ফুলের দোকান','বই বিতান','চটপটি','যাদুঘর ক্যাফে','আর্ট গ্যালারি','ফুচকা','লাইব্রেরি','মালা ঘর']},
  {id:'mohakhali',name:'Mohakhali',bn:'মহাখালী',color:'#93c5fd',paint:7,need:{at:'shahbag',score:280},
    blurb:'The highway crossing. Fast cars, more VIPs and more fire engines.',
    share:{N:1.3,E:1.2,S:.75,W:.75},rate:1.15,extra:{car:.18,bus:.08},trouble:['call'],speed:1.15,vipEvery:.65,fireEvery:.65,
    shops:['ব্যাংক','অফিস টাওয়ার','টায়ার ঘর','বাস টার্মিনাল','ক্লিনিক','কম্পিউটার','রেস্তোরাঁ','গ্যারেজ']}
];
let unlocked=readSaved('dtc-junctions',['home']), chosen=readSaved('dtc-junction','home');
if(!unlocked.includes(chosen)) chosen='home';
/* The daily challenge and the tutorial are always played at home, so they are the same for everyone. */
const here=()=>JUNCTIONS.find(j=>j.id===(daily||tutorial?'home':chosen))||JUNCTIONS[0];
const placeSuffix=id=>id==='home'?'':'@'+id;
const howToOpen=j=>'Score '+j.need.score+' at '+JUNCTIONS.find(x=>x.id===j.need.at).name;

function unlockTick(){
  if(ai||daily||tutorial) return;
  for(const j of JUNCTIONS){
    if(!j.need||unlocked.includes(j.id)||j.need.at!==chosen||score<j.need.score) continue;
    unlocked.push(j.id); writeSaved('dtc-junctions',unlocked);
    cheerToast('🗺️ '+j.name+' junction unlocked!'); Sound.play('bonus');
  }
}
function chooseJunction(id){
  if(!unlocked.includes(id)) return;
  chosen=id; writeSaved('dtc-junction',id); daily=false;
  reset(true);
  say(here().name+'. '+here().blurb);
}
function paintJunctions(){
  const list=$('junclist'); list.textContent='';
  for(const j of JUNCTIONS){
    const open=unlocked.includes(j.id), b=document.createElement('button'), on=here().id===j.id;
    b.type='button'; b.disabled=!open; b.className=on?'sel':''; b.style.borderColor=j.color;
    b.setAttribute('aria-pressed',on);
    b.innerHTML=label(j.name+' · '+j.bn,j.blurb)+'<em>'+(!open?'🔒 '+howToOpen(j):on?'You are here. Tap to start again.':'Tap to go there')+'</em>';
    b.onclick=()=>{ Sound.play('click'); showSheet('juncbox',false); chooseJunction(j.id); };
    list.appendChild(b);
  }
}
/* The name board in the corner of the road. */
function drawPlace(){
  const j=here(), text=j.name+' · '+j.bn;
  g.font='800 14px "Baloo Da 2","Nirmala UI",sans-serif'; g.textAlign='left'; g.textBaseline='middle';
  const w=g.measureText(text).width+26;
  box(12,46,w,26,13,'rgba(11,14,17,.85)'); g.fillStyle=j.color; g.fillText(text,25,60);
}
