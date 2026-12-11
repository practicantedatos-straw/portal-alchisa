/* =========================================================
   DATOS DE EJEMPLO PARA EL DASHBOARD INTERNO (todos los clientes)
   Se generan automáticamente para tener muchas muestras de prueba.
   Con Supabase, esto se reemplaza por la consulta en api.js.
   ========================================================= */

(function () {
  // Generador pseudoaleatorio fijo: siempre produce los mismos datos
  var semilla = 42;
  function azar() { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; }
  function elegir(lista) { return lista[Math.floor(azar() * lista.length)]; }
  function entre(a, b, dec) { var v = a + azar() * (b - a); var f = Math.pow(10, dec || 0); return Math.round(v * f) / f; }

  var clientes = [
    { id: "CLI-CHIH-0419", empresa: "Minera del Norte S.A. de C.V.", ciudad: "Chihuahua", sector: "Minería", asesor: "Ana Torres" },
    { id: "CLI-CHIH-0233", empresa: "Aceros de Chihuahua", ciudad: "Chihuahua", sector: "Manufactura", asesor: "Ana Torres" },
    { id: "CLI-CJS-0112", empresa: "Transportes del Pacífico", ciudad: "Cd. Juárez", sector: "Transporte", asesor: "Luis Ramírez" },
    { id: "CLI-DEL-0087", empresa: "Agroindustrias Delicias", ciudad: "Delicias", sector: "Agrícola", asesor: "Luis Ramírez" },
    { id: "CLI-CUU-0301", empresa: "Constructora Sierra Madre", ciudad: "Chihuahua", sector: "Construcción", asesor: "Ana Torres" },
    { id: "CLI-PAR-0056", empresa: "Minera Parral", ciudad: "Parral", sector: "Minería", asesor: "Jorge Medina" },
    { id: "CLI-CJS-0198", empresa: "Maquiladora Bravo", ciudad: "Cd. Juárez", sector: "Manufactura", asesor: "Luis Ramírez" },
    { id: "CLI-CUA-0044", empresa: "Generación Eléctrica Cuauhtémoc", ciudad: "Cuauhtémoc", sector: "Energía", asesor: "Jorge Medina" }
  ];

  var tipos = [
    { componente: "Motor diésel", lubricantes: ["Mobil Delvac 1 ESP 15W-40", "Mobil Delvac MX 15W-40"], equipos: ["Excavadora CAT 336D", "Camión Kenworth T880", "Generador Cummins QSK60", "Cargador CAT 980M"], foto: "maquinaria" },
    { componente: "Sistema hidráulico", lubricantes: ["Mobil DTE 10 Excel 46", "Mobil DTE 25"], equipos: ["Prensa hidráulica Schuler", "Excavadora CAT 336D", "Grúa Liebherr LTM"], foto: "tubo" },
    { componente: "Transmisión", lubricantes: ["Mobiltrans HD 50", "Mobil Delvac Synthetic ATF"], equipos: ["Camión Haulage 777G", "Tractor John Deere 8R", "Camión Kenworth T880"], foto: "maquinaria" },
    { componente: "Engranes", lubricantes: ["Mobilgear 600 XP 320", "Mobil SHC Gear 460"], equipos: ["Reductor Flender B3SH", "Molino de bolas FLS", "Banda transportadora"], foto: "engranes" },
    { componente: "Compresor", lubricantes: ["Mobil Rarus SHC 1025", "Mobil Rarus 427"], equipos: ["Compresor Ingersoll Rand", "Compresor Atlas Copco GA90"], foto: "planta" },
    { componente: "Turbina", lubricantes: ["Mobil DTE 832", "Mobil SHC 824"], equipos: ["Turbina Solar Taurus 60", "Turbina GE LM2500"], foto: "planta" }
  ];

  var PARAMS = [
    ["Viscosidad (100 °C)", "visc", "cSt", "12.5 – 16.3", 12.5, 16.3, 13.2, 15.6, 1],
    ["TBN (reserva alcalina)", "tbn", "mg KOH/g", "> 5.0", 5.0, null, 5.6, 8.2, 1],
    ["Agua", "agua", "%", "< 0.10", null, 0.10, 0.01, 0.08, 2],
    ["Oxidación", "oxid", "A/cm", "< 25", null, 25, 8, 22, 0],
    ["Hollín", "hollin", "%", "< 3.0", null, 3.0, 0.1, 2.4, 1],
    ["Hierro (Fe)", "fe", "ppm", "< 50", null, 50, 5, 42, 0],
    ["Cobre (Cu)", "cu", "ppm", "< 25", null, 25, 2, 20, 0],
    ["Aluminio (Al)", "al", "ppm", "< 15", null, 15, 1, 12, 0],
    ["Silicio (Si)", "si", "ppm", "< 20", null, 20, 3, 17, 0],
    ["Sodio (Na)", "na", "ppm", "< 20", null, 20, 1, 15, 0]
  ];

  function parametros(nivel) {
    // nivel 0 = todo bien, 1 = algún parámetro en precaución, 2 = alguno crítico
    var malos = {};
    if (nivel >= 1) malos[elegir(PARAMS)[1]] = "precaucion";
    if (nivel === 2) malos[elegir(PARAMS)[1]] = "critico";
    return PARAMS.map(function (d) {
      var est = malos[d[1]] || "normal";
      var v = entre(d[6], d[7], d[8]);
      if (est !== "normal") {
        var factor = est === "critico" ? 1.8 : 1.15;
        if (d[5] != null) v = Math.round(d[5] * factor * Math.pow(10, d[8])) / Math.pow(10, d[8]);
        else v = Math.round((d[4] / factor) * Math.pow(10, d[8])) / Math.pow(10, d[8]);
      }
      return { nombre: d[0], clave: d[1], unidad: d[2], limite: d[3], valor: v, estado: est };
    });
  }

  var muestras = [], folio = 5000;
  var hoy = new Date("2026-12-10");
  for (var i = 0; i < 260; i++) {
    var c = elegir(clientes), t = elegir(tipos);
    var dias = Math.floor(azar() * 365);
    var f = new Date(hoy.getTime() - dias * 86400000);
    var r = azar(), nivel = r < 0.68 ? 0 : r < 0.9 ? 1 : 2;
    var ps = parametros(nivel);
    var estado = nivel === 2 ? "critico" : nivel === 1 ? "precaucion" : "normal";
    folio += 1 + Math.floor(azar() * 6);
    var iso = f.toISOString().slice(0, 10);
    muestras.push({
      folio: "ALC-" + iso.slice(0, 4) + "-" + folio,
      cliente_id: c.id, empresa: c.empresa, ciudad: c.ciudad, sector: c.sector, asesor: c.asesor,
      equipo: elegir(t.equipos), componente: t.componente, lubricante: elegir(t.lubricantes), foto: t.foto,
      fecha_muestreo: iso,
      fecha_reporte: new Date(f.getTime() + (1 + Math.floor(azar() * 3)) * 86400000).toISOString().slice(0, 10),
      horas_aceite: Math.round(entre(150, 3000) / 10) * 10,
      estado: estado,
      enviado_por_correo: azar() > 0.25,
      parametros: ps
    });
  }
  muestras.sort(function (a, b) { return b.fecha_muestreo.localeCompare(a.fecha_muestreo); });

  window.ALCHISA_DATOS_ADMIN = { clientes: clientes, muestras: muestras };
})();
