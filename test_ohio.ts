import { Client } from 'pg';

const projectRef = 'zfvstgeronhurqhdfvna';
const password = 'ZWa3vZfbmxzbNuHC';

async function run() {
  const host = '2600:1f16:c40:6e00:6725:aff4:d94f:338a';
  console.log(`Probando conexión directa a la IP IPv6: ${host}...`);
  const client = new Client({
    host,
    port: 5432,
    user: 'postgres',
    password,
    database: 'postgres',
    ssl: {
      rejectUnauthorized: false
    },
    connectionTimeoutMillis: 5000
  });

  try {
    await client.connect();
    console.log(' -> ¡ÉXITO! Conexión lograda con IPv6 directa.');
    await client.end();
  } catch (err: any) {
    console.log(` -> FALLÓ: ${err.message}`);
  }
}

run();
