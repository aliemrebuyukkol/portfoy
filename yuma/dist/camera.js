import {drawHands} from './hands.js'
import {hasHands} from './grips.js'
import {renderer,smooth} from './depth.js'
import {scene} from './scenes.js'
import {drawFrame} from './motion.js'

const presets=[[0,0],[40,20],[0,59]]
let selected=4,yaw=0,pitch=0
const viewFor=id=>selected===4&&!hasHands(id)?0:selected
export function views(id){
 return '<div class="angles" role="group" aria-label="Bakış açısı">'+
 (hasHands(id)?[4,0,1,2,3]:[0,1,2,3]).map(i=>`<button type="button" data-view="${i}" aria-pressed="${viewFor(id)===i}">${['Ön','Çapraz','Üst','Şema','Eller'][i]}</button>`).join('')+'</div>'
}
export function camera(root,id,step,left,media,pause,redraw){
 let view=viewFor(id)
 if(view===0){yaw=0;pitch=0}
 const canvas=root.querySelector('canvas')
 const hint=root.querySelector('.gesture')
 const angles=[...root.querySelectorAll('[data-view]')]
 let drag,motion=0,paint,animating=false
 function labels(){
  angles.forEach(el=>el.setAttribute('aria-pressed',String(view===Number(el.dataset.view))))
  canvas.classList.toggle('orbit',view<3)
  canvas.tabIndex=view>=3?-1:0
  hint.textContent=view===4?(id===0||id===5?'El çizimi · Kesişimi izle':[6,7].includes(id)?'El çizimi · Tığ tutuşu':'El çizimi · İngiliz yöntemi'):view===3?'Şema · Hareket yönünü izle':view===-1?'Serbest açı · Sıfırlamak için Ön’e dokun':'3B · Döndürmek için sürükle'
 }
 function cancel(){
  cancelAnimationFrame(motion)
  animating=false
 }
 angles.forEach(el=>el.onclick=()=>{
  const index=Number(el.dataset.view)
  cancel()
  const flat=view>=3
  selected=view=index;labels()
  if(index>=3){redraw();return}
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
  if(view!==-1){selected=view=-1;labels()}
 }
 canvas.onpointerdown=e=>{
  if(view>=3||drag||e.button!==0)return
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
  if(view>=3||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(key))return
  e.preventDefault();cancel();pause()
  if(key==='Home'){angles.find(el=>el.dataset.view==='0').click();return}
  rotate(yaw+((key==='ArrowRight')-(key==='ArrowLeft'))*(left?-10:10),pitch+((key==='ArrowDown')-(key==='ArrowUp'))*10)
  redraw()
 }
 labels()
 return {
  cancel,
  hands:()=>view===4,
  render(position,moving,zoom,exercise=false){
   const width=view>=3||exercise?960:(moving||drag||animating)?480:840
   if(canvas.width!==width){
    canvas.width=width;canvas.height=width*7/12;paint=null
   }
   if(view===4||exercise)return drawHands(canvas,id,step,position,left,zoom)
   if(view===3)return drawFrame(canvas,id,step,position,left,zoom)
   paint??=renderer(canvas)
   paint(scene(id,step,position),{yaw,pitch,left,zoom})
  }
 }
}
