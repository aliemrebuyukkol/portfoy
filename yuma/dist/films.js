import {icon} from './art.js'

const films=[
 ['heart','Kalp','Krem örgünün üzerinde mercan renkli bir kalp beliriyor.'],
 ['needles','Şiş','Yeşil iplik ahşap şiş üzerinde ilmeklere dönüşüyor.'],
 ['hook','Tığ','Mercan renkli halkalar tığla birleşip zincir oluşturuyor.'],
 ['bloom','Çiçek','Mercan iplik sekiz yapraklı bir çiçeğe dönüşüyor.']
]
const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const play=icon('play',18)
const pause='<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M6 3v12M12 3v12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
export function reel(index=0,selectable=false,mirror=false){
 const [clip,name,desc]=films[index]
 const src='assets/film-'+clip
 return `<div class="filmStage${mirror?' reverseFilm':''}" data-film="${index}">
 <video poster="${src}.jpg" muted playsinline preload="metadata" aria-label="${desc}" disablepictureinpicture src="${src}.mp4"></video>
 <button class="filmSwitch" type="button" aria-label="Videoyu oynat">${play}</button>
 <div class="filmTime" aria-hidden="true"><i></i></div>
 </div>${selectable?'<div class="filmTabs" role="group" aria-label="Örgü filmleri">'+films.slice(0,3).map((f,i)=>'<button type="button" data-act="film:'+i+'" aria-pressed="'+(name===f[1])+'">'+f[1]+'</button>').join('')+'</div>':''}`
}
export function mountFilm(root,manual=false){
 const holder=root.querySelector?.('.filmStage')
 if(!holder)return
 const v=holder.querySelector('video'),toggle=holder.querySelector('button'),progress=holder.querySelector('i')
 const events=new AbortController(),opts={signal:events.signal}
 const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
 motion?.addEventListener?.('change',e=>{if(e.matches)v.pause()},opts)
 let frame=0,hidden=false
 const sync=()=>{
  cancelAnimationFrame(frame)
  const playing=!v.paused&&!v.ended
  toggle.innerHTML=playing?pause:play
  toggle.setAttribute('aria-label',playing?'Videoyu duraklat':v.ended?'Tekrar izle':'Videoyu oynat')
  progress.style.transform='scaleX('+(v.currentTime/v.duration||0)+')'
  if(playing)frame=requestAnimationFrame(tick)
 }
 function tick(){
  progress.style.transform='scaleX('+(v.currentTime/v.duration||0)+')'
  if(!v.paused&&!v.ended)frame=requestAnimationFrame(tick)
 }
 function start(){
  if(v.ended)v.currentTime=0
  v.muted=true
  v.play().catch(()=>{if(!events.signal.aborted)sync()})
 }
 function fail(){
  if(events.signal.aborted)return
  const image=document.createElement('img')
  image.src=v.poster;image.alt=v.getAttribute('aria-label')
  holder.replaceChildren(image)
 }
 toggle.addEventListener('click',()=>v.paused?start():v.pause(),opts)
 for(const key of ['play','pause','ended','loadedmetadata'])v.addEventListener(key,sync,opts)
 v.addEventListener('error',fail,opts)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hidden=!v.paused;v.pause()}
  else if(hidden&&!reduced()){hidden=false;start()}
 },opts)
 if(v.error)fail()
 else if(manual||!reduced()&&!document.hidden)start()
 return ()=>{events.abort();cancelAnimationFrame(frame);v.pause();v.removeAttribute('src');v.load()}
}

export function enterStep(root,d,from){
 const section=root.querySelector?.('.obStep')
 if(reduced()||!section?.animate)return
 const dir=from>d.at?-1:1
 const slide=(el,delay,x,y)=>el.animate([
  {transform:'translate3d('+x+'px,'+y+'px,0)',opacity:.12},
  {transform:'translate3d(0,0,0)',opacity:1}
 ],{duration:360,delay,easing:'cubic-bezier(.19,.84,.25,1)',fill:'backwards'})
 slide(section,0,dir*Math.min(32,Math.max(0,section.getBoundingClientRect?.().left??0)),0)
 const targets=section.querySelectorAll('.obOption,.obPhoto,.obRoad li,.obSkeins i,.obPace img')
 targets.forEach((el,i)=>slide(el,30+Math.min(i,6)*38,0,12))
 const bar=root.querySelector('.obBar i')
 if(bar)bar.animate([{transform:'scaleX('+Math.max(0,from)/8+')'},{transform:'scaleX('+d.at/8+')'}],{duration:420,easing:'cubic-bezier(.22,.8,.2,1)'})
}

// Updating an answer should not rebuild the video or move the keyboard focus.
export function updatePick(root,d,ready){
 const buttons=root.querySelectorAll('[data-act^="obPick:"]')
 if(!buttons.length)return false
 const key=['level','theme','tool','minutes','project'][d.at-1]
 for(const el of buttons){
  const on=Number(el.dataset.act.split(':')[1])===d[key]
  el.setAttribute('aria-pressed',String(on))
  if(on&&!reduced()&&el.animate)el.animate([{transform:'scale(.975)'},{transform:'scale(1.009)',offset:.65},{transform:'scale(1)'}],{duration:275,easing:'ease-out'})
 }
 root.querySelector('.obMain').disabled=!ready
 return true
}

export function updateRhythm(root,d,previous){
 const week=root.querySelector?.('.obWeek')
 if(!week)return false
 const sign=d.goal>=previous?1:-1
 week.querySelectorAll('.obSkeins i').forEach((ball,i)=>{
  const on=i<d.goal
  if(on===(i<previous))return
  ball.classList.toggle('on',on)
  if(reduced()||!ball.animate)return
  ball.getAnimations?.().forEach(a=>a.cancel())
  ball.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(-7px) rotate('+sign*24+'deg)',offset:.42},{transform:'translateY(0) rotate(0)'}],
   {duration:340,delay:Math.abs(i-previous+(sign<0?1:0))*42,easing:'cubic-bezier(.34,.04,.2,1)'})
 })
 week.querySelectorAll('.obDays button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===d.goal)))
 week.querySelector('strong').textContent=d.goal+' gün'
 week.querySelector('p b').textContent=d.goal*d.minutes+' dakika'
 const cadence=root.querySelector('.obCadence'),remaining=Number(cadence?.dataset?.sessions)
 if(remaining)cadence.querySelector('small').textContent=remaining+' oturum · yaklaşık '+Math.ceil(remaining/d.goal)+' hafta'
 return true
}
