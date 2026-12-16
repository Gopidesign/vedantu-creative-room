// Sound controls, music and cloud reveal
const audio=new AudioContext()
const master=audio.createGain()
master.connect(audio.destination)
master.gain.value=.62
let enabled=true,bed
try{enabled=localStorage.getItem('room-muted')!=='yes'}catch{}

function sample(file){
 return fetch(file).then(response=>response.arrayBuffer()).then(bytes=>audio.decodeAudioData(bytes))
}
const clickSample=sample('assets/audio/shutter.wav')
const music=sample('assets/audio/dusk.mp3')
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
titleArt.src='assets/intro/title.webp'
unlit.src='assets/room/unlit.webp'
sky.src='assets/intro/sky.webp'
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
