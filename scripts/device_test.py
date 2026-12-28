#!/usr/bin/env python3
"""Dolmuş Dolsun cihaz testi sürücüsü: test derlemesini iPhone simülatöründe ya da Android emülatöründe açar,
oyunun içindeki test/e2e/autotest.js'in konsol işaretlerini dinler, istenen anlarda ekran görüntüsü alır,
uygulamayı kapatıp yeniden açar (kaldığı yerden devam) ve sonucu yazar.

  python3 scripts/device_test.py android --app dolmus-dolsun.apk --out shots/android
  python3 scripts/device_test.py ios --app build/.../App.app --out shots/iphone [--udid UDID]

Uygulama 'python3 scripts/inject_pwa.py source/game.html www/index.html --autotest' ile hazırlanmış olmalı.
Başarılıysa 0, değilse 1 ile çıkar. Ekran görüntüleri ve log.txt --out klasörüne yazılır.
"""
import argparse, json, os, queue, re, subprocess, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

BUNDLE = 'com.begimb.dolmusdolsun'
PORT = 8765  # oyunun içindeki test, ekran görüntüsünü buradan ister ve çekim bitene kadar bekler
STEP_TIMEOUT = 360   # bu kadar saniye yeni işaret gelmezse (ve cihaz yanıt veriyorsa) takıldı say


def sh(cmd, **kw):
    return subprocess.run(cmd, check=True, text=True, capture_output=True, **kw).stdout


class Android:
    TOTAL_TIMEOUT = 720  # normal koşu ~5 dk; iş akışı bir kez daha dener, iki deneme 32 dk'lık adım sınırına sığmalı

    def __init__(self, a):
        self.a = a

    def install(self):
        sh(['adb', 'wait-for-device'])
        subprocess.run(['adb', 'uninstall', BUNDLE], capture_output=True)
        sh(['adb', 'install', '-r', self.a.app])
        sh(['adb', 'logcat', '-c'])
        sh(['adb', 'reverse', f'tcp:{PORT}', f'tcp:{PORT}'])  # emülatördeki 127.0.0.1:8765 → bu bilgisayar

    def stream(self):
        return subprocess.Popen(['adb', 'logcat', '-v', 'raw', '-T', '1'], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors='replace')

    def launch(self):
        sh(['adb', 'shell', 'monkey', '-p', BUNDLE, '-c', 'android.intent.category.LAUNCHER', '1'])

    def dump_log(self):
        # Çökme olursa nedenini görebilmek için tüm logcat'i sakla
        with open(os.path.join(self.a.out, 'logcat.txt'), 'a') as f:
            subprocess.run(['adb', 'logcat', '-d', '-v', 'time'], stdout=f, stderr=subprocess.STDOUT, timeout=60)

    def crash_lines(self):
        p = os.path.join(self.a.out, 'logcat.txt')
        if not os.path.exists(p):
            return []
        pat = re.compile(r'FATAL|AndroidRuntime|Fatal signal|crash|Renderer process|lowmemorykiller|Process com\.begimb\S* .*died|ANR in|WebView.*(gone|killed)', re.I)
        return [l.rstrip() for l in open(p, errors='replace') if pat.search(l)][-25:]

    def stop(self):
        self.dump_log()
        sh(['adb', 'shell', 'am', 'force-stop', BUNDLE])
        subprocess.run(['adb', 'logcat', '-c'], capture_output=True)  # yeniden açınca eski satırlar tekrar okunmasın

    def shot(self, path):
        # Emülatörde görüntüyü bilgisayar tarafı alır (cihaz içindeki screencap yazılım GPU'da emülatörü kilitleyebiliyor).
        import glob, shutil, tempfile
        d = tempfile.mkdtemp()
        r = subprocess.run(['adb', 'emu', 'screenrecord', 'screenshot', d], capture_output=True, text=True, timeout=60)
        got = sorted(glob.glob(os.path.join(d, '*.png')), key=os.path.getmtime)
        if r.returncode == 0 and got:
            shutil.move(got[-1], path)
            return
        print('emülatör ekran görüntüsü olmadı, screencap deneniyor:', (r.stdout + r.stderr).strip()[:200], flush=True)
        with open(path, 'wb') as f:  # gerçek telefon / eski emülatör
            subprocess.run(['adb', 'exec-out', 'screencap', '-p'], stdout=f, check=True, timeout=60)

    def responsive(self):
        return True  # emülatör çökerse adb/ekran görüntüsü zaten hata verir; takılma her zaman test hatası sayılır

    def info(self):
        return 'Android ' + sh(['adb', 'shell', 'getprop', 'ro.build.version.release']).strip() + ' · ' + sh(['adb', 'shell', 'getprop', 'ro.product.model']).strip()


class IOS:
    # Yeni açılan macOS makinesinde simülatör ilk dakikalarda 10+ dk donabiliyor (ekran görüntüsü de, WebView de durur);
    # bu bekleme süresi toplam süreye eklenir.
    TOTAL_TIMEOUT = 1800

    def __init__(self, a):
        self.a = a
        self.udid = a.udid or self.pick()
        self.proc = None

    @staticmethod
    def pick():
        d = json.loads(sh(['xcrun', 'simctl', 'list', 'devices', 'available', '-j']))['devices']
        rt = sorted((k for k in d if 'iOS' in k), key=lambda k: [int(x) for x in re.findall(r'\d+', k.split('iOS')[-1])])
        for k in reversed(rt):
            ph = [x for x in d[k] if x['name'].startswith('iPhone') and 'Pro Max' not in x['name']] or [x for x in d[k] if x['name'].startswith('iPhone')]
            if ph:
                return ph[0]['udid']
        sys.exit('iPhone simülatörü bulunamadı')

    def install(self):
        subprocess.run(['xcrun', 'simctl', 'boot', self.udid], capture_output=True)
        sh(['xcrun', 'simctl', 'bootstatus', self.udid, '-b'])
        subprocess.run(['xcrun', 'simctl', 'uninstall', self.udid, BUNDLE], capture_output=True)
        sh(['xcrun', 'simctl', 'install', self.udid, self.a.app])

    def stream(self):
        return None  # uygulamanın konsolu launch() ile açılır

    def launch(self):
        # --console-pty: uygulamanın stdout'u (Capacitor'un "⚡️ [log]" satırları) satır satır gelir
        self.proc = subprocess.Popen(['xcrun', 'simctl', 'launch', '--console-pty', '--terminate-running-process', self.udid, BUNDLE],
                                     stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors='replace')
        return self.proc

    def stop(self):
        subprocess.run(['xcrun', 'simctl', 'terminate', self.udid, BUNDLE], capture_output=True)
        if self.proc:
            self.proc.kill()

    def shot(self, path):
        # Yavaş macOS makinesinde simctl ekran görüntüsü dakikalarca takılabiliyor: 120 sn sınır, bir kez yeniden dene
        for i in range(2):
            try:
                subprocess.run(['xcrun', 'simctl', 'io', self.udid, 'screenshot', path], check=True, capture_output=True, timeout=120)
                return
            except (subprocess.TimeoutExpired, subprocess.CalledProcessError) as e:
                print(f'simülatör ekran görüntüsü olmadı ({i + 1}/2): {e.__class__.__name__}', flush=True)
        raise subprocess.CalledProcessError(1, 'simctl io screenshot')

    def responsive(self):
        # Simülatör ekranı çiziyor mu? Donmuşsa simctl ekran görüntüsü de takılır (20.12 koşusu: 13 dk).
        import tempfile
        p = os.path.join(tempfile.mkdtemp(), 'yoklama.png')
        try:
            subprocess.run(['xcrun', 'simctl', 'io', self.udid, 'screenshot', p], check=True, capture_output=True, timeout=90)
            return True
        except (subprocess.TimeoutExpired, subprocess.CalledProcessError):
            return False

    def info(self):
        d = json.loads(sh(['xcrun', 'simctl', 'list', 'devices', '-j']))['devices']
        for k, v in d.items():
            for x in v:
                if x['udid'] == self.udid:
                    return x['name'] + ' · ' + k.split('.')[-1].replace('-', ' ', 1).replace('-', '.')
        return self.udid


def main():
    p = argparse.ArgumentParser()
    p.add_argument('platform', choices=['android', 'ios'])
    p.add_argument('--app', required=True)
    p.add_argument('--out', required=True)
    p.add_argument('--udid')
    a = p.parse_args()
    os.makedirs(a.out, exist_ok=True)
    dev = Android(a) if a.platform == 'android' else IOS(a)
    dev.install()
    lines = queue.Queue()
    logf = open(os.path.join(a.out, 'log.txt'), 'w')

    def pump(proc):
        for ln in proc.stdout:
            if 'DDTEST' in ln:
                lines.put(ln[ln.index('DDTEST'):].strip().strip('"'))
            if 'DDTEST' in ln or 'Capacitor' in ln or 'chromium' in ln.lower():
                logf.write(ln); logf.flush()

    def start():
        s = dev.stream()
        if s:
            threading.Thread(target=pump, args=(s,), daemon=True).start()
        pr = dev.launch()
        if pr:
            threading.Thread(target=pump, args=(pr,), daemon=True).start()
        return s

    shots = []
    shot_lock = threading.Lock()

    def take(n):
        n = re.sub(r'[^\w.-]', '_', n)
        with shot_lock:
            dev.shot(os.path.join(a.out, n + '.png'))
            shots.append(n)
        lines.put('DDTEST _alive')  # takılma sayacını sıfırla

    class H(BaseHTTPRequestHandler):
        def do_GET(self):
            u = urlparse(self.path)
            code = 200
            if u.path == '/log':
                lines.put('DDTEST ' + parse_qs(u.query).get('m', [''])[0])
            elif u.path == '/shot':
                try:
                    take(parse_qs(u.query).get('n', ['adsiz'])[0])
                except Exception as e:
                    print('ekran görüntüsü alınamadı:', e, flush=True); code = 500
                    lines.put('DDTEST _alive')
            self.send_response(code)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Private-Network', 'true')
            self.send_header('Cache-Control', 'no-store')
            try:
                self.end_headers(); self.wfile.write(b'ok')
            except OSError:
                pass  # oyun beklemekten vazgeçtiyse önemli değil

        def do_OPTIONS(self):
            self.send_response(204)
            for k, v in [('Access-Control-Allow-Origin', '*'), ('Access-Control-Allow-Methods', 'GET'), ('Access-Control-Allow-Headers', '*'), ('Access-Control-Allow-Private-Network', 'true')]:
                self.send_header(k, v)
            self.end_headers()

        def log_message(self, *x):
            pass

    srv = ThreadingHTTPServer(('127.0.0.1', PORT), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    stream_proc = start()
    steps, warnings, result, t0, relaunched = [], [], None, time.time(), False
    print('Cihaz:', dev.info(), flush=True)  # noqa
    while result is None:
        try:
            m = lines.get(timeout=STEP_TIMEOUT)
        except queue.Empty:
            son = steps[-1] if steps else 'uygulama açılmadı'
            if time.time() - t0 > dev.TOTAL_TIMEOUT:
                result = f'FAIL toplam süre ({dev.TOTAL_TIMEOUT} sn) aşıldı (son adım: {son})'
            elif not shot_lock.acquire(blocking=False):
                continue  # sürücünün kendi ekran görüntüsü sürüyor (iOS'ta en çok 2×120 sn): oyunun takılması değil
            else:
                try:
                    alive = dev.responsive()
                finally:
                    shot_lock.release()
                if alive:
                    result = f'FAIL {STEP_TIMEOUT} sn boyunca ilerleme yok (son adım: {son})'
                else:
                    # Cihaz donmuş: oyun da duruyor. Oyun hatası sayma, toplam süre dolana kadar bekle.
                    w = f'simülatör yanıt vermiyor (son adım: {son}), {round(time.time() - t0)}. sn: bekleniyor'
                    print(w, flush=True); warnings.append(w)
                    continue
            try:
                dev.shot(os.path.join(a.out, '99-takildi.png')); shots.append('99-takildi')
            except Exception:
                pass
            break
        if m == 'DDTEST _alive':
            continue
        print(m[:300], flush=True)
        if time.time() - t0 > dev.TOTAL_TIMEOUT:
            result = f'FAIL toplam süre ({dev.TOTAL_TIMEOUT} sn) aşıldı'
        elif m.startswith('DDTEST SHOT '):
            n = m.split(' ', 2)[2]
            try:
                take(n)
            except subprocess.CalledProcessError as e:
                result = f'FAIL cihaza ulaşılamadı ({n} ekran görüntüsü alınamadı: emülatör/simülatör çökmüş olabilir)'
                break
        elif m.startswith('DDTEST STEP '):
            steps.append(m.split(' ', 2)[2])
        elif m.startswith('DDTEST RELAUNCH'):
            if relaunched:
                result = 'FAIL ikinci kez yeniden açma istendi'
                break
            relaunched = True
            dev.stop()
            time.sleep(3)
            if stream_proc:
                stream_proc.kill()
                while not lines.empty():
                    lines.get_nowait()
            stream_proc = start()
        elif m.startswith('DDTEST PASS'):
            result = 'PASS'
        elif m.startswith('DDTEST FAIL'):
            result = m[len('DDTEST '):]
        elif m.startswith('DDTEST WARN '):
            warnings.append(m[len('DDTEST WARN '):])
        elif m.startswith('DDTEST JSERROR'):
            steps.append('JS hatası: ' + m[15:])
    time.sleep(2.5)  # hata ekran görüntüsü alınabilsin
    def safe(f, *x):
        try:
            return f(*x)
        except Exception as e:
            return f'? ({e.__class__.__name__})'
    while not lines.empty():
        m = lines.get_nowait()
        if m.startswith('DDTEST SHOT '):
            safe(take, m.split(' ', 2)[2])
    srv.shutdown()
    with shot_lock:
        pass  # süren çekim bitsin
    device = safe(dev.info)
    safe(dev.stop)
    if stream_proc:
        stream_proc.kill()
    if result != 'PASS' and hasattr(dev, 'crash_lines'):
        cl = dev.crash_lines()
        if cl:
            print('--- logcat çökme izleri ---', *cl, sep='\n', flush=True)
            steps.append('logcat: ' + ' | '.join(cl[-3:])[:400])
    errs = [s for s in steps if s.startswith('JS hatası')]
    if result == 'PASS' and errs:
        result = 'FAIL ' + errs[0]
    summary = {'platform': a.platform, 'device': device, 'result': result, 'steps': steps, 'warnings': warnings, 'shots': shots, 'seconds': round(time.time() - t0)}
    json.dump(summary, open(os.path.join(a.out, 'sonuc.json'), 'w'), ensure_ascii=False, indent=1)
    print('SONUÇ:', result, '·', len(shots), 'ekran görüntüsü', flush=True)
    sys.exit(0 if result == 'PASS' else 1)


if __name__ == '__main__':
    main()
