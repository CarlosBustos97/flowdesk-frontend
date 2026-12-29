# FlowDesk Frontend

Interfaz web para la gestión de solicitudes de soporte de FlowDesk. Permite a los usuarios autenticados consultar y gestionar tickets y acceder a las secciones disponibles según sus permisos.

Forma parte del portafolio de [Carlos Bustos](https://carlosbustos97.github.io/) y consume la API de [FlowDesk Backend](https://github.com/CarlosBustos97/flowdesk-backend).

## Características

- Inicio de sesión y rutas protegidas.
- Panel de inicio y listado de tickets.
- Consulta y gestión de comentarios y adjuntos.
- Administración de clientes, proyectos y usuarios.
- Gestión de categorías y configuración SLA.
- Consulta de notificaciones, workflows, auditoría e informes.
- Administración de API keys y perfil.
- Control de visibilidad de secciones según permisos de la API.
- Interfaz en español, inglés y catalán.
- Diseño adaptable a escritorio, tablet y móvil.

## Stack tecnológico

- Vue 3
- TypeScript
- Vite
- Pinia
- Vue Router
- Vue I18n

## Organización del proyecto

La aplicación separa la presentación, las vistas, los componentes reutilizables, los stores y la comunicación HTTP. El detalle del proceso de desarrollo está documentado en:

- [Plan de implementación](plans/PLAN.md)
- [Reportes por fase](implementations/)

## Requisitos

- Node.js 21 o superior, de acuerdo con el entorno utilizado durante la validación.
- npm.
- FlowDesk Backend en ejecución para probar la integración completa.

## Instalación y ejecución

1. Instala las dependencias:

```bash
npm install
```

2. Configura las variables locales si necesitas cambiar el destino de la API. Consulta [`.env.example`](.env.example).

3. Inicia el servidor de desarrollo:

```bash
npm run dev
```

Vite inicia la aplicación en `http://localhost:5173`.

## Comandos disponibles

```bash
npm test
npm run build
npm run preview
```

- `npm test`: ejecuta las pruebas del frontend.
- `npm run build`: valida los tipos y genera la compilación de producción.
- `npm run preview`: sirve localmente la compilación generada.

## Integración con la API

En desarrollo, Vite reenvía las rutas de la API al backend, cuyo destino predeterminado es `http://localhost:3000`. Esta configuración de proxy solo existe en el servidor de desarrollo.

Para publicar frontend y backend en orígenes distintos hace falta configurar un proxy inverso o habilitar CORS correctamente en el backend. La variable `CORS_ORIGIN` del backend no activa CORS por sí sola.

La sesión se conserva en `sessionStorage`. No almacenes secretos en variables de entorno con prefijo `VITE_`, porque se incorporan al código del navegador.

## Pruebas y estado de validación

El proyecto incluye pruebas para el cliente HTTP, internacionalización, control de acceso y transiciones de interfaz. También se documentó un recorrido funcional con la API en ejecución.

Consulta [el reporte de la fase 7](implementations/fase-7-recorrido.md) para conocer el alcance de ese recorrido y sus limitaciones. Los resultados deben volver a ejecutarse en el entorno local antes de cada publicación.

## Alcance conocido

La interfaz refleja las capacidades expuestas actualmente por la API. No incluye registro público, recuperación de contraseña, gestión de tareas, catálogo de roles ni descarga de adjuntos. Algunas operaciones dependen de los permisos del usuario autenticado.

## Repositorios relacionados

- [FlowDesk Backend](https://github.com/CarlosBustos97/flowdesk-backend)
- [Portafolio](https://carlosbustos97.github.io/)

## Autor

**Carlos Bustos** — Backend Developer

[GitHub](https://github.com/CarlosBustos97) · [Portafolio](https://carlosbustos97.github.io/)