import fs from 'fs';

const content = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');
const lines = content.split('\n');

console.log('=== BUSCANDO SUBIDA DE ARCHIVOS ===');
lines.forEach((line, i) => {
  if (line.includes('upload') || line.includes('Upload') || line.includes('/api/')) {
    console.log(`${i + 1}: ${line.trim()}`);
  }
});
