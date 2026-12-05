---
name: territorial-analysis
description: Funcionalidades geográficas y de evaluación de TerraCorrientes, que abarcan parcelas/terrenos, polígonos GeoJSON, NetTopologySuite, unidades de suelo, aptitud agrícola, ganadera y forestal, carga animal, mapas, reportes PDF y reglas de procedencia de datos. Usala siempre que el pedido involucre coordenadas, mapas, superficies, suelos, puntajes o evaluaciones de un terreno, datasets territoriales de Corrientes o textos que presenten resultados de análisis, por ejemplo "calculá el área", "mostrá el suelo dominante", "agregá un dato de inundación", "mejorá el reporte", "assessment", "map layer".
---

# Territorial analysis — TerraCorrientes

TerraCorrientes da **evaluaciones preliminares** a partir de datos geográficos disponibles y de lo que informa el usuario. La credibilidad del producto depende de no exagerar: un número inventado o un "diagnóstico" mal presentado puede llevar a alguien a una mala decisión productiva o económica. Estas reglas pesan tanto como el código.

## Reglas de producto (no negociables)

1. **Distinguí el origen de cada dato**:
   - *Oficial*: datasets de suelos y fuentes institucionales. Estilo visual `ign`.
   - *Del usuario*: lo que cargó en el formulario (uso actual, agua, inundaciones, infraestructura). Estilo `user`.
   - *Estimado*: lo que calcula el sistema (puntajes, carga animal, área derivada, suelo dominante por intersección). Estilo `est`.
2. **Nunca inventes datos territoriales ni agronómicos.** Nada de valores de ejemplo, promedios "razonables" ni rellenos. Si no hay dato, no hay dato.
3. **Mostrá lo faltante de forma explícita**: "No informado" con el token `na`. No ocultes el campo ni pongas 0. Los enums `Unknown` del backend significan "no informado".
4. **Lenguaje de evaluación preliminar.** Usá "evaluación preliminar", "aptitud estimada" o "orientativo". Evitá "diagnóstico", "garantiza", "certificado" o "recomendación profesional". Cuando corresponda, sugerí consultar a un profesional (ingeniero agrónomo).
5. **Conservá la procedencia del dataset**: fuente, escala y fecha si se conocen. Si importás o actualizás datos de suelos, registrá de dónde vienen y no mezcles fuentes sin indicarlo.

## Implementación actual

**Backend (BL, único lugar con lógica geoespacial)**
- `Services/SoilAnalysis/SoilAnalysisService.cs`:
  - `GeometryFactory` con **SRID 4326** (WGS84, lon/lat).
  - `AnalyzePointAsync`: punto dentro de un polígono de suelo. Si no hay área, se usa 1 ha estimada; marcalo como estimado.
  - `AnalyzePolygonAsync`: intersección con las unidades de suelo, unidad dominante, centroide y `CalculatePolygonAreaInHectares`.
  - `ParseGeoJsonPolygon`, `GetSoilsGeoJsonAsync` y `CalculateAssessment`.
- `Services/Parcels/ParcelService.cs` valida `BoundaryGeoJson` y genera la evaluación al crear o editar.
- `Services/Reports/PdfReportService.cs`: reporte PDF con QuestPDF (`GET api/Parcels/{id}/report`).
- Modelos (`DAL/Models/`):
  - `Parcel`: datos del usuario más su geometría.
  - `ParcelAssessment`: `AgriculturalScore`, `LivestockScore`, `ForestryScore` (0–100), `CarryingCapacity` (texto, p. ej. "0.8 a 1.2 EV/ha/año"), `ExecutiveSummary`, `LimitingFactors` y `RecommendedActions`.
  - `SoilUnit`: símbolo, taxonomía, clase USDA, aptitudes, drenaje, pH, riesgo de inundación, `BoundaryCoordinatesGeoJson` y bbox.
- Enums en `DAL/Enums/ParcelEnums.cs`. Los datos de suelos se cargan con `Seeding/SoilDataSeeder.cs`.
- **Las geometrías se guardan como GeoJSON string, sin PostGIS.** NetTopologySuite solo está referenciado en el BL. Pasar a columnas `geometry` es un cambio de arquitectura: proponelo, no lo hagas por tu cuenta.

**Frontend**
- Formulario de alta: `commons/forms/CreateMyLands/` (`LocationStep`, `CharacteristicsStep` y `ReviewStep`).
- Vistas: `app/parcels/[id]`, `app/dashboard/analisis` y `app/dashboard/explorar`.
- Los tokens de procedencia y de faltante están en `globals.css` (ver `design-system`).

## Cuidados geoespaciales

- GeoJSON usa el orden **[longitud, latitud]**. Confundirlo coloca la parcela en otro lugar del mundo, así que revisalo siempre.
- Validá antes de analizar:
  - El JSON está bien formado.
  - Es un `Polygon`, con el anillo cerrado y al menos 4 posiciones.
  - Es válido (`IsValid`, sin autointersecciones).
  - El área es mayor a 0.
  - Las coordenadas están dentro de Corrientes (lat ≈ −27 a −31, lon ≈ −55.5 a −59.8).
- Los errores de geometría son errores de validación (400/422, ver `backend-development`), con un mensaje en español que diga cómo corregirlos.
- El área en hectáreas no se calcula con grados al cuadrado: respetá el método que ya usa `CalculatePolygonAreaInHectares` o, si lo cambiás, documentá la proyección.
- Si un polígono no intersecta ninguna unidad de suelo, eso es "fuera de cobertura" (existe el ícono `OutOfCoverage`): mostralo así, no devuelvas una evaluación vacía como si fuera válida.

## Puntajes y textos de la evaluación

- Si cambiás `CalculateAssessment`, documentá en el código de qué atributo del suelo sale cada factor y actualizá `SoilAnalysisServiceTests.cs` y `ParcelServiceTests.cs`.
- Los textos generados (resumen, limitantes, acciones) deben basarse en atributos reales del `SoilUnit` y de la parcela. Si un atributo falta, el texto lo dice.
- PDF: incluí la leyenda de "evaluación preliminar", la fecha (`EvaluatedAt`, en hora de Argentina) y la fuente de los datos de suelo.

## Validar

- `dotnet test api/TerraCorrientes.slnx`, con casos para: polígono válido, polígono inválido, fuera de Corrientes, fuera de cobertura y datos de usuario faltantes.
- Si tocaste la UI, revisá que cada dato muestre su procedencia y que lo faltante diga "No informado".

## Checklist

- [ ] No hay datos inventados ni valores de relleno.
- [ ] Cada dato muestra su procedencia (oficial, usuario o estimado).
- [ ] Lo faltante se muestra como "No informado".
- [ ] El lenguaje es de evaluación preliminar, no de diagnóstico.
- [ ] Revisé el orden lon/lat, el SRID 4326 y la validación de geometría y de bounds.
- [ ] Hay tests de backend para los cambios de cálculo.
- [ ] Documenté la procedencia del dataset si lo toqué.
