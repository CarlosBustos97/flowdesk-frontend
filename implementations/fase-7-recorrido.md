# Fase 7. Recorrido funcional

Se recorrió el escritorio con la API en marcha, en el puerto 3000, y con la dev server en el puerto 5173. La sesión de prueba fue la de `admin@acme.test` en la organización `acme-corporation`. Después se cerró sesión y se entró con `agent@acme.test`. Las contraseñas están en `prisma/seed.ts` del backend y no se copian aquí.

El backend no se modificó. Los fallos eran de este cliente: el proxy, el sobre de usuarios y pantallas que ocultaban datos válidos cuando un catálogo auxiliar respondía 403.

## Qué se hizo y por qué

`ticket-categories` no estaba en el proxy de Vite. El formulario de ticket recibía el HTML de la aplicación, el selector de categoría quedaba vacío y el aviso era genérico. El proxy ahora incluye esa ruta. Si una respuesta llega como `text/html`, el cliente la trata como error y muestra `errors.proxy`.

El alta, la ficha, la edición y la deshabilitación de usuarios devuelven `data.user`. El cliente leía el objeto como si fuera el usuario, `id` salía vacío y la pantalla se quedaba en el listado con el mensaje genérico, aunque el usuario ya existía. Esas cuatro llamadas desenvuelven `user`.

Un archivo de 14 bytes se veía como `0 MB`. El tamaño usa bytes, kilobytes o megabytes según el valor.

El listado de proyectos del agente pedía también los clientes. El agente puede ver proyectos y el servidor responde 403 en clientes, así que la página entera mostraba el error y ocultaba las filas. El listado y el catálogo de clientes van por separado. Si los clientes responden 403, el listado sigue y el formulario de alta se sustituye por una nota.

La ficha de un ticket hacía lo mismo: el ticket llegaba bien y el 403 del catálogo de clientes o de categorías sustituía la ficha por el error. Ahora el ticket, los comentarios y los adjuntos se muestran igual, y el desplegable conserva el valor actual del ticket. Un 403 de categorías en el alta ya no tumba el resto de catálogos.

## Cómo funciona

La sesión sigue en `sessionStorage`. Un 403 deja la sesión abierta y enseña la página de permiso o el mensaje del servidor. Al cerrar sesión, `sessionStorage` queda vacío. Al entrar el agente, el saludo, el menú y el contador de avisos son los suyos.

El agente ve Inicio, Tickets, Avisos y Proyectos. Usuarios, clientes, categorías, SLA, workflows, informe, auditoría y API keys llevan a la página de permiso. En inicio, las cifras salen de los listados de tickets y la actividad reciente sale de sus avisos.

## Cómo comprobarlo

```text
npm test
npm run build
```

17 pruebas. La compilación terminó bien.

Recorrido hecho en el navegador, con la sesión de administración:

- Login, inicio con las cifras del informe y actividad reciente de auditoría.
- Ticket «Recorrido de la mesa»: cliente, proyecto, categoría, política media, responsable, comentario público, adjunto `nota-recorrido.txt` (14 B) y paso a «En curso».
- Reasignación a Acme Manager. La ficha cambió después de guardar.
- Búsqueda «Recorrido de la mesa» y búsqueda sin resultados.
- Alta con prioridad urgente y política media: la pantalla se queda en `/tickets/new` y muestra `The priority defined for the ticket does not match the selected SLA policy`.
- Cliente «Cliente recorrido»: alta, nota, desactivar y volver a activar.
- Proyecto «Proyecto recorrido»: alta, activar y dejar en espera.
- Usuario «Recorrido Agent»: el alta real ya existía por el fallo del sobre; la ficha abre y pasa a activo. «Recorrido Dos» se crea, abre su ficha y queda inactivo.
- Categoría «Categoría recorrido»: alta, desactivar, verla en inactivas y volver a activarla.
- Calendario «Calendario recorrido» (`Europe/Madrid`), lunes 09:00–17:00, festivo añadido y quitado.
- Política «Política recorrido», prioridad urgente, desactivada, vista en inactivas y activada de nuevo.
- Workflow «Flujo recorrido»: ticket creado, condición de prioridad HIGH y acción de cambiar a OPEN. La ficha muestra la condición, la acción y cero ejecuciones. Se desactiva y se vuelve a activar.
- Informe sin filtro de periodo.
- Auditoría paginada. El JSON de valores se ve como texto.
- Aviso marcado como leído, enlace al ticket y «Marcar todos». El contador pasó de 1 a 0. El filtro de no leídos queda vacío.
- API key «Clave recorrido», alcance `users.view`. El secreto `fdk_…` se muestra una vez, desaparece al cerrarlo y la lista enseña el prefijo. Después se revoca.
- Perfil con nombre, correo y organización, y actualización desde el servidor.
- Cerrar sesión y entrar como agente.

Con el agente:

- El menú queda en Inicio, Tickets, Avisos y Proyectos.
- `/users` y `/audit` van a la página de permiso y la sesión sigue siendo Acme Agent.
- El inicio usa los listados y muestra 1 ticket asignado a ese usuario.
- Proyectos lista «Proyecto recorrido» y explica que el alta pide el listado de clientes.
- Activar ese proyecto responde 403, el estado sigue en espera y la sesión no se cierra.
- La ficha «Recorrido de la mesa» muestra responsable, comentario y adjunto.
- El alta de ticket muestra el permiso denegado: ese rol no puede listar clientes ni políticas SLA, así que los selectores quedan vacíos.

## Ejecución del workflow

«Flujo recorrido» pedía dejar el ticket en `OPEN` al crearlo. Un alta ya nace en `OPEN`, y esa transición no es válida. La acción quedó en `IN_PROGRESS`, que sí parte de abierto.

Un ticket de prioridad media, «Control media sin regla», sigue en `OPEN` y no generó ejecución. El ticket de prioridad alta «Alta que debe entrar en curso» quedó en `IN_PROGRESS` y la ficha de la regla muestra una ejecución completada, sin error. La respuesta del alta sigue trayendo el estado anterior a la regla; la ficha lee el ticket ya actualizado.

## Cierre del barrido

En el ticket de prioridad alta se publicó «Nota interna del barrido.» con la casilla marcada. La API guardó `isInternal: true` y la ficha muestra la marca «Nota interna».

El listado de tickets, ya con sesión, no desborda a 1440, 768 ni 375 px. A 1440 y 768 la tabla conserva la cabecera. A 375 la cabecera se oculta y cada celda pasa a bloque.

El diálogo nativo de archivos no se abrió: el adjunto de la fase se construyó en la página y la ficha lo lista a 14 B. Un corte de red durante la sonda no se reprodujo en el navegador. La clasificación de 403, 401 y error sigue en `src/app/access.test.ts`.
