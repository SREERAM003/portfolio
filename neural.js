(()=>{
const canvas=document.querySelector('.brain'), hero=document.querySelector('#intro')
if(document.querySelector('main').hidden)return
const ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion:reduce)')
const W=780,H=690,T=Math.PI*2
let seed=23
const random=()=>((seed=seed*16807%2147483647)/2147483647)
const outline='M 135 371 C 82 355 90 293 113 267 C 110 234 135 212 157 202 C 160 170 202 151 234 148 C 255 118 298 117 321 119 C 351 96 397 99 424 114 C 462 103 503 115 520 139 C 553 134 594 158 601 185 C 638 187 658 222 656 248 C 690 273 687 305 681 324 C 710 359 681 407 650 411 C 659 454 609 490 563 486 C 546 511 507 509 485 488 C 486 519 527 544 528 576 L 484 590 Q 472 545 436 524 Q 397 508 383 461 C 338 492 268 475 263 421 Q 252 388 277 365 C 234 365 212 404 168 391 Q 143 390 135 371 Z'
const shape=new Path2D(outline)
const folds=[outline,'M 275 367 C 290 300 365 359 411 280 S 502 274 491 191','M 650 410 Q 583 379 537 403 T 382 461','M 427 115 C 382 157 455 178 403 214 S 388 281 356 299','M 143 296 Q 174 243 243 278 T 338 231 Q 298 156 240 211','M 607 216 Q 544 221 572 261 T 519 336 Q 466 318 442 375','M 303 421 Q 332 375 383 391 T 493 348','M 640 295 Q 598 292 589 343 T 535 377']
const points=[],edges=[],dots=[]
function add(x,y,z,edge=false){
 const tone=Math.max(0,Math.min(9,Math.floor((x-80)/65+Math.sin(y*.019)*1.1+random()*2-1)))
 points.push({x,y,z,tone,r:random()**5*2+(edge?.74:.53),phase:random()*T,links:[]})
}
for(let i=0;i<1120;){
 let x=85+random()*620,y=98+random()*500
 if(!ctx.isPointInPath(shape,x,y))continue
 add(x,y,(random()-.5)*265);i++
}
for(const [i,d] of folds.entries()){
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 path.setAttribute('d',d)
 const length=path.getTotalLength()
 for(let l=0;l<length;l+=4+random()*5){
 const p=path.getPointAtLength(l)
 add(p.x+random()*6-3,p.y+random()*6-3,(i?78:0)+random()*32,true)
 }
}
for(let i=0;i<points.length;i++){
 const a=points[i],near=[]
 for(let j=0;j<points.length;j++){
 if(i===j)continue
 const b=points[j],dist=(a.x-b.x)**2+(a.y-b.y)**2+((a.z-b.z)*.22)**2
 if(dist<2300)near.push([dist,j])
 }
 for(const [,j] of near.sort((a,b)=>a[0]-b[0]).slice(0,6)){
 const b=points[j]
 if(!a.links.includes(b)){edges.push([a,b]);a.links.push(b);b.links.push(a)}
 }
}
for(let i=0;i<310;i++)dots.push([random()*W,random()*H,random()*1.4,random()*T])
const colors=['#46fbff','#33eaff','#4ed6ff','#46bcff','#569aff','#7380ff','#996aff','#b365ff','#d080ff','#ea99ff']
const sprites=colors.map(color=>{
 const s=document.createElement('canvas');s.width=s.height=64
 const g=s.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32)
 grad.addColorStop(0,'#ffffff');grad.addColorStop(.09,color);grad.addColorStop(.25,color+'75');grad.addColorStop(1,color+'00')
 g.fillStyle=grad;g.fillRect(0,0,64,64);return s
})
const pulses=Array.from({length:75},()=>{
 const a=points[Math.floor(random()*points.length)]
 return {a,b:a.links[0],progress:random(),speed:1.2+random()*2}
})
let x=0,y=0,tx=0,ty=0,time=0,prev=0,frame=0,visible=true
const focus={u:0,v:0,on:false,strength:0}
const waves=[]
function local(e){
 const box=canvas.getBoundingClientRect()
 return {u:(e.clientX-box.left)*W/box.width,v:(e.clientY-box.top)*H/box.height}
}
function fire(position){
 if(motion.matches){
   canvas.classList.toggle('illuminated')
   return
 }
 waves.push({...position,start:time})
 if(waves.length>3)waves.shift()
}
canvas.addEventListener('pointermove',e=>{
 if(e.pointerType!=='touch'&&!motion.matches)Object.assign(focus,local(e),{on:true})
})
function leave(){focus.on=false}
canvas.addEventListener('pointerleave',leave)
canvas.addEventListener('pointercancel',leave)
window.addEventListener('blur',leave)
window.addEventListener('scroll',leave,{passive:true})
canvas.addEventListener('click',e=>fire(e.detail?local(e):{u:390,v:320}))
canvas.addEventListener('keydown',e=>{
 if(e.key==='Enter'||e.key===' '){
   e.preventDefault()
   if(!e.repeat)fire({u:390,v:320})
 }
})

const name=hero.querySelector('.name')
const letters=Array.from(name.children)
let lastLetter=null
const jumps=new Map()
function jump(e){
 if(motion.matches)return
 const hit=letters.find(el=>{
   const box=el.getBoundingClientRect()
   return e.clientX>=box.left && e.clientX<box.right
 })
 if(!hit||hit===lastLetter&&e.type!=='pointerdown')return
 lastLetter=hit
 jumps.get(hit)?.cancel()
 const animation=hit.animate([
  {translate:'0 0',filter:'none'},
  {translate:'0 -.19em',filter:'brightness(1.36) drop-shadow(0 0 .06em currentColor)',offset:.32},
  {translate:'0 0',offset:.64},
  {translate:'0 -.045em',offset:.81},
  {translate:'0 0',filter:'none'}
 ],{duration:470,easing:'ease-out'})
 jumps.set(hit,animation)
}
name.addEventListener('pointermove',jump)
name.addEventListener('pointerdown',jump)
name.addEventListener('pointerleave',()=>{lastLetter=null})
function render(dt){
 focus.strength+=((focus.on?1:0)-focus.strength)*.32
 while(waves.length&&time-waves[0].start>1.65)waves.shift()
 time+=dt
 x+=(tx-x)*.09;y+=(ty-y)*.09
 const yaw=Math.sin(time*.68)*.088+x*.19,pitch=Math.cos(time*.56)*.05+y*.13
 ctx.clearRect(0,0,W,H)
 ctx.globalCompositeOperation=document.documentElement.dataset.mode==='light'?'source-over':'lighter'
 for(const [u,v,r,q] of dots){
 ctx.globalAlpha=.32+.25*Math.sin(time+q);ctx.fillStyle=colors[Math.floor(u/W*10)]
 ctx.beginPath();ctx.arc(u+10*Math.sin(q+time*.3),v+12*Math.cos(q+time*.4),r,0,T);ctx.fill()
 }
 for(const p of points){
 p.u=p.x+p.z*yaw+2.6*Math.sin(p.phase+time*.84)
 p.v=p.y+p.z*pitch+3*Math.cos(time+p.phase)+6*Math.sin(time*.74)
 p.heat=0
 if(focus.strength>.01){
   const dx=focus.u-p.u,dy=focus.v-p.v
   const weight=focus.strength*Math.max(0,1-(dx*dx+dy*dy)/130**2)**2
   p.u+=dx*.42*weight
   p.v+=dy*.42*weight
   p.heat=weight
 }
 for(const wave of waves){
   const age=time-wave.start,dx=p.u-wave.u,dy=p.v-wave.v
   const distance=Math.sqrt(dx*dx+dy*dy)||1
   const force=Math.max(0,1-Math.abs(distance-age*510)/62)*(1-age/1.65)
   p.u+=dx/distance*force*15
   p.v+=dy/distance*force*15
   p.heat=Math.max(p.heat,force)
 }
 }
 const tint=ctx.createLinearGradient(100,0,680,0)
 colors.forEach((c,i)=>tint.addColorStop(i/9,c))
 ctx.strokeStyle=tint;ctx.globalAlpha=.32;ctx.lineWidth=.8
 ctx.beginPath()
 for(const [a,b] of edges){ctx.moveTo(a.u,a.v);ctx.lineTo(b.u,b.v)}
 ctx.stroke()
 for(const p of points){
 if(p.heat>.09){
   ctx.globalAlpha=p.heat*.35
   ctx.strokeStyle=colors[p.tone]
   ctx.lineWidth=1.45
   ctx.beginPath()
   for(const b of p.links){ctx.moveTo(p.u,p.v);ctx.lineTo(b.u,b.v)}
   ctx.stroke()
 }
 const r=p.r*(.93+.23*Math.sin(p.phase+time*2.4))+1.38*p.heat
 ctx.globalAlpha=.72;ctx.fillStyle=colors[p.tone]
 if(r>1.2)ctx.drawImage(sprites[p.tone],p.u-7*r,p.v-7*r,14*r,14*r)
 ctx.beginPath();ctx.arc(p.u,p.v,r,0,T);ctx.fill()
 }
 for(const s of pulses){
 if(!s.b)continue
 s.progress+=dt*s.speed
 if(s.progress>=1){
 s.progress-=1
 const last=s.a;s.a=s.b
 const choices=s.a.links.filter(p=>p!==last)
 s.b=choices[Math.floor(random()*choices.length)]||last
 }
 const {a,b,progress:t}=s,u=a.u+(b.u-a.u)*t,v=a.v+(b.v-a.v)*t
 ctx.globalAlpha=.86;ctx.strokeStyle=colors[a.tone];ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(a.u,a.v);ctx.lineTo(u,v);ctx.stroke()
 ctx.drawImage(sprites[a.tone],u-16,v-16,32,32)
 }
 ctx.globalAlpha=1
}
function loop(now){
 if(now-prev>=32){render(Math.min(.06,(now-prev)/1000));prev=now}
 frame=requestAnimationFrame(loop)
}
function update(){
 cancelAnimationFrame(frame)
 if(!visible||document.hidden)return
 const scale=Math.min(2,devicePixelRatio)*canvas.clientWidth/W
 canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);ctx.setTransform(scale,0,0,scale,0,0)
 render(0)
 if(!motion.matches)frame=requestAnimationFrame(loop)
}
hero.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||motion.matches)return
 const rect=canvas.getBoundingClientRect()
 tx=Math.max(-1,Math.min(1,(e.clientX-rect.left)/rect.width*2-1))
 ty=(e.clientY-rect.top)/rect.height*2-1
})
hero.addEventListener('pointerleave',()=>{tx=ty=0})
motion.addEventListener('change',()=>{
 leave();focus.strength=0;waves.length=0
 canvas.classList.remove('illuminated')
 jumps.forEach(a=>a.cancel())
 update()
})
document.addEventListener('visibilitychange',update)
new ResizeObserver(update).observe(canvas)
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting
 hero.classList.toggle('offscreen',!visible)
 update()
}).observe(hero)
update()
})()
