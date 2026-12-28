// WebKit (iPhone Safari/WKWebView motoru ailesi) ile sayfa aç, JS koştur, görüntü al.
// import { ac } from './webkit.mjs'; const s = await ac({port:4500,w:390,h:844}); await s.git(url); await s.js('return 1'); await s.bas('#play'); await s.cek('x.png'); await s.kapat();
import { spawn, execFileSync } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const bekle = ms => new Promise(r => setTimeout(r, ms));
export async function ac({ port = 4500, w = 390, h = 844 } = {}) {
  const p = spawn('xvfb-run', ['-a', '-s', '-screen 0 1600x1400x24', 'WebKitWebDriver', '--port=' + port], { stdio: 'ignore', detached: true, env: { ...process.env, WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: '1', LIBGL_ALWAYS_SOFTWARE: '1', LANG: 'C.UTF-8' } });
  const B = 'http://127.0.0.1:' + port;
  const c = async (m, y, b) => { const r = await fetch(B + y, { method: m, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (j.value?.error) throw new Error(j.value.error + ': ' + j.value.message); return j.value; };
  for (let i = 0; i < 50; i++) { try { await c('GET', '/status'); break; } catch { await bekle(200); } }
  const { sessionId } = await c('POST', '/session', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { binary: '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', args: ['--automation'] } } } });
  const S = '/session/' + sessionId;
  const s = {
    bekle, js: (script, ...args) => c('POST', S + '/execute/sync', { script, args }),
    async boyut() { await c('POST', S + '/window/rect', { width: w, height: h }); await bekle(200); const [iw, ih] = await s.js('return [innerWidth,innerHeight]'); await c('POST', S + '/window/rect', { width: w + w - iw, height: h + h - ih }); await bekle(200); return s.js('return [innerWidth,innerHeight]'); },
    // Pencere 447 px'ten dar olamıyor: sayfa tam ölçülü bir iframe'de açılır, js/bas komutları onun içinde koşar.
    async git(url, once = '') { await c('POST', S + '/frame', { id: null }); await c('POST', S + '/window/rect', { width: 1000, height: h + 150 }); await c('POST', S + '/url', { url: new URL('/__bos__', url).href });
      await s.js(`document.documentElement.innerHTML='<body style="margin:0;overflow:hidden"></body>';const f=document.createElement('iframe');f.style.cssText='border:0;display:block;width:${w}px;height:${h}px';document.body.append(f);${once};f.src=arguments[0]`, url);
      await bekle(1500); await c('POST', S + '/frame', { id: 0 }); return s.js('return [innerWidth,innerHeight]'); },
    bas: sel => s.js('const e=document.querySelector(arguments[0]); if(!e) throw new Error("yok: "+arguments[0]); e.click()', sel),
    async cek(f) { await c('POST', S + '/frame', { id: null }); const b = await c('GET', S + '/screenshot'); await c('POST', S + '/frame', { id: 0 }); writeFileSync(f, Buffer.from(b, 'base64')); execFileSync('python3', ['-c', 'import sys;from PIL import Image;i=Image.open(sys.argv[1]);i.crop((0,0,int(sys.argv[2]),int(sys.argv[3]))).save(sys.argv[1])', f, '' + w, '' + h]); },
    async kapat() { try { await c('DELETE', S); } catch {} try { process.kill(-p.pid); } catch {} },
  };
  return s;
}
