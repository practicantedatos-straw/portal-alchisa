/* =========================================================
   DATOS DE EJEMPLO (falsos)
   Sirven para ver el diseño mientras se conecta Supabase.
   La forma de estos objetos es la que espera el portal; quien haga
   la base de datos puede usarla como guía para las tablas.
   Estados válidos: "normal" | "precaucion" | "critico"
   Fechas en formato ISO: "AAAA-MM-DD" (el portal las muestra como DD/MM/AAAA)
   ========================================================= */

(function () {
  // Helper para armar parámetros rápido: [nombre, clave, valor, unidad, límite (texto), estado]
  function p(nombre, clave, valor, unidad, limite, estado) {
    return { nombre: nombre, clave: clave, valor: valor, unidad: unidad, limite: limite, estado: estado || "normal" };
  }

  function motor(visc, tbn, agua, oxid, hollin, fe, cu, al, si, na, estados) {
    estados = estados || {};
    return [
      p("Viscosidad (100 °C)", "visc", visc, "cSt", "12.5 – 16.3", estados.visc),
      p("TBN (reserva alcalina)", "tbn", tbn, "mg KOH/g", "> 5.0", estados.tbn),
      p("Agua", "agua", agua, "%", "< 0.10", estados.agua),
      p("Oxidación", "oxid", oxid, "A/cm", "< 25", estados.oxid),
      p("Hollín", "hollin", hollin, "%", "< 3.0", estados.hollin),
      p("Hierro (Fe)", "fe", fe, "ppm", "< 50", estados.fe),
      p("Cobre (Cu)", "cu", cu, "ppm", "< 25", estados.cu),
      p("Aluminio (Al)", "al", al, "ppm", "< 15", estados.al),
      p("Silicio (Si)", "si", si, "ppm", "< 20", estados.si),
      p("Sodio (Na)", "na", na, "ppm", "< 20", estados.na)
    ];
  }

  window.ALCHISA_DATOS_EJEMPLO = {
    cliente: {
      empresa: "Minera del Norte S.A. de C.V.",
      iniciales: "MN",
      rfc: "MNO980412KL8",
      codigo_cliente: "CLI-CHIH-0419",
      planta: "Unidad Santa Bárbara, Chihuahua",
      contacto: "Ing. Carlos Herrera",
      correo: "c.herrera@mineradelnorte.com",
      asesor: { nombre: "Lic. Ana Torres", telefono: "+52 (614) 412 8891", correo: "ana.torres@alchisa.com.mx" }
    },

    proximas_tomas: [
      { equipo: "Excavadora CAT 336D", detalle: "Motor diésel · cada 500 h", fecha: "2026-12-15" },
      { equipo: "Reductor Flender B3SH", detalle: "Engranes · cada 1,000 h", fecha: "2026-12-18" },
      { equipo: "Generador Cummins QSK60", detalle: "Motor diésel · cada 250 h", fecha: "2026-12-22" }
    ],

    muestras: [
      {
        folio: "ALC-2026-8492", equipo: "Excavadora CAT 336D", componente: "Motor diésel",
        lubricante: "Mobil Delvac 1 ESP 15W-40", fecha_muestreo: "2026-12-08", horas_aceite: 480,
        foto: "excavadora", estado: "normal",
        diagnostico: "El aceite mantiene su viscosidad ideal y sus aditivos están activos. Los metales de desgaste y contaminantes están dentro de los rangos saludables para este motor. El silicio (polvo) está cerca del límite, así que conviene vigilarlo.",
        recomendacion: "Tu equipo puede seguir operando con normalidad. Continúa con tu programa de mantenimiento, revisa el filtro de aire en el próximo servicio y toma la siguiente muestra en 500 horas de uso.",
        parametros: motor(14.2, 7.4, 0.05, 15, 1.4, 24, 9, 6, 18, 5)
      },
      {
        folio: "ALC-2026-8485", equipo: "Compresor Ingersoll Rand #04", componente: "Compresor de tornillo",
        lubricante: "Mobil Rarus SHC 1025", fecha_muestreo: "2026-12-06", horas_aceite: 3200,
        foto: "planta", estado: "precaucion",
        diagnostico: "La oxidación del aceite va en aumento y el TBN empieza a bajar. Esto indica que el aceite se está desgastando por temperatura, aunque todavía no hay desgaste anormal en el equipo.",
        recomendacion: "Revisa la temperatura de operación y el enfriador. Programa el cambio de aceite en las próximas 300 horas y toma una muestra de control después del cambio.",
        parametros: motor(13.1, 5.6, 0.07, 23, 0.2, 12, 4, 3, 9, 4, { oxid: "precaucion", tbn: "precaucion" })
      },
      {
        folio: "ALC-2026-8471", equipo: "Camión Haulage 777G", componente: "Transmisión",
        lubricante: "Mobiltrans HD 50", fecha_muestreo: "2026-12-04", horas_aceite: 1150,
        foto: "maquinaria", estado: "critico",
        diagnostico: "Encontramos hierro y silicio muy por encima del límite. Esto significa que está entrando polvo al sistema y que ya hay desgaste en piezas metálicas de la transmisión.",
        recomendacion: "Detén el equipo lo antes posible para inspección. Revisa sellos y respiraderos, cambia aceite y filtros, y envía una nueva muestra en 50 horas para confirmar que el problema se corrigió.",
        parametros: motor(15.9, 6.1, 0.08, 19, 0.4, 96, 21, 11, 41, 7, { fe: "critico", si: "critico", cu: "precaucion" })
      },
      {
        folio: "ALC-2026-8459", equipo: "Reductor Flender B3SH", componente: "Engranes",
        lubricante: "Mobilgear 600 XP 320", fecha_muestreo: "2026-12-01", horas_aceite: 2100,
        foto: "engranes", estado: "normal",
        diagnostico: "El lubricante está en buen estado y no hay señales de desgaste ni de agua en el reductor.",
        recomendacion: "Sigue operando con normalidad. Próxima muestra en 1,000 horas.",
        parametros: motor(14.8, 6.9, 0.03, 11, 0.1, 18, 5, 2, 7, 3)
      },
      {
        folio: "ALC-2026-8390", equipo: "Excavadora CAT 336D", componente: "Sistema hidráulico",
        lubricante: "Mobil DTE 10 Excel 46", fecha_muestreo: "2026-11-22", horas_aceite: 900,
        foto: "excavadora", estado: "normal",
        diagnostico: "El aceite hidráulico está limpio y estable. Sin presencia de agua ni partículas fuera de rango.",
        recomendacion: "Continúa con tu programa habitual de mantenimiento.",
        parametros: motor(14.0, 7.2, 0.04, 12, 0.2, 15, 6, 4, 10, 4)
      },
      // --- Historial de la transmisión del camión ---
      {
        folio: "ALC-2026-7633", equipo: "Camión Haulage 777G", componente: "Transmisión",
        lubricante: "Mobiltrans HD 50", fecha_muestreo: "2026-08-28", horas_aceite: 1100,
        foto: "maquinaria", estado: "precaucion",
        diagnostico: "Silicio en aumento: empieza a entrar polvo al sistema.",
        recomendacion: "Revisar respiraderos y sellos en el próximo servicio.",
        parametros: motor(15.6, 6.4, 0.06, 17, 0.3, 48, 14, 8, 23, 6, { si: "precaucion" })
      },
      {
        folio: "ALC-2026-6980", equipo: "Camión Haulage 777G", componente: "Transmisión",
        lubricante: "Mobiltrans HD 50", fecha_muestreo: "2026-05-15", horas_aceite: 1080,
        foto: "maquinaria", estado: "normal",
        diagnostico: "Aceite y transmisión en buen estado.", recomendacion: "Continúa con tu programa habitual.",
        parametros: motor(15.4, 6.8, 0.04, 14, 0.2, 29, 9, 5, 12, 4)
      },
      // --- Historial del motor de la excavadora (sirve para las gráficas de tendencia) ---
      {
        folio: "ALC-2026-7910", equipo: "Excavadora CAT 336D", componente: "Motor diésel",
        lubricante: "Mobil Delvac 1 ESP 15W-40", fecha_muestreo: "2026-09-18", horas_aceite: 470,
        foto: "excavadora", estado: "normal",
        diagnostico: "Parámetros dentro de rango después del cambio de filtro de aire.",
        recomendacion: "Continúa con tu programa habitual.",
        parametros: motor(14.4, 7.6, 0.04, 14, 1.2, 22, 8, 5, 12, 4)
      },
      {
        folio: "ALC-2026-7245", equipo: "Excavadora CAT 336D", componente: "Motor diésel",
        lubricante: "Mobil Delvac 1 ESP 15W-40", fecha_muestreo: "2026-06-20", horas_aceite: 510,
        foto: "excavadora", estado: "precaucion",
        diagnostico: "Ligero incremento de polvo ambiental (silicio) en el aceite.",
        recomendacion: "Revisar sellos de admisión y filtro de aire.",
        parametros: motor(14.6, 7.1, 0.05, 16, 1.6, 31, 10, 7, 24, 5, { si: "precaucion" })
      },
      {
        folio: "ALC-2026-6602", equipo: "Excavadora CAT 336D", componente: "Motor diésel",
        lubricante: "Mobil Delvac 1 ESP 15W-40", fecha_muestreo: "2026-03-14", horas_aceite: 495,
        foto: "excavadora", estado: "normal",
        diagnostico: "Aceite en buen estado.", recomendacion: "Continúa con tu programa habitual.",
        parametros: motor(14.7, 7.8, 0.03, 13, 1.1, 20, 7, 5, 11, 4)
      },
      {
        folio: "ALC-2025-5981", equipo: "Excavadora CAT 336D", componente: "Motor diésel",
        lubricante: "Mobil Delvac 1 ESP 15W-40", fecha_muestreo: "2025-12-10", horas_aceite: 505,
        foto: "excavadora", estado: "normal",
        diagnostico: "Aceite en buen estado.", recomendacion: "Continúa con tu programa habitual.",
        parametros: motor(14.9, 8.0, 0.03, 12, 1.0, 19, 7, 4, 10, 3)
      }
    ]
  };
})();
