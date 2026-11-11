# TerraCorrientes

## Índice

- [Ejecutar la API](#ejecutar-la-api)
- [Versionado semántico](#versionado-semántico)
- [Restaurar y compilar](#restaurar-y-compilar)
- [Formatear la API](#formatear-la-api)
- [Frontend](#frontend)
  - [Instalar dependencias](#instalar-dependencias)
  - [Ejecutar en desarrollo](#ejecutar-en-desarrollo)
  - [Validar y compilar](#validar-y-compilar)
- [Estructura del proyecto](#estructura-del-proyecto)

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

## Frontend

El frontend utiliza Next.js, React, TypeScript y Tailwind CSS.

### Instalar dependencias

Desde la raíz del repositorio:

```bash
cd front
npm install
```

### Ejecutar en desarrollo

```bash
cd front
npm run dev
```

La aplicación estará disponible en http://localhost:3000.

### Validar y compilar

```bash
cd front
npm run lint
npx tsc --noEmit
npm run build
```

Para ejecutar el build de producción:

```bash
cd front
npm run start
```

## Estructura del proyecto

```text
TerraCorrientes/
|-- api/                                       # Backend ASP.NET Core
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
`-- front/                                     # Frontend Next.js
    |-- public/                                # Archivos estáticos
    |-- src/
    |   |-- app/                               # Rutas con App Router
    |   |   |-- dashboard/
    |   |   |   `-- page.tsx
    |   |   |-- favicon.ico
    |   |   |-- globals.css
    |   |   |-- layout.tsx
    |   |   |-- not-found.tsx
    |   |   `-- page.tsx
    |   |-- commons/                           # Componentes compartidos
    |   |-- hooks/                             # Hooks personalizados
    |   |-- ilustrations/                      # Ilustraciones en SVG/TSX
    |   |   |-- ComingSoon.tsx
    |   |   `-- NotFound.tsx
    |   |-- services/                          # Acceso a servicios y API
    |   |-- styles/                            # Estilos reutilizables
    |   |-- types/                             # Tipos compartidos
    |   `-- utils/                             # Utilidades
    |-- eslint.config.mjs
    |-- next.config.ts
    |-- package-lock.json
    |-- package.json
    `-- tsconfig.json
```
