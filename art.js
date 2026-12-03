'use strict';
/* Birds, exhaust, the traffic officer and small animations. Uses g, box and dot from the game. */
function birds(){
  if(rain>0) return;
  const t=time%23; if(t>9) return;
  for(let i=0;i<4;i++){
    const x=t*95-60-i*24, y=120+i%2*20+Math.sin(t*2+i)*8, f=Math.sin(time*11+i)*4;
    g.lineWidth=2;
    for(const [dx,dy,col] of [[26,34,'rgba(0,0,0,.18)'],[0,0,'rgba(15,20,25,.85)']]){
      g.strokeStyle=col; g.beginPath(); g.moveTo(x+dx-7,y+dy-f); g.quadraticCurveTo(x+dx-3,y+dy-2,x+dx,y+dy); g.quadraticCurveTo(x+dx-3,y+dy+2,x+dx-7,y+dy+f); g.stroke();
    }
  }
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
function figure(pose,t,mood,wet,onFoot,look=outfit()){
  const shirt=wet?'#facc15':look.shirt||'#eef3f8', vest=wet?'#eab308':look.vest;
  const skin=mood>70?'#d9775a':'#c08560';
  g.fillStyle='rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(3,onFoot?18:24,onFoot?13:22,onFoot?5:8,0,0,7); g.fill();
  if(!onFoot){
    g.fillStyle='#9ca3af'; g.beginPath(); g.ellipse(0,22,19,8,0,0,7); g.fill();
    for(let i=0;i<6;i++){ g.fillStyle=i%2?'#f8fafc':'#dc2626'; g.fillRect(-18+i*6,16,6,6); }
    g.fillStyle='#e5e7eb'; g.beginPath(); g.ellipse(0,16,18,6,0,0,7); g.fill();
  }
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
  if(look.shades){ box(-7,-28,6,5,2,'#0b0e11'); box(1,-28,6,5,2,'#0b0e11'); g.fillStyle='#0b0e11'; g.fillRect(-9,-27,18,1.4); g.fillStyle='rgba(255,255,255,.55)'; g.fillRect(-5.5,-27,2,1.2); g.fillRect(2.5,-27,2,1.2); }
  g.strokeStyle='#20130c'; g.lineWidth=2.2; g.beginPath(); g.moveTo(-5,-20.5); g.quadraticCurveTo(0,-23,5,-20.5); g.stroke();
  if(pose==='whistle'){ box(-2,-20,7,4,2,'#cbd5e1'); }
  else if(mood>55){ dot(0,-18,2,'#3b0d0d'); }
  box(-9.5,-33,19,6,3,look.cap[0]); box(-7,-37,14,6,3,look.cap[1]); box(-10,-28.5,20,2.5,1,'#0b1026');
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
  if(tea||march){ emptyPodium(!!tea); return; }
  g.save(); g.translate(MID,MID+3); g.scale(1.12,1.12);
  figure(officerPose(),time,tension,rain>0);
  g.restore();
  if(whistleFx>0){
    g.strokeStyle='rgba(253,230,138,'+Math.min(1,whistleFx*1.4)+')'; g.lineWidth=3;
    for(const r of [34,54,76]){ g.beginPath(); g.arc(MID,MID-18,r+(.8-whistleFx)*50,0,7); g.stroke(); }
  }
}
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
  const text=moodLine(tension,time), q=document.getElementById('mood');
  if(q.textContent!==text) q.textContent=text;
}

/* Short-lived pop-up text and camera shake. */
let floaters=[], shake=0;
function pop(x,y,text,col){ floaters.push({x,y,text,col,t:1.4}); }
function effects(dt){
  shake=Math.max(0,shake-dt);
  floaters=floaters.filter(f=>{ f.y-=28*dt; return (f.t-=dt)>0; });
}
function drawFloaters(){
  g.font='700 20px "Baloo Da 2",sans-serif'; g.textAlign='center'; g.textBaseline='middle';
  for(const f of floaters){
    g.globalAlpha=Math.min(1,f.t); g.lineWidth=4; g.strokeStyle='#0b0e11';
    g.strokeText(f.text,f.x,f.y); g.fillStyle=f.col; g.fillText(f.text,f.x,f.y); g.globalAlpha=1;
  }
}
