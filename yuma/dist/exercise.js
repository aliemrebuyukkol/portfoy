import {question,hasHands} from './grips.js'
import {icon} from './art.js'

const letters='ABC'
export function gripButton(done){
 return `<button type="button" id="tryGrip" aria-expanded="false">${icon(done?'check':'star',18)} <span>Görsel soru</span> <b>${done?'Tekrar dene':'+5 yün puanı'}</b></button>`
}
// Offset the letter from the detail and connect both by a short leader.
// Test spacing against the narrowest layout including the hit area.
export function markerLayout(points){
 const placed=[]
 return points.map(({x,y})=>{
  const dir=y>184?1:-1
  const options=[[0,74*dir],[0,-74*dir],[-78,0],[78,0],[-75,-78],[75,78],[-75,78],[75,-78]]
  let best,score=-Infinity
  for(const [dx,dy] of options){
   const u=x+dx,v=y+dy
   if(u<55||u>585||v<55||v>319)continue
   const room=Math.min(121,...placed.map(p=>Math.max(Math.abs(p.u-u),Math.abs(p.v-v))))
   const clear=Math.min(70,...points.map(p=>Math.hypot(p.x-u,p.y-v)))
   const rank=room+clear*.65
   if(rank>score){best={x,y,u,v};score=rank}
  }
  placed.push(best)
  return best
 })
}
function spots(q){
 return markerLayout(q.points).map(({x,y,u,v},i)=>`
  <svg viewBox="0 0 640 374" preserveAspectRatio="none" aria-hidden="true">
   <path d="M${x} ${y} L${u} ${v}" stroke="#fff" stroke-width="9"/>
   <path d="M${x} ${y} L${u} ${v}" stroke="#224837" stroke-width="4"/>
   <circle cx="${x}" cy="${y}" r="8" fill="#244f39" stroke="white" stroke-width="4"/>
  </svg><button type="button" style="left:${u/6.4}%;top:${v/3.74}%" aria-label="${letters[i]} · ${q.points[i].label}"><span>${letters[i]}</span></button>`).join('')
}
export function exerciseMarkup(id,done){
 if(!hasHands(id))return ''
 return `${gripButton(done)}
 <section class="gripResult" aria-label="Görsel soru">
 <div role="status"></div>
 <button class="soft" type="button" id="backToFilm">Harekete dön</button></section>`
}
export function mountExercise(root,id,step,left,lens,stop,draw,onSolve,resume){
 const button=root.querySelector('#tryGrip')
 if(!button)return ()=>null
 const q=question(id,step,left)
 const canvas=root.querySelector('canvas')
 const overlay=root.querySelector('.spots')
 const status=root.querySelector('.gripResult [role=status]')
 const heading=root.querySelector('.gripTitle')
 const close=root.querySelector('#backToFilm')
 let active=false,solved=false,tab
 function leave(){
  window.speechSynthesis?.cancel()
  active=false;overlay.replaceChildren()
  root.classList.remove('asking')
  canvas.tabIndex=tab
  button.setAttribute('aria-expanded','false')
  draw();button.focus({preventScroll:true})
 }
 function show(){
  window.speechSynthesis?.cancel()
  stop();lens.cancel();active=true
  tab=canvas.tabIndex;canvas.tabIndex=-1
  heading.textContent=q.title
  root.classList.add('asking')
  button.setAttribute('aria-expanded','true')
  lens.render(q.at,false,false,true)
  overlay.innerHTML=spots(q)
  const choices=[...overlay.querySelectorAll('button')]
  function success(award){
   solved=true
   const correct=choices[q.correct]
   correct.className='rightSpot'
   correct.querySelector('span').textContent='✓'
   choices.forEach(el=>el.setAttribute('aria-disabled','true'))
   status.innerHTML=`<strong>Doğru seçim · ${letters[q.correct]}${award?' · +5 yün puanı':''}</strong> ${q.why}`
   button.querySelector('b').textContent='Tekrar dene'
   button.querySelector('svg').outerHTML=icon('check',18)
  }
  status.textContent='Çizimde doğru noktayı seç.'
  choices.forEach((el,i)=>el.onclick=()=>{
   if(solved)return
   if(q.correct===i)success(onSolve())
   else{
    el.className='wrongSpot'
    status.textContent=letters[i]+' · '+q.points[i].label+'. '+q.hint
   }
  })
  if(solved)success(0)
  heading.focus({preventScroll:true})
  root.scrollIntoView?.({block:'nearest'})
 }
 button.onclick=()=>{solved=false;show()}
 close.onclick=leave
 root.onkeydown=e=>{if(active&&e.key==='Escape'){e.preventDefault();leave()}}
 if(resume?.active){solved=resume.solved;show()}
 return ()=>({active,solved})
}
