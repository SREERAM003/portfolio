let nodes=[3,5,6,4,2].map((n,i)=>Array.from({length:n},(_,j)=>[80+100*i,160+45*(j-(n-1)/2)]))
let net=''
nodes.slice(1).forEach((layer,i)=>layer.forEach(([x,y])=>nodes[i].forEach(([a,b])=>net+='<path d="M'+a+' '+b+'L'+x+' '+y+'" stroke="#58f3cd" opacity=".39"/>')))
nodes.flat().forEach(([x,y])=>net+='<circle cx="'+x+'" cy="'+y+'" r="14" fill="#58f3cd22"/><circle cx="'+x+'" cy="'+y+'" r="7" fill="#78ffe1"/>')
document.querySelector('#network').innerHTML=net
const samples={Billing:'charge charged payment card invoice refund price bill money paid subscription duplicate billing',Account:'login password reset account locked access email sign verification code username',Delivery:'order package tracking shipment shipped delivery delayed late address parcel arrive missing'}
function predict(s){
const words=s.toLowerCase().match(/[a-z]+/g)||[]
const scores=Object.entries(samples).map(([label,data])=>{
let train=data.split(' ');return [label,words.filter(w=>train.includes(w)).length/Math.sqrt(train.length)]
}).sort((a,b)=>b[1]-a[1])
return scores[0][1]>scores[1][1]?'Suggested team • '+scores[0][0]:'Needs human review. Try adding more detail.'
}
function showDemo(ai){
const demo=document.querySelector('#demo')
demo.innerHTML=ai?'<h2>Support ticket classifier</h2><p>This simple classifier compares your message with three sets of labeled keywords using cosine similarity. Try a billing, account or delivery issue.</p><form><input required aria-label="Ticket" value="My package is late"><button class="btn primary">Classify</button></form><output></output><details><summary>View training keywords</summary>'+Object.entries(samples).map(([label,data])=>'<p>'+label+' — '+data+'</p>').join('')+'</details>':'<h2>FlowPay</h2><p>Try adding an expense to a sample balance. Leaving the page resets your entries.</p><h3>Balance ₹48,250</h3><form style="margin-top:20px"><input required aria-label="Expense name" placeholder="Expense name" maxlength="40" pattern=".*\\S.*"><input required type="number" aria-label="Amount in rupees" placeholder="₹ Amount" min=".01" max="48250" step=".01"><button class="btn primary">Add expense</button></form><output aria-live="polite"></output>'
let balance=4825000,f=demo.querySelector('form'),o=demo.querySelector('output')
f.onsubmit=e=>{
e.preventDefault()
if(ai){o.textContent=predict(f[0].value);return}
let cost=Math.round(f[1].value*100)
balance-=cost
demo.querySelector('h3').textContent='Balance ₹'+(balance/100).toLocaleString('en-IN')
let item=document.createElement('div');item.textContent=f[0].value+' − ₹'+cost/100;o.prepend(item)
f.reset();f[1].max=balance/100;f[0].focus()
}

}
const projects=[
['Drone detection','Model Training','drone','YOLO · Python · OpenCV','I trained a YOLO model to find drones in camera images. The dataset uses one object class, so the model learns both whether a drone is present and where it sits in the frame.','The next step was running detection on embedded hardware. My Jetson Nano application used C++, TensorRT and OpenCV to process video frames.'],
['Fire detection','Model Training','p0','TensorFlow · OpenCV · Raspberry Pi','I worked on a fire detection system that looks for visible signs of fire in camera images. I used TensorFlow for model development and Python with OpenCV for image processing.','The Raspberry Pi brought the camera and image processing together on a compact device.'],
['Edge AI deployment','Model Training','p2','Jetson · RDK X5 · ONNX','At AstroX Aerospace, I worked on moving object detection models from a development environment to embedded Linux devices.','I converted YOLO models through ONNX and worked with hardware acceleration on the Horizon Robotics RDK X5. My video pipeline work included RTSP, GStreamer and MediaMTX.'],
['Weapon detection study','Model Training','p1','YOLO · Dataset design','I explored combining a single-class drone dataset with a multi-class weapon dataset for one detector. The goal was to avoid running two separate models on the same board.','The design challenge was keeping each label distinct when combining datasets. This is a dataset and model design study.'],
['Temperature monitor','LabVIEW','p3','LabVIEW · State machine','I designed a LabVIEW monitor that simulates sensor readings without physical acquisition hardware. It tracks the minimum, maximum and average temperature as readings arrive.','Shift registers carry the running statistics between iterations. Separate states handle acquisition, display updates, alarm checks, logging and shutdown.'],
['Smart parking','Embedded','p4','Arduino · Sensors','I used an Arduino to read parking space sensors and indicate which spaces were available.','The project connects a physical change at a parking bay to a simple occupied or available status.'],
['Wildlife monitoring','Embedded','p5','IoT · Sensors','I worked on a wildlife monitoring project that combines motion detection with environmental sensing.','Motion events indicate possible animal activity, while temperature and humidity readings provide context about the surroundings.'],
['Railway reservation','Software','p6','Core Java','I built a Java project around railway ticket reservations, with passenger information and booking records.','I organized the program around the reservation process so that booking details could be recorded and retrieved.'],
['HR database','Software','p7','MySQL · Relational data','I worked with an HR database to organize employee, department and job information in related tables.','I used SQL joins to bring those records together, for example to show employees alongside their departments.']]
const $=s=>document.querySelector(s)
const collection = $('#collection')
let pendingReveal
function emerge(){
  const buttons = new Map([...$('.filters').children].map(b=>[b.textContent,b]))
  const origins = new Map()
  const flights = [...collection.children].map(card=>{
    const source = buttons.get(card.dataset.domain)
    if(!origins.has(source)) origins.set(source,source.getBoundingClientRect())
    return {card,from:origins.get(source),to:card.getBoundingClientRect()}
  })
  flights.forEach(({card,from,to},i)=>{
    const x=Math.max(-12,Math.min(12,(from.left+from.width/2-to.left-to.width/2)*.04))
    card.animate([
      {transform:'translate('+x+'px,-10px)',opacity:0},
      {transform:'translate(0,0)',opacity:1}
    ],{duration:300,delay:i*32,easing:'ease-out',fill:'backwards'})
  })
}
function scheduleReveal(){
  pendingReveal?.disconnect()
  if(!collection.animate || matchMedia('(prefers-reduced-motion: reduce)').matches)return
  if(collection.getBoundingClientRect().top<innerHeight){
    emerge()
    return
  }
  pendingReveal=new IntersectionObserver(([entry],observer)=>{
    if(entry.isIntersecting && observer===pendingReveal){
      observer.disconnect()
      emerge()
    }
  })
  pendingReveal.observe(collection)
}
function filter(type){
for(let b of $('.filters').children)b.setAttribute('aria-pressed',String(type===b.textContent))
$('#collection').innerHTML=projects.map(([title,category,img,stack],i)=>type==='All'||category===type?'<button class="card" data-domain="' + category + '" onclick="openProject('+i+')"><div class="art"><img loading="lazy" src="'+img+'.webp" alt=""></div><div class="row">'+title+'</div><span class="small">'+stack+'</span><i aria-hidden="true">↗</i></button>':'').join('')
scheduleReveal()
}
for(let type of ['All','Model Training','Embedded','LabVIEW','Software']){
let b=document.createElement('button');b.textContent=type;b.onclick=()=>filter(type);$('.filters').append(b)
}
filter('All')
const projectDialog=$('#detail')
const motionOK=matchMedia('(prefers-reduced-motion:no-preference)')
let currentProject=0, suggestedBrief=""
function openProject(i,direction=0){
 currentProject=i
 const [title,category,img,stack,summary,body]=projects[i]
 const focusId=projectDialog.open && document.activeElement.id
 const panel=$('#details')
 panel.innerHTML=`
   <img src="${img}.webp" alt="Project illustration" draggable="false">
   <div class="info">
     <small>${category} · ${i+1} / ${projects.length} · Illustrative image</small>
     <h2 id="projectTitle" aria-live="polite">${title}</h2>
     ${stack.split(' · ').map(x=>'<span class="tag">'+x+'</span>').join('')}
     <p>${summary}</p><p>${body}</p>
     <div class="project-actions">
       <button id="discuss" class="btn primary">Discuss a similar project ↗</button>
       <button id="before" class="btn" aria-label="Previous project" title="Previous project">←</button>
       <button id="another" class="btn" aria-label="Next project" title="Next project">→</button>
     </div>
   </div>`
 $('#before').onclick=()=>stepProject(-1)
 $('#another').onclick=()=>stepProject(1)
 $('#discuss').onclick=()=>{
   projectDialog.close()
   const fields=$('#enquiry').elements
   fields.service.value=({'Model Training':'AI model training',Embedded:'Embedded systems',LabVIEW:'LabVIEW development'})[category]||'Other'
   fields.service.dispatchEvent(new Event('change'))
   if(!fields.brief.value || fields.brief.value===suggestedBrief){
     suggestedBrief='I’m interested in a project similar to “'+title+'”. '
     fields.brief.value=suggestedBrief
   }
   location.hash='contact'
   fields.client.focus({preventScroll:true})
 }
 if(!projectDialog.open)projectDialog.showModal()
 const focusTarget=['before','another','discuss'].includes(focusId)?document.getElementById(focusId):$('#detail .close')
 focusTarget.focus({preventScroll:true})
 projectDialog.scrollTop=0
 panel.getAnimations().forEach(a=>a.cancel())
 if(motionOK.matches)panel.animate([{opacity:.35,transform:direction?'translateX('+direction*28+'px)':'translateY(14px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
}
function stepProject(direction){
 openProject((currentProject+direction+projects.length)%projects.length,direction)
}
projectDialog.addEventListener('keydown',event=>{
 if(event.altKey||event.ctrlKey||event.metaKey)return
 if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   event.preventDefault()
   stepProject(event.key==='ArrowRight'?1:-1)
 }
})
let swipeStart
projectDialog.addEventListener('touchstart',e=>{swipeStart=e.touches.length===1?e.touches[0]:null},{passive:true})
projectDialog.addEventListener('touchend',e=>{
 if(!swipeStart)return
 const dx=e.changedTouches[0].clientX-swipeStart.clientX
 const dy=e.changedTouches[0].clientY-swipeStart.clientY
 swipeStart=null
 if(Math.abs(dx)>65 && Math.abs(dx)>2*Math.abs(dy))stepProject(dx<0?1:-1)
},{passive:true})
document.querySelectorAll('dialog').forEach(el=>el.addEventListener('click',e=>{if(e.target===el && (e.clientX<el.getBoundingClientRect().left||e.clientX>el.getBoundingClientRect().right||e.clientY<el.getBoundingClientRect().top||e.clientY>el.getBoundingClientRect().bottom))el.close()}))
const route=new URLSearchParams(location.search).get('demo')
if(['expenses','tickets'].includes(route)){
$('header').hidden=$('main').hidden=true
$('#site').hidden=false
document.body.className=route
showDemo(route==='tickets')
document.title=$('#demo h2').textContent+' | SREERAM J'
}
const toggle=$('.menu'),nav=$('nav')
function menu(open){
 nav.classList.toggle('show',open)
 toggle.setAttribute('aria-expanded',open)
 toggle.textContent=open?'×':'☰'
}
toggle.onclick=()=>menu(!nav.classList.contains('show'))
document.addEventListener('click',e=>{if(e.target!==toggle)menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const links=[...nav.children]
const header=$('header')
const sections=links.map(link=>$(link.hash))
let selected,hovered,focused,navFrame,destination,settleTimer
function underline(){
 const target=destination||focused||hovered||selected
 if(!target || !target.offsetWidth)return
 nav.style.setProperty('--x',target.offsetLeft+'px')
 nav.style.setProperty('--y',target.offsetTop+target.offsetHeight-3+'px')
 nav.style.setProperty('--w',target.offsetWidth+'px')
 nav.classList.add('tracking-link')
}
function highlight(){
 navFrame=0
 const limit=header.offsetHeight+50
 const active=links[sections.findLastIndex(section=>section.getBoundingClientRect().top<=limit)]||links[0]
 const range=document.documentElement.scrollHeight-innerHeight
 header.style.setProperty('--read',Math.min(1,Math.max(0,scrollY/Math.max(1,range))))
 if(active===selected)return
 selected=active
 for(const link of links){
   link.classList.toggle('active',link===active)
   if(link===active)link.setAttribute('aria-current','location')
   else link.removeAttribute('aria-current')
 }
 hovered=focused=null
 underline()
}
function settleNav(){
 destination=null
 underline()
}
function updateNav(){
 if(destination){
   clearTimeout(settleTimer)
   settleTimer=setTimeout(settleNav,140)
 }
 if(!navFrame)navFrame=requestAnimationFrame(highlight)
}
for(const link of links){
 link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=link;underline()}})
 link.addEventListener('focus',()=>{if(link.matches(':focus-visible')){focused=link;underline()}})
 link.addEventListener('blur',()=>{focused=null;underline()})
}
nav.addEventListener('pointerleave',()=>{hovered=null;underline()})
nav.addEventListener('click',event=>{
 const link=event.target.closest('a')
 if(!link || event.ctrlKey || event.metaKey || event.shiftKey)return
 hovered=focused=null
 destination=link
 underline()
 updateNav()
})
if(!header.hidden){
 addEventListener('scroll',updateNav,{passive:true})
 addEventListener('resize',()=>{updateNav();underline()})
 if(window.ResizeObserver){
   const resizeNav=new ResizeObserver(()=>{updateNav();underline()})
   resizeNav.observe(nav)
   resizeNav.observe(document.body)
 }
 highlight()
}
