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
