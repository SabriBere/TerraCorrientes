---
name: auth-session
description: Autenticación y ciclo de vida de la sesión en TerraCorrientes, de punta a punta: ASP.NET Identity, JWT, rotación de refresh tokens con familias, cookies HttpOnly del BFF, Server Actions de login/registro, proxy.ts y renovación de sesión en Route Handlers. Usala siempre que el cambio toque login, registro, logout, cookies, tokens, refresh, rutas protegidas, "me desloguea", "401", "sesión expirada", "useSession", middleware/proxy o JwtSettings, aunque parezca un cambio chico.
---

# Auth y sesión — TerraCorrientes

La auth es el área donde un cambio "inocente" puede romper la seguridad o desloguear a la gente al azar. Antes de tocar nada, entendé el flujo completo.

## Cómo funciona hoy

**Backend (`api/`)**
- Identity: `DAL/.../Models/ApplicationUser.cs`, `Models/RefreshToken.cs` (migración `AddRefreshTokens`).
- `BL/.../Services/Auth/JwtService.cs` emite el access token JWT.
- `BL/.../Services/Auth/AuthService.cs`:
  - `RegisterAsync` y `LoginAsync` crean una familia de refresh tokens nueva.
  - `RefreshAsync` rota el token: marca el actual con `ReplacedByTokenId` y emite uno nuevo de la misma familia.
  - **Reuso detectado:** si llega un token ya reemplazado o revocado, fuera del período de gracia, `RevokeTokenFamilyAsync` revoca toda la familia. Es la defensa contra el robo de tokens.
  - Concurrencia: `ConcurrencyStamp` más `RefreshTokenConcurrencyException`, que responde 409.
  - Expiración deslizante (`ExpiresAt`) y absoluta (`AbsoluteExpiresAt`).
- `Options/JwtSettings.cs`, valores por defecto:
  - Access token: 15 min.
  - Refresh token: 7 días.
  - Sesión absoluta: 30 días.
  - Gracia de reuso: 10 s.

**Frontend (`front/src/`)**
- `lib/auth/constants.ts`: cookies `tc_access_token`, `tc_refresh_token` y la heredada `tc_session`.
- `lib/auth/cookies.ts`: `setAuthCookies(response, ...)` para Route Handlers, `setAuthCookiesFromServerAction` y `clearAuthCookies`. Las cookies son `httpOnly`, `sameSite: "lax"` y `secure` en producción.
- `lib/auth/refresh-session.ts`: `refreshSessionOnce(refreshToken)` deduplica los refresh concurrentes del mismo token (en vuelo más caché de 3 s). Usala siempre en lugar de llamar a `refresh()` directo; si no, dos requests paralelos rotan el mismo token y el segundo dispara la detección de reuso.
- `actions/auth.actions.ts`: `loginAction` y `registerAction` (Server Actions) escriben las cookies y redirigen a `/dashboard`.
- `app/api/auth/route.ts`: POST, GET (sesión actual, con refresh si hace falta) y DELETE (logout).
- `proxy.ts` (reemplazo de middleware en Next 16): solo mira si existe alguna cookie y redirige. **No valida tokens.** La protección real está en la API.
- Hooks cliente: `hooks/useSession.ts`, `hooks/useAuth.ts` y `providers/SessionProvider.tsx`.

## Patrón de renovación en un Route Handler

Copiá la forma de `app/api/parcels/route.ts`:
1. Si hay un access token, llamar al servicio. Si la respuesta no es 401, devolverla.
2. Si no hay refresh token, responder 401 y llamar a `clearAuthCookies`.
3. Llamar a `refreshSessionOnce`. Si falla, devolver el error y, si es 401, limpiar las cookies.
4. Reintentar con el access token nuevo y llamar a `setAuthCookies(response, renewedSession)` sobre la respuesta.

## Reglas y su porqué

- **No rotar refresh tokens al renderizar Server Components.** Un Server Component no puede escribir cookies: el token nuevo se pierde, el viejo queda reemplazado y el siguiente request dispara el reuso y revoca toda la familia. Resultado: la persona queda deslogueada. Rotá solo donde puedas escribir cookies: Route Handlers, Server Actions o el `proxy`.
  - Deuda conocida: `app/parcels/(list)/page.tsx` y posiblemente `dashboard/(home)/page.tsx` llaman a `refreshSessionOnce` durante el render. No lo repliques. Si te piden arreglarlo, las opciones son: leer solo con el access token y, si es 401, mostrar un estado de error o redirigir; o renovar en `proxy.ts` cuando el access token esté por vencer.
- **Los tokens nunca llegan al JS del navegador.** No los devuelvas en el JSON de un Route Handler ni los guardes en Zustand, localStorage o logs.
- **`import "server-only"` en módulos que solo deben correr en el servidor.** `"use server"` convierte cada función exportada en un endpoint invocable desde el cliente. Hoy `services/auth.service.ts` y `services/parcel.service.ts` usan `"use server"`: es una deuda a corregir, no un patrón a copiar.
- **Login y registro van por Server Actions.** No crees endpoints REST paralelos para eso.
- **Mensajes de error en español y genéricos** ("Credenciales inválidas"), sin revelar si el email existe.
- La autorización la decide la API. El front puede ocultar UI, pero eso no protege nada.

## Al cambiar algo

- Tiempos de vida: cambialos en `JwtSettings` y revisá que el `maxAge` de las cookies siga siendo coherente.
- Nuevos campos en el token o en el perfil: actualizá `AuthDtos.cs`, `services/auth.service.ts` (`AuthApiResponse`) y los hooks (ver `api-integration`).
- Backend: tests en `Tests/.../AuthServiceTests.cs`, `JwtServiceTests.cs` y `Data/RefreshTokenModelTests.cs`. Cubrí rotación, reuso, expiración absoluta y concurrencia.

## Validar

- `dotnet test api/TerraCorrientes.slnx` y, en `front/`, `npm run lint`, `npx tsc --noEmit` y `npm run build`.
- Probá a mano: login → navegar → esperar a que venza el access token (o borrar su cookie) → navegar otra vez → logout. Informá qué pasos verificaste y cuáles no.

## Checklist

- [ ] No hay rotación durante el render de Server Components.
- [ ] Todo refresh pasa por `refreshSessionOnce`.
- [ ] Las cookies son HttpOnly y los tokens no llegan al cliente ni a los logs.
- [ ] Los módulos de servidor usan `server-only`, no `"use server"`.
- [ ] Hay tests de backend para la lógica de tokens.
- [ ] Informé el flujo manual que verifiqué.
