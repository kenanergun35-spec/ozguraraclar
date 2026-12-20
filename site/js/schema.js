// Declarative schemas: controls are independent of rendering and tool implementation.
const n=(key,label,value,min,max,step=1)=>({key,label,type:'number',value,min,max,step});
const s=(key,label,value,options)=>({key,label,type:'select',value,options});
const t=(key,label,value='',type='text')=>({key,label,type,value});
const c=(key,label,value=true)=>({key,label,type:'checkbox',value});
const o=(value,tr,en)=>[value,[tr,en]];
const format=()=>s('format',['Çıktı formatı','Output format'],'original',[o('original','Kaynağı koru','Keep source'),o('image/jpeg','JPG','JPG'),o('image/png','PNG','PNG'),o('image/webp','WebP','WebP')]);
const quality=(value=85)=>n('quality',['Kalite (%)','Quality (%)'],value,1,100);
const text=()=>t('text',['Metin','Text'],'','textarea');
const locale=()=>s('locale',['Metnin dili','Text language'],'tr',[o('tr','Türkçe','Turkish'),o('en','İngilizce','English')]);
const mode=()=>s('mode',['İşlem','Operation'],'encode',[o('encode','Kodla','Encode'),o('decode','Çöz','Decode')]);
const degree=()=>s('angle',['Döndürme','Rotation'],'90',[o('90','90°','90°'),o('180','180°','180°'),o('270','270°','270°')]);
const pageRange=()=>t('pages',['Sayfa aralığı (boş: tümü; ör. 1,3-5)','Page range (blank: all; e.g. 1,3-5)']);
const amount=()=>n('amount',['Tutar / ilk değer','Amount / first value'],100,0,1e12,'any');
const rate=(max=1000)=>n('rate',['Oran (%) / ikinci değer','Rate (%) / second value'],20,0,max,'any');
const pos=()=>s('position',['Konum','Position'],'center',[o('center','Orta','Center'),o('top','Üst orta','Top center'),o('bottom','Alt orta','Bottom center')]);
export const schema={
 merge:[],split:[pageRange()],edit:[s('editMode',['Düzenleme yöntemi','Editing method'],'visual',[o('visual','Sayfa kartları','Page cards'),o('range','Sayfa aralığı','Page range')]),pageRange(),degree()],
 jpgpdf:[s('paper',['Sayfa boyutu','Page size'],'a4',[o('a4','A4','A4'),o('fit','Görsele uydur','Fit image')]),n('margin',['Kenar boşluğu (pt)','Margin (pt)'],16,0,100),c('keepJpeg',['Düz JPEG dosyalarını yeniden kodlama','Keep unrotated JPEG data unchanged']),quality(92)],
 pdfjpg:[pageRange(),n('scale',['Çözünürlük (%)','Resolution (%)'],150,50,300),quality(90)],
 pdfsmall:[s('mode',['Yöntem','Method'],'preserve',[o('preserve','Belge yapısını koru','Preserve document structure'),o('raster','Görsel PDF (metin kaybolur)','Image PDF (text is lost)')]),n('scale',['Çözünürlük (%)','Resolution (%)'],120,50,250),quality(65)],
 watermark:[t('mark',['Filigran metni','Watermark text'],'ÖRNEK'),pos(),n('size',['Yazı boyutu (pt)','Font size (pt)'],32,6,144),n('opacity',['Opaklık (%)','Opacity (%)'],35,5,100)],
 numberpdf:[s('position',['Konum','Position'],'bottom',[o('bottom','Alt orta','Bottom center'),o('top','Üst orta','Top center')]),n('start',['Başlangıç numarası','First page number'],1,0,100000),n('size',['Yazı boyutu (pt)','Font size (pt)'],10,6,72),c('total',['Toplam sayıyı göster','Show total pages'],false)],
 reversepdf:[],pdfinfo:[],
 compress:[n('width',['Maksimum genişlik (0: kaynak)','Max width (0: source)'],1600,0,12000),format(),quality(80)],
 convert:[n('width',['Maksimum genişlik (0: kaynak)','Max width (0: source)'],0,0,12000),{...format(),value:'image/jpeg'},quality()],
 resize:[n('width',['Hedef genişlik','Target width'],800,1,12000),c('upscale',['Büyütmeye izin ver','Allow upscaling'],false),format(),quality()],
 crop:[n('x',['Sol (px)','Left (px)'],0,0,12000),n('y',['Üst (px)','Top (px)'],0,0,12000),n('w',['Genişlik (px)','Width (px)'],200,1,12000),n('h',['Yükseklik (px)','Height (px)'],200,1,12000),format(),quality()],
 gray:[format(),quality()], contrast:[n('contrast',['Kontrast (%)','Contrast (%)'],150,0,300),format(),quality()],
 flip:[s('direction',['Ayna yönü','Mirror direction'],'horizontal',[o('horizontal','Yatay','Horizontal'),o('vertical','Dikey','Vertical')]),format(),quality()],
 rotateimg:[degree(),format(),quality()],batch:[{...format(),value:'image/webp'},quality()],imageinfo:[],
 qr:[text(),s('ecc',['Hata düzeltme','Error correction'],'M',[o('L','L – düşük','L – low'),o('M','M – orta','M – medium'),o('Q','Q – yüksek','Q – high'),o('H','H – çok yüksek','H – very high')]),n('module',['Modül boyutu (px)','Module size (px)'],8,2,16)],
 password:[n('length',['Uzunluk','Length'],24,8,128),c('upper',['Büyük harf','Uppercase']),c('lower',['Küçük harf','Lowercase']),c('digits',['Rakam','Digits']),c('symbols',['Sembol','Symbols']),c('exclude',['Benzer karakterleri çıkar','Exclude ambiguous characters'],false)],
 text:[text(),locale(),s('operation',['İşlem','Operation'],'count',[o('count','Say','Count'),o('upper','Büyük harf','Uppercase'),o('lower','Küçük harf','Lowercase')])],
 trim:[text(),c('blank',['Boş satırları kaldır','Remove blank lines'],false)],
 lines:[text()],sort:[text(),locale(),s('direction',['Yön','Direction'],'asc',[o('asc','Artan (A–Z)','Ascending (A–Z)'),o('desc','Azalan (Z–A)','Descending (Z–A)')]),c('numeric',['Sayıları doğal sırala','Natural numeric sort'],true)],
 unique:[text(),c('ignoreCase',['Büyük/küçük harfi yok say','Ignore case'],false),c('trim',['Satır kenarı boşluklarını yok say','Ignore surrounding whitespace'],false)],reverse:[text(),locale()],slug:[text()],
 json:[text(),s('indent',['Biçim','Format'],'2',[o('0','Küçült','Minify'),o('2','2 boşluk','2 spaces'),o('4','4 boşluk','4 spaces')])],
 hash:[text(),s('algorithm',['Algoritma','Algorithm'],'SHA-256',[o('SHA-256','SHA-256','SHA-256'),o('SHA-512','SHA-512','SHA-512')])],
 uuid:[n('count',['Adet','Count'],1,1,100)],base64:[text(),mode(),c('urlSafe',['URL güvenli Base64','URL-safe Base64'],false)],
 url:[text(),mode(),c('form',['Form biçimi (boşluk → +)','Form encoding (space → +)'],false)],
 vat:[amount(),rate(),s('mode',['Hesaplama','Calculation'],'net',[o('net','Hariç → dahil','Net → gross'),o('gross','Dahil → hariç','Gross → net')])],
 discount:[amount(),rate(100)],
 percent:[amount(),n('rate',['Oran / ikinci değer','Rate / second value'],20,-1e12,1e12,'any'),s('mode',['Hesaplama','Calculation'],'part',[o('part','İlk değerin yüzdesi','Percentage of first'),o('share','İlk değer ikincinin yüzde kaçı?','First as percent of second'),o('change','İlkten ikinciye yüzde değişim','Percent change from first to second')])],
 tip:[amount(),{...rate(),value:10},n('people',['Kişi sayısı','Number of people'],2,1,1000)],
 cv:[t('name',['Ad soyad','Full name']),t('headline',['Mesleki unvan','Professional title']),t('contact',['İletişim','Contact']),t('summary',['Profil özeti','Profile summary'],'','textarea'),t('experience',['İş deneyimi','Experience'],'','textarea'),t('education',['Eğitim','Education'],'','textarea'),t('skills',['Yetenekler ve diller','Skills and languages'],'','textarea')],
 quote:[t('company',['Firma / hazırlayan','Company / prepared by']),t('customer',['Müşteri','Customer']),t('contact',['İletişim','Contact']),t('date',['Tarih','Date'],new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10),'date'),t('reference',['Teklif numarası','Quote number']),t('items',['Kalemler (açıklama | adet | birim fiyat, her satır ayrı)','Items (description | quantity | unit price, one per line)'],'','textarea'),n('tax',['KDV (%)','VAT (%)'],20,0,100,'any'),s('currency',['Para birimi','Currency'],'TRY',[o('TRY','TRY (₺)','TRY (₺)'),o('USD','USD ($)','USD ($)'),o('EUR','EUR (€)','EUR (€)')]),t('notes',['Notlar / geçerlilik','Notes / validity'],'','textarea')]
};
export const fileKinds = Object.fromEntries([
 ...['merge','edit','split','pdfjpg','pdfsmall','watermark','numberpdf','reversepdf','pdfinfo'].map(id=>[id,'pdf']),
 ...['jpgpdf','compress','convert','resize','crop','gray','flip','rotateimg','batch','imageinfo','contrast'].map(id=>[id,'image'])
]);
export const multiTools = new Set(['merge','jpgpdf','batch','compress','convert']);
export const usesFileOutput = new Set([...Object.keys(fileKinds).filter(id=>!['pdfinfo','imageinfo'].includes(id)),'qr']);
