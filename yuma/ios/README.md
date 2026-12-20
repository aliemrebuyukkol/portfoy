# Yuma · iPhone ve iPad

![Yuma](../dist/assets/yuma.svg)

Yuma 1.0.0 (1) için iOS 17 ve üstünü hedefleyen SwiftUI projesi. `com.buyukkol.yuma` geçici kimliktir. Henüz bir Apple uygulama kaydıyla eşleştirilmemiştir.

## Xcode’da çalıştırma

1. `yuma` dalını indir. `dist` ve `ios` klasörlerini yan yana tut.
2. Mac’te güncel Xcode ile `Yuma.xcodeproj` dosyasını aç. Yuma şemasını ve bir iPhone simülatörünü seçip Run komutunu çalıştır.
3. Fiziksel cihazda denemek için Signing & Capabilities bölümünde ekibini seç ve otomatik imzalamayı açık bırak. Kimliği Apple Developer hesabındaki uygulama kimliğiyle eşleştir.

Xcode her derlemede `Tools/pack.pl` ile dersleri, tarifleri, görselleri ve yazı tiplerini uygulamanın Web klasörüne yerleştirir. Xcode derlemesi için Node veya bağımlılık yöneticisi gerekmez. Paketleyici Perl ve MIME::Base64 kullanır. Yeni JavaScript modülleri adlandırılmış içe ve dışa aktarmalar kullanmalı. Web sürümü aynı kaynakları doğrudan kullanır.

Ekranlar WebKit’te yerel dosyalardan çalışır. İlerleme, paylaşım menüsü, odak modunda ekran kilidini erteleme ve dokunsal sıra sayacı iOS ile bütünleşiktir. Harici kaynak bağlantıları internet gerektirir. Prototip abonelik ekranı iOS menüsünde gizlidir. Web verileri otomatik taşınmaz. Profilden JSON yedeği alıp iOS’ta Yedek yükle ile geri getir.

## Yüklemeden önce

- Ana klasörde `npm test` komutunu çalıştır. Bu testler uygulama mantığını ve çevrimdışı paketi doğrular. Swift derlemesini ve gerçek cihaz testini ayrıca yap.
- Release sürümünü uçak modunda ilk kez aç. Kişisel plan oluştur, sol el dersini çalıştır, satır sayacını ilerlet, uygulamayı kapatıp yeniden aç. Kayıtlı ilerlemeyi kontrol et.
- iPhone ve iPad’de yedek paylaşımı, bozuk dosya uyarısı, geri yükleme, proje kartı, sesli anlatım, VoiceOver, ekran döndürme ve odak modundan çıkışı dene.
- Apple Developer hesabında benzersiz bir Bundle ID kaydet. App Store Connect > Apps > + > New App üzerinden iOS, Türkçe, aynı kimlik ve benzersiz bir SKU ile uygulama kaydı oluştur. Uygulama adının ve kimliğin kullanılabilirliğini doğrula.
- Xcode’a bu kayda yükleme yetkisi olan Apple hesabıyla giriş yap. Projede veya Git’te parola ve özel anahtar tutma.

## TestFlight’a yükleme

Bu komut Release arşivi oluşturur ve doğrulama adımları geçerse doğrudan Apple’a yükler. İlk parametreyi kendi 10 karakterlik Team ID değerinle, ikinciyi kaydettiğin kimlikle, üçüncüyü kullanılmamış derleme numarasıyla değiştir. Komutu `ios` dizininde çalıştır.

```bash
bash testflight.sh TEAMID1234 com.buyukkol.yuma 1
```

Xcode ile elle yüklemek için Product > Archive ve ardından Organizer > Distribute App > App Store Connect yolunu kullan. Aynı derlemeyi iki kez yükleme. İşlenme tamamlanınca App Store Connect > TestFlight içinde derlemeyi ve varsa ihracat uyumluluğu sorularını kontrol et. Test grubuna ekleme ayrı bir işlemdir.

[Apple uygulama kaydı](https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app/) · [Derleme yükleme](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/)
