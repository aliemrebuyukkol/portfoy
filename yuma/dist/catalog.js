import {studioProjects} from './studio-collection.js'
import {giftProjects} from './gifts.js'
import {attachSequence,stripe} from './sequence.js'
import {pocketProjects} from './pockets.js'
import {gardenProjects} from './garden.js'
import {knits} from './knits.js'
import {hooks} from './hooks.js'
// Version 8 is a fixed batch. Keep future releases in a separate batch and
// append it AFTER this one. Existing device data uses the numeric position.
const release8=[...knits,...hooks]
export const types = ['Şiş örgüsü', 'Tığ işi']
export const projects = [
  {
    name:'Adaçayı Bardak Altlığı', photo:'hero', type:0, level:'Başlangıç', time:'45 dk', rows:20, count:10,
    tools:'Kalın pamuk ip, etikete uygun iki şiş, yün iğnesi ve makas.',
    prep:'Şişe ilk düğüm dahil 10 ilmek at. Her iki yüzü de düz örerek haroşa dokusu oluşturacaksın.',
    work:()=> '10 ilmeğin tamamını düz ör. Son ilmekten sonra örgüyü çevir.',
    end:'10 ilmeği gevşekçe kapat. Uçları yün iğnesiyle birkaç ilmeğin içinden geçir ve kes. Hafifçe nemlendirip düz kurut.',
    lessons:[0,1,2,4]
  },{
    name:'Gül Kurusu Saç Bandı', photo:'item0', type:0, level:'Orta', time:'2 sa', rows:72, count:16,
    tools:'Esnek, kalın yün karışımı ip, iki şiş, mezura ve yün iğnesi.',
    prep:'16 ilmek at. Hedef çevre, baş ölçünden yaklaşık 4 cm kısa olsun. 72 sıra örnek hedeftir. Ölçüne göre sayacı düzenleyebilirsin.',
    work:()=> '1 düz, 1 ters sırasını 8 kez tekrarla. Çevirince düz görüneni düz, ters görüneni ters ör.',
    end:'Esnekçe kapat. İki kısa ucu ayrı ayrı ikiye katla. Katları iç içe geçirip dört katı birlikte dik. Dikişi içe çevir.',
    lessons:[1,2,3,10,4]
  },{
    name:'Limon Mini Çanta', photo:'item1', type:1, level:'Orta', time:'3 sa', rows:36, count:22,
    tools:'Kalın sarı pamuk ip, uygun tığ, iki işaretleyici ve yün iğnesi.',
    prep:'23 zincir çek. İki eşit yüz için tek parça öreceksin. Dönüş zincirleri ilmek sayısına dahil değil.',
    work:n=>n===1?'Tığdan ikinci zincirden itibaren 22 sık iğne yap.':'1 zincirle dön ve 22 sık iğne yap. İlk ve son ilmeği işaretle.',
    end:'İpi sabitle. Parçayı ikiye katla ve yanlarını dik. Her yüzde, kenarlardan 5 ilmek içeride ip bağla, 20 zincir çek ve karşı işarete sabitle. Zincirin üzerine bir sıra sık iğne örüp uçları gizle.',
    lessons:[5,6,7,9]
  },{
    name:'Lavanta Atkı', photo:'item2', type:0, level:'Kolay', time:'5 sa', rows:160, count:18,
    tools:'Kalın lila ip, etikete uygun iki şiş, mezura ve yün iğnesi.',
    prep:'18 ilmek at. İlk 10 sıranın uzunluğunu ölç. İstediğin boya göre sıra hedefini düzenle.',
    work:()=> '18 ilmeği düz ör. Kenarı sıkmadan örgüyü çevir.',
    end:'İlmekleri gevşekçe kapat. İp uçlarını aynı renkteki dokunun içinde birkaç santim yürüt ve düz kurut.',
    lessons:[1,2,4]
  },{
    name:'Mandalina Cüzdan', photo:'item3', type:1, level:'Kolay', time:'1 sa 30 dk', rows:30, count:21,
    tools:'Turuncu pamuk ip, uygun tığ, ahşap düğme ve yün iğnesi.',
    prep:'22 zincir çek. Alt 12 sıra ön yüz, sonraki 12 sıra arka yüz, son 6 sıra kapak olacak.',
    work:n=>n===1?'İkinci zincirden başlayıp 21 sık iğne ör.':n===28?'Dönüş zinciri çek. 9 sık iğne ör, 3 zincir çek, 3 ilmek atla, 9 sık iğne ör. Düğmeyi delikte dene.':n===29?'1 zincirle dön. 9 sık iğne, deliğe 3 sık iğne, son 9 ilmeğe birer sık iğne ör.':'1 zincirle dön. 21 sık iğne ör.',
    end:'İpi sabitle. İlk 12 sırayı ikinci 12 sıranın üzerine katla, yanları dik. Kapağı indir ve deliğe denk gelen yere uygun düğmeyi dik.',
    lessons:[6,7,9]
  },{
    name:'Çizgili El Bezi', photo:'item4', type:1, level:'Başlangıç', time:'1 sa', rows:24, count:24,
    tools:'Krem ve yeşil pamuk ip, uygun tığ, yün iğnesi.',
    prep:'Krem iple 25 zincir çek. Her 2 sırada bir renk değiştireceksin.',
    work:n=>n===1?'İkinci zincirden başla. Krem iple 24 sık iğne ör.':
      (n%2?'Önceki sıranın son sık iğnesindeki son çekişi yeni renkle yap. ':'')+
      '1 zincirle dön. '+(stripe(n)==='yeşil'?'Yeşil':'Krem')+' iple 24 sık iğne ör.',
    end:'İpi sabitle. Uçları aynı renkli sıralarda gizle. Bezi yıkayıp düz kurut.',
    lessons:[6,7,9]
  },{
    name:'Bulut Kitap Ayracı',photo:'extra0',type:0,level:'Kolay',time:'50 dk',rows:44,count:10,
    tools:'İnce pamuk ip, etikete uygun iki şiş, makas ve isteğe bağlı püskül için ek ip.',
    prep:'10 ilmek at. Ayracı kitabının boyuna göre kısa tut. İlk ve son ilmekler de lastiğe dahil.',
    work:()=> 'Bir düz, bir ters ör. Bu çifti toplam 5 kez yap. İpi her geçişte şişlerin arasından taşı.',
    end:'Düzü düz, tersi ters örerek gevşekçe kapat. Beş eşit ipi ortadan katla, kat yerini kısa kenara geçir ve uçları içinden çek. Püskülü eşitle.',
    lessons:[1,2,3,10,4]
  },{
    name:'Orman Fuları',photo:'extra1',type:0,level:'Orta',time:'3 sa',rows:60,count:62,
    tools:'Orta kalınlıkta yün, uygun iki şiş, mezura, yün iğnesi. Bu tarif küçük bir boyun aksesuarı içindir.',
    prep:'62 ilmek at. Geniş kenardan uca doğru çalışacaksın. Üst kenarın boyunu ölç. Boynuna rahatça yetmezse uçları bağlamak yerine bir broşla tuttur.',
    countAt:n=>62-n,
    work:n=>'İlk iki ilmeği birlikte düz ör. '+(62-n-1)+' ilmeği tek tek düz ör. Çevirmeden önce '+(62-n)+' ilmek say.',
    end:'Kalan iki ilmeği birlikte düz ör. 15 cm payla ipi kesip tek halkadan geçir. İp uçlarını gizle ve üçgeni düz zeminde kurut.',
    lessons:[1,2,11]
  },{
    name:'Krem Bardak Kılıfı',photo:'extra2',type:1,level:'Kolay',time:'1 sa',rows:24,count:10,
    tools:'Orta kalınlıkta pamuk ip, uygun tığ, yün iğnesi ve mezura.',
    prep:'12 zincir çek. Kısa kenar kılıfın yüksekliği olacak. Örgüyü boş bardağın etrafına sararak dene. Uzun kenarı çevreye uyarlamak için hedef sıra sayısını düzenle.',
    work:n=>n===1?'Tığdan üçüncü zincire bat. Son zincire kadar 10 yarım trabzan yap.':'2 zincir çekip dön. İlk gerçek ilmekten başlayarak 10 yarım trabzan yap. İki dönüş zincirini sayma.',
    end:'İpi dikiş payı bırakarak sabitle. İki kısa kenarı eşleştir ve dik. Kılıfı boş bardakta dene. Kayarsa dikişi biraz içeri al.',
    lessons:[5,6,12,9]
  },{
    name:'Tarçın Flama',photo:'extra3',type:1,level:'Kolay',time:'40 dk',rows:15,count:2,
    tools:'Kiremit rengi pamuk ip, uygun tığ, işaretleyici ve asmak için pamuk kordon.',
    prep:'İki zincir çek. Üçgenin sivri ucundan başlayacaksın. Artırma için aynı yere iki sık iğne yapılır.',
    countAt:n=>n+1,
    work:n=>n===1?'Tığdan ikinci zincire iki sık iğne yap. Aynı tabanda iki ilmek olmalı.':'Bir zincir çekip dön. İlk ilmeğe iki sık iğne, kalan '+(n-1)+' ilmeğe birer sık iğne yap. Sıra sonunda '+(n+1)+' ilmek say.',
    end:'Son ilmeği sabitle ve uçları gizle. Asma kordonunu geniş kenardaki ilmeklerin arasından eşit aralıklarla geçir.',
    lessons:[5,6,7,13,9]
  },{
    name:'Mercan Fiyonk',photo:'mini0',type:0,mini:true,level:'İlk projem',time:'20 dk',rows:12,count:3,
    tools:'Orta kalınlıkta pamuk ip, ip etiketine uygun iki şiş, yün iğnesi ve makas.',
    prep:'İlk düğüm dahil 3 ilmek at. Her sırada yalnızca düz ör.',
    work:n=>n===1?'İp arkadayken 3 ilmeği de düz ör.':'Örgüyü çevir. İp arkadayken 3 ilmeği de düz ör.',
    end:'Üç ilmeği gevşek kapat. Uçları gizle. Şeridin ortasını ayrı bir iple dört kez sar, arkada bağla ve uçları gizle.',
    lessons:[0,1,2,4]
  },{
    name:'Adaçayı Anahtarlık',photo:'mini1',type:1,mini:true,level:'İlk projem',time:'20 dk',rows:12,count:2,
    tools:'Orta kalınlıkta pamuk ip, ip etiketine uygun tığ, yün iğnesi, makas ve şeridin geçeceği bir anahtarlık halkası.',
    prep:'3 zincir çek. Tığdaki halkayı sayma.',
    work:n=>n===1?'Tığdan ikinci zincire ve son zincire birer sık iğne ör.':'1 zincir çekip dön. İki ilmeğin de üstündeki iki ipin altına girerek birer sık iğne ör.',
    end:'İpi uzun bırakıp sabitle. Şeridi halkadan geçir, iki kısa kenarı üst üste getirip dik ve uçları gizle.',
    lessons:[5,6,7,9]
  },
  ...release8.map((p,i)=>({...p,photo:'yarn'+i})),
  ...gardenProjects,
  ...pocketProjects,
  ...giftProjects,
  ...studioProjects
]
const legacy=[
 ['Ev tekstili',45,'Haroşa',8],['Saç aksesuarı',120,'İnce lastik',0],
 ['Çanta',180,'Sık iğne',20],['Boyunluk ve şal',300,'Haroşa',8],
 ['Kılıf ve kese',90,'Düğme deliği',20],['Ev tekstili',60,'Renk geçişi',20],
 ['Aksesuar',50,'Lastik ve püskül',0],['Boyunluk ve şal',180,'Üçgen ve eksiltme',8],
 ['Kılıf ve kese',60,'Yarım trabzan',21],['Ev dekoru',40,'Üçgen ve artırma',20],
 ['Saç aksesuarı',20,'Haroşa',8],['Aksesuar',20,'Sık iğne',20]
]
for(const [i,p] of projects.entries()){
 attachSequence(p,i)
 if(i<legacy.length)[p.group,p.minutes,p.design,p.sample]=legacy[i]
 p.unit??='sıra'
 const h=Math.floor(p.minutes/60),m=p.minutes%60
 p.time??=[h?h+' sa':'',m?m+' dk':''].filter(Boolean).join(' ')
}
export const firstProject=tool=>projects.findIndex(p=>p.mini&&p.type===tool)
export const stitchGoal=(p,w)=>p.countAt?.(Math.min(w.total,w.row+1))??p.count
export const adjustable=i=>[1,3,8].includes(i)||!!projects[i]?.fit
export const lessons = [
  {"name":"İlk düğüm","question":"İlk düğüm nasıl durmalı?","answers":["Şişe sıkışmalı","Şişte rahatça kaymalı"],"correct":1},
  {"name":"İlmek atma","question":"Yeni ilmeği çekerken eski ilmeği ne yaparsın?","answers":["Şişte tutarım","Şişten çıkarırım"],"correct":0},
  {"name":"Düz örgü","question":"Düz örmeye başlarken ip nerede?","answers":["Örgünün önünde","Örgünün arkasında"],"correct":1},
  {"name":"Ters örgü","question":"Ters ilmeğe geçerken ipi nereye alırsın?","answers":["İki şiş arasından öne","Şişlerin üzerinden arkaya"],"correct":0},
  {"name":"İlmek kapatma","question":"Her aşırmadan hemen sonra etkin şişte kaç ilmek kalır?","answers":["İki","Bir"],"correct":1},
  {"name":"Tığa ilk düğüm","question":"Düğümü tığda nasıl ayarlarsın?","answers":["Kayacak kadar gevşek","Hareketsiz olacak kadar sıkı"],"correct":0},
  {"name":"Zincir çekme","question":"Zincir sayarken hangisini dışarıda bırakırsın?","answers":["İlk V’yi","Tığdaki canlı ilmeği"],"correct":1},
  {"name":"Sık iğne","question":"Son çekişte kaç ilmekten geçersin?","answers":["İki","Üç"],"correct":0},
  {"name":"İkili trabzan","question":"İlk iki ilmekten geçmeden önce tığında kaç ilmek var?","answers":["İki","Üç"],"correct":1},
  {"name":"İpi sabitleme","question":"İp payı neden bırakılır?","answers":["Ucu dokuya gizlemek için","Yeni ilmek saymak için"],"correct":0},
  {"name":"Lastik örgü","question":"Bir düzden sonra ters örmek için ip nereden geçer?","answers":["Şişin üzerinden","İki şişin arasından"],"correct":1},
  {"name":"İki ilmeği birlikte örme","question":"8 ilmeklik bir sırada bir kez iki ilmeği birlikte örersen kaç ilmek kalır?","answers":["7","6"],"correct":0},
  {"name":"Yarım trabzan","question":"Son çekişte kaç halkadan birden geçersin?","answers":["İki","Üç"],"correct":1},
  {"name":"Sık iğne artırma","question":"İkinci sık iğneyi nereye yaparsın?","answers":["İlkiyle aynı tabana","Bir sonraki tabana"],"correct":0}
]
