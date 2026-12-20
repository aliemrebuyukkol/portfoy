import {foundation} from './foundation.js'
import {icon} from './art.js'

const thread=(d,bright=false)=>`<g fill="none" stroke-linejoin="round" stroke-linecap="round">
 <path d="${d}" stroke="${bright?'#a7482e':'#235d50'}" stroke-width="13"/>
 <path d="${d}" stroke="${bright?'#ea8553':'#51967a'}" stroke-width="9"/>
 <path d="${d}" stroke="${bright?'#ffcea1':'#a7c8a0'}" stroke-width="4" stroke-dasharray="1 6" opacity=".8" transform="translate(0 -1.5)"/></g>`
const hook=`<path d="M-72 13 C-97 12 -99 -13 -74 -12 L-42 -9 H144 V10 H-45 Q-60 8 -64 2 Q-79 -6 -74 4 Q-67 11 -72 13Z" fill="url(#wood)" stroke="#965a29" stroke-width="1.4"/>
 <rect x="39" y="-16" width="145" height="32" rx="13" fill="#2b564a"/><path d="M52 -9h80" stroke="#628a77" stroke-width="4" stroke-linecap="round"/>`
const needle='<path d="M-390 -13 H15 Q28 -13 57 -1 Q60 0 57 2 Q26 13 15 13 H-390" fill="url(#wood)" stroke="#965a29" stroke-width="1.4"/>'
const chip=(x,y,text)=>`<text x="${x}" y="${y}" font-size="20" font-weight="700" fill="#254e3e" text-anchor="middle">${text}</text>`
function drawing(a,count,left,knot,done){
 const n=Math.min(5,count),isHook=a.hook
 const center=knot||!count?180:312-(5-n)*33
 const pos=j=>center-66*j
 const mirror=x=>left?360-x:x
 let front='',back='',labels='',buttons=''
 if(isHook){
  back+=thread('M6 3 Q-12 21 -6 -12 Q-4 -22 5 -16',true)
  front+=thread(count?'M5 -16 Q20 -10 1 26 Q0 33 25 34':'M5 -16 Q20 -10 1 34 Q-8 43 -13 55',true)
  back+=thread('M2 32 Q-54 21 -102 -50',true)
  if(!count)front+=thread('M-15 53 q31 -32 20 2 q-8 13 -20 4 q-22 -6 -50 24',true)
 }else{
  front+=thread('M0 22 Q26 55 87 63',true)
 }
 const total=isHook?n:Math.max(1,n)
 for(let j=total-1;j>=0;j--){
  const x=-66*j,lit=!j&&!done||done&&j+1===(a.entry??1)
  const path=isHook?`M${x-25} 36 Q${x-21} 57 ${x} 73 Q${x+20} 59 ${x+25} 36`:
   `M${x-6} -20 Q${x+14} -23 ${x+9} 2 Q${x+5} 23 ${x-9} 28 Q${x-26} 39 ${x-36} 28`
  if(isHook){
   if(j)back+=thread(`M${x+25} 36 q8 -8 16 0`)
   if(j===n-1&&count<=5)back+=thread(`M${x-25} 36 q-10 -4 -15 8`)
  }else back+=thread(`M${x-6} -20 Q${x-26} -9 ${x-9} 28 Q${x+13} 45 ${x+33} 28`,lit)
  front+=`<g class="${!j?'newLoop':''}">${thread(path,lit)}</g>`
  if(!knot){
   const u=mirror(pos(j)),num=done&&isHook?j+1:count-j
   if(isHook&&done){
    buttons=`<button type="button" style="left:${u/3.6}%" data-act="findV:${num}" aria-label="Tığdan ${num}. zincir"><span>${num}</span></button>`+buttons
   }else labels+=chip(u,135,num)
  }
 }
 if(count>5)back+=thread(isHook?'M-367 45 Q-317 53 -289 36':'M-370 30 Q-323 42 -288 30')
 if(knot||!count)labels=chip(180,139,isHook?'Bu halka sayılmaz':'1. ilmek')
 return `<div class="startArt">
 <svg viewBox="0 0 360 155" aria-hidden="true">
 <defs><linearGradient id="wood" x1="0" x2="0" y1="0" y2="1">
 <stop stop-color="#c67e3f"/><stop offset=".29" stop-color="#ffe2a9"/><stop offset=".57" stop-color="#edb865"/><stop offset="1" stop-color="#b26c35"/>
 </linearGradient></defs>
 <g transform="${left?'translate(360 0) scale(-1 1)':''}"><g transform="translate(${center} ${isHook?32:65})">${back}${isHook?hook:needle}${front}</g></g>
 ${labels}</svg>${buttons}</div>`
}
function instructions(a,p,count,knot,done,left){
 const {hook,target,ring,entry}=a
 if(knot)return ['İlk düğümü at','İple küçük bir halka yap. Uzun ipten bir kıvrım çekip '+(hook?'tığa':'şişe')+' tak.',hook?5:0,'Düğümü izle','Düğümü taktım']
 if(!done)return hook?
  [count?'Bir zincir daha çek':'İlk zinciri çek','Uzun ipi tığla yakala ve halkadan geçir. Altta oluşan her V bir zincir.',6,'Zincir çekmeyi izle','Bir zincir çektim']:
  ['Bir ilmek daha at','Uçtaki ilmekten yeni bir halka çek. Eskisini bırakmadan aynı şişe tak.',1,'İlmek atmayı izle','Bir ilmek attım']
 if(!hook)return ['İlmekler hazır','İlk düğüm dahil '+target+' halka say. Dolu şişi '+(left?'sağ':'sol')+' eline al.',null,'','İlk sıraya geç']
 if(ring)return ['Zinciri halka yap','İlk çektiğin zincire bat. İpi yakala ve tek çekişte hem zincirden hem tığdaki halkadan geçir.',18,'Birleştirmeyi izle','Halkayı yaptım']
 return ['Nereye batacaksın?','Tığdaki halkayı atla. Tığdan '+entry+'. V’ye dokun.'+(p.counts?' Zinciri halka yapma.':''),null,'',p.counts?'İlk tura geç':'İlk sıraya geç']
}
export function checkV(a,num){
 if(num===a.entry)return a.ring?'Evet, ilk çektiğin zincir burada. Şimdi uçları birleştir.':'Buldun! Kendi zincirinde de bu V’yi tut.'
 return num<a.entry?'Tığdan biraz daha uzaklaş. '+(a.entry-num)+' V daha say.':'Tığa doğru '+(num-a.entry)+' V geri gel.'
}
export function setupScreen(s,p,audio){
 const i=s.current,w=s.work[i]
 const a=foundation(p,i),{hook,ring,target,unit,offset}=a
 const knot=w.setup===0,count=Math.max(0,w.setup-offset),done=count===target
 const [title,how,id,label,cta]=instructions(a,p,count,knot,done,s.left)
 const hint=knot?'Düğümden sonra '+target+' '+unit+(hook?' çekeceksin.':' olacak.'):
  done&&hook?(ring?'Tığdan '+target+'. V’ye dokunup dene.':target>5?'Tığdan sayılan ilk 5 V görünüyor.':'Tığa en yakın V’den başla.'):
  done?'Şişin ucundaki ilmekten başla.':count>5?'Son 5 '+unit+' görünüyor. '+(target-count)+' kaldı.':hook?'Tığdaki halkayı sayma.':'İlk düğüm de bir ilmek.'
 const lesson=id===null?'':`<button class="showMotion" data-act="showHow:${id}">${icon('play',15,true)}${label}</button>`
 const prompt=knot?'Yumağa bağlı ipi bulmasını iste. Halkayı genişletip daraltmayı birlikte deneyin.':hook?
  'Tığdaki halkayı kapatmadan altta oluşan V’leri tek tek göstermesini iste. Saymaya tığa en yakın V’den başlayın.':
  'İlk düğümü göster. Her yeni ilmeği şişin gövdesine kaydırıp toplamı birlikte sayın.'
 return `<div class="guidePage setupPage">
 <div class="guideHead"><img src="assets/${p.photo}.webp" alt=""><strong>${p.name}</strong><b>Hazırlık</b></div>
 <progress aria-label="Hazırlanan ${unit}" max="${target}" value="${count}"></progress>
 <section class="stepPaper startPaper">
 <div id="spoken"><div class="threadTop"><b role="status" aria-atomic="true">${knot?'Başlangıç':count+' / '+target+' '+unit}</b>${audio}</div>
 <h1>${title}</h1><p>${how}</p></div>
 <div class="startBoard">${drawing(a,count,s.left,knot,done)}<div class="startHint" role="status" aria-atomic="true">${hint}</div></div>
 ${lesson}
 <div class="stepDo"><button class="btn" data-act="${done?'setupDone':'setupNext'}">${icon(done||knot?'check':'plus')}${cta}</button></div>
 <div class="startEdit">${knot?'<button data-act="setupBack">Malzemelere dön</button>':
  '<button data-act="setupBack">Geri al</button><button data-act="setupEdit">'+icon('edit',16)+'Sayıyı düzelt</button>'}</div>
 </section>
 <div class="extras">
 <details><summary>Takıldım</summary><p>${hook?'Düğümü ve tığdaki halkayı sayma. Zincir çok sıkıysa halkayı tığın kalın kısmında gevşet.':'Düğüm ilk ilmek. Şişin ucu girmiyorsa halkanın gövde üzerinde rahatça kaydığına bak.'}</p>
 ${!knot?'<button class="showMotion" data-act="showHow:'+(hook?5:0)+'">İlk düğümü izle</button>':''}</details>
 <details><summary>Malzeme ve başlangıç</summary><p>${p.tools}</p><p>${p.prep}</p></details>
 <details><summary>Birine öğretiyorum</summary><p>${prompt}</p></details>
 </div></div>`
}
export function setupEdit(p,i,w){
 const {hook,offset,target}=foundation(p,i)
 return `<form data-form="setup"><p>${hook?'Yalnızca tamamladığın V’leri say. Tığdaki halkayı sayma.':'İlk düğüm dahil şişteki tüm ilmekleri say.'}</p>
 <label>${hook?'Zincir':'İlmek'} sayısı (${1-offset}–${target})<input name="base" type="number" inputmode="numeric" required min="${1-offset}" max="${target}" value="${w.setup-offset}"></label>
 <button class="btn full">Sayıyı kaydet</button></form>`
}
