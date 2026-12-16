# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Publicaciones de Supabase

Configura `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` y `VITE_STORE_ID` en `.env` para desarrollo y como variables de compilación en Cloudflare Pages. Los valores `VITE_` se incluyen en el sitio público. Usa la clave publicable de Supabase.

`/publicaciones` consulta `public.publications` cuando se abre la página. Solo incorpora filas con `status = 'published'` del `store_id` configurado que la política de Supabase permite leer. Excluye `Poesía` y `Reflexiones`, que tienen sus propios listados. Las fichas traen título, categoría, resumen y fecha, según los campos disponibles. Las fichas editoriales del repositorio conservan sus enlaces y tienen prioridad si se repite un slug. También siguen visibles si Supabase no responde. Los registros provisionales `prueba` y `titulo` quedan excluidos.

## Literatura, Reflexiones y PDF

`/poesia` y `/reflexiones` consultan los registros de tipo `document` con estado `published` del sitio configurado. Cada página filtra por su categoría, `Poesía` o `Reflexiones`. Las poesías se abren en `/poesia/<slug>`. La ruta anterior `/api/literatura/<slug>/pdf` redirige a esa dirección con un 302. Las reflexiones conservan `/api/reflexiones/<slug>/pdf`.

En cada solicitud, la función comprueba la visibilidad pública, la tienda 19, el tipo y la categoría antes de acceder al bucket privado `publication-files`. Usa una firma de 60 segundos solo en el servidor y transmite el PDF con `inline` y `no-store`. Cada solicitud de rango también pasa por la función. Para sustituir un PDF y conservar el enlace, mantén el slug de la publicación.

En local, agrega `SUPABASE_SECRET_KEY` a `.env` con la clave secreta del mismo proyecto de Supabase y reinicia `npm run dev` o `npm run preview`. Vite ejecuta la misma lógica de apertura que Cloudflare y mantiene la clave en el servidor. Mantén `SUPABASE_SECRET_KEY` sin el prefijo `VITE_`.

En **Cloudflare Pages → Settings → Variables and Secrets**, configura `SUPABASE_SECRET_KEY` como secreto del entorno de ejecución. Las tres variables `VITE_` del catálogo también deben estar disponibles en ese entorno.

## Mantener una reflexión en HTML

1. Añade o completa el registro en `src/content/reflections.js`. Usa un slug único con letras minúsculas, números y guiones. Incluye el título, la descripción editorial, el autor y solo las categorías y la fecha confirmadas. Usa el formato `AAAA-MM-DD` para la fecha o deja el campo fuera.
2. Transcribe el artículo en `content` como bloques. Un párrafo usa `{ type: 'paragraph', parts: [...] }`, un encabezado usa `{ type: 'heading', level: 2, parts: [...] }` y una lista usa `{ type: 'list', ordered: true, items: [[...]] }`. Cada fragmento puede ser texto o un objeto con `text`, `href` y/o `emphasis` (`italic` o `strong`) para preservar el formato y las referencias.
3. Para una portada social propia, guarda la imagen en `public/` y completa `socialImage` con `src` (ruta pública desde `/`), `alt`, `width`, `height` y `type` (por ejemplo, `image/jpeg`). Con `socialImage: null` se usa la portada social general.
4. Cuando el texto esté aprobado, cambia `status` de `draft` a `published` y ejecuta `npm run lint` y `npm run build`. La compilación genera `dist/reflexiones/<slug>.html` con los metadatos de cada artículo publicado. Su URL directa es `/reflexiones/<slug>`. El listado de `/reflexiones` se alimenta de Supabase y abre los PDF adjuntos.

## SEO y publicación en Cloudflare Pages

- El comando de producción es `npm run build` y el directorio publicado es `dist`. El prerender usa los mismos componentes React y reutiliza el catálogo público de Supabase disponible durante la compilación. El navegador vuelve a consultar el catálogo al abrir estas páginas. Si se retira una ficha publicada, se debe recompilar para retirarla también del HTML estático. Los borradores de texto quedan fuera del bundle y del sitemap.
- El dominio canónico es `https://www.ricardoguerrero.pe`. Las páginas interiores usan rutas sin slash final. Cloudflare Pages normaliza los alias `.html` y las rutas con slash final según los archivos generados. Prueba rutas directas, redirecciones y 404 con `npx wrangler pages dev dist`.
- El build de producción presupone que la rama de producción es `main`. Los builds de otras ramas de Cloudflare llevan `noindex` en el HTML y un sitemap vacío. Para generar el mismo resultado fuera de Cloudflare, ejecuta `SEO_NOINDEX=1 npm run build`. Cloudflare añade `X-Robots-Tag: noindex` a sus previews y `npm run preview` también lo envía en local.
- Configura redirecciones permanentes de las páginas de `ricardoguerrero.pe` y `ricardo-guerrero.pages.dev` a la ruta equivalente en `https://www.ricardoguerrero.pe`. Para el apex, usa una Single Redirect Rule con el hostname exacto y las rutas HTML del sitio. Para `pages.dev`, usa Bulk Redirects con entradas exactas para esas rutas. Conserva los parámetros de consulta y apunta a la ruta final, sin slash en interiores. Deja fuera los archivos estáticos, `/api/` y los subdominios de preview. Comprueba también que HTTP llegue a HTTPS y que Inicio, una página interior y una reflexión hagan como máximo un salto desde cada alias HTTPS.
- En Google Search Console agrega la propiedad de dominio `ricardoguerrero.pe`. Quien administra el DNS debe colocar el TXT exacto que entrega Google. Tras el despliegue, envía `https://www.ricardoguerrero.pe/sitemap.xml`, inspecciona Inicio y una reflexión y revisa luego los informes de indexación y consultas.
- Open Graph y las tarjetas sociales usan imágenes públicas y metadatos por página. Estas etiquetas controlan la información disponible para las vistas previas al compartir.
