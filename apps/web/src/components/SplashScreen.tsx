import { motion } from 'motion/react';
import { Compass } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  return (
    <motion.div
      id="splash-container"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#081624] text-[#F0F4F2] px-6 select-none"
      exit={{ opacity: 0, y: -40 }}
      transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1] }}
    >
      {/* Delicate background ambient gold glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[40%] -left-[30%] w-[80%] h-[80%] rounded-full bg-gradient-to-br from-[#D2A454]/10 to-transparent blur-[160px]" />
        <div className="absolute -bottom-[40%] -right-[30%] w-[80%] h-[80%] rounded-full bg-gradient-to-tl from-[#1E4A6D]/30 to-transparent blur-[160px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-lg text-center">
        {/* Animated procedural lotus design */}
        <div id="lotus-logo-wrapper" className="relative mb-8 p-6 flex items-center justify-center">
          {/* Outer glowing pulsing circle */}
          <motion.div
            className="absolute inset-0 rounded-full border border-[#D2A454]/20"
            animate={{
              scale: [1, 1.15, 1],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          
          <svg
            viewBox="0 0 100 100"
            className="w-24 h-24 stroke-[#D2A454] fill-none stroke-[1.5] filter drop-shadow-[0_0_8px_rgba(210,164,84,0.3)]"
          >
            {/* Symmetrical Left Petal */}
            <motion.path
              d="M50 80 C30 75 20 55 35 40 C42 45 47 55 50 80 Z"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.8, delay: 0.2, ease: "easeInOut" }}
            />
            {/* Symmetrical Right Petal */}
            <motion.path
              d="M50 80 C70 75 80 55 65 40 C58 45 53 55 50 80 Z"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.8, delay: 0.2, ease: "easeInOut" }}
            />
            {/* Center Main Leaf */}
            <motion.path
              d="M50 15 C45 35 45 65 50 80 C55 65 55 35 50 15 Z"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 2.2, ease: "easeInOut" }}
            />
            {/* Lotus bottom foundation arc */}
            <motion.path
              d="M25 80 Q50 90 75 80"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.8 }}
              transition={{ duration: 1.5, delay: 0.8, ease: "easeOut" }}
            />
          </svg>
        </div>

        {/* Elegant typography context */}
        <motion.h1
          id="splash-title"
          className="font-serif text-4xl md:text-5xl tracking-[0.2em] text-[#F0F4F2] font-light mb-3"
          initial={{ opacity: 0, letterSpacing: '0.05em' }}
          animate={{ opacity: 1, letterSpacing: '0.2em' }}
          transition={{ duration: 1.5, delay: 0.4 }}
        >
          COSTA LUCERO
        </motion.h1>

        <motion.p
          id="splash-tagline"
          className="font-serif italic text-base md:text-lg text-[#D2A454]/80 tracking-wide mb-8 font-light"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.8 }}
        >
          Turismo Consciente & Lujo Salvaje
        </motion.p>

        <motion.p
          id="splash-description"
          className="font-sans text-xs md:text-sm text-[#F0F4F2]/60 max-w-sm leading-relaxed mb-12 font-light tracking-wider"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          transition={{ duration: 1.2, delay: 1.1 }}
        >
          Sintoniza con el biorritmo de la tierra y la inmensidad marina. Desconecta de la frecuencia metropolitana y habita refugios diseñados con la precisión de los astros.
        </motion.p>

        {/* Gold oval premium action trigger */}
        <motion.button
          id="btn-travesia-start"
          onClick={onComplete}
          className="group relative flex items-center gap-3 px-8 py-3.5 rounded-full bg-[#D2A454] text-[#081624] font-sans font-medium tracking-[0.2em] text-xs hover:bg-[#E3BE7E] shadow-[0_0_20px_rgba(210,164,84,0.25)] hover:shadow-[0_0_30px_rgba(210,164,84,0.45)] transition-all duration-300 overflow-hidden cursor-pointer"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.4, type: "spring", stiffness: 80 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
        >
          {/* Subtle reflection shine */}
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-[#F0F4F2]/30 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
          
          <Compass className="w-4 h-4 animate-[spin_12s_linear_infinite] group-hover:text-amber-100" />
          <span>INICIAR LA TRAVESÍA</span>
          <span className="group-hover:translate-x-1.5 transition-transform duration-300">➔</span>
        </motion.button>
      </div>

      {/* Decorative credit/info in page margin (extremely clean) */}
      <div className="absolute bottom-6 font-mono text-[10px] tracking-widest text-[#F0F4F2]/30 flex items-center gap-2">
        <span>SINTONÍA COSTA LUCERO</span>
        <span className="w-1.5 h-1.5 rounded-full bg-[#D2A454]/70 animate-pulse" />
        <span>CUSTODIA RESPONSABLE</span>
      </div>
    </motion.div>
  );
}
