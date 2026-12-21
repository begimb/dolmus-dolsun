#!/usr/bin/env python3
"""Çalışırken yalnız değişen kodun etkilediği testleri seçer ve koşar (Begim, 22.12.2026).

  python3 scripts/etkilenen_testler.py            seçilen testleri ve nedenlerini yazar
  python3 scripts/etkilenen_testler.py --kos      seçer ve koşar
  ... --taban <commit>   neye göre değişen (varsayılan: ana daldan ayrıldığı yer + kaydedilmemiş değişiklikler)
  ... --paket web        yalnız bir test paketi (scripts/test-secim.json'daki adlar)
  ... --json             makine okusun

main'e almadan ve yayından önce bunun yerine BÜTÜN testler koşar (CLAUDE.md, "Hangi testler ne zaman").

Seçim: Graphify haritası (graphify-out/graph.json) + düz metin araması; ikisinin birleşimi alınır, çünkü harita eksik
bağ verebilir. Emin olunamayan yerde (harita yok, derleme ayarı değişti, seçim çok geniş) paketin tamamı koşar.
Aynı dosya Nivo, Tokala, Dolmuş Dolsun ve AI Yönetişim depolarındadır; depoya özel her şey test-secim.json'dadır.
Test: python3 scripts/test_etkilenen_testler.py
"""
import argparse, bisect, collections, fnmatch, json, os, re, shutil, subprocess, sys

KIMLIK = re.compile(r"[A-Za-z_]\w*")
JS = (".ts", ".tsx", ".js", ".mjs", ".cjs", ".jsx")
# import x from "./y" · export * from "./y" · import "./y" · import("./y") · require("./y") · new URL("./y", import.meta.url)
JS_ICE = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*|\bnew\s+URL\s*\(\s*)["'`](\.{1,2}/[^"'`]+)["'`]""")
# Bir klasörü baştan sona okuyan test hangi dosyadan etkileneceğini adıyla söylemez: paketi tetikleyen her değişiklikte koşar.
TARAYAN = re.compile(r"readdirSync|\breaddir\(|import\.meta\.glob|contentsOfDirectory|\.enumerator\(|globSync")
SWIFT_TUR = re.compile(r"^\s*(?:(?:public|private|fileprivate|internal|final|open|indirect|nonisolated|@\w+(?:\((?:[^()]|\([^()]*\))*\))?)\s+)*"
                       r"(struct|class|enum|actor|protocol|extension)\s+([A-Za-z_]\w*)")
SWIFT_UST = re.compile(r"^(?:(?:public|private|fileprivate|internal|final|@\w+(?:\((?:[^()]|\([^()]*\))*\))?)\s+)*"
                       r"(?:struct|class|enum|actor|extension)\s+([A-Za-z_]\w*)", re.M)
SWIFT_UYE = re.compile(r"\b(func|var|let|case|typealias)\s+`?([A-Za-z_]\w*)")


def git(*a):
    r = subprocess.run(["git", "-c", "core.quotepath=off", *a], capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"git {' '.join(a)}: {r.stderr.strip()}")
    return r.stdout


def ayrilma_yeri(dallar):
    """Dalın ayrıldığı yer; birden çok ana dal varsa (test-secim.json "taban") HEAD'e en yakını."""
    adaylar = []
    for d in dallar:
        r = subprocess.run(["git", "merge-base", "HEAD", d], capture_output=True, text=True)
        if r.returncode == 0:
            c = r.stdout.strip()
            adaylar.append((int(git("rev-list", "--count", c + "..HEAD")), c))
    if not adaylar:
        sys.exit(f"Ana dal bulunamadı ({', '.join(dallar)}): git fetch origin ya da --taban <commit> ver")
    return min(adaylar)[1]


def oku(yol):
    try:
        with open(yol, encoding="utf-8", errors="ignore") as f:
            return f.read()
    except OSError:
        return ""


def uyar(yol, desenler):
    """fnmatch'te * klasör ayracını da geçer: 'web/*.test.ts' alt klasörleri de kapsar."""
    return any(fnmatch.fnmatchcase(yol, d) for d in desenler)


def degisenler(taban):
    """{dosya: değişen satırlar (yeni hâlde)}; None = dosyanın tamamı (yeni ya da silinmiş)."""
    sonuc = {}
    dosya = None
    # --no-renames: taşınan dosyanın eski adı da listede kalsın (eski adı anan test seçilir).
    for s in git("diff", "--no-ext-diff", "--no-color", "--no-renames", "-U0", "--src-prefix=a/", "--dst-prefix=b/", taban).splitlines():
        if s.startswith("diff --git "):
            dosya = s.split(" b/", 1)[1]
            sonuc[dosya] = []
        elif s.startswith(("new file", "deleted file", "Binary files")):
            sonuc[dosya] = None
        elif s.startswith("@@") and sonuc.get(dosya) is not None:
            m = re.match(r"@@ -\S+ \+(\d+)(?:,(\d+))? @@", s)
            bas, adet = int(m[1]), int(m[2] or 1)
            sonuc[dosya] += range(bas, bas + max(adet, 1))
    for d in git("ls-files", "--others", "--exclude-standard").splitlines():
        sonuc[d] = None
    return sonuc


def harita_yukle():
    """Haritayı tazeler (değişiklik yoksa ~1 sn) ve okur; Graphify yoksa ya da harita çıkmazsa None."""
    g = shutil.which("graphify") or os.path.expanduser("~/.local/bin/graphify")
    if not os.path.exists(g):
        return None
    r = subprocess.run([g, "update", "."], capture_output=True, text=True)
    try:
        with open("graphify-out/graph.json", encoding="utf-8") as f:
            return None if r.returncode else json.load(f)
    except (OSError, ValueError):
        return None


class Harita:
    """Graphify haritasından iki ters bağ: dosyayı kim içe aktarıyor (JS), işlevi/türü kim kullanıyor (Swift)."""

    def __init__(self, g):
        self.dugum = {n["id"]: n for n in g["nodes"]}
        self.kullanan = collections.defaultdict(set)
        self.aktaran = collections.defaultdict(set)
        self.sahip = {}
        self.dosyada = collections.defaultdict(list)
        for i, n in self.dugum.items():
            m = re.match(r"L(\d+)", n.get("source_location") or "")
            if n.get("source_file") and m:
                self.dosyada[n["source_file"]].append((int(m[1]), i))
        for v in self.dosyada.values():
            v.sort()
        for b in g.get("links") or g.get("edges") or []:
            k, h, tur = b["source"], b["target"], b["relation"]
            if tur in ("contains", "method"):
                self.sahip[h] = k
                continue
            dk, dh = self.dosya(k), self.dosya(h)
            if tur in ("imports", "imports_from", "re_exports"):
                if dk and dh and dk != dh:
                    self.aktaran[dh].add(dk)
            else:
                self.kullanan[h].add(k)

    def dosya(self, i):
        return self.dugum.get(i, {}).get("source_file")

    def ad(self, i):
        return re.sub(r"\(.*", "", self.dugum[i].get("label", "")).lstrip(".")

    def etkilenen(self, bas):
        gorulen, sira = set(bas), list(bas)
        while sira:
            for y in self.kullanan[sira.pop()]:
                if y not in gorulen:
                    gorulen.add(y)
                    sira.append(y)
        return gorulen


class Secici:
    def __init__(self, ayar, harita, dosyalar, silinen=()):
        self.h = harita
        self.dosyalar = dosyalar
        self.silinen = set(silinen)   # silinen modülü hâlâ içe aktaranlar da etkilenir
        self._metin, self._kimlik = {}, {}
        self._turler_d = {}
        self.js_aktaran = None
        self.paketler = ayar["paketler"]

    def metin(self, d):
        if d not in self._metin:
            self._metin[d] = oku(d)
        return self._metin[d]

    def kimlik(self, d):
        if d not in self._kimlik:
            self._kimlik[d] = set(KIMLIK.findall(self.metin(d)))
        return self._kimlik[d]

    # -- JS / TypeScript: dosya düzeyinde içe aktarma zinciri
    def js_ters(self):
        if self.js_aktaran is None:
            self.js_aktaran = collections.defaultdict(set)
            var = set(self.dosyalar) | self.silinen
            for d in self.dosyalar:
                if not d.endswith(JS):
                    continue
                for y in JS_ICE.findall(self.metin(d)):
                    p = os.path.normpath(os.path.join(os.path.dirname(d), y.split("?")[0]))
                    govde = re.sub(r"\.(js|mjs|jsx)$", "", p)
                    for aday in [p, *(govde + e for e in (*JS, ".d.ts")), *(p + "/index" + e for e in JS)]:
                        if aday in var:
                            self.js_aktaran[aday].add(d)
            for d, kim in self.h.aktaran.items():
                self.js_aktaran[d] |= kim
        return self.js_aktaran

    def js_zincir(self, bas):
        ters, gorulen, sira = self.js_ters(), set(bas), list(bas)
        while sira:
            for y in ters[sira.pop()]:
                if y not in gorulen:
                    gorulen.add(y)
                    sira.append(y)
        return gorulen

    # -- Swift: içe aktarma yoktur; değişen satırların işlevi/türü → onu kullananlar → testler
    def swift_turler(self, d):
        """[(satır, girinti, ad, extension mı)]"""
        if d not in self._turler_d:
            self._turler_d[d] = [(i, len(s) - len(s.lstrip()), m[2], m[1] == "extension")
                                 for i, s in enumerate(self.metin(d).splitlines(), 1) for m in [SWIFT_TUR.match(s)] if m]
        return self._turler_d[d]

    def swift_uye(self, govde, n, ust):
        """n. satırın içinde kaldığı üye: (bildirim sözcüğü, ad, static mi). Girintisi `ust`tan derin en yakın dış bildirim."""
        sinir, bulunan = 10 ** 6, None
        for k in range(min(n, len(govde)) - 1, -1, -1):
            s = govde[k]
            g = len(s) - len(s.lstrip())
            if not s.strip() or g >= sinir:
                continue
            if g <= ust:
                break
            sinir = g
            m = SWIFT_UYE.search(s)
            if m:
                bulunan = (m[1], m[2], bool(re.search(r"\bstatic\b", s[:m.start()])))
        return bulunan

    def swift_kaynak(self, d, satirlar):
        """Değişen satırların içinde kaldığı harita düğümleri ve {(tür, üye, değer mi)}: "sabit" = static ya da dosya
        düzeyi değer, "ozellik" = nesne özelliği, "" = işlev."""
        govde = self.metin(d).splitlines()
        if satirlar is None:
            satirlar = range(1, len(govde) + 1)
        dugumler, adlar = set(), set()
        yer = [x for x in self.h.dosyada.get(d, []) if self.h.sahip.get(x[1])]
        dolu = set()
        for n in satirlar:             # boş satır (ör. silinen bloğun yeri): üstündeki dolu satırın içindedir
            n = min(n, len(govde))
            while n > 1 and not govde[n - 1].strip():
                n -= 1
            dolu.add(n)
        for n in sorted(dolu):
            k = bisect.bisect_right(yer, (n, "\uffff"))
            if k:
                dugumler.add(yer[k - 1][1])
            girinti = len(govde[n - 1]) - len(govde[n - 1].lstrip()) if 0 < n <= len(govde) else 0
            sinir = 10 ** 6
            for sat, g, ad, ek in reversed(self.swift_turler(d)):          # içten dışa saran türler
                if sat <= n and g < sinir and (g < girinti or sat == n):
                    uye = self.swift_uye(govde, n, g) if sinir == 10 ** 6 else None
                    sinir = g
                    # Başkasının türüne eklenti (extension Date): tür adı her yerde geçer, yalnız üyesi aranır.
                    adlar.add((None if ek and not self.bizim(ad) else ad, uye and uye[1],
                               "" if not uye or uye[0] == "func" else "sabit" if uye[2] or uye[0] == "case" else "ozellik"))
            if sinir == 10 ** 6:
                uye = self.swift_uye(govde, n, -1)       # dosya düzeyindeki işlev/sabit
                if uye:
                    adlar.add((None, uye[1], "" if uye[0] == "func" else "sabit"))
        return dugumler, adlar

    def swift_deger_yayilimi(self, degisen):
        """Haritada sabit ve özellikler (static let, var) yok: onları kullanan satırları metinden bulur. Sabitler
        zincirleme izlenir; nesne özelliklerinde tek adım (adları her yerde geçer, zincir bütün uygulamaya yayılır)."""
        ek, sira, gorulen = collections.defaultdict(set), [(d, s, True) for d, s in degisen.items()], set()
        kod = [d for d in self.dosyalar if d.endswith(".swift")]
        while sira:
            d, satirlar, ilk = sira.pop()
            for tur, uye, deger in self.swift_kaynak(d, satirlar)[1]:
                if not deger or (deger == "ozellik" and not ilk) or (tur, uye) in gorulen:
                    continue
                gorulen.add((tur, uye))
                tam = re.compile((r"\." if deger == "ozellik" else r"\b" + (re.escape(tur) + r"\." if tur else "")) + re.escape(uye) + r"\b")
                yalin = re.compile(r"\b" + re.escape(uye) + r"\b")
                for f in kod:
                    if uye not in self.kimlik(f) or (tur and tur not in self.kimlik(f)):
                        continue
                    ic = f == d or any(t[2] == tur for t in self.swift_turler(f))   # türün kendisi/eklentisi: yalın ad
                    yeni = {n for n, s in enumerate(self.metin(f).splitlines(), 1)
                            if (yalin if ic else tam).search(s) and not s.lstrip().startswith("//")} - ek[f]
                    if yeni:
                        ek[f] |= yeni
                        sira.append((f, yeni, False))
        return ek

    def bizim(self, tur):
        if not hasattr(self, "_turler"):
            self._turler = {m[2] for d in self.dosyalar if d.endswith(".swift")
                            for m in map(SWIFT_TUR.match, self.metin(d).splitlines()) if m and m[1] != "extension"}
        return tur in self._turler

    def swift_testleri(self, degisen, testler):
        neden = {}
        for d, satirlar in degisen.items():
            dugumler, adlar = self.swift_kaynak(d, satirlar)
            for t in testler - {d}:
                k = self.kimlik(t)
                for tur, uye, _ in adlar:
                    if (tur and tur in k) or (not tur and uye and uye in k):
                        neden.setdefault(t, f"{os.path.basename(d)} › {tur or uye}")
                        break
            self.swift_dolayli(d, dugumler, testler, neden)
        # Değişen bir sabiti/özelliği kullananlar: tür adı yetmez, tür + üye aranır (yoksa seçim gereksiz genişler)
        # (Dosyanın tamamı yeniyse gerekmez: onu kullanmaya başlayan satırlar zaten değişmiştir.)
        for f, satirlar in self.swift_deger_yayilimi({d: s for d, s in degisen.items() if s}).items():
            if f in testler:
                neden.setdefault(f, "değişen sabiti kullanıyor")
                continue
            dugumler, adlar = self.swift_kaynak(f, satirlar)
            for t in testler:
                k = self.kimlik(t)
                for tur, uye, _ in adlar:
                    if t not in neden and uye and uye in k and (not tur or tur in k):
                        neden[t] = f"{os.path.basename(f)} › {tur or ''}.{uye} (sabit)"
            self.swift_dolayli(f, dugumler, testler, neden)
        return neden

    def swift_dolayli(self, d, dugumler, testler, neden):
        """Değişeni çağıran işlevleri sınayan testler (harita)."""
        for i in self.h.etkilenen(dugumler) - dugumler:
            dosya = self.h.dosya(i)
            if dosya in testler:
                neden.setdefault(dosya, f"{os.path.basename(d)} (harita)")
                continue
            sahip = self.h.sahip.get(i)
            if not sahip or not dosya or not dosya.endswith(".swift"):
                continue
            tur, uye = self.h.ad(sahip), self.h.ad(i)
            if tur.endswith(".swift"):
                tur = uye
            for t in testler:
                if t not in neden and tur in self.kimlik(t) and uye in self.kimlik(t):
                    neden[t] = f"{os.path.basename(d)} → {tur}.{uye}"

    def sec(self, p, degisen):
        """(koşacak testler {test: neden}, hepsi mi?, not). Paket etkilenmediyse boş."""
        testler = [d for d in self.dosyalar if uyar(d, p["testler"])]
        if not testler:
            return {}, False, "bu pakette henüz test yok"
        alan = {d: s for d, s in degisen.items() if uyar(d, p["alan"]) and not uyar(d, p.get("alan_disi", []))}
        for d in degisen:
            if uyar(d, p.get("hepsi", [])):
                return dict.fromkeys(testler, d), True, f"{d} değişti: paketin tamamı"
        kume = set(testler)
        neden = {d: "testin kendisi değişti" for d in degisen if d in kume}
        # Dosyayı adıyla okuyan testler (karşılaştırma testleri, JSON/SQL/HTML/kaynak dosyaları); her uzantı, her klasör
        aynalar = {}
        for d in degisen:
            ad = os.path.basename(d)
            govde = os.path.splitext(ad)[0]
            if ad in ("CLAUDE.md", "README.md"):   # yorumlarda anılır, test okumaz
                continue
            kaynak = not d.endswith((*JS, ".swift", ".md"))
            for t in testler:
                m = self.metin(t)
                if ad in m or (kaynak and re.search(r"[\"'`/]" + re.escape(govde) + r"[\"'`.]", m)):
                    neden.setdefault(t, ad)
            if kaynak and p["tur"] == "swift" and d in alan:
                for s in self.dosyalar:   # Bundle kaynağını okuyan Swift dosyası değişmiş sayılır
                    if s.endswith(".swift") and s not in kume and f'"{govde}"' in self.metin(s):
                        aynalar[s] = None
        if p["tur"] == "swift":
            # Değişen test dosyası da kaynaktır: yardımcılarını başka testler kullanabilir. aynalar sonda: tamamı değişmiş sayılır.
            kod = {**{d: s for d, s in alan.items() if d.endswith(".swift")}, **aynalar}
            for t, n in self.swift_testleri(kod, kume).items():
                neden.setdefault(t, n)
        else:
            for d in degisen:
                for t in self.js_zincir([d]) & kume:
                    neden.setdefault(t, os.path.basename(d))
        if not neden and not alan:
            return {}, False, "etkilenmedi"
        if p.get("hep_hepsi"):
            return dict.fromkeys(testler, "paket kısa"), True, "paket kısa: tamamı"
        her = re.compile(p["her_zaman"]) if p.get("her_zaman") else None
        for t in testler:
            if t in neden:
                continue
            if her and (her.search(t) or her.search(self.metin(t))):
                neden[t] = p.get("her_zaman_adi", "her zaman")
            elif TARAYAN.search(self.metin(t)):
                neden[t] = "klasör tarayan test"
        if len(neden) >= 0.8 * len(testler):
            return dict.fromkeys(testler, "geniş etki"), True, "değişiklik neredeyse her testi etkiliyor: tamamı"
        return neden, False, ""


def swift_adlari(metin):
    """-only-testing için: dosyadaki test türleri (içinde @Test olan üst düzey türler) ve türsüz @Test işlevleri."""
    ust = [(m.start(), m[1]) for m in SWIFT_UST.finditer(metin)]
    adlar = []
    for m in re.finditer(r"^([ \t]*)@Test\b", metin, re.M):
        onceki = [ad for yer, ad in ust if yer < m.start()]
        if m[1] and onceki:
            ad = onceki[-1]
        else:
            f = re.compile(r"\bfunc\s+`?(\w+)`?\s*\(([^)]*)\)").search(metin, m.end())
            etiket = "".join(x.split(":")[0].split()[0] + ":" for x in f[2].split(",")) if f and f[2].strip() else ""
            ad = f"{f[1]}({etiket})" if f else None
        if ad and ad not in adlar:
            adlar.append(ad)
    # XCTest: @Test yok, XCTestCase türleri
    adlar += [a for a in re.findall(r"^(?:final\s+)?class\s+(\w+)\s*:\s*XCTestCase", metin, re.M) if a not in adlar]
    return adlar


def komut(p, secilen, hepsi):
    if hepsi:
        return p["kos_hepsi"]
    if p["tur"] == "swift":
        ek = [a for t in secilen for a in swift_adlari(oku(t))]
    else:
        ek = [os.path.relpath(t, p.get("klasor", ".")) for t in secilen]
    return p["kos"] + ek


def main():
    ap = argparse.ArgumentParser(description="Değişen kodun etkilediği testleri seçer.")
    ap.add_argument("--kos", action="store_true")
    ap.add_argument("--taban")
    ap.add_argument("--paket", action="append")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    os.chdir(git("rev-parse", "--show-toplevel").strip())
    with open("scripts/test-secim.json", encoding="utf-8") as f:
        ayar = json.load(f)
    bilinen = [p["ad"] for p in ayar["paketler"]]
    for x in a.paket or []:
        if x not in bilinen:
            sys.exit(f"Bilinmeyen paket: {x} ({', '.join(bilinen)})")
    taban = git("rev-parse", "--verify", a.taban + "^{commit}").strip() if a.taban else ayrilma_yeri(ayar.get("taban", ["origin/main"]))
    degisen = degisenler(taban)
    if not degisen:
        print("SONUÇ: değişiklik yok, koşacak test yok")
        return 0
    g = harita_yukle()
    dosyalar = [d for d in git("ls-files", "--cached", "--others", "--exclude-standard").splitlines() if os.path.isfile(d)]
    s = Secici(ayar, Harita(g or {"nodes": [], "links": []}), sorted(set(dosyalar)),
               [d for d in degisen if not os.path.isfile(d)])
    if not g:
        print("Uyarı: Graphify haritası yok; etkilenen paketlerin tamamı koşacak.", file=sys.stderr)
    planlar = []
    for p in ayar["paketler"]:
        if a.paket and p["ad"] not in a.paket:
            continue
        secilen, hepsi, not_ = s.sec(p, degisen)
        if secilen and not g and not hepsi:
            secilen, hepsi, not_ = {d: "harita yok" for d in s.dosyalar if uyar(d, p["testler"])}, True, "harita yok: tamamı"
        toplam = sum(uyar(d, p["testler"]) for d in s.dosyalar)
        planlar.append((p, secilen, hepsi, not_, toplam))
    if a.json:
        print(json.dumps({p["ad"]: {"secilen": sec, "hepsi": h, "not": n, "toplam": t} for p, sec, h, n, t in planlar},
                         ensure_ascii=False, indent=1))
        return 0
    print(f"Değişen dosya: {len(degisen)} (taban {taban[:8]})")
    for p, secilen, hepsi, not_, toplam in planlar:
        print(f"== {p['ad']}: {len(secilen)}/{toplam} test dosyası{' · ' + not_ if not_ else ''}")
        if not hepsi:
            for t, n in sorted(secilen.items()):
                print(f"   {os.path.basename(t)}  ← {n}")
    if not a.kos:
        return 0
    ortam = {**os.environ, **ayar.get("ortam", {})}
    kalan, atlanan = [], []
    for p, secilen, hepsi, _, _ in planlar:
        if not secilen:
            continue
        if p.get("gerekli") and subprocess.run(p["gerekli"], shell=True, capture_output=True).returncode:
            atlanan.append(f"{p['ad']} ({p['gerekli_not']})")
            continue
        print(f"== {p['ad']} koşuyor", flush=True)
        k = p.get("klasor", ".")
        if p["tur"] == "js" and os.path.isfile(k + "/package-lock.json") and not os.path.isdir(k + "/node_modules"):
            if subprocess.run(["npm", "ci", "--no-audit", "--no-fund"], cwd=k, stdout=subprocess.DEVNULL).returncode:
                kalan.append(p["ad"] + " (npm ci)")
                continue
        if subprocess.run(komut(p, sorted(secilen), hepsi), cwd=k, env=ortam).returncode:
            kalan.append(p["ad"])
    if atlanan:
        print("KOŞMADI: " + ", ".join(atlanan))
    print("SONUÇ: " + (f"kaldı: {', '.join(kalan)}" if kalan else "etkilenen testler geçti" + (" (koşmayan paket var)" if atlanan else "")
                       + "; main'den önce tüm testler koşmalı"))
    return 1 if kalan else 0


if __name__ == "__main__":
    sys.exit(main())
