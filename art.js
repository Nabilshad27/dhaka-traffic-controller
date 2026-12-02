'use strict';
/* Street scenery, the traffic officer, weather light and small animations. Uses g, box and dot from the game. */
let bgCache=null;
function seeded(n){ return ()=>(n=(n*16807)%2147483647)/2147483647; }

function paintBackground(){
  const c=document.createElement('canvas'); c.width=c.height=SIZE;
  const b=c.getContext('2d'), rnd=seeded(71);
  const rr=(x,y,w,h,r,f)=>{ b.fillStyle=f; b.beginPath(); b.roundRect(x,y,w,h,r); b.fill(); };
  const circ=(x,y,r,f)=>{ b.fillStyle=f; b.beginPath(); b.arc(x,y,r,0,7); b.fill(); };
  b.fillStyle='#4a4036'; b.fillRect(0,0,SIZE,SIZE);

  const walls=['#b5654a','#4f7d92','#c19a4b','#7e648f','#5f8f77','#a85f6b','#d08a5a','#6c7f9e'];
  const signs=[['চা স্টল','#b91c1c'],['মিষ্টি ঘর','#7c3aed'],['ফার্মেসি','#047857'],['বিরিয়ানি','#c2410c'],['মোবাইল','#1d4ed8'],['দর্জি','#a21caf'],['বই ঘর','#0f766e'],['ফলের দোকান','#4d7c0f']];
  let n=0;
  for(const [ox,oy] of [[0,0],[464,0],[0,464],[464,464]]){
    for(let r=0;r<2;r++) for(let k=0;k<2;k++){
      const x=ox+8+k*122, y=oy+8+r*122, w=114, h=114, i=n++;
      rr(x+5,y+6,w,h,6,'rgba(0,0,0,.35)');
      rr(x,y,w,h,6,walls[(i*3)%walls.length]);
      rr(x+7,y+7,w-14,h-14,4,'rgba(255,255,255,.14)');
      rr(x+11,y+11,w-22,h-22,3,'rgba(0,0,0,.16)');
      if(i%3===0){ circ(x+34,y+36,17,'#27363d'); circ(x+34,y+36,12,'#3c5560'); circ(x+34,y+36,4,'#27363d'); }
      else { rr(x+18,y+20,30,22,3,'#cfd8dc'); circ(x+33,y+31,8,'#90a4ae'); }
      if(i%2){
        b.strokeStyle='#e5e7eb'; b.lineWidth=1; b.beginPath(); b.moveTo(x+56,y+30); b.lineTo(x+100,y+30); b.stroke();
        ['#ef4444','#fbbf24','#38bdf8','#f472b6'].forEach((col,j)=>rr(x+58+j*11,y+31,8,13,1,col));
      } else for(let p=0;p<5;p++){ const px=x+62+rnd()*36, py=y+22+rnd()*24; circ(px,py,7,'#2f6b45'); circ(px-2,py-2,3,'#58a36b'); }
      rr(x+66,y+66,28,26,3,'#8d6e63'); rr(x+70,y+70,20,18,2,'#5d4037');
      const [label,col]=signs[i%signs.length];
      const sw=w-48, sx=ox?x+w-sw-8:x+8;
      rr(sx,y+h-36,sw,24,4,col);
      b.fillStyle='#fff'; b.font='700 11px "Noto Sans Bengali","Nirmala UI",sans-serif'; b.textAlign='center'; b.textBaseline='middle';
      b.fillText(label,sx+sw/2,y+h-23,sw-6);
    }
  }
  b.fillStyle='#b9b2a4';
  b.fillRect(BOX_IN-16,0,HALF*2+32,SIZE); b.fillRect(0,BOX_IN-16,SIZE,HALF*2+32);
  b.strokeStyle='rgba(0,0,0,.18)'; b.lineWidth=1; b.beginPath();
  for(let p=0;p<SIZE;p+=14){
    for(const q of [BOX_IN-16,BOX_OUT]){ b.moveTo(q,p); b.lineTo(q+16,p); b.moveTo(p,q); b.lineTo(p,q+16); }
  }
  b.stroke();
  b.fillStyle='#2e3338'; b.fillRect(BOX_IN,0,HALF*2,SIZE); b.fillRect(0,BOX_IN,SIZE,HALF*2);
  for(let i=0;i<2600;i++){
    const along=rnd()*SIZE, across=BOX_IN+rnd()*HALF*2;
    b.fillStyle=rnd()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.2)';
    if(i%2) b.fillRect(across,along,2,2); else b.fillRect(along,across,2,2);
  }
  for(let p=0;p<SIZE;p+=12){
    if(p>BOX_IN-20&&p<BOX_OUT+8) continue;
    b.fillStyle=(p/12)%2?'#111':'#f2c94c';
    for(const q of [BOX_IN-3,BOX_OUT]){ b.fillRect(q,p,3,12); b.fillRect(p,q,12,3); }
  }
  b.strokeStyle='#e9c85a'; b.lineWidth=2;
  const ends=[[0,BOX_IN-34],[BOX_OUT+34,SIZE]];
  for(const [s,e] of ends) for(const o of [-3,3]){
    b.beginPath(); b.moveTo(MID+o,s); b.lineTo(MID+o,e); b.stroke();
    b.beginPath(); b.moveTo(s,MID+o); b.lineTo(e,MID+o); b.stroke();
  }
  b.strokeStyle='rgba(255,255,255,.4)'; b.setLineDash([12,14]);
  for(const [s,e] of ends) for(const o of [-53,53]){
    b.beginPath(); b.moveTo(MID+o,s); b.lineTo(MID+o,e); b.stroke();
    b.beginPath(); b.moveTo(s,MID+o); b.lineTo(e,MID+o); b.stroke();
  }
  b.setLineDash([]);
  b.fillStyle='rgba(240,240,235,.78)';
  for(let p=BOX_IN+6;p<BOX_OUT-8;p+=17){
    for(const q of [BOX_IN-22,BOX_OUT+2]){ b.fillRect(p,q,9,20); b.fillRect(q,p,20,9); }
  }
  for(const [x,y] of [[246,40],[246,130],[474,590],[474,680],[40,474],[130,474],[590,246],[680,246]]){
    circ(x+3,y+4,15,'rgba(0,0,0,.3)'); circ(x,y,15,'#2f6b45'); circ(x-5,y-4,8,'#468c58'); circ(x+5,y+3,6,'#3b7d4e'); circ(x-2,y-6,3,'#7fc08c');
  }
  return c;
}
function scenery(){
  if(!bgCache) bgCache=paintBackground();
  g.drawImage(bgCache,0,0);
  const walkers=['#ef4444','#38bdf8','#fbbf24','#a78bfa','#34d399','#f472b6'];
  for(let i=0;i<14;i++){
    const side=i%4, dir=i%3?1:-1, speed=(11+i%5*4)*(rain>0?1.7:1);
    const span=BOX_IN-34, p=((i*53+time*speed*dir)%span+span)%span;
    const far=i%8<4?p:SIZE-p, edge=side%2?BOX_OUT+9:BOX_IN-9;
    const x=side<2?edge:far, y=side<2?far:edge;
    dot(x+2,y+2,5,'rgba(0,0,0,.3)'); dot(x,y,5,walkers[i%6]);
    dot(x,y,2.6,'#2b1d14');
    if(rain>0&&i%2){ dot(x,y,7,walkers[(i+2)%6]); dot(x,y,1.5,'#111'); }
  }
}
function birds(){
  if(rain>0) return;
  const t=time%23; if(t>9) return;
  g.strokeStyle='rgba(15,20,25,.8)'; g.lineWidth=2;
  for(let i=0;i<4;i++){
    const x=t*95-60-i*24, y=120+i%2*20+Math.sin(t*2+i)*8, f=Math.sin(time*11+i)*4;
    g.beginPath(); g.moveTo(x-7,y-f); g.quadraticCurveTo(x-3,y-2,x,y); g.quadraticCurveTo(x-3,y+2,x-7,y+f); g.stroke();
  }
}

/* Day turns to evening and back every 2.5 minutes. */
function nightLevel(){ return Math.max(0,Math.min(1,.5-Math.cos(time/150*Math.PI*2)*.9)); }
function glow(x,y,r,rgb,a){
  const gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,'rgba('+rgb+','+a+')'); gr.addColorStop(1,'rgba('+rgb+',0)');
  g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2);
}
function nightLight(){
  const n=nightLevel(); if(n<=.02) return;
  g.fillStyle='rgba(8,14,48,'+(.5*n)+')'; g.fillRect(0,0,SIZE,SIZE);
  g.save(); g.globalCompositeOperation='lighter';
  for(const [x,y] of [[248,248],[472,248],[248,472],[472,472],[248,80],[472,640],[80,472],[640,248]]) glow(x,y,70,'255,190,90',.34*n);
  const face={W:[1,0],E:[-1,0],S:[0,-1],N:[0,1]};
  for(const c of cars){
    if(c.kind==='pushcart') continue;
    const r=rect(c), [dx,dy]=face[c.a];
    const fx=r.x+r.w/2+dx*c.len/2, fy=r.y+r.h/2+dy*c.len/2;
    glow(fx+dx*16,fy+dy*16,c.kind==='rickshaw'?18:30,'255,240,190',(c.kind==='rickshaw'?.22:.4)*n);
    if(c.v<4) glow(fx-dx*c.len,fy-dy*c.len,12,'255,40,40',.65*n);
  }
  g.restore();
}
function exhaust(){
  const face={W:[1,0],E:[-1,0],S:[0,-1],N:[0,1]};
  for(const c of cars){
    if(c.kind!=='bus'&&c.kind!=='cng') continue;
    const r=rect(c), [dx,dy]=face[c.a];
    for(let i=0;i<3;i++){
      const k=(time*1.4+i/3+c.id*.17)%1;
      dot(r.x+r.w/2-dx*(c.len/2+4+k*18)+dy*7,r.y+r.h/2-dy*(c.len/2+4+k*18)-dx*7,2+k*5,'rgba(190,195,200,'+(.34*(1-k))+')');
    }
  }
}

function limb(x1,y1,x2,y2,x3,y3,col){
  g.strokeStyle=col; g.lineWidth=5.5; g.lineCap='round'; g.lineJoin='round';
  g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.lineTo(x3,y3); g.stroke();
  dot(x3,y3,3.6,'#fff');
}
/* A front-facing officer, drawn around (0,0) = centre of the podium. */
function figure(pose,t,mood,wet){
  const shirt=wet?'#facc15':'#eef3f8', vest=wet?'#eab308':'#b6f23c';
  const skin=mood>70?'#d9775a':'#c08560';
  g.fillStyle='rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(3,24,22,8,0,0,7); g.fill();
  g.fillStyle='#9ca3af'; g.beginPath(); g.ellipse(0,22,19,8,0,0,7); g.fill();
  for(let i=0;i<6;i++){ g.fillStyle=i%2?'#f8fafc':'#dc2626'; g.fillRect(-18+i*6,16,6,6); }
  g.fillStyle='#e5e7eb'; g.beginPath(); g.ellipse(0,16,18,6,0,0,7); g.fill();
  box(-8,1,7,15,2,'#1e2a55'); box(1,1,7,15,2,'#1e2a55');
  box(-9,13,8,5,2,'#0b0e11'); box(1,13,8,5,2,'#0b0e11');
  box(-10,-17,20,20,5,shirt);
  box(-8,-16,6,18,2,vest); box(2,-16,6,18,2,vest);
  g.fillStyle='#e5e7eb'; g.fillRect(-8,-7,6,2.5); g.fillRect(2,-7,6,2.5);
  box(-10,0,20,4,1,'#111827'); dot(0,2,1.8,'#fbbf24');
  const w=Math.sin(t*9), arm=wet?'#facc15':'#dbe7f3';
  if(pose==='whistle'){
    limb(-9,-13,-16,-7,-4,-20,arm); limb(9,-13,18,-17,21,-30,arm);
  } else if(pose==='stop'){
    limb(-9,-13,-15,-6,-14,3,arm); limb(9,-13,17,-18,17,-32,arm);
    g.fillStyle='#fff'; g.beginPath(); g.roundRect(13,-39,9,10,3); g.fill();
  } else if(pose==='side'){
    limb(-9,-13,-19,-13,-26,-13-w*8,arm); limb(9,-13,19,-13,26,-13+w*8,arm);
  } else if(pose==='ahead'){
    limb(-9,-13,-15,-22,-12+w*5,-34,arm); limb(9,-13,16,-5,15-w*4,6,arm);
  } else {
    limb(-9,-13,-18,-13+w*9,-22,-13+w*18,arm); limb(9,-13,18,-13-w*9,22,-13-w*18,arm);
  }
  dot(0,-24,8.5,skin);
  dot(-3,-25,1.4,'#111'); dot(3,-25,1.4,'#111');
  g.strokeStyle='#20130c'; g.lineWidth=2.2; g.beginPath(); g.moveTo(-5,-20.5); g.quadraticCurveTo(0,-23,5,-20.5); g.stroke();
  if(pose==='whistle'){ box(-2,-20,7,4,2,'#cbd5e1'); }
  else if(mood>55){ dot(0,-18,2,'#3b0d0d'); }
  box(-9.5,-33,19,6,3,'#17224a'); box(-7,-37,14,6,3,'#22306b'); box(-10,-28.5,20,2.5,1,'#0b1026');
  dot(0,-32,2.2,'#fbbf24');
  if(mood>45){ const k=(t*1.5)%1; g.globalAlpha=1-k; dot(11,-29+k*10,2.4,'#7dd3fc'); g.globalAlpha=1; }
  g.lineCap='butt';
}
function officerPose(){
  if(whistleFx>0) return 'whistle';
  const open=APPS.filter(a=>signal[a]&&!closed(a));
  const ns=open.some(a=>a==='N'||a==='S'), ew=open.some(a=>a==='E'||a==='W');
  return ns&&ew?'wild':ns?'ahead':ew?'side':'stop';
}
function officer(){
  g.save(); g.translate(MID,MID+3); g.scale(1.12,1.12);
  figure(officerPose(),time,tension,rain>0);
  g.restore();
  if(whistleFx>0){
    g.strokeStyle='rgba(253,230,138,'+Math.min(1,whistleFx*1.4)+')'; g.lineWidth=3;
    for(const r of [34,54,76]){ g.beginPath(); g.arc(MID,MID-18,r+(.8-whistleFx)*50,0,7); g.stroke(); }
  }
}
const MOODS=[[25,'All smooth, boss.'],[50,'Getting busy...'],[75,'Uff! Too many horns!'],[101,'Help! Total jam coming!']];
let faceCtx=null;
function portrait(){
  const el=document.getElementById('face'); if(!el) return;
  faceCtx=faceCtx||el.getContext('2d');
  const main=g;
  g=faceCtx;
  g.clearRect(0,0,152,152);
  box(0,0,152,152,26,tension<50?'#173049':tension<75?'#4a3a12':'#4c1d1d');
  g.save(); g.translate(76,138); g.scale(3.1,3.1);
  figure(officerPose(),time,tension,rain>0);
  g.restore();
  g=main;
  const line=MOODS.find(m=>tension<m[0])[1], q=document.getElementById('mood');
  if(q.textContent!==line) q.textContent=line;
}

/* Short-lived pop-up text and camera shake. */
let floaters=[], shake=0;
function pop(x,y,text,col){ floaters.push({x,y,text,col,t:1.4}); }
function effects(dt){
  shake=Math.max(0,shake-dt);
  floaters=floaters.filter(f=>{ f.y-=28*dt; return (f.t-=dt)>0; });
}
function drawFloaters(){
  g.font='700 20px "Space Grotesk",sans-serif'; g.textAlign='center'; g.textBaseline='middle';
  for(const f of floaters){
    g.globalAlpha=Math.min(1,f.t); g.lineWidth=4; g.strokeStyle='#0b0e11';
    g.strokeText(f.text,f.x,f.y); g.fillStyle=f.col; g.fillText(f.text,f.x,f.y); g.globalAlpha=1;
  }
}
