import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Experience } from 'shared';
import { 
  X, Calendar, Users, ShieldCheck, Heart, Compass, 
  Sparkles, MapPin, Droplets, Trees, Wind, Leaf, Flame, Sun, Bed, Home,
  Moon, Bath, Wifi, Tv, Coffee, Snowflake, Utensils,
  MessageCircle, BookOpen, Navigation, ShoppingBag, CheckCircle, Info, Lock, Camera,
  ChevronLeft, ChevronRight
} from 'lucide-react';

interface BottomDrawerProps {
  experience: Experience | null;
  onClose: () => void;
  onOpenBooking: () => void;
}

const LucideIconMap: Record<string, any> = {
  Droplets,
  Trees,
  Compass,
  Wind,
  Leaf,
  Sparkles,
  Flame,
  Sun,
  Bed,
  Home,
  Wifi,
  Tv,
  Coffee,
  Snowflake,
  Utensils,
  Bath,
  Users,
  Calendar,
  Moon,
  BookOpen,
  Navigation,
  ShoppingBag,
  CheckCircle,
  Info,
  Lock,
  Camera
};

function AmenityIcon({ name, className }: { name: string; className?: string }) {
  const IconComponent = LucideIconMap[name] || Sparkles;
  return <IconComponent className={className} />;
}

function formatStatValue(val: string) {
  if (!val) return '—';
  // Common numeric extractions
  const numMatch = val.match(/\d+/);
  if (numMatch) {
    return numMatch[0];
  }
  // Common keyword simplifications
  const lower = val.toLowerCase();
  if (lower.includes('grupo')) return 'Grupos';
  if (lower.includes('sendero')) return 'Senderos';
  if (lower.includes('guía') || lower.includes('guia')) return 'Guía';
  if (lower.includes('diaria')) return 'Diario';
  if (lower.includes('fogón') || lower.includes('fogon')) return 'Fogón';
  if (lower.includes('menú') || lower.includes('menu')) return 'Menú';
  if (lower.includes('sintoniza')) return 'Sintonía';
  if (lower.includes('única') || lower.includes('unica') || lower.includes('autor')) return '1';
  if (lower.includes('torno')) return 'Torno';
  if (lower.includes('arcilla')) return 'Arcilla';
  if (lower.includes('pedido')) return 'Pedido';
  
  const cleaned = val.replace(/Solo\s+|Límite\s+|mín\.?|mínima\s*/gi, '').trim();
  return cleaned.split(' ')[0] || '1';
}

function formatBookingPrice(price: string) {
  if (!price) return '';
  const match = price.match(/[\d,.]+/);
  if (match) {
    return `$${match[0]} / noche`;
  }
  return price;
}

function getAirbnbStats(id: string) {
  switch (id) {
    case 'abisal-domo':
      return { guests: 2, rooms: 1, beds: 1, minNights: 3 };
    case 'santuario-niebla':
      return { guests: 4, rooms: 2, beds: 2, minNights: 1 };
    case 'nido-bambu':
      return { guests: 12, rooms: 1, beds: 4, minNights: 1 };
    case 'faro-cosmos':
      return { guests: 4, rooms: 1, beds: 2, minNights: 2 };
    default:
      return { guests: 2, rooms: 1, beds: 1, minNights: 1 };
  }
}

const getThreeImportantThings = (id: string, genre: string) => {
  if (id === 'abisal-domo' || genre === 'hospedaje') {
    return [
      { label: 'Terraza Privada', icon: 'Home', desc: 'Espacio de contemplación exterior rodeado de naturaleza.' },
      { label: 'Tina Volcánica', icon: 'Bath', desc: 'Baño termal caliente alimentado por vertientes puras del subsuelo.' },
      { label: 'Vista al Mar', icon: 'Camera', desc: 'Mirador de arquitectura costera tallada frente a los acantilados.' }
    ];
  }
  if (id === 'santuario-niebla' || genre === 'atractivo') {
    return [
      { label: 'Vista Panorámica', icon: 'Camera', desc: 'Mirador fotográfico de 360 grados sobre el dosel.' },
      { label: 'Estacionamiento Verde', icon: 'Navigation', desc: 'Estacionamiento ecológico integrado con pavimento permeable.' },
      { label: 'Tiendas de Oficio', icon: 'ShoppingBag', desc: 'Boutique comunitaria de souvenirs locales y artesanías.' }
    ];
  }
  if (id === 'nido-bambu' || genre === 'restaurante') {
    return [
      { label: 'Huerta Orgánica', icon: 'Leaf', desc: 'Cosecha directa de hierbas e ingredientes nativos.' },
      { label: 'Fuego de Leña', icon: 'Flame', desc: 'Cocciones lentas sobre brasas alimentadas por maderas caídas.' },
      { label: 'Plataforma en el Río', icon: 'Droplets', desc: 'Espacio gastronómico acústico sobre el caudal fluyente del río.' }
    ];
  }
  if (id === 'faro-cosmos' || genre === 'producto') {
    return [
      { label: 'Piezas de Autor', icon: 'Sparkles', desc: 'Objetos y cerámicas moldeados manualmente de forma única.' },
      { label: 'Materiales Nativos', icon: 'Leaf', desc: 'Uso exclusivo de arcillas, barros y tintas locales.' },
      { label: 'Cocción con Copal', icon: 'Flame', desc: 'Horneado tradicional con resinas que impregnan aromas sagrados.' }
    ];
  }

  return [
    { label: 'Vista Panorámica', icon: 'Camera', desc: 'Miradores fotográficos orientados a puntos estratégicos.' },
    { label: 'Estacionamiento Verde', icon: 'Navigation', desc: 'Zonas de estacionamiento de bajo impacto.' },
    { label: 'Tiendas de Oficio', icon: 'ShoppingBag', desc: 'Boutique comunitaria local.' }
  ];
};

export default function BottomDrawer({ experience, onClose, onOpenBooking }: BottomDrawerProps) {
  if (!experience) return null;

  const LOGO_SVG_DATA_URI = "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='48' fill='%23081624' stroke='%23D2A454' stroke-width='2'/%3E%3Ccircle cx='50' cy='50' r='42' fill='none' stroke='%23D2A454' stroke-width='0.5' stroke-dasharray='2,2'/%3E%3Cpath d='M50 15 L53 47 L85 50 L53 53 L50 85 L47 53 L15 50 L47 47 Z' fill='%23D2A454'/%3E%3Ccircle cx='50' cy='50' r='4' fill='%23081624' stroke='%23D2A454' stroke-width='1.5'/%3E%3C/svg%3E";
  const imagesToShow = (experience.imageUrls && experience.imageUrls.length > 0) ? experience.imageUrls : [LOGO_SVG_DATA_URI];

  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftStart, setScrollLeftStart] = useState(0);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    setIsDragging(true);
    setStartX(e.pageX - el.offsetLeft);
    setScrollLeftStart(el.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    e.preventDefault();
    const el = e.currentTarget;
    const x = e.pageX - el.offsetLeft;
    const walk = (x - startX) * 1.4; // Ajuste de velocidad del arrastre
    el.scrollLeft = scrollLeftStart - walk;
  };

  const handleMouseUpOrLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    
    const el = e.currentTarget;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    el.scrollTo({
      left: index * el.clientWidth,
      behavior: 'smooth'
    });
    setCurrentImgIndex(index);
  };

  const handlePrevSlide = () => {
    const el = document.getElementById('drawer-gallery-scroll');
    if (el) {
      const nextIndex = Math.max(0, currentImgIndex - 1);
      el.scrollTo({
        left: nextIndex * el.clientWidth,
        behavior: 'smooth'
      });
      setCurrentImgIndex(nextIndex);
    }
  };

  const handleNextSlide = () => {
    const el = document.getElementById('drawer-gallery-scroll');
    if (el) {
      const nextIndex = Math.min(imagesToShow.length - 1, currentImgIndex + 1);
      el.scrollTo({
        left: nextIndex * el.clientWidth,
        behavior: 'smooth'
      });
      setCurrentImgIndex(nextIndex);
    }
  };

  const handleDotClick = (index: number) => {
    const el = document.getElementById('drawer-gallery-scroll');
    if (el) {
      el.scrollTo({
        left: index * el.clientWidth,
        behavior: 'smooth'
      });
      setCurrentImgIndex(index);
    }
  };

  const airbnbStats = getAirbnbStats(experience.id);

  // Generate beautiful custom booking text based on experience genre
  const getWhatsAppLinkAndLabel = () => {
    const hostFirstName = experience.host?.name ? experience.host.name.split(' ')[0] : 'Lucía';
    const rawPhone = experience.host?.phone || '5491112345678';
    const cleanPhone = rawPhone.replace(/[^0-9]/g, '');
    const targetPhone = cleanPhone || '5491112345678';

    let text = `Hola ${hostFirstName}! Me interesa reservar la estadía "${experience.title}" por el precio de ${experience.bookingPrice}. ¿Tienen disponibilidad de alojamiento?`;
    let label = 'RESERVAR HOSPEDAJE';
    let labelSub = 'RESERVA POR WHATSAPP';
    
    if (experience.genre === 'restaurante') {
      text = `Hola ${hostFirstName}! Me interesa reservar una mesa en la experiencia gastronómica "${experience.title}" por el valor de ${experience.bookingPrice}. ¿Tienen disponibilidad?`;
      label = 'RESERVAR MESA';
      labelSub = 'RESERVA GASTRONÓMICA';
    } else if (experience.genre === 'atractivo') {
      text = `Hola ${hostFirstName}! Me interesa agendar una visita o recorrido guiado para conocer "${experience.title}" por el valor de ${experience.bookingPrice}. ¿Me podrías indicar los horarios?`;
      label = 'RESERVAR VISITA';
      labelSub = 'RESERVA DE ATRACTIVO';
    } else if (experience.genre === 'producto') {
      text = `Hola ${hostFirstName}! Me interesa consultar la compra de los productos artesanales en "${experience.title}". ¿Me podrías indicar cómo coordinar la entrega de las piezas?`;
      label = 'COMPRAR ARTESANÍAS';
      labelSub = 'CATÁLOGO DE PRODUCTO LOCAL';
    } else if (experience.genre === 'general') {
      text = `Hola ${hostFirstName}! Vi el video de "${experience.title}" en la web de Costa Lucero y me gustaría hacer una consulta general.`;
      label = 'CONTACTAR POR WHATSAPP';
      labelSub = 'MÁS INFORMACIÓN';
    }
    
    return {
      href: `https://wa.me/${targetPhone}?text=${encodeURIComponent(text)}`,
      label,
      labelSub
    };
  };

  const bookingDetails = getWhatsAppLinkAndLabel();

  return (
    <div id={`drawer-portal-${experience.id}`} className="fixed inset-0 z-45 overflow-hidden flex items-end justify-center pointer-events-none">
      {/* Absolute dark backdrop overlay */}
      <motion.div
        className="absolute inset-0 bg-[#081624]/85 backdrop-blur-md pointer-events-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />

      {/* Airbnb-Inspired Luxury Lodging Sheet component */}
      <motion.div
        id={`airbnb-bottom-sheet-${experience.id}`}
        className="relative w-full max-w-5xl h-[90vh] md:h-[85vh] bg-[#13304A] border-t border-[#D2A454]/40 rounded-t-[32px] overflow-hidden pointer-events-auto flex flex-col shadow-[0_-15px_45px_rgba(8,22,36,0.95)] z-50 text-[#F0F4F2]"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 170, damping: 23 }}
      >
        {/* Top drag handle indicator */}
        <div className="w-full flex justify-center py-3 cursor-pointer bg-[#13304A] shrink-0 z-30" onClick={onClose}>
          <div className="w-12 h-1 rounded-full bg-[#D2A454]/40 hover:bg-[#D2A454] transition-colors duration-300" />
        </div>

        {/* Floating Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-40 w-10 h-10 rounded-full border border-white/10 bg-[#081624]/85 backdrop-blur-md flex items-center justify-center text-[#F0F4F2] hover:border-[#D2A454] hover:text-[#D2A454] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer shadow-lg"
          aria-label="Cerrar detalles"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content Viewport scrollable */}
        <div className="overflow-y-auto flex-grow scrollbar-thin scrollbar-thumb-[#D2A454]/20 space-y-6">
          
          {/* SEC 1: HIGH FIDELITY IMAGE CAROUSEL — TÁCTIL Y FLUIDO EDGE-TO-EDGE */}
          <div className="relative w-full h-72 md:h-[460px] bg-stone-950 overflow-hidden group select-none">
            {/* Contenedor Deslizable Horizontal Táctil */}
            <div 
              id="drawer-gallery-scroll"
              className={`w-full h-full flex overflow-x-auto overflow-y-hidden ${
                isDragging ? '' : 'snap-x snap-mandatory scroll-smooth'
              } cursor-grab active:cursor-grabbing`}
              style={{ 
                scrollbarWidth: 'none', 
                msOverflowStyle: 'none',
                scrollSnapType: isDragging ? 'none' : 'x mandatory'
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUpOrLeave}
              onMouseLeave={handleMouseUpOrLeave}
              onScroll={(e) => {
                if (isDragging) return;
                const target = e.currentTarget;
                const index = Math.round(target.scrollLeft / target.clientWidth);
                if (index !== currentImgIndex && index >= 0 && index < imagesToShow.length) {
                  setCurrentImgIndex(index);
                }
              }}
            >
              {imagesToShow.map((url, idx) => (
                <div 
                  key={idx}
                  className="w-full h-full flex-shrink-0 snap-center relative select-none"
                >
                  <img
                    src={url}
                    alt={`${experience.title}-${idx}`}
                    className="w-full h-full object-cover pointer-events-none select-none"
                    referrerPolicy="no-referrer"
                    loading={idx === 0 ? "eager" : "lazy"}
                    decoding="async"
                    draggable={false}
                  />
                </div>
              ))}
            </div>

            {/* Flechas de navegación discreta para escritorio */}
            {imagesToShow.length > 1 && (
              <>
                <button
                  onClick={handlePrevSlide}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 border border-white/10 flex items-center justify-center text-white hover:bg-[#D2A454] hover:text-[#081624] hover:scale-110 active:scale-95 transition-all opacity-0 group-hover:opacity-100 cursor-pointer shadow-md z-10 hidden md:flex"
                  aria-label="Imagen anterior"
                >
                  <ChevronLeft className="w-5 h-5 stroke-[2]" />
                </button>
                <button
                  onClick={handleNextSlide}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 border border-white/10 flex items-center justify-center text-white hover:bg-[#D2A454] hover:text-[#081624] hover:scale-110 active:scale-95 transition-all opacity-0 group-hover:opacity-100 cursor-pointer shadow-md z-10 hidden md:flex"
                  aria-label="Siguiente imagen"
                >
                  <ChevronRight className="w-5 h-5 stroke-[2]" />
                </button>
              </>
            )}

            {/* Dots indicadores interactivos — solo si hay más de 1 imagen */}
            {imagesToShow.length > 1 && (
              <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10 pointer-events-none">
                {imagesToShow.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleDotClick(idx)}
                    className={`rounded-full transition-all duration-300 pointer-events-auto cursor-pointer border-none focus:outline-none ${
                      currentImgIndex === idx
                        ? 'w-5 h-1.5 bg-[#D2A454] opacity-100'
                        : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/75'
                    }`}
                    aria-label={`Ir a imagen ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* 2. PRESENTATION BLOCK: TITLE, RATING & CATEGORY (Debajo de la imagen) */}
          <div className="max-w-3xl mx-auto w-full px-6 md:px-8 pt-3 text-left">
            <div className="space-y-1">
              <h3 className="font-serif text-2xl md:text-4xl font-light tracking-wide text-white leading-tight">
                {experience.title}
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="text-[#D2A454] text-sm font-semibold flex items-center gap-1">
                  ★ 4.98
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                <span className="text-[#D2A454]/60 text-[9px] font-mono tracking-widest uppercase bg-[#D2A454]/10 px-2.5 py-0.5 rounded-md border border-[#D2A454]/20 font-bold shrink-0">
                  {experience.genre === 'restaurante' ? '🍽️ Comer' : experience.genre === 'atractivo' ? '🏔️ Atractivo' : experience.genre === 'producto' ? '🛍️ Producto' : experience.genre === 'general' ? '🌿 General' : '🏨 Hospedaje'}
                </span>
                {experience.location && (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                    <span className="text-stone-400 text-xs font-light">{experience.location}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Minimalist Numeric Stats Bar below the Presentation (Only for Lodging) */}
          {experience.genre === 'hospedaje' && (
            <div className="max-w-3xl mx-auto w-full px-6 md:px-8">
              <div className="flex justify-start items-center gap-6 md:gap-8 bg-[#081624]/20 py-3 px-5 rounded-xl border border-white/5 shadow-inner">
                <div className="flex items-center gap-2" title="Huéspedes">
                  <Users className="w-4.5 h-4.5 text-[#D2A454]" />
                  <span className="font-mono text-xs md:text-sm font-light text-white">{airbnbStats.guests}</span>
                </div>
                <div className="w-px h-3 bg-white/10" />
                
                <div className="flex items-center gap-2" title="Dormitorios">
                  <Home className="w-4.5 h-4.5 text-[#D2A454]" />
                  <span className="font-mono text-xs md:text-sm font-light text-white">{airbnbStats.rooms}</span>
                </div>
                <div className="w-px h-3 bg-white/10" />

                <div className="flex items-center gap-2" title="Camas">
                  <Bed className="w-4.5 h-4.5 text-[#D2A454]" />
                  <span className="font-mono text-xs md:text-sm font-light text-white">{airbnbStats.beds}</span>
                </div>
                <div className="w-px h-3 bg-white/10" />

                <div className="flex items-center gap-2" title="Estadía mínima">
                  <Moon className="w-4.5 h-4.5 text-[#D2A454]" />
                  <span className="font-mono text-xs md:text-sm font-light text-white">{airbnbStats.minNights}</span>
                </div>
              </div>
            </div>
          )}

          {/* SEC 2: DYNAMIC CUSTOM-STYLED BRAND FICHA FLOW */}
          <div className="max-w-3xl mx-auto w-full px-6 md:px-8 space-y-8 pb-10">
            
            {/* Narrativa / Descripción del Lugar (Universal) */}
            <div className="space-y-4 pt-1 text-left">
              <div className="flex items-center gap-2 text-[#D2A454] mb-2">
                <Compass className="w-4 h-4 text-[#D2A454]" />
                <h4 className="font-serif text-xs tracking-[0.2em] uppercase font-bold">DESCRIPCIÓN DE LA EXPERIENCIA</h4>
              </div>
              {/* Párrafo Gancho de alta sensibilidad */}
              <p className="font-serif italic text-base md:text-lg text-[#D2A454] font-light leading-relaxed pl-3 border-l border-[#D2A454]/40 py-1">
                "{experience.paraGancho}"
              </p>
              {/* 2-3 Párrafos del cuerpo poético */}
              <div className="space-y-4 pt-2">
                {(experience.bodyNarrative || []).map((paragraph, index) => (
                  <p key={index} className="font-sans text-xs md:text-sm text-stone-300 leading-relaxed font-light text-justify">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            {/* 3 Cosas más importantes (Destacados) */}
            {(() => {
              const validDestacados = experience.destacados?.filter(d => d.label && d.label.trim() !== '') || [];
              const showDestacados = experience.genre !== 'general' || validDestacados.length > 0;
              if (!showDestacados) return null;
              
              return (
                <div className="pt-8 pb-4 border-t border-white/5 flex justify-around items-center text-center gap-4">
                  {(validDestacados.length > 0
                    ? validDestacados
                    : getThreeImportantThings(experience.id, experience.genre)
                  ).map((item, idx) => (
                    <div key={idx} className="flex flex-col items-center space-y-2 flex-1" title={item.desc}>
                      <div className="text-[#D2A454] transition-transform duration-300 hover:scale-110">
                        <AmenityIcon name={item.icon} className="w-10 h-10 md:w-12 md:h-12 stroke-[1.25]" />
                      </div>
                      <span className="font-sans text-xs md:text-sm text-stone-300 font-light max-w-[140px] leading-snug">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* DYNAMIC TEMPLATE 1: HOSPEDAJE SPECIFICATIONS (Airbnb-style detail matrix) */}
            {experience.genre === 'hospedaje' && (
              <>
                {/* Amenities block - Airbnb style with descriptions */}
                <div className="space-y-5 pt-6 border-t border-white/5">
                  <h4 className="font-serif text-xs tracking-[0.2em] text-[#D2A454] uppercase font-bold text-left">AMENIDADES</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                    {experience.amenities.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-3.5 text-left">
                        <div className="text-[#D2A454] flex-shrink-0 mt-0.5">
                          <AmenityIcon name={item.iconName} className="w-5 h-5 stroke-[1.5]" />
                        </div>
                        <div className="space-y-0.5">
                          <h5 className="font-sans text-xs font-semibold text-white tracking-wide uppercase">{item.title}</h5>
                          {item.description && (
                            <p className="font-sans text-[11px] text-stone-400 font-light leading-relaxed">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-white/5">
                  <div className="flex items-center gap-2 text-[#D2A454]">
                    <Lock className="w-4 h-4 text-[#D2A454]" />
                    <h4 className="font-serif text-xs tracking-[0.2em] uppercase font-bold">REGLAS Y RENDIMIENTO DEL TEMPLO</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-black/25 border border-white/5 space-y-3 text-left">
                      <span className="font-mono text-[8px] tracking-[0.15em] text-[#D2A454] font-bold block uppercase">DETALLES DE ALOJAMIENTO (Airbnb Style)</span>
                      <ul className="space-y-2 text-xs text-stone-300 font-light list-disc list-inside text-left">
                        {experience.hospedajeSpecs && experience.hospedajeSpecs.length > 0 ? (
                          experience.hospedajeSpecs.map((spec, sIdx) => {
                            const [labelPart, valPart] = spec.split(':');
                            return (
                              <li key={sIdx}>
                                {valPart ? (
                                  <>
                                    <strong className="text-white">{labelPart.trim()}:</strong> {valPart.trim()}
                                  </>
                                ) : (
                                  spec
                                )}
                              </li>
                            );
                          })
                        ) : (
                          <>
                            <li><strong className="text-white">Check-in:</strong> 15:00 - 19:00 hrs (Registro solar guiado)</li>
                            <li><strong className="text-white">Check-out:</strong> 11:00 hrs</li>
                            <li><strong className="text-white">Autosuficiencia:</strong> Energía 100% fotovoltaica almacenada</li>
                            <li><strong className="text-white">Aislamiento acústico:</strong> Vidrio templado doble de baja emisividad</li>
                          </>
                        )}
                      </ul>
                    </div>
                    <div className="p-4 rounded-xl bg-black/25 border border-white/5 space-y-3 text-left">
                      <span className="font-mono text-[8px] tracking-[0.15em] text-[#D2A454] font-bold block uppercase">REGLAS SENSORIALES SOBERANAS</span>
                      <ul className="space-y-2 text-xs text-stone-300 font-light list-disc list-inside text-left">
                        {experience.hospedajeRules && experience.hospedajeRules.length > 0 ? (
                          experience.hospedajeRules.map((rule, rIdx) => (
                            <li key={rIdx}>{rule}</li>
                          ))
                        ) : (
                          <>
                            <li>Prohibido el uso de amplificadores de sonido externos.</li>
                            <li>Separación circular absoluta de residuos biológicos de descarte.</li>
                            <li>Sugerencia estricta de jabones y aceites orgánicos biodegradables.</li>
                            <li>Bóveda celeste libre de ruidos electromagnéticos.</li>
                          </>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* DYNAMIC TEMPLATE 2: RESTAURANTE MENU SPECIFICATIONS */}
            {experience.genre === 'restaurante' && experience.menu && experience.menu.length > 0 && (
              <>
                <div className="space-y-5 pt-6 border-t border-white/5">
                  <div className="flex items-center gap-2 text-[#D2A454]">
                    <BookOpen className="w-4 h-4 text-[#D2A454]" />
                    <h4 className="font-serif text-xs tracking-[0.2em] uppercase font-bold">CARTA DEL TEMPLO GASTRONÓMICO (KM 0)</h4>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {experience.menu.map((dish, dishIdx) => (
                      <div key={dishIdx} className="p-4 md:p-5 rounded-2xl bg-[#081624]/40 border border-[#D2A454]/10 hover:border-[#D2A454]/30 transition-all duration-300 flex flex-col justify-between shadow-md group relative overflow-hidden text-left">
                        {/* Elegant background indicator */}
                        <div className="absolute top-0 right-0 w-8 h-8 rounded-bl-xl bg-[#D2A454]/5 flex items-center justify-center text-[#D2A454]/20 group-hover:bg-[#D2A454]/10 transition-colors">
                          <Utensils className="w-3.5 h-3.5" />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <h5 className="font-serif text-[13px] md:text-sm font-semibold text-white tracking-wide group-hover:text-[#D2A454] transition-colors">
                              {dish.name}
                            </h5>
                            <span className="font-mono text-[10px] font-bold text-[#D2A454] shrink-0 bg-[#D2A454]/10 px-2 py-0.5 rounded-md border border-[#D2A454]/25">
                              {dish.price}
                            </span>
                          </div>
                          <p className="font-sans text-[11px] text-stone-300 leading-relaxed font-light">
                            {dish.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-black/25 border border-[#D2A454]/20 space-y-2 text-left">
                  <div className="flex items-center gap-2 text-[#D2A454]">
                    <Sparkles className="w-3.5 h-3.5 text-[#D2A454]" />
                    <span className="font-mono text-[8.5px] uppercase tracking-wider font-extrabold">PRÁCTICAS BIOCLIMÁTICAS EN COCINA</span>
                  </div>
                  <p className="font-sans text-[11px] text-stone-300 leading-relaxed font-light">
                    {experience.restauranteSpecs || 'Nuestras cocciones se ejecutan utilizando leña de poda controlada y carbón vegetal de descarte. La cosecha de hierbas e ingredientes nativos se realiza menos de 30 minutos antes del cubierto en la huerta orgánica que rodea el comedor.'}
                  </p>
                </div>
              </>
            )}

            {/* DYNAMIC TEMPLATE 3: ATRACTIVO SPECIFICATIONS (Contents, How to get there, Nearby places) */}
            {experience.genre === 'atractivo' && experience.atractivoDetails && (
              <div className="space-y-6 pt-6 border-t border-white/5">
                
                {/* ¿Qué contiene? */}
                <div className="space-y-3 text-left">
                  <div className="flex items-center gap-2 text-[#D2A454]">
                    <CheckCircle className="w-4 h-4 text-[#D2A454]" />
                    <h4 className="font-serif text-xs tracking-[0.2em] uppercase font-bold">¿QUÉ CONTIENE ESTA UBICACIÓN?</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {experience.atractivoDetails.queContiene.map((item, itemIdx) => (
                      <div key={itemIdx} className="flex items-start gap-3 p-3 rounded-xl bg-black/20 border border-white/5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#D2A454] mt-1.5 shrink-0" />
                        <p className="font-sans text-xs text-stone-300 leading-relaxed font-light">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ¿Cómo Llegar? */}
                <div className="space-y-3 pt-2 text-left">
                  <div className="flex items-center gap-2 text-[#D2A454]">
                    <Navigation className="w-4 h-4 text-[#D2A454]" />
                    <h4 className="font-serif text-xs tracking-[0.2em] uppercase font-bold">INSTRUCCIONES DE ACCESO (CÓMO LLEGAR)</h4>
                  </div>
                  <div className="p-4.5 rounded-2xl bg-[#081624]/40 border border-[#D2A454]/25 space-y-4 shadow-inner">
                    {experience.atractivoDetails.comoLlegarSteps.map((step, stepIdx) => {
                      const [title, desc] = step.split(':');
                      return (
                        <div key={stepIdx} className="flex gap-3.5 items-start">
                          <span className="font-mono text-xs font-bold text-[#D2A454] bg-[#D2A454]/10 rounded-full w-5 h-5 flex items-center justify-center border border-[#D2A454]/30 shrink-0">
                            {stepIdx + 1}
                          </span>
                          <div className="text-left">
                            <span className="font-sans text-[11px] font-bold text-white tracking-wide uppercase block">{title}</span>
                            <span className="font-sans text-xs text-stone-300 font-light leading-relaxed block mt-0.5">{desc}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Sitios de Interés de la Cuenca */}
                <div className="space-y-3 pt-2 text-left">
                  <div className="flex items-center gap-2 text-[#D2A454]">
                    <MapPin className="w-4 h-4 text-[#D2A454]" />
                    <h4 className="font-serif text-xs tracking-[0.2em] uppercase font-bold">INDICACIONES Y PUNTOS CERCANOS EN LA CUENCA</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    {experience.atractivoDetails.sitiosCercanos.map((loc, locIdx) => {
                      const [pName, pTime] = loc.split('(');
                      return (
                        <div key={locIdx} className="p-3 rounded-xl bg-[#081624]/40 border border-white/5 flex items-center justify-between gap-2 border-l-2 border-l-[#D2A454]/65">
                          <div className="text-left">
                            <span className="font-serif text-[11px] font-light text-white block leading-snug">{pName.trim()}</span>
                            <span className="font-mono text-[6.5px] text-stone-400 block tracking-[0.1em] uppercase mt-0.5">SENDERO DE CUSTODIA</span>
                          </div>
                          {pTime && (
                            <span className="font-mono text-[8px] bg-[#D2A454]/10 border border-[#D2A454]/30 text-[#D2A454] px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
                              {pTime.replace(')', '')}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}

            {/* DYNAMIC TEMPLATE 4: PRODUCTO LOCAL SPECIFICATIONS (Items, Materials, Dimensions, Prices) */}
            {experience.genre === 'producto' && experience.localProducts && experience.localProducts.length > 0 && (
              <div className="space-y-5 pt-6 border-t border-white/5">
                <div className="flex items-center gap-2 text-[#D2A454]">
                  <ShoppingBag className="w-4 h-4 text-[#D2A454]" />
                  <h4 className="font-serif text-xs tracking-[0.2em] uppercase font-bold font-bold">PRODUCTOS ARTESANALES DE AUTOR</h4>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {experience.localProducts.map((prod, prodIdx) => (
                    <div key={prodIdx} className="p-4 md:p-5 rounded-2xl bg-[#081624]/40 border border-[#D2A454]/15 hover:border-[#D2A454]/40 transition-all duration-300 flex flex-col justify-between shadow-md relative group overflow-hidden text-left">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h5 className="font-serif text-sm font-semibold text-white tracking-wide group-hover:text-[#D2A454] transition-colors">
                              {prod.name}
                            </h5>
                            <span className="font-mono text-[7.5px] uppercase tracking-wider text-amber-400/90 mt-0.5 block">
                              Materia: {prod.material}
                            </span>
                          </div>
                          <span className="font-mono text-xs font-bold text-[#D2A454] bg-[#D2A454]/10 border border-[#D2A454]/25 shrink-0 px-2.5 py-0.5 rounded-md">
                            {prod.price}
                          </span>
                        </div>
                        <p className="font-sans text-[11px] text-stone-300 leading-relaxed font-light">
                          {prod.description}
                        </p>
                      </div>
                      
                      <div className="pt-2.5 flex items-center justify-between border-t border-white/5 mt-3 text-[10px]">
                        <span className="font-mono text-[7px] text-stone-400 uppercase tracking-widest leading-none">
                          Dimas: {prod.dimensions}
                        </span>
                        
                        {/* Direct handcrafted piece order WhatsApp hook */}
                        <a
                          href={`https://wa.me/5491112345678?text=${encodeURIComponent(`Hola Lucía! Me interesa comprar la pieza de autor "${prod.name}" del catálogo de "${experience.title}" por el precio de ${prod.price}. ¿Tienen stock o se fabrica por encargo?`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-[7px] font-bold text-[#D2A454] border border-[#D2A454]/30 hover:border-[#D2A454] hover:bg-[#D2A454]/15 px-2.5 py-1.5 rounded-lg uppercase tracking-wider transition-all"
                        >
                          Comprar Pieza
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Firma del Guardián (Host Signature) (Universal) */}
            <div className="pt-6 border-t border-white/5">
              <div className="p-5 rounded-2xl bg-[#081624]/50 border border-[#D2A454]/20 flex flex-col md:flex-row gap-5 items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="relative w-14 h-14 rounded-full overflow-hidden border border-[#D2A454]/60 flex-shrink-0">
                    <img 
                      src={experience.host.avatar} 
                      alt={experience.host.name} 
                      className="w-full h-full object-cover" 
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="text-left">
                    <span className="font-mono text-[7px] tracking-[0.25em] text-[#D2A454] font-bold block mb-0.5">GUARDIÁN DEL TERRITORIO</span>
                    <h5 className="font-serif text-lg font-light text-white leading-tight">{experience.host.name}</h5>
                    <p className="font-mono text-[8px] text-stone-400 gap-1 mt-0.5">{experience.host.yearsPreserving}</p>
                  </div>
                </div>
                <div className="md:max-w-xs text-center md:text-right border-t md:border-t-0 border-white/5 pt-3 md:pt-0 w-full md:w-auto">
                  <p className="font-serif italic text-[11px] leading-relaxed text-[#F0F4F2]/80 font-light">
                    "{experience.host.philosophy}"
                  </p>
                </div>
              </div>
            </div>

            {/* Final aesthetic spacer to breathe */}
            <div className="h-10" />

          </div>

        </div>

        {/* Universal integrated action bar: Price directly merged into a sophisticated brand WhatsApp booking button */}
        {(() => {
          const hasValidPrice = experience.bookingPrice && experience.bookingPrice.trim() !== '—' && experience.bookingPrice.trim() !== '';
          const showPrice = experience.genre !== 'general' && hasValidPrice;
          
          return (
            <div className="p-4 md:p-5 bg-[#13304A] border-t border-white/5 flex justify-center pointer-events-auto z-10 shadow-[0_-8px_25px_rgba(0,0,0,0.15)]">
              <a
                href={bookingDetails.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full max-w-md flex items-center ${
                  !showPrice ? 'justify-center gap-4' : 'justify-between'
                } px-5.5 py-3.5 md:py-4.5 rounded-xl bg-[#13304A] hover:bg-[#1C4163] border border-[#D2A454]/35 hover:border-[#D2A454]/65 transition-all duration-300 shadow-xl cursor-pointer group text-white font-sans`}
              >
                {/* Quick action details */}
                <div className="flex items-center gap-3">
                  <div className="relative w-8 h-8 rounded-full bg-[#25D366]/10 flex items-center justify-center text-[#25D366] border border-[#25D366]/20 group-hover:bg-[#25D366] group-hover:text-white transition-all duration-300 flex-shrink-0">
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span className="absolute top-0 right-0 w-2 h-2 bg-[#25D366] rounded-full animate-ping" />
                    <span className="absolute top-0 right-0 w-2 h-2 bg-[#25D366] rounded-full" />
                  </div>
                  <div className="text-left">
                    <span className="font-mono text-[7px] text-[#D2A454]/80 tracking-[0.2em] block uppercase mb-0.5">{bookingDetails.labelSub}</span>
                    <span className="font-sans text-[10px] md:text-xs font-semibold tracking-wider uppercase group-hover:text-[#F0F4F2]/90 transition-colors">
                      {bookingDetails.label}
                    </span>
                  </div>
                </div>

                {/* Elegant luxury gold divider */}
                {showPrice && (
                  <div className="h-6 w-px bg-[#D2A454]/20 mx-3" />
                )}

                {/* Integrated Price block */}
                {showPrice && (
                  <div className="text-right flex-shrink-0">
                    <span className="font-mono text-[8px] text-[#F0F4F2]/50 block tracking-widest uppercase">TARIFAS</span>
                    <span className="font-serif text-sm md:text-base lg:text-lg font-semibold text-white tracking-wide block mt-0.5">
                      {formatBookingPrice(experience.bookingPrice)}
                    </span>
                  </div>
                )}
              </a>
            </div>
          );
        })()}

      </motion.div>
    </div>
  );
}
