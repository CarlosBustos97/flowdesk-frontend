# Fase 5. Módulos complementarios

Avisos, workflows, auditoría, el informe, las API keys y el perfil usan las rutas que existen. No se añade un canal en tiempo real, un editor visual ni un segundo informe.

## Qué se hizo y por qué

Los avisos se listan con paginación y se pueden filtrar a no leídos. Marcar uno o todos llama al `PATCH` y solo entonces cambia la fila y el contador. El título y el mensaje se muestran como llegan. El tipo sí se traduce, porque es un enum. Si `entityType` es `ticket`, hay un enlace al ticket. La barra superior pide `GET /notifications/count-unread` al entrar y cada 60 segundos, solo si la sonda dejó la sección permitida. Al cerrar sesión el contador se borra con el resto de Pinia.

Un workflow se crea con un disparador, una condición opcional y una acción. Los operadores son solo `EQUALS` y `NOT_EQUALS`. Las acciones son asignar usuario, cambiar estado o crear un aviso. El detalle enseña condiciones, acciones y las últimas 20 ejecuciones que devuelve el `GET`. Activar o desactivar espera la respuesta. No hay lienzo de reglas.

La auditoría solo acepta página y límite. Cada fila se abre en la misma lista, porque no hay `GET /audit-logs/:id`. Los JSON se pintan como texto.

Informes llama a `GET /reports/tickets-summary` sin query. La página dice que no cuenta cerrados y que no hay filtro de periodo.

Una API key se crea con nombre, alcances conocidos y caducidad opcional. El secreto se enseña en la pantalla y se descarta al cerrar el aviso. No se escribe en `localStorage` ni en `sessionStorage`. La lista muestra prefijo, alcances y fechas. Revocar usa `PATCH /api-keys/:id/revoke`.

El perfil lee `GET /auth/me` a través de la sesión. Muestra nombre, correo y organización. No hay formulario de contraseña.

## Cómo comprobarlo

```text
npm test
npm run build
```

16 pruebas. La nueva comprueba que la lista de alcances no repite códigos. La compilación terminó bien.

Con el backend en marcha: abre Avisos y mira si el contador baja al marcar uno. Crea un workflow de “ticket creado” con la acción de aviso. Abre Auditoría e Informes. Crea una API key, copia el secreto, recarga y comprueba que ya no está. El perfil debe coincidir con tu usuario, no con el de la sesión anterior.

## Qué queda pendiente

`http://localhost:3000/health` no respondió, así que ninguna de estas pantallas se ha usado contra la API. El formulario de workflow solo arma una condición y una acción, aunque el cuerpo acepta arrays. Los alcances del formulario son la lista de permisos del backend en el momento de esta fase; si el servidor añade un código nuevo, el formulario no lo ofrece hasta actualizar esa lista.
