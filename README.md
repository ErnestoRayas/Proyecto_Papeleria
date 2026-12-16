# Papelería Karen

Proyecto universitario modernizado con **React 19 + Vite**, una interfaz adaptable y una **API Express + SQLite**. El catálogo se puede explorar sin cuenta; los pedidos requieren una sesión y se preparan para **recoger y pagar en tienda**.

## Qué incluye

- Diseño editorial en verde, crema y terracota; navegación móvil, foco visible, formularios etiquetados, diálogos nativos y mensajes de estado accesibles.
- Catálogo con búsqueda tolerante a acentos, categorías, disponibilidad, orden por precio y carga progresiva.
- Imágenes locales WebP: los 16 recursos del catálogo pesan aproximadamente **548 KB en conjunto**.
- Carrito y favoritos separados por cuenta. La selección del visitante se conserva al registrarse o iniciar sesión.
- Checkout con datos del cliente, comprobante e historial de pedidos. Los reintentos de la misma solicitud no duplican el pedido.
- Administración: alta, edición y retiro de productos; inventario, pedidos paginados, indicadores calculados en el servidor y consulta de usuarios.
- Editor de tarjetas personalizadas con descarga PNG.
- Contraseñas con `scrypt` y salt, sesiones persistentes con cookies HttpOnly, roles verificados en la API y recuperación con códigos de un solo uso.
- Transacciones SQLite: precio y total se calculan en el servidor; el stock se descuenta **al confirmar el pedido**, nunca al añadir al carrito.

### Mejoras de interfaz y experiencia de usuario

La interfaz incorpora una segunda revisión centrada en legibilidad y facilidad de compra:

- Texto base e inputs de 16 px, botones del catálogo de al menos 44 × 44 CSS px y acciones de compra con texto visible.
- Ficha de producto con imagen, descripción, precio, existencias y acceso al carrito.
- Categorías distribuidas en varias filas y filtros activos removibles individualmente.
- Cantidades seleccionadas visibles y bloqueo de agregado al alcanzar las existencias.
- Bienvenida compacta en móvil, avisos con acción «Ver carrito» y temporizador pausado durante su interacción.
- Conservación del foco al buscar desde otra sección, cierre del menú con Escape y navegación de teclado contenida en los diálogos.

Las decisiones y las recomendaciones consultadas están en [`docs/DISENO.md`](docs/DISENO.md).

## Ejecutar localmente

Necesitas **Node.js 22.13 o superior**; se recomienda Node.js 24 LTS.

```bash
git clone https://github.com/ErnestoRayas/Proyecto_Papeleria.git
cd Proyecto_Papeleria
npm ci
```

Abre dos terminales en el directorio del proyecto:

```bash
# Terminal 1: API y base de datos
npm run server
```

```bash
# Terminal 2: frontend
npm start
```

Visita **http://localhost:3000**. Vite redirige `/api` a `http://localhost:3001`. La base de datos se crea automáticamente en `backend/data/papeleria.sqlite`, con los 16 productos iniciales. Sus precios y cantidades son datos de ejemplo y pueden editarse en el inventario.

Las cuentas de clientes se crean desde **Mi cuenta → Crear una cuenta**. No existen contraseñas de administrador predefinidas.

### Ediciones concurrentes y recuperación del checkout

Cada producto devuelve un campo `version`. Para editarlo, `PUT /api/products/:id` debe incluir la versión obtenida al cargar sus datos. Una venta o una edición incrementa esa versión. Si otro proceso cambió el producto, la API devuelve `409` con `code: PRODUCT_VERSION_CONFLICT` y `currentProduct`; el editor muestra **Cargar datos actuales** antes de permitir guardar de nuevo.

Al iniciar el servidor, las bases SQLite existentes reciben automáticamente la columna de versión, conservando productos, cuentas y pedidos.

Antes de enviar un pedido, el checkout guarda su clave de reintento y sus datos en `sessionStorage`, separados por cuenta. Si la respuesta se pierde, al recargar o volver al carrito en la **misma pestaña** aparece **Reintentar el mismo pedido**. Se conserva la clave original, incluso si el stock ya se agotó o se añadieron otros productos al carrito. Después de confirmar, se retiran únicamente las cantidades compradas y se elimina el intento pendiente.

Un rechazo definitivo de datos/precio (`400`/`409`) permite corregir el carrito y comenzar otro intento. Errores de conexión, servidor o sesión conservan el intento hasta poder comprobar su resultado.

### Historial paginado e indicadores

`GET /api/orders?page=1&pageSize=10` devuelve `{ data, meta: { page, pageSize, total, pages } }`; `pageSize` admite de 1 a 50 y un valor inválido responde `400`. El cliente ve sus pedidos; el administrador, los de todos. `GET /api/orders/summary` devuelve `{ orders, total }` agregados en SQL, de modo que el panel no descarga el historial. La interfaz muestra 10 pedidos por página con los controles **Anteriores** y **Siguientes**.

### Crear un administrador

En PowerShell, define una contraseña propia de entre 10 y 128 caracteres:

```powershell
$env:ADMIN_PASSWORD = 'reemplaza-con-tu-contraseña'
npm run admin:create -- Ernesto ernesto@example.com
Remove-Item Env:ADMIN_PASSWORD
```

En macOS/Linux:

```bash
ADMIN_PASSWORD='reemplaza-con-tu-contraseña' npm run admin:create -- Ernesto ernesto@example.com
```

Después inicia sesión con el usuario creado. Verás **Panel**, **Inventario**, **Usuarios** y los pedidos de todos los clientes. Las cuentas registradas en la interfaz siempre reciben el rol de cliente.

### Recuperar una contraseña

La recuperación necesita un código emitido por el operador del servidor tras comprobar la identidad del titular:

```bash
npm run password:token -- Ernesto
```

Entrega el código al titular por un canal privado. En **Mi cuenta → Olvidé mi contraseña**, introduce el código y una contraseña nueva. El código vence en **30 minutos**, solo se puede usar una vez y el cambio revoca las sesiones anteriores. No hay un servicio de envío de correo configurado.

## Configuración

Puedes crear `.env` usando `.env.example` como referencia:

| Variable | Valor predeterminado | Uso |
| --- | --- | --- |
| `PORT` | `3001` | Puerto de la API y del servidor web compilado |
| `APP_ORIGIN` | `http://localhost:3000` | Origen exacto autorizado para las escrituras |
| `DB_PATH` | `backend/data/papeleria.sqlite` | Ruta persistente de la base de datos |
| `NODE_ENV` | desarrollo | Usa `production` en el despliegue HTTPS |
| `TRUST_PROXY` | `0` | Número de proxies inversos delante de la API; necesario para que el límite de solicitudes distinga a cada cliente |
| `VITE_API_URL` | `/api` | Prefijo de API del frontend; se aplica al compilar |

Al arrancar, el servidor valida la configuración y se detiene con un mensaje claro si `PORT` no es válido, si `APP_ORIGIN` no es un origen exacto o si en producción no usa `https://` (se permite `localhost` para pruebas).

El frontend y la API trabajan bajo **el mismo origen**. En desarrollo lo resuelve el proxy de Vite; en producción Express sirve tanto `frontend/dist/` como `/api`. No se habilita CORS para sesiones entre dominios. `.env` permanece en la raíz y se comparte como configuración de arranque; Vite solo expone al navegador las variables con prefijo `VITE_`.

## Compilar y desplegar

```bash
npm run build
npm run server
```

Después de compilar, el servidor también sirve el frontend en **http://localhost:3001**. Para probar cuentas y pedidos desde esa dirección, configura `APP_ORIGIN=http://localhost:3001` en `.env`.

Para el despliegue completo, usa un servicio Node.js con disco persistente:

1. Ejecuta `npm ci` y `npm run build`.
2. Configura `NODE_ENV=production`, `APP_ORIGIN=https://tu-dominio.com`, `TRUST_PROXY=1` (si hay un proxy delante) y `DB_PATH` dentro del volumen persistente.
3. Inicia con `npm run server`, bajo HTTPS.
4. Crea la cuenta administrativa con la herramienta CLI apuntando a esa misma base de datos.

El servidor comprime las respuestas, sirve `/assets/` con caché inmutable, comprueba la base de datos en `GET /api/health`, elimina cada hora sesiones y códigos vencidos y, al recibir `SIGTERM`/`SIGINT`, termina las solicitudes en curso antes de cerrar SQLite.

SQLite es apropiado para una instancia de servidor con volumen persistente. Un despliegue horizontal requiere una base de datos compartida y adaptar la capa de persistencia.

### Docker

`Dockerfile` compila el frontend y genera una imagen que sirve sitio y API en el puerto 3001 con un usuario sin privilegios; la base vive en el volumen `/data`. Con `compose.yaml`:

```bash
# .env con APP_ORIGIN=https://tu-dominio.com
docker compose up -d --build
docker compose exec -e ADMIN_PASSWORD='tu-contraseña' app node scripts/manage.cjs admin Ernesto ernesto@example.com
```

El contenedor escucha sólo en `127.0.0.1`; coloca delante un proxy con HTTPS (Caddy, Nginx o el de tu proveedor). La imagen no se construyó en esta estación porque no tiene Docker instalado.

### Respaldos

```bash
npm run db:backup                         # backend/data/backups/papeleria-<fecha>.sqlite
npm run db:backup -- /ruta/externa/copia.sqlite
```

El respaldo usa `VACUUM INTO`, que produce una copia consistente aunque el servidor esté en marcha, y nunca sobrescribe un archivo existente. Guarda las copias fuera del servidor. Para restaurar, detén el servidor y sustituye el archivo de `DB_PATH` por la copia.

### Vista previa en Vercel

`vercel.json` configura la compilación Vite y el directorio `frontend/dist`. La raíz del proyecto en Vercel debe ser la raíz del repositorio, donde está `package.json`. Un despliegue solamente estático muestra el catálogo de ejemplo, el editor de tarjetas, el carrito y los favoritos. La interfaz identifica este estado como **Vista de muestra** y deshabilita la confirmación de pedidos. Para operar con cuentas y pedidos se necesita el servidor persistente y una ruta `/api` en el mismo origen; SQLite local no se utiliza como almacenamiento persistente en funciones serverless.

## Verificaciones

```bash
npm run check          # formato, lint, pruebas y compilación en un solo paso
npm run format         # aplica Prettier
npm run lint
npm test
npm run test:api
npm run build
npm audit
```

Las pruebas cubren navegación del catálogo, filtros, carrito, favoritos, acceso, checkout, vista sin API y permisos; en la API cubren autenticación, sesiones, recuperación, validaciones, inventario, idempotencia y compras simultáneas de la última unidad. También incluyen conflictos de versión, recuperación del checkout después de perder una respuesta, conservación de selecciones nuevas y fallos de persistencia del intento. También cubren la paginación del historial, el resumen por rol, la validación de configuración, la compresión y la comprobación de salud. Las pruebas de API usan SQLite en memoria y la prueba de migración usa un archivo temporal que elimina al terminar.

La revisión UI/UX también se comprobó en Chrome a 320, 375, 768, 1024 y 1440 px: reflujo sin desbordamiento horizontal, teclado, foco, movimiento reducido, filtros largos y ajustes de espaciado de texto. La revisión automática de accesibilidad no detectó infracciones en las vistas comprobadas de catálogo, ficha de producto, menú móvil, carrito y acceso; se complementó con pruebas de interacción.

## Estructura

```text
frontend/
  src/
    main.jsx                 # Entrada React
    App.jsx                  # Composición de proveedores y secciones
    navigation.js            # Secciones y direcciones por hash
    pages/                   # Catálogo, carrito, pedidos, tarjetas y contacto
      admin/                 # Panel, inventario, editor de producto y usuarios
    components/
      layout/                # Encabezado, pie y enlaces de navegación
      auth/                  # Diálogo de cuenta
      products/              # Componentes de producto reutilizables
      ui/                    # Iconos, modales, avisos, paginación y estados de carga/error
    hooks/                   # Hooks compartidos
    store/                   # ShopContext (sesión, catálogo, carrito) y NoticeContext (avisos)
    services/                # Cliente HTTP
    utils/                   # Formato de moneda/búsqueda e intentos de checkout
    styles/                  # Sistema visual responsive
  public/                    # Imágenes y archivos estáticos
  tests/                     # Pruebas frontend y configuración
  index.html                 # Documento de entrada
  vite.config.mjs            # Desarrollo, compilación y Vitest
  package.json               # Dependencias y comandos del frontend
  dist/                      # Compilación generada; excluida de Git
backend/
  src/
    app.cjs                  # Composición de dependencias y middleware
    index.cjs                # Arranque, limpieza periódica y cierre ordenado
    config.cjs               # Validación de la configuración de arranque
    routes/                  # Endpoints HTTP y respuestas
    services/                # Validación y lógica de negocio
    repositories/            # Consultas SQL
    middleware/              # Sesión, permisos, origen y errores
    database/                # Conexión, esquema, migración y transacciones
    utils/                   # Seguridad, errores y validadores comunes
  scripts/                   # CLI: administrador, recuperación y respaldo
  tests/                     # Integración de API, configuración y migración
  data/                      # SQLite y respaldos; excluido de Git
  package.json               # Dependencias y comandos de la API
shared/data/                 # Catálogo inicial compartido, sin datos privados
docs/                        # Arquitectura, diseño (DISENO.md) y revisiones técnicas
package.json                 # Workspaces y comandos de todo el proyecto
eslint.config.mjs            # Reglas de lint de frontend y backend
.prettierrc.json             # Formato del código
Dockerfile, compose.yaml     # Imagen y despliegue en un servidor
.github/workflows/           # CI: formato, lint, pruebas, compilación y auditoría
package-lock.json            # Instalaciones reproducibles
```

El proyecto usa **npm workspaces**: `frontend/` y `backend/` declaran cada uno sus propias dependencias en su `package.json`, y hay un solo `package-lock.json` en la raíz. `npm ci` se ejecuta una vez en la raíz e instala ambos; todos los comandos anteriores también se ejecutan desde la raíz. La API carga `.env` desde la raíz; si `DB_PATH` es relativa, se resuelve desde `backend/`, así que se recomienda una ruta absoluta. El flujo del backend es **ruta → servicio → repositorio → SQLite**; frontend y backend solo comparten el catálogo inicial de `shared/data/`.

### Actualizar una instalación con la estructura anterior

La base de datos anteriormente ubicada en `server/data/` ahora reside en `backend/data/`. En esta copia local ya fue trasladada conservando sus datos. Para otra instalación, detén el servidor, realiza una copia de seguridad y mueve **la carpeta completa `server/data`** a `backend/data` antes de arrancar; no sobrescribas una base de destino existente. Si usas `DB_PATH`, puedes mantener tu ubicación persistente y no necesitas moverla. Las rutas HTTP `/api/*` y los comandos npm siguen siendo los mismos.

### Datos de la versión anterior

El prototipo académico original se retiró del repositorio; sigue disponible en el historial de Git. Sus claves antiguas de `localStorage` no se utilizan ni se borran. Las cuentas, contraseñas, existencias y ventas antiguas no se importan automáticamente a SQLite: las cuentas se crean de nuevo y el catálogo se configura desde el inventario. Los carritos nuevos utilizan claves `pk:v1:*` y no almacenan contraseñas ni tokens de sesión.

## Información institucional

| Campo | Información |
| --- | --- |
| Institución | Tecnológico Nacional de México · Campus Tláhuac |
| Carrera | Ingeniería en Sistemas Computacionales |
| Materia | Desarrollo FrontEnd |
| Docente | Padilla Juarez Jacqueline |
| Alumnos | Arenas Olvera Jorge Eduardo; Molotla Colin Aangel Kaleb; Rayas Batalla Ernesto Adrian; Rodriguez Castro Alfredo; Sanchez Toriz Victor Eduardo |
| Grupo | 7S1 |
| Semestre | 8 Semestre |
| Periodo | Agosto–Diciembre |
