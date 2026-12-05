# Checklist interno de auditoría — TerraCorrientes

Usalo solo si no hay una rúbrica oficial. Deriva de AGENTS.md (reglas, límites de arquitectura, reglas de producto y Definition of done). Cada punto indica qué mirar.

## A. Arquitectura
| # | Criterio | Cómo verificar |
|---|----------|----------------|
| A1 | La lógica de negocio está en la API .NET, no en Next.js | Buscar cálculos de puntajes o reglas en `front/src` |
| A2 | Se respeta N-Tier (PL → BL → DAL); PL no usa DAL directo | `grep -rn "DataAccessLayer" api/PL --include=*.cs` (solo debería aparecer en `Program.cs` para DI) |
| A3 | Los controllers devuelven DTOs, no entidades | Revisar `api/PL/.../Controllers/*.cs` |
| A4 | Los Server Components obtienen los datos iniciales de servicios server-only | `app/**/page.tsx` → `services/*` |
| A5 | El navegador usa Route Handlers (`/api/*`), nunca `API_URL` | `grep -rn "API_URL" front/src` (solo en `services/`) |
| A6 | Login y registro usan Server Actions | `front/src/actions/auth.actions.ts` |
| A7 | No se rotan refresh tokens durante el render de Server Components | `grep -rn "refreshSessionOnce" front/src/app --include=page.tsx` |
| A8 | No hay dependencias ni cambios de arquitectura innecesarios | `front/package.json`, `.csproj` |

## B. Seguridad
| # | Criterio | Cómo verificar |
|---|----------|----------------|
| B1 | No hay secretos ni credenciales versionados | `git ls-files` más una revisión de `appsettings*.json` y `.env*` (sin transcribir valores) |
| B2 | Los tokens están solo en cookies HttpOnly y no llegan al cliente ni a los logs | `lib/auth/cookies.ts`, respuestas de `app/api/**`, búsqueda de `console.log` |
| B3 | Los módulos de servidor usan `server-only`, no `"use server"` | `grep -rn '"use server"' front/src` (solo en `actions/`) |
| B4 | El backend impone autorización y ownership | `[Authorize]`, filtros por `userId` en repositorios o servicios |
| B5 | Hay rotación de refresh tokens con detección de reuso | `AuthService.RefreshAsync`, tests |
| B6 | Los errores no filtran detalles internos | `Middlewares/ErrorHandler.cs` |
| B7 | `proxy.ts` protege las rutas privadas | `front/src/proxy.ts` matcher |

## C. Estados de UI y experiencia
| # | Criterio | Cómo verificar |
|---|----------|----------------|
| C1 | Cada ruta con datos tiene `loading.tsx` y `error.tsx` | `find front/src/app -name page.tsx` frente a la presencia de loading y error |
| C2 | Hay estados vacíos con `EmptyState` | Buscar los usos |
| C3 | Hay feedback de éxito y error en las mutaciones | Toasts y mensajes |
| C4 | Los textos visibles están en español y los identificadores en inglés | Muestreo |
| C5 | No hay datos mock en producción | `grep -rniE "mock|fake|lorem|dummy" front/src api --include=*.ts --include=*.tsx --include=*.cs` |

## D. Accesibilidad y diseño
| # | Criterio | Cómo verificar |
|---|----------|----------------|
| D1 | Los inputs tienen label o `aria-label` | `commons/inputs/*`, formularios |
| D2 | Hay foco visible y se puede navegar con teclado (sin `div onClick`) | `grep -rn "<div[^>]*onClick" front/src` |
| D3 | Los botones de solo ícono tienen `aria-label`; los íconos decorativos, `aria-hidden` | Muestreo |
| D4 | Se usan tokens `--tc-*` y no hex sueltos | `grep -rnE "#[0-9a-fA-F]{6}" front/src --include=*.tsx` |
| D5 | El diseño es responsive con los breakpoints del proyecto | Revisar el uso de `mobile:`/`tablet:`/`laptop:` |

## E. Reglas de producto
| # | Criterio | Cómo verificar |
|---|----------|----------------|
| E1 | Se distinguen los datos del usuario, oficiales y estimados | Uso de tokens `ign`/`user`/`est` en las vistas de parcela |
| E2 | No hay datos territoriales o agrícolas inventados | Seeder y defaults en DTOs (p. ej. `AreaHectares = 1.0` por defecto) |
| E3 | Las evaluaciones se presentan como preliminares | Textos de UI y PDF (`PdfReportService.cs`) |
| E4 | Lo faltante se muestra explícitamente ("No informado") | Uso del token `na` |
| E5 | Se conserva la procedencia de los datasets | `SoilUnit`, `SoilDataSeeder`, documentación |

## F. Contratos, calidad y entrega
| # | Criterio | Cómo verificar |
|---|----------|----------------|
| F1 | Los DTOs C# y los tipos TS son consistentes | `BL/DTOs/*` frente a `services/*.service.ts` |
| F2 | Pasan build, lint, tsc y format del front | Comandos |
| F3 | Pasan build, tests y csharpier del back | Comandos |
| F4 | La cobertura de tests es razonable (auth, parcelas, análisis) | `api/Tests/...` |
| F5 | Hay CI que compila y testea | `.github/workflows/` |
| F6 | El README y la documentación están actualizados | Comparar la estructura descrita con la real |
| F7 | Las limitaciones conocidas están documentadas | README o informe |
| F8 | La configuración de deploy está documentada (variables de entorno necesarias, sin valores) | README, `.env.example` |
