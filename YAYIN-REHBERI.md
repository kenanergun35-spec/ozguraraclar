# ÖzgürAraçlar V7 — Ücretsiz yayın rehberi

## 1. GitHub'a yükle (Windows, terminal gerekmez)

1. Son V7 Final yayın ZIP dosyasını yeni, boş bir klasöre çıkar. Eski arşivlerin içeriğini bu klasöre karıştırma.
2. https://github.com/new adresine gir. Repository name: **ozguraraclar**. Visibility: **Public**. Add a README seçeneğini aç ve **Create repository** düğmesine bas. Public demek kaynak dosyalarının herkes tarafından görülebilmesi demektir.
3. https://desktop.github.com/ adresinden ücretsiz GitHub Desktop'ı kur, GitHub hesabınla giriş yap.
4. GitHub'daki yeni deponun yeşil **Code** düğmesinden **Open with GitHub Desktop** seç. Bilgisayarında uygun bir klasör seç ve **Clone** de.
5. ZIP'ten çıkardığın **OzgurAraclar-V7-Final-Yayin klasörünün içindeki her şeyi** klonlanan depo klasörüne kopyala (README'nin üzerine yaz). Dış ZIP'i veya klasörü bir kez daha içine koyma. Depo kökünde doğrudan `site/`, `scripts/`, `tests/`, `audit/`, `.github/` ve README.md olmalı. .github klasörünü atlama.
6. GitHub Desktop'ta Summary alanına **V7 final yayın** yaz; **Commit to main**, sonra **Push origin**. GitHub sayfasını yenile, özellikle `.github/workflows/deploy-pages.yml` dosyasının ve `site/index.html` dosyasının geldiğini gör.

## 2. Pages'i aç

1. GitHub deposu → **Settings** → sol menü **Pages**.
2. Build and deployment → Source → **GitHub Actions** seç. Yeni şablon kurma; hazır iş akışı var.
3. Deponun **Actions** sekmesine gir. Soldan **Deploy static site to GitHub Pages** seç. **Run workflow** → Branch: main → **Run workflow**.
4. İş akışında hem build hem deploy yeşil olana kadar bekle. Kırmızı hata varsa çalıştırmaya tıklayıp hata metnini al; canlı adres açılmadan Google adımlarına geçme.
5. Settings → Pages → **Visit site**. Hedef adres: https://kenanergun35-spec.github.io/ozguraraclar/. Gerçek adresi Settings → Pages'ten kopyala.

Yayın iş akışı gerçek HTTPS adresini GitHub'dan okur. Sitemap, canonical, hreflang, OG verileri ve 404 bağlantısı otomatik derlenir. `site/` dışında kaynak, test ve doküman dosyaları yayınlanmaz. Ücretsiz hesabında public repo ve GitHub Pages ile özel alan adı gerekmiyor. Depo kökünü doğrudan Pages kaynağı seçme.

## 3. Canlı kontrol

Gizli pencerede ve telefonda:
- Ana sayfa, 40 araç, arama, Türkçe/İngilizce, açık/koyu tema.
- QR üret ve indir; iki örnek PDF birleştir, görseli yeniden boyutlandır, JSON veya metin aracını çalıştır.
- Doğrudan bir araç adresini aç; yenile ve ana sayfaya dön.
- `/tr/` ve `/privacy.html` takma yolları; geçersiz adres ör. `/olmayan/derin/sayfa` uygun 404 sayfasına gelmeli, geri dönüş bağlantısı kendi proje ana sayfasına dönmeli.
- Geliştirici araçları F12 → Console ve Network: beklenmeyen kırmızı hata ve eksik dosya (404) olmamalı. Bilerek açılan olmayan adres hariç.
- `manifest.webmanifest`, `robots.txt` ve `sitemap.xml` gerçek site adresine sonuna eklenince açılmalı. Sitemaptaki bütün adresler kendi Pages adresinle başlamalı.
- İlk kez çevrimiçi açıldığında yeni sürüm uyarısı görünmemeli. Ardından “Tüm araçları çevrimdışı hazırla” tamamlandıktan sonra ağı kesip QR ve PDF aracını dene. Yeniden çevrimiçi ol.
- Başlık, çıktı ve gizlilikte geliştirici destek çağrısı görünmemeli.

## 4. Google Search Console

Canlı adres çalışınca:
1. https://search.google.com/search-console/ adresine Google hesabınla gir.
2. Mülk ekle → **URL ön eki (URL prefix)**. Settings → Pages'ten aldığın gerçek site adresini, sondaki / ile birlikte yapıştır. Domain seçme.
3. Doğrulama yöntemi olarak **HTML dosyası** seç ve Google'ın verdiği `google....html` dosyasını indir.
4. Dosyayı bilgisayarındaki klonlanan GitHub deposunun **site/** klasörüne, adını ve içeriğini değiştirmeden koy. GitHub Desktop ile commit ve push yap. Ardından Actions → Deploy static site to GitHub Pages → Run workflow → main. Yeşil sonucu bekle.
5. Tarayıcıda gerçek site adresinin sonuna dosya adını ekle; dosya açılınca Search Console'da **Doğrula** de. Dosyayı silme. Yapı doğrulama dosyasını değiştirmez.
6. Search Console → **Site haritaları (Sitemaps)** → `sitemap.xml` (tam URL isteyen kutuda gerçek URL + sitemap.xml) → Gönder. 84 adet kanonik sayfa haritada yer alır.
7. **URL Denetimi** → gerçek ana sayfa adresi → **Canlı URL'yi test et** → **Dizine eklenmesini iste**. Birkaç önemli aracı da inceleyebilirsin; hepsi için elle istek gerekmez.
8. Sonraki günlerde Search Console'da Sayfalar ve Site Haritaları raporlarını izle.

Not: Google robots.txt politikasını yalnızca alan adı kökünden okur; GitHub proje alt dizinindeki robots.txt, alan adı kökündeki robots.txt yerine geçmez. Site haritasını doğrudan Search Console'a ekle. Google'a gönderim, dizine eklenme veya sıralama garantisi vermez.

## Resmî yardım
- GitHub Pages kaynağı: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- GitHub Actions elle çalıştırma: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow
- Search Console sahiplik doğrulama: https://support.google.com/webmasters/answer/9008080
- Site haritası: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- Robots.txt: https://developers.google.com/search/docs/crawling-indexing/robots/robots_txt
