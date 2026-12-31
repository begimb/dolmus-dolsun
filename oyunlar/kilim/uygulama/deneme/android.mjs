// Emülatörde gerçek APK'yı gerçek dokunuşla (adb input tap) oynar: 1. bölümü bitirir, titreşim/geri tuşu/yeniden açılışı dener.
// Kullanım: node deneme/android.mjs kilim.apk çıktı-klasörü   (Node 24, açık bir emülatör)
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const { coz } = createRequire(import.meta.url)('../../cozum.js'), [apk, out] = process.argv.slice(2), ID = 'com.begimb.kilim';
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 5e7 }), sh = (...a) => adb('shell', ...a).toString().trim(), bekle = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(out, { recursive: true }); const cek = n => writeFileSync(`${out}/${n}.png`, adb('exec-out', 'screencap', '-p'));
// Açık uygulamanın sayfasına bağlanır (yalnız durumu okumak için; oyun dokunuşla oynanır)
async function bagla() {
  for (let i = 0; i < 60; i++) try {
    let bitti = false; const pid = sh('pidof', ID); adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
    const [p] = await (await fetch('http://127.0.0.1:9333/json')).json(), ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise((r, h) => { ws.onopen = r; ws.onerror = h; }); ws.onclose = e => { if (!bitti) throw new Error('uygulama ya da emülatör kapandı'); };
    let no = 0; const S = ifade => new Promise((r, h) => { const id = ++no, dinle = e => { const m = JSON.parse(e.data); if (m.id !== id) return; ws.removeEventListener('message', dinle); m.result?.exceptionDetails ? h(new Error(JSON.stringify(m.result.exceptionDetails))) : r(m.result.result.value); }; ws.addEventListener('message', dinle); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: ifade, returnByValue: true } })); });
    if (await S('!!window.__kl && innerWidth > 0')) return { S, kapat: () => { bitti = true; ws.close(); } }; bitti = true; ws.close(); throw 0;
  } catch { await bekle(1000); }
  throw new Error('sayfa açılmadı');
}
process.on('uncaughtException', e => { try { cek('hata'); console.log(sh('logcat', '-d', '-t', '400').split('\n').filter(s => /Capacitor|chromium|kilim/i.test(s)).slice(-60).join('\n')); } catch {} console.error(e); process.exit(1); });
const ac = () => sh('am', 'start', '-n', `${ID}/.MainActivity`);
adb('install', '-r', apk); ac(); let { S, kapat } = await bagla(); await bekle(2500); cek('1-acilis');
// Sayfa ekranın neresinde başlıyor: eski WebView'larda durum çubuğunun altından başlar
// Yeni açılan emülatörde pencere listesi bir süre boş dönebilir; hazır olana kadar yeniden sorulur
let pencere; for (let i = 0; i < 20 && !pencere; i++) { try { sh('uiautomator', 'dump', '/sdcard/u.xml'); const u = sh('cat', '/sdcard/u.xml'); if (u.includes('android.webkit.WebView')) pencere = u; } catch {} if (!pencere) await bekle(2000); }
assert(pencere, 'WebView ekranda bulunamadı'); const [x0, y0, x1] = pencere.match(/class="android\.webkit\.WebView"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),/).slice(1).map(Number);
const k = (x1 - x0) / await S('innerWidth'), dokun = (x, y) => sh('input', 'tap', String(Math.round(x0 + x * k)), String(Math.round(y0 + y * k)));
const orta = async sec => dokun(...await S(`(()=>{const r=document.querySelector('${sec}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)), sakin = async () => { for (let i = 0; i < 80 && await S('__kl.mesgul'); i++) await bekle(250); };
const yol = coz(await S('JSON.parse(JSON.stringify(__kl.s))')).yol; let n = 0;
for (const y of yol) { await sakin(); await dokun(...await S(`__kl.yer(${y})`)); await bekle(350); assert.equal(await S('__kl.s.hamle'), ++n, `${n}. dokunuş işlemedi`); if (n === 4) cek('2-oyun'); }
for (let i = 0; i < 80 && !await S("!!document.querySelector('#ileri')"); i++) await bekle(250); await bekle(600); cek('3-bitti');
assert(['vibrator_manager', 'vibrator'].some(v => sh('dumpsys', v).includes(ID)), 'titreşim telefona ulaşmadı');
await orta('#ileri'); await bekle(800);
// 1. bölümden sonra bildirim izni kartı: Evet deyince yedi günün hatırlatması telefonun alarm listesine girer (Android 11'de sistem ayrıca sormaz)
assert(await S("!!document.querySelector('#bilE')"), 'bildirim izni kartı çıkmadı'); cek('3b-bildirim'); await orta('#bilE'); await bekle(2000);
const alarmlar = new Set([...sh('dumpsys', 'alarm').matchAll(/Alarm\{(\w+) [^}]*com\.begimb\.kilim\}/g)].map(m => m[1])); assert.equal(alarmlar.size, 7, 'yedi hatırlatma kurulmalı');
assert.deepEqual(await S("[__kl.K.b,document.querySelector('#gun').textContent.match(/\\d+/)[0]]"), [2, '2'], '2. bölüme geçmedi');
sh('input', 'keyevent', '4'); await bekle(800); assert(await S("!!document.querySelector('#devam')"), 'geri tuşu molayı açmadı'); cek('4-mola'); await orta('#devam'); await bekle(500);
await orta('#akceB'); await bekle(900); assert.equal(await S("document.querySelectorAll('.satir').length"), 7, 'dükkân açılmadı'); await orta('[data-s="1"]'); await bekle(900); assert.equal(await S("document.querySelectorAll('.kk').length"), 22, 'dokumacılar açılmadı'); cek('4b-dukkan'); sh('input', 'keyevent', '4'); await bekle(600);
await orta('#menuB'); await bekle(700); await orta('#evB'); await bekle(1500); assert(await S('__kl.evde'), 'ana ekran açılmadı'); cek('4c-ana-ekran'); await orta('#evS [data-e="0"]'); await bekle(2500); assert(await S("document.querySelectorAll('.duvar button').length") === 72, 'kilim duvarı açılmadı'); cek('5-duvar'); sh('input', 'keyevent', '4'); await bekle(600); assert(!await S("document.querySelector('#perde').classList.contains('a')"), 'geri tuşu pencereyi kapatmadı'); await orta('#evO'); await bekle(800); assert(!await S('__kl.evde'), 'Oyna düğmesi oyuna geçirmedi');
await dokun(...await S('__kl.yer(0)')); await sakin(); await bekle(600); const h = await S('__kl.s.hamle'); kapat(); sh('input', 'keyevent', '3'); await bekle(1500); sh('am', 'force-stop', ID); ac(); ({ S, kapat } = await bagla()); await bekle(1500);
assert.deepEqual(await S('[__kl.K.b,__kl.s.hamle]'), [2, h], 'yeniden açınca kaldığı yerden sürmedi'); cek('6-yeniden');
// Sayfa kaydı silinse de ilerleme telefonun deposundan döner
await S("localStorage.clear()"); kapat(); sh('am', 'force-stop', ID); ac(); ({ S, kapat } = await bagla()); await bekle(2500); kapat(); ({ S, kapat } = await bagla()); assert.equal(await S('__kl.K.b'), 2, 'yedek kayıt geri gelmedi');
kapat(); console.log('Android denemesi tamam:', n, 'dokunuş'); process.exit(0);
