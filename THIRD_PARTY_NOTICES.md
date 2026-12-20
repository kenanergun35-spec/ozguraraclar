# Üçüncü taraf bileşenleri

ÖzgürAraçlar kaynak kodu MIT lisanslıdır. Aşağıdaki bağımlılıklar kendi lisans ve telif koşullarına tabidir. Tarayıcıdaki kopyalar yereldir; CDN'den yükleme yapılmaz.

| Bileşen | Sabit sürüm | Lisans / kaynak |
|---|---:|---|
| pdf-lib | 1.17.1 | MIT; https://github.com/Hopding/pdf-lib |
| @pdf-lib/fontkit | 1.1.1 | Paket bildirimi MIT; https://github.com/Hopding/fontkit, özgün fontkit MIT telif bildirimi |
| pdfjs-dist (PDF.js, legacy build) | 6.5.438 | Apache-2.0; https://github.com/mozilla/pdf.js |
| JSZip | 3.10.1 | MIT veya GPL-3.0; bu dağıtım MIT koşullarıyla; https://github.com/Stuk/jszip |
| qrcode-generator | 1.4.4 | MIT; https://github.com/kazuhikoarase/qrcode-generator |
| DejaVu Sans | Sistem fontu kopyası | Bitstream Vera/DejaVu koşulları; https://dejavu-fonts.github.io/ |
| jsQR (yalnızca test) | 1.4.0 | Apache-2.0; https://github.com/cozmo/jsQR |

Lisans kopyaları: `site/vendor/licenses/`, PDF.js'in CMap, standart font, ICC ve WASM alt dizinleri, `tests/vendor/LICENSE-jsQR.txt`. Önceden derlenmiş dağıtım dosyalarındaki üçüncü taraf bildirimlerini koruyoruz. Fontkit 1.1.1 npm arşivinde ayrı LICENSE bulunmadığından lisans beyanı paket metadatasından, özgün MIT metni fontkit upstream deposundan alındı. Yayın öncesi lisans dosyaları tekrar gözden geçirilmelidir.

`audit/package-lock.json` npm bağımlılık taraması için oluşturulan sabit sürüm ağacı; uygulama bu npm ağacını çalıştırmaz, önceden derlenmiş dağıtım dosyalarını kullanır. `audit/vendor-sha256.json` paketlenen dosyaların tam SHA-256 listesidir. `python scripts/check_vendor.py` ile bütünlüğü kontrol et.

V7: PDF.js viewer scripting sandbox and QuickJS executable assets are not included; corresponding upstream license notices are retained. The PDF rendering path does not instantiate the viewer scripting interface; edited PDFs are not guaranteed to have embedded actions removed. `audit/vendor-provenance.json` records the exact tarball integrity, version and archive member of 195 runtime assets. All five npm archive SHA-512 digests and packaged member bytes were compared in this environment. `scripts/check_upstream.py` reproduces that comparison when supplied with the original archives.

axe-core 4.10.3 (test only), MPL-2.0, https://github.com/dequelabs/axe-core ; license at `tests/vendor/LICENSE-axe.txt`. No accessibility testing script is shipped under site/.
