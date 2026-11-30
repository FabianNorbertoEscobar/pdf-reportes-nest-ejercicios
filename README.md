# Nest Report Server

Práctica de reportes PDF con NestJS, pdfmake y Prisma sobre SQLite (base portable en archivo, sin Docker).

## Ejecutar en Dev

1. Instalar dependencias: `npm install`
2. Copiar `.env.template` a `.env` (`DATABASE_URL="file:./dev.db"`)
3. Crear la base, las tablas y cargar los datos: `npm run db:setup`
   (genera el cliente Prisma, crea `prisma/dev.db` y ejecuta el seed desde `queries/*.sql`)
4. Levantar el proyecto: `npm run start:dev`

Para resetear los datos, borrar `prisma/dev.db` y volver a correr `npm run db:setup`.

## Endpoints (http://localhost:3000)

- `GET /basic-reports`, `/basic-reports/employment-letter`, `/basic-reports/employment-letter/:employeeId`, `/basic-reports/countries`
- `GET /store-reports/orders/:orderId`, `/store-reports/svgs-charts`, `/store-reports/statistics`
- `GET /extra-reports/html-report`, `/extra-reports/community-report`, `/extra-reports/custom-size`
