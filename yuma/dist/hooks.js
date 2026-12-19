// A goal describes what to count at the end of this step, never the live loop.
const fine='İnce pamuk ip'
const cotton='Orta kalınlıkta pamuk ip'
const thick='Kalın, sık bükümlü pamuk ip'
const join='İlk sık iğneye ilmek kaydırarak turu kapat.'
const loop='4 zincir çek. İlk zincire ilmek kaydırarak halka yap. Her turu aynı yönde ör. Başlangıç zincirleri sayıma girmez.'
const hook=(name,group,level,minutes,count,rows,yarn,design,prep,work,end,extra={})=>({
 name,group,level,minutes,type:1,count,rows,design,prep,work,end:end+' Uçları gizle.',
 tools:yarn+'. İp etiketine uygun tığ, işaretleyici, yün iğnesi ve makas.',
 lessons:[6,7,9],sample:20,...extra
})
function circle(n){
 const start='1 zincir çek. '
 const group=n===1?'Halkanın içine 6 sık iğne ör. ':n===2?'Her ilmeğe 2 sık iğne ör. ':
  '“'+(n-2)+' sık iğne, sonraki ilmeğe 2 sık iğne” grubunu 6 kez tekrarla. '
 return start+group+join+' '+n*6+' sık iğne var.'
}
const round={unit:'tur',lessons:[6,7,13,9],countAt:n=>6*n,at:n=>n>1?13:7}
const start=(count)=>count+1+' zincir çek. Dönüş zincirlerini sayma.'
const sc=(n,count)=>n===1?'Tığdan ikinci zincirden başla. '+count+' sık iğne ör.':'1 zincir çekip dön. İlk gerçek ilmekten başlayıp '+count+' sık iğne ör.'
const fasten='Son halkayı sabitle. '
const mark=' İlk ve son ilmeği işaretle.'
const petal=(title,minutes,material,design,prep,steps,end,skills)=>hook(title,'Motif', 'Orta',minutes,steps[0][0],steps.length,material,design,prep,n=>steps[n-1][2],end,{
 unit:'adım',countAt:n=>steps[n-1][0],labelAt:n=>steps[n-1][1],at:n=>steps[n-1][3],
 sample:null,lessons:skills
})
export const hooks=[
 hook('Bakır Yuvarlak Altlık','Ev tekstili','Kolay',35,6,6,cotton,'Daire',
  loop+' Tur başına altı ilmek artar. Kıvrılırsa ip gerginliğini kontrol et.',
  circle,fasten+'Daireyi düz bir zeminde şekillendir. Kabartı yapıyorsa tur sonlarını yeniden say.',round),
 hook('Vanilya Düzenleyici Sepet','Ev dekoru','Orta',125,6,18,'Sert, kalın pamuk kordon','Dairesel taban ve duvar',
  loop+' İlk 8 tur taban. Dokuzuncu turda V şeklinin senden uzak kalan tek teline batacaksın.',
  n=>n<=8?circle(n):'1 zincir çek. '+(n===9?'Yalnızca arka tellere batarak':'İki telin altından girerek')+' 48 sık iğne ör. Artırma yapma. '+join,
  fasten+'Son turun başıyla sonunu iğneyle hizala. Tabanı düzleştir ve yanları dışa doğru şekillendir.',
  {...round,countAt:n=>6*Math.min(8,n),at:n=>n>1&&n<=8?13:7}),
 hook('Lagün Altıgen Amerikan Servis','Ev tekstili','Orta',150,6,14,thick+' ve altı işaretleyici','Altıgen',
  loop+' İlk turda altı köşe belirle. Her köşedeki iki yeni ilmeğin çift turlarda ilkini, tek turlarda ikincisini işaretle. Diğer ilmeklere birer sık iğne ör.',
  n=>n===1?circle(1)+' Her ilmeği işaretle.':'1 zincir çek. Her işaretli ilmeğe iki sık iğne yap. '+(n===2?'Aralarında boş ilmek yok.':'Köşeler arasında '+(n-2)+' sık iğne ör.')+' Altı köşeyi tamamla. '+join+' Toplam '+6*n+' ilmek.',
  fasten+'Altı köşeyi eşit uzaklıkta sabitleyerek düz kurut.',round),
 hook('Güneş Flama Dizisi','Ev dekoru','Kolay',95,2,48,cotton+' ve 1,2 m kordon','Dört üçgen',
  'Her parça için 2 zincir çek. Bir flamayı 12 sırada tamamla. Toplam dört üçgen öreceksin.',
  n=>{const r=(n-1)%12+1
   return Math.ceil(n/12)+'. flama, '+r+'. sıra. '+(r===1?(n>1?'Öncekini sabitle. Yeniden 2 zincir çek. ':'')+'Tığdan ikinci zincire iki sık iğne yap.':
    '1 zincirle dön. İlk ilmeğe 2 sık iğne, sonraki '+(r-1)+' ilmeğe birer sık iğne yap.')},
  fasten+'Dört geniş kenarı aynı yönde diz. Kordonu son sıralardan geçir, her iki uçta asma payı bırak. Flamaları eşit aralıklarla kordona dik.',
  {countAt:n=>(n-1)%12+2,lessons:[6,7,13,9],at:()=>13,sample:null}),
 petal('Bahar Papatyası',25,'Sarı ve beyaz pamuk ip','Beş yaprak',
  'Sarı iple 4 zinciri halka yap. Her beyaz yaprağa iki taban ilmeği ayır.',
  [[10,'sık iğne','1 zincir çek. Halkanın içine 10 sık iğne ör. '+join+' Sarıyı sabitle.',7],
   [5,'yaprak','Beyazı ilk ilmeğe bağla. 2 zincir çek, aynı yere 4 ikili trabzan yap. 2 zincirle in, sonraki ilmeğe kaydır. Takip eden boş ilmeğe kaydırıp tekrarla. Beş yaprakta ilk bağlantıya dön.',8]],
  'Beyazı sabitle. Beş yaprağı aç. Aplike için ortasından birkaç dikişle kumaşa tuttur.',[6,7,8,9]),
 petal('Zeytin Yaprağı',20,fine,'Zincirin iki yüzü',
  '9 zincir çek. Tığdan ikinci zincirden başla. Zincirin ikinci tarafı için alttaki boş teli bırak.',
  [[7,'ilmek','Sırayla 1 sık iğne, 1 yarım trabzan, 3 ikili trabzan, 1 yarım trabzan ve 1 sık iğne ör. Son zincir boş kalsın.',12],
   [3,'sık iğne','Son zincire 3 sık iğne yap. Zinciri kendi etrafında döndür, boş teller yukarı baksın.',13],
   [7,'ilmek','Boş teller boyunca 1 sık iğne, 1 yarım trabzan, 3 ikili trabzan, 1 yarım trabzan ve 1 sık iğne ör. İlk sık iğneye kaydır.',8]],
  'Sap için 4 zincir çek. İkinciden başlayıp 3 ilmek kaydırarak geri dön. Yaprağın dibine kaydırıp ipi sabitle.',[6,7,12,8,13,9]),
 petal('Kutup Yıldızı',30,cotton,'Beş kollu yıldız',
  '4 zincir çekip kaydırmayla halka yap. Her kola üç taban ilmeği düşer.',
  [[15,'trabzan','2 zincir çek. Halkanın içine 15 ikili trabzan ör. İlk trabzana kaydır. İki zinciri sayma.',8],
   [5,'kol','4 zincir çek. Tığdan ikinci zincire sık iğne, sonrakine yarım trabzan, sonuncuya ikili trabzan yap. Merkezde iki taban ilmeği atla ve üçüncüye kaydır. Aynı kolu toplam beş kez yap.',12]],
  'Son bağlantı ilk kolun dibine gelmeli. Sabitle. Beş sivri ucu eşit şekilde aç.',[6,7,12,8,9]),
 petal('Kiraz Kalp',20,cotton,'Halka içinde kalp',
  '5 zincir çekip ilk zincire kaydır. Bütün ilmekleri bu halkanın ortasına ör. Üçlü trabzan için iki kez dola, batıp halka çek, üç kez ikişer halkadan geç.',
  [[6,'trabzan','3 zincirle yüksel. Aynı halkaya 3 üçlü trabzan, ardından 3 ikili trabzan ör. Başlangıç zincirini sayma.',8],
   [1,'uç','1 zincir çek, halkaya 1 üçlü trabzan ör ve 1 zincir çek. Bu nokta kalbin alt ucu.',6],
   [6,'trabzan','Halkaya 3 ikili ve 3 üçlü trabzan ör. 3 zincir çek, halkanın içine kaydır. İki lobu ortadan ayır.',8]],
  'İpi arkaya alıp sabitle. Başlangıç ipiyle ortadaki boşluğun çevresinden geçip hafifçe büz.',[6,8,9]),
 petal('Pudra Katmerli Gül',45,fine,'Sarmal çiçek',
  '49 zincir çek. 16 yelpaze oluşturup şeridi saracaksın.',
  [[48,'sık iğne','İkinci zincirden başla, sonuna kadar her zincire bir sık iğne ör.',7],
   [16,'yelpaze','1 zincir çekip dön. Bir ilmek atla, sonrakine 5 ikili trabzan ör, sonraki ilmeğe kaydır. Bu üç ilmeklik grubu toplam 16 kez yap.',8]],
  '35 cm ip bırakıp sabitle. İlk yelpazeyi sıkıca sar, diğerlerini çevresine daha gevşek dolayarak tabandaki sık iğneleri her turda birbirine dik.',[6,7,8,9]),
 hook('Gök Günlük Çanta','Çanta','Orta',410,40,72,thick,'Sık iğne ve sap',
  start(40)+' Yaklaşık 25 × 20 cm çanta. İlk 36 sıra ön yüz. Kat yerini işaretle.',
  n=>sc(n,40)+(n===36?' Taban çizgisini işaretle.':mark),
  fasten+'İkiye katla ve yanları dik. Bir yüzde 8. ilmeğe ip bağla, 42 zincirle 33. ilmeğe kaydır. Zincir boyunca geri 42 sık iğne yap, başlangıca sabitle. Diğer yüze aynı sapı yap.',{gauge:[16,18]}),
 hook('Kiremit Telefon Cebi','Kılıf ve kese','Kolay',90,16,60,cotton,'Limon kabuğu',
  start(16)+' Yaklaşık 9 × 17 cm. Telefonun enini ve kalınlığını kontrol et. 30. sırada katla.',
  n=>(n===1?'İkinci zincirden başla. ':'1 zincirle dön. ')+'“1 sık iğne, 1 ikili trabzan” grubunu 8 kez ör. İlmekleri ayrı yerlere yap.',
  fasten+'Alt kenardan katla. Cihazı prova ettikten sonra çıkarıp yanları dik. Açıklığı üstte bırak.',{sample:6,gauge:[18,18],lessons:[6,7,8,9]}),
 hook('Grafit Tablet Kılıfı','Kılıf ve kese','Kolay',250,36,90,cotton,'Kum tanesi',
  start(36)+' Bitmiş cep yaklaşık 20 × 25 cm. Önce tabletle karşılaştır. 45. sıra kat yeri.',
  n=>(n===1?'İkinci zincirle başla. ':'1 zincirle dön. ')+'Bir sık iğne, bir yarım trabzan ör. Bu ikiliyi 18 kez çalış.',
  fasten+'İkiye katla. Yanları birleştir. Dikişlerin iç yüzünde sert düğüm bırakma. Bu kılıf darbe koruması sağlamaz.',{sample:23,gauge:[18,18],lessons:[6,7,12,9]}),
 hook('Hardal Fermuarlı Kalemlik','Kılıf ve kese','Orta',145,36,32,cotton+', 20 cm fermuar, dikiş iğnesi ve ipliği','Sık iğne',
  start(36)+' Yaklaşık 20 × 16 cm açık parça. Genişliği fermuarla eşleştir.',
  n=>sc(n,36)+(n===16?' Tabanı işaretle.':''),
  fasten+'Başlangıç ve bitiş kenarlarını fermuarın iki şeridine ayrı ayrı teyelle, dişleri serbest bırak ve dik. Fermuarı yarım aç. Ters çevirip yanları dik, sonra yüzünü çevir.',{gauge:[18,20]}),
 hook('Zeytin File Çanta','Çanta','İleri',310,14,42,'Esnemeyen pamuk kordon','Zincir kemerli file',
  '58 zincir çek. Her kemer 5 zincirden oluşur. Sayaçta her kemeri bir kez işaretle.',
  n=>n===1?'İkinci zincire 1 sık iğne. 5 zincir çek, 3 taban zinciri atla, dördüncüye sık iğne yap. 14 kemer oluştur.':
   '1 zincirle dön. İlk sık iğneye 1 sık iğne ör. Her kemerin üstüne 5 zincir çekip sıradaki sık iğneye bir sık iğne ör. 14 kemer say.'+(n===21?' Kat yerini işaretle.':''),
  fasten+'21. sıradan katla, yanları birleştir. Her ağız kenarındaki 14 kemere üçer sık iğne yap. Her yüzde 8. ilmekten 35. ilmeğe 50 zincirle sap bağla. Sap boyunca 50 sık iğneyle geri dön, uçları sağlamlaştır.',{sample:null,labelAt:()=> 'kemer'}),
 hook('Leylak Bağcıklı Bant','Saç aksesuarı','Kolay',120,8,88,cotton,'İki kat',
  start(8)+' Yaklaşık 5 × 49 cm gövde ör. İki uca bağcık ekleyeceksin.',
  n=>n%2?sc(n,8):'2 zincir çekip dön. Zinciri saymadan ilk ilmekten başlayarak 8 yarım trabzan ör.',
  fasten+'Her kısa kenarın ortasına ip bağla. 35 zincir çek, tığdan ikinci zincirden başlayarak 34 sık iğneyle geri dön. Kenara sabitle. İki bağı fiyonk yap.',{gauge:[16,18],sample:4,fit:true,lessons:[6,7,12,9]}),
 hook('Mercan Üçgen Bandana','Saç aksesuarı','Orta',165,3,34,fine,'Delikli üçgen',
  '4 zincir çek. İlk sıra üçgenin ucu. İkinci sıradan itibaren iki kenara birer ilmek ekle. Aradaki zincir boşlukları birer ilmek sayılır.',
  n=>n===1?'Tığdan dördüncü zincire 3 ikili trabzan yap. Başlangıç zincirlerini sayma.':
   '3 zincirle dön, zincirleri sayma. İlk ilmeğe 2 ikili trabzan yap. '+(n%2===0?
    (n===2?'1 zincir çekip ortadaki ilmeği atla. ':'“1 zincir çek, 1 ilmek atla, sıradakine 1 ikili trabzan yap” grubunu '+(n-2)+' kez uygula. 1 zincir çekip 1 ilmek atla. '):
    'Ortadaki '+(2*n-3)+' yerin her birine (zincir boşlukları dahil) birer ikili trabzan ör. ')+'Sonuncuya 2 ikili trabzan yap. Toplam '+(2*n+1)+' yer.',
  fasten+'Geniş kenarın iki köşesine ayrı ayrı ip bağla. Her birinde 50 zincir çekip ikinci zincirden itibaren 49 kaydırmayla geri dön. İki ucu sabitle.',{countAt:n=>2*n+1,sample:22,lessons:[6,8,9],at:()=>8}),
 hook('Keten Halkalı Kemer','Aksesuar','Kolay',155,6,202,'Sık bükümlü pamuk ip ve 3,5 cm iç genişlikte iki D halka','Dar sık iğne şeridi',
  start(6)+' Şerit yaklaşık 3 × 101 cm. Halka içine düz sığmalı. Bel ölçüne yaklaşık 20 cm bağlama payı ekleyerek boyu ayarla.',
  n=>sc(n,6)+' Şeridin kenarlarını düz tut.',
  '35 cm pay bırakıp sabitle. İki halkayı aynı uca tak. Ucu 4 cm içe katla, kenarları iki sıra dik. Boş ucu iki halkadan birlikte geçir, sonra birinden geri döndür.',{gauge:[20,20],fit:true}),
 hook('Kestane Askı Kordonu','Aksesuar','Kolay',95,4,180,'Sağlam pamuk ip ve döner klips','Yarım trabzan',
  '6 zincir çek. Dönüş zincirini sayma. Yaklaşık 2 × 100 cm uzunluğunda tek şerit öreceksin. Klipsin iç enini kontrol et.',
  n=>n===1?'Tığdan üçüncü zincire bat. Sona kadar 4 yarım trabzan ör.':'2 zincirle dön. İlk ilmekten başlayıp 4 yarım trabzan yap.',
  fasten+'İki ucu aynı yönde klipsten geçirip 3 cm geri katla. İki katı birkaç geçişle dik ve hafifçe çekerek kontrol et. Yalnızca hafif aksesuarlar için kullan.',{gauge:[20,18],fit:true,sample:21,lessons:[6,12,9],at:()=>12})
]
