import {exerciseMarkup,mountExercise} from './exercise.js'
import {camera,views} from './camera.js'
import {handCue} from './grips.js'
import {cueText} from './scenes.js'
import {icon} from './art.js'
import {guides,handed,reference,practice} from './guides.js'

let more=false,rate=1, magnified=false, looping=false
const loopIcon='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12V9Q4 6 7 6H20M16 2L20 6 16 10M20 12V15Q20 18 17 18H4M8 14L4 18 8 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const pause='<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path stroke="currentColor" stroke-width="4" stroke-linecap="round" d="M6 4v12M14 4v12"/></svg>'
const back='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
export function playerMarkup(i,step,left,audio,done=false){
 const [title,how,check,fix]=guides[i][step].map(t=>handed(t,left))
 const ref=reference(i,left)
 const knot=i===0||i===5
 const tool=[5,6,7,8,9,12,13].includes(i)?'Tığ':i===10?'Şiş':'Hareketli şiş'
 return `<div class="lessonLayout">
 <section class="movie ${more?'expanded':''}" aria-label="Hareket gösterimi">
 ${views(i)}
 <h3 class="gripTitle" tabindex="-1"></h3>
 <div class="stage">
 <div class="key"><span>${knot?"Kısa uç":"Eski ilmek"}</span><span>${knot?"Uzun ip":"Yeni ip"}</span></div>
 <div class="frame"><canvas width="960" height="560" role="img" aria-describedby="turnHelp" aria-label="${title}. ${how}"></canvas><div class="spots" role="group" aria-label="Noktalar"></div></div>
 <div class="stageNote"><b>${cueText(i,step,left)}</b><span class="gesture"></span></div>
 <span class="offscreen" id="turnHelp">Ok tuşlarıyla döndür. Home tuşuyla öne dön. ${knot&&step<2?'Kesişimi iki parmağınla tut':tool+' '+(left?'sol':'sağ')+' elde'} · Temsili hareket</span>
 </div>
 <div class="player">
 <input type="range" min="0" max="1000" value="0" aria-label="Hareketi ileri veya geri sar">
 <div class="row">
 <button id="run" type="button" class="round" aria-label="Oynat">${icon('play',18,true)}</button>
 <button id="controls" type="button" aria-label="${more?'Sade görünüm':'Açılar ve hız'}" aria-expanded="${more}">${more?'Sade görünüm':'Açılar ve hız'}</button>
 <button id="again" type="button" class="round" aria-label="Baştan oynat" title="Baştan oynat">${back}</button>
 <span class="time"></span>
 <button id="loop" type="button" class="round" title="Sürekli tekrarla" aria-label="Sürekli tekrarla" aria-pressed="${looping}">${loopIcon}</button>
 <button id="rate" type="button" aria-label="Oynatma hızını değiştir"></button>
 <button id="zoom" type="button" class="round" aria-label="Yakınlaştır" aria-pressed="${magnified}">${icon('expand')}</button>
 </div></div>
 ${exerciseMarkup(i,done)}
 </section>
 <section class="lessonCopy">
 <div class="row"><span class="kicker">Adım ${step+1} / 3</span>${audio}</div>
 <div id="spoken"><h2>${title}</h2><p>${how}</p></div>
 <div class="checkpoint"><strong>${icon('check')} Ne görmelisin?</strong><p>${check}</p></div>
 <div class="rail">${step?'<button type="button" class="soft" data-act="prev">Geri</button>':''}
 <button type="button" class="btn" data-act="next">${step===2?'Kendini dene':'Sonraki adım'}</button></div>
 <details class="help"><summary>Olmadıysa ne yapabilirim?</summary><p>${fix}</p></details>
 <details class="help"><summary>İple dene</summary><p>${practice[i]}</p>
 <a class="ref" target="_blank" rel="noopener noreferrer" href="${ref.url}">${ref.name} · ${ref.specific?'Sol el için ':''}Görsel rehber (İngilizce)</a></details>
 </section></div>`
}
// The player owns one RAF and disposes its listeners on every route change.
export function mountPlayer(root,i,step,left,resume,onSolve){
 const find=s=>root.querySelector(s)
 const range=find('input'),run=find('#run'),rateButton=find('#rate')
 const moreButton=find('#controls')
 moreButton.onclick=()=>{
  more=!more
  root.classList.toggle('expanded',more)
  moreButton.textContent=more?'Sade görünüm':'Açılar ve hız'
  moreButton.setAttribute('aria-label',moreButton.textContent)
  moreButton.setAttribute('aria-expanded',String(more))
 }
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 const cue=find('.stageNote b')
 const duration=5400
 let at=resume?.at??(media.matches?duration:0),playing=false,id=0,last=0,repeatAt=0
 const lens=camera(root,i,step,left,media,stop,draw)
 function draw(){
  lens.render(at/duration,playing&&!repeatAt,magnified)
  const instruction=lens.hands()?handCue(i,step,left,at/duration):cueText(i,step,left,at/duration)
  if(cue.textContent!==instruction)cue.textContent=instruction
  range.value=String(Math.round(1000*at/duration))
  range.setAttribute('aria-valuetext',Math.round(100*at/duration)+'%')
  find('.time').textContent=(at/1000).toFixed(1).replace('.',',')+' / 5,4 sn'
 }
 function label(){
  run.innerHTML=playing?pause:at===duration?back:icon('play',18,true)
  run.title=playing?'Duraklat':at===duration?'Tekrar oynat':'Oynat'
  run.setAttribute('aria-label',run.title)
  rateButton.textContent=String(rate).replace('.',',')+'×'
 }
 function stop(){
  playing=false;repeatAt=0;cancelAnimationFrame(id);label()
 }
 function frame(now){
  if(!playing)return
  if(repeatAt){
   if(now>=repeatAt){at=0;last=now;repeatAt=0;draw()}
   id=requestAnimationFrame(frame);return
  }
  const delta=Math.max(0,now-last)
  if(delta>=30){
   at=Math.min(duration,at+delta*rate)
   last=now;draw()
  }
  if(at>=duration&&looping){repeatAt=now+1050;id=requestAnimationFrame(frame)}
  else if(at>=duration){stop();draw()}
  else id=requestAnimationFrame(frame)
 }
 function play(){
  stop()
  if(at>=duration)at=0
  playing=true;last=performance.now();draw();label()
  id=requestAnimationFrame(frame)
 }
 run.onclick=()=>{if(playing){stop();draw()}else play()}
 find('#again').onclick=()=>{at=0;play()}
 find('#loop').onclick=e=>{
  looping=!looping
  e.currentTarget.setAttribute('aria-pressed',String(looping))
  if(looping&&!playing)play()
  else if(!looping&&repeatAt)stop()
 }
 rateButton.onclick=()=>{rate=rate===1?.5:rate===.5?.25:1;label()}
 find('#zoom').onclick=e=>{
  magnified=!magnified
  e.currentTarget.setAttribute('aria-pressed',String(magnified))
  draw()
 }
 range.oninput=()=>{at=Number(range.value)*duration/1000;stop();draw()}
 range.onpointerdown=()=>{stop();draw()}
 const visibility=()=>{if(document.hidden)stop()}
 document.addEventListener('visibilitychange',visibility)
 media.addEventListener?.('change',stop)
 if(media.matches||(resume&&!resume.playing)){label();draw()}else play()
 const capture=mountExercise(root,i,step,left,lens,stop,draw,onSolve,resume?.exercise)
 return ()=>{
  const snapshot={at,playing,exercise:capture()}
  lens.cancel();stop();document.removeEventListener('visibilitychange',visibility)
  media.removeEventListener?.('change',stop)
  return snapshot
 }
}
