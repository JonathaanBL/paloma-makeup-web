"""Arma index.html (español) y en/index.html (inglés) desde pagina.html.
En pagina.html cada texto va como {{español||inglés}}. Correr desde la raíz: python scripts/build.py"""
import re
T = open('scripts/pagina.html', encoding='utf-8').read()
for i, out in enumerate(['index.html', 'en/index.html']):
    s = re.sub(r'\{\{([\s\S]*?)\|\|([\s\S]*?)\}\}', lambda m: m.group(i + 1), T)
    s = s.replace('@@', '' if i == 0 else '../')
    open(out, 'w', encoding='utf-8').write(s); print(out, len(s))
