# FlowDesk

Frontend del portafolio personal de Carlos Bustos ([carlosbustos97.github.io](https://carlosbustos97.github.io/)). Escritorio de tickets en Vue 3 para la API [flowdesk-backend](https://github.com/CarlosBustos97/flowdesk-backend). Este repositorio no modifica el backend.

El plan operativo está en [plans/PLAN.md](plans/PLAN.md). Cada fase tiene un reporte en [implementations](implementations).

## Qué hace

Cubre las rutas reales de la API: sesión, tickets, comentarios, adjuntos, clientes, proyectos, usuarios, categorías, SLA, avisos, workflows, auditoría, el informe de tickets, API keys y el perfil de `/auth/me`.

No hay registro público, recuperación de contraseña, tareas, catálogo de roles ni descarga de adjuntos. Esas rutas no existen. El estado SLA de un ticket (`WITHIN_SLA`, `AT_RISK`, `BREACHED`) no se pide con `GET /tickets/:id/sla`, porque esa llamada escribe datos y no devuelve esas etiquetas. Esas cifras salen de `GET /reports/tickets-summary`.

## Arranque

Hace falta Node 21 o superior, y el backend en marcha (Postgres, Redis y `npm run dev` en `flowdesk-backend`).

```text
npm install
npm run dev
```

La interfaz abre en `http://localhost:5173`.

Otros comandos:

```text
npm test
npm run build
npm run preview
```

## API en desarrollo y en producción

Copia `.env.example` si quieres un archivo local. Los dos valores son:

- `VITE_API_BASE_URL`: vacío en desarrollo. El navegador llama al mismo origen y Vite reenvía `/auth`, `/tickets`, `/users` y el resto de rutas de la API. Si la petición pide HTML, Vite sirve la aplicación: si no, recargar `/tickets` iría al backend y devolvería un error.
- `VITE_DEV_PROXY_TARGET`: destino de ese reenvío. Por defecto `http://localhost:3000`.

El proxy existe solo con `npm run dev`. `npm run build` no lo incluye.

Si el frontend se publica en otro origen, el navegador no podrá llamar al puerto 3000: el backend tiene `CORS_ORIGIN` en el entorno, pero no registra el plugin de CORS. Hace falta un proxy inverso en producción, o registrar CORS en el backend. Este cliente no cambia esa decisión.

No pongas secretos en variables `VITE_`. El token de sesión vive en `sessionStorage` y lo añade el cliente HTTP. Una API key se muestra una vez al crearla y no se guarda en el navegador.

## Sesión e idiomas

El idioma de la interfaz es español, inglés o catalán. Si no hay preferencia, se usa el idioma del navegador y, si no está entre los tres, español. La preferencia se guarda en `localStorage` con la clave `flowdesk.locale`. Las fechas y los números usan `Intl`. El texto que escribe el usuario, y los mensajes de negocio del servidor, no se traducen.

La organización de los formularios sale de `GET /auth/me`. No hay un selector para entrar en otra. Al cerrar sesión se vacían los stores.

Los usuarios de prueba están en el seed del backend (`prisma/seed.ts`), organización `acme-corporation`. No copies esas contraseñas a este repositorio.

## Qué está comprobado

`npm test` cubre el cliente HTTP, la paridad de claves de idioma, la clasificación de la sonda, las transiciones de ticket y de proyecto, y que los alcances de API key no se repiten. `npm run build` pasa con `vue-tsc`.

Con la API en marcha se recorrió el escritorio: login, tickets (alta, asignación, comentario público e interno, adjunto y cambio de estado), clientes, proyectos, usuarios, categorías, SLA, workflows, informe, auditoría, avisos, API keys y perfil. Un 403 deja la sesión abierta. El rol de agente oculta las secciones que no puede leer. El listado de tickets no desborda a 1440, 768 ni 375 px; por debajo de 720 px la tabla pasa a bloques. El detalle del recorrido está en [implementations/fase-7-recorrido.md](implementations/fase-7-recorrido.md).
