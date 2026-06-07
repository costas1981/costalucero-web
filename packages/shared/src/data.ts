import { Experience } from './types';

export const EXPERIENCES: Experience[] = [
  {
    id: 'abisal-domo',
    title: 'Domo de Vidrio Abisal',
    subtitle: 'Lujo biófilo de bajo impacto sobre los fiordos templados',
    categoryBadge: 'Bioconstrucción',
    bookingPrice: '$400 USD / noche',
    location: 'Patagonia Austral, Chile',
    lat: -46.60,
    lng: -74.15,
    imageUrls: [
      'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&q=80&w=1200'
    ],
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-cozy-cabin-in-the-forest-with-warm-lights-40173-large.mp4',
    genre: 'hospedaje',
    stats: {
      capacity: 'Solo 2 huéspedes',
      rooms: '1 Domo de Vidrio',
      beds: '1 Lecho King de Hilo',
      minNights: '3 Noches mín.'
    },
    paraGancho: 'El susurro húmedo de los alerces milenarios inicia un rito de sintonía vegetal profunda y de descompresión absoluta.',
    bodyNarrative: [
      'Estructurado enteramente con maderas nativas caídas de forma natural y un imponente acristalamiento panorámico de alta tecnología bioclimática, este domo representa la cumbre de la bioconstrucción abisal. El habitáculo se mimetiza con la corteza vegetal húmeda y el micelio del sotobosque virgen, suspendiendo al visitante sobre los fiordos templados de la Patagonia.',
      'Al habitar el domo, los ritmos urbanos se disuelven ante el pulso constante de las aguas que alimentan las tinas exteriores de piedra volcánica. Las texturas minerales crudas de la roca patagónica y el aroma sutil de los aceites esenciales de ciprés curan el desgaste mental, propiciando una inmersión regenerativa genuina.'
    ],
    amenities: [
      {
        iconName: 'Droplets',
        title: 'Baño Termal Mineral',
        description: 'Aguas calientes ricas en silicio filtradas de manera circular por capas de roca volcánica.'
      },
      {
        iconName: 'Trees',
        title: 'Baño de Bosque Guiado',
        description: 'Ruta contemplativa de sintonía sensorial para conectar con el pulso biológico de alerces milenarios.'
      },
      {
        iconName: 'Compass',
        title: 'Cúpula Estelar Acristalada',
        description: 'Bóveda transparente optimizada para contemplar la inmensidad del cielo austral sin contaminación.'
      }
    ],
    host: {
      name: 'Lucía COSTA LUCERO',
      yearsPreserving: '3 Años Preservando',
      philosophy: 'Preservar no es aislar la naturaleza con miedo; es aprender a habitar sus ciclos con la delicadeza de un susurro respetuoso.',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
      verifiedTitle: 'CUSTODIA RESPONSABLE • SELLO COSTA LUCERO'
    },
    testimonials: [
      {
        id: 'rev-1',
        name: 'Clara Mendizábal',
        author: 'Clara Mendizábal',
        role: 'Diseñadora Regenerativa',
        text: 'Un absoluto portal al bienestar. Sentí cómo mis biorritmos se sintonizaban de inmediato con el pulso del océano. Lucía es la simbiosis perfecta entre ciencia territorial y mística forestal.',
        comment: 'Un absoluto portal al bienestar. Sentí cómo mis biorritmos se sintonizaban...',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
        rating: 5,
        date: 'Mayo, 2026'
      },
      {
        id: 'rev-2',
        name: 'Jean-Luc Dupont',
        author: 'Jean-Luc Dupont',
        role: 'Ecólogo de Sistemas',
        text: 'La restauración ecológica de este humilde domo es palpable. No hay mejor forma de vivenciar la cohabitación respetuosa con ecosistemas marinos protegidos. Un descanso inolvidable.',
        comment: 'La restauración ecológica de este humilde domo es palpable...',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100',
        rating: 5,
        date: 'Abril, 2026'
      }
    ],
    ambientColor: 'rgba(17, 51, 42, 0.4)',
    description: 'Bajo el dosel de alerces milenarios y el sutil susurro de la lluvia patagónica, este domo representa la cumbre de la bioconstrucción abisal. Estructurado enteramente en maderas nativas caídas y acristalamiento panorámico, el refugio se mimetiza con la corteza vegetal húmeda.',
    highlights: [
      'Baño termal mineral rico en silicio circular',
      'Ruta contemplativa de baño de bosque profundo',
      'Cúpula estelar activa para la meditación celeste'
    ],
    duration: '4 Días / 3 Noches',
    capacity: 'Solo 2 huéspedes simultáneos'
  },
  {
    id: 'santuario-niebla',
    title: 'Mirador del Bosque de Niebla',
    subtitle: 'Nidos de observación suspendidos en la copa de guayabos sagrados',
    categoryBadge: 'Conservación Activa',
    bookingPrice: '$45 USD / persona',
    location: 'Monteverde, Costa Rica',
    lat: 10.27,
    lng: -84.82,
    imageUrls: [
      'https://images.unsplash.com/photo-1542401886-65d6c61db217?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=1200'
    ],
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-waterfall-in-forest-2213-large.mp4',
    genre: 'atractivo',
    stats: {
      capacity: 'Grupos reducidos',
      rooms: 'Senderos Ecológicos',
      beds: 'Guía Especializado',
      minNights: 'Reserva Diaria'
    },
    paraGancho: 'Emerger entre la bruma húmeda para contemplar el dosel donde el quetzal resguarda los secretos de la selva nubosa.',
    bodyNarrative: [
      'Ubicado en el corazón del Bosque Nuboso de Monteverde, este mirador y sistema de puentes rústicos suspendidos ofrece una perspectiva mágica del sotobosque. Diseñado con anclajes respetuosos que no dañan la corteza de los árboles centenarios, el recorrido te permite flotar literalmente sobre la neblina condensada.',
      'A través de caminatas de conexión profunda dirigidas por biólogos y botánicos locales, los visitantes descubren las orquídeas microscópicas y el ciclo vital del agua. Una experiencia sensorial que disuelve el egocentrismo humano en favor de la contemplación silenciosa de la biósfera.'
    ],
    amenities: [
      {
        iconName: 'Wind',
        title: 'Preservación Acústica',
        description: 'Un hábitat libre de ruidos electromagnéticos, insonorizado para propiciar el viaje interior.'
      },
      {
        iconName: 'Leaf',
        title: 'Senda de Biodiversidad',
        description: 'Observación directa de avifauna endémica y ecosistemas de helechos prehistóricos.'
      },
      {
        iconName: 'Sparkles',
        title: 'Plataforma Celeste',
        description: 'Área elevada para meditación con vistas panorámicas que colindan con la cordillera volcánica.'
      }
    ],
    host: {
      name: 'Mateo Beltrán',
      yearsPreserving: '4 Años Preservando',
      philosophy: 'Diseñar recorridos no es imponer una pasarela; es seguir el sendero natural que la selva ha trazado a través de los siglos.',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150',
      verifiedTitle: 'RESERVA CLIMÁTICA • SELLO COSTA LUCERO'
    },
    testimonials: [
      {
        id: 'rev-1',
        name: 'Tomasz Kovacs',
        author: 'Tomasz Kovacs',
        role: 'Fotógrafo Silvestre',
        text: 'Estar suspendido en la plataforma mientras la bruma te acaricia la piel es algo trascendental. Las cascadas secretas que revela Mateo son verdaderas joyas geológicas.',
        comment: 'Dormir suspendido sobre los fiordos entre la niebla...",',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100',
        rating: 4.9,
        date: 'Mayo, 2026'
      },
      {
        id: 'rev-2',
        name: 'Sienna Brooks',
        author: 'Sienna Brooks',
        role: 'Escritora Contemplativa',
        text: 'La desconexión acústica is total. El silencio es un elemento más que se respira aquí. La arquitectura pasiva y humilde diseñada por Mateo demuestra el respeto real por el bosque.',
        comment: 'La desconexión es total. El silencio es un elemento...',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100',
        rating: 5,
        date: 'Febrero, 2026'
      }
    ],
    ambientColor: 'rgba(207, 163, 96, 0.12)',
    description: 'Colgados sutilmente entre ramas de guayabos y bromelias sagradas, los Biocubos de cristal líquido ofrecen una perspectiva cenital del bosque nuboso. Las paredes cambian de opacidad de acuerdo a los ritmos de luz del día.',
    highlights: [
      'Aislamiento acústico absoluto en las copas',
      'Alimentación consciente kilómetro cero',
      'Sintonía corporal con lodo mineral y arcilla volcánica'
    ],
    duration: '3 Días / 2 Noches',
    capacity: 'Máximo 4 exploradores',
    atractivoDetails: {
      queContiene: [
        '3 puentes colgantes rústicos de tensión biófila suspendidos sobre bromelias salvajes.',
        'Plataformas rústicas elevadas en el dosel de guayabos gigantes prehistóricos.',
        'Un refugio o nido silente idóneo para ritos de meditación y respiración activa.',
        'Observatorio astronómico de alta montaña optimizado para contemplación de astros.'
      ],
      comoLlegarSteps: [
        'Senda Lenta: Desde el poblado principal de la reserva, avanzar 4.2 km hacia el portal septentrional por el sendero rústico de ripio.',
        'Nódulo de Registro: Reportarse con Mateo Beltrán en la cabina de madera. Por dictamen ecológico, no se autoriza el ingreso con botellas sintéticas de descarte.',
        'Paso Fisiológico: Transitar a pie el sendero botánico elevado durante aproximadamente 12 minutos.'
      ],
      sitiosCercanos: [
        'Cascada Secreta de las Dríades (a 15 min de caminata lenta)',
        'Sima de los Guácharos Ancestrales (a 30 min de marcha)',
        'Arboreto de Helechos Prehistóricos y Orquídeas (a 5 min)'
      ]
    }
  },
  {
    id: 'nido-bambu',
    title: 'Cocina Ancestral del Bambú',
    subtitle: 'Gastronomía de sintonía botánica cocida a las brasas de maderas caídas',
    categoryBadge: 'Kilómetro 0',
    bookingPrice: '$85 USD / cubierto',
    location: 'Valle Sagrado, Perú',
    lat: -13.30,
    lng: -72.10,
    imageUrls: [
      'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&q=80&w=1200'
    ],
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-pouring-hot-tea-into-a-cup-outdoors-43160-large.mp4',
    genre: 'restaurante',
    stats: {
      capacity: 'Límite 12 personas',
      rooms: 'Cocina de Fogón',
      beds: 'Menú Degustación',
      minNights: 'Reserva sintonizada'
    },
    paraGancho: 'Saborear infusiones medicinales silvestres y frutos de la tierra andina cocidos lentamente bajo las cenizas de un fogón sagrado.',
    bodyNarrative: [
      'Enclavado dentro de un magnífico anfiteatro natural construido artesanalmente con bambú gigante, este templo gastronómico redefine la conexión con el alimento. La cocina prescinde de gas y electricidad; todo es transformado mediante la combustión lenta de maderas nativas caídas de forma natural.',
      'El despertar del paladar comienza con la ceremonia de Cacao Criollo puro de la Amazonía andina, seguido de raíces recolectadas por agricultores locales a más de 3,800 metros de altura. Un recordatorio comestible de que alimentarse es un acto litúrgico de correspondencia con la Pachamama.'
    ],
    amenities: [
      {
        iconName: 'Flame',
        title: 'Ceremonia de Cocción Humilde',
        description: 'Sintonía de los sentidos a través de recetas patrimoniales preparadas sobre brasas medicinales.'
      },
      {
        iconName: 'Utensils',
        title: 'Huerta Orgánica Activa',
        description: 'Cosecha directa de hierbas e ingredientes nativos minutos antes de conformar el plato.'
      },
      {
        iconName: 'Coffee',
        title: 'Infusiones Biófilas',
        description: 'Bebidas botánicas calientes formuladas con raíces y cortezas locales para calmar el sistema nervioso.'
      }
    ],
    host: {
      name: 'Inti',
      yearsPreserving: '5 Años Preservando',
      philosophy: 'El alimento es la vibración de la tierra hecha carne. Cocinar con respeto ceremonial es el primer rito de sanación.',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=150',
      verifiedTitle: 'MEDICINA ELEMENTAL • SELLO COSTA LUCERO'
    },
    testimonials: [
      {
        id: 'rev-1',
        name: 'Mateo Beltrán',
        author: 'Mateo Beltrán',
        role: 'Facilitador Ayurveda',
        text: 'La medicina del cacao al amanecer entregada por Inti, seguida por esa increíble papa andina a las cenizas es pura gloria. Comer en este bambuzal curó mi fatiga digestiva.',
        comment: 'La medicina del cacao al amanecer entregada...',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100',
        rating: 5,
        date: 'Enero, 2026'
      },
      {
        id: 'rev-2',
        name: 'Isabel Ortega',
        author: 'Isabel Ortega',
        role: 'Investigadora de Botánica',
        text: 'La sintonía de sabores nativos es espectacular. El susurro del cañón mientras saboreas una infusión de muña medicinal te desarma por completo. Imprescindible.',
        comment: 'La bioconstrucción con cañas de bambú es...',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100',
        rating: 4.9,
        date: 'Diciembre, 2025'
      }
    ],
    ambientColor: 'rgba(26, 77, 65, 0.3)',
    description: 'A las laderas del río Urubamba se erigen estas espectaculares estructuras autopromovidas de bambú gigante tejidas artesanalmente a mano. Diseñados como vainas orgánicas que cuelgan del acantilado.',
    highlights: [
      'Ritual privado de cacao criollo amazónico',
      'Paseos conscientes andinos de impacto cero',
      'Plataforma flotante de meditación andina'
    ],
    duration: '5 Días / 4 Noches',
    capacity: 'Solo para solistas o parejas conscientes',
    menu: [
      {
        name: 'Cacao Sagrado de Recolección',
        price: '$15 USD',
        description: 'Cacao criollo místico triturado manualmente, perfumado con canela montañesa silvestre y néctar puro extraído de flores silvestres de la cuenca.',
        ingredients: ['Cacao orgánico puro', 'Canela de monte ceremonial', 'Miel silvestre de sapaú']
      },
      {
        name: 'Pachamanca Pasiva de Raíces',
        price: '$35 USD',
        description: 'Papas nativas selectas y camotes rústicos cocidos pacientemente bajo tierra con leña frutal local y cenizas andinas.',
        ingredients: ['Papa andina huamantanga', 'Ocas tiernas orgánicas', 'Hierba Huacatay de la huerta viva']
      },
      {
        name: 'Trucha de Vertiente Ahumada',
        price: '$45 USD',
        description: 'Trucha silvestre fresca de arroyo de deshielo, ahumada al momento con ramas de capulí y servida sobre una sutil crema rústica de tarwi.',
        ingredients: ['Trucha de vertiente', 'Ramas deshidratadas de capulí', 'Tarwi andino orgánico']
      },
      {
        name: 'Elixir de Muña y Cedrón',
        price: '$12 USD',
        description: 'Prensado botánico helado de hierbas digestivas calmantes con emulsión de limón mandarina de recolección costera.',
        ingredients: ['Muña fresca de altura', 'Hojas aromáticas de cedrón', 'Limón andino silvestre']
      }
    ]
  },
  {
    id: 'faro-cosmos',
    title: 'Taller de Cerámica Terrena',
    subtitle: 'El rito de moldear la arcilla mineral local junto a la marea litoral',
    categoryBadge: 'Oficio Ancestral',
    bookingPrice: '$120 USD / pieza',
    location: 'Costa Esmeralda, Oaxaca, México',
    lat: 15.86,
    lng: -97.08,
    imageUrls: [
      'https://images.unsplash.com/photo-1565192647048-f997ded87ab7?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=1200'
    ],
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-artisan-hands-working-with-clay-on-a-potters-wheel-42296-large.mp4',
    genre: 'producto',
    stats: {
      capacity: 'Pieza de Autor Única',
      rooms: 'Torno Manual Rústico',
      beds: 'Arcilla Esmeralda Pura',
      minNights: 'Hecho a pedido'
    },
    paraGancho: 'Sentir en tus propias manos la humedad del barro nativo costero, transformándolo en una vasija mineral cocida a fuego de leña.',
    bodyNarrative: [
      'Este taller cooperativo de bioconstrucción y artesanía terráquea rescata las técnicas de torneado indígena de Oaxaca. Empleando arcillas silvestres extraídas de hondonadas fluviales vecinas y arenas de cuarzo recogidas del oleaje, cada pieza se modela en armonía con los biorritmos del viento costero.',
      'Las piezas resultantes son cocidas a cielo abierto en hornos ecológicos alimentados de ramas secas de copal. Adquirir una de estas vasijas sagradas es llevar contigo un testigo mineral denso que condensa la sal marina, los óxidos del suelo oaxaqueño y el silencio reflexivo de su creadora.'
    ],
    amenities: [
      {
        iconName: 'Droplets',
        title: 'Moldeado de la Tierra',
        description: 'Terapia manual curativa interactuando con arcillas ricas en caolín y minerales litorales.'
      },
      {
        iconName: 'Flame',
        title: 'Horneado con Copal',
        description: 'Cocción tradicional que impregna la arcilla con aromas resinosos sagrados y texturas ahumadas únicas.'
      },
      {
        iconName: 'Sun',
        title: 'Secado Solar Pasivo',
        description: 'Exposición dosificada en terrazas de granito para sintonizar el agua residual con la fuerza térmica del alba.'
      }
    ],
    host: {
      name: 'Sofía Russo',
      yearsPreserving: '2 Años Preservando',
      philosophy: 'Darle forma al barro no es crear un objeto utilitario; es permitir que la tierra hable a través de tus manos.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      verifiedTitle: 'CUIDADO LITORAL • SELLO COSTA LUCERO'
    },
    testimonials: [
      {
        id: 'rev-1',
        name: 'Liam Vance',
        author: 'Liam Vance',
        role: 'Astrofísico Coexistente',
        text: 'Darle forma a mi primera vasija de arcilla mineral sintiendo el mar de fondo fue de las cosas más sanadoras que he hecho. Un respeto absoluto por la tierra nativa.',
        comment: 'La marea bioluminiscente destellando...',
        avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=100',
        rating: 4.9,
        date: 'Abril, 2026'
      },
      {
        id: 'rev-2',
        name: 'Valeria Russo',
        author: 'Valeria Russo',
        role: 'Artista Plástica',
        text: 'Despertar oliendo las quemas ecológicas de copal y arcilla es mágico. La textura áspera e imperfecta de estas cerámicas es pura poesía para los sentidos gastados.',
        comment: 'Vulnerable y poderoso a la vez...',
        avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=100',
        rating: 5,
        date: 'Marzo, 2026'
      }
    ],
    ambientColor: 'rgba(207, 163, 96, 0.15)',
    description: 'Integrado audazmente en el granito costero, este santuario de hormigón crudo pigmentado con arena marina ofrece una intimidad oceánica pura. Diseñado para disolver la barrera con el océano.',
    highlights: [
      'Nado nocturno en plancton bioluminiscente',
      'Cocina ancestral con fuego marino orgánico',
      'Terrazas de granito con orientación sideral'
    ],
    duration: '4 Días / 3 Noches',
    capacity: 'Santuario exclusivo, máx 2 parejas',
    localProducts: [
      {
        name: 'Vasija Mineral Ancestral',
        price: '$120 USD',
        material: 'Clay de Inundación Fluvial Litoraleña',
        description: 'Moldeada cien por ciento a mano e integrada con finas arenas de cuarzo oaxaqueño. Cocición de bajo impacto a cielo abierto con resinas ahumadas de copal.',
        dimensions: 'Altura: 24cm • Diámetro: 18cm'
      },
      {
        name: 'Cuenco Sideral de Barro Negro',
        price: '$75 USD',
        material: 'Tierra Cruda de Acantilados',
        description: 'Pulido tradicional manual con piedras de cuarzo de río pulidas para propiciar un brillo mineral sutil sin agentes sellantes artificiales.',
        dimensions: 'Diámetro aproximado: 14cm'
      },
      {
        name: 'Sahumador de Copal de Resina',
        price: '$60 USD',
        material: 'Arcillas Líticas Costeras',
        description: 'Pieza escultórica con asa rústica moldeada a mano para purificar ambientes con resinas tradicionales, sellada con cenizas de fogón costero.',
        dimensions: 'Altura: 12cm • Longitud: 16cm'
      },
      {
        name: 'Set de Copas de Tierra Caolín',
        price: '$95 USD',
        material: 'Caolín Silvestre y Oxidos de Marea',
        description: 'Dos copas de arcilla blanca refractaria de alta densidad que ejercen un óptimo aislamiento térmico nativo para de fermentos o licores costeros.',
        dimensions: 'Set de 2 piezas, Altura: 10cm'
      }
    ]
  }
];
