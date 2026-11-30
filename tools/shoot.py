# Usage: shoot.py <outdir> [name:x,z,yaw,pitch[,evening] ...]   — screenshots of the walkthrough from given viewpoints
import sys, time, threading, http.server, socketserver, functools, os
from playwright.sync_api import sync_playwright
SITE = os.environ.get('SITE', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'game'))
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
views = []
for a in sys.argv[2:]:
    name, rest = a.split(':'); p = rest.split(',')
    views.append((name, float(p[0]), float(p[1]), float(p[2]), float(p[3]) if len(p) > 3 else 0, len(p) > 4 and p[4] == 'e'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
H.extensions_map = {**H.extensions_map, '.js': 'text/javascript'}
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(H, directory=SITE)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), headless=True, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 1120, 'height': 630})
    pg.set_default_timeout(240000)
    logs = []
    pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text}'))
    pg.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
    pg.goto(f'http://127.0.0.1:{port}/index.html?auto=1')
    t0 = time.time()
    try:
        pg.wait_for_function('window.__built === true', timeout=240000); pg.evaluate("document.getElementById('skip').click()"); pg.wait_for_function('window.__ready === true', timeout=60000)
    except Exception as e:
        print('NOT READY', e)
    print('ready in', round(time.time() - t0, 1), 's', flush=True)
    for l in [x for x in logs if 'GL Driver' not in x and 'AudioContext' not in x][:30]: print('  early', l, flush=True)
    PTS = [(0.53,5.2),(0.55,-0.06),(2.53,-0.06),(3.06,0.7),(-0.06,1.28),(-0.06,2.72),(3.06,3.68),(2.46,6.26),(3.95,-4.07),(6.8,0.38),(6.8,3.45),(6.8,8.9),(-3.88,3.35),(-1.5,-2.2),(3.2,-2.9),(2.4,-0.6),(3.5,0.2),(-1.8,1.15),(-2.3,3.8),(5.0,3.0),(4.3,7.6),(7.9,0.4),(7.9,5.0),(7.9,8.2),(3.9,-5.2),(-5.0,3.4),(6.3,8.4),(6.3,9.0),(1.4,2.0),(2.4,5.6)]
    try: print('blocked points:', pg.evaluate('(pts) => pts.filter((p) => window.__blocked(p[0], p[1]))', [list(p) for p in PTS]), flush=True)
    except Exception as e: print('blocked test failed', e)
    if not views:
        pg.screenshot(path=f'{out}/start.jpg', type='jpeg', quality=85)
    ev = None
    for name, x, z, yaw, pitch, e in views:
        if e != ev:
            pg.evaluate(f'window.__evening({"true" if e else "false"})'); ev = e
        pg.evaluate(f'window.__view({x},{z},{yaw},{pitch})')
        t1 = time.time(); pg.evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))')
        pg.screenshot(path=f'{out}/{name}.jpg', type='jpeg', quality=85); print(name, round(time.time() - t1, 1), 's', flush=True)
    try: print('stats', pg.evaluate('window.__stats && window.__stats()'))
    except Exception as e: print('no stats', e)
    for l in [x for x in logs if 'GL Driver' not in x and 'AudioContext' not in x][:40]: print(l)
    b.close()
srv.shutdown()
