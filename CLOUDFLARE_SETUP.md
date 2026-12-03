# Cloudflare Pages kurulum ve geçiş kılavuzu

Bu belge hesap sahibinin uygulayacağı adımlardır. Bu çalışma sırasında DNS,
production deploy, production push, Firestore yazımı veya e-posta gönderimi
**yapılmadı**. Firebase Spark korunur; eski kaynaklar silinmez.

## 1. Pages ve GitHub hazırlığı

1. Cloudflare hesabına `imarsinyal.com` zone'unu Free planla ekleyin. Domain
   kaydı Natro'da kalır. DNS kayıtlarını içeri alın ve mevcut zone'un bir
   kopyasını saklayın; henüz nameserver değiştirmeyin.
2. Workers & Pages → Create application → Pages → Direct Upload ile bir proje
   oluşturun. Production branch `main` olsun. Bu repo GitHub Actions'ta build
   eder, Cloudflare Git entegrasyonu ayrıca açılmamalıdır. Çıktı
   `apps/web/out/`, Next build komutu `pnpm build`.
3. Cloudflare API token oluşturun: yalnız hedef hesapta **Account → Cloudflare
   Pages → Edit**. DNS/Registrar/Workers/hesabın tümüne yönetici izni gerekmez.
   Domain bağlantısını dashboard'dan ayrıca yapacaksınız. Token'ı bu sohbete
   veya repoya yazmayın.
4. GitHub → Settings → Secrets and variables → Actions altında ekleyin:

   | Secret | Kullanım |
   |---|---|
   | `CLOUDFLARE_API_TOKEN` | Pages yükleme token'ı |
   | `CLOUDFLARE_ACCOUNT_ID` | Projenin Cloudflare hesap kimliği |
   | `CLOUDFLARE_PAGES_PROJECT_NAME` | Oluşturduğunuz Pages proje adı |
   | `FIREBASE_SERVICE_ACCOUNT_JSON` | Mevcut Firebase projesinin servis hesabı JSON'u |

   Gemini/Resend/Secret Manager anahtarı gerekmez. Firebase JSON'u workflow
   yalnızca runner'ın geçici dizinine `0600` izinleriyle yazar; adım sonunda
   siler. Build artifact yalnız `out/` içerir. İşletim günlükleri JSON'u yazmaz.
   Yeni hesap için hedef Firestore projesinde pipeline'ın gerektirdiği
   `roles/datastore.user` yeterlidir; Owner/Editor/Storage/Run rolleri vermeyin.
   Admin SDK güvenlik kurallarını aşar: bu credential yalnız güvenilen main ve
   manuel güvenilen branch'lerde kullanılmalıdır. Build'in kod yolu salt
   okunurdur; ortak servis hesabı pipeline nedeniyle yazabilir. Daha sıkı IAM
   istenirse build için ayrı `roles/datastore.viewer` hesabı ile ikinci secret
   tanımlayıp yalnız export adımına bağlayın.
5. Settings → Environments: `production` ortamına required reviewer ve yalnız
   `main` deployment branch kuralı ekleyin (hesap planının desteklediği ölçüde).
   `preview` ortamını da yalnız güvendiğiniz branch'lerle sınırlandırın.
   Fork/PR koduna repository secrets vermeyin; workflow `pull_request_target`
   kullanmaz. Preview URL'leri varsayılan olarak herkese açıktır.
6. `CLOUDFLARE_PRODUCTION_ENABLED` repository variable'ını şimdilik tanımlamayın
   veya `false` bırakın. Kodun main'e alınması build'i çalıştırabilir, fakat
   bu anahtar `true` olmadan production deploy job'u çalışmaz.

Resmî yöntem: [Direct Upload / CI](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/).
Workflow resmi `cloudflare/wrangler-action@v4`, Wrangler 4 ve pnpm lockfile kullanır.
Node `.node-version`, pnpm root `packageManager` alanından okunur.

## 2. İlk build ve preview

Bu branch'in GitHub'a gönderilmesi de kullanıcı onayından sonra yapılmalıdır.
GitHub Actions → **Build and deploy static Pages** → Run workflow → onaylanmış
migration branch'ini seçin. main dışındaki manuel çalıştırma yalnız `preview`
branch alias'ına dağıtır; custom domain production içeriğini değiştirmez.

CLI alternatifi (yetkili kullanıcı çalıştırır):

```bash
gh workflow run deploy-cloudflare.yml --ref codex/cloudflare-static-migration
gh run list --workflow deploy-cloudflare.yml
gh run view RUN_ID --log-failed
```

Workflow lint/typecheck, web/Python testleri, Firestore public export, production
build ve `verify:static` çalıştırır. Artifact `pages-static` 7 gün saklanır.
Boş veri, erişim veya şema hatası örnek veriye dönüşmez; deploy durur ve mevcut
site kalır. Aktarım sadece `planning_events` içindeki yayımlanmış kayıtları
okur; aboneler/tokenlar/kişisel kullanıcı verisi sorgulanmaz. 250 kayıtlık
sayfalama ve 4.000 kayıt koruması vardır; geçmişi sessizce kesmez.

Preview'de ana sayfa, filtreler, en eski ve en yeni detay URL'lerini yeni sekmede,
resmî belge bağlantılarını, hukuk ve bülten kapalı durumunu kontrol edin. Eski
Polatlı/Keçiören kayıtlarının görünmesi beklenir. Yeni taraması kapalıdır.

Yerel testler örnek snapshot ile tamamlanmıştır; gerçek Firestore şeması, kota,
credential izinleri ve Cloudflare upload/TLS bu hesap adımında doğrulanmalıdır.

## 3. DNS geçişi — yalnız açık production/DNS onayından sonra

Önce aşağıdaki mevcut durumu kaydedin:

```bash
dig NS imarsinyal.com +short
dig A imarsinyal.com +short
dig AAAA imarsinyal.com +short
dig CNAME www.imarsinyal.com +short
dig MX imarsinyal.com +short
dig TXT imarsinyal.com +short
curl -I https://imarsinyal.com
curl -I https://www.imarsinyal.com
```

1. Preview onaylanınca migration kodunu main'e alın; production variable'ını
   `true` yapın ve main workflow'unu onayla çalıştırın. Production Pages
   `<PROJECT>.pages.dev` adresini domain taşımadan doğrulayın.
2. Cloudflare'e aktarılmış DNS zone'unda Natro e-postası MX, SPF TXT, DKIM,
   Resend `send` MX/SPF/DKIM ve DMARC kayıtlarını tek tek karşılaştırın.
   Mail host'ları **DNS only** kalmalı. Bu çalışma sırasında e-posta göndermeyin.
3. DNSSEC açıksa Natro'daki eski DS kaydını ve sağlayıcı değişim adımlarını
   doğrulayın; eski sağlayıcının DS kaydı yeni nameserver ile doğrulama hatası
   yaratmamalıdır. Yeni Cloudflare DNSSEC/DS kurulumu geçiş sonrasında yapılır.
4. Natro panelinde yalnız nameserver'ları Cloudflare'in zone için verdiği iki
   nameserver ile değiştirin; domain transferi/registrar değişikliği yapmayın.
   Tam yayılımı NS sorguları ve Cloudflare zone Active durumuyla doğrulayın.
   Bu aşamada içeri aktarılan eski Firebase kayıtları geçici olarak kalabilir.
5. Pages → proje → Custom domains → Set up a custom domain ile **hem**
   `imarsinyal.com` **hem** `www.imarsinyal.com` ekleyin. Yalnız DNS CNAME
   oluşturmak yeterli değildir; domain Pages'e de bağlanmalıdır.
6. Eski Firebase web kayıtlarını **Pages production ve geçiş onayından sonra**,
   Pages domain bağlantısı sırasında değiştirin. Aynı host'ta çakışan eski
   A/AAAA/CNAME kalmamalıdır. Hedef yapı:

   | Tür | Host | Hedef |
   |---|---|---|
   | CNAME | `@` | `<PROJECT>.pages.dev` (Cloudflare apex flattening) |
   | CNAME | `www` | `<PROJECT>.pages.dev` |

   Eski `@ A 199.36.158.100` ve `www CNAME imar-sinyal.web.app` yeni kayıtlarla
   değiştirilir. DNS/TLS doğrulama ekranının önerdiği proxy durumunu kullanın.
   Apex CNAME flattening nedeniyle `dig CNAME @` boş dönebilir; A/AAAA ve HTTP
   kontrolü de yapın. Firebase `hosting-site=imar-sinyal` TXT, DNS yönlendirmesi
   yapmaz; rollback için şimdilik kalabilir. SPF/MX/TXT kayıtlarını silmeyin.
7. Custom domains Active ve sertifikalar hazır olunca kontrol edin:

```bash
dig NS imarsinyal.com +short
dig @1.1.1.1 A imarsinyal.com +short
dig @8.8.8.8 A imarsinyal.com +short
curl -I https://imarsinyal.com/
curl -I https://www.imarsinyal.com/
curl -fsS https://imarsinyal.com/healthz.json
curl -fsS https://imarsinyal.com/data/events.json > /tmp/imarsinyal-public.json
curl -I https://imarsinyal.com/degisiklikler/
curl -I https://imarsinyal.com/degisiklik/GERCEK_SLUG/
curl -I https://imarsinyal.com/bulunmayan-kayit/
```

Apex 200, www aynı yol/query'yi koruyan 301 → apex, detay 200, olmayan sayfa
404 beklenir. www yönlendirmesi Cloudflare Single Redirects kuralındadır;
Pages `_redirects` domain kaynaklarını desteklemez. Ana canonical apex'tir.
Firestore/Cloud Run bağlantısı web isteğinde yapılmaz. Sağlık JSON'u yalnız
statik yayının erişimini gösterir; pipeline güncelliği için Actions loglarına bakın.

Resmî domain yönergeleri:
[Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/).

## 4. Pipeline ve sorun giderme

Main'de gece tarama cron'u `15 0 * * *` = Türkiye 03:15. Schedule kesin zamanlı
SLA değildir; GitHub geciktirebilir. Aynı workflow manuel de çalışabilir:

```bash
gh workflow run pipeline.yml --ref main
gh run list --workflow pipeline.yml
gh run view RUN_ID --log-failed
```

Pipeline ABB/Mamak/Çankaya'yı çalıştırır, Firestore'a mevcut kimliklerle yazar;
Polatlı/Keçiören'e istek göndermez. Yeni kayıtların tam snapshot'ı ardından
site build'inde okunur. Bir kaynak hata verirse diğerleri sürer ve Actions uyarı
üretir; hiç kaynak kaydı yoksa site yenileme durur. Kısmi hata varken kaynaklar
kaldırılmış sayılmaz. E-posta/newsletter komutu çağrılmaz, Gemini/GCS anahtarı
workflow'a verilmez.

GitHub → Actions → ilgili run → `pipeline`, `build`, `deploy` adımlarını inceleyin.
`status=partial`, `errors`, `failed_records`, `changed_snapshots` ve son başarılı
run zamanını kontrol edin. Çıktı/credential hatalarında geniş veri veya secret
loglamayın. Cloudflare → Pages → Deployments ve Custom domains TLS ekranı
upload/domain hatalarının yeridir. Yerel output kontrolü:

```bash
corepack pnpm --filter @imarsinyal/web verify:static
```

Eski Cloud Scheduler job'ları, Cloud Build trigger'ları ve bülten job'ları
hesap sahibi tarafından incelenip **duraklatılmalıdır**; bu çalışma onları
silmez/değiştirmez. Eski scheduler'ın yeniden çalışması duplicate tarama veya
istenmeyen e-posta üretmemelidir. Spark plandan Blaze'a geçmek gerekmez.

## 5. Ücretsiz sınırlar ve kalan riskler

- Firestore ücretsiz kota: tek uygun veritabanı için 1 GiB depolama, günde
  50.000 okuma/20.000 yazma ve ayda 10 GiB çıkış. Pipeline kaynak snapshot'ı,
  sürüm/evidence yazımı, tüm geçmişle linkleme ve her build'in okuması birlikte
  sayılır. Gerçek veri hacmi ve Firebase Usage paneli kontrol edilmeden sıfır
  maliyet/kota uygunluğu garantisi verilmez. Kota hatasında mevcut statik site
  çalışmaya devam eder. [Firestore kotaları](https://firebase.google.com/docs/firestore/quotas).
- Pages Free: 20.000 dosya, tek dosyada 25 MiB; output verifier sınırlar.
  Her detay HTML/RSC dosyaları üretir. Kaynaklar büyüdüğünde export koruması
  durabilir; geçmişi silmek yerine dosya/boyut planı gözden geçirilmelidir.
  [Pages sınırları](https://developers.cloudflare.com/pages/platform/limits/).
- GitHub Actions özel repo runner/artifact/cache kullanımı hesap kotasına
  tabidir. Standart public runner'lar ücretsizdir; repo görünürlüğünü bu amaçla
  değiştirmeyin. Billing budget/spending limit'i hesap panelinden inceleyin.
  [Actions ücretlendirmesi](https://docs.github.com/en/billing/concepts/product-billing/github-actions).
- Domain Natro yenilemesi ücretlidir. Eski GCP bucket, Artifact Registry,
  monitoring ve scheduler gibi kalmış kaynaklar hesapta ayrıca incelenmelidir;
  kodun bunları kullanmaması mevcut saklama/altyapı maliyetini kendiliğinden silmez.
- Gemini, GCS, Resend ve isteğe bağlı PostHog açılırsa sağlayıcı kotası/ücreti
  ayrıca değerlendirilir. Yeni ücretsiz yol bunlara ihtiyaç duymaz.
- Belediye düzeni/ağ erişimi değişebilir. Eski ilan tarihleri ve önceden
  değişen slug'lar eski veri modelinin davranışını taşır. İlk gerçek snapshot
  ile URL ve içerik kalite kontrolü gerekir. Ücretsiz statik sürümde veri,
  yalnız başarılı pipeline + rebuild sonrasında güncellenir.
- Eski e-postalardaki `/api/unsubscribe` bağlantıları artık işlevsizdir.
  Gönderimler kapalı kalmalı; yeniden açılmadan önce çıkış hizmeti geri
  getirilmelidir. Gizlilik sayfası bu geçici durumu ve iletişim yolunu belirtir.

## 6. Rollback

1. Hatalı dağıtımda `CLOUDFLARE_PRODUCTION_ENABLED=false` yapın ve gerekiyorsa
   Actions gece workflow'unu Disable workflow ile duraklatın.
2. Pages → Deployments → son sağlam **production** dağıtımını Rollback ile
   etkinleştirin. Veri deposunda değişiklik/silme yapmayın. Saklanan önceki
   statik artifact de incelenip yeniden dağıtılabilir; 7 günlük saklama süresi
   dolmadan gerekli yedeği hesap sahibi güvenli alana almalıdır.
3. Kod geri alma için migration commit'lerini `git revert` ile geri alın;
   zorlayıcı reset/push kullanmayın. Önceki kaynak commit: `8aaf452`.
4. DNS geri dönüşü gerekiyorsa kaydedilen zone'daki Firebase A/CNAME kayıtlarını
   veya eski Natro nameserver'larını geri yükleyin ve TTL/yayılımı kontrol edin.
   **Mevcut Firebase → Cloud Run yolu Spark'ta 503 veriyor**; DNS'i tek başına
   Firebase'e döndürmek hizmeti düzeltmez. En güvenli hizmet rollback'i önceki
   sağlam Cloudflare statik dağıtımıdır. Eski GCP yayınına dönüş ayrıca runtime
   ve muhtemel billing kararı gerektirir; otomatik yapılmaz.

## Kurulum devam notu — 3 Aralık 2026

`imarsinyal-github@imar-sinyal.iam.gserviceaccount.com` CI hesabı oluşturuldu.
Pipeline rolü, geniş `roles/datastore.user` yerine
`projects/imar-sinyal/roles/imarsinyalPipelineWriter` özel rolüdür.
Yalnız `datastore.databases.get`, `datastore.databases.getMetadata` ve
`datastore.entities.create/get/list/update` izinleri içerir; silme, IAM,
Storage, Cloud Run veya billing yönetimi vermez. Koleksiyon düzeyinde
sınırlama sağlamadığı için credential yine yalnız güvenilen CI kodunda
kullanılmalıdır. Anahtar ve GitHub secret aktarımı tamamlanmadan pipeline
etkin sayılmaz.

Yeni workflow dosyası henüz main'de olmadığı için ilk preview doğrulaması
migration branch push'u ile başlatılır. Yalnız
`codex/cloudflare-static-migration` branch'i bu ek push tetikleyicisine dahildir;
production seçimi yine yalnız main ve açık production bayrağı gerektirir.
Secret kurulumu tamamlanmadan bu workflow değişikliğini push etmeyin.

## Doğrulanmış ilk preview

3 Aralık 2026'da dört CI secret'ı tamamlandı ve ilk workflow başarıyla çalıştı:
https://github.com/hcakil/imar-sinyal/actions/runs/47181692220 .
İncelenebilir, değişmez preview URL'si:
https://463c985a.imarsinyal.pages.dev/ .
546 gerçek kayıt, build/testler, canlı HTTP ve ilçe/metin filtreleri doğrulandı.
Bu ilk preview sırasında production anahtarı false idi; sonraki üretim durumu aşağıdadır.
Cloudflare CI token'ı 2 Ocak 2027'de sona erer; devam eden otomasyon için
süre bitmeden aynı minimum izinlerle yenilenip GitHub secret'ı güncellenmelidir.

## Onaylanmış üretim geçişi — 3 Aralık 2026

Kullanıcının üretim ve DNS onayı sonrası PR #2 main'e birleştirildi
(`998626e`) ve `CLOUDFLARE_PRODUCTION_ENABLED=true` yapıldı. İlk üretim
workflow'u başarıyla tamamlandı:
https://github.com/hcakil/imar-sinyal/actions/runs/47185313605 .
Canlı adres https://imarsinyal.pages.dev/ ; ilk değişmez üretim adresi
https://e741f18f.imarsinyal.pages.dev/ . Ana sayfa HTTP 200,
`/healthz.json` ve 546 kayıt içeren `/data/events.json` doğrulandı.

İlk gerçek gece çalışması 212 kaynak kaydını işledi; 112 değişen snapshot/event
kaydedildi, sıfır kayıt işleme hatası ve sıfır kaldırılan askı kaydı vardı.
ABB CDP servisi ArcGIS 500 döndürdü; diğer kaynaklar çalıştı. Eski `fitz`
importunun stdout uyarısı JSON sonucunu bozduğundan yayın yenilemesi durdu.
`399a371` güncel importu kullansa da bağımlılık içinden gelen uyarı devam etti.
`99256c6` ile CLI `nightly --result-file PATH` seçeneği eklendi; workflow JSON'u
stdout yerine bu dosyadan okur. Konsola uyarı basan bağımlılıkla aynı durumu
üreten regresyon testi dahil 36 Python testi geçti. Son canlı tarama, build ve
üretim yayını başarıyla tamamlandı:
https://github.com/hcakil/imar-sinyal/actions/runs/47188134684 .
212 kaynak kaydı yeniden kontrol edildi; sıfır işleme hatası ve sıfır kaldırılan
askı kaydı vardı. CDP kaynağına ait ArcGIS 500 uyarısı devam ediyor. Canlı
`/data/events.json` artık 658 yayımlanmış kayıt içeriyor.

Cloudflare Free zone oluşturuldu; mevcut 13 DNS kaydı içe aktarıldı.
E-posta `autodiscover` kaydı DNS only olarak düzeltildi. Natro tam DNS listesiyle
karşılaştırıldığında taramanın atladığı `ntr._domainkey` TXT DKIM kaydı da
Cloudflare'e eklendi. Böylece 14 mevcut kayıt korundu. Registrar hâlâ Natro;
3 Aralık'ta kullanıcı girişi sonrası nameserver değişikliği başarıyla kaydedildi:
`oaklyn.ns.cloudflare.com`, `theo.ns.cloudflare.com`.
Google 8.8.8.8 ve Cloudflare 1.1.1.1 NS sorguları yeni sunucuları doğruladı.
Önceki sunucular `ns1.natrohost.com`, `ns2.natrohost.com` idi.
DNSSEC DS kaydı gözlenmedi. Eski apex A `199.36.158.100` ve www CNAME
`imar-sinyal.web.app`, Pages kurulumuyla `imarsinyal.pages.dev` hedefli proxied
CNAME kayıtlarına dönüştürüldü. Her iki Pages custom domain'i **Active / SSL
enabled** olarak doğrulandı. Domain ve web hosting satın alma/yenileme yapılmadı.

Cloudflare Single Redirects → `İmar Sinyal www to apex` kuralı etkin:
`http*://www.imarsinyal.com/*` → `https://imarsinyal.com/${2}`, 301,
Preserve query string açık. Rule ID: `48464c45ef964d1a82d605dfe31473ba`.
HTTP ve HTTPS www isteklerinde `/degisiklikler/?ilce=Mamak` yolu/sorgusu
korunarak apex'e 301 doğrulandı. Bu kural zone ayarıdır; GitHub deploy'u ile
yeniden oluşturulmaz. `_redirects` içindeki geçersiz domain satırı kaldırıldı.
İlgili sağlayıcı dokümanı:
https://developers.cloudflare.com/pages/configuration/redirects/ .

Yeni Cloudflare IP'sinde TLS sertifikası doğrulanarak ana sayfa, sağlık JSON'u,
sitemap, robots, 658 kayıt ve üç detay (eski çift tireli slug dahil) HTTP 200,
olmayan adres 404 döndürdü. Google/Cloudflare resolver'ları ve .com üst zone
delegasyonu yeni NS'leri doğruladı. Bazı yerel/ağ DNS önbellekleri geçiş sırasında
eski Firebase 503 yanıtını göstermeye devam etti; testler `curl --resolve` ile
yetkili yeni Cloudflare adresinde yapıldı. Sertifika kontrolü kapatılmadı.

Eski GCP Scheduler kontrolü `BILLING_DISABLED` ile reddedildi. Billing açılmadı;
eski job'ların durumu doğrulanamadı ve kaynak silinmedi. Gelecekte GCP billing
yeniden açılırsa eski scheduler/trigger/bülten job'ları ayrıca duraklatılmalı.
