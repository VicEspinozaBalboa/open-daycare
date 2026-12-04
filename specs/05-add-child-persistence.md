# SPEC 05 — Persistir el alta de niño en `/kids`

> **Estado:** Aprobado
> **Depende de:** SPEC 02, SPEC 04
> **Fecha:** 2026-12-03
> **Objetivo:** Guardar el niño del modal "Agregar niño" en un almacén JSON del servidor para que aparezca en `/kids` y tenga perfil en `/kids/[slug]`, sobreviviendo a recargas.

## Scope

**In:**

- Almacén de datos `app/_data/children.json` con los 8 niños actuales migrados desde `app/_data/children.ts`.
- `app/_data/children.ts` pasa a exponer tipos y acceso asíncrono: `getChildren()`, `getChildById(id)` y `createChild(input)`; lectura/escritura real del JSON.
- Server Action `addChildAction` en `app/_data/children-actions.ts` (`"use server"`) que valida en servidor, crea el niño, escribe el JSON y revalida `/kids`.
- `AddChildModal` llama al Server Action al enviar un formulario válido, muestra estado "Guardando…", deshabilita el botón, cierra y limpia al guardar, y mantiene el modal abierto con mensajes si el servidor rechaza.
- Validación compartida cliente/servidor en `app/_data/childForm.ts` (mismas reglas y mensajes de SPEC 04).
- `/kids` lee los niños en cada request (dato dinámico) y muestra el nuevo al instante; el contador y el buscador lo incluyen.
- `/kids/[id]` deja de depender solo de los 8 ids estáticos: `generateStaticParams` se mantiene con los ids actuales, pero cualquier slug nuevo se resuelve en runtime y muestra perfil; slug desconocido sigue dando 404.
- Datos derivados automáticamente al crear: `id` (slug único), `age` desde la fecha, `initial`, `avatarBg`/`avatarText` desde una paleta fija, `birthDate` en formato "12 mar 2022", `joinedAt` con el mes actual y `parents: []`.
- `allergyLabel` = primer término de ALERGIAS en mayúsculas; `allergies` = texto completo; `medicalNotes` se guarda en el objeto para uso futuro (no se muestra aún).
- Sin cambios visuales en el modal ni en las tarjetas existentes.

**Out of scope (para futuras specs):**

- Backend/base de datos real, autenticación, multiusuario o concurrencia.
- Editar o eliminar niños; vincular padres desde el alta.
- Mostrar `medicalNotes` en el perfil (solo se persiste).
- Chips o sugerencias de alergias.
- Subida de fotos o avatar personalizado.
- Persistencia en localStorage o en la nube.
- Despliegue serverless/read-only (se documenta la limitación).
- Responsive / móvil.

## Data model

**Nuevo:** `app/_data/children.json` con el arreglo de los 8 `Child` actuales, movido tal cual desde `children.ts`.

`app/_data/children.ts` mantiene las interfaces y agrega acceso al almacén:

```ts
export interface Child {
  id: string;
  name: string;
  age: string;          // "3 años"
  room: string;         // "Soles"
  initial: string;      // "M"
  avatarBg: string;
  avatarText: string;
  allergyLabel?: string; // "MANÍ"
  allergies?: string;    // texto completo
  medicalNotes?: string; // nuevo, opcional, solo se persiste
  birthDate: string;     // "12 mar 2022"
  joinedAt: string;      // "dic 2026"
  parents: ChildParent[];
}

const CHILDREN_FILE = path.join(process.cwd(), "app/_data/children.json");

export async function getChildren(): Promise<Child[]>;
export async function getChildById(id: string): Promise<Child | undefined>;
export async function createChild(input: AddChildInput): Promise<Child>;
```

`app/_data/childForm.ts` (módulo puro, cliente y servidor):

```ts
export interface AddChildInput {
  name: string;
  birthDate: string; // "dd/mm/aaaa"
  room: string;
  allergies: string;
  medicalNotes: string;
}

export type AddChildErrors = Partial<Record<keyof AddChildInput, string>>;

export function parseBirthDate(value: string): Date | null;
export function validateChildInput(input: AddChildInput): AddChildErrors;
```

- `createChild` lee el JSON fresco, normaliza con `trim`, calcula los derivados, antepone el niño (`unshift`) y escribe el archivo.
- `id`: slug del nombre (sin acentos, minúsculas, guiones). Si colisiona, sufijo `-2`, `-3`, etc.
- Paleta de avatar: los pares `{ avatarBg, avatarText }` ya usados por los 8 niños; se elige de forma determinista por nombre.
- `birthDate` de entrada `dd/mm/aaaa` → `d mmm yyyy` (ene, feb, mar, abr, may, jun, jul, ago, sep, oct, nov, dic).
- `age`: años completos al día de creación; mínimo "0 años".
- `joinedAt`: mes abreviado actual + año.
- `allergies` vacío → sin `allergyLabel` ni `allergies`; con texto → primer tag como badge y texto completo en `allergies`.
- `parents: []` (la tarjeta muestra `VINCULAR` si no hay alergia).

## Implementation plan

1. `app/_data/children.json`: extraer los 8 registros actuales de `children.ts` sin alterar valores. Manual: el JSON parsea y `npx tsc --noEmit` sigue pasando.
2. `app/_data/children.ts`: quitar el arreglo `children`, mantener tipos, agregar `readChildrenFile`, `getChildren`, `getChildById` y `createChild`. Manual: `npx tsc --noEmit`.
3. `app/_data/childForm.ts`: mover `AddChildInput`, `AddChildErrors`, `parseBirthDate` y `validateChildInput` desde el modal; agregar helpers puros de slug, edad, fecha e ingreso. Manual: `npx tsc --noEmit`.
4. `app/_data/children-actions.ts`: `"use server"` con `addChildAction(input)` que valida, llama a `createChild`, ejecuta `revalidatePath("/kids")` y devuelve `{ ok, child }` o `{ ok:false, errors, message }`. Manual: invocar desde la UI y ver el JSON actualizado.
5. `app/kids/_components/AddChildModal.tsx`: usar la validación compartida, llamar al action en submit válido, `isSaving` con botón deshabilitado y texto "Guardando…", errores de servidor con foco al primer campo inválido, y `resetAndClose()` al éxito. Manual: crear un niño y ver el modal cerrarse.
6. `app/kids/page.tsx`: convertir a lectura dinámica con `getChildren()` dentro de `<Suspense>` (la página queda como shell estático + contenido en streaming); calcular `rooms` con fallback `["Soles"]`. Manual: `/kids` sigue igual y lista los 8.
7. `app/kids/[id]/page.tsx`: `generateStaticParams` asíncrono desde `getChildren()`; el cuerpo usa `getChildById(id)` dentro de `<Suspense>`; conservar `notFound()` y `instant = false`. Manual: perfil de los 8 intacto y perfil de un niño nuevo funciona.
8. Verificación funcional: agregar niño, verlo primero en el listado, recargar y seguir viéndolo, abrir `/kids/<slug>` y comprobar nombre, edad, sala, fecha, ingreso y badge.
9. Capturas Playwright en `.playwright-mcp/`: modal con datos, listado con el niño nuevo, listado tras recarga y perfil del niño nuevo; comparar que las pantallas existentes no cambian.
10. Verificación final: `npx tsc --noEmit`, `npm run lint` (sin errores nuevos) y `npm run build`.

## Acceptance criteria

- [x] Guardar con nombre, fecha y sala válidos cierra el modal y limpia el formulario.
- [x] El niño nuevo aparece primero en `/kids` inmediatamente después de guardar.
- [x] El contador de `/kids` aumenta en 1 y el buscador encuentra al niño nuevo por nombre.
- [x] Al recargar `/kids`, el niño nuevo sigue apareciendo.
- [x] `app/_data/children.json` contiene el niño nuevo con los campos `Child` completos.
- [x] Los 8 niños originales conservan sus datos y su orden relativo.
- [x] La tarjeta del niño nuevo muestra la inicial, la edad calculada y el badge del primer tag de alergia cuando existe.
- [x] Un niño sin alergias muestra el badge `VINCULAR` (no tiene padres).
- [x] Al hacer clic en la tarjeta nueva se navega a `/kids/<slug>` y el perfil renderiza sin 404.
- [x] El perfil muestra nombre, edad, sala, fecha de nacimiento formateada e ingreso del mes actual.
- [x] Un slug inexistente sigue devolviendo 404.
- [x] Guardar con nombre vacío, fecha inválida o futura muestra los mismos mensajes de SPEC 04 y no escribe el JSON.
- [x] El servidor rechaza entradas inválidas aunque el cliente las omita.
- [x] Mientras guarda, el botón "Guardar" está deshabilitado y muestra "Guardando…".
- [x] Cancelar, Esc y clic en el overlay siguen cerrando sin guardar.
- [x] El modal conserva `role="dialog"`, `aria-modal`, foco inicial, retorno de foco y bloqueo de scroll.
- [x] `/kids` mantiene buscador, contador, separador y tarjetas visualmente iguales.
- [x] No hay errores en la consola del navegador.
- [x] `npx tsc --noEmit`, `npm run lint` y `npm run build` no reportan errores nuevos.
- [x] Capturas de alta, listado, recarga y perfil nuevo en `.playwright-mcp/`.

## Decisions

- **Sí:** `app/_data/children.json` como almacén y Server Action que escribe el archivo. Decisión explícita del usuario; permite persistencia real sin backend externo.
- **Sí:** `/kids/[slug]` dinámico para niños nuevos, manteniendo `generateStaticParams` con los ids actuales. El usuario eligió que la tarjeta enlace al perfil.
- **Sí:** lectura dinámica con `getChildren()` + `Suspense` en lugar de `"use cache"`. Garantiza que una recarga lea el JSON actualizado y no un shell cacheado de build.
- **Sí:** validación compartida en `childForm.ts`. Evita que cliente y servidor acepten reglas distintas.
- **Sí:** `createChild` antepone el niño. El usuario lo ve sin buscar ni desplazarse.
- **Sí:** slug único con sufijo numérico. Evita colisiones con los ids existentes.
- **Sí:** primer término de ALERGIAS como `allergyLabel` y texto completo en `allergies`. Calza con el badge actual de `ChildCard`.
- **Sí:** `medicalNotes` se guarda en el JSON pero no se renderiza todavía. Fue pedido como dato para el futuro.
- **No:** backend, base de datos o autenticación. El almacén JSON cubre el alcance.
- **No:** editar, eliminar o vincular padres desde el alta. Va en specs posteriores.
- **No:** localStorage. La persistencia elegida es el archivo del servidor.
- **No:** mostrar notas médicas en el perfil. Fuera del objetivo actual.

## Risks

| Riesgo | Mitigación |
| --- | --- |
| El filesystem de producción/serverless es de solo lectura | Se documenta que la escritura funciona en local/Node con FS escribible; migrar a base de datos queda para otra spec. |
| Cada alta modifica `app/_data/children.json` y ensucia el working tree | Es el comportamiento esperado del almacén elegido; se avisa en la spec y se puede restaurar con git. |
| Escrituras concurrentes corrompen el JSON | Prototipo de un solo usuario; se puede escribir a temporal y renombrar para reducir el riesgo. |
| `cacheComponents` bloquea el render por la lectura asíncrona | `getChildren()` se consume dentro de `<Suspense>` y se valida con `npm run build`. |
| Los ids nuevos no están en `generateStaticParams` | Se conservan los estáticos y se permite render en runtime; se verifica con build y navegación al perfil nuevo. |
| Colisión de slug al repetir un nombre | `createChild` agrega sufijo `-2`, `-3`, etc. |
| `npm run lint` ya falla por `references/pantallas/support.js` | Criterio: sin errores nuevos; no se toca ese archivo generado. |

## What is **not** in this spec

- Backend, base de datos, autenticación o multiusuario.
- Editar o eliminar niños; vincular padres.
- Mostrar `medicalNotes` en el perfil.
- Chips o sugerencias de alergias.
- Persistencia en localStorage o nube.
- Despliegue serverless/read-only.
- Responsive / móvil.

Cada uno de esos puntos, si llega, va en su propia spec.
