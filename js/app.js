/* =========================================================
   PIEZAS COMPARTIDAS DEL PORTAL
   Encabezado, pie de página, asistente (chat), fotos y utilidades.
   Cada página solo pone <div id="encabezado" data-tipo="..."> y
   <div id="pie"> y este archivo los rellena igual en todas.
   ========================================================= */

(function () {
  var cfg = window.ALCHISA_CONFIG;
  var C = cfg.CONTACTO;

  /* ---------- Utilidades ---------- */
  var U = {
    icono: function (nombre, extra) {
      return '<span class="icono ' + (extra || "") + '" aria-hidden="true">' + nombre + "</span>";
    },
    // "2026-12-08" -> "08/12/2026"
    fecha: function (iso) {
      if (!iso) return "—";
      var p = String(iso).slice(0, 10).split("-");
      return p[2] + "/" + p[1] + "/" + p[0];
    },
    ESTADOS: {
      normal: { texto: "Normal", icono: "check_circle", clase: "normal" },
      precaucion: { texto: "Precaución", icono: "warning", clase: "precaucion" },
      critico: { texto: "Crítico", icono: "error", clase: "critico" },
      sin_dato: { texto: "Sin evaluar", icono: "help", clase: "sin-dato" } // solo para parámetros sin alarma
    },
    // ¿El parámetro está fuera de límite? ("sin_dato" no cuenta como falla)
    fueraDeLimite: function (p) { return p.estado === "precaucion" || p.estado === "critico"; },
    // Muestras comparables entre sí: mismo cliente, mismo aceite y misma identificación
    mismaSerie: function (m) { return [m.empresa, m.lubricante, m.equipo].join("|"); },
    urlDetalle: function (m) {
      return "detalle.html?folio=" + encodeURIComponent(m.folio) + (m.id ? "&id=" + encodeURIComponent(m.id) : "");
    },
    // Ícono según el tipo de aceite (columna "Aceite" de las listas).
    // Qué se ve junto al nombre del aceite: lo eliges en js/config.js con IMAGEN_ACEITE
    iconoAceite: function (m, claseFoto) {
      var modo = cfg.IMAGEN_ACEITE || "ninguna";
      if (modo === "ninguna") return "";
      if (modo === "frasco") return '<img class="frasco-aceite" src="img/frasco-muestra-mini.webp" width="116" height="216" alt="" aria-hidden="true" loading="lazy">';
      if (modo === "foto") return '<div class="foto ' + (claseFoto || "") + '" data-foto="' + (m.foto || "aceite") + '"></div>';
      var t = String(m.componente || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      var tipo = /engran|reductor/.test(t) ? "engranes" : /transmis|caja/.test(t) ? "transmision" : /motor|diesel|gasolina/.test(t) ? "motor" :
        /hidraul/.test(t) ? "hidraulico" : /compres/.test(t) ? "compresor" : /turbin/.test(t) ? "turbina" : "general";
      var d = {
        engranes: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.5"/>',
        transmision: '<circle cx="6" cy="5" r="1.8"/><circle cx="12" cy="5" r="1.8"/><circle cx="18" cy="5" r="1.8"/><circle cx="6" cy="19" r="1.8"/><circle cx="12" cy="19" r="1.8"/><path d="M6 6.8v10.4M12 6.8v10.4M18 6.8V12H6"/>',
        motor: '<rect x="6.5" y="3" width="11" height="9" rx="1.5"/><path d="M6.5 6.5h11M6.5 9h11M12 12v4"/><circle cx="12" cy="18" r="2.5"/>',
        hidraulico: '<rect x="3" y="8" width="11" height="8" rx="1.5"/><path d="M14 12h7M8 8v8"/><path d="M18 9.5v5"/>',
        compresor: '<circle cx="12" cy="12" r="8.5"/><path d="M12 12c0-3 1.5-5 4-5M12 12c2.6 1.5 3.6 3.8 2.3 6M12 12c-2.6 1.5-5 1.2-6.3-1M12 12c-2.6-1.5-3.5-3.9-2-6"/>',
        turbina: '<circle cx="12" cy="12" r="1.8"/><path d="M12 10.2C11 6 12 3.5 14.5 3c.8 3-.2 5.5-2.5 7.2zM13.6 13c4.1 1.3 5.9 3.3 5.2 5.7-3-.2-5-2-5.2-5.7zM10.4 13c-3.1 2.9-5.7 3.5-7.5 1.7 2-2.3 4.6-2.9 7.5-1.7z"/>',
        general: '<path d="M12 3c-3.5 4.6-6 7.9-6 11a6 6 0 0 0 12 0c0-3.1-2.5-6.4-6-11z"/><path d="M9.2 14.5a2.9 2.9 0 0 0 2.6 2.7"/>'
      };
      return '<span class="ico-aceite ico-aceite--' + tipo + " " + (claseFoto || "") + '" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d[tipo] + "</svg></span>";
    },
    insignia: function (estado) {
      var e = U.ESTADOS[estado] || U.ESTADOS.sin_dato;
      return '<span class="insignia insignia--' + e.clase + '"><span class="insignia__punto"></span>' + e.texto + "</span>";
    },
    numero: function (n) {
      return Number(n).toLocaleString("es-MX");
    },
    escapar: function (t) {
      return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    },
    aviso: function (texto, tipo) {
      var caja = document.getElementById("aviso-flotante");
      if (!caja) {
        caja = document.createElement("div");
        caja.id = "aviso-flotante";
        caja.setAttribute("role", "status");
        document.body.appendChild(caja);
      }
      caja.className = "aviso-flotante aviso-flotante--" + (tipo || "ok");
      caja.innerHTML = U.icono(tipo === "error" ? "error" : "check_circle") + "<span>" + U.escapar(texto) + "</span>";
      caja.classList.add("visible");
      clearTimeout(caja._t);
      caja._t = setTimeout(function () { caja.classList.remove("visible"); }, 3800);
    }
  };
  window.AlchisaUI = U;

  /* ---------- Fotos: <div class="foto" data-foto="hero"> ---------- */
  function cargarFotos() {
    document.querySelectorAll("[data-foto]").forEach(function (el) {
      var url = cfg.FOTOS[el.getAttribute("data-foto")];
      if (!url || el.querySelector("img")) return;
      var img = new Image();
      img.alt = el.getAttribute("data-alt") || "";
      img.loading = "lazy";
      img.onload = function () { el.classList.add("foto--lista"); };
      img.onerror = function () { img.remove(); }; // queda el fondo de respaldo
      img.src = url;
      el.appendChild(img);
    });
  }
  U.cargarFotos = cargarFotos;

  /* ---------- Encabezado ---------- */
  var pagina = location.pathname.split("/").pop() || "index.html";
  if (pagina.indexOf(".") === -1) pagina += ".html"; // en línea, Cloudflare quita el ".html" de la dirección
  function enlace(href, texto, icono) {
    var activo = pagina === href ? ' aria-current="page"' : "";
    return '<a href="' + href + '"' + activo + ">" + (icono ? U.icono(icono) : "") + "<span>" + texto + "</span></a>";
  }

  function encabezado(tipo) {
    var logo = '<a class="encabezado__logo" href="index.html" aria-label="Alchisa, ir al inicio">' +
      '<img src="img/lab-logo.png?v=2" alt="Laboratorio ALCHISA">' +
      '<span class="encabezado__etiqueta">' + (tipo === "portal" ? "Portal de clientes" : tipo === "admin" ? "Panel interno" : "Laboratorio de aceite") + "</span></a>";

    var links, accion;
    if (tipo === "admin") {
      links = enlace("dashboard.html", "Dashboard", "monitoring") + enlace("resultados.html", "Vista del cliente", "visibility");
      accion = '<button class="boton boton--fantasma" data-accion="salir">' + U.icono("logout") + "<span>Cerrar sesión</span></button>";
    } else if (tipo === "portal") {
      links = enlace("resultados.html", "Mis resultados", "lab_profile") + enlace("dashboard.html", "Dashboard", "monitoring") + enlace("tendencias.html", "Tendencias", "show_chart") + enlace("perfil.html", "Mi perfil", "account_circle");
      accion = '<button class="boton boton--fantasma" data-accion="salir">' + U.icono("logout") + "<span>Cerrar sesión</span></button>";
    } else if (tipo === "simple") {
      links = "";
      accion = '<a class="boton boton--fantasma" href="index.html">' + U.icono("arrow_back") + "<span>Volver al inicio</span></a>";
    } else {
      links = enlace("index.html", "Inicio") + '<a href="index.html#servicios">Servicios</a><a href="index.html#calidad">Calidad</a><a href="index.html#como-funciona">¿Cómo funciona?</a><a href="#pie">Contacto</a>';
      accion = '<a class="boton boton--primario" href="login.html">' + U.icono("login") + "<span>Iniciar sesión</span></a>";
    }

    return '<div class="franja-dorada"></div><div class="encabezado__contenido contenedor">' + logo +
      (links ? '<nav class="encabezado__nav" aria-label="Menú principal">' + links + "</nav>" : "") +
      '<div class="encabezado__accion">' + accion + "</div>" +
      (links ? '<button class="encabezado__menu" aria-label="Abrir menú" aria-expanded="false">' + U.icono("menu") + "</button>" : "") +
      "</div>" +
      (links ? '<nav class="menu-movil" aria-label="Menú">' + links + accion + "</nav>" : "");
  }

  /* ---------- Pie de página ---------- */
  function pie(tipo) {
    if (tipo === "corto") {
      return '<div class="contenedor pie__corto"><span>Alchisa · Distribuidor autorizado de lubricantes Mobil</span>' +
        '<span>' + U.icono("mail") + ' Soporte: <a href="mailto:' + C.correo + '">' + C.correo + "</a></span></div>";
    }
    return '<div class="contenedor pie__rejilla">' +
      '<div><img class="pie__logo" src="img/logo-alchisa-claro.png" alt="ALCHISA">' +
      "<p>Distribuidor autorizado de lubricantes Mobil. Laboratorio especializado en análisis de aceite y confiabilidad industrial en México.</p>" +
      '<div class="pie__redes"><a href="' + C.facebook + '">Facebook</a><a href="' + C.linkedin + '">LinkedIn</a><a href="' + C.whatsapp + '">WhatsApp</a></div></div>' +
      '<div><h3>Contacto y horario</h3><ul class="pie__lista">' +
      "<li>" + U.icono("call") + '<a href="tel:' + C.telefono.replace(/[^+\d]/g, "") + '">' + C.telefono + "</a></li>" +
      "<li>" + U.icono("mail") + '<a href="mailto:' + C.correo + '">' + C.correo + "</a></li>" +
      "<li>" + U.icono("schedule") + "<span>" + C.horario + "</span></li>" +
      "<li>" + U.icono("location_on") + "<span>" + C.direccion + "</span></li></ul></div>" +
      '<div><h3>Ubicación del laboratorio</h3><a class="pie__mapa" href="' + C.mapa + '" target="_blank" rel="noopener">' +
      U.icono("map") + "<span>Ver en Google Maps</span></a></div>" +
      '</div><div class="pie__legal contenedor">© ' + new Date().getFullYear() + " Alchisa. Mobil es marca registrada de Exxon Mobil Corporation.</div>";
  }

  /* ---------- Asistente (chat) ---------- */
  function chat() {
    var div = document.createElement("div");
    div.innerHTML =
      '<button class="chat-boton" aria-label="Abrir asistente de Alchisa" aria-expanded="false">' + U.icono("chat") + "<span>Pedir resultados</span></button>" +
      '<aside class="chat-ventana" aria-label="Asistente de resultados Alchisa" hidden>' +
      '<header class="chat-ventana__encabezado">' + U.icono("smart_toy") +
      '<div><strong>Asistente Alchisa</strong><small>Envío rápido por correo</small></div>' +
      '<button class="chat-cerrar" aria-label="Cerrar">' + U.icono("close") + "</button></header>" +
      '<div class="chat-ventana__cuerpo"><p class="chat-burbuja">¡Hola! 👋 Escribe tu folio y tu correo y te enviamos tu reporte de análisis de aceite.</p>' +
      '<form class="chat-form"><label class="campo"><span>Folio</span><input name="folio" required placeholder="ej. ALC-2026-8492"></label>' +
      '<label class="campo"><span>Correo electrónico</span><input name="correo" type="email" required placeholder="nombre@empresa.com"></label>' +
      '<button class="boton boton--primario boton--ancho" type="submit">' + U.icono("send") + "<span>Enviar a mi correo</span></button></form>" +
      '<p class="chat-ok" hidden></p></div></aside>';
    document.body.appendChild(div);

    var btn = div.querySelector(".chat-boton"), win = div.querySelector(".chat-ventana");
    function alternar(abrir) {
      win.hidden = !abrir;
      btn.setAttribute("aria-expanded", String(abrir));
      if (abrir) win.querySelector("input").focus();
    }
    btn.onclick = function () { alternar(win.hidden); };
    div.querySelector(".chat-cerrar").onclick = function () { alternar(false); };
    window.abrirChat = function () { alternar(true); };

    div.querySelector(".chat-form").onsubmit = async function (e) {
      e.preventDefault();
      var f = e.target, ok = div.querySelector(".chat-ok");
      var b = f.querySelector("button");
      b.disabled = true;
      try {
        await window.AlchisaAPI.enviarPorCorreo(f.folio.value.trim(), f.correo.value.trim());
        ok.hidden = false;
        ok.innerHTML = U.icono("check_circle") + " Listo. Enviamos el reporte <b>" + U.escapar(f.folio.value) + "</b> a <b>" + U.escapar(f.correo.value) + "</b>.";
        f.reset();
      } catch (err) {
        U.aviso("No pudimos enviar el reporte. Intenta de nuevo.", "error");
      }
      b.disabled = false;
    };
  }

  /* ---------- Arranque ---------- */
  document.addEventListener("DOMContentLoaded", async function () {
    var enc = document.getElementById("encabezado");
    var tipo = enc ? enc.getAttribute("data-tipo") : "publico";

    // Páginas privadas: si no hay sesión, mandar a iniciar sesión
    if ((tipo === "portal" || tipo === "admin") && !(await window.AlchisaAPI.haySesion())) {
      location.replace("login.html?volver=" + encodeURIComponent(pagina + location.search));
      return;
    }

    // Todos ven el Dashboard. La base (Row Level Security) entrega a cada cliente solo sus muestras;
    // dashboard.html esconde lo que solo le sirve al personal de Alchisa.

    if (enc) {
      enc.classList.add("encabezado");
      enc.innerHTML = encabezado(tipo);
      var menu = enc.querySelector(".encabezado__menu");
      if (menu) menu.onclick = function () {
        var abierto = enc.classList.toggle("menu-abierto");
        menu.setAttribute("aria-expanded", String(abierto));
      };
      var salir = enc.querySelectorAll('[data-accion="salir"]');
      salir.forEach(function (b) {
        b.onclick = async function () { await window.AlchisaAPI.cerrarSesion(); location.href = "index.html"; };
      });
    }
    var p = document.getElementById("pie");
    if (p) { p.classList.add("pie"); p.innerHTML = pie(p.getAttribute("data-tipo")); }
    if (window.AlchisaAPI.puedeEnviarCorreo) {
      if (!document.body.hasAttribute("data-sin-chat")) chat();
    } else {
      // Todavía no hay envío automático: los botones abren un correo al laboratorio
      window.abrirChat = function () { location.href = "mailto:" + C.correo; };
    }
    cargarFotos();
    document.body.classList.add("listo");
  });
})();
