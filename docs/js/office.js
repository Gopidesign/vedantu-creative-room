// Office interactions, lighting and effects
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
const empty=new Image();empty.src='assets/room/empty.webp'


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
