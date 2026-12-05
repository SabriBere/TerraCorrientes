---
name: frontend-development
description: Implementación de frontend en TerraCorrientes (Next.js 16, React 19, TypeScript, Tailwind v4, TanStack Query, Zustand) siguiendo el patrón BFF del proyecto. Usala siempre que se cree o modifique una página, layout, componente, hook, store, Route Handler o servicio dentro de front/, aunque el pedido no diga "frontend": por ejemplo "agregá una pantalla de análisis", "mostrá los terrenos en el dashboard", "arreglá el loading de parcels", "add a page", "fix this component".
---

# Frontend development — TerraCorrientes

Next.js actúa como **capa de presentación y BFF**. La lógica de negocio vive en la API .NET; el front pide, muestra y orquesta. Si te encontrás calculando puntajes, validando ownership o decidiendo reglas de negocio en el front, eso va en el backend (ver `backend-development`).

## Antes de escribir código

1. Buscá una implementación parecida y copiá su forma. Las referencias canónicas son:
   - Página con datos iniciales desde el servidor: `front/src/app/parcels/(list)/page.tsx`.
   - Lista cliente con TanStack Query y paginación: `front/src/components/parcels/ParcelsList.tsx`, `components/dashboard/MyLands.tsx`.
   - Route Handler con renovación de sesión: `front/src/app/api/parcels/route.ts`.
   - Servicio que llama a la API .NET: `front/src/services/parcel.service.ts`.
   - Cliente fetch para el navegador: `front/src/lib/parcels/client.ts`.
   - Formulario multipaso: `front/src/commons/forms/CreateMyLands/`.
2. Revisá `commons/` antes de crear un componente nuevo (ver skill `design-system`).

## Dónde va cada cosa (`front/src/`)

| Carpeta | Contenido |
|---|---|
| `app/` | Rutas. Route groups: `(landing)`, `(auth)`, `dashboard/(home)`, `dashboard/analisis`, `dashboard/explorar`, `parcels/(list)`, `parcels/[id]` |
| `app/api/` | Route Handlers: el único camino del navegador hacia la API |
| `actions/` | Server Actions (solo login y registro, ver `auth-session`) |
| `services/` | Llamadas server-only a la API .NET (usan `API_URL`) |
| `lib/` | Helpers por dominio (`lib/auth`, `lib/parcels`) |
| `hooks/` | Hooks cliente (`useAuth`, `useSession`) |
| `store/` | Zustand: solo estado de UI |
| `components/{landing,dashboard,parcels}` | Secciones de cada pantalla |
| `commons/` | Componentes reutilizables |
| `utils/` | Funciones puras (fechas, opciones de formularios, validaciones) |

## Flujo de datos

```
Carga inicial:  Server Component → services/*.service.ts → API .NET
Interacción:    Componente cliente → hook/useQuery → lib/*/client.ts → app/api/* (Route Handler) → services → API .NET
Login/registro: Formulario → actions/auth.actions.ts (Server Action) → services/auth.service.ts
```

Por qué: el navegador nunca debe conocer `API_URL` ni ver los tokens (cookies HttpOnly). El Route Handler lee la cookie, llama a la API y, si hace falta, renueva la sesión y reescribe las cookies en la respuesta.

**Ojo con la renovación en Server Components:** un Server Component no puede escribir cookies. Si rota el refresh token mientras renderiza, el token nuevo se pierde y el viejo queda revocado. Hoy `parcels/(list)/page.tsx` llama a `refreshSessionOnce`: no lo copies en código nuevo. Si el access token venció, que la página falle de forma controlada o deje que un Route Handler o el cliente renueven la sesión. Ante dudas, consultá la skill `auth-session`.

## Server state y client state

- **TanStack Query** para todo lo que viene del servidor y se usa en el cliente. Hidratá con `initialData` lo que trajo el Server Component (igual que `ParcelsList` recibe `initialPage`). Invalidá queries después de mutaciones en lugar de actualizar estado a mano. El plugin `@tanstack/eslint-plugin-query` está activo: respetá sus avisos.
- **Zustand** (`store/`) solo para estado de UI, como el paso actual de un formulario o un borrador. No dupliques datos del servidor en el store, porque se desincronizan.

## Estados de UI (Definition of done)

Cada vista con datos considera los cuatro estados:
- **Carga**: `loading.tsx` en la ruta y skeletons de `commons/skeletons/`.
- **Vacío**: `commons/states/EmptyState.tsx`, con un texto que distinga "no hay datos" de "no hay resultados para esta búsqueda".
- **Error**: `error.tsx` en la ruta y, en el cliente, mensajes claros en español (`commons/toast/Toast.tsx` para acciones).
- **Éxito**: feedback visible después de las mutaciones.

## Idioma y contenido

- Identificadores, nombres de archivo y tipos en inglés. Todo texto visible al usuario en español rioplatense neutro ("Creá", "Probá"), como en el resto de la app.
- Nada de datos mock en funcionalidades productivas. Si falta un endpoint, decilo y dejá el estado vacío o de error real.
- Datos territoriales: distinguí lo que cargó el usuario, lo oficial y lo estimado (ver `territorial-analysis`).

## Validar antes de terminar

Desde `front/`:
```bash
npm run lint
npx tsc --noEmit
npm run format:check
npm run build
```
No hay tests de frontend. Si el cambio afecta un flujo, decí qué probaste a mano y qué quedó sin verificar.

## Checklist

- [ ] Reutilicé patrones y componentes existentes.
- [ ] Los datos iniciales vienen de un servicio server-only; las interacciones pasan por un Route Handler.
- [ ] No hay tokens, `API_URL` ni secretos expuestos al cliente.
- [ ] Hay estados de carga, vacío, error y éxito.
- [ ] Los textos están en español y los identificadores en inglés.
- [ ] Pasan lint, tsc, format y build, o informé qué falló.
