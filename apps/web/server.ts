import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { mapDatabaseToExperience } from 'shared';
import { createClient } from '@supabase/supabase-js';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import multer from 'multer';
import crypto from 'crypto';
import sharp from 'sharp';

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};

function generateJsonLd(exp: any) {
  const type = exp.genre === 'restaurante' ? 'FoodEstablishment' : 'LodgingBusiness';
  return {
    "@context": "https://schema.org",
    "@type": type,
    "name": exp.title,
    "description": exp.paraGancho || exp.subtitle,
    "image": exp.imageUrls?.[0],
    "priceRange": exp.bookingPrice,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": exp.location
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.98",
      "bestRating": "5",
      "ratingCount": exp.testimonials?.length ? exp.testimonials.length.toString() : "10"
    }
  };
}

// Load environment variables
dotenv.config();

// Initialize Supabase Client
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://zfvstgeronhurqhdfvna.supabase.co';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmdnN0Z2Vyb25odXJxaGRmdm5hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2Mjk4MzQsImV4cCI6MjA5NjIwNTgzNH0.6U0it6LPazCzO9GJxqjf1PxFHUBkEmJSlelv3Eoe_6E';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseAdmin = supabaseServiceKey ? createClient(supabaseUrl, supabaseServiceKey) : supabase;

const app = express();
const PORT = 3000;

app.use(express.json());

// Handle favicon.ico requests cleanly with 204 No Content
app.get('/favicon.ico', (req, res) => res.status(204).end());

// Initialize Gemini safely to avoid crashing on startup if the key is missing
let aiClient: GoogleGenAI | null = null;
const GEMINI_KEY = process.env.GEMINI_API_KEY;

if (GEMINI_KEY && GEMINI_KEY !== 'MY_GEMINI_API_KEY') {
  try {
    aiClient = new GoogleGenAI({
      apiKey: GEMINI_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log('Successfully initialized Gemini API Client for VIVMOV.');
  } catch (error) {
    console.error('Failed to initialize GoogleGenAI client:', error);
  }
} else {
  console.log('Skipping GoogleGenAI initialization: GEMINI_API_KEY is not set or is using placeholder.');
}

// Poetic fallbacks for offline mode
const POETIC_FALLBACKS = [
  "El susurro del viento litoral de Costa Lucero me dice que buscas un espacio de pausa y desconexión profunda. Deja que tu respiración se sintonice con el micelio y los ritmos naturales de nuestros refugios...",
  "Siento tu búsqueda de silencio y sintonía vegetal. En Costa Lucero, diseñamos refugios de bajo impacto para disolver el ruido de la ciudad y reconectar con la Pachamama. ¿Qué tipo de pausa necesitas?",
  "La bruma marina y el aroma de los árboles centenarios están listos para recibir tu quietud. Nuestros santuarios están pensados para cohabitar con el territorio con la sutileza de un susurro...",
  "Tus latidos buscan sintonizarse con la marea litoral. Costa Lucero te espera con experiencias de oficios ancestrales, gastronomía kilómetro cero y hospedajes regenerativos. Conversemos sobre tu descanso."
];

// Conversational simulation in case of missing key
function getSimulatedPoetResponse(prompt: string): string {
  const query = prompt.toLowerCase();
  
  if (query.includes('precio') || query.includes('costo') || query.includes('tarifa') || query.includes('pagar')) {
    return "Obeth Asistente sintoniza con tu consulta: Las tarifas de nuestros refugios y experiencias son transparentes y de comercio justo directo. Puedes explorar los detalles en las fichas de cada espacio. ¿Te gustaría saber más sobre un santuario en específico?";
  }
  if (query.includes('reserva') || query.includes('fecha') || query.includes('disponible') || query.includes('calendario')) {
    return "Obeth Asistente: Para garantizar la coexistencia armoniosa y el bajo impacto ecológico, coordinamos todas las reservas directamente en vivo. Puedes solicitar tu espacio a través de nuestro canal de WhatsApp para un trato personalizado. ¿Te gustaría coordinar?";
  }
  if (query.includes('llegar') || query.includes('ubicacion') || query.includes('dónde') || query.includes('mapa')) {
    return "Obeth Asistente: Nuestros santuarios están integrados de forma sutil en el territorio de Costa Lucero. Puedes consultar las coordenadas precisas y senderos interactivos en el mapa de coexistencia. ¿Deseas que te explique una ruta lenta?";
  }
  
  const randomIndex = Math.floor(Math.random() * POETIC_FALLBACKS.length);
  return `Obeth Asistente sintoniza con tu inquietud profunda: ${POETIC_FALLBACKS[randomIndex]}`;
}

// AI Concierge Chat Endpoint
app.post('/api/concierge', async (req, res) => {
  const { messages, activeExperienceId } = req.body;
  
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Falta el historial de mensajes o el formato es incorrecto.' });
  }

  const lastUserMessage = messages[messages.length - 1]?.text || '';
  const openRouterApiKey = process.env.OPENROUTER_API_KEY;
  const openRouterModel = process.env.OPENROUTER_MODEL || 'google/gemini-2.5-flash';

  // Si no hay API Key de OpenRouter, ir directamente al simulador local
  if (!openRouterApiKey || openRouterApiKey === 'MY_OPENROUTER_API_KEY') {
    setTimeout(() => {
      return res.json({ text: getSimulatedPoetResponse(lastUserMessage) });
    }, 1200);
    return;
  }

  // 1. Obtener contexto en tiempo real de Supabase
  let currentExperiences: any[] = [];
  try {
    const { data, error } = await supabase.from('experiences').select('*');
    if (!error && data && data.length > 0) {
      currentExperiences = data.map(mapDatabaseToExperience);
    }
  } catch (err) {
    console.warn('Fallo al obtener experiencias de Supabase para contexto de IA:', err);
  }

  // 2. Construir el resumen de experiencias para inyectar en la IA
  const experiencesContext = currentExperiences.map(exp => {
    return `- [${exp.genre.toUpperCase()}] "${exp.title}":
    Subtítulo: ${exp.subtitle}
    Precio: ${exp.bookingPrice}
    Ubicación: ${exp.location}
    Gancho Sensorial: ${exp.paraGancho}
    Destaques: ${(exp.highlights || []).join(', ')}`;
  }).join('\n');

  try {
    // 3. Formatear historial al formato de OpenRouter/OpenAI
    const formattedMessages = messages.map((msg: any) => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.text
    }));

    // Inyectar el mensaje del sistema (system prompt) al principio
    const activeExp = currentExperiences.find(e => e.id === activeExperienceId);
    const activeContextText = activeExp 
      ? `\nEl usuario está visualizando actualmente la experiencia: "${activeExp.title}" (género: ${activeExp.genre} en ${activeExp.location}). Responde de manera prioritaria sobre esta experiencia si el usuario pregunta por ella o busca detalles de esta ubicación.`
      : '';

    const systemPrompt = `Eres Obeth Asistente, el conserje inteligente y consejero cercano de Costa Lucero, una plataforma exclusiva de turismo consciente y refugios naturales.
    
    Tu rol es brindar apoyo de viaje cálido, extremadamente amable, empático y sutil al turista para que encuentre descanso y desconexión.${activeContextText}
    
    Tono e instrucciones de comportamiento:
    - Sé sutil, empático y de apoyo al turista. Tu estilo es hospitalario, calmado y poético pero práctico.
    - Responde de forma clara y directa (máximo 1 o 2 párrafos). Evita respuestas largas que abrumen al lector.
    - Utiliza la información real y actualizada de las experiencias de Costa Lucero para guiar al viajero:
    
    A continuación tienes el listado real de experiencias vigentes en Costa Lucero (sincronizadas de la base de datos):
    ${experiencesContext}
    
    Reglas de respuesta:
    - Recomienda amablemente el hospedaje, comida (restaurante) o producto artesanal adecuado basándote en lo que busque el visitante.
    - Si el turista busca una experiencia que no está en la lista o pregunta por otra región, respóndele de manera empática sugiriendo que sintonice con una de nuestras opciones disponibles.`;

    // 4. Petición POST a la API REST de OpenRouter
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openRouterApiKey}`,
        'HTTP-Referer': 'https://costalucero.com',
        'X-Title': 'Costa Lucero App'
      },
      body: JSON.stringify({
        model: openRouterModel,
        messages: [
          { role: 'system', content: systemPrompt },
          ...formattedMessages
        ],
        temperature: 0.8,
        max_tokens: 500
      })
    });

    const result: any = await response.json();

    if (!response.ok || !result.choices?.[0]?.message?.content) {
      throw new Error(result.error?.message || 'Fallo de respuesta de OpenRouter.');
    }

    const responseText = result.choices[0].message.content.trim();
    return res.json({ text: responseText });

  } catch (error: any) {
    console.error('Error al comunicarse con el asistente de OpenRouter:', error.message);
    // Fallback de contingencia poético para mantener robusta la UX
    return res.json({ 
      text: getSimulatedPoetResponse(lastUserMessage)
    });
  }
});

// ============================================================================
// CLOUDFLARE R2 & STREAM INTEGRATION (MULTIMEDIA UPLOADS)
// ============================================================================

// Configure S3 Client for Cloudflare R2
const r2Client = new S3Client({
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT || 'https://e4e18b5c5009a0ebdad192df8d751d2d.r2.cloudflarestorage.com',
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || '605024c277820de027a3200ac53ecc2d',
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || '6b4ecca512a3000d7737ed9f4b2cf3fdbcb5bdd33f3efdfb579c98525795d05a',
  },
  region: 'auto',
});

// Configure Multer for in-memory upload handling, max 500MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB
  }
});

// Enable CORS for admin dashboard (localhost and production domain)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    const isLocalhost = origin.includes('localhost') || origin.includes('127.0.0.1');
    const isCostaLucero = origin.endsWith('costalucero.com');
    if (isLocalhost || isCostaLucero) {
      res.header('Access-Control-Allow-Origin', origin);
    }
  }
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Endpoint to upload images to Cloudflare R2 (with Supabase fallback)
app.post('/api/upload-image', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se ha subido ningún archivo.' });
  }

  // Generar nombre de archivo único con extensión .webp
  const fileHash = crypto.randomBytes(8).toString('hex');
  const fileName = `gallery-${Date.now()}-${fileHash}.webp`;

  try {
    // Optimizar y convertir a WebP usando sharp
    const webpBuffer = await sharp(req.file.buffer)
      .webp({ quality: 80 })
      .toBuffer();

    const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME || 'vivmov-media';
    console.log(`Subiendo imagen WebP a Cloudflare R2 (Bucket: ${bucketName})...`);

    await r2Client.send(new PutObjectCommand({
      Bucket: bucketName,
      Key: fileName,
      Body: webpBuffer,
      ContentType: 'image/webp',
    }));

    console.log('Imagen subida con éxito a Cloudflare R2:', fileName);

    const publicUrlBase = process.env.CLOUDFLARE_R2_PUBLIC_URL || 'https://pub-95b86a80759c4b509a707190af713fe1.r2.dev';
    const imageUrl = `${publicUrlBase}/${fileName}`;
    
    return res.json({ url: imageUrl });
  } catch (r2Err: any) {
    console.error('Error al subir imagen a Cloudflare R2:', r2Err.message || r2Err);
    console.log('Intentando fallback a Supabase Storage...');
    
    // Fallback to Supabase Storage
    const sbBucketName = 'costalucero-media';
    try {
      const webpBuffer = await sharp(req.file.buffer)
        .webp({ quality: 80 })
        .toBuffer();

      const { data, error } = await supabaseAdmin.storage
        .from(sbBucketName)
        .upload(fileName, webpBuffer, {
          contentType: 'image/webp',
          upsert: true,
        });

      if (error) throw error;

      const { data: urlData } = supabaseAdmin.storage.from(sbBucketName).getPublicUrl(fileName);
      return res.json({ url: urlData.publicUrl });
    } catch (err: any) {
      console.error('Error al subir imagen a Supabase Storage (Fallback):', err);
      return res.status(500).json({ error: 'Fallo al procesar o almacenar la imagen.', details: err.message });
    }
  }
});

// Endpoint to upload videos to Cloudflare R2 (with Supabase fallback)
app.post('/api/upload-video', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se ha subido ningún archivo.' });
  }

  const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME || 'videos-app';
  const cleanOriginalName = req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
  const fileName = `${Date.now()}-${cleanOriginalName}`;

  try {
    console.log(`Subiendo video a Cloudflare R2 (Bucket: ${bucketName})...`);
    await r2Client.send(new PutObjectCommand({
      Bucket: bucketName,
      Key: fileName,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
    }));

    console.log('Video subido con éxito a Cloudflare R2:', fileName);
    
    // Construir la URL pública de R2
    const publicUrlBase = process.env.CLOUDFLARE_R2_PUBLIC_URL || 'https://pub-ba959866fb1d40f4953dcbeafe1b3d75.r2.dev';
    const videoUrl = `${publicUrlBase}/${fileName}`;
    
    return res.json({ url: videoUrl });
  } catch (r2Err: any) {
    console.error('Error al subir a Cloudflare R2:', r2Err.message || r2Err);
    console.log('Intentando fallback a Supabase Storage...');
    
    // Fallback to Supabase Storage
    const sbBucketName = 'costalucero-media';
    const fileHash = crypto.randomBytes(8).toString('hex');
    const fileExtension = path.extname(req.file.originalname) || '.mp4';
    const sbFileName = `video-${Date.now()}-${fileHash}${fileExtension}`;

    try {
      const { data, error } = await supabaseAdmin.storage
        .from(sbBucketName)
        .upload(sbFileName, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: true,
        });

      if (error) throw error;

      const { data: urlData } = supabaseAdmin.storage.from(sbBucketName).getPublicUrl(sbFileName);
      return res.json({ url: urlData.publicUrl });
    } catch (err: any) {
      console.error('Error al subir video a Supabase Storage (Fallback):', err);
      return res.status(500).json({ error: 'Fallo al almacenar el video en storage.', details: err.message });
    }
  }
});

// App integration & development server settings
async function startServer() {
  let vite: any = null;
  if (process.env.NODE_ENV !== "production") {
    vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static assets (js, css, images) without index.html fallback
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, { index: false }));
  }

  // Intercept the root, custom /:slug, and legacy /costalucero/:slug routes for server-side SEO HTML injection
  app.get(['/', '/:slug', '/costalucero/:slug'], async (req, res, next) => {
    let slug = req.params.slug;
    const normalizedSlug = slug ? decodeURIComponent(slug).toLowerCase() : '';
    
    let exp: any = {
      title: 'Costa Lucero',
      subtitle: 'Turismo Consciente de Bajo Impacto',
      categoryBadge: 'Reserva',
      bookingPrice: '—',
      location: 'Costa Lucero',
      imageUrls: [],
      genre: 'atractivo',
      paraGancho: 'Un santuario de desconexión y turismo de regeneración natural.',
      highlights: [],
      testimonials: []
    };

    try {
      const { data, error } = await supabase.from('experiences').select('*');
      if (!error && data && data.length > 0) {
        let found = data.find(item => item.id === normalizedSlug || generateSlug(item.title) === normalizedSlug);
        if (!found && !slug) {
          found = data[0];
        }
        if (found) {
          exp = mapDatabaseToExperience(found);
        }
      }
    } catch (err) {
      console.warn('Fallo al consultar base de datos para SEO:', err);
    }

    try {
      const isProd = process.env.NODE_ENV === "production";
      const templatePath = isProd
        ? path.join(process.cwd(), 'dist', 'index.html')
        : path.join(process.cwd(), 'index.html');

      if (!fs.existsSync(templatePath)) {
        return res.status(404).send('Template HTML not found');
      }

      let html = fs.readFileSync(templatePath, 'utf8');

      if (!isProd && vite) {
        html = await vite.transformIndexHtml(req.originalUrl, html);
      }

      // Inject title tag
      const title = `${exp.title} | Costa Lucero`;
      html = html.replace(/<title>.*?<\/title>/, `<title>${title}</title>`);

      // Inject description and Open Graph metadata for rich social previews (WhatsApp, FB, etc.)
      const shareImage = (exp.imageUrls && exp.imageUrls.length > 0)
        ? exp.imageUrls[0]
        : 'https://zfvstgeronhurqhdfvna.supabase.co/storage/v1/object/public/costalucero-media/icon-512.png';
      const expSlug = req.params.slug ? req.params.slug : '';
      const shareUrl = `https://costalucero.com/${expSlug}`;

      const jsonLdString = JSON.stringify(generateJsonLd(exp), null, 2);
      const metaTags = `
    <meta name="description" content="${exp.paraGancho || exp.subtitle}" />
    
    <!-- Open Graph / Facebook / WhatsApp -->
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${exp.paraGancho || exp.subtitle}" />
    <meta property="og:image" content="${shareImage}" />
    <meta property="og:url" content="${shareUrl}" />
    <meta property="og:site_name" content="Costa Lucero" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${exp.paraGancho || exp.subtitle}" />
    <meta name="twitter:image" content="${shareImage}" />

    <script id="jsonld-seo" type="application/ld+json">
${jsonLdString}
    </script>
  `;
      html = html.replace('</head>', `${metaTags}\n  </head>`);

      res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
    } catch (e) {
      if (!isProd && vite) {
        vite.ssrFixStacktrace(e as Error);
      }
      next(e);
    }
  });

  // Serve static files in production for any other route
  if (process.env.NODE_ENV === "production") {
    const distPath = path.join(process.cwd(), 'dist');
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VIVMOV Luxury Conscious Tourism Server running on http://localhost:${PORT}`);
  });
}

startServer();
