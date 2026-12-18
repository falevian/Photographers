#!/usr/bin/env python3
"""Integra una versión nueva de la herramienta de oleaje tal cual la exporta el autor.

Uso: python3 -I scripts/sitio/porta-oleaje.py <carpeta con oleaje.html y manual_oleaje.html> <raíz del repo>
Después: python3 scripts/sitio/instalable.py y python3 scripts/sitio/pesos.py.
Pone la cabecera del laboratorio, el enlace a la portada, los nombres de página del sitio
y la clave de idioma compartida (pn-lang). Falla si el archivo ya no trae el texto que espera.
"""
import io,sys
D,R=sys.argv[1],sys.argv[2]
def lee(p): return io.open(p,encoding='utf-8').read()
def rep(s,a,b,n=1):
    assert s.count(a)==n,(a[:60],s.count(a)); return s.replace(a,b)
def cabeza(pag,tit,desc,corto):
    return f'''<link rel="apple-touch-icon" href="icons/oleaje-180.png">
<meta name="theme-color" content="#dfe8ee">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="{corto}">
<title>{tit}</title>
<meta name="author" content="Rafael Vida">
<meta name="description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Photographers">
<meta property="og:title" content="{tit}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="https://lab.rafaelvida.com/{pag}">
<link rel="canonical" href="https://lab.rafaelvida.com/{pag}">
<meta property="og:image" content="https://lab.rafaelvida.com/og/portada.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="es_ES">
<meta property="og:locale:alternate" content="en_GB">
<meta name="twitter:card" content="summary_large_image">'''
LEE="localStorage.getItem('niebla_lang')"; LEE2="localStorage.getItem('pn-lang')||localStorage.getItem('niebla_lang')"
PON="localStorage.setItem('niebla_lang',l);"; PON2="localStorage.setItem('pn-lang',l);localStorage.setItem('niebla_lang',l);"

s=lee(D+'/oleaje.html')
s=rep(s,'<title>Oleaje para fotografía</title>',cabeza('oleaje.html','Oleaje para fotografía','Herramienta de predicción de oleaje para fotografiar acantilados: índice horario con energía del mar de fondo, periodo, dirección, marea, viento y luz, y fusión bayesiana de cinco modelos de olas sobre datos de Open-Meteo, con registro local de salidas.','Oleaje'))
s=rep(s,'<div class="topbar"><a href="niebla.html"','<div class="topbar"><a href="index.html" id="portada-link" data-i18n="portada">Portada</a><a href="niebla.html"')
s=rep(s,'href="manual_oleaje.html"','href="manual-oleaje.html"')
s=rep(s,"es:{fog_link:'Niebla',","es:{portada:'Portada',fog_link:'Niebla',")
s=rep(s,"en:{fog_link:'Fog',","en:{portada:'Home',fog_link:'Fog',")
s=rep(s,"$('#manual-link').href='manual_oleaje.html?lang='+LANG;","$('#manual-link').href='manual-oleaje.html?lang='+LANG; $('#portada-link').href='index.html?lang='+LANG;")
s=rep(s,LEE,LEE2); s=rep(s,PON,PON2)
# cambio propio: de noche la barra es gris, no roja
for a,b in [('  .hour.night{background:#e9eef2;border-radius:3px}\n', '  .hour.night{background:#e9eef2;border-radius:3px}\n  .hour.night .bar span.a,.hour.night .bar span.m,.hour.night .bar span.b{background:#9fb0bb}\n'), ('Fondo gris: sin luz. Hora en rojo', 'Barra y fondo grises: sin luz. Hora en rojo'), ('Grey background: no light. Red hour', 'Grey bar and background: no light. Red hour')]:
    if b not in s: s=rep(s,a,b)
# corrección propia: partición de mar de fondo vacía = dato ausente (quitar si la versión nueva ya la trae)
if 'r.swH===0' not in s: s=rep(s,'      if(r.hs==null) continue;\n','      if(r.hs==null) continue;\n      /* partición de mar de fondo vacía (altura y periodo a cero) con mar apreciable: es un dato ausente, no un mar sin fondo; se usa el oleaje total, como con ECMWF WAM */\n      if(r.swH===0&&!r.swT&&r.hs>=0.5){r.swH=null;r.swDir=null;r.swT=null;r.swTp=null;}\n')
io.open(R+'/oleaje.html','w',encoding='utf-8').write(s)

m=lee(D+'/manual_oleaje.html')
m=rep(m,'<title>Manual · Oleaje para fotografía</title>',cabeza('manual-oleaje.html','Manual · Oleaje para fotografía','Manual del índice de oleaje para fotografía: seguridad, los términos del índice y sus pesos por objetivo, la fusión bayesiana de cinco modelos de olas, el registro de salidas y los límites declarados.','Manual oleaje'))
m=rep(m,'<a href="oleaje.html" id="back">← Herramienta</a><a href="manual.html" id="fogman">','<a href="index.html" id="home">Portada</a><a href="oleaje.html" id="back">← Herramienta</a><a href="manual-niebla.html" id="fogman">')
m=rep(m,"f.href='manual.html?lang='+lang;","f.href='manual-niebla.html?lang='+lang;\n    const h=document.getElementById('home'); h.textContent=lang==='en'?'Home':'Portada'; h.href='index.html?lang='+lang;")
for a,b in (('ECMWF WAM no publica la partición del mar de fondo y se usa el oleaje total.', 'ECMWF WAM no publica la partición del mar de fondo y se usa el oleaje total. Lo mismo se hace cuando un modelo devuelve la partición vacía (altura y periodo a cero) con un mar total de medio metro o más, como ocurre a veces con GFS‑Wave en temporales: es un dato ausente, no un mar sin fondo.'),('ECMWF WAM does not publish the swell partition and total waves are used.', 'ECMWF WAM does not publish the swell partition and total waves are used. The same applies when a model returns an empty partition (zero height and period) with total waves of half a metre or more, as GFS‑Wave sometimes does in storms: it is missing data, not a sea without swell.')):
    if b not in m: m=rep(m,a,b)
for a,b in [('Fondo gris sin luz. La hora aparece en rojo', 'Barra y fondo grises sin luz, para que el rojo no se confunda con el peligro. La hora aparece en rojo'), ('Grey background without light. The hour shows red', 'Grey bar and background without light, so red is not mistaken for danger. The hour shows red')]:
    if b not in m: m=rep(m,a,b)
m=rep(m,LEE,LEE2); m=rep(m,PON.replace(';',';',1),PON2)
io.open(R+'/manual-oleaje.html','w',encoding='utf-8').write(m)
