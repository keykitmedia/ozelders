# Ders Programı

Özel matematik dersi veren bir öğretmen için haftalık ders planlama uygulaması.
Tamamen kendi bilgisayarınızda çalışır; hiçbir veri internete gitmez.

**Windows ve Mac'te aynı şekilde çalışır.** Tek gereken Python 3'tür.

---

## Nasıl açılır

### Mac

`baslat.command` dosyasına **çift tıklayın**. Python macOS'ta hazır gelir.

> İlk açılışta macOS uyarı verirse: dosyaya **sağ tıklayın → Aç → Aç**.
> Bu onayı yalnızca bir kez vermeniz gerekir.

### Windows

`baslat.bat` dosyasına **çift tıklayın**.

Python kurulu değilse dosya size bunu söyleyecektir. O durumda:

1. <https://www.python.org/downloads/> adresinden Python 3'ü indirin,
2. kurulum ekranındaki **"Add Python to PATH"** kutusunu **mutlaka işaretleyin**,
3. bilgisayarı yeniden başlatıp `baslat.bat` dosyasına tekrar çift tıklayın.

> Windows Defender "bilinmeyen yayımcı" uyarısı verirse
> **Ek bilgi → Yine de çalıştır** deyin.

### Her iki sistemde

Uygulama açılınca tarayıcınızda `http://localhost:8756` adresi kendiliğinden görüntülenir.
Kapatmak için siyah pencerede **Ctrl + C** tuşlayın ya da pencereyi kapatın.
Uygulama açık kaldığı sürece tarayıcı sekmesini kapatıp yeniden açabilirsiniz.

---

## Kullanım

### 1. Öğrencileri yazın
Sağ paneldeki **+** düğmesine basın (kısayol: `N`).
Ad soyad, sınıf, ders ücreti, telefon ve not girebilirsiniz.
Her öğrenciye otomatik olarak kendine ait bir renk atanır — takvimde bu renkten tanınır.

Liste alfabetik olarak harf başlıklarına ayrılır ve kendi içinde kaydırılır;
yüzlerce öğrenci ekleseniz de düzeni bozulmaz.

- **Arama:** üstteki kutuya yazın (kısayol: `/`). Ada, sınıfa veya telefona göre süzer.
- **Düzenleme:** listedeki bir isme tıklayın.
- **Arşiv:** artık ders almayan öğrencileri kaydını silmeden gizleyin.
  Öğrenci penceresindeki **Arşive taşı** anahtarını açın. Arşivdekilere
  panelin altındaki **Arşiv** düğmesinden ulaşırsınız. Geçmiş dersleri korunur.

### 2. Çalışma saatlerinizi ayarlayın
Üstteki **Diğer ▾** menüsünden **Çalışma saatleri**'ni açın. Açılan pencerede her gün için ayrı ayrı:

- anahtara basarak günü **açıp kapatabilir** (kapalı günler takvimde taralı görünür),
- başlangıç ve bitiş saatini seçebilirsiniz.

**Ders dilimi** takvimin kaç dakikalık aralıklara bölüneceğini belirler
(30 / 45 / 60 / 90 dk). Değişiklikler anında kaydedilir.

### 3. Derse öğrenci atayın
Takvimde **boş bir saate tıklayın**. Açılan pencerede:

- kayıtlı öğrencilerinizden birini seçin (öğrenci sayınız fazlaysa arama kutusu çıkar),
- başlangıç saatini ve süreyi belirleyin,
- konuyu yazın (Türev, Limit, Deneme çözümü…),
- durumu işaretleyin: **Planlı**, **Yapıldı** veya **İptal**.

Var olan bir derse tıklayarak düzenleyebilir ya da silebilirsiniz.

**Dersi taşımak:** ders kutusunu **tutup sürükleyin**, boş bir saatin üzerine bırakın.
Başka bir güne ya da saate taşınır — pencereyi açıp saat değiştirmeye gerek yok.
Hedef hücre bırakmadan önce kırmızı çerçeveyle işaretlenir. Aynı şey çalışma planı
ekranında da çalışır.

**Dersleri toplu silmek:** **Diğer ▾ → Programı sıfırla** — ayrıntısı aşağıda 7. adımda.

### 4. Ödemeleri takip edin
Sağ üstteki **Ödemeler** düğmesine basın (kısayol: `Ö`).
Düğmenin üzerindeki kırmızı nokta, o hafta tahsil edilmemiş ödeme olduğunu gösterir.

Açılan hesap defteri, **o hafta ders yapan her öğrenciyi** listeler ve şunu hesaplar:

> **ders sayısı × öğrencinin ders ücreti = ödemesi gereken tutar**

Ders ücreti, öğrenci kaydındaki **Ders ücreti** alanından okunur. `750 ₺`, `1.500 TL`,
`800`, `1.250,50` gibi yazımların hepsi anlaşılır. Ücreti girilmemiş öğrenciler
"Ücret yok" olarak işaretlenir ve altta uyarı çıkar.

Üstteki şeritte haftanın **toplamı**, **tahsil edileni** ve **kalanı** ile
tahsilat oranını gösteren çubuk yer alır.

- **Ödeme alındı:** öğrencinin satırındaki **✓** kutusuna tıklayın. Satırın üstü çizilir,
  tutar "tahsil edilen" toplamına eklenir. Yanlışlıkla işaretlerseniz tekrar tıklayıp geri alın.
- **Mesaj gönder:** satırın sonundaki konuşma balonu düğmesi, öğrencinin **kayıtlı
  numarasını WhatsApp'ta açar**. Hazır mesaj yazmaz, göndermez — yalnızca sohbeti açar,
  ne yazacağınıza siz karar verirsiniz. Numarası kayıtlı olmayan öğrencilerde bu düğme sönüktür.
  (`0532…`, `+90 532…`, `532…` yazımlarının hepsi çalışır.)

**İptal** durumundaki dersler tutara katılmaz. Ödeme işaretleri haftaya özeldir:
her haftanın kendi tahsilat kaydı vardır, hafta değiştirdiğinizde karışmaz.

> Bir öğrencinin ücretini sonradan değiştirirseniz tutar anında yeniden hesaplanır.
> Ödendi işaretini o hafta için kaldırıp tekrar koyabilirsiniz.

### 5. Haftalar arasında gezinin
Üstteki **‹ ›** okları ile hafta değiştirin, **Bu hafta** ile bugüne dönün.

### 6. Haftayı kopyalayın
Programınız her hafta benzerse **Diğer ▾ → Haftayı kopyala** görüntülenen haftanın
tüm derslerini gelecek haftaya taşır. (Gelecek haftanın mevcut programının üzerine yazar,
kopyalanan derslerin durumu "Planlı" olarak sıfırlanır.)

### 7. Programı sıfırlamak
**Diğer ▾ → Programı sıfırla** iki seçenek sunar:

- **Yalnızca bu haftayı sıfırla** — ekranda görünen haftanın dersleri silinir
- **Tüm haftaları sıfırla** — geçmiş ve gelecek dahil bütün dersler silinir

Her seçeneğin yanında kaç ders silineceği yazar; silinecek ders yoksa o seçenek sönük olur.
Onay istendikten sonra işlem yapılır ve **geri alınamaz**.

> Silinen yalnızca **derslerdir**. Öğrenci kayıtlarınız, çalışma saatleriniz ve
> öğrencilere hazırladığınız çalışma planları olduğu gibi kalır.
>
> Sıfırlama düğmesine bastığınızda "bu haftada ders yok" yazıyorsa, dersleriniz
> başka bir haftadadır — **Tüm haftaları sıfırla** seçeneğini kullanın ya da
> `←` `→` ile doğru haftaya gidin.

### 8. Öğrenciye çalışma programı hazırlayın
Sağ üstteki **Çalışma Planı** düğmesine basın. Bu, öğrencinize verebileceğiniz
haftalık çalışma programını hazırladığınız ayrı bir ekrandır.

- Üstteki listeden **hangi öğrenci** için hazırladığınızı seçin
- Boş bir saate tıklayın, açılan pencerede dersi ve konuyu girin
- Yazdığınız bir derse tıklayarak düzenleyebilir, sürükleyerek taşıyabilir veya silebilirsiniz
- **Takvime dön** ile ders programınıza geri dönersiniz

#### Ders ve konu seçimi

**Ders** kutusuna yazmaya başlayınca altta seçenekler çıkar — tıpkı öğrenci
aramasındaki gibi. Listede sekiz YKS dersi (Türkçe, Matematik, Fizik, Kimya,
Biyoloji, Tarih, Coğrafya, Din Kültürü), sık kullanılan çalışma türleri
(Soru çözümü, Deneme analizi, Ödev…) ve daha önce kendi yazdıklarınız bulunur.

**Konu** kutusu, seçtiğiniz derse göre süzülür: Matematik seçtiyseniz yalnızca
matematik konuları, Fizik seçtiyseniz yalnızca fizik konuları çıkar. Burada da
yazarak arayabilirsiniz — "türev" yazınca doğrudan o konuya inersiniz.

**Sınav** satırından **TYT** ya da **AYT** seçerseniz konu listesi yalnızca o
sınavın müfredatını gösterir. Seçmezseniz (Farketmez) ikisi de listelenir.
Bu seçim yalnızca listeyi süzmek içindir, kayda yazılmaz.

> **Listeden seçmek zorunlu değildir.** Her iki kutuya da istediğinizi
> yazabilirsiniz — müfredatta olmayan bir ders adı ("Gitar dersi") ya da
> serbest bir konu ("Kitap s. 120-135") yazmanız yeterli.
>
> Klavyeyle: `↓` `↑` ile seçenekler arasında gezinir, `Enter` ile seçersiniz.
>
> **Ders ve konu listesini değiştirmek:** `web/konular.js` dosyasını herhangi bir
> metin düzenleyiciyle açıp ders veya konu ekleyip çıkarabilirsiniz.

Her öğrencinin **kendi kalıcı programı** vardır; haftaya bağlı değildir.
Bir kez hazırlarsınız, öğrenci devam ettiği sürece durur, istediğinizde
güncelleyip yeniden yazdırırsınız.

Ekranın sağındaki **Yazdır** düğmesi bu programı basar.

### 9. Yazdırın
Her iki ekranın da kendi **Yazdır** düğmesi vardır ve çıktı **her zaman tek sayfaya
sığar** — programınız ne kadar dolu olursa olsun ikinci sayfaya taşmaz.

Kağıtta şunlar bulunur:

- Sol üstte **logonuz** ve "Muhammet Hoca · Matematik" yazısı
- Sağ üstte hangi belge olduğu ve hafta (ya da öğrenci adı)
- En altta yan yana **YouTube, Instagram ve TikTok** hesaplarınız

Yazdırma penceresinde hedef olarak **"PDF olarak kaydet"** seçerseniz dosya olarak
saklayabilir, WhatsApp'tan gönderebilirsiniz.

> **Logoyu değiştirmek:** `web` klasöründeki `logo.png` dosyasını kendi logonuzla
> değiştirmeniz yeterli. Kare olmak zorunda değil; yüksekliğe göre oranı korunarak
> ölçeklenir. Arka planı saydam (PNG) olursa daha temiz görünür.
>
> Antette logonun yanına ayrıca isim yazılmaz — çünkü logonuz zaten adınızı taşıyor.
> İsimsiz bir logo kullanırsanız adınızı `web/index.html` içinde `bs__baslik`
> bloğunun yanına ekleyebilirsiniz.
>
> Logoyu değiştirdikten sonra tarayıcıda **Ctrl/⌘ + Shift + R** ile sayfayı
> yenileyin; tarayıcı eski logoyu önbellekten göstermesin.
>
> **Hesap adlarını değiştirmek:** `web/index.html` dosyasında en altta
> `bs__hesap` yazan üç satırda hesap adları düz metin olarak durur.

### Klavye kısayolları

| Tuş | İşlev |
|-----|-------|
| `←` `→` | Önceki / sonraki hafta |
| `T` | Bu haftaya dön |
| `Ö` | Ödemeler |
| `Ctrl/⌘ + P` | Açık olan ekranı yazdır |
| `N` | Yeni öğrenci |
| `/` | Öğrenci aramaya geç |
| `Esc` | Açık pencereyi kapat |

---

## Veriler nerede tutuluyor?

Tüm bilgiler `ders-programi/ders.db` dosyasındaki **SQLite** veritabanında saklanır.
Öğrenciler, dersler, çalışma saatleri, ödeme kayıtları ve ayarlar bu tek dosyadadır.

**Yedek almak için** `ders.db` dosyasını kopyalayıp güvenli bir yere
(harici disk, USB, bulut) koymanız yeterlidir. Geri yüklemek için kopyayı
aynı klasöre geri koyun.

Aynı dosya Mac ile Windows arasında da taşınabilir — SQLite biçimi ortaktır.

> `ders.db-wal` ve `ders.db-shm` dosyalarını görürseniz silmeyin; bunlar
> veritabanının çalışma dosyalarıdır.
>
> Klasörü OneDrive / iCloud gibi sürekli eşitlenen bir konuma koymayın;
> eşitleme sırasında veritabanı kilitlenebilir. Masaüstü veya Belgeler uygundur.

---

## Klasör içeriği

```
ders-programi/
├── baslat.command      ← Mac: çift tıklayarak açılır
├── baslat.bat          ← Windows: çift tıklayarak açılır
├── server.py           ← uygulama sunucusu (Python)
├── ders.db             ← VERİLERİNİZ (yedekleyin)
├── KULLANIM.md         ← bu dosya
└── web/
    ├── index.html
    ├── style.css
    └── app.js
```

---

## Sık karşılaşılanlar

**"Port 8756 meşgul" yazıyor.**
Uygulama zaten açıktır. Tarayıcıdan `http://localhost:8756` adresine gidin.

**Tarayıcı kendiliğinden açılmadı.**
Tarayıcınızı açıp adres çubuğuna `localhost:8756` yazın.

**Yazı tipleri farklı görünüyor.**
Başlık yazı tipleri internetten yüklenir. İnternet yoksa uygulama sorunsuz çalışır,
yalnızca yazı tipleri sistem alternatifleriyle değişir.

**Ders yanlış saatte görünüyor.**
Dersi silmeden düzenleyebilirsiniz: derse tıklayın, **Başlangıç** saatini değiştirip
**Kaydet** deyin.
