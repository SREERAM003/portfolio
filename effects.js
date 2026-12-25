(()=>{
  const reduced=matchMedia('(prefers-reduced-motion:reduce)')
  const field=document.createElement('canvas')
  field.className='drift-field'
  field.setAttribute('aria-hidden','true')
  document.body.prepend(field)
  const ctx=field.getContext('2d')
  let width,height,particles=[],last=0,frame,clock=0
  function resize(){
    width=field.clientWidth
    height=field.clientHeight
    const ratio=Math.min(devicePixelRatio,1.6)
    field.width=Math.round(width*ratio)
    field.height=Math.round(height*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    const count=Math.min(230,Math.max(48,Math.round(width*height/8100)))
    particles=Array.from({length:count},()=>({
      x:Math.random(),y:Math.random(),r:.55+Math.random()**2*1.45,
      phase:Math.random()*Math.PI*2,speed:8+Math.random()*19
    }))
    draw()
  }
  function draw(){
    ctx.clearRect(0,0,width,height)
    ctx.fillStyle=document.documentElement.dataset.mode==='light'?'#5370ad':'#fff'
    for(const p of particles){
      const angle=clock*.48+p.phase
      const x=p.x*width+Math.sin(angle)*22+Math.cos(angle*.45)*15
      const y=height+12-((p.y*(height+24)+clock*p.speed)%(height+24))
      const bright=.4+.24*Math.sin(p.phase+clock*1.2)
      ctx.globalAlpha=bright*(x<width*.14||x>width*.86?1:.68)
      ctx.beginPath();ctx.arc(x,y,p.r,0,Math.PI*2);ctx.fill()
      if(p.r>1.45){
        ctx.globalAlpha*=.13
        ctx.beginPath();ctx.arc(x,y,p.r*2.5,0,Math.PI*2);ctx.fill()
      }
    }
  }
  function tick(now){
    if(now-last>=33){
      clock+=Math.min(.08,(now-last)/1000)
      last=now
      draw()
    }
    frame=requestAnimationFrame(tick)
  }
  function start(){
    cancelAnimationFrame(frame)
    if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick)
  }
  resize();start()
  addEventListener('resize',resize)
  reduced.addEventListener('change',start)
  document.addEventListener('visibilitychange',start)

  // The click point is a native cursor. Only the outline deforms.
  const fine=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) and (forced-colors:none)')
  const ring=document.createElement('span')
  ring.className='wobble-ring'
  ring.setAttribute('aria-hidden','true')
  document.body.append(ring)
  const root=document.documentElement
  let prior,animation
  function reset(){
    prior=null
    root.classList.remove('wobbling')
    ring.className='wobble-ring'
    animation?.cancel()
  }
  function track(e){
    if(!fine.matches||e.pointerType!=='mouse'||e.target.closest('input,textarea,select,[contenteditable]'))return reset()
    const parent=document.querySelector('dialog[open]')||document.body
    if(ring.parentNode!==parent)parent.append(ring)
    const x=e.clientX,y=e.clientY
    ring.style.translate=x+'px '+y+'px'
    ring.classList.toggle('hot',!!e.target.closest('a,button,summary,.brain,.name'))
    root.classList.add('wobbling')
    const dx=prior?x-prior.x:0,dy=prior?y-prior.y:0
    prior={x,y}
    if(Math.hypot(dx,dy)<2&&e.type!=='pointerdown')return
    const angle=Math.atan2(dy,dx)
    const stretch=Math.min(.34,.12+Math.hypot(dx,dy)/90)
    animation?.cancel()
    animation=ring.animate([1,-.6,.32,-.13,0].map(k=>({
      transform:'rotate('+angle+'rad) scale('+(1+k*stretch)+','+(1-k*stretch*.72)+')',
      easing:'ease-out'
    })),{duration:410})
  }
  document.addEventListener('pointermove',track,{passive:true})
  document.addEventListener('pointerdown',e=>{track(e);ring.classList.add('down')})
  document.addEventListener('pointerup',()=>ring.classList.remove('down'))
  root.addEventListener('pointerleave',reset)
  document.addEventListener('pointercancel',reset)
  document.addEventListener('keydown',reset)
  document.addEventListener('close',reset,true)
  document.addEventListener('scroll',reset,true)
  fine.addEventListener('change',reset)
  addEventListener('blur',reset)
})()

;(()=>{
  const enabled=matchMedia('(prefers-reduced-motion:no-preference) and (forced-colors:none)')
  const ripple=document.createElement('span')
  ripple.className='cursor-ripple'
  ripple.setAttribute('aria-hidden','true')
  let wave
  document.addEventListener('click',event=>{
    if(!enabled.matches || !event.detail || event.button!==0 || !ripple.animate)return
    if(event.target.closest('input,textarea,select,[contenteditable]'))return
    wave?.cancel()
    const parent=document.querySelector('dialog[open]')||document.body
    parent.append(ripple)
    ripple.style.left=event.clientX+'px'
    ripple.style.top=event.clientY+'px'
    wave=ripple.animate([
      {transform:'translate(-50%,-50%) scale(.42)',opacity:.35},
      {transform:'translate(-50%,-50%) scale(1)',opacity:0}
    ],{duration:440,easing:'ease-out'})
  },{passive:true})
})()
