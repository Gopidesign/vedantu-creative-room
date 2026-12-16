// Team profiles, LinkedIn links and YouTube channels
const portraits = ['assets/characters/rakesh.webp', 'assets/characters/kanimozhi.webp', 'assets/characters/dani.webp', 'assets/characters/arif.webp', 'assets/characters/dhanush.webp', 'assets/characters/gopikrishnan.webp']
const $=s=>document.querySelector(s)
const room=$('#room'), dialog=$('dialog'), ctx=$('canvas').getContext('2d')
// Keep this order aligned with portraits and the six rows in walk.webp.
// Label, full name, role, biography, x, y, width, height, accent.
const data=[
['Rakesh','Rakesh Biswas','Manager – Growth & Operations','Leads both channels, turns ideas into assignments and keeps the Tamil and Telugu teams in sync.',270,130,150,200,'#293570'],
['Kanimozhi','Kanimozhi','Growth Associate','Plans Tamil videos, briefs the team and takes the mic for live events.',257,350,151,261,'#252038'],
['Dani','Dani P','Video Editor','Takes Tamil content from the first camera setup to the final edit, including event shoots.',1140,110,125,211,'#24233b'],
['Arif','Chittane ArifAhmed','Associate – Growth','Shapes the Telugu channel calendar and coordinates content ideas, shoots and publishing.',415,340,128,258,'#222134'],
['Dhanush','Shivarathri DhanushKumar','Video Editor','Cuts Telugu videos, refining the timing, visuals and sound before release.',1078,524,225,236,'#982844'],
['Gopikrishnan','Gopikrishnan C','Graphic Designer','Designs thumbnails and campaign visuals for both channels and experiments with AI creative tools.',105,657,180,259,'#ff720d']]

function show(html){
 $('section').innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}

function directory(){
 show('<h2>Meet the team</h2><div class="grid">'+data.slice(0,6).map(([name],i)=>'<button onclick="profile('+i+')"><img src="'+portraits[i]+'" alt="">'+name+'</button>').join('')+'</div>')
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
 <img class="portrait" alt="" src="${portraits[i]}">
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
