"""Bundle the game into one self-contained dist/index.html (no network, no extra files).

The same file is published as the web version and packed into the Android app.
Needs `npm install` in the repository root first (esbuild and three).
"""
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'dist')
os.makedirs(out_dir, exist_ok=True)
os.makedirs(os.path.join(ROOT, 'build'), exist_ok=True)
bundle = os.path.join(ROOT, 'build', 'game.bundle.js')
esbuild = os.path.join(ROOT, 'node_modules', '.bin', 'esbuild')
if not os.path.exists(esbuild):
    sys.exit('esbuild not found: run `npm install` in the repository root first')

subprocess.run([esbuild, os.path.join(ROOT, 'game', 'main.js'), '--bundle', '--format=iife', '--minify', '--target=es2019',
                '--legal-comments=none', f'--outfile={bundle}', '--log-level=warning'], check=True, cwd=ROOT)
code = open(bundle, encoding='utf-8').read()
assert '</script' not in code.lower(), 'the bundle must not contain a closing script tag'

# index.html loads ES modules through an import map during development; the build replaces both with the inline bundle
html = open(os.path.join(ROOT, 'game', 'index.html'), encoding='utf-8').read()
a = html.index('<script type="importmap">')
b = html.index('</body>')
html = html[:a] + '<script>\n' + code + '\n</script>\n' + html[b:]
target = os.path.join(out_dir, 'index.html')
open(target, 'w', encoding='utf-8').write(html)
print(f'{target}: {len(html) // 1024} kB (script {len(code) // 1024} kB)')
