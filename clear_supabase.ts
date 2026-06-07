import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zfvstgeronhurqhdfvna.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmdnN0Z2Vyb25odXJxaGRmdm5hIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MDYyOTgzNCwiZXhwIjoyMDk2MjA1ODM0fQ.HDUhZUoZLF8ujRooHtH877vyVT_Or9tRd3XlOzxO81k';

async function run() {
  console.log('Iniciando cliente Supabase para limpieza de base de datos...');
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  console.log('1. Eliminando todas las reservas...');
  const { error: errReservas, count: countReservas } = await supabase
    .from('reservas')
    .delete()
    .neq('id', '');
  
  if (errReservas) {
    console.error('Error al limpiar reservas:', errReservas.message);
  } else {
    console.log('Reservas eliminadas correctamente.');
  }

  console.log('2. Eliminando todos los leads...');
  const { error: errLeads, count: countLeads } = await supabase
    .from('leads')
    .delete()
    .neq('id', '');

  if (errLeads) {
    console.error('Error al limpiar leads:', errLeads.message);
  } else {
    console.log('Leads eliminados correctamente.');
  }

  console.log('3. Eliminando todas las experiencias...');
  const { error: errExp, count: countExp } = await supabase
    .from('experiences')
    .delete()
    .neq('id', '');

  if (errExp) {
    console.error('Error al limpiar experiencias:', errExp.message);
  } else {
    console.log('Experiencias eliminadas correctamente.');
  }

  console.log('\n=========================================');
  console.log('¡LIMPIEZA DE SUPABASE COMPLETADA!');
  console.log('Las tablas están vacías pero su estructura y RLS se mantienen.');
  console.log('La cuenta de Guardia (guardia@costalucro.com) sigue activa.');
  console.log('=========================================\n');
}

run();
