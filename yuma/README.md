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

## İçerik ve veri modeli

- `catalog.js` altı proje ve on mini ders içerir. Her tarifin sıra yönergesi, malzeme ve bitirme adımları bulunur.
- `model.js` ilerlemeyi, tek seferlik ödülleri, haftalık günleri ve yedek doğrulamayı yönetir. Puanlar kazanılan ve harcanan tutarlardan hesaplanır.
- `app.js` sayfa, diyalog, kayıt ve erişilebilir etkileşimleri yönetir. `art.js` yön değiştiren temsili şemaları ve simgeleri üretir.
- Kayıtlar bu tarayıcıdaki `yuma.v1` anahtarına yazılır. Profildeki JSON yedeği notları da içerir. Dosyayı özel tut. Geri yükleme onaydan sonra mevcut kaydı değiştirir. Aynı anda birden fazla sekmede düzenleme önerilmez.
- `sw.js` ilk başarılı çevrimiçi kurulumda uygulama dosyalarını önbelleğe alır. Dosyalar güncellendiğinde önbellek sürümünü artır. Tüm sekmeleri kapatıp yeniden açarak yeni sürüme geç. İlk açılış, tarayıcı verilerinin silinmesi veya barındırma hizmetinin giriş ekranı internet gerektirebilir.
- Odak modu uyumlu tarayıcılarda ekranın kapanmasını engellemeyi dener. Sesli yönergeler cihazın Türkçe konuşma desteğine bağlıdır.

## Sınırlar

Örnek bir web uygulamasıdır. Plus fiyat ekranında gerçek ödeme yapılmaz. Bulut eşitleme, hesap, video ve kamera analizi yoktur. Teknik şemalar hareketlerin kavramsal temsilleridir. Tarifler, tahmini süreler ve görseller bir örgü eğitmeniyle ve farklı ip kalınlıklarıyla fiziksel olarak doğrulanmadan ticari eğitim materyali olarak sunulmamalıdır.

Ürün ve atölye görselleri bu örnek için üretildi. DM Sans ve Fraunces alt kümelerinin OFL lisansları `dist/assets/` içindedir.

