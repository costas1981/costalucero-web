import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Experience } from 'shared';
import { recordInteraction } from '../utils/recommendation';
import L from 'leaflet';
import { 
  Compass, MapPin, Star, Globe, Map, 
  Video, MessageSquare, Heart, CornerUpRight, User,
  Users, Home, Bed, Moon, MessageCircle, Share2, Sparkles, Play
} from 'lucide-react';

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

const REAL_COORDINATES: Record<string, [number, number]> = {
  'abisal-domo': [-46.60, -74.15],      // Patagonia Chilean Fjords
  'santuario-niebla': [10.27, -84.82],   // Costa Rica cloud forest
  'nido-bambu': [-13.30, -72.10],        // Valle Sagrado Peru
  'faro-cosmos': [15.86, -97.08],        // Oaxaca Mexico
};

function getExperienceCoords(exp: Experience, allExps: Experience[]): [number, number] | null {
  if (!exp) return null;
  // If the experience has valid coordinates directly
  if (typeof exp.lat === 'number' && typeof exp.lng === 'number' && exp.lat !== 0 && exp.lng !== 0) {
    return [exp.lat, exp.lng];
  }
  
  // If it's a video and has a linked Ficha ID in exp.duration
  if (exp.duration) {
    const linkedFicha = allExps.find(e => e.id === exp.duration);
    if (linkedFicha && typeof linkedFicha.lat === 'number' && typeof linkedFicha.lng === 'number' && linkedFicha.lat !== 0 && linkedFicha.lng !== 0) {
      return [linkedFicha.lat, linkedFicha.lng];
    }
  }

  // Fallback to REAL_COORDINATES if present
  if (REAL_COORDINATES[exp.id]) {
    return REAL_COORDINATES[exp.id];
  }

  // Fallback to linked Ficha's REAL_COORDINATES if linked
  if (exp.duration && REAL_COORDINATES[exp.duration]) {
    return REAL_COORDINATES[exp.duration];
  }

  return null;
}

const LOGO_SVG_DATA_URI = "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='48' fill='%23081624' stroke='%23D2A454' stroke-width='2'/%3E%3Ccircle cx='50' cy='50' r='42' fill='none' stroke='%23D2A454' stroke-width='0.5' stroke-dasharray='2,2'/%3E%3Cpath d='M50 15 L53 47 L85 50 L53 53 L50 85 L47 53 L15 50 L47 47 Z' fill='%23D2A454'/%3E%3Ccircle cx='50' cy='50' r='4' fill='%23081624' stroke='%23D2A454' stroke-width='1.5'/%3E%3C/svg%3E";

interface InteractiveMapProps {
  experiences: Experience[];
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  toggleMapView: () => void;
  onOpenConcierge: () => void;
  onOpenDetails?: (experience: Experience) => void;
}

export default function InteractiveMap({
  experiences,
  activeIndex,
  setActiveIndex,
  toggleMapView,
  onOpenConcierge,
  onOpenDetails
}: InteractiveMapProps) {
  const [selectedId, setSelectedId] = useState<string>(experiences[activeIndex]?.id || 'abisal-domo');
  const [mapMode, setMapMode] = useState<'standard' | 'satellite'>('standard');
  const [likedStatus, setLikedStatus] = useState<Record<string, boolean>>({});
  const [showShareTooltip, setShowShareTooltip] = useState<string | null>(null);
  const [hoveredExpId, setHoveredExpId] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});

  const activeExp = experiences.find((e) => e.id === selectedId) || experiences[activeIndex] || experiences[0];

  // Synchronize map selection and auto-center with the active reel/video feed index
  useEffect(() => {
    if (experiences && experiences[activeIndex]) {
      const activeId = experiences[activeIndex].id;
      setSelectedId(activeId);
      
      const coords = getExperienceCoords(experiences[activeIndex], experiences);
      if (mapRef.current && coords) {
        const currentZoom = mapRef.current.getZoom();
        mapRef.current.setView(coords, currentZoom < 9 ? 9 : currentZoom, { animate: true, duration: 1.2 });
      }
    }
  }, [activeIndex, experiences]);

  const handleLike = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const nextStatus = !likedStatus[id];
    setLikedStatus(prev => ({
      ...prev,
      [id]: nextStatus
    }));
    const exp = experiences.find(x => x.id === id);
    if (nextStatus && exp && exp.genre) {
      recordInteraction(exp.genre, 4);
    }
  };

  const handleShare = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`${window.location.origin}?experience=${id}`);
    setShowShareTooltip(id);
    setTimeout(() => {
      setShowShareTooltip(null);
    }, 2500);
    const exp = experiences.find(x => x.id === id);
    if (exp && exp.genre) {
      recordInteraction(exp.genre, 1);
    }
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const initialExp = experiences.find(e => e.id === selectedId) || experiences[activeIndex] || experiences[0];
    const initialCoords = initialExp ? (getExperienceCoords(initialExp, experiences) || [-15.0, -85.0]) : [-15.0, -85.0];

    // Center coordinates at the initial experience coordinates with zoom 9 (or world zoom 3 if not loaded yet)
    const map = L.map(mapContainerRef.current, {
      center: initialCoords,
      zoom: initialCoords[0] === -15.0 ? 3 : 9,
      minZoom: 2,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: true
    });

    mapRef.current = map;

    // Leaflet tile layer (Starts as the current mapMode state)
    const activeTileUrl = mapMode === 'standard' 
      ? 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

    const tiles = L.tileLayer(activeTileUrl, {
      attribution: mapMode === 'standard'
        ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        : 'Tiles &copy; Esri &mdash; Source: Esri, iCUBED, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(map);

    tileLayerRef.current = tiles;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Create and update markers reactively when experiences are loaded or changed
  useEffect(() => {
    if (!mapRef.current || !experiences || experiences.length === 0) return;

    // 1. Remove any existing markers from the map layer to prevent duplicates
    Object.values(markersRef.current).forEach((marker) => {
      marker.remove();
    });
    markersRef.current = {};

    // 2. Render new markers reactively
    experiences.forEach((exp, idx) => {
      // Skip rendering marker for videos that have a linked Ficha,
      // because the Ficha itself will already have a marker at the same coordinates.
      if (exp.id.startsWith('vid-') && exp.duration) {
        const hasLinkedFicha = experiences.some(e => e.id === exp.duration);
        if (hasLinkedFicha) {
          return;
        }
      }

      const coords = getExperienceCoords(exp, experiences);
      if (!coords) return;
      const ringColor = 'border-[#D2A454]';
      const pinColor = 'bg-[#D2A454]';
      const iconColor = '#13304A';
      const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="${iconColor}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`;

      const markerImgUrl = (exp.imageUrls && exp.imageUrls.length > 0) ? exp.imageUrls[0] : LOGO_SVG_DATA_URI;

      const isInitiallySelected = exp.id === selectedId;

      const customIcon = L.divIcon({
        className: 'custom-leaflet-marker-ele',
        html: `
          <div class="relative flex flex-col items-center justify-center pointer-events-auto" style="width: 80px; height: 80px; overflow: visible !important;">
            
            <!-- Dynamic circular image thumb (Always visible, smaller by default, expands on selection) -->
            <div id="marker-img-${exp.id}" class="relative w-8 h-8 rounded-full border-2 ${ringColor} bg-stone-950 shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-all duration-300 flex items-center justify-center cursor-pointer transform origin-center z-20 ${isInitiallySelected ? 'w-12 h-12 scale-125 ring-4 ring-[#D2A454]/75 z-[999] opacity-100' : 'scale-100 opacity-80'}">
              <img src="${markerImgUrl}" alt="${exp.title}" class="w-full h-full rounded-full object-cover select-none pointer-events-none" referrerpolicy="no-referrer" loading="eager" decoding="async" />
              <!-- Mini category button marker positioned at bottom-right - visible only when active -->
              <div id="marker-cat-${exp.id}" class="absolute -bottom-1 -right-1 w-4.5 h-4.5 rounded-full ${pinColor} border border-[#13304A] text-white flex items-center justify-center shadow-md pointer-events-none transition-all duration-300 ${isInitiallySelected ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}">
                ${iconSvg}
              </div>
            </div>

            <!-- Airbnb styled bottom metadata title pill - visible only when active -->
            <div id="marker-lbl-${exp.id}" class="absolute top-[55px] bg-[#13304A]/95 backdrop-blur-sm border border-white/10 rounded-full px-2 py-0.5 shadow-md max-w-[85px] transition-all duration-300 pointer-events-none z-20 ${isInitiallySelected ? 'opacity-100 scale-100 z-[999]' : 'opacity-0 scale-0'}">
              <p class="font-sans text-[7px] font-bold text-[#F0F4F2] truncate tracking-tight uppercase">${exp.title}</p>
            </div>

          </div>
        `,
        iconSize: [80, 80],
        iconAnchor: [40, 40]
      });

      const marker = L.marker(coords, { icon: customIcon });
      if (isInitiallySelected) {
        marker.addTo(mapRef.current!);
      }
      markersRef.current[exp.id] = marker;

      // Mouse interactive handles
      marker.on('mouseover', () => {
        setHoveredExpId(exp.id);
        const imgCont = document.getElementById(`marker-img-${exp.id}`);
        const lblCont = document.getElementById(`marker-lbl-${exp.id}`);
        const catCont = document.getElementById(`marker-cat-${exp.id}`);
        if (imgCont && exp.id !== selectedId) {
          imgCont.classList.add('w-12', 'h-12', 'scale-110', 'ring-2', 'ring-[#D2A454]/40');
        }
        if (lblCont && exp.id !== selectedId) {
          lblCont.classList.remove('opacity-0', 'scale-0');
          lblCont.classList.add('opacity-100', 'scale-100', 'bg-[#13304A]', 'border-[#D2A454]/30');
        }
        if (catCont && exp.id !== selectedId) {
          catCont.classList.remove('opacity-0', 'scale-0');
          catCont.classList.add('opacity-100', 'scale-100');
        }
      });

      marker.on('mouseout', () => {
        setHoveredExpId(null);
        const imgCont = document.getElementById(`marker-img-${exp.id}`);
        const lblCont = document.getElementById(`marker-lbl-${exp.id}`);
        const catCont = document.getElementById(`marker-cat-${exp.id}`);
        if (imgCont && exp.id !== selectedId) {
          imgCont.classList.remove('w-12', 'h-12', 'scale-110', 'ring-2', 'ring-[#D2A454]/40');
        }
        if (lblCont && exp.id !== selectedId) {
          lblCont.classList.add('opacity-0', 'scale-0');
          lblCont.classList.remove('opacity-100', 'scale-100', 'bg-[#13304A]', 'border-[#D2A454]/30');
        }
        if (catCont && exp.id !== selectedId) {
          catCont.classList.add('opacity-0', 'scale-0');
          catCont.classList.remove('opacity-100', 'scale-100');
        }
      });

      marker.on('click', () => {
        setSelectedId(exp.id);
        setActiveIndex(idx);
        
        // Open the beautiful high-fidelity BottomDrawer perfectly synchronized with the vertical video feed
        if (onOpenDetails) {
          onOpenDetails(exp);
        }
      });
    });

    // Center the map immediately on the selected experience once experiences are loaded
    const targetExp = experiences.find(e => e.id === selectedId);
    const coords_target = targetExp ? getExperienceCoords(targetExp, experiences) : null;
    if (coords_target) {
      const zoom = mapRef.current.getZoom();
      mapRef.current.setView(coords_target, zoom < 9 ? 9 : zoom, { animate: true, duration: 1.2 });
    }

    // Invalidador de tamaño de Leaflet para corregir el bug de renderizado
    // por culpa de la transición de Framer Motion
    setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize({ animate: false });
      }
    }, 350);
  }, [experiences]);

  // Dynamically update map tile layer when mapMode changes
  useEffect(() => {
    if (!tileLayerRef.current) return;
    if (mapMode === 'standard') {
      tileLayerRef.current.setUrl('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png');
    } else {
      tileLayerRef.current.setUrl('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}');
    }
  }, [mapMode]);

    // Update center and select styling when selected ID is modified
    useEffect(() => {
      if (!mapRef.current) return;
      const targetExp = experiences.find(e => e.id === selectedId);
      const coords = targetExp ? getExperienceCoords(targetExp, experiences) : null;
      if (coords) {
        const zoom = mapRef.current.getZoom();
        mapRef.current.setView(coords, zoom < 9 ? 9 : zoom, { animate: true, duration: 1.2 });
      }

      // Invalidador de tamaño de Leaflet para recalcular tras la transición de apertura
      setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.invalidateSize({ animate: false });
        }
      }, 350);

      // High performance DOM styling adjustments for beautiful interactive states
      experiences.forEach((mapItem) => {
        const marker = markersRef.current[mapItem.id];
        if (!marker) return;

        if (mapItem.id === selectedId) {
          if (!mapRef.current?.hasLayer(marker)) {
            marker.addTo(mapRef.current!);
          }

          const imgCont = document.getElementById(`marker-img-${mapItem.id}`);
          const lblCont = document.getElementById(`marker-lbl-${mapItem.id}`);
          const pinCont = document.getElementById(`marker-pin-${mapItem.id}`);

          if (imgCont) {
            imgCont.classList.remove('opacity-80', 'scale-100');
            imgCont.classList.add('scale-125', 'ring-4', 'ring-[#D2A454]/75', 'z-[999]', 'opacity-100');
          }

          if (lblCont) {
            const textEl = lblCont.querySelector('p');
            lblCont.classList.remove('opacity-0', 'scale-0');
            lblCont.classList.add('bg-[#D2A454]', 'border-[#D2A454]', 'scale-105', 'z-[999]', 'opacity-100');
            if (textEl) {
              textEl.classList.remove('text-[#F0F4F2]');
              textEl.classList.add('text-[#13304A]', 'font-extrabold');
            }
          }

          if (pinCont) {
            pinCont.classList.add('opacity-0', 'scale-0');
          }
        } else {
          if (mapRef.current?.hasLayer(marker)) {
            marker.remove();
          }
        }
      });
    }, [selectedId, experiences]);

  const hoveredExp = experiences.find(e => e.id === hoveredExpId);
  const activeCardItem = hoveredExp || experiences.find(e => e.id === selectedId) || experiences[activeIndex] || experiences[0];
  const activeCoords = getExperienceCoords(activeCardItem, experiences) || [-15.0, -85.0];

  return (
    <div
      id="interactive-map-viewport"
      className="relative w-full h-screen overflow-hidden bg-[#E8EAE8]"
    >
      {/* Real-world Leaflet DOM target element */}
      <div 
        ref={mapContainerRef} 
        id="leaflet-map-element" 
        className="w-full h-full z-10" 
      />

      {/* FLOATING TOP BAR FOR CONTROLS (REFITTED TO PREVENT OVERLAP AND DELIVER UTMOST GRAPHIC RIGOR) */}
      <div className="absolute top-6 left-6 right-6 z-30 pointer-events-none flex items-center justify-between gap-3">
        {/* Minimalist Map Mode Toggle Button (Single capsule/icon switcher) */}
        <div className="pointer-events-auto">
          <button
            onClick={() => setMapMode(prev => prev === 'standard' ? 'satellite' : 'standard')}
            className={`w-9 h-9 rounded-full border border-white/10 flex items-center justify-center transition-all shadow-md cursor-pointer ${
              mapMode === 'satellite' 
                ? 'bg-[#D2A454] text-[#081624] border-[#D2A454]/50' 
                : 'bg-[#13304A]/90 hover:bg-[#1C4163] text-[#D2A454] hover:text-white hover:border-[#D2A454]/30'
            }`}
            title={mapMode === 'standard' ? "Cambiar a Vista Satelital (Naturaleza)" : "Cambiar a Mapa Clásico"}
          >
            {mapMode === 'standard' ? (
              <Map className="w-4 h-4" />
            ) : (
              <Globe className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Dynamic 'Cómo Llegar' Action Button linked directly to active Pin (Subtle, Minimalist design) */}
        <div className="pointer-events-auto">
          <motion.a
            href={`https://www.google.com/maps/dir/?api=1&destination=${activeCoords[0]},${activeCoords[1]}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (activeCardItem && activeCardItem.genre) {
                recordInteraction(activeCardItem.genre, 3);
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 border border-white/15 hover:border-[#D2A454]/50 hover:bg-[#D2A454]/10 bg-[#13304A]/90 backdrop-blur-md rounded-full shadow-md text-[#D2A454] transition-all cursor-pointer group"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            title={`Ver ruta a ${activeCardItem.title} en Google Maps`}
          >
            <svg className="w-3 h-3 text-current" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="3 11 22 2 13 21 11 13 3 11" fill="currentColor"/>
            </svg>
            <span className="font-mono text-[8.5px] tracking-widest font-bold uppercase">CÓMO LLEGAR</span>
          </motion.a>
        </div>
      </div>

      {/* FLOATING LEFT POETIC FICHA PANEL REMOVED AT USER REQUEST FOR MINIMALIST MAP FEEL */}


      {/* FLOATING VERTICAL ACTION COLUMNS — PERFECT PORT OF VERTICAL REEL INTERACTIONS SITED DEEP RIGHT TO RETAIN UTMOST CANVAS INTEGRITY */}
      <div className="absolute right-4 bottom-6 pointer-events-auto flex flex-col items-center gap-7 z-40">
        
        {/* 1. PERFIL ANFITRIÓN */}
        <div className="relative cursor-pointer group" onClick={toggleMapView}>
          <motion.div 
            className="w-6 h-6 rounded-full overflow-hidden transition-all duration-200 border border-white/35 opacity-50 group-hover:opacity-100 group-hover:border-white group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.7)]"
            whileHover={{ scale: 1.18 }}
            whileTap={{ scale: 0.92 }}
          >
            <img
              src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150"
              alt="Guardián"
              className="w-full h-full object-cover"
              loading="lazy"
              decoding="async"
            />
          </motion.div>
          <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-[#081624] bg-emerald-400 animate-pulse" />
        </div>

        {/* 2. REVIEWS / COMMENTS */}
        <motion.div
          className="text-white/35 hover:text-white cursor-pointer transition-colors duration-200 group"
          onClick={toggleMapView}
          whileHover={{ scale: 1.18 }}
          whileTap={{ scale: 0.92 }}
        >
          <MessageCircle className="w-6 h-6 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
        </motion.div>

        {/* 3. ICONO DE VIDEO (CLICK TOGGLES BACK TO VIDEO FEED) */}
        <motion.button
          onClick={toggleMapView}
          className="w-10 h-10 rounded-full border-2 border-[#D2A454] bg-[#13304A]/90 hover:bg-[#D2A454] hover:text-[#081624] text-[#D2A454] transition-all duration-300 shadow-[0_0_12px_rgba(210,164,84,0.4)] hover:shadow-[0_0_20px_rgba(210,164,84,0.7)] flex items-center justify-center cursor-pointer group"
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.92 }}
          title="Volver a Cine-Registro (Video)"
        >
          <Play className="w-4 h-4 fill-current ml-0.5" />
        </motion.button>

        {/* 4. ASISTENTE (ELENA IA) */}
        <motion.button
          onClick={onOpenConcierge}
          className="text-white/35 hover:text-white transition-colors duration-200 cursor-pointer group"
          whileHover={{ scale: 1.18, rotate: 10 }}
          whileTap={{ scale: 0.92 }}
        >
          <Sparkles className="w-6 h-6 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
        </motion.button>

        {/* 5. ME GUSTA / LIKES */}
        <div className="flex flex-col items-center group">
          <motion.button
            onClick={(e) => handleLike(activeExp.id, e)}
            className={`transition-all duration-200 cursor-pointer group ${
              likedStatus[activeExp.id] ? 'text-[#D2A454]' : 'text-white/35 hover:text-white'
            }`}
            whileHover={{ scale: 1.18 }}
            whileTap={{ scale: 0.92 }}
          >
            <Heart className={`w-6 h-6 ${
              likedStatus[activeExp.id]
                ? 'fill-current drop-shadow-[0_0_8px_rgba(210,164,84,0.7)]'
                : 'group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]'
            }`} />
          </motion.button>
        </div>

        {/* 6. COMPARTIR / ENLACE */}
        <div className="relative group">
          <motion.button
            onClick={(e) => handleShare(activeExp.id, e)}
            className="text-white/35 hover:text-white transition-colors duration-200 cursor-pointer group"
            whileHover={{ scale: 1.18 }}
            whileTap={{ scale: 0.92 }}
          >
            <Share2 className="w-6 h-6 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
          </motion.button>

          {/* Share confirmation toast bubble - absolute to left side of button */}
          <AnimatePresence>
            {showShareTooltip === activeExp.id && (
              <motion.div
                className="absolute right-12 top-1/2 -translate-y-1/2 bg-[#D2A454] text-[#081624] text-[9px] tracking-wider font-sans px-3 py-1.5 rounded-xl whitespace-nowrap shadow-lg font-medium z-50"
                initial={{ opacity: 0, x: 10, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 10, scale: 0.95 }}
              >
                Enlace copiado al templo
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
