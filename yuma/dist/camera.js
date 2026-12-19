import {renderer,smooth} from './depth.js'
import {scene} from './scenes.js'
import {drawFrame} from './motion.js'

const presets=[[0,0],[40,20],[0,59]]
let view=0,yaw=0,pitch=0
export function views(){
 return '<div class="angles" role="group" aria-label="Bakış açısı">'+
 ['Ön','Çapraz','Üst','Şema'].map((name,i)=>`<button type="button" data-view="${i}" aria-pressed="${view===i}">${name}</button>`).join('')+'</div>'
}
export function camera(root,id,step,left,media,pause,redraw){
 const canvas=root.querySelector('canvas')
 const hint=root.querySelector('.gesture')
 const angles=[...root.querySelectorAll('[data-view]')]
 let drag,motion=0,paint,animating=false
 function labels(){
  angles.forEach((el,i)=>el.setAttribute('aria-pressed',String(view===i)))
  canvas.classList.toggle('orbit',view!==3)
  canvas.tabIndex=view===3?-1:0
  hint.textContent=view===3?'Şema · Hareket yönünü izle':view===-1?'Serbest açı · Sıfırlamak için Ön’e dokun':'3B · Döndürmek için sürükle'
 }
 function cancel(){
  cancelAnimationFrame(motion)
  animating=false
 }
 angles.forEach((el,index)=>el.onclick=()=>{
  cancel()
  const flat=view===3
  view=index;labels()
  if(index===3){redraw();return}
  const [y,p]=presets[index],fromYaw=yaw,fromPitch=pitch
  const start=performance.now()
  function move(now){
   const t=media.matches||flat?1:smooth(now-start,0,300)
   yaw=fromYaw+(y-fromYaw)*t;pitch=fromPitch+(p-fromPitch)*t
   animating=t<1
   redraw()
   if(animating)motion=requestAnimationFrame(move)
  }
  move(start)
 })
 function rotate(y,p){
  yaw=Math.max(-68,Math.min(68,y))
  pitch=Math.max(-50,Math.min(70,p))
  if(view!==-1){view=-1;labels()}
 }
 canvas.onpointerdown=e=>{
  if(view===3||drag||e.button!==0)return
  cancel();pause()
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,b:pitch}
 }
 canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const scale=190/canvas.clientWidth
  rotate(drag.a+(e.clientX-drag.x)*scale*(left?-1:1),drag.b+(e.clientY-drag.y)*scale)
  cancel()
  motion=requestAnimationFrame(redraw)
 }
 canvas.onlostpointercapture=e=>{
  if(e.pointerId!==drag?.id)return
  drag=null;cancel();redraw()
 }
 canvas.onkeydown=e=>{
  const key=e.key
  if(view===3||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(key))return
  e.preventDefault();cancel();pause()
  if(key==='Home'){angles[0].click();return}
  rotate(yaw+((key==='ArrowRight')-(key==='ArrowLeft'))*(left?-10:10),pitch+((key==='ArrowDown')-(key==='ArrowUp'))*10)
  redraw()
 }
 labels()
 return {
  dispose:cancel,
  render(position,moving,zoom){
   const width=view===3?960:(moving||drag||animating)?480:840
   if(canvas.width!==width){
    canvas.width=width;canvas.height=width*7/12;paint=null
   }
   if(view===3)return drawFrame(canvas,id,step,position,left,zoom)
   paint??=renderer(canvas)
   paint(scene(id,step,position),{yaw,pitch,left,zoom})
  }
 }
}
