# İmarSinyal Ankara — Ürün Geçmişi ve Özellik Envanteri

> Son güncelleme: 9 Ağustos 2026  
> Repository: `hcakil/imar-sinyal`  
> Canlı alan adı: [imarsinyal.com](https://imarsinyal.com)  
> Ürün aşaması: Özel beta / kontrollü yumuşak lansman

## 1. Yönetici özeti

İmarSinyal Ankara; Ankara Büyükşehir Belediyesi meclis kararlarını, ABB imar
askı katmanlarını ve desteklenen ilçe belediyelerinin ilanlarını otomatik
toplayan, belgeleri normalize eden ve kaynak bağlantılı planlama olayı akışı
sunan bir PropTech veri ürünüdür.

Ürün yalnızca “askıya yeni ilan çıktı” bildirimi vermeyi hedeflemez. Uzun vadeli
ürün tezi, bir planlama kararının meclis kararından askı ve kesinleşme aşamasına
kadar yaşam döngüsünü izlemek; eski/yeni imar koşullarını kanıtlarıyla göstermek
ve kullanıcının seçtiği bölge veya parsele göre anlamlı sinyal üretmektir.

Bugünkü ürün:

- Herkese açık bir web sitesi ve filtrelenebilir değişiklik akışı sunar.
- ABB ve dört ilçe belediyesinden veriyi her gece otomatik toplar.
- ABB meclis kararlarını 1 Ocak 2026'dan itibaren izler.
- PDF, DOCX, HTML ve görsel ilanları deterministik yöntemler ve seçici Gemini
  analiziyle işler.
- Kanıtsız eski/yeni değerleri yayımlamaz.
- Firestore üzerinde snapshot, olay, kanıt ve versiyon geçmişi tutar.
- Haftalık bülteni Resend üzerinden kontrollü test modunda çalıştırır.
- PostHog analitiğini yalnız açık kullanıcı izniyle etkinleştirir.

Henüz bulunmayan ana özellikler kullanıcı hesabı, kişisel ada/parsel takip
listesi, kişisel alarm, harita, ödeme ve Pro paketlerdir.

## 2. Ürünün çıkış noktası

### 2.1 İlk problem

Belediye meclisleri ve imar birimleri plan değişikliklerini farklı sayfalarda,
PDF'lerde, DOCX belgelerinde veya CBS katmanlarında yayımlar. Gayrimenkul
geliştirme, şehir planlama, değerleme ve arsa danışmanlığı ekipleri bu kaynakları
manuel takip etmek zorunda kalır.

İlk fikir şu probleme odaklandı:

> Bir parselin fonksiyonu, emsali, TAKS'ı, yüksekliği veya plan notu
> değiştiğinde ilgili profesyonelin bunu geç öğrenmesi.

### 2.2 İlk ürün tezindeki düzeltme

Çalışma sırasında askı ilanının her zaman en erken sinyal olmadığı görüldü.
Plan önce komisyon veya meclis gündemine girebilir, ardından onaylanıp askıya
çıkabilir. Bu nedenle ürün “askı alarmı” olmaktan çıkarılarak “plan değişikliği
yaşam döngüsü ve kaynak istihbaratı” olarak konumlandırıldı.

### 2.3 Ticari konumlandırma

İmarSinyal şu soruya odaklanır:

> Nerede, ne zaman, hangi planlama koşulu değişti; kaynak belge ne söylüyor ve
> bu olay hangi aşamada?

Kolayimar veya Endeksa gibi genel imar sorgulama/değerleme platformlarının
küçük bir kopyası yapılmamaktadır. İlk savunulabilir veri katmanı şunlardır:

- Normalize edilmiş karar ve askı geçmişi
- Kaynak snapshot ve değişiklik geçmişi
- Meclis kararı ile askı kaydının ilişkilendirilmesi
- Alan bazında kanıt
- Eski/yeni koşulların güvenli ayrıştırılması
- Kullanıcının değerli bulduğu olaylara ilişkin gelecekteki davranış verisi

## 3. 9 Ağustos 2026 production durumu

Bu bölüm repository bilgisinden ayrı olarak 9 Ağustos 2026 tarihinde yapılan
salt-okunur production kontrollerini kaydeder.

| Kontrol | Sonuç |
|---|---|
| Web sağlık kontrolü | Başarılı — `service: imarsinyal-web` |
| Gece scheduler | Etkin — her gün 03:15 `Europe/Istanbul` |
| Son gece execution | 9 Ağustos 2026, başarılı |
| Son gece süresi | Yaklaşık 1 dakika 17 saniye |
| Toplam kaynak kaydı | 140 |
| Aktif askı kaydı | 38 |
| Değişen snapshot | 0 |
| Değişmeden kalan snapshot | 140 |
| Başarısız kayıt | 0 |
| Bülten scheduler | Etkin — pazartesi 08:30 `Europe/Istanbul` |
| Son bülten execution | 3 Ağustos 2026, başarılı |
| ABB CDP durumu | Resmî servis hatası; diğer kaynaklardan izole |

Son gece kaynak dağılımı:

- ABB UIP: 4 aktif kayıt
- ABB NIP: 15 aktif kayıt
- ABB NIP25: 2 aktif kayıt
- ABB CDP: servis bulunamadı / durdurulmuş olabilir
- Polatlı: 4 kayıt
- Keçiören: 6 kayıt
- Çankaya: 6 kayıt
- Mamak: 1 kayıt
- ABB meclis: 102 ilgili karar

`status: partial` sonucu, kayıt işleme hatası olduğu anlamına gelmez. CDP resmî
servisi cevap vermediği için çalışma kısmi olarak işaretlenmiş; diğer tüm
kaynaklar işlenmiş ve execution başarıyla tamamlanmıştır.

## 4. Özelliklerin durum özeti

| Özellik | Durum | Not |
|---|---|---|
| Halka açık landing page | Canlı | Ürün anlatımı ve son olaylar |
| Değişiklik akışı | Canlı | SSR, filtreleme ve kaynak bağlantıları |
| Olay detay sayfası | Canlı | Süreç, değişiklik, parsel ve kanıt |
| Türkçe tarih seçici | Canlı | Tarayıcı dilinden bağımsız |
| ABB UIP/NIP/NIP25 taraması | Canlı | Geometriyle birlikte |
| ABB CDP taraması | Kod hazır, kaynak arızalı | Hata diğer kaynakları durdurmaz |
| ABB meclis kararları | Canlı | 1 Ocak 2026 sonrası backfill |
| Polatlı kaynağı | Canlı | İlan metni ve PDF |
| Keçiören kaynağı | Canlı | Metin, PDF ve JPG |
| Çankaya kaynağı | Canlı | Yalnız İmar İlanları tablosu |
| Mamak kaynağı | Canlı | HTML metni, tarih ve ek belge |
| Altındağ kaynağı | Bilinçli olarak eklenmedi | Genel akışta yapı/yıkım tebligatları baskın |
| Etimesgut kaynağı | İncelendi, beklemede | Güvenilir askı tarihleri olmayan plan arşivi |
| Snapshot ve değişiklik tespiti | Canlı | SHA-256 ve idempotent yazım |
| PDF/DOCX/HTML extraction | Canlı | Deterministik + seçici AI |
| Kanıt zorunluluğu | Canlı | Kanıtsız eski/yeni değer yayımlanmaz |
| Deterministik etki puanı | Canlı | Serbest yatırım yorumu yok |
| Meclis–askı ilişkilendirme | Canlı | Düşük güvenli aday birleşmez |
| Haftalık bülten | Teknik olarak canlı | Gerçek toplu gönderim kontrollü kapalı |
| Abonelik ve unsubscribe | Canlı | Firestore + Resend senkronizasyonu |
| PostHog analitiği | Canlı, izinli | Açık rıza olmadan olay göndermez |
| Kullanıcı hesabı | Planlandı | Firebase Authentication |
| İlçe/mahalle takibi | Planlandı | Hesap altyapısından sonra |
| Ada/parsel takibi | Sıradaki ana dilim | İlk kişisel ürün değeri |
| Kişisel alarm | Planlandı | Matcher ve idempotent teslimat gerekir |
| Harita | Planlandı | İlk aşamada Firestore geometrisi + MapLibre |
| PostGIS | İkinci harita aşaması | Mekânsal kesişim ve tampon sorguları için |
| Ödeme/Pro paket | Ertelendi | Kullanım ve ödeme talebi görülmeden yapılmayacak |
| Mobil uygulama | Kapsam dışı | Web önce gelir |

## 5. Kullanıcıya açık web ürünü

### 5.1 Ana sayfa — `/`

Ana sayfa şu bileşenleri içerir:

- İmarSinyal değer önerisi
- Son veya yüksek etkili olay kartları
- Sistemin nasıl çalıştığı
- Kaynak ve güven yaklaşımı
- Resmî belge uyarısı
- Ücretsiz haftalık bülten formu
- Mobil uyumlu navigasyon ve footer

### 5.2 Değişiklik akışı — `/degisiklikler`

Kullanıcı şu alanlarla olayları süzebilir:

- İlçe
- Aşama
- Değişiklik kategorisi
- Serbest metin
- Minimum etki puanı
- Başlangıç ve bitiş tarihi

Tarih seçici Türkçedir ve tarayıcı/işletim sistemi dili İngilizce olsa dahi
Türkçe ay ve gün adlarını gösterir.

### 5.3 Olay detay sayfası — `/degisiklik/[slug]`

Detay sayfasında mevcut olan alanlar:

- Başlık, özet, ilçe ve mahalle
- Olay aşaması ve tarihleri
- Askı başlangıç/bitiş bilgisi
- Ada/parseller
- Plan ölçekleri
- Eski/yeni fonksiyon
- Eski/yeni emsal
- Eski/yeni TAKS
- Eski/yeni Yençok
- Eski/yeni nüfus yoğunluğu
- Etki puanı
- Kaynak belgeler
- Kanıt sayfası veya paragrafı
- İlişkili meclis/askı olayları
- AI analizinin resmî imar belgesi olmadığı uyarısı

### 5.4 Bülten sayfası — `/bulten`

- E-posta kaydı
- En fazla üç ilçe tercihi
- Açık rıza kutusu
- Honeypot spam alanı
- IP hash tabanlı rate limit
- Var olan kaydın idempotent güncellenmesi
- KVKK/gizlilik bağlantıları

### 5.5 Yasal sayfalar

- `/gizlilik`
- `/kullanim-kosullari`

Bu sayfalar veri kaynaklarını, iletişim kanalını, abonelik izinlerini ve ürünün
resmî imar belgesi olmadığına ilişkin sorumluluk sınırını açıklar.

### 5.6 Hata ve sağlık sayfaları

- Uygulama içi `not-found` sayfası
- `/api/healthz` Cloud Run sağlık kontrolü
- `/healthz` uygulama sağlık rotası
- `/healthz.json` Firebase edge sağlık dosyası

## 6. HTTP API'leri

### `GET /api/events`

Yayımlanmış olayları döndürür. Desteklenen sorgular:

- `district`
- `stage`
- `category`
- `q`
- `minImpact`
- `fromDate`
- `toDate`
- `limit` — 1–100

Girdiler Zod ile doğrulanır. Başlangıç tarihinin bitiş tarihinden sonra olması
reddedilir. Yanıt kısa CDN/server cache başlıkları taşır.

### `GET /api/events/[slug]`

Tek bir olayı slug üzerinden, kanıt ve ilgili olay bilgileriyle döndürür.

### `POST /api/subscribers`

- Geçerli e-posta zorunludur.
- Açık rıza `true` olmalıdır.
- En fazla üç ilçe kabul edilir.
- Aynı IP hash'i için dakikada beş deneme sınırı vardır.
- Aynı e-posta tekrar gönderildiğinde yeni mükerrer kişi üretmez; tercihleri
  günceller.

### `GET|POST /api/unsubscribe`

HMAC imzalı token ile abonelikten çıkışı işler. Firestore durumu ile Resend
contact durumu birlikte güncellenir.

### `GET /api/healthz`

Deployment ve dış izleme için servis sağlığını döndürür.

## 7. Veri kaynakları

### 7.1 ABB aktif askı CBS katmanları

| Kod | İçerik | Varsayılan ölçek | Geometri |
|---|---|---|---|
| UIP | Uygulama imar planı askıları | 1/1000 | Resmî plan sınırı |
| NIP | Nazım imar planı askıları | 1/5000 | Resmî plan sınırı |
| NIP25 | Üst ölçek nazım planları | 1/25000 | Resmî plan sınırı |
| CDP | Çevre düzeni planları | 1/100000 | Servis dönerse plan sınırı |

CBS kaydından alınanlar:

- Global ID
- Plan başlığı
- Askı başlangıç/bitiş tarihi
- Onay tarihi ve karar numarası
- İlçe/mahalle metni
- Ada/parsel metni
- Plan ölçeği
- Plan notu, meclis kararı ve plan paftası bağlantıları
- WGS84 bbox, centroid ve güvenli ArcGIS geometri JSON'u

### 7.2 ABB meclis kararları

- Karar tarihi ve numarası
- Karar özeti
- PDF veya DOCX belgesi
- İmar, parsel, plan notu, nazım/uygulama planı ve ilgili komisyon anahtarları
- 1 Ocak 2026'dan başlayan backfill
- DOCX paragraf, tablo ve üstü çizili run okuma

### 7.3 Polatlı Belediyesi

İlan listesi ve bağlı PDF birlikte alınır. İlçe, tarih, başlık, plan ölçeği ve
belgede açıkça geçen ada/parseller normalize edilir.

### 7.4 Keçiören Belediyesi

Metin duyuruları ile PDF/JPG ekleri desteklenir. Sayfa düzenindeki tekil hata
diğer belediye adaptörlerini durdurmaz.

### 7.5 Çankaya Belediyesi

Sayfadaki yalnızca “İmar İlanları” tablosu işlenir. Yan yana bulunan Yapı
Kontrol ilanları filtrelenir. Aynı dosyaya giden “İndir” ve “Görüntüle”
bağlantıları tek belge sayılır.

### 7.6 Mamak Belediyesi

İlan sayfasındaki resmî HTML metni ana kanıttır. Askı tarihleri ve ek durum
haritası birlikte saklanır. Eski dosya sunucusu erişilemezse pipeline bekleyip
çökmez; mevcut resmî metinle `source_only` olay üretilebilir.

### 7.7 İncelenip eklenmeyen kaynaklar

**Altındağ:** Genel duyuru akışındaki ilanların önemli bölümü plan değişikliği
değil, yapı/yıkım tebligatıdır. Yanlış ürün verisi oluşturmamak için genel akış
eklenmedi.

**Etimesgut:** Plan paftaları ve plan notları vardır; fakat kayıtların çoğunda
güvenilir askı başlangıç/bitiş tarihi yoktur. Gelecekte `plan_archive` veya
`source_published` aşamasıyla eklenebilir; bugün `on_appeal` sayılmaz.

## 8. Gece veri işleme hattı

```mermaid
flowchart LR
    A["ABB CBS katmanları"] --> S["Kaynak adaptörleri"]
    B["ABB meclis kararları"] --> S
    C["İlçe belediyeleri"] --> S
    S --> H["Snapshot + SHA-256"]
    H --> Q{"Yeni veya değişmiş mi?"}
    Q -->|Hayır| K["Aktif/son görülme güncelle"]
    Q -->|Evet| N["Normalizasyon"]
    N --> D{"Belge türü"}
    D -->|HTML/DOCX| T["Deterministik metin analizi"]
    D -->|PDF/JPG| V["Sayfa tarama + seçici Vision"]
    T --> G["Kanıt ve alan doğrulama"]
    V --> G
    G --> P["Etki puanı + yayın durumu"]
    P --> L["Meclis ↔ askı ilişkilendirme"]
    L --> F[("Firestore")]
    F --> W["Next.js SSR/API"]
    F --> E["Haftalık bülten"]
```

### 8.1 Snapshot ve idempotency

Her kaynak kaydı için kararlı bir kaynak kimliği ve içerik hash'i oluşturulur.
Aynı kaynak aynı içerikle tekrar geldiğinde yeni olay/versiyon yazılmaz. Kaynak
değiştiğinde yeni snapshot alınır ve olay yeniden işlenir.

Aktif listeden düşen askılar silinmez. Kaynağın başarıyla çekildiği kesin ise
`active: false` ve kaldırılma zamanı işaretlenir. Herhangi bir askı kaynağı hata
verdiyse yanlış toplu kaldırmayı önlemek için “görülmeyenleri pasif yap” adımı
çalışmaz.

### 8.2 Normalizasyon

Deterministik normalizasyon şunları ayırır:

- İlçe ve mahalle
- Ada/parsel
- Plan ölçeği
- Karar numarası ve tarih
- Fonksiyon
- Emsal/KAKS
- TAKS
- Yençok/kat yüksekliği
- Nüfus yoğunluğu

Ölçek değerleri ve karar numaraları ada/parsel sanılmaz. `121–250 kişi/ha`
yoğunluk değeri emsal alanına, `TAKS 0.60` değeri emsal alanına yazılamaz.

Türkçe `I/İ/ı/i` büyük-küçük harf farkları özel olarak normalize edilir.
Böylece `KEÇİÖREN`, `GÖLBAŞI` ve `NALLIHAN` gibi ABB başlıkları doğru ilçeye
atanır.

### 8.3 Belge işleme ve AI

PDF'lerde sabit “ilk sekiz sayfa” yaklaşımı kaldırılmıştır:

1. Bütün sayfalar düşük maliyetli metin/anahtar kelime taramasından geçer.
2. Ada, parsel, emsal, TAKS, Yençok ve plan notu sinyalleri puanlanır.
3. En ilgili en fazla 12 sayfa yüksek çözünürlükte işlenir.
4. Yalnız gerekli sayfalara Gemini Vision çağrısı yapılır.
5. Sonuç yapılandırılmış alanlara ayrılır.
6. Her eski/yeni değer kanıt ID'siyle eşleştirilir.

Varsayılan extraction modeli `gemini-3.5-flash-lite`, belirsiz veya başarısız
durumlarda fallback `gemini-3.6-flash` olarak tasarlanmıştır. Model çağrısında
kaldırılmış `temperature` parametresi kullanılmaz.

AI'nin serbest “yatırım fırsatı” yorumu yayımlanmaz. Model çalışmasa bile olay
kaynak başlığı ve resmî URL ile `source_only` olarak yayımlanabilir.

### 8.4 Yayın durumları

| Durum | Anlamı |
|---|---|
| `source_only` | Resmî kaynak bulundu; eski/yeni alan otomatik doğrulanamadı |
| `verified_ai` | Gösterilen eski/yeni alan geçerli kaynak kanıtına bağlı |
| `withheld` | Kamuya yayımlanmaması gereken düşük güvenli/uygunsuz kayıt |

### 8.5 Değişiklik kategorileri

- `construction_conditions`
- `land_use`
- `plan_note`
- `public_infrastructure`
- `transportation`
- `procedural`

### 8.6 Etki puanı

Etki puanı deterministiktir. Fonksiyon değişikliği, yapılaşma koşulu, açık
ada/parsel ve çoklu ölçek gibi sinyaller puanı artırır; trafo, kamu altyapısı ve
prosedürel düzenlemeler düşürebilir. Puan “yatırım getirisi” veya “alım tavsiyesi”
değildir.

### 8.7 Meclis–askı ilişkilendirmesi

İki olay şu sinyallerle karşılaştırılır:

- İlçe
- Ada/parsel örtüşmesi
- Plan ölçeği
- Tarih yakınlığı
- Başlık benzerliği

Düşük güvenli adaylar tek kayda dönüştürülmez. UIP, NIP ve NIP25 olayları ayrı
ölçek kayıtları olarak kalabilir; aralarındaki ilişki ayrıca tutulur.

## 9. Firestore veri modeli

### `sources`

Her kaynağın son görülen durumu, son snapshot kimliği, hash'i ve aktifliği.

### `source_snapshots`

Kaynağın içerik hash'ine bağlı değiştirilemez geçmiş görünümü.

### `planning_events`

Kullanıcıya sunulan tekil ürün kaydı. Başlıca alanlar:

- Kaynak türü ve aşama
- Başlık, özet ve olay tarihi
- İlçe, mahalle, ada/parseller
- Plan ölçekleri
- Askı tarihleri
- Eski/yeni imar metrikleri
- Kategori ve etki puanı
- Yayın durumu
- Kaynak URL'leri ve belge hash'i
- Geometri
- İlişkili olay kimlikleri ve ilişki güveni
- Kaynağın değiştiği zaman

### `evidence`

Belge URL'si, sayfa/paragraf, kısa alıntı, kanıt görseli ve kanıtlanan alanlar.

### `change_versions`

Olayın önceki içerik sürümleri. Repair işlemleri de yeni versiyon oluşturarak
iz bırakır.

### `pipeline_runs`

Çalışma başlangıç/bitiş zamanı, kaynak sayıları, değişen/değişmeyen snapshot,
başarılı/başarısız kayıt ve hata listesi.

### `pipeline_state`

Ardışık boş scrape sayısı ve son çalışma kimliği.

### `subscribers`

- Normalize e-posta
- E-posta hash'i
- En fazla üç ilçe tercihi
- İzin sürümü ve zamanı
- IP hash'i
- Resend contact kimliği
- `active` / `unsubscribed` durumu

Tarayıcı Firestore'a doğrudan erişemez. Bütün işlemler güvenilir Cloud Run
servis hesabı ve Next.js sunucu katmanı üzerinden yapılır.

## 10. Haftalık bülten sistemi

```mermaid
sequenceDiagram
    participant S as Cloud Scheduler
    participant J as Newsletter Job
    participant F as Firestore
    participant R as Resend
    S->>J: Pazartesi 08:30
    J->>F: Yayımlanmış olayları oku
    J->>J: Son 7 gün seçimi ve tekilleştirme
    J->>F: Aktif aboneleri oku
    J->>R: Kaynak bağlantılı HTML özet
    R-->>J: Gönderim sonucu
```

Bülten seçimi iki grubun birleşimidir:

1. Resmî olay tarihi son yedi günde olanlar
2. Kaynak içeriği son yedi günde ilk kez görülen veya değişenler

Aynı olay iki gruba da girerse yalnız bir kez gönderilir. Eski backfill
`created_at/updated_at` zamanları kaynak aktivitesi sayılmaz.

Bülten içeriği:

- Toplam olay sayısı
- İlçelere göre dağılım
- Yüksek etkili kayıtlar
- Bitişi yaklaşan askılar
- Kaynak ve detay bağlantıları
- Sorumluluk uyarısı
- İmzalı unsubscribe bağlantısı

`newsletter --dry-run`, e-posta göndermeden seçilecek olayları ve sayıları
gösterir.

Gerçek abonelere toplu gönderim `NEWSLETTER_PUBLIC_SENDS=false` ile kontrollü
kapalıdır. Bu halde test e-postası yalnız yapılandırılmış test alıcısına gider.

## 11. Analitik ve davranış doğrulaması

PostHog entegrasyonu aşağıdaki prensiplerle kurulmuştur:

- Varsayılan olarak kapalıdır.
- Kullanıcı analitik izni vermeden event gönderilmez.
- Session recording kapalıdır.
- Form içeriği ve e-posta adresi analitiğe gönderilmez.
- Ürün token'ı tanımlı değilse sistem sessizce analitiksiz çalışır.

Ölçülmesi hedeflenen davranışlar:

- Değişiklik akışını ziyaret
- Filtre kullanımı
- Olay detayını açma
- Resmî kaynak belgesine tıklama
- Bülten formuna başlama
- Bülten kaydını tamamlama veya hata
- Tekrar ziyaret

Bu davranışlar Mom Test'in konuşmasız/ürün içi kısmını oluşturur. Gerçek ödeme
isteğinin doğrulanması için ileride fiyat veya kurumsal pilot talebi gerekir.

## 12. Bulut mimarisi

```mermaid
flowchart TB
    DNS["imarsinyal.com DNS"] --> FH["Firebase Hosting<br/>CDN + TLS"]
    FH --> CR["Cloud Run Service<br/>Next.js SSR"]
    CR --> FS[("Firestore europe-west1")]
    CR --> PH["PostHog<br/>yalnız izinle"]
    NS["Scheduler<br/>her gün 03:15"] --> NJ["Cloud Run Job<br/>nightly pipeline"]
    NJ --> FS
    NJ --> GCS["Cloud Storage<br/>küçük kanıt görselleri"]
    NJ --> GM["Gemini belge analizi"]
    BS["Scheduler<br/>Pzt 08:30"] --> BJ["Cloud Run Job<br/>newsletter"]
    BJ --> FS
    BJ --> RE["Resend"]
    SM["Secret Manager"] -.-> CR
    SM -.-> NJ
    SM -.-> BJ
    MON["Cloud Monitoring"] -.-> NJ
```

### Bileşenler

- Web: Next.js 15.5.21, React 19, TypeScript
- SSR hosting: Cloud Run `europe-west1`
- Edge/CDN ve alan adı: Firebase Hosting
- Veri: Firestore `europe-west1`
- Pipeline: Python 3.13 container, Cloud Run Job
- Zamanlama: Cloud Scheduler
- Küçük kanıt görselleri: Cloud Storage
- AI: Google GenAI SDK / Gemini
- E-posta: Resend
- Analitik: PostHog
- Secret yönetimi: Google Secret Manager
- CI/deployment: Google Cloud Build

### Cloud Run başlangıç ayarları

Nightly job:

- Tek task
- 2 vCPU
- 2 GiB bellek
- 60 dakika timeout
- Bir retry

Newsletter job:

- Tek task
- 1 vCPU
- 512 MiB bellek
- 15 dakika timeout
- Bir retry

Web servisi düşük trafik MVP'si olarak `min-instances=0`, sınırlı maksimum
instance yaklaşımıyla tasarlanmıştır.

## 13. Güvenlik ve gizlilik

- `.env`, API anahtarları, SQLite, PDF ve yerel görseller Git'e alınmaz.
- Secret değerleri Secret Manager'dan Cloud Run'a bağlanır.
- Firestore browser rules bütün doğrudan istemci okuma/yazmalarını reddeder.
- API girdileri Zod ile doğrulanır.
- Abonelik endpoint'inde rate limit ve honeypot vardır.
- E-posta belge kimliği SHA-256 hash ile kararlı hale getirilir.
- Abonelikten çıkış token'ı HMAC imzalıdır ve karşılaştırma timing-safe yapılır.
- Büyük kaynak PDF'ler kalıcı olarak kopyalanmaz; URL, hash ve küçük kanıt
  önizlemesi saklanır.
- AI çıktısı resmî imar belgesi olarak sunulmaz.
- Kaynak kanıtı olmayan eski/yeni değer kamuya gösterilmez.
- Yatırım tavsiyesi veya kesin parsel etkisi iddiası yapılmaz.

## 14. Hata toleransı ve izleme

### Kaynak izolasyonu

Bir ArcGIS katmanı veya ilçe sitesi hata verdiğinde diğer adaptörler çalışmaya
devam eder. Kısmi hata `pipeline_runs.errors` alanına yazılır.

### Boş scrape koruması

Üç ardışık boş aktif askı sonucu hata logu üretir ve monitoring alarmına temel
olur.

### Yanlış kaldırma koruması

Herhangi bir askı kaynağı başarısızsa, o gece görünmeyen kayıtlar topluca pasif
yapılmaz.

### Cloud Monitoring

- Başarısız Cloud Run Job alarmı
- Ardışık boş scrape alarmı
- E-posta bildirim kanalı

### Sağlık rotaları

Cloud Run ve Firebase edge ayrı ayrı kontrol edilebilir. Bu, CDN çalışırken SSR
servisinin bozuk olması veya tersinin ayırt edilmesini sağlar.

## 15. Kalite güvencesi ve testler

### Pipeline regresyonları

Son doğrulanan pipeline paketi 28 test içerir. Kilitlenen davranışlar:

- 11 eski extraction fixture'ının korunması
- Yuva `121–250 kişi/ha` değerinin emsal olmaması
- Korkutreis `TAKS 0.60` değerinin emsal olmaması
- Beytepe UIP/NIP kayıtlarının ayrı kalıp ilişkilenmesi
- Açık ada/parsel listelerinin doğru genişletilmesi
- Plan ölçeği ve karar numarasının parsel sanılmaması
- Aynı snapshot'ın mükerrer yazım üretmemesi
- Tek kaynak arızasının diğer kaynakları durdurmaması
- Polatlı, Keçiören, Çankaya ve Mamak adaptör normalizasyonu
- Haftalık seçimin resmî tarih ve kaynak aktivitesini tekilleştirmesi
- Eski backfill zamanlarının yeni olay sayılmaması
- Türkçe büyük harfli ilçe ve mahallelerin doğru normalize edilmesi

### Web testleri

Son doğrulanan web paketi 9 test içerir:

- Fixture ve veri formatı
- Türkçe tarih seçici
- Event filtreleme
- Abonelik yardımcıları

Ek doğrulamalar:

- TypeScript `tsc --noEmit`
- Next.js production build
- Shell altyapı betiklerinin sözdizimi
- Canlı API ve health kontrolleri
- Production job dry-run

## 16. Önemli incident ve düzeltmeler

### 16.1 Firestore-safe ArcGIS geometri

ArcGIS geometri nesnesindeki Firestore açısından güvenli olmayan yapılar
normalize edildi. Bbox, centroid ve kaynak geometri bilgisi kaybedilmeden
saklandı.

### 16.2 Firebase edge sağlık kontrolü

Google Frontend'in rezerve ettiği sağlık yolu nedeniyle edge ve SSR sağlık
rotaları ayrıldı.

### 16.3 Bülten formu başarı sonrası istemci hatası

Firestore kaydı oluşmasına rağmen form reset akışının istemcide hata gösterdiği
durum düzeltildi; başarılı API yanıtı doğru kullanıcı durumuna bağlandı.

### 16.4 Resend hesap/segment geçişi

Eski Resend contact kimliklerinin yeni hesapta geçersiz olabilmesi ele alındı.
Contact ID başarısızsa e-posta üzerinden yeniden çözümleme ve segmente ekleme
yapılır.

### 16.5 Mamak eski dosya sunucusu

Legacy ek sunucusu erişilemediğinde tüm job'ın beklemesi engellendi. Resmî HTML
ilan metni öncelikli kaynak haline getirildi.

### 16.6 Bültene eski backfill taşması

İlk production dry-run, `created_at/updated_at` alanları kaynak aktivitesi
sayılırsa 60 eski olayın seçileceğini gösterdi. E-posta gönderilmeden kural
düzeltildi. Yalnız açık `source_updated_at` alanı kaynak değişikliği sayılır.
Sonraki dry-run 6 resmî tarihli olay ve 0 eski-backfill aktivitesi verdi.

### 16.7 Türkçe ilçe normalizasyonu

ABB başlıklarındaki `İ/I/ı/i` farkı nedeniyle bazı olaylar `Ankara` ilçesinde
kalıyordu. Dry-run 261 olayı kontrol edip yalnız dokuz güvenli öneri üretti:

- Keçiören: 2
- Gölbaşı: 2
- Nallıhan: 1
- Yenimahalle: 1
- Polatlı: 1
- Sincan: 1
- Beypazarı: 1

Dokuz kayıt versiyon geçmişi bırakılarak düzeltildi ve canlı API üzerinden
doğrulandı.

### 16.8 ABB CDP servis kesintisi

CDP endpoint'i dönemsel olarak resmî “servis bulunamadı/durdurulmuş olabilir”
hatası vermektedir. Adapter kodu hazırdır; hata diğer kaynaklardan izole edilir.

## 17. Geliştirme geçmişi

### Eski ImarASKI prototipi

İlk Python prototipi ABB aktif askılarını çekiyor, PDF sayfalarını görsele
çeviriyor, Vision ile plan notu çıkarıyor ve sonuçları JSON/SQLite'a yazıyordu.
Bu kod `legacy/` altında referans olarak korunmuştur.

### 25 Temmuz 2026 — MVP ve bulut temeli

| Commit | Değişiklik |
|---|---|
| `7783005` | Next.js web, Python pipeline ve altyapıyla ilk İmarSinyal MVP |
| `b1ca9cb` | Aşamalı cloud deployment güvenliği |
| `fbd7db9` | Yerel veri ve hassas çıktıların cloud build dışına alınması |
| `6da8556` | Cloud Build kaynak bağlamının küçültülmesi |
| `b6dc72c` | Cloud source filtreleri ve alert yetkilendirme düzeltmesi |
| `e2e1a5e` | ArcGIS geometrisinin Firestore-safe saklanması |
| `21ef6ac` | Firebase edge health dosyası |
| `8440f2c` | Deploy edilebilir health endpoint'leri |
| `34a8d36` | Firestore canlı verisinin SSR akışta sunulması |
| `f07ba84` | Tarih filtreleri |
| `e727e78` | Tarih filtrelerinin responsive hale getirilmesi |
| `7f0f5af` | Slim Cloud SDK build adımları |
| `a8263f2` | Bülten UX düzeltmesi ve izinli analitik temeli |

### 26 Temmuz 2026 — Analitik, belediyeler ve e-posta

| Commit | Değişiklik |
|---|---|
| `e046fbc` | PostHog entegrasyonu |
| `2a3407d` | PostHog production ortam değişkenleri |
| `f781330` | PostHog PR #1 birleşimi |
| `0002b43` | Polatlı/Keçiören kaynakları ve lansman veri kalite korumaları |
| `dc6017c` | Bülten kişilerinin Resend segment modeline taşınması |
| `07993a4` | Çankaya ve Mamak kaynakları |
| `bcd2988` | Mamak HTML ilan metninin legacy eklerden öncelikli olması |
| `679a19b` | Canlı ilçe kaynağı rollout dokümantasyonu |
| `9960686` | Harita yol haritası ve kurumsal bülten göndericisi |

Bu dönemde `imarsinyal.com` Firebase Hosting'e bağlandı, TLS üretildi ve Resend
için `bulten@imarsinyal.com` gönderici alanı hazırlandı.

### 27 Temmuz 2026 — Bülten doğruluğu ve ilçe verisi

| Commit | Değişiklik |
|---|---|
| `b0a737f` | Kaynak aktivitesinin haftalık bülten seçiminde izlenmesi |
| `472180d` | Eski backfill zamanlarının bültene taşmasının engellenmesi |
| `c3a3f6b` | Türkçe ilçe adlarının normalizasyonu ve repair komutu |

27 Temmuz gece job'ında altı yeni olay görülmüş; bülten test adresine bu altı
olayı göndermiştir. Aynı gün production dry-run ve ilçe repair süreciyle veri
kalitesi doğrulanmıştır.

### 3 Ağustos 2026 — Haftalık job doğrulaması

Pazartesi 08:30 bülten scheduler execution'ı başarıyla tamamlanmıştır. Gerçek
toplu gönderim kontrollü kapalı kalmıştır.

### 9 Ağustos 2026 — Güncel operasyon kontrolü

Web health başarılı, gece taraması başarılı, 140 kaynak kaydı değişiklik
olmadan idempotent işlenmiştir. CDP resmî servis hatası tek kalan aktif kaynak
uyarısıdır.

## 18. İlk 12 haftalık planın bugünkü durumu

| Aşama | Durum |
|---|---|
| Hafta 1 — temel proje ve landing | Tamamlandı |
| Hafta 2 — ABB meclis scraper/backfill | Tamamlandı |
| Hafta 3 — halka açık olay sayfaları | Tamamlandı |
| Hafta 4 — sınıflandırma ve etki puanı | Tamamlandı |
| Hafta 5 — harita | Bilinçli ertelendi |
| Hafta 6 — hesap ve takip listesi | Sıradaki geliştirme dilimi |
| Hafta 7 — e-posta | Teknik olarak tamamlandı, kontrollü kapalı |
| Hafta 8 — ödeme | Başlamadı |
| Hafta 9 — bülten lansmanı | Altyapı hazır, public send bekliyor |
| Hafta 10 — doğrudan erişim | Başlamadı |
| Hafta 11 — ücretli dönüşüm | Başlamadı |
| Hafta 12 — go/no-go | Başlamadı |

Takvim doğrusal ilerlememiştir: e-posta ve bülten altyapısı harita ve hesap
özelliklerinden önce tamamlanmıştır. Doğru ürün aşaması:

> Hafta 4 tamamlandı + e-posta/bülten altyapısı hazır + hesap/ada-parsel takibi
> sıradaki ana ürün dilimi.

## 19. Sıradaki geliştirme sırası

### 19.1 Kullanıcı hesabı

- Firebase Authentication
- Şifresiz e-posta bağlantısı
- E-posta doğrulaması
- Oturum aç/kapat
- Hesap silme ve veri dışa aktarma
- Sunucu tarafında Firebase ID token doğrulaması

### 19.2 İlk takip listesi

İlk sürüm hedefleri:

- İlçe
- Mahalle
- Ada/parsel
- Anahtar kelime
- Günlük veya haftalık bildirim tercihi

Planlanan koleksiyonlar:

```text
users
watchlists
watch_targets
event_matches
notification_preferences
alert_deliveries
```

### 19.3 Eşleştirme ve alarm

Gece pipeline'ından sonra yeni/değişen olaylar takip kurallarıyla eşleştirilir.
İlk güven sınıfları:

- `exact`
- `mentioned`
- `regional`
- İleride `nearby`

Olay + takip kuralı + kanal birleşimi idempotency anahtarı olur; aynı alarm iki
kez gönderilmez.

### 19.4 Harita

İlk sürüm için PostGIS zorunlu değildir:

1. `GET /api/events/map` GeoJSON üretir.
2. MapLibre GL JS resmî ABB plan poligonlarını çizer.
3. Geometrisi doğrulanmayan ilçe ilanı haritada gösterilmez veya yalnız güvenli
   centroid ile işaretlenir.
4. 7/30/90 gün, ilçe, mahalle ve etki filtreleri eklenir.
5. Harita nesnesinden mevcut detay sayfasına geçilir.

PostGIS ancak kullanıcı çizimleri, `ST_Intersects`, `ST_DWithin`, tampon ve
büyük hacimli parsel eşleştirmesi gerektiğinde eklenir.

### 19.5 Ücretli ürün

Hesap ve takip davranışı oluşmadan ödeme geliştirilmez. Gelecekte test edilecek
değerler:

- Aynı gün alarm
- Daha fazla takip kuralı
- Tam tarihçe
- CSV/PDF dışa aktarma
- Ekip hesabı
- API/veri lisanslama

## 20. Pazarlama ve doğrulama planı

Ücretli reklamdan önce gerekenler:

- En az 20 güçlü gerçek olay sayfası
- Güvenilir ilk bülten
- Organik abone davranışı
- Kaynak belgesine tıklama ve geri dönüş verisi
- En az birkaç açık Pro/kurumsal talep

İlk dağıtım kanalları:

1. Programatik SEO — ilçe, mahalle, ada/parsel ve olay sayfaları
2. Ücretsiz haftalık Ankara imar bülteni
3. Haftada iki kaynak belgeli LinkedIn paylaşımı
4. Ankara şehir planlama, değerleme, harita ve gayrimenkul geliştirme
   şirketlerine kişiselleştirilmiş ürün bağlantısı

İlk aşamada Instagram/Facebook geniş kitle reklamı, influencer, ajans, mobil
uygulama veya yüksek bütçeli arama reklamı planlanmamaktadır.

## 21. Bilinçli olarak kapsam dışında tutulanlar

- Tüm Türkiye'ye erken genişleme
- Endeksa benzeri otomatik değerleme
- Genel ada/parsel mevcut imar sorgusu
- Tapu maliki bulma
- Arsa sahibi–müteahhit pazaryeri
- Kat karşılığı hesaplama
- Mobil uygulama
- WhatsApp/SMS alarmı
- Serbest AI sohbet ekranı
- Mimari proje üretimi
- Resmî imar belgesi düzenleme iddiası
- “Kesin yatırım fırsatı” veya getiri vaadi

## 22. Bilinen sınırlamalar

- Belediye siteleri ve endpoint'leri önceden haber vermeden değişebilir.
- CDP resmî servisi şu anda erişilebilir değildir.
- İlçe belediyesi ilanlarının tamamında geometri bulunmaz.
- Ada/parsel metinde geçse dahi plan sınırında kesin etkilenme ayrıca
  doğrulanmalıdır.
- Kaynak PDF'nin tarama kalitesi AI doğruluğunu etkileyebilir.
- AI yalnız kanıtla birlikte yardımcı analizdir.
- Firestore başlangıç hacmi için uygundur; büyük mekânsal sorgular için ileride
  PostGIS gerekebilir.
- Resend public send kapalıyken gerçek aboneler otomatik toplu bülten almaz.
- Hesap ve kişisel takip henüz bulunmadığı için mevcut ilçe tercihleri yalnız
  bülten segmentasyonu için saklanır.

## 23. Yerel geliştirme ve operasyon komutları

Kurulum:

```bash
pnpm install
python3 -m venv .venv
source .venv/bin/activate
pip install -r services/pipeline/requirements.txt
```

Web:

```bash
pnpm dev
pnpm --filter @imarsinyal/web lint
pnpm --filter @imarsinyal/web test
pnpm --filter @imarsinyal/web build
```

Pipeline:

```bash
PYTHONPATH=services/pipeline python -m imarsinyal.cli nightly
PYTHONPATH=services/pipeline python -m imarsinyal.cli backfill --from-date 2026-01-01
```

Güvenli dry-run araçları:

```bash
PYTHONPATH=services/pipeline python -m imarsinyal.cli newsletter --dry-run
PYTHONPATH=services/pipeline python -m imarsinyal.cli repair-parcels
PYTHONPATH=services/pipeline python -m imarsinyal.cli repair-metrics
PYTHONPATH=services/pipeline python -m imarsinyal.cli repair-districts
```

Bir repair komutu yalnız `--apply` ile veri yazar.

Pipeline testleri:

```bash
PYTHONPATH=services/pipeline python -m unittest discover \
  -s services/pipeline/tests -v
```

## 24. Ortam değişkenleri ve secret adları

Bu listede yalnız değişken adları vardır; hiçbir gizli değer repository'ye veya
bu belgeye yazılmamalıdır.

Web:

- `GOOGLE_CLOUD_PROJECT`
- `FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_SITE_URL`
- `RESEND_API_KEY`
- `RESEND_SEGMENT_ID`
- `RESEND_FROM_EMAIL`
- `RESEND_TEST_RECIPIENT`
- `NEWSLETTER_PUBLIC_SENDS`
- `UNSUBSCRIBE_SECRET`
- `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`
- `NEXT_PUBLIC_POSTHOG_HOST`

Pipeline:

- `GOOGLE_CLOUD_PROJECT`
- `DATA_BACKEND`
- `GEMINI_API_KEY`
- `EVIDENCE_BUCKET`
- `MUNICIPAL_FROM_DATE`
- `RESEND_API_KEY`
- `NEWSLETTER_TEST_RECIPIENT`
- `NEWSLETTER_FROM`
- `NEWSLETTER_PUBLIC_SENDS`
- `SITE_URL`
- `UNSUBSCRIBE_SECRET`

## 25. Başarı ölçütleri

İlk doğrulama döneminde izlenecek temel metrikler:

| Metrik | İlk hedef |
|---|---:|
| İlgili web ziyaretçisi | 500+ |
| Doğrulanmış bülten kaydı | 50–75+ |
| Kaynak belge tıklaması | Düzenli artış |
| Haftalık geri dönen kullanıcı | 10–15+ |
| Takip listesi oluşturan | 10–30+ |
| Pro/kurumsal talep | En az 3 |
| Alternatif güçlü başarı | 1 ekip/pilot müşteri |

Bu eşikler sağlanmadan tüm Türkiye, mobil uygulama veya geniş ücretli reklam
yatırımı yapılmamalıdır.

## 26. Nihai ürün vizyonu

İmarSinyal'in uzun vadeli biçimi:

> Türkiye'deki planlama kararlarını ve imar değişikliklerini kaynak belgeleri,
> parsel ilişkileri, değişiklik geçmişi ve güven düzeyiyle normalize eden;
> profesyonellere kişisel alarm, analiz paneli ve veri API'si sunan gayrimenkul
> veri altyapısı.

Bugünkü dar odak Ankara'dır. Sıradaki değer kanıtı, yeni bir belediye eklemekten
çok kullanıcının kendi ada/parselini takip edip gerçekten anlamlı bir alarm
alabilmesidir.

