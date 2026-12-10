/* Botón «Instalar en el móvil», común a todas las páginas del laboratorio.

   En Android y en Chrome de escritorio el navegador avisa cuando la página se puede
   instalar (beforeinstallprompt) y el botón abre su diálogo. En iPhone y iPad no existe
   ese aviso: el botón explica el camino a mano (Compartir, «Añadir a pantalla de inicio»).
   No aparece si la página ya está abierta como app instalada, ni en la página donde se
   cerró con la ✕ (se recuerda en localStorage, clave «instalar-oculto»). */
(function () {
  'use strict';
  if (window.__instalar) return;
  window.__instalar = true;

  var d = document, nav = navigator, ua = nav.userAgent || '';
  var mm = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
  if (mm('(display-mode: standalone)') || nav.standalone === true) return;

  var CLAVE = 'instalar-oculto', ruta = location.pathname;
  function ocultas() { try { return JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) { return {}; } }
  if (ocultas()[ruta]) return;

  var ios = /iPhone|iPad|iPod/.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  var movil = ios || /Android/.test(ua) || mm('(pointer: coarse)');
  var T = {
    es: { movil: 'Instalar en el móvil', mesa: 'Instalar como app', cerrar: 'Ocultar',
          ios: 'Toca el botón Compartir del navegador y elige «Añadir a pantalla de inicio».' },
    en: { movil: 'Install on your phone', mesa: 'Install as an app', cerrar: 'Hide',
          ios: 'Tap the browser’s Share button and choose “Add to Home Screen”.' }
  };
  function t() { return T[/^en/i.test(d.documentElement.lang || '') ? 'en' : 'es']; }

  var aviso = null, caja = null, boton, equis, nota;

  function rotula() {
    if (!caja) return;
    boton.textContent = movil ? t().movil : t().mesa;
    equis.setAttribute('aria-label', t().cerrar);
    equis.title = t().cerrar;
    nota.textContent = t().ios;
  }

  function quita() { if (caja) { caja.remove(); caja = null; } }

  function monta() {
    if (caja || !d.body) return;
    var css = d.createElement('style');
    css.textContent =
      '.instalar-app{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);' +
      'z-index:2147483000;display:flex;flex-direction:column;align-items:center;gap:8px;max-width:calc(100vw - 24px);' +
      'font:600 14px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '.instalar-app .ia-fila{display:flex;align-items:stretch;background:#16181b;color:#fff;border:1px solid rgba(255,255,255,.28);' +
      'border-radius:999px;box-shadow:0 6px 22px rgba(0,0,0,.35);overflow:hidden}' +
      '.instalar-app button{all:unset;box-sizing:border-box;cursor:pointer;color:#fff;font:inherit;min-height:44px;display:flex;align-items:center}' +
      '.instalar-app .ia-b{padding:0 8px 0 18px;white-space:nowrap}' +
      '.instalar-app .ia-x{padding:0 15px 0 9px;font-weight:400;font-size:18px;opacity:.7}' +
      '.instalar-app button:focus-visible{outline:2px solid #fff;outline-offset:-4px;border-radius:999px}' +
      '.instalar-app .ia-nota{background:#16181b;color:#fff;border:1px solid rgba(255,255,255,.28);border-radius:14px;' +
      'padding:10px 14px;font-weight:400;line-height:1.4;text-align:center;max-width:300px;box-shadow:0 6px 22px rgba(0,0,0,.35)}' +
      '.instalar-app .ia-nota[hidden]{display:none}' +
      '@media print{.instalar-app{display:none}}';
    d.head.appendChild(css);

    caja = d.createElement('div');
    caja.className = 'instalar-app';
    nota = d.createElement('div'); nota.className = 'ia-nota'; nota.hidden = true; nota.setAttribute('role', 'status');
    var fila = d.createElement('div'); fila.className = 'ia-fila';
    boton = d.createElement('button'); boton.type = 'button'; boton.className = 'ia-b';
    equis = d.createElement('button'); equis.type = 'button'; equis.className = 'ia-x'; equis.textContent = '✕';
    fila.appendChild(boton); fila.appendChild(equis);
    caja.appendChild(nota); caja.appendChild(fila);
    d.body.appendChild(caja);
    rotula();

    boton.addEventListener('click', function () {
      if (aviso) {
        var a = aviso; aviso = null;
        a.prompt();
        Promise.resolve(a.userChoice).catch(function () {}).then(quita);
      } else {
        nota.hidden = !nota.hidden;
      }
    });
    equis.addEventListener('click', function () {
      try { var o = ocultas(); o[ruta] = 1; localStorage.setItem(CLAVE, JSON.stringify(o)); } catch (e) {}
      quita();
    });
  }

  function listo(f) { if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', f); else f(); }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); aviso = e; listo(monta); });
  window.addEventListener('appinstalled', quita);
  if (ios) listo(monta);

  /* las páginas bilingües cambian <html lang> al cambiar de idioma */
  if (window.MutationObserver) new MutationObserver(rotula).observe(d.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
