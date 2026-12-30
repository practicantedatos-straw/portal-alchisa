/* =========================================================
   CAPA DE DATOS (api.js)
   Todas las páginas piden datos SOLO a través de estas funciones.
   Con USAR_DATOS_DE_EJEMPLO = true (config.js) regresan datos falsos.
   Con false, leen el esquema "lab" de Supabase y traducen sus
   columnas a los nombres que usa el portal (ver aMuestra y aParametro).

   El portal solo LEE. Quién puede ver qué lo decide la base con
   Row Level Security; los filtros de aquí son solo de presentación.
   ========================================================= */

(function () {
  var cfg = window.ALCHISA_CONFIG;
  var EJ = window.ALCHISA_DATOS_EJEMPLO;
  var MOCK = cfg.USAR_DATOS_DE_EJEMPLO;
  var CLAVE_SESION = "alchisa_sesion_demo";

  var supabase = null;
  if (!MOCK) {
    if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) throw new Error("Falta SUPABASE_URL o SUPABASE_ANON_KEY en js/config.js");
    supabase = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { db: { schema: cfg.SUPABASE_ESQUEMA } });
  }

  /* ---------- Traducción: base de datos -> portal ---------- */
  var SEMAFORO = {
    green: "normal", normal: "normal",
    yellow: "precaucion", amber: "precaucion", orange: "precaucion", warning: "precaucion", caution: "precaucion",
    red: "critico", critical: "critico"
  };
  function semaforo(v) { return SEMAFORO[String(v || "").trim().toLowerCase()] || null; }

  // Fecha con hora -> "AAAA-MM-DD" en hora de Chihuahua.
  // Medianoche UTC exacta es una fecha sin hora: se respeta tal cual para no recorrerla un día.
  function soloFecha(v) {
    if (!v) return "";
    if (v.length <= 10 || /T00:00:00(\.0+)?(\+00:00|Z)$/.test(v)) return v.slice(0, 10);
    return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chihuahua", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(v));
  }

  function aParametro(r) {
    var p = r.parameters || {};
    var num = r.value_numeric == null ? null : Number(r.value_numeric);
    var signo = r.comparator && r.comparator !== "=" ? r.comparator + " " : "";
    return {
      clave: String(r.parameter_id), nombre: p.name || "Parámetro " + r.parameter_id,
      valor: num, // null cuando el resultado es texto, por ejemplo un código
      texto: num == null ? (r.value_raw || "—") : signo + num.toLocaleString("es-MX", { maximumFractionDigits: 4 }),
      unidad: r.unit || p.default_unit || "",
      signo: signo.trim(), // "<" o ">" cuando el laboratorio no da el número exacto
      grupo: p.category || "",
      limite: "", // la base no guarda el límite, solo la alarma
      estado: semaforo(r.alarm) || "sin_dato"
    };
  }

  // Une textos del laboratorio, uno por párrafo, sin vacíos ni repetidos
  function unirTextos(lista) {
    return lista.filter(function (t, i) { return t && lista.indexOf(t) === i; }).join("\n\n");
  }

  function aMuestra(r) {
    var parametros = (r.results || []).slice().sort(function (a, b) { return a.position - b.position; }).map(aParametro);
    var cliente = r.clients || {};

    // Si el reporte no trae un color conocido, se usa la peor alarma. Nunca se supone "Normal" sin datos.
    var hay = function (e) { return parametros.some(function (p) { return p.estado === e; }); };
    var estado = semaforo(r.overall_state) ||
      (hay("critico") ? "critico" : hay("precaucion") || hay("sin_dato") || !parametros.length ? "precaucion" : "normal");

    // Si falta la fecha de muestreo se usa la siguiente disponible, con su nombre real
    var fechas = [[r.sampling_at, null], [r.received_at, "Fecha de recepción"], [r.test_date, "Fecha de análisis"],
      [r.report_date, "Fecha de reporte"], [r.created_at, "Fecha de registro"]];
    var fecha = fechas.find(function (f) { return f[0]; }) || ["", null];

    return {
      id: r.id, folio: r.report_number || r.sample_id || "Sin folio",
      empresa: cliente.company_name || "Sin cliente", region: cliente.region || "",
      lubricante: r.oil_name || "Aceite sin especificar",
      componente: r.component_type || "", // en la base trae el tipo de aceite, ej. "Hidráulico, mineral"
      equipo: r.asset_name || r.sample_id || "", // solo es la identificación de la muestra
      planta: [r.asset_plant, r.asset_location].filter(Boolean).join(" · "),
      fecha_muestreo: soloFecha(fecha[0]), fecha_etiqueta: fecha[1], fecha_reporte: soloFecha(r.report_date),
      estado: estado, foto: "aceite",
      diagnostico: unirTextos([r.observations, r.diagnosis]),
      recomendacion: unirTextos([r.actions, r.recommendations]),
      enviado_por_correo: !!r.emailed_at, pdf: r.storage_path,
      parametros: parametros
    };
  }

  // Columnas exactas: no se pide raw_extraction ni otros datos internos
  var COLUMNAS = "id, report_number, sample_id, sample_description, sampling_at, received_at, test_date, report_date, created_at, " +
    "asset_plant, asset_location, asset_name, component_type, oil_name, overall_state, observations, diagnosis, actions, recommendations, " +
    "emailed_at, storage_path, clients(company_name, region), " +
    "results(parameter_id, position, value_raw, value_numeric, comparator, unit, alarm, parameters(name, category, default_unit))";

  function consultaReportes() {
    var c = supabase.from("reports").select(COLUMNAS);
    if (!cfg.MOSTRAR_REPORTES_DE_PRUEBA) {
      if (!cfg.ESTATUS_VISIBLES.length) console.warn("ESTATUS_VISIBLES está vacío en js/config.js: no se mostrará ningún reporte.");
      c = c.in("status", cfg.ESTATUS_VISIBLES).not("is_test", "is", true);
    }
    return c.order("created_at", { ascending: false }).order("id");
  }

  // Lee por páginas, porque la API limita cuántas filas entrega por consulta
  async function leerReportes() {
    var filas = [], TAM = 200, r;
    do {
      r = await consultaReportes().range(filas.length, filas.length + TAM - 1);
      if (r.error) throw r.error;
      filas = filas.concat(r.data);
    } while (r.data.length === TAM);
    return filas.map(aMuestra).sort(function (a, b) { return b.fecha_muestreo.localeCompare(a.fecha_muestreo); });
  }

  // Simula la espera de una consulta real, para que se vean los estados de "Cargando"
  function esperar(valor, ms) {
    return new Promise(function (ok) { setTimeout(function () { ok(valor); }, ms || 450); });
  }

  // Modo demo: añade ?demo=error o ?demo=vacio a la URL para ver esos estados
  var demo = new URLSearchParams(location.search).get("demo");

  window.AlchisaAPI = {
    /* ---------- Sesión ---------- */
    iniciarSesion: async function (correo, contrasena) {
      if (MOCK) {
        if (!correo || !contrasena) throw new Error("Escribe tu correo y contraseña.");
        sessionStorage.setItem(CLAVE_SESION, correo);
        return esperar({ correo: correo }, 600);
      }
      // Supabase:
      var r = await supabase.auth.signInWithPassword({ email: correo, password: contrasena });
      if (r.error) {
        throw new Error(r.error.code === "email_not_confirmed" ? "Falta confirmar tu correo. Busca el mensaje que te enviamos." :
          r.error.status === 400 ? "Correo o contraseña incorrectos." : "No pudimos conectar. Intenta de nuevo en unos momentos.");
      }
      return r.data.user;
    },

    cerrarSesion: async function () {
      if (MOCK) { sessionStorage.removeItem(CLAVE_SESION); return; }
      await supabase.auth.signOut();
    },

    haySesion: async function () {
      // En modo de prueba no se bloquea ninguna página (así se pueden abrir directo con doble clic)
      if (MOCK) return true;
      var r = await supabase.auth.getSession();
      return !!(r.data && r.data.session);
    },

    recuperarContrasena: async function (correo) {
      if (MOCK) return esperar(true, 700);
      var r = await supabase.auth.resetPasswordForEmail(correo, {
        redirectTo: location.origin + "/perfil.html"
      });
      if (r.error) throw r.error;
      return true;
    },

    cambiarContrasena: async function (nueva) {
      if (MOCK) return esperar(true, 600);
      var r = await supabase.auth.updateUser({ password: nueva });
      if (r.error) throw r.error;
      return true;
    },

    // ¿Es personal de Alchisa? Lo decide la base (lab.is_staff). Ante cualquier duda, no.
    esPersonal: async function () {
      if (MOCK) return true;
      try {
        var r = await supabase.rpc("is_staff");
        return !r.error && r.data === true;
      } catch (e) { return false; }
    },

    /* ---------- Datos del cliente ---------- */
    obtenerPerfil: async function () {
      if (MOCK) return esperar(EJ.cliente, 250);
      var u = await supabase.auth.getUser();
      if (u.error) throw u.error;
      var r = await supabase.from("client_users").select("client_id").eq("user_id", u.data.user.id);
      if (r.error) throw r.error;
      var perfil = { correo: u.data.user.email };
      var ids = r.data.map(function (x) { return x.client_id; }).filter(Boolean);
      if (!ids.length) { // usuario sin cliente ligado
        perfil.empresa = (await this.esPersonal()) ? "Personal Alchisa" : "Cuenta sin empresa asignada";
        return perfil;
      }
      var c = await supabase.from("clients").select("company_name, legal_name, client_number, region")
        .in("id", ids).order("company_name");
      if (c.error) throw c.error;
      var unir = function (campo) { return c.data.map(function (x) { return x[campo]; }).filter(Boolean).join(" · "); };
      perfil.empresa = unir("company_name") || unir("legal_name") || "Cliente Alchisa";
      perfil.codigo_cliente = unir("client_number");
      perfil.region = unir("region");
      return perfil;
    },

    obtenerMuestras: async function () {
      if (MOCK) {
        if (demo === "error") { await esperar(null, 700); throw new Error("demo"); }
        if (demo === "vacio") return esperar([], 700);
        return esperar(EJ.muestras.slice(), 700);
      }
      return leerReportes();
    },

    obtenerMuestra: async function (folio, id) {
      if (MOCK) {
        var m = EJ.muestras.find(function (x) { return x.folio === folio; });
        return esperar(m || null, 400);
      }
      if (!folio && !id) return null;
      var c = consultaReportes();
      if (id && !/^[0-9a-f-]{36}$/i.test(id)) return null;
      var r = await (id ? c.eq("id", id) : c.eq("report_number", folio)).limit(1);
      if (r.error) throw r.error;
      return r.data.length ? aMuestra(r.data[0]) : null;
    },

    // null = la base todavía no guarda este dato y la página oculta la sección
    obtenerProximasTomas: async function () {
      if (MOCK) return esperar(EJ.proximas_tomas, 300);
      return null;
    },

    /* ---------- Dashboard ---------- */
    // El personal recibe las muestras de todos los clientes; un cliente, solo las suyas (lo decide la base)
    obtenerTodasLasMuestras: async function () {
      if (MOCK) {
        if (demo === "error") { await esperar(null, 600); throw new Error("demo"); }
        return esperar(window.ALCHISA_DATOS_ADMIN.muestras.slice(), 600);
      }
      return leerReportes();
    },

    /* ---------- Acciones ---------- */
    // Enlace temporal (2 minutos) al PDF. El bucket es privado y la base revisa el permiso.
    urlPdf: async function (muestra) {
      if (MOCK) return null; // en demo no hay PDF real
      if (!muestra.pdf) throw new Error("Este reporte no tiene PDF.");
      var ruta = muestra.pdf.replace(/^\/+/, "");
      if (ruta.indexOf(cfg.SUPABASE_BUCKET_PDF + "/") === 0) ruta = ruta.slice(cfg.SUPABASE_BUCKET_PDF.length + 1);
      var r = await supabase.storage.from(cfg.SUPABASE_BUCKET_PDF).createSignedUrl(ruta, 120);
      if (r.error) throw r.error;
      return r.data.signedUrl;
    },

    // Enviar el reporte por correo. Esto lo conecta el equipo del chatbot / correo.
    puedeEnviarCorreo: MOCK || cfg.ENVIO_POR_CORREO === true,
    enviarPorCorreo: async function (folio, correo) {
      if (MOCK) return esperar(true, 800);
      if (!cfg.ENVIO_POR_CORREO) throw new Error("El envío por correo todavía no está conectado.");
      // La función debe comprobar que quien la llama puede ver ese folio
      var r = await supabase.functions.invoke("enviar-reporte", { body: { folio: folio, correo: correo } });
      if (r.error) throw r.error;
      return true;
    }
  };
})();
