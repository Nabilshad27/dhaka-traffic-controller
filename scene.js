'use strict';
/* Buildings, road, pedestrians, trees, overhead wires and the evening light. */
const RES=Math.min(2,Math.max(1.5,window.devicePixelRatio||1));
let bgCache=null, treeSprite=null, litSpots=[];
function seeded(n){ return ()=>(n=(n*16807)%2147483647)/2147483647; }

/* The one junction the whole game is played on, and its name board in the corner of the road. */
const PLACE={name:'Mohakhali',bn:'মহাখালী'};
function drawPlace(){
  const text=PLACE.name+' · '+PLACE.bn;
  g.font='800 14px "Baloo Da 2","Nirmala UI",sans-serif'; g.textAlign='left'; g.textBaseline='middle';
  const w=g.measureText(text).width+26;
  box(12,46,w,26,13,'rgba(11,14,17,.85)'); g.fillStyle='#93c5fd'; g.fillText(text,25,60);
}

const TREES=[[246,40],[246,132],[474,588],[474,680],[40,474],[132,474],[588,246],[680,246]];
const POLES=[[260,196],[460,196],[260,524],[460,524],[196,460],[196,260],[524,260],[524,460]];

function offscreen(w,h){
  const c=document.createElement('canvas'); c.width=w*RES; c.height=h*RES;
  const b=c.getContext('2d'); b.scale(RES,RES);
  return [c,b];
}

function paintBackground(){
  const [c,b]=offscreen(SIZE,SIZE), rnd=seeded(71);
  const rr=(x,y,w,h,r,f)=>{ b.fillStyle=f; b.beginPath(); b.roundRect(x,y,w,h,r); b.fill(); };
  const circ=(x,y,r,f)=>{ b.fillStyle=f; b.beginPath(); b.arc(x,y,r,0,7); b.fill(); };
  const line=(pts,col,w)=>{ b.strokeStyle=col; b.lineWidth=w; b.beginPath(); pts.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y)); b.stroke(); };
  const fade=(x,y,w,h,from,to)=>{ const s=b.createLinearGradient(x,y,x,y+h); s.addColorStop(0,from); s.addColorStop(1,to); b.fillStyle=s; b.fillRect(x,y,w,h); };
  litSpots=[];
  b.fillStyle='#55493c'; b.fillRect(0,0,SIZE,SIZE);
  for(let i=0;i<900;i++){ b.fillStyle=rnd()<.5?'rgba(255,235,200,.08)':'rgba(0,0,0,.14)'; b.fillRect(rnd()*SIZE,rnd()*SIZE,2,2); }

  /* Rooftop clutter. Each draws inside a roof of about 100 by 54. */
  const roofThings={
    tank(x,y,col){ circ(x+5,y+6,13,'rgba(0,0,0,.3)'); circ(x,y,13,col); circ(x,y,10,'rgba(255,255,255,.16)'); circ(x,y,4,'rgba(0,0,0,.35)'); circ(x-4,y-4,2.5,'rgba(255,255,255,.4)'); },
    ac(x,y){ rr(x+3,y+4,20,15,2,'rgba(0,0,0,.28)'); rr(x,y,20,15,2,'#d5dce0'); circ(x+10,y+7.5,5.5,'#67737b'); line([[x+5,y+7.5],[x+15,y+7.5]],'#aeb8be',1); line([[x+10,y+2.5],[x+10,y+12.5]],'#aeb8be',1); },
    dish(x,y){ circ(x+3,y+4,9,'rgba(0,0,0,.28)'); circ(x,y,9,'#e5e7eb'); circ(x-1,y-1,6,'#c3cbd1'); line([[x,y],[x+9,y-7]],'#374151',1.4); circ(x+9,y-7,2,'#374151'); },
    laundry(x,y){ line([[x,y],[x+44,y+3]],'#e7e5e4',1); ['#ef4444','#fbbf24','#38bdf8','#f472b6'].forEach((col,j)=>{ rr(x+4+j*10,y+4+j*.7,8,12,2,'rgba(0,0,0,.22)'); rr(x+2+j*10,y+1+j*.7,8,13,2,col); }); },
    garden(x,y){ for(let p=0;p<6;p++){ const px=x+(p%3)*13+rnd()*4, py=y+(p/3|0)*13+rnd()*4; circ(px+2,py+3,5.5,'rgba(0,0,0,.25)'); circ(px,py,5.5,'#9a5b3c'); circ(px,py-1,4.5,'#2f7a45'); circ(px-1.5,py-2.5,2,'#7cc58d'); if(p%2) circ(px+2,py,1.5,'#f472b6'); } },
    stairs(x,y){ rr(x+7,y+8,28,24,2,'rgba(0,0,0,.35)'); rr(x,y,28,24,2,'#b7a99a'); rr(x+3,y+3,22,18,1,'#cdc1b3'); rr(x+16,y+13,8,9,1,'#6d4c41'); },
    solar(x,y){ rr(x+3,y+4,34,22,2,'rgba(0,0,0,.28)'); rr(x,y,34,22,2,'#1e3a8a'); for(let k=8;k<34;k+=9) line([[x+k,y],[x+k,y+22]],'#93c5fd',.8); line([[x,y+11],[x+34,y+11]],'#93c5fd',.8); },
    tarp(x,y){ b.fillStyle='#1d78c1'; b.beginPath(); b.moveTo(x,y+2); b.lineTo(x+30,y); b.lineTo(x+34,y+20); b.lineTo(x+3,y+23); b.fill(); line([[x+4,y+6],[x+28,y+16]],'rgba(255,255,255,.35)',1.4); for(const [a,d] of [[2,3],[29,2],[31,19],[5,21]]) rr(x+a-2,y+d-2,5,4,1,'#8d6e63'); }
  };
  const roofs=[
    [['tank',24,26,'#2f3e46'],['laundry',50,16],['ac',70,40]],
    [['stairs',10,8],['dish',62,22],['garden',68,36]],
    [['solar',12,12],['tank',80,24,'#1d4ed8'],['ac',46,38]],
    [['garden',16,14],['tarp',62,18],['dish',50,46]],
    [['ac',12,12],['ac',36,12],['tank',82,34,'#b91c1c'],['laundry',14,42]],
    [['tarp',14,14],['stairs',66,10],['dish',50,46]]
  ];
  const walls=['#c4725a','#4f8ca3','#d3a84f','#8b6aa0','#5fa07f','#bd6a79','#df9458','#6e86ad'];
  const shops=[['চা স্টল','#b91c1c'],['মিষ্টি ঘর','#7c3aed'],['ফার্মেসি','#047857'],['বিরিয়ানি','#c2410c'],['মোবাইল','#1d4ed8'],['দর্জি','#a21caf'],['বাস টার্মিনাল','#0f766e'],['ফলের দোকান','#4d7c0f']];
  let n=0;
  for(const [ox,oy] of [[0,0],[464,0],[0,464],[464,464]]){
    for(let r=0;r<2;r++) for(let k=0;k<2;k++){
      const x=ox+8+k*122, y=oy+8+r*122, w=114, h=114, i=n++;
      const wall=walls[(i*3)%walls.length],[name,col]=shops[(i+(i/8|0)*3)%shops.length];
      rr(x+7,y+9,w,h,7,'rgba(0,0,0,.38)');
      rr(x,y,w,h,6,wall);
      /* roof with a raised parapet */
      rr(x+3,y+3,w-6,60,4,'rgba(255,255,255,.3)');
      rr(x+7,y+7,w-14,52,2,'#9d948a');
      fade(x+7,y+7,w-14,10,'rgba(0,0,0,.32)','rgba(0,0,0,0)');
      b.fillStyle='rgba(0,0,0,.18)'; b.fillRect(x+7,y+7,5,52);
      for(let p=0;p<46;p++){ b.fillStyle=rnd()<.5?'rgba(255,255,255,.1)':'rgba(0,0,0,.14)'; b.fillRect(x+9+rnd()*94,y+9+rnd()*46,2+rnd()*2,2); }
      for(const [thing,a,d,extra] of roofs[(i*5)%roofs.length]) roofThings[thing](x+a,y+d,extra);
      /* shopfront */
      fade(x,y+62,w,52,'rgba(0,0,0,.12)','rgba(0,0,0,.42)');
      rr(x+6,y+64,w-12,20,4,'#fdf6e3'); rr(x+8,y+66,w-16,16,3,col);
      b.fillStyle='#fff'; b.font='800 12px "Baloo Da 2","Nirmala UI",sans-serif'; b.textAlign='center'; b.textBaseline='middle';
      b.fillText(name,x+w/2,y+75,w-22);
      for(let p=0;p<=w-20;p+=9) circ(x+10+p,y+64,1.1,'#fbbf24');
      rr(x+8,y+96,w-16,16,2,'#3a2a20');
      rr(x+11,y+98,34,14,1,'#ffd98a'); rr(x+69,y+98,34,14,1,'#ffd98a');
      for(let p=0;p<10;p++) circ(x+15+(p%5)*6.5+(p>4?58:0),y+108-(p%3),2.6,['#ef4444','#facc15','#4ade80','#fb923c','#c084fc'][(p+i)%5]);
      rr(x+49,y+99,16,13,1,'#6d4c41'); circ(x+61,y+106,1.2,'#fbbf24');
      b.fillStyle='rgba(0,0,0,.28)'; b.fillRect(x+4,y+95,w-8,5);
      for(let p=0;p<9;p++){
        const aw=(w-8)/9, ax=x+4+p*aw;
        b.fillStyle=p%2?'#fdf6e3':col; b.fillRect(ax,y+85,aw+.3,9);
        b.beginPath(); b.arc(ax+aw/2,y+94,aw/2,0,Math.PI); b.fill();
      }
      fade(x+4,y+85,w-8,9,'rgba(255,255,255,.28)','rgba(0,0,0,.16)');
      litSpots.push([x+28,y+105,30,.34],[x+86,y+105,30,.34],[x+w/2,y+74,46,.16]);
    }
  }

  /* footpath */
  b.fillStyle='#bdb5a6';
  b.fillRect(BOX_IN-16,0,HALF*2+32,SIZE); b.fillRect(0,BOX_IN-16,SIZE,HALF*2+32);
  for(let p=0;p<SIZE;p+=8) for(const q of [BOX_IN-16,BOX_IN-8,BOX_OUT,BOX_OUT+8]){
    const odd=((p/8)+(q/8|0))%2;
    b.fillStyle=odd?'rgba(185,90,70,.34)':'rgba(255,255,255,.14)';
    b.fillRect(q,p,7,7); b.fillRect(p,q,7,7);
  }
  /* asphalt */
  b.fillStyle='#31363c'; b.fillRect(BOX_IN,0,HALF*2,SIZE); b.fillRect(0,BOX_IN,SIZE,HALF*2);
  for(let i=0;i<3600;i++){
    const along=rnd()*SIZE, across=BOX_IN+rnd()*(HALF*2-2);
    b.fillStyle=rnd()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.2)';
    if(i%2) b.fillRect(across,along,1.6,1.6); else b.fillRect(along,across,1.6,1.6);
  }
  /* wheel-worn tracks and old repairs */
  for(const o of [-72,-34,34,72]) for(const side of [-7,7]){
    b.fillStyle='rgba(0,0,0,.09)'; b.fillRect(MID+o+side-3,0,6,SIZE); b.fillRect(0,MID+o+side-3,SIZE,6);
  }
  for(const [x,y,w,h] of [[288,96,30,20],[408,196,22,34],[300,640,40,18],[90,300,34,22],[600,412,26,30],[646,296,38,16],[396,330,20,16]]){
    rr(x,y,w,h,5,'rgba(10,12,14,.35)'); b.strokeStyle='rgba(255,255,255,.07)'; b.lineWidth=1; b.stroke();
  }
  for(let i=0;i<22;i++){
    let x=BOX_IN+12+rnd()*(HALF*2-24), y=rnd()*SIZE; if(i%2){ const t=x; x=y; y=t; }
    const pts=[[x,y]]; for(let j=0;j<4;j++){ x+=rnd()*16-8; y+=rnd()*16-8; pts.push([x,y]); }
    line(pts,'rgba(0,0,0,.32)',1);
  }
  for(const [x,y] of [[322,190],[420,540],[168,396],[566,322]]){
    circ(x,y,10,'#23272b'); b.strokeStyle='#565d64'; b.lineWidth=1.4; b.beginPath(); b.arc(x,y,8,0,7); b.stroke();
    for(const q of [-4,0,4]) line([[x-5,y+q],[x+5,y+q]],'#4a5157',1);
  }
  /* yellow box in the middle of the junction */
  b.save(); b.beginPath(); b.rect(BOX_IN+14,BOX_IN+14,HALF*2-28,HALF*2-28); b.clip();
  for(let p=-HALF*2;p<HALF*2;p+=26){
    line([[BOX_IN+p,BOX_IN],[BOX_IN+p+HALF*2,BOX_OUT]],'rgba(242,201,76,.15)',2);
    line([[BOX_IN+p+HALF*2,BOX_IN],[BOX_IN+p,BOX_OUT]],'rgba(242,201,76,.15)',2);
  }
  b.restore();
  b.strokeStyle='rgba(242,201,76,.35)'; b.lineWidth=2.5; b.strokeRect(BOX_IN+14,BOX_IN+14,HALF*2-28,HALF*2-28);
  /* kerbs */
  for(let p=0;p<SIZE;p+=12){
    if(p>BOX_IN-20&&p<BOX_OUT+8) continue;
    b.fillStyle=(p/12)%2?'#17191c':'#f2c94c';
    for(const q of [BOX_IN-3,BOX_OUT]){ b.fillRect(q,p,3,12); b.fillRect(p,q,12,3); }
  }
  /* lane paint */
  const ends=[[0,BOX_IN-34],[BOX_OUT+34,SIZE]];
  for(const [s,e] of ends) for(const o of [-3,3]){
    line([[MID+o,s],[MID+o,e]],'#e9c85a',2); line([[s,MID+o],[e,MID+o]],'#e9c85a',2);
  }
  for(const [s,e] of ends) for(let p=s+8;p<e;p+=22){ circ(MID,p,1.3,'#fde68a'); circ(p,MID,1.3,'#fde68a'); }
  b.setLineDash([12,14]);
  for(const [s,e] of ends) for(const o of [-53,53]){
    line([[MID+o,s],[MID+o,e]],'rgba(255,255,255,.45)',2); line([[s,MID+o],[e,MID+o]],'rgba(255,255,255,.45)',2);
  }
  b.setLineDash([]);
  const arrow=(x,y,turn)=>{
    b.save(); b.translate(x,y); b.rotate(turn); b.fillStyle='rgba(240,240,235,.34)';
    b.fillRect(-15,-2,20,4); b.beginPath(); b.moveTo(4,-8); b.lineTo(17,0); b.lineTo(4,8); b.fill(); b.restore();
  };
  for(const o of [34,72]){
    arrow(156,MID-o,0); arrow(SIZE-156,MID+o,Math.PI);
    arrow(MID-o,SIZE-156,-Math.PI/2); arrow(MID+o,156,Math.PI/2);
  }
  for(let p=BOX_IN+6;p<BOX_OUT-8;p+=17){
    for(const q of [BOX_IN-22,BOX_OUT+2]){
      b.fillStyle='rgba(242,242,236,.82)'; b.fillRect(p,q,9,20); b.fillRect(q,p,20,9);
      b.fillStyle='rgba(49,54,60,.45)';
      for(let j=0;j<4;j++){ b.fillRect(p+rnd()*7,q+rnd()*18,2,2); b.fillRect(q+rnd()*18,p+rnd()*7,2,2); }
    }
  }
  for(const [x,y] of POLES){ litSpots.push([x,y,78,.34]); circ(x+3,y+4,5,'rgba(0,0,0,.35)'); }
  return c;
}

function paintTree(){
  const [c,b]=offscreen(44,44), rnd=seeded(19);
  const circ=(x,y,r,f)=>{ b.fillStyle=f; b.beginPath(); b.arc(x,y,r,0,7); b.fill(); };
  for(let i=0;i<9;i++) circ(22+Math.cos(i*.7)*10,22+Math.sin(i*.7)*10,8.5,'#23573a');
  circ(22,22,13,'#2f6b45');
  for(let i=0;i<34;i++){ const a=rnd()*7, d=rnd()*14; circ(20+Math.cos(a)*d,19+Math.sin(a)*d,2+rnd()*2.6,['#3f8a55','#57a76a','#2f6b45','#7fc08c'][i%4]); }
  for(let i=0;i<7;i++){ const a=rnd()*7, d=rnd()*13; circ(22+Math.cos(a)*d,22+Math.sin(a)*d,1.6,'#fb5a3c'); }
  return c;
}

function walkers(){
  const shirts=['#ef4444','#38bdf8','#fbbf24','#a78bfa','#34d399','#f472b6'];
  for(let i=0;i<18;i++){
    const side=i%4, dir=i%3?1:-1, speed=(11+i%5*4)*(rain>0?1.7:1);
    const span=BOX_IN-34, p=((i*53+time*speed*dir)%span+span)%span;
    const far=i%8<4?p:SIZE-p, edge=side%2?BOX_OUT+9+(i%2)*2:BOX_IN-9-(i%2)*2;
    const x=side<2?edge:far, y=side<2?far:edge;
    const turn=(side<2?Math.PI/2:0)+((i%8<4?dir:-dir)<0?Math.PI:0);
    g.save(); g.translate(x,y);
    dot(2,3,5,'rgba(0,0,0,.28)');
    g.rotate(turn);
    const step=Math.sin(time*speed*.55+i)*3.4;
    dot(step,-2,1.9,'#24160e'); dot(-step,2,1.9,'#24160e');
    g.fillStyle=shirts[i%6]; g.beginPath(); g.ellipse(0,0,3.1,5.6,0,0,7); g.fill();
    dot(0,5.4,1.4,'#a9714b'); dot(0,-5.4,1.4,'#a9714b');
    dot(.6,0,3,'#a9714b'); dot(0,0,2.6,i%5?'#1d120b':'#e5e7eb');
    if(i%6===3){ dot(-5,0,3.6,'#a97745'); dot(-5,0,2,'#65a30d'); }
    if(rain>0&&i%2){
      const col=shirts[(i+2)%6]; dot(0,0,8.5,col);
      for(let k=0;k<6;k++) stroke([[0,0],[Math.cos(k*1.05)*8.5,Math.sin(k*1.05)*8.5]],'rgba(0,0,0,.3)',.8);
      dot(0,0,1.4,'#111');
    }
    g.restore();
  }
}
function trees(){
  if(!treeSprite) treeSprite=paintTree();
  TREES.forEach(([x,y],i)=>{
    const sway=Math.sin(time*(rain>0?4:1.3)+i*2)*(rain>0?2.2:1);
    dot(x+6,y+8,17,'rgba(0,0,0,.26)');
    g.drawImage(treeSprite,x-22+sway,y-22+sway*.4,44,44);
  });
}
function scenery(){
  if(!bgCache) bgCache=paintBackground();
  g.drawImage(bgCache,0,0,SIZE,SIZE);
  walkers();
  /* kettle steam over the tea stalls */
  for(const [x,y] of [[26,92],[490,556]]) for(let i=0;i<3;i++){
    const k=(time*.55+i/3)%1; dot(x+Math.sin(k*6+i)*4,y-k*24,2.5+k*4,'rgba(255,255,255,'+(.3*(1-k))+')');
  }
  trees();
}

/* Dhaka's famous tangle of overhead cables. */
function wires(){
  const runs=[[0,5],[5,4],[1,6],[6,7],[2,4],[3,7],[0,1],[2,3]];
  g.lineWidth=1;
  runs.forEach(([a,b],i)=>{
    const [x1,y1]=POLES[a], [x2,y2]=POLES[b], far=Math.abs(x1-x2)+Math.abs(y1-y2)>150;
    for(let k=0;k<(far?2:3);k++){
      const sag=9+k*6+Math.sin(time*1.1+i+k)*(rain>0?2.4:.8);
      g.strokeStyle='rgba(8,10,12,'+(far?.28:.55)+')';
      g.beginPath(); g.moveTo(x1,y1); g.quadraticCurveTo((x1+x2)/2+sag*.4,(y1+y2)/2+sag,x2,y2); g.stroke();
    }
  });
  const outer=[[0,260,0],[1,460,0],[2,260,SIZE],[3,460,SIZE],[4,0,460],[5,0,260],[6,SIZE,260],[7,SIZE,460]];
  for(const [i,x,y] of outer) for(const off of [-3,2]){
    const [px,py]=POLES[i];
    g.strokeStyle='rgba(8,10,12,.5)'; g.beginPath(); g.moveTo(px,py); g.quadraticCurveTo((px+x)/2+off*4,(py+y)/2+off*3,x+(x===px?off:0),y+(y===py?off:0)); g.stroke();
  }
  POLES.forEach(([x,y],i)=>{
    dot(x,y,4.5,'#4b3a2a'); dot(x-1,y-1,2.4,'#8d7560');
    g.strokeStyle='rgba(10,12,14,.7)'; g.beginPath(); g.arc(x+(i%2?2:-2),y+2,6,0,7); g.stroke();
  });
  if(rain<=0) for(const [x,y] of [[227,361],[491,367],[365,201]]){
    const peck=Math.sin(time*2+x)>.9?2:0;
    g.fillStyle='#0b0e11'; g.beginPath(); g.ellipse(x,y,4.5,2.8,.5,0,7); g.fill(); dot(x+4+peck,y+2,2,'#0b0e11');
  }
}

/* The light follows the junction's day: dusk after school, night for Eid shopping, then morning again. */
function nightLevel(){
  const t=time%DAY_LENGTH;
  return Math.max(0,Math.min(1,(t-90)/20,(DAY_LENGTH-t)/7));
}
function glow(x,y,r,rgb,a){
  const gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,'rgba('+rgb+','+a+')'); gr.addColorStop(1,'rgba('+rgb+',0)');
  g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2);
}
function beam(c,n){
  const at=pose(c), rick=c.kind==='rickshaw', reach=rick?34:76;
  g.save(); g.translate(at.x,at.y); g.rotate(at.angle);
  const x=c.len/2-2, s=g.createLinearGradient(x,0,x+reach,0);
  s.addColorStop(0,'rgba(255,240,190,'+((rick?.22:.42)*n)+')'); s.addColorStop(1,'rgba(255,240,190,0)');
  g.fillStyle=s; g.beginPath(); g.moveTo(x,-c.w/2+3); g.lineTo(x+reach,-c.w*.95); g.quadraticCurveTo(x+reach+10,0,x+reach,c.w*.95); g.lineTo(x,c.w/2-3); g.fill();
  if(c.v<4&&!rick) glow(-c.len/2,0,15,'255,40,40',.7*n);
  g.restore();
}
function nightLight(){
  const n=nightLevel();
  const dusk=n*(1-n)*4;
  if(dusk>.05){ g.fillStyle='rgba(255,110,50,'+(.13*dusk)+')'; g.fillRect(0,0,SIZE,SIZE); }
  if(n<=.02) return;
  g.fillStyle='rgba(8,14,48,'+(.46*n)+')'; g.fillRect(0,0,SIZE,SIZE);
  g.save(); g.globalCompositeOperation='lighter';
  for(const [x,y,r,a] of litSpots) glow(x,y,r,'255,184,90',a*n);
  for(const c of cars) if(c.kind!=='pushcart') beam(c,n);
  g.restore();
}
