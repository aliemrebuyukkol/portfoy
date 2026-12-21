// Append only. Each pair contains two independent 8 × 8 charts, read from the
// top left of the finished right-handed swatch. One hex byte per visible row.
// A set bit means purl relief on the face, or half-double crochet on the hook.
const editions=[
 ['Kalp','0066ffff7e3c1800','Lale','425a7e7e3c181818'],
 ['Baklava','1824428181422418','Güneş','185a3cffef3c5a18'],
 ['Çam','183c187e3cff1818','Karlı dağ','001824425a998100'],
 ['Çapa','183c187e18995a3c','Yelken','08182c4e0ffeff3c'],
 ['Kedi','42667e5a7e3c2400','Pati','006699003c7e6600'],
 ['Dikit','8142241818181818','Kilim','81245a3c3c5a2481'],
 ['İnci','003c424242423c00','Kavun','003c429999423c00'],
 ['Kelebek','81c3e77e7ee7c381','Kurdele','0081c3ffc3812400'],
 ['Yonca','183c5affff5a3c18','Karanfil','005a7e3c183c5818'],
 ['Kuzey yıldızı','18995a3c3c5a9918','Kutup','18185affff5a1818'],
 ['Yağmur','8822441188224411','Dolu','0066660000333300'],
 ['Kemer','3c42818181818181','Köprü','003c4281ff424242'],
 ['Tarak','aaaaaaff55555500','Kafes','ff9999ff9999ff00'],
 ['Yamaç','0183c7eff7e3c180','Ufuk','0000183c7eff00ff'],
 ['Damla','08181c3e7e7e3c00','Çiy','0818244242423c00'],
 ['Çark','1c1454fff72a2838','Rüzgâr','042612ff48642000'],
 ['Başak','182a1c381c381818','Filiz','0000667e3c181818'],
 ['Dalga','0038c6010038c601','Gelgit','00c6310c00318c63'],
 ['Kum saati','ff7e3c18183c7eff','Makara','7e003c3c3c3c007e'],
 ['Pencere','ff8181ffff8181ff','Panjur','ff81bd81bd81bdff'],
 ['Tüy','03070f1a34685080','Salkım','7e182a553e1c0800'],
 ['Çizgi','cc33cc33cc33cc33','Ray','42427e42427e4242'],
 ['Deniz kabuğu','003c7edbdb7e3c00','Mercan','424a6a3c58181818'],
 ['Gece','1e38606060381e00','Hilal','3c70e0c0c0e0703c'],
 ['Zirve','1824428118244281','Vadi','8142241881422418'],
 ['Halka','3c4281999981423c','Düğüm','665a3c66663c5a66'],
 ['Zeytin','03060c1c3e7e7c38','Defne','0183462c183460c0'],
 ['Tuğla','ff8888ff2222ff88','Mozaik','ccccaaff333355ff'],
 ['Kalkan','ff8181995a422418','Taç','0099bdff7e007e00'],
 ['Kuş','0081442810000000','Uçurtma','1038543810081008'],
 ['Tomurcuk','183c7e7e3c181818','Dal','081c2a492a1c0808'],
 ['İkiz ok','22221188ee442211','Kılçık','81422418995a3c18'],
 ['Çakıl','006699660033cc33','Bal peteği','66aa996666998866'],
 ['Sarmaşık','1c2244381c224438','Kıvrım','3844221c3844221c'],
 ['Eşik','ff81819999819981','Kule','aaff7e5a7e6642ff'],
 ['Kutup ışığı','092552a54a942850','Şafak','0042183c7eff18ff']
]
const formats=[
 // Name, motif repeats across and down, supplies, fitting check, finishing.
 ['Arma',1,1,'artık ip, kumaş ve dikiş ipliği','Kumaşta yerini iğnele. Kenardan yarım santim boşluk bırak.','Armayı düz kurut. Giysiye küçük teyel dikişleriyle sabitle. Çevresini aynı renkle çırpma dikişiyle tuttur ve teyeli çek.'],
 ['Kupa altlığı',2,3,'pamuk ip ve paslanmaz iğneler','Kupanın tabanı kenarlardan taşmamalı.','Parçayı nemlendir. Dört köşeyi dik açıyla iğneleyip havlu üzerinde kurut.'],
 ['Kitap şeridi',1,5,'ince pamuk ve püskül için 6 kısa ip','Şeridin kitabın içinde rahatça kaldığını kontrol et.','Altı ipi ortadan katla. Katı kısa kenarın ortasından geçirip uçları halkadan çek. Püskülü eşit kes.'],
 ['Valiz işareti',1,4,'pamuk ip ve çıtçıt','Sapı sarınca iki uç en az 2 cm üst üste gelsin.','İşareti sapın çevresine sar. Çıtçıtın parçalarını örtüşen yüzlere dik. Kapatıp kaymadığını dene.'],
 ['Duvar süsü',3,4,'pamuk ip, ince ahşap çubuk ve askı ipi','Çubuk iki yandan en az 2 cm taşsın.','Üst kenarı çubuk çevresinde arkaya kıvırıp dik. Çubuğun uçlarına askıyı bağla. Alt kenara eşit aralıklarla saçak ekle.'],
 ['Çatal bıçak cebi',2,8,'tok pamuk ip ve işaretleyici','En geniş sapın gireceğini kontrol et.','Alt üçte biri ön yüze katla. İki yanı dik ve üst ağzı açık bırak. Çatalı yerleştirip derinliği kontrol et.'],
 ['Lavanta kesesi',2,6,'pamuk ip, kurdele ve bez lavanta torbası','Bez torbanın genişliğine dikiş payı ekle.','Kısa kenarları buluştur. Yanları dik. Torbayı içine koy ve ağızdan iki sıra aşağıdan kurdele geçirip bağla.'],
 ['Peçete halkası',1,4,'pamuk ip ve rulo peçete','Uzunluğu sarılı peçetenin çevresiyle karşılaştır.','Kısa kenarları karşılıklı hizala. Köşelerden başlayarak gizli dikişle birleştir. Dikişi alta çevir.'],
 ['Yaka süsü',1,2,'ince ip, keçe ve broş aparatı','Aparatı örtmek için arka yüzde yeterli genişlik bırak.','Keçeyi parçadan biraz küçük kes. Aparatı keçeye sıkıca dik. Keçeyi örgünün arka yüzüne sabitle.'],
 ['Fincan kuşağı',2,7,'pamuk ip ve iki bağcık','Sap çevresinde boşluk bırak. Üst kenar içme hizasının altında kalsın.','Kısa kenarların ortasına bağcıkları dik. Boş fincana sarıp sapın arkasında bağla. Kuşağı taşıma sapı olarak kullanma.'],
 ['Gözlük kılıfı',2,10,'yumuşak pamuk ve astarlık kumaş','Katlı gözlüğün enine iki yanda dikiş payı bırak.','Astarı kenarları içe kıvrılmış halde ters yüze dik. Kısa kenarları buluşturup yanları birleştir. Açık ağzı bastır.'],
 ['Anahtar askısı',1,6,'sağlam pamuk ve anahtar halkası','Şeridi ikiye katladığında elin içinden rahat geçsin.','Şeridi halkadan geçir. İki ucu üst üste bindirip kare biçiminde dik. Halkanın altında enine ikinci bir dikiş geç.'],
 ['Tepsi örtüsü',6,6,'pamuk ip ve mezura','Tepsinin iç kenarlarından birer santim pay bırak.','Hafifçe nemlendirip tepsi tabanının ölçüsüne iğnele. Kuruduğunda köşelerin düz durduğunu kontrol et.'],
 ['Kalem rulosu',6,6,'pamuk ip, dikiş ipliği ve kurdele','Kalemleri yan yana dizip bölme aralıklarını işaretle.','Alt kenarı boyun üçte biri kadar yukarı katla. İki yanı ve işaretlediğin dikey çizgileri dik. Dış kenara kurdele ekleyip sar.'],
 ['Sabun cebi',2,7,'pamuk ip ve ince kordon','Katlanınca sabundan bir parmak daha geniş olmalı.','İki kısa kenarı buluşturup yanları dik. Ağzın çevresinden kordon geçir. Kordon uçlarını bağlayıp asma halkası oluştur.'],
 ['Saksı bandı',3,10,'pamuk ip ve iki kısa lastik','Kuru dış kabın çevresini ölç. Lastikler için küçük bir aralık bırak.','İki kısa kenarı lastiklerle üstten ve alttan birleştir. Kabın üzerine geçir. Sulamadan önce bandı çıkar.'],
 ['Bileklik',1,5,'ince pamuk ve iki örgü bağ','Bileğinle şerit arasına bir parmak sığsın.','Her kısa kenara üç ip takıp saç örgüsü yap. Örgüleri düğümle sabitle. Bağları rahatça çözülecek şekilde bağla.'],
 ['Çay matı',4,4,'pamuk ip ve 4 kısa saçak demeti','Kupa ile küçük tabağın yan yana sığmasını dene.','Köşeleri hizalayıp düz kurut. Her köşeye bir saçak demeti tak. Uçlarını eşit uzunlukta kes.'],
 ['İğne defteri',4,3,'pamuk ip, keçe ve kurdele','Keçeyi her kenardan yarım santim küçük kes.','Keçe yapraklarını ters yüze yerleştir. Ortadan dikey bir sırt dikişi geç. Kapaklara bağ dikerek kapat.'],
 ['Sepet etiketi',2,2,'pamuk ip, iki bağ ve karton','Etiketin sepetin örgü aralıklarına denk gelmesini kontrol et.','Kartonla düzleştirip kartonu çıkar. İki üst köşeye bağ tak. Sepet çubuklarının arkasında düğümle.'],
 ['Defter lastiği',1,7,'pamuk ip ve yassı lastik','Kapalı defterin çevresinden şerit uzunluğunu çıkar.','Kalan açıklığa dikiş payı ekleyerek lastiği kes. Lastiği şeridin iki ucuna bindirip sağlamca dik.'],
 ['Kablo bağı',1,3,'ince pamuk ve küçük çıtçıt','Rulo kablo üzerinde çıtçıt yerini belirle.','Bir çıtçıtı ilk ucun önüne, eşini diğer ucun arkasına dik. Kapalıyken kabloyu sıkıştırmadığını kontrol et.'],
 ['Deniz taşı zarfı',2,5,'pamuk ip ve düz bir taş','Taşı ortalayarak yan dikişleri işaretle.','Alt iki bölümü üst üste katla ve yanları dik. Kalan beşte biri kapak yap. Kapağı öndeki yatay bir bağ altına geçir.'],
 ['Uyku maskesi kılıfı',5,7,'yumuşak ip ve saten astar','Katlanmış maske için iç genişliği ölç.','Astarı ters yüze tuttur. Alt yarıyı yukarı katla. Yanları kenar ilmeklerinden birleştir, ağzı açık tut.'],
 ['Kulak bandı',2,15,'esnek yün ve yardımcı ip','Baş çevresinden yaklaşık 3 cm kısa bir şerit hedefle.','Şeridi burmadan kısa kenarları hizala. İki ucu esnek bir dikişle birleştir. Dikişi enseye getir.'],
 ['Kapı kolu süsü',2,4,'pamuk ip, dolgu ve askı','Katlanan kenarların birbirine eşit olmasına bak.','Enine katlayıp iki yanı dik. İnce bir dolgu ekle. Askı uçlarını en üste sıkıştırıp açıklığı dik.'],
 ['Sofra şeridi',5,20,'pamuk keten karışımı ve mezura','Servis tabaklarına iki yanda boşluk bırak.','Boyuna kenarları eşitleyerek düz kurut. Kısa uçların her iki ilmeğinde bir pamuk saçak bağla.'],
 ['Çanta paneli',4,5,'tok pamuk ip ve bez çanta','Bez yüzeyde sapların altına sığdır.','Paneli çantaya ortala. İçine karton koyup yalnız ön kumaşı yakalayarak üç kenarı dik. Üstü cep olarak bırak.'],
 ['Taç minderi',3,8,'yumuşak ip ve dolgu','Katlandığında iki yüzün yüksekliklerini eşitle.','Parçayı ikiye katla. İki kenarı dik. Az dolgu ile kabartıp son kenarı kapat.'],
 ['Duvar cebi',4,8,'pamuk ip, iki halka ve astar','Cebe girecek eşyayı koyup kat çizgisini belirle.','Astarı arkaya dik. Alt kısmı katlayarak yanları sabitle. Üst köşelere birer asma halkası dik.'],
 ['Kavanoz örtüsü',3,5,'ince pamuk ve bağcık','Kavanoz kapağından her yöne iki parmak taşmalı.','Örtüyü kapağa ortala. Kapağın altından bağcıkla çevrele. Kenarları eşit dağıt.'],
 ['Fular halkası',1,3,'ipeksi ip ve yün iğnesi','İkiye katlı fuları şeridin içine alıp bolluğunu kontrol et.','Kısa uçları birleştir. Dikişin yanında kalan ipi birkaç ilmek boyunca gizle. Fuların uçlarını halkadan geçir.'],
 ['İğnelik',2,5,'pamuk ip, bez iç kese ve dolgu','İç keseyi örgünün katlı boyundan biraz küçük hazırla.','İç keseyi doldurup dik. Örgüyü çevresine katla. Kalan üç açıklığı çırpma dikişiyle kapat.'],
 ['Örgü aleti cebi',3,11,'tok pamuk ip, keçe ve bağ','En uzun aletin ucunu kapak altında bırak.','Keçeyi arka yüz boyunca dik. Alt beş desen bloğunu yukarı katlayıp yanları kapat. Kalan kısmı kapak yapıp bağ ekle.'],
 ['Kumanda kılıfı',2,10,'esnek ip ve işaretleyici','Kumandanın enine kalınlığının yarısını ekle.','Kısa uçları eşleştir. Yan dikişleri alttan yukarı yap. Kumandayı yerleştirip açık kenarı dışa kıvır.'],
 ['Pano',5,7,'pamuk ip ve boş çerçeve','Görünen alanın dışına bir kenar payı bırak.','Parçayı düz kurut. Asitsiz bir kartona arka kenarlardan ip geçirerek ger. Yüzeyi ezmeden çerçeveye yerleştir.']
]
const names={D:'düz',T:'ters',S:'sık iğne',Y:'yarım trabzan'}
const describe=row=>row.match(/(.)\1*/g).map(g=>g.length+' '+names[g[0]]).join(', ')
function build(index,type){
 const [design,mask]=editions[index].slice(type*2)
 const [item,across,down,supplies,fit,finish]=formats[index]
 const face=mask.match(/../g).map(pair=>parseInt(pair,16).toString(2).padStart(8,'0'))
 const repeat=face.slice().reverse().map((line,r)=>{
  // Work right to left on odd numbered rows. Purl relief on the back
  // requires knitting the inverse of the front-facing chart.
  const codes=type?'SY':r%2?'TD':'DT'
  return [...(r%2?line:[...line].reverse())].map(bit=>codes[+bit]).join('')
 })
 const count=across*8+4,rows=down*8+4,edge=type?'S':'D',id=2*index+type
 const inside=n=>n>2&&n<=rows-2
 const band=n=>repeat[(n-3)%8]
 const sequence=n=>inside(n)?edge.repeat(2)+band(n).repeat(across)+edge.repeat(2):edge.repeat(count)
 const gauge=type?[18,18]:[20,26]
 const size=Math.round(count*10/gauge[0])+' × '+Math.round(rows*10/gauge[1])+' cm'
 const start=type?count+1:count
 const turn=n=>type?(n===1?'Tığdan ikinci zincire bat. ':'1 zincir çekip dön. Dönüş zincirini sayma. '):n===1?'':'Örgüyü çevir. '
 const work=n=>turn(n)+(!inside(n)?count+' '+names[edge]+' ör. Bu sıra kenar bandı.':
  'İlk 2 '+names[edge]+' ör. '+(across===1?describe(band(n))+' ör. ':'“'+describe(band(n))+'” grubunu '+across+' kez ör. ')+'Son 2 '+names[edge]+' ör.')
 const tip=type?'Şemayı alttan yukarı oku. Koyu hücrelerde yarım trabzan, açık hücrelerde sık iğne yap. Her sırada sekiz taban ilmeği kullan.':
  'Şemayı alttan yukarı oku. Ön yüzde koyu hücreler ters, açıklar düz. Arka yüzde işlemler yer değiştirir. Provadaki sırayı izle.'
 const finishSteps=[type?'İpi 20 cm payla kes ve son halkadan geçir.':count+' ilmeği gevşekçe kapat.',...finish.split(/(?<=\.) /u),'Uçları ters yüzde dokuya gizle.']
 return {name:design+' · '+item,photo:'chart'+id,design,face,repeat,group:['Küçük hediyeler','Sofra ve ev','Kitap ve kırtasiye','Günlük aksesuar','Duvar atölyesi','Kumaş ve örgü'][[0,1,2,3,4,1,0,1,3,1,3,3,1,2,1,1,3,1,2,0,2,3,0,3,3,4,1,5,5,4,1,3,5,2,3,4][index]],
 type,count,rows,sequence,work,gauge,level:across*down>24?'Orta':'Kolay',sample:32+id,
 minutes:Math.ceil((12+count*rows*(type ? .085 : .06))/5)*5,
 tools:supplies+', '+(type?'ipe uygun tığ':'ipe uygun iki şiş')+', mezura, yün iğnesi ve makas.',
 prep:start+(type?' zincir çek.':' ilmek at.')+' Önce iki sıra kenar ör. Her iki yanda 2 ilmek ayır. '+across+' motif enine, '+down+' motif boyuna çalış. Son iki sıra yine kenar. Dikiş öncesi hedef ölçü '+size+'. '+fit,
 lessons:type?[5,6,7,12,9]:[0,1,2,3,4],tip,measure:fit,checks:{2:'İki kenar sırası tamam. İlk motif için 2 ilmekten sonra işaret koy.',10:'İlk desen bandı bitti. '+fit},finishSteps,end:finishSteps.join(' ')}
}
export const studioProjects=editions.flatMap((_,i)=>[build(i,0),build(i,1)])
export const studioSamples=studioProjects.map(p=>[p.design,p.repeat,p.tip+' '+p.measure])

// Project rows 1–2 and the last two are borders, outside the chart repeat.
export function chartGuide(p,n,left){
 if(!p.repeat||n<3||n>p.rows-2)return ''
 const r=(n-3)%8,block=Math.floor((n-3)/8)+1
 const goingLeft=(r%2===0)!==left
 return `<details class="chartGuide"><summary>Desen ${block} / ${(p.rows-4)/8} · Şemada ${r+1}. sıra ${goingLeft?'←':'→'}</summary>
 <div class="chartGuideBody"><div aria-hidden="true" class="chartFocus ${left?'leftChart':''}"><img src="assets/${p.photo}.webp" alt=""><span style="--line:${7-r}"></span></div>
 <p>${p.tip} Bu sırayı ${goingLeft?'sağdan sola':'soldan sağa'} izle. İki yandaki kenar ilmekleri şemaya dahil değil.</p></div></details>`
}
