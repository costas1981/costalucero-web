import fs from 'fs';

const content = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');
const lines = content.split('\n');

console.log('=== BUSCANDO BLOB / PREVIEW ===');
lines.forEach((line, i) => {
  if (line.includes('createObjectURL') || line.includes('revokeObjectURL') || line.includes('blob') || line.includes('File') || line.includes('videoUrl')) {
    if (line.length < 150) {
      console.log(`${i + 1}: ${line.trim()}`);
    } else {
      console.log(`${i + 1}: ${line.trim().substring(0, 140)}...`);
    }
  }
});
