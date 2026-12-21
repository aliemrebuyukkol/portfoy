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
export function counterPanel(p,i,speech){
 const {label,text,next,done,total}=currentStep(p)
 const cue=p.cues?.find(c=>c.at===p.row+1)
 const pct=Math.floor(100*p.row/total)
 return `<div class="loomPanel${done?' finished':''}">
 <div class="row"><span>${label}</span>${speech}</div>
 <div id="spoken" aria-live="polite" aria-atomic="true">
 <div class="loomNumber">${done?icon('check',44):p.row+1}<span>${done?'Bitti':'. sıra'}</span></div>
 ${cue?'<div class="cueNow">'+icon('mark',18)+' '+safe(cue.text)+'</div>':''}
 <p>${safe(text)}</p></div>
 ${next?'<div class="following">Sırada · '+safe(next)+'</div>':''}
 <div class="row"><small>${p.row} / ${total} tamamlandı</small><small>%${pct}</small></div>
 <progress value="${p.row}" max="${total}" aria-label="Tamamlanan sıra"></progress></div>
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
export function projectPage(p,i,speech,focus,native=false){
 const manual=p.kind==='manual'
 return `<section class="loom">
 <div class="row"><small>${manual?'KENDİ TARİFİM':p.tool?'TIĞ · SIK İĞNE':'ŞİŞ · HARAŞO'}</small>
 <button class="soft" data-act="focus" aria-pressed="${focus}">${icon('expand',17)} ${focus?'Odaktan çık':'Odak'}</button></div>
 <h1>${safe(p.title)}</h1>
 ${native?'<div id="pdfTools">'+pdfControls(p)+'</div>':''}
 <div id="loomPanel">${counterPanel(p,i,speech)}</div>
 <div class="loomNotes"><div id="projectTools">${projectTools(p)}</div><div id="cueList">${cuesList(p)}</div>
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
