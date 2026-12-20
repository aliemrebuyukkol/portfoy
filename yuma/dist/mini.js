import {projects} from './catalog.js'
import {handed,guides} from './guides.js'
import {icon} from './art.js'
import {mountFirst,guidedMove} from './first.js'
import {drawHands} from './hands.js'
import {drawMini,drawStrip} from './mini-art.js'
import {ROWS,miniStep,lastStage} from './mini-steps.js'
import {smooth} from './depth.js'

const button=(action,text,cls='btn',attrs='')=>`<button type="button" data-act="${action}" class="${cls}" ${attrs}>${text}</button>`
const link=(act,text)=>button(act,text,'link')
const preview=p=>`<img class="miniPhoto" alt="${p.name} örneği" src="${globalThis.__yumaCards?.[p.photo]||'assets/'+p.photo+'.webp'}">`
function info(s){
 const p=projects[s.current],w=s.work[s.current]
 return {p,w,tool:p.type}
}
export function miniHeader(s,hands,help){
 const {w}=info(s)
 const back=help?'miniReturn':w.stage===0||w.ended?'miniList':'miniBack'
 return button(back,help?'‹ Sıraya dön':back==='miniList'?'‹ Tarifler':'‹ Geri','walkBack')+
   (!help&&w.stage>0&&!w.ended?hands:'')+button('miniExit',w.ended||!w.stage?'Ana sayfa':'Kaydet ve çık','skipFirst')
}
function materials(p,s){
 const ready=s.row.won.includes(p.type)
 const existing=p.type?'3 zincirim hazır':'3 ilmeğim hazır'
 const message=p.type?'Kısa bir şerit örüp metal halkaya dikeceğiz.':'Küçük bir şerit örüp ortasını iple saracağız.'
 return `<section class="miniIntro">${preview(p)}
 <div><span class="kicker">İlk projem · ${p.rows} sıra · Yaklaşık ${p.time}</span>
 <h1>${p.name}</h1><p>${message}</p>
 <h2>Yanına al</h2><p>${p.tools}</p>
 ${ready?`<p class="startNote">Provanı kendi ipinle ördüysen o parçayla devam edebilirsin.</p>
 ${button('miniReady','İlk sıramı ördüm, devam et')}`:
 button('miniPrepare','Sıfırdan başla')}
 <div class="miniLinks">${ready?link('miniPrepare','Sıfırdan başla'):''}${link('miniSet',existing)}</div>
 </div></section>`
}
function rowHelp(p,w,left,help){
 if(help==='turn')return {
  kind:'turn',title:'Örgüyü çevir',
  how:p.type?'Bir zincir çektikten sonra tığı halkada tut. Örgünün öteki yüzünü kendine çevir.':handed('Örgüyü çevir. İlmekli şişi {B} eline, boş şişi {A} eline al.',left),
  check:p.type?'İlk sık iğnenin üstündeki V hemen yanında.':'Yumağa giden ip, uçtaki ilmeğe bağlı.',
  fix:p.type?'Dönüş zincirine batma. Hemen dibindeki sık iğneden başla.':'İpi iki şişin arasından arkaya götür. Uçtaki ilmeği atlama.'
 }
 if(help==='chain')return {kind:'chain',title:'Bir zincir çek',how:'Uzun ipi kancaya al ve tığdaki halkanın içinden geçir.',check:'Tığda tek halka kaldı. Altında yeni bir V var.',fix:'Tığın gövdesinde biraz boşluk bırak. Bu zinciri sıradaki iki sık iğneye dahil etme.'}
 const [title,how,check,fix]=guides[p.type?7:2][help-1].map(x=>handed(x,left))
 if(p.type&&help===1)return {title:w.row?'V’nin altına gir':title,how:w.row?'İlk sık iğnenin üstündeki V’nin iki ipinin altına birlikte gir. İkinci sık iğne için sıradaki V’yi kullan.':'Tığa en yakın zinciri atla. İkinci zincire gir. Sonra da son zinciri kullan.',check,fix,kind:help}
 return {title,how,check,fix,kind:help}
}
function progress(title,index,total){
 return `<div class="walkTop"><b>${title}</b><span>${index+1} / ${total}</span></div>
 <div class="walkProgress" aria-hidden="true">${Array.from({length:total},(_,n)=>`<i class="${n<=index?'past':''}"></i>`).join('')}</div>`
}
function working(p,w,audio,left){
 const value=w.stitches,turn=w.row>0,more=value>0&&value<p.count
 const how=p.type?turn?'1 zincir çek, örgüyü çevir. İlk iki V’nin her birine bir sık iğne ör. Dönüş zincirini sayma.':p.work(1):
 handed(turn?'Örgüyü çevir. İlmekli şişi {B} eline al. Üç ilmeği de düz ör.':'İpi arkada tut. Üç ilmeği de düz ör.',left)
 return `<section class="walk miniWork">${progress(p.name,w.row,w.total)}
 <div class="walkBody"><div class="miniMap">
 <canvas width="1152" height="672" role="img" aria-label="Şeritte ${w.row} sıra tamamlandı. Bu sırada ${value} ilmek işaretli."></canvas>
 <div class="row"><strong>${w.row} sıra bitti</strong>${w.row?link('miniBack','Son sırayı geri al'):'<span>İlk sıran</span>'}</div></div>
 <div class="walkText"><div id="spoken"><div class="row"><h1>${w.row+1}. sırayı ör</h1>${audio}</div><p>${how}</p></div>
 <div class="miniTools">${turn&&p.type?link('miniHelp:chain','Zincir çekme'):''}${turn?link('miniHelp:turn','Nasıl dönerim?'):''}
 ${link('miniHelp:1',p.type?'Sık iğneyi göster':'Düz örgüyü göster')}</div>
 <div class="miniTally"><div class="row"><b aria-live="polite">${value} / ${p.count} ${p.type?'sık iğne':'ilmek'}</b>
 ${Array.from({length:p.count},(_,i)=>button('miniStitch:'+(i+1),i<value?icon('check'):i+1,'miniDot',`aria-label="${i+1}. ilmek" aria-pressed="${i<value}"`)).join('')}</div>
 <small>${value===0?'İstersen ilmekleri tek tek işaretleyebilirsin.':more?p.count-value+' ilmek kaldı. Geri almak için son işarete dokun.':'İlmek sayın tamam. Son kez kontrol et.'}</small></div>
 ${button('miniRow',w.row+1+'. sırayı bitirdim','btn',more?'disabled':'')}
 <details class="walkHelp"><summary>Sayım tutmadı</summary><p>${p.type?'Dönüş zincirini saymadığından emin ol. Sıranın başındaki ve sonundaki sık iğneleri kontrol et.':'Şişin üstünden geçen halkaları say. İp yanlışlıkla şişin üstünden geçtiyse fazladan bir halka görünebilir.'} Son doğru sıraya dönmeden sayacı ilerletme.</p></details>
 <details class="walkHelp"><summary>Birine öğretiyorum</summary><p>${p.type?turn?'Dönüş zincirini ayrı tut. İki V’yi birlikte bulup her birine bir kez batmasını iste.':'Tığdaki halkayı kapatmadan, ilk üç zinciri birlikte sayın. İkinci zinciri parmağıyla göstermesini iste.':turn?'İlmek dolu şişin el değiştirdiğini göster. Sıra sonunda üç ilmeğin de karşı şişe geçtiğini birlikte kontrol edin.':'İlk ilmeği yavaşça göster. Yeni halka oluşunca dur. Eski halkayı ne zaman bırakacağını anlatmasını iste.'}</p></details>
 </div></div></section>`
}
function result(p,w){
 return `<section class="miniIntro miniDone">${preview(p)}<div><span class="wonKnot">${icon('check')} Tamamlandı · 100 yün puanı</span>
 <h1>${p.type?'Anahtarlığın':'Fiyongun'} hazır!</h1><p>${p.name} · ${w.row} sıra · ${p.type?'Tığ işi':'Şiş örgüsü'}</p>
 <p>Bu anı saklamak için proje görseliyle bir hatıra kartı indirebilirsin.</p>
 ${button('miniCard','Kartımı indir')}<div role="status" id="cardStatus"></div>
 <div class="miniLinks">${link('miniList','Tarifler')}${link('miniStudio','Atölyem')}</div>
 </div></section>`
}
export function miniPage(s,audio,help){
 const {p,w}=info(s)
 if(w.ended)return result(p,w)
 if(w.stage===0)return materials(p,s)
 if(w.stage===ROWS){
  if(!help)return working(p,w,audio,s.left)
  const item=rowHelp(p,w,s.left,help),part=typeof help==='number'
  return `<section class="walk">${progress('Hareketi izle',part?help-1:0,part?3:1)}
  ${guidedMove(item,audio,part&&help<3?'miniHelp:'+(help+1):'miniReturn',part&&help<3?'Sonraki hareket':'Sıraya dön')}</section>`
 }
 const item=miniStep(w,p,s.left),last=w.stage===lastStage(p)
 return `<section class="walk">${progress(item.section,item.index,item.total)}
 ${guidedMove(item,audio,last?'miniFinish':'miniNext',last?'Projeyi bitir':w.stage===ROWS-1?'İlk sıraya geç':'Devam et')}</section>`
}
export function mountMini(root,s,resume,help){
 const {p,w,tool}=info(s)
 if(!w.stage||w.ended)return
 if(w.stage===ROWS&&!help){
  const canvas=root.querySelector('canvas')
  let raf
  const start=performance.now()
  function frame(now){
   const t=smooth(now-start,0,430)
   drawStrip(canvas,p,w,t)
   if(t<1)raf=requestAnimationFrame(frame)
  }
  if(!w.row||matchMedia('(prefers-reduced-motion: reduce)').matches)drawStrip(canvas,p,w)
  else frame(start)
  return ()=>{cancelAnimationFrame(raf)}
 }
 const item=help?rowHelp(p,w,s.left,help):miniStep(w,p,s.left)
 return mountFirst(root,s,resume,(canvas,t)=>{
  if(typeof help==='number')drawHands(canvas,tool?7:2,help-1,t,s.left,false,false,tool&&w.row?undefined:Math.min(w.stitches,p.count-1))
  else if(help==='chain')drawHands(canvas,6,0,t*3,s.left)
  else drawMini(canvas,item.kind,tool,t,s.left)
 })
}
export function paintCard(c,img,p,w){
  c.width=1080;c.height=1350
  const ctx=c.getContext('2d')
  ctx.fillStyle='#fcf7eb';ctx.fillRect(0,0,1080,1350)
  ctx.fillStyle='#214b38';ctx.textAlign='center'
  ctx.font='bold 58px Fraunces';ctx.fillText('yuma',540,94)
  ctx.save();ctx.beginPath();ctx.roundRect(100,146,880,880,62);ctx.clip()
  ctx.drawImage(img,100,146,880,880);ctx.restore()
  ctx.font='72px Fraunces';ctx.fillText(p.name,540,1143)
  ctx.font='bold 35px DM';ctx.fillStyle='#955234'
  ctx.fillText((p.type?'Tığ işi':'Şiş örgüsü')+'   •   '+w.row+' sıra   •   '+w.date.split('-').reverse().join('.'),540,1218)
  ctx.font='28px DM';ctx.fillStyle='#605b4f';ctx.fillText('Yuma   /   Proje görseli',540,1302)
}
// No photo or personal information leaves the device.
export async function keepsake(root,s){
 const {p,w,tool}=info(s)
 if(!w.ended)return
 const img=root.querySelector('.miniPhoto'),status=root.querySelector('#cardStatus')
 try{
  status.textContent='Kart hazırlanıyor…'
  await Promise.all([img.decode(),document.fonts.ready])
  const c=document.createElement('canvas')
  paintCard(c,img,p,w)
  const ios=location.protocol==='file:'?window.webkit?.messageHandlers?.yuma:null
  if(ios){
   if(!root.contains(status))return
   ios.postMessage({event:'card',body:c.toDataURL('image/png').split(',')[1]})
   status.textContent='Kartın hazır.'
   return
  }
  const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'))
  if(!blob||!root.contains(status))throw Error()
  const a=document.createElement('a')
  a.download=tool?'Yuma-Adacayi.png':'Yuma-Mercan.png'
  a.href=URL.createObjectURL(blob)
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  status.textContent='Kart hazır. İndirmeler klasörünü kontrol et.'
 }catch{status.textContent='Kart oluşturulamadı. Görsel yüklenince tekrar dene.'}
}
