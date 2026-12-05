---
name: design-system
description: Sistema visual de TerraCorrientes, con tokens --tc-* de Tailwind v4, breakpoints propios, componentes reutilizables de commons/, íconos, skeletons, estados vacíos y accesibilidad. Usala siempre que haya un cambio visual o de UI: maquetar una pantalla o un componente, elegir colores, espaciados o tipografía, hacer algo responsive, agregar íconos, botones, tarjetas, formularios, toasts o skeletons, o pedidos como "que se vea mejor", "ajustá el diseño", "hacelo mobile", "style this", "new card".
---

# Design system — TerraCorrientes

La app tiene una identidad oscura y terrosa, con un único acento lima para la acción principal. Mantener esa coherencia importa más que lucirse con un componente aislado. Reutilizá antes de crear.

## Tokens (`front/src/app/globals.css`)

Tailwind v4 sin `tailwind.config`: los tokens son variables `--tc-*` expuestas como colores de Tailwind mediante `@theme inline` (`--tc-surface` → `bg-surface`, `--tc-line` → `border-line`, etc.).

| Uso | Tokens |
|---|---|
| Fondos | `night` (sidebar, hero), `canvas`/`base` (landing), `app` (área de trabajo), `surface` (tarjetas, modales), `surface-sunken`, `raised` (menús) |
| Bordes | `line` (tarjetas), `line-strong` (inputs) |
| Acento | `lime` **solo para la acción principal**, con `ink` como texto sobre lima; `sage` para logo, éxito y foco; `sprout` para enlaces |
| Tierra | `straw`, `gold`, `clay`, `earth`, `meadow`, `water`, `forest`, `deep` |
| Texto | `text-strong`, `text`, `text-muted`, `soft`; `error` |
| Faltante | `na` ("No informado") |
| **Procedencia** | `ign-*` (dato oficial), `user-*` (lo cargó el usuario), `est-*` (estimado): `-bg`, `-fg`, `-line` |
| Skeletons | `sk-*` |

Reglas:
- No uses hex sueltos en componentes nuevos. Si falta un color, agregá un token `--tc-*` en `:root` y su alias en `@theme inline`, con un comentario de uso. (Existen hex sueltos heredados, como algunos gradientes de `EmptyState`; no los tomes como ejemplo.)
- Un solo botón lima por vista o sección. Si todo es primario, nada lo es.
- La procedencia de un dato territorial siempre se distingue visualmente con `ign`, `user` o `est`, y lo faltante con `na` y el texto "No informado". Es una regla de producto, no estética (ver `territorial-analysis`).

## Breakpoints

`mobile` 480, `tablet` 768, `nav`/`navigation` 900 (cambio de navegación), `laptop` 1024, `desktop` 1280. Usalos como prefijos (`tablet:grid-cols-2`) en vez de `md:`/`lg:`. Para padding fluido, el proyecto usa `clamp()` (por ejemplo `px-[clamp(20px,4vw,52px)]`).

## Componentes reutilizables (`front/src/commons/`)

- `buttons/Button.tsx`: variantes `primary | secondary | glass | soft | danger | warn | link`, tamaños `sm | md | lg`. Ya incluye foco visible, estado disabled y loader. También están `ButtonIcon`, `ButtonChips` y `SidebarNavButton`.
- `cards/`: `CardBanner`, `CardMini`, `ParcelCard`, `StepCard`.
- `inputs/`: `Input`, `inputText`, `InputNumber`, `CheckboxGroup`. `dropdowns/Dropdowns.tsx`.
- `states/EmptyState.tsx`: tonos `green | amber | muted | warm`, con eyebrow, ícono, título, descripción y acciones.
- `skeletons/`: `Skeleton`, `SkeletonContainers` y skeletons por vista (`ParcelCardsSkeleton`, `StatCardSkeleton`…). Cada vista nueva con carga necesita su skeleton, con la misma forma que el contenido final para que no haya saltos.
- `toast/Toast.tsx`, `breadcrumbs/`, `avatar/`, `navbar/` (`Navbar`, `NavbarDash`, `Sidebar`), `footer/`, `scroll/Reveal.tsx`.
- Formularios multipaso: `forms/CreateMyLands/`.

Si un componente nuevo puede servir en más de una pantalla, va en `commons/`. Si es una sección propia de una pantalla, va en `components/<área>/`.

## Íconos e ilustraciones

- Íconos SVG en `front/src/styles/icons/`, importados desde el índice: `import { MapFolded } from "@/styles/icons"`. Props: `color` (preferí `"var(--tc-gold)"`), `width`, `height` y `strokeWidth` (1.6 por defecto).
- Para un ícono nuevo, copiá la estructura de uno existente, implementá `ColorProps` y exportalo en `index.ts`.
- Las ilustraciones van en `front/src/ilustrations/`.

## Accesibilidad (parte de la Definition of done)

- Todo input tiene `<label>` asociado o `aria-label`. Los errores se vinculan con `aria-describedby`.
- Foco visible: seguí el patrón `focus-visible:outline-sage` de `Button`.
- Los íconos decorativos llevan `aria-hidden`; los botones que solo tienen ícono, un `aria-label` en español.
- Contraste: texto normal sobre `surface` o `app` con `text` o `text-strong`; `text-muted` y `soft` solo para texto secundario.
- Todo se puede usar con teclado: nada de `div` con `onClick`, usá `button` o `Link`.
- Respetá `prefers-reduced-motion` en las animaciones nuevas.

## Textos

Español, con voseo ("Creá tu primer terreno", "Probá con otro nombre"). Títulos cortos y descripciones que digan qué hacer a continuación.

## Checklist

- [ ] Reutilicé `commons/` o justifiqué el componente nuevo.
- [ ] No hay hex sueltos: solo tokens, y si agregué uno, está en `globals.css`.
- [ ] Hay un único CTA lima por sección.
- [ ] Usé los breakpoints del proyecto y lo revisé en mobile, tablet y desktop.
- [ ] Están los estados de carga (skeleton), vacío y error.
- [ ] Labels, foco, contraste y teclado están cubiertos.
- [ ] La procedencia de los datos se distingue visualmente cuando corresponde.
