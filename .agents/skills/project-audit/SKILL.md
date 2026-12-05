---
name: project-audit
description: Auditoría de solo lectura del estado de TerraCorrientes, que revisa si el proyecto está listo para entregar o desplegar y si cumple la rúbrica, la Definition of done de AGENTS.md, la arquitectura, la seguridad, la accesibilidad, los estados de UI, builds, tests, CI, documentación y reglas de producto. Usala cuando pidan "auditá el proyecto", "¿estamos listos para entregar/deployar?", "revisá contra la rúbrica", "qué nos falta", "checklist de calidad", "readiness review" o una revisión general del repo (no la de un diff puntual).
---

# Project audit — TerraCorrientes

El objetivo es un **informe honesto y verificable** del estado del proyecto. La auditoría es de solo lectura: no modifiques código, no hagas commits y no "arregles de paso". Si encontrás algo urgente, ponelo primero en el informe.

## 1. Elegir el criterio

1. Si la usuaria indicó una rúbrica (archivo, link o texto pegado), auditá contra **esa** rúbrica, punto por punto y con sus mismos nombres.
2. Si no, buscala en el repo (`docs/`, `README.md`, archivos con "rubrica" o "rubric" en el nombre).
3. Si no hay ninguna, usá `references/checklist.md` (deriva de AGENTS.md) y aclará en el informe que no se usó una rúbrica oficial.

## 2. Recolectar evidencia

Corré lo que se pueda y guardá el resultado exacto: pasó, falló o no se pudo correr, y por qué.
```bash
# Front
cd front && npm run lint && npx tsc --noEmit && npm run format:check && npm run build
# Back
dotnet build api/TerraCorrientes.slnx && dotnet test api/TerraCorrientes.slnx && dotnet csharpier check api
```
- Si un comando necesita red, base de datos o secretos que no tenés, no lo marques como aprobado: marcá "No verificado".
- No leas ni copies al informe el contenido de `.env`, `appsettings.*.json` con secretos, ni tokens. Alcanza con decir si hay secretos versionados (`git ls-files | grep -iE "\.env|secret|appsettings"` y revisar los valores sin transcribirlos).

Después recorré cada punto del checklist con búsquedas concretas (grep o leer el archivo) y anotá `archivo:línea` como evidencia.

## 3. Puntos conocidos para confirmar

Estos hallazgos se detectaron antes. Verificá si siguen vigentes, no los des por ciertos:
- `front/src/services/auth.service.ts` y `parcel.service.ts` usan `"use server"` en lugar de `import "server-only"`, lo que expone sus funciones como Server Actions.
- `app/parcels/(list)/page.tsx` y `app/dashboard/(home)/page.tsx` llaman a `refreshSessionOnce` durante el render de Server Components, lo que viola la regla de AGENTS.md (riesgo de deslogueo por detección de reuso).
- No hay tests de frontend; los tests de backend son solo unitarios (sin tests de controllers ni de integración).
- El único workflow de CI es `.github/workflows/branch-policy.yml`: nada compila, lintea ni testea en los PR.
- La estructura que describe el README está desactualizada.
- La procedencia del dataset de suelos no queda registrada en `SoilUnit` ni en el seeder.
- Hay colores hex sueltos fuera de los tokens (p. ej. `commons/states/EmptyState.tsx`).

## 4. Formato del informe

Escribí en español, siguiendo esta estructura:

```markdown
# Auditoría TerraCorrientes — <fecha>
Criterio usado: <rúbrica X | checklist interno (sin rúbrica oficial)>
Rama / commit: <git rev-parse --short HEAD>

## Resumen
<3–5 líneas: estado general, bloqueantes, la recomendación principal>

## Verificaciones ejecutadas
| Comando | Resultado | Nota |

## Resultados por criterio
| # | Criterio | Estado | Evidencia | Prioridad |
|---|----------|--------|-----------|-----------|
Estado: ✅ Cumple · ⚠️ Parcial · ❌ No cumple · ❔ No verificado
Prioridad: Alta (bloquea entrega/seguridad) · Media · Baja

## Hallazgos priorizados
1. **<título>** (Alta). Qué pasa, por qué importa, archivo:línea, cómo se arreglaría (sin aplicarlo).

## No verificado / limitaciones
```

Reglas del informe:
- Cada ✅ necesita evidencia. Un "parece que está" se marca ❔.
- No infles el resultado: un ⚠️ honesto vale más que un ✅ dudoso.
- Ordená los hallazgos por impacto: seguridad y pérdida de sesión o datos primero, después lo que bloquea la entrega y al final la calidad.
- Si la usuaria lo pide, convertí los hallazgos en tareas. Si no, solo sugerí cuáles atacar primero.
