import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Experience } from 'shared';
import { 
  X, Calendar, User, Mail, Compass, Clock, Plus, 
  Trash2, ChevronLeft, ChevronRight, Phone, BookOpen, AlertCircle, Check 
} from 'lucide-react';

interface Appointment {
  id: string;
  clientName: string;
  subject: string;
  time: string;
  email: string;
  phone: string;
  notes: string;
}

interface BookingModalProps {
  experience: Experience | null;
  isOpen: boolean;
  onClose: () => void;
}

const formatDateKey = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const WEEK_DAYS = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];

export default function BookingModal({ experience, isOpen, onClose }: BookingModalProps) {
  const [appointments, setAppointments] = useState<Record<string, Appointment[]>>(() => {
    try {
      const saved = localStorage.getItem('costalucero_appointments');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewDate, setViewDate] = useState<Date>(new Date());
  const [isAddingAppt, setIsAddingAppt] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);

  const [formData, setFormData] = useState({
    clientName: '',
    subject: '',
    time: '10:00',
    email: '',
    phone: '',
    notes: ''
  });

  useEffect(() => {
    try {
      localStorage.setItem('costalucero_appointments', JSON.stringify(appointments));
    } catch (e) {
      console.error("Error saving appointments to localStorage", e);
    }
  }, [appointments]);

  if (!isOpen || !experience) return null;

  // Calendario mensual lógica
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const prevMonthTotalDays = new Date(year, month, 0).getDate();

  const dayCells = [];

  // Rellenar días del mes anterior
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dayNum = prevMonthTotalDays - i;
    dayCells.push({
      day: dayNum,
      isCurrentMonth: false,
      date: new Date(year, month - 1, dayNum)
    });
  }

  // Rellenar días del mes actual
  for (let i = 1; i <= totalDays; i++) {
    dayCells.push({
      day: i,
      isCurrentMonth: true,
      date: new Date(year, month, i)
    });
  }

  // Rellenar días del mes siguiente para completar cuadrícula de 42 celdas
  const remainingCells = 42 - dayCells.length;
  for (let i = 1; i <= remainingCells; i++) {
    dayCells.push({
      day: i,
      isCurrentMonth: false,
      date: new Date(year, month + 1, i)
    });
  }

  const handlePrevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  const handleDaySelect = (date: Date) => {
    setSelectedDate(date);
    setIsAddingAppt(false);
  };

  const selectedDateKey = formatDateKey(selectedDate);
  const selectedDateAppointments = appointments[selectedDateKey] || [];

  const handleAddAppointmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientName.trim() || !formData.subject.trim()) return;

    const newAppt: Appointment = {
      id: 'appt-' + Date.now(),
      clientName: formData.clientName.trim(),
      subject: formData.subject.trim(),
      time: formData.time,
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      notes: formData.notes.trim()
    };

    setAppointments(prev => {
      const dayList = prev[selectedDateKey] || [];
      // Ordenar por hora
      const updatedList = [...dayList, newAppt].sort((a, b) => a.time.localeCompare(b.time));
      return {
        ...prev,
        [selectedDateKey]: updatedList
      };
    });

    // Resetear formulario
    setFormData({
      clientName: '',
      subject: '',
      time: '10:00',
      email: '',
      phone: '',
      notes: ''
    });

    setIsAddingAppt(false);
    setSuccessMessage(true);
    setTimeout(() => setSuccessMessage(false), 2500);
  };

  const handleDeleteAppointment = (apptId: string) => {
    setAppointments(prev => {
      const dayList = prev[selectedDateKey] || [];
      const updatedList = dayList.filter(a => a.id !== apptId);
      
      const newAppts = { ...prev };
      if (updatedList.length === 0) {
        delete newAppts[selectedDateKey];
      } else {
        newAppts[selectedDateKey] = updatedList;
      }
      return newAppts;
    });
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date: Date) => {
    return date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear();
  };

  const hasAppointments = (date: Date) => {
    const key = formatDateKey(date);
    return appointments[key] && appointments[key].length > 0;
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
          className="relative w-full max-w-2xl bg-[#13304A] border border-[#D2A454]/40 rounded-[32px] overflow-hidden shadow-[0_0_50px_rgba(210,164,84,0.2)] z-10 p-6 md:p-8 text-[#F0F4F2] max-h-[90vh] flex flex-col"
          initial={{ scale: 0.9, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 30 }}
          transition={{ type: "spring", stiffness: 200, damping: 25 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#F0F4F2]/5 mb-4 shrink-0">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#D2A454]" />
              <div>
                <span className="font-mono text-[8px] tracking-widest text-[#D2A454] block font-light uppercase">AGENDA PROFESIONAL</span>
                <span className="font-serif text-sm tracking-wider text-[#F0F4F2] font-light">Citas de Trabajo y Clientes</span>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-[#F0F4F2]/10 bg-[#081624]/50 flex items-center justify-center text-[#F0F4F2] hover:border-[#D2A454] hover:text-[#D2A454] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {successMessage && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-xl text-xs flex items-center gap-2 mb-3 shrink-0"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>¡Cita de trabajo agendada con éxito!</span>
            </motion.div>
          )}

          {/* Main Content Area: Scrollable */}
          <div className="overflow-y-auto flex-grow space-y-6 pr-1 scrollbar-thin scrollbar-thumb-[#1C4163]">
            {!isAddingAppt ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* CALENDARIO (8 de 12 columnas en escritorio) */}
                <div className="md:col-span-7 space-y-4">
                  {/* Navegación de mes */}
                  <div className="flex items-center justify-between px-1">
                    <h3 className="font-serif text-lg font-light text-[#F0F4F2]">
                      {MONTH_NAMES[month]} <span className="font-mono text-sm text-[#D2A454]">{year}</span>
                    </h3>
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={handlePrevMonth}
                        className="p-1.5 rounded-lg border border-white/5 bg-[#081624]/40 text-[#D2A454] hover:bg-[#D2A454]/10 transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={handleNextMonth}
                        className="p-1.5 rounded-lg border border-white/5 bg-[#081624]/40 text-[#D2A454] hover:bg-[#D2A454]/10 transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Cuadrícula de Calendario */}
                  <div className="bg-[#081624]/40 border border-white/5 p-4 rounded-2xl">
                    {/* Días de la semana */}
                    <div className="grid grid-cols-7 gap-1 text-center mb-2">
                      {WEEK_DAYS.map((wd, idx) => (
                        <span key={wd} className={`font-mono text-[9px] uppercase tracking-wider font-semibold ${idx === 0 || idx === 6 ? 'text-[#D2A454]/60' : 'text-stone-400'}`}>
                          {wd}
                        </span>
                      ))}
                    </div>

                    {/* Días del mes */}
                    <div className="grid grid-cols-7 gap-1.5">
                      {dayCells.map((cell, idx) => {
                        const cellSelected = isSelected(cell.date);
                        const cellToday = isToday(cell.date);
                        const cellHasAppts = hasAppointments(cell.date);

                        return (
                          <button
                            key={idx}
                            onClick={() => handleDaySelect(cell.date)}
                            className={`relative aspect-square rounded-xl flex flex-col items-center justify-center text-xs font-sans transition-all duration-200 cursor-pointer ${
                              !cell.isCurrentMonth 
                                ? 'text-stone-600 hover:text-stone-400 hover:bg-white/5' 
                                : cellSelected
                                  ? 'bg-[#D2A454] text-[#081624] font-bold shadow-[0_0_12px_rgba(210,164,84,0.3)] hover:bg-[#D2A454]'
                                  : cellToday
                                    ? 'border border-[#D2A454]/55 text-white bg-[#D2A454]/5 hover:bg-[#D2A454]/10'
                                    : 'text-stone-300 hover:bg-white/5 hover:text-white'
                            }`}
                          >
                            <span>{cell.day}</span>
                            {cellHasAppts && (
                              <span className={`absolute bottom-1.5 w-1 h-1 rounded-full ${
                                cellSelected ? 'bg-[#081624]' : 'bg-[#D2A454]'
                              }`} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* CITAS DEL DÍA (5 de 12 columnas en escritorio) */}
                <div className="md:col-span-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 border-b border-white/5 pb-2">
                      <BookOpen className="w-4 h-4 text-[#D2A454]" />
                      <h4 className="font-serif text-xs uppercase tracking-wider text-[#D2A454]">
                        Citas del {selectedDate.getDate()} de {MONTH_NAMES[selectedDate.getMonth()]}
                      </h4>
                    </div>

                    <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                      {selectedDateAppointments.length > 0 ? (
                        selectedDateAppointments.map(appt => (
                          <div 
                            key={appt.id}
                            className="p-3.5 rounded-2xl bg-[#081624]/60 border border-white/5 hover:border-[#D2A454]/30 transition-all group flex flex-col justify-between relative"
                          >
                            <button
                              onClick={() => handleDeleteAppointment(appt.id)}
                              className="absolute top-3 right-3 text-stone-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1 cursor-pointer"
                              title="Eliminar cita"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[9px] font-bold text-[#D2A454] bg-[#D2A454]/15 px-2 py-0.5 rounded border border-[#D2A454]/20">
                                  {appt.time} hs
                                </span>
                                <h5 className="font-sans text-xs font-semibold text-white tracking-wide pr-6">
                                  {appt.clientName}
                                </h5>
                              </div>
                              <p className="font-sans text-[11px] text-[#D2A454]/80 font-medium leading-normal">
                                {appt.subject}
                              </p>
                              {appt.notes && (
                                <p className="font-sans text-[10px] text-stone-400 font-light leading-relaxed mt-1 italic">
                                  "{appt.notes}"
                                </p>
                              )}
                            </div>
                            
                            {(appt.email || appt.phone) && (
                              <div className="pt-2 border-t border-white/5 mt-2 flex flex-wrap gap-2 text-[9px] text-stone-400 font-mono">
                                {appt.phone && <span className="flex items-center gap-1"><Phone className="w-2.5 h-2.5" /> {appt.phone}</span>}
                                {appt.email && <span className="flex items-center gap-1"><Mail className="w-2.5 h-2.5" /> {appt.email}</span>}
                              </div>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="py-10 text-center flex flex-col items-center justify-center space-y-2 border border-dashed border-white/5 rounded-2xl bg-[#081624]/20">
                          <AlertCircle className="w-6 h-6 text-stone-600" />
                          <p className="font-sans text-[11px] text-stone-400 font-light">
                            No hay citas de trabajo para este día.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => setIsAddingAppt(true)}
                    className="w-full py-3.5 rounded-2xl bg-[#D2A454] text-[#081624] font-sans font-semibold tracking-wider text-xs hover:shadow-[0_0_15px_rgba(210,164,84,0.3)] transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Agendar Cita de Trabajo
                  </button>
                </div>

              </div>
            ) : (
              // FORMULARIO DE AGREGAR CITA
              <motion.form 
                key="appt-form"
                onSubmit={handleAddAppointmentSubmit}
                className="space-y-4 pt-1"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="font-serif text-sm text-[#D2A454] font-light">
                    Agendar Cita para el {selectedDate.getDate()} de {MONTH_NAMES[selectedDate.getMonth()]}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setIsAddingAppt(false)}
                    className="font-mono text-[9px] uppercase tracking-wider text-stone-400 hover:text-white cursor-pointer"
                  >
                    Volver al Calendario
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Cliente */}
                  <div>
                    <label className="font-mono text-[9px] tracking-widest text-stone-400 uppercase mb-1.5 block">Nombre del Cliente / Contacto</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60" />
                      <input
                        type="text"
                        required
                        placeholder="Ej. Juan Pérez"
                        value={formData.clientName}
                        onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                        className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors text-white"
                      />
                    </div>
                  </div>

                  {/* Asunto */}
                  <div>
                    <label className="font-mono text-[9px] tracking-widest text-stone-400 uppercase mb-1.5 block">Asunto de la Cita</label>
                    <div className="relative">
                      <Compass className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60" />
                      <input
                        type="text"
                        required
                        placeholder="Ej. Revisión de Contrato, Asesoría"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Hora */}
                  <div>
                    <label className="font-mono text-[9px] tracking-widest text-stone-400 uppercase mb-1.5 block">Hora de la Cita</label>
                    <div className="relative">
                      <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60 pointer-events-none" />
                      <input
                        type="time"
                        required
                        value={formData.time}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors text-white"
                      />
                    </div>
                  </div>

                  {/* Correo */}
                  <div>
                    <label className="font-mono text-[9px] tracking-widest text-stone-400 uppercase mb-1.5 block">Correo Electrónico</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60" />
                      <input
                        type="email"
                        placeholder="cliente@ejemplo.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors text-white"
                      />
                    </div>
                  </div>

                  {/* Teléfono */}
                  <div>
                    <label className="font-mono text-[9px] tracking-widest text-stone-400 uppercase mb-1.5 block">Teléfono de Contacto</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60" />
                      <input
                        type="tel"
                        placeholder="+54 9 11..."
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Notas de Trabajo */}
                <div>
                  <label className="font-mono text-[9px] tracking-widest text-stone-400 uppercase mb-1.5 block">Notas o Temario de Trabajo</label>
                  <textarea
                    placeholder="Detalles sobre la reunión, requisitos previos o puntos a tratar..."
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl p-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors resize-none text-white"
                  />
                </div>

                {/* Botones de acción */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingAppt(false)}
                    className="flex-1 py-3.5 rounded-2xl border border-white/10 text-stone-300 font-sans tracking-wider text-xs hover:bg-white/5 transition-all cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3.5 rounded-2xl bg-[#D2A454] text-[#081624] font-sans font-semibold tracking-wider text-xs hover:shadow-[0_0_15px_rgba(210,164,84,0.3)] transition-all duration-300 cursor-pointer"
                  >
                    Guardar Cita de Trabajo
                  </button>
                </div>
              </motion.form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
