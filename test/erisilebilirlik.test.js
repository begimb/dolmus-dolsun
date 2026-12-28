// Erişilebilirlik: axe'in ciddi bulguları (ad ile görünen yazı çelişkisi, karşıtlık) ve 44 px altı dokunma hedefleri geri gelmesin.
// Asıl ölçüm tarayıcıda yapılır (axe + ekran görüntüsü); bu test kaynakta kuralların durduğunu denetler.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync('source/game.html', 'utf8');

test('üst çubukta yazılı düğmenin adı görünen yazıdır (ayrı aria-label yok)', () => {
  assert.match(html, /<button class="iconbtn lbl" id="rank">/);
  assert.match(html, /<button class="iconbtn lbl" id="tasksBtn">/);
});
test('öndeki araç düğmesi: ad görünmez yazıdan gelir, çizim okuyucudan gizli', () => {
  assert.match(html, /el\.setAttribute\('role', 'button'\);\n[^\n]*\n\s*const ad = el\.getAttribute\('aria-label'\); el\.removeAttribute\('aria-label'\);[^\n]*aria-hidden[^\n]*<span class="sr">/);
  assert.match(html, /\.sr \{ position: absolute; width: 1px; height: 1px; overflow: hidden;/);
});
test('44 px altı kalan hedeflerin dokunma alanı büyütülmüş', () => {
  for (const k of ['.spset { width: 44px; height: 44px; }', '.citytag { min-height: 44px; }', '.sysr::after, .wchip.rk::after, .setx .newplayer::after, .evpill::after {', '.tg::after {', '.seg button { min-height: 44px; }', '.setl a, .setl button { padding: 13px 4px; }']) assert(html.includes(k), k);
  assert.match(html, /header \.iconbtn::after \{ top: -4px; bottom: -6px; left: -4px; right: -4px; \} #home::after \{ left: -6px; \} \}/);
});
test('seçili olmayan dil düğmesi: karşıtlık 4,5 üstü', () => {
  const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const renk = html.match(/\.seg button \{ color: (#[0-9a-f]{6}); \}/)[1], zemin = html.match(/\.seg \{ display: inline-flex; background: (#[0-9a-f]{6});/)[1];
  const [a, b] = [lum(renk), lum(zemin)].sort((x, y) => y - x);
  assert((a + 0.05) / (b + 0.05) >= 4.5, 'oran ' + ((a + 0.05) / (b + 0.05)).toFixed(2));
});
test('yabancı ülkede rakip adı yerel', () => { assert.match(html, /countryId === 'tr' \? \['Rıza', 'Ayten', 'Nuri', 'Kemal'\] : \['Ryan', 'Amy', 'Nick', 'Kevin'\]/); });

test('dokunma hedefi: komşu düğmelerin görünmez kenarı üst üste binmez (320-374 px başlık adımı 44 px), garaj düğmeleri gerçekten 44 px', () => {
  assert.match(html, /@media \(max-width: 374px\) \{ header \.iconbtn \+ \.iconbtn \{ margin-left: 5px; \}/);
  assert.match(html, /\.gx \{ width: 44px; height: 44px; \}/);
  assert.match(html, /\.gtabs button, \.gchips button \{ min-height: 44px; \}/);
});
test('kaydırılan listeler klavyeyle odaklanabilir; kilitli sıra ve lig sırası yazısı 4,5 karşıtlığın üstünde', () => {
  assert.match(html, /<div class="kn-list" tabindex="0">/);
  assert.match(html, /<ul class="lb lglist" tabindex="0">/);
  assert.match(html, /\.kn-row\.kilit \.kn-no \{ background: #7d6e52; \}/);
  assert.match(html, /\.lb li \.rk \{ width: 30px; text-align: center; color: #756853; \}/);
  assert.match(html, /\.lglist li\.zone \{[^}]*color: #17703c; background: #e7f6ec;[^}]*\} \.lglist li\.zone\.dn \{ color: #c01820; background: #fdecec; \}/);   // yükselme/düşme çizgisi yazısı: 2,55 idi
});

test('Ayarlar: Tamam düğmesi kısa ekranda da kaydırmadan görünür (altta sabit)', () => {
  assert.match(html, /<button class="btn green setok" id="ok">Tamam<\/button>/);
  assert.match(html, /\.setok \{ position: sticky; bottom: 2px; z-index: 2; \}/);
});
