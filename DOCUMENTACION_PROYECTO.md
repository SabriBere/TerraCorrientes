# TerraCorrientes · Documentación Técnica del Proyecto

**Última actualización:** 24 de noviembre de 2026  
**Rama de desarrollo actual:** `feature/evaluacion-suelos-api`  
**Stack:** Next.js 16 + React 19 + Tailwind CSS v4 (Frontend) · C# ASP.NET Core .NET 10 + EF Core + PostgreSQL/Supabase + NetTopologySuite + QuestPDF (Backend)

---

## Índice

1. [Propósito del Proyecto](#1-propósito-del-proyecto)
2. [Arquitectura General](#2-arquitectura-general)
3. [Documentación del Frontend (`/front`)](#3-documentación-del-frontend-front)
4. [Documentación del Backend (`/api`)](#4-documentación-del-backend-api)
5. [Herramientas, Git Flow y Pruebas](#5-herramientas-git-flow-y-pruebas)
6. [Estado de Auditoría Técnica](#6-estado-de-auditoría-técnica)
7. [Guía Rápida de Ejecución Local](#7-guía-rápida-de-ejecución-local)
8. [¿Qué Falta por Hacer? (Hoja de Ruta)](#8-qué-falta-por-hacer-hoja-de-ruta)

---

## 1. Propósito del Proyecto

**TerraCorrientes** es una aplicación web orientada a productores agropecuarios, técnicos agrónomos e inversores para **evaluar la calidad y aptitud productiva del suelo** de una parcela en la **Ciudad de Corrientes y su área de influencia (Departamento Capital)**, tomando como referencia cartografía e información oficial del **I.N.T.A.** (Instituto Nacional de Tecnología Agropecuaria) y organismos públicos provinciales (**I.C.A.A.** e **I.G.N.**).

Objetivos funcionales principales:
- Ubicar una parcela sobre el mapa (clic por coordenadas o dibujo de polígono).
- Evaluar su **aptitud agrícola / plantaciones** (cultivos viables, limitaciones de drenaje, pH, permeabilidad y fertilidad).
- Evaluar su **aptitud ganadera / pasturas** (pasturas cultivadas o naturales adaptadas, carga animal estimada en EV/ha/año y riesgo de anegamiento).
- Evaluar su **aptitud forestal** (*Eucalyptus grandis*, *Pinus elliottii*).
- Entregar un **informe técnico descargable en PDF** al cliente registrado sobre esa parcela exacta y permitirle gestionar su historial de lotes.

---

## 2. Arquitectura General

```mermaid
flowchart LR
    subgraph Front["Frontend · /front (Next.js 16 + React 19)"]
        Landing["(landing) Layout & Page\n(Base visual creada)"]
        Dash["/dashboard\n(Prueba de /api/health)"]
        NotFound["/not-found\n(404 ilustrado completo)"]
        DS["Design System\n- globals.css (tokens marca)\n- 54 Íconos SVG\n- Ilustraciones SVG"]
        RQ["TanStack Query v5\n(Providers)"]
    end

    subgraph Back["Backend · /api (.NET 10 Web API)"]
        subgraph PL["Presentation Layer (PL)"]
            HealthC["HealthController\nGET /api/health"]
            AuthC["AuthController\nregister · login · me"]
            SoilsC["SoilsController\nunits · analyze-point ·\nanalyze-polygon · geojson"]
            ParcelsC["ParcelsController\nCRUD + GET /:id/report (PDF)"]
            Pipe["Pipeline: ProblemDetails (RFC 7807)\nCORS · JWT Bearer · OpenAPI + Bearer"]
        end

        subgraph BL["Business Layer (BL)"]
            AuthS["AuthService + JwtService\n(IOptions<JwtSettings>)"]
            SoilS["SoilAnalysisService\n(NetTopologySuite GIS)"]
            ParcelS["ParcelService"]
            PdfS["PdfReportService (QuestPDF)"]
        end

        subgraph DAL["Data Access Layer (DAL)"]
            DbCtx["TerraCorrientesDbContext\n(IdentityDbContext)"]
            Repos["SoilUnitRepository\nParcelRepository"]
            Seeder["SoilDataSeeder\n(5 series INTA sin solapamiento)"]
        end
    end

    subgraph DB["Persistencia"]
        Supa[("Supabase PostgreSQL\n(MigrateAsync cuando hay DefaultConnection)")]
        Mem[("EF Core InMemory\n(fallback solo en Development)")]
    end

    Front -- "HTTP / JSON + JWT Bearer" --> Pipe
    PL --> BL
    BL --> DAL
    DAL --> Supa
    DAL --> Mem
```

---

## 3. Documentación del Frontend (`/front`)

El frontend es desarrollado por el equipo de UI/UX y cuenta con un stack actualizado y una sólida base de sistema de diseño.

### 3.1. Stack Tecnológico (`front/package.json`)
- **Framework:** `next` `16.4.6` (App Router + Turbopack con `@tailwindcss/turbopack` `4.3.3`)
- **UI:** `react` `19.3.0` y `react-dom` `19.3.0`
- **Estilos:** `tailwindcss` `4.3.3` + CSS Modules (`*.module.css`)
- **Fetching / Cache:** `@tanstack/react-query` `^5.107.1` + Devtools
- **Calidad:** `typescript` `^5` (`strict: true`), `eslint` `^9`, `prettier` `^3.10.1`

### 3.2. Sistema de Diseño (`front/src/app/globals.css` y `front/src/app/layout.tsx`)
- **Tipografías (`next/font/google`):** `Inter Tight` (sans), `IBM Plex Mono` (mono técnico) e `Instrument Serif` (italic editorial).
- **Tokens de marca:** fondos oscuros (`--tc-night`, `--tc-base`, `--tc-app`, `--tc-surface`), verdes de marca (`--tc-lime`, `--tc-sage`, `--tc-forest`, `--tc-deep`), capas de suelos/agua (`--tc-straw`, `--tc-earth`, `--tc-water`) y etiquetas de origen (`--tc-ign-*`, `--tc-user-*`, `--tc-est-*`).
- **54 íconos SVG** en `front/src/styles/icons/` e ilustraciones SVG procedurales (`NotFound.tsx`, `ComingSoon.tsx`).

### 3.3. Rutas Existentes
- `/` (`front/src/app/(landing)/page.tsx`): `<main></main>` vacío con layout de fondo radial fijo (pendiente de maquetar).
- `/dashboard` (`front/src/app/dashboard/page.tsx`): prueba de conectividad contra `GET /api/health`.
- `not-found`: página 404 terminada y estilizada.

---

## 4. Documentación del Backend (`/api`)

El backend está implementado en **C# / ASP.NET Core (.NET 10)** con arquitectura N-Capas (**PL → BL → DAL**) + proyecto de pruebas unitarias.

### 4.1. Estructura de la Solución (`api/TerraCorrientes.slnx`)
```text
api/
├── TerraCorrientes.slnx
├── DAL/TerraCorrientes.DataAccessLayer/      # Modelos, DbContext, Seeding, Repositorios
├── BL/TerraCorrientes.BusinessLayer/         # Options, DTOs, Servicios, NetTopologySuite, QuestPDF
├── PL/TerraCorrientes.PresentationLayer/     # Controladores, ProblemDetails, OpenAPI Bearer, Program.cs
└── Tests/TerraCorrientes.UnitTests/          # 23 pruebas unitarias xUnit
```

### 4.2. Modelo de Datos (`DAL`)

```mermaid
erDiagram
    ApplicationUser ||--o{ Parcel : "posee (Cascade)"
    Parcel ||--o{ ParcelAssessment : "tiene evaluaciones (Cascade)"
    SoilUnit ||--o{ ParcelAssessment : "suelo dominante (Restrict)"

    ApplicationUser {
        string Id PK
        string Email
        string PhoneNumber
        string FullName
        string ProducerType
        datetime CreatedAt
    }

    SoilUnit {
        guid Id PK
        string Symbol
        string Name
        string Taxonomy
        string UsdaClass
        string SubclassLimitation
        string AgriculturalAptitude
        string LivestockAptitude
        string ForestryAptitude
        string SurfaceTexture
        string DrainageClass
        string PhRange
        string OrganicMatter
        string Permeability
        string FloodRisk
        string RecommendedCrops
        string RecommendedPastures
        string MainLimitations
        string AgronomicManagementTips
        string ColorHex
        double AreaTotalHectares
        string BoundaryCoordinatesGeoJson
        double MinLat
        double MaxLat
        double MinLon
        double MaxLon
    }

    Parcel {
        guid Id PK
        string UserId FK
        string Name
        string CadastralId
        double Latitude
        double Longitude
        double AreaHectares
        string BoundaryGeoJson
        datetime CreatedAt
    }

    ParcelAssessment {
        guid Id PK
        guid ParcelId FK
        guid DominantSoilUnitId FK
        int AgriculturalScore
        int LivestockScore
        int ForestryScore
        string CarryingCapacity
        string ExecutiveSummary
        string LimitingFactors
        string RecommendedActions
        datetime EvaluatedAt
    }
```

#### Unidades Cartográficas Sembradas (`SoilDataSeeder.cs`)
Partición geográfica **sin superposiciones** cubriendo Corrientes Capital y alrededores (`Lat: -27.75 a -27.38`, `Lon: -58.90 a -58.55`):

| Símbolo | Serie / Complejo | Taxonomía | Clase USDA | Agrícola | Ganadero | Forestal | Carga Animal |
|---|---|---|---|---|---|---|---|
| `Somb` | Serie El Sombrero | Argiudol típico | `II` | 95/100 | 90/100 | 88/100 | 1.2 a 1.6 EV/ha/año |
| `EG` | Complejo Ensenada Grande / Santa Ana | Paleudalf / Hapludalf | `IIIe` | 80/100 | 75/100 | 92/100 | 0.8 a 1.1 EV/ha/año |
| `TB` | Serie Tres Bocas / Terraza del Paraná | Argiudol típico a vértico | `IIIw` | 72/100 | 85/100 | 70/100 | 0.9 a 1.3 EV/ha/año |
| `Rch` | Serie Riachuelo *(polígono en L)* | Argiudol ácuico / Planosol | `IVw` | 48/100 | 82/100 | 55/100 | 0.7 a 1.0 EV/ha/año |
| `PCP` | Planicie Costera e Islas del Río Paraná | Psamacuente / Fluvisol | `VIw` | 15/100 | 45/100 | 30/100 | 0.3 a 0.5 EV/ha/año |

> **Nota técnica:** Los atributos agrológicos se basan en las series reales del INTA Corrientes; las fronteras actuales son geometrías vectoriales simplificadas sin solapamiento (MVP) listas para reemplazarse por el Shapefile/GeoJSON oficial de GeoINTA al cargar PostGIS en Supabase.

### 4.3. Capa de Negocio (`BL`)
- **`JwtSettings` (`Options/JwtSettings.cs`) y `JwtService.cs`:** configuración unificada con `IOptions<JwtSettings>`, sin claves en GitHub (gestionadas vía `dotnet user-secrets` en desarrollo y variables de entorno en producción), validación mínima de 32 caracteres y claims limpios.
- **`AuthService.cs`:** registro, login y perfil usando `UserManager<ApplicationUser>` (política de contraseñas seguras: mínimo 8 caracteres, mayúscula, minúscula y dígito) y `PhoneNumber` nativo de Identity.
- **`SoilAnalysisService.cs`:** motor GIS real con **NetTopologySuite**:
  - Evaluación *Point-in-Polygon* (`polygon.Covers(point)`).
  - Rechazo controlado (`HTTP 422`) para coordenadas fuera del área de cobertura de Corrientes.
  - Evaluación de polígonos con centroide geométrico real (sin sesgo en anillos cerrados), cálculo de hectáreas e intersección real (`polygon.Intersection`) seleccionando la unidad dominante por mayor superficie cubierta.
  - Generación de `FeatureCollection` GeoJSON (`/api/soils/geojson`).
- **`ParcelService.cs`:** soporta parcelas por punto o por `BoundaryGeoJson` (validando y recalculando área/centroide desde el polígono) con estricto aislamiento por `UserId`.
- **`PdfReportService.cs`:** genera informes técnicos A4 en PDF con **QuestPDF** incluyendo sello INTA en hora Argentina (ART), resumen ejecutivo, permeabilidad, ficha edafológica, matriz de aptitud y plan de manejo sugerido.

### 4.4. Capa de Presentación (`PL`) — Endpoints RESTful

| Método | Endpoint | Auth | Descripción |
|---|---|---|---|
| `GET` | `/api/health` | Pública | Estado `Healthy` y versión SemVer (`0.1.0`) |
| `POST` | `/api/auth/register` | Pública | Registro de usuario y emisión de JWT |
| `POST` | `/api/auth/login` | Pública | Autenticación y emisión de JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Perfil del usuario autenticado |
| `GET` | `/api/soils/units` | Pública | Listado de unidades de suelo INTA |
| `GET` | `/api/soils/units/{id}` | Pública | Detalle de unidad de suelo |
| `POST` | `/api/soils/analyze-point` | Pública | Diagnóstico por coordenadas (devuelve `422` si está fuera de Corrientes) |
| `POST` | `/api/soils/analyze-polygon` | Pública | Diagnóstico por polígono + cálculo de hectáreas |
| `GET` | `/api/soils/geojson` | Pública | Capa GeoJSON para Leaflet / MapLibre |
| `POST` | `/api/parcels` | Bearer JWT | Guarda parcela (punto o `BoundaryGeoJson`) y su evaluación |
| `GET` | `/api/parcels` | Bearer JWT | Lista parcelas del usuario autenticado |
| `GET` | `/api/parcels/{id}` | Bearer JWT | Detalle de parcela (aislada por propietario) |
| `GET` | `/api/parcels/{id}/report` | Bearer JWT | Descarga PDF oficial con nombre de archivo sanitizado |
| `DELETE` | `/api/parcels/{id}` | Bearer JWT | Elimina parcela del usuario autenticado |

- **Middleware de Errores (`ErrorHandler.cs`):** respuestas estándar **RFC 7807 (`ProblemDetails`)** con `ILogger`, mapeo semántico (`400`, `401`, `404`, `422`, `500`) y ocultamiento de detalles internos en producción.
- **Swagger / OpenAPI:** esquema **Bearer JWT** habilitado mediante `BearerSecuritySchemeTransformer` (botón **Authorize** listo en `/swagger`).
- **Migraciones listas para Supabase:** `Microsoft.EntityFrameworkCore.Design` instalado en `PL` y `MigrateAsync()` automático al conectarse a PostgreSQL (manteniendo `EnsureCreatedAsync()` solo para `InMemory` en desarrollo).

---

## 5. Herramientas, Git Flow y Pruebas

- **Política de Ramas (`.github/workflows/branch-policy.yml`):** `feature/*`, `fix/*`, `chore/*` → `develop`; `release/*` → `main`.
- **Herramientas .NET (`.config/dotnet-tools.json`):** `csharpier 1.3.0` y `dotnet-ef 10.0.13`.
- **Suite de Pruebas Unitarias (`TerraCorrientes.UnitTests`):** **23/23 pruebas aprobadas** cubriendo:
  - `SoilAnalysisServiceTests` (13 casos: no solapamiento matemático entre las 5 unidades, cada una de las 5 zonas de Corrientes, rechazo de Buenos Aires/Tokio/0,0, centroide sin sesgo en polígono cerrado, validación `<3` vértices, GeoJSON válido).
  - `ParcelServiceTests` (4 casos: punto, polígono `BoundaryGeoJson`, rechazo de GeoJSON malformado y **aislamiento de seguridad entre usuarios**).
  - `AuthServiceTests` (3 casos: registro con teléfono en Identity, rechazo de email duplicado, login válido/inválido).
  - `JwtServiceTests` (2 casos: emisión válida y rechazo de clave corta).
  - `PdfReportServiceTests` (1 caso: validación binaria `%PDF`).
- **Prueba E2E en vivo (`api/Tests/test_api.ps1`):** valida en ejecución real el health check, esquema Bearer en OpenAPI, catálogo, análisis en Corrientes, rechazos `422` y `400`, registro de 2 usuarios, aislamiento `404` y descarga real de PDF sanitizado (54 KB).

---

## 6. Estado de Auditoría Técnica

### 6.1. Backend (`/api`) — Todos los hallazgos resueltos ✅
Los 12 ítems detectados en la auditoría (`B1` a `B12`) fueron corregidos y verificados: seguridad JWT con `user-secrets`, preparación de EF Core para Supabase, partición geográfica sin solapamiento + `NetTopologySuite` real + rechazo `422` fuera de Corrientes, validaciones DTO (`double?` + `[Range]`), `BoundaryGeoJson` funcional, `ProblemDetails` RFC 7807 + `ILogger`, botón Authorize Bearer en Swagger, CORS por entorno, PDF sanitizado con hora ART + resumen ejecutivo + permeabilidad, limpieza de `PhoneNumberCustom` y `_context`, renombrado `HealthController.cs` y 23 pruebas unitarias pasando al 100%.

### 6.2. Notas Informativas para el Equipo de Frontend (`/front`)
*(El directorio `/front` no fue modificado; se documentan estos 4 puntos para el equipo de frontend):*

| # | Severidad | Ubicación | Observación |
|---|---|---|---|
| F1 | 🟠 Alto | `front/src/app/providers.tsx` (L10) | `new QueryClient()` se instancia en cada render (destruye la caché al re-renderizar). Conviene cambiarlo a `useState(() => new QueryClient())`. |
| F2 | 🟠 Alto | `front/.env.example` (L1), `front/src/services/helth.service.ts` (L6) | `API_URL` sin prefijo `NEXT_PUBLIC_` solo funciona en Server Components; en Client Components (mapa, login, PDF) conviene exponer `NEXT_PUBLIC_API_URL` o usar un proxy en Next.js. |
| F3 | 🟡 Medio | `(landing)/page.tsx`, `not-found.tsx`, `src/styles/icons/*` | Import no usado `styles` en `(landing)/page.tsx`, color `#d9f78f` en vez del token `lime-hover` en `not-found.tsx`, `"use client"` innecesario en íconos SVG puros, logo SVG duplicado e indentación mixta frente a `.prettierrc` (`tabWidth: 4`). |
| F4 | 🔵 Bajo | `helth.service.ts`, `src/ilustrations/` | Typos en nombres (`helth`, `ilustrations`) y `ComingSoon.tsx` sin uso actual. |

---

## 7. Guía Rápida de Ejecución Local

### Backend (.NET 10)
```powershell
# Restaurar herramientas y configurar secretos locales (una sola vez)
dotnet tool restore
dotnet user-secrets set "JwtSettings:SecretKey" "TuClaveLocalSecretaDeAlMenos32Caracteres!" --project api/PL/TerraCorrientes.PresentationLayer

# Compilar y ejecutar las 23 pruebas unitarias
dotnet test api/TerraCorrientes.slnx

# Levantar la API en desarrollo (HTTP en puerto 5088)
dotnet run --project api/PL/TerraCorrientes.PresentationLayer/TerraCorrientes.PresentationLayer.csproj --launch-profile http
```
- **API:** `http://localhost:5088`
- **Swagger UI (con botón Authorize Bearer):** `http://localhost:5088/swagger`
- **Health Check:** `http://localhost:5088/api/health`

### Frontend (Next.js 16)
```bash
cd front
cp .env.example .env
npm install
npm run dev
```
- **App Web:** `http://localhost:3000`

*(Contratos de endpoints, tipos TypeScript y ejemplos React disponibles en [FRONTEND_INTEGRATION_GUIDE.md](FRONTEND_INTEGRATION_GUIDE.md)).*

---

## 8. ¿Qué Falta por Hacer? (Hoja de Ruta)

### Paso Siguiente Inmediato: Base de Datos en Supabase y Cartografía Real INTA
- [ ] **Crear el proyecto en Supabase** (región `South America - São Paulo / sa-east-1`), copiar la cadena del **Session Pooler (puerto 5432)** y guardarla en `dotnet user-secrets`:
  ```powershell
  dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=...;Port=5432;Database=postgres;Username=postgres.<ref>;Password=<pass>;SSL Mode=Require;Trust Server Certificate=true" --project api/PL/TerraCorrientes.PresentationLayer
  ```
- [ ] **Generar y aplicar la primera migración de EF Core en Supabase:**
  ```powershell
  dotnet ef migrations add InitialCreate --project api/DAL/TerraCorrientes.DataAccessLayer --startup-project api/PL/TerraCorrientes.PresentationLayer
  dotnet ef database update --project api/DAL/TerraCorrientes.DataAccessLayer --startup-project api/PL/TerraCorrientes.PresentationLayer
  ```
- [ ] **Importar Cartografía Oficial de GeoINTA / IDE Corrientes:** reemplazar los 5 polígonos simplificados de MVP por el Shapefile / GeoJSON oficial de la Carta de Suelos de Corrientes (activando **PostGIS** en Supabase).
- [ ] **Análisis Multi-Unidad Ponderado:** cuando una parcela cruce más de una serie del INTA, devolver el desglose porcentual exacto por cada unidad de suelo intersectada.

### Frontend (`/front` — Equipo de UI/UX)
- [ ] Resolver los 4 puntos técnicos de la sección 6.2 (`QueryClient` estable, `NEXT_PUBLIC_API_URL`, lint/formato).
- [ ] Construir `Navbar` y `Footer` en `src/app/(landing)/layout.tsx` y maquetar la **Landing Page** (`/`).
- [ ] Implementar pantallas de **Login y Registro** (`/login`, `/register`) con manejo seguro de sesión.
- [ ] Desarrollar el **Mapa Interactivo** (Leaflet / MapLibre GL) centrado en Corrientes Capital (`-27.4698, -58.8306`) consumiendo `/api/soils/geojson`, `/api/soils/analyze-point` y `/api/soils/analyze-polygon`.
- [ ] Maquetar el **Panel Lateral de Diagnóstico Agrológico** y el **Dashboard "Mis Parcelas"** con descarga directa del informe PDF (`/api/parcels/{id}/report`).

### Evolución del Producto y DevOps (Post-MVP)
- [ ] Incorporar mapa estático de la parcela y gráficos visuales de aptitud dentro del PDF.
- [ ] Cruzar datos del INTA con capas hídricas del **ICAA** y climatología regional; extender cobertura al resto de la provincia de Corrientes.
- [ ] Recuperación de contraseña por email y edición de perfil del productor.
- [ ] Agregar workflows de CI/CD en GitHub Actions (`dotnet test` + `csharpier check` + lint/build del front) y Rate Limiting (`AddRateLimiter`).
- [ ] Mergear el Pull Request a `develop` y desplegar en producción (**Supabase** + **Render/Railway/Azure** + **Vercel**).
