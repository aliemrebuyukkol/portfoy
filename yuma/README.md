# Yuma · Örgü atölyen

![Yuma](dist/assets/yuma.svg)

Türkçe örgü eğitimi ve proje takibi için web uygulaması ve [iPhone ve iPad projesi](ios/README.md). Web sürümü doğrudan `dist/` içinden çalışır. iOS sürümü aynı içeriği cihazda saklar. [Xcode kurulumu, cihaz testleri ve TestFlight yükleme adımları](ios/README.md) için iOS kılavuzuna bak.

![Yuma · İlk ders](dist/assets/welcome.webp)

## Yerel kullanım

Bu dalın kök dizininde aşağıdaki komutları çalıştır.

```sh
cd yuma
npm test
npm start
```

Testler Node.js 20+ ile çalışır. Başlatma komutu Python 3 ile yalnızca yerel makinede bir statik sunucu açar. Tarayıcıda [Yuma’yı aç](http://127.0.0.1:8080/). Alternatif olarak `dist/` dizinini herhangi bir HTTPS statik sunucusuna yerleştir. ES modülleri nedeniyle dosyayı çift tıklayarak açmak yeterli olmaz.

## V12 · Kişisel öğrenme planı

Yeni profil **Planımı oluştur** ile başlar. İstersen **Şimdilik geç** ile doğrudan uygulamayı açabilirsin. Eski profiller açılışlarını korur. Ana sayfadan veya **Profilim** üzerinden aynı akışa ulaşabilirsin.

1. **Seviye** adımında ilk kez öğrenen, temel bilgisi olan, kendi başına ören veya birine öğreten seçeneklerinden birini seç.
2. **İlgi alanı** olarak küçük hediyeler, ev, giyilebilir parçalar veya figürler ve süsler arasından seçim yap.
3. **Araç** adımında iki şiş, bir tığ, her ikisi veya malzemesiz prova seçenekleri vardır.
4. **Oturum** için 5, 10, 20 veya 30 dakika seç. Bu süre bir öneridir. Zamanlayıcı ya da son tarih yoktur.
5. **Hedef** adımında önerilen dört tariften birini seç. Kartlardaki süre tahmini toplam örme süresidir.
6. **El ve prova** ekranında sağ ya da sol elini seç. Ekranda ilk ilmeği veya tığdan ikinci zinciri işaretle. Yanlış seçimde ipucu alabilir, istersen provayı geçebilirsin.
7. **Haftalık hedef** için 1–7 gün seç. Süre hesabı anında güncellenir.
8. **Plan** ekranından malzemelere ve tahmini sıra aralıklarına bak. İlk öneriyi aç veya kaydet ve ana sayfaya dön.

Taslak her adımda yerel olarak saklanır. Planı düzenlerken vazgeçmek önceki planı ve tarif sayaçlarını korur. `plan.js` seçimleri, ilerlemeyi ve oturumları hesaplar. `onboarding.js` görünümü ve etkileşimli provayı üretir. `tests/plan.test.js` 256 tercih birleşimini, hedef adımlarını ve yedekleri sınar.

**Hediye atölyesi** kategorisinde altı şiş ve altı tığ işi tarifi var. Yeni tarifler 66–77 kimlikleriyle eklendi. Her parça için ayrı fotoğraf, başlangıç sayacı, ölçü, ilmek sırası, kontrol noktaları ve bitirme yönergeleri bulunur. Görseller yapay zekâ ile üretilmiş temsili örneklerdir. Ölçüler ve süreler tahminidir, fiziksel numune doğrulaması bekler.

## V11 · İlk sıradan önce

- **Deniz Kitap Ayracı** tarifinde **Adım adım başla** ve **Birlikte başla** seçeneklerini izle. Düğümü takınca sayaç sıfır gösterir. Altı zinciri tamamla, tığa en yakın V’den sayıp ikinciye dokun. İlk sıra beş sık iğneyle başlar.
- **Papatya Bardak Altlığı** için düğüm ilk ilmek sayılır. **Sayıyı düzelt** ile şişteki sayıyı gir. Yarıda bıraktığın hazırlığa aynı tarayıcıda kaldığın sayıdan dönebilirsin. **Hazırım, başlayalım** seçeneği ipi ve başlangıcı hazır olanlar için sayacı atlar.
- **Bakır Yuvarlak Altlık** için dört zincirden sonra **Birleştirmeyi izle** seçeneğiyle ilk zincire ilmek kaydırmayı dene. **Kiraz Kalp** beş zincirle aynı hareketi kullanır. Altı amigurumi tarifinde ise iki zinciri açık bırak.
- 148 standart tarifin başlangıç sayısı ve ilk batış yeri `foundation.js` içinde. İki mini proje kendi akışını korur. `setup.js` şematik çizimleri, `join.js` üç aşamalı halka animasyonunu üretir. Hazırlık ilerlemesi isteğe bağlı `work[id].setup` alanında saklanır. Sıra sayaçları ve puanlar hazırlıkta değişmez.
- Şemalar sayı ve yön öğretir. Kullanıcı gerçek örgüsünü kendi sayar. Yönergeler ve çizimler henüz fiziksel örgü denemesiyle doğrulanmadı.

## V10 · İlmek ilmek örme

- **Tarifler** ekranında **Tek tek anlatım** seçeneği 126 tarifi süzer. Aramaya `tek tek` veya `ilmek ilmek` yazmak da aynı işi yapar. 6 amigurumi tarifinin dairesel sayacı ayrı çalışır.
- **Zeytin Kartlık** ile başla. Turuncu işaret sıradaki ilmeği, yeşil işaretler tamamlananları gösterir. Sağ ve sol el seçimleri gösterim yönünü değiştirir. **Nasıl yapılır?** o ilmeğin hareketini açar. Öğretmen önerileri de o ilmeğe göre değişir.
- **İlmeği ördüm** ile ilerle. Ok simgesi bir ilmeği geri alır. **Düzelt** ile o sırada ördüğün sayıyı elle gir. Hedefi aşan sayı kaydedilmez. **Sıra özeti** aynı konumu korur. Eski kayıtlarda bu görünümle başlanır.
- **Çizgili El Bezi** tarifinde 2. sırada sayacı 23 yap. **Renk değişimi** yardımı son çekişte yeşile geçişi gösterir. 4. sırada krem ipe dönülür.
- `pockets.js` altı yeni parçayı, `sequence.js` sıra boyunca yapılacak hareketleri, `thread.js` gösterimi ve sayaç düzeltmesini, `changes.js` kısa gösterimleri yönetir. `byOne` tercihi proje bazında saklanır.

## Nereden başlamalı?

- **Ana sayfa** bir sonraki işi gösterir. **Dersler** bölümünde düğümden ilk projeye dört basamak bulunur. Hedef, puan ve ödüller **Atölyem** bölümündedir.
- **Tarifler** 18 kategoride 150 proje içerir. **İlk parçalar** grubundaki altı haroşa tarifi için hazırlık, düz örgü, ölçü kontrolü ve birleştirme adımlarını izle. Hedef sıra sayısını değiştirmek için **Sayaç ve notlar** bölümünü aç.
- **Amigurumi** grubundaki altı tarifte her yeni sık iğne için **Bir ilmek yaptım** düğmesine bas. Artırmada aynı tabana giren iki ilmek için iki kez, eksiltmede birleştirdiğin iki ilmek için bir kez bas. **Geri al** son sayıyı geri alır. Halkayı kendi başına saydıysan doğrudan **Turu ördüm** ile geçebilirsin.
- Birlikte örerken **Birine öğretiyorum** bölümünü kullan. Uygulama, öğrencinin ördüğü fiziksel ilmeği algılamaz. Sayaç elle ilerler.
- `path.js` ana sayfadaki öneriyi, `coach.js` adımları ve kısa dersleri, `decrease.js` eksiltme çizimini yönetir. 148 tarifte hazırlık ve bitirme bilgisi proje kaydında saklanır. İki başlangıç projesi kendi öğretim akışını kullanır.

## İlk deneme

1. **Sıfırdan başla** ile bir parça ip al. İlk düğümü altı adımda yap. Yeşil ve turuncu aynı ipin farklı kısımlarını gösterir.
2. Sağ veya sol eli seç. Zaman çizgisini sürükle, takıldığın yerde **Takıldım** ile tekniğe özel yardımı aç. **Yavaşça tekrar göster** hareketi yarı hızda başa alır. Sesli okuma tarayıcının sunduğu seslere bağlıdır.
3. Düğümden sonra iki şiş veya bir tığ seç. Her yolda sekiz hareket var. Üç ilmeği veya üç zinciri sayıp sonraki derse geç. **Diğer tekniği dene** ile ikinci yolu da tamamlayabilirsin. Düğüm ve iki yol ilk tamamlamada ayrı ayrı 20 puan kazandırır.
4. Sayfayı yenileyince son adım açılır. **Kaydet ve çık** ile atölyeye geç. Daha sonra **Dersler** sayfasının en üstünden rehberi yeniden açabilirsin. Yeni profillerde örnek proje veya tamamlanmış ders yok. Eski profillerin projeleri ve puanları korunur.
5. **Tarifler** ekranından bir tarif başlat ve ilmek sayacında birkaç ilmek ilerle. Projeye geri döndüğünde sayacın kaldığın yerde olduğunu kontrol et. Atölyem bölümünde kazandığın puanlarla dekor alabilirsin.

Başlangıç rehberi 22 adım içerir. Altı ortak hareketten sonra iki ayrı yol gelir. Bunların 16'sı yeni çizilmiş hareketlerdir, altısı el çizimi motorunu kullanır. Karşılama animasyonu bu sayılara dahil değildir. `first.js` adım metinlerini ve akışı, `first-motion.js` gösterimleri, `kitten.js` kedi ve yumak çizimini içerir. Cihazda hareket azaltma açıksa adımlar son karede bekler.

## İlk sıram

**Dersler** sayfasında şiş veya tığ seçip **İlk sıranı ör** kartını aç. Başlangıç rehberindeki üç ilmeği veya üç zinciri hazırladıktan sonra da bu provaya geçebilirsin. Hazırlığı hatırlamıyorsan ilk seçim ekranındaki yardım bağlantısı rehbere götürür.

- Ahşap şişin ucundan başlayarak üç düz ilmek ör. Her ilmekte seçimden sonra dört hareket var. Sıra bitince üç ilmek de diğer şişte olmalı.
- Tığdaki halkayı saymadan ikinci zincire geç. İki sık iğne için beşer hareket izle. Son çekişte iki halka tığdan çıkar ve tek halka kalır.
- Doğrudan çizime veya harfine dokun. **Yerini göster** ipucu verir. Sağ ve sol el görüntüleri aynı ilerlemeyi kullanır. Seçimler ve adımlar her teknik için ayrı kaydedilir.
- Her tekniğin ilk sırasında 30 puan ve Pati için bir toka kazanırsın. **Atölyem** bölümünde tokayı değiştir. Tekrarlar puanı çoğaltmaz. **Kendini dene** seçeneği ayrı puanlanan teknik sorusunu açar.

`row.js` her sırada hangi ilmeğin seçileceğini, hareketi, ipucunu ve kazanılan ödülü yönetir. `row-art.js` seçimleri ve hareketlerin başlangıç ve bitiş karelerini tanımlar. Oynatıcı başlangıç rehberiyle paylaşılır. Çizimler eğitim amaçlıdır. Uygulama ekrandaki seçimleri değerlendirir, eldeki örgüyü kontrol etmez.

## İlk projem

İlk sıra provasının sonunda veya **Tarifler → Tümü** bölümünden başla. Prova sırasında kendi ipinle ördüysen ilk sırayı tamamlanmış sayabilirsin. Yalnızca izlediysen **Sıfırdan başla** ile düğümden itibaren ilerle.

- **Mercan Fiyonk** için üç ilmekle on iki sıra haraşo ör. Dokuz hareketli adımda ilmekleri kapatıp şeridin ortasını büz ve sar.
- **Adaçayı Anahtarlık** için üç zincir çek, her sırada iki sık iğne ör. On iki sıradan sonra altı adımda şeridi halkadan geçir, katla ve dik.
- Bir sırayı tek seferde kaydet veya ilmekleri tek tek işaretle. Yarım kalan sayım tamamlanana veya sıfırlanana kadar yeni sıraya geçilmez. Sayaç ve son adım cihazda saklanır.
- Bitirme onayında proje başına bir kez 100 yün puanı kazanılır. **Kartımı indir** örnek görseli, sıra sayısını ve tarihi kullanarak cihazda 1080 × 1350 piksel PNG oluşturur.
- Çizimler şematiktir. Uygulama fiziksel parçayı görmez. Ebat ve süre ip, alet ve örgü sıklığına göre değişir. Tarifler fiziksel kullanıcı testinden geçmedi.

## Tarif kitaplığı

**Ana sayfa → Tüm tarifler** veya **Tarifler → Tümü** ile 33 şiş ve 33 tığ tarifini aç. İlk iki kart rehberli projelerdir. Diğerlerinde **Tarifi baştan sona incele** seçeneğiyle sayacı değiştirmeden ilerleyebilirsin. Hareketli çubuk klavyenin yön tuşlarıyla da çalışır.

- Kategori, teknik, seviye ve süreyi birlikte seç. Sonuçları süre, seviye veya ada göre sırala. Arama Türkçe klavye gerektirmez. Örneğin `tig canta` veya `sis bere` yaz.
- **Deseni dene** ilgili örneği açar. Çalışma sırasında **Tarife dön** seçeneği aynı ürünü açar. Prova ve proje ayrı ilerler.
- Daire, sepet ve altıgen tur sayar. Beş motifte her adım için sayılan birim ayrıca belirtilir. Örneğin papatyada 10 sık iğne ardından 5 yaprak sayılır. File çantada kemerler sayılır.
- Ölçü verilen modellerde 10 × 10 cm deneme parçası için hedef sıklık belirtilir. Sağlanan süreler tasarım tahminidir. Fotoğraflı kartlardaki görseller yapay zekâ ile üretilmiştir. Doku ve kenar ayrıntıları tarifle birebir örtüşmeyebilir.
- Yayın öncesinde her örnek gerçek iplikle örülmeli. İp metrajı, alet numarası, bitmiş ölçü, yapım süresi ve takılınan adımlar ölçülerek tarif ve görsel birlikte kontrol edilmeli.

## Yuma kütüphanesi

Ana sayfada 150 tarif, 104 desen, 14 teknik ve 24 ipucu için ayrı girişler bulunur. 18 kategoriden birini seçebilir veya aramada `şema` yazarak desenli parçaları açabilirsin. 72 yeni tarif, 36 kullanım biçimi için birer şiş ve tığ tasarımı içerir. İki tasarımın motifleri ve ilmek yönergeleri farklıdır.

`studio-collection.js` içinde sekiz satırlık bir desen, tek renkte yapılacak ilmekleri gösterir. Her satır için bir bayt kullanılır. Satırlar kapağın üstünden altına dizilir. İlk çalışılan sıra ise alttadır. Şişte arka yüz işlemleri ters çevrilir. Tığda yüksek ve alçak ilmekler aynı yönergeleri korur. Kapak görsellerini yeniden üretmek için macOS üzerinde Homebrew ile libwebp kurulu olduğunda `bash tools/charts.sh` komutunu çalıştır.

## Desen provası

Dersler ekranından **Desen provası** kartını aç. 52 şiş ve 52 tığ örneğinde her sıra 6 veya 8 ilmekten oluşur. Ok etkin kutuyu, altı çizili grup o anda örülecek ilmekleri gösterir. Şemadaki işaretler yapılan işlemleri kaydeder. Sıra dönüşlerinde ok yön değiştirir.

**İpucu** ile hareketi incele, **Hareketi izle** ile ilgili derse git ve **Provaya dön** ile kaldığın ilmeğe dön. Doğru seçimler tarayıcıda desen başına ayrı saklanır. İlk tamamlamada 20 puan kazanırsın. **Tekrar ör** seçimi o desenin kutularını temizler ve kazanılan puanı korur. 8 ve 32 desenli yedekler açılırken ilerleme korunur. Eski Desen ustası rozeti sekiz desende kalır. 32 deseni bitirdiğinde Desen koleksiyoncusu açılır.

## Eller ve görsel sorular

**Dersler → Tığ işi → Teknikleri tek tek öğren → Zincir çekme** yolunu aç. **Eller** görünümünde turuncu ipin işaret parmağının üzerinden geçişini takip et. **Görsel soru** düğmesi kritik bir kareyi gösterir. Harfe dokunarak cevap ver. Yanlış seçimde ipucu alırsın. Doğru seçimde kısa bir açıklama ve ilk seferinde 5 yün puanı kazanırsın. **Harekete dön** düğmesi veya Esc ile önceki bakış açısına ve oynatma konumuna dön.

- Sekiz teknikte 24 çizimli adım ve 24 soru var. Şişle ilk düğüm, ilmek atma, düz ve ters örgü, iki ilmeği birlikte örme, tığa ilk düğüm, zincir çekme ve sık iğne bu kapsamda.
- Şiş çizimleri İngiliz yöntemini örnekler. Sol el seçimi çizimleri, işaretleri, hareket yönünü ve metni birlikte değiştirir. Diğer altı teknikte 3B model ve şema kullanılır.
- **Atölyem** ekranında ilerlemeyi görebilirsin. Tüm görsel soruları ilk kez tamamladığında Keskin göz rozeti açılır.
- Dersleri hazırlarken [Vogue Knitting](https://www.vogueknitting.com/pattern-help/how-to/learn-to-knit/the-knit-stitch/), [Interweave](https://www.interweave.com/wp-content/uploads/BeginningKnittingFinal.pdf) ve [DROPS Design](https://www.youtube.com/watch?v=Osneqv3a67E) anlatımlarıyla tutuşları karşılaştırdık. Özgün çizimler temsili ve iki boyutludur.
- `illustration.js` ve `hands.js` el, ip ve araçların çizimini yönetir. `grips.js` soru ve hareket metinlerini içerir. `exercise.js` yanıt alanlarını yerleştirir. Yedekler için kazanılmış soru kimliği ders numarasının üç katına adım numarası eklenerek hesaplanır. Her ikisi de sıfırdan başlar.

## Hareketli dersler

**Açılar ve hız** ile gelişmiş kontrolleri aç. **Ön**, **Çapraz** ve **Üst** düğmeleriyle aynı hareketi farklı açılardan izle. Modeli sürüklediğinde oynatma durur. Klavyede çizime odaklanıp oklarla döndür ve Home ile öne dön. **Şema** aynı adımdaki iki boyutlu çizimi açar. Sağ ve sol el arasında geçerken oynatma konumu korunur.

Dersler ekranındaki her teknikte üç bölüm, fiziksel uygulama önerisi ve kısa kontrol bulunur. Derste zaman çubuğunu sürükle, oynatmayı durdur, baştan al, yakınlaştır veya tekrarı aç. Hız düğmesi 1×, 0,5× ve 0,25× arasında geçiş yapar. Hareketi azalt tercihi açıksa oynatıcı son karede bekler. El seçimi gösterim ve açıklamayı birlikte değiştirir. Tarifte oynatma simgesinin yanındaki tekniğe dokunarak üç hareketlik anlatımı aç. **Örgüme dön** ile aynı sırayı sürdür.

- Yeni şiş projeleri **Bulut Kitap Ayracı** ve **Orman Fuları**. Fuların sıra sonunda beklenen ilmek sayısı her sırada bir azalır.
- Yeni tığ projeleri **Krem Bardak Kılıfı** ve **Tarçın Flama**. Flamanın sıra sonunda beklenen ilmek sayısı her sırada bir artar.
- Animasyonlar orijinal temsili çizimlerdir. Harici rehberler kullanıcı tıklarsa yeni sekmede açılır ve internet gerektirir. Gösterimlerin fiziksel teknik doğruluğu için uzman incelemesi gerekir.

### Teknik başvuru kaynakları

- [PlanetJune · Spiral örgüde tur işareti](https://www.planetjune.com/blog/using-a-stitch-marker-in-amigurumi-video-tutorial/)

- [Craft Yarn Council · Tığ işinde terimler](https://craftyarncouncil.com/standards/crochet-abbreviations)
- [Studio Knit · Çift lastik](https://www.studioknitsf.com/the-2x2-rib-stitch/)
- [Bethintx1 · Sık iğneyle düz daire](https://www.youtube.com/watch?v=LZiCnCGP_NQ)

- [Purl Soho · İlmek kapatma](https://www.purlsoho.com/create/basic-bind-off/)
- [Craft Yarn Council · Sık iğne ve dönüş zinciri](https://media.craftyarncouncil.com/files/CIP/CYC_CIP_Crochet_Program_2017.pdf#page=22)

- [Purl Soho · Düz örgü](https://www.purlsoho.com/create/knit-stitch/), [ters örgü](https://www.purlsoho.com/create/purl-stitch/), [ilmek kapatma](https://www.purlsoho.com/create/basic-bind-off/) ve [iki ilmeği birlikte örme](https://www.purlsoho.com/create/knit-two-together-k2tog/)
- [Nimble Needles · Örerek ilmek atma](https://nimble-needles.com/stitches/how-to-do-the-knitted-cast-on/)
- [The Woobles · Sık iğne](https://thewoobles.com/pages/single-crochet-stitch), [artırma](https://thewoobles.com/pages/how-to-single-crochet-increase) ve [yarım trabzan](https://thewoobles.com/en-ca/pages/how-to-half-double-crochet-stitch-hdc)

## İçerik ve veri modeli

- `scenes.js` ilmek, ip ve araçların üç boyutlu konumlarını hesaplar. `depth.js` gölgeleme ve örtüşmeyi derinlik tamponuyla çözer. `camera.js` görünüm ve sürüklemeyi yönetir. Hareket sırasında çözünürlük düşürülür.
- `rehearsal.js` desen dizilerini, sıra yönünü, şema ve prova akışını içerir. Kayıtlarla uyum için desen sırası korunmalıdır.
- `catalog.js` 150 projeyi ve 14 mini dersi bir araya getirir. Yeni tarifler `knits.js`, `hooks.js`, `garden.js`, `pockets.js` ve `gifts.js`, yeni provalar `samples.js`, arama ve filtreler `shelf.js` içinde. Yeni sürümlerde yeni tarifleri mevcut grupların sonrasına ekle ve önbellek listesini güncelle. Her tarifin sıra yönergesi, malzeme ve bitirme adımları bulunur.
- `model.js` ilerlemeyi, tek seferlik ödülleri, haftalık günleri ve yedek doğrulamayı yönetir. Puanlar kazanılan ve harcanan tutarlardan hesaplanır.
- `app.js` sayfa, diyalog, kayıt ve erişilebilir etkileşimleri yönetir. `art.js` simgeleri üretir.
- `guides.js` her hareket için uygulama, sonuç kontrolü ve hata giderme metinlerini içerir. `motion.js` Canvas çizimlerini, `player.js` oynatmayı yönetir. Dersler iki ayrı öğrenme yolunda sıralanır. Eski yedeklerle uyum için ders ve proje indisleri sabit kalmalıdır.
- Kayıtlar bu tarayıcıdaki `yuma.v1` anahtarına yazılır. Profildeki JSON yedeği notları da içerir. Dosyayı özel tut. Geri yükleme onaydan sonra mevcut kaydı değiştirir. Aynı anda birden fazla sekmede düzenleme önerilmez.
- `sw.js` ilk başarılı çevrimiçi kurulumda uygulama dosyalarını önbelleğe alır. Dosyalar güncellendiğinde önbellek sürümünü artır. Tüm sekmeleri kapatıp yeniden açarak yeni sürüme geç. İlk açılış, tarayıcı verilerinin silinmesi veya barındırma hizmetinin giriş ekranı internet gerektirebilir.
- Odak modu uyumlu tarayıcılarda ekranın kapanmasını engellemeyi dener. Sesli yönergeler cihazın Türkçe konuşma desteğine bağlıdır.

## Sınırlar

Örnek bir web uygulamasıdır. Plus fiyat ekranında gerçek ödeme yapılmaz. Bulut eşitleme, hesap ve kamera analizi yoktur. Teknik şemalar hareketlerin kavramsal temsilleridir. Tarifler, tahmini süreler ve görseller bir örgü eğitmeniyle ve farklı ip kalınlıklarıyla fiziksel olarak doğrulanmadan ticari eğitim materyali olarak sunulmamalıdır.

Ürün ve atölye görselleri bu örnek için üretildi. DM Sans ve Fraunces alt kümelerinin OFL lisansları `dist/assets/` içindedir.

