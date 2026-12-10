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
- [Inicio rápido para el jurado](#inicio-rápido-para-el-jurado)
  - [Requisitos](#requisitos)
  - [1. Clonar el repositorio](#1-clonar-el-repositorio)
  - [2. Levantar la API y Swagger](#2-levantar-la-api-y-swagger)
  - [3. Levantar el frontend](#3-levantar-el-frontend)
  - [URLs locales](#urls-locales)
- [Estructura del proyecto](#estructura-del-proyecto)
- [API](#api)
  - [Ejecutar la API](#ejecutar-la-api)
  - [Versionado semántico](#versionado-semántico)
  - [Restaurar y compilar](#restaurar-y-compilar)
  - [Formatear la API](#formatear-la-api)
  - [Despliegue en contenedor (Vercel / Docker)](#despliegue-en-contenedor-vercel--docker)
- [Frontend](#frontend)
  - [Arquitectura BFF](#arquitectura-bff)
  - [Instalar dependencias](#instalar-dependencias)
  - [Ejecutar en desarrollo](#ejecutar-en-desarrollo)
  - [Design tokens](#design-tokens)
  - [Componentes reutilizables](#componentes-reutilizables)
  - [Validar y compilar](#validar-y-compilar)

## Inicio rápido para el jurado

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

### 2. Levantar la API y Swagger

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

### 3. Levantar el frontend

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

| Servicio | URL |
| --- | --- |
| Frontend | [http://localhost:3000](http://localhost:3000) |
| API | [http://localhost:5088](http://localhost:5088) |
| Swagger UI | [http://localhost:5088/swagger](http://localhost:5088/swagger) |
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

El frontend utiliza Next.js, React, TypeScript y Tailwind CSS.

### Arquitectura BFF

Next.js funciona como Backend for Frontend (BFF) entre el navegador y la API
ASP.NET Core:

```text
Componente → Hook → Route Handler de Next.js → Service → API .NET
```

El navegador consume los endpoints de Next.js, por ejemplo `/api/auth`, y no
accede directamente a la API .NET. El BFF mantiene el access token y el refresh
token en cookies `HttpOnly`, renueva la sesión cuando corresponde y devuelve al
cliente únicamente datos seguros del usuario. Los tokens no se almacenan en
`localStorage`, `sessionStorage` ni en el estado de TanStack Query.

La variable `API_URL` se utiliza exclusivamente del lado del servidor para
configurar la dirección de la API .NET.

Este enfoque reduce la superficie de ataque porque JavaScript del navegador no
puede leer los tokens guardados en cookies `HttpOnly`; además, las cookies usan
`SameSite`, `Secure` en producción y las operaciones que modifican la sesión
validan el origen de la solicitud para mitigar CSRF. Next.js no reemplaza la
seguridad del backend: ASP.NET Core continúa siendo la fuente de verdad que
valida credenciales, tokens, permisos, expiración, rotación y revocación de cada
sesión.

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
