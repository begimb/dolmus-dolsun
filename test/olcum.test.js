// Kimliksiz oyuncu ölçümü: source/game.html'deki olcumKur (Simit Fırını'ndaki www/olcum.js ile aynı metin)
const test = require('node:test'), assert = require('node:assert/strict'), { readFileSync } = require('node:fs'), { join } = require('node:path'), OYUN = 'dolmus';
const oku = y => readFileSync(join(__dirname, '..', y), 'utf8'), olcumKur = new Function(oku('source/game.html').match(/\/\* olcum:bas \*\/([\s\S]*?)\/\* olcum:son \*\//)[1] + ';return olcumKur;')();
const olcumDene = () => {
  const h = {}, giden = []; let t = new Date(2026, 11, 27, 10), ok = true;
  const o = olcumKur({ oyun: OYUN, h, sakla: () => {}, gonder: async v => { giden.push(v); if (!ok) throw new Error('ağ yok'); return true; }, simdi: () => t });
  return { h, giden, o, an: d => { t = d; }, ag: v => { ok = v; } };
};
test('ölçüm: günde bir kez sayılır; ilk gün ve geçen gün gider, kimlik gitmez', async () => {
  const { h, giden, o, an } = olcumDene(); o.ac(); await new Promise(setImmediate); assert.deepEqual(giden, [{ oyun: OYUN, k: 20261227, o: { a0: 1 } }]);
  o.ac(); assert.equal(giden.length, 1); an(new Date(2027, 0, 3, 9)); o.ac(); await new Promise(setImmediate);
  assert.deepEqual(giden[1], { oyun: OYUN, k: 20261227, o: { a7: 1 } }); assert.deepEqual(Object.keys(h).sort(), ['b', 'g', 'k']);
});
test('ölçüm: internet yoksa sayaç kaybolmaz; süre aralığı doğru', async () => {
  const { h, giden, o, an, ag } = olcumDene(); ag(false); o.say('k3'); o.ac(); await new Promise(setImmediate); assert.deepEqual(h.b, { k3: 1, a0: 1 });
  ag(true); an(new Date(2026, 11, 27, 10, 6)); o.kapan(); await new Promise(setImmediate); assert.deepEqual(giden[1].o, { k3: 1, a0: 1, d3: 1 }); assert.deepEqual(h.b, {});
});
test('ölçüm: kapatılınca hiçbir şey sayılmaz ve gitmez', () => {
  const { h, giden, o } = olcumDene(); o.say('k1'); assert.equal(o.cevir(), false); o.say('k2'); o.ac(); o.kapan(); assert.deepEqual(h.b, {}); assert.equal(giden.length, 0); assert.equal(o.cevir(), true);
});
test('ölçüm: gizlilik sayfası ve Apple dosyası bunu söyler, ayarlardan kapanır', () => {
  const g = oku('www/gizlilik.html'); assert.equal(g.match(/<b>Anonim ölçüm<\/b>/g).length, 2); assert.equal(g.match(/<b>Anonymous stats<\/b>/g).length, 2);
  assert.match(oku('ios/App/App/PrivacyInfo.xcprivacy'), /CollectedDataTypeProductInteraction/); assert(oku('source/game.html').includes('id="tgO"'));
});
test('oyun eski Android WebView (Chrome 83) ile de açılır: ??= ||= &&= yok', () => { assert.doesNotMatch(oku('source/game.html'), /\?\?=|\|\|=|&&=/); });
