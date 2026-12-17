const $=s=>document.querySelector(s)
const room=$('#room'), dialog=$('dialog'), ctx=$('canvas').getContext('2d')
const data=[
['Rakesh','Rakesh Biswas','Manager – Growth & Operations','Leads both channels, turns ideas into assignments and keeps the Tamil and Telugu teams in sync.',270,130,150,200,'#293570'],
['Kanimozhi','Kanimozhi','Growth Associate','Plans Tamil videos, briefs the team and takes the mic for live events.',257,350,151,261,'#252038'],
['Dani','Dani P','Video Editor','Takes Tamil content from the first camera setup to the final edit, including event shoots.',1140,110,125,211,'#24233b'],
['Arif','Chittane ArifAhmed','Associate – Growth','Shapes the Telugu channel calendar and coordinates content ideas, shoots and publishing.',415,340,128,258,'#222134'],
['Dhanush','Shivarathri DhanushKumar','Video Editor','Cuts Telugu videos, refining the timing, visuals and sound before release.',1078,524,225,236,'#982844'],
['Gopikrishnan','Gopikrishnan C','Graphic Designer','Designs thumbnails and campaign visuals for both channels and experiments with AI creative tools.',105,657,180,259,'#ff720d']]
function show(html,mode){
 $('section').innerHTML=html
 dialog.classList.toggle('story-dialog',mode==='story')
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function directory(){
 show('<h2>Meet the team</h2><div class="grid">'+data.slice(0,6).map(([name],i)=>'<button onclick="profile('+i+')"><img src="'+i+'.webp" alt="">'+name+'</button>').join('')+'</div>')
}
const linkedIn={
 Rakesh:'rakesh-biswas-584622202',
 Kanimozhi:'kanimozhi-',
 Dani:'dani-p-7623a822a',
 Arif:'arifahm3d',
 Dhanush:'dhanush-shivarathri-2293bb384',
 Gopikrishnan:'gopikrishnan-c'
}
function profile(i){
 const [key,name,role,story]=data[i]
 show(`<article class="bio">
 <img class="portrait" alt="" src="${i}.webp">
 <div><h2>${name}</h2><b>${role} · YouTube</b><p>${story}</p></div>
 </article>
 <footer class="profile-actions">
 <button onclick="directory()">Team</button>
 <button class="next-person" aria-label="Next character" onclick="profile(${(i+1)%data.length});document.querySelector('.next-person').focus({preventScroll:true})">Next<span class="character-label">&nbsp;character</span>&nbsp;→</button>
 <a class="linkedin" href="https://www.linkedin.com/in/${linkedIn[key]}/" target="_blank" rel="noopener noreferrer" aria-label="Connect on LinkedIn with ${name} (opens in a new tab)">LinkedIn ↗</a>
 </footer>`)
}
function channels(){
 show('<h2>Our YouTube channels</h2>'+['vedantulearningcentretamil','Vedantulearningcentretelugu'].map((handle,i)=>'<a class="link channel" target="_blank" rel="noopener" href="https://www.youtube.com/@'+handle+'">'+(i?'Telugu':'Tamil')+' channel<small>@'+handle+'</small></a>').join(''))
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover'))dialog.close()}
$('#team').onclick=directory
const audio=new AudioContext()
const master=audio.createGain()
master.connect(audio.destination)
master.gain.value=.62
let enabled=true,bed
try{enabled=localStorage.getItem('room-muted')!=='yes'}catch{}
function sample(file){
 return fetch(file).then(response=>response.arrayBuffer()).then(bytes=>audio.decodeAudioData(bytes))
}
const clickSample=sample('shutter.wav')
const music=sample('dusk.mp3')
const rain=audio.createGain()
rain.gain.value=.028
rain.connect(master)
function startAmbience(){
 const drops=audio.createBuffer(2,8*audio.sampleRate,audio.sampleRate)
 for(let channel=0;channel<2;channel++){
 const values=drops.getChannelData(channel)
 for(let i=0;i<values.length;i++)values[i]=Math.random()*2-1
 }
 const loop=audio.createBufferSource()
 loop.buffer=drops
 loop.loop=true
 const filter=audio.createBiquadFilter()
 filter.frequency.value=3000
 loop.connect(filter).connect(rain)
 loop.start()
 music.then(buffer=>{
 const track=audio.createBufferSource()
 track.buffer=buffer
 track.loop=true
 const level=bed=audio.createGain()
 level.gain.value=0
 level.gain.linearRampToValueAtTime(scored && !intro.hidden ? .15 : .57,audio.currentTime+2)
 track.connect(level).connect(master)
 track.start()
 })
}
function refreshSound(){
 const button=$('#sound')
 button.setAttribute('aria-pressed',String(enabled))
 $('#sound span').textContent=!enabled?'Sound off':audio.state==='running'?'Sound on':'Play sound'
}
function resumeSound(){
 if(enabled&&!document.hidden&&audio.state!=='running')audio.resume().then(refreshSound)
}
function applySound(){
 // Silence the output immediately, even while a context transition is pending.
 const audible=enabled&&!document.hidden
 master.gain.value=audible ? .62 : 0
 if(audible)audio.resume().then(refreshSound)
 else audio.suspend().then(()=>{if(enabled&&!document.hidden)resumeSound()})
 refreshSound()
}
document.addEventListener('visibilitychange',applySound)
window.addEventListener('pageshow',applySound)
audio.onstatechange=refreshSound
for(const type of ['pointerdown','touchend','keydown','click']){
 document.addEventListener(type,event=>{
 if(!$('#sound').contains(event.target))resumeSound()
 },{capture:true,passive:true})
}
$('#sound').onclick=()=>{
 enabled=!enabled||audio.state!=='running'
 try{localStorage.setItem('room-muted',enabled?'no':'yes')}catch{}
 applySound()
}
startAmbience()
applySound()
function note(freq,duration,volume,delay=0){
 if(!enabled)return
 const osc=audio.createOscillator(), g=audio.createGain(), start=audio.currentTime+delay
 osc.frequency.value=freq
 g.gain.setValueAtTime(0,start)
 g.gain.linearRampToValueAtTime(volume,start+.025)
 g.gain.exponentialRampToValueAtTime(.0001,start+duration)
 osc.connect(g).connect(master)
 osc.start(start);osc.stop(start+duration)
}
function noise(duration,level,frequency,loop=false){
 if(!enabled)return
 const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*duration),audio.sampleRate)
 const samples=buffer.getChannelData(0)
 for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
 src.buffer=buffer;src.loop=loop;filter.frequency.value=frequency;gain.gain.value=level
 src.connect(filter).connect(gain).connect(master);src.start()
}
let sequence=0
const intro=$('#intro'), sky=new Image(), banks=$('#banks')
const titleArt=new Image(),unlit=new Image()
titleArt.src='12.webp'
unlit.src='unlit.webp'
sky.src='sky.webp'
// Isolate the original cream lettering and navy extrusion at native resolution.
function lettering(){
 const logo=$('#logo'),c=logo.getContext('2d')
 c.drawImage(titleArt,189,178,568,156,0,0,568,156)
 const layer=c.getImageData(0,0,568,156),p=layer.data
 for(let n=0;n<p.length;n+=4){
 const r=p[n],g=p[n+1],b=p[n+2]
 if(n<568*4*5||!(g>153&&r>180||r<48&&g<44&&b<113))p[n+3]=0
 }
 c.putImageData(layer,0,0)
}
// The contours follow the original skyline, each bank on its own depth plane.
const banksArt=[
 ['M0 0H941V113Q918 90 893 119Q864 119 851 146Q816 119 791 161Q764 149 750 197Q710 236 638 231Q661 230 684 212Q638 192 564 197Q515 195 487 168Q404 204 316 182Q300 212 240 205Q182 234 134 218Q101 228 70 209Q25 178 0 198Z',0,-245,0],
 ['M0 0H447Q418 23 398 23Q384 70 313 87Q285 61 262 79Q226 58 199 88Q140 50 114 102Q40 70 0 128Z',-223,-146,.15],
 ['M941 0H823Q791 7 776 58Q743 46 723 81Q682 67 667 119Q604 121 572 156L507 181Q602 166 656 201Q733 219 749 185Q756 149 785 159Q826 106 852 145L941 89Z',316,-203,.17],
 ['M0 191Q40 196 46 249Q108 218 134 280Q153 272 165 308Q191 311 201 347Q225 312 271 355Q291 347 323 379Q368 340 395 365Q424 359 444 406L525 554H0Z',-345,218,.06],
 ['M941 163Q908 173 904 231Q865 221 848 269Q811 250 797 312Q769 313 758 363Q709 326 691 375Q642 349 614 387Q563 355 528 382Q494 385 472 438L392 554H941Z',355,215,.1],
 ['M0 302Q28 298 47 340Q114 318 134 362Q173 322 205 365Q251 347 260 397Q301 355 337 404Q389 365 440 422Q471 413 489 456Q518 440 549 465L642 554H0Z',-180,270,.22],
 ['M941 290Q897 295 879 341Q825 335 807 396Q768 389 739 455Q684 418 644 455Q578 406 548 477Q504 451 461 483Q423 472 417 518L340 554H941Z',222,278,.28]
].map(([path,...motion])=>[new Path2D(path),...motion])
const skyBrush=banks.getContext('2d')
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
// Rasterize each cloud silhouette once. Replays only translate cached layers.
const clouds=[]
const aperture=new Path2D()
for(let n=0;n<360;n++){
 const a=n*Math.PI/180
 const r=1+.058*Math.sin(7*a)+.035*Math.cos(13*a)+.017*Math.cos(23*a)
 aperture.lineTo(810*r*Math.cos(a),490*r*Math.sin(a))
}
aperture.closePath()
function prepareClouds(){
 if(clouds.length)return
 const bounds=[[0,0,941,242],[0,0,450,133],[504,0,437,224],[0,187,528,367],[389,160,552,394],[0,292,645,262],[337,286,604,268]]
 banksArt.forEach(([path,x,y,delay],i)=>{
 const [l,t,w,h]=bounds[i],layer=document.createElement('canvas')
 layer.width=w;layer.height=h
 const brush=layer.getContext('2d')
 brush.translate(-l,-t);brush.clip(path)
 brush.drawImage(sky,4,4,933,546,0,0,941,554)
 clouds.push({layer,l,t,x,y,delay})
 })
}
function cloudFrame(age){
 const c=skyBrush
 c.clearRect(0,0,941,554)
 const opening=ease((age-1.42)/1.64)
 if(opening<1){
 c.drawImage(sky,4,4,933,546,0,0,941,554)
 if(opening>0){
 c.save()
 c.globalCompositeOperation='destination-out'
 c.translate(470,278);c.scale(opening,opening)
 c.fill(aperture);c.restore()
 }
 }
 for(const {layer,l,t,x,y,delay} of clouds){
 const f=ease((age-1.27-delay)/2.65)
 c.drawImage(layer,l+Math.round(x*f),t+Math.round(y*f))
 }
}
let voices=[],began=0,scored=false
function endScore(){
 for(const voice of voices)voice.stop()
 voices=[]
 if(bed)bed.gain.setTargetAtTime(.57,audio.currentTime,.35)
}
function score(){
 if(!enabled||audio.state!=='running'||scored||!began||intro.hidden)return
 scored=true
 const offset=(performance.now()-began)/1000
 if(bed)bed.gain.setTargetAtTime(.15,audio.currentTime,.1)
 // A rising bell arpeggio, then a suspended chord at the first opening.
 for(const [at,key,amp,len] of [[.08,62,.16,1.6],[.32,69,.12,1.4],[.56,74,.11,1.2],[.84,78,.09,1.3],[1.08,81,.09,1.1],[1.21,83,.08,1],[1.34,86,.07,1],[1.55,55,.21,2.8],[1.56,62,.12,2.6],[1.6,71,.1,2.4],[1.67,78,.09,2],[1.82,81,.08,2],[2.05,86,.07,1.9],[2.41,90,.045,1.8]]){
 if(at<offset-.08)continue
 for(const n of [1,2,3]){
 const v=audio.createOscillator(),g=audio.createGain(),start=audio.currentTime+Math.max(0,at-offset)
 v.frequency.value=440*2**((key-69)/12)*n
 g.gain.setValueAtTime(0,start)
 g.gain.linearRampToValueAtTime(amp/(n*n),start+.022)
 g.gain.exponentialRampToValueAtTime(.00001,start+len/Math.sqrt(n))
 v.connect(g).connect(master);v.start(start);v.stop(start+len);voices.push(v)
 }
 }
}
audio.addEventListener('statechange',score)
function closeIntro(){
 sequence++
 began=0
 endScore()
 intro.hidden=true
 intro.classList.remove('opening')
 skyBrush.clearRect(0,0,941,554)
}
async function reveal(){
 if(began)closeIntro()
 const id=++sequence
 intro.classList.remove('opening')
 intro.hidden=false
 await Promise.allSettled([sky,office,raised,titleArt,unlit,desk,sprites,empty].map(img=>img.decode()))
 if(id!==sequence)return
 if(!sky.naturalWidth||!titleArt.naturalWidth)return closeIntro()
 prepareClouds()
 lettering()
 cloudFrame(0)
 void intro.offsetHeight
 intro.classList.add('opening')
 began=performance.now();scored=false;score()
 function animate(now){
  if(id!==sequence)return
  const age=(now-began)/1000
  if(age>4.21)return closeIntro()
  if(age>=1.27)cloudFrame(age)
  requestAnimationFrame(animate)
 }
 requestAnimationFrame(animate)
}
$('#skip').onclick=closeIntro
$('#replay').onclick=reveal
function place(el,x,y){
 el.style.left=x/16.7+'%';el.style.top=y/9.42+'%'
}
function hot(name,x,y,w,h,action,tag=false){
 const el=document.createElement('button')
 el.className=tag?'tag':'target'
 el.setAttribute('aria-label',name)
 if(tag)el.textContent=name
 else{el.style.width=w/16.7+'%';el.style.height=h/9.42+'%'}
 place(el,x,y)
 el.onclick=()=>{if(action!==shutter)note(660,.14,.08);action()}
 room.append(el)
 return el
}
let steam=-10,flash=-10,art=0,raining=true,time=0
const lamps=[true,true]
hot('Floor lamp',65,248,122,350,()=>lamps[0]=!lamps[0])
hot('Desk lamp',223,132,70,92,()=>lamps[1]=!lamps[1]).style.zIndex=1
hot('Brew coffee',1490,231,164,206,()=>{steam=time;noise(1.3,.21,1050);note(920,.5,.12,1.4)})
hot('Our YouTube channels',700,56,270,184,channels)
hot('Camera',1265,130,80,190,shutter)
hot('Preview edit',1180,433,230,127,channels)
hot('Change design',231,692,65,55,()=>art=(art+1)%3).style.zIndex=1
hot('Toggle rain animation',440,0,248,130,()=>{
 raining=!raining
 rain.gain.setTargetAtTime(raining ? .028 : 0,audio.currentTime,.18)
})
const empty=new Image();empty.src='10.webp'

function rect(x,y,w,h,color){
 ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)
}
async function shutter(){
 flash=time
 if(!enabled)return
 const buffer=await clickSample
 if(!enabled)return
 const source=audio.createBufferSource()
 source.buffer=buffer
 source.connect(master)
 source.start()
}
// Feather the unlit artwork into the room. The original lit artwork supplies
// the actual reflections on the wood, brass base and fabric shade.
const lampLayers=[]
const lightLevels=[1,1]
function lighting(dt){
 if(!unlit.complete||!unlit.naturalWidth)return
 for(let i=0;i<2;i++){
 const [x,y,w,h]=i?[185,101,112,147]:[0,100,281,615]
 if(!lampLayers[i]){
 const layer=document.createElement('canvas')
 layer.width=w;layer.height=h
 const c=layer.getContext('2d')
 c.drawImage(unlit,x,y,w,h,0,0,w,h)
 if(!i){
 c.drawImage(unlit,0,597,132,55,0,560,160,55)
 }
 const shade=c.getImageData(0,0,w,h)
 for(let j=0;j<h;j++)for(let k=0;k<w;k++){
 const u=x+k,v=y+j
 // Keep the desk, chair and people out of the floor lamp's spill.
 const edge=v<318?193:193+Math.min(66,(v-318)*.85)
 const opacity=i?ease((u-185)/38)*ease((297-u)/13)*ease((v-101)/32)*ease((248-v)/23):
 ease((edge-u)/ (v<340?10:55))*ease((v-100)/149)*ease((715-v)/51)*ease((Math.min(edge,160+Math.max(0,660-v)*1.8)-u)/18)
 shade.data[4*(j*w+k)+3]=255*opacity
 }
 c.putImageData(shade,0,0)
 lampLayers[i]=layer
 }
 lightLevels[i]+=(Number(lamps[i])-lightLevels[i])*(reduced?1:1-Math.exp(-dt*10))
 const power=ease(lightLevels[i])
 ctx.save()
 if(power<.999){ctx.globalAlpha=1-power;ctx.drawImage(lampLayers[i],x,y)}
 ctx.globalAlpha=power
 ctx.globalCompositeOperation='screen'
 const [cx,cy,r]=i?[277,167,66]:[126,306,150]
 const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r)
 glow.addColorStop(0,'#ffad4238');glow.addColorStop(1,'#ff9c3200')
 rect(cx-r,cy-r,2*r,2*r,glow)
 ctx.restore()
 }
}
function effects(){
 if(raining){
 for(let i=0;i<125;i++){
 const x=155+i*373%1350,y=(i*57+time*130)%126
 if(x<700||x>960)rect(x,y,2,6,'#d2eeff77')
 }
 }
 rect(1197+time*28%180,517,2,42,'#fff9cfbb')
 const age=time-Math.max(steam,coffeeVisit)
 for(let i=0;i<45;i++){
 const p=age-i*.024
 if(p<0||p>1.7)continue
 const size=8+Math.floor(p*15)*2
 ctx.globalAlpha=.77*(1-p/1.7)
 rect(1548+Math.sin(i*45+p*4)*p*61-size/2,357-p*175,size,size,'#fff6db')
 }
 ctx.globalAlpha=1
 if(time-flash<.24)rect(0,0,1670,942,'rgba(255,250,220,'+(.8-(time-flash)*3.3)+')')
}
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
const office=new Image()
office.src='office.webp'
const sprites=new Image()
sprites.src='walk.webp'
// Masks follow furniture edges. The vacant artwork is only exposed during a trip.
const masks=[
 'M278 211 L293 192 L300 132 H366 V159 H421 V239 L418 334 H270Z',
 'M252 350 H350 L367 399 H412 V598 L342 620 H275Z',
 'M1120 101 H1342 V331 H1125Z',
 'M411 332 H515 L549 419 V555 L498 595 H452 L414 527Z',
 'M1010 802 V650 L1092 575 V520 H1180 L1181 589 L1270 604 L1299 750 L1287 784Z',
 'M85 941V746L115 655H222V681H309V941Z'
].map(d=>new Path2D(d))
const heads=[[334,162,28],[315,383,28],[1212,142,27],[468,373,31],[1142,557,33],[174,696,34]]
const eyes=[[349,165],[321,381],[1225,150],[450,381],[1164,568],[195,704]]
// Alternate seated poses share the original scene coordinates.
const raised=new Image()
raised.src='raised.webp'
const poses=[
 'M289 212 L291 190 L299 180 V128 H386 V170 H416 V233 L377 246 H344 L337 218Z',
 'M260 456 L261 416 L275 399 Q280 343 310 346 Q342 345 343 387 L349 375 Q364 356 375 373 L381 410 H403 V480 H273Z',
 'M1144 230 L1142 197 L1173 155 V104 H1238 V119 H1264 V165 L1270 192 L1242 218 L1198 224Z',
 'M414 482 V416 L431 400 Q423 335 462 334 Q508 330 501 391 L506 376 Q514 350 532 367 L553 436 V449 L535 458 V482Z',
 'M1082 630 L1098 600 L1080 569 Q1074 515 1115 512 L1145 511 Q1174 514 1181 543 L1198 537 V602 L1250 612 V667 L1177 700 H1153Z',
 'M104 774 L114 731 L117 683 Q128 652 170 659 Q206 657 215 683 H269 V791 L223 821 H198 L184 793 L161 781Z'
].map(d=>new Path2D(d))
// Follow the silhouettes directly, keeping the surrounding floor out of the poses.
const outlines=[
 null,
 'M261 456V403L273 402L279 385Q281 373 286 361Q293 346 313 348Q331 347 340 372L346 401H357L355 396L347 386Q345 379 354 385V372Q366 359 374 376L371 401H404V480H272Z',
 null,
 'M417 482V403H454L444 387L442 375Q428 355 453 339Q468 331 480 341Q509 348 493 375L490 389L486 402H517L510 393L505 385Q506 378 511 382L510 369Q523 354 533 373L534 396L538 402L551 443L535 460V482Z',
 'M1082 630L1104 587L1104 575Q1081 580 1083 558L1088 548Q1091 515 1120 513Q1151 512 1156 547Q1166 568 1147 573L1134 592L1146 597L1173 600L1173 581L1165 569Q1160 552 1173 561L1173 543Q1186 534 1197 548L1192 580V601L1250 612V667L1177 700H1153Z',
 'M104 774L114 731L124 724L130 720L119 701L120 688L126 676L139 668L150 662L166 660L181 665L194 677L198 692L192 709L188 723L176 739L197 756L204 731L210 727L209 721L199 705Q197 698 207 703L209 687L220 683L233 691L228 722L230 729L227 757H267V791L223 821H198L184 793L161 781Z'
].map(s=>s&&new Path2D(s))
function salute(i){
 ctx.save()
 // Clear the old profile before painting the new one.
 if(i===5){
 ctx.save()
 ctx.clip(new Path2D('M125 710Q127 651 173 654Q217 652 218 686L200 690L198 753L156 748Z'))
 ctx.drawImage(desk,0,642)
 ctx.restore()
 }
 if(i===4){
 ctx.save()
 ctx.clip(new Path2D('M1100 550Q1130 523 1150 525Q1177 523 1178 547L1175 557L1168 564L1168 599L1113 595Z'))
 ctx.drawImage(empty,0,0,1670,942)
 ctx.restore()
 }
 if(i===1||i===3){
 ctx.save()
 ctx.clip(new Path2D(i===1?'M305 359Q338 346 342 374L341 402H310Z':'M437 380L434 356Q444 338 465 341Q494 340 501 364L484 400H451Z'))
 ctx.drawImage(office,549,340,70,62,i===1?280:434,340,70,62)
 ctx.restore()
 }
 ctx.clip(outlines[i]||poses[i])
 ctx.drawImage(raised,0,0)
 ctx.restore()
}
const desk=new Image()
desk.src='desk.webp'
const display=new Path2D('M206 694L293 694L291 744H205Z')
function designScreen(t){
 ctx.save()
 ctx.clip(display)
 const theme=[['#211938','#5d57bf','#ff9956'],['#162542','#237d91','#79e4ce'],['#421944','#c44877','#ffca65']][art]
 const [ink,mid,accent]=theme
 rect(204,692,92,55,ink)
 rect(205,693,90,5,'#141527')
 for(let k=0;k<3;k++)rect(209+k*4,695,2,2,['#f88561','#ffdb79','#7acfad'][k])
 for(let k=0;k<5;k++)rect(209,702+k*7,4,4,k===art?accent:'#777099')
 rect(218,701,54,34,mid)
 const step=Math.floor(t*10)%64
 const x=233+Math.round(6*Math.sin(step*Math.PI/32))
 for(let j=-8;j<=8;j++){
 const r=Math.round(Math.sqrt(64-j*j))
 rect(x-r,713+j,2*r+1,1,accent)
 }
 for(let j=0;j<54;j++){
 const y=722+Math.round(4*Math.cos(j*.16+step*.098))
 rect(218+j,y,1,735-y,ink)
 }
 for(let j=0;j<3;j++)rect(278,702+10*j,9,7,[mid,accent,'#fff1ca'][j])
 rect(218,738,54,2,'#766c95')
 rect(218,738,step*54/64,2,accent)
 const cx=x+9,cy=709+Math.round(4*Math.cos(step*.098))
 for(let j=0;j<6;j++)rect(cx,cy+j,1+Math.floor(j*.7),1,'#fff9e7')
 ctx.restore()
}
// The base painting has an open palm above the sofa. Reveal the clean
// upholstery and rest the forearm against the notebook between greetings.
const sofaArm=new Path2D('M355 447L368 408H404V448L370 476H357L351 469Z')
function restHand(){
 if(!empty.naturalWidth)return
 ctx.save()
 ctx.clip(sofaArm)
 ctx.drawImage(empty,347,404,60,77,355,408,60,77)
 ctx.restore()
 const fill=(color,path)=>{ctx.fillStyle=color;ctx.fill(new Path2D(path))}
 fill('#32131c','M343 453L355 445L364 459L361 473L350 481L343 480L347 466Z')
 fill('#ad4824','M345 454L354 448L361 459L359 472L349 478L346 477L349 463Z')
 fill('#f28b48','M346 454L354 449L359 459L358 468L352 473L349 473L350 463Z')
 fill('#ffc073','M347 454L354 450L356 453L350 458Z')
 ctx.save()
 // Keep the book's outside edge in front of the wrist.
 ctx.beginPath();ctx.moveTo(322,458);ctx.lineTo(352,462);ctx.lineTo(345,486);ctx.lineTo(317,482);ctx.clip()
 ctx.drawImage(office,315,456,42,32,315,456,42,32)
 ctx.restore()
}
function seatMotion(i,t){
 const [x,y,r]=heads[i]
 const [ex,ey]=eyes[i]
 const talking=(i===1&&t%7<3)||(i===3&&t%7>3.6)
 const dy=Math.round(Math.sin(t*2.6+i)+(talking?2*Math.sin(t*7):0))
 ctx.save()
 ctx.beginPath();ctx.ellipse(x,y,r+3,r+7,0,0,7);ctx.clip()
 ctx.drawImage(office,x-45,y-45,90,90,x-45,y-45+dy,90,90)
 ctx.restore()
 if((t+i*1.32)%4.2<.15){
 rect(ex-2,ey+dy-2,6,4,'#c2784b')
 rect(ex-2,ey+dy,6,1,'#3c2020')
 if(i===1||i===3)rect(ex+11,ey+dy,6,2,'#45202a')
 }
 if(talking&&Math.sin(t*14)>.1){
 const [mx,my]=i===1?[327,395]:[460,392]
 rect(mx-4,my+dy,8,4,'#561e21')
 rect(mx-3,my+dy,6,1,'#fff0d4')
 }
 if(i===1||i===3)return
 const [hx,hy]=[[384,217],[383,426],[1251,180],[464,452],[1219,639],[243,769]][i]
 const lift=talking?Math.round(4*Math.sin(t*6)):Math.round(1.5*Math.sin(t*(i===2?4:12)+i))
 ctx.save()
 ctx.beginPath();ctx.arc(hx,hy,16,0,7);ctx.clip()
 ctx.drawImage(office,hx-20,hy-20,40,40,hx-20,hy-20+lift,40,40)
 ctx.restore()
}
function positionActor(i,x,y,w,h,visible=true){
 const actor=actors[i],{button,tag}=actor
 if(actor.x===x&&actor.y===y&&actor.h===h&&actor.visible===visible)return
 actor.x=x;actor.y=y;actor.h=h;actor.visible=visible
 if(button.hidden===visible)button.hidden=tag.hidden=!visible
 if(!visible)return
 place(button,x-w/2,y);place(tag,x,y-9)
 if(actor.height!==h||actor.width!==w){
 button.style.width=w/16.7+'%'
 button.style.height=h/9.42+'%'
 actor.height=h;actor.width=w
 }
}
let floor
function floorPatch(){
 if(!floor){
 floor=document.createElement('canvas')
 floor.width=264;floor.height=172
 const paint=floor.getContext('2d')
 paint.drawImage(office,692,692,264,172,0,0,264,172)
 paint.globalCompositeOperation='destination-in'
 paint.translate(132,87);paint.scale(119,72)
 const mask=paint.createRadialGradient(0,0,.86,0,0,1)
 mask.addColorStop(0,'black');mask.addColorStop(1,'transparent')
 paint.fillStyle=mask;paint.fillRect(-1,-1,2,2)
 }
 ctx.drawImage(floor,1288,717)
 // Rebuild the curved base of the teal seat over the floorboards.
 ctx.save()
 ctx.clip(new Path2D('M1308 699 H1488 Q1480 761 1400 763 Q1316 763 1308 699Z'))
 ctx.drawImage(office,1308,699,180,42,1308,699,180,64)
 ctx.restore()
}
function visitEffect(task,age){
 if(task==='camera'){
  // The camera's tally light and a brief glint at the lens.
  rect(1289,152,9,7,Math.floor(age*3)%2?'#ff4632':'#ff9980')
  const pulse=Math.max(0,1-Math.abs(age-1.65)*5)
  if(pulse){
   ctx.save();ctx.globalAlpha=pulse
   rect(1306,157,42,4,'#fffbdc');rect(1325,138,4,42,'#fffbdc')
   rect(1321,153,12,12,'white');ctx.restore()
  }
 }
 if(task==='board'){
  const intensity=Math.min(1,age*3)
  ctx.save();ctx.globalAlpha=intensity
  const halo=ctx.createRadialGradient(855,188,5,855,188,39)
  halo.addColorStop(0,'#ffe54ec9');halo.addColorStop(1,'#ffcf3000')
  rect(814,147,82,82,halo)
  rect(851,182,9,12,'#fff997')
  for(const [x,y] of [[832,173],[853,162],[875,173],[880,189],[828,189]]){
   rect(x,y,4,5,'#fff5ae')
  }
  ctx.restore()
 }
}
let coffeeVisit=-10,paintTime=-1,away=-1
function renderTeam(dt,force){
 if(!office.complete||!office.naturalWidth)return
 const t=reduced?0:time
 const trip=trips.find(item=>t%cycle<item.end)||trips.at(-1)
 const phase=t%cycle-trip.start,current=trip.i
 const elapsed=Math.min(phase-3,trip.span-phase-1)
 const moving=elapsed>=0&&sprites.naturalWidth&&empty.naturalWidth
 const visiting=moving&&elapsed>=trip.duration
 const age=phase-3-trip.duration
 const nextAway=moving?current:-1
 if(force||away!==nextAway||t-paintTime>=.032||t<paintTime||reduced){
 paintTime=t;away=nextAway
 ctx.clearRect(0,0,1670,942)
 lighting(dt)
 floorPatch()
 let waving=false
 for(let i=0;i<6;i++){
 if(i===current&&moving){actors[i].cancelWave();continue}
 const [x,y,r]=heads[i]
 positionActor(i,x,y-r-5,data[i][6],data[i][7])
 if(!dialog.open&&raised.naturalWidth&&desk.naturalWidth&&actors[i].hovered&&actors[i].button.matches(':hover')&&performance.now()<actors[i].until){if(i===5)waving=true;else salute(i)}
 else {if(i===1)restHand();if(!reduced)seatMotion(i,t)}
 }
 if(moving&&current===5&&desk.naturalWidth){
 ctx.save()
 ctx.clip(masks[5])
 ctx.drawImage(desk,0,642)
 ctx.restore()
 }
 designScreen(t)
 if(waving)salute(5)
 if(moving&&current!==5){
 ctx.save();ctx.clip(masks[current]);ctx.drawImage(empty,0,0,1670,942);ctx.restore()
 }
 if(visiting&&trip.task==='coffee')coffeeVisit=t-age
 if(visiting)visitEffect(trip.task,age)
 effects()
 if(moving)drawWalker(current,elapsed,trip.duration,age<=trip.hold)
 }
}
function drawWalker(i,elapsed,duration,outbound){
 const {length,segments}=routes[i]
 const ramp=.45,u=Math.min(duration,elapsed)
 const travel=u<ramp?u*u/(2*ramp):u>duration-ramp?duration-ramp-(duration-u)**2/(2*ramp):u-ramp/2
 const distance=Math.min(1,travel/(duration-ramp))*length
 const segment=segments.find(s=>distance<=s.end)||segments.at(-1)
 const {a,b,dx,dy,start,end,first,count}=segment
 const sign=outbound?1:-1,direction=i===3&&elapsed>=duration?-1:sign*Math.sign(dx)
 const tick=Math.round((distance-start)/(end-start)*count)
 const px=Math.round(a+dx*tick/count),py=Math.round(b+dy*tick/count)
 const scale=(219+Math.min(py,920)*.07)/256
 const top=py-246*scale
 if(top>=942){positionActor(i,0,0,0,0,false);return}
 const k=elapsed>=duration||distance<1?16:(4+sign*(first+tick)%16+16)%16
 ctx.save()
 ctx.translate(px,py)
 ctx.scale(direction*scale,scale)
 ctx.imageSmoothingEnabled=false
 ctx.fillStyle='#200e213d'
 ctx.beginPath();ctx.ellipse(0,0,49,8,0,0,Math.PI*2);ctx.fill()
 const support=k===16?0:(4-k%8)*strideUnit
 ctx.fillStyle='#1e0f23aa'
 ctx.beginPath();ctx.ellipse(support+8,0,21,4,0,0,Math.PI*2);ctx.fill()
 ctx.drawImage(gait(i),256*k,0,256,288,-124,-246,256,288)
 ctx.restore()
 positionActor(i,px,top,132*scale,246*scale,py<=950)
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let last=0,painted=false
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(.08,(now-last)/1000)
 last=now
 if(document.hidden||dialog.open)return
 if(!intro.hidden&&painted)return
 if(intro.hidden)time+=dt
 painted=office.complete&&office.naturalWidth&&unlit.complete&&unlit.naturalWidth
 const animateLight=lightLevels.some((level,i)=>Math.abs(level-Number(lamps[i]))>.001)
 renderTeam(dt,animateLight||time-flash<.28)
}
const view=$('#view'),stage=$('#stage'),pan=$('#pan'),main=$('main')
const prev=$('#prev'),next=$('#next')
function progress(){
 if(pan.hidden)return
 const limit=view.scrollWidth-view.clientWidth
 prev.disabled=view.scrollLeft<2
 next.disabled=limit-view.scrollLeft<2
 pan.style.setProperty('--visible',100*view.clientWidth/view.scrollWidth+'%')
 pan.style.setProperty('--offset',100*view.scrollLeft/view.scrollWidth+'%')
}
function slide(sign){
 view.scrollBy({left:sign*view.clientWidth*.82,behavior:reduced?'instant':'smooth'})
}
prev.onclick=()=>slide(-1)
next.onclick=()=>slide(1)
view.addEventListener('scroll',progress,{passive:true})
let lastWidth=0,lastHeight=0,position=0
function layout(){
 const w=main.clientWidth,h=main.clientHeight
 if(!w||!h||w===lastWidth&&h===lastHeight)return
 if(!pan.hidden&&view.scrollWidth>view.clientWidth)
 position=view.scrollLeft/(view.scrollWidth-view.clientWidth)
 lastWidth=w;lastHeight=h
 const ratio=1670/942
 const explore=w<Math.min(1050,h*1.28)&&h>400
 pan.hidden=!explore
 const width=Math.floor(explore?Math.min(w*2.75,(h-50)*ratio):Math.min(w,h*ratio))
 for(const actor of actors)actor.x=null
 room.style.width=width+'px'
 stage.style.width=Math.min(w,width)+'px'
 view.scrollLeft=explore?position*(view.scrollWidth-view.clientWidth):0
 progress()
}
new ResizeObserver(layout).observe(main)
layout()
if(!reduced)reveal()
else closeIntro()
requestAnimationFrame(frame)
