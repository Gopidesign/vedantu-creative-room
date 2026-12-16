// Animation loop, responsive layout and startup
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
