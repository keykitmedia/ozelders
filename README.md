# Ders Programı

**Özel ders veren öğretmenler için haftalık ders planlama ve ödeme takip uygulaması.**

Tamamen kendi bilgisayarınızda çalışır. Üyelik yok, abonelik yok, internet gerekmez —
bütün bilgileriniz yanınızdaki tek bir dosyada durur.

![Haftalık takvim](gorseller/takvim.png)

<p align="center">
  <em>Python 3 · SQLite · bağımlılık yok · Windows &amp; macOS</em>
</p>

---

## Ne işe yarar?

Özel ders veren bir öğretmenin haftası genelde şu üç soruya sıkışır:

1. **Bu hafta kim, ne zaman geliyor?**
2. **Kime ne kadar ders verdim?**
3. **Kim ödedi, kim ödemedi?**

Bu uygulama üçünü tek ekranda toplar. Defter, WhatsApp mesajları ve
telefonun not uygulaması arasında dağılan bilgiyi tek yere alır.

Kime uygun:

- özel ders veren öğretmenler (matematik, fizik, İngilizce — fark etmez),
- birebir çalışan eğitim koçları,
- küçük ölçekli etüt merkezleri.

---

## Özellikler

### Haftalık takvim

Günler sütun, saatler satır. Boş bir saate tıklayın, ders eklenir; dolu bir derse
tıklayın, düzenlenir. Her öğrencinin kendi rengi vardır, programı bir bakışta okursunuz.

- **Sürükle bırak:** ders kutusunu tutup başka bir güne ya da saate bırakın
- Çalışma saatlerinizin dışı taralı görünür, yanlışlıkla oraya ders koyamazsınız
- Bugünün sütununda ilerleyen kırmızı "şu an" çizgisi
- Dersler **Planlı / Yapıldı / İptal** olarak işaretlenir
- Ders süresi 30–120 dakika arası; uzun dersler takvimde hakkı kadar yer kaplar
- **Diğer ▾** menüsünden çalışma saatleri, haftayı kopyalama ve programı sıfırlama

### Ders atama

![Ders ekleme](gorseller/ders.png)

Bir saate tıkladığınızda kayıtlı öğrencileriniz seçenek olarak çıkar. Öğrenci sayınız
fazlaysa arama kutusu otomatik görünür.

### Öğrenci defteri

Ad soyad, sınıf, ders ücreti, telefon ve serbest not. Liste alfabetik harf
başlıklarına ayrılır ve kendi içinde kayar — **yüzlerce öğrenci ekleseniz de düzen bozulmaz.**

- Ada, sınıfa veya telefona göre anlık arama (Türkçe karakterlere duyarlı: `ış` yazınca *Işık* da *Işıl* da gelir)
- Ders almayı bırakan öğrenciler **arşive** taşınır; kaydı ve geçmiş dersleri silinmez, sadece listeden gizlenir
- Her ismin yanında o hafta kaç dersi olduğu görünür

### Ödeme takibi

![Ödemeler](gorseller/odemeler.png)

Sağ üstteki **Ödemeler** düğmesi, o hafta ders yapan herkesi hesap defteri düzeninde listeler:

> ders sayısı × öğrencinin ders ücreti = ödemesi gereken tutar

- Haftanın **toplamı**, **tahsil edileni** ve **kalanı** üstte, tahsilat çubuğuyla birlikte
- Ödeme alınca **✓** kutusuna tıklarsınız, satırın üstü çizilir
- Ödemeyenin yanındaki düğme, **kayıtlı numarayı WhatsApp'ta açar** — hazır mesaj yazmaz, göndermez, yalnızca sohbeti açar
- **İptal** edilen dersler tutara katılmaz
- Ödeme kayıtları haftaya özeldir, haftalar birbirine karışmaz
- Ücret alanı serbesttir: `750 ₺`, `1.500 TL`, `800`, `1.250,50` — hepsi doğru okunur

Ödenmemiş ödeme varsa düğmenin üzerinde kırmızı bir nokta belirir.

### Çalışma saatleri

Her gün için ayrı başlangıç/bitiş saati, ve günü tamamen kapatma anahtarı.
Ders dilimi 30 / 45 / 60 / 90 dakika seçilebilir; takvim buna göre yeniden bölünür.

### Öğrenciye çalışma programı

![Çalışma planı çıktısı](gorseller/plan.png)

Sağ üstteki **Çalışma Planı** düğmesi, öğrencinize verebileceğiniz haftalık çalışma
programını hazırladığınız ayrı bir ekran açar. Öğrenciyi seçer, boş saatlere ders adını
(Matematik, TYT Deneme, Soru çözümü…) ve isterseniz altına konuyu yazarsınız.

Her öğrencinin kendi kalıcı programı olur — haftaya bağlı değildir, bir kez hazırlanır,
gerektiğinde güncellenip yeniden yazdırılır.

#### YKS müfredatı yerleşik

![Ders ve konu seçimi](gorseller/secim.png)

Ders kutusuna yazmaya başlayınca seçenekler altta belirir; konu kutusu ise **seçtiğiniz
derse göre süzülür** — Matematik seçtiyseniz yalnızca matematik konuları çıkar.
**TYT / AYT** düğmesiyle listeyi tek bir sınavın müfredatına indirebilirsiniz.

Sekiz ders ve **277 konu** hazır gelir (Türkçe, Matematik + Geometri, Fizik, Kimya,
Biyoloji, Tarih, Coğrafya, Din Kültürü). Listeden seçmek zorunlu değildir; her iki
kutuya da serbestçe yazabilirsiniz. Listeyi değiştirmek için `web/konular.js`
dosyasını düzenlemeniz yeterli.

### Tek sayfalık, markalı çıktı

![Yazdırma çıktısı](gorseller/cikti.png)

Her iki ekranın da kendi **Yazdır** düğmesi vardır ve çıktı **her zaman tek sayfaya
sığar** — program ne kadar dolu olursa olsun ikinci sayfaya taşmaz; satır yüksekliği ve
yazı boyutu kağıda göre kendiliğinden ayarlanır.

Kağıtta sol üstte logonuz, sağ üstte belge başlığı, en altta yan yana
YouTube / Instagram / TikTok hesaplarınız yer alır.
Logoyu değiştirmek için `web/logo.png` dosyasını kendi logonuzla değiştirmeniz yeterli.

### Ayrıca

- **Haftayı kopyala** — programınız her hafta benzerse tek tıkla gelecek haftaya taşır
- **Programı sıfırla** — bu haftayı ya da tüm haftaları toplu siler; öğrenciler ve çalışma planları korunur
- **Klavye kısayolları** — `←` `→` hafta, `T` bugün, `Ö` ödemeler, `N` yeni öğrenci, `/` arama, `Esc` kapat

---

## Kurulum

Tek gereken **Python 3**'tür. Başka hiçbir şey kurmanız gerekmez —
ne `pip install`, ne Node.js, ne veritabanı sunucusu.

### macOS

Python macOS'ta hazır gelir.

```bash
git clone https://github.com/keykitmedia/ozelders.git
cd ozelders
python3 server.py
```

Ya da klasördeki **`baslat.command`** dosyasına çift tıklayın.

> İlk açılışta macOS uyarı verirse: dosyaya **sağ tıklayın → Aç → Aç**.

### Windows

Klasördeki **`baslat.bat`** dosyasına çift tıklayın.

Python kurulu değilse dosya bunu söyler. O durumda
[python.org/downloads](https://www.python.org/downloads/) adresinden Python 3'ü kurun ve
kurulum ekranındaki **"Add Python to PATH"** kutusunu **mutlaka işaretleyin**.

### Her iki sistemde

Uygulama açılınca tarayıcınızda `http://localhost:8756` kendiliğinden görüntülenir.
Kapatmak için siyah pencerede **Ctrl + C**.

---

## Verileriniz

Her şey klasördeki **`ders.db`** dosyasında (SQLite) durur: öğrenciler, dersler,
çalışma saatleri, ödeme kayıtları ve ayarlar.

- **Yedek almak için** bu tek dosyayı kopyalayın. Geri yüklemek için geri koyun.
- Dosya Windows ile Mac arasında taşınabilir.
- Hiçbir veri dışarı gönderilmez. Uygulama yalnızca `127.0.0.1` üzerinden dinler,
  yani ağdaki başka bir bilgisayardan erişilemez.

> `ders.db` bu depoya **dahil edilmez** (`.gitignore` ile dışlanmıştır) —
> kişisel öğrenci bilgileri içerir.
>
> Klasörü OneDrive / iCloud gibi sürekli eşitlenen bir konuma koymayın;
> eşitleme sırasında veritabanı kilitlenebilir.

---

## Teknik

Bağımlılık yok, derleme adımı yok, yapılandırma dosyası yok.

| Katman | Ne kullanıldı |
|---|---|
| Sunucu | Python 3 standart kütüphanesi (`http.server`, `sqlite3`, `json`) |
| Veritabanı | SQLite (WAL kipi) |
| Arayüz | Sade HTML + CSS + JavaScript — çatı (framework) yok |
| Yazı tipleri | Fraunces + IBM Plex Sans/Mono (internet yoksa sistem alternatifine düşer) |

```
ozelders/
├── baslat.command      # macOS başlatıcı
├── baslat.bat          # Windows başlatıcı
├── server.py           # sunucu + JSON API + veritabanı şeması
├── KULLANIM.md         # ayrıntılı kullanım kılavuzu
├── ders.db             # verileriniz (depoya dahil değil)
└── web/
    ├── index.html
    ├── style.css
    ├── app.js
    ├── konular.js      # YKS ders ve konu listesi (düzenlenebilir)
    └── logo.png        # antet logosu (kendi logonuzla değiştirilebilir)
```

Uygulama, tarayıcıya statik dosyaları sunan ve `/api/*` altında JSON konuşan
tek dosyalık bir HTTP sunucusudur. Arayüz haftalık durumu tek bir
`GET /api/durum?hafta=…` çağrısıyla alır.

---

## Ayrıntılı kullanım

Adım adım anlatım, ekran ekran: **[KULLANIM.md](KULLANIM.md)**

---

## English

**Ders Programı** ("Lesson Schedule") is a weekly scheduling and payment-tracking app
for private tutors, in Turkish. It runs entirely on your own machine — no account,
no subscription, no internet required.

Plan lessons on a weekly grid, keep a searchable student roster, and let it calculate
what each student owes (lessons × rate) with per-week paid/unpaid tracking and a
one-click WhatsApp link for chasing payments.

Zero dependencies: Python 3 standard library, SQLite, and plain HTML/CSS/JS.
Run `python3 server.py` and open `http://localhost:8756`.

---

## Lisans

© keykitmedia. Tüm hakları saklıdır.
