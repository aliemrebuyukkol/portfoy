// V9. Project positions 48–59 are persisted in local backups.
const home=[
 ['Şeftali Peçete Halkası',5,28,30,'Şeftali rengi pamuk ip ve bir kumaş peçete.',
  'Şeridi rulo yaptığın peçetenin etrafında dene. Kısa uçlar birbirine değmeli.',
  ['İlmekleri kapat. Dikiş için 20 cm ip bırak.','Kısa uçları üst üste getirmeden yan yana dik.','İpleri arkada gizle. Peçeteyi halkadan geçir.']],
 ['Ada Kablo Toplayıcı',5,24,35,'Yeşil pamuk ip, 1 cm düğme ve ince lastik kordon.',
  'Şeridi topladığın kablonun çevresinde dene. Arada düğme halkası için bir parmak boşluk bırak.',
  ['Beş ilmeği kapat. İpleri iç yüzde gizle.','Düğmeyi kısa kenarlardan birinin ortasına dik.','Karşı uca bir lastik halka dik. Düğmenin geçeceği kadar açıklık bırak.']],
 ['Kiremit Fincan Matı',14,52,75,'Kiremit ve krem pamuk ip.',
  'Kiremit iple ör. Bittiğinde iki kısa kenara püskül ekleyeceksin.',
  ['Kapat, ip uçlarını gizle. Krem ipten 28 adet 12 cm parça kes.','İkişerli ipleri ortadan katla. Kat yerini kenardan geçirip uçları içinden çek.','Her kısa kenara eşit aralıklarla yedi püskül bağla. Uçlarını aynı boyda kes.']],
 ['Leylak Çıtçıt Toka',4,20,30,'Lila pamuk ip, delikli metal toka ve dikiş ipliği.',
  'Tokanın üst yüzünün boyunu ölç. Şeridin uzunluğu tokayla aynı olsun.',
  ['Kapat ve ipleri içe gizle.','Şeridi tokanın üstüne yerleştirip her iki uçtaki deliklerden dik.','Açılıp kapanan parçaya ip takılmadığını kontrol et.']],
 ['Bal Duvar Süsü',16,36,65,'Hardal ve krem pamuk ip, 15 cm ahşap çubuk.',
  'Hardal rengi ip kullan. Üst kenar çubuktan en az iki parmak kısa olsun.',
  ['Kapat. Uzun ipi iğneye tak. Her ilmekten geçerken çubuğun çevresine bir kez sar.','Krem ipten 16 adet 24 cm parça kes. Her birini ikiye katla, alt kenardan geçir ve uçlarını içinden çek.','Çubuğun iki ucuna bir ip bağlayıp askı oluştur. Arkadaki uçları gizle.']],
 ['Gökyüzü Bileklik',3,40,35,'İnce mavi ip ve iki adet 18 cm pamuk kordon.',
  'Şeridi bileğine sar. Uçlar arasında iki parmak kadar boşluk bırak.',
  ['Üç ilmeği kapat. Uçları örgünün içine gizle.','Kısa kenarların ortasına birer kordon dik.','Bileğinde rahat duracak şekilde fiyonkla bağla.']]
]
const strips=home.map(([name,count,rows,minutes,tools,measure,finishSteps])=>({
 type:0,name,group:'İlk parçalar',level:'Başlangıç',minutes,count,rows,sample:8,design:'Haroşa',fit:true,
 tools:tools+' İpe uygun iki şiş, yün iğnesi ve makas.',measure,finishSteps,lessons:[0,1,2,4],
 prep:'İlk düğüm dahil '+count+' ilmek at. Bütün halkalar tek şişte olsun.',
 work:n=>(n===1?'İpi arkada tut. ':'İlmekli şişi diğer eline al. İpi arkaya geçir. ')+count+' ilmeği tek tek düz ör.',
 end:finishSteps.join(' ')
}))

// Each profile is the exact number of stitches AFTER each continuous round.
// A shaping group adds or removes one stitch. No joining slip stitch.
export function plan(counts,n){
 const count=counts[n-1],previous=counts[n-2]||0
 const delta=count-previous
 const mode=n===1?'ring':delta>0?'inc':delta<0?'dec':'even'
 const repeats=Math.abs(delta)||count
 const singles=mode==='even'?1:n===1?0:Math.min(previous,count)/repeats-1
 return {count,previous,mode,repeats,singles,output:count/repeats}
}
export function phrase({mode,repeats,singles,count}){
 if(mode==='ring')return 'Tığdan ikinci zincirin içine '+count+' sık iğne yap. İlkine işaret tak.'
 if(mode==='even')return 'Her ilmeğe bir sık iğne yap. İşarete dönünce '+count+' ilmek say.'
 const base=singles?singles+' sık iğne, ardından ':''
 const shape=mode==='inc'?'sonraki ilmeğe 2 sık iğne':'iki ilmeği birlikte ör'
 return '“'+base+shape+'” hareketini '+repeats+' kez yap. Toplam '+count+' ilmek olmalı.'
}
const garden=[
 ['Mini Bal Kabağı','Turuncu ve kahverengi',80,[6,12,18,24,30,36,36,36,36,36,36,30,24,18,12,6],
 ['60 cm turuncu ipi alta sabitle. İğneyi dışarıdan tepeye, sonra kabağın ortasından alta geçir. Hafifçe çek.','Aynı işlemi eşit aralıklarla beş kez daha yap. Altı dilim oluşsun.','Kahverengi iple 5 zincir çek. İkinciden başlayıp 4 sık iğneyle dön. Sapı tepeye dik.']],
 ['Amasya Elması','Kırmızı ve kahverengi',60,[6,12,18,24,30,30,30,30,30,30,24,18,12,6],
 ['İğneyi üstten gövdenin içinden alta indir ve bir ilmek yandan geri çıkar. İki ucu hafifçe çukurlaştırıp sabitle.','Kahverengi iple 5 zincir çek. İkinciden başlayarak dört kaydırma yap. Sapı üst çukura dik.']],
 ['Minik Havuç','Turuncu ve yeşil',55,[6,6,9,9,12,12,15,15,18,18,18,18,18,12,6],
 ['Yeşil ipi geniş uca bağla. 10 zincir çekip başlangıç yerine ilmek kaydır.','Yanına aynı şekilde iki halka daha ekle. Üç halkayı yaprak gibi aç.']],
 ['Ege Limonu','Limon sarısı',55,[6,6,12,18,24,24,24,24,24,24,24,18,12,6,6],
 ['İki uçtaki dar turları parmaklarınla dışarı doğru şekillendir.','Ortayı avuçlarının arasında hafifçe yuvarla. Limon oval kalsın.']],
 ['Yaban Çileği','Pembe, krem ve yeşil',65,[6,9,12,15,18,21,24,24,24,24,18,12,6],
 ['Krem iple gövdeye kısa çizgiler halinde çekirdek işle. Çizgileri üst üste getirme.','Yeşil ipi geniş uca bağla. 5 zincir çek. İkinciden itibaren dört kaydırma ile dön ve hemen yanına sabitle.','Aynı işlemi dört kez daha yap. Beş yeşil yaprağı çevreye yay.']],
 ['Bahçe Armudu','Fıstık yeşili ve kahverengi',75,[6,12,18,24,30,30,30,30,30,24,24,18,18,12,12,12,6],
 ['Boyun kısmını parmaklarınla daralt, geniş alt kısmı düzleştir.','Kahverengi iple 6 zincir çek. İkinciden başlayıp 5 ilmek kaydırarak dön ve sapı tepeye dik.']]
]
const fruit=garden.map(([name,color,minutes,counts,trim])=>{
 const rows=counts.length
 const fill=counts.findIndex((count,i)=>count===12&&counts[i-1]>count)+1
 const finishSteps=['İpi 25 cm payla kes. Ucu son halkadan geçirip çek.','Yün iğnesiyle son altı ilmeğin sana yakın tellerinden sırayla geç. İpi çekerek deliği kapat.',...trim,'İpleri sabitle. İğneyle gövdenin içinden yürütüp çıkan fazlalığı kes.']
 return {type:1,name,minutes,rows,counts,fill,finishSteps,group:'Amigurumi',unit:'tur',design:'Spiral sık iğne',level:'Orta',lessons:[5,6,7,13,9],sample:20,
  tools:color+' pamuk ip, ilmek aralarında boşluk bırakmayan tığ, elyaf, işaretleyici, yün iğnesi ve makas.',
  prep:'Gövde rengiyle 2 zincir çek. Daireyi kapatmadan ve dönmeden ör. Her turun ilk ilmeğine işareti taşı.',
  count:6,countAt:n=>counts[n-1],at:n=>plan(counts,n).mode==='inc'?13:7,
  work:n=>(n===fill?'Halkayı uzatıp sabitle ve elyafı küçük tutamlarla yerleştir. Tığı tekrar tak. ':'')+phrase(plan(counts,n)),
  end:finishSteps.join(' ')}
})
export const gardenProjects=[...strips,...fruit].map((p,i)=>({...p,photo:'garden'+i}))
