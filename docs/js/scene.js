// Room layers, character poses and scene rendering
const office=new Image()
office.src='assets/room/office.webp'
const sprites=new Image()
sprites.src='assets/characters/walk.webp'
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
raised.src='assets/room/raised.webp'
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
desk.src='assets/room/desk.webp'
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
