// Android derlemesi tekrarlanabilir olsun: eklentilerin build.gradle'larındaki dinamik sürümler ([a,b), 1.+, latest.*)
// Gradle'ı her derlemede Maven Central'dan sürüm listesi çekmeye zorlar; Central 429 verince derleme düşer
// (20.12.2026, koşu 50677184372: io.github.webview-native-ui:engine:[1.2.1,2.0.0)). Bu test, uygulamaya giren her
// eklentideki dinamik sürümün android/gradle.properties'te sabit bir sürümle ezildiğini denetler.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const android = path.join(root, 'android');
const props = Object.fromEntries(
  fs.readFileSync(path.join(android, 'gradle.properties'), 'utf8').split('\n')
    .map(l => l.trim()).filter(l => l && !l.startsWith('#') && l.includes('='))
    .map(l => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const FIXED = /^\d+(\.\d+)*$/;
const isDynamic = v => /[\[\]()+,]|latest\./.test(v);

function pluginGradleFiles() {
  const s = fs.readFileSync(path.join(android, 'capacitor.settings.gradle'), 'utf8');
  return [...s.matchAll(/projectDir = new File\('([^']+)'\)/g)].map(m => path.resolve(android, m[1], 'build.gradle'));
}

test('webview-native-ui motoru sabit sürümde ve eklentinin JS tarafıyla aynı', () => {
  const v = props.nativeUIEngineVersion;
  assert.match(v || '', FIXED, 'android/gradle.properties: nativeUIEngineVersion sabit bir sürüm olmalı');
  const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
  const js = lock.packages['node_modules/@webview-native-ui/engine'];
  assert.ok(js, 'package-lock.json: @webview-native-ui/engine bulunamadı');
  assert.equal(v, js.version, 'yerel motor sürümü JS motor sürümüyle aynı olmalı');
});

test('uygulamaya giren eklentilerde ezilmemiş dinamik bağımlılık sürümü yok', () => {
  const files = pluginGradleFiles();
  assert.ok(files.length >= 3, 'capacitor.settings.gradle eklenti listesi okunamadı');
  const bad = [];
  for (const f of files) {
    assert.ok(fs.existsSync(f), `${path.relative(root, f)} yok (önce npm ci)`);
    for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
      const dep = line.match(/^\s*(implementation|api|runtimeOnly|compileOnly)\s+(?:"([^"]+)"|'([^']+)')/);
      if (!dep) continue;
      const spec = dep[2] || dep[3];
      const over = spec.match(/findProperty\('(\w+)'\)\s*\?:\s*'([^']+)'/);
      const fallback = over ? over[2] : spec.split(':').slice(2).join(':');
      if (!isDynamic(fallback)) continue;
      if (over && FIXED.test(props[over[1]] || '')) continue;
      bad.push(`${path.relative(root, f)}: ${line.trim()}`);
    }
  }
  assert.deepEqual(bad, [], 'dinamik sürümü android/gradle.properties ile sabitleyin');
});

// Püskül (oyunlar/kilim/uygulama) aynı eklentiyi kullanır: aynı sabitleme. Kabuğun node_modules'u kökteki testte kurulu olmayabilir,
// o yüzden burada yalnız depodaki dosyalara bakılır.
test('Püskül: webview-native-ui motoru sabit, JS tarafıyla ve Dolmuş Dolsun\'la aynı', () => {
  const kabuk = path.join(root, 'oyunlar/kilim/uygulama');
  const v = fs.readFileSync(path.join(kabuk, 'android/gradle.properties'), 'utf8').match(/^nativeUIEngineVersion=(.*)$/m)?.[1].trim();
  assert.match(v || '', FIXED, 'oyunlar/kilim/uygulama/android/gradle.properties: nativeUIEngineVersion sabit olmalı');
  const lock = JSON.parse(fs.readFileSync(path.join(kabuk, 'package-lock.json'), 'utf8'));
  const js = Object.entries(lock.packages).filter(([k]) => k.endsWith('node_modules/@webview-native-ui/engine')).map(([, p]) => p.version);
  assert.deepEqual(js, [v], 'package-lock.json motor sürümü aynı olmalı');
  assert.equal(JSON.parse(fs.readFileSync(path.join(kabuk, 'package.json'), 'utf8')).overrides['@webview-native-ui/engine'], v);
  assert.equal(v, props.nativeUIEngineVersion);
});
