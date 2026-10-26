# Plan del frontend de FlowDesk

Aplicación Vue 3 en esta carpeta, hermana del backend. El repositorio del backend no se modifica y su lógica no se adapta al cliente.

Se trabaja **una fase cada vez**. No se abre la siguiente si la anterior no compila o si sus pruebas fallan.

Al cerrar una fase:

1. `npm test` y `npm run build` pasan, o el reporte dice qué no pudo ejecutarse.
2. Este archivo marca la fase y resume el resultado.
3. Hay un commit solo con lo de esa fase.
4. El reporte se guarda en `implementations/`, con el nombre de la fase. Explica qué se hizo, por qué, cómo funciona, cómo probarlo y qué queda pendiente.
5. No se arrastra trabajo de la fase siguiente dentro del mismo commit.

## Cómo se conecta con la API

La API escucha en el puerto 3000. El cliente usa `VITE_API_BASE_URL`. En desarrollo queda vacía y Vite reenvía las rutas reales (`/auth`, `/tickets`, `/users`, etc.) a `VITE_DEV_PROXY_TARGET` (`http://localhost:3000`). Ese proxy es solo de desarrollo. Un despliegue en otro origen necesita un proxy de producción o CORS en el backend: el plugin de CORS no está registrado, aunque `CORS_ORIGIN` exista.

El token de sesión vive solo en `sessionStorage`, lo lee el cliente HTTP y se borra cuando el servidor responde `401`. Un único cerrojo evita varias redirecciones por el mismo fallo. Un `403` no cierra la sesión. Al salir o al entrar con otra persona se limpian los stores de Pinia. `organizationId`, leído de `GET /auth/me`, solo rellena formularios. No hay selector de otra organización.

La sonda de secciones pide los listados de lectura. Solo un `403` oculta una sección. Un fallo de red o un `500` dejan un estado de error con reintento.

La interfaz cambia después de una respuesta correcta. Un `400`, `404`, `409` o `500` no se muestra como éxito. Los mensajes de negocio del servidor se enseñan tal cual. El texto de la interfaz pasa por Vue I18n (`es`, `en`, `ca`).

## Fases

- [x] **Fase 1.** Base visual, i18n, cliente HTTP y layout. Compila, 10 pruebas pasan y el login se ve en escritorio y en 375 px. El backend no estaba en marcha, así que el inicio de sesión real queda pendiente.
- [x] **Fase 2.** Autenticación, rutas protegidas y sonda de secciones. La clasificación de 401, 403 y error de red está probada. El login contra el servidor sigue pendiente porque la API no respondía.
- [x] **Fase 3.** Inicio, tickets, comentarios, adjuntos y SLA de lectura. Compila y la transición de estados está probada. El recorrido con la API real queda pendiente.
- [x] **Fase 4.** Clientes, proyectos, usuarios, categorías, políticas y calendarios SLA. Compila y las transiciones de proyecto están probadas. El recorrido con la API real queda pendiente.
- [x] **Fase 5.** Notificaciones, workflows, auditoría, informes, API keys y perfil. Compila. El secreto de una API key no se guarda. El recorrido con la API real queda pendiente.
- [x] **Fase 6.** Responsive, accesibilidad, README y cierre honesto de lo probado. El login no desborda a 375, 768 y 1440. Recargar una ruta de la app ya no cae en el proxy. La API sigue sin responder, así que el resto de pantallas no se recorrió.
- [x] **Fase 7.** Recorrido funcional contra la API en marcha. Login, tickets, administración, avisos, workflows, auditoría, informe, API keys, perfil y el rol AGENT. Los fallos encontrados se corrigieron en este repositorio. El backend no cambió.

## Fuera de alcance

No hay registro, recuperación de contraseña, tareas, catálogo de roles, descarga de adjuntos ni estado SLA por ticket en la respuesta de lectura. `GET /tickets/:id/sla` escribe datos y no devuelve `WITHIN_SLA`, `AT_RISK` ni `BREACHED`. Esas cifras salen solo del informe.
