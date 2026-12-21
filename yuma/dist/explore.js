import {projects,types,lessons} from './catalog.js'
import {patterns} from './rehearsal.js'
import {groups} from './shelf.js'
import {icon} from './art.js'

// Each diagnosis links to an exercise or a real technique in the player.
const help=[
 ['Şiş örgüsü',[
  ['İlk sıra çok sıkı','Şişi ilmeğin içinden zor geçiriyorsan başlangıcı sıkmış olabilirsin. Beş ilmek at, her birini şişin kalın gövdesine taşıdıktan sonra ipi bırak. Beşi birlikte kayıyorsa yeniden başla.',1],
  ['Düzlerin arasında delik var','Düzden terse geçerken ipi şişin üzerinden geçirmek fazladan bir halka oluşturur. İlmekleri say. Bir tane fazlaysa hataya kadar geri ör ve ipi şişlerin arasından öne al.',3],
  ['Kenar her sırada genişliyor','Sıranın başında ipi geriye çok çekince ilk halkanın iki bacağı ayrı ilmek gibi görünür. İpi serbest bırak. İlk ilmeğin iki bacağına birlikte bak, yalnızca tek ilmek ör.',2],
  ['Lastik sütunları kaydı','Dönüşte sıranın ilk ilmeğine bak. V görüyorsan düz, küçük bir çıkıntı görüyorsan ters ör. Sekiz ilmekte iki sıra dene, sütunlar alt alta gelmeli.',10],
  ['Örgü içe kıvrılıyor','Düz yüzeyin kenarları kıvrılabilir. Yeni örnekte ilk ve son üç ilmeği her sırada düz ör. Altta ve üstte dört sıra haroşa bırak. İki parçayı yan yana yatır.',2],
  ['Kapatma kenarı esnemiyor','İlk dört ilmeği kapattıktan sonra kenarı hafifçe aç. Daralıyorsa kapatmayı geri al. İlmeği şişin ucunda sıkmadan gövdesinde bırakıp üzerinden geçir.',4]
 ]],
 ['Tığ işi',[
  ['Başlangıç zinciri büküldü','Zinciri düz bir zemine ser. Bütün V işaretlerini aynı yöne çevir. Halkaya birleştireceksen uçları yan yana getirip burgu olmadığını son kez kontrol et.',6],
  ['İlk sırada bir ilmek eksik','Sık iğneyle başlarken tığdaki halkayı sayma. 9 zincirde tığdan ikinci V’ye gir. Son zincir dahil 8 sık iğne olmalı.',7],
  ['Kenarlar daralıyor','Dönüş zincirini saymayan tariflerde ilk gerçek ilmeği ve son ilmeği işaretle. Dönüşte ilk işarete bat. Son işareti örmeden sırayı kapatma.',7],
  ['Trabzanın tepesinde boşluk','Tığı üstteki V’nin iki telinin altına geçir. Doladıktan sonra ipi çek. Üç halkayı önce ikişer ikişer kapat. Sonunda tığında tek halka kalır.',8],
  ['Yarım trabzanı sık iğneyle karıştırıyorum','İlk harekete bak. Yarım trabzanda batmadan önce ipi bir kez dola. Öne çektiğinde üç halkayı aynı anda geç. Sık iğnede başta dolama yok.',12],
  ['Daire dalgalanıyor','Turu düz zemine koy ve ilmekleri tarif hedefiyle karşılaştır. Fazladan artırdıysan işaretleyiciye dön. Her artırmada aynı tabana tam iki sık iğne yap.',13]
 ]],
 ['Ölçü ve malzeme',[
  ['Örneği nasıl ölçerim?','En az 14 cm genişliğinde bir parça ör. Kullanacağın yöntemle yıkayıp düz kurut. Ortadaki 10 cm boyunca ilmekleri, dikeyde sıraları say. Kenar kıvrımlarını hesaba katma.',null],
  ['Örneğim hedeften dar','10 cm içinde tariften daha çok ilmek varsa bir boy kalın araçla tekrar dene. İplik ve deseni aynı tutarak yalnız bir değişkeni değiştir. Kuruyan örneği yeniden ölç.',null],
  ['Örneğim hedeften geniş','10 cm içinde tariften az ilmek varsa daha ince araçla ikinci bir örnek ör. İki örneği aynı şekilde yıka, kurut ve cetveli bastırmadan karşılaştır.',null],
  ['İlmek sayısını ölçüye çevirmek','10 cm’de 20 ilmek varsa her santimetre 2 ilmek eder. 16 cm genişlik için 32 ilmek gerekir. Kenar payını ve desenin tekrar genişliğini ayrıca kontrol et.',null],
  ['Farklı ip kullanacağım','Etiketteki gramın yanında metreyi de oku. 100 gramda 200 metre gelen ipten 300 metre gerekiyorsa 150 gram gerekir. Yeni ipte de örgü örneğiyle ölçüyü doğrula.',null],
  ['Deseni ortalamak istiyorum','28 ilmeğin iki kenarında 2’şer ilmek ayır. Ortada 24 ilmek kalır. 8 ilmeklik üç tekrar tam sığar. Her tekrarın arasına bir işaretleyici koy.',null]
 ]],
 ['Bitirme ve bakım',[
  ['İp ucunu nereye gizlerim?','Yaklaşık 15 cm ip bırak. Ters yüzde aynı renkte birkaç ilmeğin izini takip et. Birkaç tel yana kayıp geri dön. Kumaşı esnetip büzülmediğini gör, sonra fazlayı kes.',9],
  ['Dikiş bir tarafta toplanıyor','İki kenarın önce uçlarını, sonra orta noktalarını eşleştir. Aralara da işaret koy. Her bölümde aynı sayıda kenar ilmeği yakala ve dikiş ipini fazla çekme.',null],
  ['Parçalar farklı boyda','Önce iki parçanın sıra sayısını kontrol et. Sayılar eşitse etiketin izin verdiği yöntemle nemlendir, aynı ölçüye yatır. Büyük farkı zorla gererek kapatmaya çalışma.',null],
  ['Püsküller aynı boyda değil','İpi aynı kartonun çevresine eşit sayıda sar. Yalnız bir kenardan kes. Takıp düğümü sıktıktan sonra uçları cetvel hizasında düzelt.',null],
  ['Köşeler kalkıyor','Dört köşeyi sırayla karşı köşesiyle eşleştir. Kenar uzunluklarını karşılaştır. Nemli parçayı havluya yatırıp önce köşeleri, sonra kenar ortalarını sabitle.',null],
  ['Yıkamada şekli nasıl korurum?','İpliğin bakım etiketini uygula. Önce küçük örneği yıka ve renk verip vermediğine bak. Suyunu burmadan havluyla al. Islak parçayı omuzlarından asmak yerine düz kurut.',null]
 ]]
]
export const adviceCount=help.reduce((n,[,items])=>n+items.length,0)
const guided=projects.filter(p=>p.sequence).length
export function totals(interactive=false){
 const items=[['discover',projects.length,'tarif'],['motifs',patterns.length,'desen'],['learn',lessons.length,'teknik'],['advice',adviceCount,'ipucu']]
 const tag=interactive?'button':'span'
 return `<div class="contentTotals">${items.map(([action,n,label])=>`<${tag} ${interactive?'type="button" data-act="'+action+'"':''}><b>${n}</b>${label}</${tag}>`).join('')}</div>`
}
export function explore(){
 const packs=[
 ['newCharts','Desenli parçalar',projects.filter(p=>p.repeat).length,[78,87,88]],
 ['quickSet','30 dk ve altı',projects.filter(p=>p.minutes<=30).length,[10,11,68]],
 ['guidedSet','İlmek ilmek',guided,[75,71,60]],
 ['allGroups','Tüm kategoriler',groups.length,[54,61,2]]
 ]
 return `<section class="explore"><h2>Yuma kütüphanesi</h2>
 <div class="packRail">${packs.map(([id,label,n,ids])=>`<button type="button" data-act="${id}"><span>${ids.map(i=>`<img loading="lazy" src="assets/${projects[i].photo}.webp" alt="">`).join('')}</span><strong>${label}</strong><small>${n} ${id==='allGroups'?'kategori':'tarif'} →</small></button>`).join('')}</div></section>`
}
export function advice(){
 return help.map(([title,items])=>`<h3>${title}</h3>${items.map(([q,a,l])=>`<details class="adviceEntry" data-indexed><summary>${q}</summary><p>${a}</p>${l===null?'':`<button type="button" data-act="lesson:${l}" class="soft">${icon('play',15)} ${lessons[l].name}</button>`}</details>`).join('')}`).join('')
}
export function patternIndex(s){
 return [s.track,1-s.track].map(type=>`<h3>${types[type]} · ${patterns.filter(p=>p.type===type).length}</h3><div class="swatchIndex">${patterns.map((p,i)=>{
  if(type!==p.type)return ''
  const item=projects.find(x=>x.repeat&&x.sample===i)
  const mark=s.mastered.includes(i)?'Tamamlandı':s.drills[i]?s.drills[i]+' / '+p.order.length+' ilmek':p.width+' × '+p.rows.length
  return `<button type="button" data-indexed data-act="drill:${i}">${item?`<img loading="lazy" src="assets/${item.photo}.webp" alt="">`:icon(type?'hook':'needles',26)}<span>${p.name}<small>${mark}</small></span></button>`
 }).join('')}</div>`).join('')
}
export function categoryIndex(){
 return groups.map((name,i)=>{
  const items=projects.filter(p=>p.group===name)
  return `<button type="button" class="list" data-act="pickGroup:${i}"><img width="46" height="46" style="border-radius:14px" src="assets/${items[0].photo}.webp" alt=""><strong>${name}</strong><span>${items.length} tarif</span></button>`
 }).join('')
}
