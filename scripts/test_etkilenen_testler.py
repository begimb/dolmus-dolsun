#!/usr/bin/env python3
"""etkilenen_testler.py'nin testi: küçük sahte bir depoda doğru testleri seçiyor mu.  python3 scripts/test_etkilenen_testler.py"""
import json, os, re, subprocess, sys, tempfile, unittest

sys.dont_write_bytecode = True   # __pycache__ depoya düşmesin
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import etkilenen_testler as e

JS = {"ad": "web", "tur": "js", "testler": ["web/*.test.ts"], "alan": ["web/*"], "alan_disi": ["*.md"],
      "hepsi": ["web/package.json"], "her_zaman": "/alarm/", "kos": ["t"], "kos_hepsi": ["t"]}
SW = {"ad": "ios", "tur": "swift", "testler": ["T/*Tests.swift"], "alan": ["App/*", "T/*"],
      "her_zaman": r"\bDoz\b", "kos": ["r"], "kos_hepsi": ["r"]}
DOSYALAR = {
    "web/a.ts": "export const a = 1;", "web/b.ts": "import { a } from './a';", "web/c.ts": "export const c = 1;",
    "web/b.test.ts": "import './b';", "web/c.test.ts": "const m = await import('./c.js');",
    "web/alarm/x.test.ts": "import './y';", "web/tara.test.ts": "readdirSync('.')",
    "web/kardes.test.ts": "readFileSync('../App/Sabit.swift')", "web/bos1.test.ts": "", "web/bos2.test.ts": "", "web/bos3.test.ts": "",
    "App/Sabit.swift": "enum Sabit {\n    static let alt = 70\n}\n",
    "App/Hesap.swift": "struct Hesap {\n    func topla() -> Int {\n        1\n    }\n}\nstruct Baska {\n    func x() {}\n}\n",
    "App/Ekran.swift": "struct Ekran {\n    func ciz() { Hesap().topla() }\n}\n",
    "App/Ek.swift": "extension Date {\n    func geceMi() -> Bool { true }\n}\n",
    "App/Oku.swift": 'struct Oku {\n    let d = ac("sablon")\n}\n', "App/sablon.json": "{}",
    "T/HesapTests.swift": "struct HesapTests {\n    @Test func a() { Hesap() }\n}\n",
    "T/BaskaTests.swift": "struct BaskaTests {\n    @Test func a() { Baska() }\n}\n",
    "T/EkranTests.swift": "struct EkranTests {\n    @Test func a() { Ekran().ciz() }\n}\n",
    "T/TarihTests.swift": "struct TarihTests {\n    @Test func a() { Date().geceMi() }\n}\n",
    "T/SaatTests.swift": "struct SaatTests {\n    @Test func a() { Date() }\n}\n",
    "T/OkuTests.swift": "struct OkuTests {\n    @Test func a() { Oku() }\n}\n",
    "T/DozTests.swift": "struct DozTests {\n    @Test func a() { Doz() }\n}\n",
    "App/Esik.swift": "enum Esik {\n    static let alt = 62\n    static let ust = 180\n}\n",
    "App/Oneri.swift": "struct Oneri {\n    static let sinir = Esik.alt\n    func ver() -> Int {\n        Self.sinir\n    }\n}\n",
    "T/OneriTests.swift": "struct OneriTests {\n    @Test func a() { Oneri().ver() }\n}\n",
    "T/YardimTests.swift": "struct YardimTests {\n    static let sahte = 1\n}\n",
    "T/YardimKullananTests.swift": "struct YardimKullananTests {\n    @Test func a() { YardimTests.sahte }\n}\n",
    "T/Bos1Tests.swift": "", "T/Bos2Tests.swift": "",
}
# Hesap.topla'yı Ekran.ciz çağırıyor
HARITA = {"nodes": [
    {"id": "fH", "label": "Hesap.swift", "source_file": "App/Hesap.swift", "source_location": "L1"},
    {"id": "H", "label": "Hesap", "source_file": "App/Hesap.swift", "source_location": "L1"},
    {"id": "Ht", "label": ".topla()", "source_file": "App/Hesap.swift", "source_location": "L2"},
    {"id": "B", "label": "Baska", "source_file": "App/Hesap.swift", "source_location": "L6"},
    {"id": "fE", "label": "Ekran.swift", "source_file": "App/Ekran.swift", "source_location": "L1"},
    {"id": "E", "label": "Ekran", "source_file": "App/Ekran.swift", "source_location": "L1"},
    {"id": "Ec", "label": ".ciz()", "source_file": "App/Ekran.swift", "source_location": "L2"},
], "links": [
    {"source": "fH", "target": "H", "relation": "contains"}, {"source": "H", "target": "Ht", "relation": "method"},
    {"source": "fH", "target": "B", "relation": "contains"},
    {"source": "fE", "target": "E", "relation": "contains"}, {"source": "E", "target": "Ec", "relation": "method"},
    {"source": "Ec", "target": "Ht", "relation": "calls"},
]}


class DepoAyari(unittest.TestCase):
    """Bu deponun test-secim.json'ı: her seferinde koşması gereken testler gerçekten yakalanıyor mu."""

    def test_her_zaman_ornekleri(self):
        kok = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        with open(os.path.join(kok, "scripts/test-secim.json"), encoding="utf-8") as f:
            ayar = json.load(f)
        for p in ayar["paketler"]:
            for t in p.get("her_zaman_ornek", []):
                metin = e.oku(os.path.join(kok, t))
                self.assertTrue(metin and e.uyar(t, p["testler"]), t + " yok")
                self.assertTrue(re.search(p["her_zaman"], t) or re.search(p["her_zaman"], metin), t)


class Secim(unittest.TestCase):
    def setUp(self):
        self.eski = os.getcwd()
        self.d = tempfile.TemporaryDirectory()
        os.chdir(self.d.name)
        for y, m in DOSYALAR.items():
            os.makedirs(os.path.dirname(y), exist_ok=True)
            with open(y, "w") as f:
                f.write(m)

    def tearDown(self):
        os.chdir(self.eski)
        self.d.cleanup()

    def sec(self, p, degisen):
        s = e.Secici({"paketler": [p]}, e.Harita(HARITA), [d for d in sorted(DOSYALAR) if os.path.isfile(d)],
                     [d for d in degisen if not os.path.isfile(d)])
        return {os.path.basename(t).split(".")[0] for t in s.sec(p, degisen)[0]}

    def test_js_zinciri_guvenlik_ve_klasor_tarayan(self):
        self.assertEqual(self.sec(JS, {"web/a.ts": [1]}), {"b", "x", "tara"})
        self.assertEqual(self.sec(JS, {"web/c.ts": [1]}), {"c", "x", "tara"})

    def test_baska_dildeki_dosyayi_adiyla_okuyan_test(self):
        self.assertIn("kardes", self.sec(JS, {"App/Sabit.swift": [2]}))

    def test_ilgisiz_degisiklik_paketi_kosturmaz(self):
        self.assertEqual(self.sec(JS, {"docs/x.md": [1]}), set())
        self.assertEqual(self.sec(JS, {"web/README.md": [1]}), set())
        self.assertEqual(self.sec(SW, {"web/a.ts": [1]}), set())

    def test_ayar_dosyasi_hepsini_kosturur(self):
        self.assertEqual(len(self.sec(JS, {"web/package.json": [1]})), 8)

    def test_swift_yalniz_degisen_tur_ve_onu_cagiran(self):
        self.assertEqual(self.sec(SW, {"App/Hesap.swift": [3]}), {"HesapTests", "EkranTests", "DozTests"})
        self.assertEqual(self.sec(SW, {"App/Hesap.swift": [7]}), {"BaskaTests", "DozTests"})

    def test_swift_hazir_ture_eklenti_yalniz_uyesiyle(self):
        self.assertEqual(self.sec(SW, {"App/Ek.swift": [2]}), {"TarihTests", "DozTests"})

    def test_swift_kaynak_dosyasi_onu_okuyan_turle(self):
        self.assertEqual(self.sec(SW, {"App/sablon.json": None}), {"OkuTests", "DozTests"})

    def test_swift_kaynak_dosyasi_ve_okuyani_birlikte(self):
        self.assertEqual(self.sec(SW, {"App/sablon.json": None, "App/Oku.swift": [3]}), {"OkuTests", "DozTests"})

    def test_swift_sabit_baska_tur_uzerinden(self):
        self.assertEqual(self.sec(SW, {"App/Esik.swift": [2]}), {"OneriTests", "DozTests"})
        self.assertEqual(self.sec(SW, {"App/Esik.swift": [3]}), {"DozTests"})

    def test_swift_bos_satir_ust_uyeyi_dosya_duzeyi_saymaz(self):
        with open("App/Esik.swift", "a") as f:
            f.write("\n")
        with open("T/Bos1Tests.swift", "w") as f:
            f.write("struct Bos1Tests { let ust = 1 }")
        self.assertEqual(self.sec(SW, {"App/Esik.swift": [5]}), {"DozTests"})

    def test_swift_test_dosyasindaki_yardimci(self):
        self.assertEqual(self.sec(SW, {"T/YardimTests.swift": [2]}), {"YardimTests", "YardimKullananTests", "DozTests"})

    def test_js_silinen_modulu_ice_aktaran(self):
        os.remove("web/c.ts")
        self.assertIn("c", self.sec(JS, {"web/c.ts": None}))

    def test_silinen_dosya_hata_vermez(self):
        self.assertEqual(self.sec(SW, {"App/Yok.swift": None}), {"DozTests"})

    def test_swift_test_adlari(self):
        self.assertEqual(e.swift_adlari(
            "@Suite(.language(.tr)) struct ATests {\n  @Test func x() {}\n}\nstruct Yardimci {}\n"
            "@MainActor final class BTests {\n  @Test(.disabled()) func y() {}\n}\n@Test func tek() {}\n"
            "@Test(arguments: [1]) func cok(_ a: Int, b: Int) {}\n"), ["ATests", "BTests", "tek()", "cok(_:b:)"])

    def test_degisenler_satir_yeni_ve_silinen(self):
        g = lambda *a: subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", *a], check=True, capture_output=True)
        g("init", "-q"); g("add", "-A"); g("commit", "-qm", "1")
        with open("App/Hesap.swift", "a") as f:
            f.write("// son\n")
        with open("yeni.ts", "w") as f:
            f.write("x")
        os.remove("web/c.ts")
        self.assertEqual(e.degisenler("HEAD"), {"App/Hesap.swift": [9], "yeni.ts": None, "web/c.ts": None})


if __name__ == "__main__":
    unittest.main()
