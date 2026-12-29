# Araçların 3B çizimi (Blender, ücretsiz)

Araçlar Blender'ın Python modülüyle (`pip install bpy`, Python 3.13) modellenip üstten çizilir,
konturlanır ve WebP olarak `source/game.html` içindeki `VSPR` tablosuna gömülür.
Görsel, SVG'nin `viewBox="-6 -8 W+12 H+14"` alanıyla birebir örtüşür; tabela, numara, koltuklar,
kilit ve süs (skin) hâlâ SVG olarak üstte çizilir. `VSPR`'de olmayan araç eski SVG çizimiyle gelir.

    python3.13 -m venv /tmp/bv && /tmp/bv/bin/pip install bpy pillow
    /tmp/bv/bin/python scripts/blender/araclar.py -- /tmp/out 3,4,6,8 e8262d,1f6fe5,ffc61a,22a447,8b3ff0,ff4fae,8a94a3
    python3 scripts/blender/kontur.py /tmp/out /tmp/outp   # koyu kontur + yumuşak gölge
    # sonra /tmp/outp/*.png -> %75 küçült -> WebP q80 -> VSPR['<tip>_<renk no | h>']
Kaynak ayrıntı: Kilim'in hattı `oyunlar/kilim/cizim3b/` (PR 45).

Yolcular: `scripts/blender/yolcular.py` (PSPR), sinirli yolcular: `scripts/blender/kizgin.py` (ASPR); aynı kontur adımı.
Dükkân yolcuları da `yolcular.py` ile (5. argüman paket listesi), araçta oturanlar `oturan.py` (SSPR).
Garaj/açılıştaki yandan araç: `yandan_arac.py` (VVAN: gölge=multiply, parıltı=screen, detay katmanı; boya rengi SVG yolundan).
Şoför: `sofor.py` (DRV: gövde gölge/parıltı + kafa + bıyık + gözlük + şapka katmanları; kıyafet deseni SVG).
Sandık ve güçlendiriciler: `nesneler.py` (NSPR).

Şoför kafaları `WHO` sözlüğünde (k/e + ks sarışın, kk kızıl, ee kıvırcık, d dede); kadın kafası `lady_head`: şapkalı hâlde de uzun saç ve kâkül çizilir.
Yolcu paketlerine `doktor`, `itfaiye` eklendi (renk kodu görünür kalsın diye önlük açık, kask güzergâh renginde).
