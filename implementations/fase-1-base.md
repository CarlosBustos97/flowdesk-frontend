# Fase 1. Base visual, idioma y cliente HTTP

La aplicación ya tiene cara, idioma y una puerta de entrada. Todavía no pide permisos ni pinta tickets: eso llega en las fases siguientes. El backend no se ha tocado.

## Qué se hizo y por qué

FlowDesk necesita una interfaz propia, no una plantilla azul de administración. Esta fase deja el esqueleto para que el resto de pantallas reutilicen lo mismo: papel cálido, título en serif, texto en sans, bordes finos y oliva como color de acción.

También deja resuelto lo que no conviene repetir en cada pantalla:

- El token solo se guarda en `sessionStorage`, en `src/api/session-vault.ts`. Ninguna otra pieza escribe ahí.
- El cliente de `src/api/client.ts` añade `Authorization: Bearer` y entiende dos formas de respuesta. Si el JSON trae `success`, usa `data`. Si no lo trae, devuelve el cuerpo tal cual. Así encajan los adjuntos y los festivos, que no usan el mismo sobre que el resto.
- Un `401` en una petición autenticada borra el token y redirige al login una sola vez. Un `403` no toca la sesión. El login fallido tampoco, porque esa petición no lleva token.
- Los textos visibles salen de `src/locales/es.json`, `en.json` y `ca.json`. El idioma guardado en `localStorage` es solo la preferencia de interfaz. Si no hay preferencia, se usa el idioma del navegador cuando es `es`, `en` o `ca`; si no, español.
- En desarrollo y en pruebas, una clave de traducción ausente se señala. En pruebas, además, lanza un error.

## Cómo funciona

`npm run dev` abre Vite en el puerto 5173. `VITE_API_BASE_URL` está vacía, así el navegador habla con el mismo origen. Vite reenvía `/auth`, `/tickets` y el resto de rutas reales a `VITE_DEV_PROXY_TARGET` (`http://localhost:3000`). Ese proxy no existe en `npm run build` ni en `npm run preview`.

La pantalla de entrada pide organización, correo y contraseña, con los límites del esquema de login. Si la API acepta, se guarda el token y se pide `GET /auth/me` para conocer la organización. Esa organización no se elige en un desplegable: sale de la sesión.

La mesa tiene columna lateral en escritorio y menú desplegable por debajo de 800 px. El selector de idioma está en la barra superior y, en móvil, dentro del menú. Las secciones que aún no tienen API conectada muestran un texto que lo dice, sin cifras inventadas.

## Cómo comprobarlo

```text
npm test
npm run build
npm run dev
```

`npm test` ejecutó 10 pruebas: el árbol de claves de los tres idiomas, la detección del idioma del navegador, el sobre de respuesta, el `401` único, el `403` que conserva el token y el login fallido que no cierra sesión. Terminaron bien.

`npm run build` compiló TypeScript y generó `dist/`.

En el navegador, con el servidor de desarrollo:

- `/login` se ve en un ancho de escritorio y a 375 px, sin desbordar en horizontal.
- Cambiar a español actualiza los textos sin recargar. Tras recargar, sigue en español. La preferencia queda en `localStorage` con la clave `flowdesk.locale`.

## Qué queda pendiente

`http://localhost:3000/health` no respondió. No se ha probado un login real, ni el cierre de sesión, ni un `401` contra el servidor. La sonda de permisos y el ocultar secciones por `403` son la fase 2.

Tampoco se midió el ancho de 768 px ni el de 1440 px con una regla. El escritorio visto era ancho; el móvil se forzó a 375 px.
