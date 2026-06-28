import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  EXPERIENCES, Experience, mapDatabaseToExperience, mapExperienceToDatabase,
  Lead, Reserva, mapDatabaseToLead, mapLeadToDatabase, mapDatabaseToReserva, mapReservaToDatabase 
} from 'shared';
import { supabase } from './supabase';
import { Session } from '@supabase/supabase-js';
import AdminDashboard from './components/AdminDashboard';
import { Compass, Lock, Mail, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';

const getWebUrl = () => {
  if (import.meta.env.VITE_WEB_URL) {
    return import.meta.env.VITE_WEB_URL;
  }
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:3000';
  }
  if (window.location.hostname.endsWith('costalucero.com')) {
    return 'https://costalucero.com';
  }
  return window.location.origin;
};

const WEB_URL = getWebUrl();

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  
  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Experience state (consistent with web app)
  const [localExperiences, setLocalExperiences] = useState<Experience[]>([]);
  const [localLeads, setLocalLeads] = useState<Lead[]>([]);
  const [localReservas, setLocalReservas] = useState<Reserva[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  const handleUpdateExperience = async (id: string, updatedFields: Partial<Experience>) => {
    // Primero actualizamos localmente para feedback inmediato
    setLocalExperiences(prev => prev.map(exp => {
      if (exp.id === id) {
        return { ...exp, ...updatedFields };
      }
      return exp;
    }));

    // Luego persistimos en Supabase
    try {
      const updatedExp = localExperiences.find(e => e.id === id);
      if (updatedExp) {
        const merged = { ...updatedExp, ...updatedFields };
        const dbRow = mapExperienceToDatabase(merged);
        const { error } = await supabase.from('experiences').update(dbRow).eq('id', id);
        if (error) throw error;
      }
    } catch (err: any) {
      console.error('Error al actualizar en Supabase:', err.message);
    }
  };

  const handleAddExperience = async (newExp: Experience) => {
    setLocalExperiences(prev => [...prev, newExp]);

    try {
      const dbRow = mapExperienceToDatabase(newExp);
      const { error } = await supabase.from('experiences').insert(dbRow);
      if (error) throw error;
    } catch (err: any) {
      console.error('Error al insertar en Supabase:', err.message);
    }
  };

  const handleDeleteExperience = async (id: string) => {
    setLocalExperiences(prev => prev.filter(exp => exp.id !== id));

    try {
      const { error } = await supabase.from('experiences').delete().eq('id', id);
      if (error) throw error;
    } catch (err: any) {
      console.error('Error al borrar en Supabase:', err.message);
    }
  };

  // CRUD para Leads (CRM Kanban)
  const handleUpdateLead = async (id: string, updatedFields: Partial<Lead>) => {
    setLocalLeads(prev => prev.map(l => l.id === id ? { ...l, ...updatedFields } : l));
    try {
      const lead = localLeads.find(l => l.id === id);
      if (lead) {
        const merged = { ...lead, ...updatedFields };
        const dbRow = mapLeadToDatabase(merged);
        const { error } = await supabase.from('leads').update(dbRow).eq('id', id);
        if (error) throw error;
      }
    } catch (err: any) {
      console.error('Error al actualizar lead en Supabase:', err.message);
    }
  };

  const handleAddLead = async (newLead: Lead) => {
    setLocalLeads(prev => [newLead, ...prev]);
    try {
      const dbRow = mapLeadToDatabase(newLead);
      const { error } = await supabase.from('leads').insert(dbRow);
      if (error) throw error;
    } catch (err: any) {
      console.error('Error al insertar lead en Supabase:', err.message);
    }
  };

  const handleDeleteLead = async (id: string) => {
    setLocalLeads(prev => prev.filter(l => l.id !== id));
    try {
      const { error } = await supabase.from('leads').delete().eq('id', id);
      if (error) throw error;
    } catch (err: any) {
      console.error('Error al borrar lead en Supabase:', err.message);
    }
  };

  // CRUD para Reservas
  const handleUpdateReserva = async (id: string, updatedFields: Partial<Reserva>) => {
    setLocalReservas(prev => prev.map(r => r.id === id ? { ...r, ...updatedFields } : r));
    try {
      const res = localReservas.find(r => r.id === id);
      if (res) {
        const merged = { ...res, ...updatedFields };
        const dbRow = mapReservaToDatabase(merged);
        const { error } = await supabase.from('reservas').update(dbRow).eq('id', id);
        if (error) throw error;
      }
    } catch (err: any) {
      console.error('Error al actualizar reserva en Supabase:', err.message);
    }
  };

  const handleAddReserva = async (newRes: Reserva) => {
    setLocalReservas(prev => [newRes, ...prev]);
    try {
      const dbRow = mapReservaToDatabase(newRes);
      const { error } = await supabase.from('reservas').insert(dbRow);
      if (error) throw error;
    } catch (err: any) {
      console.error('Error al insertar reserva en Supabase:', err.message);
    }
  };

  const handleDeleteReserva = async (id: string) => {
    setLocalReservas(prev => prev.filter(r => r.id !== id));
    try {
      const { error } = await supabase.from('reservas').delete().eq('id', id);
      if (error) throw error;
    } catch (err: any) {
      console.error('Error al borrar reserva en Supabase:', err.message);
    }
  };

  // Monitor auth session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoadingSession(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) {
        setHasLoadedOnce(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Load data from Supabase when session is active
  useEffect(() => {
    if (!session) {
      setLoadingData(false);
      return;
    }
    
    async function loadData() {
      setLoadingData(true);
      try {
        // Experiences
        const { data: expData, error: expErr } = await supabase.from('experiences').select('*').order('created_at', { ascending: true });
        if (expErr) throw expErr;
        if (expData) {
          const raw = expData.map(mapDatabaseToExperience);
          const globalHostExp = raw.find(e => e.id === 'global-host');
          const globalHost = globalHostExp?.host;

          const processed = raw.map(exp => {
            if (exp.id !== 'global-host' && (!exp.host || !exp.host.isHostModified)) {
              return {
                ...exp,
                host: globalHost ? { ...globalHost, isHostModified: false } : exp.host
              };
            }
            return exp;
          });
          setLocalExperiences(processed);
        }

        // Leads
        const { data: leadData, error: leadErr } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
        if (leadErr) throw leadErr;
        if (leadData) {
          setLocalLeads(leadData.map(mapDatabaseToLead));
        }

        // Reservas
        const { data: resData, error: resErr } = await supabase.from('reservas').select('*').order('created_at', { ascending: false });
        if (resErr) throw resErr;
        if (resData) {
          setLocalReservas(resData.map(mapDatabaseToReserva));
        }
      } catch (err: any) {
        console.warn('Fallo al cargar de Supabase:', err.message);
      } finally {
        setLoadingData(false);
        setHasLoadedOnce(true);
      }
    }
    
    loadData();
  }, [session]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setErrorMsg(null);
    setIsLoggingIn(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) {
        setErrorMsg(error.message);
      }
    } catch (err: any) {
      setErrorMsg('Error de red al conectar con Supabase.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (loadingSession || (session && !hasLoadedOnce && loadingData)) {
    return (
      <div className="w-full h-screen bg-[#081624] flex flex-col items-center justify-center text-[#F0F4F2]">
        <Loader2 className="w-8 h-8 text-[#D2A454] animate-spin mb-4" />
        <span className="font-mono text-[9px] tracking-widest text-[#D2A454] uppercase">Sincronizando con el micelio...</span>
      </div>
    );
  }

  return (
    <div id="costalucero-admin-wrapper" className="relative w-full h-screen overflow-hidden bg-[#081624] text-[#F0F4F2] font-sans antialiased">
      <AnimatePresence mode="wait">
        {!session ? (
          <motion.div
            key="login-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full flex flex-col items-center justify-center p-4 relative"
          >
            {/* Ambient Background Gradient Glows */}
            <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-[#D2A454]/5 rounded-full filter blur-3xl pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#1C4163]/10 rounded-full filter blur-3xl pointer-events-none" />

            <div className="w-full max-w-md bg-[#13304A]/60 border border-[#D2A454]/30 backdrop-blur-md rounded-[32px] p-8 shadow-2xl relative z-10">
              
              {/* Header */}
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-14 h-14 rounded-full bg-[#1C4163] border-2 border-[#D2A454]/40 flex items-center justify-center mb-4">
                  <Compass className="w-6 h-6 text-[#D2A454] animate-spin-slow" />
                </div>
                <span className="font-mono text-[8px] tracking-[0.25em] text-[#D2A454] font-bold uppercase block mb-1">
                  PORTAL EJECUTIVO COSTA LUCERO
                </span>
                <h3 className="font-serif text-2xl font-light text-white tracking-wider">Acceso de Guardia</h3>
                <p className="font-sans text-[10px] text-stone-400 mt-1 max-w-xs">
                  Ingresa tus credenciales autorizadas de Supabase para sintonizar los KPIs y las configuraciones.
                </p>
              </div>

              {/* Error Alerts */}
              <AnimatePresence>
                {errorMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mb-5 p-3 rounded-xl bg-red-950/40 border border-red-800/40 text-red-400 text-xs flex items-start gap-2.5"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="leading-tight">{errorMsg}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Login Form */}
              <form onSubmit={handleLogin} className="space-y-5">
                {/* Email input */}
                <div>
                  <label className="font-mono text-[8.5px] tracking-widest text-[#F0F4F2]/50 uppercase mb-1.5 block">
                    Correo Electrónico
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60" />
                    <input
                      type="email"
                      required
                      placeholder="guardia@costalucero.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#081624]/60 border border-white/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors"
                      disabled={isLoggingIn}
                    />
                  </div>
                </div>

                {/* Password input */}
                <div>
                  <label className="font-mono text-[8.5px] tracking-widest text-[#F0F4F2]/50 uppercase mb-1.5 block">
                    Clave de Acceso
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#081624]/60 border border-white/10 rounded-2xl py-3 pl-12 pr-12 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors"
                      disabled={isLoggingIn}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(p => !p)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full py-3.5 rounded-full bg-[#D2A454] text-[#081624] font-sans font-medium tracking-[0.2em] text-xs hover:shadow-[0_0_20px_rgba(210,164,84,0.3)] transition-all duration-300 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>SINTONIZANDO CREDENCIALES...</span>
                    </>
                  ) : (
                    <span>INGRESAR AL TEMPLO ➔</span>
                  )}
                </button>
              </form>

              {/* Redirection link back to website */}
              <div className="text-center mt-6">
                <a
                  href={WEB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[7.5px] tracking-widest text-[#D2A454]/50 hover:text-[#D2A454] transition-colors uppercase"
                >
                  ← Volver a la web pública de huéspedes
                </a>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="admin-dashboard"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <AdminDashboard
              experiences={localExperiences}
              leads={localLeads}
              reservas={localReservas}
              onClose={() => {
                // Open website in new tab
                window.open(WEB_URL, '_blank');
              }}
              onUpdateExperience={handleUpdateExperience}
              onAddExperience={handleAddExperience}
              onDeleteExperience={handleDeleteExperience}
              onUpdateLead={handleUpdateLead}
              onAddLead={handleAddLead}
              onDeleteLead={handleDeleteLead}
              onUpdateReserva={handleUpdateReserva}
              onAddReserva={handleAddReserva}
              onDeleteReserva={handleDeleteReserva}
              adminUser={{
                name: session.user.email?.split('@')[0] || 'Guardián',
                phone: '',
                templeName: 'Costa Lucero',
              }}
              onLogout={handleLogout}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
