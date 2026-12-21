import {studioSamples} from './studio-collection.js'
import {samples} from './samples.js'
import {icon} from './art.js'

// Rows are stored in working order, starting at the bottom of the chart.
export const stitches={
 D:['Düz',2,'İpi iki şişin arasından arkaya al. Ön bacaktan girip yeni halkayı kendine doğru çek.','M6 6 Q8 15 16 26 Q24 15 26 6'],
 T:['Ters',3,'İpi iki şişin arasından öne getir. Yeni halkayı arkaya doğru it.','M5 18 Q16 9 27 18'],
 S:['Sık iğne',7,'Önce ip dolamadan bat. Bir halka çek, sonra iki halkayı birlikte ör.','M7 8L25 25M25 8L7 25'],
 Y:['Yarım trabzan',12,'Bir kez dola, bat ve ip çek. Üç halkadan tek seferde geç.','M7 6H25M16 6V27'],
 İ:['İkili trabzan',8,'Bir kez dola, bat ve ip çek. Önce iki, sonra kalan iki halkadan geç.','M7 5H25M16 5V27M10 12L22 18']
}
export const patterns=[
 ['İnce lastik',['DTDTDT','DTDTDT'],'Her iki sırada da bir düz, bir ters çalış. Arka yüzde düz görünen ilmeği düz, ters görüneni ters ör.'],
 ['Düz yüzey',['DDDDDD','TTTTTT','DDDDDD'],'Ön yüzde düz, arka yüzde ters ör. Öne baktığında V biçimli sütunlar görürsün.'],
 ['Pirinç',['DTDTDT','TDTDTD','DTDTDT','TDTDTD'],'Her dönüşte düz görünen ilmeği ters, ters görüneni düz ör. Küçük kabartılar çapraz dizilir.'],
 ['Minik kareler',['DDTTDD','TTDDTT','TTDDTT','DDTTDD'],'İki sırada bir düz ve ters blokların yerini değiştir. Her blok iki ilmek genişliğinde.'],
 ['İki kat',['SSSSSS','YYYYYY'],'İlk sırada kısa ve sık, ikinci sırada biraz daha yüksek ilmekleri çalış.'],
 ['Dalgacık',['SYİİYS','SSSSSS'],'Ortaya doğru ilmekleri yükselt. En yüksek iki ilmekten sonra simetrik olarak kısalt.'],
 ['Limon kabuğu',['SİSİSİ','SİSİSİ','SİSİSİ'],'Sık iğne ile ikili trabzanı sırayla çalış. Dönünce kısa ilmek uzunun üstüne gelir.'],
 ['Merdiven',['SSYYİİ','İİYYSS','YYSSYY','SSYYSS'],'İkişerli grupları takip et. Dönüşte ilk grubun hangi kenara denk geldiğine dikkat et.'],
 ...samples,
 ...studioSamples
].map(([name,rows,tip])=>({name,rows,tip,order:rows.join(''),width:rows[0].length,type:+/[SYİ]/.test(rows[0])}))
export const reverseRow=(row,left)=>Boolean(row%2)===left
export function recommended(state,type=state.track){
 const ids=patterns.map((_,i)=>i).filter(i=>patterns[i].type===type)
 return ids.find(i=>state.drills[i]>0&&state.drills[i]<patterns[i].order.length)??ids.find(i=>!state.mastered.includes(i))??ids[0]
}
export function attempt(state,id,stitch){
 const {order}=patterns[id],n=state.drills[id]
 if(n===order.length||order[n]!==stitch)return false
 state.drills[id]++
 if(n+1<order.length)return 'next'
 if(state.mastered.includes(id))return 'repeat'
 state.mastered.push(id)
 return 'first'
}
function symbol(k){
 const path=stitches[k][3]
 return `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${path}" stroke="currentColor" stroke-width="5.5"/><path transform="translate(0 -1)" d="${path}" stroke="#fff" opacity=".36" stroke-width="1.5"/></svg>`
}
function swatches(){
 const swatch=(x,y,r,color)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect width="100" height="94" fill="${color}" rx="12"/>${Array.from({length:42},(_,i)=>`<g transform="translate(${i%7*13.5+4} ${Math.floor(i/7)*14.5+4})"><path d="M1 2Q1 8 6 13Q11 8 11 2" stroke="#3d2a1c" opacity=".28" stroke-width="5"/><path d="M1 1Q1 7 6 12Q11 7 11 1" stroke="#ffeed9" opacity=".56" stroke-width="3"/></g>`).join('')}</g>`
 return `<svg viewBox="0 0 196 132" class="swatches" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${swatch(8,32,-16,'#48836d')}${swatch(84,8,12,'#db7b53')}<path d="M162 119Q182 132 188 117T170 108Q174 123 195 121" stroke="#bf613e" stroke-width="4"/></svg>`
}
export function invitation(s){
 const i=recommended(s)
 return `<button type="button" data-act="drill:${i}" class="invite">${swatches()}<span><small>${s.mastered.length} / ${patterns.length} desen</small><strong>Desen provası</strong><span>İlmekleri seç, deseni tamamla.</span></span><span class="play">${icon('play',16,true)}</span></button>`
}
function instructions(row,index){
 let offset=0
 return row.match(/(.)\1*/gu).map(group=>{
  const start=offset
  offset+=group.length
  const label=group.length+' '+stitches[group[0]][0].toLocaleLowerCase('tr-TR')
  const active=index>=start&&index<offset
  return `<span ${active?'aria-current="step"':''}>${label}</span>`
 }).join(' ')
}
function chart(p,n,left,fresh){
 return `<div class="chart" style="--rows:${p.rows.length}" aria-hidden="true">${p.rows.map((row,r)=>{
  const rev=reverseRow(r,left)
  return `<div class="line ${rev?'rtl':''} ${Math.floor(n/p.width)===r?'active':''}"><b>${r+1}</b>${[...row].map((k,j)=>{
   const index=r*p.width+j
   return `<span class="${index<n?'placed k'+k:index===n?'target':''} ${index===n-1&&fresh?'fresh':''}">${index<n?symbol(k):index===n?(rev?'←':'→'):''}</span>`
  }).join('')}</div>`
 }).join('')}</div>`
}
export function rehearsal(s,id,handSwitch,fresh=false,returnTo=null){
 const p=patterns[id],n=s.drills[id],done=n===p.order.length
 const r=Math.floor(n/p.width),rev=reverseRow(r,s.left)
 const keys=p.type?'SYİ':'DT'
 const current=p.order[n],earned=s.mastered.includes(id)
 const next=patterns.findIndex((q,k)=>!s.mastered.includes(k)&&q.type===p.type)
 const peers=patterns.map((q,i)=>q.type===p.type?i:-1).filter(i=>i>=0)
 const after=next<0?peers[(peers.indexOf(id)+1)%peers.length]:next
 return `<section class="practice">
 <div class="row heading"><button class="link" data-act="${returnTo===null?'learn':'backRecipe:'+returnTo}">${returnTo===null?'Derslere dön':'Tarife dön'}</button>${handSwitch}</div>
 <div class="split"><section class="panel sample">
 <div class="row"><span class="kicker">${icon(p.type?'hook':'needles',18)} Desen provası</span><b>${n} / ${p.order.length}</b></div>
 <h1>${p.name}</h1><progress aria-label="Tamamlanan ilmekler" value="${n}" max="${p.order.length}"></progress>
 <div class="weave">
 ${chart(p,n,s.left,fresh)}
 <div class="directions" role="status">${done?'Tüm sıralar tamamlandı':`${r+1}. sıra · ${n%p.width+1}. ilmek · ${rev?'Sağdan sola':'Soldan sağa'}`}</div></div>
 ${done?`<div class="earned">${icon('yarn',34)}<b>${fresh==='first'?'+20 yün puanı':'Desen tamamlandı'}</b></div>
 <p>${p.tip}</p><div class="chips"><button class="btn" data-act="drill:${after}">${patterns[after].name} desenine geç</button>
 <button class="soft" data-act="resetDrill">Tekrar ör</button></div>`:
 `<div class="recipe">${instructions(p.rows[r],n%p.width)}</div>
 <div class="choices">${[...keys].map(k=>`<button data-act="choose:${k}" class="k${k}">${symbol(k)}${stitches[k][0]}</button>`).join('')}</div>
 <div class="row drilltools"><button class="link" data-act="undoDrill" ${n?'':'disabled'}>Geri al</button><button class="link" data-act="hintDrill">İpucu</button></div>
 <div id="clue" role="status" hidden></div>
 <button class="link retry" data-act="lesson:${stitches[current][1]}" hidden>Hareketi izle</button>
 <p class="hint">${n===0?'En alt sıradan başla. Okun olduğu kutu için altı çizili gruba bak ve ilmeğini seç.':n%p.width===0?'Sırayı bitirdin. Örgüyü çevir ve okun gösterdiği yönde devam et.':'Her seçim bir ilmek ekler.'} ${earned?'Bu desenin puanını aldın.':'İlk tamamlamada +20 yün puanı.'}</p>`}
 </section>
 <div><h2>Desen defterin</h2><p>Şema, yaptığın işlemleri örme sırasıyla gösterir. ${p.type?'Dönüş zincirlerini saymıyoruz.':'Arka yüzde de bastığın ilmeğin simgesini görürsün.'}</p>
 ${[p.type,1-p.type].map(type=>`<details ${type===p.type?'open':''}><summary>${type?'Tığ işi':'Şiş örgüsü'}</summary><div class="book">${patterns.map((q,i)=>q.type!==type?'':`<button data-act="drill:${i}" ${i===id?'aria-current="true"':''}><strong>${q.name}</strong><span>${s.mastered.includes(i)?icon('check',16)+' Kazanıldı':s.drills[i]?s.drills[i]+' / '+q.order.length+' ilmek':q.rows.length+' sıra'}</span></button>`).join('')}</div></details>`).join('')}
 </div></div></section>`
}
