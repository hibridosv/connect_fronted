# Ortografía pendiente en pulse (2026-12-12)

Estado: por hacer. Resultado de la revisión ortográfica de pulse del 2026-12-12. Se corrigieron los typos, las tildes de los textos visibles, los comentarios y `help.json`. Quedan estos casos, que **no se pueden corregir solo en pulse** porque el texto se compara con un valor que viene del backend (connect/billing) o es una clave externa.

## 1. Claves de permiso mal escritas

Las claves viajan desde connect (`RoleSeeder`, tabla de permisos). Para corregirlas hay que cambiar connect, su seeder (`DeployDataSeeder` para los tenants existentes) y pulse al mismo tiempo.

| Clave | Debería ser | Dónde en pulse |
|---|---|---|
| `restaurant-producs` | `restaurant-products` | `src/lib/menuItems.tsx:23` y `:26` |
| `inventory-karex` | `inventory-kardex` | `src/lib/menuItems.tsx:45` |

## 2. Rol "Administracion" sin tilde

El nombre del rol es un valor que devuelve connect y pulse lo compara. Si solo se cambia en pulse, se rompe la lógica de roles (quién puede ver qué roles y a quién se le pide teléfono). Hay que cambiar el valor en connect (seeders, datos de los tenants) y en pulse a la vez; mientras tanto, para mostrarlo se puede usar una etiqueta aparte.

- `src/app/settings/users/page.tsx:19` (`PHONE_ELIGIBLE_TYPES`)
- `src/app/settings/users/page.tsx:42` (`typeOptions`)
- `src/app/settings/utils.ts:4` (`userRole === "Administracion"`)

## 3. Textos del kardex que se comparan con lo que manda connect

`KardexDetailsModal.tsx` elige la plantilla con un `switch` sobre el texto del tipo de movimiento que devuelve connect. Los textos son los que connect arma, así que se corrigen allá y aquí a la vez:

- `src/components/products/kardex/KardexDetailsModal.tsx:36`: `'Registro de averias'` → "averías".
- `src/components/products/kardex/KardexDetailsModal.tsx:37`: `'Registro de translados'` → "traslados". Además usa la plantilla `RegistroAverias`: revisar si debería tener su propia plantilla de traslados.

Los demás `case` de ese `switch` (`Ventas`, `Ingreso de producto`, `Ajuste de inventario`, `Registro de devoluciones`, `Registro de cambios`, `Inventario Inicial`, `Retorno de inventario`, `Transferencia desde sucursal`, `Transferencia a sucursal`) están bien escritos.

## 4. Claves del DTE sin tilde

`identificacion` es una clave del JSON del Ministerio de Hacienda (estructura del DTE), no es un error. No se debe renombrar. En el mensaje de error `Falta "identificacion.tipoDte"` (`src/components/annexes/qr-reader/QrImportSection.tsx:21`) se dejó sin tilde a propósito porque cita la clave.

## 5. Nombre propio posiblemente sin tilde

`Erick Adonai Nuñez Martinez` aparece sin tilde en "Martinez" en:

- `src/app/payments/page.tsx:103`
- `src/app/settings/payments/page.tsx:101`

Confirmar con el dueño cómo se escribe su apellido antes de cambiarlo.

## Nota

Los mismos textos de pulse que se corrigieron (etiquetas como "Código", "Categoría", "Número", "Últimos", etc.) existen casi seguro en connect-app y connect-manager; la revisión no los cubrió.
