# TerraCorrientes · Estado del Proyecto y Hoja de Ruta

**Fecha de actualización:** 24 de Noviembre de 2026  
**Tecnología Principal:** Backend en C# (.NET 10 Web API) + Frontend en React 19 (Next.js 16) + PostgreSQL (Supabase) + Datos Oficiales I.N.T.A. Corrientes.

---

## 1. Resumen Ejecutivo del Proyecto

**TerraCorrientes** es una plataforma web agro-inteligente cuyo objetivo es permitir a productores, inversores agropecuarios y técnicos analizar la calidad, capacidad de uso y aptitud del suelo de cualquier parcela en la **Ciudad de Corrientes y alrededores (Departamento Capital)**.

La plataforma diagnostica:
1. **Aptitud Agrícola / Cultivos**: Evaluación de cultivos regionales viables (cítricos, arroz, mandioca, maíz, horticultura intensiva), pH, profundidad efectiva y limitaciones edáficas.
2. **Aptitud Ganadera / Pasturas**: Receptividad ganadera en Equivalente Vaca (EV/ha/año), pasturas cultivadas recomendadas (*Setaria*, *Brachiaria*, *Panicum*) y tolerancia al exceso hídrico.
3. **Aptitud Forestal**: Especies adaptadas (*Eucalyptus grandis*, *Pinus elliottii*).
4. **Entrega de Informes Oficiales**: Generación y descarga de informes técnicos agrológicos en formato PDF profesional para usuarios registrados.
5. **Fuentes Oficiales**: Digitalización de las cartas de suelos oficiales del **I.N.T.A.** (Instituto Nacional de Tecnología Agropecuaria - Corrientes) y del **ICAA**.

---

## 2. ¿Qué se hizo exactamente? (Implementación Completada)

El backend de la aplicación ha sido completamente implementado bajo arquitectura limpia en 3 capas, formateado bajo los estándares de CSharpier y validado con pruebas unitarias y de integración end-to-end.

### A. Capa de Acceso a Datos (`TerraCorrientes.DataAccessLayer`)
* **Modelos de Dominio Relacionales**:
  * `ApplicationUser.cs`: Extiende `IdentityUser` para gestionar productores y clientes (nombre completo, email, tipo de productor, teléfono).
  * `SoilUnit.cs`: Almacena la caracterización completa de las unidades cartográficas de suelo del INTA (símbolo, nombre, taxonomía, clase de capacidad USDA, limitaciones, textura, pH, drenaje, materia orgánica, riesgo de inundación, cultivos aptos, pasturas recomendadas, pautas de manejo y geometrías GeoJSON).
  * `Parcel.cs`: Almacena las parcelas creadas/consultadas por los usuarios (coordenadas Lat/Lng, polígono, superficie en hectáreas y nomenclatura catastral).
  * `ParcelAssessment.cs`: Almacena el historial de diagnósticos agrológicos realizados para cada parcela (scores 0-100 agrícola, ganadero y forestal, receptividad de carga animal y recomendaciones agronómicas).
* **Base de Datos y Fluent API**:
  * `TerraCorrientesDbContext.cs`: Configurado con relaciones de clave foránea, borrado en cascada y soporte dual para **PostgreSQL (Supabase)** e **In-Memory** (fallback para desarrollo local sin dependencias).
* **Digitalización de Cartas de Suelo del INTA**:
  * `SoilDataSeeder.cs`: Carga automática de 5 unidades representativas del Departamento Capital de Corrientes:
    1. **Complejo Ensenada Grande / Santa Ana (EG)**: Lomadas arenosas, clase USDA IIIe, alta aptitud para cítricos, mandioca y horticultura; suelo ácido (pH 5.2).
    2. **Serie Riachuelo (Rch)**: Llanura hidromórfica, clase USDA IVw, alta aptitud ganadera para pasturas tolerantes al encharcamiento (*Setaria*, *Brachiaria*).
    3. **Serie Tres Bocas (TB)**: Terraza del Paraná, clase USDA IIIw, aptitud mixta hortícola y ganadera de alta biomasa.
    4. **Serie El Sombrero (Somb)**: Argiudol clase II, los suelos de mayor fertilidad agrícola de la provincia (maíz, soja, trigo, pasturas de alta productividad).
    5. **Planicie Costera e Islas del Río Paraná (PCP)**: Costa e islas, clase USDA VIw, humedales riparios y pastoreo estacional en bajante.
* **Patrón Repositorio**:
  * Interfaces y repositorios `ISoilUnitRepository` (con búsqueda espacial por coordenadas Lat/Lng y bounding box) y `IParcelRepository` (con navegación e inclusiones relacionales).

---

### B. Capa de Negocio (`TerraCorrientes.BusinessLayer`)
* **DTOs Fuertemente Tipados**:
  * Contratos para Autenticación (`RegisterDto`, `LoginDto`, `AuthResponseDto`, `UserDto`).
  * Contratos para Suelos (`AnalyzePointRequestDto`, `AnalyzePolygonRequestDto`, `SoilAnalysisResultDto`, `SoilUnitDto`).
  * Contratos para Parcelas (`CreateParcelDto`, `ParcelListDto`, `ParcelDetailDto`).
* **Servicios de Negocio**:
  * `JwtService.cs` y `AuthService.cs`: Autenticación segura mediante tokens JWT firmados con HMAC-SHA256 y hash de contraseñas de ASP.NET Core Identity.
  * `SoilAnalysisService.cs`: Motor de análisis agrológico que toma puntos o polígonos, calcula superficie en hectáreas mediante algoritmo de Shoelace geodésico, identifica el suelo dominante del INTA y asigna los scores agronómicos. Genera además la capa vectorial GeoJSON para pintar el mapa en el frontend.
  * `ParcelService.cs`: Lógica para guardar parcelas analizadas en el perfil del usuario, listarlas y consultarlas con su diagnóstico.
  * `PdfReportService.cs`: Motor de generación de informes técnicos en PDF mediante **QuestPDF**. Crea un documento institucional oficial con portada, datos del productor, diagnóstico físico-químico del INTA, matriz de aptitud y recomendaciones técnicas.

---

### C. Capa de Presentación (`TerraCorrientes.PresentationLayer`)
* **Controladores RESTful**:
  * `AuthController.cs`:
    * `POST /api/auth/register` (Registro de nuevo productor/usuario).
    * `POST /api/auth/login` (Inicio de sesión y entrega de JWT).
    * `GET /api/auth/me` (Perfil del usuario autenticado).
  * `SoilsController.cs`:
    * `GET /api/soils/units` (Catálogo de unidades de suelo INTA).
    * `GET /api/soils/units/{id}` (Detalle técnico de una unidad).
    * `POST /api/soils/analyze-point` (Análisis agrológico por clic en mapa / coordenadas Lat/Lng).
    * `POST /api/soils/analyze-polygon` (Análisis agrológico por polígono dibujado).
    * `GET /api/soils/geojson` (Capa GeoJSON completa para pintar en Leaflet/MapLibre).
  * `ParcelsController.cs`:
    * `POST /api/parcels` (Guardar parcela evaluada en la cuenta).
    * `GET /api/parcels` (Listar parcelas del usuario).
    * `GET /api/parcels/{id}` (Detalle completo de una parcela guardada).
    * `GET /api/parcels/{id}/report` (Descarga directa del PDF técnico generado por QuestPDF).
    * `DELETE /api/parcels/{id}` (Eliminar parcela).
* **Pipeline HTTP en `Program.cs`**:
  * Autenticación JWT Bearer integrada.
  * CORS habilitado para el frontend (`http://localhost:3000`).
  * Swagger / OpenAPI interactivo en `http://localhost:5088/swagger`.
  * Seeding automático al levantar la API.

---

### D. Pruebas y Control de Calidad
* **Pruebas Unitarias (`TerraCorrientes.UnitTests`)**:
  * 5 pruebas unitarias automatizadas (`dotnet test`) que validan:
    * Detección de suelo y clase USDA en Santa Ana (Complejo Ensenada Grande).
    * Ponderación ganadera sobre suelos hidromórficos de Riachuelo.
    * Cálculo de centroide y hectáreas en polígonos.
    * Estructura y claims del token JWT.
    * Generación binaria válida del archivo PDF (`%PDF`).
* **Pruebas de Integración End-to-End**:
  * Validación exitosa contra la API en vivo mediante script automatizado (`test_api.ps1`), probando todo el ciclo de vida desde la llamada inicial hasta la descarga del PDF de 52 KB.
* **Formato**:
  * Formateo de código aplicado en todos los proyectos mediante `csharpier`.

---

## 3. Inventario de Archivos Clave del Backend

```text
TerraCorrientes/
├── FRONTEND_INTEGRATION_GUIDE.md      # Guía para la compañera del frontend
├── ESTADO_DEL_PROYECTO.md             # Este documento
├── api/
│   ├── TerraCorrientes.slnx           # Solución .NET 10
│   ├── DAL/TerraCorrientes.DataAccessLayer/
│   │   ├── Models/
│   │   │   ├── ApplicationUser.cs     # Entidad de usuario
│   │   │   ├── SoilUnit.cs            # Entidad de suelos INTA
│   │   │   ├── Parcel.cs              # Entidad de parcela
│   │   │   └── ParcelAssessment.cs    # Entidad de evaluación agrológica
│   │   ├── Data/
│   │   │   └── TerraCorrientesDbContext.cs # Contexto EF Core
│   │   ├── Repositories/
│   │   │   ├── IRepository.cs         # Interfaz base
│   │   │   ├── ISoilUnitRepository.cs # Interfaz de suelos
│   │   │   ├── IParcelRepository.cs   # Interfaz de parcelas
│   │   │   └── Repository.cs          # Implementaciones
│   │   └── Seeding/
│   │       └── SoilDataSeeder.cs      # Datos oficiales INTA Corrientes
│   ├── BL/TerraCorrientes.BusinessLayer/
│   │   ├── DTOs/
│   │   │   ├── Auth/AuthDtos.cs       # DTOs de autenticación
│   │   │   ├── Soils/SoilDtos.cs      # DTOs de diagnóstico de suelo
│   │   │   └── Parcels/ParcelDtos.cs  # DTOs de parcelas
│   │   └── Services/
│   │       ├── Auth/
│   │       │   ├── JwtService.cs      # Generación de JWT
│   │       │   └── AuthService.cs     # Registro y login
│   │       ├── SoilAnalysis/
│   │       │   └── SoilAnalysisService.cs # Motor agrológico y GeoJSON
│   │       ├── Parcels/
│   │       │   └── ParcelService.cs   # Gestión de parcelas
│   │       └── Reports/
│   │           └── PdfReportService.cs # Reportes en PDF con QuestPDF
│   ├── PL/TerraCorrientes.PresentationLayer/
│   │   ├── Controllers/
│   │   │   ├── AuthController.cs      # Endpoints de usuarios
│   │   │   ├── SoilsController.cs     # Endpoints de suelos y mapa
│   │   │   └── ParcelsController.cs   # Endpoints de parcelas y reporte PDF
│   │   ├── Program.cs                 # Configuración del pipeline y servicios
│   │   └── appsettings.json           # Configuración de JWT y Supabase
│   └── Tests/TerraCorrientes.UnitTests/
│       └── Services/
│           ├── SoilAnalysisServiceTests.cs # Tests de motor de suelos
│           ├── JwtServiceTests.cs          # Tests de JWT
│           └── PdfReportServiceTests.cs    # Tests de generación de PDF
```

---

## 4. ¿Qué NO se hizo / Qué falta por hacer? (Checklist de Pendientes)

### Bloque A: Base de Datos y Supabase
- [ ] **Configurar la cadena de conexión de Supabase**:
  * En [`appsettings.json`](file:///C:/Users/saula/OneDrive/Documentos/Proyectos/TerraCorrientes/api/PL/TerraCorrientes.PresentationLayer/appsettings.json), dentro de `ConnectionStrings:DefaultConnection`, colocar la cadena de conexión de tu proyecto Supabase:
    ```json
    "DefaultConnection": "Host=db.<TU-PROYECTO>.supabase.co;Port=5432;Database=postgres;Username=postgres;Password=<TU_CONTRASEÑA>"
    ```
- [ ] **Crear la migración inicial en Supabase**:
  * Ejecutar en terminal:
    ```powershell
    dotnet ef migrations add InitialCreate --project api/DAL/TerraCorrientes.DataAccessLayer --startup-project api/PL/TerraCorrientes.PresentationLayer
    dotnet ef database update --project api/DAL/TerraCorrientes.DataAccessLayer --startup-project api/PL/TerraCorrientes.PresentationLayer
    ```

---

### Bloque B: Frontend (El trabajo de tu compañera)
Tu compañera armó la estructura base, los tokens de marca (`globals.css`) y la librería de iconos SVG, pero **las vistas aún no están implementadas**:
- [ ] **Landing Page (`front/src/app/(landing)/page.tsx`)**:
  * Maquetar el Hero principal, propuesta de valor para el agro correntino y botones de llamada a la acción.
- [ ] **Componente de Mapa Interactivo**:
  * Implementar el mapa centrado en Corrientes Capital (`[-27.4698, -58.8306]`) usando Leaflet o MapLibre.
  * Conectar el evento de clic en el mapa para llamar a `POST /api/soils/analyze-point`.
  * Permitir dibujo de parcelas conectando con `POST /api/soils/analyze-polygon`.
- [ ] **Panel Lateral de Diagnóstico Agrológico**:
  * Maquetar la tarjeta que muestra los resultados devueltos por la API (Score Agrícola, Ganadero, Forestal, textura, pH, drenaje, pasturas y cultivos recomendados).
- [ ] **Pantallas de Login y Registro (`/login`, `/register`)**:
  * Formularios para inicio de sesión y registro de usuario conectando con `/api/auth/login` y `/api/auth/register`.
- [ ] **Panel de Usuario / "Mis Parcelas" (`/dashboard`)**:
  * Listado de parcelas guardadas por el usuario autenticado.
  * Botón para **Descargar el Informe Técnico en PDF** que invoca `GET /api/parcels/{id}/report`.

*(Toda la guía técnica, interfaces TypeScript y código de ejemplo para ella se encuentra en [`FRONTEND_INTEGRATION_GUIDE.md`](file:///C:/Users/saula/OneDrive/Documentos/Proyectos/TerraCorrientes/FRONTEND_INTEGRATION_GUIDE.md)).*

---

### Bloque C: Datos Agronómicos (A Futuro / Escalabilidad)
- [ ] **Ampliación a más departamentos**:
  * Actualmente el seeder cuenta con las 5 series principales de **Corrientes Capital y alrededores** (Santa Ana, Riachuelo, El Sombrero). A futuro, se pueden incorporar las cartas de suelo del INTA de Goya, Mercedes, Curuzú Cuatiá, Santo Tomé, etc., simplemente agregando registros en la base de datos sin alterar el código de la API.
- [ ] **Integración Catastral Oficial (Opcional)**:
  * Si la Dirección General de Catastro de la Provincia habilita un servicio web abierto, se podría conectar para buscar parcelas por padrón inmobiliario o partida de forma automática.

---

### Bloque D: Despliegue a Producción (DevOps)
- [ ] **Despliegue del Backend**:
  * Alojar la API en un servicio en la nube (Render, Railway, Azure App Service o VPS con Docker).
- [ ] **Despliegue del Frontend**:
  * Publicar la aplicación Next.js en Vercel.
- [ ] **Variables de Entorno**:
  * Configurar `NEXT_PUBLIC_API_URL` en el front para apuntar a la URL pública de la API.
  * Configurar `DefaultConnection` y `JwtSettings:SecretKey` como variables de entorno seguras en el hosting de la API.

---

## 5. Guía Rápida para Levantar y Probar el Proyecto

### 1. Compilar y ejecutar pruebas unitarias
```powershell
dotnet test api/TerraCorrientes.slnx
```

### 2. Ejecutar la API en desarrollo
```powershell
dotnet run --project api/PL/TerraCorrientes.PresentationLayer/TerraCorrientes.PresentationLayer.csproj --launch-profile http
```
* **API:** `http://localhost:5088`
* **Swagger UI:** `http://localhost:5088/swagger`
* **Health Check:** `http://localhost:5088/api/health`

### 3. Ejecutar el Frontend
```powershell
cd front
npm install
npm run dev
```
* **Frontend:** `http://localhost:3000`
