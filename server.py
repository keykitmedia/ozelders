#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Ders Programı — özel ders planlama uygulaması.
Tamamen yerel çalışır. Veriler aynı klasördeki ders.db (SQLite) dosyasında saklanır.
Çalıştırmak için:  python3 server.py
"""

import json
import mimetypes
import os
import sqlite3
import sys
import threading
import webbrowser
from datetime import date, timedelta
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

# Windows konsolunda Türkçe karakterler bozulmasın diye çıktıyı UTF-8'e çevirir.
for _akis in (sys.stdout, sys.stderr):
    try:
        _akis.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError):
        pass

BASE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(BASE, "web")
DB_PATH = os.path.join(BASE, "ders.db")
PORT = int(os.environ.get("PORT", "8756"))

RENKLER = [
    "#B4562F", "#4A6B41", "#3B5480", "#A8791E", "#75395B",
    "#4A6470", "#2C6B62", "#8E4436", "#5E5B8A", "#7A6329",
]

VARSAYILAN_SAATLER = [
    # (haftanin_gunu, aktif, baslangic_dk, bitis_dk)   0 = Pazartesi
    (0, 1, 15 * 60, 21 * 60),
    (1, 1, 15 * 60, 21 * 60),
    (2, 1, 15 * 60, 21 * 60),
    (3, 1, 15 * 60, 21 * 60),
    (4, 1, 15 * 60, 21 * 60),
    (5, 1, 10 * 60, 18 * 60),
    (6, 0, 10 * 60, 16 * 60),
]


# ---------------------------------------------------------------- veritabanı

def baglan():
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def veritabanini_hazirla():
    conn = baglan()
    with conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS ogrenciler (
                id        INTEGER PRIMARY KEY AUTOINCREMENT,
                ad        TEXT    NOT NULL,
                sinif     TEXT    DEFAULT '',
                telefon   TEXT    DEFAULT '',
                ucret     TEXT    DEFAULT '',
                not_      TEXT    DEFAULT '',
                renk      TEXT    NOT NULL,
                arsiv     INTEGER NOT NULL DEFAULT 0,
                olusturma TEXT    NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS gun_saatleri (
                gun        INTEGER PRIMARY KEY,
                aktif      INTEGER NOT NULL DEFAULT 1,
                baslangic  INTEGER NOT NULL,
                bitis      INTEGER NOT NULL
            );

            CREATE TABLE IF NOT EXISTS dersler (
                id       INTEGER PRIMARY KEY AUTOINCREMENT,
                tarih    TEXT    NOT NULL,
                baslangic INTEGER NOT NULL,
                sure     INTEGER NOT NULL DEFAULT 60,
                ogrenci  INTEGER REFERENCES ogrenciler(id) ON DELETE CASCADE,
                konu     TEXT    DEFAULT '',
                durum    TEXT    NOT NULL DEFAULT 'planli'
            );

            CREATE INDEX IF NOT EXISTS ix_dersler_tarih ON dersler(tarih);

            CREATE TABLE IF NOT EXISTS ayarlar (
                anahtar TEXT PRIMARY KEY,
                deger   TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS plan_dersleri (
                id        INTEGER PRIMARY KEY AUTOINCREMENT,
                ogrenci   INTEGER NOT NULL REFERENCES ogrenciler(id) ON DELETE CASCADE,
                gun       INTEGER NOT NULL,
                baslangic INTEGER NOT NULL,
                sure      INTEGER NOT NULL DEFAULT 60,
                ders      TEXT    NOT NULL,
                konu      TEXT    DEFAULT ''
            );

            CREATE INDEX IF NOT EXISTS ix_plan_ogrenci ON plan_dersleri(ogrenci);

            CREATE TABLE IF NOT EXISTS odemeler (
                hafta   TEXT    NOT NULL,
                ogrenci INTEGER NOT NULL REFERENCES ogrenciler(id) ON DELETE CASCADE,
                odendi  INTEGER NOT NULL DEFAULT 0,
                tarih   TEXT,
                PRIMARY KEY (hafta, ogrenci)
            );
            """
        )
        if conn.execute("SELECT COUNT(*) c FROM gun_saatleri").fetchone()["c"] == 0:
            conn.executemany(
                "INSERT INTO gun_saatleri (gun, aktif, baslangic, bitis) VALUES (?,?,?,?)",
                VARSAYILAN_SAATLER,
            )
        for anahtar, deger in (("dilim", "60"), ("varsayilan_sure", "60")):
            conn.execute(
                "INSERT OR IGNORE INTO ayarlar (anahtar, deger) VALUES (?,?)",
                (anahtar, deger),
            )
    conn.close()


# ---------------------------------------------------------------- yardımcılar

def pazartesi(iso_tarih):
    """Verilen tarihin içinde bulunduğu haftanın pazartesisi."""
    try:
        g = date.fromisoformat(iso_tarih)
    except (ValueError, TypeError):
        g = date.today()
    return g - timedelta(days=g.weekday())


def sonraki_renk(conn):
    kullanilan = [r["renk"] for r in conn.execute("SELECT renk FROM ogrenciler").fetchall()]
    for renk in RENKLER:
        if renk not in kullanilan:
            return renk
    return RENKLER[len(kullanilan) % len(RENKLER)]


def durum_getir(hafta_iso):
    conn = baglan()
    pzt = pazartesi(hafta_iso)
    gunler = [(pzt + timedelta(days=i)).isoformat() for i in range(7)]

    ogrenciler = [dict(r) for r in conn.execute(
        "SELECT * FROM ogrenciler ORDER BY arsiv ASC, ad COLLATE NOCASE ASC"
    ).fetchall()]

    saatler = [dict(r) for r in conn.execute(
        "SELECT * FROM gun_saatleri ORDER BY gun"
    ).fetchall()]

    dersler = [dict(r) for r in conn.execute(
        "SELECT * FROM dersler WHERE tarih BETWEEN ? AND ? ORDER BY tarih, baslangic",
        (gunler[0], gunler[6]),
    ).fetchall()]

    ayarlar = {r["anahtar"]: r["deger"] for r in conn.execute("SELECT * FROM ayarlar").fetchall()}

    odemeler = {
        str(r["ogrenci"]): {"odendi": r["odendi"], "tarih": r["tarih"]}
        for r in conn.execute(
            "SELECT ogrenci, odendi, tarih FROM odemeler WHERE hafta = ? AND odendi = 1",
            (gunler[0],),
        ).fetchall()
    }

    toplam = conn.execute(
        "SELECT COUNT(*) c, COALESCE(SUM(sure),0) s FROM dersler WHERE tarih BETWEEN ? AND ?",
        (gunler[0], gunler[6]),
    ).fetchone()

    tum_ders = conn.execute("SELECT COUNT(*) c FROM dersler").fetchone()["c"]

    conn.close()
    return {
        "haftaBasi": gunler[0],
        "gunler": gunler,
        "bugun": date.today().isoformat(),
        "ogrenciler": ogrenciler,
        "saatler": saatler,
        "dersler": dersler,
        "ayarlar": ayarlar,
        "odemeler": odemeler,
        "ozet": {"ders": toplam["c"], "dakika": toplam["s"], "tumDers": tum_ders},
    }


def metin(v, uzunluk=200):
    return ("" if v is None else str(v)).strip()[:uzunluk]


def sayi(v, varsayilan=0):
    try:
        return int(v)
    except (TypeError, ValueError):
        return varsayilan


# ---------------------------------------------------------------- API

def api(yol, yontem, govde, sorgu):
    parcalar = [p for p in yol.strip("/").split("/") if p][1:]  # 'api' atılır
    kok = parcalar[0] if parcalar else ""
    kimlik = sayi(parcalar[1], 0) if len(parcalar) > 1 else 0

    # ---- durum
    if kok == "durum" and yontem == "GET":
        return 200, durum_getir((sorgu.get("hafta") or [""])[0])

    # ---- öğrenciler
    if kok == "ogrenciler":
        conn = baglan()
        try:
            if yontem == "POST":
                ad = metin(govde.get("ad"), 60)
                if not ad:
                    return 400, {"hata": "Öğrenci adı boş olamaz."}
                with conn:
                    imlec = conn.execute(
                        "INSERT INTO ogrenciler (ad, sinif, telefon, ucret, not_, renk) "
                        "VALUES (?,?,?,?,?,?)",
                        (ad, metin(govde.get("sinif"), 30), metin(govde.get("telefon"), 30),
                         metin(govde.get("ucret"), 20), metin(govde.get("not_"), 400),
                         sonraki_renk(conn)),
                    )
                return 200, {"id": imlec.lastrowid}

            if yontem == "PUT" and kimlik:
                ad = metin(govde.get("ad"), 60)
                if not ad:
                    return 400, {"hata": "Öğrenci adı boş olamaz."}
                with conn:
                    conn.execute(
                        "UPDATE ogrenciler SET ad=?, sinif=?, telefon=?, ucret=?, not_=?, arsiv=? "
                        "WHERE id=?",
                        (ad, metin(govde.get("sinif"), 30), metin(govde.get("telefon"), 30),
                         metin(govde.get("ucret"), 20), metin(govde.get("not_"), 400),
                         1 if govde.get("arsiv") else 0, kimlik),
                    )
                return 200, {"tamam": True}

            if yontem == "DELETE" and kimlik:
                with conn:
                    conn.execute("DELETE FROM ogrenciler WHERE id=?", (kimlik,))
                return 200, {"tamam": True}
        finally:
            conn.close()

    # ---- gün saatleri
    if kok == "saatler" and yontem == "PUT":
        conn = baglan()
        try:
            with conn:
                for satir in govde.get("saatler", []):
                    conn.execute(
                        "UPDATE gun_saatleri SET aktif=?, baslangic=?, bitis=? WHERE gun=?",
                        (1 if satir.get("aktif") else 0,
                         sayi(satir.get("baslangic"), 540),
                         sayi(satir.get("bitis"), 1260),
                         sayi(satir.get("gun"))),
                    )
            return 200, {"tamam": True}
        finally:
            conn.close()

    # ---- ayarlar
    if kok == "ayarlar" and yontem == "PUT":
        conn = baglan()
        try:
            with conn:
                for anahtar, deger in govde.items():
                    conn.execute(
                        "INSERT INTO ayarlar (anahtar, deger) VALUES (?,?) "
                        "ON CONFLICT(anahtar) DO UPDATE SET deger=excluded.deger",
                        (metin(anahtar, 40), metin(deger, 40)),
                    )
            return 200, {"tamam": True}
        finally:
            conn.close()

    # ---- dersler
    if kok == "dersler":
        conn = baglan()
        try:
            if yontem == "POST":
                tarih = metin(govde.get("tarih"), 10)
                ogrenci = sayi(govde.get("ogrenci"), 0)
                if not tarih or not ogrenci:
                    return 400, {"hata": "Tarih ve öğrenci gerekli."}
                with conn:
                    imlec = conn.execute(
                        "INSERT INTO dersler (tarih, baslangic, sure, ogrenci, konu, durum) "
                        "VALUES (?,?,?,?,?,?)",
                        (tarih, sayi(govde.get("baslangic")), sayi(govde.get("sure"), 60),
                         ogrenci, metin(govde.get("konu"), 200),
                         metin(govde.get("durum"), 20) or "planli"),
                    )
                return 200, {"id": imlec.lastrowid}

            if yontem == "PUT" and kimlik:
                with conn:
                    conn.execute(
                        "UPDATE dersler SET tarih=?, baslangic=?, sure=?, ogrenci=?, konu=?, durum=? "
                        "WHERE id=?",
                        (metin(govde.get("tarih"), 10), sayi(govde.get("baslangic")),
                         sayi(govde.get("sure"), 60), sayi(govde.get("ogrenci")),
                         metin(govde.get("konu"), 200),
                         metin(govde.get("durum"), 20) or "planli", kimlik),
                    )
                return 200, {"tamam": True}

            if yontem == "DELETE" and kimlik:
                with conn:
                    conn.execute("DELETE FROM dersler WHERE id=?", (kimlik,))
                return 200, {"tamam": True}
        finally:
            conn.close()

    # ---- çalışma planı (öğrenciye özel, haftaya bağlı değil)
    if kok == "plan":
        conn = baglan()
        try:
            if yontem == "GET":
                ogrenci = sayi((sorgu.get("ogrenci") or ["0"])[0], 0)
                satirlar = [dict(r) for r in conn.execute(
                    "SELECT * FROM plan_dersleri WHERE ogrenci = ? "
                    "ORDER BY gun, baslangic", (ogrenci,)
                ).fetchall()]
                return 200, {"plan": satirlar}

            if yontem == "POST":
                ogrenci = sayi(govde.get("ogrenci"), 0)
                ders = metin(govde.get("ders"), 60)
                if not ogrenci or not ders:
                    return 400, {"hata": "Öğrenci ve ders adı gerekli."}
                with conn:
                    imlec = conn.execute(
                        "INSERT INTO plan_dersleri (ogrenci, gun, baslangic, sure, ders, konu) "
                        "VALUES (?,?,?,?,?,?)",
                        (ogrenci, sayi(govde.get("gun")), sayi(govde.get("baslangic")),
                         sayi(govde.get("sure"), 60), ders, metin(govde.get("konu"), 200)),
                    )
                return 200, {"id": imlec.lastrowid}

            if yontem == "PUT" and kimlik:
                ders = metin(govde.get("ders"), 60)
                if not ders:
                    return 400, {"hata": "Ders adı boş olamaz."}
                with conn:
                    conn.execute(
                        "UPDATE plan_dersleri SET gun=?, baslangic=?, sure=?, ders=?, konu=? "
                        "WHERE id=?",
                        (sayi(govde.get("gun")), sayi(govde.get("baslangic")),
                         sayi(govde.get("sure"), 60), ders,
                         metin(govde.get("konu"), 200), kimlik),
                    )
                return 200, {"tamam": True}

            if yontem == "DELETE" and kimlik:
                with conn:
                    conn.execute("DELETE FROM plan_dersleri WHERE id=?", (kimlik,))
                return 200, {"tamam": True}
        finally:
            conn.close()

    # ---- ödeme işaretleme
    if kok == "odeme" and yontem == "PUT":
        hafta = pazartesi(metin(govde.get("hafta"), 10)).isoformat()
        ogrenci = sayi(govde.get("ogrenci"), 0)
        odendi = 1 if govde.get("odendi") else 0
        if not ogrenci:
            return 400, {"hata": "Öğrenci gerekli."}
        conn = baglan()
        try:
            with conn:
                if odendi:
                    conn.execute(
                        "INSERT INTO odemeler (hafta, ogrenci, odendi, tarih) "
                        "VALUES (?,?,1,datetime('now','localtime')) "
                        "ON CONFLICT(hafta, ogrenci) DO UPDATE SET "
                        "odendi = 1, tarih = excluded.tarih",
                        (hafta, ogrenci),
                    )
                else:
                    conn.execute(
                        "DELETE FROM odemeler WHERE hafta = ? AND ogrenci = ?",
                        (hafta, ogrenci),
                    )
            return 200, {"tamam": True}
        finally:
            conn.close()

    # ---- haftayı sıfırla
    if kok == "hafta-sifirla" and yontem == "POST":
        tumu = bool(govde.get("tumu"))
        conn = baglan()
        try:
            with conn:
                if tumu:
                    silinen = conn.execute("DELETE FROM dersler").rowcount
                    conn.execute("DELETE FROM odemeler")
                else:
                    pzt = pazartesi(metin(govde.get("hafta"), 10))
                    son = (pzt + timedelta(days=6)).isoformat()
                    silinen = conn.execute(
                        "DELETE FROM dersler WHERE tarih BETWEEN ? AND ?",
                        (pzt.isoformat(), son),
                    ).rowcount
                    conn.execute(
                        "DELETE FROM odemeler WHERE hafta = ?", (pzt.isoformat(),)
                    )
            return 200, {"tamam": True, "adet": silinen}
        finally:
            conn.close()

    # ---- haftayı kopyala
    if kok == "hafta-kopyala" and yontem == "POST":
        kaynak = pazartesi(metin(govde.get("kaynak"), 10))
        hedef = pazartesi(metin(govde.get("hedef"), 10))
        if kaynak == hedef:
            return 400, {"hata": "Kaynak ve hedef hafta aynı."}
        fark = (hedef - kaynak).days
        conn = baglan()
        try:
            satirlar = conn.execute(
                "SELECT * FROM dersler WHERE tarih BETWEEN ? AND ?",
                (kaynak.isoformat(), (kaynak + timedelta(days=6)).isoformat()),
            ).fetchall()
            with conn:
                conn.execute(
                    "DELETE FROM dersler WHERE tarih BETWEEN ? AND ?",
                    (hedef.isoformat(), (hedef + timedelta(days=6)).isoformat()),
                )
                for s in satirlar:
                    yeni = (date.fromisoformat(s["tarih"]) + timedelta(days=fark)).isoformat()
                    conn.execute(
                        "INSERT INTO dersler (tarih, baslangic, sure, ogrenci, konu, durum) "
                        "VALUES (?,?,?,?,?,'planli')",
                        (yeni, s["baslangic"], s["sure"], s["ogrenci"], s["konu"]),
                    )
            return 200, {"tamam": True, "adet": len(satirlar)}
        finally:
            conn.close()

    return 404, {"hata": "Bilinmeyen istek."}


# ---------------------------------------------------------------- HTTP

class Sunucu(BaseHTTPRequestHandler):
    server_version = "DersProgrami/1.0"

    def log_message(self, bicim, *args):
        pass  # konsolu temiz tut

    # -- ortak

    def _json(self, kod, veri):
        govde = json.dumps(veri, ensure_ascii=False).encode("utf-8")
        self.send_response(kod)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(govde)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(govde)

    def _govde_oku(self):
        uzunluk = sayi(self.headers.get("Content-Length"), 0)
        if uzunluk <= 0:
            return {}
        try:
            return json.loads(self.rfile.read(uzunluk).decode("utf-8")) or {}
        except (ValueError, UnicodeDecodeError):
            return {}

    def _dosya(self, yol):
        ad = "index.html" if yol in ("/", "") else yol.lstrip("/")
        tam = os.path.normpath(os.path.join(WEB, ad))
        if not tam.startswith(WEB) or not os.path.isfile(tam):
            self.send_error(404, "Bulunamadi")
            return
        tur = mimetypes.guess_type(tam)[0] or "application/octet-stream"
        if tur.startswith("text/") or tur in ("application/javascript", "image/svg+xml"):
            tur += "; charset=utf-8"
        with open(tam, "rb") as f:
            icerik = f.read()
        self.send_response(200)
        self.send_header("Content-Type", tur)
        self.send_header("Content-Length", str(len(icerik)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(icerik)

    def _yonlendir(self, yontem):
        ayristir = urlparse(self.path)
        if ayristir.path.startswith("/api/"):
            try:
                kod, veri = api(ayristir.path, yontem, self._govde_oku(),
                                parse_qs(ayristir.query))
            except sqlite3.Error as hata:
                kod, veri = 500, {"hata": "Veritabanı hatası: %s" % hata}
            self._json(kod, veri)
        elif yontem == "GET":
            self._dosya(ayristir.path)
        else:
            self.send_error(404, "Bulunamadi")

    def do_GET(self):
        self._yonlendir("GET")

    def do_POST(self):
        self._yonlendir("POST")

    def do_PUT(self):
        self._yonlendir("PUT")

    def do_DELETE(self):
        self._yonlendir("DELETE")


def calistir():
    veritabanini_hazirla()
    adres = ("127.0.0.1", PORT)
    try:
        httpd = ThreadingHTTPServer(adres, Sunucu)
    except OSError:
        print("\n  Port %d meşgul. Uygulama zaten açık olabilir." % PORT)
        print("  Tarayıcıdan http://localhost:%d adresini deneyin.\n" % PORT)
        sys.exit(1)

    adres_metni = "http://localhost:%d" % PORT
    print("\n  ┌───────────────────────────────────────────┐")
    print("  │  DERS PROGRAMI çalışıyor   @keykitmedia   │")
    print("  │  %-37s    │" % adres_metni)
    print("  │  Kapatmak için:  Ctrl + C                 │")
    print("  └───────────────────────────────────────────┘")
    print("  Veritabanı: %s\n" % DB_PATH)

    if "--tarayicisiz" not in sys.argv:
        threading.Timer(0.8, lambda: webbrowser.open(adres_metni)).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n  Kapatıldı. Verileriniz ders.db dosyasında güvende.\n")
        httpd.server_close()


if __name__ == "__main__":
    calistir()
