// Abrir el App Store desde Instagram y TikTok (30 dic 2026).
// En el iPhone, el navegador de adentro de Instagram a veces no abre el App Store, y el de TikTok tampoco: la persona
// toca «Descargar» y no pasa nada. El botón sigue igual; si casi dos segundos después la página sigue a la vista, sale
// una tarjeta con la forma de abrirlo. En Safari, Chrome, Android y la compu este archivo no hace nada.
(function () {
  var UA = navigator.userAgent || "";
  var instagram = /Instagram/i.test(UA);
  var tiktok = /musical_ly|BytedanceWebview|TikTok|trill_/i.test(UA);
  if (!/iPhone|iPad|iPod/.test(UA) || !(instagram || tiktok)) return;

  var TIENDA = "https://apps.apple.com/app/id6831907210";
  // Le pide a Instagram que abra el enlace en Safari. No es algo que Meta documente: si un día deja de servir, en la
  // tarjeta quedan los tres puntos y copiar el enlace.
  var EN_SAFARI = "instagram://extbrowser/?url=" + encodeURIComponent(TIENDA);
  var ESPERA = 1800;

  var raiz = document.currentScript ? document.currentScript.src.replace(/tienda\.js.*$/, "") : "";
  var tarjeta = null, regreso = null, reloj = 0;

  function textos() {
    return /^en/i.test(document.documentElement.lang || "") ? {
      titulo: "Did the App Store not open?",
      porque: instagram ? "Instagram sometimes blocks it. Open it in Safari instead." : "TikTok blocks it. Tap ••• at the top and choose to open in your browser.",
      safari: "Open in Safari", copiar: "Copy link", copiado: "Copied! Paste it in Safari",
      puntos: "Still nothing? Tap ••• at the top and choose to open in your browser.", cerrar: "Close"
    } : {
      titulo: "¿No se abrió el App Store?",
      porque: instagram ? "A veces Instagram no lo deja abrir. Ábrelo mejor en Safari." : "TikTok no lo deja abrir. Toca ••• arriba y escoge abrir en el navegador.",
      safari: "Abrir en Safari", copiar: "Copiar enlace", copiado: "¡Copiado! Pégalo en Safari",
      puntos: "¿Sigue igual? Toca ••• arriba y escoge abrir en el navegador.", cerrar: "Cerrar"
    };
  }

  function estilos() {
    var s = document.createElement("style");
    s.textContent =
      ".ayuda-tienda{position:fixed;inset:0;z-index:100;display:flex;align-items:flex-end;justify-content:center;" +
      "padding:0 14px calc(14px + env(safe-area-inset-bottom));background:rgba(11,15,42,.62)}" +
      ".ayuda-tienda[hidden]{display:none}" +
      ".ayuda-caja{position:relative;box-sizing:border-box;width:100%;max-width:420px;margin:0;padding:26px 20px 20px;border-radius:28px;" +
      "background:#FBF8F1;color:#12163A;text-align:center;box-shadow:0 26px 60px rgba(11,15,42,.45);" +
      "font:17px/1.45 -apple-system,BlinkMacSystemFont,system-ui,sans-serif}" +
      ".ayuda-mapi{position:absolute;left:50%;bottom:calc(100% - 22px);width:132px;height:auto;margin-left:-66px}" +
      ".ayuda-caja:focus{outline:none}" +
      ".ayuda-caja h2{margin:0 0 6px;padding:0 36px;color:#12163A;font:800 24px/1.15 ui-rounded,\"SF Pro Rounded\",system-ui,sans-serif;letter-spacing:-.01em;text-wrap:balance}" +
      ".ayuda-caja p{margin:0 auto;max-width:300px;color:#4A5068;text-wrap:balance}" +
      ".ayuda-caja .ayuda-boton{display:block;box-sizing:border-box;width:100%;min-height:54px;margin:16px 0 0;padding:0 18px;border:0;border-radius:999px;" +
      "background:#FFC83D;color:#12163A;font:800 18px/1.2 ui-rounded,\"SF Pro Rounded\",system-ui,sans-serif;cursor:pointer}" +
      ".ayuda-caja .ayuda-otro{margin-top:10px;background:#EFE7D6}" +
      ".ayuda-caja .ayuda-puntos{margin-top:14px;font-size:15px}" +
      ".ayuda-cerrar{position:absolute;top:8px;right:8px;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;color:#5A6078;cursor:pointer}" +
      ".ayuda-cerrar svg{display:block;margin:auto}" +
      ".ayuda-caja button:focus-visible{outline:3px solid #12163A;outline-offset:2px}" +
      "@media (max-height:520px){.ayuda-mapi{display:none}}";
    document.head.appendChild(s);
  }

  function boton(clase, texto, alTocar) {
    var b = document.createElement("button");
    b.type = "button"; b.className = clase; b.textContent = texto; b.addEventListener("click", alTocar);
    return b;
  }

  function parrafo(clase, texto) {
    var p = document.createElement("p");
    if (clase) p.className = clase;
    p.textContent = texto;
    return p;
  }

  function copiar(b, dicho) {
    function listo() { b.textContent = dicho; }
    function aMano() {
      var c = document.createElement("textarea");
      c.value = TIENDA; c.setAttribute("readonly", ""); c.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(c); c.select(); c.setSelectionRange(0, TIENDA.length);
      try { if (document.execCommand("copy")) listo(); } catch (e) {}
      c.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(TIENDA).then(listo, aMano); else aMano();
  }

  function cerrar() {
    if (!tarjeta) return;
    tarjeta.hidden = true;
    if (regreso && regreso.focus) regreso.focus({ preventScroll: true });
  }

  function mostrar() {
    if (tarjeta) tarjeta.remove(); else estilos();
    var t = textos();
    tarjeta = document.createElement("div");
    tarjeta.className = "ayuda-tienda";
    tarjeta.setAttribute("role", "dialog"); tarjeta.setAttribute("aria-modal", "true"); tarjeta.setAttribute("aria-labelledby", "ayuda-titulo");
    var caja = document.createElement("div"); caja.className = "ayuda-caja"; caja.tabIndex = -1;
    var mapi = document.createElement("img");
    mapi.className = "ayuda-mapi"; mapi.alt = ""; mapi.width = 132; mapi.height = 132; mapi.src = raiz + "img/mapi-saluda.webp";
    var titulo = document.createElement("h2"); titulo.id = "ayuda-titulo"; titulo.textContent = t.titulo;
    var equis = boton("ayuda-cerrar", "", cerrar);
    equis.setAttribute("aria-label", t.cerrar);
    equis.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
    var copia = boton("ayuda-boton" + (instagram ? " ayuda-otro" : ""), t.copiar, function () { copiar(copia, t.copiado); });
    caja.append(mapi, titulo, parrafo("", t.porque));
    if (instagram) {
      caja.append(boton("ayuda-boton", t.safari, function () { location.href = EN_SAFARI; }), copia, parrafo("ayuda-puntos", t.puntos));
    } else {
      caja.append(copia);
    }
    caja.append(equis);
    tarjeta.append(caja);
    tarjeta.addEventListener("click", function (e) { if (e.target === tarjeta) cerrar(); });
    tarjeta.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrar(); });
    document.body.appendChild(tarjeta);
    caja.focus({ preventScroll: true });
  }

  document.addEventListener("click", function (e) {
    var enlace = e.target.closest ? e.target.closest('a[href^="https://apps.apple.com/"]') : null;
    if (!enlace) return;
    regreso = enlace;
    clearTimeout(reloj);
    var inicio = Date.now();
    anotar(inicio);
    // Si el reloj sonó tarde, fue porque la página estuvo dormida: el App Store sí se abrió.
    reloj = setTimeout(function () { if (!document.hidden && Date.now() - inicio < ESPERA + 1500) mostrar(); }, ESPERA);
  });
  // Se abrió: la página quedó atrás y la tarjeta ya no hace falta.
  document.addEventListener("visibilitychange", function () { if (document.hidden) { clearTimeout(reloj); cerrar(); } });
  // Se quedó en blanco y la persona regresó con la flecha: ahí sí hace falta.
  window.addEventListener("pagehide", function () { clearTimeout(reloj); });
  window.addEventListener("pageshow", function (e) { if (e.persisted && regreso) mostrar(); });
  // Igual si al regresar la página se cargó de nuevo. La hora se anota en ese paso del historial y se borra al usarla.
  function anotar(hora) {
    try { history.replaceState(Object.assign({}, history.state, { tienda: hora }), ""); } catch (e) {}
  }
  var hora = history.state && history.state.tienda;
  if (hora) anotar(0);
  // mapihabitos.com/?ayuda la enseña de una vez, para revisarla en un iPhone aunque el App Store sí se abra.
  if ((hora && Date.now() - hora < 600000) || /[?&]ayuda\b/.test(location.search)) mostrar();
})();
