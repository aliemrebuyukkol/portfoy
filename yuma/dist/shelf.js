import {projects,types,lessons} from './catalog.js'
import {patterns} from './rehearsal.js'
import {icon} from './art.js'

export const shelves={all:'Tümü',ongoing:'Devam',favorites:'Favoriler',done:'Bitenler'}
export const levels=['İlk projem','Başlangıç','Kolay','Orta','İleri']
export const groups=[...new Set(projects.map(p=>p.group))].sort((a,b)=>a.localeCompare(b,'tr'))
export const choices=()=>({type:'',group:'',level:'',time:'',order:'',guided:false})
const folds=s=>s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim()
// Include the unsuffixed noun when a Turkish possessive changes its final consonant.
const aliases={'çileği':'çilek','armudu':'armut','kabağı':'kabak balkabağı balkabak','yaprağı':'yaprak','bandı':'bant','ayracı':'ayraç','altlığı':'altlık','cebi':'cep','atkısı':'atkı','yastığı':'yastık','kesesi':'kese','zarfı':'zarf'}
const roots=name=>name.toLocaleLowerCase('tr-TR').split(' ').map(word=>aliases[word]??'').join(' ')
const keywords=projects.map(p=>folds([p.name,roots(p.name),p.group.includes(' ve ')?'':p.group,p.design,p.repeat?'şema desenli motif':'',p.level,types[p.type],p.tools,patterns[p.sample]?.name,...p.lessons.map(i=>lessons[i].name)].join(' ')))
const featured=[10,11,78,87,68,75,74,71,95,106,60,63,61,64,62,65,48,58,54,12,53,55,56,34,30,14,39,21,0,6,38,31]
const ordered=[...featured,...projects.map((_,i)=>i).filter(i=>!featured.includes(i))]
export function results(s,filter,q,options){
 const normalized=folds(q).replaceAll('haraso','harosa')
 const guidedPhrase=/\b(?:tek tek(?: or)?|ilmek ilmek)\b/
 const guided=options.guided||guidedPhrase.test(normalized)
 const terms=normalized.replace(guidedPhrase,'').trim().split(' ')
 const matches=ordered.filter(i=>{
  const w=s.work[i],p=projects[i]
  if(guided&&!p.sequence)return false
  if(filter==='ongoing'&&(!w||w.ended)||filter==='done'&&!w?.ended||filter==='favorites'&&!s.saved.includes(i))return false
  if(options.type!==''&&p.type!==Number(options.type)||options.group&&p.group!==options.group)return false
  if(options.level&&p.level!==options.level||options.time&&p.minutes>+options.time)return false
  return terms.every(word=>word==='tig'?p.type===1:word==='sis'?p.type===0:keywords[i].includes(word))
 })
 if(options.order==='time')matches.sort((a,b)=>projects[a].minutes-projects[b].minutes)
 if(options.order==='level')matches.sort((a,b)=>levels.indexOf(projects[a].level)-levels.indexOf(projects[b].level))
 if(options.order==='name')matches.sort((a,b)=>projects[a].name.localeCompare(projects[b].name,'tr'))
 return matches
}
export const activeCount=o=>Object.values(o).filter(Boolean).length
const entries=list=>list.map(x=>[x,x])
export function controls(o){
 function menu(key,title,items){
  return '<label>'+title+'<select data-shelf="'+key+'">'+items.map(([v,t])=>'<option value="'+v+'"'+(v===o[key]?' selected':'')+'>'+t+'</option>').join('')+'</select></label>'
 }
 return '<div class="shelfTools">'+
 menu('type','Teknik',[['','Tümü'],['0',types[0]],['1',types[1]]])+
 menu('group','Kategori',[['','Tümü'],...entries(groups)])+
 menu('level','Seviye',[['','Tümü'],...entries(levels)])+
 menu('time','En fazla',[['','Her süre'],['30','30 dakika'],['60','1 saat'],['120','2 saat'],['240','4 saat']])+
 menu('order','Sıralama',[['','Önerilen'],['time','En kısa'],['level','En kolay'],['name','Ada göre']])+
 '<button class="soft" data-act="hideOptions">Sonuçları gör</button></div>'
}
export const goalName=(p,n)=>p.labelAt?.(n)??'ilmek'
export function lessonFor(p,n){
 if(p.at)return p.at(n)
 const text=p.work(n)
 if(p.type){
  if(text.includes('yarım trabzan'))return 12
  if(text.includes('ikili trabzan'))return 8
  return 7
 }
 if(text.includes('birlikte düz'))return 11
 if(text.includes('ters')&&(!text.includes('düz')||text.includes('ters, 1 düz')))return 3
 return 2
}
export function target(p,n){
 return (p.countAt?.(n)??p.count)+' '+goalName(p,n)
}
export const chapter=(p,n)=>n+'. '+p.unit
export function browseRow(p,n){
 return '<strong>'+chapter(p,n)+' · '+target(p,n)+'</strong><p>'+p.work(n)+'</p>'
}
export function previewRows(p,total){
 return '<details class="peek"><summary>Tarifi baştan sona incele</summary><p class="hint">İlerleme kaydetmeden adımlara bak.</p>'+
 '<label>1 – '+total+' '+p.unit+'<input aria-label="Tarifte gezin" data-peek="'+projects.indexOf(p)+'" type="range" min="1" max="'+total+'" value="1"></label>'+
 '<div id="peekRow" aria-live="polite">'+browseRow(p,1)+'</div><b>Bitirme</b><p>'+p.end+'</p></details>'
}
export function gaugeText(p){
 if(!p.gauge)return ''
 return '<p><b>10 × 10 cm örnek</b> · '+p.gauge[0]+' ilmek × '+p.gauge[1]+' sıra</p>'+
 '<p class="hint">Önce aynı desenle küçük bir deneme ör. 10 cm’de daha çok ilmek sayıyorsan daha kalın, daha az sayıyorsan daha ince bir '+(p.type?'tığ':'şiş')+' ile tekrar dene. Ölçüler hedef değerdir.</p>'
}
const glossary=[
 ['İlmek kaydırma','Tığı belirtilen yere batır. İpi yakalayıp hem örgünün içinden hem de tığdaki halkadan tek harekette geçir.'],
 ['Dönüş zinciri','Yeni sıraya yükseklik kazandırmak için çekilen zincir. Bu tariflerde ilmek sayısına katılmaz.'],
 ['Tur','Daire etrafında bir kez ilerle. Tur başını işaretle. Kapama için yaptığın kaydırmayı sayma.'],
 ['Artırma','Aynı tabana iki ilmek örerek bir ilmek kazan.'],
 ['Dolama','İpi şişin üzerinden geçirerek yeni bir halka yap. Sonraki sırada bu halkayı da ör.'],
 ['İki birlikte düz','İki ilmeğin ön bacaklarına birlikte girip tek düz ilmek olarak ör. İlmek sayısı bir azalır.'],
 ['Saç örgüsü','Bir grup ilmeği yardımcı şişte beklet. Sonraki grubu ör, sonra bekleyenleri ör. Şişi önde tutunca örgü sola çaprazlanır.'],
 ['Gizli dikiş','Kenarları yan yana getir. İlk ilmeğin yanındaki yatay ipleri iki kenardan sırayla iğneye al. Birkaç geçişte bir hafifçe çek.']
]
export function terms(p){
 if(p.counts)return '<details><summary>Küçük sözlük</summary><p><b>V</b> · Örgünün üst kenarındaki iki eğik tel bir V oluşturur. Her V bir ilmek.</p><p><b>İşaret</b> · İlk sık iğneye farklı renk bir ip geçir. Tur bitince bu ipi çıkarıp yeni turun ilk sık iğnesine tak.</p><p><b>İlmek kaydırma</b> · Tığı belirtilen yere batır. İpi yakala, hem giriş yerinden hem de tığdaki halkadan tek harekette geçir.</p><p><b>Spiral</b> · Tur bitince işareti yeni turun ilk sık iğnesine taşı. Araya zincir veya kaydırma ekleme.</p><p><b>Artırma</b> · Aynı yere iki sık iğne ör.</p><p><b>Eksiltme</b> · Yan yana iki ilmekten birer halka çıkar, üç halkayı birlikte kapat.</p></details>'
 return '<details><summary>Küçük sözlük</summary>'+glossary.slice(p.type?0:4,p.type?4:8).map(([t,d])=>'<p><b>'+t+'</b> · '+d+'</p>').join('')+'</details>'
}
export function practiceLink(p){
 const sample=patterns[p.sample]
 return sample?'<button data-act="trySample:'+projects.indexOf(p)+'" class="sampleLink">'+icon('play',16,true)+'<span>Deseni dene · '+sample.name+'</span></button>':''
}
