# SPEC 04 — Modal "Agregar niño" en `/kids`

> **Estado:** Implementado
> **Depende de:** SPEC 02
> **Fecha:** 2026-12-03
> **Objetivo:** Implementar `agregar-nino.dc.html` como un modal de `/kids`, abierto por el botón "Agregar niño", con formulario validado y cierre sin persistencia.

## Scope

**In:**

- Modal cliente en `/kids`, abierto al pulsar "Agregar niño" y sin cambiar la URL.
- Fondo oscurecido y tarjeta centrada de máximo 520px con los estilos del mockup (crema `#FBF4EC`, borde `#ECE0D0`, radio 24px).
- Cabecera con "Cancelar" (izquierda), título "Agregar niño" (centro) y "Guardar" (derecha, coral `#D9583C`).
- Campos: NOMBRE COMPLETO (obligatorio), FECHA DE NACIMIENTO (texto `dd/mm/aaaa`, obligatorio), SALA (select obligatorio), ALERGIAS (ETIQUETAS) (texto libre separado por comas, opcional) y NOTAS MÉDICAS (textarea, opcional).
- Select de SALA alimentado con las salas existentes en `children`; hoy solo "Soles", preseleccionada.
- Validación al Guardar: nombre no vacío, fecha requerida y real en formato `dd/mm/aaaa`, sala seleccionada.
- Errores inline bajo cada campo, borde de error, el modal permanece abierto y el foco va al primer campo inválido; el error se limpia al editar ese campo.
- Cancelar, Esc y clic en el overlay cierran el modal y limpian el formulario y errores.
- Guardar con datos válidos cierra y limpia; no agrega el niño a la lista ni persiste nada.
- Accesibilidad: `role="dialog"`, `aria-modal`, etiqueta accesible, foco inicial en el nombre, retorno del foco al botón, bloqueo del scroll de fondo y Esc.
- Envío del formulario con Enter, sin recargar la página.

**Out of scope (para futuras specs):**

- Agregar el niño a la lista, backend, base de datos o localStorage.
- Ruta `/kids/new` o reflejar el modal en el hash.
- Edición de niños existentes.
- Chips o sugerencias interactivas para alergias.
- Validación de duplicados o reglas de negocio adicionales.
- Responsive / móvil: fidelidad solo de escritorio, como los mockups.
- Cambios visuales en `/`, `/login`, `/activate-account` o `/kids/[id]`.

## Data model

Esta feature no introduce datos persistentes ni nuevos módulos de datos. Reutiliza las salas de `app/_data/children.ts`.

Estado local del formulario, dentro del componente cliente:

```ts
interface AddChildForm {
  name: string;         // ""
  birthDate: string;    // "dd/mm/aaaa"
  room: string;         // "Soles" por defecto
  allergies: string;    // "Maní, Lactosa"
  medicalNotes: string; // ""
}

type AddChildErrors = Partial<Record<keyof AddChildForm, string>>;
```

- Las opciones de sala se calculan en el server component: `Array.from(new Set(children.map((child) => child.room)))` y se pasan como `string[]`.
- `children.ts` no cambia.
- Los campos de alergias y notas médicas no se interpretan ni se separan en etiquetas: se guardan como texto del formulario.

## Implementation plan

1. `app/kids/_components/AddChildModal.tsx`: componente cliente con la tarjeta y los cinco campos del mockup, parametrizado por `open`, `rooms` y `onClose`; devuelve `null` cuando está cerrado. Manual: `npx tsc --noEmit`.
2. `app/kids/_components/AddChildButton.tsx`: componente cliente con el botón degradado actual y `useState` para abrir/cerrar; renderiza `AddChildModal`. Manual: clic abre, Cancelar cierra.
3. `app/kids/page.tsx`: reemplaza el `<a>` "Agregar niño" por `AddChildButton` y le pasa las salas calculadas desde `children`; `ChildrenDirectory` no cambia. Manual: `/kids` se ve igual y el modal se abre.
4. `AddChildModal.tsx`: estado controlado de los cinco campos, select de sala con la primera opción preseleccionada y envío del formulario. Manual: se pueden escribir valores y el texto del textarea.
5. `AddChildModal.tsx`: validación de nombre, fecha y sala, con mensajes inline y borde de error; Guardar no cierra si hay errores y enfoca el primer campo inválido. Manual: nombre vacío y `31/02/2024` muestran error y no cierran.
6. `AddChildModal.tsx`: cierre por Cancelar, Esc y clic en overlay, limpieza de campos/errores, `role="dialog"`, `aria-modal`, foco inicial/retorno, bloqueo de scroll y foco trampa básico. Manual: Esc y clic fuera cierran; clic dentro no.
7. Pulido visual contra `references/pantallas/agregar-nino.dc.html` y capturas Playwright en `.playwright-mcp/`.
8. Verificación final: `npx tsc --noEmit`, `npm run lint` (sin errores nuevos) y `npm run build`.

### Validación de fecha

- Formato exacto `dd/mm/aaaa` con regex `^(\d{2})\/(\d{2})\/(\d{4})$`.
- La fecha debe existir en el calendario (rechaza `31/02/2024`) y no puede ser futura.
- Mensajes: "Ingresá el nombre completo.", "Ingresá la fecha de nacimiento.", "Ingresá una fecha válida (dd/mm/aaaa).", "La fecha no puede ser futura.", "Seleccioná una sala."

## Acceptance criteria

- [x] En `/kids`, el botón "Agregar niño" abre el modal sin cambiar la URL.
- [x] El modal muestra overlay oscurecido y tarjeta de máximo 520px con título "Agregar niño", "Cancelar" y "Guardar".
- [x] Se ven los cinco campos con las etiquetas y placeholders del mockup.
- [x] El select SALA muestra las salas existentes y arranca en "Soles".
- [x] "Cancelar" cierra el modal y deja los campos vacíos al reabrirlo.
- [x] Esc cierra el modal; clic en el overlay lo cierra; clic dentro de la tarjeta no lo cierra.
- [x] Guardar con nombre vacío muestra "Ingresá el nombre completo." y no cierra.
- [x] Guardar con fecha vacía muestra "Ingresá la fecha de nacimiento." y no cierra.
- [x] Guardar con `31/02/2024` o `2024-01-01` muestra "Ingresá una fecha válida (dd/mm/aaaa)." y no cierra.
- [x] Guardar con una fecha futura muestra "La fecha no puede ser futura." y no cierra.
- [x] Editar un campo con error limpia su mensaje.
- [x] Guardar con nombre y fecha válidos cierra el modal y limpia el formulario.
- [x] Tras Guardar, `/kids` sigue mostrando los 8 niños originales.
- [x] El modal tiene `role="dialog"` y `aria-modal`, recibe el foco al abrir y lo devuelve al botón al cerrar.
- [x] El fondo no hace scroll mientras el modal está abierto.
- [x] `/kids` mantiene el buscador, el contador y las tarjetas sin cambios.
- [x] No hay errores en la consola del navegador.
- [x] `npx tsc --noEmit`, `npm run lint` y `npm run build` no reportan errores nuevos.
- [x] Capturas de `/kids` con el modal abierto y con errores en `.playwright-mcp/`, comparadas contra el mockup.

## Decisions

- **Sí:** estado local de React, sin hash ni ruta. El usuario lo eligió; evita una ruta nueva y mantiene `/kids`.
- **Sí:** Guardar solo cierra el modal. Decisión explícita del usuario: la pantalla es visual y no altera la lista.
- **Sí:** SALA como `<select>` con las salas de `children`, preseleccionando "Soles". Reutiliza datos reales sin inventar salas.
- **Sí:** NOMBRE, FECHA y SALA obligatorios; alergias y notas opcionales. Decisión del usuario, con validación básica y mensajes.
- **Sí:** fecha como texto `dd/mm/aaaa` con validación de formato y calendario. Calca el placeholder del mockup y permite mensajes claros.
- **Sí:** errores inline y modal abierto ante fallo. Es la forma verificable de una validación básica.
- **Sí:** Cancelar, Esc y overlay limpian el formulario. El usuario eligió descartar lo escrito al cerrar.
- **Sí:** componente cliente `AddChildButton` que encapsula botón y modal. Mantiene `app/kids/page.tsx` como server component y no toca `ChildrenDirectory`.
- **Sí:** alergias como input de texto separado por comas. Calca el mockup; los chips quedan para otra spec.
- **No:** persistencia, backend, localStorage o alta real del niño. Fuera de alcance.
- **No:** chips interactivos o sugerencias de alergias. Agrega estado y UI que el mockup no pide.
- **No:** ruta `/kids/new` o `#agregar`. La URL no cambia.
- **No:** responsive / móvil. Las specs previas trabajan solo en escritorio.

## Risks

| Riesgo | Mitigación |
| --- | --- |
| El modal cliente dentro del server component filtra datos no serializables | Solo recibe `rooms: string[]`; los datos fijos viven en el cliente. |
| Validar fechas con `Date` acepta desbordes como `31/02` | Comprobar round-trip: día, mes y año del `Date` coinciden con los capturados. |
| Esc y clic en overlay registran listeners duplicados | Un único `useEffect` con limpieza al cerrar o desmontar. |
| El foco se pierde al cerrar el modal | Guardar el elemento activo antes de abrir y restaurarlo en `onClose`. |
| `npm run lint` ya falla por `references/pantallas/support.js` | Criterio: sin errores nuevos; no se toca ese archivo generado. |
| Diferencias de fidelidad entre Tailwind y los estilos inline del mockup | Paso 7 con capturas y comparación de valores computados. |

## What is **not** in this spec

- Alta real del niño, lista actualizada, backend, base de datos o localStorage.
- Ruta propia o hash para el modal.
- Edición de niños existentes.
- Chips o sugerencias de alergias.
- Validación de duplicados.
- Responsive / móvil.

Cada uno de esos puntos, si llega, va en su propia spec.
