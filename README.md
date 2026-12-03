# İmarSinyal Ankara

Ankara'daki resmî imar kararları ve askı ilanları için kaynak belgeli,
filtrelenebilir genel akış. Yeni yayın mimarisi **Next.js statik export +
Cloudflare Pages + GitHub Actions + mevcut Firestore Spark** modelidir.
Web istekleri Firebase, Cloud Run veya bir Node sunucusu çalıştırmaz.

```mermaid
flowchart LR
  A[ABB / Mamak / Çankaya] --> G[GitHub Actions Python gece pipeline]
  G --> F[(Mevcut Firestore Spark)]
  F --> E[Salt okunur, alan izin listeli JSON aktarımı]
  E --> B[Next.js build: HTML + JSON]
  B --> P[Cloudflare Pages]
  N[Natro domain kaydı] --> D[Cloudflare DNS]
  D --> P
```

- ABB ArcGIS katmanları ve meclis, Mamak ve Çankaya aktif.
- Polatlı ve Keçiören adaptörleri korunuyor; merkezi bayraklarla kapalı.
  Bu belediyelerin **geçmiş kayıtları yayımlanmaya devam eder**. ABB'nin
  Polatlı/Keçiören ilçesi hakkındaki kayıtları ABB kaynağı sayılır.
- Pipeline mevcut snapshot kimlikleriyle idempotent çalışır. Kaynak hataları
  izole edilir, kapalı kaynakların aktiflik durumu değiştirilmez.
- Gemini/GCS kapalıdır. Ham kaynak kayıtları analize bağımlı olmadan yayımlanır.
- Abonelik ve e-posta gönderimi kapalı; mevcut abonelere dokunulmaz.
- Firestore yalnız build/pipeline tarafından Admin SDK ile kullanılır;
  tarayıcı erişim kuralları kapalı kalır. Aboneler statik çıktıya alınmaz.
- Ana adres `https://imarsinyal.com`; www ana adrese 301 ile yönlenir.

Geçiş analizi: [MIGRATION_PLAN.md](MIGRATION_PLAN.md).
Hesap, secrets, DNS, onay ve rollback: [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md).
Ürün geçmişi: [URUN_GECMISI_VE_OZELLIKLER.md](URUN_GECMISI_VE_OZELLIKLER.md).

## Yerel kurulum ve statik web

Node sürümü `.node-version`, pnpm sürümü root `package.json/packageManager`
alanındadır. Python 3.13 CI ile aynı sürümdür.

```bash
corepack pnpm install --frozen-lockfile
python3.13 -m venv .venv
.venv/bin/python -m pip install -r services/pipeline/requirements.txt
corepack pnpm dev
```

Firestore bağlantısı olmadan geliştirme ve yerel build 11 doğrulanmış **örnek**
kayıt kullanır. Bu örnekler production'a dağıtılmaz. Filtreler tarayıcıda çalışır.

```bash
STATIC_DATA_SOURCE=fixtures corepack pnpm build
corepack pnpm --filter @imarsinyal/web verify:static
python3 -m http.server 3000 --directory apps/web/out
```

Build ve export aynı `next build` işlemidir; çıktı **`apps/web/out/`**.
Ana sayfa, `/degisiklikler/`, `/degisiklik/<slug>/`, `/bulten/`, hukuk sayfaları,
404, sitemap, robots, `/healthz.json` ve `/data/events.json` statiktir.
Eski `/api/*` uçları artık servis edilmez; filtreli veri erişimi istemci tarafındadır.

Gerçek verili yerel build (yalnızca mevcut Firestore'u okur):

```bash
export GOOGLE_APPLICATION_CREDENTIALS=/secure/path/service-account.json
corepack pnpm --filter @imarsinyal/web export:data
STATIC_DATA_SOURCE=snapshot corepack pnpm build
corepack pnpm --filter @imarsinyal/web verify:static
```

Geçici `.generated/events.json` commit edilmez. Boş veri, erişim veya şema
hatasında production build durur. Yalnız `source_only` ve `verified_ai`
kayıtlar ve açıkça izin verilen olay alanları aktarılır; geometri arşivi,
GCS önizlemeleri, subscriber, consent, token ve bilinmeyen alanlar aktarılmaz.
Aktarım 250 kayıtlık sayfalar kullanır; 4.000 kaydı aşarsa kesmek yerine durur.
Bu koruma artırılmadan önce Spark/Pages boyut ve dosya sayısı incelenmelidir.

## Python pipeline

```bash
# Varsayılan SQLite; canlı belediyelere istek gönderir, yerel veritabanına yazar.
PYTHONPATH=services/pipeline .venv/bin/python -m imarsinyal.cli nightly
```

Pipeline `.env` dosyasını mevcut CLI davranışıyla çalışma dizininden okur;
servis örneğindeki değişkenleri çalışma ortamına aktarın. Canlı test yerine
alttaki mock/fixture testlerini kullanın. Firestore yazımı için
`DATA_BACKEND=firestore` ve güvenli `GOOGLE_APPLICATION_CREDENTIALS` gerekir.
Kaynak ayarları `services/pipeline/imarsinyal/config.py` içindedir; ortam
bayrakları `.env.example` dosyalarında listelenmiştir.

## Doğrulama

```bash
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
PYTHONPATH=services/pipeline .venv/bin/python -m unittest discover -s services/pipeline/tests -v
STATIC_DATA_SOURCE=fixtures corepack pnpm build
corepack pnpm --filter @imarsinyal/web verify:static
```

Depodaki mevcut `lint` komutu TypeScript kontrolüdür (`tsc --noEmit`);
`typecheck` aynı denetimi açık isimle sunar. Python fixture testleri gerçek
belediye isteği, Firestore yazımı veya e-posta gönderimi yapmaz. Pipeline
iki kez çalıştırılarak idempotency ve kapalı kaynak geçmişi doğrulanır.
Statik kontrol tüm detay HTML'lerini, canonical, 404, API yokluğu, secret
belirteçleri ve Pages dosya sınırlarını kontrol eder.

## GitHub Actions ve eski altyapı

- `pipeline.yml`: her gece 00:15 UTC (Türkiye 03:15), main üzerinde manuel de
  çalışır. Başarılı kayıtları korur, kısmi hata uyarısı verir; ardından aynı
  reusable build/deploy workflow'unu çağırır. GitHub schedule saati gecikebilir.
- `deploy-cloudflare.yml`: main/migration branch push ve manuel çalışma. Testler, Firestore
  aktarımı, build, çıktı kontrolü, artifact ve resmi Wrangler action.
  Main production; manuel diğer branch `preview` ortamı/alias'ı kullanır.
  Production `CLOUDFLARE_PRODUCTION_ENABLED=true` verilene kadar **kapalıdır**.

`firebase.json`, `.firebaserc`, `cloudbuild.*.yaml`, Dockerfile'lar ve eski GCP
infra script'leri tarihsel referans olarak korunmuştur; **yeni yayın yolunda
çalıştırılmaz**. Eski web Dockerfile'ı standalone çıktı bekler, statik export
ile uyumlu değildir. Eski API kodu `apps/web/archived-api/` dizinindedir.
[Eski GCP README](docs/LEGACY_GCP_README.md) yalnız tarihsel belgedir;
Blaze/Cloud Run kurulum yönergeleri yeni kurulum talimatı değildir.
Hiçbir eski bulut kaynağı veya Firestore verisi bu geçişte silinmez.

İmarSinyal bağımsız bir veri ürünüdür; resmî imar belgesi veya yatırım tavsiyesi değildir.
