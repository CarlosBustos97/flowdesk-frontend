# Fase 6. Cierre

El escritorio queda con la guía de arranque, sin la pantalla de “en preparación”, y con el proxy de desarrollo separado de las rutas de la aplicación.

## Qué se hizo y por qué

El README explica cómo arrancar, qué variables usa Vite y por qué un despliegue en otro origen necesita un proxy inverso o CORS. El backend no registra el plugin de CORS aunque tenga `CORS_ORIGIN`.

El proxy de desarrollo reenviaba también la navegación del navegador. Recargar `http://localhost:5173/tickets` pedía HTML y Vite lo mandaba al puerto 3000, que no estaba en marcha, así que la página salía en blanco con error 500. Ahora, si la petición pide `text/html`, Vite sirve `index.html`. Las llamadas `fetch` siguen yendo a la API.

Se quitó la pantalla y los textos de “sección en preparación”. El texto de inicio ya no dice que las cifras llegarán más adelante.

## Cómo comprobarlo

```text
npm test
npm run build
```

16 pruebas. La compilación terminó bien.

En el navegador, con la dev server en el puerto 5173:

- El login a 1440, 768 y 375 px no genera scroll horizontal. A 375 el formulario, incluida la contraseña y el botón Entrar, cabe en la vista.
- Abrir `/tickets` sin sesión lleva a `/login?redirect=/tickets`.
- `/no-existe` muestra la página de archivo.
- `curl` con `Accept: text/html` devuelve 200 en `/tickets`, `/customers`, `/workflows` y `/api-keys`. Con `Accept: */*` , `/tickets` sigue intentando el backend y responde 500 mientras la API esté parada. Eso es el comportamiento esperado.

## Qué queda sin comprobar

`http://localhost:3000/health` no respondió. No se ha iniciado sesión, no se ha creado un ticket, no se ha visto cómo un rol oculta una sección y no se han recorrido las pantallas de administración, avisos, workflows, auditoría, informe ni API keys con datos reales. Las tablas que pasan a tarjetas por debajo de 720 px están en el CSS, pero no se vieron con filas de la API.
