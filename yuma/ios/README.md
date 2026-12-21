# Yuma · iPhone ve iPad

![Yuma](../dist/assets/yuma.svg)

iOS 17 ve üstünü hedefleyen SwiftUI projesi. [Yuma – Örgü Atölyesi](https://appstoreconnect.apple.com/apps/6849840799/distribution) için kayıtlı Bundle ID `com.buyukkol.yuma`, birincil dil Türkçe ve ilk sürüm 1.0. Uygulama kaydı açıldı. TestFlight’a gönderim için imzalı bir derleme gerekiyor.

## Xcode’da çalıştırma

1. `yuma` dalını indir. `dist` ve `ios` klasörlerini yan yana tut.
2. Mac’te güncel Xcode ile `Yuma.xcodeproj` dosyasını aç. Yuma şemasını ve bir iPhone simülatörünü seçip Run komutunu çalıştır.
3. Fiziksel cihazda denemek için Signing & Capabilities bölümünde Yuma ekibinin seçili olduğunu kontrol et ve otomatik imzalamayı açık bırak.

Xcode her derlemede `Tools/pack.pl` ile dersleri, tarifleri, görselleri ve yazı tiplerini uygulamanın Web klasörüne yerleştirir. Xcode derlemesi için Node veya bağımlılık yöneticisi gerekmez. Paketleyici Perl ve MIME::Base64 kullanır. Yeni JavaScript modülleri adlandırılmış içe ve dışa aktarmalar kullanmalı. Web sürümü aynı kaynakları doğrudan kullanır.

Ekranlar WebKit’te yerel dosyalardan çalışır. İlerleme, paylaşım menüsü, odak modunda ekran kilidini erteleme ve dokunsal sıra sayacı iOS ile bütünleşiktir. Harici kaynak bağlantıları internet gerektirir. Tarif defteri ve Yuma Plus, Tarifler ve Atölyem sayfalarından açılır. Web verileri otomatik taşınmaz. Profilden JSON yedeği alıp iOS’ta Yedek yükle ile geri getir.

## Tarif defteri

Tarifler → Tarif defterim → Kendi tarifimi takip et yoluyla 1–9999 sıralık sayaç açılır. İsteğe bağlı desen alanına her sıra ayrı satırda girilir. Boş satırlar atlanır. En fazla 48 satır ve toplam 2400 karakter desteklenir. İlk proje tek renkli veya elle girilmiş olabilir.

Her proje 20 sıra notu saklar. Sayacı düzeltirken biten sıra sayısı girilir. Sonraki sıranın notu ve desen adımı otomatik gösterilir. Ana sayfa son açılan, henüz bitmemiş projeye döner. Defter verileri JSON yedeğine dahildir.

## PDF tarifleri

iOS’ta her kişisel projeye bir PDF eklenebilir. Projeyi açıp “PDF tarif ekle” ile Dosyalar’dan parola gerektirmeyen bir belge seç. Sınırlar 25 MB ve 500 sayfadır. Okuyucuda sayfa numarasına dokunarak atla, iki parmakla büyüt veya cetveli sürükle. Sayaç proje ile ortaktır. Sayfa ve sıra birbirinden bağımsız kaydedilir.

Uygulama bir kopyayı kendi alanında saklar. PDF değiştirildiğinde veya projeden kaldırıldığında eski uygulama kopyası silinir. Asıl dosya değişmez. JSON yedeği PDF içeriğini taşımaz. Başka cihazda aynı PDF’yi yeniden seç. Yedek yüklemeden önce özgün belgelerini ayrıca sakla.

## İplik, maliyet ve günlük

Atölyem → İpliklerim bölümünde kalan gramı, bir yumağın gramajını ve fiyatını gir. Bir kişisel projede Maliyet ekranına kaydedilen kullanım stoktan düşer. Geri al işlemi aynı ipliğin stoğunu yeniler. Bir projeyi silmek kullanılan ipliği geri eklemez. Eski kullanımlar kaydedildikleri fiyatla hesaplanır.

Maliyet, kullanım başına kuruşa yuvarlanan iplik giderleri, dakika üzerinden hesaplanan emek ve girilen diğer giderlerden oluşur. Satıştan kalan tutarda sadece bu kalemler hesaba katılır. En fazla 80 stok kalemi, proje başına 32 kullanım ve 20 günlük anısı saklanır.

Örgü günlüğünde her anı, o günkü tarih ve tamamlanan sıra sayısıyla kaydedilir. iOS fotoğraf seçicisinden alınan görüntünün uzun kenarı en fazla 1600 piksel olan bir JPEG kopyası uygulamada tutulur. JSON yedeğinde görselin kendisi yoktur. Anı veya proje silindiğinde uygulama kopyası kaldırılır, Fotoğraflar arşivi değişmez.

## Yuma Plus

StoreKit 2 ile aynı Yuma Plus grubunda, aynı erişim düzeyinde üç otomatik yenilenen abonelik kullanılır. Apple uygulama numarası `6849840799`. ABD için hedef fiyatlar aşağıdadır.

| Dönem | Ürün | İlk ay | Normal yenileme |
|---|---|---|---|
| Yıllık | `com.buyukkol.yuma.plus.annual` | $0.99 | $24.99 / yıl |
| Aylık | `com.buyukkol.yuma.plus.monthly` | $0.99 | $4.99 / ay |
| Haftalık | `com.buyukkol.yuma.plus.weekly` | $0.99 | $1.99 / hafta |

App Store Connect’te üç ürüne de bir aylık `Pay Up Front` tanıtım teklifi tanımlanır. Bir hesap bu grupta yalnız bir tanıtım hakkı kullanır. Haftalık planda da ilk dönem bir takvim ayıdır. Diğer mağazalarda App Store fiyatları ve para birimi kullanılır. Uygunluk ve tutar satın alma öncesi yeniden doğrulanır. Önceden alınan `com.buyukkol.yuma.plus.lifetime` erişimi korunur. Yedek içeriği satın alma yetkisi vermez.

`Yuma-StoreKit` şeması yerel Xcode testleri için `YumaPlans.storekit` dosyasını kullanır. Buradaki süresiz ürünün fiyatı yalnızca geri yükleme testi içindir. Normal `Yuma` şemasında bu dosya etkin değildir. Yerel test yapılandırması mağazada ürün oluşturmaz. Gerçek ödeme kontrolü için ürünlerin, fiyatların ve tekliflerin App Store Connect’te hazırlanması gerekir.

Hazır içerikler ve tek renkli bir kişisel proje ücretsizdir. Plus ile aynı anda 24 kişisel proje ve iki renkli şerit planlama açılır. Erişim kaybolduğunda mevcut sayaçlar ve notlar korunur. Geri yükleme aynı Apple hesabındaki satın alımı geri getirir. Proje verileri için ayrıca JSON yedeği gerekir.

Sandbox kontrolü için önce tek renkli tarif oluştur. İkinci tarifi seç, fiyatı kontrol et, ödemeyi iptal et ve proje sayısının değişmediğini doğrula. Ardından test satın alımıyla şeritli bir proje oluştur. Uygulamayı yeniden açıp erişimi, geri yüklemeyi, onay bekleyen işlemi ve para iadesini ayrı ayrı dene.

## Yüklemeden önce

- Ana klasörde `npm test` komutunu çalıştır. Bu testler uygulama mantığını ve çevrimdışı paketi doğrular. Swift derlemesini ve gerçek cihaz testini ayrıca yap.
- Release sürümünü uçak modunda ilk kez aç. Kişisel plan oluştur, sol el dersini çalıştır, satır sayacını ilerlet, uygulamayı kapatıp yeniden aç. Kayıtlı ilerlemeyi kontrol et.
- iPhone ve iPad’de yedek paylaşımı, bozuk dosya uyarısı, geri yükleme, proje kartı, sesli anlatım, VoiceOver, ekran döndürme ve odak modundan çıkışı dene.
- Xcode’a bu kayda yükleme yetkisi olan Apple hesabıyla giriş yap. Projede veya Git’te parola ve özel anahtar tutma.

## TestFlight’a yükleme

Bu komut Release arşivi oluşturur ve doğrulama adımları geçerse doğrudan Apple’a yükler. İlk gönderim için `ios` dizininde şu komutu çalıştır. Sonraki her gönderim için 1 yerine kullanılmamış bir derleme numarası ver. Proje ve betik aynı Apple ekibine ve Bundle ID’ye ayarlandı.

```bash
bash testflight.sh 1
```

Xcode ile elle yüklemek için Product > Archive ve ardından Organizer > Distribute App > App Store Connect yolunu kullan. Aynı derlemeyi iki kez yükleme. İşlenme tamamlanınca App Store Connect > TestFlight içinde derlemeyi ve varsa ihracat uyumluluğu sorularını kontrol et. Test grubuna ekleme ayrı bir işlemdir.

[Apple uygulama kaydı](https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app/) · [Derleme yükleme](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/)

## Karşılama filmleri

Kalp, şiş ve tığ animasyonlarının her biri sessiz, 5 saniyelik, 960 × 600 piksel ve 30 kare/s H.264 videodur. Karşılama ekranından üçüne de erişilir. Araç seçiminde ilgili klip gösterilir. Mini prova ekranındaki film, seçilen ele göre çevrilir. Bu kısa filmler görsel önizlemedir. Ayrıntılı el hareketleri etkileşimli derslerde gösterilir.

Kaynak dosya `tools/yarn-film.cpp`. Filmleri ve posterleri yeniden üretmek için `yuma` dizininde Clang ve libx264 destekli FFmpeg ile `bash tools/films.sh` çalıştır. Web önbelleğinde sürüm artırmayı unutma. Xcode, bitmiş videoları ve posterleri uygulamaya doğrudan kopyalar.

Kontrol sırasında Hareketi Azalt seçeneğini açarak otomatik oynatmanın durduğunu doğrula. Geri, devam ve araç seçimi sırasında önceki videonun durduğunu, elle oynatma, duraklatma, tekrar izleme ve çevrimdışı açılışın çalıştığını dene.
