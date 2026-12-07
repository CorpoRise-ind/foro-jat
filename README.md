# Foro Jóvenes Atiempo

Foro cerrado para estudiantes de preparatoria y universidad. Aquí comparten sus proyectos, emprendimientos, voluntariados, vacantes y el impacto social que generan en su comunidad, con texto, fotos e imágenes.

- **Acceso por invitación:** solo se registra quien tiene un código vigente creado por el equipo.
- **Filtros por tema:** Proyecto · Emprendimiento · Voluntariado · Vacante · Impacto social, más un buscador.
- **Comunidad:** reacciones ("Me inspira"), comentarios y perfiles.
- **Moderación:** reportes, ocultar contenido, suspender cuentas y restablecer contraseñas.
- **Diseño:** Bootstrap 5.3 con la identidad visual de Jóvenes Atiempo (JAT): colores, Poppins y un logo generado en código.

Stack: **Supabase** (Postgres, Auth y Storage) · página estática en **GitHub Pages** · Bootstrap 5.3 (tema propio en Sass) · JavaScript sin frameworks.

- **Datos:** publicaciones, comentarios, cuentas y fotos se guardan en tu proyecto de Supabase.
- **Reglas:** viven en la base de datos (`supabase/schema.sql`). La página no puede saltárselas: las tablas están cerradas y todo pasa por funciones que revisan la sesión, el rol y el estado de la cuenta.
- **Página:** un sitio estático (HTML, CSS y un solo `app.js`) que se puede publicar en cualquier hosting estático.

---

## Puesta en marcha con Supabase (una sola vez)

1. **Crea el proyecto** en [supabase.com](https://supabase.com) (el plan gratuito alcanza para empezar). Guarda para ti la contraseña de la base de datos: el foro no la necesita.
2. **Crea la base de datos:** en **SQL Editor → New query**, pega todo [`supabase/schema.sql`](supabase/schema.sql) y presiona **Run**.
   - Al terminar muestra el **código de la primera cuenta del equipo**: es de un solo uso y vence en 30 días.
   - Se puede volver a correr cuando cambie el archivo: no borra datos.
3. **Correo de confirmación:** en **Authentication → Sign In / Providers → Email**, desactiva **Confirm email**.
   - El código de invitación ya controla quién entra.
   - El correo gratuito de Supabase solo llega a los miembros de tu equipo de Supabase.
   - Si prefieres pedir confirmación, configura antes un SMTP propio y pon la dirección del foro en **Authentication → URL Configuration → Site URL**.
4. **Conecta la página:** en **Project Settings → API Keys** copia la **Project URL** y la clave **publishable** (o *anon*) a `foro.config.json`:

   ```json
   { "siteUrl": "https://corporise-ind.github.io/foro-jat/", "supabaseUrl": "https://xxxx.supabase.co", "supabaseKey": "sb_publishable_…" }
   ```

   Esa clave es pública por diseño: va dentro de la página y solo permite lo que dejan las reglas de `schema.sql`. **Nunca** pongas aquí la clave *secret* ni la *service_role*.
5. **Publica** (ver abajo), abre el foro, ve a **Crear cuenta** y usa el código del paso 2. Esa cuenta queda como equipo (admin). Desde **Panel → Códigos** creas los códigos para estudiantes.

## Publicar en GitHub Pages

```bash
npm install
npm run build        # genera dist/ con foro.config.json
```

Sube el contenido de `dist/` a la rama `gh-pages` (GitHub → Settings → Pages → *Deploy from a branch* → `gh-pages` / root). El sitio usa rutas relativas, así que funciona dentro de `/foro-jat/` o en cualquier otro dominio o carpeta.

El build también copia el juego **Jatty en Monterrey** (`public/juego/`) a `dist/juego/`, así que queda en https://corporise-ind.github.io/foro-jat/juego/. Es una página independiente: no usa Supabase ni el código del foro, y trae sus propias fuentes (Press Start 2P y Nunito) y su imagen para redes (`og.png`).

## Desarrollo local

```bash
npm install
npm run dev          # http://127.0.0.1:4173, se recompila al guardar (usa el proyecto de foro.config.json)
npm run build:css    # después de cambiar scss/
```

Las pruebas no tocan tu proyecto de Supabase: usan un Postgres local con el mismo `schema.sql` (ver [Pruebas](#pruebas)).

## Respaldos

- **Base de datos:** Supabase guarda respaldos diarios en los planes de pago. En el gratuito, exporta desde **Database → Backups** o con `pg_dump` y la cadena de conexión del proyecto.
- **Fotos:** viven en el depósito `fotos` (**Storage**).
- **Proyecto inactivo:** en el plan gratuito Supabase pausa los proyectos sin actividad por una semana. Se reactivan desde el panel sin perder datos.

## Cómo controlar el acceso

En **Panel → Códigos de acceso**:

- **Crear códigos:** uno por escuela, grupo o evento (por ejemplo `PREPA9-3B`), o deja que se genere solo (`JAT-XXXX-XXXX`, sin caracteres ambiguos).
- **Límites opcionales:** número máximo de registros y fecha de vencimiento.
- **Compartir:** copia el código o el **enlace de invitación**. El enlace ya trae el código, así que la persona solo llena su perfil.
- **Cerrar el registro:** desactiva el código. Las cuentas ya creadas siguen activas.

En **Panel → Estudiantes** ves qué código usó cada persona, y puedes:

- **Suspender una cuenta:** pierde el acceso en su siguiente acción, se cierran sus sesiones y se ocultan sus publicaciones.
- **Reactivarla.**
- **Hacer o quitar admin.**
- **Restablecer su contraseña:** genera una contraseña temporal para compartirla en privado y cierra sus sesiones abiertas.

## Moderación

- **Reportes:** cualquier estudiante puede reportar una publicación o un comentario.
- **Revisión:** en **Panel → Reportes** el equipo oculta el contenido o descarta el reporte.
- **Contenido oculto:** deja de verse en el foro. Solo lo ven su autor (con un aviso) y el equipo.
- **Moderar directamente:** el equipo también puede ocultar o eliminar cualquier publicación desde su menú (⋯).

## Privacidad (el foro incluye menores de edad)

- **Foro cerrado:** sin sesión no se ve nada.
  - Las tablas tienen RLS activado y ninguna política: nadie las lee directamente, ni con la clave pública.
  - Todo pasa por funciones que exigen una cuenta activa.
- **Fotos privadas:** el depósito `fotos` no es público. Las fotos se muestran con enlaces firmados que vencen en 24 horas, y solo los obtiene una cuenta activa. Cada quien sube únicamente a su propia carpeta.
- **Fotos limpias:** el navegador las vuelve a dibujar antes de subirlas, a WebP (o JPEG) de máximo 1600 px. Se **eliminan los metadatos EXIF, incluida la ubicación GPS**.
- **Datos privados:** el correo nunca aparece en perfiles públicos. Solo lo ven la propia persona y el equipo.
- **Contraseñas y sesiones:** las maneja Supabase Auth (bcrypt, tokens que se renuevan solos y límites de intentos).
- **Política de seguridad del navegador:** la CSP solo permite scripts propios, sin scripts en línea, y conexiones únicamente al proyecto de Supabase.

---

## Marca Jóvenes Atiempo (JAT)

### Dónde vive

| Archivo | Qué contiene |
|---|---|
| `scss/_tokens.scss` | **Única fuente de verdad** de los colores: marca, escalas, degradados y colores semánticos |
| `scss/jat.scss` | Tema de Bootstrap 5.3 (colores, Poppins, bordes, botones) y los componentes propios del foro |
| `public/css/jat.css` | El tema ya compilado. Se regenera con `npm run build:css` después de cambiar `scss/` |
| `public/brand/` | Logo e isotipo (claro y oscuro), íconos e imagen para redes |
| `scripts/brand-geometry.js`, `scripts/build-brand.js` | Generan el logo en código. Se regeneran con `npm run build:brand` |

### Paleta

| Token | Color | En Bootstrap | Uso |
|---|---|---|---|
| `$jat-navy` | `#0D2637` | `dark`, texto | Texto principal y encabezados |
| `$jat-purple` | `#7B4CA7` | `primary` | Acento principal: botones, estados activos, foco |
| `$jat-blue` | `#77BFE4` | `info` | Acento secundario: fondos, chips, botón secundario, decoración |
| `$jat-gradient` | morado → azul cielo | | Degradado de marca (como el wordmark "atiempo") |

Así, las clases de Bootstrap ya salen con la marca: `btn-primary` es morado, `btn-info` azul cielo, `text-bg-dark` navy.

**Escalas 50–950:** el mismo número de paso tiene la misma luminancia en los tres colores, así el contraste es predecible.

- Pasos **600 o más oscuros:** sirven como texto sobre blanco (≥ 6:1).
- Pasos **300 o más claros:** sirven como fondo con texto navy (≥ 7.6:1).
- Cada color de marca vive en el paso que le corresponde por luminancia: navy = 900, morado = 600, azul cielo = 300.

**Semánticos:** en componentes usa siempre los semánticos (`$color-text`, `$color-accent`, `$color-link`…) o las clases de Bootstrap, no los colores de marca directamente.

**Cambiar el diseño:** edita `scss/`, corre `npm run build:css` y versiona también `public/css/jat.css`. La prueba `npm test` avisa si el CSS compilado quedó desactualizado.

### Reglas de accesibilidad (WCAG AA, verificadas en `tests/unit/brand.test.js`)

- **Azul cielo sobre blanco: 2.0:1.** Nunca se usa como texto. Para enlaces se usa `$jat-blue-700` (8.4:1).
- **Botón principal:** morado con texto blanco (6.1:1).
- **Botón secundario (`btn-info`):** azul cielo con texto navy (7.7:1).
- **Bordes de campos:** `$jat-navy-500`, con contraste de al menos 3:1.
- **El degradado es decorativo** (franjas, bordes, portada del perfil, logo). Ningún color de texto pasa AA en todo su recorrido: el blanco falla en el extremo azul y el navy en el morado.

### Tipografía y logo

- **Fuente:** Poppins (geométrica), servida desde el propio sitio sin Google Fonts.
- **Pendiente de confirmar:** no había archivo de marca original, así que Poppins está **sin confirmar** como fuente oficial. Para cambiarla, edita `$font-family-sans-serif` y los `@font-face` en `scss/jat.scss`, corre `npm run build:css` y regenera el logo.
- **Logo:** se recreó en código a partir de la descripción de la marca:
  - Isotipo: tres óvalos entrelazados navy, morado y azul cielo.
  - Wordmark: "jóvenes" en Poppins 300 y "atiempo" en Poppins 700 con degradado.
- **Ajustar el logo:** cambia la geometría en `scripts/brand-geometry.js` y corre `npm run build:brand`.

## Pruebas

```bash
npm test            # reglas de la base de datos (schema.sql en un Postgres local), contraste WCAG y tema Bootstrap (31 pruebas)
npm run test:e2e    # flujo completo en Chromium, escritorio y móvil, contra el esquema real (27 pruebas)
```

**Qué necesitan:** PostgreSQL 15 o más reciente instalado en la computadora (`pg_config`, `initdb` y `pg_ctl` en el PATH).

- Cada corrida crea un clúster temporal y lo borra al terminar.
- Para usar un servidor que ya tengas: `JAT_TEST_PG=postgres://postgres@127.0.0.1:5432/postgres npm test`.

**Cómo prueban:**

- `tests/support/supabase-stubs.sql` crea lo mínimo de Supabase: roles, `auth.users`, `auth.uid()` y Storage.
- `tests/support/fake-supabase.js` atiende las mismas rutas que usa supabase-js (Auth, RPC y Storage).
- Cada petición corre con el rol y el JWT de la sesión, así que RLS y permisos funcionan como en Supabase.

El flujo de navegador cubre todo el recorrido:

1. Crear un código.
2. Rechazar un código inválido.
3. Registrarse con el enlace.
4. Publicar con foto.
5. Reaccionar y comentar.
6. Filtrar y buscar.
7. Reportar y moderar.
8. Suspender una cuenta y cerrar el código.
9. Restablecer una contraseña.
10. Editar el perfil, la foto y la contraseña.
11. Borrar una publicación con sus fotos.
12. Revisar en celular los botones de 44 px y que nada se desborde.

Si tu Chromium está en otra ruta: `PW_CHROMIUM_PATH=/ruta/chrome npm run test:e2e`.

## Estructura

```
jat-foro/
  supabase/schema.sql   base de datos: tablas, funciones (API del foro), RLS y depósito de fotos
  foro.config.json      dirección del sitio y conexión pública con Supabase
  scss/                 tema Bootstrap JAT: _tokens.scss (colores) y jat.scss (tema + componentes)
  public/               interfaz: index.html, css/jat.css (compilado), js/ (vistas), brand/
    juego/              juego Jatty en Monterrey (página independiente, se publica en /juego/)
    js/lib/api.js       conexión con Supabase (Auth, RPC y Storage) detrás de las mismas rutas
    js/lib/images.js    fotos re-dibujadas en el navegador (sin EXIF/GPS)
  scripts/              build (sitio en dist/), serve, build-css, build-brand
  tests/unit/           reglas de la base de datos y marca (node:test)
  tests/e2e/            pruebas de navegador (Playwright)
  tests/support/        Postgres local, Supabase simulado y servidor de pruebas
```
