import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Experience } from 'shared';
import { recordInteraction } from '../utils/recommendation';
import { MapPin, ChevronUp, ChevronDown, Compass, Heart, MessageSquare, CornerUpRight, HelpCircle, Eye, Star, X, Map, User, ShieldCheck, LayoutDashboard, Sliders, Check, Trash2, LogIn, Sparkles, UserCheck, Lock as LockIcon, MessageCircle, Navigation, Share2, Volume2, VolumeX, Mail, Facebook } from 'lucide-react';
import { FeedItem } from './FeedItem';

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};



const HOSTS_INFO: Record<string, { name: string; avatar: string; message: string }> = {
  'abisal-domo': {
    name: 'Lucía COSTA LUCERO',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
    message: '¡Hola! Soy Lucía COSTA LUCERO. Te guiaré en la sintonía vegetal profunda y ritos sagrados de este refugio.',
  },
  'santuario-niebla': {
    name: 'Mateo',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150',
    message: '¡Saludos! Soy Mateo. Es un placer compartir con vosotros este nido flotante entre la niebla sagrada.',
  },
  'nido-bambu': {
    name: 'Inti',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=150',
    message: '¡Allillanchu! Soy Inti. Compartiré con vosotros el rito sagrado del cacao andino y conexión de alma.',
  },
  'faro-cosmos': {
    name: 'Sofía',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    message: '¡Hola! Soy Sofía. Te invito a experimentar el destello estelar de la marea bioluminiscente.',
  },
};

const HOST_REASON: Record<string, string> = {
  'abisal-domo': 'Sintonía profunda y cuidado del ecosistema acuático.',
  'santuario-niebla': 'Integración forestal y refugios suspendidos pasivos.',
  'nido-bambu': 'Cacao andino ceremonial y acústica del bosque.',
  'faro-cosmos': 'Observación estelar profunda y mareas bioluminiscentes.'
};

const HOSTS_DETAILS: Record<string, {
  name: string;
  avatar: string;
  verifiedTitle: string;
  custodianYears: string;
  responseTime: string;
  ratingScore: string;
  bio: string;
}> = {
  'abisal-domo': {
    name: 'Lucía COSTA LUCERO',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
    verifiedTitle: 'CUSTODIA RESPONSABLE • SELLO COSTA LUCERO',
    custodianYears: '3 Años de Custodia',
    responseTime: 'Respuesta < 1 hora',
    ratingScore: '4.98 ★',
    bio: 'Fundadora de la bioreparación costera, bióloga marina y guardiana de santuarios flotantes. Lucía lidera la sintonía vegetal profunda y los ritos sagrados de este refugio abisal.'
  },
  'santuario-niebla': {
    name: 'Mateo',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150',
    verifiedTitle: 'DISEÑO BIOCLIMÁTICO • SELLO COSTA LUCERO',
    custodianYears: '4 Años de Custodia',
    responseTime: 'Respuesta < 30 min',
    ratingScore: '4.95 ★',
    bio: 'Arquitecto bioclimático que ha dedicado su vida a diseñar refugios de cohabitación sostenible. Es un placer para Mateo compartir con vosotros este nido flotante entre la niebla sagrada.'
  },
  'nido-bambu': {
    name: 'Inti',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=150',
    verifiedTitle: 'MEDICINA ELEMENTAL • SELLO COSTA LUCERO',
    custodianYears: '5 Años de Custodia',
    responseTime: 'Respuesta < 1 hora',
    ratingScore: '4.99 ★',
    bio: 'Guía andino y protector de saberes ancestrales de la cordillera. Inti compartirá con vosotros el rito sagrado del cacao andino y la conexión vegetal profunda.'
  },
  'faro-cosmos': {
    name: 'Sofía',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    verifiedTitle: 'SABERES SIDERALES • SELLO COSTA LUCERO',
    custodianYears: '2 Años de Custodia',
    responseTime: 'Respuesta < 15 min',
    ratingScore: '4.97 ★',
    bio: 'Astrónoma y navegante intuitiva, dedicada al estudio de bioluminiscencia costera y constelaciones australes. Sofía te invita a experimentar el destello sagrado del cosmos.'
  }
};
const BG_IMAGE_DESCRIPTIONS: Record<string, string[]> = {
  'abisal-domo': [
    'Refugio de madera reciclada inmerso en la sintonía del sotobosque de la Patagonia chilena.',
    'Tina de madera volcánica con agua termal pura que brota del subsuelo austral.',
    'Cúpula transparente optimizada para contemplar la inmensidad del cielo sin contaminación.'
  ],
  'santuario-niebla': [
    'Nido suspendido entre la niebla sagrada y la copa de los árboles de Monteverde.',
    'Biocubos de cristal líquido que filtran la luz en sintonía con el bosque nuboso.',
    'Vistas inmersivas hacia el dosel forestal y helechos milenarios.'
  ],
  'nido-bambu': [
    'Cocina ancestral a fuego abierto rodeada de bambúes gigantes en el Valle Sagrado.',
    'Espacio sagrado para el rito de sintonía vegetal y ofrenda de cacao.',
    'Acústica pura del bosque y el río fluyendo bajo las plataformas de cohabitación.'
  ],
  'faro-cosmos': [
    'Taller artesanal de cerámica de barro frente a los acantilados de Costa Esmeralda.',
    'Destellos de plancton bioluminiscente bajo la Vía Láctea en el rincón marino.',
    'Brutalismo mineral de arquitectura costera integrada con el oleaje del Océano Pacífico.'
  ]
};

const TEMPLE_REVIEWS: Record<string, Array<{
  id: string;
  author: string;
  role: string;
  avatar: string;
  date: string;
  rating: number;
  content: string;
}>> = {
  'abisal-domo': [
    {
      id: 'rev-1',
      author: 'Clara Mendizábal',
      role: 'Diseñadora Regenerativa',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
      date: 'Mayo, 2026',
      rating: 5,
      content: 'Un absoluto portal al bienestar. Sentí cómo mis biorritmos se sincronizaban de inmediato con el pulso del océano. Lucía es la combinación perfecta de ciencia y mística forestal.'
    },
    {
      id: 'rev-2',
      author: 'Jean-Luc Dupont',
      role: 'Ecólogo de Sistemas',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100',
      date: 'Abril, 2026',
      rating: 5,
      content: 'La restauración ecológica es palpable en cada rincón. No hay mejor forma de vivenciar la cohabitación con ecosistemas marinos protegidos. La custodia de Lucía es impecable.'
    },
    {
      id: 'rev-3',
      author: 'Aria Sterling',
      role: 'Curadora de Sonido',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=100',
      date: 'Marzo, 2026',
      rating: 5,
      content: 'El murmullo del oleaje filtrado por la cúpula bioclimática crea una acústica sanadora indeleble. Dormir aquí es un bálsamo de paz mental absoluto.'
    }
  ],
  'santuario-niebla': [
    {
      id: 'rev-1',
      author: 'Tomasz Kovacs',
      role: 'Fotógrafo Silvestre',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100',
      date: 'Mayo, 2026',
      rating: 5,
      content: 'Dormir suspendido sobre los fiordos entre la niebla templada sagrada es de las experiencias más trascendentales de mi vida. Las vistas son imposibles de describir sin suspirar.'
    },
    {
      id: 'rev-2',
      author: 'Sienna Brooks',
      role: 'Escritora',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100',
      date: 'Febrero, 2026',
      rating: 5,
      content: 'La desconexión acústica es total. El silencio es un elemento más que se respira aquí. La arquitectura pasiva y humilde diseñada por Mateo demuestra el respeto real por el bosque.'
    }
  ],
  'nido-bambu': [
    {
      id: 'rev-1',
      author: 'Mateo Beltrán',
      role: 'Facilitador Yoga',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100',
      date: 'Enero, 2026',
      rating: 5,
      content: 'La ceremonia del cacao al atardecer guiada por Inti es medicina pura. Te reconecta profundamente con la respiración y con la sagrada Pachamama.'
    },
    {
      id: 'rev-2',
      author: 'Isabel Ortega',
      role: 'Investigadora Botánica',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100',
      date: 'Diciembre, 2025',
      rating: 5,
      content: 'El diseño del bambuzal es un ejemplo perfecto de bioconstrucción inteligente. Sentir el viento pasar entre los nudos de caña mientras recitas mantras es inmemorable. Gracias Inti.'
    }
  ],
  'faro-cosmos': [
    {
      id: 'rev-1',
      author: 'Liam Vance',
      role: 'Astrofísico Coexistente',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=100',
      date: 'Abril, 2026',
      rating: 5,
      content: 'La marea bioluminiscente parpadeando bajo la bóveda celeste de la Patagonia es indescriptible. El conocimiento astronómico de Sofía brinda un sentido cósmico inolvidable.'
    },
    {
      id: 'rev-2',
      author: 'Valeria Russo',
      role: 'Artista Plástica',
      avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=100',
      date: 'Marzo, 2026',
      rating: 5,
      content: 'Una obra de arte luminaria viva. Despertarse con el destello púrpura de la marea bioluminiscente es lo más cercano a un sueño despierto. Sofía es una anfitriona brillante.'
    }
  ]
};

interface VerticalFeedProps {
  experiences: Experience[];
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  onOpenDetails: (experience: Experience) => void;
  onOpenConcierge: () => void;
  toggleMapView: () => void;
  isMapView: boolean;
  onUpdateExperience?: (id: string, updatedFields: Partial<Experience>) => void;
}

export default function VerticalFeed({
  experiences,
  activeIndex,
  setActiveIndex,
  onOpenDetails,
  onOpenConcierge,
  toggleMapView,
  isMapView,
  onUpdateExperience,
}: VerticalFeedProps) {
  const [localExperiences, setLocalExperiences] = useState<Experience[]>(experiences);
  const [activeFilter, setActiveFilter] = useState<string>('todos');
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);

  // Derivar experiencias filtradas
  const localFiltered = activeFilter === 'todos'
    ? localExperiences
    : localExperiences.filter(e => e.genre === activeFilter);

  // Obtener los géneros que existen en el dataset
  const availableGenres = Array.from(new Set(localExperiences.map(e => e.genre)));
  const genreLabels: Record<string, string> = {
    todos: '✨ Todos',
    hospedaje: '🏡 Hospedaje',
    restaurante: '🍽️ Restaurante',
    atractivo: '🗺️ Atractivo',
    ruta: '🧭 Ruta',
    producto: '🛍️ Producto',
    general: '🌊 General',
  };

  const activeExp = localFiltered[activeIndex];

  const handleAddReview = (targetExpId: string) => {
    if (!newReviewText.trim()) return;

    const newTestimonial = {
      id: 'usr-rev-' + Date.now(),
      name: 'Explorador',
      author: 'Explorador',
      role: 'Huésped del Templo',
      text: newReviewText,
      comment: newReviewText,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100', // high-contrast avatar
      rating: newReviewRating,
      date: 'Hoy'
    };

    const targetExp = localExperiences.find(exp => exp.id === targetExpId);
    if (!targetExp) return;

    // Update locally in VerticalFeed
    setLocalExperiences(prev => prev.map(exp => {
      if (exp.id === targetExpId) {
        return {
          ...exp,
          testimonials: [...exp.testimonials, newTestimonial]
        };
      }
      return exp;
    }));

    // Update in parent state if callback exists
    if (onUpdateExperience) {
      onUpdateExperience(targetExpId, {
        testimonials: [...targetExp.testimonials, newTestimonial]
      });
    }

    // Update reviewsExp locally to reflect the review in the opened modal
    setReviewsExp(prev => prev && prev.id === targetExpId ? { ...prev, testimonials: [...prev.testimonials, newTestimonial] } : prev);

    // Increment commentsCount locally
    setCommentsCount(prev => ({
      ...prev,
      [targetExpId]: (prev[targetExpId] || 0) + 1
    }));

    // Reset inputs
    setNewReviewText('');
    setNewReviewRating(5);
  };

  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});
  
  const handleVideoError = useCallback((id: string) => {
    console.warn(`Video load failed for ${id}, falling back to images.`);
    setFailedVideos(prev => ({ ...prev, [id]: true }));
  }, []);

  const videoErrorHandlers = useRef<Record<string, () => void>>({});
  const getVideoErrorHandler = useCallback((id: string) => {
    if (!videoErrorHandlers.current[id]) {
      videoErrorHandlers.current[id] = () => handleVideoError(id);
    }
    return videoErrorHandlers.current[id];
  }, [handleVideoError]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScrollRef = useRef(false);
  const isHorizontalProgrammaticScrollRef = useRef<Record<string, boolean>>({});

  // Sync experiences prop to localExperiences state
  useEffect(() => {
    setLocalExperiences(experiences);
  }, [experiences]);

  // IntersectionObserver para detectar el slide activo de forma pasiva
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const observerOptions = {
      root: container,
      threshold: 0.5, // 50% visible para ser el activo
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = parseInt(entry.target.getAttribute('data-index') || '0', 10);
          if (!isProgrammaticScrollRef.current) {
            setActiveIndex(index);
          }
        }
      });
    }, observerOptions);

    const slides = container.querySelectorAll('[data-slide]');
    slides.forEach((slide) => observer.observe(slide));

    return () => {
      observer.disconnect();
    };
  }, [localExperiences]);

  // Scroll to active index programmatically if changed from outside
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const currentScrollIndex = Math.round(container.scrollTop / container.clientHeight);
    if (currentScrollIndex !== activeIndex) {
      isProgrammaticScrollRef.current = true;
      container.scrollTo({
        top: activeIndex * container.clientHeight,
        behavior: 'smooth'
      });
      const timer = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [activeIndex]);

  const [likes, setLikes] = useState<Record<string, number>>({});
  const [likedStatus, setLikedStatus] = useState<Record<string, boolean>>({});
  const [commentsCount, setCommentsCount] = useState<Record<string, number>>({
    'abisal-domo': 12,
    'santuario-niebla': 8,
    'nido-bambu': 15,
    'faro-cosmos': 19
  });
  const [shareExp, setShareExp] = useState<Experience | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [hostProfileExp, setHostProfileExp] = useState<Experience | null>(null);
  const [reviewsExp, setReviewsExp] = useState<Experience | null>(null);

  const handleLikeToggle = useCallback((id: string, isLiked: boolean, newCount: number) => {
    setLikedStatus(prev => ({ ...prev, [id]: isLiked }));
    setLikes(prev => ({ ...prev, [id]: newCount }));
    if (isLiked) {
      const exp = localExperiences.find(e => e.id === id);
      if (exp && exp.genre) {
        recordInteraction(exp.genre, 4);
      }
    }
  }, [localExperiences]);

  const handleOpenReviews = useCallback((exp: Experience) => {
    setReviewsExp(exp);
    if (exp && exp.genre) {
      recordInteraction(exp.genre, 2);
    }
  }, []);

  const handleOpenHostProfile = useCallback((exp: Experience) => {
    setHostProfileExp(exp);
    if (exp && exp.genre) {
      recordInteraction(exp.genre, 2);
    }
  }, []);

  const handleCopyLink = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div
      id="feed-viewport"
      className="relative w-full h-screen overflow-hidden bg-[#081624]"
    >
      {/* BARRA DE FILTROS POR CATEGORÍA — Pills flotantes */}
      {availableGenres.length > 1 && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3 py-1.5 bg-[#081624]/70 backdrop-blur-md rounded-full border border-white/10 shadow-xl pointer-events-auto max-w-[90vw] overflow-x-auto"
          style={{ scrollbarWidth: 'none' }}
        >
          {['todos', ...availableGenres].map(genre => (
            <button
              key={genre}
              onClick={() => {
                setActiveFilter(genre);
                setActiveIndex(0);
              }}
              className={`flex-shrink-0 px-3 py-1 rounded-full font-mono text-[8px] tracking-widest uppercase font-bold transition-all duration-200 cursor-pointer ${
                activeFilter === genre
                  ? 'bg-[#D2A454] text-[#081624] shadow-[0_0_12px_rgba(210,164,84,0.4)]'
                  : 'text-stone-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {genreLabels[genre] || genre}
            </button>
          ))}
        </div>
      )}
      <div
        ref={scrollContainerRef}
        className="w-full h-full snap-y snap-mandatory overflow-y-scroll scroll-smooth"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {localFiltered.map((exp, idx) => {
          const isCurrentlyActive = idx === activeIndex;
          const isCurrentlyAdjacent = idx === activeIndex + 1 || idx === activeIndex - 1;
          const shouldRenderContent = isCurrentlyActive || isCurrentlyAdjacent;

          return (
            <div
              key={exp.id}
              data-slide
              data-index={idx}
              className="w-full h-screen snap-start shrink-0 relative bg-[#081624]"
            >
              {shouldRenderContent ? (
                <FeedItem
                  exp={exp}
                  idx={idx}
                  isCurrentlyActive={isCurrentlyActive}
                  isCurrentlyAdjacent={isCurrentlyAdjacent}
                  isMuted={isMuted}
                  setIsMuted={setIsMuted}
                  failedVideos={failedVideos}
                  getVideoErrorHandler={getVideoErrorHandler}
                  onOpenDetails={onOpenDetails}
                  onOpenConcierge={onOpenConcierge}
                  toggleMapView={toggleMapView}
                  isMapView={isMapView}
                  onOpenHostProfile={handleOpenHostProfile}
                  onOpenReviews={handleOpenReviews}
                  onOpenShare={setShareExp}
                  initialIsLiked={likedStatus[exp.id] || false}
                  initialLikesCount={likes[exp.id] || 42}
                  onLikeToggle={handleLikeToggle}
                />
              ) : null}
            </div>
          );
        })}
      </div>

      {/* --- HOST DOSSIER MODAL (SOLO DATOS DE ANFITRIÓN Y SUS RESEÑAS) --- */}
      <AnimatePresence>
        {hostProfileExp && (() => {
          const hostProfileFallback = HOSTS_INFO[hostProfileExp.id] || HOSTS_INFO['abisal-domo'];
          return (
            <motion.div 
              className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-[#081624]/90 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Modal click-off boundary */}
              <div className="absolute inset-0 pointer-events-auto" onClick={() => setHostProfileExp(null)} />

              <motion.div 
                className="bg-[#13304A] border-2 border-[#D2A454]/50 max-w-md w-full rounded-[32px] p-6 text-center text-[#F0F4F2] shadow-2xl relative z-10 max-h-[85vh] flex flex-col pointer-events-auto"
                initial={{ scale: 0.92, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.92, y: 15 }}
                transition={{ type: "spring", damping: 25, stiffness: 350 }}
              >
                <button 
                  onClick={() => setHostProfileExp(null)}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-black/30 border border-[#D2A454]/20 text-[#D2A454] hover:bg-[#D2A454] hover:text-[#081624] transition-all cursor-pointer z-20"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Scrollable Area containing Host Info & Host Reviews */}
                <div className="flex-grow overflow-y-auto space-y-6 pr-1 scrollbar-thin scrollbar-thumb-[#1C4163] scroll-smooth">
                  
                  {/* PART 1: EL ANFITRIÓN (ORIGINAL PREMIUM DESIGN) */}
                  <div className="pt-2 text-center">
                    {/* Verified Custodian Header */}
                    <span className="font-mono text-[8px] tracking-[0.2em] text-[#D2A454] font-bold bg-[#1C4163] px-3 py-1 rounded-full border border-[#D2A454]/30 inline-block mb-4 uppercase">
                      {hostProfileExp.host?.verifiedTitle || 'RESERVA CLIMÁTICA • SELLO COSTA LUCERO'}
                    </span>

                    {/* Host Avatar Panel */}
                    <div className="relative w-24 h-24 mx-auto mb-3">
                      <div className="w-full h-full rounded-full border-4 border-[#D2A454] overflow-hidden bg-[#1C4163]">
                        <img 
                          src={hostProfileExp.host?.avatar || hostProfileFallback.avatar} 
                          alt={hostProfileExp.host?.name || hostProfileFallback.name} 
                          className="w-full h-full object-cover"
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 border-4 border-[#13304A] animate-pulse" />
                    </div>

                    {/* Name and Tagline */}
                    <h3 className="font-serif text-2xl text-white font-medium tracking-wide">
                      {hostProfileExp.host?.name || hostProfileFallback.name}
                    </h3>
                    <p className="font-mono text-[10px] text-[#D2A454] mt-0.5 tracking-wider uppercase font-semibold">
                      Anfitrión del Templo
                    </p>

                    {/* High-Contrast Grid Stats */}
                    <div className="grid grid-cols-3 gap-2 my-5 bg-black/25 p-3 rounded-2xl border border-white/5 text-center">
                      <div className="border-r border-white/5">
                        <div className="text-sm font-serif font-bold text-[#D2A454]">
                          4.98 ★
                        </div>
                        <div className="text-[7px] font-mono text-stone-400 uppercase tracking-widest mt-0.5">SINTONÍA</div>
                      </div>
                      <div className="border-r border-white/5">
                        <div className="text-sm font-serif font-bold text-[#D2A454]">
                          {hostProfileExp.host?.yearsPreserving || '3 Años'}
                        </div>
                        <div className="text-[7px] font-mono text-stone-400 uppercase tracking-widest mt-0.5">CUSTODIA</div>
                      </div>
                      <div>
                        <div className="text-sm font-serif font-bold text-[#D2A454]">
                          Rápida
                        </div>
                        <div className="text-[7px] font-mono text-stone-400 uppercase tracking-widest mt-0.5">RESPUESTA</div>
                      </div>
                    </div>

                    {/* Biography story */}
                    <p className="font-sans text-xs text-stone-300 leading-relaxed font-light text-center px-2">
                      "{hostProfileExp.host?.philosophy || hostProfileFallback.message}"
                    </p>
                  </div>

                  {/* HOST REVIEWS SECTION */}
                  <div className="border-t border-white/10 pt-6 text-left">
                    <span className="font-mono text-[8px] tracking-[0.25em] text-[#D2A454] font-bold uppercase block mb-3">
                      Reseñas del Anfitrión
                    </span>
                    
                    {/* Testimonial Feeds list (no input box) */}
                    <div className="space-y-4">
                      {hostProfileExp.testimonials.map((rev) => (
                        <div key={rev.id} className="border-b border-white/5 pb-4 last:border-b-0 last:pb-0">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full overflow-hidden border border-[#D2A454]/40 shrink-0 bg-[#13304A]">
                                <img src={rev.avatar} alt={rev.name} className="w-full h-full object-cover" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                              </div>
                              <div>
                                <div className="text-[11px] font-semibold text-white font-sans">{rev.name}</div>
                                <div className="text-[7.5px] font-mono text-[#D2A454] uppercase tracking-wider">{rev.role}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="flex gap-0.5 mb-0.5 justify-end">
                                {[...Array(Math.floor(rev.rating))].map((_, i) => (
                                  <Star key={i} className="w-2 h-2 fill-[#D2A454] text-[#D2A454]" />
                                ))}
                              </div>
                              <span className="text-[7px] font-mono text-stone-400">{rev.date}</span>
                            </div>
                          </div>
                          <p className="font-sans text-[11px] text-stone-300 font-light leading-relaxed pl-9 italic">
                            "{rev.text}"
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Sticky Footer */}
                <div className="border-t border-white/5 pt-4 mt-4 flex justify-end items-center bg-transparent shrink-0">
                  <button
                    onClick={() => setHostProfileExp(null)}
                    className="px-4 py-2 rounded-lg bg-[#D2A454] text-[#081624] hover:bg-white transition-all font-sans font-bold tracking-widest text-[9px] uppercase cursor-pointer"
                  >
                    Cerrar
                  </button>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* --- REVIEWS / TESTIMONIALS MODAL (SOLO OPINIONES DEL LUGAR Y AGREGAR RESEÑA) --- */}
      <AnimatePresence>
        {reviewsExp && (
          <motion.div 
            className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-[#081624]/90 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Modal click-off boundary */}
            <div className="absolute inset-0 pointer-events-auto" onClick={() => setReviewsExp(null)} />

            <motion.div 
              className="bg-[#13304A] border-2 border-[#D2A454]/50 max-w-md w-full rounded-[32px] p-6 text-center text-[#F0F4F2] shadow-2xl relative z-10 max-h-[85vh] flex flex-col pointer-events-auto"
              initial={{ scale: 0.92, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
            >
              <button 
                onClick={() => setReviewsExp(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-black/30 border border-[#D2A454]/20 text-[#D2A454] hover:bg-[#D2A454] hover:text-[#081624] transition-all cursor-pointer z-20"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Scrollable Area containing Reviews */}
              <div className="flex-grow overflow-y-auto space-y-6 pr-1 scrollbar-thin scrollbar-thumb-[#1C4163] scroll-smooth">
                
                {/* RESONANCIA EN LOS ELEMENTOS */}
                <div className="pt-2 text-left">
                  <span className="font-mono text-[8px] tracking-[0.25em] text-[#D2A454] font-bold uppercase block mb-3">
                    RESONANCIA EN LOS ELEMENTOS
                  </span>
                  
                  {/* Dynamic Scorecard Panel */}
                  <div className="grid grid-cols-5 gap-3 bg-black/20 p-3 rounded-2xl border border-white/5 mb-4 items-center">
                    <div className="col-span-2 text-center border-r border-white/5 py-1">
                      <div className="font-serif text-3xl font-light text-[#D2A454]">4.98</div>
                      <div className="flex justify-center gap-0.5 my-1">
                        <Star className="w-2.5 h-2.5 fill-[#D2A454] text-[#D2A454]" />
                        <Star className="w-2.5 h-2.5 fill-[#D2A454] text-[#D2A454]" />
                        <Star className="w-2.5 h-2.5 fill-[#D2A454] text-[#D2A454]" />
                        <Star className="w-2.5 h-2.5 fill-[#D2A454] text-[#D2A454]" />
                        <Star className="w-2.5 h-2.5 fill-[#D2A454] text-[#D2A454]" />
                      </div>
                      <div className="text-[7px] font-mono text-stone-400 tracking-widest uppercase">Marcador Global</div>
                    </div>

                    <div className="col-span-3 space-y-1 text-left pl-2">
                      <div>
                        <div className="flex justify-between text-[7px] font-mono text-stone-300 tracking-wider uppercase">
                          <span>Coexistencia</span>
                          <span>4.9</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-[#D2A454]" style={{ width: '98%' }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[7px] font-mono text-stone-300 tracking-wider uppercase">
                          <span>Bioconstrucción</span>
                          <span>5.0</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-[#D2A454]" style={{ width: '100%' }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Testimonial Feeds list */}
                  <div className="space-y-4">
                    {reviewsExp.testimonials.map((rev) => (
                      <div key={rev.id} className="border-b border-white/5 pb-4 last:border-b-0 last:pb-0">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full overflow-hidden border border-[#D2A454]/40 shrink-0 bg-[#13304A]">
                              <img src={rev.avatar} alt={rev.name} className="w-full h-full object-cover" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                            </div>
                            <div>
                              <div className="text-[11px] font-semibold text-white font-sans">{rev.name}</div>
                              <div className="text-[7.5px] font-mono text-[#D2A454] uppercase tracking-wider">{rev.role}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex gap-0.5 mb-0.5 justify-end">
                              {[...Array(Math.floor(rev.rating))].map((_, i) => (
                                <Star key={i} className="w-2 h-2 fill-[#D2A454] text-[#D2A454]" />
                              ))}
                            </div>
                            <span className="text-[7px] font-mono text-stone-400">{rev.date}</span>
                          </div>
                        </div>
                        <p className="font-sans text-[11px] text-stone-300 font-light leading-relaxed pl-9 italic">
                          "{rev.text}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* BARRA DE COMENTARIOS TIKTOK: ADD REVIEW & STARS */}
              <div className="bg-[#1C4163]/50 border border-[#D2A454]/20 rounded-2xl p-2.5 mt-3 space-y-2 shrink-0">
                {/* Estrellas interactivas */}
                <div className="flex items-center justify-between px-2 text-[8px] md:text-[9px] font-mono select-none tracking-wider text-stone-400">
                  <span>¿CÓMO CALIFICAS TU EXPERIENCIA?</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReviewRating(star)}
                        className="focus:outline-none transition-transform active:scale-125 cursor-pointer"
                        title={`${star} estrellas`}
                      >
                        <Star
                          className={`w-3.5 h-3.5 transition-colors ${
                            star <= newReviewRating
                              ? 'fill-[#D2A454] text-[#D2A454]'
                              : 'text-stone-600 hover:text-[#D2A454]/60'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input estilo TikTok */}
                <div className="flex gap-2 items-center">
                  <div className="w-6 h-6 rounded-full overflow-hidden border border-[#D2A454]/30 bg-[#081624] flex-shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100"
                      alt="Tú"
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="relative flex-grow">
                    <input
                      type="text"
                      value={newReviewText}
                      onChange={(e) => setNewReviewText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleAddReview(reviewsExp.id);
                        }
                      }}
                      placeholder="Añade tu reseña mística..."
                      className="w-full bg-[#081624] border border-[#D2A454]/10 rounded-full py-1.5 pl-3.5 pr-10 text-xs text-white placeholder-stone-500 focus:border-[#D2A454]/70 focus:outline-none outline-none transition-all font-sans font-light"
                    />
                    <button
                      onClick={() => handleAddReview(reviewsExp.id)}
                      className={`absolute right-1 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#081624] transition-all cursor-pointer ${
                        newReviewText.trim()
                          ? 'bg-[#D2A454] hover:bg-white scale-100'
                          : 'bg-stone-800 text-stone-500 opacity-30 cursor-not-allowed scale-95'
                      }`}
                      disabled={!newReviewText.trim()}
                    >
                      <ChevronUp className="w-3.5 h-3.5 font-bold" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Combined Sticky Footer */}
              <div className="border-t border-white/5 pt-4 mt-4 flex justify-between items-center bg-transparent shrink-0">
                <button
                  onClick={() => setReviewsExp(null)}
                  className="px-3.5 py-2 rounded-lg border border-white/10 text-stone-300 hover:border-red-400/30 hover:text-red-400 transition-all font-sans font-medium tracking-wider text-[9px] uppercase cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    setReviewsExp(null);
                    onOpenDetails(reviewsExp);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#D2A454] text-[#081624] hover:bg-white transition-all font-sans font-bold tracking-widest text-[9px] uppercase cursor-pointer"
                >
                  Sintonizar Templo ➔
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- PREMIUM SHARE MODAL --- */}
      <AnimatePresence>
          {shareExp && (() => {
            const slug = generateSlug(shareExp.title);
            const url = `${window.location.origin}/${slug}`;
            const shareText = `Costa Lucero | Sintoniza con la experiencia: "${shareExp.title}" - ${shareExp.paraGancho}`;
            
            return (
              <motion.div 
                className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-[#081624]/90 backdrop-blur-md"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="absolute inset-0 pointer-events-auto" onClick={() => setShareExp(null)} />

                <motion.div 
                  className="bg-[#13304A] border-2 border-[#D2A454]/50 max-w-sm w-full rounded-[32px] p-6 text-center text-[#F0F4F2] shadow-2xl relative z-10 flex flex-col pointer-events-auto"
                  initial={{ scale: 0.92, y: 15 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.92, y: 15 }}
                  transition={{ type: "spring", damping: 25, stiffness: 350 }}
                >
                  <button 
                    onClick={() => setShareExp(null)}
                    className="absolute top-4 right-4 p-1.5 rounded-full bg-black/30 border border-[#D2A454]/20 text-[#D2A454] hover:bg-[#D2A454] hover:text-[#081624] transition-all cursor-pointer z-20"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="pt-2">
                    <span className="font-mono text-[8px] tracking-[0.2em] text-[#D2A454] font-bold bg-[#1C4163] px-3 py-1 rounded-full border border-[#D2A454]/30 inline-block mb-3 uppercase">
                      COMPARTIR TEMPLO
                    </span>
                    
                    <h3 className="font-serif text-xl text-white font-medium tracking-wide mb-1">
                      {shareExp.title}
                    </h3>
                    <p className="font-sans text-[10px] text-stone-400 mb-6 italic px-4">
                      "{shareExp.subtitle}"
                    </p>

                    {/* Share platforms */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      {/* WhatsApp */}
                      <a
                        href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + url)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-black/25 border border-white/5 hover:border-[#D2A454]/40 hover:bg-[#1C4163]/40 transition-all cursor-pointer group"
                      >
                        <MessageCircle className="w-6 h-6 text-[#D2A454] group-hover:scale-110 transition-transform" />
                        <span className="font-mono text-[8.5px] text-stone-300 group-hover:text-white transition-colors">WHATSAPP</span>
                      </a>

                      {/* Facebook */}
                      <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-black/25 border border-white/5 hover:border-[#D2A454]/40 hover:bg-[#1C4163]/40 transition-all cursor-pointer group"
                      >
                        <Facebook className="w-6 h-6 text-[#D2A454] group-hover:scale-110 transition-transform" />
                        <span className="font-mono text-[8.5px] text-stone-300 group-hover:text-white transition-colors">FACEBOOK</span>
                      </a>

                      {/* Email */}
                      <a
                        href={`mailto:?subject=${encodeURIComponent('Experiencia en Costa Lucero')}&body=${encodeURIComponent(shareText + '\n\nDescubre más aquí: ' + url)}`}
                        className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-black/25 border border-white/5 hover:border-[#D2A454]/40 hover:bg-[#1C4163]/40 transition-all cursor-pointer group"
                      >
                        <Mail className="w-6 h-6 text-[#D2A454] group-hover:scale-110 transition-transform" />
                        <span className="font-mono text-[8.5px] text-stone-300 group-hover:text-white transition-colors">CORREO</span>
                      </a>
                    </div>

                    {/* Copy Link Input Bar */}
                    <div className="bg-black/35 border border-white/5 rounded-2xl p-2.5 flex items-center justify-between gap-2 text-left">
                      <span className="font-sans text-[10px] text-stone-400 truncate flex-grow pr-2 select-all font-light">
                        {url}
                      </span>
                      <button
                        onClick={() => handleCopyLink(url)}
                        className={`px-3 py-2 rounded-xl text-[9px] font-mono tracking-wider uppercase font-semibold shrink-0 cursor-pointer transition-all ${
                          copiedLink 
                            ? 'bg-emerald-500 text-white' 
                            : 'bg-[#D2A454] text-[#081624] hover:bg-white'
                        }`}
                      >
                        {copiedLink ? 'COPIADO' : 'COPIAR'}
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-white/5 pt-4 mt-6 flex justify-end">
                    <button
                      onClick={() => setShareExp(null)}
                      className="px-4 py-2 rounded-lg bg-black/25 border border-white/10 text-stone-300 hover:text-white transition-all font-sans font-bold tracking-widest text-[8px] uppercase cursor-pointer"
                    >
                      Cerrar
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            );
          })()}
        </AnimatePresence>

      </div>
  );
}
