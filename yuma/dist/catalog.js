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
    lessons:[1,2,3,4]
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
      '1 zincirle dön. '+(Math.floor((n-1)/2)%2?'Yeşil':'Krem')+' iple 24 sık iğne ör.',
    end:'İpi sabitle. Uçları aynı renkli sıralarda gizle. Bezi yıkayıp düz kurut.',
    lessons:[6,7,9]
  }
]
export const lessons = [
  ['İlk düğüm', 'Yumaktan yaklaşık 20 cm ip bırak. İpi kendi üzerinden geçirerek bir halka yap.',
   'Yumağa bağlı ipi halkanın arkasına getir. Küçük bir kıvrımını halkanın içinden öne çek.',
   'Yeni ilmeği şişe geçir. İp uçlarını çekerek ayarla. İlmek şiş üzerinde kolayca kaymalı.',
   'İlk düğüm nasıl durmalı?', ['Şişe sıkışmalı','Şişte rahatça kaymalı'],1],
  ['İlmek atma', 'İlk düğüm pasif şişteyken etkin şişi ilmeğin ön bacağından arkaya doğru geçir.',
   'Yumağa giden ipi etkin şişin ucuna dola. Yeni halkayı öne çek, ilk ilmeği bırakma.',
   'Yeni halkayı pasif şişin ucuna geçirip hafifçe sık. En yeni ilmeğe batarak tekrarla.',
   'Yeni ilmeği çekerken eski ilmeği ne yaparsın?', ['Şişte tutarım','Şişten çıkarırım'],0],
  ['Düz örgü', 'İpi örgünün arkasına al. Etkin şişi ilk ilmeğin ön bacağından arkaya geçir.',
   'İpi etkin şişin ucuna al. Doladığın ipi iki şişin arasından ilmeğin önüne çek.',
   'Yeni ilmek etkin şişte kalsın. Eski ilmeği pasif şişten kaydır. Sıra sonunda sayını kontrol et.',
   'Düz örmeye başlarken ip nerede?', ['Örgünün önünde','Örgünün arkasında'],1],
  ['Ters örgü', 'İpi iki şişin arasından öne getir. Etkin şişi önden, pasif şişin ucuna doğru ilk ilmeğe batır.',
   'İpi etkin şişin ucundan dola. Şişi geriye çekerek yeni ilmeği örgünün arkasına çıkar.',
   'Eski ilmeği pasif şişten bırak. Önde oluşan küçük yatay çıkıntıyı kontrol et.',
   'Ters ilmeğe geçerken ipi nereye alırsın?', ['İki şiş arasından öne','Şişlerin üzerinden arkaya'],0],
  ['İlmek kapatma', 'İki ilmeği düz ör. Şimdi etkin şişte iki ilmek var.',
   'Pasif şişin ucuyla etkin şişin ilk örülen ilmeğini kaldır. İkinci ilmeğin ve şiş ucunun üzerinden aşır.',
   'Bir ilmek daha örüp aşırmayı tekrarla. Son ilmekte 15 cm ip bırakıp kes, ucu halkadan geçirip sık.',
   'Her aşırmadan hemen sonra etkin şişte kaç ilmek kalır?', ['İki','Bir'],1],
  ['Tığa ilk düğüm', 'İp ucundan bir karış bırak. İpi üst üste getirerek halka oluştur.',
   'Yumağa giden ipten bir kıvrımı bu halkanın içinden çek. Serbest ucu çekip düğümü oturt.',
   'Tığı yeni ilmeğe geçir. İlmeği tığın gövdesinde rahatça kayacak kadar ayarla.',
   'Düğümü tığda nasıl ayarlarsın?', ['Kayacak kadar gevşek','Hareketsiz olacak kadar sıkı'],0],
  ['Zincir çekme', 'Başlangıç ilmeğini tığın gövdesinde tut. Düğümü diğer elinin başparmağı ve orta parmağıyla kavra.',
   'Tığı yumağa bağlı ipin altından geçirerek ipi yakala. Kancanın ağzını hafifçe aşağı çevir.',
   'İpi mevcut ilmeğin içinden çek. Her V bir zincirdir. Tığdaki canlı ilmeği sayma.',
   'Zincir sayarken hangisini dışarıda bırakırsın?', ['İlk V’yi','Tığdaki canlı ilmeği'],1],
  ['Sık iğne', 'İlk sıra için tığdan ikinci zincire bat. Sonraki sıralarda önceki sıranın V şeklindeki iki kanadının altına gir.',
   'İpi yakalayıp geri çek. Tığın üzerinde şimdi iki ilmek olmalı.',
   'İpi yeniden al ve iki ilmekten tek seferde geçir. Sıranın sonunda bir dönüş zinciri çekip çevir.',
   'Son çekişte kaç ilmekten geçersin?', ['İki','Üç'],0],
  ['İkili trabzan', 'Tığa bir kez ip dola. Alıştırma için tığdan dördüncü zincire bat.',
   'İpi yakala ve geri çek. Üç ilmeğin oldu. İpi tekrar alıp ilk iki ilmekten geçir.',
   'İpi yeniden al, kalan iki ilmekten geçir. Tığında tek canlı ilmek kalmalı.',
   'İlk iki ilmekten geçmeden önce tığında kaç ilmek var?', ['İki','Üç'],1],
  ['İpi sabitleme', 'Son sık iğneyi ör. Tığında tek canlı ilmek kaldığını kontrol et.',
   'Yaklaşık 15 cm pay bırakıp ipi kes. Serbest ucu son ilmeğin içinden tamamen çek.',
   'Nazikçe sık. Ucu yün iğnesine takıp örgünün tersinde birkaç ilmeğin içinden geçir, yön değiştirerek gizle.',
   'İp payı neden bırakılır?', ['Ucu dokuya gizlemek için','Yeni ilmek saymak için'],0]
]

