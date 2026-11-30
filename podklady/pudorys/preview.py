import re, sys, subprocess
src, out, w, h = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
s = open(src, encoding='utf-8').read()
body = s[s.index('<x-dc>')+6:s.index('</x-dc>')]
body = re.sub(r'<helmet>.*?</helmet>', '', body, flags=re.S)
html = '<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;font-family:Inter,"DejaVu Sans",sans-serif}</style></head><body>'+body+'</body></html>'
open('/tmp/preview.html','w',encoding='utf-8').write(html)
subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars',f'--window-size={w},{h}',f'--screenshot={out}','file:///tmp/preview.html'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=90)
