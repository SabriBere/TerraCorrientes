---
name: backend-development
description: Cambios en la API ASP.NET Core (.NET 10) de TerraCorrientes con arquitectura N-Tier (PL/BL/DAL), EF Core, PostgreSQL/Supabase y xUnit. Usala siempre que se toque algo dentro de api/: endpoints, controllers, servicios, DTOs, entidades, repositorios, migraciones, manejo de errores o tests de backend. También para pedidos como "agregá un endpoint", "guardá este campo en la base", "nueva migración", "el API devuelve 500", "add a controller", "fix the service".
---

# Backend development — TerraCorrientes

La lógica de negocio, la autorización y el ownership de los recursos viven **acá**, no en Next.js. El front es solo presentación y BFF, así que cualquier regla que importe tiene que cumplirse en la API aunque el front ya la valide.

## Capas (`api/TerraCorrientes.slnx`)

| Capa | Proyecto | Responsabilidad |
|---|---|---|
| PL | `api/PL/TerraCorrientes.PresentationLayer` | Controllers delgados, `Program.cs` (DI, auth, OpenAPI), `Middlewares/ErrorHandler.cs`, `ApiVersion.cs` |
| BL | `api/BL/TerraCorrientes.BusinessLayer` | `Services/` (más `Interfaces/`), `DTOs/`, `Mappers/`, `Exceptions/`, `Options/` |
| DAL | `api/DAL/TerraCorrientes.DataAccessLayer` | `Data/TerraCorrientesDbContext.cs`, `Models/`, `Repositories/`, `Enums/`, `Migrations/`, `Seeding/` |
| Tests | `api/Tests/TerraCorrientes.UnitTests` | xUnit + coverlet |

Dependencias: PL → BL → DAL. Nunca al revés, y PL no accede a DAL directamente. Los controllers devuelven DTOs, nunca entidades EF. Así un cambio en la base no rompe el contrato con el front.

Referencias para copiar la forma:
- Controller: `Controllers/ParcelsController.cs` (`[Authorize]`, `GetUserId()` desde claims, `ProducesResponseType`, `/// <summary>` en español).
- Servicio: `Services/Parcels/ParcelService.cs`.
- Repositorio: `Repositories/Repository.cs` (genérico más las implementaciones específicas).
- Registro DI: `Program.cs` con `AddScoped<IInterface, Impl>()`.

## Manejo de errores

`ExceptionHandler` (`Middlewares/ErrorHandler.cs`) traduce las excepciones en ProblemDetails:

| Excepción | HTTP |
|---|---|
| `ArgumentOutOfRangeException` | 422 |
| `ArgumentException`, `InvalidOperationException` | 400 |
| `UnauthorizedAccessException` | 401 |
| `RefreshTokenConcurrencyException` | 409 |
| `KeyNotFoundException` | 404 |
| otra | 500 |

En el BL lanzá la excepción que corresponda, con un mensaje en español apto para el usuario, en lugar de armar respuestas en el controller. Si necesitás un código nuevo, agregá la excepción en `BL/Exceptions/` y su caso en el middleware. Un 500 nunca debe filtrar el stack trace ni datos internos.

## Ownership y seguridad

- Todo recurso del usuario se filtra por `userId` en la consulta (ver `p.UserId == userId` en `Repository.cs`). Si el recurso existe pero es de otro usuario, respondé 404, no 403, para no revelar que existe.
- El `userId` sale siempre de los claims del token, nunca del body ni de la query.
- No loguees tokens, contraseñas ni connection strings. Los secretos van en user-secrets o en variables de entorno, nunca en `appsettings*.json` versionado.
- Para cambios de auth o tokens, usá la skill `auth-session`.

## Entity Framework y migraciones

Las herramientas están fijadas en `.config/dotnet-tools.json` (dotnet-ef 10, csharpier 1.3). Desde la raíz del repo:
```bash
dotnet tool restore
dotnet ef migrations add <NombreEnPascalCase> \
  --project api/DAL/TerraCorrientes.DataAccessLayer \
  --startup-project api/PL/TerraCorrientes.PresentationLayer
```
- Revisá la migración generada antes de seguir. Si borra columnas o datos, avisá explícitamente.
- No apliques migraciones contra Supabase ni contra ninguna base remota sin autorización.
- Las geometrías se guardan como GeoJSON string; no agregues PostGIS ni `UseNetTopologySuite` sin discutirlo (ver `territorial-analysis`).

## Contratos

Si cambiás un DTO, una ruta o un código de respuesta, el front se ve afectado. Seguí la skill `api-integration` para actualizar los dos lados juntos.

## Tests

- Agregá o actualizá tests en `Tests/TerraCorrientes.UnitTests/Services/<Servicio>Tests.cs`, con el mismo estilo de los existentes.
- Cubrí el caso feliz, la validación que falla y el acceso a un recurso ajeno.

## Validar antes de terminar

Desde la raíz del repo:
```bash
dotnet build api/TerraCorrientes.slnx
dotnet test api/TerraCorrientes.slnx
dotnet csharpier check api
```
Si alguno falla o no se pudo correr (por ejemplo, porque falta la base), informalo junto con el error.

## Checklist

- [ ] La lógica está en el BL y los controllers quedaron delgados.
- [ ] Se devuelven DTOs, no entidades.
- [ ] El ownership se filtra por el `userId` de los claims.
- [ ] Los errores pasan por excepciones conocidas y los mensajes están en español.
- [ ] Si hubo migración, la revisé y no la apliqué en remoto.
- [ ] Agregué o actualicé tests.
- [ ] Pasan build, test y csharpier.
- [ ] Si cambió el contrato, coordiné con `api-integration`.
