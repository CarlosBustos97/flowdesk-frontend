# Fase 4. Administración

Clientes, proyectos, usuarios, categorías y SLA dejan de ser pantallas en preparación. Cada alta manda la organización que devolvió `/auth/me`. El detalle y las transiciones sustituyen la fila solo cuando la API responde bien.

## Qué se hizo y por qué

El alta de un cliente exige nombre y `organizationId`. Teléfono, empresa y correo se omiten si están vacíos, porque un string vacío no pasa el formato y la API no acepta `null` para borrarlos. Desactivar y volver a activar usan `PATCH /customers/:id/deactivate` y `/enable`.

Un proyecto se crea ligado a un cliente. Los botones de estado siguen el servicio: planificado puede activarse o cancelarse; activo puede esperar, completarse o cancelarse; en espera puede activarse, completarse o cancelarse; completado y cancelado no ofrecen más cambios. Eso está cubierto por una prueba, no solo por la plantilla.

La lista de usuarios no trae roles y no existe `GET /roles`. El formulario pide el UUID del rol y lo dice en los tres idiomas. Deshabilitar llama a `DELETE /users/:id`, que no borra la fila.

Categorías, políticas y calendarios salen activos si no se envía `isActive`. La pantalla tiene dos filtros explícitos, activos e inactivos, porque una sola llamada no devuelve ambos. El desplegable de calendario de una política nueva pide siempre los calendarios activos, aunque la lista esté mirando los inactivos.

El horario se guarda con `PUT` y sustituye el conjunto. Un día a medias no se envía. Los festivos se leen y se crean como array u objeto, sin el sobre `{ success, data }`. El borrado sí usa ese sobre. No se muestra ninguna ruta de descarga.

## Cómo comprobarlo

```text
npm test
npm run build
```

15 pruebas. La nueva comprueba las transiciones de proyecto. La compilación terminó bien.

Con el backend en marcha: crea un cliente, un proyecto de ese cliente y cambia su estado. Crea un usuario solo si tienes el UUID de un rol. En SLA, crea un calendario, guarda un horario y un festivo, y después una política de una prioridad concreta.

## Qué queda pendiente

`http://localhost:3000/health` no respondió, así que ninguna de estas pantallas se ha recorrido contra la API. El número de día del horario es el entero que guarda el servidor; las etiquetas de la interfaz usan lunes = 1. Si la organización numera el domingo como 1, el texto de la etiqueta no coincide con esa convención, aunque el entero enviado es el que se ve en el campo.
