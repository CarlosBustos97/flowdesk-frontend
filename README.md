# FlowDesk

Interfaz de la mesa de tickets. El backend vive en la carpeta hermana `flowdesk-backend` y no se modifica desde aquí.

El plan está en [plans/PLAN.md](plans/PLAN.md). Cada fase deja su reporte en `implementations/`.

## Desarrollo

```text
npm install
npm run dev
```

La aplicación abre en `http://localhost:5173`. `VITE_API_BASE_URL` queda vacía y Vite reenvía las rutas de la API a `http://localhost:3000`. Ese proxy solo existe con `npm run dev`.

Arranca antes el backend (`npm run dev` en `flowdesk-backend`, con Postgres y Redis). La guía completa de despliegue y de lo que la API no ofrece llega en la última fase.
