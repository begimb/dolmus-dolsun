// www/native-shim.js'i native/shim.js'ten üretir ('npm run shim').
// Reklam anahtarı burada belirlenir: yalnız DD_ADS_LIVE=1 (ya da "true") verilirse gerçek AdMob birimleri gömülür.
// Başka her durumda (değişken yok, 0, boş, CI) test reklamı. Depoya giren www/native-shim.js HER ZAMAN test olmalı
// (test/ads.test.js denetler); canlı derleme yalnız mağaza iş akışında (build.yml / ios.yml, ads_live=true) üretilir.
import { build } from 'esbuild';
import { pathToFileURL } from 'node:url';

export const DEFAULT_OUT = 'www/native-shim.js';

export function adsLiveFromEnv(env = process.env) {
  const v = String(env.DD_ADS_LIVE ?? '').trim().toLowerCase();
  return v === '1' || v === 'true';
}

export const banner = live => `/* dd-ads-live: ${live} */`;

// native/ads.js'teki ADS_LIVE bu tanımdan gelir (test/ads.test.js aynı tanımla derleyip değeri doğrular).
export const defineFor = live => ({ __DD_ADS_LIVE__: live === true ? 'true' : 'false' });

export async function buildShim({ outfile = DEFAULT_OUT, live = false } = {}) {
  await build({
    entryPoints: ['native/shim.js'],
    bundle: true,
    format: 'iife',
    target: 'safari15',
    minify: true,
    outfile,
    banner: { js: banner(live === true) },
    define: defineFor(live),
    logLevel: 'warning',
  });
  return { outfile, live: live === true };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const live = adsLiveFromEnv();
  const outfile = process.argv[2] || DEFAULT_OUT;
  await buildShim({ outfile, live });
  console.log(`${outfile}: reklam = ${live ? 'CANLI (gerçek AdMob birimleri)' : 'TEST (Google örnek birimleri)'}`);
}
