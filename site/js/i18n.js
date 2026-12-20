// All reusable UI and error strings are translated here; field labels in schema.js.
export const translations = {
  offlineTitle:['İnternet olmadan kullan','Use without internet'], offlinePreparing:['Çevrimdışı durum kontrol ediliyor…','Checking offline status…'], offlineOptional:['Temel araçlar hazır. PDF ve tüm diğer araçlar için çevrimdışı paketi indir.','Basic tools are ready. Download the offline pack for PDF and all other tools.'], offlineLoading:['Çevrimdışı paket hazırlanıyor…','Preparing offline pack…'], offlineReady:['40 araç çevrimdışı kullanıma hazır. Tarayıcı verileri silinirse yeniden indir.','All 40 tools are ready offline. Download again if browser data is cleared.'], offlineUnavailable:['Çevrimdışı kurulum kullanılamıyor. HTTPS veya localhost kullanıp sayfayı yenile.','Offline installation unavailable. Use HTTPS or localhost and reload.'], offlineError:['İndirme tamamlanamadı. Bağlantını kontrol edip tekrar dene.','Download incomplete. Check your connection and retry.'], offlineUpdate:['Yeni sürüm hazır. ÖzgürAraçlar sekmelerini kapatıp yeniden aç.','An update is ready. Close ÖzgürAraçlar tabs and reopen.'], offlineDownload:['Tüm araçları çevrimdışı hazırla','Prepare all tools offline'], offlineVerify:['Çevrimdışı paketi kontrol et','Check offline pack'], offlineRetry:['Tekrar dene','Retry'],
  home:['Tüm araçlar','All tools'], search:['Araç ara','Search tools'], searchPlaceholder:['PDF, QR, şifre ara…','Search PDF, QR, passwords…'], title:['İhtiyacın olan araçlar, tamamen ücretsiz.','Everyday tools, completely free.'],
  intro:['PDF, görsel, metin ve hesaplama işlemlerini dosyalarını yüklemeden yap.','Work with PDFs, images, text and calculations without uploading files.'],
  privacy:['Gizlilik','Privacy'], support:['Geliştiriciye destek ol','Support the developer'], theme:['Temayı değiştir','Switch theme'], language:['English','Türkçe'],
  free:['Ücretsiz · Reklamsız · Üyeliksiz','Free · No ads · No account'], favorites:['Favoriler','Favorites'], recent:['Son kullanılanlar','Recent tools'],
  noTools:['Eşleşen araç bulunamadı.','No matching tools.'], choose:['Dosya seç veya buraya bırak','Choose files or drop them here'], add:['Dosya ekle','Add files'],
  replace:['Dosyayı değiştir','Replace file'], none:['Henüz dosya seçilmedi.','No file selected.'], remove:['Kaldır','Remove'], up:['Yukarı','Move up'], down:['Aşağı','Move down'],
  rotate:['90° döndür','Rotate 90°'], undo:['Geri al','Undo'], run:['İşlemi başlat','Run tool'], cancel:['İptal','Cancel'], progress:['İşleniyor…','Processing…'],
  done:['İşlem tamamlandı.','Done.'], cancelled:['İşlem iptal edildi.','Operation cancelled.'], copy:['Kopyala','Copy'], copied:['Kopyalandı.','Copied.'], manualCopy:['Metni seçerek elle kopyalayabilirsin.','Select and copy the text manually.'],
  download:['İndir','Download'], output:['Sonuç','Result'], filename:['Çıktı dosya adı (isteğe bağlı)','Output filename (optional)'],
  preview:['Önizlemeler hazırlanıyor…','Loading previews…'], previewFailed:['Önizleme açılamadı. Dosyayı kontrol et veya sayfa aralığıyla devam et.','Preview unavailable. Check the file or use a page range.'],
  previewLimit:['İlk 60 sayfanın görseli gösterilir; diğer sayfalar numaralı kart olarak düzenlenebilir.','The first 60 pages have previews; other pages remain editable as numbered cards.'],
  page:['Sayfa','Page'], seconds:['sn','s'], print:['Yazdır / PDF kaydet','Print / Save PDF'], before:['Önce','Before'], after:['Sonra','After'], noSmaller:['Çıktı daha küçük değil; orijinal dosyanı sakla.','The result is not smaller; keep your original.'],
  pdfWarning:['PDF düzenleme gelişmiş formları, yer imlerini veya dijital imzaları korumayabilir. Çıktı, belgeye gömülü eylemleri temizleme aracı değildir. Orijinalini sakla.','PDF editing may not preserve advanced forms, bookmarks or digital signatures. Output is not a sanitizer for embedded actions. Keep your original.'],
  rasterWarning:['Görselleştirme seçilirse metin seçimi, bağlantılar ve formlar kaybolur. Daha küçük çıktı garanti değildir.','Rasterization removes selectable text, links and forms. A smaller output is not guaranteed.'],
  imageWarning:['Görsel yeniden kodlama meta verileri kaldırabilir. JPG saydamlığı beyaza dönüştürür.','Image re-encoding may remove metadata. JPG replaces transparency with white.'],
  limits:['Toplam 100 MiB · En fazla 100 dosya · Görseller 32 MP','100 MiB total · Up to 100 files · Images up to 32 MP'],
  supports:['Araçlar işine yaradıysa projeyi gönüllü olarak destekleyebilirsin.','If these tools help you, consider supporting the project.'],
  chain:['Sonucu başka araçta kullan','Use result in another tool'], help:['Nasıl kullanılır?','How to use'], fileHelp:['Dosyalarını seç, seçenekleri ayarla ve işlemi başlat. Sonucu cihazına indir.','Choose files, adjust options and run. Download the result to your device.'],
  textHelp:['Girdiyi ve seçenekleri doldur, işlemi başlat ve sonucu kullan.','Enter the input, choose options, run and use the result.'],
  localOnly:['Dosyalar bu tarayıcıda işlenir.','Files are processed in this browser.'],
  number:['Geçerli aralıkta bir sayı gir.','Enter a number within the valid range.'], pages:['Sayfa sayısı desteklenen sınırın dışında.','Page count is outside the supported limit.'], range:['Sayfa aralığı geçersiz. Örnek: 1,3-5.','Invalid page range. Example: 1,3-5.'],
  noFiles:['Önce dosya seç.','Choose a file first.'], files:['Dosyalar boş veya 100 MiB / 100 dosya sınırı aşıldı.','Empty files or the 100 MiB / 100-file limit was exceeded.'],
  badPdf:['Geçerli bir PDF dosyası seç.','Choose a valid PDF file.'], badImage:['Geçerli JPG, PNG veya WebP görseli seç.','Choose a valid JPG, PNG or WebP image.'],
  pixels:['Görsel boyutu 32 MP veya 12.000 piksel kenar sınırını aşıyor.','Image exceeds 32 MP or the 12,000-pixel edge limit.'], encrypted:['Şifreli PDF desteklenmiyor. Önce şifreyi kaldır.','Encrypted PDFs are unsupported. Unlock the file first.'],
  readPdf:['PDF açılamadı. Dosya bozuk veya desteklenmeyen biçimde olabilir.','Cannot open PDF. It may be damaged or unsupported.'],
  encoding:['Kodlama veya çözme girdisi geçersiz.','Invalid encoding or decoding input.'], crypto:['Güvenli rastgele sayı üreticisi kullanılamıyor.','Secure random generation is unavailable.'],
  secure:['Bu işlem HTTPS veya localhost gerektirir.','This operation requires HTTPS or localhost.'], password:['En az bir karakter grubu seç ve 8–128 karakter gir.','Select at least one character group and a length of 8–128.'],
  zero:['Sıfıra bölme yapılamaz.','Cannot divide by zero.'], textLimit:['Metin çok uzun. En fazla 1 milyon karakter.','Text is too long. Maximum 1 million characters.'],
  empty:['Gerekli alanları doldur.','Complete the required fields.'], jsonLimit:['JSON çok derin veya biçimlendirilmiş çıktı 8 MiB sınırını aşıyor.','JSON is too deeply nested or the formatted result exceeds 8 MiB.'], json:['JSON geçersiz. Sözdizimini kontrol et.','Invalid JSON. Check the syntax.'], qrLimit:['QR verisi seçilen hata düzeltme seviyesi için çok uzun.','QR data is too long for the selected error correction level.'],
  cropHelp:['Kırpma alanını fareyle veya dokunarak çiz. Sayısal alanları da kullanabilirsin.','Draw a crop rectangle with a mouse or touch, or use the numerical fields.'],
  crop:['Kırpma alanı görselin içinde olmalı.','Crop area must be inside the image.'], encodeImage:['Görsel çıktı biçimi bu tarayıcıda desteklenmiyor.','This image output format is unsupported by the browser.'],
  dependency:['Yerel kütüphane yüklenemedi. Klasörün tamamını sunucu ile aç.','Local library failed to load. Serve the entire folder.'], operation:['İşlem başarısız. Dosya ve seçenekleri kontrol et.','Operation failed. Check the file and options.'],
  invalidQuote:['Her satırda açıklama | adet | birim fiyat kullan.','Use description | quantity | unit price on every row.'], skipped:['Bazı dosyalar dönüştürülemedi:','Some files could not be converted:'],
  twoFiles:['En az iki PDF seç.','Choose at least two PDFs.'], outputLimit:['Çıktı bellek güvenliği sınırını aşıyor (200 MiB).','Output exceeds the 200 MiB memory safety limit.']
};
export function message(code,lang){const pair=translations[code]||translations.operation;return pair[lang==='en'?1:0]}
export function errorCode(e){
  if(e?.code && translations[e.code])return e.code;
  if(e?.name==='AbortError')return 'cancelled';
  if(/encrypt|password/i.test(e?.message||''))return 'encrypted';
  if(e?.name==='PasswordException')return 'encrypted';
  return 'operation';
}
