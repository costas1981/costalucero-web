import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Experience } from 'shared';
import { X, Calendar, User, Mail, Compass, Star, Check } from 'lucide-react';

interface BookingModalProps {
  experience: Experience | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingModal({ experience, isOpen, onClose }: BookingModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    date: '',
    guests: '1',
    intention: 'silencio', // silencio, desintoxicacion, recarga, misticismo
    spiritualNote: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen || !experience) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate beautiful celestial registration delay
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-55 flex items-center justify-center p-4">
        {/* Dark blur backdrop */}
        <motion.div
          className="absolute inset-0 bg-[#081624]/90 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Modal Sheet panel */}
        <motion.div
          id="booking-modal-panel"
          className="relative w-full max-w-lg bg-[#13304A] border border-[#D2A454]/40 rounded-[32px] overflow-hidden shadow-[0_0_50px_rgba(210,164,84,0.2)] z-10 p-6 md:p-8 text-[#F0F4F2]"
          initial={{ scale: 0.9, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 30 }}
          transition={{ type: "spring", stiffness: 200, damping: 25 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#F0F4F2]/5 mb-6">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#D2A454] animate-spin-slow" />
              <div>
                <span className="font-mono text-[8px] tracking-widest text-[#D2A454] block font-light uppercase">PULSO DE SOLICITUD</span>
                <span className="font-serif text-sm tracking-wider text-[#F0F4F2] font-light">Sintonizar Travesía</span>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-[#F0F4F2]/10 bg-[#081624]/50 flex items-center justify-center text-[#F0F4F2] hover:border-[#D2A454] hover:text-[#D2A454] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <AnimatePresence mode="wait">
            {!isSuccess ? (              <motion.form
                key="booking-form"
                onSubmit={handleSubmit}
                className="space-y-5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div>
                  <span className="font-mono text-[9px] tracking-widest text-[#D2A454]/80 block mb-2 uppercase">TEMPLO SELECCIONADO</span>
                  <div className="p-4 rounded-2xl bg-[#081624]/40 border border-[#F0F4F2]/5 flex items-center justify-between">
                    <div>
                      <h4 className="font-serif text-lg font-light tracking-wide text-[#F0F4F2]">{experience.title}</h4>
                      <span className="font-sans text-[10px] tracking-wider text-[#F0F4F2]/50 block mt-0.5">{experience.location}</span>
                    </div>
                    <span className="font-serif text-[#D2A454] font-medium text-lg">{experience.bookingPrice}</span>
                  </div>
                </div>

                {/* FIELDS */}
                <div className="space-y-4">
                  {/* Name field */}
                  <div className="relative">
                    <label className="font-mono text-[9px] tracking-widest text-[#F0F4F2]/50 uppercase mb-1.5 block">Nombre del Huésped</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60" />
                      <input
                        type="text"
                        required
                        placeholder="Ej. Constanza de la Vega"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  {/* Email field */}
                  <div>
                    <label className="font-mono text-[9px] tracking-widest text-[#F0F4F2]/50 uppercase mb-1.5 block">Portal Electrónico</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60" />
                      <input
                        type="email"
                        required
                        placeholder="Ej. constanza@lucero.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  {/* Date & Guest Count group */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="font-mono text-[9px] tracking-widest text-[#F0F4F2]/50 uppercase mb-1.5 block">Sintonía de Fecha</label>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60 pointer-events-none" />
                        <input
                          type="date"
                          required
                          value={formData.date}
                          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                          className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-mono text-[9px] tracking-widest text-[#F0F4F2]/50 uppercase mb-1.5 block">Exploradores</label>
                      <select
                        value={formData.guests}
                        onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                        className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 px-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors"
                      >
                        <option value="1">1 Huésped Solitario</option>
                        <option value="2">2 Enlace Cómplice</option>
                        {experience.id === 'santuario-niebla' && <option value="3">3 Buscadores</option>}
                        {experience.id === 'santuario-niebla' && <option value="4">4 Buscadores</option>}
                      </select>
                    </div>
                  </div>

                  {/* Spiritual Intention selectors */}
                  <div>
                    <label className="font-mono text-[9px] tracking-widest text-[#F0F4F2]/50 uppercase mb-2 block">Intención de la Travesía</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { key: 'silencio', label: 'Silencio Absoluto' },
                        { key: 'desintoxicacion', label: 'Detox Digital' },
                        { key: 'recarga', label: 'Infiltración Terrestre' },
                        { key: 'misticismo', label: 'Consagración' }
                      ].map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setFormData({ ...formData, intention: item.key })}
                          className={`p-2.5 rounded-xl border text-[10px] sm:text-xs font-sans tracking-wide transition-all duration-300 cursor-pointer ${
                            formData.intention === item.key
                              ? 'bg-[#D2A454]/20 border-[#D2A454] text-[#D2A454]'
                              : 'bg-[#081624]/30 border-[#F0F4F2]/5 text-[#F0F4F2]/60 hover:text-[#F0F4F2] hover:border-[#F0F4F2]/10'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Poetic spiritual note */}
                  <div>
                    <label className="font-mono text-[9px] tracking-widest text-[#F0F4F2]/50 uppercase mb-1.5 block">Nota Espiritual / Susurro al Viento (Opcional)</label>
                    <textarea
                      placeholder="Susurra a Elena cualquier necesidad energética, acústica o silencio alimentario..."
                      rows={2}
                      value={formData.spiritualNote}
                      onChange={(e) => setFormData({ ...formData, spiritualNote: e.target.value })}
                      className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl p-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors resize-none"
                    />
                  </div>
                </div>

                {/* Submitting button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-full bg-[#D2A454] text-[#081624] font-sans font-medium tracking-[0.25em] text-xs hover:shadow-[0_0_20px_rgba(210,164,84,0.3)] transition-all duration-300 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'SINTONIZANDO CON LOS ASTROS...' : 'INTEGRAR TRAVESÍA ➔'}
                </button>
              </motion.form>
            ) : (
              <motion.div
                key="booking-success"
                className="py-12 flex flex-col items-center text-center space-y-6"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="w-16 h-16 rounded-full bg-[#D2A454]/20 border border-[#D2A454] flex items-center justify-center text-[#D2A454] shadow-[0_0_20px_rgba(210,164,84,0.2)]">
                  <Check className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <span className="font-mono text-[9px] tracking-widest text-[#D2A454] font-light block uppercase">SINTONÍA INTEGRADA</span>
                  <h3 className="font-serif text-2xl font-light text-[#F0F4F2] tracking-wider">La Tierra ha Escuchado</h3>
                </div>

                <p className="font-sans text-xs md:text-sm text-[#F0F4F2]/75 font-light leading-relaxed max-w-sm">
                  Gracias, <span className="text-[#D2A454] font-sans">{formData.name}</span>. Tu intención de <span className="italic font-serif font-light">"{formData.intention}"</span> ha sido integrada en el micelio de <span className="font-serif tracking-widest font-normal">COSTA LUCERO</span>. 
                  <br /><br />
                  Elena sintonizará contigo mediante <span className="text-[#D2A454] font-sans">{formData.email}</span> para materializar tu acceso al templo sagrado.
                </p>

                <button
                  onClick={() => {
                    setIsSuccess(false);
                    onClose();
                  }}
                  className="px-8 py-3 rounded-full border border-[#D2A454]/40 text-[#D2A454] font-mono tracking-widest text-[9px] hover:bg-[#D2A454] hover:text-[#081624] hover:border-[#D2A454] transition-colors duration-300 cursor-pointer"
                >
                  CERRAR PORTAL
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
