# Guía de Integración Frontend para TerraCorrientes
> Documento técnico y especificación de API para el equipo de desarrollo de Frontend (Next.js 16 + React 19).

---

## 1. Introducción y Arquitectura

La API RESTful de **TerraCorrientes** está desarrollada en **C# (.NET 10)** con Clean Architecture y soporte para base de datos **PostgreSQL en Supabase**.
Brinda un motor de evaluación agrológica basado en las **Cartas de Suelos Oficiales del I.N.T.A.** para el Departamento Capital de Corrientes y alrededores (Santa Ana, Riachuelo, El Sombrero, etc.).

### URL Base de la API en Desarrollo
```env
NEXT_PUBLIC_API_URL=http://localhost:5088
```
Swagger UI interactivo para probar todos los endpoints:
👉 `http://localhost:5088/swagger`

---

## 2. Tipos e Interfaces en TypeScript (`src/types/api.ts`)

Puedes copiar directamente estas interfaces en tu proyecto de frontend:

```typescript
export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  producerType?: string; // "Agropecuario" | "Inversor" | "Técnico" | "Particular"
  phoneNumber?: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  expiration: string;
  user: UserProfile;
}

export interface SoilUnit {
  id: string;
  symbol: string; // "EG" | "Rch" | "TB" | "Somb" | "PCP"
  name: string;
  taxonomy: string;
  usdaClass: string; // "II" | "IIIe" | "IIIw" | "IVw" | "VIw"
  subclassLimitation: string;
  agriculturalAptitude: string;
  livestockAptitude: string;
  forestryAptitude: string;
  surfaceTexture: string;
  drainageClass: string;
  phRange: string;
  organicMatter: string;
  permeability: string;
  floodRisk: string;
  recommendedCrops: string;
  recommendedPastures: string;
  mainLimitations: string;
  agronomicManagementTips: string;
  colorHex: string;
  areaTotalHectares: number;
  boundaryCoordinatesGeoJson: string;
}

export interface SoilAnalysisResult {
  latitude: number;
  longitude: number;
  areaHectares: number;
  dominantSoilUnit: SoilUnit;
  agriculturalScore: number; // 0 - 100
  livestockScore: number;    // 0 - 100
  forestryScore: number;     // 0 - 100
  carryingCapacity: string;  // Ej: "0.8 a 1.1 EV/ha/año"
  executiveSummary: string;
  limitingFactors: string;
  recommendedActions: string;
  recommendedCropList: string[];
  recommendedPastureList: string[];
  evaluatedAt: string;
}

export interface ParcelSummary {
  id: string;
  name: string;
  cadastralId?: string;
  latitude: number;
  longitude: number;
  areaHectares: number;
  dominantSoilSymbol: string;
  dominantSoilName: string;
  agriculturalScore: number;
  livestockScore: number;
  createdAt: string;
}

export interface ParcelDetail {
  id: string;
  name: string;
  cadastralId?: string;
  latitude: number;
  longitude: number;
  areaHectares: number;
  boundaryGeoJson?: string;
  createdAt: string;
  latestAssessment?: SoilAnalysisResult;
}
```

---

## 3. Catálogo de Endpoints y Contratos

### 3.1. Autenticación (`/api/auth`)

#### `POST /api/auth/register`
Registra un nuevo productor/usuario.
* **Headers**: `Content-Type: application/json`
* **Body**:
```json
{
  "fullName": "Juan Manuel Correntino",
  "email": "productor@ejemplo.com",
  "password": "Password123!",
  "producerType": "Agropecuario",
  "phoneNumber": "+54 379 4123456"
}
```
* **Respuesta (200 OK)**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ...",
  "expiration": "2026-11-25T18:00:00Z",
  "user": {
    "id": "731906a5-...",
    "email": "productor@ejemplo.com",
    "fullName": "Juan Manuel Correntino",
    "producerType": "Agropecuario",
    "createdAt": "2026-11-24T18:00:00Z"
  }
}
```

#### `POST /api/auth/login`
Inicia sesión con credenciales.
* **Body**:
```json
{
  "email": "productor@ejemplo.com",
  "password": "Password123!"
}
```
* **Respuesta (200 OK)**: Devuelve el mismo formato `AuthResponse` con el token JWT.

#### `GET /api/auth/me`
Obtiene los datos del usuario autenticado.
* **Headers**: `Authorization: Bearer <TOKEN>`
* **Respuesta (200 OK)**: Objeto `UserProfile`.

---

### 3.2. Catálogo y Análisis de Suelos INTA (`/api/soils`)

#### `GET /api/soils/units`
Devuelve el catálogo de todas las unidades de suelo disponibles en la región de Corrientes.
* **Respuesta (200 OK)**: Array `SoilUnit[]`.

#### `POST /api/soils/analyze-point`
**Endpoint estrella para el mapa**: Se dispara cuando el usuario hace clic sobre cualquier punto del mapa en Corrientes.
* **Body**:
```json
{
  "latitude": -27.4580,
  "longitude": -58.6500,
  "estimatedAreaHectares": 20.0
}
```
* **Respuesta (200 OK)**:
```json
{
  "latitude": -27.458,
  "longitude": -58.65,
  "areaHectares": 20.0,
  "dominantSoilUnit": {
    "symbol": "EG",
    "name": "Complejo Ensenada Grande / Santa Ana",
    "taxonomy": "Paleudalf / Hapludalf",
    "usdaClass": "IIIe",
    "surfaceTexture": "Franco-arenosa",
    "drainageClass": "Bueno a algo excesivo",
    "phRange": "5.0 - 5.8",
    "organicMatter": "1.2% - 1.8%",
    "floodRisk": "Nulo",
    "colorHex": "#d5b76c",
    "recommendedCrops": "Cítricos, Mandioca, Batata, Pimiento, Tomate bajo cubierta",
    "recommendedPastures": "Brachiaria brizantha, Panicum maximum",
    "mainLimitations": "Acidez superficial, baja capacidad de retención de nutrientes",
    "agronomicManagementTips": "Encalado con dolomita para elevar pH..."
  },
  "agriculturalScore": 80,
  "livestockScore": 75,
  "forestryScore": 92,
  "carryingCapacity": "0.8 a 1.1 EV/ha/año",
  "executiveSummary": "La parcela se emplaza predominantemente sobre la unidad Complejo Ensenada Grande...",
  "recommendedCropList": ["Cítricos", "Mandioca", "Batata", "Pimiento", "Tomate bajo cubierta"],
  "recommendedPastureList": ["Brachiaria brizantha", "Panicum maximum"],
  "evaluatedAt": "2026-11-24T18:00:00Z"
}
```

#### `POST /api/soils/analyze-polygon`
Se dispara cuando el usuario dibuja un polígono delimitando su parcela.
* **Body**:
```json
{
  "parcelName": "Lote Santa Ana Norte",
  "coordinates": [
    { "latitude": -27.450, "longitude": -58.650 },
    { "latitude": -27.450, "longitude": -58.640 },
    { "latitude": -27.460, "longitude": -58.640 },
    { "latitude": -27.460, "longitude": -58.650 }
  ]
}
```
* **Respuesta (200 OK)**: Mismo formato `SoilAnalysisResult`, calculando automáticamente la superficie en hectáreas y el centroide.

#### `GET /api/soils/geojson`
Devuelve la capa GeoJSON con los polígonos vectoriales coloreados de todas las unidades de suelo para superponer en Leaflet/MapLibre.
* **Respuesta (200 OK)**: `FeatureCollection` estándar de GeoJSON.

---

### 3.3. Gestión de Parcelas y Reportes PDF (`/api/parcels`)
*(Requiere header `Authorization: Bearer <TOKEN>`)*

#### `POST /api/parcels`
Guarda una parcela y su análisis agrológico en la cuenta del usuario.
* **Body**:
```json
{
  "name": "Chacra Santa Ana - Lote Citrus",
  "cadastralId": "CTES-STA-8821",
  "latitude": -27.4580,
  "longitude": -58.6500,
  "areaHectares": 25.0
}
```
* **Respuesta (201 Created)**: Objeto `ParcelDetail`.

#### `GET /api/parcels`
Devuelve la lista de parcelas del usuario para la vista de "Mis Parcelas" / Dashboard.
* **Respuesta (200 OK)**: Array `ParcelSummary[]`.

#### `GET /api/parcels/{id}/report`
**Genera y descarga el informe técnico agrológico oficial en PDF generado por QuestPDF**.
* **Headers**: `Authorization: Bearer <TOKEN>`
* **Respuesta**: Stream binario `application/pdf`.

---

## 4. Implementación del Mapa Interactivo (Ejemplo con Leaflet)

En Next.js (App Router), el componente de mapa debe ser un **Client Component (`"use client"`)** y cargarse dinámicamente con `ssr: false` para evitar errores de servidor con `window`:

```tsx
"use client";
import dynamic from "next/dynamic";

const MapContainer = dynamic(
  () => import("react-leaflet").then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((mod) => mod.TileLayer),
  { ssr: false }
);
const GeoJSON = dynamic(
  () => import("react-leaflet").then((mod) => mod.GeoJSON),
  { ssr: false }
);

export default function InteractiveSoilMap({ onSelectPoint }: { onSelectPoint: (lat: number, lon: number) => void }) {
  // Centro geográfico de Corrientes Capital
  const center: [number, number] = [-27.4698, -58.8306];

  return (
    <MapContainer center={center} zoom={12} className="h-full w-full rounded-card overflow-hidden">
      {/* Capa Satelital o Calles */}
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />

      {/* Capa de Suelos de Corrientes (GeoJSON de la API) */}
      {/* Se puede consumir desde GET /api/soils/geojson y pintar con geoJsonData */}
    </MapContainer>
  );
}
```

---

## 5. Descarga del Informe PDF en React

Función utilitaria lista para usar para descargar el informe en el navegador:

```typescript
export async function downloadParcelPdf(parcelId: string, parcelName: string, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/parcels/${parcelId}/report`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("No se pudo generar el informe técnico.");
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Informe_TerraCorrientes_${parcelName.replace(/\s+/g, "_")}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
```

---

## 6. Tokens de Diseño y Componentes ya creados

Aprovecha los tokens ya configurados en `src/app/globals.css`:
* **Fondo de mapa y paneles**: `bg-surface` (`#111613`), `bg-surface-sunken` (`#0e1311`), `border-line` (`#2c352d`).
* **Botones primarios y destacados**: `bg-lime` (`#c8f06a`), `text-ink` (`#142016`).
* **Acentos de tierra y agua**: `var(--tc-straw)`, `var(--tc-earth)`, `var(--tc-water)`.
* **Iconos SVG**: Disponibles en `src/styles/icons/` (`<Soil />`, `<Crop />`, `<Grass />`, `<Terrain />`, `<MapPin />`, `<Download />`, etc.).
