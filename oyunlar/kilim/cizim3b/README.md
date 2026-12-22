# 3B çizim hattı

Kilim'in resimleri burada modellenir (Blender'ın Python kitaplığı `bpy`, Cycles, ekran kartı gerekmez, ücretsiz). Diğer oyunlarda da kullanılabilir: `ortak.py` malzeme, ışık ve şekilleri verir.

```
python3 -m venv /tmp/bv && /tmp/bv/bin/pip install bpy numpy pillow
/tmp/bv/bin/python makara.py /tmp/o      # makaralar (63 resim, 5 dk)
/tmp/bv/bin/python nesne.py /tmp/o       # ilmek, tezgâh, raf, sandık, duvar, düğme, pencere, yıldız
/tmp/bv/bin/python kedi.py /tmp/o        # kedi; simge: kedi.py /tmp/o simge
/tmp/bv/bin/python paket.py /tmp/o       # hepsini ../g/ klasörüne WebP olarak koyar (1 MB)
```

Tek parça için adını yazmak yeter: `nesne.py /tmp/o boncuk raf`.
