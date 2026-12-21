# Portal de resultados Alchisa (front-end)

Versión unificada del diseño exportado de Stitch. Es HTML, CSS y JavaScript sin dependencias: no necesita instalar nada.

## Cómo verlo

1. Descomprime la carpeta.
2. Abre `index.html` en el navegador (doble clic).
3. Para entrar al portal usa cualquier correo y contraseña (es versión de prueba).

Para ver los estados especiales de "Mis resultados" agrega al final de la dirección:
- `resultados.html?demo=error` → "No pudimos cargar tus resultados"
- `resultados.html?demo=vacio` → "Aún no hay resultados"

Panel interno de prueba: abre `dashboard.html` (o el enlace "¿Eres personal de Alchisa?" en el login). Trae 260 muestras falsas de 8 clientes.

## Páginas

| Archivo | Qué es |
|---|---|
| `index.html` | Inicio público del **Laboratorio ALCHISA** (diseño nuevo: video de aceite, paquetes, análisis, calidad, cómo enviar, preguntas, contacto). Usa sus propios archivos: `css/sitio.css`, `js/sitio.js`, `fonts/`, `vendor/` y `video/`. Todos los botones "Consultar mi muestra" llevan a `login.html`. Los datos que faltan se ven como marcadores amarillos; el WhatsApp se llena en el objeto `CONTACTO` de `js/sitio.js`. |
| `login.html` | Iniciar sesión |
| `recuperar.html` | Recuperar contraseña |
| `resultados.html` | Mis resultados: resumen, alertas, próximas tomas, filtros y lista de muestras |
| `detalle.html?folio=...` | Detalle de una muestra: estado, diagnóstico, historial, tendencia y tabla de parámetros |
| `perfil.html` | Datos de la empresa, asesor y cambio de contraseña |
| `dashboard.html` | **Dashboard** (pestaña del portal): dashboard de todos los clientes y todas sus muestras, con filtros, gráficas que filtran al hacer clic, tabla ordenable y exportación a Excel (CSV) |

## Dónde cambiar cosas

- **Fotos, teléfono, correo, dirección y horario:** `js/config.js` (un solo lugar para todo el sitio).
  Para usar fotos propias, guárdalas en `img/` y pon la ruta, por ejemplo `"img/hero.jpg"`.
- **Colores, letras y espacios:** `css/tema-laboratorio.css` manda sobre `css/estilos.css` (mismo diseño que el inicio: petróleo `#1F3437`, aceite `#E3B21E`, Montserrat + Instrument Serif + Inter, botones en píldora). El semáforo conserva verde, ámbar y rojo.
- **Encabezado, pie de página y asistente (chat):** `js/app.js`. Se dibujan igual en todas las páginas.
- **Datos de ejemplo:** `js/datos-ejemplo.js`.

## Para quien conecte Supabase

Todas las páginas piden datos **solo** a través de `js/api.js`. Cada función ya trae un ejemplo con Supabase:

| Función | Supabase sugerido |
|---|---|
| `iniciarSesion`, `cerrarSesion`, `haySesion` | `supabase.auth` (correo y contraseña) |
| `recuperarContrasena`, `cambiarContrasena` | `auth.resetPasswordForEmail`, `auth.updateUser` |
| `obtenerPerfil` | tabla `clientes` |
| `obtenerMuestras`, `obtenerMuestra(folio)` | tablas `muestras` + `parametros` |
| `obtenerProximasTomas` | tabla `proximas_tomas` |
| `obtenerTodasLasMuestras` (panel interno) | `muestras` + `clientes` + `parametros`, solo para usuarios con rol de administrador |
| `urlPdf(folio)` | Storage, bucket `reportes` |
| `enviarPorCorreo(folio, correo)` | Edge Function del chatbot / correo |

Pasos:
1. En `js/config.js` poner `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `USAR_DATOS_DE_EJEMPLO: false`.
2. Quitar el comentario de la línea de `supabase-js` en el `<head>` de cada página.
3. Activar Row Level Security para que cada cliente vea solo sus muestras, y que solo el personal de Alchisa (rol administrador) pueda abrir `dashboard.html` y leer todas.

La forma de los datos que espera el portal está en `js/datos-ejemplo.js` (campos como `folio`, `equipo`, `componente`, `lubricante`, `fecha_muestreo`, `estado` = `normal` / `precaucion` / `critico`, y una lista de `parametros` con `nombre`, `clave`, `valor`, `unidad`, `limite`, `estado`).

## Publicar en Cloudflare

Sitio en línea: https://twilight-salad-0c24.practicante-datos.workers.dev/

El repo ya trae `wrangler.jsonc`, así que un Worker conectado a este repositorio lo publica como sitio estático (sin build). Si cambias el nombre del Worker en Cloudflare, cambia también `"name"` en `wrangler.jsonc`.
