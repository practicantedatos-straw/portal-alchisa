/* =========================================================
   CAPA DE DATOS (api.js)
   Todas las páginas piden datos SOLO a través de estas funciones.
   Hoy regresan datos de ejemplo. Para conectar Supabase, se cambia
   el contenido de cada función (hay un ejemplo comentado en cada una)
   y se pone USAR_DATOS_DE_EJEMPLO = false en config.js.
   No hay que tocar el HTML.

   Para usar Supabase, agrega en cada página (antes de api.js):
   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
   ========================================================= */

(function () {
  var cfg = window.ALCHISA_CONFIG;
  var EJ = window.ALCHISA_DATOS_EJEMPLO;
  var MOCK = cfg.USAR_DATOS_DE_EJEMPLO;
  var CLAVE_SESION = "alchisa_sesion_demo";

  var supabase = null;
  if (!MOCK && window.supabase && cfg.SUPABASE_URL) {
    supabase = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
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
      if (r.error) throw new Error("Correo o contraseña incorrectos.");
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

    /* ---------- Datos del cliente ---------- */
    obtenerPerfil: async function () {
      if (MOCK) return esperar(EJ.cliente, 250);
      // Ejemplo: tabla "clientes" ligada al usuario con Row Level Security
      var r = await supabase.from("clientes").select("*").single();
      if (r.error) throw r.error;
      return r.data;
    },

    obtenerMuestras: async function () {
      if (MOCK) {
        if (demo === "error") { await esperar(null, 700); throw new Error("demo"); }
        if (demo === "vacio") return esperar([], 700);
        return esperar(EJ.muestras.slice(), 700);
      }
      // Ejemplo: tabla "muestras" (RLS filtra para que cada cliente vea solo lo suyo)
      var r = await supabase.from("muestras")
        .select("*, parametros(*)")
        .order("fecha_muestreo", { ascending: false });
      if (r.error) throw r.error;
      return r.data;
    },

    obtenerMuestra: async function (folio) {
      if (MOCK) {
        var m = EJ.muestras.find(function (x) { return x.folio === folio; });
        return esperar(m || null, 400);
      }
      var r = await supabase.from("muestras").select("*, parametros(*)").eq("folio", folio).single();
      if (r.error) throw r.error;
      return r.data;
    },

    obtenerProximasTomas: async function () {
      if (MOCK) return esperar(EJ.proximas_tomas, 300);
      var r = await supabase.from("proximas_tomas").select("*").order("fecha");
      if (r.error) throw r.error;
      return r.data;
    },

    /* ---------- Dashboard interno (personal de Alchisa) ---------- */
    // Con Supabase, solo usuarios con rol de administrador deben poder leer
    // las muestras de todos los clientes (se controla con Row Level Security).
    obtenerTodasLasMuestras: async function () {
      if (MOCK) {
        if (demo === "error") { await esperar(null, 600); throw new Error("demo"); }
        return esperar(window.ALCHISA_DATOS_ADMIN.muestras.slice(), 600);
      }
      var r = await supabase.from("muestras")
        .select("*, clientes(empresa, ciudad, sector, asesor), parametros(*)")
        .order("fecha_muestreo", { ascending: false });
      if (r.error) throw r.error;
      // Aplana los datos del cliente para que el dashboard los lea igual que en el ejemplo
      return r.data.map(function (m) { return Object.assign({}, m.clientes, m); });
    },

    /* ---------- Acciones ---------- */
    // URL del PDF oficial del reporte (por ejemplo, en Supabase Storage)
    urlPdf: async function (folio) {
      if (MOCK) return null; // en demo no hay PDF real
      var r = supabase.storage.from("reportes").getPublicUrl(folio + ".pdf");
      return r.data.publicUrl;
    },

    // Enviar el reporte por correo. Esto lo conecta el equipo del chatbot / correo.
    enviarPorCorreo: async function (folio, correo) {
      if (MOCK) return esperar(true, 800);
      // Ejemplo con una Edge Function de Supabase:
      var r = await supabase.functions.invoke("enviar-reporte", { body: { folio: folio, correo: correo } });
      if (r.error) throw r.error;
      return true;
    }
  };
})();
