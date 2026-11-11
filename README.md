# TerraCorrientes

## Ejecutar la API

Desde la raíz del repositorio, ejecuta:

```bash
dotnet run --project api/PL/TerraCorrientes.PresentationLayer/TerraCorrientes.PresentationLayer.csproj --launch-profile https
```

Swagger UI: https://localhost:7256/swagger/index.html

## Versionado semántico

La versión de la API se define en `TerraCorrientes.PresentationLayer.csproj` siguiendo
[SemVer](https://semver.org/lang/es/): `MAJOR.MINOR.PATCH`.

- `MAJOR`: cambios incompatibles.
- `MINOR`: funcionalidad nueva compatible.
- `PATCH`: correcciones compatibles.

La versión actual se muestra en Swagger y en la respuesta de `GET /api/health`.

## Restaurar y compilar

Desde la raíz del repositorio:

```bash
dotnet restore api/TerraCorrientes.slnx
dotnet build api/TerraCorrientes.slnx
```

## Formatear la API

Desde la raíz del repositorio:

```bash
dotnet csharpier format api
```

Las carpetas `Migrations` se excluyen mediante `api/.csharpierignore`.

## Estructura del proyecto

```text
TerraCorrientes/
|-- api/                                      # Backend ASP.NET Core
|   |-- BL/
|   |   `-- TerraCorrientes.BusinessLayer/
|   |       |-- DTOs/
|   |       |   |-- Request/
|   |       |   `-- Response/
|   |       |-- Services/
|   |       `-- TerraCorrientes.BusinessLayer.csproj
|   |-- DAL/
|   |   `-- TerraCorrientes.DataAccessLayer/
|   |       |-- Data/
|   |       |-- Migrations/
|   |       |-- Models/
|   |       |-- Repositories/
|   |       `-- TerraCorrientes.DataAccessLayer.csproj
|   |-- PL/
|   |   `-- TerraCorrientes.PresentationLayer/
|   |       |-- Controllers/
|   |       |-- Middlewares/
|   |       |-- Properties/
|   |       |-- Seeding/
|   |       |-- Program.cs
|   |       |-- appsettings.json
|   |       `-- TerraCorrientes.PresentationLayer.csproj
|   `-- TerraCorrientes.slnx
`-- front/                                      # Frontend Next.js
```
