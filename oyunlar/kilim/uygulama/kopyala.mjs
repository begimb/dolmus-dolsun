// Oyunun web dosyalarını uygulama kabuğuna (www/) kopyalar. Kaynak bir üst klasördür, www/ elle değiştirilmez.
import { cp, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
const kok = import.meta.dirname, www = join(kok, 'www');
await rm(www, { recursive: true, force: true }); await mkdir(www);
for (const d of ['index.html', 'motor.js', 'dukkan.js', 'karakter.js', 'bolumler.js', 'cizim.js', 'oyun.js', 'fonts']) await cp(join(kok, '..', d), join(www, d), { recursive: true });
