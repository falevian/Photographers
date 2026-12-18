#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Hace instalable cada página del sitio y le pone el botón «Instalar en el móvil».

Por cada página (las de la raíz y las de paseos/, salvo las que solo redirigen):
  - escribe manifests/<página>.webmanifest, con su nombre, su color y sus iconos, de modo
    que cada herramienta se instala como una app propia que arranca en esa página el ámbito
    de cada app es solo su página (ver ambito());
  - añade a la cabecera <link rel="manifest"> y, antes de </body>, la carga de instalar.js,
    que es quien pinta el botón.

Los datos salen de la propia página: <title>, apple-mobile-web-app-title, theme-color y
el icono táctil. Se puede pasar tantas veces como haga falta; no duplica nada.

Uso, desde cualquier carpeta:
    python3 scripts/sitio/instalable.py              todas las páginas
    python3 scripts/sitio/instalable.py --iconos     además, vuelve a dibujar los iconos
    python3 scripts/sitio/instalable.py pag.html     solo esas páginas

Los iconos de 192 y 512 px (y el «maskable», con el dibujo reducido para que Android pueda
recortarlo en círculo) se dibujan a partir del favicon SVG de la página con Chrome sin
ventana y Pillow. Solo se generan los que faltan, salvo con --iconos.
"""
import glob, html, io, json, os, re, subprocess, sys, tempfile, urllib.parse

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
ESCALA_MASK = 0.74


def lee(ruta):
    return io.open(ruta, encoding="utf-8", errors="surrogateescape").read()


def escribe(ruta, txt):
    io.open(ruta, "w", encoding="utf-8", errors="surrogateescape", newline="").write(txt)


def paginas():
    os.chdir(RAIZ)
    return sorted(glob.glob("*.html")) + sorted(glob.glob("paseos/*.html"))


def favicon(s):
    m = re.search(r'<link rel="icon"[^>]*href="data:image/svg\+xml,([^"]*)"', s)
    return urllib.parse.unquote(m.group(1)) if m else None


def clave_icono(pag, s):
    if pag.startswith("paseos/"):
        return "paseos"
    m = re.search(r'rel="apple-touch-icon" href="([^"]*)"', s)
    if not m:
        return None
    return re.sub(r"-180\.png$", "", os.path.basename(m.group(1)))


def datos(pag, s):
    tit = html.unescape(re.search(r"<title>(.*?)</title>", s, re.S).group(1)).strip()
    nombre = re.sub(r"\s*·\s*Rafael Vida\s*$", "", tit)
    m = re.search(r'name="apple-mobile-web-app-title" content="([^"]*)"', s)
    corto = html.unescape(m.group(1)) if m else re.split(r"\s*[·:.]\s", nombre + " ")[0].strip()
    m = re.search(r'name="theme-color" content="([^"]*)"', s)
    color = m.group(1) if m else "#111111"
    m = re.search(r'<html[^>]*\blang="([^"]*)"', s)
    return nombre, corto, color, (m.group(1) if m else "es")


def svg_lleno(svg, reducido):
    """El favicon a sangre (sin esquinas redondeadas); reducido, con el dibujo encogido sobre el fondo."""
    m = re.search(r"<rect[^>]*>", svg)
    if not m:
        return None
    fondo = re.sub(r"\srx='[^']*'", "", m.group(0))
    antes, despues = svg[:m.start()], svg[m.end():]
    if reducido:
        vb = re.search(r"viewBox='([^']*)'", svg).group(1).split()
        cx, cy = float(vb[0]) + float(vb[2]) / 2, float(vb[1]) + float(vb[3]) / 2
        fin = despues.rindex("</svg>")
        despues = ("<g transform='translate(%g %g) scale(%g) translate(%g %g)'>" % (cx, cy, ESCALA_MASK, -cx, -cy)
                   + despues[:fin] + "</g>" + despues[fin:])
    return antes + fondo + despues


def dibuja(svg, destino, tmp):
    hoja = os.path.join(tmp, "icono.html")
    escribe(hoja, "<!doctype html><meta charset=utf-8><style>html,body{margin:0;overflow:hidden}svg{display:block;width:512px;height:512px}</style>" + svg)
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    "--user-data-dir=" + os.path.join(tmp, "perfil"), "--window-size=512,512",
                    "--screenshot=" + destino, "file://" + hoja],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)


def iconos(clave, svg, rehacer):
    """Devuelve True si los tres iconos de esa clave existen al terminar."""
    rutas = ["icons/%s-192.png" % clave, "icons/%s-512.png" % clave, "icons/%s-mask-512.png" % clave]
    if all(os.path.exists(r) for r in rutas) and not rehacer:
        return True
    lleno, mask = svg_lleno(svg, False), svg_lleno(svg, True)
    if not lleno or not os.path.exists(CHROME):
        return False
    from PIL import Image
    with tempfile.TemporaryDirectory() as tmp:
        for fuente, salida in ((lleno, rutas[1]), (mask, rutas[2])):
            crudo = os.path.join(tmp, "crudo.png")
            dibuja(fuente, crudo, tmp)
            Image.open(crudo).convert("RGB").crop((0, 0, 512, 512)).save(os.path.join(RAIZ, salida), optimize=True)
        Image.open(rutas[1]).resize((192, 192), Image.LANCZOS).save(rutas[0], optimize=True)
    return True


def ambito(pag):
    """Qué páginas pertenecen a la app instalada. Cada herramienta, solo la suya: si todas
    compartieran la raíz, el navegador daría cualquier página por parte de la primera app
    instalada y la abriría dentro de ella, con su nombre. La portada sí abarca todo el sitio
    (es la app del laboratorio entero) y la de paseos, su sección; ante dos ámbitos que
    encajan, el navegador se queda con el más largo, así que cada herramienta instalada
    conserva su página."""
    if pag == "index.html":
        return "../"
    if pag == "paseos/index.html":
        return "../paseos/"
    return "../" + pag


def pagina(pag, svgs, rehacer=False, hechas=None):
    """Manifiesto y enlaces de una página. Devuelve una línea de aviso o None."""
    s = lee(pag)
    if re.search(r'http-equiv="refresh"', s, re.I):
        return None
    clave = clave_icono(pag, s)
    if not clave or clave not in svgs:
        return "%s: sin icono táctil ni favicon; se queda sin botón" % pag
    if hechas is None or clave not in hechas:
        if not iconos(clave, svgs[clave], rehacer):
            return "%s: faltan los iconos de «%s» y no puedo dibujarlos (hace falta Chrome)" % (pag, clave)
        if hechas is not None:
            hechas.add(clave)
    nombre, corto, color, lang = datos(pag, s)
    sub = pag.count("/")
    slug = pag[:-5].replace("/", "-")
    man = {
        "name": nombre, "short_name": corto, "lang": lang,
        "id": "../" + pag, "start_url": "../" + pag, "scope": ambito(pag),
        "display": "standalone", "background_color": color, "theme_color": color,
        "icons": [
            {"src": "../icons/%s-192.png" % clave, "sizes": "192x192", "type": "image/png"},
            {"src": "../icons/%s-512.png" % clave, "sizes": "512x512", "type": "image/png"},
            {"src": "../icons/%s-mask-512.png" % clave, "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        ],
    }
    os.makedirs("manifests", exist_ok=True)
    escribe("manifests/%s.webmanifest" % slug, json.dumps(man, ensure_ascii=False, indent=2) + "\n")

    arriba = "../" * sub
    enlace = '<link rel="manifest" href="%smanifests/%s.webmanifest">' % (arriba, slug)
    carga = '<script src="%sinstalar.js" defer></script>' % arriba
    nuevo = s
    if 'rel="manifest"' not in nuevo:
        m = re.search(r'<link rel="apple-touch-icon"[^>]*>', nuevo) or re.search(r'<link rel="icon"[^>]*>', nuevo)
        nuevo = nuevo[:m.end()] + "\n" + enlace + nuevo[m.end():]
    if "instalar.js" not in nuevo:
        i = nuevo.rindex("</body>")
        nuevo = nuevo[:i] + carga + "\n" + nuevo[i:]
    if nuevo != s:
        escribe(pag, nuevo)
    return None


def fuentes_svg(pags):
    """El favicon de cada clave de icono; manda la página que se llama como el icono."""
    svgs = {}
    for pag in pags:
        s = lee(pag)
        clave, svg = clave_icono(pag, s), favicon(s)
        if not clave or not svg or not re.search(r"<rect", svg):
            continue
        propia = os.path.basename(pag)[:-5] in clave or pag == "paseos/index.html"
        if clave not in svgs or propia:
            svgs[clave] = svg
    return svgs


def main(args):
    rehacer = "--iconos" in args
    pedidas = [a for a in args if not a.startswith("--")]
    todas = paginas()
    svgs = fuentes_svg(todas)
    hechas = set()
    for pag in (pedidas or todas):
        aviso = pagina(pag, svgs, rehacer, hechas)
        if aviso:
            print(aviso)


if __name__ == "__main__":
    main(sys.argv[1:])
