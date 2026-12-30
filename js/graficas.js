/* =========================================================
   GRÁFICAS SENCILLAS EN SVG (sin librerías externas)
   ========================================================= */

(function () {
  var COLORES = { normal: "#15803D", precaucion: "#B45309", critico: "#B91C1C" };

  // Dona de distribución por estado. datos = { normal: n, precaucion: n, critico: n }
  function dona(el, datos) {
    var total = (datos.normal || 0) + (datos.precaucion || 0) + (datos.critico || 0);
    var r = 54, c = 2 * Math.PI * r, inicio = 0, arcos = "";
    ["normal", "precaucion", "critico"].forEach(function (k) {
      var v = datos[k] || 0;
      if (!v) return;
      var largo = (v / total) * c;
      arcos += '<circle r="' + r + '" cx="70" cy="70" fill="none" stroke="' + COLORES[k] + '" stroke-width="18" ' +
        'stroke-dasharray="' + (largo - 2) + " " + (c - largo + 2) + '" stroke-dashoffset="' + (-inicio) + '" transform="rotate(-90 70 70)"/>';
      inicio += largo;
    });
    el.innerHTML = '<svg viewBox="0 0 140 140" role="img" aria-label="Distribución de muestras por estado">' +
      '<circle r="' + r + '" cx="70" cy="70" fill="none" stroke="#F0F2F2" stroke-width="18"/>' + arcos +
      '<text x="70" y="68" text-anchor="middle" class="dona__total">' + total + "</text>" +
      '<text x="70" y="86" text-anchor="middle" class="dona__etiqueta">muestras</text></svg>';
  }

  // Línea de tendencia. puntos = [{ etiqueta: "08/12", valor: 14.2, estado: "normal" }], limite = { min, max }
  function linea(el, puntos, opciones) {
    opciones = opciones || {};
    var W = Math.max(320, Math.round(el.clientWidth || 560)), H = W < 500 ? 200 : 240, m = { t: 16, r: 30, b: 30, l: 40 };
    if (puntos.length < 2) { el.innerHTML = '<p class="texto-suave" style="padding:24px 0">Todavía no hay suficientes muestras de este aceite para mostrar una tendencia. Aparecerá a partir de la segunda muestra.</p>'; return; }
    var vals = puntos.map(function (p) { return p.valor; });
    var lim = opciones.limite || {};
    var extra = [lim.min, lim.max].filter(function (x) { return x != null; });
    var min = Math.min.apply(null, vals.concat(extra)), max = Math.max.apply(null, vals.concat(extra));
    var pad = (max - min) * 0.15 || 1;
    min = Math.max(0, min - pad); max = max + pad;
    var x = function (i) { return m.l + (puntos.length === 1 ? (W - m.l - m.r) / 2 : i * (W - m.l - m.r) / (puntos.length - 1)); };
    var y = function (v) { return m.t + (1 - (v - min) / (max - min)) * (H - m.t - m.b); };

    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + (opciones.titulo || "Gráfica de tendencia") + '">';
    // Rejilla
    for (var g = 0; g <= 4; g++) {
      var v = min + (g / 4) * (max - min), yy = y(v);
      svg += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + yy + '" y2="' + yy + '" stroke="#E2E6E6"/>' +
        '<text x="' + (m.l - 8) + '" y="' + (yy + 4) + '" text-anchor="end" class="graf__eje">' + (Math.round(v * 10) / 10) + "</text>";
    }
    // Banda o línea de límite
    if (lim.min != null && lim.max != null) {
      svg += '<rect x="' + m.l + '" width="' + (W - m.l - m.r) + '" y="' + y(lim.max) + '" height="' + (y(lim.min) - y(lim.max)) + '" fill="#15803D" opacity="0.07"/>';
    }
    if (lim.max != null) svg += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(lim.max) + '" y2="' + y(lim.max) + '" stroke="#B91C1C" stroke-dasharray="5 4"/>' +
      '<text x="' + (W - m.r) + '" y="' + (y(lim.max) - 6) + '" text-anchor="end" class="graf__limite">Límite ' + lim.max + "</text>";
    if (lim.min != null) svg += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(lim.min) + '" y2="' + y(lim.min) + '" stroke="#B91C1C" stroke-dasharray="5 4"/>' +
      '<text x="' + (W - m.r) + '" y="' + (y(lim.min) + 14) + '" text-anchor="end" class="graf__limite">Mínimo ' + lim.min + "</text>";
    // Área y línea
    var d = puntos.map(function (p, i) { return (i ? "L" : "M") + x(i) + " " + y(p.valor); }).join(" ");
    svg += '<path d="' + d + " L" + x(puntos.length - 1) + " " + (H - m.b) + " L" + x(0) + " " + (H - m.b) + ' Z" fill="#1F3437" opacity="0.06"/>';
    svg += '<path d="' + d + '" fill="none" stroke="#1F3437" stroke-width="2.5" stroke-linejoin="round"/>';
    // Puntos
    puntos.forEach(function (p, i) {
      svg += '<circle cx="' + x(i) + '" cy="' + y(p.valor) + '" r="5" fill="#fff" stroke="' + (COLORES[p.estado] || "#1F3437") + '" stroke-width="2.5"><title>' + p.etiqueta + ": " + p.valor + "</title></circle>" +
        '<text x="' + x(i) + '" y="' + (H - 10) + '" text-anchor="' + (i === 0 && puntos.length > 1 ? "start" : i === puntos.length - 1 ? "end" : "middle") + '" class="graf__eje">' + p.etiqueta + "</text>";
    });
    el.innerHTML = svg + "</svg>";
  }

  // Convierte un texto de límite ("< 50", "> 5.0", "12.5 – 16.3") en { min, max }
  function leerLimite(texto) {
    var nums = String(texto).replace(/,/g, "").match(/[\d.]+/g) || [];
    if (/</.test(texto)) return { max: parseFloat(nums[0]) };
    if (/>/.test(texto)) return { min: parseFloat(nums[0]) };
    if (nums.length >= 2) return { min: parseFloat(nums[0]), max: parseFloat(nums[1]) };
    return {};
  }

  /* ---------- Tendencia con fechas a escala (tendencias.html) ----------
     puntos = [{ fecha: "AAAA-MM-DD", valor: 14.2, texto: "14.2", estado: "normal", folio: "..." }], del más viejo al más nuevo.
     opciones = { mini: true (sin ejes), titulo, unidad } */

  // Cada estado tiene color Y forma, para que se distinga sin depender del color
  function marca(estado, x, y, r) {
    var color = COLORES[estado] || "#5B6769", a = ' stroke="#fff" stroke-width="2" fill="' + color + '"/>';
    if (estado === "critico") return '<rect x="' + (x - r) + '" y="' + (y - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" rx="1.5"' + a;
    if (estado === "precaucion") { var t = r * 1.3; return '<path d="M' + x + " " + (y - t) + "L" + (x + t) + " " + (y + t * .8) + "L" + (x - t) + " " + (y + t * .8) + 'Z" stroke-linejoin="round"' + a; }
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + a;
  }

  // Eje con números redondos. Empieza en cero, salvo que los valores estén lejos de él (viscosidad);
  // en ese caso abarca al menos 30 % del valor, para no hacer ver enorme un cambio pequeño.
  function escala(vals, divisiones) {
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    if (min >= 0 && min < max * 0.6) min = 0;
    else {
      var falta = Math.abs(max) * 0.3 - (max - min);
      if (falta > 0) { min -= falta / 2; max += falta / 2; }
    }
    if (max === min) max = min + 1;
    var bruto = (max - min) / divisiones, pot = Math.pow(10, Math.floor(Math.log10(bruto)));
    var paso = [1, 2, 2.5, 5, 10].find(function (k) { return k * pot >= bruto * 0.999; }) * pot;
    var ini = Math.floor(min / paso + 1e-9) * paso, fin = Math.ceil(max / paso - 1e-9) * paso, marcas = [];
    for (var v = ini; v <= fin + paso / 2; v += paso) marcas.push(Number(v.toPrecision(10)));
    return { min: ini, max: fin, marcas: marcas };
  }

  function tendencia(el, puntos, op) {
    var mini = op.mini, W = Math.max(mini ? 180 : 280, Math.round(el.clientWidth || 560)), H = mini ? 72 : W < 500 ? 250 : 300;
    var e = escala(puntos.map(function (p) { return p.valor; }), mini ? 2 : 4);
    var num = function (v) { return v.toLocaleString("es-MX", { maximumFractionDigits: 4 }); };
    var m = mini ? { t: 10, r: 10, b: 10, l: 10 } : { t: 28, r: 34, b: 34, l: 18 + 7 * Math.max.apply(null, e.marcas.map(function (v) { return num(v).length; })) };
    var ms = puntos.map(function (p) { return Date.parse(p.fecha); }), t0 = ms[0], t1 = ms[ms.length - 1], n = puntos.length;
    // Todas del mismo día: se reparten en orden, porque no hay tiempo que medir
    var xs = ms.map(function (t, i) { return m.l + (t1 > t0 ? (t - t0) / (t1 - t0) : i / Math.max(1, n - 1)) * (W - m.l - m.r); });
    var y = function (v) { return m.t + (1 - (v - e.min) / (e.max - e.min)) * (H - m.t - m.b); };
    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" ' + (mini ? 'aria-hidden="true"' : 'role="img" tabindex="0" aria-label="' + op.titulo + '. Usa las flechas para recorrer las muestras."') + ">";
    if (!mini) {
      e.marcas.forEach(function (v) {
        svg += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#E2E6E6"/><text x="' + (m.l - 10) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="graf__eje">' + num(v) + "</text>";
      });
      // Fechas: siempre la última; las demás solo si caben
      var ultimaX = Infinity;
      for (var i = n - 1; i >= 0; i--) {
        if (ultimaX - xs[i] < 66) continue;
        ultimaX = xs[i];
        var f = puntos[i].fecha.split("-");
        svg += '<text x="' + xs[i] + '" y="' + (H - 10) + '" text-anchor="middle" class="graf__eje">' + f[2] + "/" + f[1] + "/" + f[0].slice(2) + "</text>";
      }
      svg += '<line class="tend__cruz" y1="' + m.t + '" y2="' + (H - m.b) + '" stroke="#8A9597" visibility="hidden"/>';
    }
    svg += '<path d="' + puntos.map(function (p, i) { return (i ? "L" : "M") + xs[i] + " " + y(p.valor); }).join(" ") + '" fill="none" stroke="#1F3437" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
    puntos.forEach(function (p, i) { if (!mini || i === n - 1 || p.estado === "critico" || p.estado === "precaucion") svg += marca(p.estado, xs[i], y(p.valor), mini ? 4.5 : 6); });
    if (!mini) svg += '<text x="' + Math.min(xs[n - 1], W - 6) + '" y="' + (y(puntos[n - 1].valor) - 13) + '" text-anchor="' + (xs[n - 1] > W - 50 ? "end" : "middle") + '" class="tend__valor">' + puntos[n - 1].texto.replace(/</g, "&lt;") + "</text>";
    el.innerHTML = svg + "</svg>";
    if (mini) return;

    // Recuadro con los datos del punto más cercano (ratón, dedo o flechas del teclado)
    var caja = document.createElement("div"), dibujo = el.firstChild, cruz = el.querySelector(".tend__cruz"), actual = n - 1;
    caja.className = "tend__globo"; caja.hidden = true; el.appendChild(caja);
    function mostrar(i) {
      actual = i;
      var p = puntos[i], k = el.clientWidth / W, fila = function (etiqueta, texto) { var d = document.createElement(etiqueta); d.textContent = texto; caja.appendChild(d); };
      caja.textContent = "";
      fila("strong", p.texto + (op.unidad ? " " + op.unidad : ""));
      fila("span", window.AlchisaUI.ESTADOS[p.estado].texto);
      fila("small", window.AlchisaUI.fecha(p.fecha) + " · Folio " + p.folio);
      caja.hidden = false;
      var a = caja.offsetWidth, izq = xs[i] * k + 14;
      caja.style.left = Math.max(0, izq + a > el.clientWidth ? xs[i] * k - a - 14 : izq) + "px";
      caja.style.top = Math.max(0, y(p.valor) * k - caja.offsetHeight - 10) + "px";
      cruz.setAttribute("x1", xs[i]); cruz.setAttribute("x2", xs[i]); cruz.setAttribute("visibility", "visible");
    }
    function ocultar() { caja.hidden = true; cruz.setAttribute("visibility", "hidden"); }
    dibujo.onpointermove = dibujo.onpointerdown = function (ev) {
      var r = dibujo.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width, mejor = 0;
      xs.forEach(function (x, i) { if (Math.abs(x - px) < Math.abs(xs[mejor] - px)) mejor = i; });
      mostrar(mejor);
    };
    dibujo.onpointerleave = function (ev) { if (ev.pointerType !== "touch") ocultar(); };
    dibujo.onfocus = function () { mostrar(actual); };
    dibujo.onblur = ocultar;
    dibujo.onkeydown = function (ev) {
      var d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
      if (d) { ev.preventDefault(); mostrar(Math.max(0, Math.min(n - 1, actual + d))); }
    };
  }

  window.AlchisaGraficas = { dona: dona, linea: linea, tendencia: tendencia, marca: marca, leerLimite: leerLimite, COLORES: COLORES };
})();
