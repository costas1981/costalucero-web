import { createClient } from '@supabase/supabase-js';
import { EXPERIENCES } from './packages/shared/src/data';
import { mapExperienceToDatabase } from './packages/shared/src/types';

const supabaseUrl = 'https://zfvstgeronhurqhdfvna.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmdnN0Z2Vyb25odXJxaGRmdm5hIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MDYyOTgzNCwiZXhwIjoyMDk2MjA1ODM0fQ.HDUhZUoZLF8ujRooHtH877vyVT_Or9tRd3XlOzxO81k';

const INITIAL_LEADS = [
  { id: 'lead-1', name: 'Sebastian Wagner', origin: 'Múnich, Alemania', target_experience: 'Domo de Vidrio Abisal', value_score: 9.8, stage: 'explorer', notes: 'Sintonía vegetal, consulta por tinas calientes volcánicas.' },
  { id: 'lead-2', name: 'Emma Watson', origin: 'San Francisco, USA', target_experience: 'Mirador del Bosque de Niebla', value_score: 8.9, stage: 'chat', notes: 'Interés en observación estelar e integración forestal pasiva.' },
  { id: 'lead-3', name: 'Rodrigo Larraín', origin: 'Santiago, Chile', target_experience: 'Cocina Ancestral del Bambú', value_score: 9.2, stage: 'process', notes: 'Pregunta por acústicas ceremoniales del cacao y fechas en Julio.' },
  { id: 'lead-4', name: 'Amélie Dupont', origin: 'París, Francia', target_experience: 'Taller de Cerámica Terrena', value_score: 9.5, stage: 'confirmed', notes: 'Reserva pagada. Solicita astronomía profunda.' },
  { id: 'lead-5', name: 'Alvaro Sanz', origin: 'Madrid, España', target_experience: 'Domo de Vidrio Abisal', value_score: 7.8, stage: 'explorer', notes: 'Buscando desconexión extrema de 5 noches.' },
  { id: 'lead-6', name: 'Yuki Takahashi', origin: 'Tokio, Japón', target_experience: 'Mirador del Bosque de Niebla', value_score: 8.5, stage: 'chat', notes: 'Envió ping de consulta sobre iCal y disponibilidad.' }
];

const INITIAL_RESERVAS = [
  { id: 'res-001', guest_name: 'Amélie Dupont', guest_email: 'amelie@lumiere.fr', guest_origin: 'París, Francia', experience: 'Domo de Vidrio Abisal', experience_id: 'abisal-domo', check_in: '18 Jun', check_out: '21 Jun', nights: 3, total: '$1,200 USD', canal: 'Directo', status: 'confirmada' },
  { id: 'res-002', guest_name: 'Tomasz Kovacs', guest_email: 'tkovacs@photo.pl', guest_origin: 'Varsovia, Polonia', experience: 'Mirador del Bosque de Niebla', experience_id: 'santuario-niebla', check_in: '03 Jun', check_out: '06 Jun', nights: 3, total: '$1,350 USD', canal: 'WhatsApp', status: 'checkin-hoy' },
  { id: 'res-003', guest_name: 'Clara Mendizábal', guest_email: 'clara.m@regenera.co', guest_origin: 'Medellín, Colombia', experience: 'Domo de Vidrio Abisal', experience_id: 'abisal-domo', check_in: '01 Jun', check_out: '03 Jun', nights: 2, total: '$800 USD', canal: 'Directo', status: 'completada' },
  { id: 'res-004', guest_name: 'Aria Sterling', guest_email: 'aria@soundhealer.uk', guest_origin: 'Londres, UK', experience: 'Cocina Ancestral del Bambú', experience_id: 'nido-bambu', check_in: '08 Jun', check_out: '11 Jun', nights: 3, total: '$1,260 USD', canal: 'iCal', status: 'pendiente' },
  { id: 'res-005', guest_name: 'Rodrigo Larraín', guest_email: 'rodrigo@contemplar.cl', guest_origin: 'Santiago, Chile', experience: 'Cocina Ancestral del Bambú', experience_id: 'nido-bambu', check_in: '25 Jun', check_out: '28 Jun', nights: 3, total: '$1,800 USD', canal: 'Directo', status: 'pendiente' },
  { id: 'res-006', guest_name: 'Liam Vance', guest_email: 'lvance@cosmos.edu', guest_origin: 'Boston, USA', experience: 'Taller de Cerámica Terrena', experience_id: 'faro-cosmos', check_in: '14 Jun', check_out: '17 Jun', nights: 3, total: '$1,500 USD', canal: 'Referido', status: 'cancelada' },
  { id: 'res-007', guest_name: 'Valeria Russo', guest_email: 'vrusso@arte.it', guest_origin: 'Roma, Italia', experience: 'Taller de Cerámica Terrena', experience_id: 'faro-cosmos', check_in: '06 Jun', check_out: '06 Jun', nights: 1, total: '$120 USD', canal: 'WhatsApp', status: 'checkout-hoy' },
  { id: 'res-008', guest_name: 'Jean-Luc Dupont', guest_email: 'jl@ecologie.fr', guest_origin: 'Lyon, Francia', experience: 'Domo de Vidrio Abisal', experience_id: 'abisal-domo', check_in: '20 Jun', check_out: '24 Jun', nights: 4, total: '$1,600 USD', canal: 'Directo', status: 'confirmada' }
];

async function run() {
  console.log('Iniciando cliente Supabase a través de API HTTP...');
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  console.log('Comprobando existencia de tablas...');
  
  // Consultas de validación
  const checkExperiences = await supabase.from('experiences').select('id').limit(1);
  const checkLeads = await supabase.from('leads').select('id').limit(1);
  const checkReservas = await supabase.from('reservas').select('id').limit(1);

  const missingTables: string[] = [];
  if (checkExperiences.error && (checkExperiences.error.message.includes('does not exist') || checkExperiences.error.code === 'PGRST205')) {
    missingTables.push('experiences');
  }
  if (checkLeads.error && (checkLeads.error.message.includes('does not exist') || checkLeads.error.code === 'PGRST205')) {
    missingTables.push('leads');
  }
  if (checkReservas.error && (checkReservas.error.message.includes('does not exist') || checkReservas.error.code === 'PGRST205')) {
    missingTables.push('reservas');
  }

  if (missingTables.length > 0) {
    console.log('\n=========================================');
    console.log(`IMPORTANTE: Faltan las siguientes tablas en la base de datos de Supabase: ${missingTables.join(', ')}.`);
    console.log('Debes crearlas en el SQL Editor de tu panel de Supabase en la nube:');
    console.log('https://supabase.com/dashboard/project/zfvstgeronhurqhdfvna/sql/new');
    console.log('\nUsa el siguiente script SQL para crear las tablas y configurar sus políticas RLS:\n');
    console.log(`
-- 1. Tabla de Experiencias (Fichas)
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

ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir lectura pública a cualquier usuario" 
  ON public.experiences FOR SELECT USING (true);

CREATE POLICY "Permitir escritura completa a usuarios autenticados" 
  ON public.experiences FOR ALL TO authenticated USING (true);

-- 2. Tabla de Leads (CRM Kanban)
CREATE TABLE IF NOT EXISTS public.leads (
  id text PRIMARY KEY,
  name text NOT NULL,
  origin text NOT NULL,
  target_experience text NOT NULL,
  value_score double precision NOT NULL,
  stage text NOT NULL CHECK (stage IN ('explorer', 'chat', 'process', 'confirmed')),
  notes text,
  created_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir acceso completo a usuarios autenticados" 
  ON public.leads FOR ALL TO authenticated USING (true);

-- 3. Tabla de Reservas
CREATE TABLE IF NOT EXISTS public.reservas (
  id text PRIMARY KEY,
  guest_name text NOT NULL,
  guest_email text NOT NULL,
  guest_origin text NOT NULL,
  experience text NOT NULL,
  experience_id text NOT NULL,
  check_in text NOT NULL,
  check_out text NOT NULL,
  nights integer NOT NULL,
  total text NOT NULL,
  canal text NOT NULL CHECK (canal IN ('Directo', 'iCal', 'WhatsApp', 'Referido')),
  status text NOT NULL CHECK (status IN ('pendiente', 'confirmada', 'checkin-hoy', 'checkout-hoy', 'cancelada', 'completada')),
  created_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.reservas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir acceso completo a usuarios autenticados" 
  ON public.reservas FOR ALL TO authenticated USING (true);
    `);
    console.log('=========================================\n');
    return;
  }

  console.log('Todas las tablas relacionales requeridas existen en Supabase.');

  // --- SEED DE EXPERIENCIAS ---
  const { data: expData } = await supabase.from('experiences').select('id');
  if (expData && expData.length === 0) {
    console.log('Cargando experiencias iniciales a través de la API REST...');
    for (const exp of EXPERIENCES) {
      const dbRow = mapExperienceToDatabase(exp);
      console.log(`Insertando experiencia: ${dbRow.title} (${dbRow.id})...`);
      const { error: insertErr } = await supabase.from('experiences').insert(dbRow);
      if (insertErr) console.error(`Error al insertar ${dbRow.id}:`, insertErr.message);
    }
  } else {
    console.log('La tabla "experiences" ya contiene datos, saltando seed.');
  }

  // --- SEED DE LEADS ---
  const { data: leadData } = await supabase.from('leads').select('id');
  if (leadData && leadData.length === 0) {
    console.log('Cargando leads iniciales a través de la API REST...');
    for (const lead of INITIAL_LEADS) {
      console.log(`Insertando lead: ${lead.name} (${lead.id})...`);
      const { error: insertErr } = await supabase.from('leads').insert(lead);
      if (insertErr) console.error(`Error al insertar lead ${lead.id}:`, insertErr.message);
    }
  } else {
    console.log('La tabla "leads" ya contiene datos, saltando seed.');
  }

  // --- SEED DE RESERVAS ---
  const { data: resData } = await supabase.from('reservas').select('id');
  if (resData && resData.length === 0) {
    console.log('Cargando reservas iniciales a través de la API REST...');
    for (const res of INITIAL_RESERVAS) {
      console.log(`Insertando reserva de: ${res.guest_name} (${res.id})...`);
      const { error: insertErr } = await supabase.from('reservas').insert(res);
      if (insertErr) console.error(`Error al insertar reserva ${res.id}:`, insertErr.message);
    }
  } else {
    console.log('La tabla "reservas" ya contiene datos, saltando seed.');
  }

  // --- CREAR USUARIO DE GUARDIA ---
  console.log('Comprobando / Creando usuario de Guardia para el Admin Dashboard...');
  const adminEmail = 'guardia@costalucro.com';
  const adminPassword = 'costalucro2026';

  const { data: userRes, error: userErr } = await supabase.auth.admin.createUser({
    email: adminEmail,
    password: adminPassword,
    email_confirm: true
  });

  if (userErr) {
    if (userErr.message.includes('already exists') || userErr.message.includes('already registered')) {
      console.log(`El usuario ${adminEmail} ya existe, listo para iniciar sesión.`);
    } else {
      console.warn('Advertencia al crear usuario administrador:', userErr.message);
    }
  } else {
    console.log(`\n=========================================`);
    console.log(`¡USUARIO ADMINISTRADOR CREADO CON ÉXITO!`);
    console.log(`Email: ${adminEmail}`);
    console.log(`Contraseña: ${adminPassword}`);
    console.log(`=========================================\n`);
  }

  console.log('Inicialización HTTP y carga de seeds completada con éxito.');
}

run();
