/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, lazy, Suspense, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Experience, mapDatabaseToExperience } from 'shared';
import { supabase } from './supabase';
import { sortExperiencesByInterests, recordInteraction } from './utils/recommendation';

// Importing Custom Curated Modules via Lazy Loading for optimal bundle size and loading speed
const SplashScreen = lazy(() => import('./components/SplashScreen'));
const VerticalFeed = lazy(() => import('./components/VerticalFeed'));
const BottomDrawer = lazy(() => import('./components/BottomDrawer'));
const AIChatDrawer = lazy(() => import('./components/AIChatDrawer'));
const InteractiveMap = lazy(() => import('./components/InteractiveMap'));

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};

function generateJsonLd(exp: Experience) {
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

export default function App() {
  const [showSplash, setShowSplash] = useState(false);
  const [isMapView, setIsMapView] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [localExperiences, setLocalExperiences] = useState<Experience[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Cargar experiencias desde Supabase
  useEffect(() => {
    async function loadExperiences() {
      try {
        const { data, error } = await supabase.from('experiences').select('*').order('created_at', { ascending: true });
        if (error) throw error;
        if (data && data.length > 0) {
          const raw = data.map(mapDatabaseToExperience);
          const globalHostExp = raw.find(e => e.id === 'global-host');
          const globalHost = globalHostExp?.host;

          const processed = raw
            .filter(e => e.id !== 'global-host')
            .map(exp => {
              if (!exp.host || !exp.host.isHostModified) {
                return {
                  ...exp,
                  host: globalHost ? { ...globalHost, isHostModified: false } : exp.host
                };
              }
              return exp;
            });

          const sorted = sortExperiencesByInterests(processed);
          setLocalExperiences(sorted);
        }
      } catch (err) {
        console.warn('Fallo al cargar de Supabase:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadExperiences();
  }, []);

  // Precargar componentes pesados en segundo plano (idle preloading)
  useEffect(() => {
    const timer = setTimeout(() => {
      import('./components/InteractiveMap').catch(() => {});
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // Client-Side Routing and SEO Synchronization
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      // Support both legacy /costalucero/slug and clean /slug paths
      const match = path.match(/^\/costalucero\/(.+)$/) || path.match(/^\/(.+)$/);
      if (match) {
        const slug = decodeURIComponent(match[1]).toLowerCase();
        const index = localExperiences.findIndex(e => generateSlug(e.title) === slug || e.id === slug);
        if (index !== -1) {
          setActiveIndex(index);
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    handlePopState(); // run initial check on mount

    return () => window.removeEventListener('popstate', handlePopState);
  }, [localExperiences]);

  useEffect(() => {
    const activeExp = localExperiences[activeIndex];
    if (!activeExp) return;

    // Update URL path to match the active experience without the /costalucero prefix
    const slug = generateSlug(activeExp.title);
    const targetPath = `/${slug}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }

    // Synchronize document metadata
    document.title = `${activeExp.title} | Costa Lucero`;
    
    const updateMetaTag = (propertyOrName: string, content: string, isProperty = false) => {
      const selector = isProperty ? `meta[property="${propertyOrName}"]` : `meta[name="${propertyOrName}"]`;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(isProperty ? 'property' : 'name', propertyOrName);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const descText = activeExp.paraGancho || activeExp.subtitle;
    updateMetaTag('description', descText);
    
    // Open Graph / Facebook / WhatsApp previews
    updateMetaTag('og:title', `${activeExp.title} | Costa Lucero`, true);
    updateMetaTag('og:description', descText, true);
    const mainImg = (activeExp.imageUrls && activeExp.imageUrls.length > 0)
      ? activeExp.imageUrls[0]
      : 'https://zfvstgeronhurqhdfvna.supabase.co/storage/v1/object/public/costalucero-media/icon-512.png';
    updateMetaTag('og:image', mainImg, true);
    updateMetaTag('og:url', window.location.href, true);
    updateMetaTag('og:site_name', 'Costa Lucero', true);

    // Twitter Card previews
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', `${activeExp.title} | Costa Lucero`);
    updateMetaTag('twitter:description', descText);
    updateMetaTag('twitter:image', mainImg);

    // Synchronize JSON-LD Script tag in head
    let scriptTag = document.getElementById('jsonld-seo') as HTMLScriptElement;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'jsonld-seo';
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(generateJsonLd(activeExp), null, 2);
  }, [activeIndex, localExperiences]);

  // Tracking real de vistas de experiencias en Supabase
  const viewTrackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const activeExp = localExperiences[activeIndex];
    if (!activeExp || activeExp.id === 'global-host') return;
    
    // Debounce de 1 segundo para registrar solo vistas sostenidas
    if (viewTrackTimerRef.current) clearTimeout(viewTrackTimerRef.current);
    viewTrackTimerRef.current = setTimeout(() => {
      supabase.from('interactions').insert({
        experience_id: activeExp.id,
        event_type: 'view'
      }).then(({ error }) => {
        if (error && !error.message.includes('schema cache')) {
          // La tabla puede no existir aún, silenciar el error
        }
      });
    }, 1000);

    return () => {
      if (viewTrackTimerRef.current) clearTimeout(viewTrackTimerRef.current);
    };
  }, [activeIndex, localExperiences]);

  // Dialog overlay triggers
  const [selectedDetailsExp, setSelectedDetailsExp] = useState<Experience | null>(null);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);

  const handleOpenConcierge = () => {
    setIsConciergeOpen(true);
    const activeExp = localExperiences[activeIndex];
    if (activeExp && activeExp.genre) {
      recordInteraction(activeExp.genre, 3);
    }
  };

  const handleUpdateExperience = (id: string, updatedFields: Partial<Experience>) => {
    setLocalExperiences(prev => prev.map(exp => {
      if (exp.id === id) {
        return { ...exp, ...updatedFields };
      }
      return exp;
    }));
  };

  const handleAddExperience = (newExp: Experience) => {
    setLocalExperiences(prev => [...prev, newExp]);
  };

  // Allow locking body scrolling if overlays are active to guarantee flawless applet containment
  useEffect(() => {
    if (selectedDetailsExp || isConciergeOpen || showSplash) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedDetailsExp, isConciergeOpen, showSplash]);

  const handleOpenDetails = (experience: Experience) => {
    setSelectedDetailsExp(experience);
    if (experience && experience.genre) {
      recordInteraction(experience.genre, 5);
    }
    // Tracking real: apertura de ficha de detalle
    supabase.from('interactions').insert({
      experience_id: experience.id,
      event_type: 'drawer_open'
    }).then(() => {}, () => {}); // silenciar si tabla no existe aún o falla
  };

  const handleToggleMapView = () => {
    // If we are leaving the map view and returning to the feed,
    // let's check if the currently selected experience is a Ficha (does not have videoUrl)
    // and if there is a video that links to this Ficha.
    // If so, set activeIndex to that video's index in the feed so that returning to the feed plays it.
    if (isMapView) {
      const activeExp = localExperiences[activeIndex];
      if (activeExp && !activeExp.videoUrl) {
        const matchingVideoIdx = localExperiences.findIndex(e => e.videoUrl && e.duration === activeExp.id);
        if (matchingVideoIdx !== -1) {
          setActiveIndex(matchingVideoIdx);
        }
      }
    }
    setIsMapView(!isMapView);
  };

  if (isLoading) {
    return (
      <div className="w-full h-screen bg-[#081624] flex flex-col items-center justify-center text-[#F0F4F2]">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-2 border-[#D2A454]/25 flex items-center justify-center bg-[#0D2235]">
            <span className="w-6 h-6 rounded-full border-t-2 border-r-2 border-[#D2A454] animate-spin" />
          </div>
        </div>
        <span className="font-mono text-[8.5px] tracking-[0.2em] text-[#D2A454] uppercase mt-5 animate-pulse">
          Sintonizando frecuencias del territorio...
        </span>
      </div>
    );
  }

  if (localExperiences.length === 0) {
    return (
      <div className="w-full h-screen bg-[#081624] flex flex-col items-center justify-center text-[#F0F4F2] px-6 text-center relative overflow-hidden">
        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-[#D2A454]/5 rounded-full filter blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#1C4163]/10 rounded-full filter blur-3xl pointer-events-none" />
        
        <div className="max-w-md space-y-6 relative z-10">
          <h1 className="font-serif text-3xl tracking-widest text-[#D2A454] uppercase">Costa Lucero</h1>
          <div className="w-16 h-[1px] bg-[#D2A454]/50 mx-auto" />
          <p className="text-sm text-[#F0F4F2]/70 leading-relaxed font-light font-sans">
            El territorio está en calma. Actualmente no hay experiencias publicadas en el santuario.
          </p>
          <p className="text-xs text-[#D2A454]/60 font-mono tracking-wider uppercase">
            Administra tus templos y experiencias desde el panel de administración.
          </p>
          <div className="pt-4">
            <a 
              href="http://localhost:3001" 
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-6 py-2.5 rounded-full border border-[#D2A454]/50 text-xs font-mono tracking-widest uppercase text-[#D2A454] hover:bg-[#D2A454] hover:text-[#081624] transition-all duration-300"
            >
              Ir al Panel de Administración
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="costalucero-app-wrapper" className="relative w-full h-screen overflow-hidden bg-[#081624] text-[#F0F4F2] font-sans antialiased">
      <Suspense fallback={
        <div className="w-full h-screen bg-[#081624] flex flex-col items-center justify-center text-[#F0F4F2]">
          <span className="font-mono text-[8.5px] tracking-[0.2em] text-[#D2A454] uppercase animate-pulse">
            Sintonizando frecuencias del territorio...
          </span>
        </div>
      }>
        <AnimatePresence mode="wait">
          {/* STEP 1: SPLASH SCREEN procedurally loaded on start */}
          {showSplash && (
            <SplashScreen
               onComplete={() => setShowSplash(false)}
            />
          )}
        </AnimatePresence>

        {/* STEP 3: MAIN APP LAYER */}
        {!showSplash && (
          <motion.div
            id="main-app-viewport"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative w-full h-full"
          >
             {/* ROU CONTROLLER: TOGGLE BETWEEN VIDEO MAP vs FEED */}
            <AnimatePresence mode="wait">
              {!isMapView ? (
                <motion.div
                  key="feed-view-panel"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.6 }}
                  className="w-full h-full"
                >
                  <VerticalFeed
                    experiences={localExperiences}
                    activeIndex={activeIndex}
                    setActiveIndex={setActiveIndex}
                    onOpenDetails={handleOpenDetails}
                    onOpenConcierge={handleOpenConcierge}
                    toggleMapView={handleToggleMapView}
                    isMapView={isMapView}
                    onUpdateExperience={handleUpdateExperience}
                    onOpenBooking={() => {}}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="map-view-panel"
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full"
                >
                  <InteractiveMap
                    experiences={localExperiences}
                    activeIndex={activeIndex}
                    setActiveIndex={setActiveIndex}
                    toggleMapView={handleToggleMapView}
                    onOpenConcierge={handleOpenConcierge}
                    onOpenDetails={handleOpenDetails}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* OVERLAY TRAY 1: BOTOM SHEETS - EXPERIENCE CURATED DETAILS */}
            <AnimatePresence>
              {selectedDetailsExp && (
                <BottomDrawer
                  experience={selectedDetailsExp}
                  onClose={() => setSelectedDetailsExp(null)}
                  onOpenBooking={() => {}}
                />
              )}
            </AnimatePresence>

            {/* OVERLAY TRAY 2: AI CONCIERGE DRAWER (Elena Chat Panel) */}
            <AnimatePresence>
              {isConciergeOpen && (
                <AIChatDrawer
                  isOpen={isConciergeOpen}
                  onClose={() => setIsConciergeOpen(false)}
                  activeExperience={localExperiences[activeIndex]}
                />
              )}
            </AnimatePresence>

            {/* OVERLAY TRAY 3: FORM BOOKING MODAL (Initiate the journey) REMOVED */}

            {/* OVERLAY TRAY 4: LOCAL ADMIN DASHBOARD OVERLAY REMOVED */}

          </motion.div>
        )}
      </Suspense>
    </div>
  );
}
