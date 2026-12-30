// Yalnız simülatör denemesi: www/ içine ilk iki bölümü oynayan küçük bir betik ekler. Bildirim kartında "Şimdi değil"e basar: sistem penceresine simülatörde dokunulamaz. Mağaza derlemesinde çalıştırılmaz.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const rq = createRequire(import.meta.url), M = rq('../../motor.js'), B = rq('../../bolumler.js'), { coz } = rq('../../cozum.js'), www = join(import.meta.dirname, '../www');
const yol = [0, 1].map(i => coz(M.kur(B[i], B[i].t)).yol);
writeFileSync(join(www, 'oto.js'), `const YOL=${JSON.stringify(yol)};setTimeout(()=>setInterval(()=>{const h=document.querySelector('#bilH');if(h){h.click();return;}const i=document.querySelector('#ileri');if(i){window.oto=(window.oto||0)+1;if(window.oto>4){window.oto=0;i.click();}return;}const y=YOL[__kl.K.b-1];if(y&&!__kl.mesgul&&!__kl.kilit)__kl.bas(y[__kl.s.hamle]);},800),6000);\n`);
const h = join(www, 'index.html'); writeFileSync(h, readFileSync(h, 'utf8').replace('</body>', '<script src="oto.js"></script></body>'));
