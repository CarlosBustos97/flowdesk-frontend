# Fase 2. Sesión y secciones visibles

La mesa ya distingue “no tienes permiso” de “no hemos podido preguntar”. El token sigue viviendo solo en `sessionStorage`.

## Qué se hizo y por qué

`GET /auth/me` no devuelve roles ni permisos, y no existe un listado de roles. Si ocultáramos una sección ante cualquier fallo, un corte de red parecería una prohibición. Por eso, al entrar, el cliente pide en paralelo los listados de lectura (`limit=1`, y el informe sin parámetros porque su esquema no admite query).

- `403`: la sección se oculta y, si se abre la ruta a mano, se muestra la página de acceso denegado.
- `401`: se borra la sesión y se vuelve al login una sola vez. No se interpreta como falta de permiso.
- Red, `500` u otro fallo: la sección sigue visible y aparece un aviso con reintento. La sesión no se cierra.

SLA se muestra si se puede ver políticas o calendarios. Solo desaparece cuando las dos responden `403`.

Al cerrar sesión, o al entrar con otra cuenta, `resetClientState` vacía la sonda y los avisos. La organización sigue saliendo de `/auth/me`; no hay selector.

## Cómo funciona

La guarda de `src/router/index.ts` exige token para la mesa. Si el token existe y todavía no hay usuario, llama a `/auth/me`. Después lanza la sonda si no se ha completado. El cierre de sesión pide `POST /auth/logout` y solo borra el estado local cuando el servidor responde bien, o cuando responde `401` porque la sesión ya no existía. Un `500` deja la sesión abierta y muestra el error, para no fingir que se cerró.

## Cómo comprobarlo

```text
npm test
npm run build
```

13 pruebas en total, 3 nuevas en `src/app/access.test.ts`: el `403` es prohibido, el `401` es sesión caducada, y un `500` o un `TypeError` de red son un error reintentable. `npm run build` terminó bien.

## Qué queda pendiente

La API en el puerto 3000 no respondió durante esta fase. No se ha visto, con un usuario real, qué secciones oculta el agente frente al administrador, ni un `401` de sesión caducada contra el servidor. Eso hay que probarlo cuando el backend esté en marcha.
