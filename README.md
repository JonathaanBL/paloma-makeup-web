# Paloma, maquillaje profesional

Página web de Paloma, maquilladora chilena en Nueva York: novias, maquillaje social, alisados y clases de automaquillaje.

Es un sitio estático (HTML, CSS y JavaScript, sin librerías ni servicios externos).

- `scripts/pagina.html`: **el único archivo de textos que se edita**. Cada texto va como `{{español||inglés}}`. Después se corre `python scripts/build.py`, que arma `index.html` y `en/index.html`.
- `styles.css`: diseño. Los cuatro tonos (lila, dorado, rojo, bronce) pintan toda la página.
- `main.js`: la polvera de la portada (WebGL propio), antes y después, y la reserva por WhatsApp.
- `img/polvo-*.webp`: la portada en foto, para equipos sin tarjeta gráfica o con animaciones desactivadas.
- `fonts/`: Rufina y Hanken Grotesk (licencia abierta OFL).
- `rosa/`: primera versión, en rosa y berenjena (fuera de los buscadores).
- `img/`: fotos de Paloma en WebP, con versiones `-800` para celular.

## Verla en local

```bash
python -m http.server 5180
```

Luego abre http://localhost:5180.

## Antes de publicar

Los precios son de lanzamiento y, junto con horarios, zonas de atención y textos sobre su forma de trabajar, hay que confirmarlos con Paloma. Las reservas van por WhatsApp (+1 516 242 5810).
