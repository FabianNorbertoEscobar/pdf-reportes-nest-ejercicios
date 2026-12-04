# Nest Report Server

Servidor de **reportes PDF** con NestJS, pensado para practicar ejercicios de reportería: cartas, facturas master-detail, listados paginados, gráficos, HTML a PDF y páginas de tamaño personalizado. Usa SQLite (base portable en un archivo), así que no hace falta Docker ni Postgres.

## Producción

- Swagger: https://pdf-reportes-nest.onrender.com/api
- Ejemplo: https://pdf-reportes-nest.onrender.com/store-reports/orders/10248

### PDFs de ejemplo (abrir directo en compu o celular)

| Reporte | Link |
|---|---|
| Hola mundo | https://pdf-reportes-nest.onrender.com/basic-reports |
| Constancia de empleo (estática) | https://pdf-reportes-nest.onrender.com/basic-reports/employment-letter |
| Constancia de empleo de un empleado | https://pdf-reportes-nest.onrender.com/basic-reports/employment-letter/1 |
| Listado de países | https://pdf-reportes-nest.onrender.com/basic-reports/countries |
| Factura de una orden (master-detail) | https://pdf-reportes-nest.onrender.com/store-reports/orders/10248 |
| SVG y gráficos de ejemplo | https://pdf-reportes-nest.onrender.com/store-reports/svgs-charts |
| Estadísticas de clientes | https://pdf-reportes-nest.onrender.com/store-reports/statistics |
| HTML a PDF | https://pdf-reportes-nest.onrender.com/extra-reports/html-report |
| Formulario de factura (layout complejo) | https://pdf-reportes-nest.onrender.com/extra-reports/community-report |
| Página de tamaño personalizado | https://pdf-reportes-nest.onrender.com/extra-reports/custom-size |

> Corre en el plan gratis de Render: tras un rato sin uso se suspende y la primera request puede tardar ~1 minuto. Los datos se regeneran en cada deploy.

## Stack

| Tecnología | Para qué se usa |
|---|---|
| [NestJS 10](https://nestjs.com) (Node.js + TypeScript) | Framework del servidor (sobre Express) |
| [pdfmake 0.2](http://pdfmake.org) | Genera los PDF a partir de una definición declarativa (JSON): tablas, columnas, estilos, QR, SVG, canvas, header/footer |
| [Prisma 5](https://www.prisma.io) + SQLite | ORM y base de datos en archivo (`prisma/dev.db`). PostgreSQL disponible como alternativa opcional con Docker |
| [@nestjs/swagger](https://docs.nestjs.com/openapi/introduction) | Documentación interactiva de la API en `/api` |
| [html-to-pdfmake](https://github.com/Aymkdn/html-to-pdfmake) + [jsdom](https://github.com/jsdom/jsdom) | Convierte HTML (con variables `{{ }}`) a contenido pdfmake |
| [QuickChart](https://quickchart.io) (vía [axios](https://axios-http.com)) | Renderiza gráficos Chart.js como imágenes PNG |
| [@kurkle/color](https://github.com/kurkle/color) | Manejo de colores/transparencias para los gráficos |
| Roboto (`fonts/`) | Tipografía embebida en los PDF |
| Jest, ESLint, Prettier | Testing y calidad de código (config de Nest) |
| [Render](https://render.com) (`render.yaml`) | Deploy automático |

### Características de NestJS utilizadas

- **Módulos** por grupo de reportes (`BasicReports`, `StoreReports`, `ExtraReports`) y un módulo compartido `PrinterModule` que exporta `PrinterService`.
- **Inyección de dependencias**: los servicios reciben `PrinterService` por constructor.
- **Controladores y rutas**: `@Controller`, `@Get`, `@Param` para IDs de empleado/orden.
- **Respuesta con `@Res()`** de Express: el PDF se escribe en streaming (`pdfDoc.pipe(response)`) con `Content-Type: application/pdf`.
- **Excepciones HTTP**: `NotFoundException` (404) cuando el empleado u orden no existen.
- **Ciclo de vida**: `OnModuleInit` para conectar Prisma al iniciar.
- **Servicios que extienden `PrismaClient`** para consultar la base directamente.
- **Swagger/OpenAPI**: `DocumentBuilder`, `SwaggerModule` y decoradores `@ApiTags`, `@ApiOperation`, `@ApiParam`, `@ApiOkResponse`, `@ApiNotFoundResponse`, `@ApiProduces`.
- **Configuración por entorno**: `DATABASE_URL` y `PORT` por variables de entorno.
- **Alias de imports** (`src/...`) con `baseUrl` de TypeScript.

## Ejecutar en Dev

1. Instalar dependencias: `npm install`
2. Copiar `.env.template` a `.env` (`DATABASE_URL="file:./dev.db"`)
3. Crear la base, las tablas y cargar los datos: `npm run db:setup`
   (genera el cliente Prisma, crea `prisma/dev.db` y ejecuta el seed desde `queries/*.sql`)
4. Levantar el proyecto: `npm run start:dev`

Para resetear los datos, borrar `prisma/dev.db` y volver a correr `npm run db:setup`.

- Swagger (documentación interactiva): http://localhost:3000/api

### Probar con Postman

1. En Postman: **Import** y seleccionar los tres archivos de [postman/](postman):
   - `report-server.postman_collection.json`: todos los endpoints, con IDs que existen en la base seed (variables `employeeId` = 1 y `orderId` = 10248, editables).
   - `report-server.local.postman_environment.json`: `baseUrl` = `http://localhost:3000`.
   - `report-server.prod.postman_environment.json`: `baseUrl` = `https://pdf-reportes-nest.onrender.com`.
2. Elegir el environment (**Local** o **Producción**) arriba a la derecha.
3. Ejecutar cualquier request. Para ver el PDF, usar **Send and Download** o la pestaña **Preview**.

Todos los endpoints son `GET` y devuelven el PDF (`application/pdf`); el navegador lo muestra directamente.

> Los reportes con gráficos (`svgs-charts` y `statistics`) generan las imágenes con [quickchart.io](https://quickchart.io), por lo que **necesitan conexión a internet**.

## Deploy en Render

El repo incluye [render.yaml](render.yaml) (Blueprint): en https://dashboard.render.com elegir **New > Blueprint**, seleccionar este repo y aplicar. Render instala, compila, crea la base SQLite con datos de ejemplo y arranca el servidor. La base vive en disco efímero: se regenera en cada deploy.

## Alternativa: PostgreSQL + pgAdmin con Docker

Por defecto el proyecto usa SQLite y **no necesitás nada de esto**. Si preferís trabajar con PostgreSQL (y administrarlo con pgAdmin), el repo incluye una alternativa lista: [docker-compose.yml](docker-compose.yml), [prisma/schema.postgres.prisma](prisma/schema.postgres.prisma) y [.env.postgres.template](.env.postgres.template). El schema SQLite (`prisma/schema.prisma`) no se modifica. Está probado con las mismas rutas y los mismos datos de ejemplo.

**Requisitos:** Docker Desktop corriendo y los puertos `5432` (Postgres) y `8080` (pgAdmin) libres.

### Paso a paso

1. Instalar dependencias (si no lo hiciste): `npm install`
2. Copiar `.env.postgres.template` a `.env` (reemplaza el contenido) y elegir `POSTGRES_PASSWORD`, `PGADMIN_DEFAULT_EMAIL` y `PGADMIN_DEFAULT_PASSWORD`. Usar la misma contraseña de PostgreSQL en `DATABASE_URL`. Para simplificar, elegí una contraseña alfanumérica; si contiene caracteres especiales, codificalos como URL en `DATABASE_URL`.
3. Levantar Postgres y pgAdmin: `docker compose up -d`
4. Crear las tablas y cargar los datos (todo automático desde `queries/*.sql`): `npm run db:setup:pg`
5. Levantar la app: `npm run start:dev`

### Entrar a pgAdmin (opcional, a mano)

1. Abrir http://localhost:8080 e iniciar sesión con los valores de `PGADMIN_DEFAULT_EMAIL` y `PGADMIN_DEFAULT_PASSWORD` configurados en `.env`.
2. **Add New Server**:
   - *General > Name*: lo que quieras (ej. `local`).
   - *Connection > Host name/address*: `db` (nombre del servicio dentro de la red de Docker; si usás un cliente fuera de Docker, `localhost`).
   - *Port*: `5432`, *Maintenance database*: `postgres`, *Username*: `postgres`, *Password*: el valor de `POSTGRES_PASSWORD` configurado en `.env`.
3. Las tablas están en *Servers > local > Databases > postgres > Schemas > public > Tables*.

### Qué hay que hacer a mano

- Tener Docker Desktop abierto y ejecutar los pasos de arriba (no se automatiza nada más: no hay migraciones, `db push` crea las tablas a partir del schema).
- Si el puerto `5432` o `8080` ya está en uso (por ejemplo otro Postgres en Docker), cambiar el mapeo en `docker-compose.yml` (ej. `"55432:5432"`) y usar ese puerto en `DATABASE_URL`.
- Si editás `prisma/schema.prisma`, replicar el cambio en `prisma/schema.postgres.prisma` (los dos modelos se mantienen a mano).
- Las credenciales se aplican al inicializar los datos por primera vez: si ya existen las carpetas `postgres/` o `pgadmin/`, cambiar `.env` no actualiza automáticamente las credenciales existentes. Para conservar los datos, cambialas en PostgreSQL y pgAdmin antes de actualizar `.env`.
- Usar credenciales seguras y no exponer estos servicios a Internet con la configuración de desarrollo.

### Volver a SQLite

1. Restaurar `.env` desde `.env.template` (`DATABASE_URL="file:./dev.db"`).
2. `npm run db:setup` (regenera el cliente Prisma para SQLite, crea `prisma/dev.db` y carga los datos).
3. Opcional: `docker compose down` para apagar Postgres y pgAdmin (los datos quedan en `./postgres`; `docker compose down` no los borra, borrá esa carpeta para empezar de cero).

> Importante: el cliente Prisma se genera para **un** motor a la vez. Al cambiar entre SQLite y Postgres siempre correr el setup correspondiente (`db:setup` o `db:setup:pg`). El deploy en Render usa SQLite y no se ve afectado.

## Endpoints

### Basic reports (`/basic-reports`)

| Endpoint | Qué hace |
|---|---|
| `/basic-reports` | "Hola mundo": PDF mínimo con un saludo de texto. Sin BD. |
| `/basic-reports/employment-letter` | Constancia de empleo con datos fijos, con encabezado (logo y fecha). Sin BD. |
| `/basic-reports/employment-letter/:employeeId` | Constancia de empleo con los datos reales del empleado (nombre, cargo, fecha de ingreso, horas por día y horario) leídos de la tabla `employees`. IDs 1 a 20; si no existe responde 404. |
| `/basic-reports/countries` | Listado apaisado de países que tienen `local_name` (ID, ISO2, ISO3, nombre, continente, nombre local) con totales. La tabla se parte en varias páginas repitiendo el encabezado. |

### Store reports (`/store-reports`)

| Endpoint | Qué hace |
|---|---|
| `/store-reports/orders/:orderId` | Factura/recibo de una orden (master-detail): datos del cliente, detalle de productos (cantidad, precio, total), subtotal, total con 15% de recargo, QR y logo. Usa `orders`, `customers`, `order_details` y `products`. IDs 10248 a 11077; si no existe responde 404. |
| `/store-reports/svgs-charts` | Ejemplo de SVG local (logo Ford) y gráficos de barras y dona. Requiere internet. |
| `/store-reports/statistics` | Estadísticas de clientes: dona y tabla con los 10 países con más clientes (agrupados desde `customers`), más gráficos de línea y barras de ejemplo. Requiere internet. |

### Extra reports (`/extra-reports`)

| Endpoint | Qué hace |
|---|---|
| `/extra-reports/html-report` | Convierte la plantilla `src/reports/html/basic-03.html` (con variables `{{ client }}` y `{{ title }}`) a PDF con html-to-pdfmake + jsdom. |
| `/extra-reports/community-report` | Formulario de factura con layout complejo: logo, cuadro de número/fecha, línea horizontal y tabla de datos del cliente con celdas combinadas y colores. Datos fijos. |
| `/extra-reports/custom-size` | Página de tamaño personalizado (150x300 pt, tipo ticket) con un código QR y un texto centrado. |

## Estructura

- `src/printer`: `PrinterService`, configura fuentes (Roboto en `fonts/`) y layouts de tabla, y crea el PDF.
- `src/reports`: definiciones de cada documento (pdfmake), con `sections/` (header/footer) y `charts/`.
- `src/*-reports`: módulo, controlador y servicio por grupo de endpoints.
- `prisma/schema.prisma` y `prisma/seed.ts`: modelo SQLite y carga de datos desde `queries/`. `prisma/schema.postgres.prisma` es la variante opcional para PostgreSQL.
- `postman/`: colección y environments de Postman.
- `render.yaml`: Blueprint de deploy en Render.

## Código más reutilizable

Piezas pensadas para copiar a otros reportes o proyectos pdfmake:

| Archivo | Qué contiene |
|---|---|
| [src/printer/printer.service.ts](src/printer/printer.service.ts) | `PrinterService.createPdf(docDefinition)`: único punto que crea el PDF. Registra las fuentes Roboto y los **layouts de tabla personalizados** (`customLayout01`: encabezado azul, filas cebra y fila de total; `borderBlue`), que cualquier tabla usa con `layout: 'customLayout01'`. |
| [src/reports/sections/header.section.ts](src/reports/sections/header.section.ts) | `headerSection({ title, subTitle, showLogo, showDate })`: encabezado configurable con logo, título, subtítulo y fecha. Se usa en casi todos los reportes. |
| [src/reports/sections/footer.section.ts](src/reports/sections/footer.section.ts) | `footerSection`: pie "Página X de Y", listo para asignar a `footer`. |
| [src/helpers/chart-utils.ts](src/helpers/chart-utils.ts) | `chartJsToImage(config, { width, height })`: convierte cualquier configuración de Chart.js en una imagen base64 lista para `{ image }` (vía QuickChart). Incluye paleta de colores (`CHART_COLORS`, `NAMED_COLORS`), `transparentize`, y generadores de datos de ejemplo (`numbers`, `months`). |
| [src/reports/charts/](src/reports/charts) | Gráficos listos: `donut.chart.ts` (dona con leyenda configurable y datos reales), `line.chart.ts` y `bars.chart.ts`. Son ejemplos de cómo envolver `chartJsToImage`. |
| [src/helpers/html-to-pdfmake.ts](src/helpers/html-to-pdfmake.ts) | `getHtmlContent(html, replacers)`: reemplaza variables `{{ nombre }}` en un HTML y lo convierte a contenido pdfmake (jsdom + html-to-pdfmake). Permite armar reportes desde plantillas HTML. |
| [src/helpers/currency-formatter.ts](src/helpers/currency-formatter.ts) | `CurrencyFormatter.formatCurrency(n)`: formato moneda USD (`$1,234.50`). |
| [src/helpers/date-formatter.ts](src/helpers/date-formatter.ts) | `DateFormatter.getDDMMMMYYYY(date)`: fecha larga en español (`30 de noviembre de 2026`). |

### Reportes que sirven de plantilla

| Archivo | Qué enseña |
|---|---|
| [order-by-id.report.ts](src/reports/order-by-id.report.ts) | Factura **master-detail**: cabecera, QR, tabla de detalle y totales alineados a la derecha. |
| [countries.report.ts](src/reports/countries.report.ts) | Tabla larga **paginada** con header repetido, `colSpan`, página apaisada y totales. |
| [statistics.report.ts](src/reports/statistics.report.ts) | Composición de **gráficos + tablas** en columnas, cargando varios gráficos en paralelo con `Promise.all`. |
| [community.report.ts](src/reports/community.report.ts) | Formulario de factura con **layouts anidados**, celdas combinadas, colores y línea con `canvas`. |
| [employment-letter-by-id.report.ts](src/reports/employment-letter-by-id.report.ts) | Carta con **texto enriquecido** y datos dinámicos. |
| [basic-chart-svg.report.ts](src/reports/basic-chart-svg.report.ts) | Uso de **SVG** e imágenes de gráficos dentro del PDF. |

### Patrón para crear un reporte nuevo

1. Crear `src/reports/mi-reporte.report.ts` que exporte una función que devuelva un `TDocumentDefinitions` (reutilizando `headerSection` y `footerSection`).
2. Exportarla en [src/reports/index.ts](src/reports/index.ts).
3. En un servicio, obtener los datos (Prisma) y llamar a `printerService.createPdf(docDefinition)`.
4. En el controlador, devolver el PDF con `pdfDoc.pipe(response)` y documentarlo con los decoradores de Swagger.

