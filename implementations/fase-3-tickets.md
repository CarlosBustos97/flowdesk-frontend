# Fase 3. Inicio y tickets

El escritorio ya puede listar, crear y seguir un ticket con los contratos que la API publica. No se llama a ninguna ruta que escriba el SLA al abrirlo.

## Qué se hizo y por qué

El inicio usa `GET /reports/tickets-summary` cuando la sonda dice que el informe está permitido. Ese informe no incluye cerrados y sí cuenta resolución `AT_RISK` y `BREACHED`. Si el informe no está permitido, las cifras salen de los totales de `GET /tickets` por estado. No se rellenan con ceros de riesgo, porque esa lista no trae el estado SLA.

Los tickets se filtran por texto, estado y prioridad. La página viaja en la query, así que cambiar de idioma no borra el filtro. El orden es el de la API: `createdAt` descendente. No hay un control de orden que la ruta no acepte.

Crear un ticket exige cliente, prioridad y una política SLA de esa misma prioridad. La organización sale de `/auth/me`. El proyecto se pide solo después de elegir cliente, porque la API rechaza un proyecto de otro cliente.

En el detalle, los botones de estado siguen las transiciones reales: empezar, pendiente, resolver, cerrar y reabrir. El ticket de la pantalla se sustituye solo con el cuerpo que devuelve el `PATCH`. Si la API responde 409, el estado visible no cambia.

Los comentarios distinguen la nota interna. Los adjuntos se avisan en el cliente si no son PDF, JPEG, PNG o texto, o si pasan de 10 MB; el servidor sigue decidiendo. El listado de adjuntos no usa el sobre `{ success, data }`. No se muestra `storagePath` ni un enlace de descarga, porque no existe esa ruta.

La fecha límite y la primera respuesta salen del ticket. No se llama a `GET /tickets/:id/sla`: esa ruta escribe estados y su respuesta no incluye las etiquetas de SLA.

## Cómo comprobarlo

```text
npm test
npm run build
```

14 pruebas. La nueva comprueba que un ticket cerrado no ofrece acciones y que el resto solo ofrece las transiciones del servicio. `npm run build` terminó bien.

Con el backend en marcha: entra, abre Tickets, crea uno eligiendo cliente y política de la misma prioridad, cambia el estado y publica un comentario. Si la API rechaza el cambio, el aviso es el mensaje del servidor y el ticket no se da por cambiado.

## Qué queda pendiente

La API del puerto 3000 no respondió, así que no se ha recorrido un ticket real ni se ha subido un archivo contra el servidor. La prioridad no se puede cambiar después de crear el ticket: el `PATCH` no acepta ese campo. Tampoco se puede dejar vacío un responsable ya asignado, porque el cuerpo no admite `null`.
