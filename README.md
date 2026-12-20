# ÖzgürAraçlar V7 — Final yayın paketi

40 ücretsiz araç, Türkçe / İngilizce. Reklam, kullanıcı hesabı, ücretli API veya dosya yükleme sunucusu yok. Kaynak kod MIT lisanslı; ayrı lisanslı yerel bağımlılıklar için THIRD_PARTY_NOTICES.md dosyasını incele.

## 1. Windows'ta çalıştır

1. V7 ZIP'i tamamıyla yeni bir klasöre çıkar. Önceki sürümü silme.
2. **BASLAT.cmd** dosyasına çift tıkla.
3. Python 3 veya Node.js kuruluysa yerel sunucu açılır. Tarayıcı adresi: http://127.0.0.1:8765/
4. Kapatmak için konsolda Ctrl+C tuşuna bas.

V7 modüller ve Web Worker kullandığı için uygulama doğrudan file:// açılışını desteklemez. Kök index.html yalnızca bu çalıştırma açıklamasıdır. Sabit yerel port, tarayıcı tercihleri ve PWA önbelleğinin sonraki açılışta aynı origin altında kalması içindir. Port meşgulse eski sunucuyu kapat; farklı port gerektiğinde `OZGUR_PORT` ortam değişkenini değiştir (port değişince tarayıcı bunu ayrı origin olarak görür).

Alternatif: `python scripts/serve.py` veya `node scripts/serve.mjs`. Geliştirici için `python -m http.server 8000 --bind 127.0.0.1 --directory site` de kullanılabilir.

## 2. Çevrimdışı kullanım

Yerel sunucu çalışıyorsa internet gerekmez. Yayınlanmış HTTPS sitesinde V7 ilk ziyarette küçük uygulama kabuğunu (derlemeye bağlı yaklaşık 0,7 MiB ham dosya verisi) önbellekler; ağır PDF kütüphanelerini otomatik olarak ilk ziyarette indirmez. Ana sayfadaki **Tüm araçları çevrimdışı hazırla** düğmesiyle yaklaşık 6,7 MiB ek statik kaynak indirilir. İndirme tamamlanır ve durum 40 araç hazır gösterirse çevrimdışı yeniden açma mümkündür. Başarısız indirmeler tekrar denenebilir. Kullanıcı belgeleri cache'e yazılmaz.

Tarayıcının site verilerini silmesi, depolama kotası veya önbellek tahliyesi çevrimdışı hazır olma durumunu kaldırabilir. Farklı alan adı alt dizinlerinde kurulu V7'ler ayrı cache kullanır. Yeni sürüm gerçekten bekleyen bir güncelleme olduğunda bildirim gösterilir; ilk kurulumda gösterilmez. Bu durumda tüm ÖzgürAraçlar sekmelerini kapatıp yeniden aç. V7 Final, aynı kapsamın eski V7 önbelleğini etkinleşme sırasında temizler; diğer kapsamların verilerine dokunmaz. Gerekirse tam paketi yeniden indir. Eski V6'nın kapsam ayırmayan önbellekleri, aynı origin'deki başka projeleri silmemek için V7 tarafından otomatik silinmez. Tarayıcı ayarlarında kullanılmayan site verilerini kendin temizleyebilirsin.

## 3. Araçlar ve önemli sınırlar

- 10 PDF, 10 görsel, 9 metin, 4 güvenlik, 7 günlük kullanım/belge aracı. 40 ayrı TR ve 40 EN statik SEO sayfası korunur.
- Çoğu dosya sonucunu yeniden yüklemeden sonraki araca aktarabilir, toplu çıktıyı ZIP indirebilirsin.
- PDF'ler tarayıcıda görüntülenir veya yeniden yazılır. Şifreli belge desteklenmez. PDF kopyalama/düzenleme gelişmiş form, yer imi, gömülü eylem ve elektronik imzaları korumayabilir. Bu araçlar kötü amaçlı PDF temizleyicisi değildir. Görselleştirme yöntemi seçilebilir metin, bağlantı ve form kaybettirir; her belge küçülmez. Orijinalini sakla.
- JPEG EXIF yönü dikkate alınır, normal yönlü JPEG isteğe bağlı doğrudan gömülür. Yeniden kodlama meta verileri ve bir miktar kaliteyi kaybettirebilir. JPEG saydamlığı desteklemez.
- En fazla toplam 100 MiB, 100 dosya; görsel 32 MP / 12.000 px kenar; PDF 2.000 sayfa, raster/PDF-JPG 100 sayfa, ilk 60 sayfa önizleme; toplu çıktı 200 MiB. Cihazın gerçek bellek kapasitesi ayrıca sınırlayıcıdır.
- JSON biçimlendirici sözdizimini doğrular, orijinal sayı ve string tokenlarını korur (çok büyük tamsayı, -0, üs gösterimi, tekrarlı anahtar). 1 milyon karakter giriş, 256 iç içe düzey ve 8 MiB biçimlendirilmiş çıktı sınırı var.
- Teklif, KDV, indirim ve bahşiş hesaplamalarında kesin ondalık aritmetik ve en yakın kuruşa yarım-yukarı yuvarlama kullanılır. Teklif birim fiyat ve miktar 6 ondalık basamağa kadar destekler; ticari/vergisel muhasebe sistemi değildir. Bahşişte kişi başı yuvarlama nedeniyle kuruş farkı oluşabilir.
- Dosya ve PDF kartları mobilde ok düğmeleriyle, masaüstünde sürükle-bırakla sıralanır. Kırpma önizlemesi dokunmatik ve fareyi destekler. Uyumluluk fallback'inde bazı görsel işlemleri ana iş parçacığında, ZIP aşamaları kontrollü iptal noktalarında çalışır.
- CV ve teklif sonuçları tarayıcının Yazdır/PDF kaydet işlevini kullanır. Firefox ve WebKit otomasyonunda belge DOM'u doğrulanır, Playwright PDF çıktısı Chromium'da doğrulanmıştır.

## 4. Kaynak kodu ve doğrulama

`site/js/registry.json` tek araç kataloğudur; `scripts/build.py` deterministik registry.js, statik sayfalar ve kapsam ayrımlı Service Worker üretir. `decimal.js` ve `exact-json.js` yeni saf doğrulama/hesaplama modülleri; `offline.js` doğrulanmış cache durumunu yönetir. PDF ve görsel işleme modülleri ve worker'lar yereldir. `site/vendor/` sabit yerel bağımlılıklar; dosya SHA ve tarball kaynak kaydı `audit/` altındadır.

Geliştirici testleri:

- `python scripts/check_vendor.py` — hash ve sabit sürüm provenance kaydı.
- `python scripts/check_upstream.py <orijinal-npm-tarball-klasörü>` — isteğe bağlı olarak beş gerçek npm arşivinin SHA-512'si ve paketlenen dosya baytları. Tarball'lar ZIP'e eklenmedi; sürüm ve arşiv bilgileri audit/vendor-provenance.json'dadır.
- `node --test tests/core.test.js` — saf birim testleri.
- `python scripts/check_site.py` — geçici HTTPS alt dizin derlemesi; 84 URL, benzersiz başlık ve açıklama, H1, canonical, karşılıklı hreflang, JSON-LD, iç bağlantı ve deterministik çıktı; sahte adres üretim paketine eklenmez.
- `python tests/pages_http.py` — yerel test ortamında arşivlenip açılan proje alt dizininde 84 sayfa ve temel dosyalar için HTTP 200, derin 404 dönüş yolu, eğik çizgi yönlendirmesi ve HTML doğrulama dosyası. GitHub canlı sunucusu değil, yerel simülasyon.
- `pip install -r tests/requirements.txt` ve `python -m playwright install chromium firefox webkit` — yalnızca test ortamı için. Linux'ta Playwright sistem bağımlılıkları da gerekir.
- Terminal 1: `python -m http.server 8000 --bind 127.0.0.1 --directory site`.
- Terminal 2: `python tests/e2e.py`. `BROWSER_ENGINE=firefox` veya `webkit` ile motor seçilir; `BROWSER_EXECUTABLE` özel tarayıcı yolu. `OFFLINE_ALL=1` tam açıkça indirilen PWA paketiyle çevrimdışı tekrar. WebKit headless WPE emülasyon sorunu nedeniyle `BLOCK_SERVER=1` gerçek yerel HTTP bağlantılarını kesen, no-store test sunucusu kullanır; bu durumda ayrıca sunucu açmaya gerek yok.
- `python tests/pwa.py` — Chromium'da hafif cache, başarısız indirme/tekrar, iki alt dizin kapsam izolasyonu, legacy rota ve güncelleme.
- `python tests/accessibility.py` — yerel test-only axe-core ile 88 görünümde WCAG etiketli otomatik kurallar. Tam WCAG uygunluğu/sertifikasyon değildir.
- `npm audit --prefix audit` — sabit npm ağacının bilinen açık taraması; bütün güvenlik risklerini kapsamaz.

Test çıktıları yerel tutulur ve .gitignore ile depo dışında bırakılır. Test dosyaları sentetik olarak tests/test_fixtures.py ile üretilmiştir. Gerçek kullanıcı dosyası yok.


## 5. GitHub Pages yayını

Bu paket henüz canlıya yüklenmedi. Sıfır bütçeli yayın için **YAYIN-REHBERI.md** dosyasındaki adımları izle. GitHub deposuna bu klasörün bütün içeriğini koy; iş akışı yalnızca **site/** dizinini yayınlar. Depo kökündeki index.html yerel başlatma açıklamasıdır ve yayına dahil edilmez.

Pages kaynağını **GitHub Actions** seç. Actions içindeki **Deploy static site to GitHub Pages** iş akışını main dalında elle başlat. Resmî configure-pages adımının sağladığı gerçek HTTPS adresiyle 84 canonical URL, hreflang, sitemap.xml, robots.txt, OG URL'leri ve 404 ana sayfa dönüş yolu otomatik oluşturulur. Pakette hedef yayın adresi https://kenanergun35-spec.github.io/ozguraraclar/ için sitemap ve canonical hazırdır. Yerel test derlemelerinde BASE_URL ortam değişkeniyle alternatif adres verilebilir; boş değer yalnızca çevrimdışı yerel test kopyalarında kullanılır. GitHub Pages özel HTTP başlıkları desteklemeyebilir; meta CSP uygulamada mevcuttur.

Yayın modu sabittir: `site/js/config.js` içinde SUPPORT_ENABLED false ve SUPPORT_URL boş. Tek anahtar hem başlığı hem sonuç çağrısını hem ilgili gizlilik açıklamasını kapatır; kullanıcı arayüzünde bu bağlantılar üretilmez. İleride bilinçli bir kod değişikliği yapılana kadar kapalı kalır.

## 6. Yayın kararı

Fiziksel iOS/Android, Windows/macOS tarayıcıları, manuel erişilebilirlik, güvenlik sızma testi, ticari PDF'lerin tüm özel varyantları ve canlı barındırma henüz doğrulanmadığından mutlak hatasızlık iddiası yoktur.
