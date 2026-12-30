/* =========================================================
   CONFIGURACIÓN GENERAL DEL PORTAL ALCHISA
   Aquí cambias fotos, datos de contacto y la conexión a Supabase
   sin tener que tocar el resto del código.
   ========================================================= */

window.ALCHISA_CONFIG = {
  // --- Conexión a Supabase (la llena quien haga la base de datos) ---
  // Mientras USAR_DATOS_DE_EJEMPLO sea true, el portal funciona con datos falsos
  // para que se pueda ver y probar el diseño.
  USAR_DATOS_DE_EJEMPLO: false,
  // PRUEBA: apunta a la base "laboratorio-prueba" (datos inventados).
  // Para la base real: poner la dirección y la clave pública del Supabase de la empresa.
  SUPABASE_URL: "https://lmvcjytyocqpucrahglu.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_7uBTJfOvZa8-L0ybDR8S9A_GaP0Tkkd",  // SOLO la clave pública (anon / publishable). Nunca la service_role: este archivo lo puede ver cualquiera.
  SUPABASE_ESQUEMA: "lab",
  SUPABASE_BUCKET_PDF: "lab-reports",
  // Valores de reports.status que ya puede ver el cliente. La base usa:
  // processing, extracted, emailed, manual_review y rejected.
  // Por seguridad solo se muestran los ya enviados por correo. Falta que Alchisa confirme si "extracted" también.
  // Si se deja vacío no se muestra ningún reporte.
  ESTATUS_VISIBLES: ["emailed"],
  // true = muestra también reportes de prueba (is_test) y sin revisar. Solo para probar la conexión.
  MOSTRAR_REPORTES_DE_PRUEBA: false,
  // Cambiar a true cuando exista la función que envía el reporte por correo.
  ENVIO_POR_CORREO: false,

  // --- Datos de contacto (aparecen en el pie de página) ---
  CONTACTO: {
    telefono: "+52 (614) 192 6025",
    correo: "resultados@alchisa.com.mx",
    horario: "Lun a Vie: 8:00 – 18:00 h · Sáb: 9:00 – 13:00 h",
    direccion: "Av. Tecnológico 4200, Col. Industrial, Chihuahua, Chih.",
    whatsapp: "#",
    facebook: "#",
    linkedin: "#",
    // Enlace de Google Maps para el botón "Cómo llegar"
    mapa: "https://maps.google.com/?q=Av.+Tecnol%C3%B3gico+4200+Chihuahua"
  },

  // --- Fotos ---
  // Las fotos están en la carpeta img/. Para cambiar una, guarda la nueva en img/
  // y cambia la ruta aquí, por ejemplo: "img/hero.jpg".
  // Si una foto no carga, se ve un fondo azul/dorado en su lugar (no se rompe el diseño).
  // Imagen junto al nombre del aceite en las listas:
  //   "frasco" = frasco de muestra · "ninguna" = solo nombre y tipo · "foto" = la foto de antes · "iconos" = ícono por tipo
  IMAGEN_ACEITE: "frasco",

  FOTOS: {
    hero: "img/ejecutiva-reporte.webp",
    ejecutiva: "img/ejecutiva-reporte.webp",
    equipo: "img/equipo-alchisa.webp",
    entrega: "img/entrega-muestras.webp",
    frascos: "img/analisis-cristaleria-1200.webp",
    tubo: "img/frasco-pipeta.webp",
    frasco: "img/frasco-pipeta.webp",
    fs01: "img/fs01-aplicando-muestra.webp",
    fs01equipo: "img/fs01-equipo.webp",
    mp01: "img/pipeta-mp01.webp",
    aceite: "img/analisis-vertido-1200.webp", // muestras, dentro del portal
    maquinaria: "img/mina-excavadora-camion.webp",
    planta: "img/laboratorio-equipos.webp",
    engranes: "img/engranes-aceite.webp",
    login: "img/envase-aceite-1200.webp",
    excavadora: "img/maquinaria-minera.webp"
  }
};
