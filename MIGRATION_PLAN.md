# Cloudflare statik yayın geçiş planı

## Koddan doğrulanan mevcut mimari

- `apps/web`: Next.js 15.5.21/React 19; ana sayfa ve liste `force-dynamic`,
  `lib/events.ts` Firebase Admin üzerinden çalışma zamanında Firestore okuyor.
  Detay sayfasında `generateStaticParams` yok. Middleware yok.
- `/api/events` filtreli istek, `/api/events/[slug]` detay okuması;
  `/api/subscribers` ve `/api/unsubscribe` Firestore/Resend yazımı yapıyor.
  Sağlık rotaları da Next sunucusunda. PostHog `/ingest` rewrite'ına bağlı.
- `firebase.json` tüm istekleri europe-west1 `imarsinyal-web` Cloud Run'a yönlendiriyor.
  Cloud Build, Docker, Scheduler ve bootstrap dosyaları eski ücretli yolu tanımlıyor.
  Depoda Functions/App Hosting uygulaması veya GitHub Actions workflow'u yok.
- Python giriş noktası `python -m imarsinyal.cli nightly`; SQLite/Firestore
  depoları, ABB ArcGIS/meclis ve dört ilçe adaptörü var. Snapshot hash'leri
  tekrar işlemeyi önlüyor; HTTP retry ve timeout ile kaynak izolasyonu mevcut.
  Gemini anahtar yokluğunda ham veri yayımlanabiliyor; GCS kanıt önizlemesi
  yalnızca bucket verilirse kullanılıyor. Ayrı newsletter komutu Resend kullanıyor.
- Firestore geçmişi, sürümler ve aboneler korunacak. Mevcut izlenmeyen
  `REDESIGN_HANDOFF_TAM_URUN_DOKUMANI.md` kullanıcı dosyasına dokunulmayacak.

## Uygulama

1. Next'i `output: export` yap; herkese açık olay alanlarını build öncesi
   Firestore'dan JSON'a aktar. Tek snapshot'tan tüm liste ve detay yollarını üret.
   Üretimde credentials/boş veri hatasında fixture'a sessiz dönüş yapma.
2. Sunucu API'lerini eski konumlarıyla arşivle; statik sağlık ve JSON çıktısı kullan.
   Abonelik formunu kapalı durumla değiştir. Tasarım/SEO/404 korunacak;
   canonical `https://imarsinyal.com` olacak.
3. Merkezi kaynak bayrakları: ABB (ArcGIS + meclis), Mamak, Çankaya açık;
   Polatlı, Keçiören kapalı. Kapalı kaynakların geçmişini değiştirme.
   Gemini/GCS varsayılan kapalı; kaynak hataları raporlanıp diğerleri sürecek.
4. GitHub Actions: gece 00:15 UTC pipeline, deterministik pnpm kurulumu,
   doğrulama ve Cloudflare resmi Wrangler action'ıyla Pages `out/` dağıtımı.
   Üretim yalnız main; manuel diğer branch'ler preview. İlk production ayrıca onaylı.
5. Fixture tabanlı Python/web testleri, typecheck, build, statik URL ve çıktı
   güvenlik denetimi. Belediye/Firestore yazımı ve e-posta gönderimi yapılmayacak.
6. README, ortam örnekleri ve CLOUDFLARE_SETUP ile secrets, DNS, quota,
   onay kapıları ve rollback açıklanacak. Küçük yerel commit'ler oluşturulacak.

## Onay ve dış bağımlılıklar

Production push/deploy ve DNS değişikliği bu çalışmada yapılmaz. Cloudflare
hesabı/Pages projesi, GitHub secrets ve gerçek Firestore snapshot doğrulaması
hesap sahibi kurulumundan sonra tamamlanabilir. Eski Firebase/GCP kaynakları
silinmez; eski komutlar yeni dağıtımda kullanılmaz. Spark kota uygunluğu gerçek
veri hacmi görülmeden kesinleştirilemez.

## Uygulama sonucu — 3 Aralık 2026

Statik web, alan izin listeli Firestore export katmanı, tüm detay yolu üretimi,
kapalı bülten durumu, merkezi kaynak bayrakları ve iki workflow hazırlandı.
Eski GCP yapılandırmaları ve API kodu korundu. Kullanıcı dosyası değiştirilmedi.
`codex/cloudflare-static-migration` branch'inde plan, web ve pipeline ayrı
commit'lere kaydedildi. Kod/secrets/DNS/production push yapılmadı.

### Bağımlılık kurulumu

Node 22.23.2 ve depodaki pnpm 10.13.1 ile frozen-lockfile kurulumu geçti;
lockfile değişmedi. Python 3.13.1 venv requirements kurulumu geçti. İlk npm
registry erişimi sandbox ağ kısıtına takıldı; gerekli erişimle tamamlandı.

### Lint

Depodaki `lint` (`tsc --noEmit`) geçti. Mevcut komut ESLint çalıştırmıyor.

### Typecheck

`pnpm typecheck` geçti. Build sırasında `.next` yeniden oluşturulduğundan
build ve typecheck sıralı çalıştırılmalıdır. Bir ara kontrol turundaki paralel
çalıştırma hatası son sıralı kontrolde tekrar oluşmadı.

### Web testleri

6 dosyada **14 test geçti**. Public şemada bilinmeyen alanların atılması,
withheld kayıtların dışlanması, güvenli/benzersiz slug, 200 kayıt sınırının
kaldırılması, kapalı ilçe geçmişinin okunması ve eksik/boş snapshot'ta hata
verilmesi doğrulandı. Abonelik testleri yalnız token hesabıdır; gönderim yok.

### Production build ve static export

Next 15.5.21 `next build` başarılı. Yerel fixture modu ve ayrıca CI snapshot
modu (Firestore yerine aynı örneklerden oluşturulan, ignore edilen snapshot)
ile üretim derlemesi yapıldı. **Gerçek Firestore verisi kullanılmadı.**
`apps/web/out/`: 67 dosya, yaklaşık 4.2 MiB; 11 detay HTML'i, sitemap,
robots, özel 404 ve JSON hazır. Runtime/API/Functions çıktısı yok.

### Python testleri ve pipeline fixture kontrolü

**35 test geçti.** Belediye/Firestore/e-posta ağına çıkmadan geçici SQLite
ve mock kaynaklarla iki pipeline çalışması test edildi: ikinci çalışmada
changed/saved sıfır, kapalı kaynak geçmişi aktif kaldı. ABB arızası diğer
kaynakları durdurmadı. Polatlı/Keçiören çağrılmadı; yeniden açma bayrağı
çalıştı. Eski Gemini/GCS ayarı bulunsa bile bayraklar kapalıyken servis
istemcilerinin çağrılmadığı doğrulandı.

### Statik URL kontrolü

Geçici localhost HTTP sunucusuyla **20 URL 200**, bunların içinde **11 doğrudan
detay URL'si**; olmayan adres **404** döndü. JSON, liste içeriği, bülten formu
yokluğu ve statik sağlık dosyası kontrol edildi. Next/Firebase/Cloud Run
sunucusu çalıştırılmadı. Cloudflare'e özel www yönlendirmesi ve özel 404
sunumu henüz gerçek Pages üzerinde denenmedi.

### Secret ve public çıktı kontrolü

Build'e sahte secret canary değerleri verildi; verifier bu değerleri statik
çıktıda bulmadı. Nested allowlist testleri özel/bilinmeyen alanları çıkardı.
Gerçek credential ve subscriber koleksiyonları okunmadı. Credentials'sız
`export:data` hata koduyla durdu; fixture fallback yapmadı. Generated snapshot,
`.env`, node_modules ve out Git dışında kaldı.

### Workflow ve deployment dosyaları

İki workflow YAML parse ve **actionlint 1.7.12** kontrolünden geçti (harici
shellcheck/pyflakes çalıştırılmadı). Eski üç infra script'ine `bash -n` geçti.
Resmi Cloudflare dokümanındaki Wrangler action v4 kullanıldı. GitHub üzerinde
run/deploy yapılmadı. Production variable kapalıyken deploy atlanır.

### Hesap kurulumu sonrasında kalanlar

`CLOUDFLARE_SETUP.md` adımlarını izleyerek hesap/secrets/Pages projesi kurulumunu,
Firestore IAM/indeks/gerçek veri şemasını ve Usage kotasını doğrulamak gerekir.
Önce onaylı branch preview'u; ardından ayrı onaylı main/production ve DNS/TLS
geçişi yapılmalıdır. Eski scheduler/Cloud Build/bülten job'larının hesap sahibi
incelemesi ve duraklatılması gerekir. Bu çalışmada kaynak/veri silinmedi ve
hiçbir gerçek e-posta gönderilmedi. Rollback önceliği önceki sağlam Pages
dağıtımıdır; Spark'ta eski Firebase→Cloud Run yolu hâlâ 503 verebilir.

## Gerçek hesap doğrulaması — devam çalışması

Mevcut oturumlarla Cloudflare `imarsinyal` Direct Upload projesi oluşturuldu.
Firestore'dan yalnız yayımlanmış **546 public kayıt** salt okunur aktarıldı.
85 eski slug çift tire içerdiğinden public şema, yol güvenliğini koruyarak
bu mevcut URL'leri kabul edecek şekilde düzeltildi; veritabanı değiştirilmedi.
15 web testi ve typecheck geçti. Gerçek snapshot build'i **557 statik sayfa**
üretti; verifier **546 detay URL'si / 1.137 dosya** kontrolünü geçti.
Önceki bölümdeki gerçek veri doğrulanmadı notu artık bu export/build için
geçerli değildir; otomatik GitHub credential kurulumu ve domain TLS ayrı
adımlardır. Kalıcı CI erişimleri için token taslağı minimum Pages Write ve
30 günle sınırlandırıldı; oluşturulmadan önce kullanıcı onayı istendi.

### Uzak kurulumun son durumu

- Migration branch GitHub'a gönderildi; inceleme için draft PR:
  https://github.com/hcakil/imar-sinyal/pull/2 . Main değiştirilmedi.
- `CLOUDFLARE_ACCOUNT_ID` ve `CLOUDFLARE_PAGES_PROJECT_NAME` repository
  secret'ları kuruldu. `CLOUDFLARE_PRODUCTION_ENABLED=false` doğrulandı.
- Cloudflare `imarsinyal` projesi oluşturuldu, fakat **preview henüz yayında
  değil**. Wrangler 4.170.0 ile iki normal upload ve geçici yerel uploader
  kopyasında daha küçük/sıralı paket denemesi `/pages/assets/upload` üzerinde
  500 döndürdü. Başarılı deployment/preview URL'si oluşmadı. Uygulama kodu
  bu upload denemeleri için değiştirilmedi; geçici uploader repo dışında.
- Kalıcı Pages Write token taslağı ve yalnız gerekli Firestore servis hesabı
  erişimini GitHub Actions'a bağlama işlemi kullanıcı onayını bekliyor.
  Mevcut geniş kullanıcı OAuth/ADC credential'ları GitHub'a aktarılmadı.
- Mevcut Google ADC ile public export başarılı. IAM okumasında başka projeye
  ait quota project ayarı saptandı; istek yalnız `imar-sinyal` consumer'ına
  yönlendirilerek var olan hesaplar okundu. Başka projede API/billing açılmadı.
- Authoritative DNS hâlâ `ns1.natrohost.com`/`ns2.natrohost.com`, apex
  `199.36.158.100`, www `imar-sinyal.web.app`; mail MX kayıtları Natro
  kurumsal e-posta yönünde. DNS değiştirilmedi, baseline yerel geçici dosyaya
  kaydedildi. Production/custom domain/TLS ve gece pipeline henüz etkin değil.

### Onaylanan erişimlerin hazırlanması ve tarayıcı engeli

Kullanıcı, sınırlı Cloudflare Pages token'ı ile Firestore CI servis hesabının
GitHub Actions'a bağlanmasını açıkça onayladı. Cloudflare token oluşturma
başarı ekranı görüldü; token değeri çıktılara yazılmadı. Ardından GitHub
sekmesini açma işlemi otomatik onay denetiminde kullanım limiti nedeniyle
reddedildi. Yeni kullanıcı devam mesajından sonraki erişim denemesi de aynı
engelle durdu; başka browser/clipboard/CLI yöntemiyle bu engel aşılmadı.
Token henüz GitHub secret'ına kaydedilmedi.

Bağımsız Google Cloud adımları tamamlandı:
`imarsinyal-github@imar-sinyal.iam.gserviceaccount.com` oluşturuldu ve
`projects/imar-sinyal/roles/imarsinyalPipelineWriter` özel rolü bağlandı.
Rol yalnız Firestore read/create/update, transaction ve metadata okuma
izinlerini içeriyor; delete veya altyapı/billing yönetimi içermez.
GitHub aktarımı engelliyken gereksiz yerel credential bırakmamak için
servis hesabı anahtarı henüz üretilmedi.

Workflow'a yalnız migration branch push'u için preview tetikleyicisi eklendi;
actionlint kontrolü geçti. Bu son değişiklikler secret kurulumu tamamlanana
kadar yalnız yerelde tutuldu; main, production ve DNS değiştirilmedi.
Otomasyon ve preview henüz başarıyla çalışmış sayılmaz.

### Secret kurulumu tamamlandı

Kullanıcı üç Cloudflare secret'ını elle tamamladığını bildirdi; adları
CLI üzerinden doğrulandı. Bundan sonraki bağımsız CI adımında sınırlı
Firestore servis hesabı anahtarı `FIREBASE_SERVICE_ACCOUNT_JSON` secret'ına
stdin üzerinden kaydedildi ve geçici yerel dosya silindi. Anahtar değeri
loglanmadı veya Git'e alınmadı. İlk yerel testte anında üretilen anahtar
UNAUTHENTICATED döndürdü; kullanılmayan bu ilk anahtar iptal edildi.
Google yeni anahtarlarda yayılım süresi olabildiğini belirtiyor; kalıcı
anahtarın gerçek doğrulaması aşağıdaki GitHub Actions run sonucudur.
Production bayrağı hâlâ false; yalnız migration preview tetiklenecek.

## Başarılı GitHub Actions ve canlı preview

- Run: https://github.com/hcakil/imar-sinyal/actions/runs/47181692220
- Doğrulanan kod commit'i: `5b8e5eb05f7292032b04202dd5583f0b1bdbcc01`.
- Cloudflare deployment: `463c985a-9d0e-40fa-b55a-73002a4157ef`, ortam
  **Preview**, branch **preview**. URL: https://463c985a.imarsinyal.pages.dev/ .
- GitHub runner'da frozen install, lint/typecheck, **15 web testi**, **35 Python
  testi**, sınırlı servis hesabıyla **546 gerçek public kaydın okunması**, build,
  **546 detay / 1.137 statik dosya** kontrolü ve Cloudflare upload başarılı.
  Böylece yeni servis hesabının okuma erişimi doğrulandı. Gerçek pipeline yazımı
  ve gece schedule'ı henüz çalıştırılmadı; main'e geçiş sonrasında etkinleşir.
- Önceki yerel Cloudflare upload 500 hatası GitHub runner'da tekrarlanmadı.
  CI resmi, değiştirilmemiş Wrangler action v4 yolunu kullandı.
- Canlı HTTP kontrolleri: 14 istek, 6 seçilmiş doğrudan detay URL'si, gerçek
  JSON feed, canonical, bülten formunun kapalı olması ve özel 404 geçti.
  Eski çift tireli slug ve kapalı ilçelerin geçmiş kayıtları erişilebilir.
- Gerçek tarayıcı kontrolü: ana sayfa açıldı; liste 546 kayıt gösterdi; Mamak
  filtresi 34, Mamak + İmrahor araması 7 kayıt gösterdi. Sonuçtan çift tireli
  eski detay URL'sine istemci navigasyonu başarılı oldu. Preview sekmesi
  kullanıcı incelemesi için açık bırakıldı.
- Dört repository secret'ı kurulu. CI için yalnız tek user-managed Google
  anahtarı tutuluyor; geçici dosyaları GitHub'a aktarımdan sonra silindi.
  Kullanılmayan ilk anahtar iptal edildi. Hiçbir credential Git'e/loglara
  yazılmadı. Cloudflare token süresi **2 Ocak 2027**; süre dolmadan yenilenmeli.
- `CLOUDFLARE_PRODUCTION_ENABLED=false` doğrulandı. Main/production dağıtımı,
  authoritative DNS, custom domain/TLS ve eski scheduler kaynakları değişmedi.
  Production push/deploy ve DNS için kullanıcının ayrı onayı bekleniyor.
