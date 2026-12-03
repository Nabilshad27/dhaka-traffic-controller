'use strict';
/* Top-down vehicle art. Bodies are painted once into small sprites; moving parts are drawn live. */
const sprites=new Map(), PAD=8;
const HEADING={W:0,E:Math.PI,S:-Math.PI/2,N:Math.PI/2};
const BUS_PAINT=[['#c0392b','#f6d365'],['#2e6da4','#f4f1de'],['#d99a17','#7f1d1d'],['#1f8a70','#fde68a']];
const BUS_NAMES=['ঢাকা পরিবহন','বিআরটিসি','তুরাগ','রাইদা'];
const RICKSHAW_PAINT=[['#e63973','#fde047','#22d3ee'],['#0f9d76','#f97316','#fef3c7'],['#f08a24','#7c3aed','#bbf7d0'],['#2563eb','#f43f5e','#fde68a']];

function shape(points,fill){
  g.fillStyle=fill; g.beginPath(); points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.closePath(); g.fill();
}
function stroke(points,col,width){
  g.strokeStyle=col; g.lineWidth=width; g.beginPath(); points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.stroke();
}
/* A rounded body with a lit ridge and darker flanks. */
function body(x,y,w,h,r,col){
  box(x,y,w,h,r,col);
  const s=g.createLinearGradient(0,y,0,y+h);
  s.addColorStop(0,'rgba(0,0,0,.3)'); s.addColorStop(.3,'rgba(255,255,255,.28)'); s.addColorStop(.6,'rgba(255,255,255,0)'); s.addColorStop(1,'rgba(0,0,0,.38)');
  box(x,y,w,h,r,s);
  g.strokeStyle='rgba(5,8,10,.65)'; g.lineWidth=1; g.beginPath(); g.roundRect(x,y,w,h,r); g.stroke();
}
function glass(points){
  shape(points,'#1d3346');
  const [a,b,c]=points;
  stroke([[a[0]+1,a[1]+2],[(b[0]+c[0])/2-1,(b[1]+c[1])/2-1]],'rgba(190,230,255,.55)',1.4);
}
function tyre(x,y,w,h){ box(x,y,w,h,1.6,'#0b0c0e'); g.fillStyle='#4b5157'; g.fillRect(x+w/2-1.5,y+h/2-.6,3,1.2); }
function person(x,y,shirt,hair,r){
  g.fillStyle=shirt; g.beginPath(); g.ellipse(x,y,r*.75,r*1.25,0,0,7); g.fill();
  dot(x+1,y,r*.62,'#a9714b'); dot(x+.2,y,r*.54,hair);
}
function spoked(x,y,len){
  box(x,y-1.8,len,3.6,1.8,'#0b0c0e');
  for(let i=3;i<len-2;i+=3){ g.fillStyle='#9aa3ab'; g.fillRect(x+i,y-1,1,2); }
}

const PAINTERS={
  car(L,W,v,tint){
    const x=-L/2, y=-W/2;
    for(const wx of [x+5,L/2-14]) for(const wy of [y-1.5,y+W-2.5]) tyre(wx,wy,9,4);
    body(x,y,L,W,9,tint);
    glass([[4,y+3.5],[12,y+4.5],[12,-y-4.5],[4,-y-3.5]]);
    glass([[-9,y+3.5],[-14,y+5],[-14,-y-5],[-9,-y-3.5]]);
    body(-9,y+3,13,W-6,3,tint);
    g.fillStyle='#1d3346'; g.fillRect(-8,y+1.5,11,1.6); g.fillRect(-8,-y-3.1,11,1.6);
    if(v===1){ box(-6,y+7,7,W-14,2,'#16202b'); }
    if(v===2){ for(const q of [-7,-3,1]) stroke([[q,y+3],[q,-y-3]],'#c7ced4',1.3); box(-7,-4,8,8,2,'#8b5e34'); }
    if(v===3){ box(-5,-4,6,8,2,'#fde047'); }
    stroke([[13,y+5],[L/2-4,y+6]],'rgba(0,0,0,.28)',1); stroke([[13,-y-5],[L/2-4,-y-6]],'rgba(0,0,0,.28)',1);
    for(const s of [-1,1]){
      box(6,s*(W/2+1)-1.5,3.5,3,1,tint);
      box(L/2-3.5,s*(W/2-5)-2.5,3,5,1.4,'#fff6c2');
      box(x+.5,s*(W/2-5)-2.5,2.5,5,1,'#9f1d1d');
    }
    g.fillStyle='#e5e7eb'; g.fillRect(L/2-1.5,-3.5,1.5,7);
  },
  rickshaw(L,W,v){
    const x=-L/2, y=-W/2, [main,trim,pop2]=RICKSHAW_PAINT[v];
    spoked(x+2,y,17); spoked(x+2,-y,17); spoked(L/2-11,0,11);
    stroke([[x+16,y+5],[L/2-9,0],[x+16,-y-5]],'#c9d3d6',1.6);
    stroke([[x+18,0],[L/2-6,0]],'#8f9aa1',2);
    box(x+9,y+3,11,W-6,2,'#7f1d1d');
    person(x+14,-3.5,'#38bdf8','#241710',3.6); person(x+14,4,'#f472b6','#3b2416',3.4);
    g.fillStyle=main; g.beginPath(); g.moveTo(x+11,y+1); g.quadraticCurveTo(x-5,y+2,x-2,0); g.quadraticCurveTo(x-5,-y-2,x+11,-y-1); g.quadraticCurveTo(x+7,0,x+11,y+1); g.fill();
    g.strokeStyle='rgba(0,0,0,.55)'; g.lineWidth=1; g.stroke();
    for(const s of [-1,-.4,.4,1]) stroke([[x+8,s*3],[x-1,s*8]],trim,1.1);
    dot(x+3,0,3.2,trim); dot(x+3,0,1.5,pop2);
    for(const s of [-1,1]){ dot(x+4,s*5.5,1.3,pop2); dot(x+9,s*8.3,1.1,'#fff'); }
    for(let k=y+3;k<-y-2;k+=3) dot(x+11,k,.9,trim);
    stroke([[L/2-6,-7],[L/2-6,7]],'#dfe6ea',1.6);
    stroke([[L/2-13,-4],[L/2-6,-6.5]],'#a9714b',2); stroke([[L/2-13,4],[L/2-6,6.5]],'#a9714b',2);
    person(L/2-14,0,['#f4f1de','#60a5fa','#fca5a5','#a3e635'][v],'#1c120c',5.2);
  },
  cng(L,W){
    const x=-L/2, y=-W/2;
    tyre(x+4,y-1.5,8,4); tyre(x+4,-y-2.5,8,4); tyre(L/2-6,-2,7,4);
    g.save(); g.beginPath();
    g.moveTo(x+5,y); g.lineTo(L/2-12,y); g.quadraticCurveTo(L/2,y+3,L/2,0); g.quadraticCurveTo(L/2,-y-3,L/2-12,-y); g.lineTo(x+5,-y);
    g.quadraticCurveTo(x,-y,x,-y-5); g.lineTo(x,y+5); g.quadraticCurveTo(x,y,x+5,y); g.closePath();
    g.fillStyle='#1f9a52'; g.fill(); g.strokeStyle='rgba(0,0,0,.6)'; g.lineWidth=1; g.stroke(); g.restore();
    body(x+3,y+3,L-15,W-6,6,'#14532d');
    for(const q of [x+9,x+14,x+19]) stroke([[q,y+4],[q,-y-4]],'rgba(255,255,255,.2)',1);
    stroke([[x+3,y+1.5],[L/2-13,y+1.5]],'#fde047',1.4); stroke([[x+3,-y-1.5],[L/2-13,-y-1.5]],'#fde047',1.4);
    for(let q=x+6;q<L/2-14;q+=3){ g.fillStyle='#052e16'; g.fillRect(q,y+.2,1,2.6); g.fillRect(q,-y-2.8,1,2.6); }
    glass([[L/2-11,y+3.5],[L/2-6,y+6],[L/2-6,-y-6],[L/2-11,-y-3.5]]);
    dot(L/2-2.5,0,2.2,'#fff6c2');
    g.fillStyle='#9f1d1d'; g.fillRect(x+.5,y+4,2,4); g.fillRect(x+.5,-y-8,2,4);
  },
  pushcart(L,W,v){
    const x=-L/2, y=-W/2;
    spoked(L/2-30,y-1,22); spoked(L/2-30,-y+1,22);
    stroke([[x+5,y+5],[x+18,y+5]],'#7a5330',2.4); stroke([[x+5,-y-5],[x+18,-y-5]],'#7a5330',2.4);
    box(x+16,y+1,L-16,W-2,2,'#a97745');
    for(let k=y+5;k<-y-2;k+=4.4) stroke([[x+17,k],[L/2-1,k]],'rgba(60,35,15,.55)',1);
    const loads=[['#e2cfa3','#c8ac76','#e2cfa3'],['#4d7c0f','#65a30d','#4d7c0f'],['#b45309','#d97706','#92400e']][v];
    [[x+19,y+3,15,W-6],[x+35,y+2,13,10],[x+35,1,14,9]].forEach(([a,b,c,d],i)=>{
      body(a,b,c,d,5,loads[i]); dot(a+c-2,b+d/2,1.6,'#5b3b1c');
    });
    if(v===1) for(let i=0;i<9;i++) dot(x+22+i%3*4,y+7+(i/3|0)*4,2,'#86efac');
    stroke([[x+22,y+1],[x+40,-y-1]],'#3f2a14',1); stroke([[x+22,-y-1],[x+40,y+1]],'#3f2a14',1);
    stroke([[x+8,-5],[x+14,y+5]],'#a9714b',2); stroke([[x+8,5],[x+14,-y-5]],'#a9714b',2);
    person(x+6,0,'#e8893c','#1c120c',5.8);
  },
  bike(L,W,v,tint){
    box(-L/2,-2,8,4,2,'#0b0c0e'); box(L/2-8,-2,8,4,2,'#0b0c0e');
    body(-9,-3.5,18,7,3.5,tint);
    box(-10,-2.5,8,5,2,'#17191c');
    stroke([[6,-6.5],[6,6.5]],'#d6dde2',1.4); dot(L/2-3,0,1.8,'#fff6c2');
    if(v===1) person(-7,0,'#f59e0b','#24150d',4);
    stroke([[0,-4],[6,-5.5]],'#1f2937',2.2); stroke([[0,4],[6,5.5]],'#1f2937',2.2);
    g.fillStyle=['#334155','#7c2d12','#14532d'][v]; g.beginPath(); g.ellipse(-.5,0,3.6,5.8,0,0,7); g.fill();
    dot(2,0,3.9,['#e8e8ec','#ef4444','#facc15'][v]); dot(3.5,-.8,1.2,'rgba(255,255,255,.75)');
  },
  bus(L,W,v){
    const x=-L/2, y=-W/2, [main,stripe]=BUS_PAINT[v];
    for(const wx of [x+9,L/2-21]) for(const wy of [y-1.5,y+W-2.5]) tyre(wx,wy,12,4);
    body(x,y,L,W,6,main);
    for(let q=x+5;q<L/2-14;q+=8){ g.fillStyle='#16283a'; g.fillRect(q,y+1,6,3); g.fillRect(q,-y-4,6,3); }
    stroke([[x+3,y+5.5],[L/2-9,y+5.5]],stripe,2); stroke([[x+3,-y-5.5],[L/2-9,-y-5.5]],stripe,2);
    body(x+5,y+7.5,L-19,W-15,4,'#d9ded9');
    box(x+10,-5,11,10,2,'#aab4ba'); for(const q of [x+13,x+16,x+19]) stroke([[q,-4],[q,4]],'#68737b',1);
    if(v%2===0){ box(L/2-27,-5.5,10,11,3,'#8b5e34'); box(L/2-23,-4,9,8,3,'#1d4ed8'); }
    else dot(L/2-22,0,4.5,'#aab4ba');
    glass([[L/2-9,y+2.5],[L/2-3,y+4],[L/2-3,-y-4],[L/2-9,-y-2.5]]);
    for(const s of [-1,1]){
      stroke([[L/2-6,s*(W/2)],[L/2-3,s*(W/2+4)]],'#111',1.6); box(L/2-5,s*(W/2+4)-2,4,4,1,'#111');
      box(L/2-2.5,s*(W/2-5)-2.5,2.5,5,1,'#fff6c2'); box(x+.5,s*(W/2-6)-3,2.5,6,1,'#9f1d1d');
    }
    /* The dents and scraped paint every Dhaka bus carries. */
    stroke([[x+22,y+4],[x+34,y+6]],'rgba(255,255,255,.55)',1); stroke([[x+40,-y-3],[x+58,-y-5]],'rgba(60,30,20,.6)',1.4);
    stroke([[x+2,y+9],[x+4,3]],'rgba(255,255,255,.4)',1);
  },
  ambulance(L,W){
    const x=-L/2, y=-W/2;
    for(const wx of [x+6,L/2-16]) for(const wy of [y-1.5,y+W-2.5]) tyre(wx,wy,10,4);
    body(x,y,L,W,6,'#f7f9fb');
    g.fillStyle='#e11d48'; g.fillRect(x+3,y+2,L-15,2.4); g.fillRect(x+3,-y-4.4,L-15,2.4);
    box(x+7,-8,16,16,8,'#fff'); g.fillStyle='#e11d48'; g.fillRect(x+9.5,-2.2,11,4.4); g.fillRect(x+12.8,-5.5,4.4,11);
    glass([[L/2-9,y+3],[L/2-3,y+5],[L/2-3,-y-5],[L/2-9,-y-3]]);
    for(const s of [-1,1]){ box(L/2-2.5,s*(W/2-5)-2.5,2.5,5,1,'#fff6c2'); box(L/2-11,s*(W/2+1)-1.5,3.5,3,1,'#f7f9fb'); }
  },
  fire(L,W){
    const x=-L/2, y=-W/2;
    for(const wx of [x+7,x+22,L/2-18]) for(const wy of [y-2,y+W-2.5]) tyre(wx,wy,12,4.5);
    body(x,y,L,W,5,'#d7261e');
    body(L/2-22,y+1,21,W-2,6,'#ef3b2d');
    glass([[L/2-8,y+4],[L/2-3,y+5.5],[L/2-3,-y-5.5],[L/2-8,-y-4]]);
    g.fillStyle='#fde047'; g.fillRect(x+3,y+1.5,L-27,2); g.fillRect(x+3,-y-3.5,L-27,2);
    /* the ladder */
    for(const s of [-5,5]) stroke([[x+3,s],[L/2-24,s]],'#e5e7eb',2.2);
    for(let q=x+6;q<L/2-25;q+=5.5) stroke([[q,-5],[q,5]],'#cbd5e1',1.5);
    box(x+4,y+5,8,4,2,'#9aa3ab'); dot(x+9,-y-7,3.5,'#facc15'); dot(x+9,-y-7,1.5,'#7f1d1d');
    for(const s of [-1,1]){ box(L/2-2.5,s*(W/2-6)-2.5,2.5,5,1,'#fff6c2'); box(L/2-10,s*(W/2+2)-1.5,4,3,1,'#111'); box(x+.5,s*(W/2-6)-3,2.5,6,1,'#fbbf24'); }
  }
};
const VARIANTS={car:4,rickshaw:4,cng:1,pushcart:3,bike:3,bus:4,ambulance:1,fire:1};

function sprite(c){
  const v=c.id%VARIANTS[c.kind], tint=c.kind==='car'||c.kind==='bike'?c.tint:'';
  const key=c.kind+v+tint;
  let s=sprites.get(key);
  if(s) return s;
  const k=KINDS[c.kind];
  s=document.createElement('canvas'); s.width=(k.len+PAD*2)*RES; s.height=(k.w+PAD*2)*RES;
  const main=g;
  g=s.getContext('2d'); g.setTransform(RES,0,0,RES,s.width/2,s.height/2);
  PAINTERS[c.kind](k.len,k.w,v,tint);
  g=main;
  sprites.set(key,s);
  return s;
}

function vehicle(c){
  const at=pose(c), cx=at.x, cy=at.y, L=c.len, W=c.w, x=-L/2;
  for(const [dx,dy,round] of [[3,5,9],[2,3,7]]){
    g.save(); g.translate(cx+dx,cy+dy); g.rotate(at.angle); box(x,-W/2,L,W,c.kind==='bike'?5:round,'rgba(0,0,0,.19)'); g.restore();
  }
  g.save(); g.translate(cx,cy); g.rotate(at.angle);
  const rolling=c.v>4&&c.argue<=0;
  const bob=rolling&&!paused?Math.sin(time*19+c.id)*.35:0;
  if(c.kind==='rickshaw'){
    const p=rolling?Math.sin(time*9+c.id)*3.5:0;
    dot(L/2-10+p,-3,2,'#a9714b'); dot(L/2-10-p,3,2,'#a9714b');
  }
  if(c.kind==='pushcart'){
    const p=rolling?Math.sin(time*7+c.id)*3:0;
    dot(x+3+p,-3.5,2.2,'#3f2a14'); dot(x+3-p,3.5,2.2,'#3f2a14');
  }
  g.drawImage(sprite(c),x-PAD,-W/2-PAD+bob,L+PAD*2,W+PAD*2);
  if(c.kind==='bus'){
    g.save(); g.translate(-4,bob); if(c.a==='E') g.rotate(Math.PI);
    g.fillStyle='#16283a'; g.font='800 9px "Baloo Da 2","Nirmala UI",sans-serif'; g.textAlign='center'; g.textBaseline='middle';
    g.fillText(BUS_NAMES[c.id%4],0,1,30); g.restore();
  }
  const motor=c.kind!=='rickshaw'&&c.kind!=='pushcart';
  if(motor&&!rolling){
    for(const s of c.kind==='bike'?[0]:[-1,1]){
      dot(x+1.5,s*(W/2-5),5.5,'rgba(255,45,45,.28)'); dot(x+1.5,s*(W/2-5),2.2,'#ff3b3b');
    }
  }
  if(c.argue>0&&Math.floor(time*5)%2) for(const s of [-1,1]){ dot(L/2-3,s*(W/2-1),5,'rgba(251,191,36,.35)'); dot(L/2-3,s*(W/2-1),2,'#fbbf24'); }
  if(emergency(c)){
    const flip=Math.floor(time*6)%2;
    box(L/2-19,-W/2+4,6,W-8,2,'#1f2937');
    for(const s of [-1,1]){
      const red=(s<0)===!!flip;
      dot(L/2-16,s*5,12,red?'rgba(255,48,48,.3)':'rgba(59,130,246,.3)'); dot(L/2-16,s*5,3.2,red?'#ff3030':'#3b82f6');
    }
  }
  blinker(c);
  g.restore();
  if(c.argue>0){
    for(let i=0;i<3;i++){ const k=(time*1.8+i/3)%1; dot(cx-10+i*10+Math.sin(time*7+i)*3,cy-12-k*16,2+k*3,'rgba(248,113,113,'+(.8*(1-k))+')'); }
  }
  if(c.wait>13&&c.argue<=0){
    const hop=Math.abs(Math.sin(time*5+c.id))*4;
    const top=rect(c).y;
    dot(cx,top-9-hop,9,'#ff6b6b'); g.fillStyle='#fff'; g.font='800 14px "Baloo Da 2",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('!',cx,top-8-hop);
  }
}
