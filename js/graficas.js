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
    if (puntos.length < 2) { el.innerHTML = '<p class="texto-suave" style="padding:24px 0">Todavía no hay suficientes muestras de este equipo para mostrar una tendencia. Aparecerá a partir de la segunda muestra.</p>'; return; }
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

  window.AlchisaGraficas = { dona: dona, linea: linea, leerLimite: leerLimite, COLORES: COLORES };
})();
