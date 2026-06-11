import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { Experience } from 'shared';
import { 
  MapPin, Compass, Heart, MessageCircle, Sparkles, 
  Volume2, VolumeX, Navigation, Share2, Eye, Star, Calendar
} from 'lucide-react';
import Hls from 'hls.js';

const SESSION_BUSTER = Date.now().toString();

interface TikTokVideoPlayerProps {
  src: string;
  isActive: boolean;
  isAdjacent: boolean;
  isMuted: boolean;
  experienceId: string;
  poster?: string;
  onError?: () => void;
}

const TikTokVideoPlayer = React.memo(function TikTokVideoPlayer({ 
  src, isActive, isAdjacent, isMuted, experienceId, poster, onError 
}: TikTokVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!isActive && !isAdjacent) {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      video.src = '';
      video.load();
      return;
    }

    const loadVideo = () => {
      // Bypasear conflicto de cache de peticiones parciales (net::ERR_CACHE_OPERATION_NOT_SUPPORTED)
      const finalSrc = src.endsWith('.m3u8') 
        ? src 
        : `${src}${src.includes('?') ? '&' : '?'}_cb=${SESSION_BUSTER}`;

      if (src.endsWith('.m3u8')) {
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = finalSrc;
          video.load(); // Fuerza precarga nativa en iOS/Safari
        } else if (Hls.isSupported()) {
          if (hlsRef.current) {
            hlsRef.current.destroy();
          }
          const hls = new Hls({
            maxMaxBufferLength: 5, // Límite de búfer a 5 segundos (Optimizado)
            backBufferLength: 0,   // Limpiar búfer anterior de inmediato (Optimizado)
            enableWorker: true
          });
          hls.loadSource(finalSrc);
          hls.attachMedia(video);
          hlsRef.current = hls;
        }
      } else {
        video.src = finalSrc;
        video.load(); // Fuerza precarga y bufferización de MP4 en segundo plano
      }
    };

    loadVideo();

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [src, isActive, isAdjacent]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive) {
      video.muted = isMuted;
      video.play().catch(err => {
        console.warn('Autoplay block or interrupt:', err.message);
      });
    } else {
      video.pause();
    }
  }, [isActive, isMuted]);

  const handleVideoError = () => {
    if (!isActive && !isAdjacent) return;
    const video = videoRef.current;
    if (!video || !video.src || video.src === window.location.href || !src) return;

    console.warn(`Real video load error for active/adjacent video: ${experienceId} (${src})`);
    onError?.();
  };

  return (
    <video
      ref={videoRef}
      loop
      playsInline
      poster={poster}
      preload={isActive || isAdjacent ? "auto" : "none"}
      onError={handleVideoError}
      className="absolute inset-0 w-full h-full object-cover select-none brightness-[0.92] contrast-[1.06] saturate-[1.20] transition-opacity duration-300"
      style={{
        imageRendering: '-webkit-optimize-contrast',
        willChange: 'transform, opacity',
      }}
      {...(isActive ? { fetchPriority: "high" } : {})}
    />
  );
});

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

interface FeedItemProps {
  exp: Experience;
  idx: number;
  isCurrentlyActive: boolean;
  isCurrentlyAdjacent: boolean;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  failedVideos: Record<string, boolean>;
  getVideoErrorHandler: (id: string) => () => void;
  onOpenDetails: (experience: Experience) => void;
  onOpenConcierge: () => void;
  toggleMapView: () => void;
  isMapView: boolean;
  onOpenHostProfile: (experience: Experience) => void;
  onOpenReviews: (experience: Experience) => void;
  onOpenShare: (experience: Experience) => void;
  initialIsLiked: boolean;
  initialLikesCount: number;
  onLikeToggle: (id: string, isLiked: boolean, newCount: number) => void;
  onOpenBooking: (experience: Experience) => void;
}

export const FeedItem = React.memo(function FeedItem({
  exp,
  idx,
  isCurrentlyActive,
  isCurrentlyAdjacent,
  isMuted,
  setIsMuted,
  failedVideos,
  getVideoErrorHandler,
  onOpenDetails,
  onOpenConcierge,
  toggleMapView,
  isMapView,
  onOpenHostProfile,
  onOpenReviews,
  onOpenShare,
  initialIsLiked,
  initialLikesCount,
  onLikeToggle,
  onOpenBooking
}: FeedItemProps) {
  // Estados Locales del Slide
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [bgImageIndex, setBgImageIndex] = useState(0);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  const horizontalScrollRef = useRef<HTMLDivElement>(null);
  const isHorizontalProgrammaticScrollRef = useRef(false);

  const hasVideo = !!exp.videoUrl && !failedVideos[exp.id];

  // Sincronizar estado inicial de likes por si cambia externamente
  useEffect(() => {
    setIsLiked(initialIsLiked);
  }, [initialIsLiked]);

  useEffect(() => {
    setLikesCount(initialLikesCount);
  }, [initialLikesCount]);

  // Ciclo automático de carrusel de imágenes solo para el slide activo
  useEffect(() => {
    if (!isCurrentlyActive || exp.imageUrls.length <= 1) return;

    const timer = setInterval(() => {
      setBgImageIndex((prev) => {
        const totalImages = exp.imageUrls.length;
        return (prev + 1) % (totalImages + 1);
      });
    }, 6000);

    return () => clearInterval(timer);
  }, [isCurrentlyActive, exp.imageUrls]);

  // Desplazar carrusel horizontalmente según bgImageIndex
  useEffect(() => {
    const container = horizontalScrollRef.current;
    if (!container || exp.imageUrls.length <= 1) return;

    const currentScrollIndex = Math.round(container.scrollLeft / container.clientWidth);
    if (currentScrollIndex !== bgImageIndex) {
      isHorizontalProgrammaticScrollRef.current = true;
      const totalImages = exp.imageUrls.length;

      if (bgImageIndex === totalImages) {
        // Desplazamiento al clon al final
        container.scrollTo({
          left: bgImageIndex * container.clientWidth,
          behavior: 'smooth'
        });

        const timer = setTimeout(() => {
          if (container) {
            container.scrollTo({
              left: 0,
              behavior: 'auto'
            });
            setBgImageIndex(0);
            setTimeout(() => {
              isHorizontalProgrammaticScrollRef.current = false;
            }, 50);
          }
        }, 600);

        return () => clearTimeout(timer);
      } else {
        container.scrollTo({
          left: bgImageIndex * container.clientWidth,
          behavior: 'smooth'
        });

        const timer = setTimeout(() => {
          isHorizontalProgrammaticScrollRef.current = false;
        }, 600);

        return () => clearTimeout(timer);
      }
    }
  }, [bgImageIndex, exp.imageUrls]);

  const handleHorizontalScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (isHorizontalProgrammaticScrollRef.current) return;

    const container = e.currentTarget;
    const scrollPosition = container.scrollLeft;
    const clientWidth = container.clientWidth;
    if (clientWidth === 0) return;

    const totalImages = exp.imageUrls.length;
    if (totalImages <= 1) return;

    const newImgIdx = Math.round(scrollPosition / clientWidth);

    if (newImgIdx === totalImages) {
      container.scrollTo({ left: 0, behavior: 'auto' });
      setBgImageIndex(0);
      return;
    }

    if (bgImageIndex !== newImgIdx && newImgIdx >= 0 && newImgIdx < totalImages) {
      setBgImageIndex(newImgIdx);
    }
  };

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextLiked = !isLiked;
    const nextCount = likesCount + (nextLiked ? 1 : -1);
    
    setIsLiked(nextLiked);
    setLikesCount(nextCount);
    
    // Notificar al padre de forma diferida para sincronizar estado global
    onLikeToggle(exp.id, nextLiked, nextCount);
  };

  return (
    <div className="w-full h-screen snap-start relative flex flex-col justify-between p-6 md:p-10 select-none overflow-hidden">
      {/* Background Media */}
      <div className="absolute inset-0 z-0">
        {hasVideo ? (
          <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#081624]">
            <TikTokVideoPlayer
              src={exp.videoUrl!}
              isActive={isCurrentlyActive}
              isAdjacent={isCurrentlyAdjacent}
              isMuted={isMuted}
              experienceId={exp.id}
              poster={exp.imageUrls?.[0]}
              onError={getVideoErrorHandler(exp.id)}
            />
          </div>
        ) : (
          <div className="absolute inset-0 w-full h-full bg-[#081624]">
            {(isCurrentlyActive || isCurrentlyAdjacent) && (
              <div
                ref={horizontalScrollRef}
                onScroll={handleHorizontalScroll}
                className="absolute inset-0 w-full h-full flex overflow-x-scroll snap-x snap-mandatory scroll-smooth no-scrollbar"
                style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                }}
              >
                {(exp.imageUrls.length > 1 ? [...exp.imageUrls, exp.imageUrls[0]] : exp.imageUrls).map((url, imgIdx) => (
                  <img
                    key={`${exp.id}-${imgIdx}`}
                    src={url}
                    alt={`${exp.title} - ${imgIdx}`}
                    onLoad={() => setLoadedImages(prev => ({ ...prev, [`${exp.id}-${imgIdx}`]: true }))}
                    className={`w-full h-full object-cover shrink-0 snap-start select-none brightness-[0.95] contrast-[1.05] saturate-[1.18] transition-opacity duration-700 ${
                      loadedImages[`${exp.id}-${imgIdx}`] ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{
                      imageRendering: '-webkit-optimize-contrast',
                    }}
                    loading={isCurrentlyActive ? "eager" : "lazy"}
                    decoding="async"
                    {...(isCurrentlyActive && imgIdx === bgImageIndex ? { fetchPriority: "high" } : {})}
                  />
                ))}
              </div>
            )}

            {/* Shimmer loading loader for beautiful transition visual feedback */}
            {!(loadedImages[`${exp.id}-0`]) && (
              <div className="absolute inset-0 shimmer flex flex-col items-center justify-center text-[#D2A454]/60 z-0">
                <Compass className="w-8 h-8 animate-spin-slow mb-3" />
                <span className="font-mono text-[8px] tracking-widest uppercase">Revelando fotografía...</span>
              </div>
            )}

            {/* Zen Background Audio for Slideshow */}
            {isCurrentlyActive && !isMuted && (
              <audio
                src="https://assets.mixkit.co/music/preview/mixkit-zen-meditation-water-bowl-2294.mp3"
                autoPlay
                loop
                ref={(audio) => {
                  if (audio) {
                    audio.volume = 0.45;
                  }
                }}
              />
            )}
          </div>
        )}

        {/* Ambient Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#081624]/80 via-transparent to-[#081624]/20 z-1 pointer-events-none" />
      </div>

      {/* TOP BRAND HUD HEADER */}
      <div className="flex items-center justify-between relative mt-4 md:mt-2 z-30 w-full">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-[#D2A454] animate-spin-slow" />
          <span className="font-serif text-2xl tracking-[0.25em] text-[#F0F4F2] font-light">COSTA LUCERO</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-6 font-mono text-[9px] tracking-widest text-[#F0F4F2]/75 bg-[#081624]/50 backdrop-blur-md px-4 py-2 rounded-full border border-white/5">
            <span className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-[#D2A454] animate-ping" />
              SINTONÍA: ESTRELLA ABISAL
            </span>
            <span>COORDENADAS: {exp.lat}°S / {exp.lng}°W</span>
          </div>
        </div>
      </div>

      {/* MIDDLE BLANK SPACE */}
      <div className="flex-grow" />

      {/* LOWER LEFT CARD DESCRIPTION */}
      <div className="w-full relative z-20 flex justify-between items-end mb-4">
        <div className="flex flex-col items-start text-left max-w-[70%] sm:max-w-[60%] md:pl-8 pointer-events-auto">
          <div className="mb-3">
            <h2 className="font-serif text-3xl md:text-5xl lg:text-6xl font-extralight tracking-wide leading-tight text-white drop-shadow-lg filter saturate-[1.1]">
              {exp.title}
            </h2>
            <div className="w-20 h-[2px] bg-[#D2A454] mt-3 mb-1" />
          </div>

          {exp.location && (
            <div className="mb-3 flex items-center gap-1.5 justify-start text-[#D2A454] font-mono text-[9px] tracking-[0.15em] uppercase font-bold drop-shadow-md">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{exp.location}</span>
            </div>
          )}

          {/* BADGE DE TESTIMONIOS — Rating promedio + autor */}
          {exp.testimonials && exp.testimonials.length > 0 && (() => {
            const avgRating = (exp.testimonials.reduce((acc, t) => acc + (t.rating || 5), 0) / exp.testimonials.length).toFixed(1);
            const lastTestimonial = exp.testimonials[exp.testimonials.length - 1];
            return (
              <div className="mb-4 flex items-center gap-2 bg-[#081624]/50 backdrop-blur-sm border border-white/10 rounded-xl px-2.5 py-1.5 w-fit">
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-[#D2A454] fill-[#D2A454]" />
                  <span className="font-sans text-[10px] font-bold text-[#D2A454]">{avgRating}</span>
                </div>
                <div className="w-px h-3 bg-white/20" />
                <span className="font-sans text-[9px] text-stone-300 truncate max-w-[120px]">
                  {lastTestimonial.name || lastTestimonial.author || 'Huésped'}
                </span>
                <span className="font-mono text-[7px] text-stone-500 uppercase tracking-wider">
                  &middot; {exp.testimonials.length} reseña{exp.testimonials.length !== 1 ? 's' : ''}
                </span>
              </div>
            );
          })()}

          <motion.button
            id={`btn-ver-experiencia-${exp.id}`}
            onClick={() => onOpenDetails(exp)}
            className="flex items-center gap-2.5 px-6 py-3 mb-6 rounded-full bg-[#1C4163] border-2 border-[#D2A454] text-[#F0F4F2] hover:text-[#D2A454] font-sans font-medium hover:border-[#D2A454] tracking-widest text-xs transition-all duration-300 cursor-pointer shadow-[0_4px_20px_rgba(207,163,96,0.3)] bg-opacity-95 hover:shadow-[0_0_25px_rgba(207,163,96,0.5)]"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
          >
            <Eye className="w-4 h-4 text-[#D2A454]" />
            <span className="font-semibold">VER DETALLES</span>
            <span className="text-[#D2A454]">➔</span>
          </motion.button>
        </div>

        {/* SIDEBAR ÍCONOS */}
        <div className="absolute right-4 bottom-6 pointer-events-auto flex flex-col items-center gap-7 z-40">
          {/* 1. PERFIL ANFITRIÓN */}
          <div
            className="relative cursor-pointer group"
            onClick={() => onOpenHostProfile(exp)}
          >
            <motion.div
              className="w-6 h-6 rounded-full overflow-hidden transition-all duration-200 border border-white/35 opacity-50 group-hover:opacity-100 group-hover:border-white group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.7)]"
              whileHover={{ scale: 1.18 }}
              whileTap={{ scale: 0.92 }}
            >
              <img
                src={exp.host?.avatar || (HOSTS_INFO[exp.id] || HOSTS_INFO['abisal-domo']).avatar}
                alt={exp.host?.name || (HOSTS_INFO[exp.id] || HOSTS_INFO['abisal-domo']).name}
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </motion.div>
            <span className="absolute bottom-1 right-1 w-2 h-2 rounded-full border border-[#081624] bg-emerald-400 animate-pulse" />
          </div>

          {/* 2. RESEÑAS */}
          <motion.div
            className="text-white/35 hover:text-white cursor-pointer transition-colors duration-200 group"
            onClick={() => onOpenReviews(exp)}
            whileHover={{ scale: 1.18 }}
            whileTap={{ scale: 0.92 }}
          >
            <MessageCircle className="w-6 h-6 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
          </motion.div>

          {/* 3. MAPA */}
          {exp.lat !== 0 && exp.lng !== 0 && (
            <motion.button
              onClick={toggleMapView}
              className={`transition-colors duration-200 group cursor-pointer ${isMapView ? 'text-[#D2A454]' : 'text-white/35 hover:text-white'}`}
              whileHover={{ scale: 1.18 }}
              whileTap={{ scale: 0.92 }}
            >
              <Navigation className={`w-5.5 h-5.5 rotate-45 ${isMapView ? 'drop-shadow-[0_0_8px_rgba(210,164,84,0.8)]' : 'group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]'}`} />
            </motion.button>
          )}

          {/* 4. ELENA IA */}
          <motion.button
            onClick={onOpenConcierge}
            className="text-white/35 hover:text-white transition-colors duration-200 cursor-pointer group"
            whileHover={{ scale: 1.18, rotate: 10 }}
            whileTap={{ scale: 0.92 }}
          >
            <Sparkles className="w-6 h-6 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
          </motion.button>

          {/* 4.1. CALENDARIO DE CITAS DE TRABAJO */}
          <motion.button
            onClick={() => onOpenBooking(exp)}
            className="text-white/35 hover:text-white transition-colors duration-200 cursor-pointer group"
            whileHover={{ scale: 1.18 }}
            whileTap={{ scale: 0.92 }}
            title="Calendario y Citas de Trabajo"
          >
            <Calendar className="w-5.5 h-5.5 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
          </motion.button>

          {/* 4.5. SONIDO (MUTE/UNMUTE) */}
          {isCurrentlyActive && (
            <motion.button
              onClick={() => setIsMuted(!isMuted)}
              className={`transition-all duration-200 cursor-pointer group ${
                !isMuted ? 'text-[#D2A454]' : 'text-white/35 hover:text-white'
              }`}
              whileHover={{ scale: 1.18 }}
              whileTap={{ scale: 0.92 }}
              title={isMuted ? "Activar sonido" : "Silenciar"}
            >
              {isMuted ? (
                <VolumeX className="w-6 h-6 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
              ) : (
                <Volume2 className="w-6 h-6 drop-shadow-[0_0_8px_rgba(210,164,84,0.8)] animate-pulse" />
              )}
            </motion.button>
          )}

          {/* 5. LIKE */}
          <motion.button
            onClick={handleLikeClick}
            className={`transition-all duration-200 cursor-pointer group ${
              isLiked ? 'text-[#D2A454]' : 'text-white/35 hover:text-white'
            }`}
            whileHover={{ scale: 1.18 }}
            whileTap={{ scale: 0.92 }}
          >
            <Heart className={`w-6 h-6 ${
              isLiked
                ? 'fill-current drop-shadow-[0_0_8px_rgba(210,164,84,0.7)]'
                : 'group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]'
            }`} />
          </motion.button>

          <div className="relative group">
            <motion.button
              onClick={() => onOpenShare(exp)}
              className="text-white/35 hover:text-white transition-colors duration-200 cursor-pointer"
              whileHover={{ scale: 1.18 }}
              whileTap={{ scale: 0.92 }}
            >
              <Share2 className="w-6 h-6 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
});
