'use strict';
/* Left and right turns, and the combo streak. Traffic drives on the left, so left turns are the tight ones. */
const EXIT={L:{W:'S',N:'W',E:'N',S:'E'},R:{W:'N',N:'E',E:'S',S:'W'}};
const TURN_R={L:22,R:60};
const FORWARD={W:[1,0],E:[-1,0],S:[0,-1],N:[0,1]};
const OPPOSITE={N:'S',S:'N',E:'W',W:'E'};
const laneOff=lane=>lane===0?34:72;

/* A point d units along approach a, off units from the centre line. */
function along(a,d,off){
  if(a==='W') return [d,MID-off];
  if(a==='E') return [SIZE-d,MID+off];
  if(a==='S') return [MID-off,SIZE-d];
  return [MID+off,d];
}
function turnShape(c){
  const R=TURN_R[c.turn], off=laneOff(c.lane);
  const begin=(c.turn==='L'?MID-off:MID+off)-R;
  return {R,off,begin,end:begin+R*Math.PI/2};
}
function pathPoint(c,d){
  const {R,off,begin,end}=turnShape(c);
  if(d<=begin) return along(c.a,d,off);
  const [x,y]=along(c.a,begin,off), u=FORWARD[c.a], v=FORWARD[EXIT[c.turn][c.a]];
  const t=Math.min(d-begin,end-begin)/R, past=Math.max(0,d-end);
  return [x+u[0]*R*Math.sin(t)+v[0]*(R*(1-Math.cos(t))+past), y+u[1]*R*Math.sin(t)+v[1]*(R*(1-Math.cos(t))+past)];
}
/* Centre and heading of any vehicle, turning or not. */
function pose(c){
  if(!c.turn){ const r=rect(c); return {x:r.x+r.w/2,y:r.y+r.h/2,angle:HEADING[c.a]}; }
  const f=pathPoint(c,c.s), b=pathPoint(c,c.s-c.len);
  return {x:(f[0]+b[0])/2,y:(f[1]+b[1])/2,angle:Math.atan2(f[1]-b[1],f[0]-b[0])};
}
function turningRect(c){
  const p=pose(c), cos=Math.abs(Math.cos(p.angle)), sin=Math.abs(Math.sin(p.angle));
  const diagonal=1-.3*Math.min(cos,sin);
  const w=(c.len*cos+c.w*sin)*diagonal, h=(c.len*sin+c.w*cos)*diagonal;
  return {x:p.x-w/2,y:p.y-h/2,w,h};
}
/* Once the whole vehicle is round the corner it joins the new road as an ordinary vehicle. */
function finishTurn(c){
  const {R,off,end}=turnShape(c);
  if(c.s-c.len<end) return;
  const arrive=(c.turn==='L'?MID+off:MID-off)+R;
  c.a=EXIT[c.turn][c.a]; c.s=arrive+(c.s-end); c.turn=null; c.turned=true;
}
/* A right turn waits a moment for oncoming traffic. */
function oncoming(c,dt){
  if(c.turn!=='R'||c.yielded>2.5) return false;
  const {begin}=turnShape(c);
  if(c.s<begin-10||c.s>begin+8) return false;
  const busy=cars.some(o=>o.a===OPPOSITE[c.a]&&o.turn!=='R'&&o.v>8&&o.s>LINE-24&&o.s-o.len<BOX_OUT-50);
  if(busy) c.yielded+=dt;
  return busy;
}
function blinker(c){
  if(!c.turn||Math.floor(time*4)%2) return;
  const side=c.turn==='L'?-1:1;
  for(const x of [c.len/2-3,-c.len/2+3]){ dot(x,side*(c.w/2),5.5,'rgba(251,191,36,.35)'); dot(x,side*(c.w/2),2.4,'#fbbf24'); }
}

/* Combo: vehicles through without an argument build a multiplier. */
let streak=0, bestStreak=0, quiet=0;
const multiplier=()=>1+Math.min(3,Math.floor(streak/12));
function cheer(){
  streak++; bestStreak=Math.max(bestStreak,streak);
  if(streak%12===0&&streak<=36){ pop(MID,MID+96,T('x{n} Combo!',{n:multiplier()}),'#c6ff4d'); say(line('combo')); Sound.play('bonus'); }
  if(streak>=40) award('combo');
}
function breakStreak(){
  if(streak>=12) pop(MID,MID+96,T('Combo gelo!'),'#ff6b6b');
  streak=0; quiet=0;
}
function drawCombo(){
  if(streak<4) return;
  const text=T('x{m}  {n} streak',{m:multiplier(),n:streak});
  g.font='800 15px "Baloo Da 2",sans-serif'; g.textAlign='left'; g.textBaseline='middle';
  const w=g.measureText(text).width+28, y=SIZE-122;
  box(12,y,w,30,15,'rgba(11,14,17,.9)'); box(18,y+24,(w-12)*((streak%12)/12||0),3,2,'#c6ff4d');
  g.fillStyle=multiplier()>1?'#c6ff4d':'#e9fffb'; g.fillText(text,26,y+13);
}
