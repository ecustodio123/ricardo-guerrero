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

`/poesia` y `/reflexiones` consultan los registros de tipo `document` con estado `published` del sitio configurado. Cada página filtra por su categoría, `Poesía` o `Reflexiones`. Al abrir un PDF, las rutas `/api/literatura/<slug>/pdf` y `/api/reflexiones/<slug>/pdf` verifican que la ficha sea visible públicamente y corresponda a su categoría. La función firma el archivo adjunto del bucket privado `publication-files` durante 60 segundos.

En local, agrega `SUPABASE_SECRET_KEY` a `.env` con la clave secreta del mismo proyecto de Supabase y reinicia `npm run dev` o `npm run preview`. Vite ejecuta la misma lógica de apertura que Cloudflare y mantiene la clave en el servidor. Mantén `SUPABASE_SECRET_KEY` sin el prefijo `VITE_`.

En **Cloudflare Pages → Settings → Variables and Secrets**, configura `SUPABASE_SECRET_KEY` como secreto del entorno de ejecución. Las tres variables `VITE_` del catálogo también deben estar disponibles en ese entorno.

## Mantener una reflexión en HTML

1. Añade o completa el registro en `src/content/reflections.js`. Usa un slug único con letras minúsculas, números y guiones. Incluye el título, la descripción editorial, el autor y solo las categorías y la fecha confirmadas. Usa el formato `AAAA-MM-DD` para la fecha o deja el campo fuera.
2. Transcribe el artículo en `content` como bloques. Un párrafo usa `{ type: 'paragraph', parts: [...] }`, un encabezado usa `{ type: 'heading', level: 2, parts: [...] }` y una lista usa `{ type: 'list', ordered: true, items: [[...]] }`. Cada fragmento puede ser texto o un objeto con `text`, `href` y/o `emphasis` (`italic` o `strong`) para preservar el formato y las referencias.
3. Para una portada social propia, guarda la imagen en `public/` y completa `socialImage` con `src` (ruta pública desde `/`), `alt`, `width`, `height` y `type` (por ejemplo, `image/jpeg`). Con `socialImage: null` se usa la portada social general.
4. Cuando el texto esté aprobado, cambia `status` de `draft` a `published` y ejecuta `npm run lint` y `npm run build`. La compilación genera `dist/reflexiones/<slug>.html` con los metadatos de cada artículo publicado. Su URL directa es `/reflexiones/<slug>`. El listado de `/reflexiones` se alimenta de Supabase y abre los PDF adjuntos.
