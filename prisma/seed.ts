import { readFileSync } from 'fs';
import { join } from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const queriesDir = join(__dirname, '..', 'queries');

type Value = string | number | null;
type Row = Record<string, Value>;

// Parses every `INSERT INTO table (cols) VALUES (...), (...);` found in a SQL file.
function parseInserts(file: string): Record<string, Row[]> {
  const sql = readFileSync(join(queriesDir, file), 'utf8');
  const header = /insert\s+into\s+(?:public\.)?(\w+)\s*\(([^)]*)\)\s*values/gi;
  const result: Record<string, Row[]> = {};

  let match: RegExpExecArray | null;
  while ((match = header.exec(sql))) {
    const table = match[1];
    const columns = match[2].split(',').map((c) => c.trim());
    const rows: Row[] = (result[table] ??= []);
    let i = header.lastIndex;

    while (i < sql.length) {
      while (/[\s,]/.test(sql[i])) i++;
      if (sql[i] === ';') break;
      if (sql[i] !== '(') throw new Error(`Unexpected "${sql[i]}" in ${table}`);
      i++;

      const values: Value[] = [];
      while (sql[i] !== ')') {
        while (/\s/.test(sql[i])) i++;
        if (sql[i] === "'") {
          let text = '';
          i++;
          while (true) {
            if (sql[i] === "'" && sql[i + 1] === "'") {
              text += "'";
              i += 2;
            } else if (sql[i] === "'") {
              i++;
              break;
            } else {
              text += sql[i++];
            }
          }
          values.push(text);
        } else {
          let token = '';
          while (!/[,)]/.test(sql[i])) token += sql[i++];
          token = token.trim();
          values.push(token.toLowerCase() === 'null' ? null : Number(token));
        }
        while (/\s/.test(sql[i])) i++;
        if (sql[i] === ',') i++;
      }
      i++;

      rows.push(Object.fromEntries(columns.map((c, idx) => [c, values[idx]])));
    }
    header.lastIndex = i;
  }

  return result;
}

const toDate = (value: Value) => new Date(`${value}T00:00:00Z`);
const toTime = (value: Value) => new Date(`1970-01-01T${value}:00Z`);

async function main() {
  const employees = parseInserts('01-employees.sql').employees;
  const countries = parseInserts('02-countries.sql').countries;
  const store = parseInserts('03-master-detail.sql');

  await prisma.order_details.deleteMany();
  await prisma.orders.deleteMany();
  await prisma.products.deleteMany();
  await prisma.customers.deleteMany();
  await prisma.categories.deleteMany();
  await prisma.countries.deleteMany();
  await prisma.employees.deleteMany();

  await prisma.employees.createMany({
    data: employees.map((e) => ({
      name: e.name as string,
      position: e.position as string,
      start_date: toDate(e.start_date),
      work_time: toTime(e.work_time),
      hours_per_day: e.hours_per_day as number,
      work_schedule: e.work_schedule as string,
    })),
  });

  await prisma.countries.createMany({
    data: countries.map((c) => ({
      name: c.name as string | null,
      iso2: c.iso2 as string,
      iso3: c.iso3 as string | null,
      local_name: c.local_name as string | null,
      continent: c.continent as string | null,
    })),
  });

  // Rows without explicit ids rely on insertion order, same as the original SQL.
  await prisma.categories.createMany({ data: store.categories as any });
  await prisma.customers.createMany({ data: store.customers as any });
  await prisma.products.createMany({ data: store.products as any });
  await prisma.orders.createMany({
    data: store.orders.map((o) => ({
      ...o,
      order_date: toDate(o.order_date),
    })) as any,
  });
  await prisma.order_details.createMany({ data: store.order_details as any });

  console.log(
    `Seeded: ${employees.length} employees, ${countries.length} countries, ` +
      `${store.customers.length} customers, ${store.products.length} products, ` +
      `${store.orders.length} orders, ${store.order_details.length} order details`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
