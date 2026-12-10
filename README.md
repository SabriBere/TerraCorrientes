# TerraCorrientes

Plataforma de inteligencia territorial para registrar parcelas y obtener
evaluaciones preliminares a partir de información geográfica de Corrientes.

## Aplicación desplegada

- **Frontend en producción:** [https://terracorrientes.dev.ar](https://terracorrientes.dev.ar)
- **Repositorio:** [https://github.com/SabriBere/TerraCorrientes](https://github.com/SabriBere/TerraCorrientes)

> Las evaluaciones de TerraCorrientes son preliminares y no reemplazan un
> diagnóstico profesional.

## Índice

- [Aplicación desplegada](#aplicación-desplegada)
- [Tecnologías principales](#tecnologías-principales)
- [Arquitectura](#arquitectura)
  - [API](#arquitectura-de-la-api)
  - [Frontend](#arquitectura-del-frontend)
- [Funcionalidades del MVP](#funcionalidades-del-mvp)
- [Inicio rápido](#inicio-rápido)
  - [Requisitos](#requisitos)
  - [1. Clonar el repositorio](#1-clonar-el-repositorio)
  - [2. Ejecutar la API y Swagger](#2-ejecutar-la-api-y-swagger)
  - [3. Ejecutar el frontend](#3-ejecutar-el-frontend)
  - [URLs locales](#urls-locales)
- [Estructura del proyecto](#estructura-del-proyecto)
- [API](#api)
  - [Ejecutar la API](#ejecutar-la-api)
  - [Versionado semántico](#versionado-semántico)
  - [Restaurar y compilar](#restaurar-y-compilar)
  - [Formatear la API](#formatear-la-api)
  - [Despliegue en contenedor (Vercel / Docker)](#despliegue-en-contenedor-vercel--docker)
- [Frontend](#frontend)
  - [Design tokens](#design-tokens)
  - [Componentes reutilizables](#componentes-reutilizables)
  - [Instalar dependencias](#instalar-dependencias)
  - [Ejecutar en desarrollo](#ejecutar-en-desarrollo)
  - [Validar y compilar](#validar-y-compilar)

## Tecnologías principales

| Segmento                            | Tecnologías relacionadas                                                                                                  |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Frontend                            | Next.js 16 con App Router, React 19, TypeScript y Tailwind CSS 4                                                          |
| Estado y formularios                | TanStack Query, Zustand y React Hook Form                                                                                 |
| Backend y autenticación             | .NET 10, ASP.NET Core Web API, Entity Framework Core, ASP.NET Core Identity, JWT y refresh tokens                         |
| Persistencia y análisis geoespacial | Supabase como PostgreSQL administrado, Npgsql, migraciones Code First, base en memoria para desarrollo y NetTopologySuite |
| Documentación y calidad             | OpenAPI, Swagger UI, QuestPDF, xUnit y CSharpier                                                                          |
| Infraestructura y despliegue        | Vercel y Docker                                                                                                           |

## Arquitectura

### Arquitectura de la API

La API utiliza una arquitectura **N-Tier**, dividida en proyectos con
responsabilidades independientes:

```text
Presentation Layer (PL)
  Controllers, autenticación, middleware, OpenAPI y configuración HTTP
        ↓
Business Layer (BL)
  Casos de uso, reglas de negocio, DTOs, evaluación territorial y reportes
        ↓
Data Access Layer (DAL)
  DbContext, entidades, repositorios, migraciones y acceso a PostgreSQL
```

Los controllers dependen de interfaces de servicios y no acceden directamente
al `DbContext`. Los servicios coordinan las reglas de negocio y utilizan
repositorios inyectados por constructor. Entity Framework Core gestiona la
persistencia y las migraciones; un middleware global transforma las excepciones
en respuestas `ProblemDetails` sin exponer detalles internos.

La autenticación se implementa con ASP.NET Core Identity, access tokens JWT y
rotación de refresh tokens. Los endpoints de terrenos están protegidos y la API
valida que cada recurso pertenezca a la persona autenticada.

### Arquitectura del frontend

El frontend utiliza **Next.js App Router** y el patrón **Backend for Frontend
(BFF)**:

```text
Navegador
  Componentes cliente → Route Handlers de Next.js → servicios server-only
                                                   ↓
Server Components → servicios server-only ─────→ API ASP.NET Core
```

- Los Server Components cargan los datos iniciales de listados y detalles.
- Los Route Handlers son la entrada del navegador para consultas y mutaciones.
- Las Server Actions procesan el registro y el inicio de sesión.
- Las cookies `HttpOnly` mantienen los tokens fuera del JavaScript del navegador.
- TanStack Query administra el estado remoto y sus estados de carga y error.
- Zustand conserva únicamente estado compartido de interfaz, como la apertura
  del formulario de terrenos.
- Los componentes reutilizables, estados, skeletons y tokens visuales viven en
  `front/src/commons` y `front/src/app/globals.css`.

El navegador consume los endpoints de Next.js y no accede directamente a la API
.NET. `API_URL` se utiliza exclusivamente del lado del servidor; los tokens no
se almacenan en `localStorage`, `sessionStorage` ni en el estado de TanStack
Query. Las cookies usan `SameSite`, `Secure` en producción y validación de origen
en las operaciones que modifican la sesión.

La API conserva la lógica de negocio, autorización y propiedad de los recursos;
valida credenciales, permisos, expiración, rotación y revocación de sesiones.
Next.js actúa como capa de presentación y BFF.

## Funcionalidades del MVP

- Landing pública responsive con explicación del producto, preguntas frecuentes
  y accesos a registro e inicio de sesión.
- Registro, inicio y cierre de sesión con validación, cookies `HttpOnly`, rutas
  protegidas y renovación automática mediante refresh tokens rotativos.
- Panel personal con saludo, resumen de terrenos y evaluaciones, estados de
  carga, vacío y error, y acceso rápido a las acciones principales.
- Alta de terrenos mediante un formulario multipaso con ubicación, superficie,
  datos catastrales y características aportadas por la persona usuaria.
- CRUD completo de terrenos: listado, búsqueda, paginación, detalle, edición y
  eliminación, siempre limitado a los recursos de la cuenta autenticada.
- Evaluación territorial preliminar con unidad de suelo dominante, aptitud
  agrícola, ganadera y forestal, capacidad de carga, drenaje, limitantes y
  recomendaciones de manejo.
- Repetición de la evaluación de un terreno cuando se actualiza su información.
- Generación y descarga de un informe PDF de la evaluación.
- Interfaz responsive con navegación adaptada a escritorio y móvil, skeletons,
  mensajes accesibles y páginas propias de carga, error y recurso no encontrado.
- Health check y versiones SemVer visibles para comprobar qué versión del
  frontend y de la API se está ejecutando.

Las evaluaciones son orientativas y preliminares: no sustituyen el relevamiento
en campo ni el diagnóstico de un profesional.

## Inicio rápido

### Requisitos

- Git.
- [.NET SDK 10](https://dotnet.microsoft.com/download/dotnet/10.0).
- [Node.js 20.9 o superior](https://nodejs.org/) y npm.

Para evaluar el proyecto localmente no es necesario instalar PostgreSQL ni
configurar credenciales: si la API se ejecuta en `Development` sin una cadena de
conexión, utiliza una base de datos en memoria y carga automáticamente los datos
territoriales iniciales. Los datos creados durante la prueba se eliminan al
detener la API.

### 1. Clonar el repositorio

```bash
git clone https://github.com/SabriBere/TerraCorrientes.git
cd TerraCorrientes
```

### 2. Ejecutar la API y Swagger

En una primera terminal, desde la raíz del repositorio:

```bash
dotnet restore api/TerraCorrientes.slnx
dotnet run --project api/PL/TerraCorrientes.PresentationLayer/TerraCorrientes.PresentationLayer.csproj --launch-profile http
```

Cuando la consola indique que la API está escuchando en el puerto `5088`, abrir:

- Swagger UI: [http://localhost:5088/swagger](http://localhost:5088/swagger)
- Estado de la API: [http://localhost:5088/api/health](http://localhost:5088/api/health)

Swagger se habilita en el entorno local de desarrollo e incluye el esquema
Bearer para probar endpoints protegidos.

### 3. Ejecutar el frontend

En una segunda terminal, desde la raíz del repositorio:

```bash
cp front/.env.example front/.env
cd front
npm ci
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000). El archivo de ejemplo ya
apunta a la API local:

```env
API_URL=http://localhost:5088
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

`API_URL` se utiliza únicamente en el servidor de Next.js. No se deben agregar
credenciales, JWT ni cadenas de conexión al archivo versionado
`front/.env.example`.

### URLs locales

| Servicio     | URL                                                                  |
| ------------ | -------------------------------------------------------------------- |
| Frontend     | [http://localhost:3000](http://localhost:3000)                       |
| API          | [http://localhost:5088](http://localhost:5088)                       |
| Swagger UI   | [http://localhost:5088/swagger](http://localhost:5088/swagger)       |
| Health check | [http://localhost:5088/api/health](http://localhost:5088/api/health) |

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
    |   |-- hero/
    |   |   `-- corrientes-map.svg
    |   `-- illustrations/
    |       |-- terracorrientes-marca-de-agua.svg
    |       `-- terracorrientes-suelo-capas.svg
    |-- src/
    |   |-- app/                               # Rutas con App Router
    |   |   |-- (auth)/
    |   |   |   |-- login/
    |   |   |   |   `-- page.tsx
    |   |   |   `-- register/
    |   |   |       `-- page.tsx
    |   |   |-- (landing)/
    |   |   |   |-- landing.module.css
    |   |   |   |-- layout.tsx
    |   |   |   |-- page.module.css
    |   |   |   `-- page.tsx
    |   |   |-- dashboard/
    |   |   |   `-- page.tsx
    |   |   |-- favicon.ico
    |   |   |-- globals.css
    |   |   |-- layout.module.css
    |   |   |-- layout.tsx
    |   |   |-- not-found.tsx
    |   |   `-- providers.tsx
    |   |-- commons/                           # Componentes compartidos
    |   |   |-- buttons/
    |   |   |   |-- Button.tsx
    |   |   |   |-- ButtonChips.tsx
    |   |   |   `-- ButtonIcon.tsx
    |   |   |-- cards/
    |   |   |   |-- CardBanner.tsx
    |   |   |   |-- CardMini.tsx
    |   |   |   `-- Cards.tsx
    |   |   |-- footer/
    |   |   |   `-- Footer.tsx
    |   |   |-- inputs/
    |   |   |   |-- Input.tsx
    |   |   |   `-- inputText.tsx
    |   |   |-- navbar/
    |   |   |   `-- Navbar.tsx
    |   |   `-- toast/
    |   |       `-- Toast.tsx
    |   |-- components/                        # Componentes de secciones
    |   |   `-- hero/
    |   |       `-- Hero.tsx
    |   |-- hooks/                             # Hooks personalizados
    |   |   `-- inputValidations.tsx
    |   |-- ilustrations/                      # Ilustraciones en SVG/TSX
    |   |   |-- HeroBackground/
    |   |   |   |-- HeroBackground.tsx
    |   |   |   `-- HeroMap.tsx
    |   |   |-- QuestionBackground/
    |   |   |   |-- QuestionsBackground.tsx
    |   |   |   `-- questionsBackground.module.css
    |   |   |-- CtaLayers.tsx
    |   |   |-- NotFound.tsx
    |   |   `-- TerraCorrientesLogo.tsx
    |   |-- services/                          # Acceso a servicios y API
    |   |   `-- helth.service.ts
    |   |-- styles/                            # Recursos visuales reutilizables
    |   |   `-- icons/                         # Íconos SVG como componentes
    |   |-- types/                             # Tipos compartidos
    |   `-- utils/                             # Utilidades
    |-- .env.example
    |-- .prettierignore
    |-- .prettierrc
    |-- eslint.config.mjs
    |-- next.config.ts
    |-- package-lock.json
    |-- package.json
    |-- postcss.config.mjs
    `-- tsconfig.json
```

## API

### Ejecutar la API

Desde la raíz del repositorio, ejecuta:

```bash
dotnet run --project api/PL/TerraCorrientes.PresentationLayer/TerraCorrientes.PresentationLayer.csproj --launch-profile http
```

En desarrollo se utiliza HTTP y el puerto predeterminado de la API es `5088`.
Esto evita errores de certificados autofirmados al consultar la API desde el frontend.

- API: http://localhost:5088
- Swagger UI: http://localhost:5088/swagger/index.html
- Endpoint de estado: http://localhost:5088/api/health

### Versionado semántico

La versión de la API se define en `TerraCorrientes.PresentationLayer.csproj` siguiendo
[SemVer](https://semver.org/lang/es/): `MAJOR.MINOR.PATCH`.

- `MAJOR`: cambios incompatibles.
- `MINOR`: funcionalidad nueva compatible.
- `PATCH`: correcciones compatibles.

La versión actual se muestra en Swagger y en la respuesta de `GET /api/health`.

### Restaurar y compilar

Desde la raíz del repositorio:

```bash
dotnet restore api/TerraCorrientes.slnx
dotnet build api/TerraCorrientes.slnx
```

### Formatear la API

Desde la raíz del repositorio:

```bash
dotnet csharpier format api
```

Las carpetas `Migrations` se excluyen mediante `api/.csharpierignore`.

### Despliegue en contenedor (Vercel / Docker)

La API incluye un `Dockerfile` multi-stage y un `.dockerignore` en `api/` basados en `.NET 10.0`.

- **Root Directory en Vercel:** `api`
- **Puerto:** usa la variable de entorno `PORT` cuando está definida; en desarrollo local respeta `launchSettings.json`. No usa `UseHttpsRedirection` para funcionar detrás del proxy SSL de Vercel.
- **Variables de entorno requeridas (fuera de `Development`):**
  - `ConnectionStrings__DefaultConnection`: cadena de conexión a PostgreSQL / Supabase.
  - `JwtSettings__SecretKey`: clave secreta de al menos 32 caracteres.
  - `Cors__AllowedOrigins__0` (opcional inicialmente): URL del frontend desplegado.
- **Verificación:** `GET /api/health` debe responder `200 OK` con `{ status, version }`.

## Frontend

### Design tokens

Los tokens de diseño del frontend se definen en `front/src/app/globals.css` y son
la fuente de verdad para colores, tipografías, radios, sombras, animaciones y
breakpoints. Los valores de marca se declaran como propiedades CSS con el prefijo
`--tc-` y se exponen a Tailwind mediante `@theme inline`.

Los componentes deben utilizar las clases generadas por estos tokens en lugar de
repetir colores o valores de marca directamente:

```tsx
<div className="rounded-card border border-line bg-surface text-text">
  <a className="text-sprout hover:text-grass">Ver detalle</a>
</div>
```

Las categorías principales son:

- Fondos y superficies: `night`, `base`, `app`, `surface`, `surface-sunken` y
  `raised`.
- Bordes: `line` y `line-strong`.
- Acciones y marca: `lime`, `lime-hover`, `sage`, `sprout`, `grass`, `forest` y
  `deep`.
- Texto y estados: `text-strong`, `text`, `soft`, `na` y `error`.
- Capas territoriales: `straw`, `gold`, `clay`, `earth`, `meadow` y `water`.
- Etiquetas de origen: tokens `ign-*`, `user-*` y `est-*`.

La escala responsive canónica usa píxeles y los siguientes modificadores de
Tailwind:

| Modificador   |  Ancho |
| ------------- | -----: |
| `mobile:`     |  480px |
| `tablet:`     |  768px |
| `navigation:` |  900px |
| `laptop:`     | 1024px |
| `desktop:`    | 1280px |

Antes de agregar un color, radio, sombra o breakpoint nuevo, se debe comprobar si
ya existe un token equivalente. Los valores arbitrarios de Tailwind se reservan
para medidas o efectos particulares que no formen parte del sistema visual.

### Componentes reutilizables

Los componentes compartidos del frontend viven en `front/src/commons` y se
organizan por función:

- `buttons/`: botones generales, botones de ícono y selectores tipo chip.
- `cards/`: tarjetas reutilizables y banners.
- `inputs/`: campos de texto, búsqueda, contraseña y áreas de texto.
- `navbar/` y `footer/`: navegación y pie de página compartidos.
- `toast/`: notificaciones y estados transitorios.

Antes de crear un componente nuevo, se debe revisar si uno existente puede
resolver el caso mediante props, variantes o composición. Un componente común
debe:

- Tener props tipadas y extender los atributos nativos cuando corresponda.
- Reenviar al elemento HTML adecuado las propiedades nativas que correspondan en
  cada caso, como `id`, `name`, `value`, `onChange`, `disabled` y atributos
  `aria-*`.
- Usar los design tokens definidos en `globals.css`.
- Incluir estados de foco, hover, carga, error y deshabilitado cuando apliquen.
- Ser responsive con los breakpoints canónicos.

Ejemplo de un campo controlado reutilizable:

```tsx
const [email, setEmail] = useState("");

<Input
  id="email"
  name="email"
  type="email"
  label="Email"
  value={email}
  onChange={(event) => setEmail(event.target.value)}
  placeholder="vos@correo.com"
/>;
```

### Instalar dependencias

Desde la raíz del repositorio:

```bash
cd front
npm install
```

### Ejecutar en desarrollo

Configura la URL de la API en `front/.env`:

```env
API_URL=http://localhost:5088
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

El archivo `front/.env` es local y está ignorado por Git: no se sube al repositorio
ni se elimina al publicar un branch. Para configurar un entorno nuevo, copia el
archivo de ejemplo y ajusta sus valores si es necesario:

```bash
cp front/.env.example front/.env
```

Luego inicia el frontend:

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
