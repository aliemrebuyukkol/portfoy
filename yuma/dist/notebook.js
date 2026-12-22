import {projectTools} from './supplies.js'
import {measure,estimate,instruction} from './tailor.js'
import {icon} from './art.js'

const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(action,text)=>'<button type="button" class="link" data-act="'+action+'">'+text+'</button>'
export function manualPattern(data){
 const title=String(data.get('title')||'').trim()
 const total=Number(data.get('target'))
 const lines=String(data.get('lines')||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
 return {kind:'manual',title,total,lines,note:'',row:0}
}
export function manualForm(p){
 return `<form class="tailor" data-form="manual">
 <label>Proje adı<input required maxlength="36" name="title" value="${safe(p?.title||'')}" placeholder="Örneğin, Mavi’nin beresi"></label>
 <label>Toplam sıra<input type="number" name="target" required min="${Math.max(1,p?.row||0)}" max="9999" inputmode="numeric" value="${p?.total||''}" placeholder="80"></label>
 <label>Tekrar eden desen (isteğe bağlı)<textarea name="lines" maxlength="2400" rows="5" placeholder="Tüm ilmekleri düz ör.&#10;Tüm ilmekleri ters ör.">${safe(p?.lines.join('\n')||'')}</textarea></label>
 <small>Her satıra bir sıra yaz. Son satırdan sonra ilkine dönülür. Sadece sayaç istiyorsan boş bırak.</small>
 <output id="repeatPreview" aria-live="polite"></output>
 <div id="tailorError" aria-live="polite"></div>
 <button id="createCustom" class="btn full">${p?'Değişiklikleri kaydet':'Sayacı başlat'}</button></form>`
}
export function repeatSummary(p){
 if(!measure(p))return '1–9999 sıra seç. En fazla 48 satır, her satırda 200 karakter kullan. Desen toplam sırayı aşamaz.'
 if(!p.lines.length)return p.total+' sıralık serbest sayaç'
 const extra=p.total%p.lines.length
 return p.lines.length+' sıralık desen · '+Math.floor(p.total/p.lines.length)+' tam tekrar'+(extra?' + '+extra+' sıra':'')
}
export function resumeIndex(list){
 const pinned=list.findIndex(p=>p.recent&&p.row<measure(p).total)
 return pinned>=0?pinned:list.findIndex(p=>p.row<measure(p).total)
}
export function currentStep(p){
 const {total}=measure(p)
 const manual=p.kind==='manual',done=p.row===total
 const n=manual?p.lines.length:p.band*2
 const offset=n?p.row%n:0
 const label=done?'Tüm sıralar tamam':n?(Math.floor(p.row/n)+1)+'. tekrar · '+(offset+1)+' / '+n:'Kalan '+(total-p.row)+' sıra'
 const text=manual?(done?'Son sırayı da tamamladın. Parçanı kontrol edip ip uçlarını gizle.':p.lines[offset]||'Tarifindeki '+(p.row+1)+'. sırayı ör.'):instruction(p)
 const next=manual&&n&&p.row+1<total?p.lines[(offset+1)%n]:''
 return {label,text,next,done,total}
}
export function formatTimer(totalSeconds){
 const s=Math.max(0,Math.floor(totalSeconds||0))
 const h=Math.floor(s/3600),m=Math.floor((s%3600)/60),sec=s%60
 const pad=n=>String(n).padStart(2,'0')
 return h?h+':'+pad(m)+':'+pad(sec):pad(m)+':'+pad(sec)
}
export function totalProjectSeconds(p){
 return (p?.labor?.minutes||0)*60+(p?.timerSec||0)
}
export function timerBar(p,running=false,extraSec=0){
 const total=totalProjectSeconds(p)+extraSec
 return `<div class="timerBar${running?' live':''}">
  <div class="timerInfo">${icon('timer',19)}<span><small>${running?'Örgü süresi sayılıyor':'Toplam örme süresi'}</small><b id="timerClock">${formatTimer(total)}</b></span></div>
  <button type="button" class="${running?'btn':'soft'} timerBtn" data-act="toggleTimer">${icon(running?'pause':'play',16,true)} ${running?'Duraklat':'Süre tut'}</button>
 </div>`
}
export function stepCounter(c,delta){
 if(!c||!Number.isInteger(delta))return false
 const next=Math.max(0,Math.min(9999,c.value+delta))
 const changed=next!==c.value
 c.value=next
 return changed&&c.cycle>0&&delta>0&&c.value>0&&c.value%c.cycle===0
}
export function syncLinkedCounters(p,delta){
 const hits=[]
 for(const c of p.counters||[]){
  if(c.linked&&stepCounter(c,delta))hits.push(c)
 }
 return hits
}
export function addCounter(p,data){
 const list=p.counters??=[]
 if(list.length>=6)return 'En fazla 6 ek sayaç ekleyebilirsin.'
 const name=String(data.get('name')||'').trim()
 const rawCycle=String(data.get('cycle')??'').trim()
 const cycle=rawCycle===''||rawCycle==='0'?0:Number(rawCycle)
 const linked=data.has('linked')
 if(!name||name.length>28)return 'Sayaç adı 1–28 karakter olmalı.'
 if(!Number.isInteger(cycle)||(cycle!==0&&(cycle<2||cycle>200)))return 'Tekrar döngüsü 0 (serbest) veya 2–200 arası olmalı.'
 const id=Math.max(0,...list.map(c=>c.id))+1
 list.push({id,name,value:0,cycle,linked})
 return ''
}
export function counterForm(){
 return `<form class="tailor" data-form="subCounter">
  <div class="chips" aria-label="Hazır sayaçlar">
   <button type="button" class="soft" data-act="subPreset:0">4 sıra tekrarı</button>
   <button type="button" class="soft" data-act="subPreset:1">6 sıra burgu</button>
   <button type="button" class="soft" data-act="subPreset:2">Kol eksiltmesi</button>
  </div>
  <label>Sayaç adı<input name="name" required maxlength="28" placeholder="Örneğin, Burgu tekrarı"></label>
  <label>Tekrar döngüsü (isteğe bağlı, 0 = serbest)<input type="number" name="cycle" inputmode="numeric" min="0" max="200" value="0"></label>
  <label class="check"><input type="checkbox" name="linked" checked> Ana sıra sayacına bağla</label>
  <small>Bağlı sayaçlar “Sırayı bitirdim” dediğinde otomatik ilerler ve döngü tamamlanınca seni uyarır.</small>
  <p id="error" role="alert"></p>
  <button class="btn full">Sayaç ekle</button>
 </form>`
}
export function subCountersPanel(p){
 const list=p.counters||[]
 const cards=list.map(c=>{
  const inCycle=c.cycle?(c.value===0?0:((c.value-1)%c.cycle)+1):c.value
  const doneCycles=c.cycle?Math.floor(c.value/c.cycle):0
  const hit=c.cycle&&c.value>0&&c.value%c.cycle===0
  const display=c.cycle?inCycle+' / '+c.cycle:String(c.value)
  const meta=c.cycle?doneCycles+' tekrar · '+(c.linked?'Ana sayaca bağlı':'Bağımsız'):(c.linked?'Ana sayaca bağlı':'Serbest sayaç')
  return `<div class="subCounter${hit?' hit':''}">
   <div class="subMeta">
    <div class="subHead"><strong>${safe(c.name)}</strong>${c.linked?'<span class="subLinkBadge">'+icon('link',13)+' Bağlı</span>':''}</div>
    <small>${meta}</small>
   </div>
   <div class="subControls">
    <button type="button" class="round soft" data-act="subStep:${c.id}:-1" aria-label="${safe(c.name)} azalt" ${c.value?'':'disabled'}>${icon('minus',17)}</button>
    <b class="subVal">${display}</b>
    <button type="button" class="round btn" data-act="subStep:${c.id}:1" aria-label="${safe(c.name)} artır">${icon('plus',17)}</button>
    <button type="button" class="round" data-act="subReset:${c.id}" aria-label="${safe(c.name)} sıfırla" title="Sıfırla" ${c.value?'':'disabled'}>${icon('reset',16)}</button>
    <button type="button" class="round" data-act="subLink:${c.id}" aria-label="Ana sayaca bağla" title="${c.linked?'Bağlantıyı kes':'Ana sayaca bağla'}" aria-pressed="${c.linked}">${icon('link',16)}</button>
    <button type="button" class="round" data-act="subDrop:${c.id}" aria-label="${safe(c.name)} sil" title="Sil">${icon('close',16)}</button>
   </div>
  </div>`
 }).join('')
 return `<section class="subCounters" aria-label="Ek sayaçlar">
  <div class="row"><h3>Ek sayaçlar${list.length?' · '+list.length:''}</h3>${list.length<6?'<button type="button" class="soft subAddBtn" data-act="newSubCounter">'+icon('plus',16)+' Sayaç ekle</button>':''}</div>
  ${list.length?cards:'<p class="hint">Burgu tekrarı, kol eksiltmesi veya renk şeritleri için ana sayaca bağlı ek sayaçlar oluştur.</p>'}
 </section>`
}
export function counterPanel(p,i,speech,focus=false){
 const {label,text,next,done,total}=currentStep(p)
 const cue=p.cues?.find(c=>c.at===p.row+1)
 const pct=Math.floor(100*p.row/total)
 const linked=(p.counters||[]).filter(c=>c.linked)
 const linkedStrip=linked.length?`<div class="linkedStrip">${linked.map(c=>{
  const inCycle=c.cycle?(c.value===0?0:((c.value-1)%c.cycle)+1):c.value
  const hit=c.cycle&&c.value>0&&c.value%c.cycle===0
  return `<span class="linkedPill${hit?' hit':''}">${icon('link',12)} ${safe(c.name)}: <b>${c.cycle?inCycle+'/'+c.cycle:c.value}</b></span>`
 }).join('')}</div>`:''
 return `<div class="loomPanel${done?' finished':''}${focus&&!done?' tapCount':''}" ${focus&&!done?'data-act="advanceCustom:'+i+'" role="button" tabindex="0" aria-label="Sırayı ilerletmek için dokun"':''}>
 <div class="row"><span>${label}</span>${focus?'':speech}</div>
 <div id="spoken" aria-live="polite" aria-atomic="true">
 <div class="loomNumber">${done?icon('check',44):p.row+1}<span>${done?'Bitti':'. sıra'}</span></div>
 ${cue?'<div class="cueNow">'+icon('mark',18)+' '+safe(cue.text)+'</div>':''}
 <p>${safe(text)}</p></div>
 ${linkedStrip}
 ${next?'<div class="following">Sırada · '+safe(next)+'</div>':''}
 <div class="row"><small>${p.row} / ${total} tamamlandı</small><small>%${pct}</small></div>
 <progress value="${p.row}" max="${total}" aria-label="Tamamlanan sıra"></progress>
 ${focus&&!done?'<small class="tapHint">Kartın herhangi bir yerine dokunarak sırayı ilerlet</small>':''}</div>
 <div class="loomActions"><button class="soft" data-act="undoCustom:${i}" aria-label="Bir sıra geri al" ${p.row?'':'disabled'}>${icon('minus')}</button>
 ${done?'<button class="btn" data-act="book">Defterime dön</button>':'<button class="btn rowStep" data-act="advanceCustom:'+i+'">'+icon('check')+' Sırayı bitirdim</button>'}</div>
 <div class="row">${link('jumpCustom','Sayacı düzelt')}${done?'':link('cueCustom',icon('mark',17)+' Sıraya not ekle')}</div>`
}
export function cuesList(p){
 const list=p.cues||[]
 return list.length?'<h3>Sıra notlarım</h3>'+list.map(c=>'<button class="cueItem" data-act="cueCustom:'+c.at+'"><b>'+c.at+'. sıra</b><span>'+safe(c.text)+'</span>'+icon('edit',17)+'</button>').join(''):''
}
export function pdfControls(p){
 return `<div class="pdfBar">
 <button class="soft" data-act="pdfRead">${icon('book',18)} ${p.pdf?'PDF’yi aç · Sayfa '+p.pdf.page:'PDF tarif ekle'}</button>
 ${p.pdf?link('pdfOptions','Düzenle'):''}</div>`
}
export function projectPage(p,i,speech,focus,native=false,timerRunning=false,extraSec=0){
 const manual=p.kind==='manual'
 return `<section class="loom">
 <div class="row"><small>${manual?'KENDİ TARİFİM':p.tool?'TIĞ · SIK İĞNE':'ŞİŞ · HARAŞO'}</small>
 <button class="soft" data-act="focus" aria-pressed="${focus}">${icon('expand',17)} ${focus?'Odaktan çık':'Odak'}</button></div>
 <h1>${safe(p.title)}</h1>
 ${native?'<div id="pdfTools">'+pdfControls(p)+'</div>':''}
 <div id="loomPanel">${counterPanel(p,i,speech,focus)}</div>
 <div class="loomNotes">
 <div id="timerBox">${timerBar(p,timerRunning,extraSec)}</div>
 <div id="subCounterBox">${subCountersPanel(p)}</div>
 <div id="projectTools">${projectTools(p)}</div><div id="cueList">${cuesList(p)}</div>
 <details><summary>${manual?'Desen ve tekrarlar':'Ölçüler ve ip hesabı'}</summary>
 ${manual?'<p>'+repeatSummary(p)+'</p><ol>'+p.lines.map(line=>'<li>'+safe(line)+'</li>').join('')+'</ol>'+link('editManual','Tarifi düzenle'):'<div class="swatchInfo">'+estimate(p)+'</div><small>'+p.width+' × '+p.length+' cm · 10 cm’de '+p.stitches+' ilmek / '+p.rows+' sıra</small>'}</details>
 <label>İp, şiş ve notlarım<textarea data-custom="${i}" maxlength="500" rows="3" placeholder="Şiş numarası, ip kodu…">${safe(p.note)}</textarea></label>
 ${link('removeCustom:'+i,'Projeyi sil')}</div></section>`
}
export function cueForm(p,at){
 const cue=p.cues?.find(c=>c.at===at)
 return `<form data-form="cue"><label>Sıra numarası<input type="number" name="at" required min="1" max="${measure(p).total}" inputmode="numeric" value="${at}" ${cue?'readonly':''}></label>
 <label>Bu sıraya gelince hatırlat<input name="cue" required maxlength="100" value="${safe(cue?.text||'')}" placeholder="Örneğin, düğme iliği aç"></label>
 <p id="error" role="alert"></p><button class="btn full">Notu kaydet</button>${cue?link('dropCue:'+at,'Notu kaldır'):''}</form>`
}
export function setCue(p,at,text,editing){
 const list=p.cues||[]
 if(!Number.isInteger(at)||at<1||at>measure(p).total||!text.trim()||text.length>100)return 'Sıra numarasını ve notunu kontrol et.'
 if(list.some(c=>c.at===at)&&editing!==at)return 'Bu sırada zaten bir not var. Sıra notlarımdan düzenleyebilirsin.'
 if(list.length>=20&&!list.some(c=>c.at===at))return '20 not kayıtlı. Önce bir not kaldır.'
 p.cues=[...list.filter(c=>c.at!==at),{at,text:text.trim()}].sort((a,b)=>a.at-b.at)
 return ''
}
