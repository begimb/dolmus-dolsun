// Oyunun web dosyalarını uygulama kabuğuna (www/) kopyalar. Kaynak bir üst klasördür, www/ elle değiştirilmez.
// Reklam anahtarı burada belirlenir: yalnız PUSKUL_ADS_LIVE=1 (ya da "true") verilirse www/reklam.js gerçek AdMob birimlerini ister.
// Başka her durumda (değişken yok, 0, CI, kilim.yml) Google'ın test reklamı. Canlı istenip kimlikler yer tutucu ya da örnekse derleme durur.
// Kullanım: node kopyala.mjs [hedef klasör = www]
import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = import.meta.dirname, ORNEK = 'ca-app-pub-3940256099942544';
export const DOSYALAR = ['index.html', 'motor.js', 'bolumler.js', 'meydan.js', 'dukkan.js', 'karakter.js', 'cizim.js', 'reklam.js', 'oyun.js', 'fonts', 'g'];
export const canliIstendi = (env = process.env) => ['1', 'true'].includes(String(env.PUSKUL_ADS_LIVE ?? '').trim().toLowerCase());
const BAYRAK = '  const DERLEME_CANLI = false;';
export function canliYaz(kaynak) {
  if (kaynak.split(BAYRAK).length !== 2) throw new Error('reklam.js: derleme bayrak satırı bulunamadı');
  return kaynak.replace(BAYRAK, BAYRAK.replace('false', 'true'));
}
// Yerel projelerdeki AdMob uygulama kimlikleri (~ işaretli)
export async function uygulamaKimlikleri() {
  const oku = y => readFile(join(kok, y), 'utf8');
  return {
    android: (await oku('android/app/src/main/res/values/strings.xml')).match(/<string name="admob_app_id">([^<]*)</)?.[1] || '',
    ios: (await oku('ios/App/App/Info.plist')).match(/<key>GADApplicationIdentifier<\/key>\s*<string>([^<]*)</)?.[1] || ''
  };
}
// Canlı derleme: birim kimlikleri (reklam.js AYAR.canli) ve uygulama kimlikleri gerçek olmalı
export function canliKoru({ Reklam, kimlik }) {
  Reklam.koru(true);
  for (const p of ['android', 'ios']) if (!/^ca-app-pub-\d{16}~\d{10}$/.test(kimlik[p] || '') || kimlik[p].startsWith(ORNEK)) throw new Error(`Püskül reklam: ${p} uygulama kimliği yok ya da örnek (README "Reklamlar")`);
  return true;
}
export async function kopyala({ www = join(kok, 'www'), canli = false } = {}) {
  if (canli) canliKoru({ Reklam: createRequire(import.meta.url)('../reklam.js'), kimlik: await uygulamaKimlikleri() });
  await rm(www, { recursive: true, force: true }); await mkdir(www, { recursive: true });
  for (const d of DOSYALAR) await cp(join(kok, '..', d), join(www, d), { recursive: true });
  if (canli) await writeFile(join(www, 'reklam.js'), canliYaz(await readFile(join(www, 'reklam.js'), 'utf8')));
  return { www, canli };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { www, canli } = await kopyala({ www: process.argv[2] || undefined, canli: canliIstendi() });
  console.log(`${www}: reklam = ${canli ? 'CANLI (gerçek AdMob birimleri)' : 'TEST (Google örnek birimleri)'}`);
}
