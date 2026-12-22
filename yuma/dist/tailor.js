// All measurements refer to a washed 10 × 10 cm swatch in the chosen stitch.
const fields={width:[3,250],length:[3,400],stitches:[2,100],rows:[2,150],weight:[0,100],ball:[1,1000],band:[0,60],tool:[0,1],palette:[0,2]}
export const templates=[['Atkım',20,150],['Bardak altlığım',10,10],['Diz battaniyem',90,120],['Mutfak bezim',24,24]]
export function needsPlus(p,list){
 return list.length>0||p.band>0
}
const palettes=[
 [['Çam','#265846'],['Keten','#e9d7b1']],
 [['Vişne','#89394c'],['Gül','#f2b9ad']],
 [['Gece','#284568'],['Deniz','#8bc7c1']]
]
export function measure(p){
 if(p?.kind==='manual'){
  if(!Number.isInteger(p.total)||p.total<1||p.total>9999||!Array.isArray(p.lines)||p.lines.length>Math.min(48,p.total)||
    !p.lines.every(x=>typeof x==='string'&&x.trim()&&x.length<=200)||p.lines.join('\n').length>2400)return null
  return {total:p.total}
 }
 if(p?.kind!==undefined)return null
 if(!p||!Object.entries(fields).every(([k,[min,max]])=>Number.isInteger(p[k])&&p[k]>=min&&p[k]<=max))return null
 const count=Math.round(p.width*p.stitches/10),total=Math.round(p.length*p.rows/10)
 if(count<2||total<2||p.band>=total)return null
 const period=p.band*2
 const first=p.band?Math.floor(total/period)*p.band+Math.min(total%period,p.band):total
 const grams=n=>Math.ceil(count*n*p.weight*11/(10*p.stitches*p.rows))
 const yarn=[first,total-first].filter(Boolean).map((n,i)=>({color:palettes[p.palette][i][0],grams:grams(n),balls:Math.ceil(grams(n)/p.ball)}))
 return {count,total,yarn}
}
export function validPDF(pdf){
 return pdf!==null&&typeof pdf==='object'&&typeof pdf.id==='string'&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(pdf.id)&&Number.isInteger(pdf.page)&&pdf.page>=1&&pdf.page<=500
}
function validCounter(c){
 return c&&typeof c==='object'&&Number.isSafeInteger(c.id)&&c.id>=1&&c.id<=1e9&&
  typeof c.name==='string'&&c.name.trim().length>0&&c.name.length<=28&&
  Number.isInteger(c.value)&&c.value>=0&&c.value<=9999&&
  Number.isInteger(c.cycle)&&(c.cycle===0||(c.cycle>=2&&c.cycle<=200))&&
  typeof c.linked==='boolean'
}
export function validNotebook(list){
 return Array.isArray(list)&&list.length<=24&&list.every(p=>{
  const m=measure(p)
  if(!m||p.recent!==undefined&&typeof p.recent!=='boolean')return false
  if(p.pdf!==undefined&&!validPDF(p.pdf))return false
  if(p.timerSec!==undefined&&(!Number.isInteger(p.timerSec)||p.timerSec<0||p.timerSec>59))return false
  const counters=p.counters===undefined?[]:p.counters
  if(!Array.isArray(counters)||counters.length>6||!counters.every(validCounter)||new Set(counters.map(c=>c.id)).size!==counters.length)return false
  const cues=p.cues===undefined?[]:p.cues
  if(!Array.isArray(cues)||cues.length>20||!cues.every(c=>Number.isInteger(c?.at)&&c.at>=1&&c.at<=m.total&&typeof c.text==='string'&&c.text.trim()&&c.text.length<=100)||new Set(cues.map(c=>c.at)).size!==cues.length)return false
  return typeof p.title==='string'&&p.title.trim()&&p.title.length<=36&&typeof p.note==='string'&&p.note.length<=500&&Number.isInteger(p.row)&&p.row>=0&&p.row<=m.total
 })
}
export function readPattern(data){
 const p={title:String(data.get('title')||'').trim(),row:0,note:''}
 for(const k of Object.keys(fields))p[k]=data.get(k)===''&&k!=='weight'?NaN:Number(data.get(k))
 return p
}
const fabric=p=>{
 const [a,b]=palettes[p.palette],h=p.band?Math.min(42,4+p.band*2):0
 return '<div class="swatch" aria-hidden="true" style="--a:'+a[1]+';--b:'+(h?b[1]:a[1])+';--h:'+(h||10)+'px"></div>'
}
export function estimate(p){
 const m=measure(p)
 if(!m)return 'Ölçüleri kontrol et. En az iki ilmek ve iki sıra gerekli. Şerit boyu toplam sıradan kısa olmalı.'
 return fabric(p)+'<b>'+(m.count+p.tool)+(p.tool?' zincir':' ilmek')+' · '+m.total+' sıra</b><br>'+
 (p.weight?m.yarn.map(x=>x.color+' · '+x.grams+' g ≈ '+x.balls+' yumak').join('<br>'):'İp hesabı için örneğini tart.')+
 (p.weight?'<br><small>%10 pay dahil yaklaşık tüketim</small>':'')
}
export function editor(){
 const input=(key,label,n)=>'<label>'+label+'<input type="number" inputmode="numeric" name="'+key+'" min="'+fields[key][0]+'" max="'+fields[key][1]+'" value="'+n+'" '+(key==='weight'?'':'required')+'></label>'
 return `<form class="tailor" data-form="tailor">
 <div class="chips" aria-label="Hazır ölçüler">${templates.map(([name],i)=>'<button class="soft" type="button" data-act="preset:'+i+'">'+name+'</button>').join('')}</div>
 <label>Proje adı<input name="title" required maxlength="36" value="Atkım"></label>
 <label>Örgü tekniği<select name="tool"><option value="0">Şiş · Haraşo</option><option value="1">Tığ · Sık iğne</option></select></label>
 <div class="pair">${input('width','En (cm)',20)}${input('length','Boy (cm)',150)}</div>
 <h3>10 × 10 cm örneğin</h3><p>Aynı ip ve teknikle ördüğün parçayı yıkayıp kurut. Ortadaki 10 cm’de ilmekleri ve sıraları say. Haraşoda bir diş iki sıradır.</p>
 <div class="pair">${input('stitches','İlmek',18)}${input('rows','Sıra',26)}
 ${input('weight','10 × 10 cm (g)','')}${input('ball','Yumak (g)',100)}</div>
 <label>Renkler<select name="palette">${palettes.map((a,i)=>'<option value="'+i+'">'+a[0][0]+' ve '+a[1][0]+'</option>').join('')}</select></label>
 ${input('band','Şerit başına sıra · 0 tek renk',0)}
 <small>İkinci renk için şerit uzunluğunu 1–60 sıra arasında seç. Tek renkli ilk proje ücretsiz. İki renkli şeritler ve ek projeler Plus ile.</small>
 <output id="estimate" aria-live="polite"></output><div id="tailorError" aria-live="polite"></div>
 <button id="createCustom" class="btn full">Tarifimi oluştur</button></form>`
}
export function instruction(p){
 const {count,total}=measure(p)
 if(p.row===total)return p.tool?'İpi kes, son halkadan geçir ve uçları gizle.':'İlmekleri gevşekçe kapat ve uçları gizle.'
 const swap=p.band&&p.row&&p.row%p.band===0
 const color=palettes[p.palette][p.band?Math.floor(p.row/p.band)%2:0][0]
 const prep=p.row===0?(p.tool?(count+1)+' zincir çek. Tığdan ikinci zincire bat. ':count+' ilmek at. '):p.tool?'Bir dönüş zinciri çek ve dön. Dönüş zincirini sayma. ':'Örgüyü çevir. '
 return (swap?'Renk değiştir. ':'')+color+' ip · '+prep+count+(p.tool?' sık iğne yap.':' ilmeği düz ör.')+
 (p.band&&p.row+p.band-p.row%p.band<total?' Renk değişimine '+(p.band-p.row%p.band)+' sıra kaldı.':'')
}
