# Plays the coffee mission through the game's own actions and reports the state after each step.
import sys, time, threading, http.server, socketserver, functools, os, json
from playwright.sync_api import sync_playwright
SITE = os.environ.get('SITE', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'game')); PAGE = os.environ.get('PAGE', 'index.html')
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
H.extensions_map = {**H.extensions_map, '.js': 'text/javascript'}
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(H, directory=SITE)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), headless=True, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 800, 'height': 450}); pg.set_default_timeout(300000)
    logs = []; pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text}')); pg.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
    pg.goto(f'http://127.0.0.1:{port}/{PAGE}?lite=1')
    t0 = time.time(); pg.screenshot(path=f'{out}/00_splash.jpg', type='jpeg', quality=85)
    pg.wait_for_function('window.__built === true', polling=500); print('built', round(time.time() - t0, 1), flush=True)
    pg.evaluate("document.getElementById('skip').click()"); pg.wait_for_function('window.__ready === true', polling=300)
    time.sleep(1.5); pg.screenshot(path=f'{out}/01_start.jpg', type='jpeg', quality=85)
    pg.evaluate("document.getElementById('go').click()"); pg.evaluate('window.__warp = 8')
    st = lambda: pg.evaluate("(() => { const s = window.__game().state; return JSON.stringify({held: s.held, mug: s.mug, pf: s.pf, fin: s.finished, toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent, steps: [...document.querySelectorAll('#steps li')].map(l => l.classList.contains('ok') ? 1 : 0).join('')}); })()")
    def act(i, name, view=None, shot=True):
        if view: pg.evaluate(f'window.__view({view[0]},{view[1]},{view[2]},{view[3]})')
        pg.evaluate(f"window.__game().use('{name}')")
        if shot == 'mid': time.sleep(4); pg.screenshot(path=f'{out}/{i:02d}_{name}_mid.jpg', type='jpeg', quality=85)
        pg.wait_for_function('window.__game().state.busy === false', polling=300)
        print(i, name, st(), flush=True)
        if shot: pg.screenshot(path=f'{out}/{i:02d}_{name}.jpg', type='jpeg', quality=85)
    K1 = (-2.6, -2.2, 80, -30); M1 = (-2.72, -2.9, 5, -24); S1 = (-2.6, -1.75, 90, -32)
    pg.evaluate(f'window.__view({K1[0]},{K1[1]},{K1[2]},{K1[3]})'); time.sleep(2); print('in kitchen', st(), flush=True)
    pg.screenshot(path=f'{out}/02_kitchen.jpg', type='jpeg', quality=85)
    act(3, 'button', M1, False); act(4, 'mug', K1); act(5, 'tray', M1); act(6, 'sink', S1, 'mid'); act(7, 'tray', M1)
    act(8, 'button', M1, False); act(9, 'pf', M1); act(10, 'head', M1, False); act(11, 'button', M1, False); act(12, 'pf', M1, False); act(13, 'grinder', M1, 'mid'); act(14, 'head', M1)
    act(15, 'button', M1, 'mid'); act(16, 'mug', M1)
    time.sleep(3); print('done overlay hidden:', pg.evaluate("document.getElementById('done').hidden"), pg.evaluate("document.getElementById('doneText').textContent"))
    pg.screenshot(path=f'{out}/17_done.jpg', type='jpeg', quality=85)
    print('stats', pg.evaluate('JSON.stringify(window.__stats())'))
    for l in [x for x in logs if 'GL Driver' not in x and 'AudioContext' not in x][:30]: print(l)
    b.close()
srv.shutdown()
