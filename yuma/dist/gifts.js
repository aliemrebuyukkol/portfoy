// The row chart, written instructions and coach read the same stitch recipe.
// Stable IDs 66–77. Checkpoints describe a completed row.
const gifts=[
 ['Leylak Yastık Anahtarlık',2,10,32,45,[20,32],
  'Lila ip, az miktarda dolgu, anahtarlık halkası ve işaret ipi.',
  '10 ilmek at. Yaklaşık 5 × 10 cm şeridi ikiye katlayacaksın.',
  {16:'Kare oluştuysa alt katı işaretle.'},
  'İki yarı eşit boyda olmalı. Kısa kenarlar üst üste geliyor mu?',
  ['Gevşek kapat ve 35 cm ip bırak. Şeridi işaretlediğin yerden katla.','Yan kenarları eşleştirip iki yandan dik. Köşelere az miktarda dolgu yerleştir.','Üst kenarı kapat. İpliği üst kenarın ortasına kadar dikişlerin içinden geçir.','İpi metal halkadan geçirip örgüye üç kez geri dik. Bağlantıyı hafifçe çekerek kontrol et ve uçları gizle.']],
 ['Vişne Şişe Atkısı',8,6,84,50,[18,28],
  'Vişne rengi yün, küçük bir şişe ve saçak için aynı ip.',
  '6 ilmek at. Şişenin boynuna bir kez dolanacak ince bir şerit ör.',
  {42:'Şeridin yaklaşık 15 cm olması beklenir. Şişenin çevresiyle karşılaştır.'},
  'Şişeye bir kez dola. Önde iki uç da sarkacak kadar pay kaldı mı?',
  ['6 ilmeği kapat. Her iki ip ucunu örgünün içinde yürüt.','12 adet 8 cm ip kes. Birini ikiye katla. Kat yerini ilk ilmeğin içinden geçir.','İki serbest ucu küçük halkadan birlikte çek. Her iki kısa kenarda altışar saçak yap.','Saçakları eşitle. Şeridi şişenin boynuna dolayıp bir ucu diğerinin altından geçir.'],true],
 ['Sütlü Kare Tavşan',8,24,40,100,[18,30],
  'Krem ip, az miktarda dolgu, kahverengi ve pembe nakış ipi, işaret ipi.',
  '24 ilmek at. Yaklaşık 13 cm kenarlı tek bir kare öreceksin.',
  {20:'İki yan kenarın ortasını farklı renkte iplerle işaretle.'},
  'İki köşeyi çapraz birleştir. Kenarlar çakışınca kare hazır.',
  ['Kapat. Üst kenarın ortasını işaretle. Kendi ipinden 60 cm kesip iğneye tak.','Sol kenarın ortasından sağ kenarın ortasına yatay teyel yap. İğneyi aralıklı olarak kumaşın önüne ve arkasına geçir.','İpi kesmeden sağdaki noktadan üst kenarın ortasına, oradan soldaki başlangıca teyel yap. Üçgen oluştu.','Üçgenin ortasına az dolgu koy. İki ip ucunu çekerek başı büz ve düğümle. Üstte iki köşe kulak olarak kalsın.','Gövdenin karşılıklı kenarlarını sırtta dik. Dolgu ekleyip tabanı büzerek kapat.','Kahverengi iple iki kısa yay, pembe iple küçük bir burun işle. İstersen arkaya yünden bir ponpon dik. Uçları gizle.'],true],
 ['Bal Düğmeli Kupa Bandı',9,44,18,80,[20,26],
  'Hardal rengi esnek ip, ahşap düğme, boş kulplu kupa ve mezura.',
  '44 ilmek at. Başlangıç kenarını kupanın kulpunun bir yanından diğerine hafifçe gererek dene. Yaklaşık 22 cm.',
  {4:'Kenarı kupaya sar. İki uç kulpa ulaşmalı. Dar geliyorsa daha kalın şişle dene.'},
  'Yaklaşık 7 cm yüksekliği kontrol et. Üstte içmek için boşluk bırak.',
  ['Lastiği izleyerek gevşek kapat. Taraflardan birinin ortasına düğmeyi dik.','Karşı kenarın ortasına ip sabitle. Kulp içinden geçip düğmeye ulaşacak bir halka yap.','Halkayı aynı yoldan iki kez daha dola. İpin etrafına küçük sık dikişler sar.','Halkayı düğmeye geçirip bandı boş kupada dene. Uçları gizle.'],true],
 ['Petrol İğne Defteri',2,16,48,95,[20,30],
  'Petrol yeşili pamuk ip, yaklaşık 7 × 15 cm keçe, dikiş ipliği ve iğne.',
  '16 ilmek at. Örgü yaklaşık 8 × 16 cm, açık bir kitap kapağı gibi olacak.',
  {24:'Sayfaların bağlanacağı orta sırayı işaretle.'},
  'Keçe, açık kapağın her kenarından yaklaşık yarım santim içeride kalmalı.',
  ['Kenarları kapatıp ipleri gizle. Keçeyi örgünün iç yüzüne ortala.','Keçenin ve örgünün kısa kenarlarını ayrı ayrı üst üste getirerek kat izlerini bul.','İki kat izini çakıştır. Defterin sırtı boyunca küçük dikişlerle keçeyi kapağa dik.','Keçenin dış kenarlarını da kapağa tuttur. İşareti çıkar. İğneleri yalnızca keçeye geçir ve uçları içeride kalacak şekilde defteri kapat.']],
 ['Pudra Hediye Zarfı',8,20,54,85,[20,30],
  'Pudra rengi pamuk ip, dikilebilir çıtçıt, dikiş ipliği ve iki işaret.',
  '20 ilmek at. Ön yüz için 21, arka yüz için 21, kapak için 12 sıra ör.',
  {21:'Alt kat yerini işaretle.',42:'Kapağın başlayacağı yeri işaretle.'},
  'Zarfı katlayınca kapak ön yüzün yaklaşık yarısına inmeli.',
  ['20 ilmeği gevşek kapat. Başlangıç kenarını 42. sıraya getir.','İlk 21 sırayı arkadaki 21 sıraya iki yandan dik. Ağzını açık bırak.','Son 12 sırayı öne katla. Çıtçıtın iki parçasını birbirine değdikleri noktada ayrı ayrı dik.','Çıtçıtı açıp kapat. İşaretleri çıkar, ip uçlarını içte gizle.']],
 ['Kayısı Yüz Bezi',20,14,16,35,[18,20],
  'Yumuşak pamuk ip ve ilk ilmeği belirlemek için kısa bir ip.',
  '15 zincir çek. Tığdaki halkayı sayma. Yaklaşık 8 cm kenarlı bir kare öreceksin.',
  {8:'Genişliği ölç. Yükseklik bunun yaklaşık yarısı olmalı.'},
  'Köşeleri çapraz katlayarak karenin kenarlarını karşılaştır.',
  ['Son ilmek tığda kalsın. Aynı ipten 10 zincir çek.','Tığı son sık iğnenin iki telinin altından geçir. İpi hem örgüden hem tığdaki halkadan tek çekişte geçir.','15 cm ip bırakıp kes. Ucu son halkadan geçir, iki ip ucunu da arka yüzde gizle.'],true],
 ['Adaçayı Sabun Kesesi',20,16,48,80,[18,20],
  'Yeşil pamuk ip, 45 cm krem kordon, bir sabun ve işaret ipi.',
  '17 zincir çek. Yaklaşık 9 × 12 cm kese için iki yüzü tek şerit halinde öreceksin.',
  {2:'Şeridi sabun üzerinde dene. Sabunun iki yanından yarı kalınlığı kadar taşmalı.',24:'Taban çizgisini işaretle.'},
  'Sabunu içine yerleştirip ikiye katla. Ağızda kordon için 2 cm kalmalı.',
  ['İpi 45 cm payla kesip son halkadan geçir. Taban işaretinden ikiye katla.','Kısa kenarlar üstte kalsın. Yanları ayrı ayrı dik.','Kordonu üstten ikinci sırada ilmeklerin arasından geçir. İki ilmeğin önünden, iki ilmeğin arkasından ilerle.','İki ucu önde buluştur. Her ucuna bir düğüm at. Kordonu çekip kesenin büzüldüğünü kontrol et ve ipleri gizle.']],
 ['Gök Fiyonklu Ataş',20,10,5,20,[20,22],
  'İnce mavi pamuk ip ve büyük bir ataş.',
  '11 zincir çek. İlk sırada tığa en yakın zinciri atla.',
  {3:'Şeridi ortasından sıkıştır. Ataşın üstünden iki yana taşması gerekir.'},
  'Dikdörtgen yaklaşık 5 × 2 cm olmalı.',
  ['35 cm ip bırakarak kes ve ucu son halkadan geçir. İpliği arka yüzden ortaya yürüt.','Uzun kenarları birbirine yaklaştırıp ortayı sıkıştır. Ataşın tek kıvrımlı ucunu arkasına yerleştir.','İpi hem örgünün ortasına hem metal kıvrıma beş kez sar. Arkadan sabitle ve uçları gizle.']],
 ['Tarçın Kedi Yastığı',20,18,40,90,[18,20],
  'Turuncu pamuk ip, pembe ve koyu ip, az dolgu ve işaret ipi.',
  '19 zincir çek. Birbirine katlanacak yaklaşık 10 cm kenarlı iki kare ör.',
  {20:'Tabanın iki köşesini işaretle. Ön yüz bitti.'},
  'Kat çizgisinin iki tarafında yirmişer sıra olmalı.',
  ['İpi 50 cm payla kesip halkadan geçir. Ön yüzde 7. ve 12. ilmeğe denk gelen yerlere kapalı iki göz işle.','Gözlerden iki sıra aşağıya küçük pembe bir burun işle. İki yana üçer kısa bıyık ekle.','Ön yüz dışarı bakacak şekilde tabandan katla. Yanları dik, dolgu yerleştir ve üstü kapat.','Üst köşelerin her birinde köşeden 2 cm aşağısını ve 2 cm içini işaretle. İki noktayı çapraz dikişle birleştirip hafifçe sık.','İki kulağı parmaklarınla şekillendir. Uçları içine çek ve işaretleri çıkar.']],
 ['Leylak Büzgülü Toka',21,10,60,80,[18,14],
  'Lila renkli yumuşak ip, yaklaşık 18 cm ince lastik ve çengelli iğne.',
  '12 zincir çek. İlk iki zinciri atla. Yaklaşık 5,5 × 43 cm uzun bir şerit ör.',
  {30:'Şerit yaklaşık 21 cm olmalı. Uzun kenarlar birleşince içinden lastik geçebilmeli.'},
  'Şerit boyu, kullanacağın lastiğin iki katından biraz fazla olsun.',
  ['İpi sabitle. Uzun kenarları birbirine dikerek içi boş bir tünel yap. Kısa uçları açık bırak.','Lastiğin bir ucuna çengelli iğne tak ve kapat. Diğer ucu dışarıda tutarak lastiği tünelden geçir.','İğneyi çıkar. Lastiğin iki ucunu 2 cm bindirip birkaç kez dik.','Örgünün iki açık ucunu birleştirip çepeçevre dik. Büzgüleri eşit dağıt ve uçları gizle.'],true],
 ['Keten Duvar Cebi',20,24,52,125,[16,18],
  'Krem pamuk ip, 20 cm ahşap çubuk, 45 cm askı ipi ve işaret ipi.',
  '25 zincir çek. Şeridin ilk 20 sırası ön cep, sonraki 32 sırası arka yüz.',
  {20:'Cebin tabanına iki yandan işaret koy.',40:'Ön kenarın geleceği sırayı işaretle.'},
  'İlk kenarı 40. sıraya getir. Üstte çubuk için 12 sıra kalmalı.',
  ['İpi kesip sabitle. İlk 20 sırayı tabandan katla ve yanlarını arka yüze dik. Üst ağzı kapatma.','Çubuğu arka yüzün üst kenarına yerleştir. İki uçtan yaklaşık 2,5 cm taşsın.','Örgünün üst iki köşesinde çubuğun üzerinden altışar kez ip geçir. Bağlantıları arkada sabitle.','Askı ipini çubuğun iki ucuna düğümle. İşaretleri çıkarıp uçları gizle. Cebe kuru çiçekler yerleştir.']]
]
const stitches={
 2:n=>[n%2?'DT':'TD',n%2?'1 düz, 1 ters':'1 ters, 1 düz'],
 8:()=>['D','düz'],9:()=>['DDTT','2 düz, 2 ters'],
 20:()=>['S','sık iğne'],21:()=>['Y','yarım trabzan']
}
const designs={2:'Pirinç',8:'Haroşa',9:'Çift lastik',20:'Sık iğne',21:'Yarım trabzan'}
export const giftProjects=gifts.map(([name,sample,count,rows,minutes,gauge,items,prep,checks,measure,finishSteps,fit=false],i)=>{
 const type=+(sample>=20),half=sample===21
 const lessons=type?[5,6,half?12:7,9]:sample===8?[0,1,2,4]:[0,1,2,3,4]
 const sequence=n=>{const [motif]=stitches[sample](n);return motif.repeat(count/motif.length)}
 function work(n){
  const [motif,word]=stitches[sample](n)
  const turn=!type?'':n===1?'Tığdan '+(half?'üçüncü':'ikinci')+' zincire bat. ':(half?'2':'1')+' zincir çekip dön. Dönüş zincirini sayma. '
  const row=motif.length===1?count+(type?' '+word+' yap.':' ilmeği düz ör.'):word+' ör. Bu grubu '+(count/motif.length)+' kez yap.'
  return turn+row+(checks[n]?' '+checks[n]:'')
 }
 return {name,type,count,rows,minutes,group:'Hediye atölyesi',design:designs[sample],photo:'gift'+i,sample,gauge,prep,measure,fit,
  level:[1,5,6,8].includes(i)?'Başlangıç':[2,9].includes(i)?'Orta':'Kolay',
  tools:items+' İpe uygun '+(type?'tığ':'iki şiş')+', makas ve yün iğnesi.',lessons,checks,sequence,work,
  finishSteps,end:finishSteps.join(' ')}
})
