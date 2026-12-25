(()=>{
 const root=document.documentElement,toggle=document.querySelector('#theme')
 if(document.querySelector('main').hidden)document.querySelector('#site').prepend(toggle)
 function label(){
   toggle.title=root.dataset.mode==='light'?'Switch to dark mode':'Switch to light mode'
   toggle.setAttribute('aria-label',toggle.title)
 }
 label()
 toggle.onclick=()=>{
   root.dataset.mode=root.dataset.mode==='light'?'dark':'light'
   try{localStorage.setItem('sj-mode',root.dataset.mode)}catch{}
   label()
   window.dispatchEvent(new Event('resize'))
 }
 const grid=document.querySelector('.skill-grid')
 if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(([entry])=>{
     if(entry.isIntersecting){grid.classList.add('reveal');observer.disconnect()}
   })
   observer.observe(grid)
 }
 document.querySelectorAll('.skill a').forEach((link,i)=>{
   const domain=link.closest('.skill').querySelector('h3').textContent
   if(link.hash==='#work')link.addEventListener('click',()=>filter(domain==='Embedded systems'?'Embedded':domain))
 })
 const form=document.querySelector('#enquiry'),notice=document.querySelector('#notice')
 const recipient='sreeram.ece.vit@gmail.com'
 function message(){
   const data=new FormData(form)
   const subject='Project enquiry - '+data.get('service')
   const body=['Hello Sreeram,','',data.get('brief').trim(),'',data.get('client').trim(),data.get('reply').trim()].join('\r\n')
   return {subject,body}
 }
 form.onsubmit=e=>{
   e.preventDefault()
   const {subject,body}=message()
   notice.textContent='Send from your email app. If it didn’t open, copy your enquiry and email it to '+recipient+'.'
   location.href='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
 }
 document.querySelector('#copy').onclick=async()=>{
   if(!form.reportValidity())return
   const {subject,body}=message()
   const text=subject+'\n\n'+body
   try{await navigator.clipboard.writeText(text);notice.textContent='Copied. Paste into an email to '+recipient+'.'}
   catch{
     const field=document.createElement('textarea')
     field.readOnly=true;field.value=text
     notice.textContent='Select and copy this enquiry manually.'
     notice.append(field);field.select()
   }
 }
})()

;(()=>{
  const motion=matchMedia('(prefers-reduced-motion: no-preference)')
  if(!motion.matches || !window.IntersectionObserver || !Element.prototype.animate)return
  const observer=new IntersectionObserver(entries=>{
    let order=0
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue
      observer.unobserve(target)
      if(!motion.matches)continue
      const delay=Math.min(order++,3)*65
      target.animate([
        {opacity:0,translate:'0 18px'},
        {opacity:1,translate:'0 0'}
      ],{delay,duration:550,easing:'cubic-bezier(.2,.75,.3,1)',fill:'backwards'})
    }
  },{rootMargin:'0px 0px -4% 0px'})
  document.querySelectorAll('main section:not(#intro) h2,#about .split>div:first-child,#experience>h3,#experience article>h3,#demos .grid>*,#education article,.contact-layout>*').forEach(el=>observer.observe(el))
})()

;(()=>{
  const list=document.querySelector('.orbit')
  if(!list || document.querySelector('main').hidden)return
  const items=[...list.children]
  let frame=0
  function update(){
    frame=0
    const points=items.map(item=>item.getBoundingClientRect().top+10)
    const line=innerHeight*.56
    const length=points.at(-1)-points[0]
    const progress=Math.max(0,Math.min(length,line-points[0]))
    list.style.setProperty('--length',length+'px')
    list.style.setProperty('--progress',progress+'px')
    list.classList.toggle('tracking',progress>0 && progress<length)
    items.forEach((item,i)=>{
      item.classList.toggle('reached',points[i]<=line)
      item.classList.toggle('current',points[i]<=line && (points[i+1]??Infinity)>line)
    })
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  addEventListener('scroll',schedule,{passive:true})
  addEventListener('resize',schedule)
  addEventListener('pageshow',schedule)
  if(window.ResizeObserver){
    const observer=new ResizeObserver(schedule)
    ;[document.body,list,...items].forEach(el=>observer.observe(el))
  }
  update()
})()

;(()=>{
 const form=document.querySelector('#enquiry')
 const {service,brief}=form.elements
 const prompts={
   'Website development':'What pages and features do you need? When would you like to launch?',
   'AI model training':'What should the model predict? What data do you have?',
   'LLM fine-tuning':'What task should the model handle? Do you have example responses?',
   'Embedded systems':'Which board or sensors are you using? What should the device do?',
   'LabVIEW development':'What signals do you need to monitor, display or log?'
 }
 function updatePrompt(){
   brief.placeholder=prompts[service.value]||'What do you need, and when?'
 }
 updatePrompt()
 service.addEventListener('change',()=>{
   updatePrompt()
   if(motionOK.matches)brief.animate([{boxShadow:'0 0 0 3px #82dfff55'},{boxShadow:'0 0 0 6px transparent'}],{duration:600})
 })
 document.querySelectorAll('.skill').forEach(card=>{
   card.addEventListener('pointermove',event=>{
     if(!motionOK.matches || event.pointerType!=='mouse')return
     const rect=card.getBoundingClientRect()
     card.style.setProperty('--spot',(event.clientX-rect.left)+'px '+(event.clientY-rect.top)+'px')
   })
   card.querySelectorAll('.chips span').forEach((chip,i)=>chip.style.setProperty('--wait',i*35+'ms'))
 })
})()
