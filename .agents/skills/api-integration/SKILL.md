---
name: api-integration
description: Mantener alineado el contrato entre la API .NET y el frontend Next.js (BFF) de TerraCorrientes, es decir, DTOs C#, tipos TypeScript, servicios server-only, Route Handlers, clientes fetch, códigos HTTP y mensajes de error. Usala siempre que se agregue, renombre o elimine un campo o un endpoint, cambie la forma de una respuesta, aparezca un "undefined" o un 400/422 inesperado entre front y back, o se conecte una pantalla nueva a la API, por ejemplo "conectá esta vista con el backend", "agregá el campo X al terreno", "el front no recibe Y", "wire up this endpoint".
---

# API integration — TerraCorrientes

El front y el back no comparten tipos generados: el contrato se mantiene **a mano** en dos lenguajes. Cualquier cambio en un lado que no se refleje en el otro rompe en runtime, sin error de compilación. Por eso un cambio de contrato se hace como una sola unidad, de punta a punta.

## Mapa del contrato

```
API .NET                                   Next.js (front/src)
─────────────────────────────────────      ───────────────────────────────────────────
BL/DTOs/{Auth,Parcels,Soils}/*Dtos.cs  ↔   services/*.service.ts   (tipos + fetch a API_URL)
BL/Mappers/ (p. ej. ParcelPatchMapper)     app/api/**/route.ts     (BFF: cookies + refresh)
PL/Controllers/*Controller.cs              lib/*/client.ts         (fetch desde el navegador a /api/*)
DAL/Enums/ParcelEnums.cs               ↔   utils/landFormOptions.ts, formularios
                                           hooks/ y components/    (consumidores)
```

Endpoints actuales:
- `api/Parcels`: POST, GET (paginado: `page`, `pageSize`, `search`), GET `{id}`, PATCH `{id}`, GET `{id}/report` (PDF) y DELETE `{id}`.
- `api/Auth`: `register`, `login`, `refresh`, `logout` y `me`.
- `api/Soils`: `units`, `units/{id}`, `analyze-point`, `analyze-polygon` y `geojson`.

## Convenciones de serialización

- JSON en camelCase (el default de ASP.NET): `AreaHectares` → `areaHectares`.
- **Los enums viajan como string** (`JsonStringEnumConverter` en `Program.cs`). En TS, tipalos como uniones de literales con el mismo nombre que el miembro C# (`"Unknown" | ...`), no como números.
- Nullables de C# (`string?`, `double?`) → `campo?: T | null` en TS. Fijate qué hace el backend con `null` frente a la ausencia del campo, sobre todo en PATCH (`PatchParcelDto` + `ParcelPatchMapper`).
- Paginación: `PagedResultDto<T>` ↔ `{ items, page, pageSize, totalCount, totalPages }` (`PagedParcels` en `parcel.service.ts`).
- GeoJSON viaja como string (`boundaryGeoJson`), no como objeto.

## Errores de punta a punta

1. La API lanza excepciones del BL y `ErrorHandler.cs` las convierte en ProblemDetails (400/401/404/409/422/500).
2. El servicio del front devuelve `{ data, status } | { error, status }` (`AuthServiceResult<T>`), con el mensaje en español. Sin conexión: "No pudimos conectarnos con el servidor. Intentá nuevamente."
3. El Route Handler responde `{ message }` con el mismo status. Ante 401 intenta renovar la sesión (ver `auth-session`).
4. El cliente (`lib/*/client.ts`) lanza un error tipado (p. ej. `ParcelClientError` con `status`) que la UI muestra.

No inventes códigos nuevos en el medio del camino: el status que decide la API debe llegar hasta la UI.

## Procedimiento para cambiar un contrato

1. **DTO** en `BL/DTOs/...`, con validaciones (`[Required]`, `[Range]`…) y comentarios `///`.
2. **Entidad y migración**, si se persiste (ver `backend-development`).
3. **Mapper o servicio del BL**: incluir el campo en la creación, el PATCH y la lectura.
4. **Controller**: rutas y `ProducesResponseType`, para que OpenAPI quede correcto.
5. **Tipos y servicio del front** (`services/*.service.ts`).
6. **Route Handler** (`app/api/**`): solo si cambian la ruta, el método o los query params.
7. **Cliente** (`lib/*/client.ts`) y **hooks**: query keys y parámetros.
8. **UI**: formularios (`commons/forms/...`, `utils/landFormOptions.ts`), tarjetas y estados.
9. Buscá todos los usos antes de renombrar: `grep -rn "nombreViejo" front/src api --include=*.ts --include=*.tsx --include=*.cs`.

## Reglas

- `API_URL` es server-only. El navegador solo habla con `/api/*` del propio Next.
- Los servicios que llaman a la API deberían usar `import "server-only"`. Hoy usan `"use server"`, que los expone como Server Actions: no lo copies en servicios nuevos (ver `auth-session`).
- No dupliques lógica de negocio en el front para "completar" lo que falta en la respuesta. Si falta un dato, agregalo a la API o mostrá que falta.
- No agregues datos mock para tapar un endpoint que no existe: informalo.

## Validar

- `dotnet build api/TerraCorrientes.slnx` y `dotnet test api/TerraCorrientes.slnx`.
- En `front/`: `npx tsc --noEmit`, `npm run lint` y `npm run build`.
- Si podés levantar ambos (`dotnet run` en PL y `npm run dev` en front), probá el flujo real y revisá la respuesta en la pestaña Network. Si no pudiste, decilo.

## Checklist

- [ ] El DTO, el mapper, el controller y OpenAPI están actualizados.
- [ ] Los tipos TS coinciden: camelCase, enums como string y nullables.
- [ ] Revisé el servicio, el Route Handler, el cliente, los hooks y la UI.
- [ ] El status y el mensaje de error se propagan sin cambios.
- [ ] No quedaron usos del nombre viejo.
- [ ] Builds y tests pasan en ambos lados.
