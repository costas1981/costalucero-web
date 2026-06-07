import { Client } from 'pg';
import { EXPERIENCES } from './packages/shared/src/data';
import { mapExperienceToDatabase } from './packages/shared/src/types';

const regions = [
  'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
  'ca-central-1', 'sa-east-1', 
  'eu-west-1', 'eu-west-2', 'eu-west-3', 'eu-central-1', 'eu-central-2', 'eu-north-1',
  'ap-south-1', 'ap-southeast-1', 'ap-southeast-2', 'ap-northeast-1', 'ap-northeast-2', 'ap-northeast-3'
];
const projectRef = 'zfvstgeronhurqhdfvna';
const password = 'ZWa3vZfbmxzbNuHC';

async function run() {
  let client: Client | null = null;
  let connectedRegion = '';

  console.log('Buscando la región correcta de Supabase de manera exhaustiva...');
  
  // Probar en paralelo o secuencial muy rápido
  for (const region of regions) {
    const host = `aws-0-${region}.pooler.supabase.com`;
    
    const testClient = new Client({
      host,
      port: 6543,
      user: `postgres.${projectRef}`,
      password,
      database: 'postgres',
      ssl: {
        rejectUnauthorized: false
      },
      connectionTimeoutMillis: 3000
    });

    try {
      await testClient.connect();
      console.log(`\n=========================================`);
      console.log(`¡CONECTADO CON ÉXITO A LA REGIÓN: ${region}!`);
      console.log(`=========================================\n`);
      client = testClient;
      connectedRegion = region;
      break;
    } catch (err: any) {
      if (err.message.includes('password authentication failed')) {
        console.log(`[Región Encontrada: ${region}] pero falló la contraseña.`);
        client = testClient; // La región es correcta pero la contraseña está mal
        connectedRegion = region;
        break;
      }
      console.log(`Región ${region} (${host}): No se encuentra el tenant.`);
    }
  }

  if (!client) {
    console.error('\nNo se pudo encontrar la región del tenant "zfvstgeronhurqhdfvna" en ningún pooler de Supabase.');
    return;
  }

  // Si falló por password, no podemos continuar con SQL pero reportamos la región
  try {
    // Si la conexión sigue abierta, procedemos a crear la tabla
    console.log('Procediendo a la migración de base de datos...');
    
    // 1. Crear tabla experiences
    console.log('Creando tabla public.experiences si no existe...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.experiences (
        id text PRIMARY KEY,
        title text NOT NULL,
        subtitle text NOT NULL,
        category_badge text NOT NULL,
        booking_price text NOT NULL,
        location text NOT NULL,
        lat double precision NOT NULL,
        lng double precision NOT NULL,
        image_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
        genre text NOT NULL,
        video_url text,
        stats jsonb NOT NULL DEFAULT '{}'::jsonb,
        para_gancho text NOT NULL,
        body_narrative jsonb NOT NULL DEFAULT '[]'::jsonb,
        amenities jsonb NOT NULL DEFAULT '[]'::jsonb,
        host jsonb NOT NULL DEFAULT '{}'::jsonb,
        testimonials jsonb NOT NULL DEFAULT '[]'::jsonb,
        ambient_color text NOT NULL,
        description text NOT NULL,
        highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
        duration text,
        capacity text,
        menu jsonb DEFAULT '[]'::jsonb,
        atractivo_details jsonb,
        local_products jsonb DEFAULT '[]'::jsonb,
        destacados jsonb DEFAULT '[]'::jsonb,
        hospedaje_specs jsonb DEFAULT '[]'::jsonb,
        hospedaje_rules jsonb DEFAULT '[]'::jsonb,
        restaurante_specs text,
        created_at timestamp with time zone DEFAULT now()
      );
    `);
    console.log('Tabla public.experiences lista.');

    // Habilitar RLS
    console.log('Habilitando RLS y políticas...');
    await client.query(`
      ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
    `).catch(e => console.log('RLS ya habilitado o error menor:', e.message));

    // Crear política de lectura pública si no existe
    await client.query(`
      CREATE POLICY "Permitir lectura pública a cualquier usuario" 
        ON public.experiences FOR SELECT USING (true);
    `).catch(e => console.log('La política de lectura ya existe o error menor:', e.message));

    // Crear política de escritura completa para usuarios autenticados
    await client.query(`
      CREATE POLICY "Permitir escritura completa a usuarios autenticados" 
        ON public.experiences FOR ALL TO authenticated USING (true);
    `).catch(e => console.log('La política de escritura ya existe o error menor:', e.message));

    // 2. Comprobar registros
    const countRes = await client.query('SELECT COUNT(*) FROM public.experiences');
    const count = parseInt(countRes.rows[0].count, 10);
    console.log(`La tabla experiencias tiene actualmente ${count} registros.`);

    if (count === 0) {
      console.log('Cargando experiencias iniciales...');
      for (const exp of EXPERIENCES) {
        const dbRow = mapExperienceToDatabase(exp);
        console.log(`Insertando experiencia: ${dbRow.title} (${dbRow.id})...`);
        
        await client.query(`
          INSERT INTO public.experiences (
            id, title, subtitle, category_badge, booking_price, location, lat, lng,
            image_urls, genre, video_url, stats, para_gancho, body_narrative,
            amenities, host, testimonials, ambient_color, description, highlights,
            duration, capacity, menu, atractivo_details, local_products, destacados,
            hospedaje_specs, hospedaje_rules, restaurante_specs
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17,
            $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29
          )
        `, [
          dbRow.id, dbRow.title, dbRow.subtitle, dbRow.category_badge, dbRow.booking_price,
          dbRow.location, dbRow.lat, dbRow.lng, JSON.stringify(dbRow.image_urls), dbRow.genre,
          dbRow.video_url, JSON.stringify(dbRow.stats), dbRow.para_gancho, JSON.stringify(dbRow.body_narrative),
          JSON.stringify(dbRow.amenities), JSON.stringify(dbRow.host), JSON.stringify(dbRow.testimonials),
          dbRow.ambient_color, dbRow.description, JSON.stringify(dbRow.highlights), dbRow.duration,
          dbRow.capacity, dbRow.menu ? JSON.stringify(dbRow.menu) : null,
          dbRow.atractivo_details ? JSON.stringify(dbRow.atractivo_details) : null,
          dbRow.local_products ? JSON.stringify(dbRow.local_products) : null,
          dbRow.destacados ? JSON.stringify(dbRow.destacados) : null,
          dbRow.hospedaje_specs ? JSON.stringify(dbRow.hospedaje_specs) : null,
          dbRow.hospedaje_rules ? JSON.stringify(dbRow.hospedaje_rules) : null,
          dbRow.restaurante_specs
        ]);
      }
      console.log('Todas las experiencias iniciales insertadas con éxito.');
    } else {
      console.log('Saltando la inserción inicial, ya existen datos.');
    }

  } catch (err: any) {
    console.error('Error durante la ejecución del script SQL:', err.message);
  } finally {
    await client.end();
    console.log('Conexión cerrada.');
  }
}

run();
