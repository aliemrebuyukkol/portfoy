// All pieces are worked flat. Counts include edges. Swatch numbers are design
// targets (stitches and rows per 10 cm), not guarantees from a yarn label.
const wool='Orta kalınlıkta yün karışımı'
const cotton='Orta kalınlıkta pamuk ip'
const chunky='Kalın yün karışımı'
const seed=n=>n%2?'1 düz, 1 ters':'1 ters, 1 düz'
const rib=()=> '2 düz, 2 ters'
const moss=n=>seed(Math.ceil(n/2))
const plain=n=>n%2?'düz':'ters'
const repeat=(group,times)=>'“'+group+'” grubunu '+times+' kez ör.'
const knit=(name,group,level,minutes,count,rows,gauge,yarn,design,prep,work,end,sample,extra={})=>({
 name,group,level,minutes,type:0,count,rows,gauge,design,prep:count+' ilmek at. '+prep,
 tools:yarn+'. İp etiketine göre iki şiş seç. Mezura, yün iğnesi ve makas hazırla.',
 work,end:end+' İp uçlarını arka yüzde gizle.',sample,lessons:[1,2,3,4],...extra
})
function pair(rows,work){
 return n=>{
  const r=(n-1)%rows+1
  return (n===rows+1?'İlk parçayı esnek kapat. İkinci parça için aynı sayıda ilmek at. ':'')+
    (n<=rows?'İlk':'İkinci')+' parça, '+r+'. sıra. '+work(r)
 }
}
const cable='Öndeki 2 ilmeği yardımcı şişe alıp örgünün önünde beklet. Sonraki 2 ilmeği düz ör, sonra beklettiğin 2 ilmeği düz ör.'
function braid(n,times){
 if(!(n%2))return repeat('2 düz, 4 ters, 2 düz',times)
 if(n%6!==3)return repeat('2 ters, 4 düz, 2 ters',times)
 return repeat('2 ters, 4 ilmeği sola çaprazla, 2 ters',times)+' '+cable
}
function border(n,rows,width){
 if(n<=4||n>rows-4)return width+' ilmeği de düz ör.'
 return '3 düz, '+(width-6)+' '+plain(n)+', 3 düz ör. Kenardaki üçer ilmek her sırada düz.'
}
export const knits=[
 knit('Kiremit Kulak Bandı','Saç aksesuarı','Kolay',110,18,124,[18,24],wool,'Pirinç',
  'Kısa kenar 10 cm, boy yaklaşık 52 cm. İlk 10 cm sonunda esnemeyi kontrol et. Bandı dikmeden önce başına sarıp prova et.',
  n=>repeat(seed(n),9)+' Bir önceki sırada düz görünenler ters olmalı.',
  'Gevşek kapat. Şeridi burmadan iki kısa ucunu karşılıklı getir. Her iki kenarın 18 ilmeğini tek tek eşleştirip dik.',2,{fit:true}),
 knit('Yulaf Boyunluk','Boyunluk ve şal','Kolay',210,84,42,[14,20],chunky,'Geniş lastik',
  'Yaklaşık 60 × 21 cm. Başlangıç kenarının başından rahat geçtiğini kontrol et. Düz parça ör, şişleri halka yapma.',
  ()=>repeat('3 düz, 3 ters',14)+' İpi her geçişte iki şişin arasından taşı.',
  'Düzü düz, tersi ters örerek esnek kapat. İki yan kenarı ilk sıradan son sıraya kadar dik. Alt ve üst kenarı açık bırak.',13,{fit:true}),
 knit('Yaban Mersini Bere','Kışlık','Orta',245,88,70,[18,24],wool,'Çift lastik ve tepe eksiltme',
  'Yaklaşık 49 cm esnememiş çevre. Lastiği hafifçe gererek başında dene. İlk 16 sıra kıvrılan kenar. İki şişle ileri geri ör.',
  n=>n<=66?repeat(rib(),22):n===67?'İkişer ilmeği birlikte düz ör. 44 kez yap, 44 ilmek kalacak.':
   n===68?'Kalan 44 ilmeği ters ör.':n===69?'İkişer ilmeği birlikte düz örerek 22 ilmeğe düş.':'22 ilmeği ters ör. İlmekleri kapatma.',
  '45 cm ip bırak. İğneyle 22 canlı ilmekten iki kez geçip tepeyi büz. Aynı iple yan dikişi kapat. Kıvrılacak son 16 sırada dikişi karşı yüze taşı.',9,
  {countAt:n=>n<=66?88:n<=68?44:22,lessons:[1,2,3,10,11],at:n=>n>66?n%2?11:3:10,finishLesson:11}),
 knit('Yosun Parmaksız Eldiven','Kışlık','Orta',230,36,88,[18,24],wool,'Çift pirinç ve lastik',
  'Sayaç iki eldiveni birlikte izler. Her biri 44 sıra ve yaklaşık 20 × 18 cm. Enin avuç çevrene uyduğunu kontrol et.',
  pair(44,r=>r<=8||r>40?repeat(rib(),9):repeat(moss(r-8),18)),
  'İkinci parçayı kapat. Parçaları ayrı ayrı boyuna katla. Bilekten 11 cm dik, başparmak için yaklaşık 4 cm boşluk bırak, kalan üst kısmı dik. Dikişleri sabitlemeden önce dene.',10,{parts:2}),
 knit('Gül Dama Atkı','Boyunluk ve şal','Orta',490,30,324,[16,22],wool+' ve püskül için ek ip','Dama',
  'Yaklaşık 19 × 147 cm. Her üç sırada blokların yerini değiştir. Boyu değiştireceksen altı sıralık tam tekrarlarla ilerle.',
  n=>repeat((n-1)%6<3?'3 düz, 3 ters':'3 ters, 3 düz',5),
  'İlmekleri gevşek kapat. 48 adet 24 cm ip kes. İkişerli katlayıp her kısa kenara eşit aralıklarla 12 püskül bağla. Uçlarını düzelt.',11,{fit:true}),
 knit('Safran Omuz Şalı','Boyunluk ve şal','Orta',900,84,360,[18,24],wool,'Kabartılı bloklar',
  'Yaklaşık 47 × 150 cm. Uzun şiş veya misinalı şişle ileri geri ör. İlk ve son üçer ilmeği her sırada düz ör.',
  n=>{const flip=(n-1)%16>=8,front=!!(n%2)!==flip
   return '3 düz ör. '+repeat(front?'6 düz, 6 ters':'6 ters, 6 düz',6)+' Son 6 ilmeği '+(front?'düz':'ters')+', kenardaki 3 ilmeği düz ör.'},
  'Gerilmeden kapat. Etiketine uygunsa nemlendir, kenarları eşitle ve düz zeminde kurut.',11),
 knit('Leylak Lastik Toka','Saç aksesuarı','Kolay',80,14,108,[20,28],'İnce yumuşak ip ve 20 cm yassı lastik','Düz yüzey',
  'Yaklaşık 7 × 39 cm bir şerit ör. Lastiği içten geçirmek için bir çengelli iğne ayır.',
  n=>'14 ilmeği '+plain(n)+' ör. '+(n%2?'V şeklindeki yüz sana bakıyor.':'Kabartılı yüz sana bakıyor.'),
  'Kapat. Düz yüz dışarıda kalacak şekilde uzun kenarları dik. Lastiği tüpten geçir, uçlarını 2 cm üst üste dikip sağlamlaştır. Tüpün açık ağızlarını birleştir.',1),
 knit('Vişne Geçmeli Fular','Boyunluk ve şal','Orta',185,16,168,[18,24],wool,'Pirinç ve geçiş deliği',
  'Yaklaşık 9 × 70 cm. 33. sırada geçiş deliğine başlayacaksın. İlmek atmayı ve kapatmayı önce küçük bir parçada dene.',
  n=>n===33?'Pirinç düzeninde ilk 5 ilmeği ör. 6. ilmeği ör, sonra sırayla 6 ilmek daha örüp her defasında bir öncekini üzerinden aşır. Son 4 ilmeği ör. İki yanda 5 ilmek var.':
   n===34?'1 ters, 1 düz, 1 ters, 1 düz, 1 ters ör. Araya 6 ilmek at. Kalan 5 ilmeği düz, ters, düz, ters, düz ör.':repeat(seed(n),8),
  'Kapat ve deliğin iki kenarını sağlamlaştır. Uzun ucu hafifçe katlayarak açıklıktan geçir. Rahat durduğunu kontrol et.',2,{countAt:n=>n===33?10:16}),
 knit('Köpük Tozluk','Kışlık','Kolay',340,56,144,[18,24],wool,'İnce lastik',
  'Her parça 72 sıra ve yaklaşık 31 × 30 cm. Lastik baldırına esneyerek rahatça oturmalı. İki parçayı sırayla ör.',
  pair(72,()=>repeat('1 düz, 1 ters',28)),
  'İkinci parçayı esnek kapat. Her parçanın uzun yan kenarlarını bilekten yukarı doğru birleştir. Üst ve alt ağızları açık bırak.',0,{parts:2}),
 knit('Ada Sepet Yastık','Ev tekstili','Orta',480,64,176,[16,22],wool+' ve 40 cm kare iç yastık','Sepet örgüsü',
  'İki yüzü tek şeritte ör. 88. sıra kat çizgisidir. Örgünün genişliği 40 cm olmalı.',
  n=>repeat((n-1)%8<4?'2 düz, 2 ters':'2 ters, 2 düz',16)+(n===88?' Kat yerini işaretle.':''),
  'Kapat. Ön yüzler içeride kalacak şekilde katla, yanları dik. Çevir, iç yastığı yerleştir ve açık kenarı gizli dikişle kapat.',16),
 knit('Şeftali Koltuk Battaniyesi','Ev tekstili','İleri',1260,104,216,[12,18],chunky+', uzun misinalı şiş ve yardımcı şiş','Saç örgüsü',
  'Yaklaşık 87 × 120 cm. Dairesel birleştirme yapma. İlk 4 kenar ilmeğinden sonra her 8 ilmekte bir işaretleyici yerleştir.',
  n=>n<=6||n>210?'Kenar için 104 ilmeği düz ör.':'4 düz ör. '+braid(n-6,12)+' Son 4 ilmeği düz ör.',
  'Kenar sıklığını koruyarak gevşek kapat. Dört köşeyi aynı hizada tutarak düz kurut. Saç örgülerinin üzerine bastırma.',null),
 knit('Deniz Amerikan Servis','Ev tekstili','Kolay',230,72,72,[18,24],cotton,'Haroşa çerçeve',
  'Yaklaşık 40 × 30 cm. İki kenara üçer ilmekten sonra işaret koy. İlk ve son dört sıra çerçevedir.',
  n=>border(n,72,72),'Kapat. Islatmaya uygunsa düz zeminde 40 × 30 cm ölçüsüne getir ve dört köşesini düzelterek kurut.',17),
 knit('Tarçın Masa Örtüsü','Ev tekstili','İleri',780,56,288,[18,24],cotton+' ve yardımcı şiş','Örgü bantlı runner',
  'Yaklaşık 31 × 120 cm. Her yanda dört ilmek kenar var. Ortada altı saç örgüsü sütunu bulunur.',
  n=>n<=6||n>282?'56 ilmeğin tümünü düz ör.':'4 düz ör. '+braid(n-6,6)+' Son 4 düzle bitir.',
  'Kapat. İki kısa kenara eşit sayıda, eşit uzunlukta püskül bağlayabilir veya kenarları düz bırakabilirsin.',null),
 knit('Bal Saksı Kılıfı','Ev dekoru','Orta',120,60,28,[18,24],cotton,'Ajurlu yaprak',
  'Yaklaşık 33 cm çevre ve 12 cm yükseklik. Bir dolama için ipi şişin üzerinden geçirip arkaya al, yeni bir halka oluşur.',
  n=>n<=2||n>26?'60 ilmeği düz ör.':n%2===0?repeat('1 düz, 4 ters, 1 düz',10):
   repeat(n%4===3?'1 ters, 1 düz, 1 dola, 2 birlikte düz, 1 düz, 1 ters':'1 ters, 1 düz, 2 birlikte düz, 1 dola, 1 düz, 1 ters',10),
  'Kapat. Kısa kenarları dik ve altı açık bırak. Kuru dış saksıya geçir. Sulamadan önce çıkar.',null,{lessons:[1,2,3,11,4]}),
 knit('Menekşe Kitap Kılıfı','Kılıf ve kese','İleri',320,32,100,[18,24],wool+' ve yardımcı şiş','Saç örgülü cep',
  'Yaklaşık 18 × 21 cm kapalı kılıf. Örneğini kitabın genişliği ve sırt kalınlığıyla karşılaştır. 50. sıra kat yeri.',
  n=>n<=2||n>98?'Ağız için 32 ilmeği düz ör.':braid(n-2,4),
  'Kapat. Kat yerinden ikiye getir. Kitabını yerleştirip genişliği kontrol et. Uzun yanları dik, üstünü açık bırak.',null),
 knit('Petrol Gözlük Kılıfı','Kılıf ve kese','Kolay',95,16,84,[18,24],cotton,'Pirinç',
  'Yaklaşık 9 × 17,5 cm kapalı cep. Genişliği katlı gözlüğünle karşılaştır. 42. sırayı işaretle.',
  n=>repeat(seed(n),8),'Kapat. Şeridi katla, yanları ince dikişle kapat. Gözlüğe değecek düğüm bırakma. Bu yumuşak kılıf darbelere karşı koruma sağlamaz.',2),
 knit('Lavanta Kokulu Kese','Kılıf ve kese','Orta',125,24,76,[20,28],'İnce pamuk ip, 45 cm kurdele ve kumaş içinde kuru lavanta','Delikli kurdele sırası',
  'Kapalı ölçü yaklaşık 12 × 14 cm. Dolama için ipi şişin üzerinden arkaya geçir. Kurdele delikleri iki yüzde aynı yükseklikte olmalı.',
  n=>n===7||n===69?repeat('1 düz, 1 dola, 2 birlikte düz, 1 düz',6):n<=6||n>=71?'24 ilmeği düz ör.':'2 düz, 20 '+plain(n)+', 2 düz ör.',
  'Kapat. İkiye katla. Yanları dik, iç keseyi yerleştir ve kurdeleyi deliklerden geçirip bağla.',null,{lessons:[1,2,3,11,4]}),
 knit('Ahududu İğnelik','Ev dekoru','Kolay',60,14,40,[18,26],'Pamuk ip, kumaş astar ve elyaf','Çift pirinç',
  'Yaklaşık 8 × 8 cm. Şeridi ikiye katlayacaksın. Elyafın çıkmaması için astardan aynı boyda küçük bir iç yastık dik.',
  n=>repeat(moss(n),7),'Kapat. Şeridi 20. sıradan katla ve yanlarını dik. İç yastığı elyafla doldur, ağzını dik ve örgünün içine yerleştir. Son kenarı kapat.',10)
]
