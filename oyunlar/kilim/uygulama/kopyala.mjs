// Oyunun web dosyalarını uygulama kabuğuna (www/) kopyalar. Kaynak bir üst klasördür, www/ elle değiştirilmez.
import { cp, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
const kok = import.meta.dirname, www = join(kok, 'www');
await rm(www, { recursive: true, force: true }); await mkdir(www);
for (const d of ['index.html', 'motor.js', 'bolumler.js', 'meydan.js', 'dukkan.js', 'karakter.js', 'cizim.js', 'oyun.js', 'fonts', 'g']) await cp(join(kok, '..', d), join(www, d), { recursive: true });
