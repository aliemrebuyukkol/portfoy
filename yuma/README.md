# Yuma · Örgü atölyen

Türkçe, mobil öncelikli örgü eğitimi ve proje takibi için çalışan bir PWA örneği. Kaynak dosyaları doğrudan `dist/` içinde. Uygulamanın derleme aşaması, sunucu veritabanı veya çalışma zamanı bağımlılığı yok.

![Adaçayı bardak altlığı](dist/assets/hero.webp)

## Yerel kullanım

Bu dalın kök dizininde aşağıdaki komutları çalıştır.

```sh
cd yuma
npm test
npm start
```

Testler Node.js 20+ ile çalışır. Başlatma komutu Python 3 ile yalnızca yerel makinede bir statik sunucu açar. Tarayıcıda [Yuma’yı aç](http://127.0.0.1:8080/). Alternatif olarak `dist/` dizinini herhangi bir HTTPS statik sunucusuna yerleştir. ES modülleri nedeniyle dosyayı çift tıklayarak açmak yeterli olmaz.

## İlk deneme

1. Elif’in örnek profilinde 8. sırada duran bardak altlığına devam et. İlmek sayacını aç, beşinci ilmeği seç ve sayfayı yenile. Projeye dönünce 5 / 10 değerini görmelisin.
2. Sırayı işaretle, bir sıra ilerle ve işarete geri dön. Sayaç odaktayken boşluk veya + ile ilerle, − tuşuyla geri al. Klavye odağı bir düğmedeyken boşluk o düğmeyi çalıştırır.
3. Öğren ekranında sağ veya sol el seç. Her ders üç adım ve bir kontrol sorusu içerir. İlk başarıda 30, her projenin ilk tamamlanmasında 100 puan kazanırsın.
4. Atölyem bölümünde dekor al, kaldır ve yeniden yerleştir. Puan yalnızca ilk alışta düşer.
5. Yeni başlangıç için önce örnek profilde saklamak istediğin notları yedekle. Profilim bölümünden kendi atölyeni oluştur. Bu işlem örnek profildeki değişiklikleri sıfırlar.

## Desen provası

Ana sayfadan veya Öğren ekranından **Desen provası** kartını aç. Dört şiş ve dört tığ örneğinde her sıra altı ilmekten oluşur. Ok etkin kutuyu, altı çizili grup o anda örülecek ilmekleri gösterir. Şemadaki işaretler yapılan işlemleri kaydeder. Sıra dönüşlerinde ok yön değiştirir.

**İpucu** ile hareketi incele, **Hareketi izle** ile ilgili derse git ve **Provaya dön** ile kaldığın ilmeğe dön. Doğru seçimler tarayıcıda desen başına ayrı saklanır. İlk tamamlamada 20 puan kazanırsın. **Tekrar ör** seçimi o desenin kutularını temizler ve kazanılan puanı korur. Eski yedekler ilk açılışta boş bir desen defteriyle genişletilir.

## Eller ve görsel sorular

**Öğren → Tığ işi → Zincir çekme** yolunu aç. **Eller** görünümünde turuncu ipin işaret parmağının üzerinden geçişini takip et. **Görsel soru** düğmesi kritik bir kareyi gösterir. Harfe dokunarak cevap ver. Yanlış seçimde ipucu alırsın. Doğru seçimde kısa bir açıklama ve ilk seferinde 5 yün puanı kazanırsın. **Harekete dön** düğmesi veya Esc ile önceki bakış açısına ve oynatma konumuna dön.

- Sekiz teknikte 24 çizimli adım ve 24 soru var. Şişle ilk düğüm, ilmek atma, düz ve ters örgü, iki ilmeği birlikte örme, tığa ilk düğüm, zincir çekme ve sık iğne bu kapsamda.
- Şiş çizimleri İngiliz yöntemini örnekler. Sol el seçimi çizimleri, işaretleri, hareket yönünü ve metni birlikte değiştirir. Diğer altı teknikte 3B model ve şema kullanılır.
- **Atölyem** ekranında ilerlemeyi görebilirsin. Tüm görsel soruları ilk kez tamamladığında Keskin göz rozeti açılır.
- Dersleri hazırlarken [Vogue Knitting](https://www.vogueknitting.com/pattern-help/how-to/learn-to-knit/the-knit-stitch/), [Interweave](https://www.interweave.com/wp-content/uploads/BeginningKnittingFinal.pdf) ve [DROPS Design](https://www.youtube.com/watch?v=Osneqv3a67E) anlatımlarıyla tutuşları karşılaştırdık. Özgün çizimler temsili ve iki boyutludur.
- `illustration.js` ve `hands.js` el, ip ve araçların çizimini yönetir. `grips.js` soru ve hareket metinlerini içerir. `exercise.js` yanıt alanlarını yerleştirir. Yedekler için kazanılmış soru kimliği ders numarasının üç katına adım numarası eklenerek hesaplanır. Her ikisi de sıfırdan başlar.

## Hareketli dersler

**Ön**, **Çapraz** ve **Üst** düğmeleriyle aynı hareketi farklı açılardan izle. Modeli sürüklediğinde oynatma durur. Klavyede çizime odaklanıp oklarla döndür ve Home ile öne dön. **Şema** aynı adımdaki iki boyutlu çizimi açar. Sağ ve sol el arasında geçerken oynatma konumu korunur.

Öğren ekranındaki her teknikte üç bölüm, fiziksel uygulama önerisi ve kısa kontrol bulunur. Derste zaman çubuğunu sürükle, oynatmayı durdur, baştan al, yakınlaştır veya tekrarı aç. Hız düğmesi 1×, 0,5× ve 0,25× arasında geçiş yapar. Hareketi azalt tercihi açıksa oynatıcı son karede bekler. El seçimi gösterim ve açıklamayı birlikte değiştirir. Projede **Hareketi izle** düğmesi uygun derse gider. **Projeye dön** ile aynı sırayı sürdür.

- Yeni şiş projeleri **Bulut Kitap Ayracı** ve **Orman Fuları**. Fuların sıra sonunda beklenen ilmek sayısı her sırada bir azalır.
- Yeni tığ projeleri **Krem Bardak Kılıfı** ve **Tarçın Flama**. Flamanın sıra sonunda beklenen ilmek sayısı her sırada bir artar.
- Animasyonlar orijinal temsili çizimlerdir. Harici rehberler kullanıcı tıklarsa yeni sekmede açılır ve internet gerektirir. Gösterimlerin fiziksel teknik doğruluğu için uzman incelemesi gerekir.

### Teknik başvuru kaynakları

- [Purl Soho · Düz örgü](https://www.purlsoho.com/create/knit-stitch/), [ters örgü](https://www.purlsoho.com/create/purl-stitch/), [ilmek kapatma](https://www.purlsoho.com/create/basic-bind-off/) ve [iki ilmeği birlikte örme](https://www.purlsoho.com/create/knit-two-together-k2tog/)
- [Nimble Needles · Örerek ilmek atma](https://nimble-needles.com/stitches/how-to-do-the-knitted-cast-on/)
- [The Woobles · Sık iğne](https://thewoobles.com/pages/single-crochet-stitch), [artırma](https://thewoobles.com/pages/how-to-single-crochet-increase) ve [yarım trabzan](https://thewoobles.com/en-ca/pages/how-to-half-double-crochet-stitch-hdc)

## İçerik ve veri modeli

- `scenes.js` ilmek, ip ve araçların üç boyutlu konumlarını hesaplar. `depth.js` gölgeleme ve örtüşmeyi derinlik tamponuyla çözer. `camera.js` görünüm ve sürüklemeyi yönetir. Hareket sırasında çözünürlük düşürülür.
- `rehearsal.js` desen dizilerini, sıra yönünü, şema ve prova akışını içerir. Kayıtlarla uyum için desen sırası korunmalıdır.
- `catalog.js` on proje ve on dört mini dersin sorularını içerir. Her tarifin sıra yönergesi, malzeme ve bitirme adımları bulunur.
- `model.js` ilerlemeyi, tek seferlik ödülleri, haftalık günleri ve yedek doğrulamayı yönetir. Puanlar kazanılan ve harcanan tutarlardan hesaplanır.
- `app.js` sayfa, diyalog, kayıt ve erişilebilir etkileşimleri yönetir. `art.js` simgeleri üretir.
- `guides.js` her hareket için uygulama, sonuç kontrolü ve hata giderme metinlerini içerir. `motion.js` Canvas çizimlerini, `player.js` oynatmayı yönetir. Dersler iki ayrı öğrenme yolunda sıralanır. Eski yedeklerle uyum için ders ve proje indisleri sabit kalmalıdır.
- Kayıtlar bu tarayıcıdaki `yuma.v1` anahtarına yazılır. Profildeki JSON yedeği notları da içerir. Dosyayı özel tut. Geri yükleme onaydan sonra mevcut kaydı değiştirir. Aynı anda birden fazla sekmede düzenleme önerilmez.
- `sw.js` ilk başarılı çevrimiçi kurulumda uygulama dosyalarını önbelleğe alır. Dosyalar güncellendiğinde önbellek sürümünü artır. Tüm sekmeleri kapatıp yeniden açarak yeni sürüme geç. İlk açılış, tarayıcı verilerinin silinmesi veya barındırma hizmetinin giriş ekranı internet gerektirebilir.
- Odak modu uyumlu tarayıcılarda ekranın kapanmasını engellemeyi dener. Sesli yönergeler cihazın Türkçe konuşma desteğine bağlıdır.

## Sınırlar

Örnek bir web uygulamasıdır. Plus fiyat ekranında gerçek ödeme yapılmaz. Bulut eşitleme, hesap, video ve kamera analizi yoktur. Teknik şemalar hareketlerin kavramsal temsilleridir. Tarifler, tahmini süreler ve görseller bir örgü eğitmeniyle ve farklı ip kalınlıklarıyla fiziksel olarak doğrulanmadan ticari eğitim materyali olarak sunulmamalıdır.

Ürün ve atölye görselleri bu örnek için üretildi. DM Sans ve Fraunces alt kümelerinin OFL lisansları `dist/assets/` içindedir.

