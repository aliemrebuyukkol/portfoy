// Projects 60–65. A sequence represents finished stitches, in working order.
const pockets=[
 {name:'Zeytin Kartlık',type:0,design:'Pirinç',sample:2,level:'Kolay',minutes:65,
  count:20,rows:34,gauge:[20,28],yarn:'Zeytin yeşili pamuk ip ve ölçü almak için bir kart.',
  prep:'İlk düğümü de sayarak 20 ilmek at. Örgü kartından yaklaşık bir parmak geniş olmalı.',
  sequence:n=>(n%2?'DT':'TD').repeat(10),
  work:n=>(n%2?'1 düz, 1 ters':'1 ters, 1 düz')+' ör. Bu ikiliyi 10 kez yap.'+(n===17?' Kat yerini işaretle.':''),
  measure:'İkiye katla. Kart kolayca giriyor ve hafifçe dışarı taşıyorsa boyu uygun.',
  finishSteps:['20 ilmeği gevşek kapat. Dikiş için iki karış ip bırak.','Şeridi 17. sıradan katla. Başlangıç kenarı ile bitiş kenarı üst üste gelsin.','Kat yerinden başlayarak iki yan kenarı ayrı ayrı dik. Üstü açık bırak.','Uçları iç yüzde gizle. Kartı yerleştir.']},
 {name:'Papatya Bardak Altlığı',type:0,design:'Haroşa ve çiçek işleme',sample:8,level:'Başlangıç',minutes:50,
  count:16,rows:28,gauge:[16,28],yarn:'Sarı pamuk ip, birer karış beyaz ve koyu sarı ip.',
  prep:'Sarı iple düğüm dahil 16 ilmek at. İki yüzü de düz öreceksin.',
  sequence:()=>'D'.repeat(16),work:n=>'16 ilmeğin hepsini düz ör.'+(n===14?' Ortayı bulmak için 8. ilmeğe kısa bir ip tak.':''),
  measure:'Kenarlar birbirine yakın uzunlukta olsun. Gerekirse sıra hedefini değiştir.',
  fit:true,finishSteps:['İlmekleri gevşekçe kapat. Örgüyü düz bir yere ser.','Beyaz ipi iğneye takıp arkadan ortaya çık. Merkezden 1 cm dışarıya bat ve merkezin hemen yanından çık.','Aynı çizginin üzerinden bir kez daha geç. Bu şekilde merkezden dışarı doğru sekiz yaprak işle.','Koyu sarıyla ortasına üç küçük yatay dikiş yap. İşaret ipini çıkarıp uçları arkada gizle.']},
 {name:'Mavi Bilek Isıtıcı',type:0,design:'İnce lastik',sample:0,level:'Kolay',minutes:55,
  count:32,rows:20,gauge:[20,26],yarn:'Esnek mavi yün karışımı ve mezura.',
  prep:'Bir bileklik için gevşekçe 32 ilmek at. Başlangıç kenarı elinin en geniş yerinden geçebilmeli.',
  sequence:()=>'DT'.repeat(16),work:n=>'Bir düz, bir ters ör. Bu çifti 16 kez yap.'+(n===6?' Şeridi bileğinde dene. Sıkıyorsa daha kalın şişle yeniden başla.':''),
  measure:'Şeridin iki yanını birleştirip elinden rahat geçtiğini kontrol et.',
  finishSteps:['Düz görüneni düz, ters görüneni ters örerek gevşek kapat. 30 cm pay bırak.','Başlangıç kenarı altta kalsın. Kısa yan kenarları birleştirip sıra sıra dik.','İplikleri içte gizle. Bir çift için aynı ölçülerle bir tane daha ör.']},
 {name:'Gül Fiyonk Toka',type:1,design:'Sık iğne ve büzgü',sample:20,level:'Başlangıç',minutes:30,
  count:14,rows:7,gauge:[16,18],yarn:'Pembe pamuk ip, delikli metal toka ve dikiş ipliği.',
  prep:'15 zincir çek. Tığda duran halkayı bu sayıya ekleme.',
  measure:'Ortadan sıkıştırarak tokada dene. Kumaş iki yandan biraz taşmalı.',
  finishSteps:['İpi 45 cm payla kes. Ucu tığdaki halkadan geçir ve sıkıştır.','Ucu arka yüzde gizlice ortaya kadar yürüt. Ortayı akordeon gibi iki kez katla.','Uzun ipi katların çevresine beş kez sar. Arkada birkaç ilmekten geçirip sabitle.','Fiyongu toka üzerindeki deliklerden dik. Mandalın rahat açıldığını kontrol et.']},
 {name:'Deniz Kitap Ayracı',type:1,design:'Sık iğne ve püskül',sample:20,level:'Başlangıç',minutes:40,
  count:5,rows:42,gauge:[20,24],yarn:'İnce turkuaz pamuk ip, krem ip ve bir kitap.',fit:true,
  prep:'6 zincir çek. Son halkayı tığda bırak. Zincirdeki altı V’yi parmağınla say.',
  measure:'Şeridi kitabın sayfasına koy. Sayfadan biraz kısa olduğunda bitir.',
  finishSteps:['İpi kesip son halkadan geçir. İki ucu da arka yüzde gizle.','Krem ipten sekiz tane 14 cm parça kes. Bir araya getirip ortadan katla.','Tığla kısa kenarın ortasından kat yerini geçir. Tüm uçları oluşan halkadan çek.','Püskülü sıkıştır. Uçları aynı boyda kes.']},
 {name:'Nar Kalem Kılıfı',type:1,design:'Sık iğne ve yan dikiş',sample:20,level:'Başlangıç',minutes:45,
  count:8,rows:33,gauge:[20,22],yarn:'Kırmızı pamuk ip ve ölçü için bir kalem.',fit:true,
  prep:'9 zincir çek. İlk sıradan sonra şeridi kaleme sar. Kenarlar rahatça birleşmeli.',
  measure:'Kalemi uzunlamasına yerleştir. Tutabilmek için üstte yaklaşık iki parmak dışarıda bırak.',
  finishSteps:['30 cm ip bırakıp sabitle. Kalemi çıkar.','Uzun kenarları üst üste getir. Son ördüğün kısa kenarı birkaç dikişle kapat.','Köşeden başlayarak uzun kenarları birbirine dik. Diğer kısa kenar açık kalsın.','Uçları gizle. Kalemi kapalı uca doğru kaydır.']}
]
export const pocketProjects=pockets.map((p,i)=>{
 const crochet=p.type===1
 const lessons=crochet?[5,6,7,9]:p.sample===8?[0,1,2,4]:[0,1,2,3,4]
 return {group:'İlk parçalar',photo:'pocket'+i,lessons,
  tools:p.yarn+' İpe uygun '+(crochet?'tığ':'iki şiş')+', yün iğnesi ve makas.',
  sequence:()=>'S'.repeat(p.count),
  work:n=>(n===1?'Tığdan ikinci zincirden başla. ':'1 zincir çekip dön. Dönüş zincirini sayma. ')+p.count+' sık iğne ör.',
  end:p.finishSteps.join(' '),...p}
})
