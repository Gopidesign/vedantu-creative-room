// Seats, routes, pointer gestures and sprite animation
const seats=[[319,244,2.65],[315,502,3.15],[1170,244,2.65],[480,502,3.15],[1180,696,3.25],[175,833,3.35]]
// One visit per person. Each endpoint is a floor contact point.
const visits=[
 {i:2,task:'coffee',hold:3.4,path:[[1160,342],[1448,431]]},
 {i:3,task:'camera',hold:3.6,path:[[558,598],[747,527],[1010,393],[1391,346]]},
 {i:4,task:'sofa',hold:3.5,path:[[1063,752],[874,654],[656,538]]},
 {i:5,task:'board',hold:3.8,path:[[316,891],[573,762],[720,595],[765,333]]},
 {i:0,task:'exit',hold:3,path:[[424,321],[665,367],[746,581],[834,941],[925,1290]]},
 {i:1,task:'exit',hold:3,path:[[304,620],[355,686],[641,752],[835,941],[1080,1290]]}
]
const strideUnit=8
let cycle=0
const routes=[]
const trips=visits.map(({i,task,hold,path})=>{
 let length=0,steps=0
 const segments=path.slice(1).map(([x,y],j)=>{
  const [a,b]=path[j],dx=x-a,dy=y-b
  const start=length,first=steps
  length+=Math.hypot(dx,dy)
  // Advance the same lateral stride by distance along every aisle.
  const scale=(219+Math.min((y+b)/2,920)*.07)/256
  const count=Math.round((length-start)/(strideUnit*scale))
  steps+=count
  return {a,b,dx,dy,start,end:length,first,count}
 })
 routes[i]={length,segments}
 const duration=length/([0,1,5].includes(i)?94:126)+.45
 const span=4+2*duration+hold,start=cycle
 cycle+=span
 return {i,task,start,span,hold,duration,end:cycle}
})
const actors=seats.map(([x,y],i)=>{
 const name=data[i][0]
 const button=hot('Meet '+name,x,y,1,1,()=>profile(i))
 button.className='actor';button.removeAttribute('title')
 const tag=hot(name,x,y,0,0,()=>profile(i),true)
 tag.dataset.seat=i
 const actor={button,tag,until:0,hovered:false}
 // Layout changes can fire pointerenter with a completely stationary mouse.
 // Only direct mouse motion on a seated person can begin a greeting.
 button.onpointermove=e=>{
  if(e.pointerType!=='mouse'||(!e.movementX&&!e.movementY)||e.buttons||
     dialog.open||away===i||actor.hovered)return
  actor.hovered=true
  actor.until=performance.now()+950
 }
 actor.cancelWave=button.onpointerleave=button.onpointercancel=()=>{
  actor.hovered=false
  actor.until=0
 }
 return actor
})
// Build the gait once per character from the original artwork. Each leg
// spends half a stride on the ground, then swings through on a bent knee.
// The route controls position only. Mirror the same side-view frames
// on return, including the board and doorway portions of the walk.
let lastGait

function gait(row){
 if(lastGait?.row===row)return lastGait.sheet
 const sheet=document.createElement('canvas')
 sheet.width=17*256;sheet.height=288
 const c=sheet.getContext('2d')
 c.imageSmoothingEnabled=false
 const tailored=row===0||row===1||row===5
 const hip=[151,132,147,146,146,149][row]
 const ankle=[175,171,171,171,170,174][row]
 const knee=(hip+223)/2
 const sourceAngle=Math.atan2(ankle-126,223-hip)
 function bone(x,y,X,Y,from,to,outline){
  c.save()
  c.translate(x,y)
  c.rotate(-Math.atan2(X-x,Y-y))
  c.scale(1,Math.hypot(X-x,Y-y)/Math.hypot((ankle-126)/2,knee-hip))
  c.rotate(sourceAngle)
  c.translate(-from,-to)
  c.clip(new Path2D(outline))
  c.drawImage(sprites,0,row*256,256,256,0,0,256,256)
  c.restore()
 }
 for(let k=0;k<=16;k++){
  const standing=k===16
  c.save();c.translate(256*k,0)
  const lift=standing?2:3*Math.sin(Math.PI*k/8)**2
  const pelvis=hip-lift
  function leg(step){
   const p=step/8,swing=p>1?Math.sin((p-1)*Math.PI):0
   const offset=p<=1?4-p*8:-4*Math.cos((p-1)*Math.PI)
   const foot=124+offset*strideUnit
   const ground=224-12*swing
   const bend=3+13*swing+lift
   const mid=(foot+126)/2+bend,high=(ground+pelvis)/2-bend*(foot-126)/(ground-pelvis)
   c.save()
   if(tailored){
    // Keep the cuff connected to the shoe throughout the ankle rotation.
    c.fillStyle=['#191936','#233767',null,null,null,'#262535'][row]
    c.beginPath()
    c.ellipse(foot,ground-4,row===5?14:11,12,0,0,Math.PI*2)
    c.fill()
   }
   bone(mid,high,foot,ground,(126+ankle)/2,knee,
     tailored?'M125 '+(knee-6)+' L158 '+(knee-18)+' L190 217 L151 236 Z':
     'M128 '+(knee-6)+' L158 '+(knee-18)+' L199 211 L159 236 Z')
   bone(126,pelvis,mid,high,126,hip,
     'M109 '+(hip-6)+' L150 '+(hip-8)+' L175 '+(knee-6)+' Q164 '+(knee+24)+' 136 '+(knee+10)+' Z')
   c.translate(foot,ground);c.rotate(.37+.45*swing);c.translate(-ankle,-223)
   if(tailored)c.clip(new Path2D('M'+(ankle-12)+' 231 L'+(ankle+11)+' 216 L218 210 V255 H155 Z'))
   else c.clip(new Path2D('M'+(ankle-18)+' 230 L'+(ankle+12)+' 213 L218 212 V255 H155 Z'))
   c.drawImage(sprites,0,row*256,256,256,0,0,256,256)
   c.restore()
  }
  leg(standing?5.5:(k+8)%16)
  leg(standing?2.5:k)
  const pose=standing?1:Math.floor((k+2)/4)%4
  c.save()
  c.translate(0,-lift)
  if(tailored){
   // Clip around the actual jacket, belt and hands, excluding the old
   // trouser silhouettes from the source pose.
   const waist=row===1?124:row===5?148:154
   c.fillStyle=row===1?'#26396d':row===5?'#2e293c':'#1d2040'
   c.beginPath();c.ellipse(125,waist+1,13,6,0,0,Math.PI*2);c.fill()
   const cut=pose%2
    ? (row===5&&pose===1?'M0 0 H256 V146 H143 V165 H119 L115 147 H0Z':
       pose===1?'M0 0 H256 V161 H152 L147 '+waist+' H140 V165 H117 L113 '+waist+' H0Z':
       'M0 0 H256 V157 H145 L134 '+waist+' H112 L110 '+(waist-4)+' H0Z')
    : row===1?'M0 0 H256 V144 H156 L145 125 H109 L105 120 L99 153 L90 158 H0Z':
      'M0 0 H256 V143 H148 L143 '+waist+' H102 L98 154 L90 162 H0Z'
   c.clip(new Path2D(cut))
  }else if(pose%2){
   c.clip(new Path2D('M0 0 H256 V160 H150 V'+(row===1?154:166)+' H109 V'+hip+' H0Z'))
  }else{
   c.clip(new Path2D('M0 0 H256 V144 H150 L147 '+(hip+3)+' H103 L98 168 H0Z'))
  }
  c.drawImage(sprites,pose*256,row*256,256,256,0,0,256,256)
  c.restore();c.restore()
 }
 lastGait={row,sheet}
 return sheet
}
