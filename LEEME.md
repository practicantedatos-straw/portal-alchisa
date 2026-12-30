# Portal de resultados Alchisa (front-end)

Versión unificada del diseño exportado de Stitch. Es HTML, CSS y JavaScript sin dependencias: no necesita instalar nada.

## Cómo verlo

1. Descomprime la carpeta.
2. Abre `index.html` en el navegador (doble clic).
3. Para entrar al portal se necesita un usuario de la base de prueba. Con `USAR_DATOS_DE_EJEMPLO: true` en `js/config.js` sirve cualquier correo y contraseña.

Con los datos de ejemplo, para ver los estados especiales de "Mis resultados" agrega al final de la dirección:
- `resultados.html?demo=error` → "No pudimos cargar tus resultados"
- `resultados.html?demo=vacio` → "Aún no hay resultados"

Dashboard: `dashboard.html`. Solo entra el personal de Alchisa. Con los datos de ejemplo trae 260 muestras falsas de 8 clientes.

## Páginas

| Archivo | Qué es |
|---|---|
| `index.html` | Inicio público del **Laboratorio ALCHISA** (diseño nuevo: video de aceite, paquetes, análisis, calidad, cómo enviar, preguntas, contacto). Usa sus propios archivos: `css/sitio.css`, `js/sitio.js`, `fonts/`, `vendor/` y `video/`. Todos los botones "Consultar mi muestra" llevan a `login.html`. Los datos que faltan se ven como marcadores amarillos; el WhatsApp se llena en el objeto `CONTACTO` de `js/sitio.js`. |
| `login.html` | Iniciar sesión |
| `recuperar.html` | Recuperar contraseña |
| `resultados.html` | Mis resultados: resumen, alertas, próximas tomas, filtros y lista de muestras |
| `detalle.html?folio=...` | Detalle de una muestra: estado, diagnóstico, historial, tendencia y tabla de parámetros |
| `tendencias.html` | **Tendencias por aceite**: cómo cambia cada parámetro de una muestra a la siguiente. Solo une muestras del mismo cliente, mismo aceite y misma identificación (`mismaSerie` en `js/app.js`) |
| `perfil.html` | Datos de la empresa, asesor y cambio de contraseña |
| `dashboard.html` | **Dashboard** (pestaña del portal): dashboard de todos los clientes y todas sus muestras, con filtros, gráficas que filtran al hacer clic, tabla ordenable y exportación a Excel (CSV) |

## Dónde cambiar cosas

- **Fotos, teléfono, correo, dirección y horario:** `js/config.js` (un solo lugar para todo el sitio).
  Para usar fotos propias, guárdalas en `img/` y pon la ruta, por ejemplo `"img/hero.jpg"`.
- **Colores, letras y espacios:** `css/tema-laboratorio.css` manda sobre `css/estilos.css` (mismo diseño que el inicio: petróleo `#1F3437`, aceite `#E3B21E`, Montserrat + Instrument Serif + Inter, botones en píldora). El semáforo conserva verde, ámbar y rojo.
- **Encabezado, pie de página y asistente (chat):** `js/app.js`. Se dibujan igual en todas las páginas.
- **Datos de ejemplo:** `js/datos-ejemplo.js`.

## Conexión con Supabase (esquema `lab`)

Todas las páginas piden datos **solo** a través de `js/api.js`, que ya sabe leer el esquema `lab`. Mientras `USAR_DATOS_DE_EJEMPLO` sea `true`, el portal sigue con datos falsos. El portal solo lee: nunca escribe en la base.

| Portal | Base de datos |
|---|---|
| Inicio de sesión y contraseñas | Usuarios de Supabase Auth |
| Mi perfil | `client_users` + `clients` |
| Mis resultados y detalle | `reports` + `results` + `parameters` |
| Dashboard | Las mismas tablas. Solo entra quien cumple `lab.is_staff()` |
| Descargar PDF | Bucket privado `lab-reports`, con enlace temporal |

Pasos, en `js/config.js`:
1. Hoy `SUPABASE_URL` y `SUPABASE_ANON_KEY` apuntan a una base de prueba con datos inventados. Para los datos reales, cambiarlas por las de la base real (solo la clave pública, **nunca** la `service_role`).
2. `ESTATUS_VISIBLES` dice qué valores de `reports.status` ve el cliente. Hoy solo `emailed` (ya enviado por correo).
3. `USAR_DATOS_DE_EJEMPLO: false` usa la base; `true` usa los datos falsos de `js/datos-ejemplo.js`.

Para probar con reportes de prueba o sin revisar: `MOSTRAR_REPORTES_DE_PRUEBA: true`. Regresarlo a `false` antes de publicar.

La base no tiene próximas tomas, horas de aceite, límites, RFC ni asesor. Con datos reales, casi todas esas partes se ocultan. El envío por correo se activa con `ENVIO_POR_CORREO` cuando exista la función `enviar-reporte`.

## Publicar en Cloudflare

Sitio en línea: https://twilight-salad-0c24.practicante-datos.workers.dev/

El repo ya trae `wrangler.jsonc`, así que un Worker conectado a este repositorio lo publica como sitio estático (sin build). Si cambias el nombre del Worker en Cloudflare, cambia también `"name"` en `wrangler.jsonc`.
