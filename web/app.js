/* ═══════════════════════════════════════════════════════════════
   Ders Programı — arayüz mantığı
   ═══════════════════════════════════════════════════════════════ */

const GUN_ADI = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
const GUN_KISA = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const AY_KISA = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const AY_UZUN = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
                 "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

let D = null;                 // sunucudan gelen durum
let aktifHafta = "";          // YYYY-MM-DD (pazartesi)
let seciliDers = null;        // düzenlenen ders
let seciliOgrenci = null;     // düzenlenen öğrenci
let secimOgrenciId = 0;       // ders penceresindeki seçim
let secimDurum = "planli";
let secimArsiv = 0;           // öğrenci penceresindeki arşiv durumu
let yeniDers = null;          // {tarih, baslangic}
let ogrenciArama = "";        // sağ raydaki arama metni
let arsivGoster = false;      // ray arşiv görünümünde mi

const trKucuk = (s) => String(s).toLocaleLowerCase("tr-TR");
const adSirala = (a, b) => a.ad.localeCompare(b.ad, "tr");

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];

/* ── yardımcılar ─────────────────────────────────────────── */

const ss = (dk) =>
  String(Math.floor(dk / 60)).padStart(2, "0") + ":" + String(dk % 60).padStart(2, "0");

const gunEkle = (iso, n) => {
  const t = new Date(iso + "T12:00:00");
  t.setDate(t.getDate() + n);
  return t.toISOString().slice(0, 10);
};

const pazartesiBul = (d) => {
  const t = new Date(d);
  t.setHours(12, 0, 0, 0);
  t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  return t.toISOString().slice(0, 10);
};

const baslikHarf = (ad) =>
  ad.trim().split(/\s+/).slice(0, 2).map((p) => p[0] || "").join("").toLocaleUpperCase("tr-TR");

function haftaNo(iso) {
  const t = new Date(iso + "T12:00:00");
  const per = new Date(t);
  per.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7));
  const ilk = new Date(per.getFullYear(), 0, 4);
  return 1 + Math.round(((per - ilk) / 86400000 - 3 + ((ilk.getDay() + 6) % 7)) / 7);
}

function bildir(metin) {
  const b = $("#bildirim");
  b.textContent = metin;
  b.classList.add("bildirim--acik");
  clearTimeout(bildir.zaman);
  bildir.zaman = setTimeout(() => b.classList.remove("bildirim--acik"), 2400);
}

async function iste(yol, secenek = {}) {
  const cevap = await fetch(yol, {
    headers: { "Content-Type": "application/json" },
    ...secenek,
    body: secenek.govde ? JSON.stringify(secenek.govde) : undefined,
  });
  const veri = await cevap.json().catch(() => ({}));
  if (!cevap.ok) throw new Error(veri.hata || "Bir sorun oluştu.");
  return veri;
}

/* ── veri yükleme ────────────────────────────────────────── */

async function yukle() {
  D = await iste("/api/durum?hafta=" + encodeURIComponent(aktifHafta));
  aktifHafta = D.haftaBasi;
  cizBaslik();
  cizIzgara();
  cizOgrenciler();
  cizSaatler();
  cizOdemeler();
}

/* ── başlık ──────────────────────────────────────────────── */

function cizBaslik() {
  const b = new Date(D.gunler[0] + "T12:00:00");
  const s = new Date(D.gunler[6] + "T12:00:00");
  const ayniAy = b.getMonth() === s.getMonth();
  const metin = ayniAy
    ? `${b.getDate()}–${s.getDate()} ${AY_UZUN[b.getMonth()]} ${s.getFullYear()}`
    : `${b.getDate()} ${AY_KISA[b.getMonth()]} – ${s.getDate()} ${AY_KISA[s.getMonth()]} ${s.getFullYear()}`;

  $("#haftaAralik").textContent = metin;
  $("#haftaNot").textContent = `${haftaNo(D.haftaBasi)}. hafta`;

  $("#statDers").textContent = D.ozet.ders;
  $("#statSaat").textContent = (D.ozet.dakika / 60).toFixed(D.ozet.dakika % 60 ? 1 : 0);
  $("#statOgrenci").textContent = D.ogrenciler.filter((o) => !o.arsiv).length;
}

/* ── takvim ızgarası ─────────────────────────────────────── */

function cizIzgara() {
  const izgara = $("#izgara");
  izgara.innerHTML = "";

  const dilim = Number(D.ayarlar.dilim || 60);
  const satirYuk = Math.round(22 + dilim * 0.7);
  document.documentElement.style.setProperty("--satir", satirYuk + "px");

  // görünecek zaman aralığı
  const acikGunler = D.saatler.filter((s) => s.aktif);
  let enAz = acikGunler.length ? Math.min(...acikGunler.map((s) => s.baslangic)) : 9 * 60;
  let enCok = acikGunler.length ? Math.max(...acikGunler.map((s) => s.bitis)) : 18 * 60;
  for (const d of D.dersler) {
    enAz = Math.min(enAz, d.baslangic);
    enCok = Math.max(enCok, d.baslangic + d.sure);
  }
  enAz = Math.floor(enAz / dilim) * dilim;
  enCok = Math.ceil(enCok / dilim) * dilim;
  const satirSayisi = Math.max(1, (enCok - enAz) / dilim);

  izgara.style.gridTemplateRows = `auto repeat(${satirSayisi}, var(--satir))`;

  // köşe
  const kose = document.createElement("div");
  kose.className = "kose";
  izgara.append(kose);

  // gün başlıkları
  D.gunler.forEach((tarih, i) => {
    const t = new Date(tarih + "T12:00:00");
    const bugun = tarih === D.bugun;
    const kapali = !D.saatler[i].aktif;
    const el = document.createElement("div");
    el.className = "gun-bas" + (bugun ? " gun-bas--bugun" : "") + (kapali ? " gun-bas--kapali" : "");
    el.style.setProperty("--i", i);
    el.style.gridColumn = i + 2;
    el.innerHTML =
      `<div class="gun-bas__ad">${GUN_ADI[i]}</div>` +
      `<div class="gun-bas__tarih"><b>${t.getDate()}</b><i>${AY_KISA[t.getMonth()]}</i></div>`;
    izgara.append(el);
  });

  // saat etiketleri
  for (let r = 0; r < satirSayisi; r++) {
    const dk = enAz + r * dilim;
    const el = document.createElement("div");
    el.className = "saat-etiket" +
      (dk % 60 === 0 ? " saat-etiket--tam" : "") +
      (r === 0 ? " saat-etiket--ilk" : "");
    el.style.gridColumn = 1;
    el.style.gridRow = r + 2;
    el.innerHTML = `<span>${ss(dk)}</span>`;
    izgara.append(el);
  }

  // dersleri yerleştir
  const yerlesim = new Map();   // "gun-satir" → {dersler, span}
  const kapli = new Set();      // "gun-satir"

  const siraliDersler = [...D.dersler].sort((a, b) => a.baslangic - b.baslangic);
  for (const ders of siraliDersler) {
    const gun = D.gunler.indexOf(ders.tarih);
    if (gun < 0) continue;
    const satir = Math.floor((ders.baslangic - enAz) / dilim);
    const span = Math.max(1, Math.round(ders.sure / dilim));
    const anahtar = gun + "-" + satir;
    if (!yerlesim.has(anahtar)) yerlesim.set(anahtar, { dersler: [], span });
    const yer = yerlesim.get(anahtar);
    yer.dersler.push(ders);
    yer.span = Math.max(yer.span, span);
    for (let k = 0; k < span; k++) kapli.add(gun + "-" + (satir + k));
  }

  const ogrHarita = new Map(D.ogrenciler.map((o) => [o.id, o]));

  for (let g = 0; g < 7; g++) {
    const saat = D.saatler[g];
    const bugun = D.gunler[g] === D.bugun;

    for (let r = 0; r < satirSayisi; r++) {
      const anahtar = g + "-" + r;
      const dk = enAz + r * dilim;

      if (yerlesim.has(anahtar)) {
        const yer = yerlesim.get(anahtar);
        const kutu = document.createElement("div");
        kutu.style.gridColumn = g + 2;
        kutu.style.gridRow = `${r + 2} / span ${Math.min(yer.span, satirSayisi - r)}`;
        kutu.style.display = "flex";
        kutu.style.flexDirection = "column";
        kutu.style.borderRight = "1px solid var(--cetvel)";
        kutu.style.background = bugun ? "#FFFDF7" : "var(--kagit-2)";
        kutu.style.minHeight = "0";
        const kisa = yer.span < 2 || yer.dersler.length > 1;
        yer.dersler.forEach((ders) =>
          kutu.append(dersKutusu(ders, ogrHarita.get(ders.ogrenci), g, kisa)));
        izgara.append(kutu);
        continue;
      }
      if (kapli.has(anahtar)) continue;

      const acik = saat.aktif && dk >= saat.baslangic && dk < saat.bitis;
      const el = document.createElement(acik ? "button" : "div");
      el.className = "hucre" +
        (dk % 60 === 0 ? " hucre--tam" : "") +
        (acik ? " hucre--acik" : " hucre--kapali") +
        (bugun && acik ? " hucre--bugun" : "");
      el.style.setProperty("--i", g);
      el.style.gridColumn = g + 2;
      el.style.gridRow = r + 2;
      if (acik) {
        el.type = "button";
        el.title = `${GUN_ADI[g]} ${ss(dk)} — ders ekle`;
        el.dataset.gun = g;
        el.dataset.dk = dk;
        el.addEventListener("click", () => dersPenceresiAc(null, D.gunler[g], dk));
        birakmaAlaniKur(el, "takvim");
      }
      izgara.append(el);
    }
  }

  // şu anki saat çizgisi
  const bugunIndex = D.gunler.indexOf(D.bugun);
  if (bugunIndex >= 0) {
    const sar = document.createElement("div");
    sar.id = "simdiSarici";
    sar.style.gridColumn = bugunIndex + 2;
    sar.style.gridRow = `2 / span ${satirSayisi}`;
    sar.style.position = "relative";
    sar.style.pointerEvents = "none";
    sar.style.zIndex = "5";
    sar.innerHTML = `<div class="simdi"></div>`;
    izgara.append(sar);
    izgara.dataset.enAz = enAz;
    izgara.dataset.enCok = enCok;
    simdiCizgisiniTazele();
  }
}

/* Sadece "şu an" çizgisini oynatır; ızgarayı yeniden çizmez. */
function simdiCizgisiniTazele() {
  const sar = document.getElementById("simdiSarici");
  if (!sar) return;
  const izgara = $("#izgara");
  const enAz = Number(izgara.dataset.enAz);
  const enCok = Number(izgara.dataset.enCok);
  const simdi = new Date();
  const dk = simdi.getHours() * 60 + simdi.getMinutes();
  const gorunur = dk >= enAz && dk <= enCok;
  sar.hidden = !gorunur;
  if (gorunur) {
    sar.firstChild.style.top = ((dk - enAz) / (enCok - enAz)) * 100 + "%";
  }
}

function dersKutusu(ders, ogrenci, gunIndex, kisa) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "ders" +
    (ders.durum !== "planli" ? " ders--" + ders.durum : "") +
    (kisa ? " ders--kisa" : "");
  el.style.setProperty("--renk", ogrenci ? ogrenci.renk : "#8B857A");
  el.style.setProperty("--i", gunIndex);
  el.style.flex = "1";
  el.innerHTML =
    `<span class="ders__saat">${ss(ders.baslangic)} – ${ss(ders.baslangic + ders.sure)}</span>` +
    `<span class="ders__ad">${kacir(ogrenci ? ogrenci.ad : "Silinmiş öğrenci")}</span>` +
    (ders.konu ? `<span class="ders__konu">${kacir(ders.konu)}</span>` : "");
  el.addEventListener("click", () => dersPenceresiAc(ders));
  surukleBaslat(el, "takvim", ders.id);
  return el;
}

const kacir = (s) =>
  String(s).replace(/[&<>"]/g, (k) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[k]));

/* ── öğrenci listesi ─────────────────────────────────────── */

function cizOgrenciler() {
  const liste = $("#ogrenciListesi");
  const q = trKucuk(ogrenciArama).trim();

  const aktifSayi = D.ogrenciler.filter((o) => !o.arsiv).length;
  const arsivSayi = D.ogrenciler.length - aktifSayi;

  $("#ogrenciSayisi").textContent = arsivGoster ? arsivSayi : aktifSayi;
  $("#arsivBtn").textContent = arsivGoster ? "← Öğrenciler" : `Arşiv (${arsivSayi})`;
  $("#arsivBtn").setAttribute("aria-pressed", String(arsivGoster));
  $("#aramaTemizle").hidden = !ogrenciArama;

  let kayit = D.ogrenciler.filter((o) => (arsivGoster ? o.arsiv : !o.arsiv));
  if (q) {
    kayit = kayit.filter((o) =>
      trKucuk(`${o.ad} ${o.sinif} ${o.telefon}`).includes(q));
  }
  kayit.sort(adSirala);

  $("#listeOzet").textContent = q
    ? `${kayit.length} sonuç`
    : kayit.length ? `${kayit.length} kayıt` : "—";

  liste.innerHTML = "";
  if (!kayit.length) {
    liste.innerHTML = `<p class="bos-liste">${
      q ? `“${kacir(ogrenciArama)}” ile eşleşen öğrenci yok.`
        : arsivGoster ? "Arşivde kimse yok."
        : "Henüz öğrenci kaydı yok.<br>Yukarıdaki <b>+</b> ile ilk öğrencinizi ekleyin."
    }</p>`;
    return;
  }

  const sayac = new Map();
  D.dersler.forEach((d) => sayac.set(d.ogrenci, (sayac.get(d.ogrenci) || 0) + 1));

  let sonHarf = null;
  let grup = null;

  kayit.forEach((o) => {
    const harf = (o.ad.trim()[0] || "#").toLocaleUpperCase("tr-TR");
    if (harf !== sonHarf) {
      sonHarf = harf;
      grup = document.createElement("div");
      grup.className = "grup";
      grup.innerHTML = `<div class="harf">${kacir(harf)}</div>`;
      liste.append(grup);
    }

    const adet = sayac.get(o.id) || 0;
    const el = document.createElement("button");
    el.type = "button";
    el.className = "satir" + (o.arsiv ? " satir--arsiv" : "");
    el.title = [o.ad, o.sinif, o.ucret, o.telefon].filter(Boolean).join(" · ");
    el.innerHTML =
      `<span class="mono-kutu" style="--renk:${o.renk}">${kacir(baslikHarf(o.ad))}</span>` +
      `<span class="satir__ad">${kacir(o.ad)}` +
        (o.sinif ? `<i>${kacir(o.sinif)}</i>` : "") +
      `</span>` +
      (adet ? `<span class="satir__sayi" title="Bu hafta ${adet} ders">${adet}</span>` : "");
    el.addEventListener("click", () => ogrenciPenceresiAc(o));
    grup.append(el);
  });
}

/* ── çalışma saatleri ────────────────────────────────────── */

function saatSecenekleri(secili) {
  let html = "";
  for (let dk = 6 * 60; dk <= 24 * 60; dk += 30) {
    html += `<option value="${dk}"${dk === secili ? " selected" : ""}>${ss(dk % 1440)}</option>`;
  }
  return html;
}

function cizSaatler() {
  const tablo = $("#saatTablo");
  tablo.innerHTML = "";

  D.saatler.forEach((s) => {
    const satir = document.createElement("div");
    satir.className = "saat-satir" + (s.aktif ? "" : " saat-satir--kapali");
    satir.innerHTML =
      `<span class="saat-satir__gun">${GUN_KISA[s.gun]}</span>` +
      `<button class="anahtar" aria-pressed="${!!s.aktif}" aria-label="${GUN_ADI[s.gun]} açık/kapalı"></button>` +
      `<select class="mini-secim" data-alan="baslangic">${saatSecenekleri(s.baslangic)}</select>` +
      `<span class="saat-satir__tire">–</span>` +
      `<select class="mini-secim" data-alan="bitis">${saatSecenekleri(s.bitis)}</select>`;

    satir.querySelector(".anahtar").addEventListener("click", () => {
      s.aktif = s.aktif ? 0 : 1;
      saatleriKaydet();
    });
    satir.querySelectorAll("select").forEach((sec) =>
      sec.addEventListener("change", () => {
        s[sec.dataset.alan] = Number(sec.value);
        if (s.bitis <= s.baslangic) s.bitis = s.baslangic + 60;
        saatleriKaydet();
      })
    );
    tablo.append(satir);
  });

  const dilim = String(D.ayarlar.dilim || 60);
  $$("#dilimSegment button").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.dilim === dilim))
  );
}

async function saatleriKaydet() {
  try {
    await iste("/api/saatler", { method: "PUT", govde: { saatler: D.saatler } });
    await yukle();
  } catch (h) { bildir(h.message); }
}

/* ── çalışma planı ───────────────────────────────────────── */

const PLAN_BAS = 8 * 60;      // 08:00
const PLAN_BIT = 24 * 60;     // 24:00
const PLAN_DILIM = 60;

/* Ders adı listesine müfredat dışı, sık kullanılan başlıklar da eklenir. */
const EK_BASLIKLAR = ["Soru çözümü", "Konu tekrarı", "Deneme çözümü",
                      "Deneme analizi", "Ödev", "Genel tekrar"];

let gorunum = "takvim";       // "takvim" | "plan"
let planOgrenciId = 0;
let planVerisi = [];
let seciliPlanDers = null;
let yeniPlanYeri = null;      // {gun, baslangic}
let secimSinav = "";          // "" | "TYT" | "AYT"

function gorunumDegistir(hedef) {
  gorunum = hedef;
  $(".sahne").hidden = hedef !== "takvim";
  $("#planSahne").hidden = hedef !== "plan";
  $("#planBtn").textContent = hedef === "plan" ? "Takvim" : "Çalışma Planı";
}

async function planAc() {
  gorunumDegistir("plan");

  const secim = $("#planOgrenci");
  const uygun = D.ogrenciler.filter((o) => !o.arsiv).sort(adSirala);

  $("#planOgrenciYok").hidden = uygun.length > 0;
  $(".plan__kaydir").hidden = uygun.length === 0;
  $("#planYazdir").disabled = uygun.length === 0;
  if (!uygun.length) { $("#planIzgara").innerHTML = ""; return; }

  secim.innerHTML = uygun
    .map((o) => `<option value="${o.id}">${kacir(o.ad)}${o.sinif ? " · " + kacir(o.sinif) : ""}</option>`)
    .join("");

  if (!uygun.some((o) => o.id === planOgrenciId)) planOgrenciId = uygun[0].id;
  secim.value = String(planOgrenciId);
  await planYukle();
}

async function planYukle() {
  try {
    const c = await iste("/api/plan?ogrenci=" + planOgrenciId);
    planVerisi = c.plan || [];
  } catch (h) {
    planVerisi = [];
    bildir(h.message);
  }
  cizPlan();
}

function cizPlan() {
  const izgara = $("#planIzgara");
  izgara.innerHTML = "";

  const satirSayisi = (PLAN_BIT - PLAN_BAS) / PLAN_DILIM;
  izgara.style.gridTemplateRows = `auto repeat(${satirSayisi}, var(--satir))`;

  const toplamDk = planVerisi.reduce((t, k) => t + k.sure, 0);
  $("#planSayac").textContent = planVerisi.length
    ? `${planVerisi.length} ders · ${(toplamDk / 60).toFixed(toplamDk % 60 ? 1 : 0)} saat`
    : "boş";

  const kose = document.createElement("div");
  kose.className = "kose";
  izgara.append(kose);

  GUN_ADI.forEach((ad, i) => {
    const el = document.createElement("div");
    el.className = "gun-bas";
    el.style.setProperty("--i", i);
    el.style.gridColumn = i + 2;
    el.innerHTML = `<div class="gun-bas__ad">${ad}</div>`;
    izgara.append(el);
  });

  for (let r = 0; r < satirSayisi; r++) {
    const dk = PLAN_BAS + r * PLAN_DILIM;
    const el = document.createElement("div");
    el.className = "saat-etiket saat-etiket--tam" + (r === 0 ? " saat-etiket--ilk" : "");
    el.style.gridColumn = 1;
    el.style.gridRow = r + 2;
    el.innerHTML = `<span>${ss(dk % 1440)}</span>`;
    izgara.append(el);
  }

  // yerleşim
  const yerlesim = new Map();
  const kapli = new Set();
  [...planVerisi].sort((a, b) => a.baslangic - b.baslangic).forEach((k) => {
    const r = Math.floor((k.baslangic - PLAN_BAS) / PLAN_DILIM);
    if (r < 0 || r >= satirSayisi) return;
    const span = Math.max(1, Math.round(k.sure / PLAN_DILIM));
    const anahtar = k.gun + "-" + r;
    if (!yerlesim.has(anahtar)) yerlesim.set(anahtar, { kayitlar: [], span });
    const y = yerlesim.get(anahtar);
    y.kayitlar.push(k);
    y.span = Math.max(y.span, span);
    for (let i = 0; i < span; i++) kapli.add(k.gun + "-" + (r + i));
  });

  for (let g = 0; g < 7; g++) {
    for (let r = 0; r < satirSayisi; r++) {
      const anahtar = g + "-" + r;
      const dk = PLAN_BAS + r * PLAN_DILIM;

      if (yerlesim.has(anahtar)) {
        const y = yerlesim.get(anahtar);
        const kutu = document.createElement("div");
        kutu.style.gridColumn = g + 2;
        kutu.style.gridRow = `${r + 2} / span ${Math.min(y.span, satirSayisi - r)}`;
        kutu.style.display = "flex";
        kutu.style.flexDirection = "column";
        kutu.style.borderRight = "1px solid var(--cetvel)";
        kutu.style.minHeight = "0";
        const kisa = y.span < 2 || y.kayitlar.length > 1;
        y.kayitlar.forEach((k) => kutu.append(planKutusu(k, kisa)));
        izgara.append(kutu);
        continue;
      }
      if (kapli.has(anahtar)) continue;

      const el = document.createElement("button");
      el.type = "button";
      el.className = "hucre hucre--tam hucre--acik";
      el.style.setProperty("--i", g);
      el.style.gridColumn = g + 2;
      el.style.gridRow = r + 2;
      el.title = `${GUN_ADI[g]} ${ss(dk % 1440)} — ders yaz`;
      el.dataset.gun = g;
      el.dataset.dk = dk;
      el.addEventListener("click", () => planDersPenceresiAc(null, g, dk));
      birakmaAlaniKur(el, "plan");
      izgara.append(el);
    }
  }
}

function planKutusu(kayit, kisa) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "plan-ders" + (kisa ? " plan-ders--kisa" : "");
  el.innerHTML =
    `<span class="plan-ders__saat">${ss(kayit.baslangic % 1440)} – ${ss((kayit.baslangic + kayit.sure) % 1440)}</span>` +
    `<span class="plan-ders__ad">${kacir(kayit.ders)}</span>` +
    (kayit.konu ? `<span class="plan-ders__konu">${kacir(kayit.konu)}</span>` : "");
  el.addEventListener("click", () => planDersPenceresiAc(kayit));
  surukleBaslat(el, "plan", kayit.id);
  return el;
}

function planDersPenceresiAc(kayit, gun, baslangic) {
  seciliPlanDers = kayit;
  yeniPlanYeri = kayit ? null : { gun, baslangic };

  const g = kayit ? kayit.gun : gun;
  $("#planDersUst").textContent = GUN_ADI[g];
  $("#planDersBaslik").textContent = kayit ? "Dersi düzenle" : "Ders ekle";
  $("#planDersSil").hidden = !kayit;

  const sec = $("#planDersSaat");
  sec.innerHTML = "";
  for (let dk = PLAN_BAS; dk < PLAN_BIT; dk += PLAN_DILIM) {
    sec.insertAdjacentHTML("beforeend", `<option value="${dk}">${ss(dk % 1440)}</option>`);
  }
  sec.value = String(kayit ? kayit.baslangic : baslangic);

  $("#planDersAd").value = kayit ? kayit.ders : "";
  $("#planDersKonu").value = kayit ? kayit.konu : "";
  $("#planDersSure").value = String(kayit ? kayit.sure : 60);

  secimSinav = "";
  $$("#sinavSegment button").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.sinav === secimSinav)));
  listeKapat("#dersListesi");
  listeKapat("#konuListesi");

  ac("#planPerde");
  setTimeout(() => $("#planDersAd").focus(), 60);
}

async function planDersKaydet() {
  const ders = $("#planDersAd").value.trim();
  if (!ders) { bildir("Ders adı gerekli."); $("#planDersAd").focus(); return; }
  const govde = {
    ogrenci: planOgrenciId,
    gun: seciliPlanDers ? seciliPlanDers.gun : yeniPlanYeri.gun,
    baslangic: Number($("#planDersSaat").value),
    sure: Number($("#planDersSure").value),
    ders,
    konu: $("#planDersKonu").value,
  };
  try {
    if (seciliPlanDers) await iste("/api/plan/" + seciliPlanDers.id, { method: "PUT", govde });
    else await iste("/api/plan", { method: "POST", govde });
    kapat("#planPerde");
    await planYukle();
    bildir(seciliPlanDers ? "Ders güncellendi." : "Ders plana eklendi.");
  } catch (h) { bildir(h.message); }
}

async function planDersSil() {
  if (!seciliPlanDers) return;
  if (!confirm("Bu ders plandan silinsin mi?")) return;
  try {
    await iste("/api/plan/" + seciliPlanDers.id, { method: "DELETE" });
    kapat("#planPerde");
    await planYukle();
    bildir("Ders silindi.");
  } catch (h) { bildir(h.message); }
}

/* ── aranabilir seçim listesi ────────────────────────────────

   Öğrenci aramasıyla aynı mantık: yazdıkça altta seçenekler süzülür.
   Listeden seçmek zorunlu değildir — kendi metninizi de yazabilirsiniz.
   ─────────────────────────────────────────────────────────── */

const listeKapat = (s) => { $(s).hidden = true; };

/* Eşleşen bölümü kalın gösterir. */
function isaretle(metin, q) {
  if (!q) return kacir(metin);
  const yer = trKucuk(metin).indexOf(q);
  if (yer < 0) return kacir(metin);
  return kacir(metin.slice(0, yer)) +
         "<b>" + kacir(metin.slice(yer, yer + q.length)) + "</b>" +
         kacir(metin.slice(yer + q.length));
}

/* Açılır listeyi girdinin altına (yer yoksa üstüne) yerleştirir. */
function listeyiYerlestir(girdi, liste) {
  const r = girdi.getBoundingClientRect();
  const altBosluk = window.innerHeight - r.bottom - 14;
  const ustBosluk = r.top - 14;

  liste.style.left = r.left + "px";
  liste.style.width = r.width + "px";

  if (altBosluk < 130 && ustBosluk > altBosluk) {
    liste.style.top = "auto";
    liste.style.bottom = (window.innerHeight - r.top + 4) + "px";
    liste.style.maxHeight = Math.max(90, Math.min(232, ustBosluk)) + "px";
  } else {
    liste.style.bottom = "auto";
    liste.style.top = (r.bottom + 4) + "px";
    liste.style.maxHeight = Math.max(90, Math.min(232, altBosluk)) + "px";
  }
}

/* Bir metin girdisine aranabilir açılır liste bağlar. */
function secimKur(girdiSec, listeSec, seceneklerGetir, secildi) {
  const girdi = $(girdiSec);
  const liste = $(listeSec);
  let imlec = -1;

  function ciz() {
    const q = trKucuk(girdi.value).trim();
    const gruplar = seceneklerGetir(q);
    const toplam = gruplar.reduce((t, g) => t + g.secenekler.length, 0);
    imlec = -1;

    if (!toplam) { liste.innerHTML = ""; liste.hidden = true; return; }

    liste.innerHTML = gruplar.filter((g) => g.secenekler.length).map((g) =>
      (g.baslik ? `<div class="sec-liste__bas">${kacir(g.baslik)}</div>` : "") +
      g.secenekler.map((m) =>
        `<button type="button" data-deger="${kacir(m)}">${isaretle(m, q)}</button>`).join("")
    ).join("");

    $$("button", liste).forEach((b) => {
      b.addEventListener("mousedown", (e) => e.preventDefault());
      b.addEventListener("click", () => {
        girdi.value = b.dataset.deger;
        liste.hidden = true;
        if (secildi) secildi(b.dataset.deger);
      });
    });
    liste.hidden = false;
    listeyiYerlestir(girdi, liste);
  }

  function imleciTasi(yon) {
    const dugmeler = $$("button", liste);
    if (!dugmeler.length) return;
    imlec = (imlec + yon + dugmeler.length) % dugmeler.length;
    dugmeler.forEach((b, i) => b.classList.toggle("secili", i === imlec));
    dugmeler[imlec].scrollIntoView({ block: "nearest" });
  }

  girdi.addEventListener("input", ciz);
  // odaklanma pencere gövdesini kaydırabildiği için konumu bir kare sonra hesapla
  girdi.addEventListener("focus", () => requestAnimationFrame(ciz));
  // gövde kaydırılırsa ya da pencere boyutlanırsa liste girdiye yapışık kalsın
  const tazele = () => { if (!liste.hidden) listeyiYerlestir(girdi, liste); };
  window.addEventListener("scroll", tazele, true);
  window.addEventListener("resize", tazele);
  girdi.addEventListener("blur", () => setTimeout(() => { liste.hidden = true; }, 120));
  girdi.addEventListener("keydown", (e) => {
    if (liste.hidden) { if (e.key === "ArrowDown") ciz(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); imleciTasi(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); imleciTasi(-1); }
    else if (e.key === "Escape") { e.stopPropagation(); liste.hidden = true; }
    else if (e.key === "Enter" && imlec >= 0) {
      e.preventDefault();
      $$("button", liste)[imlec].click();
    }
  });
}

/* Ders adı seçenekleri: müfredat dersleri + sık başlıklar + daha önce yazılanlar. */
function dersSecenekleri(q) {
  const gecmis = [...new Set(planVerisi.map((k) => k.ders))]
    .filter((d) => !DERSLER.includes(d) && !EK_BASLIKLAR.includes(d));
  const suz = (dizi) => dizi.filter((m) => !q || trKucuk(m).includes(q));
  return [
    { baslik: "Dersler", secenekler: suz(DERSLER) },
    { baslik: "Çalışma türü", secenekler: suz(EK_BASLIKLAR) },
    { baslik: "Daha önce yazdıklarınız", secenekler: suz(gecmis) },
  ];
}

/* Konu seçenekleri: seçili derse ve TYT/AYT tercihine göre süzülür. */
function konuSecenekleri(q) {
  const ders = $("#planDersAd").value.trim();
  const suz = (dizi) => dizi.filter((m) => !q || trKucuk(m).includes(q));

  const mufredat = KONULAR[ders];
  if (mufredat) {
    const sinavlar = secimSinav ? [secimSinav] : ["TYT", "AYT"];
    return sinavlar.map((sv) => ({
      baslik: `${ders} · ${sv} konuları`,
      secenekler: suz(mufredat[sv] || []),
    }));
  }

  const gecmis = [...new Set(planVerisi.map((k) => k.konu).filter(Boolean))];
  return [{ baslik: "Daha önce yazdıklarınız", secenekler: suz(gecmis) }];
}

/* ── sürükle bırak ───────────────────────────────────────────

   Ders kutusu tutulup boş bir saate bırakılınca günü ve saati değişir.
   ─────────────────────────────────────────────────────────── */

let suruklenen = null;   // {tur:"takvim"|"plan", id, el}

function surukleBaslat(el, tur, id) {
  el.draggable = true;
  el.addEventListener("dragstart", (e) => {
    suruklenen = { tur, id, el };
    el.classList.add(tur === "plan" ? "plan-ders--suruklenen" : "ders--suruklenen");
    document.body.classList.add("suruklerken");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(id));
  });
  el.addEventListener("dragend", () => {
    el.classList.remove("ders--suruklenen", "plan-ders--suruklenen");
    document.body.classList.remove("suruklerken");
    $$(".hucre--hedef").forEach((h) => h.classList.remove("hucre--hedef"));
    suruklenen = null;
  });
}

function birakmaAlaniKur(hucre, tur) {
  hucre.addEventListener("dragover", (e) => {
    if (!suruklenen || suruklenen.tur !== tur) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    hucre.classList.add("hucre--hedef");
  });
  hucre.addEventListener("dragleave", () => hucre.classList.remove("hucre--hedef"));
  hucre.addEventListener("drop", async (e) => {
    e.preventDefault();
    hucre.classList.remove("hucre--hedef");
    if (!suruklenen || suruklenen.tur !== tur) return;
    const gun = Number(hucre.dataset.gun);
    const dk = Number(hucre.dataset.dk);
    const id = suruklenen.id;
    suruklenen = null;
    if (tur === "plan") await planTasi(id, gun, dk);
    else await dersTasi(id, gun, dk);
  });
}

async function dersTasi(id, gun, dk) {
  const ders = D.dersler.find((d) => d.id === id);
  if (!ders) return;
  try {
    await iste("/api/dersler/" + id, { method: "PUT", govde: {
      tarih: D.gunler[gun], baslangic: dk, sure: ders.sure,
      ogrenci: ders.ogrenci, konu: ders.konu, durum: ders.durum,
    }});
    await yukle();
    bildir(`${GUN_ADI[gun]} ${ss(dk)} saatine taşındı.`);
  } catch (h) { bildir(h.message); }
}

async function planTasi(id, gun, dk) {
  const k = planVerisi.find((x) => x.id === id);
  if (!k) return;
  try {
    await iste("/api/plan/" + id, { method: "PUT", govde: {
      ogrenci: planOgrenciId, gun, baslangic: dk,
      sure: k.sure, ders: k.ders, konu: k.konu,
    }});
    await planYukle();
    bildir(`${GUN_ADI[gun]} ${ss(dk % 1440)} saatine taşındı.`);
  } catch (h) { bildir(h.message); }
}

/* ── haftayı sıfırla ─────────────────────────────────────── */

function sifirlaPenceresiAc() {
  const buHafta = D.dersler.length;
  const tumu = D.ozet.tumDers || 0;

  const hSec = $("#sifirlaHafta");
  hSec.disabled = buHafta === 0;
  $("#sifirlaHaftaAlt").textContent = buHafta
    ? `${$("#haftaAralik").textContent} · ${buHafta} ders`
    : `${$("#haftaAralik").textContent} · bu haftada ders yok`;

  const tSec = $("#sifirlaTumu");
  tSec.disabled = tumu === 0;
  $("#sifirlaTumuAlt").textContent = tumu
    ? `Geçmiş ve gelecek dahil toplam ${tumu} ders`
    : "Kayıtlı hiç ders yok";

  ac("#sifirlaPerde");
}

async function sifirla(tumu) {
  const adet = tumu ? (D.ozet.tumDers || 0) : D.dersler.length;
  const nerede = tumu
    ? "TÜM HAFTALARDAKİ"
    : `${$("#haftaAralik").textContent} haftasındaki`;
  if (!confirm(
        `${nerede} ${adet} ders silinecek ve ödeme işaretleri sıfırlanacak.\n\n` +
        `Öğrenci kayıtlarınız ve çalışma planları etkilenmez.\n\n` +
        `Bu işlem geri alınamaz. Emin misiniz?`)) return;
  try {
    const c = await iste("/api/hafta-sifirla", {
      method: "POST",
      govde: tumu ? { tumu: true } : { hafta: aktifHafta },
    });
    kapat("#sifirlaPerde");
    await yukle();
    bildir(`${c.adet} ders silindi.`);
  } catch (h) { bildir(h.message); }
}

/* ── yazdırma sayfası ────────────────────────────────────── */

const BASKI_BOY = 712;        // A4 yatay, 10 mm kenar boşluğu

/* Kağıda birebir sığan tek sayfalık çıktı kurar.
   Antet ve alt bilgi HTML'de sabittir; burada yalnızca başlık ve tablo
   tazelenir — böylece logo <img> öğesi yeniden yüklenmek zorunda kalmaz. */
function baskiKur(tur) {
  const veri = tur === "plan" ? baskiPlanVerisi() : baskiTakvimVerisi();
  if (!veri) return false;

  const { baslik, altbaslik, sutunlar, satirDk, kayitlar, kapaliMi } = veri;

  // satır yüksekliğine göre yazı boyutları — çıktı her zaman tek sayfa
  // antet (58px logo + dolgu) ve alt bilgi payı düşülür
  const govdeYuk = BASKI_BOY - 80 - 34;
  const satirYuk = Math.max(15, (govdeYuk - 24) / satirDk.length);
  const adBoy = Math.min(11.5, Math.max(7, satirYuk * 0.23));
  const konuGoster = satirYuk >= 30;

  const b = $("#baski");
  b.style.setProperty("--bs-satir", satirYuk + "px");
  b.style.setProperty("--bs-ad", adBoy + "px");
  b.style.setProperty("--bs-konu", adBoy * 0.8 + "px");
  b.style.setProperty("--bs-saat", Math.min(9, Math.max(6.5, satirYuk * 0.19)) + "px");
  b.style.setProperty("--bs-gun", Math.min(9.5, Math.max(7, satirYuk * 0.2)) + "px");

  $("#bsBaslik").textContent = baslik;
  $("#bsAltbaslik").textContent = altbaslik;
  $("#baski .bs__tablo").outerHTML =
    baskiTablosu(sutunlar, satirDk, kayitlar, kapaliMi, konuGoster);
  return true;
}

function baskiTablosu(sutunlar, satirDk, kayitlar, kapaliMi, konuGoster) {
  const n = satirDk.length;
  const dilim = n > 1 ? satirDk[1] - satirDk[0] : 60;

  const yerlesim = new Map();
  const kapli = new Set();
  [...kayitlar].sort((a, b) => a.baslangic - b.baslangic).forEach((k) => {
    const r = Math.round((k.baslangic - satirDk[0]) / dilim);
    if (r < 0 || r >= n) return;
    const span = Math.max(1, Math.min(Math.round(k.sure / dilim), n - r));
    const anahtar = k.gun + "-" + r;
    if (!yerlesim.has(anahtar)) yerlesim.set(anahtar, { kayitlar: [], span });
    const y = yerlesim.get(anahtar);
    y.kayitlar.push(k);
    y.span = Math.max(y.span, span);
    for (let i = 0; i < span; i++) kapli.add(k.gun + "-" + (r + i));
  });

  let html = `<table class="bs__tablo"><thead><tr><th class="bs__gun--saat"></th>` +
    sutunlar.map((s) =>
      `<th><span class="bs__gunad">${kacir(s.ad)}</span>` +
      (s.alt ? `<span class="bs__guntarih">${kacir(s.alt)}</span>` : "") + `</th>`).join("") +
    `</tr></thead><tbody>`;

  for (let r = 0; r < n; r++) {
    html += `<tr><td class="bs__saat">${ss(satirDk[r] % 1440)}</td>`;
    for (let g = 0; g < sutunlar.length; g++) {
      const anahtar = g + "-" + r;
      if (yerlesim.has(anahtar)) {
        const y = yerlesim.get(anahtar);
        html += `<td rowspan="${y.span}">` + y.kayitlar.map((k) =>
          `<div class="bh${k.iptal ? " bh--iptal" : ""}"` +
          (k.renk ? ` style="border-left-color:${k.renk}"` : "") + `>` +
            `<b class="bh__ad">${kacir(k.ad)}</b>` +
            (konuGoster && k.konu ? `<i class="bh__konu">${kacir(k.konu)}</i>` : "") +
          `</div>`).join("") + `</td>`;
        continue;
      }
      if (kapli.has(anahtar)) continue;
      const kapali = kapaliMi ? kapaliMi(g, satirDk[r]) : false;
      html += `<td${kapali ? ' class="bs__kapali"' : ""}></td>`;
    }
    html += `</tr>`;
  }
  return html + `</tbody></table>`;
}

function baskiTakvimVerisi() {
  if (!D) return null;
  const dilim = Number(D.ayarlar.dilim || 60);
  const acik = D.saatler.filter((s) => s.aktif);
  let enAz = acik.length ? Math.min(...acik.map((s) => s.baslangic)) : 9 * 60;
  let enCok = acik.length ? Math.max(...acik.map((s) => s.bitis)) : 18 * 60;
  D.dersler.forEach((d) => {
    enAz = Math.min(enAz, d.baslangic);
    enCok = Math.max(enCok, d.baslangic + d.sure);
  });
  enAz = Math.floor(enAz / dilim) * dilim;
  enCok = Math.ceil(enCok / dilim) * dilim;

  const satirDk = [];
  for (let dk = enAz; dk < enCok; dk += dilim) satirDk.push(dk);

  const ogrHarita = new Map(D.ogrenciler.map((o) => [o.id, o]));
  const kayitlar = D.dersler.map((d) => {
    const o = ogrHarita.get(d.ogrenci);
    return {
      gun: D.gunler.indexOf(d.tarih),
      baslangic: d.baslangic, sure: d.sure,
      ad: o ? o.ad : "—", konu: d.konu,
      renk: o ? o.renk : "#8B857A",
      iptal: d.durum === "iptal",
    };
  }).filter((k) => k.gun >= 0);

  return {
    baslik: "Haftalık Ders Programı",
    altbaslik: $("#haftaAralik").textContent,
    sutunlar: D.gunler.map((t, i) => {
      const g = new Date(t + "T12:00:00");
      return { ad: GUN_ADI[i], alt: `${g.getDate()} ${AY_KISA[g.getMonth()]}` };
    }),
    satirDk, kayitlar,
    kapaliMi: (g, dk) => {
      const s = D.saatler[g];
      return !s.aktif || dk < s.baslangic || dk >= s.bitis;
    },
  };
}

function baskiPlanVerisi() {
  const o = D.ogrenciler.find((x) => x.id === planOgrenciId);
  if (!o) { bildir("Önce bir öğrenci seçin."); return null; }

  // sayfayı boş satırlarla şişirmemek için dolu aralığa kırp
  let enAz = PLAN_BAS, enCok = PLAN_BIT;
  if (planVerisi.length) {
    enAz = Math.min(...planVerisi.map((k) => k.baslangic));
    enCok = Math.max(...planVerisi.map((k) => k.baslangic + k.sure));
    enAz = Math.max(PLAN_BAS, Math.floor(enAz / PLAN_DILIM) * PLAN_DILIM - PLAN_DILIM);
    enCok = Math.min(PLAN_BIT, Math.ceil(enCok / PLAN_DILIM) * PLAN_DILIM + PLAN_DILIM);
  } else {
    enAz = 9 * 60; enCok = 22 * 60;
  }

  const satirDk = [];
  for (let dk = enAz; dk < enCok; dk += PLAN_DILIM) satirDk.push(dk);

  return {
    baslik: "Haftalık Çalışma Programı",
    altbaslik: o.ad + (o.sinif ? " · " + o.sinif : ""),
    sutunlar: GUN_ADI.map((ad) => ({ ad, alt: "" })),
    satirDk,
    kayitlar: planVerisi.map((k) => ({
      gun: k.gun, baslangic: k.baslangic, sure: k.sure,
      ad: k.ders, konu: k.konu, renk: "#191818", iptal: false,
    })),
    kapaliMi: null,
  };
}

function yazdir(tur) {
  if (baskiKur(tur)) setTimeout(() => window.print(), 60);
}

/* ── ödemeler ────────────────────────────────────────────── */

/* Tam sayılar kuruşsuz, ondalıklılar iki basamaklı: 750 ₺ · 1.250,50 ₺ */
const para = (n) =>
  n.toLocaleString("tr-TR", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  }) + " ₺";

/* "750 ₺" · "1.500 TL" · "1.250,50" gibi serbest metinlerden sayı çıkarır. */
function ucretCoz(deger) {
  let s = String(deger || "").replace(/[^\d.,]/g, "");
  if (!s) return null;

  const nokta = s.lastIndexOf(".");
  const virgul = s.lastIndexOf(",");

  if (nokta > -1 && virgul > -1) {
    // sonda duran işaret ondalık ayracıdır
    s = virgul > nokta
      ? s.replace(/\./g, "").replace(",", ".")
      : s.replace(/,/g, "");
  } else if (virgul > -1) {
    s = s.replace(",", ".");
  } else if (nokta > -1) {
    // "1.500" binlik ayraç, "1.5" ondalık
    if (nokta > 0 && s.length - nokta - 1 === 3) s = s.replace(/\./g, "");
  }

  const n = parseFloat(s);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/* Türkiye numaralarını WhatsApp'ın beklediği biçime çevirir. */
function whatsappNo(telefon) {
  let d = String(telefon || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 10 && d[0] === "5") return "90" + d;
  if (d.length === 11 && d[0] === "0") return "90" + d.slice(1);
  if (d.length >= 11) return d;              // ülke kodu zaten yazılmış
  return null;
}

/* Bu haftanın ders sayılarından ödeme satırlarını üretir. */
function odemeSatirlari() {
  const sayac = new Map();
  D.dersler.forEach((d) => {
    if (d.durum === "iptal") return;
    const k = sayac.get(d.ogrenci) || { adet: 0, dakika: 0 };
    k.adet += 1;
    k.dakika += d.sure;
    sayac.set(d.ogrenci, k);
  });

  const satirlar = [];
  sayac.forEach((k, id) => {
    const o = D.ogrenciler.find((x) => x.id === id);
    if (!o) return;
    const birim = ucretCoz(o.ucret);
    satirlar.push({
      o, adet: k.adet, dakika: k.dakika, birim,
      tutar: birim === null ? 0 : birim * k.adet,
      odendi: !!(D.odemeler || {})[String(id)],
    });
  });
  satirlar.sort((a, b) => a.o.ad.localeCompare(b.o.ad, "tr"));
  return satirlar;
}

const MESAJ_IKON =
  `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">` +
  `<path d="M14 7.4c0 2.9-2.7 5.3-6 5.3-.9 0-1.8-.2-2.6-.5L2 13.3l1.2-2.7C2.4 9.7 2 8.6 2 7.4 2 4.5 4.7 2.1 8 2.1s6 2.4 6 5.3Z"` +
  ` stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<circle cx="5.7" cy="7.4" r=".85" fill="currentColor"/>` +
  `<circle cx="8" cy="7.4" r=".85" fill="currentColor"/>` +
  `<circle cx="10.3" cy="7.4" r=".85" fill="currentColor"/></svg>`;

function cizOdemeler() {
  if (!D) return;
  const satirlar = odemeSatirlari();

  // başlıktaki hafta aralığı ve rozet
  $("#odemePerde .pencere__ust").textContent = $("#haftaAralik").textContent;
  const kalanSayi = satirlar.filter((s) => !s.odendi).length;
  $("#odemeNokta").hidden = kalanSayi === 0;
  $("#odemeBtn").title = satirlar.length
    ? `Bu hafta ${satirlar.length} öğrenci · ${kalanSayi} ödeme bekliyor`
    : "Bu haftanın ödemeleri";

  const govde = $("#defterGovde");
  const alt = $("#defterAlt");
  govde.innerHTML = "";
  alt.innerHTML = "";

  $("#odemeBos").hidden = satirlar.length > 0;
  $("#defter").hidden = satirlar.length === 0;
  $("#odemeSerit").hidden = satirlar.length === 0;

  if (!satirlar.length) {
    $("#ucretUyari").hidden = true;
    return;
  }

  let toplam = 0, tahsil = 0, dersToplam = 0, eksikUcret = 0;

  satirlar.forEach((s) => {
    toplam += s.tutar;
    dersToplam += s.adet;
    if (s.odendi) tahsil += s.tutar;
    if (s.birim === null) eksikUcret += 1;

    const no = whatsappNo(s.o.telefon);
    const tr = document.createElement("tr");
    tr.className = s.odendi ? "satir-odendi" : "";
    tr.innerHTML =
      `<td>` +
        `<div class="defter__ad">` +
          `<span class="mono-kutu" style="--renk:${s.o.renk}">${kacir(baslikHarf(s.o.ad))}</span>` +
          `<span>${kacir(s.o.ad)}</span>` +
          (s.o.sinif ? `<i>${kacir(s.o.sinif)}</i>` : "") +
        `</div>` +
      `</td>` +
      `<td class="orta"><span class="defter__adet" title="${s.dakika / 60} saat">${s.adet}</span></td>` +
      `<td class="sag">` + (s.birim === null
        ? `<span class="defter__eksik" title="Öğrenci kaydında ders ücreti yazılı değil">Ücret yok</span>`
        : `<span class="defter__birim">${para(s.birim)}</span>`) +
      `</td>` +
      `<td class="sag">` + (s.birim === null
        ? `<span class="defter__birim">—</span>`
        : `<span class="defter__tutar">${para(s.tutar)}</span>`) +
      `</td>` +
      `<td class="orta">` +
        `<button class="onay-kutu" aria-pressed="${s.odendi}" ` +
        `title="${s.odendi ? "Ödendi işaretini kaldır" : "Ödendi olarak işaretle"}">✓</button>` +
      `</td>` +
      `<td class="orta">` +
        `<button class="mesaj"${no ? "" : " disabled"} ` +
        `title="${no ? "WhatsApp'ta sohbeti aç" : "Telefon numarası kayıtlı değil"}">${MESAJ_IKON}</button>` +
      `</td>`;

    tr.querySelector(".onay-kutu").addEventListener("click", () =>
      odemeDegistir(s.o.id, !s.odendi));
    if (no) {
      tr.querySelector(".mesaj").addEventListener("click", () =>
        window.open("https://wa.me/" + no, "_blank", "noopener"));
    }
    govde.append(tr);
  });

  alt.innerHTML =
    `<tr>` +
      `<td class="etiket-toplam">Toplam</td>` +
      `<td class="orta"><span class="defter__adet">${dersToplam}</span></td>` +
      `<td></td>` +
      `<td class="sag"><span class="defter__tutar">${para(toplam)}</span></td>` +
      `<td colspan="2"></td>` +
    `</tr>`;

  $("#serTop").textContent = para(toplam);
  $("#serTahsil").textContent = para(tahsil);
  $("#serKalan").textContent = para(toplam - tahsil);
  $("#olcekDolu").style.width = (toplam > 0 ? (tahsil / toplam) * 100 : 0) + "%";

  const uyari = $("#ucretUyari");
  uyari.hidden = eksikUcret === 0;
  if (eksikUcret) {
    uyari.innerHTML =
      `<b>${eksikUcret} öğrencinin ders ücreti girilmemiş.</b> ` +
      `Sağ paneldeki listeden öğrenciye tıklayıp <b>Ders ücreti</b> alanını doldurun; ` +
      `tutar burada kendiliğinden hesaplanır.`;
  }
}

async function odemeDegistir(ogrenci, odendi) {
  try {
    await iste("/api/odeme", {
      method: "PUT",
      govde: { hafta: D.haftaBasi, ogrenci, odendi: odendi ? 1 : 0 },
    });
    await yukle();
    bildir(odendi ? "Ödeme alındı olarak işaretlendi." : "Ödeme işareti kaldırıldı.");
  } catch (h) { bildir(h.message); }
}

/* ── ders penceresi ──────────────────────────────────────── */

function dersPenceresiAc(ders, tarih, baslangic) {
  seciliDers = ders;
  yeniDers = ders ? null : { tarih, baslangic };

  const gun = new Date((ders ? ders.tarih : tarih) + "T12:00:00");
  const gunIndex = (gun.getDay() + 6) % 7;

  $("#dersUst").textContent =
    `${GUN_ADI[gunIndex]} · ${gun.getDate()} ${AY_UZUN[gun.getMonth()]}`;
  $("#dersBaslik").textContent = ders ? "Dersi düzenle" : "Ders ekle";
  $("#dersSil").hidden = !ders;

  // başlangıç saatleri
  const dilim = Number(D.ayarlar.dilim || 60);
  const saat = D.saatler[gunIndex];
  const bas = Math.min(saat.baslangic, ders ? ders.baslangic : 24 * 60);
  const bit = Math.max(saat.bitis, ders ? ders.baslangic + dilim : 0);
  const sec = $("#dersSaat");
  sec.innerHTML = "";
  for (let dk = bas; dk < bit; dk += dilim) {
    sec.insertAdjacentHTML("beforeend", `<option value="${dk}">${ss(dk)}</option>`);
  }
  sec.value = String(ders ? ders.baslangic : baslangic);
  if (!sec.value) {
    sec.insertAdjacentHTML("afterbegin",
      `<option value="${ders ? ders.baslangic : baslangic}">${ss(ders ? ders.baslangic : baslangic)}</option>`);
    sec.selectedIndex = 0;
  }

  $("#dersSure").value = String(ders ? ders.sure : (D.ayarlar.varsayilan_sure || dilim));
  $("#dersKonu").value = ders ? ders.konu : "";

  secimDurum = ders ? ders.durum : "planli";
  $$("#durumSegment button").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.durum === secimDurum))
  );

  // öğrenci seçenekleri
  secimOgrenciId = ders ? ders.ogrenci : 0;
  $("#dersOgrenciAra").value = "";
  cizOgrenciSecenek();

  ac("#dersPerde");
  setTimeout(() => $(secimOgrenciId ? "#dersKonu" : "#dersOgrenciAra").focus(), 60);
}

/* Ders penceresindeki öğrenci listesini (arama filtresiyle) çizer. */
function cizOgrenciSecenek() {
  const kutu = $("#ogrenciSecenek");
  const q = trKucuk($("#dersOgrenciAra").value).trim();

  const secilebilir = D.ogrenciler.filter((o) => !o.arsiv || o.id === secimOgrenciId);
  const secili = D.ogrenciler.find((o) => o.id === secimOgrenciId);

  $("#ogrenciYok").hidden = secilebilir.length > 0;
  $("#dersOgrenciAra").closest(".ara").hidden = secilebilir.length < 8;
  $("#secimOzet").textContent = secili ? "Seçili: " + secili.ad : "";

  const liste = (q
    ? secilebilir.filter((o) => trKucuk(`${o.ad} ${o.sinif}`).includes(q))
    : secilebilir).sort(adSirala);

  kutu.innerHTML = "";
  if (!liste.length) {
    kutu.innerHTML = `<p class="bos-liste" style="grid-column:1/-1;padding:14px 8px">Eşleşen öğrenci yok.</p>`;
    return;
  }

  liste.forEach((o) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "secenek";
    b.style.setProperty("--renk", o.renk);
    b.setAttribute("aria-pressed", String(o.id === secimOgrenciId));
    b.title = [o.ad, o.sinif].filter(Boolean).join(" · ");
    b.innerHTML =
      `<span class="secenek__nokta"></span><span class="secenek__ad">${kacir(o.ad)}</span>`;
    b.addEventListener("click", () => {
      secimOgrenciId = o.id;
      $$(".secenek", kutu).forEach((x) => x.setAttribute("aria-pressed", "false"));
      b.setAttribute("aria-pressed", "true");
      $("#secimOzet").textContent = "Seçili: " + o.ad;
    });
    kutu.append(b);
  });
}

async function dersKaydet() {
  if (!secimOgrenciId) { bildir("Önce bir öğrenci seçin."); return; }
  const govde = {
    tarih: seciliDers ? seciliDers.tarih : yeniDers.tarih,
    baslangic: Number($("#dersSaat").value),
    sure: Number($("#dersSure").value),
    ogrenci: secimOgrenciId,
    konu: $("#dersKonu").value,
    durum: secimDurum,
  };
  try {
    if (seciliDers) await iste("/api/dersler/" + seciliDers.id, { method: "PUT", govde });
    else await iste("/api/dersler", { method: "POST", govde });
    kapat("#dersPerde");
    await yukle();
    bildir(seciliDers ? "Ders güncellendi." : "Ders programa eklendi.");
  } catch (h) { bildir(h.message); }
}

async function dersSil() {
  if (!seciliDers) return;
  if (!confirm("Bu ders programdan silinsin mi?")) return;
  try {
    await iste("/api/dersler/" + seciliDers.id, { method: "DELETE" });
    kapat("#dersPerde");
    await yukle();
    bildir("Ders silindi.");
  } catch (h) { bildir(h.message); }
}

/* ── öğrenci penceresi ───────────────────────────────────── */

function ogrenciPenceresiAc(ogrenci) {
  seciliOgrenci = ogrenci || null;
  $("#ogrBaslik").textContent = ogrenci ? ogrenci.ad : "Yeni öğrenci";
  $("#ogrSil").hidden = !ogrenci;
  $("#ogrAd").value = ogrenci ? ogrenci.ad : "";
  $("#ogrSinif").value = ogrenci ? ogrenci.sinif : "";
  $("#ogrUcret").value = ogrenci ? ogrenci.ucret : "";
  $("#ogrTel").value = ogrenci ? ogrenci.telefon : "";
  $("#ogrNot").value = ogrenci ? ogrenci.not_ : "";

  secimArsiv = ogrenci ? ogrenci.arsiv : 0;
  $("#arsivAlan").hidden = !ogrenci;
  $("#ogrArsiv").setAttribute("aria-pressed", String(!!secimArsiv));

  ac("#ogrPerde");
  setTimeout(() => $("#ogrAd").focus(), 60);
}

async function ogrenciKaydet() {
  const govde = {
    ad: $("#ogrAd").value,
    sinif: $("#ogrSinif").value,
    ucret: $("#ogrUcret").value,
    telefon: $("#ogrTel").value,
    not_: $("#ogrNot").value,
    arsiv: secimArsiv,
  };
  if (!govde.ad.trim()) { bildir("Öğrenci adı gerekli."); $("#ogrAd").focus(); return; }
  try {
    if (seciliOgrenci) await iste("/api/ogrenciler/" + seciliOgrenci.id, { method: "PUT", govde });
    else await iste("/api/ogrenciler", { method: "POST", govde });
    kapat("#ogrPerde");
    await yukle();
    bildir(seciliOgrenci ? "Öğrenci güncellendi." : "Öğrenci eklendi.");
  } catch (h) { bildir(h.message); }
}

async function ogrenciSil() {
  if (!seciliOgrenci) return;
  if (!confirm(`"${seciliOgrenci.ad}" ve bu öğrenciye ait tüm dersler silinecek. Onaylıyor musunuz?`)) return;
  try {
    await iste("/api/ogrenciler/" + seciliOgrenci.id, { method: "DELETE" });
    kapat("#ogrPerde");
    await yukle();
    bildir("Öğrenci silindi.");
  } catch (h) { bildir(h.message); }
}

/* ── pencere yardımcıları ────────────────────────────────── */

const ac = (s) => { $(s).hidden = false; };
const kapat = (s) => { $(s).hidden = true; };
const acikPencereVar = () => $$(".perde").some((p) => !p.hidden);

/* ── olaylar ─────────────────────────────────────────────── */

function olaylariBagla() {
  $("#oncekiHafta").addEventListener("click", () => { aktifHafta = gunEkle(aktifHafta, -7); yukle(); });
  $("#sonrakiHafta").addEventListener("click", () => { aktifHafta = gunEkle(aktifHafta, 7); yukle(); });
  $("#buHafta").addEventListener("click", () => { aktifHafta = pazartesiBul(new Date()); yukle(); });
  $("#yazdirBtn").addEventListener("click", () => yazdir("takvim"));

  // ── çalışma planı
  $("#planBtn").addEventListener("click", () =>
    gorunum === "plan" ? gorunumDegistir("takvim") : planAc());
  $("#planGeri").addEventListener("click", () => gorunumDegistir("takvim"));
  $("#planYazdir").addEventListener("click", () => yazdir("plan"));
  $("#planOgrenci").addEventListener("change", (e) => {
    planOgrenciId = Number(e.target.value);
    planYukle();
  });
  $("#sifirlaBtn").addEventListener("click", sifirlaPenceresiAc);
  $("#sifirlaHafta").addEventListener("click", () => sifirla(false));
  $("#sifirlaTumu").addEventListener("click", () => sifirla(true));

  // "Diğer" menüsü
  const menuKapat = () => {
    $("#digerListe").hidden = true;
    $("#digerBtn").setAttribute("aria-expanded", "false");
  };
  $("#digerBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    const acik = $("#digerListe").hidden;
    $("#digerListe").hidden = !acik;
    $("#digerBtn").setAttribute("aria-expanded", String(acik));
  });
  $$("#digerListe button").forEach((b) => b.addEventListener("click", menuKapat));
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".menu")) menuKapat();
  });

  // sınav (TYT / AYT) tercihi — konu listesini süzer
  $("#sinavSegment").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-sinav]");
    if (!b) return;
    secimSinav = b.dataset.sinav;
    $$("#sinavSegment button").forEach((x) =>
      x.setAttribute("aria-pressed", String(x === b)));
    listeKapat("#konuListesi");
  });

  // aranabilir ders / konu listeleri
  secimKur("#planDersAd", "#dersListesi", dersSecenekleri, () => {
    $("#planDersKonu").value = "";
    listeKapat("#konuListesi");
    $("#planDersKonu").focus();
  });
  secimKur("#planDersKonu", "#konuListesi", konuSecenekleri);

  $("#planDersKaydet").addEventListener("click", planDersKaydet);
  $("#planDersSil").addEventListener("click", planDersSil);
  $("#planDersAd").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && $("#dersListesi").hidden) $("#planDersKonu").focus();
  });
  $("#planDersKonu").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && $("#konuListesi").hidden) planDersKaydet();
  });

  // Ctrl+P ile yazdırıldığında da doğru sayfa kurulsun
  window.addEventListener("beforeprint", () => baskiKur(gorunum));

  $("#kopyalaBtn").addEventListener("click", async () => {
    if (!D.dersler.length) { bildir("Bu haftada kopyalanacak ders yok."); return; }
    const hedef = gunEkle(aktifHafta, 7);
    if (!confirm(`Bu haftadaki ${D.dersler.length} ders gelecek haftaya kopyalanacak.\nGelecek haftanın mevcut programı silinecek. Devam edilsin mi?`)) return;
    try {
      const s = await iste("/api/hafta-kopyala", { method: "POST", govde: { kaynak: aktifHafta, hedef } });
      aktifHafta = hedef;
      await yukle();
      bildir(`${s.adet} ders kopyalandı.`);
    } catch (h) { bildir(h.message); }
  });

  $("#ogrenciEkleBtn").addEventListener("click", () => ogrenciPenceresiAc(null));
  $("#ayarBtn").addEventListener("click", () => ac("#ayarPerde"));
  $("#odemeBtn").addEventListener("click", () => { cizOdemeler(); ac("#odemePerde"); });

  // ── öğrenci arama / arşiv
  $("#ogrenciAra").addEventListener("input", (e) => {
    ogrenciArama = e.target.value;
    cizOgrenciler();
  });
  $("#aramaTemizle").addEventListener("click", () => {
    ogrenciArama = "";
    $("#ogrenciAra").value = "";
    cizOgrenciler();
    $("#ogrenciAra").focus();
  });
  $("#arsivBtn").addEventListener("click", () => {
    arsivGoster = !arsivGoster;
    cizOgrenciler();
    $("#ogrenciListesi").scrollTop = 0;
  });
  $("#dersOgrenciAra").addEventListener("input", cizOgrenciSecenek);
  $("#arsivAlan").addEventListener("click", () => {
    secimArsiv = secimArsiv ? 0 : 1;
    $("#ogrArsiv").setAttribute("aria-pressed", String(!!secimArsiv));
  });

  $("#dersKaydet").addEventListener("click", dersKaydet);
  $("#dersSil").addEventListener("click", dersSil);
  $("#ogrKaydet").addEventListener("click", ogrenciKaydet);
  $("#ogrSil").addEventListener("click", ogrenciSil);

  $$("[data-kapat]").forEach((b) =>
    b.addEventListener("click", () => kapat("#" + b.closest(".perde").id))
  );
  $$(".perde").forEach((p) =>
    p.addEventListener("mousedown", (e) => { if (e.target === p) kapat("#" + p.id); })
  );

  $("#durumSegment").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-durum]");
    if (!b) return;
    secimDurum = b.dataset.durum;
    $$("#durumSegment button").forEach((x) =>
      x.setAttribute("aria-pressed", String(x === b))
    );
  });

  $("#dilimSegment").addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-dilim]");
    if (!b) return;
    try {
      await iste("/api/ayarlar", { method: "PUT", govde: { dilim: b.dataset.dilim } });
      await yukle();
    } catch (h) { bildir(h.message); }
  });

  $("#ogrAd").addEventListener("keydown", (e) => { if (e.key === "Enter") ogrenciKaydet(); });
  $("#dersKonu").addEventListener("keydown", (e) => { if (e.key === "Enter") dersKaydet(); });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      $$(".perde").forEach((p) => (p.hidden = true));
      $("#digerListe").hidden = true;
      $("#digerBtn").setAttribute("aria-expanded", "false");
      return;
    }
    if (e.key === "/" && !acikPencereVar() &&
        !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
      e.preventDefault();
      $("#ogrenciAra").focus();
      return;
    }
    if (acikPencereVar() || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
    if (e.key === "ArrowLeft")  { aktifHafta = gunEkle(aktifHafta, -7); yukle(); }
    if (e.key === "ArrowRight") { aktifHafta = gunEkle(aktifHafta, 7); yukle(); }
    if (e.key === "t" || e.key === "T") { aktifHafta = pazartesiBul(new Date()); yukle(); }
    if (e.key === "n" || e.key === "N") { e.preventDefault(); ogrenciPenceresiAc(null); }
    if (e.key === "o" || e.key === "O" || e.key === "ö" || e.key === "Ö") {
      e.preventDefault(); cizOdemeler(); ac("#odemePerde");
    }
  });
}

/* ── başlat ──────────────────────────────────────────────── */

(async function baslat() {
  aktifHafta = pazartesiBul(new Date());
  olaylariBagla();
  try {
    await yukle();
    // baskı sayfasını baştan kur: antet logosu yazdırmadan önce yüklenmiş olsun
    baskiKur("takvim");
  } catch (h) {
    bildir("Sunucuya bağlanılamadı: " + h.message);
  }
  // dakikada bir çizgiyi kaydır; gün değiştiyse haftayı tazele
  setInterval(() => {
    simdiCizgisiniTazele();
    const bugun = new Date();
    bugun.setHours(12, 0, 0, 0);
    if (D && bugun.toISOString().slice(0, 10) !== D.bugun && !acikPencereVar()) yukle();
  }, 60000);
})();
