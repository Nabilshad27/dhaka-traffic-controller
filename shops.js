'use strict';
/* The sixteen shopfronts around the junction: each its own business, with goods and people. */
let shopSpots=[];

/* Brushes for one block. Coordinates run from its top left corner; a block is 114 by 114. */
function shopBrush(b){
  const rr=(x,y,w,h,r,f)=>{ b.fillStyle=f; b.beginPath(); b.roundRect(x,y,w,h,r); b.fill(); };
  const circ=(x,y,r,f)=>{ b.fillStyle=f; b.beginPath(); b.arc(x,y,r,0,7); b.fill(); };
  const line=(pts,col,w)=>{ b.strokeStyle=col; b.lineWidth=w; b.lineCap='round'; b.beginPath(); pts.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y)); b.stroke(); };
  const poly=(pts,f)=>{ b.fillStyle=f; b.beginPath(); pts.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y)); b.fill(); };
  const SKIN='#b97a52';
  const head=(x,y,hair,cap)=>{ circ(x,y,4.2,SKIN); b.fillStyle=cap||hair||'#1d120b'; b.beginPath(); b.arc(x,y-.6,4.4,Math.PI,0); b.fill(); circ(x-1.5,y+.6,.7,'#1d120b'); circ(x+1.5,y+.6,.7,'#1d120b'); };
  /* standing on the pavement, feet at y */
  const person=(x,y,shirt,hair,legs)=>{
    rr(x-5,y-1,11,3,1.5,'rgba(0,0,0,.25)');
    line([[x-2,y-7],[x-2.6,y]],legs||'#26313d',2.4); line([[x+2,y-7],[x+2.6,y]],legs||'#26313d',2.4);
    rr(x-5,y-17,10,11,3.5,shirt); head(x,y-20,hair);
  };
  /* behind the counter: head and shoulders */
  const keeper=(x,y,shirt,cap)=>{ rr(x-7,y+3,14,15,5,shirt); head(x,y,null,cap); };
  const counter=(x,w,top,col)=>{ rr(x,top,w,104-top,1.5,col); rr(x-1,top-1,w+2,2.5,1,'rgba(255,255,255,.4)'); };
  const shelf=y=>line([[10,y],[104,y]],'#8d6e63',1.5);
  const wheel=(x,y,r)=>{ circ(x,y,r,'#14171a'); circ(x,y,r*.42,'#cbd5e1'); };
  const cycle=(x,y)=>{
    for(const q of [0,19]){ b.strokeStyle='#14171a'; b.lineWidth=1.8; b.beginPath(); b.arc(x+q,y-5,5,0,7); b.stroke(); }
    line([[x,y-5],[x+6,y-13],[x+15,y-13],[x+9,y-5],[x,y-5]],'#e11d48',1.8);
    line([[x+15,y-13],[x+19,y-5]],'#e11d48',1.8); line([[x+15,y-13],[x+14,y-17],[x+18,y-17]],'#111',1.5);
    line([[x+6,y-13],[x+5,y-16]],'#111',1.5); line([[x+2,y-16],[x+8,y-16]],'#111',2);
  };
  return {b,rr,circ,line,poly,head,person,keeper,counter,shelf,wheel,cycle};
}

const FRUIT=['#ef4444','#fb923c','#a3e635','#facc15'];
const BRIGHT=['#ef4444','#38bdf8','#fbbf24','#a78bfa','#34d399','#f472b6','#f97316'];
function pile(p,x,y,col){ for(const [a,c] of [[0,0],[6,0],[12,0],[3,-5],[9,-5],[6,-10]]){ p.circ(x+a,y+c,3.3,col); p.circ(x+a-1,y+c-1,1,'rgba(255,255,255,.55)'); } }

const SHOPS={
  tea:{name:'চা স্টল',col:'#b91c1c',draw(p,spot){
    p.keeper(84,85,'#0ea5e9');
    p.counter(36,68,95,'#7c4a2d');
    p.circ(52,89,7.5,'#cbd5e1'); p.circ(50,87,2.5,'#f8fafc'); p.line([[58,89],[66,83]],'#cbd5e1',2.6); p.line([[46,84],[52,79],[58,84]],'#475569',1.8);
    for(const x of [68,95,102]){ p.rr(x,89,5,6,1,'#e0f2fe'); p.rr(x+.8,91,3.4,3.5,.5,'#a0522d'); }
    for(const x of [11,23]){ p.rr(x,83,10,12,2,'rgba(224,242,254,.85)'); p.rr(x+1,81,8,3,1,'#ef4444'); for(let k=0;k<4;k++) p.circ(x+3+(k%2)*4,87+(k>>1)*4,1.8,'#d97706'); }
    p.line([[7,106],[33,106]],'#a16207',3); p.line([[10,107],[10,113]],'#78350f',2); p.line([[30,107],[30,113]],'#78350f',2);
    p.rr(14,93,11,11,4,'#f59e0b'); p.head(19,89); p.line([[18,105],[27,106],[28,113]],'#374151',2.8); p.rr(24,97,5,5,1,'#fff'); p.line([[21,98],[25,100]],'#b97a52',2);
    spot('steam',52,80);
  }},
  biryani:{name:'বিরিয়ানি',col:'#c2410c',draw(p,spot){
    p.keeper(60,85,'#f8fafc','#fff');
    p.counter(48,30,96,'#7c4a2d');
    for(let k=0;k<4;k++) p.rr(66,94-k*2.6,11,2.2,1,'#f1f5f9');
    p.rr(11,102,38,10,1,'#9a4b32'); p.line([[11,107],[49,107]],'#c97b5f',1); p.circ(24,109,3,'#fb923c'); p.circ(36,109,3,'#facc15');
    p.b.fillStyle='#b6bec6'; p.b.beginPath(); p.b.ellipse(30,94,19,12,0,0,7); p.b.fill();
    p.b.fillStyle='#dc2626'; p.b.beginPath(); p.b.ellipse(30,85,17,5.5,0,0,7); p.b.fill(); p.circ(30,80,3,'#b91c1c'); p.line([[16,93],[20,100]],'#f8fafc',1.6);
    p.person(86,112,'#22c55e'); p.person(101,112,'#8b5cf6');
    spot('steam',30,78);
  }},
  pharmacy:{name:'ফার্মেসি',col:'#047857',draw(p,spot){
    p.rr(8,80,72,24,1,'#e7f5ee');
    for(const y of [88,97]){ p.shelf(y); for(let k=0;k<9;k++){ p.rr(11+k*7.6,y-7,5,6.5,1,BRIGHT[(k+y)%7]); p.rr(12.5+k*7.6,y-8.5,2,2,0,'#334155'); } }
    p.keeper(34,88,'#f8fafc');
    p.counter(8,72,99,'#0f766e');
    p.circ(95,89,11,'#f8fafc'); p.rr(92.5,81,5,16,1,'#16a34a'); p.rr(87,86.5,16,5,1,'#16a34a');
    p.person(68,113,'#f472b6','#3b1f12','#7c3aed');
    spot('cross',95,89);
  }},
  salon:{name:'সেলুন',col:'#0369a1',draw(p,spot){
    for(const x of [11,50]){ p.rr(x,81,30,20,2,'#a16207'); p.rr(x+2,83,26,16,1,'#bae6fd'); p.line([[x+6,96],[x+15,85]],'rgba(255,255,255,.8)',2); }
    p.rr(24,100,20,5,2,'#991b1b'); p.line([[34,105],[34,112]],'#94a3b8',3); p.line([[27,112],[41,112]],'#94a3b8',2.5);
    p.poly([[27,104],[41,104],[39,91],[29,91]],'#f8fafc'); p.head(34,87);
    p.person(55,112,'#14b8a6'); p.line([[51,98],[43,90]],'#b97a52',2.2); p.line([[40,87],[45,92]],'#e2e8f0',1.4);
    p.rr(83,101,12,3,1,'#78350f'); p.rr(85,92,3,9,1,'#f472b6'); p.rr(90,94,3,7,1,'#38bdf8');
    p.rr(99,80,8,3,1,'#cbd5e1'); p.rr(99,106,8,3,1,'#cbd5e1');
    spot('pole',100,83);
  }},
  sweets:{name:'মিষ্টি ঘর',col:'#7c3aed',draw(p){
    p.keeper(32,85,'#fb7185');
    p.rr(9,91,74,21,2,'#6d4c41'); p.rr(12,93,68,16,1,'#e0f2fe');
    for(let k=0;k<8;k++){ p.circ(16.5+k*8.4,98,3.2,k<3?'#fffdf5':k<6?'#8a3b12':'#facc15'); p.circ(16.5+k*8.4,105,3.2,k<3?'#fb923c':k<6?'#fffdf5':'#8a3b12'); }
    p.line([[13,101.5],[79,101.5]],'#94a3b8',1); p.line([[18,95],[30,107]],'rgba(255,255,255,.65)',2.5);
    for(let k=0;k<3;k++){ p.rr(58,86-k*3.4,17,3,.8,k%2?'#fde68a':'#f472b6'); }
    p.person(95,112,'#38bdf8'); p.rr(99,102,8,7,1,'#f472b6');
  }},
  mobile:{name:'ফ্লেক্সিলোড',col:'#be185d',draw(p){
    p.rr(8,80,62,24,1,'#312e81');
    for(let r=0;r<2;r++) for(let k=0;k<7;k++){ p.rr(11+k*8.4,82+r*11,6,9.5,1.4,'#0b0e11'); p.rr(12+k*8.4,83.3+r*11,4,6,.5,BRIGHT[(k+r*3)%7]); }
    p.keeper(58,88,'#facc15');
    p.counter(8,62,99,'#831843');
    p.circ(40,101.5,2,'#fde68a');
    p.person(81,112,'#2563eb'); p.rr(74,96,4,7,1,'#111'); p.person(99,113,'#f97316','#3b1f12'); p.rr(103,96,4,7,1,'#111');
  }},
  tailor:{name:'দর্জি',col:'#a21caf',draw(p){
    p.line([[9,82],[62,82]],'#cbd5e1',1.4);
    [['#38bdf8',12],['#f8fafc',29],['#f59e0b',46]].forEach(([c,x])=>{ p.line([[x+7,82],[x+7,85]],'#cbd5e1',1); p.poly([[x+3,85],[x+11,85],[x+15,90],[x+12,92],[x+11,90],[x+11,99],[x+3,99],[x+3,90],[x+2,92],[x-1,90]],c); });
    p.keeper(75,86,'#475569');
    p.counter(62,30,100,'#7c4a2d');
    p.rr(64,96,18,4,1,'#111827'); p.rr(64,89,5,8,1,'#111827'); p.rr(64,89,14,4,2,'#111827'); p.line([[77,93],[77,96]],'#cbd5e1',1.2); p.circ(82,93,2.6,'#fbbf24');
    ['#ef4444','#22c55e','#8b5cf6','#facc15'].forEach((c,k)=>{ p.rr(95,81+k*6,13,5,2.5,c); p.circ(97.5,83.5+k*6,1.4,'rgba(255,255,255,.6)'); });
    p.person(30,113,'#ec4899','#3b1f12','#be185d');
  }},
  fruit:{name:'ফলের দোকান',col:'#4d7c0f',draw(p){
    for(const x of [18,38,58]){ p.line([[x,80],[x,83]],'#78350f',1.4); for(let k=0;k<4;k++){ p.b.strokeStyle=k%2?'#facc15':'#fde047'; p.b.lineWidth=2.8; p.b.beginPath(); p.b.arc(x+6-k*2,84+k*1.5,6.5,1.3,3.1); p.b.stroke(); } }
    p.keeper(84,85,'#f97316');
    p.rr(7,104,76,9,2,'#a16207'); p.line([[9,108],[81,108]],'#ca8a04',1);
    FRUIT.slice(0,3).forEach((c,k)=>pile(p,11+k*24,103,c));
    p.person(99,112,'#06b6d4'); p.rr(102,101,9,9,2,'#d6b98c');
  }},
  hardware:{name:'হার্ডওয়্যার',col:'#334155',draw(p){
    for(const [x,y,c] of [[9,95,'#ef4444'],[22,95,'#3b82f6'],[15.5,85,'#facc15']]){ p.rr(x,y,12,10,1.5,'#cbd5e1'); p.rr(x,y+2,12,5,0,c); p.rr(x,y-1,12,2,1,'#f1f5f9'); }
    for(let k=0;k<4;k++) p.line([[39+k*5,81],[39+k*5,103]],k%2?'#94a3b8':'#e2e8f0',3);
    p.line([[63,83],[63,99]],'#b45309',2.4); p.rr(58,81,11,5,1,'#64748b');
    p.poly([[71,83],[76,83],[81,100],[75,100]],'#cbd5e1'); p.rr(70,80,8,5,2,'#b45309');
    /* delivery van */
    p.rr(54,110,56,3,1.5,'rgba(0,0,0,.25)');
    p.rr(55,93,36,16,2,'#facc15'); p.rr(91,96,17,13,3,'#2563eb'); p.rr(96,98,9,6,1.5,'#bae6fd'); p.line([[58,99],[88,99]],'#ca8a04',1.2);
    for(const x of [61,70,79]) p.rr(x,87,8,7,1,'#a97745');
    p.wheel(64,109,4.5); p.wheel(99,109,4.5);
    p.person(34,113,'#f59e0b');
  }},
  books:{name:'বই ঘর',col:'#92400e',draw(p){
    p.rr(8,80,68,24,1,'#5b3a24');
    for(const y of [91,103]){ let x=11, k=0; while(x<71){ const w=3+(k*7+y)%3, h=8+(k*5)%3; p.rr(x,y-h,w,h,.6,BRIGHT[(k*3+y)%7]); x+=w+1; k++; } p.shelf(y); }
    p.person(66,112,'#10b981'); p.poly([[59,97],[66,99],[73,97],[73,104],[66,106],[59,104]],'#f8fafc'); p.line([[66,99],[66,106]],'#94a3b8',1);
    p.cycle(83,113);
  }},
  bus:{name:'বাস কাউন্টার',col:'#0f766e',draw(p){
    p.rr(9,81,38,23,1.5,'#cbd5e1'); p.rr(12,84,32,17,1,'#1e293b');
    p.keeper(28,90,'#38bdf8');
    for(let x=15;x<44;x+=7) p.line([[x,84],[x,101]],'rgba(226,232,240,.55)',1);
    p.rr(10,99,36,5,1,'#134e4a');
    p.rr(51,81,24,15,1.5,'#0b0e11'); for(let k=0;k<3;k++){ p.line([[54,85+k*4],[64,85+k*4]],'#fde047',1.5); p.line([[68,85+k*4],[72,85+k*4]],'#4ade80',1.5); }
    p.person(62,112,'#ef4444'); p.person(79,113,'#a78bfa','#3b1f12'); p.person(97,112,'#eab308');
    p.rr(86,103,8,9,2,'#1d4ed8'); p.line([[88,103],[90,100],[92,103]],'#111',1.2); p.rr(47,105,9,8,2,'#7c2d12');
  }},
  bank:{name:'ব্যাংক বুথ',col:'#1e3a8a',draw(p,spot){
    p.rr(8,80,50,32,1,'#dbeafe'); p.line([[33,80],[33,112]],'#64748b',1.4);
    p.rr(12,84,18,28,2,'#475569'); p.rr(15,87,12,9,1,'#22d3ee'); for(let k=0;k<6;k++) p.circ(17+(k%3)*4,100+(k>>1&1)*3.5,1.1,'#e2e8f0'); p.rr(16,108,10,1.6,0,'#0b0e11');
    p.line([[38,106],[51,85]],'rgba(255,255,255,.9)',2.5); p.circ(39,97,1.4,'#475569');
    p.person(68,112,'#1d4ed8','#111827','#111827'); p.rr(63,89,10,3.4,1,'#111827'); p.rr(65,96,3,3,1,'#fbbf24');
    p.person(86,113,'#f472b6','#3b1f12'); p.person(102,112,'#84cc16');
    spot('screen',15,87);
  }},
  grocery:{name:'মুদি দোকান',col:'#a16207',draw(p){
    p.shelf(91); for(let k=0;k<6;k++){ p.rr(11+k*10,82,8,9,2,'rgba(224,242,254,.85)'); p.rr(12+k*10,86,6,4,1,['#d97706','#dc2626','#65a30d'][k%3]); p.rr(12+k*10,80.5,6,2,.5,'#ef4444'); }
    for(const x of [76,85,94,103]) for(let k=0;k<5;k++) p.rr(x-2.5,80+k*5,5,4,.6,BRIGHT[(k+x)%7]);
    p.keeper(55,93,'#7c3aed');
    p.counter(40,34,102,'#7c4a2d');
    [['#fffdf5',9],['#eab308',24],['#dc2626',82],['#f5e6c8',97]].forEach(([c,x])=>{ p.rr(x,100,13,13,4,'#c8a26a'); p.b.fillStyle=c; p.b.beginPath(); p.b.ellipse(x+6.5,100.5,6,3,0,0,7); p.b.fill(); });
    p.person(37,113,'#0ea5e9','#e5e7eb');
  }},
  electronics:{name:'ইলেকট্রনিক্স',col:'#4338ca',draw(p,spot){
    p.rr(8,80,70,32,1,'#1e1b4b');
    for(const [x,y,w,h] of [[11,83,32,19],[47,83,27,13]]){ p.rr(x,y,w,h,1.5,'#0b0e11'); p.rr(x+2,y+2,w-4,h-4,.5,'#38bdf8'); p.rr(x+2,y+h*.62,w-4,h*.38-2,.5,'#22c55e'); p.circ(x+w*.7,y+h*.35,2.2,'#fde047'); spot('tv',x+2,y+2,w-4,h-4); }
    p.rr(48,99,12,13,1,'#a97745'); p.rr(62,102,13,10,1,'#c8955f'); p.line([[48,104],[60,104]],'#fde68a',1.4);
    p.circ(94,90,9,'rgba(226,232,240,.35)'); for(let k=0;k<3;k++) p.line([[94,90],[94+Math.cos(k*2.09)*8,90+Math.sin(k*2.09)*8]],'#e2e8f0',3); p.circ(94,90,2.4,'#475569'); p.line([[94,99],[94,111]],'#94a3b8',2); p.line([[88,112],[100,112]],'#94a3b8',2.5);
    p.person(27,114,'#f43f5e');
  }},
  fuchka:{name:'ফুচকা চটপটি',col:'#db2777',draw(p){
    p.keeper(36,84,'#22c55e','#f8fafc');
    p.rr(12,93,52,14,2,'#2563eb'); p.line([[14,102],[62,102]],'#fde047',2);
    p.rr(15,83,17,10,1.5,'rgba(224,242,254,.7)'); for(const [a,c] of [[0,0],[5,0],[10,0],[2.5,-4],[7.5,-4]]) p.circ(18.5+a,90+c,2.8,'#d9a441');
    p.circ(50,90,6,'#b91c1c'); p.rr(46,83,8,2.5,1,'#7f1d1d'); p.circ(60,91,3,'#65a30d');
    p.wheel(21,109,4.8); p.wheel(55,109,4.8); p.line([[64,95],[71,99]],'#1e3a8a',2);
    p.person(82,112,'#f59e0b','#3b1f12','#9d174d'); p.person(100,113,'#6366f1');
    for(const x of [76,94]){ p.b.fillStyle='#f1f5f9'; p.b.beginPath(); p.b.arc(x,100,4,0,Math.PI); p.b.fill(); p.circ(x,99,2,'#d9a441'); }
  }},
  flowers:{name:'ফুলের দোকান',col:'#15803d',draw(p){
    for(let k=0;k<8;k++){ const x=13+k*12.5; for(let j=0;j<5;j++) p.circ(x+Math.sin(j+k)*1,81+j*3.6,2.1,k%3===2?'#f8fafc':j%2?'#f59e0b':'#fb923c'); }
    p.keeper(60,92,'#c084fc');
    [['#ef4444',10],['#f472b6',27],['#fde047',73],['#a855f7',90]].forEach(([c,x])=>{
      for(const [a,d] of [[3,99],[8,96],[12,100],[6,102],[10,103]]){ p.line([[x+a,d],[x+7,108]],'#16a34a',1); p.circ(x+a,d,3,c); p.circ(x+a,d,1,'#fef9c3'); }
      p.poly([[x,104],[x+15,104],[x+13,113],[x+2,113]],'#94a3b8');
    });
    p.person(49,113,'#0891b2','#3b1f12','#155e75'); p.circ(43,99,3,'#ef4444'); p.circ(46,96,2.6,'#f472b6');
  }}
};
/* Four blocks in each corner, read left to right: top left, top right, bottom left, bottom right. */
const STREET=['tea','pharmacy','fruit','biryani', 'mobile','tailor','bus','sweets', 'salon','books','grocery','bank', 'fuchka','flowers','electronics','hardware'];

/* A shop name that always fits its signboard. Some phone browsers ignore fillText's width limit,
   so measure it here: pick a smaller size, then squeeze sideways if even that is too wide. */
function signText(c,text,x,y,room=94){
  let size=17;
  const set=()=>c.font='800 '+size+'px "Baloo Da 2","Nirmala UI",sans-serif';
  set(); while(size>12&&c.measureText(text).width>room){ size--; set(); }
  const w=c.measureText(text).width;
  c.textAlign='center'; c.textBaseline='middle';
  /* clip to the board, so nothing can ever spill onto the next shop */
  c.save(); c.beginPath(); c.rect(x-52,y-14,104,28); c.clip();
  c.fillText(text,x,y,room); c.restore();
}
/* The front of block number i, whose top left corner is at x, y. */
function paintShop(b,x,y,i){
  const p=shopBrush(b), shop=SHOPS[STREET[i]];
  b.save(); b.translate(x,y);
  /* signboard */
  p.rr(3,39,108,30,5,'#fdf6e3'); p.rr(5,41,104,26,3,shop.col);
  b.fillStyle='#fff'; signText(b,shop.name,57,55);
  for(let q=0;q<=96;q+=8) p.circ(9+q,40,1.2,'#fbbf24');
  /* open front: a warm back wall and the pavement */
  p.rr(5,68,104,36,1,'#6b4f3a'); p.rr(5,68,104,16,0,'rgba(0,0,0,.28)');
  p.rr(3,103,108,11,2,'#b9ae9e'); p.line([[4,104],[110,104]],'rgba(0,0,0,.3)',1);
  shop.draw(p,(kind,a,c,w,h)=>shopSpots.push({kind,x:x+a,y:y+c,w,h,i}));
  /* awning */
  const stripe=104/10;
  for(let k=0;k<10;k++){
    const ax=5+k*stripe;
    b.fillStyle=k%2?'#fdf6e3':shop.col; b.fillRect(ax,68,stripe+.3,7);
    b.beginPath(); b.arc(ax+stripe/2,75,stripe/2,0,Math.PI); b.fill();
  }
  p.line([[5,68.5],[109,68.5]],'rgba(255,255,255,.5)',1);
  b.restore();
}

/* The parts of the shops that move, drawn over the painted background. */
function shopLife(){
  shopsTick();
  for(const s of shopSpots){
    if(shutters[s.i]>.5) continue;
    if(s.kind==='steam') for(let k=0;k<3;k++){
      const t=(time*.55+k/3)%1; dot(s.x+Math.sin(t*6+k)*4,s.y-t*20,2+t*3.5,'rgba(255,255,255,'+(.32*(1-t))+')');
    }
    else if(s.kind==='cross') glow(s.x,s.y,20,'74,222,128',.28+.22*Math.sin(time*3));
    else if(s.kind==='screen') glow(s.x+6,s.y+4,12,'34,211,238',.3+.2*Math.sin(time*2.3));
    else if(s.kind==='tv') { g.fillStyle=['rgba(244,114,182,.22)','rgba(250,204,21,.18)','rgba(255,255,255,0)'][Math.floor(time*1.4+s.w)%3]; g.fillRect(s.x,s.y,s.w,s.h); }
    else if(s.kind==='pole'){
      g.save(); g.beginPath(); g.roundRect(s.x,s.y,6,23,2); g.clip();
      g.fillStyle='#f8fafc'; g.fillRect(s.x,s.y,6,23);
      for(let k=-2;k<6;k++){ const top=s.y+k*8+(time*9)%8; g.fillStyle=k%2?'#2563eb':'#dc2626'; g.beginPath(); g.moveTo(s.x,top); g.lineTo(s.x+6,top-4); g.lineTo(s.x+6,top); g.lineTo(s.x,top+4); g.fill(); }
      g.restore();
    }
  }
  const p=shopBrush(g);
  for(let i=0;i<16;i++){
    const [x,y]=shopOrigin(i);
    g.save(); g.translate(x,y);
    drawShutter(p,shutters[i]);
    if(STREET[i]==='biryani'&&shutters[i]<.5) lunchQueue(p);
    if(gawk>.02&&shutters[i]<.5&&FACING.includes(i)) onlookers(p,i);
    if(rain>0) drips(i);
    g.restore();
  }
}

/* ---------- the shops through the day ---------- */
/* Opening hours in minutes after midnight on the junction clock. [0,1440] never closes. */
const HOURS={tea:[0,1440],pharmacy:[0,1440],bus:[0,1440],fruit:[420,1380],grocery:[480,1380],sweets:[540,1380],flowers:[540,1380],
  mobile:[570,1350],hardware:[570,1260],biryani:[600,1380],tailor:[600,1320],salon:[600,1320],bank:[600,1080],books:[630,1290],
  electronics:[630,1350],fuchka:[900,1410]};
/* the corners on each road, and the blocks in each corner that look onto the junction */
const CORNERS={N:[0,1],S:[2,3],W:[0,2],E:[1,3]};
const FACING=[1,2,3,4,6,7,8,9,11,12,13,14];
function shopOrigin(i){
  const [ox,oy]=[[0,0],[464,0],[0,464],[464,464]][i>>2];
  return [ox+8+(i&1)*122,oy+8+(i>>1&1)*122];
}
const NEON=Object.fromEntries(Object.entries(SHOPS).map(([key,s])=>{
  const n=parseInt(s.col.slice(1),16);
  return [key,[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(255-v)*.5)).join(',')];
}));
/* shutters: 0 open, 1 shut. gawk: how many people come out to watch an argument. lunch: the biryani queue. */
let shutters=[], shopClock=-1, gawk=0, lunch=0;
function shopWants(i,mins){
  const [from,to]=HOURS[STREET[i]];
  if(mins<from||mins>=to) return 1;
  if(protest&&CORNERS[protest.a].includes(i>>2)) return .9;
  return 0;
}
const toward=(v,want,up,down)=>v+Math.max(-down,Math.min(up,want-v));
function shopsTick(){
  const dt=time-shopClock, mins=clockMins(), snap=!(dt>=0&&dt<1)||shutters.length!==16;
  shopClock=time;
  /* shutters roll up slowly and come down with a bang */
  for(let i=0;i<16;i++){ const want=shopWants(i,mins); shutters[i]=snap?want:toward(shutters[i],want,dt*1.4,dt*.55); }
  gawk=toward(gawk,cars.some(c=>c.argue>0)?1:0,dt*3,dt*.8);
  const meal=mins<720||mins>=900?0:5*Math.min(1,(mins-720)/40,(900-mins)/40);
  lunch=snap?meal:toward(lunch,meal,dt*1.5,dt*1.5);
}
function drawShutter(p,down){
  if(down<.01) return;
  const h=26*down;
  g.fillStyle='#7d8791'; g.fillRect(5,78,104,h);
  g.fillStyle='rgba(0,0,0,.22)'; for(let y=81;y<78+h-2;y+=3) g.fillRect(5,y,104,1);
  g.fillStyle='rgba(255,255,255,.16)'; g.fillRect(5,78,104,1.5);
  p.rr(5,75+h,104,3,1,'#4b5259');
  if(down>.97){ p.rr(54,97,7,6,1.5,'#f59e0b'); g.strokeStyle='#f59e0b'; g.lineWidth=1.3; g.beginPath(); g.arc(57.5,97,2.4,Math.PI,0); g.stroke(); }
}
function lunchQueue(p){
  const shirts=['#0ea5e9','#f43f5e','#eab308','#14b8a6','#a855f7'];
  for(let k=0;k<Math.round(lunch);k++) p.person(72-k*14,113+(k%2)*.6,shirts[k],k===2?'#3b1f12':null);
}
/* shopkeepers step out to enjoy somebody else's argument */
function onlookers(p,i){
  g.save(); g.globalAlpha=Math.min(1,gawk);
  for(const [k,x] of [[0,24],[1,40]]){
    const wave=Math.sin(time*9+i+k*2)*3;
    p.person(x,112,k?'#f8fafc':SHOPS[STREET[i]].col);
    p.line([[x+4,96],[x+8,88+wave]],'#b97a52',2);
  }
  p.circ(24,80,5.5,'#fff'); g.fillStyle='#0b0e11'; g.font='800 9px "Baloo Da 2",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('?!',24,80.5);
  g.restore();
}
function drips(i){
  for(let k=0;k<10;k++){
    const x=10.2+k*10.4, f=(time*1.6+k*.37+i*.21)%1, y=81+f*22;
    g.strokeStyle='rgba(170,215,255,.85)'; g.lineWidth=1.2; g.beginPath(); g.moveTo(x,y); g.lineTo(x,y+3.5); g.stroke();
    if(f>.82){ g.strokeStyle='rgba(200,230,255,'+(1-f)*4+')'; g.beginPath(); g.ellipse(x,105,2+(f-.82)*20,1.2,0,0,7); g.stroke(); }
  }
}
/* Neon signs, drawn after the evening light so they shine through it. */
function shopNeon(){
  const n=nightLevel();
  if(n<.05) return;
  g.save();
  STREET.forEach((key,i)=>{
    if(shutters[i]>.5) return;
    /* the hardware shop's tube light has seen better days */
    if(key==='hardware'&&Math.sin(time*31)+Math.sin(time*7.3)>1.5) return;
    const [x,y]=shopOrigin(i), rgb=NEON[key];
    g.globalCompositeOperation='lighter'; glow(x+57,y+54,62,rgb,.2*n);
    g.globalCompositeOperation='source-over'; g.globalAlpha=n;
    g.shadowColor='rgb('+rgb+')'; g.shadowBlur=10;
    g.strokeStyle='rgb('+rgb+')'; g.lineWidth=2.4; g.beginPath(); g.roundRect(x+4,y+40,106,28,5); g.stroke();
    g.fillStyle='#fff'; signText(g,SHOPS[key].name,x+57,y+55);
    g.shadowBlur=0; g.globalAlpha=1;
  });
  g.restore();
}
