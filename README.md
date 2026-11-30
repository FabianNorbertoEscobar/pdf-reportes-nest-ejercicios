# Nest Report Server

Práctica de reportes PDF con NestJS, pdfmake y Prisma sobre SQLite (base portable en archivo, sin Docker).

## Ejecutar en Dev

1. Instalar dependencias: `npm install`
2. Copiar `.env.template` a `.env` (`DATABASE_URL="file:./dev.db"`)
3. Crear la base, las tablas y cargar los datos: `npm run db:setup`
   (genera el cliente Prisma, crea `prisma/dev.db` y ejecuta el seed desde `queries/*.sql`)
4. Levantar el proyecto: `npm run start:dev`

Para resetear los datos, borrar `prisma/dev.db` y volver a correr `npm run db:setup`.

- API: http://localhost:3000
- Swagger (documentación interactiva): http://localhost:3000/api
- Postman: importar [postman/report-server.postman_collection.json](postman/report-server.postman_collection.json). Trae todos los endpoints con IDs que existen en la base seed (variables `employeeId` = 1 y `orderId` = 10248, editables) y `baseUrl`.

Todos los endpoints son `GET` y devuelven el PDF (`application/pdf`); el navegador lo muestra directamente.

> Los reportes con gráficos (`svgs-charts` y `statistics`) generan las imágenes con [quickchart.io](https://quickchart.io), por lo que **necesitan conexión a internet**.

## Deploy en Render

El repo incluye [render.yaml](render.yaml) (Blueprint): en https://dashboard.render.com elegir **New > Blueprint**, seleccionar este repo y aplicar. Render instala, compila, crea la base SQLite con datos de ejemplo y arranca el servidor. La base vive en disco efímero: se regenera en cada deploy.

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
- `prisma/schema.prisma` y `prisma/seed.ts`: modelo SQLite y carga de datos desde `queries/`.
