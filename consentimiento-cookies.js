/* Lameyer · aviso de consentimiento de cookies (MX · ES/UE · EE. UU.).
   Fuente: builds/legal/politica-cookies/consentimiento-cookies.js (el generador lo copia a la raíz de cada sitio que lo usa,
   junto con consentimiento-cookies.css con los colores y tipografías del sitio).
   Uso, lo antes posible en <head> (sin script en línea, CSP-safe):
     <script src="consentimiento-cookies.js" data-clave="sitio-cookies" data-politica="politica-de-cookies.html" [data-gtm="GTM-XXXX"]></script>
   Reglas (guía AEPD 2023 / LSSI 22.2 / LFPDPPP / CCPA):
   · Nada opcional se carga antes de «Aceptar». Google Tag Manager SOLO se inyecta tras aceptar.
   · «Aceptar» y «Rechazar» con el mismo tamaño y estilo; cerrar = sin decisión (se vuelve a preguntar).
   · La decisión dura 12 meses (máx. AEPD 24) y se puede cambiar con cualquier elemento [data-preferencias-cookies]
     o enlace a #preferencias-cookies. Retirar el consentimiento borra las cookies _ga y recarga la página.
   API: window.lmConsentimiento.analitica (bool) · .abrir() · evento 'lm-consentimiento' en window. */
(() => {
  'use strict';
  const me = document.currentScript;
  const ds = (me && me.dataset) || {};
  const CLAVE = ds.clave || 'lm-consentimiento';
  const GTM = ds.gtm || '';
  const POLITICA = ds.politica || '/politica-de-cookies.html';
  const VIGENCIA = 365 * 864e5;
  const EN = (document.documentElement.lang || 'es').toLowerCase().startsWith('en');

  const T = EN ? {
    titulo: 'Cookies', si: 'Accept', no: 'Reject', mas: 'Cookie Policy',
    texto: 'We use necessary storage so the site works. With your permission we also use analytics cookies to measure visits and improve the site. You can change your choice at any time.'
  } : {
    titulo: 'Cookies', si: 'Aceptar', no: 'Rechazar', mas: 'Política de cookies',
    texto: 'Usamos almacenamiento necesario para que el sitio funcione. Con tu permiso usamos además cookies analíticas para medir visitas y mejorar el sitio. Puedes cambiar tu decisión cuando quieras.'
  };

  const leer = () => {
    try {
      const o = JSON.parse(localStorage.getItem(CLAVE) || 'null');
      if (o && (o.v === 'si' || o.v === 'no') && Date.now() - o.t < VIGENCIA) return o.v;
    } catch (e) { /* almacenamiento bloqueado */ }
    return null;
  };
  let decision = leer();
  const api = window.lmConsentimiento = {
    get analitica() { return decision === 'si'; },
    get decidido() { return decision !== null; },
    abrir: () => abrir()
  };

  function cargarGTM() {
    if (!GTM || window.__lmGTM) return;
    window.__lmGTM = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GTM);
    document.head.appendChild(s);
  }

  function borrarAnalitica() {
    const dominios = ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')];
    document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^(_ga|_gid|_gat|_gcl)/.test(n)).forEach(n => {
      dominios.forEach(d => { document.cookie = n + '=; Max-Age=0; Path=/' + (d ? '; Domain=' + d : ''); });
    });
  }

  function guardar(v) {
    const antes = decision;
    decision = v;
    try { localStorage.setItem(CLAVE, JSON.stringify({ v, t: Date.now() })); } catch (e) { /* sin almacenamiento: vale para esta visita */ }
    cerrar();
    window.dispatchEvent(new CustomEvent('lm-consentimiento', { detail: { analitica: v === 'si' } }));
    if (v === 'si') cargarGTM();
    else if (antes === 'si') { borrarAnalitica(); location.reload(); }
  }

  // estilos del sitio (archivo propio, CSP style-src 'self')
  if (me && me.src) {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = me.src.replace(/\.js(\?.*)?$/, '.css');
    document.head.appendChild(l);
  }

  let caja = null;
  function abrir() {
    if (!document.body) { document.addEventListener('DOMContentLoaded', abrir, { once: true }); return; }
    if (caja) { caja.querySelector('button').focus(); return; }
    caja = document.createElement('section');
    caja.className = 'lm-consentimiento';
    caja.setAttribute('role', 'dialog');
    caja.setAttribute('aria-live', 'polite');
    caja.setAttribute('aria-labelledby', 'lm-consentimiento-t');
    const h = document.createElement('h2'); h.id = 'lm-consentimiento-t'; h.textContent = T.titulo;
    const p = document.createElement('p'); p.textContent = T.texto + ' ';
    const a = document.createElement('a'); a.href = POLITICA; a.textContent = T.mas; p.appendChild(a);
    const acciones = document.createElement('div'); acciones.className = 'lm-consentimiento-acciones';
    [['si', T.si], ['no', T.no]].forEach(([v, txt]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.dataset.decision = v;
      if (decision === v) b.setAttribute('aria-pressed', 'true');
      b.addEventListener('click', () => guardar(v));
      acciones.appendChild(b);
    });
    caja.append(h, p, acciones);
    document.body.appendChild(caja);
  }
  function cerrar() { if (caja) { caja.remove(); caja = null; } }

  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-preferencias-cookies], a[href$="#preferencias-cookies"]');
    if (t) { e.preventDefault(); abrir(); }
  });

  if (decision === 'si') cargarGTM();
  else if (decision === null) abrir();
  if (location.hash === '#preferencias-cookies') abrir();
})();
