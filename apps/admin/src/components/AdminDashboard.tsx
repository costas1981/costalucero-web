import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Experience, MenuItem, AtractivoDetails, LocalProductItem, CompactStats, PremiumAmenity, Lead, Reserva } from 'shared';
import { supabase } from '../supabase';
import {
  TrendingUp, Eye, Heart, MessageSquare, Compass,
  MapPin, CheckCircle, ExternalLink, Calendar,
  Lock, Unlock, ChevronRight, User, Sparkles,
  Settings, X, Phone, Save, MessageCircle, AlertCircle,
  HelpCircle, RefreshCw, LayoutGrid, DollarSign, Check,
  ChevronLeft, BarChart2, BookOpen, ChevronDown, Menu,
  ArrowUpRight, ArrowDownRight, Filter, Search, Star,
  Globe, Clock, Zap, Users, Activity, PieChart, Layers,
  ChevronUp, LogOut, Hash, Home, Pencil, Trash2, Plus, Mail
} from 'lucide-react';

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

interface AdminDashboardProps {
  experiences: Experience[];
  leads: Lead[];
  reservas: Reserva[];
  onClose: () => void;
  onUpdateExperience?: (id: string, updatedFields: Partial<Experience>) => void;
  onAddExperience?: (newExp: Experience) => void;
  onDeleteExperience?: (id: string) => void;
  onUpdateLead?: (id: string, updatedFields: Partial<Lead>) => void;
  onAddLead?: (newLead: Lead) => void;
  onDeleteLead?: (id: string) => void;
  onUpdateReserva?: (id: string, updatedFields: Partial<Reserva>) => void;
  onAddReserva?: (newReserva: Reserva) => void;
  onDeleteReserva?: (id: string) => void;
  adminUser: { name: string; phone: string; templeName: string } | null;
  onLogout?: () => void;
}

type TabId = 'funnel' | 'calendar' | 'crm' | 'reservas' | 'analytics' | 'config' | 'anfitrion';

interface Appointment {
  id: string;
  clientName: string;
  subject: string;
  time: string;
  email: string;
  phone: string;
  notes: string;
}

interface GanttCellState {
  id: string;
  status: 'occupied' | 'blocked' | 'free';
  guestName?: string;
  nights?: number;
  totalPrice?: string;
  origin?: 'iCal' | 'Manual' | 'Directo';
}

// ============================================================
// VIDEO KPI DATA HELPER
// ============================================================
const getVideoKpiData = (expId: string, title: string, leads: Lead[], reservas: Reserva[]) => {
  const leadsForExp = leads.filter(l => l.targetExperience === title).length;
  const resForExp = reservas.filter(r => r.experienceId === expId || r.experience === title).length;
  
  // Usar datos reales de interacciones (esto se podrá expandir con una tabla de tracking real)
  const views = 0; // Se mantiene en 0 hasta que implementemos tracking real
  const whatsappClicks = 0; // Se mantiene en 0 hasta que implementemos tracking real
  const avgWatchTime = '0.0 min';
  const conversionRate = leadsForExp > 0 ? ((resForExp / leadsForExp) * 100).toFixed(1) + '%' : '0.0%';
  const totalDwellTime = '0.0 horas';
  
  return {
    views,
    avgWatchTime,
    whatsappClicks,
    conversionRate,
    totalDwellTime,
    retention: [
      { time: '0s', pct: 0 },
      { time: '5s', pct: 0 },
      { time: '10s', pct: 0 },
      { time: '20s', pct: 0 },
      { time: '30s', pct: 0 }
    ]
  };
};
;

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function AdminDashboard({
  experiences,
  leads,
  reservas,
  onClose,
  onUpdateExperience,
  onAddExperience,
  onDeleteExperience,
  onUpdateLead,
  onAddLead,
  onDeleteLead,
  onUpdateReserva,
  onAddReserva,
  onDeleteReserva,
  adminUser,
  onLogout
}: AdminDashboardProps) {

  const [activeTab, setActiveTab] = useState<TabId>('funnel');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Estados del Calendario de Citas de Trabajo (Agenda Personal)
  const [appointments, setAppointments] = useState<Record<string, Appointment[]>>(() => {
    try {
      const saved = localStorage.getItem('costalucero_appointments');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date>(new Date());
  const [viewCalendarDate, setViewCalendarDate] = useState<Date>(new Date());
  const [isAddingAppt, setIsAddingAppt] = useState(false);
  const [apptSuccessMsg, setApptSuccessMsg] = useState(false);

  const [apptFormData, setApptFormData] = useState({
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

  // GANTT state
  const [ganttGrid, setGanttGrid] = useState<Record<string, GanttCellState>>({});
  const [selectedCell, setSelectedCell] = useState<GanttCellState | null>(null);

  // CRM state is now managed globally through props
  const [selectedLeadForWa, setSelectedLeadForWa] = useState<Lead | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  // Config state
  const [selectedExpId, setSelectedExpId] = useState<string>(experiences[0]?.id || '');
  const [editTitle, setEditTitle] = useState(experiences[0]?.title || '');
  const [editPrice, setEditPrice] = useState(experiences[0]?.bookingPrice || '');
  const [editGancho, setEditGancho] = useState(experiences[0]?.paraGancho || '');
  const [editGenre, setEditGenre] = useState<Experience['genre']>('hospedaje');
  const [editStats, setEditStats] = useState<CompactStats>({ capacity: '' });
  const [editHighlights, setEditHighlights] = useState<string[]>([]);
  const [editMenu, setEditMenu] = useState<MenuItem[]>([]);
  const [editAtractivoDetails, setEditAtractivoDetails] = useState<AtractivoDetails>({
    queContiene: [],
    comoLlegarSteps: [],
    sitiosCercanos: []
  });
  const [editLocalProducts, setEditLocalProducts] = useState<LocalProductItem[]>([]);
  const [editAmenities, setEditAmenities] = useState<PremiumAmenity[]>([]);
  const [newAmenityTitle, setNewAmenityTitle] = useState('');
  const [newAmenityDesc, setNewAmenityDesc] = useState('');
  const [newAmenityIcon, setNewAmenityIcon] = useState('Wifi');
  
  // Custom configurable specifications states
  const [editDestacados, setEditDestacados] = useState<Experience['destacados']>([]);
  const [editHospedajeSpecsText, setEditHospedajeSpecsText] = useState('');
  const [editHospedajeRulesText, setEditHospedajeRulesText] = useState('');
  const [editRestauranteSpecs, setEditRestauranteSpecs] = useState('');
  
  // New Config/Feed states
  const [configSubTab, setConfigSubTab] = useState<'fichas' | 'videos'>('fichas');
  const [isCreating, setIsCreating] = useState(false);
  const [editSubtitle, setEditSubtitle] = useState(experiences[0]?.subtitle || '');
  const [editLocation, setEditLocation] = useState(experiences[0]?.location || '');
  const [editLat, setEditLat] = useState(experiences[0]?.lat || 0);
  const [editLng, setEditLng] = useState(experiences[0]?.lng || 0);
  const [editImageUrls, setEditImageUrls] = useState<string[]>(experiences[0]?.imageUrls || []);
  const [editVideoUrl, setEditVideoUrl] = useState(experiences[0]?.videoUrl || '');
  const [editSelectedFichaId, setEditSelectedFichaId] = useState('');
  const [editHasMapLocation, setEditHasMapLocation] = useState(true);
  const [editBodyNarrativeText, setEditBodyNarrativeText] = useState((experiences[0]?.bodyNarrative || []).join('\n\n'));

  // Geographic Search States (OSM Nominatim)
  const [mapSearchQuery, setMapSearchQuery] = useState('');
  const [isSearchingMap, setIsSearchingMap] = useState(false);
  const [mapSearchResults, setMapSearchResults] = useState<any[]>([]);

  // Cloudflare Upload States
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Host config states
  const [editHostName, setEditHostName] = useState(experiences[0]?.host?.name || adminUser?.name || 'Lucía COSTA LUCERO');
  const [editHostYears, setEditHostYears] = useState(experiences[0]?.host?.yearsPreserving || '1 Año Preservando');
  const [editHostPhilosophy, setEditHostPhilosophy] = useState(experiences[0]?.host?.philosophy || 'Aprender a habitar el territorio con la sutileza de un susurro.');
  const [editHostAvatar, setEditHostAvatar] = useState(experiences[0]?.host?.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150');
  const [editHostPhone, setEditHostPhone] = useState(experiences[0]?.host?.phone || '');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isHostModified, setIsHostModified] = useState(false);

  // Global Host states
  const [globalHostName, setGlobalHostName] = useState('Lucía COSTA LUCERO');
  const [globalHostYears, setGlobalHostYears] = useState('1 Año Preservando');
  const [globalHostPhilosophy, setGlobalHostPhilosophy] = useState('Aprender a habitar el territorio con la sutileza de un susurro.');
  const [globalHostAvatar, setGlobalHostAvatar] = useState('https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150');
  const [globalHostPhone, setGlobalHostPhone] = useState('');
  const [isUploadingGlobalAvatar, setIsUploadingGlobalAvatar] = useState(false);

  // Synchronize global host states on load
  useEffect(() => {
    const globalHostExp = experiences.find(e => e.id === 'global-host');
    if (globalHostExp?.host) {
      setGlobalHostName(globalHostExp.host.name || '');
      setGlobalHostYears(globalHostExp.host.yearsPreserving || '');
      setGlobalHostPhilosophy(globalHostExp.host.philosophy || '');
      setGlobalHostAvatar(globalHostExp.host.avatar || '');
      setGlobalHostPhone(globalHostExp.host.phone || '');
    }
  }, [experiences]);

  const handleGlobalAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024 * 1024) {
      setUploadError('El archivo excede el límite de 500MB.');
      triggerNotification('El avatar excede el límite de 500MB.');
      return;
    }

    setIsUploadingGlobalAvatar(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const webUrl = WEB_URL;
      const response = await fetch(`${webUrl}/api/upload-image`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.details || errorData.error || 'Fallo en la subida del avatar.');
      }

      const data = await response.json();
      if (data.url) {
        setGlobalHostAvatar(data.url);
        triggerNotification('Avatar del anfitrión global subido con éxito');
      }
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || 'Fallo al subir el avatar.');
      triggerNotification(err.message || 'Fallo al subir el avatar.');
    } finally {
      setIsUploadingGlobalAvatar(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024 * 1024) {
      setUploadError('El archivo excede el límite de 500MB.');
      triggerNotification('El avatar excede el límite de 500MB.');
      return;
    }

    setIsUploadingAvatar(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const webUrl = WEB_URL;
      const response = await fetch(`${webUrl}/api/upload-image`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.details || errorData.error || 'Fallo en la subida del avatar.');
      }

      const data = await response.json();
      if (data.url) {
        setEditHostAvatar(data.url);
        setIsHostModified(true);
        triggerNotification('Avatar del anfitrión subido con éxito');
      }
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || 'Fallo al subir el avatar.');
      triggerNotification(err.message || 'Fallo al subir el avatar.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024 * 1024) {
      setUploadError('El archivo excede el límite de 500MB.');
      triggerNotification('El archivo excede el límite de 500MB.');
      return;
    }

    setIsUploadingImage(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const webUrl = WEB_URL;
      const response = await fetch(`${webUrl}/api/upload-image`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.details || errorData.error || 'Fallo en la subida a Supabase Storage.');
      }

      const data = await response.json();
      if (data.url) {
        setEditImageUrls(prev => [...prev, data.url]);
        triggerNotification('Imagen subida con éxito a Supabase Storage');
      }
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || 'Fallo al subir la imagen.');
      triggerNotification(err.message || 'Fallo al subir la imagen.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Geographic Search (OSM Nominatim)
  const handleMapSearch = async () => {
    if (!mapSearchQuery.trim()) {
      triggerNotification('Ingresa un lugar para buscar');
      return;
    }
    setIsSearchingMap(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(mapSearchQuery.trim())}&limit=5`);
      if (!response.ok) throw new Error('Error al conectar con el servidor de búsqueda');
      const data = await response.json();
      setMapSearchResults(data);
      if (data.length === 0) {
        triggerNotification('No se encontraron resultados');
      } else {
        triggerNotification(`Encontrados ${data.length} resultados`);
      }
    } catch (err: any) {
      console.error(err);
      triggerNotification('Fallo al realizar la búsqueda geográfica');
    } finally {
      setIsSearchingMap(false);
    }
  };

  const handleSelectSearchResult = (res: any) => {
    setEditLat(parseFloat(res.lat) || 0);
    setEditLng(parseFloat(res.lon) || 0);
    
    const nameParts = res.display_name.split(',');
    const cleanLocation = nameParts.slice(0, 2).map((s: string) => s.trim()).join(', ');
    setEditLocation(cleanLocation);
    
    setMapSearchResults([]);
    setMapSearchQuery('');
    triggerNotification('Ubicación y coordenadas aplicadas');
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024 * 1024) {
      setUploadError('El archivo excede el límite de 500MB.');
      triggerNotification('El video excede el límite de 500MB.');
      return;
    }

    setVideoUploadFile(file);
    setIsUploadingVideo(true);
    setUploadError(null);
    triggerNotification('Subiendo vídeo...');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const webUrl = WEB_URL;
      const response = await fetch(`${webUrl}/api/upload-video`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.details || errorData.error || 'Fallo en la subida a Cloudflare.');
      }

      const data = await response.json();
      if (data.url) {
        setEditVideoUrl(data.url);
        triggerNotification('Vídeo subido con éxito a Cloudflare');
      }
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || 'Fallo al subir el vídeo.');
      triggerNotification(err.message || 'Fallo al subir el vídeo.');
      setEditVideoUrl('');
      setVideoUploadFile(null);
    } finally {
      setIsUploadingVideo(false);
    }
  };

  // CRM Add Lead states
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadOrigin, setNewLeadOrigin] = useState('');
  const [newLeadTargetExp, setNewLeadTargetExp] = useState(experiences[0]?.title || '');
  const [newLeadScore, setNewLeadScore] = useState(8.5);
  const [newLeadNotes, setNewLeadNotes] = useState('');

  // Calendar mobile states
  const calendarExperiences = experiences.filter(e => e.genre !== 'general' && !e.id.startsWith('vid-'));
  const [selectedExpForCalendar, setSelectedExpForCalendar] = useState<string>(calendarExperiences[0]?.id || experiences[0]?.id || '');

  useEffect(() => {
    const activeCalendarExps = experiences.filter(e => e.genre !== 'general' && !e.id.startsWith('vid-'));
    if (activeCalendarExps.length > 0 && !activeCalendarExps.some(l => l.id === selectedExpForCalendar)) {
      setSelectedExpForCalendar(activeCalendarExps[0].id);
    }
  }, [experiences, selectedExpForCalendar]);

  // Analytics states
  const [analyticsSubTab, setAnalyticsSubTab] = useState<'global' | 'video'>('global');
  const [selectedExpForAnalytics, setSelectedExpForAnalytics] = useState<string>(experiences[0]?.id || '');
  
  // Create Ficha Modal state
  const [showCreateFichaModal, setShowCreateFichaModal] = useState(false);
  
  // Auxiliary states for dynamic additions
  const [newHighlight, setNewHighlight] = useState('');
  const [newQueContiene, setNewQueContiene] = useState('');
  const [newComoLlegar, setNewComoLlegar] = useState('');
  const [newSitioCercano, setNewSitioCercano] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [videoUploadFile, setVideoUploadFile] = useState<File | null>(null);
  const [saveNotification, setSaveNotification] = useState<string | null>(null);

  const DEFAULT_EXP_BASE = {
    subtitle: 'Nueva experiencia en sintonía de bajo impacto',
    categoryBadge: 'Regenerativa',
    bookingPrice: '—',
    location: 'Costa Lucero, Chile',
    lat: -46.60,
    lng: -74.15,
    imageUrls: [
      'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&q=80&w=1200'
    ],
    videoUrl: '',
    bodyNarrative: [
      'Estructura integrada en armonía biológica con el ecosistema. Espacio contemplativo para disolver los ritmos artificiales de la ciudad.',
      'Una invitación a la pausa activa y al reencuentro con los ciclos de la naturaleza litoral.'
    ],
    amenities: [
      { iconName: 'Sparkles', title: 'Servicio Único', description: 'Atención respetuosa y personalizada.' },
      { iconName: 'Compass', title: 'Aventura Consciencia', description: 'Rutas lentas guiadas por expertos territoriales.' },
      { iconName: 'Trees', title: 'Espacio Silente', description: 'Entorno natural protegido y libre de ruido.' }
    ],
    host: {
      name: 'Lucía COSTA LUCERO',
      yearsPreserving: '1 Año Preservando',
      philosophy: 'Aprender a habitar el territorio con la sutileza de un susurro.',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
      verifiedTitle: 'CUSTODIA RESPONSABLE • SELLO COSTA LUCERO'
    },
    testimonials: [],
    ambientColor: 'rgba(17, 51, 42, 0.4)',
    description: 'Un espacio regenerativo concebido para sintonizar los ritmos vitales y restaurar el bienestar.',
    duration: '3 Días / 2 Noches',
    capacity: 'Máximo 2 huéspedes'
  };

  const startCreateFicha = () => {
    setIsCreating(true);
    setEditTitle('');
    setEditPrice('$100 / noche');
    setEditGancho('Un rito sensorial que invita a suspender el tiempo e iniciar la descompresión.');
    setEditGenre('hospedaje');
    setEditStats({ capacity: '2 Huéspedes', rooms: '1 Habitación', beds: '1 Cama', minNights: '2 noches mín.' });
    setEditHighlights([]);
    setEditMenu([]);
    setEditAtractivoDetails({ queContiene: [], comoLlegarSteps: [], sitiosCercanos: [] });
    setEditLocalProducts([]);
    setEditAmenities([]);
    
    // Inicializar destacados y especificaciones custom
    setEditDestacados([
      { icon: 'Home', label: '', desc: '' },
      { icon: 'Bath', label: '', desc: '' },
      { icon: 'Camera', label: '', desc: '' }
    ]);
    setEditHospedajeSpecsText("Check-in: 15:00 - 19:00 hrs (Registro solar guiado)\nCheck-out: 11:00 hrs\nAutosuficiencia: Energía 100% fotovoltaica almacenada\nAislamiento acústico: Vidrio templado doble de baja emisividad");
    setEditHospedajeRulesText("Prohibido el uso de amplificadores de sonido externos.\nSeparación circular absoluta de residuos biológicos de descarte.\nSugerencia estricta de jabones y aceites orgánicos biodegradables.\nBóveda celeste libre de ruidos electromagnéticos.");
    setEditRestauranteSpecs("Nuestras cocciones se ejecutan utilizando leña de poda controlada y carbón vegetal de descarte. La cosecha de hierbas e ingredientes nativos se realiza menos de 30 minutos antes del cubierto en la huerta orgánica que rodea el comedor.");

    setEditHostName(adminUser?.name || 'Lucía COSTA LUCERO');
    setEditHostYears('1 Año Preservando');
    setEditHostPhilosophy('Aprender a habitar el territorio con la sutileza de un susurro.');
    setEditHostAvatar('https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150');
    setEditHostPhone('');
    setIsHostModified(false);

    setEditSubtitle('Nueva experiencia en sintonía de bajo impacto');
    setEditLocation('Costa Lucero');
    setEditLat(-46.60);
    setEditLng(-74.15);
    setEditImageUrls(['https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&q=80&w=1200']);
    setEditVideoUrl('');
    setEditHasMapLocation(true);
    setEditBodyNarrativeText("Estructura integrada en armonía biológica con el ecosistema. Espacio contemplativo para disolver los ritmos artificiales de la ciudad.\n\nUna invitación a la pausa activa y al reencuentro con los ciclos de la naturaleza litoral.");
    
    setNewHighlight('');
    setNewQueContiene('');
    setNewComoLlegar('');
    setNewSitioCercano('');
    setNewImageUrl('');
    setMapSearchQuery('');
    setMapSearchResults([]);
    setShowCreateFichaModal(true);
  };

  const startCreateVideo = () => {
    setIsCreating(true);
    setEditTitle('Nuevo Vídeo Inspiracional');
    setEditGancho('Un susurro visual de las mareas y el sotobosque virgen.');
    setEditSubtitle('El pulso indómito del territorio');
    setEditVideoUrl('https://assets.mixkit.co/videos/preview/mixkit-cozy-cabin-in-the-forest-with-warm-lights-40173-large.mp4');
    setEditSelectedFichaId('');
    setVideoUploadFile(null);
    setEditHasMapLocation(true);
    setEditAmenities([]);
    setEditDestacados([
      { icon: 'Home', label: '', desc: '' },
      { icon: 'Bath', label: '', desc: '' },
      { icon: 'Camera', label: '', desc: '' }
    ]);
    setEditHospedajeSpecsText('');
    setEditHospedajeRulesText('');
    setEditRestauranteSpecs('');

    setEditHostName(adminUser?.name || 'Lucía COSTA LUCERO');
    setEditHostYears('1 Año Preservando');
    setEditHostPhilosophy('Aprender a habitar el territorio con la sutileza de un susurro.');
    setEditHostAvatar('https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150');
    setEditHostPhone('');
    setIsHostModified(false);

    setEditImageUrls([]);
    setEditPrice('—');
    setEditLocation('Costa Lucero');
    setEditLat(-46.60);
    setEditLng(-74.15);
    setNewImageUrl('');
    setUploadError(null);
    setMapSearchQuery('');
    setMapSearchResults([]);
    setEditBodyNarrativeText("Estructura integrada en armonía biológica con el ecosistema. Espacio contemplativo para disolver los ritmos artificiales de la ciudad.\n\nUna invitación a la pausa activa y al reencuentro con los ciclos de la naturaleza litoral.");
    setShowCreateFichaModal(true);
  };

  const handleSaveFicha = () => {
    if (!editTitle || !editPrice) { triggerNotification('Completa el título y precio'); return; }
    
    const parsedBodyNarrative = editBodyNarrativeText.split('\n').map(s => s.trim()).filter(Boolean);
    const newFicha: Experience = {
      ...DEFAULT_EXP_BASE,
      id: `exp-${Date.now()}`,
      title: editTitle,
      subtitle: editSubtitle,
      bookingPrice: editPrice,
      location: editHasMapLocation ? editLocation : 'Costa Lucero',
      lat: editHasMapLocation ? editLat : 0,
      lng: editHasMapLocation ? editLng : 0,
      imageUrls: editImageUrls,
      videoUrl: editVideoUrl,
      paraGancho: editGancho,
      genre: editGenre,
      stats: editStats,
      highlights: editHighlights,
      bodyNarrative: parsedBodyNarrative.length > 0 ? parsedBodyNarrative : DEFAULT_EXP_BASE.bodyNarrative,
      amenities: editGenre === 'hospedaje' ? editAmenities : [],
      menu: editGenre === 'restaurante' ? editMenu : undefined,
      atractivoDetails: (editGenre === 'atractivo' && editHasMapLocation) ? editAtractivoDetails : undefined,
      localProducts: editGenre === 'producto' ? editLocalProducts : undefined,
      destacados: editDestacados,
      hospedajeSpecs: editGenre === 'hospedaje' ? editHospedajeSpecsText.split('\n').map(s => s.trim()).filter(Boolean) : undefined,
      hospedajeRules: editGenre === 'hospedaje' ? editHospedajeRulesText.split('\n').map(s => s.trim()).filter(Boolean) : undefined,
      restauranteSpecs: editGenre === 'restaurante' ? editRestauranteSpecs : undefined,
      host: isHostModified ? {
        name: editHostName,
        yearsPreserving: editHostYears,
        philosophy: editHostPhilosophy,
        avatar: editHostAvatar,
        phone: editHostPhone,
        verifiedTitle: 'CUSTODIA RESPONSABLE • SELLO COSTA LUCERO',
        isHostModified: true
      } : {
        name: adminUser?.name || 'Lucía COSTA LUCERO',
        yearsPreserving: '1 Año Preservando',
        philosophy: 'Aprender a habitar el territorio con la sutileza de un susurro.',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
        phone: '',
        verifiedTitle: 'CUSTODIA RESPONSABLE • SELLO COSTA LUCERO',
        isHostModified: false
      }
    } as Experience;

    onAddExperience?.(newFicha);
    triggerNotification('Nueva ficha descriptiva creada');
    setIsCreating(false);
    setSelectedExpId(newFicha.id);
    setShowCreateFichaModal(false);
  };

  const handleUpdateFicha = () => {
    if (!editTitle || !editPrice) { triggerNotification('Complete todos los campos'); return; }
    const parsedBodyNarrative = editBodyNarrativeText.split('\n').map(s => s.trim()).filter(Boolean);
    onUpdateExperience?.(selectedExpId, {
      title: editTitle,
      subtitle: editSubtitle,
      bookingPrice: editPrice,
      location: editHasMapLocation ? editLocation : 'Costa Lucero',
      lat: editHasMapLocation ? editLat : 0,
      lng: editHasMapLocation ? editLng : 0,
      imageUrls: editImageUrls,
      videoUrl: editVideoUrl,
      paraGancho: editGancho,
      genre: editGenre,
      stats: editStats,
      highlights: editHighlights,
      bodyNarrative: parsedBodyNarrative.length > 0 ? parsedBodyNarrative : undefined,
      amenities: editGenre === 'hospedaje' ? editAmenities : [],
      menu: editGenre === 'restaurante' ? editMenu : undefined,
      atractivoDetails: (editGenre === 'atractivo' && editHasMapLocation) ? editAtractivoDetails : undefined,
      localProducts: editGenre === 'producto' ? editLocalProducts : undefined,
      destacados: editDestacados,
      hospedajeSpecs: editGenre === 'hospedaje' ? editHospedajeSpecsText.split('\n').map(s => s.trim()).filter(Boolean) : undefined,
      hospedajeRules: editGenre === 'hospedaje' ? editHospedajeRulesText.split('\n').map(s => s.trim()).filter(Boolean) : undefined,
      restauranteSpecs: editGenre === 'restaurante' ? editRestauranteSpecs : undefined,
      host: isHostModified ? {
        name: editHostName,
        yearsPreserving: editHostYears,
        philosophy: editHostPhilosophy,
        avatar: editHostAvatar,
        phone: editHostPhone,
        verifiedTitle: 'CUSTODIA RESPONSABLE • SELLO COSTA LUCERO',
        isHostModified: true
      } : {
        name: adminUser?.name || 'Lucía COSTA LUCERO',
        yearsPreserving: '1 Año Preservando',
        philosophy: 'Aprender a habitar el territorio con la sutileza de un susurro.',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
        phone: '',
        verifiedTitle: 'CUSTODIA RESPONSABLE • SELLO COSTA LUCERO',
        isHostModified: false
      }
    });
    triggerNotification('Templo actualizado');
    setShowCreateFichaModal(false);
  };

  const handleSaveVideo = () => {
    if (!editTitle || !editVideoUrl) { triggerNotification('Completa el título y el vídeo'); return; }
    if (editVideoUrl.startsWith('blob:')) {
      triggerNotification('El vídeo aún se está subiendo. Por favor, espera.');
      return;
    }
    
    const fichaVinculada = experiences.find(e => e.id === editSelectedFichaId);
    
    const parsedBodyNarrative = editBodyNarrativeText.split('\n').map(s => s.trim()).filter(Boolean);
    const videoExperience: Experience = {
      ...(fichaVinculada || DEFAULT_EXP_BASE),
      id: isCreating ? `vid-${Date.now()}` : selectedExpId,
      title: editTitle,
      subtitle: editSubtitle,
      bookingPrice: fichaVinculada ? (fichaVinculada.bookingPrice || '—') : '—',
      paraGancho: editGancho,
      videoUrl: editVideoUrl,
      imageUrls: editImageUrls,
      genre: fichaVinculada ? fichaVinculada.genre : 'general',
      location: fichaVinculada ? (fichaVinculada.location || 'Costa Lucero') : (editHasMapLocation ? editLocation : 'Costa Lucero'),
      lat: fichaVinculada ? (fichaVinculada.lat || 0) : (editHasMapLocation ? editLat : 0),
      lng: fichaVinculada ? (fichaVinculada.lng || 0) : (editHasMapLocation ? editLng : 0),
      stats: fichaVinculada ? fichaVinculada.stats : { capacity: '2 Huéspedes' },
      highlights: fichaVinculada ? fichaVinculada.highlights : [],
      bodyNarrative: parsedBodyNarrative.length > 0 ? parsedBodyNarrative : (fichaVinculada ? (fichaVinculada.bodyNarrative || DEFAULT_EXP_BASE.bodyNarrative) : DEFAULT_EXP_BASE.bodyNarrative),
      amenities: fichaVinculada ? (fichaVinculada.amenities || []) : (editGenre === 'hospedaje' ? editAmenities : []),
      menu: fichaVinculada ? fichaVinculada.menu : undefined,
      atractivoDetails: (fichaVinculada && editHasMapLocation) ? fichaVinculada.atractivoDetails : undefined,
      localProducts: fichaVinculada ? fichaVinculada.localProducts : undefined,
      destacados: fichaVinculada ? (fichaVinculada.destacados || editDestacados) : editDestacados,
      hospedajeSpecs: fichaVinculada ? (fichaVinculada.hospedajeSpecs || []) : (editGenre === 'hospedaje' ? editHospedajeSpecsText.split('\n').map(s => s.trim()).filter(Boolean) : undefined),
      hospedajeRules: fichaVinculada ? (fichaVinculada.hospedajeRules || []) : (editGenre === 'hospedaje' ? editHospedajeRulesText.split('\n').map(s => s.trim()).filter(Boolean) : undefined),
      restauranteSpecs: fichaVinculada ? (fichaVinculada.restauranteSpecs || editRestauranteSpecs) : (editGenre === 'restaurante' ? editRestauranteSpecs : undefined),
      duration: editSelectedFichaId || '',
      host: fichaVinculada ? (fichaVinculada.host || {
        name: adminUser?.name || 'Lucía COSTA LUCERO',
        yearsPreserving: '1 Año Preservando',
        philosophy: 'Aprender a habitar el territorio con la sutileza de un susurro.',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
        phone: '',
        verifiedTitle: 'CUSTODIA RESPONSABLE • SELLO COSTA LUCERO',
        isHostModified: false
      }) : (isHostModified ? {
        name: editHostName,
        yearsPreserving: editHostYears,
        philosophy: editHostPhilosophy,
        avatar: editHostAvatar,
        phone: editHostPhone,
        verifiedTitle: 'CUSTODIA RESPONSABLE • SELLO COSTA LUCERO',
        isHostModified: true
      } : {
        name: adminUser?.name || 'Lucía COSTA LUCERO',
        yearsPreserving: '1 Año Preservando',
        philosophy: 'Aprender a habitar el territorio con la sutileza de un susurro.',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
        phone: '',
        verifiedTitle: 'CUSTODIA RESPONSABLE • SELLO COSTA LUCERO',
        isHostModified: false
      })
    } as Experience;

    if (isCreating) {
      onAddExperience?.(videoExperience);
      triggerNotification('Vídeo añadido al feed');
      setIsCreating(false);
      setSelectedExpId(videoExperience.id);
      setShowCreateFichaModal(false);
    } else {
      onUpdateExperience?.(selectedExpId, videoExperience);
      triggerNotification('Vídeo del feed actualizado');
      setShowCreateFichaModal(false);
    }
  };

  const handleSaveGlobalHost = () => {
    const globalHostExp: Experience = {
      id: 'global-host',
      title: 'Anfitrión Único Global',
      subtitle: 'Configuración general',
      categoryBadge: 'Sistema',
      bookingPrice: '0',
      location: 'Costa Lucero',
      lat: 0,
      lng: 0,
      imageUrls: [],
      genre: 'general',
      stats: { capacity: '0' },
      paraGancho: 'Perfil de anfitrión del sistema',
      bodyNarrative: [],
      amenities: [],
      testimonials: [],
      ambientColor: 'rgba(0,0,0,0)',
      description: '',
      highlights: [],
      duration: '',
      capacity: '',
      host: {
        name: globalHostName,
        yearsPreserving: globalHostYears,
        philosophy: globalHostPhilosophy,
        avatar: globalHostAvatar,
        phone: globalHostPhone,
        verifiedTitle: 'CUSTODIA RESPONSABLE • SELLO COSTA LUCERO',
        isHostModified: true
      }
    };

    const exists = experiences.some(e => e.id === 'global-host');
    if (exists) {
      onUpdateExperience?.('global-host', globalHostExp);
    } else {
      onAddExperience?.(globalHostExp);
    }
    triggerNotification('Perfil de Anfitrión Global guardado');
  };

  // Chart state
  const [selectedHoveredDay, setSelectedHoveredDay] = useState<number | null>(null);

  // Reservas state
  const [reservaFilter, setReservaFilter] = useState<'todas' | 'pendiente' | 'confirmada' | 'cancelada' | 'completada'>('todas');
  const [reservaSearch, setReservaSearch] = useState('');

  // Notifications
  const [globalNotif, setGlobalNotif] = useState<string | null>(null);

  const activeExperienceSelected = experiences.find(e => e.id === selectedExpId) || experiences[0];

  const lastLoadedExpIdRef = React.useRef<string>('');

  useEffect(() => {
    if (activeExperienceSelected && !isCreating) {
      if (showCreateFichaModal && lastLoadedExpIdRef.current === activeExperienceSelected.id) {
        return;
      }

      setEditTitle(activeExperienceSelected.title || '');
      setEditPrice(activeExperienceSelected.bookingPrice || '');
      setEditGancho(activeExperienceSelected.paraGancho || '');
      setEditGenre(activeExperienceSelected.genre || 'hospedaje');
      setEditStats(activeExperienceSelected.stats || { capacity: '' });
      setEditHighlights(activeExperienceSelected.highlights || []);
      setEditMenu(activeExperienceSelected.menu || []);
      setEditAtractivoDetails(activeExperienceSelected.atractivoDetails || {
        queContiene: [],
        comoLlegarSteps: [],
        sitiosCercanos: []
      });
      setEditLocalProducts(activeExperienceSelected.localProducts || []);
      setEditAmenities(activeExperienceSelected.amenities || []);
      
      // Cargar especificaciones custom y destacados
      setEditDestacados(activeExperienceSelected.destacados || [
        { icon: 'Home', label: '', desc: '' },
        { icon: 'Bath', label: '', desc: '' },
        { icon: 'Camera', label: '', desc: '' }
      ]);
      setEditHospedajeSpecsText((activeExperienceSelected.hospedajeSpecs || []).join('\n'));
      setEditHospedajeRulesText((activeExperienceSelected.hospedajeRules || []).join('\n'));
      setEditRestauranteSpecs(activeExperienceSelected.restauranteSpecs || '');

      setEditHostName(activeExperienceSelected.host?.name || adminUser?.name || 'Lucía COSTA LUCERO');
      setEditHostYears(activeExperienceSelected.host?.yearsPreserving || '1 Año Preservando');
      setEditHostPhilosophy(activeExperienceSelected.host?.philosophy || 'Aprender a habitar el territorio con la sutileza de un susurro.');
      setEditHostAvatar(activeExperienceSelected.host?.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150');
      setEditHostPhone(activeExperienceSelected.host?.phone || '');
      setIsHostModified(!!activeExperienceSelected.host?.isHostModified);

      setEditSubtitle(activeExperienceSelected.subtitle || '');
      setEditLocation(activeExperienceSelected.location || '');
      setEditLat(activeExperienceSelected.lat || 0);
      setEditLng(activeExperienceSelected.lng || 0);
      setEditImageUrls(activeExperienceSelected.imageUrls || []);
      setEditVideoUrl(activeExperienceSelected.videoUrl || '');
      setEditBodyNarrativeText((activeExperienceSelected.bodyNarrative || []).join('\n\n'));
      
      // Sincronizar editSelectedFichaId
      if (activeExperienceSelected.id.startsWith('vid-')) {
        if (activeExperienceSelected.duration) {
          setEditSelectedFichaId(activeExperienceSelected.duration);
        } else {
          const matchingFicha = experiences.find(e => !e.id.startsWith('vid-') && e.genre !== 'general' && e.title.trim() === activeExperienceSelected.title.trim());
          setEditSelectedFichaId(matchingFicha ? matchingFicha.id : '');
        }
      } else {
        setEditSelectedFichaId('');
      }

      const hasMap = activeExperienceSelected.lat !== 0 || activeExperienceSelected.lng !== 0;
      setEditHasMapLocation(hasMap);
      
      setNewAmenityTitle('');
      setNewAmenityDesc('');
      setNewAmenityIcon('Wifi');
      
      setNewHighlight('');
      setNewQueContiene('');
      setNewComoLlegar('');
      setMapSearchQuery('');
      setMapSearchResults([]);
      setNewSitioCercano('');
      setNewImageUrl('');

      lastLoadedExpIdRef.current = activeExperienceSelected.id;
    }
  }, [selectedExpId, experiences, isCreating, showCreateFichaModal]);

  // Init Gantt
  useEffect(() => {
    const initialGrid: Record<string, GanttCellState> = {};
    experiences.forEach((exp) => {
      for (let day = 1; day <= 30; day++) {
        const key = `${exp.id}-${day}`;
        initialGrid[key] = { id: key, status: 'free' };
      }
    });
    
    // Populate Grid with real reservation records from Supabase
    reservas.forEach((res) => {
      const dayMatch = res.checkIn.match(/(\d+)/);
      if (dayMatch && res.experienceId) {
        const startDay = parseInt(dayMatch[1]);
        for (let i = 0; i < res.nights; i++) {
          const currentDay = startDay + i;
          if (currentDay >= 1 && currentDay <= 30) {
            const cellKey = `${res.experienceId}-${currentDay}`;
            initialGrid[cellKey] = {
              id: cellKey,
              status: res.status === 'cancelada' ? 'free' : (res.status === 'pendiente' ? 'blocked' : 'occupied'),
              guestName: res.guestName,
              nights: res.nights,
              totalPrice: res.total,
              origin: res.canal === 'iCal' ? 'iCal' : (res.canal === 'Directo' ? 'Directo' : 'Manual')
            };
          }
        }
      }
    });

    setGanttGrid(initialGrid);
  }, [experiences, reservas]);

  const triggerNotification = (msg: string) => {
    setGlobalNotif(msg);
    setTimeout(() => setGlobalNotif(null), 3000);
  };

  const handleCellClick = (expId: string, day: number) => {
    const key = `${expId}-${day}`;
    const cellState = ganttGrid[key];
    if (!cellState) return;
    if (cellState.status === 'free') {
      const clientName = window.prompt("Nombre del cliente para la cita de Costa Lucero:", "Cliente Nuevo");
      if (clientName === null) return; // cancel clicked
      const finalClientName = clientName.trim() || 'Cita de Asesoría';

      const exp = experiences.find(e => e.id === expId);
      const newRes: Reserva = {
        id: `res-${Date.now()}`,
        guestName: finalClientName,
        guestEmail: 'cliente@costalucero.com',
        guestOrigin: 'Costa Lucero',
        experience: exp ? exp.title : 'General',
        experienceId: expId,
        checkIn: `${day} Jun`,
        checkOut: `${day + 1} Jun`,
        nights: 1,
        total: 'Cita Agendada',
        canal: 'Directo',
        status: 'confirmada'
      };
      onAddReserva?.(newRes);
      triggerNotification('Cita programada con éxito');
    } else if (cellState.status === 'blocked' || cellState.status === 'occupied') {
      const targetRes = reservas.find(r => {
        const dayMatch = r.checkIn.match(/(\d+)/);
        if (dayMatch && r.experienceId === expId) {
          const startDay = parseInt(dayMatch[1]);
          return day >= startDay && day < startDay + r.nights;
        }
        return false;
      });
      if (targetRes) {
        if (window.confirm(`¿Deseas cancelar la cita de "${targetRes.guestName}"?`)) {
          onDeleteReserva?.(targetRes.id);
          triggerNotification('Cita Cancelada');
        }
      }
    } else {
      setSelectedCell(cellState);
    }
  };

  const getWaTemplate = (lead: Lead) =>
    `Hola ${lead.name},\n\nSoy Lucía de COSTA LUCERO Admin. He percibido tu sintonía con el santuario "${lead.targetExperience}". \n\nComprendiendo que te conectas desde ${lead.origin}, me encantaría coordinar un contacto directo para explicarte nuestros procesos biófilos y bloquear manualmente tu espacio. El Score de conexión de tu solicitud es del ${lead.valueScore * 10}%.\n\n¿Conversamos por esta vía?\nAbrazo abisal.`;

  const moveLeadProgress = (leadId: string, direction: 'forward' | 'backward') => {
    const stages: Array<Lead['stage']> = ['explorer', 'chat', 'process', 'confirmed'];
    const targetLead = leads.find(l => l.id === leadId);
    if (targetLead) {
      const idx = stages.indexOf(targetLead.stage);
      const next = direction === 'forward' ? Math.min(idx + 1, 3) : Math.max(idx - 1, 0);
      onUpdateLead?.(leadId, { stage: stages[next] });
      triggerNotification('Lead progresado');
    }
  };

  const removeLead = (leadId: string) => {
    onDeleteLead?.(leadId);
    triggerNotification('Lead archivado');
  };

  const handleAddLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName.trim()) {
      triggerNotification('El nombre es obligatorio');
      return;
    }
    const newLead: Lead = {
      id: `lead-${Date.now()}`,
      name: newLeadName,
      origin: newLeadOrigin || 'Patagonia, Chile',
      targetExperience: newLeadTargetExp || experiences[0]?.title || 'General',
      valueScore: newLeadScore,
      stage: 'explorer',
      notes: newLeadNotes || 'Sin notas adicionales.'
    };
    onAddLead?.(newLead);
    setShowAddLeadModal(false);
    setNewLeadName('');
    setNewLeadOrigin('');
    setNewLeadTargetExp(experiences[0]?.title || '');
    setNewLeadScore(8.5);
    setNewLeadNotes('');
    triggerNotification('Cliente agregado al embudo');
  };

  // Reservas are now managed globally through props

  const parseReservaTotal = (totalStr: string): number => {
    const cleaned = totalStr.replace(/[$,\s]|USD/gi, '');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  };

  const directBookingsVolume = reservas
    .filter(r => r.status !== 'cancelada')
    .reduce((sum, r) => sum + parseReservaTotal(r.total), 0);

  const otaComissionRate = 0.15;
  const commissionSavings = directBookingsVolume * otaComissionRate;

  const totalViews = experiences.reduce((sum, exp) => {
    return sum + getVideoKpiData(exp.id, exp.title, leads, reservas).views;
  }, 0);

  const funnelChartData = Array.from({ length: 15 }).map((_, idx) => {
    const day = idx + 1;
    const dayViews = 0;
    const dayImps = 0;
    const dayDwell = 0;
    return {
      day,
      videoPlaybacks: dayViews,
      impressions: dayImps,
      dwellTime: dayDwell
    };
  });

  const totalImps = 0;
  const avgDwellTimeStr = "0.0 min med.";
  const totalMapClicks = 0;
  const totalWaClicks = 0;
  const totalFavs = 0;
  const clicksToLeadPct = 0;
  const confirmedReservasCount = reservas.filter(r => r.status === 'confirmada').length;



  // Sidebar navigation config
  const tabs: { id: TabId; label: string; shortLabel: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'funnel', label: 'Embudo KPIs', shortLabel: 'KPIs', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'calendar', label: 'Calendario de Citas', shortLabel: 'Citas', icon: <Calendar className="w-4 h-4" /> },
    { id: 'crm', label: 'CRM Kanban', shortLabel: 'CRM', icon: <Users className="w-4 h-4" />, badge: String(leads.length) },
    { id: 'analytics', label: 'Analytics', shortLabel: 'Stats', icon: <BarChart2 className="w-4 h-4" /> },
    { id: 'config', label: 'Configurador', shortLabel: 'Config', icon: <Settings className="w-4 h-4" /> },
    { id: 'anfitrion', label: 'Anfitrión Global', shortLabel: 'Anfitrión', icon: <User className="w-4 h-4" /> },
  ];

  // ============================================================
  // FUNNEL SVG CHART RENDER
  // ============================================================
  const renderFunnelChart = () => {
    const width = 600; const height = 180;
    const padding = { top: 20, right: 30, bottom: 25, left: 40 };
    const maxVal = (Math.max(...funnelChartData.map(d => d.videoPlaybacks)) || 100) * 1.1;
    const xScale = (d: number) => padding.left + ((d - 1) / 14) * (width - padding.left - padding.right);
    const yScale = (v: number) => height - padding.bottom - (v / maxVal) * (height - padding.top - padding.bottom);
    const pointsStr = funnelChartData.map(d => `${xScale(d.day)},${yScale(d.videoPlaybacks)}`).join(' ');
    const areaStr = `${xScale(1)},${height - padding.bottom} ` + funnelChartData.map(d => `${xScale(d.day)},${yScale(d.videoPlaybacks)}`).join(' ') + ` ${xScale(15)},${height - padding.bottom}`;

    return (
      <div className="relative bg-[#020F1A] border border-emerald-950/40 rounded-2xl p-4 overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full filter blur-2xl pointer-events-none" />
        <div className="flex justify-between items-center mb-3">
          <div>
            <span className="font-mono text-[8px] tracking-[0.25em] text-emerald-400 font-bold block uppercase">Reproducciones de Video Inmersivo</span>
            <span className="font-serif text-xl font-medium text-white">
              {selectedHoveredDay !== null ? `${funnelChartData[selectedHoveredDay].videoPlaybacks} vistas` : `${funnelChartData[2].videoPlaybacks} vistas`}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-emerald-400 inline-block rounded" />
            <span className="font-mono text-[8.5px] text-stone-400">Atención activa</span>
          </div>
        </div>
        <div className="w-full overflow-hidden">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
            {[0, 0.25, 0.5, 0.75, 1].map((r, i) => (
              <line key={i} x1={padding.left} y1={padding.top + r * (height - padding.top - padding.bottom)} x2={width - padding.right} y2={padding.top + r * (height - padding.top - padding.bottom)} stroke="rgba(16,185,129,0.05)" strokeWidth="1" strokeDasharray="2 3" />
            ))}
            <line x1={xScale(3)} y1={padding.top} x2={xScale(3)} y2={height - padding.bottom} stroke="rgba(210,164,84,0.4)" strokeWidth="1.5" strokeDasharray="3 3" />
            <text x={xScale(3)} y={padding.top - 5} textAnchor="middle" className="fill-[#D2A454] font-mono text-[7px] tracking-widest font-bold">HOY</text>
            <defs>
              <linearGradient id="area-gradient-adm" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points={areaStr} fill="url(#area-gradient-adm)" />
            <polyline fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={pointsStr} className="drop-shadow-[0_2px_8px_rgba(16,185,129,0.3)]" />
            {funnelChartData.filter(d => d.day % 2 !== 0).map(d => (
              <text key={d.day} x={xScale(d.day)} y={height - 6} textAnchor="middle" className="fill-stone-500 font-mono text-[7px]">Jun {d.day}</text>
            ))}
            {funnelChartData.map((d, idx) => {
              const isHoy = d.day === 3; const isHov = selectedHoveredDay === idx;
              return (
                <g key={d.day} onMouseEnter={() => setSelectedHoveredDay(idx)} onMouseLeave={() => setSelectedHoveredDay(null)} className="cursor-pointer">
                  <circle cx={xScale(d.day)} cy={yScale(d.videoPlaybacks)} r="12" fill="transparent" />
                  <circle cx={xScale(d.day)} cy={yScale(d.videoPlaybacks)} r={isHov ? 5.5 : isHoy ? 4.5 : 3.5} fill={isHoy ? '#D2A454' : '#10b981'} stroke="#020F1A" strokeWidth="1.5" className="transition-all duration-200" />
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  };

  // ============================================================
  // ANALYTICS: WEEKLY REVENUE SVG CHART
  // ============================================================
  const weeklyRevData = [
    { week: 'Sem 1', hospedaje: 0, restaurante: 0, atractivo: 0, producto: 0 },
    { week: 'Sem 2', hospedaje: 0, restaurante: 0, atractivo: 0, producto: 0 },
    { week: 'Sem 3', hospedaje: 0, restaurante: 0, atractivo: 0, producto: 0 },
    { week: 'Sem 4', hospedaje: 0, restaurante: 0, atractivo: 0, producto: 0 },
  ];

  reservas.forEach(r => {
    if (r.status === 'cancelada') return;
    const dayMatch = r.checkIn.match(/(\d+)/);
    const day = dayMatch ? parseInt(dayMatch[1]) : 1;
    let weekIdx = 0;
    if (day > 21) weekIdx = 3;
    else if (day > 14) weekIdx = 2;
    else if (day > 7) weekIdx = 1;

    const exp = experiences.find(e => e.id === r.experienceId);
    const genre = exp?.genre || 'hospedaje';
    const totalVal = parseReservaTotal(r.total);

    if (genre === 'hospedaje') weeklyRevData[weekIdx].hospedaje += totalVal;
    else if (genre === 'restaurante') weeklyRevData[weekIdx].restaurante += totalVal;
    else if (genre === 'atractivo') weeklyRevData[weekIdx].atractivo += totalVal;
    else if (genre === 'producto') weeklyRevData[weekIdx].producto += totalVal;
  });

  const renderWeeklyChart = () => {
    const W = 560; const H = 160;
    const pad = { top: 20, right: 20, bottom: 25, left: 50 };
    
    const allVals = weeklyRevData.flatMap(d => [d.hospedaje, d.restaurante, d.atractivo, d.producto]);
    const maxRevenue = Math.max(...allVals);
    const maxV = maxRevenue > 0 ? maxRevenue * 1.15 : 7000;

    const xSc = (i: number) => pad.left + (i / 3) * (W - pad.left - pad.right);
    const ySc = (v: number) => H - pad.bottom - (v / maxV) * (H - pad.top - pad.bottom);
    const colors = { hospedaje: '#D2A454', restaurante: '#10b981', atractivo: '#60a5fa', producto: '#a78bfa' };
    const lines = Object.entries(colors).map(([key, color]) => ({
      key, color,
      points: weeklyRevData.map((d, i) => `${xSc(i)},${ySc((d as any)[key])}`).join(' ')
    }));

    return (
      <div className="bg-[#020F1A] border border-[#D2A454]/10 rounded-2xl p-4">
        <div className="flex flex-wrap gap-4 mb-3 items-center justify-between">
          <span className="font-mono text-[8px] tracking-[0.2em] text-[#D2A454] uppercase font-bold">Ingresos Semanales por Categoría (USD)</span>
          <div className="flex flex-wrap gap-3">
            {Object.entries(colors).map(([k, c]) => (
              <div key={k} className="flex items-center gap-1">
                <span className="w-2.5 h-0.5 inline-block rounded" style={{ backgroundColor: c }} />
                <span className="font-mono text-[7.5px] text-stone-400 capitalize">{k}</span>
              </div>
            ))}
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
          {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
            const yv = pad.top + r * (H - pad.top - pad.bottom);
            return <line key={i} x1={pad.left} y1={yv} x2={W - pad.right} y2={yv} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />;
          })}
          {weeklyRevData.map((d, i) => (
            <text key={i} x={xSc(i)} y={H - 6} textAnchor="middle" className="fill-stone-500 font-mono text-[7px]">{d.week}</text>
          ))}
          {[0, Math.round(maxV * 0.33), Math.round(maxV * 0.66), Math.round(maxV)].map((v) => (
            <text key={v} x={pad.left - 5} y={ySc(v) + 3} textAnchor="end" className="fill-stone-600 font-mono text-[7px]">${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}</text>
          ))}
          <defs>
            {lines.map(l => (
              <linearGradient key={l.key} id={`wgrad-${l.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={l.color} stopOpacity="0.18" />
                <stop offset="100%" stopColor={l.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>
          {lines.map(l => (
            <polyline key={l.key} fill="none" stroke={l.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={l.points} />
          ))}
          {lines.map(l =>
            weeklyRevData.map((d, i) => (
              <circle key={`${l.key}-${i}`} cx={xSc(i)} cy={ySc((d as any)[l.key])} r="3" fill={l.color} stroke="#020F1A" strokeWidth="1.5" />
            ))
          )}
        </svg>
      </div>
    );
  };

  const getGeoCategory = (origin: string): string => {
    const o = (origin || '').toLowerCase();
    if (o.includes('alemania') || o.includes('francia') || o.includes('polonia') || o.includes('uk') || o.includes('londres') || o.includes('italia') || o.includes('españa') || o.includes('madrid') || o.includes('parís') || o.includes('europa') || o.includes('munich') || o.includes('múnich') || o.includes('varsovia') || o.includes('roma') || o.includes('lyon')) {
      return 'Europa';
    }
    if (o.includes('chile') || o.includes('colombia') || o.includes('perú') || o.includes('méxico') || o.includes('argentina') || o.includes('latam') || o.includes('santiago') || o.includes('medellín') || o.includes('oaxaca')) {
      return 'LATAM';
    }
    if (o.includes('usa') || o.includes('eeuu') || o.includes('estados unidos') || o.includes('canadá') || o.includes('boston') || o.includes('san francisco')) {
      return 'USA/Canadá';
    }
    return 'Asia-Pacífico';
  };

  const geoCounts = { Europa: 0, LATAM: 0, 'USA/Canadá': 0, 'Asia-Pacífico': 0 };
  const activeReservasForGeo = reservas.filter(r => r.status !== 'cancelada');

  if (activeReservasForGeo.length > 0) {
    activeReservasForGeo.forEach(r => {
      const cat = getGeoCategory(r.guestOrigin);
      geoCounts[cat as keyof typeof geoCounts]++;
    });
  } else {
    leads.forEach(l => {
      const cat = getGeoCategory(l.origin);
      geoCounts[cat as keyof typeof geoCounts]++;
    });
  }

  const totalGeo = Object.values(geoCounts).reduce((a, b) => a + b, 0);

  const geoData = [
    { label: 'Europa', pct: totalGeo > 0 ? Math.round((geoCounts.Europa / totalGeo) * 100) : 0, color: '#D2A454' },
    { label: 'LATAM', pct: totalGeo > 0 ? Math.round((geoCounts.LATAM / totalGeo) * 100) : 0, color: '#10b981' },
    { label: 'USA/Canadá', pct: totalGeo > 0 ? Math.round((geoCounts['USA/Canadá'] / totalGeo) * 100) : 0, color: '#60a5fa' },
    { label: 'Asia-Pacífico', pct: totalGeo > 0 ? Math.round((geoCounts['Asia-Pacífico'] / totalGeo) * 100) : 0, color: '#a78bfa' },
  ];


  const renderDonut = () => {
    const cx = 80; const cy = 80; const R = 55; const r = 35;
    let cumulative = 0;
    const slices = geoData.map(d => {
      const startAngle = (cumulative / 100) * 2 * Math.PI - Math.PI / 2;
      cumulative += d.pct;
      const endAngle = (cumulative / 100) * 2 * Math.PI - Math.PI / 2;
      const x1 = cx + R * Math.cos(startAngle); const y1 = cy + R * Math.sin(startAngle);
      const x2 = cx + R * Math.cos(endAngle); const y2 = cy + R * Math.sin(endAngle);
      const ix1 = cx + r * Math.cos(startAngle); const iy1 = cy + r * Math.sin(startAngle);
      const ix2 = cx + r * Math.cos(endAngle); const iy2 = cy + r * Math.sin(endAngle);
      const large = d.pct > 50 ? 1 : 0;
      const path = `M ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2} L ${ix2} ${iy2} A ${r} ${r} 0 ${large} 0 ${ix1} ${iy1} Z`;
      return { ...d, path };
    });

    return (
      <div className="bg-[#020F1A] border border-white/5 rounded-2xl p-4">
        <span className="font-mono text-[8px] tracking-[0.2em] text-[#D2A454] uppercase font-bold block mb-3">Procedencia Geográfica</span>
        <div className="flex items-center gap-6">
          <svg viewBox="0 0 160 160" className="w-32 h-32 shrink-0">
            {slices.map((s, i) => <path key={i} d={s.path} fill={s.color} className="opacity-90 hover:opacity-100 transition-opacity cursor-pointer" />)}
            <circle cx={cx} cy={cy} r={r - 2} fill="#020F1A" />
            <text x={cx} y={cy - 4} textAnchor="middle" className="fill-white font-serif text-[11px] font-bold">100%</text>
            <text x={cx} y={cy + 10} textAnchor="middle" className="fill-stone-500 font-mono text-[7px]">Huéspedes</text>
          </svg>
          <div className="space-y-2 flex-1">
            {geoData.map((d) => (
              <div key={d.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="font-sans text-[10px] text-stone-300">{d.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1 bg-black/40 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${d.pct}%`, backgroundColor: d.color }} />
                  </div>
                  <span className="font-mono text-[9px] font-bold" style={{ color: d.color }}>{d.pct}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // ============================================================
  // RESERVAS: STATUS BADGE
  // ============================================================
  const statusConfig: Record<Reserva['status'], { label: string; bg: string; text: string; dot: string }> = {
    pendiente: { label: 'Pendiente', bg: 'bg-amber-950/40 border border-amber-700/30', text: 'text-amber-400', dot: 'bg-amber-400' },
    confirmada: { label: 'Confirmada', bg: 'bg-emerald-950/40 border border-emerald-700/30', text: 'text-emerald-400', dot: 'bg-emerald-400' },
    'checkin-hoy': { label: 'Check-in Hoy', bg: 'bg-[#D2A454]/10 border border-[#D2A454]/30', text: 'text-[#D2A454]', dot: 'bg-[#D2A454] animate-pulse' },
    'checkout-hoy': { label: 'Check-out Hoy', bg: 'bg-blue-950/40 border border-blue-700/30', text: 'text-blue-400', dot: 'bg-blue-400' },
    cancelada: { label: 'Cancelada', bg: 'bg-red-950/30 border border-red-900/30', text: 'text-red-400', dot: 'bg-red-500' },
    completada: { label: 'Completada', bg: 'bg-stone-900/60 border border-stone-700/20', text: 'text-stone-500', dot: 'bg-stone-600' },
  };

  const canalConfig: Record<Reserva['canal'], string> = {
    Directo: 'text-emerald-400',
    iCal: 'text-amber-400',
    WhatsApp: 'text-green-400',
    Referido: 'text-purple-400',
  };

  const filteredReservas = reservas
    .filter(r => reservaFilter === 'todas' || r.status === reservaFilter)
    .filter(r => reservaSearch === '' || r.guestName.toLowerCase().includes(reservaSearch.toLowerCase()) || r.experience.toLowerCase().includes(reservaSearch.toLowerCase()));

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div id="executive-admin-portal" className="absolute inset-0 bg-[#081624] text-[#F0F4F2] font-sans overflow-hidden z-50 flex flex-col">

      {/* ── TOP BAR ── */}
      <div className="h-14 shrink-0 border-b border-[#D2A454]/10 bg-[#0a1e30] px-4 flex items-center justify-between shadow-md gap-3">
        {/* Left: Logo + collapse toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarCollapsed(c => !c)}
            className="hidden md:flex w-8 h-8 rounded-lg items-center justify-center border border-white/10 hover:border-[#D2A454]/40 text-stone-400 hover:text-[#D2A454] transition-all cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#D2A454]" />
            <span className="font-serif text-sm tracking-[0.2em] text-white">COSTA LUCERO</span>
            <span className="hidden sm:inline font-mono text-[8px] tracking-widest text-[#D2A454]/60 uppercase border border-[#D2A454]/20 px-2 py-0.5 rounded-md">Admin</span>
          </div>
        </div>

        {/* Center: Live indicator */}
        <div className="hidden md:flex items-center gap-2 text-[8px] font-mono text-stone-500">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Sistema activo • {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        </div>

        {/* Right: User + exit */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:block text-right mr-1">
            <span className="font-mono text-[8px] text-stone-500 block">Administrador</span>
            <span className="font-sans text-[10px] font-bold text-stone-200">{adminUser?.name || 'Lucía COSTA LUCERO'}</span>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-[#D2A454]/10 border border-[#D2A454]/30 rounded-lg font-mono text-[8px] tracking-widest text-[#D2A454] hover:bg-[#D2A454] hover:text-[#081624] transition-all cursor-pointer uppercase font-bold"
          >
            Vista Huésped ➔
          </button>
        </div>
      </div>

      {/* ── BODY: SIDEBAR + CONTENT ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── SIDEBAR DESKTOP ── */}
        <aside className={`hidden md:flex flex-col border-r border-white/5 bg-[#060f18] transition-all duration-300 shrink-0 ${sidebarCollapsed ? 'w-16' : 'w-52'}`}>

          {/* Admin avatar section */}
          {!sidebarCollapsed && (
            <div className="p-4 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#1C4163] border border-[#D2A454]/40 flex items-center justify-center shrink-0">
                  <span className="font-serif text-sm font-bold text-[#D2A454]">{(adminUser?.name || 'L')[0]}</span>
                </div>
                <div className="min-w-0">
                  <div className="font-sans text-[10px] font-bold text-white truncate">{adminUser?.name || 'Lucía C.L.'}</div>
                  <div className="font-mono text-[7px] text-emerald-400 uppercase tracking-wider">Administrador Único</div>
                </div>
              </div>
            </div>
          )}
          {sidebarCollapsed && (
            <div className="flex justify-center py-3 border-b border-white/5">
              <div className="w-8 h-8 rounded-full bg-[#1C4163] border border-[#D2A454]/40 flex items-center justify-center">
                <span className="font-serif text-xs font-bold text-[#D2A454]">{(adminUser?.name || 'L')[0]}</span>
              </div>
            </div>
          )}

          {/* Nav items */}
          <nav className="flex-1 py-3 space-y-0.5 px-2">
            {tabs.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  title={sidebarCollapsed ? tab.label : undefined}
                  className={`w-full flex items-center gap-3 px-2 py-2.5 rounded-xl text-left transition-all cursor-pointer group relative ${isActive
                    ? 'bg-[#D2A454]/10 border border-[#D2A454]/25 text-[#D2A454]'
                    : 'text-stone-400 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                >
                  {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-[#D2A454] rounded-r" />}
                  <span className={`shrink-0 ${isActive ? 'text-[#D2A454]' : 'text-stone-500 group-hover:text-white'}`}>
                    {tab.icon}
                  </span>
                  {!sidebarCollapsed && (
                    <>
                      <span className="font-mono text-[9px] tracking-wider uppercase flex-1 truncate">{tab.label}</span>
                      {tab.badge && (
                        <span className={`font-mono text-[7px] px-1.5 py-0.5 rounded-md ${isActive ? 'bg-[#D2A454] text-[#081624]' : 'bg-white/10 text-stone-400'}`}>
                          {tab.badge}
                        </span>
                      )}
                    </>
                  )}
                  {sidebarCollapsed && tab.badge && (
                    <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-[#D2A454] text-[#081624] rounded-full font-mono text-[6px] flex items-center justify-center font-bold">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom logout */}
          <div className="p-2 border-t border-white/5">
            <button
              onClick={onLogout}
              className={`w-full flex items-center gap-3 px-2 py-2.5 rounded-xl text-stone-500 hover:text-red-400 hover:bg-red-950/20 border border-transparent transition-all cursor-pointer group`}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span className="font-mono text-[9px] tracking-wider uppercase">Cerrar Sesión</span>}
            </button>
          </div>
        </aside>

        {/* ── MOBILE TABS BAR ── */}
        <div className="md:hidden absolute bottom-0 left-0 right-0 z-30 flex h-12 border-t border-white/5 bg-[#0a1e30] justify-around items-center shrink-0">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 relative transition-colors cursor-pointer ${activeTab === tab.id ? 'text-[#D2A454]' : 'text-stone-500'}`}
            >
              {tab.icon}
              <span className="font-mono text-[6px] uppercase tracking-tight">{tab.shortLabel}</span>
              {activeTab === tab.id && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-[#D2A454] rounded-b" />}
              {tab.badge && activeTab !== tab.id && (
                <span className="absolute top-0.5 right-1 w-3 h-3 bg-[#D2A454] text-[#081624] rounded-full font-mono text-[6px] flex items-center justify-center font-bold">{tab.badge}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── MAIN CONTENT ── */}
        <main className="flex-1 overflow-y-auto pb-14 md:pb-0">

          {/* Global notification */}
          <AnimatePresence>
            {globalNotif && (
              <motion.div
                className="fixed top-16 right-5 bg-[#D2A454] text-[#081624] px-4 py-2.5 rounded-xl text-xs font-sans font-semibold flex items-center gap-2 shadow-[0_10px_30px_rgba(0,0,0,0.5)] z-[1001]"
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ type: 'spring', damping: 15 }}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{globalNotif}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="p-4 md:p-6 space-y-6">

            {activeTab === 'funnel' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-black/25 p-4 rounded-2xl border border-white/5">
                    <div>
                      <h2 className="font-serif text-lg font-light text-stone-200">Desintermediación Inteligente y Salud del Embudo</h2>
                      <p className="font-sans text-xs text-stone-400 mt-1 max-w-2xl leading-relaxed">
                        Supervisa la conversión directa en tu canalización de reserva desintermediada. Evita el cargo del 12–18% de las OTAs.
                      </p>
                    </div>
                    <div className="bg-emerald-950/40 border border-emerald-500/25 p-3 rounded-2xl text-center shrink-0">
                      <span className="font-mono text-[7px] text-emerald-400 tracking-widest block uppercase">Costo Operación P2P</span>
                      <span className="font-serif text-base font-bold text-emerald-300">0% Comisiones</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {/* Tier 1 */}
                    <div className="bg-[#13304A]/40 border border-emerald-950/30 rounded-2xl p-5 flex flex-col relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 bg-emerald-500 h-full" />
                      <span className="font-mono text-[7px] tracking-[0.25em] text-emerald-400 font-extrabold uppercase bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded-md">Capa 1: Atención & Enganche</span>
                      <h3 className="font-serif text-base text-white font-normal mt-3 mb-3">Sintonía del Feed</h3>
                      <div className="space-y-3 flex-1">
                        {[
                          ['Video Playbacks', `${totalViews.toLocaleString()} vistas`, Eye],
                          ['Impresiones', `${totalImps.toLocaleString()} veces`, TrendingUp],
                          ['Permanencia', avgDwellTimeStr, RefreshCw]
                        ].map(([label, val, Icon]: any) => (
                          <div key={label} className="flex justify-between items-center pb-2 border-b border-white/5 last:border-0">
                            <span className="text-[11px] text-stone-300 flex items-center gap-1.5"><Icon className="w-3.5 h-3.5 text-emerald-400" />{label}</span>
                            <span className="font-mono text-xs font-bold text-white">{val}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 text-[10px] bg-[#10b981]/15 text-[#10b981] px-2.5 py-1 rounded-lg font-mono text-center font-bold">
                        {totalViews > 0 ? '+14.2% Interés Estacional' : 'Sin actividad registrada'}
                      </div>
                    </div>

                    {/* Tier 2 */}
                    <div className="bg-[#13304A]/40 border border-emerald-950/30 rounded-2xl p-5 flex flex-col relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 bg-amber-500 h-full" />
                      <span className="font-mono text-[7px] tracking-[0.25em] text-amber-400 font-extrabold uppercase bg-amber-950/60 border border-amber-800/40 px-2 py-0.5 rounded-md">Capa 2: Intención (Interés Real)</span>
                      <h3 className="font-serif text-base text-white font-normal mt-3 mb-3">Interacciones PostGIS</h3>
                      <div className="space-y-3 flex-1">
                        {[
                          ['Clicks en Mapa', `${totalMapClicks.toLocaleString()} clicks`, totalViews > 0 ? 85 : 0, MapPin],
                          ['Toques WhatsApp', `${totalWaClicks.toLocaleString()} toques`, totalViews > 0 ? 65 : 0, MessageSquare],
                          ['Favorites', `${totalFavs.toLocaleString()} usuarios`, totalViews > 0 ? 48 : 0, Heart]
                        ].map(([label, val, pct, Icon]: any) => (
                          <div key={label}>
                            <div className="flex justify-between items-center text-[11px] mb-1">
                              <span className="text-stone-300 flex items-center gap-1.5"><Icon className="w-3.5 h-3.5 text-amber-500" />{label}</span>
                              <span className="font-mono text-xs font-bold text-stone-200">{val}</span>
                            </div>
                            <div className="w-full bg-black/35 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-amber-500 h-full rounded-full animate-pulse-slow" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 text-[10px] bg-amber-500/15 text-amber-400 px-2.5 py-1 rounded-lg font-mono text-center font-bold">
                        Conversión Clic→Lead: {clicksToLeadPct}%
                      </div>
                    </div>

                    {/* Tier 3 */}
                    <div className="bg-[#1C180E] border border-[#D2A454]/20 rounded-2xl p-5 flex flex-col relative overflow-hidden shadow-[0_10px_35px_rgba(207,163,96,0.06)]">
                      <div className="absolute top-0 left-0 w-1 bg-[#D2A454] h-full" />
                      <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-[#D2A454]/5 rounded-full filter blur-xl pointer-events-none" />
                      <span className="font-mono text-[7px] tracking-[0.25em] text-[#D2A454] font-extrabold uppercase bg-[#D2A454]/10 border border-[#D2A454]/30 px-2 py-0.5 rounded-md">Capa 3: Conversión — Sello Oro</span>
                      <h3 className="font-serif text-base text-stone-200 font-normal mt-3 mb-3">Resultados del Negocio</h3>
                      <div className="space-y-3 flex-1">
                        <div className="bg-black/30 p-3 rounded-xl border border-[#D2A454]/10">
                          <span className="font-sans text-[8.5px] text-stone-400 uppercase tracking-wider block">Ingresos Directos</span>
                          <span className="font-serif text-2xl font-bold text-[#E5D5C0] tracking-wide">${directBookingsVolume.toLocaleString()} USD</span>
                        </div>
                        <div className="bg-[#1C180E] p-3 rounded-xl border-2 border-dashed border-[#D2A454]/30">
                          <span className="font-mono text-[7px] text-[#D2A454] tracking-widest uppercase font-bold block">Ahorro Neto vs OTAs (15%)</span>
                          <span className="font-serif text-2xl font-bold text-[#D2A454]">${commissionSavings.toLocaleString()} USD</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-white/5 text-[10px]">
                        <span className="font-mono text-stone-400 uppercase">Reservas</span>
                        <span className="font-serif text-stone-100 font-bold">{confirmedReservasCount} Confirmada{confirmedReservasCount !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-8">{renderFunnelChart()}</div>
                  <div className="lg:col-span-4 bg-[#13304A]/40 border border-white/15 p-5 rounded-2xl flex flex-col text-left space-y-4">
                    <div>
                      <h3 className="font-serif text-sm font-medium text-white mb-2">Análisis de Coexistencia Directa</h3>
                      <p className="font-sans text-[11px] text-stone-400 leading-relaxed">Visitantes dedican ~4.8 min contemplando videos antes de activar el mapa o consultar con Lucía IA.</p>
                    </div>
                    <div className="space-y-3">
                      {[['Conversión a WhatsApp', '6.24%', 'emerald-400', 64], ['Rebote de Contenido', '12.8%', '[#D2A454]', 13]].map(([label, val, c, pct]: any) => (
                        <div key={label}>
                          <div className="flex justify-between text-[10px] text-stone-400 mb-1">
                            <span className="font-mono uppercase">{label}</span>
                            <span className={`font-mono font-bold text-${c}`}>{val}</span>
                          </div>
                          <div className="w-full bg-black/40 h-1 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full bg-${c}`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="bg-black/30 p-3 rounded-xl border border-white/5 flex gap-3 items-center">
                      <Sparkles className="w-4 h-4 text-[#D2A454] shrink-0" />
                      <p className="font-sans text-[9px] text-stone-300 leading-normal">Tip IA: Redacta respuestas según procedencia vegetal para +18% conversión.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ════════════════════════════════════════ TAB 2: MASTER GANTT */}
            {activeTab === 'calendar' && (() => {
              const year = viewCalendarDate.getFullYear();
              const month = viewCalendarDate.getMonth();

              const firstDayIndex = new Date(year, month, 1).getDay();
              const totalDays = new Date(year, month + 1, 0).getDate();
              const prevMonthTotalDays = new Date(year, month, 0).getDate();

              const dayCells = [];
              for (let i = firstDayIndex - 1; i >= 0; i--) {
                const dayNum = prevMonthTotalDays - i;
                dayCells.push({
                  day: dayNum,
                  isCurrentMonth: false,
                  date: new Date(year, month - 1, dayNum)
                });
              }
              for (let i = 1; i <= totalDays; i++) {
                dayCells.push({
                  day: i,
                  isCurrentMonth: true,
                  date: new Date(year, month, i)
                });
              }
              const remainingCells = 42 - dayCells.length;
              for (let i = 1; i <= remainingCells; i++) {
                dayCells.push({
                  day: i,
                  isCurrentMonth: false,
                  date: new Date(year, month + 1, i)
                });
              }

              const formatDateKey = (date: Date) => {
                const y = date.getFullYear();
                const m = String(date.getMonth() + 1).padStart(2, '0');
                const d = String(date.getDate()).padStart(2, '0');
                return `${y}-${m}-${d}`;
              };

              const selectedDateKey = formatDateKey(selectedCalendarDate);
              const selectedDateAppointments = appointments[selectedDateKey] || [];

              const handlePrevMonth = () => {
                setViewCalendarDate(new Date(year, month - 1, 1));
              };

              const handleNextMonth = () => {
                setViewCalendarDate(new Date(year, month + 1, 1));
              };

              const handleDaySelect = (date: Date) => {
                setSelectedCalendarDate(date);
                setIsAddingAppt(false);
              };

              const handleAddAppointmentSubmit = (e: React.FormEvent) => {
                e.preventDefault();
                if (!apptFormData.clientName.trim() || !apptFormData.subject.trim()) return;

                const newAppt: Appointment = {
                  id: 'appt-' + Date.now(),
                  clientName: apptFormData.clientName.trim(),
                  subject: apptFormData.subject.trim(),
                  time: apptFormData.time,
                  email: apptFormData.email.trim(),
                  phone: apptFormData.phone.trim(),
                  notes: apptFormData.notes.trim()
                };

                setAppointments(prev => {
                  const dayList = prev[selectedDateKey] || [];
                  const updatedList = [...dayList, newAppt].sort((a, b) => a.time.localeCompare(b.time));
                  return { ...prev, [selectedDateKey]: updatedList };
                });

                setApptFormData({
                  clientName: '',
                  subject: '',
                  time: '10:00',
                  email: '',
                  phone: '',
                  notes: ''
                });

                setIsAddingAppt(false);
                setApptSuccessMsg(true);
                setTimeout(() => setApptSuccessMsg(false), 2500);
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
                return date.getDate() === selectedCalendarDate.getDate() &&
                  date.getMonth() === selectedCalendarDate.getMonth() &&
                  date.getFullYear() === selectedCalendarDate.getFullYear();
              };

              const hasAppointments = (date: Date) => {
                const key = formatDateKey(date);
                return appointments[key] && appointments[key].length > 0;
              };

              const MONTH_NAMES = [
                'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
              ];
              const WEEK_DAYS = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];

              return (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 text-left">
                  {apptSuccessMsg && (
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

                  {!isAddingAppt ? (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                      {/* CALENDARIO */}
                      <div className="md:col-span-7 space-y-4">
                        <div className="flex items-center justify-between px-1">
                          <div>
                            <h2 className="font-serif text-lg font-light text-stone-200">Agenda Personal de Clientes</h2>
                            <p className="font-sans text-xs text-stone-400 mt-1 leading-relaxed">Selecciona un día para revisar o agendar reuniones y llamadas de negocio.</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button 
                              onClick={handlePrevMonth}
                              className="p-1.5 rounded-lg border border-white/5 bg-[#081624]/40 text-[#D2A454] hover:bg-[#D2A454]/10 transition-colors cursor-pointer"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <span className="font-serif text-sm text-[#F0F4F2] px-2 min-w-[100px] text-center">
                              {MONTH_NAMES[month]} <span className="font-mono text-xs text-[#D2A454]">{year}</span>
                            </span>
                            <button 
                              onClick={handleNextMonth}
                              className="p-1.5 rounded-lg border border-white/5 bg-[#081624]/40 text-[#D2A454] hover:bg-[#D2A454]/10 transition-colors cursor-pointer"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Cuadrícula */}
                        <div className="bg-[#081624]/40 border border-white/5 p-4 rounded-2xl">
                          <div className="grid grid-cols-7 gap-1 text-center mb-2">
                            {WEEK_DAYS.map((wd, idx) => (
                              <span key={wd} className={`font-mono text-[9px] uppercase tracking-wider font-semibold ${idx === 0 || idx === 6 ? 'text-[#D2A454]/60' : 'text-stone-400'}`}>
                                {wd}
                              </span>
                            ))}
                          </div>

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

                      {/* DETALLE CITAS */}
                      <div className="md:col-span-5 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <div className="flex items-center gap-1.5 border-b border-white/5 pb-2">
                            <BookOpen className="w-4 h-4 text-[#D2A454]" />
                            <h4 className="font-serif text-xs uppercase tracking-wider text-[#D2A454]">
                              Citas del {selectedCalendarDate.getDate()} de {MONTH_NAMES[selectedCalendarDate.getMonth()]}
                            </h4>
                          </div>

                          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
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
                    // FORMULARIO AGREGAR CITA
                    <form 
                      onSubmit={handleAddAppointmentSubmit}
                      className="space-y-4 pt-1 max-w-xl bg-black/15 p-6 border border-white/5 rounded-2xl"
                    >
                      <div className="flex items-center justify-between border-b border-white/5 pb-2">
                        <h4 className="font-serif text-sm text-[#D2A454] font-light">
                          Agendar Cita para el {selectedCalendarDate.getDate()} de {MONTH_NAMES[selectedCalendarDate.getMonth()]}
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
                        <div>
                          <label className="font-mono text-[9px] tracking-widest text-stone-400 uppercase mb-1.5 block">Nombre del Cliente / Contacto</label>
                          <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60" />
                            <input
                              type="text"
                              required
                              placeholder="Ej. Juan Pérez"
                              value={apptFormData.clientName}
                              onChange={(e) => setApptFormData({ ...apptFormData, clientName: e.target.value })}
                              className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors text-white"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="font-mono text-[9px] tracking-widest text-stone-400 uppercase mb-1.5 block">Asunto de la Cita</label>
                          <div className="relative">
                            <Compass className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60" />
                            <input
                              type="text"
                              required
                              placeholder="Ej. Revisión de Contrato, Asesoría"
                              value={apptFormData.subject}
                              onChange={(e) => setApptFormData({ ...apptFormData, subject: e.target.value })}
                              className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors text-white"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="font-mono text-[9px] tracking-widest text-stone-400 uppercase mb-1.5 block">Hora de la Cita</label>
                          <div className="relative">
                            <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60 pointer-events-none" />
                            <input
                              type="time"
                              required
                              value={apptFormData.time}
                              onChange={(e) => setApptFormData({ ...apptFormData, time: e.target.value })}
                              className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors text-white"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="font-mono text-[9px] tracking-widest text-stone-400 uppercase mb-1.5 block">Correo Electrónico</label>
                          <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60" />
                            <input
                              type="email"
                              placeholder="cliente@ejemplo.com"
                              value={apptFormData.email}
                              onChange={(e) => setApptFormData({ ...apptFormData, email: e.target.value })}
                              className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors text-white"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="font-mono text-[9px] tracking-widest text-stone-400 uppercase mb-1.5 block">Teléfono de Contacto</label>
                          <div className="relative">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D2A454]/60" />
                            <input
                              type="tel"
                              placeholder="+54 9 11..."
                              value={apptFormData.phone}
                              onChange={(e) => setApptFormData({ ...apptFormData, phone: e.target.value })}
                              className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl py-3 pl-12 pr-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors text-white"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="font-mono text-[9px] tracking-widest text-stone-400 uppercase mb-1.5 block">Notas o Temario de Trabajo</label>
                        <textarea
                          placeholder="Detalles sobre la reunión, requisitos previos o puntos a tratar..."
                          rows={3}
                          value={apptFormData.notes}
                          onChange={(e) => setApptFormData({ ...apptFormData, notes: e.target.value })}
                          className="w-full bg-[#081624]/55 border border-[#F0F4F2]/10 rounded-2xl p-4 font-sans text-xs focus:border-[#D2A454]/80 focus:outline-none transition-colors resize-none text-white"
                        />
                      </div>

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
                    </form>
                  )}
                </motion.div>
              );
            })()}

            {/* ════════════════════════════════════════ TAB 3: CRM KANBAN */}
            {activeTab === 'crm' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 text-left">
                <div className="bg-black/25 p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-lg font-light text-stone-200">Gestión de Clientes (CRM)</h2>
                    <p className="font-sans text-xs text-stone-400 mt-1 leading-relaxed">Administra y da seguimiento a los clientes interesados en tus santuarios y experiencias.</p>
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    <button
                      onClick={() => {
                        setNewLeadTargetExp(experiences[0]?.title || '');
                        setShowAddLeadModal(true);
                      }}
                      className="px-4 py-2 bg-[#D2A454] text-[#081624] border border-[#D2A454] rounded-xl font-sans font-bold tracking-wider text-[10px] uppercase hover:bg-white hover:border-white transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
                    >
                      <span>+ Agregar Cliente</span>
                    </button>
                    <div className="text-right">
                      <span className="font-mono text-[8px] text-stone-400 block uppercase">Efectividad del mes</span>
                      <span className="font-serif text-lg font-bold text-[#D2A454]">84%</span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#020F1A] border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
                  {/* Encabezado de la tabla */}
                  <div className="grid border-b border-white/5 px-4 py-3.5 bg-[#031220]" style={{ gridTemplateColumns: '1.2fr 1fr 1.2fr 0.6fr 1.5fr 1fr auto' }}>
                    {['Cliente', 'Origen', 'Templo de Interés', 'Score', 'Notas / Solicitudes', 'Etapa', ''].map(h => (
                      <div key={h} className="font-mono text-[7.5px] tracking-[0.15em] text-[#D2A454] uppercase font-bold">{h}</div>
                    ))}
                  </div>

                  {/* Filas del listado */}
                  <div className="divide-y divide-white/5">
                    {leads.length === 0 && (
                      <div className="py-12 text-center font-mono text-[9px] text-stone-600 uppercase italic">No hay clientes registrados en el CRM.</div>
                    )}
                    <AnimatePresence>
                      {leads.map((lead, idx) => (
                        <motion.div
                          key={lead.id}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="grid items-center px-4 py-4 hover:bg-[#1C4163]/10 transition-all group"
                          style={{ gridTemplateColumns: '1.2fr 1fr 1.2fr 0.6fr 1.5fr 1fr auto' }}
                        >
                          {/* Cliente */}
                          <div>
                            <div className="font-serif text-[11.5px] font-bold text-white leading-tight">{lead.name}</div>
                            <div className="font-mono text-[7px] text-stone-500 mt-0.5">ID: {lead.id}</div>
                          </div>
                          
                          {/* Origen */}
                          <div className="font-sans text-[10px] text-stone-300 flex items-center gap-1.5">
                            <Globe className="w-3 h-3 text-[#D2A454]/60 shrink-0" />
                            <span className="truncate">{lead.origin}</span>
                          </div>

                          {/* Templo de Interés */}
                          <div className="font-sans text-[10px] text-stone-300 italic truncate" title={lead.targetExperience}>
                            "{lead.targetExperience}"
                          </div>

                          {/* Score */}
                          <div>
                            <span className="font-mono text-[8.5px] bg-[#1C4163]/50 border border-[#D2A454]/30 px-2 py-0.5 rounded text-[#D2A454] uppercase font-bold">
                              ★ {lead.valueScore.toFixed(1)}
                            </span>
                          </div>

                          {/* Notas / Solicitudes */}
                          <div className="font-sans text-[10px] text-stone-400 max-w-xs truncate leading-normal" title={lead.notes}>
                            {lead.notes || '—'}
                          </div>

                          {/* Selector de Etapa */}
                          <div>
                            <div className="relative inline-block w-full max-w-[120px]">
                              <select
                                value={lead.stage}
                                onChange={e => {
                                  onUpdateLead?.(lead.id, { stage: e.target.value as any });
                                  triggerNotification(`Cliente movido a ${e.target.value === 'explorer' ? 'Exploradores' : e.target.value === 'chat' ? 'Chat Activo' : e.target.value === 'process' ? 'En Proceso' : 'Confirmado'}`);
                                }}
                                className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-xl px-3 py-1.5 text-[8.5px] font-mono uppercase tracking-wider text-stone-200 focus:outline-none appearance-none pr-8 cursor-pointer"
                              >
                                <option value="explorer" className="bg-[#13304A]">Explorador</option>
                                <option value="chat" className="bg-[#13304A]">Chat Activo</option>
                                <option value="process" className="bg-[#13304A]">En Proceso</option>
                                <option value="confirmed" className="bg-[#13304A]">Confirmado ★</option>
                              </select>
                              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-stone-400 pointer-events-none" />
                            </div>
                          </div>

                          {/* Acciones */}
                          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => setSelectedLeadForWa(lead)}
                              className="w-7 h-7 rounded-xl bg-green-950/60 border border-green-700/30 text-green-400 hover:bg-green-900/50 hover:text-white flex items-center justify-center cursor-pointer transition-all shadow-md shadow-green-950/20"
                              title="Contactar WhatsApp"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => removeLead(lead.id)}
                              className="w-7 h-7 rounded-xl bg-red-950/40 border border-red-700/20 text-red-400 hover:bg-red-600 hover:text-white flex items-center justify-center cursor-pointer transition-all"
                              title="Eliminar Cliente"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ════════════════════════════════════════ TAB 4: RESERVAS */}
            {activeTab === 'reservas' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-black/25 p-4 rounded-2xl border border-white/5">
                  <div>
                    <h2 className="font-serif text-lg font-light text-stone-200">Gestión de Reservas</h2>
                    <p className="font-sans text-xs text-stone-400 mt-1">Todas las reservas activas, pendientes y completadas de tus santuarios.</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="bg-emerald-950/40 border border-emerald-500/20 px-3 py-2 rounded-xl text-center">
                      <span className="font-mono text-[7px] text-emerald-400 block uppercase">Ingresos Totales</span>
                      <span className="font-serif text-sm font-bold text-emerald-300">${directBookingsVolume.toLocaleString()} USD</span>
                    </div>
                    <div className="bg-[#D2A454]/10 border border-[#D2A454]/20 px-3 py-2 rounded-xl text-center">
                      <span className="font-mono text-[7px] text-[#D2A454] block uppercase">Pendientes</span>
                      <span className="font-serif text-sm font-bold text-[#D2A454]">{reservas.filter(r => r.status === 'pendiente').length}</span>
                    </div>
                  </div>
                </div>

                {/* Filters row */}
                <div className="flex flex-wrap gap-3 items-center">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-500" />
                    <input
                      type="text"
                      placeholder="Buscar huésped o experiencia..."
                      value={reservaSearch}
                      onChange={e => setReservaSearch(e.target.value)}
                      className="pl-8 pr-3 py-2 bg-black/30 border border-white/10 rounded-xl text-xs text-white placeholder-stone-600 focus:outline-none focus:border-[#D2A454]/40 w-56"
                    />
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    {(['todas', 'pendiente', 'confirmada', 'checkin-hoy', 'cancelada', 'completada'] as const).map(f => (
                      <button
                        key={f}
                        onClick={() => setReservaFilter(f === 'checkin-hoy' ? 'todas' : f as any)}
                        className={`px-3 py-1.5 rounded-lg font-mono text-[8px] uppercase tracking-wider transition-all cursor-pointer border ${reservaFilter === f ? 'bg-[#D2A454] text-[#081624] border-[#D2A454] font-bold' : 'bg-black/20 border-white/10 text-stone-400 hover:border-white/25 hover:text-white'}`}
                      >
                        {f === 'todas' ? 'Todas' : f}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reservas table */}
                <div className="bg-[#020F1A] border border-white/5 rounded-2xl overflow-hidden">
                  {/* Table header */}
                  <div className="grid border-b border-white/5 px-4 py-2.5" style={{ gridTemplateColumns: '1fr 1.4fr 1fr 0.8fr 0.7fr 0.9fr auto' }}>
                    {['Huésped', 'Experiencia', 'Fechas', 'Total', 'Canal', 'Estado', ''].map(h => (
                      <div key={h} className="font-mono text-[7.5px] tracking-[0.15em] text-stone-500 uppercase">{h}</div>
                    ))}
                  </div>

                  {/* Table rows */}
                  <div className="divide-y divide-white/5">
                    {filteredReservas.length === 0 && (
                      <div className="py-12 text-center font-mono text-[10px] text-stone-600 uppercase">Sin reservas que coincidan con el filtro</div>
                    )}
                    <AnimatePresence>
                      {filteredReservas.map((r, idx) => {
                        const sc = statusConfig[r.status];
                        return (
                          <motion.div
                            key={r.id}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.04 }}
                            className="grid items-center px-4 py-3.5 hover:bg-white/2 transition-colors group"
                            style={{ gridTemplateColumns: '1fr 1.4fr 1fr 0.8fr 0.7fr 0.9fr auto' }}
                          >
                            {/* Guest */}
                            <div>
                              <div className="font-serif text-[11px] font-bold text-white">{r.guestName}</div>
                              <div className="font-mono text-[7.5px] text-stone-500 flex items-center gap-1 mt-0.5">
                                <Globe className="w-2.5 h-2.5" />{r.guestOrigin}
                              </div>
                            </div>
                            {/* Experience */}
                            <div>
                              <div className="font-sans text-[10px] text-stone-200 truncate">{r.experience}</div>
                              <div className="font-mono text-[7px] text-stone-600 mt-0.5">{r.id}</div>
                            </div>
                            {/* Dates */}
                            <div>
                              <div className="font-mono text-[9px] text-stone-300">{r.checkIn} → {r.checkOut}</div>
                              <div className="font-mono text-[7.5px] text-stone-500">{r.nights} noche{r.nights > 1 ? 's' : ''}</div>
                            </div>
                            {/* Total */}
                            <div className="font-serif text-[11px] font-bold text-[#D2A454]">{r.total}</div>
                            {/* Canal */}
                            <div className={`font-mono text-[8px] uppercase font-bold ${canalConfig[r.canal]}`}>{r.canal}</div>
                            {/* Status badge */}
                            <div>
                              <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg font-mono text-[7.5px] uppercase font-bold ${sc.bg} ${sc.text}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                                {sc.label}
                              </span>
                            </div>
                            {/* Actions */}
                            <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              {r.status === 'pendiente' && (
                                <button
                                  onClick={() => triggerNotification(`Reserva ${r.id} confirmada`)}
                                  className="w-7 h-7 rounded-lg bg-emerald-950/60 border border-emerald-700/30 text-emerald-400 hover:bg-emerald-900/50 flex items-center justify-center cursor-pointer transition-all"
                                  title="Confirmar"
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  const msg = encodeURIComponent(`Hola ${r.guestName}, soy Lucía de COSTA LUCERO. Tu reserva para "${r.experience}" del ${r.checkIn} al ${r.checkOut} está en proceso. ¿Hay algo que necesites?`);
                                  window.open(`https://api.whatsapp.com/send?text=${msg}`, '_blank');
                                }}
                                className="w-7 h-7 rounded-lg bg-green-950/60 border border-green-700/30 text-green-400 hover:bg-green-900/50 flex items-center justify-center cursor-pointer transition-all"
                                title="WhatsApp"
                              >
                                <MessageSquare className="w-3 h-3" />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ════════════════════════════════════════ TAB 5: ANALYTICS */}
            {activeTab === 'analytics' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-black/25 p-4 rounded-2xl border border-white/5">
                  <div>
                    <h2 className="font-serif text-lg font-light text-stone-200">Centro de Analíticas Avanzadas</h2>
                    <p className="font-sans text-xs text-stone-400 mt-1">Métricas en tiempo real, distribución geográfica e ingresos por categoría.</p>
                  </div>
                  <div className="flex items-center gap-2 text-[8px] font-mono text-stone-500 bg-black/30 border border-white/5 px-3 py-2 rounded-xl">
                    <Activity className="w-3 h-3 text-emerald-400" />
                    <span>Actualizado hace 3 min</span>
                  </div>
                </div>

                {/* Selector de sub-pestañas */}
                <div className="flex gap-4 border-b border-white/5 pb-2.5">
                  <button
                    onClick={() => setAnalyticsSubTab('global')}
                    className={`pb-1 px-1 font-mono text-[9px] tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
                      analyticsSubTab === 'global'
                        ? 'border-[#D2A454] text-[#D2A454] font-bold'
                        : 'border-transparent text-stone-500 hover:text-stone-300'
                    }`}
                  >
                    📊 Métricas Globales
                  </button>
                  <button
                    onClick={() => {
                      setAnalyticsSubTab('video');
                      if (!selectedExpForAnalytics && experiences.length > 0) {
                        setSelectedExpForAnalytics(experiences[0].id);
                      }
                    }}
                    className={`pb-1 px-1 font-mono text-[9px] tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
                      analyticsSubTab === 'video'
                        ? 'border-[#D2A454] text-[#D2A454] font-bold'
                        : 'border-transparent text-stone-500 hover:text-stone-300'
                    }`}
                  >
                    🎬 Rendimiento por Video
                  </button>
                </div>

                {analyticsSubTab === 'global' ? (
                  <>
                    {/* KPI cards row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { label: 'Usuarios en Vivo', value: '23', sub: 'Activos ahora', icon: Users, color: 'text-emerald-400', trend: '+8%', up: true },
                        { label: 'Tasa Conversión Hoy', value: '7.2%', sub: 'vs 6.1% ayer', icon: TrendingUp, color: 'text-[#D2A454]', trend: '+18%', up: true },
                        { label: 'Revenue Este Mes', value: '$18.2k', sub: 'USD directos', icon: DollarSign, color: 'text-emerald-400', trend: '+24%', up: true },
                        { label: 'Avg. Dwell Time', value: '5.4 min', sub: 'en feed inmersivo', icon: Clock, color: 'text-blue-400', trend: '-2%', up: false },
                      ].map(({ label, value, sub, icon: Icon, color, trend, up }) => (
                        <div key={label} className="bg-[#020F1A] border border-white/5 rounded-2xl p-4 relative overflow-hidden">
                          <div className="flex justify-between items-start mb-3">
                            <span className={`${color}`}><Icon className="w-4 h-4" /></span>
                            <span className={`font-mono text-[8px] font-bold flex items-center gap-0.5 ${up ? 'text-emerald-400' : 'text-red-400'}`}>
                              {up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}{trend}
                            </span>
                          </div>
                          <div className="font-serif text-2xl font-light text-white">{value}</div>
                          <div className="font-mono text-[7px] text-stone-500 uppercase tracking-wider mt-0.5">{label}</div>
                          <div className="font-sans text-[9px] text-stone-600 mt-1">{sub}</div>
                        </div>
                      ))}
                    </div>

                    {/* Weekly chart + Donut */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                      <div className="lg:col-span-2">{renderWeeklyChart()}</div>
                      <div>{renderDonut()}</div>
                    </div>

                    {/* Top experiences ranking */}
                    <div className="bg-[#020F1A] border border-[#D2A454]/10 rounded-2xl p-5">
                      <span className="font-mono text-[8px] tracking-[0.2em] text-[#D2A454] uppercase font-bold block mb-4">Ranking de Experiencias — Ingresos Acumulados</span>
                      <div className="space-y-3">
                        {[
                          { exp: 'Domo de Vidrio Abisal', total: 7800, pct: 100, genre: 'hospedaje' },
                          { exp: 'Mirador del Bosque de Niebla', total: 4050, pct: 52, genre: 'atractivo' },
                          { exp: 'Cocina Ancestral del Bambú', total: 5100, pct: 65, genre: 'restaurante' },
                          { exp: 'Taller de Cerámica Terrena', total: 1260, pct: 16, genre: 'producto' },
                        ].map((item, i) => (
                          <div key={item.exp} className="flex items-center gap-4">
                            <span className="font-serif text-[10px] font-bold text-stone-500 w-4 shrink-0">#{i + 1}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-sans text-[10px] text-stone-200 truncate">{item.exp}</span>
                                <span className="font-serif text-[11px] font-bold text-[#D2A454] ml-2 shrink-0">${item.total.toLocaleString()}</span>
                              </div>
                              <div className="w-full bg-black/40 h-1.5 rounded-full overflow-hidden">
                                <motion.div
                                  className="h-full bg-[#D2A454] rounded-full"
                                  initial={{ width: 0 }}
                                  animate={{ width: `${item.pct}%` }}
                                  transition={{ duration: 1, delay: i * 0.15, ease: 'easeOut' }}
                                />
                              </div>
                            </div>
                            <span className="font-mono text-[7px] text-stone-500 uppercase shrink-0 w-16 text-right">{item.genre}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Hourly heatmap */}
                    <div className="bg-[#020F1A] border border-white/5 rounded-2xl p-5">
                      <span className="font-mono text-[8px] tracking-[0.2em] text-[#D2A454] uppercase font-bold block mb-4">Mapa de Calor — Actividad por Hora</span>
                      <div className="flex gap-1 flex-wrap">
                        {Array.from({ length: 24 }).map((_, h) => {
                          const intensities = [0.05, 0.05, 0.05, 0.05, 0.08, 0.12, 0.2, 0.35, 0.55, 0.7, 0.75, 0.65, 0.5, 0.55, 0.65, 0.72, 0.85, 0.92, 0.88, 0.78, 0.65, 0.45, 0.25, 0.1];
                          const opacity = intensities[h];
                          return (
                            <div key={h} className="flex flex-col items-center gap-1">
                              <div className="w-7 rounded-md" style={{ height: '48px', backgroundColor: `rgba(210, 164, 84, ${opacity})` }} title={`${h}:00 — ${Math.round(opacity * 100)}% actividad`} />
                              {h % 4 === 0 && <span className="font-mono text-[6px] text-stone-600">{h}h</span>}
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex items-center gap-2 mt-3">
                        <div className="flex gap-1">
                          {[0.1, 0.3, 0.5, 0.7, 0.9].map(o => <div key={o} className="w-4 h-2 rounded" style={{ backgroundColor: `rgba(210,164,84,${o})` }} />)}
                        </div>
                        <span className="font-mono text-[7px] text-stone-600">Baja → Alta Actividad</span>
                      </div>
                    </div>
                  </>
                ) : (
                  /* RENDIMIENTO POR VIDEO */
                  <div className="bg-[#020F1A] border border-white/5 rounded-2xl p-5 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/5">
                      <div>
                        <span className="font-mono text-[8px] tracking-[0.2em] text-[#D2A454] font-bold block uppercase font-bold">Rendimiento Inmersivo</span>
                        <h3 className="font-serif text-sm text-stone-200">Filtrar Analíticas por Clip de Video</h3>
                      </div>
                      <select
                        value={selectedExpForAnalytics}
                        onChange={e => setSelectedExpForAnalytics(e.target.value)}
                        className="bg-[#0a1e30] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#D2A454] cursor-pointer min-w-[200px]"
                      >
                        {experiences.map(exp => (
                          <option key={exp.id} value={exp.id} className="bg-[#13304A]">
                            {exp.title} ({exp.genre})
                          </option>
                        ))}
                      </select>
                    </div>

                    {(() => {
                      const exp = experiences.find(e => e.id === selectedExpForAnalytics) || experiences[0];
                      if (!exp) return null;
                      const kpis = getVideoKpiData(selectedExpForAnalytics, exp.title, leads, reservas);
                      
                      return (
                        <div className="space-y-6 text-left">
                          {/* Fila de KPIs */}
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                            {[
                              { label: 'Reproducciones', value: kpis.views.toLocaleString(), sub: 'Playbacks', icon: Eye, color: 'text-emerald-400' },
                              { label: 'Tiempo Promedio', value: kpis.avgWatchTime, sub: 'Permanencia media', icon: Clock, color: 'text-blue-400' },
                              { label: 'Toques WhatsApp', value: kpis.whatsappClicks, sub: 'Acción de contacto', icon: MessageCircle, color: 'text-green-400' },
                              { label: 'Conversión Reservas', value: kpis.conversionRate, sub: 'Tasa conversion', icon: TrendingUp, color: 'text-[#D2A454]' },
                              { label: 'Total Dwell Time', value: kpis.totalDwellTime, sub: 'Atención total', icon: Activity, color: 'text-purple-400' },
                            ].map(({ label, value, sub, icon: Icon, color }) => (
                              <div key={label} className="bg-[#030F18] border border-white/5 rounded-2xl p-4 relative overflow-hidden">
                                <div className="flex justify-between items-start mb-2">
                                  <span className={`${color}`}><Icon className="w-4 h-4" /></span>
                                </div>
                                <div className="font-serif text-lg font-bold text-white leading-tight">{value}</div>
                                <div className="font-mono text-[7px] text-stone-500 uppercase tracking-wider mt-1">{label}</div>
                                <div className="font-sans text-[8.5px] text-stone-400 mt-0.5">{sub}</div>
                              </div>
                            ))}
                          </div>

                          {/* Curva e Información adicional */}
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
                            {/* Gráfica de Retención */}
                            <div className="lg:col-span-7 bg-[#030F18] border border-white/5 rounded-2xl p-5 space-y-4">
                              <div>
                                <span className="font-mono text-[8px] tracking-[0.25em] text-[#D2A454] font-bold block uppercase font-bold">Curva de Retención de Audiencia</span>
                                <p className="font-sans text-xs text-stone-400 mt-1">Porcentaje de usuarios que continúan viendo el video en cada intervalo de tiempo.</p>
                              </div>
                              
                              <div className="space-y-3 pt-2">
                                {kpis.retention.map((r) => (
                                  <div key={r.time} className="flex items-center gap-3">
                                    <span className="font-mono text-[9px] text-stone-500 w-8">{r.time}</span>
                                    <div className="flex-grow bg-black/40 h-2.5 rounded-full overflow-hidden relative border border-white/5">
                                      <div 
                                        className="h-full bg-gradient-to-r from-[#D2A454] to-emerald-500 rounded-full" 
                                        style={{ width: `${r.pct}%` }} 
                                      />
                                    </div>
                                    <span className="font-mono text-[9px] font-bold text-stone-300 w-8 text-right">{r.pct}%</span>
                                  </div>
                                ))}
                              </div>
                              
                              <div className="pt-2 text-[9px] font-sans text-stone-500 flex justify-between border-t border-white/5">
                                <span>Paso Crítico: ~15s (Disminución típica)</span>
                                <span className="text-[#D2A454] font-semibold">Tasa de Enganche: {kpis.retention[1].pct}% (a los 5s)</span>
                              </div>
                            </div>

                            {/* Ficha vinculada e insight */}
                            <div className="lg:col-span-5 flex flex-col gap-4">
                              <div className="bg-[#030F18] border border-white/5 rounded-2xl p-5 flex-grow space-y-3">
                                <div>
                                  <span className="font-mono text-[8px] tracking-[0.2em] text-[#D2A454] block uppercase font-bold">Asociación Directa</span>
                                  <h4 className="font-serif text-sm text-white font-bold mt-0.5">{exp.title}</h4>
                                  <p className="font-sans text-[10.5px] text-stone-400 italic mt-1 leading-relaxed">
                                    "{exp.paraGancho || 'Sin gancho de presentación configurado en la ficha.'}"
                                  </p>
                                </div>

                                <div className="space-y-2 border-t border-white/5 pt-3 text-xs">
                                  <div className="flex justify-between">
                                    <span className="text-stone-500">Categoría Ficha:</span>
                                    <span className="font-mono text-[#D2A454] uppercase text-[9px] font-bold">{exp.genre}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-stone-500">Ubicación Ficha:</span>
                                    <span className="text-stone-300">{exp.location}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-stone-500">Tarifa Reservas:</span>
                                    <span className="font-mono text-[#D2A454]">{exp.bookingPrice}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="bg-[#1C180E] p-4 rounded-2xl border border-[#D2A454]/20 flex items-start gap-3">
                                <Sparkles className="w-4 h-4 text-[#D2A454] shrink-0 mt-0.5" />
                                <p className="font-sans text-[9.5px] text-stone-300 leading-normal">
                                  <strong>IA Insight:</strong> Las reproducciones de este clip han crecido un 18% en los últimos 7 días. El gancho inicial retiene la atención abisal con efectividad.
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </motion.div>
            )}

            {/* ════════════════════════════════════════ TAB 6: CONFIG */}
            {activeTab === 'config' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-12 gap-5 text-left">
                <div className="md:col-span-5 bg-black/20 p-5 rounded-2xl border border-white/5 space-y-4">
                  {/* Selector superior de sub-tab */}
                  <div className="flex border-b border-white/5 pb-2.5 mb-2 gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setConfigSubTab('fichas');
                        setIsCreating(false);
                        const firstFicha = experiences.find(e => !e.id.startsWith('vid-') && e.genre !== 'general') || experiences[0];
                        setSelectedExpId(firstFicha?.id || '');
                      }}
                      className={`pb-1 px-0.5 font-mono text-[9px] tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
                        configSubTab === 'fichas'
                          ? 'border-[#D2A454] text-[#D2A454] font-bold'
                          : 'border-transparent text-stone-500 hover:text-stone-300'
                      }`}
                    >
                      📂 Fichas
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfigSubTab('videos');
                        setIsCreating(false);
                        const firstVideo = experiences.find(e => (e.id.startsWith('vid-') || e.genre === 'general') && e.id !== 'global-host') || experiences[0];
                        setSelectedExpId(firstVideo?.id || '');
                      }}
                      className={`pb-1 px-0.5 font-mono text-[9px] tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
                        configSubTab === 'videos'
                          ? 'border-[#D2A454] text-[#D2A454] font-bold'
                          : 'border-transparent text-stone-500 hover:text-stone-300'
                      }`}
                    >
                      🎬 Video Feed
                    </button>
                  </div>

                  <div>
                    <span className="font-mono text-[8px] tracking-[0.2em] text-[#D2A454] font-bold block mb-1 uppercase">
                      {configSubTab === 'fichas' ? 'Inventario de Coexistencias' : 'Clips del Feed Vertical'}
                    </span>
                    <h3 className="font-serif text-base text-white font-normal">
                      {configSubTab === 'fichas' ? 'Sintonizar Escenario' : 'Sintonizar Clip'}
                    </h3>
                  </div>

                  {configSubTab === 'fichas' ? (
                    <button
                      type="button"
                      onClick={startCreateFicha}
                      className="w-full py-2.5 rounded-xl border border-dashed border-[#D2A454]/40 hover:border-[#D2A454] text-[#D2A454] hover:bg-[#D2A454]/5 transition-all text-[10px] font-mono tracking-widest uppercase font-bold cursor-pointer mb-2 flex items-center justify-center gap-2"
                    >
                      <span>＋ Crear Nueva Ficha</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={startCreateVideo}
                      className="w-full py-2.5 rounded-xl border border-dashed border-[#D2A454]/40 hover:border-[#D2A454] text-[#D2A454] hover:bg-[#D2A454]/5 transition-all text-[10px] font-mono tracking-widest uppercase font-bold cursor-pointer mb-2 flex items-center justify-center gap-2"
                    >
                      <span>＋ Agregar Vídeo al Feed</span>
                    </button>
                  )}

                  <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1 custom-scrollbar">
                    {/* LISTA DE FICHAS */}
                    {configSubTab === 'fichas' && experiences.filter(exp => !exp.id.startsWith('vid-') && exp.genre !== 'general').map(exp => (
                      <div
                        key={exp.id}
                        onClick={() => {
                          setSelectedExpId(exp.id);
                        }}
                        className={`w-full p-3.5 rounded-xl flex items-center justify-between gap-3 border transition-all cursor-pointer text-left ${
                          exp.id === selectedExpId && !isCreating
                            ? 'bg-[#1C4163] border-[#D2A454] text-white shadow-md'
                            : 'bg-black/15 border-white/5 text-stone-300 hover:bg-[#1C4163]/20 hover:border-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-white/10 bg-black">
                            <img src={exp.imageUrls[0]} alt={exp.title} className="w-full h-full object-cover" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-serif text-[11.5px] font-bold tracking-wide truncate">{exp.title}</div>
                            <div className="font-sans text-[8.5px] text-stone-400 flex items-center gap-1.5 mt-0.5">
                              <MapPin className="w-3 h-3 text-[#D2A454]/70" />
                              <span className="truncate">{exp.location}</span>
                            </div>
                          </div>
                        </div>

                        {/* Botones de acción */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsCreating(false);
                              setSelectedExpId(exp.id);
                              setShowCreateFichaModal(true);
                            }}
                            className="w-7 h-7 rounded-lg bg-black/40 border border-white/15 text-stone-300 hover:text-[#D2A454] hover:border-[#D2A454] flex items-center justify-center transition-all cursor-pointer"
                            title="Editar Ficha"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (window.confirm(`¿Estás seguro de que deseas eliminar la ficha "${exp.title}"?`)) {
                                onDeleteExperience?.(exp.id);
                                if (selectedExpId === exp.id) {
                                  const remaining = experiences.filter(x => x.id !== exp.id);
                                  setSelectedExpId(remaining[0]?.id || '');
                                }
                              }
                            }}
                            className="w-7 h-7 rounded-lg bg-black/40 border border-white/15 text-stone-300 hover:text-red-400 hover:border-red-500/40 flex items-center justify-center transition-all cursor-pointer"
                            title="Eliminar Ficha"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {/* LISTA DE VÍDEOS DEL FEED */}
                    {configSubTab === 'videos' && experiences.filter(exp => (exp.id.startsWith('vid-') || exp.genre === 'general') && exp.id !== 'global-host').map(exp => (
                      <div
                        key={exp.id}
                        onClick={() => {
                          setSelectedExpId(exp.id);
                        }}
                        className={`w-full p-3 rounded-xl flex items-center justify-between gap-3 border transition-all cursor-pointer text-left ${
                          exp.id === selectedExpId && !isCreating
                            ? 'bg-[#1C4163] border-[#D2A454] text-white shadow-md'
                            : 'bg-black/15 border-white/5 text-stone-300 hover:bg-[#1C4163]/20 hover:border-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-10 h-10 rounded-lg bg-black flex items-center justify-center shrink-0 border border-white/10 relative overflow-hidden">
                            {exp.videoUrl ? (
                              <video src={exp.videoUrl} className="w-full h-full object-cover opacity-60 animate-none" />
                            ) : (
                              <div className="w-full h-full bg-stone-900" />
                            )}
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                              <span className="text-[8px]">▶</span>
                            </div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-serif text-[11px] font-bold tracking-wide truncate">{exp.title}</div>
                            <div className="font-sans text-[8px] text-[#D2A454] truncate mt-0.5 uppercase tracking-wider">
                              Vínculo: {experiences.find(e => e.id === exp.duration)?.title || experiences.find(e => !e.id.startsWith('vid-') && e.genre !== 'general' && e.title.trim() === exp.title.trim())?.title || 'Ninguno'}
                            </div>
                          </div>
                        </div>

                        {/* Botones de acción */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsCreating(false);
                              setSelectedExpId(exp.id);
                              setShowCreateFichaModal(true);
                            }}
                            className="w-7 h-7 rounded-lg bg-black/40 border border-white/15 text-stone-300 hover:text-[#D2A454] hover:border-[#D2A454] flex items-center justify-center transition-all cursor-pointer"
                            title="Editar Video"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (window.confirm(`¿Estás seguro de que deseas eliminar el video "${exp.title}"?`)) {
                                onDeleteExperience?.(exp.id);
                                if (selectedExpId === exp.id) {
                                  const remaining = experiences.filter(x => x.id !== exp.id);
                                  setSelectedExpId(remaining[0]?.id || '');
                                }
                              }
                            }}
                            className="w-7 h-7 rounded-lg bg-black/40 border border-white/15 text-stone-300 hover:text-red-400 hover:border-red-500/40 flex items-center justify-center transition-all cursor-pointer"
                            title="Eliminar Video"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-7 bg-[#020F1A]/50 p-6 rounded-2xl border border-white/5 space-y-6 relative flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-[#D2A454]/5 rounded-full filter blur-3xl pointer-events-none" />
                  
                  {configSubTab === 'fichas' ? (
                    /* PREVISUALIZACIÓN DE FICHAS */
                    activeExperienceSelected ? (
                      <div className="space-y-6 flex-1 flex flex-col justify-between">
                        <div className="space-y-4">
                          <div className="aspect-video w-full rounded-2xl overflow-hidden border border-white/15 bg-black relative">
                            <img 
                              src={activeExperienceSelected.imageUrls[0]} 
                              alt={activeExperienceSelected.title} 
                              className="w-full h-full object-cover animate-none" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent animate-none" />
                            <div className="absolute bottom-4 left-4 right-4 text-left">
                              <span className="font-mono text-[8px] bg-[#D2A454] text-[#081624] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                                {activeExperienceSelected.genre}
                              </span>
                              <h3 className="font-serif text-lg font-bold text-white mt-1.5 leading-tight">{activeExperienceSelected.title}</h3>
                              <p className="font-sans text-xs text-stone-300 truncate mt-0.5">{activeExperienceSelected.subtitle}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-xs text-left">
                            <div className="bg-black/20 p-3 rounded-xl border border-white/5">
                              <span className="font-mono text-[7.5px] text-stone-500 uppercase block font-bold">Tarifa de Coexistencia</span>
                              <span className="font-serif text-sm font-bold text-[#D2A454] mt-0.5">{activeExperienceSelected.bookingPrice}</span>
                            </div>
                            <div className="bg-black/20 p-3 rounded-xl border border-white/5">
                              <span className="font-mono text-[7.5px] text-stone-500 uppercase block font-bold">Ubicación Territorial</span>
                              <span className="font-sans text-xs text-stone-200 mt-0.5 truncate block">{activeExperienceSelected.location}</span>
                            </div>
                          </div>

                          <div className="space-y-1.5 text-xs text-left">
                            <span className="font-mono text-[7.5px] text-stone-500 uppercase block font-bold">Gancho Sensorial</span>
                            <p className="font-sans text-[11px] text-stone-400 italic leading-relaxed">
                              "{activeExperienceSelected.paraGancho}"
                            </p>
                          </div>

                          {/* Detalles específicos simplificados */}
                          <div className="border-t border-white/5 pt-4 text-left">
                            <span className="font-mono text-[7.5px] text-[#D2A454] uppercase block font-bold tracking-wider mb-2">Características del Templo</span>
                            
                            {activeExperienceSelected.genre === 'hospedaje' && (
                              <div className="flex flex-wrap gap-2">
                                {activeExperienceSelected.stats?.capacity && <span className="bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-[10px] text-stone-300 font-sans">👥 {activeExperienceSelected.stats.capacity}</span>}
                                {activeExperienceSelected.stats?.rooms && <span className="bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-[10px] text-stone-300 font-sans">🚪 {activeExperienceSelected.stats.rooms}</span>}
                                {activeExperienceSelected.stats?.beds && <span className="bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-[10px] text-stone-300 font-sans">🛏️ {activeExperienceSelected.stats.beds}</span>}
                                {activeExperienceSelected.stats?.minNights && <span className="bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-[10px] text-stone-300 font-sans">🌙 {activeExperienceSelected.stats.minNights}</span>}
                              </div>
                            )}

                            {activeExperienceSelected.genre === 'restaurante' && activeExperienceSelected.menu && (
                              <div className="font-sans text-[10px] text-stone-400 space-y-1">
                                <p className="font-mono text-[7px] text-stone-500 uppercase font-bold">Menú Destacado:</p>
                                {activeExperienceSelected.menu.slice(0, 3).map((item, idx) => (
                                  <div key={idx} className="flex justify-between border-b border-white/5 pb-1">
                                    <span>🍽️ {item.name}</span>
                                    <span className="font-mono text-[#D2A454]">{item.price}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {activeExperienceSelected.genre === 'atractivo' && activeExperienceSelected.atractivoDetails && (
                              <div className="font-sans text-[10px] text-stone-400 space-y-1">
                                <p className="font-mono text-[7px] text-stone-500 uppercase font-bold">Incluye:</p>
                                <div className="flex flex-wrap gap-1.5">
                                  {activeExperienceSelected.atractivoDetails.queContiene.map((qc, idx) => (
                                    <span key={idx} className="bg-[#D2A454]/10 border border-[#D2A454]/20 rounded-md px-2 py-0.5 text-[9px] text-[#D2A454] font-mono">{qc}</span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {activeExperienceSelected.genre === 'producto' && activeExperienceSelected.localProducts && (
                              <div className="font-sans text-[10px] text-stone-400 space-y-1">
                                <p className="font-mono text-[7px] text-stone-500 uppercase font-bold">Productos Locales:</p>
                                {activeExperienceSelected.localProducts.slice(0, 3).map((prod, idx) => (
                                  <div key={idx} className="flex justify-between border-b border-white/5 pb-1">
                                    <span>🛍️ {prod.name}</span>
                                    <span className="font-mono text-[#D2A454]">{prod.price}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center h-full py-12">
                        <Compass className="w-10 h-10 text-stone-600 mb-3 animate-pulse" />
                        <span className="font-mono text-[9px] text-stone-500 uppercase">Ninguna Ficha Seleccionada</span>
                      </div>
                    )
                  ) : (
                    /* PREVISUALIZACIÓN DE VIDEOS */
                    activeExperienceSelected ? (
                      <div className="space-y-6 flex-1 flex flex-col justify-between">
                        <div className="space-y-4">
                          <div className="aspect-video w-full rounded-2xl overflow-hidden border border-white/15 bg-black relative">
                            {activeExperienceSelected.videoUrl ? (
                              <video 
                                src={activeExperienceSelected.videoUrl} 
                                controls 
                                className="w-full h-full object-cover animate-none" 
                              />
                            ) : (
                              <div className="w-full h-full bg-stone-900 flex items-center justify-center">
                                <span className="font-mono text-[9px] text-stone-500 uppercase">Sin Vídeo Configurado</span>
                              </div>
                            )}
                            <div className="absolute top-4 right-4 bg-black/60 px-2.5 py-0.5 rounded text-[8px] font-mono text-[#D2A454] uppercase tracking-wider animate-none">
                              Preview
                            </div>
                          </div>

                          <div className="space-y-1 text-left">
                            <span className="font-mono text-[8px] text-stone-500 uppercase block font-bold">Nombre del Vídeo</span>
                            <h3 className="font-serif text-base font-bold text-white">{activeExperienceSelected.title}</h3>
                          </div>

                          <div className="space-y-1 text-left">
                            <span className="font-mono text-[8px] text-stone-500 uppercase block font-bold">Subtítulo o Lema</span>
                            <p className="font-sans text-xs text-stone-300">{activeExperienceSelected.subtitle}</p>
                          </div>

                          <div className="space-y-1.5 text-xs text-left">
                            <span className="font-mono text-[7.5px] text-stone-500 uppercase block font-bold">Gancho del Feed</span>
                            <p className="font-sans text-[11px] text-stone-400 italic leading-relaxed">
                              "{activeExperienceSelected.paraGancho}"
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center h-full py-12">
                        <Compass className="w-10 h-10 text-stone-600 mb-3 animate-pulse" />
                        <span className="font-mono text-[9px] text-stone-500 uppercase">Ningún Vídeo Seleccionado</span>
                      </div>
                    )
                  )}
                </div>
              </motion.div>
            )}

            {/* ════════════════════════════════════════ TAB 7: ANFITRION GLOBAL */}
            {activeTab === 'anfitrion' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                {/* Formulario de edición */}
                <div className="lg:col-span-7 bg-black/20 p-6 rounded-2xl border border-white/5 space-y-5">
                  <div>
                    <span className="font-mono text-[8px] tracking-[0.2em] text-[#D2A454] font-bold block mb-1 uppercase">Sintonía del Guardián</span>
                    <h3 className="font-serif text-lg text-white font-normal">Perfil del Anfitrión Global</h3>
                    <p className="font-sans text-xs text-stone-400 mt-1 max-w-xl leading-relaxed">
                      Configura el perfil del anfitrión general que se mostrará dinámicamente en todas las experiencias y videos que no tengan un anfitrión personalizado.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Nombre del Anfitrión</label>
                        <input
                          type="text"
                          value={globalHostName}
                          onChange={e => setGlobalHostName(e.target.value)}
                          placeholder="Ej: Lucía COSTA LUCERO"
                          className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Tiempo Preservando / Experiencia</label>
                        <input
                          type="text"
                          value={globalHostYears}
                          onChange={e => setGlobalHostYears(e.target.value)}
                          placeholder="Ej: 1 Año Preservando"
                          className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Teléfono / WhatsApp de Contacto</label>
                      <input
                        type="text"
                        value={globalHostPhone}
                        onChange={e => setGlobalHostPhone(e.target.value)}
                        placeholder="Ej: +56 9 8765 4321"
                        className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none"
                      />
                      <span className="font-sans text-[8px] text-stone-500 mt-1 block">
                        Los clientes de huéspedes serán redireccionados a este número al contactar al anfitrión desde fichas genéricas.
                      </span>
                    </div>

                    <div>
                      <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Filosofía del Anfitrión</label>
                      <textarea
                        value={globalHostPhilosophy}
                        onChange={e => setGlobalHostPhilosophy(e.target.value)}
                        placeholder="Ej: Aprender a habitar el territorio con la sutileza de un susurro..."
                        className="w-full h-24 bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-stone-200 focus:outline-none resize-none leading-relaxed transition-all shadow-inner font-sans"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Foto/Avatar del Anfitrión</label>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <input
                            type="text"
                            value={globalHostAvatar}
                            onChange={e => setGlobalHostAvatar(e.target.value)}
                            placeholder="URL de la foto de perfil"
                            className="flex-grow bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none font-sans"
                          />
                        </div>
                        <div className="flex items-center gap-3">
                          <label className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#D2A454]/10 border border-[#D2A454]/40 hover:bg-[#D2A454]/20 text-[#D2A454] rounded-[1.25rem] font-sans font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer select-none">
                            {isUploadingGlobalAvatar ? (
                              <span className="flex items-center gap-1.5">
                                <span className="w-3.5 h-3.5 border-2 border-t-transparent border-[#D2A454] rounded-full animate-spin"></span>
                                Subiendo...
                              </span>
                            ) : (
                              <span>📷 Subir Foto de Anfitrión</span>
                            )}
                            <input type="file" accept="image/*" onChange={handleGlobalAvatarUpload} disabled={isUploadingGlobalAvatar} className="hidden" />
                          </label>
                          {uploadError && <span className="font-mono text-[8px] text-red-400 italic">{uploadError}</span>}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#D2A454]/10 flex gap-4">
                    <button
                      onClick={handleSaveGlobalHost}
                      className="flex-grow py-4 bg-[#D2A454] hover:bg-[#c59846] text-[#081624] rounded-[1.25rem] font-sans font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md shadow-[#D2A454]/10 cursor-pointer"
                    >
                      GUARDAR PERFIL DE ANFITRIÓN GLOBAL ➔
                    </button>
                  </div>
                </div>

                {/* Previsualización en tiempo real */}
                <div className="lg:col-span-5 bg-[#020F1A]/50 p-6 rounded-2xl border border-white/5 relative flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-[#D2A454]/5 rounded-full filter blur-3xl pointer-events-none" />
                  
                  <div className="space-y-6 flex-grow flex flex-col justify-between text-left">
                    <div>
                      <span className="font-mono text-[8px] tracking-[0.2em] text-[#D2A454] font-bold block mb-4 uppercase">Live Preview (Web Huéspedes)</span>
                      
                      <div className="bg-[#050c14] border border-[#112435] rounded-3xl p-6 space-y-5 shadow-inner">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#D2A454] shrink-0 bg-black shadow-md">
                            {globalHostAvatar ? (
                              <img src={globalHostAvatar} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-stone-900 animate-pulse" />
                            )}
                          </div>
                          <div>
                            <h4 className="font-serif text-base font-bold text-white tracking-wide">{globalHostName || 'Nombre del Anfitrión'}</h4>
                            <span className="font-mono text-[9px] text-[#D2A454] tracking-wider uppercase bg-[#D2A454]/10 border border-[#D2A454]/20 px-2 py-0.5 rounded mt-1 inline-block">
                              {globalHostYears || '1 Año Preservando'}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2 text-xs">
                          <span className="font-mono text-[8px] text-stone-500 uppercase block font-bold">Filosofía Vital</span>
                          <p className="font-sans text-[11px] text-stone-300 italic leading-relaxed">
                            "{globalHostPhilosophy || 'Escribe tu filosofía de preservación territorial...'}"
                          </p>
                        </div>

                        {globalHostPhone && (
                          <div className="space-y-2 text-xs border-t border-white/5 pt-4">
                            <span className="font-mono text-[8px] text-stone-500 uppercase block font-bold">Teléfono / WhatsApp</span>
                            <p className="font-mono text-[11px] text-stone-300">
                              📞 {globalHostPhone}
                            </p>
                          </div>
                        )}

                        <div className="border-t border-white/5 pt-4 flex items-center gap-2">
                          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                          <span className="font-mono text-[8px] tracking-widest text-emerald-400 uppercase font-bold">
                            CUSTODIA RESPONSABLE • SELLO COSTA LUCERO
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#1C180E] p-4 rounded-2xl border border-[#D2A454]/20 flex items-start gap-3 mt-4">
                      <Sparkles className="w-4 h-4 text-[#D2A454] shrink-0 mt-0.5" />
                      <p className="font-sans text-[9.5px] text-stone-300 leading-normal">
                        <strong>Efecto en Cascada:</strong> Todas las fichas sin anfitrión modificado se sintonizarán con esta tarjeta.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

          </div>
        </main>
      </div>

      {/* Footer */}
      <div className="h-9 shrink-0 border-t border-white/5 bg-[#040C0A]/40 px-6 flex items-center justify-between text-[7px] font-mono text-stone-600 select-none">
        <span>COSTA LUCERO ADMIN PORTAL — ADMINISTRADOR ÚNICO</span>
        <span>P2P ENCRYPTED · SECURE CHANNEL</span>
      </div>

      {/* ── MODALS ── */}

      {/* CREAR/EDITAR FICHA DESCRIPTIVA MODAL */}
      <AnimatePresence>
        {showCreateFichaModal && (
          <div className="absolute inset-0 z-[1050] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
            <div className="absolute inset-0" onClick={() => setShowCreateFichaModal(false)} />
            <motion.div 
              className="bg-[#13304A] border-2 border-[#D2A454]/50 max-w-2xl w-full rounded-[2rem] p-8 relative z-10 shadow-2xl text-left flex flex-col" 
              style={{ maxHeight: '90vh' }}
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <button 
                type="button"
                onClick={() => setShowCreateFichaModal(false)} 
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-black/30 text-[#D2A454] hover:bg-[#D2A454] hover:text-[#081624] border border-[#D2A454]/10 flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-[#D2A454]/10">
                <Sparkles className="w-5 h-5 text-[#D2A454]" />
                <h3 className="font-serif text-base font-medium tracking-[0.15em] text-white uppercase">
                  {configSubTab === 'fichas' 
                    ? (isCreating ? 'Agregar Nueva Ficha' : 'Editar Ficha Descriptiva')
                    : (isCreating ? 'Agregar Vídeo al Feed' : 'Editar Vídeo del Feed')
                  }
                </h3>
              </div>

              <div className="flex-1 overflow-y-auto space-y-6 pr-1 custom-scrollbar">
                {configSubTab === 'fichas' ? (
                  /* Formulario de Ficha */
                  <div className="space-y-5">
                    {/* SELECTOR DE GÉNERO */}
                    <div>
                      <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Categoría (Género de Ficha)</label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {(['hospedaje', 'restaurante', 'atractivo', 'producto', 'ruta'] as const).map(g => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setEditGenre(g)}
                            className={`py-2.5 px-1 rounded-[1rem] text-[8.5px] font-mono tracking-wider uppercase border transition-all cursor-pointer text-center ${
                              editGenre === g
                                ? 'bg-[#D2A454]/10 border-[#D2A454] text-[#D2A454] shadow-md shadow-[#D2A454]/5 font-bold'
                                : 'bg-[#050c14] border-[#112435] text-stone-400 hover:bg-black/40 hover:text-stone-200'
                            }`}
                          >
                            {g === 'hospedaje' ? '🏨 Hospedaje' : g === 'restaurante' ? '🍽️ Comer' : g === 'atractivo' ? '🏔️ Atractivo' : g === 'producto' ? '🛍️ Producto' : '🗺️ Ruta'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Título o Nombre Primario</label>
                        <input type="text" value={editTitle} onChange={e => setEditTitle(e.target.value)} className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none transition-all shadow-inner font-serif placeholder-stone-500" placeholder="Ej: Domo Abisal" />
                      </div>
                      <div>
                        <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Subtítulo / Lema de Ficha</label>
                        <input type="text" value={editSubtitle} onChange={e => setEditSubtitle(e.target.value)} className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none transition-all shadow-inner font-sans placeholder-stone-500" placeholder="Ej: Lujo biófilo sobre los fiordos..." />
                      </div>
                      <div>
                        <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Tarifa de Coexistencia</label>
                        <input type="text" value={editPrice} onChange={e => setEditPrice(e.target.value)} className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none transition-all shadow-inner font-mono placeholder-stone-500" placeholder="Ej: $400 USD / noche" />
                      </div>

                      {/* Checkbox de control de ubicación en el mapa */}
                      <div className="flex items-center gap-3 sm:col-span-2 py-2 border-y border-white/5 my-2">
                        <input
                          type="checkbox"
                          id="editHasMapLocation"
                          checked={editHasMapLocation}
                          onChange={e => {
                            const val = e.target.checked;
                            setEditHasMapLocation(val);
                            if (!val) {
                              setEditLocation('Costa Lucero');
                              setEditLat(0);
                              setEditLng(0);
                            }
                          }}
                          className="w-4 h-4 rounded border-[#112435] bg-[#050c14] text-[#D2A454] focus:ring-0 focus:ring-offset-0 cursor-pointer"
                        />
                        <label htmlFor="editHasMapLocation" className="font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase font-bold cursor-pointer select-none">
                          ¿Tiene Ubicación Específica / Mapa?
                        </label>
                      </div>

                      {editHasMapLocation && (
                        <>
                          <div className="sm:col-span-3 bg-black/20 p-4 rounded-[1.25rem] border border-[#112435] space-y-3 mb-2">
                            <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase font-bold">Buscador Geográfico Regional (OSM Nominatim)</label>
                            <div className="flex gap-2">
                              <input 
                                type="text" 
                                value={mapSearchQuery} 
                                onChange={e => setMapSearchQuery(e.target.value)} 
                                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleMapSearch(); } }}
                                placeholder="Escribe un lugar (Ej: Veracruz, México o Oaxaca...)" 
                                className="flex-1 bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white placeholder-stone-500 focus:outline-none transition-all font-sans" 
                              />
                              <button 
                                type="button" 
                                onClick={handleMapSearch} 
                                disabled={isSearchingMap}
                                className="px-5 bg-[#D2A454] hover:bg-[#c59846] text-[#081624] rounded-[1.25rem] font-sans font-bold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50"
                              >
                                {isSearchingMap ? 'Buscando...' : 'Buscar'}
                              </button>
                            </div>
                            
                            {mapSearchResults.length > 0 && (
                              <div className="max-h-36 overflow-y-auto bg-[#050c14] border border-[#112435] rounded-xl p-2.5 space-y-1 custom-scrollbar">
                                {mapSearchResults.map((res: any, idx) => (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => handleSelectSearchResult(res)}
                                    className="w-full text-left text-[10px] text-stone-300 hover:text-[#D2A454] hover:bg-white/5 px-2.5 py-1.5 rounded transition-all truncate block"
                                  >
                                    📍 {res.display_name} ({parseFloat(res.lat).toFixed(4)}, {parseFloat(res.lon).toFixed(4)})
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          <div>
                            <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Ubicación Territorial</label>
                            <input type="text" value={editLocation} onChange={e => setEditLocation(e.target.value)} className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none transition-all shadow-inner font-sans placeholder-stone-500" placeholder="Ej: Patagonia, Chile" />
                          </div>
                          <div>
                            <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Latitud Geográfica</label>
                            <input type="number" step="any" value={editLat} onChange={e => setEditLat(parseFloat(e.target.value) || 0)} placeholder="Ej: -46.60" className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none transition-all shadow-inner font-mono placeholder-stone-500" />
                          </div>
                          <div>
                            <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Longitud Geográfica</label>
                            <input type="number" step="any" value={editLng} onChange={e => setEditLng(parseFloat(e.target.value) || 0)} placeholder="Ej: -74.15" className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none transition-all shadow-inner font-mono placeholder-stone-500" />
                          </div>
                        </>
                      )}
                    </div>
                    
                    <div>
                      <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Vídeo Inicial / Presentación (Reel)</label>
                      <div className="space-y-2">
                        <input type="text" value={editVideoUrl} onChange={e => setEditVideoUrl(e.target.value)} placeholder="Ej: https://assets.mixkit.co/videos/preview/..." className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-stone-200 focus:outline-none transition-all shadow-inner font-sans placeholder-stone-500" />
                        
                        <div className="flex items-center gap-3">
                          <label className="flex items-center justify-center gap-2 px-5 py-3 bg-[#D2A454]/10 border border-[#D2A454]/40 hover:bg-[#D2A454]/20 text-[#D2A454] rounded-[1.25rem] font-sans font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer select-none">
                            {isUploadingVideo ? (
                              <span className="flex items-center gap-1.5">
                                <span className="w-3.5 h-3.5 border-2 border-t-transparent border-[#D2A454] rounded-full animate-spin"></span>
                                Procesando en Supabase Storage...
                              </span>
                            ) : (
                              <>
                                <span>🎥 Subir Reel Local (Máx 8MB)</span>
                              </>
                            )}
                            <input type="file" accept="video/*" onChange={handleVideoUpload} disabled={isUploadingVideo} className="hidden" />
                          </label>
                          {editVideoUrl && (
                            <span className="font-mono text-[8px] text-stone-500 italic truncate max-w-xs">Vídeo cargado correctamente.</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Gancho Sensorial Corto</label>
                      <textarea value={editGancho} onChange={e => setEditGancho(e.target.value)} className="w-full h-24 bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-stone-200 focus:outline-none resize-none leading-relaxed transition-all shadow-inner font-sans placeholder-stone-500" placeholder="Detalles sobre aromas, texturas, sonidos y sensaciones únicas..." />
                    </div>

                    <div>
                      <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Descripción Detallada (Párrafos, presiona Enter para separar)</label>
                      <textarea 
                        value={editBodyNarrativeText} 
                        onChange={e => setEditBodyNarrativeText(e.target.value)} 
                        rows={6}
                        className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-stone-200 focus:outline-none resize-none leading-relaxed transition-all shadow-inner font-sans placeholder-stone-500" 
                        placeholder="Escribe la narrativa detallada de la experiencia..." 
                      />
                    </div>

                    {/* Galería de imágenes */}
                    <div>
                      <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Galería de Imágenes</label>
                      <div className="space-y-2.5">
                        <div className="flex gap-2">
                          <input type="text" value={newImageUrl} onChange={e => setNewImageUrl(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (newImageUrl.trim()) { setEditImageUrls(img => [...img, newImageUrl.trim()]); setNewImageUrl(''); } } }} placeholder="Ingresa URL de imagen y presiona +" className="flex-1 bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white placeholder-stone-500 focus:outline-none transition-all font-sans" />
                          <button type="button" onClick={() => { if (newImageUrl.trim()) { setEditImageUrls(img => [...img, newImageUrl.trim()]); setNewImageUrl(''); } }} className="px-5 bg-[#D2A454] hover:bg-[#c59846] text-[#081624] rounded-[1.25rem] font-sans font-bold text-xs uppercase tracking-wider transition-all cursor-pointer">＋</button>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <label className="flex items-center justify-center gap-2 px-5 py-3 bg-[#D2A454]/10 border border-[#D2A454]/40 hover:bg-[#D2A454]/20 text-[#D2A454] rounded-[1.25rem] font-sans font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer select-none">
                            {isUploadingImage ? (
                              <span className="flex items-center gap-1.5">
                                <span className="w-3.5 h-3.5 border-2 border-t-transparent border-[#D2A454] rounded-full animate-spin"></span>
                                Subiendo a Supabase Storage...
                              </span>
                            ) : (
                              <span>📷 Subir Imagen Local (Máx 8MB)</span>
                            )}
                            <input type="file" accept="image/*" onChange={handleImageUpload} disabled={isUploadingImage} className="hidden" />
                          </label>
                          {uploadError && (
                            <span className="font-mono text-[8px] text-red-400 italic">{uploadError}</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 mt-3">
                        {editImageUrls.map((url, idx) => (
                          <div key={idx} className="relative aspect-video rounded-xl overflow-hidden border border-white/10 bg-black group/img">
                            <img src={url} alt="Miniatura" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setEditImageUrls(prev => prev.filter((_, i) => i !== idx))}
                              className="absolute top-1 right-1 w-5 h-5 bg-black/70 hover:bg-red-600 rounded-full flex items-center justify-center text-xs font-bold text-white transition-colors cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Los 3 Destacados Principales */}
                    <div className="pt-4 border-t border-[#D2A454]/10 space-y-4">
                      <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-1 font-bold border-l-2 border-[#D2A454] pl-2 text-left">
                        Los 3 Destacados Principales (Fila de Iconos)
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-black/20 p-5 rounded-2xl border border-white/5">
                        {[0, 1, 2].map((idx) => {
                          const dest = editDestacados[idx] || { icon: 'Home', label: '', desc: '' };
                          return (
                            <div key={idx} className="space-y-2.5 text-left">
                              <div>
                                <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Seleccionar Plantilla / Icono</label>
                                <select
                                  value={dest.label || ""}
                                  onChange={(e) => {
                                    const selectedVal = e.target.value;
                                    const next = [...editDestacados];
                                    
                                    const opts = [
                                      { icon: 'Utensils', label: 'Cocina', desc: 'Cocina equipada para preparar alimentos' },
                                      { icon: 'Snowflake', label: 'Refrigerador', desc: 'Refrigerador para conservar alimentos y bebidas' },
                                      { icon: 'Snowflake', label: 'Clima', desc: 'Aire acondicionado / calefacción' },
                                      { icon: 'Navigation', label: 'Estacionamiento', desc: 'Cajón de estacionamiento exclusivo y seguro' },
                                      { icon: 'Bed', label: 'Hamacas', desc: 'Hamacas para descansar al aire libre' },
                                      { icon: 'Home', label: 'Terraza', desc: 'Terraza privada con vista exterior' },
                                      { icon: 'Trees', label: 'Área de camping', desc: 'Zona segura y nivelada para acampar' },
                                      { icon: 'Compass', label: 'Área de pesca', desc: 'Acceso a muelle o zona de pesca' },
                                      { icon: 'Droplets', label: 'Alberca', desc: 'Alberca climatizada para uso de los huéspedes' },
                                      { icon: 'Droplets', label: 'Alberca natural', desc: 'Cuerpo de agua natural apto para nadar' },
                                      { icon: 'Sun', label: 'Playa', desc: 'Acceso directo o cercanía inmediata a la playa' },
                                      { icon: 'Wind', label: 'Ventilador', desc: 'Ventilador de techo o pedestal' },
                                      { icon: 'Flame', label: 'Fogata', desc: 'Área designada para fogatas nocturnas' },
                                      { icon: 'Flame', label: 'Asadores', desc: 'Asador o parrilla para barbacoas al aire libre' },
                                      { icon: 'Coffee', label: 'Restaurante', desc: 'Servicio de restaurante o cafetería en el lugar' },
                                      { icon: 'Compass', label: 'Actividades', desc: 'Actividades recreativas y de aventura programadas' },
                                      { icon: 'Sparkles', label: 'Cenas románticas', desc: 'Servicio exclusivo de cena romántica bajo reserva' },
                                      { icon: 'Users', label: 'Salón de eventos', desc: 'Espacio adaptado para reuniones y eventos' },
                                      { icon: 'Camera', label: 'Vista panorámica', desc: 'Vistas panorámicas excepcionales del entorno natural' },
                                      { icon: 'Droplets', label: 'Agua caliente', desc: 'Servicio de agua caliente continuo en duchas' },
                                      { icon: 'Bath', label: 'Jacuzzi', desc: 'Tina de hidromasaje / Jacuzzi privado o compartido' }
                                    ];

                                    const found = opts.find(o => o.label === selectedVal);
                                    if (found) {
                                      next[idx] = { 
                                        icon: found.icon, 
                                        label: found.label, 
                                        desc: found.desc 
                                      };
                                    } else {
                                      next[idx] = { ...dest, label: selectedVal };
                                    }
                                    setEditDestacados(next);
                                  }}
                                  className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                                >
                                  <option value="">-- Selecciona una Amenidad Destacada --</option>
                                  <option value="Cocina">🍳 Cocina</option>
                                  <option value="Refrigerador">🧊 Refrigerador</option>
                                  <option value="Clima">❄️ Clima / Aire Acondicionado</option>
                                  <option value="Estacionamiento">🚗 Estacionamiento</option>
                                  <option value="Hamacas">🕸️ Hamacas</option>
                                  <option value="Terraza">🪵 Terraza</option>
                                  <option value="Área de camping">⛺ Área de camping</option>
                                  <option value="Área de pesca">🎣 Área de pesca</option>
                                  <option value="Alberca">🏊 Alberca</option>
                                  <option value="Alberca natural">🏞️ Alberca natural</option>
                                  <option value="Playa">🏖️ Playa</option>
                                  <option value="Ventilador">🌀 Ventilador</option>
                                  <option value="Fogata">🔥 Fogata</option>
                                  <option value="Asadores">🥩 Asadores</option>
                                  <option value="Restaurante">🍽️ Restaurante</option>
                                  <option value="Actividades">🚴 Actividades</option>
                                  <option value="Cenas románticas">🕯️ Cenas románticas</option>
                                  <option value="Salón de eventos">🏛️ Salón de eventos</option>
                                  <option value="Vista panorámica">🌅 Vista panorámica</option>
                                  <option value="Agua caliente">♨️ Agua caliente</option>
                                  <option value="Jacuzzi">🛁 Jacuzzi</option>
                                </select>
                              </div>

                              <div>
                                <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Etiqueta / Título</label>
                                  <input
                                    type="text"
                                    value={dest.label}
                                    onChange={(e) => {
                                      const next = [...editDestacados];
                                      next[idx] = { ...dest, label: e.target.value };
                                      setEditDestacados(next);
                                    }}
                                    placeholder="Ej: Terraza Privada"
                                    className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none placeholder-stone-600"
                                  />
                              </div>

                              <div>
                                <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Descripción</label>
                                <input
                                  type="text"
                                  value={dest.desc}
                                  onChange={(e) => {
                                    const next = [...editDestacados];
                                    next[idx] = { ...dest, desc: e.target.value };
                                    setEditDestacados(next);
                                  }}
                                  placeholder="Ej: Espacio exterior..."
                                  className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-xl px-3 py-2 text-[10px] text-stone-200 focus:outline-none placeholder-stone-600"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* SECCIÓN CONDICIONAL SEGÚN GÉNERO */}
                    <div className="pt-5 border-t border-[#D2A454]/10 space-y-5">
                      {/* GÉNERO: HOSPEDAJE */}
                      {editGenre === 'hospedaje' && (
                        <div className="space-y-4">
                          <h4 className="font-serif text-xs text-white tracking-[0.1em] uppercase font-bold border-l-2 border-[#D2A454] pl-2.5 mb-3">Parámetros de Hospedaje</h4>
                          
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Capacidad</label>
                              <input type="text" value={editStats.capacity || ''} onChange={e => setEditStats(s => ({ ...s, capacity: e.target.value }))} placeholder="Ej: 2 Huéspedes" className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none" />
                            </div>
                            <div>
                              <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Habitaciones</label>
                              <input type="text" value={editStats.rooms || ''} onChange={e => setEditStats(s => ({ ...s, rooms: e.target.value }))} placeholder="Ej: 1 Habitación" className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none" />
                            </div>
                            <div>
                              <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Camas</label>
                              <input type="text" value={editStats.beds || ''} onChange={e => setEditStats(s => ({ ...s, beds: e.target.value }))} placeholder="Ej: 1 Cama" className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none" />
                            </div>
                            <div>
                              <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Noches Mínimas</label>
                              <input type="text" value={editStats.minNights || ''} onChange={e => setEditStats(s => ({ ...s, minNights: e.target.value }))} placeholder="Ej: 2 noches mínimas" className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none" />
                            </div>
                          </div>

                          <div>
                            <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-2 font-bold">Servicios / Puntos Destacados (Highlights)</label>
                            <div className="flex gap-2">
                              <input type="text" value={newHighlight} onChange={e => setNewHighlight(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (newHighlight.trim()) { setEditHighlights(h => [...h, newHighlight.trim()]); setNewHighlight(''); } } }} placeholder="Ej: Tina Volcánica" className="flex-1 bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none" />
                              <button type="button" onClick={() => { if (newHighlight.trim()) { setEditHighlights(h => [...h, newHighlight.trim()]); setNewHighlight(''); } }} className="px-5 bg-[#D2A454] hover:bg-[#c59846] text-[#081624] rounded-[1.25rem] font-sans font-bold text-xs uppercase transition-colors cursor-pointer">＋</button>
                            </div>
                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                              {editHighlights.length === 0 ? (
                                <span className="font-mono text-[8px] text-stone-500 italic">No hay destaques configurados.</span>
                              ) : (
                                editHighlights.map((hl, i) => (
                                  <div key={i} className="flex items-center gap-1.5 bg-[#D2A454]/10 border border-[#D2A454]/30 rounded-xl px-3 py-1.5 text-[9px] font-mono text-[#D2A454]">
                                    <span>{hl}</span>
                                    <button type="button" onClick={() => setEditHighlights(prev => prev.filter((_, idx) => idx !== i))} className="hover:text-white font-bold select-none cursor-pointer">×</button>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>

                          {/* Configuración de Amenidades Estilo Airbnb */}
                          <div className="border-t border-[#D2A454]/10 pt-4 space-y-4">
                            <h5 className="font-serif text-[10px] text-white tracking-[0.1em] uppercase font-bold border-l border-[#D2A454] pl-2 mb-2 text-left">Amenidades del Hospedaje</h5>
                            
                            {/* Airbnb Quick Select Grid */}
                            <div className="text-left mb-4">
                              <span className="block font-mono text-[7.5px] text-[#D2A454] uppercase tracking-wider mb-2 font-bold">Selección Rápida (Estilo Airbnb)</span>
                              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                                {[
                                  { iconName: 'Camera', title: 'Mirador Panorámico', description: 'Área optimizada para fotografía y avistamiento', emoji: '📷' }
                                ].map((item) => {
                                  const isSelected = editAmenities.some(am => am.iconName === item.iconName);
                                  return (
                                    <button
                                      key={item.iconName}
                                      type="button"
                                      onClick={() => {
                                        if (isSelected) {
                                          setEditAmenities(prev => prev.filter(am => am.iconName !== item.iconName));
                                        } else {
                                          setEditAmenities(prev => [...prev, {
                                            iconName: item.iconName,
                                            title: item.title,
                                            description: item.description
                                          }]);
                                        }
                                      }}
                                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-[10px] font-sans font-medium text-left transition-all cursor-pointer ${
                                        isSelected 
                                          ? 'bg-[#D2A454]/10 border-[#D2A454] text-[#D2A454] shadow-[0_0_10px_rgba(210,164,84,0.15)]' 
                                          : 'bg-[#050c14] border-[#112435] text-stone-400 hover:text-white hover:border-stone-600'
                                      }`}
                                    >
                                      <span className="text-sm select-none">{item.emoji}</span>
                                      <span className="truncate">{item.title}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="w-full h-px bg-white/5 my-2" />

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div className="sm:col-span-1 text-left">
                                <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">O agregar Amenidad personalizada</label>
                                <select 
                                  value={newAmenityIcon} 
                                  onChange={e => setNewAmenityIcon(e.target.value)} 
                                  className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-4 py-3.5 text-xs text-white focus:outline-none"
                                >
                                  <option value="Wifi">📶 Wifi</option>
                                  <option value="Coffee">☕ Café / Desayuno</option>
                                  <option value="Flame">🔥 Fuego / Chimenea</option>
                                  <option value="Snowflake">❄️ Aire Acondicionado</option>
                                  <option value="Bath">🛁 Tina / Baño</option>
                                  <option value="Tv">📺 Televisor</option>
                                  <option value="Utensils">🍽️ Cocina / Vajilla</option>
                                  <option value="Home">🏠 Espacio Privado</option>
                                  <option value="Droplets">💧 Vertientes / Agua</option>
                                  <option value="Trees">🌳 Jardín / Bosque</option>
                                  <option value="Wind">💨 Ventilación / Brisa</option>
                                  <option value="Leaf">🍃 Huerta / Naturaleza</option>
                                  <option value="Sparkles">✨ Servicio Premium</option>
                                  <option value="Lock">🔒 Caja Fuerte / Acceso</option>
                                  <option value="Camera">📷 Vista Panorámica</option>
                                  <option value="Heart">🐾 Se admiten mascotas</option>
                                </select>
                              </div>
                              
                              <div className="sm:col-span-2 text-left">
                                <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Nombre de la Amenidad</label>
                                <input 
                                  type="text" 
                                  value={newAmenityTitle} 
                                  onChange={e => setNewAmenityTitle(e.target.value)} 
                                  placeholder="Ej: Conexión Wifi Satelital" 
                                  className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none" 
                                />
                              </div>
                              
                              <div className="sm:col-span-3 text-left">
                                <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Descripción de la Amenidad</label>
                                <div className="flex gap-2">
                                  <input 
                                    type="text" 
                                    value={newAmenityDesc} 
                                    onChange={e => setNewAmenityDesc(e.target.value)} 
                                    placeholder="Ej: Acceso de alta velocidad a 150 Mbps en todo el templo." 
                                    className="flex-grow bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none" 
                                  />
                                  <button 
                                    type="button" 
                                    onClick={() => {
                                      if (newAmenityTitle.trim()) {
                                        setEditAmenities(prev => [...prev, {
                                          iconName: newAmenityIcon,
                                          title: newAmenityTitle.trim(),
                                          description: newAmenityDesc.trim()
                                        }]);
                                        setNewAmenityTitle('');
                                        setNewAmenityDesc('');
                                      }
                                    }} 
                                    className="px-5 bg-[#D2A454] hover:bg-[#c59846] text-[#081624] rounded-[1.25rem] font-sans font-bold text-xs uppercase transition-colors cursor-pointer"
                                  >
                                    ＋
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* Lista de amenidades añadidas */}
                            <div className="space-y-2.5 mt-2">
                              {editAmenities.length === 0 ? (
                                <span className="font-mono text-[8px] text-stone-500 italic block text-left">No hay amenidades agregadas.</span>
                              ) : (
                                <div className="grid grid-cols-1 gap-2.5">
                                  {editAmenities.map((am, amIdx) => (
                                    <div key={amIdx} className="bg-black/35 border border-[#112435] rounded-2xl p-4 flex justify-between items-center text-left relative group">
                                      <div className="flex items-center gap-3">
                                        <span className="text-[#D2A454] text-base">
                                          {am.iconName === 'Wifi' ? '📶' : 
                                           am.iconName === 'Coffee' ? '☕' : 
                                           am.iconName === 'Flame' ? '🔥' : 
                                           am.iconName === 'Snowflake' ? '❄️' : 
                                           am.iconName === 'Bath' ? '🛁' : 
                                           am.iconName === 'Tv' ? '📺' : 
                                           am.iconName === 'Utensils' ? '🍽️' : 
                                           am.iconName === 'Home' ? '🏠' : 
                                           am.iconName === 'Droplets' ? '💧' : 
                                           am.iconName === 'Trees' ? '🌳' : 
                                           am.iconName === 'Wind' ? '💨' : 
                                           am.iconName === 'Leaf' ? '🍃' : 
                                           am.iconName === 'Sparkles' ? '✨' : 
                                           am.iconName === 'Lock' ? '🔒' : 
                                           am.iconName === 'Camera' ? '📷' : 
                                           am.iconName === 'Heart' ? '🐾' : '✨'}
                                        </span>
                                        <div>
                                          <h6 className="font-serif text-xs font-bold text-white uppercase tracking-wide">{am.title}</h6>
                                          <p className="font-sans text-[10px] text-stone-400 font-light mt-0.5">{am.description}</p>
                                        </div>
                                      </div>
                                      <button 
                                        type="button" 
                                        onClick={() => setEditAmenities(prev => prev.filter((_, idx) => idx !== amIdx))} 
                                        className="w-6 h-6 rounded-lg bg-black/45 border border-white/10 text-stone-400 hover:text-red-400 hover:border-red-500/40 flex items-center justify-center transition-all cursor-pointer"
                                        title="Eliminar amenidad"
                                      >
                                        ×
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Detalles de Alojamiento y Reglas Sensoriales */}
                          <div className="border-t border-[#D2A454]/10 pt-4 space-y-4 text-left">
                            <h5 className="font-serif text-[10px] text-white tracking-[0.1em] uppercase font-bold border-l border-[#D2A454] pl-2 mb-2">Detalles y Reglas de Hospedaje</h5>
                            
                            <div className="space-y-3">
                              <div>
                                <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1.5 font-bold">Detalles de Alojamiento (Uno por línea)</label>
                                <textarea
                                  value={editHospedajeSpecsText}
                                  onChange={e => setEditHospedajeSpecsText(e.target.value)}
                                  placeholder="Ej: Check-in: 15:00 - 19:00 hrs&#10;Check-out: 11:00 hrs"
                                  rows={4}
                                  className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none font-mono"
                                />
                              </div>
                              
                              <div>
                                <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1.5 font-bold">Reglas Sensoriales (Una por línea)</label>
                                <textarea
                                  value={editHospedajeRulesText}
                                  onChange={e => setEditHospedajeRulesText(e.target.value)}
                                  placeholder="Ej: Prohibido amplificadores de sonido externos&#10;Sugerencia estricta de jabones biodegradables"
                                  rows={4}
                                  className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none font-mono"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* GÉNERO: RESTAURANTE */}
                      {editGenre === 'restaurante' && (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between mb-3 border-l-2 border-[#D2A454] pl-2.5">
                            <h4 className="font-serif text-xs text-white tracking-[0.1em] uppercase font-bold">Menú Gastronómico (Donde Comer)</h4>
                            <button
                              type="button"
                              onClick={() => setEditMenu(m => [...m, { name: '', price: '', description: '', ingredients: [] }])}
                              className="py-1.5 px-3.5 bg-[#D2A454]/15 border border-[#D2A454]/40 text-[#D2A454] hover:bg-[#D2A454] hover:text-[#081624] rounded-xl font-mono text-[8.5px] uppercase font-bold tracking-wider transition-all cursor-pointer"
                            >
                              ＋ Agregar Plato
                            </button>
                          </div>

                          <div className="space-y-3 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
                            {editMenu.length === 0 ? (
                              <div className="text-center py-6 bg-black/10 border border-dashed border-[#112435] rounded-2xl">
                                <span className="font-mono text-[9px] text-stone-500 italic block">Menú vacío. Añade platos para empezar.</span>
                              </div>
                            ) : (
                              editMenu.map((item, index) => (
                                <div key={index} className="bg-black/35 border border-[#112435] rounded-2xl p-5 space-y-3 relative">
                                  <button
                                    type="button"
                                    onClick={() => setEditMenu(prev => prev.filter((_, idx) => idx !== index))}
                                    className="absolute top-3 right-3 text-stone-500 hover:text-red-400 transition-colors p-1 cursor-pointer"
                                    title="Eliminar plato"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                  
                                  <div className="grid grid-cols-3 gap-3">
                                    <div className="col-span-2">
                                      <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Nombre del Plato</label>
                                      <input type="text" value={item.name} onChange={e => {
                                        const next = [...editMenu];
                                        next[index].name = e.target.value;
                                        setEditMenu(next);
                                      }} placeholder="Ej: Ceviche de Coco" className="w-full bg-[#050c14] border border-[#112435] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D2A454]" />
                                    </div>
                                    <div>
                                      <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Tarifa/Precio</label>
                                      <input type="text" value={item.price} onChange={e => {
                                        const next = [...editMenu];
                                        next[index].price = e.target.value;
                                        setEditMenu(next);
                                      }} placeholder="Ej: $12 USD" className="w-full bg-[#050c14] border border-[#112435] rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#D2A454]" />
                                    </div>
                                  </div>

                                  <div>
                                    <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Descripción del Plato</label>
                                    <input type="text" value={item.description} onChange={e => {
                                      const next = [...editMenu];
                                      next[index].description = e.target.value;
                                      setEditMenu(next);
                                    }} placeholder="Ej: Pescado de roca fresco marinado en limón con texturas..." className="w-full bg-[#050c14] border border-[#112435] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D2A454]" />
                                  </div>

                                  <div>
                                    <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Ingredientes (Separados por comas)</label>
                                    <input type="text" value={item.ingredients.join(', ')} onChange={e => {
                                      const next = [...editMenu];
                                      next[index].ingredients = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                                      setEditMenu(next);
                                    }} placeholder="Ej: coco fresco, limón, cebolla morada, cilantro" className="w-full bg-[#050c14] border border-[#112435] rounded-xl px-3 py-2 text-xs text-stone-200 focus:outline-none focus:border-[#D2A454]" />
                                  </div>
                                </div>
                              ))
                            )}
                          </div>

                          {/* Prácticas Bioclimáticas en Cocina */}
                          <div className="border-t border-[#D2A454]/10 pt-4 space-y-4 text-left">
                            <h5 className="font-serif text-[10px] text-white tracking-[0.1em] uppercase font-bold border-l border-[#D2A454] pl-2 mb-2">Prácticas Bioclimáticas en Cocina</h5>
                            <div>
                              <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1.5 font-bold">Nota de Filosofía Gastronómica y Sostenibilidad</label>
                              <textarea
                                value={editRestauranteSpecs}
                                onChange={e => setEditRestauranteSpecs(e.target.value)}
                                placeholder="Ej: Nuestras cocciones se ejecutan utilizando leña de poda controlada y carbón vegetal de descarte..."
                                rows={4}
                                className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* GÉNERO: ATRACTIVO */}
                      {editGenre === 'atractivo' && (
                        <div className="space-y-4">
                          <h4 className="font-serif text-xs text-white tracking-[0.1em] uppercase font-bold border-l-2 border-[#D2A454] pl-2.5 mb-3">Detalles del Atractivo (Playa, Río, Montaña)</h4>
                          
                          {/* Qué contiene */}
                          <div className="bg-black/25 border border-[#112435] p-5 rounded-2xl space-y-3">
                            <label className="block font-mono text-[8px] tracking-[0.1em] text-[#D2A454] uppercase font-bold">¿Qué contiene este Atractivo?</label>
                            <div className="flex gap-2">
                              <input type="text" value={newQueContiene} onChange={e => setNewQueContiene(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (newQueContiene.trim()) { setEditAtractivoDetails(d => ({ ...d, queContiene: [...d.queContiene, newQueContiene.trim()] })); setNewQueContiene(''); } } }} placeholder="Ej: Cascada de 15 metros, pozas naturales" className="flex-1 bg-[#050c14] border border-[#112435] rounded-xl px-3 py-2 text-xs text-white focus:outline-none" />
                              <button type="button" onClick={() => { if (newQueContiene.trim()) { setEditAtractivoDetails(d => ({ ...d, queContiene: [...d.queContiene, newQueContiene.trim()] })); setNewQueContiene(''); } }} className="px-3 bg-[#D2A454]/20 border border-[#D2A454]/40 text-[#D2A454] hover:bg-[#D2A454] hover:text-[#081624] rounded-lg font-mono text-[9px] cursor-pointer">＋</button>
                            </div>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {editAtractivoDetails.queContiene.map((item, i) => (
                                <span key={i} className="inline-flex items-center gap-1.5 bg-[#D2A454]/10 border border-[#D2A454]/30 rounded-xl px-3 py-1 text-[9px] font-mono text-[#D2A454]">
                                  {item}
                                  <button type="button" onClick={() => setEditAtractivoDetails(d => ({ ...d, queContiene: d.queContiene.filter((_, idx) => idx !== i) }))} className="hover:text-white font-bold cursor-pointer">×</button>
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Cómo llegar */}
                          <div className="bg-black/25 border border-[#112435] p-5 rounded-2xl space-y-3">
                            <label className="block font-mono text-[8px] tracking-[0.1em] text-[#D2A454] uppercase font-bold">Instrucciones de Ruta / Cómo llegar</label>
                            <div className="flex gap-2">
                              <input type="text" value={newComoLlegar} onChange={e => setNewComoLlegar(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (newComoLlegar.trim()) { setEditAtractivoDetails(d => ({ ...d, comoLlegarSteps: [...d.comoLlegarSteps, newComoLlegar.trim()] })); setNewComoLlegar(''); } } }} placeholder="Ej: Camina 200m hacia el este desde el puente" className="flex-1 bg-[#050c14] border border-[#112435] rounded-xl px-3 py-2 text-xs text-white focus:outline-none" />
                              <button type="button" onClick={() => { if (newComoLlegar.trim()) { setEditAtractivoDetails(d => ({ ...d, comoLlegarSteps: [...d.comoLlegarSteps, newComoLlegar.trim()] })); setNewComoLlegar(''); } }} className="px-3 bg-[#D2A454]/20 border border-[#D2A454]/40 text-[#D2A454] hover:bg-[#D2A454] hover:text-[#081624] rounded-lg font-mono text-[9px] cursor-pointer">＋</button>
                            </div>
                            <div className="space-y-1.5 mt-2">
                              {editAtractivoDetails.comoLlegarSteps.map((step, i) => (
                                <div key={i} className="flex items-start gap-2 bg-black/25 p-2.5 border border-white/5 rounded-xl text-xs text-stone-200">
                                  <span className="font-mono text-[9px] text-[#D2A454] font-bold mt-0.5">{i + 1}.</span>
                                  <span className="flex-1 leading-relaxed">{step}</span>
                                  <button type="button" onClick={() => setEditAtractivoDetails(d => ({ ...d, comoLlegarSteps: d.comoLlegarSteps.filter((_, idx) => idx !== i) }))} className="text-stone-500 hover:text-red-400 font-bold cursor-pointer ml-1 select-none">×</button>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Sitios cercanos */}
                          <div className="bg-black/25 border border-[#112435] p-5 rounded-2xl space-y-3">
                            <label className="block font-mono text-[8px] tracking-[0.1em] text-[#D2A454] uppercase font-bold">Sitios o Servicios Cercanos</label>
                            <div className="flex gap-2">
                              <input type="text" value={newSitioCercano} onChange={e => setNewSitioCercano(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (newSitioCercano.trim()) { setEditAtractivoDetails(d => ({ ...d, sitiosCercanos: [...d.sitiosCercanos, newSitioCercano.trim()] })); setNewSitioCercano(''); } } }} placeholder="Ej: Alquiler de kayaks a 150 metros" className="flex-1 bg-[#050c14] border border-[#112435] rounded-xl px-3 py-2 text-xs text-white focus:outline-none" />
                              <button type="button" onClick={() => { if (newSitioCercano.trim()) { setEditAtractivoDetails(d => ({ ...d, sitiosCercanos: [...d.sitiosCercanos, newSitioCercano.trim()] })); setNewSitioCercano(''); } }} className="px-3 bg-[#D2A454]/20 border border-[#D2A454]/40 text-[#D2A454] hover:bg-[#D2A454] hover:text-[#081624] rounded-lg font-mono text-[9px] cursor-pointer">＋</button>
                            </div>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {editAtractivoDetails.sitiosCercanos.map((item, i) => (
                                <span key={i} className="inline-flex items-center gap-1.5 bg-[#D2A454]/10 border border-[#D2A454]/30 rounded-xl px-3 py-1 text-[9px] font-mono text-[#D2A454]">
                                  {item}
                                  <button type="button" onClick={() => setEditAtractivoDetails(d => ({ ...d, sitiosCercanos: d.sitiosCercanos.filter((_, idx) => idx !== i) }))} className="hover:text-white font-bold cursor-pointer">×</button>
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* GÉNERO: PRODUCTO */}
                      {editGenre === 'producto' && (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between mb-3 border-l-2 border-[#D2A454] pl-2.5">
                            <h4 className="font-serif text-xs text-white tracking-[0.1em] uppercase font-bold">Catálogo de Productos y Servicios Locales</h4>
                            <button
                              type="button"
                              onClick={() => setEditLocalProducts(p => [...p, { name: '', price: '', material: '', description: '', dimensions: '' }])}
                              className="py-1.5 px-3.5 bg-[#D2A454]/15 border border-[#D2A454]/40 text-[#D2A454] hover:bg-[#D2A454] hover:text-[#081624] rounded-xl font-mono text-[8.5px] uppercase font-bold tracking-wider transition-all cursor-pointer"
                            >
                              ＋ Agregar Producto
                            </button>
                          </div>

                          <div className="space-y-3 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
                            {editLocalProducts.length === 0 ? (
                              <div className="text-center py-6 bg-black/10 border border-dashed border-[#112435] rounded-2xl">
                                <span className="font-mono text-[9px] text-stone-500 italic block">No hay productos locales. Añade algunos para mostrar.</span>
                              </div>
                            ) : (
                              editLocalProducts.map((prod, index) => (
                                <div key={index} className="bg-black/35 border border-[#112435] rounded-2xl p-5 space-y-3 relative">
                                  <button
                                    type="button"
                                    onClick={() => setEditLocalProducts(prev => prev.filter((_, idx) => idx !== index))}
                                    className="absolute top-3 right-3 text-stone-500 hover:text-red-400 transition-colors p-1 cursor-pointer"
                                    title="Eliminar producto"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>

                                  <div className="grid grid-cols-3 gap-3">
                                    <div className="col-span-2">
                                      <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Nombre de Producto/Servicio</label>
                                      <input type="text" value={prod.name} onChange={e => {
                                        const next = [...editLocalProducts];
                                        next[index].name = e.target.value;
                                        setEditLocalProducts(next);
                                      }} placeholder="Ej: Jabón de Cacao Orgánico" className="w-full bg-[#050c14] border border-[#112435] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D2A454]" />
                                    </div>
                                    <div>
                                      <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Tarifa/Precio</label>
                                      <input type="text" value={prod.price} onChange={e => {
                                        const next = [...editLocalProducts];
                                        next[index].price = e.target.value;
                                        setEditLocalProducts(next);
                                      }} placeholder="Ej: $8 USD" className="w-full bg-[#050c14] border border-[#112435] rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#D2A454]" />
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-2 gap-3">
                                    <div>
                                      <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Material / Origen</label>
                                      <input type="text" value={prod.material} onChange={e => {
                                        const next = [...editLocalProducts];
                                        next[index].material = e.target.value;
                                        setEditLocalProducts(next);
                                      }} placeholder="Ej: Cacao puro, aceite de coco" className="w-full bg-[#050c14] border border-[#112435] rounded-xl px-3 py-2 text-xs text-stone-200 focus:outline-none focus:border-[#D2A454]" />
                                    </div>
                                    <div>
                                      <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Dimensiones / Cantidad</label>
                                      <input type="text" value={prod.dimensions} onChange={e => {
                                        const next = [...editLocalProducts];
                                        next[index].dimensions = e.target.value;
                                        setEditLocalProducts(next);
                                      }} placeholder="Ej: Barra de 100g, 1 hora" className="w-full bg-[#050c14] border border-[#112435] rounded-xl px-3 py-2 text-xs text-stone-200 focus:outline-none focus:border-[#D2A454]" />
                                    </div>
                                  </div>

                                  <div>
                                    <label className="block font-mono text-[7px] text-stone-400 uppercase tracking-wider mb-1 font-bold">Descripción Corta</label>
                                    <input type="text" value={prod.description} onChange={e => {
                                      const next = [...editLocalProducts];
                                      next[index].description = e.target.value;
                                      setEditLocalProducts(next);
                                    }} placeholder="Ej: Beneficios, proceso artesanal o detalles..." className="w-full bg-[#050c14] border border-[#112435] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D2A454]" />
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}

                      {/* Sección Anfitrión (Host) */}
                      <div className="pt-6 border-t border-[#D2A454]/15 space-y-4 text-left sm:col-span-2">
                        <label className="block font-serif text-xs text-white tracking-[0.1em] uppercase font-bold border-l-2 border-[#D2A454] pl-2.5 mb-3">
                          Datos del Anfitrión / Guardián del Territorio
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-black/25 p-5 rounded-2xl border border-white/5">
                          <div>
                            <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Nombre del Anfitrión</label>
                            <input type="text" value={editHostName} onChange={e => { setEditHostName(e.target.value); setIsHostModified(true); }} placeholder="Ej: Lucía COSTA LUCERO" className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none" />
                          </div>
                          <div>
                            <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Tiempo Preservando / Experiencia</label>
                            <input type="text" value={editHostYears} onChange={e => { setEditHostYears(e.target.value); setIsHostModified(true); }} placeholder="Ej: 1 Año Preservando" className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none" />
                          </div>
                          <div>
                            <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Teléfono / WhatsApp de Contacto</label>
                            <input type="text" value={editHostPhone} onChange={e => { setEditHostPhone(e.target.value); setIsHostModified(true); }} placeholder="Ej: +56 9 8765 4321" className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none" />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Filosofía del Anfitrión</label>
                            <textarea value={editHostPhilosophy} onChange={e => { setEditHostPhilosophy(e.target.value); setIsHostModified(true); }} placeholder="Ej: Aprender a habitar el territorio..." className="w-full h-20 bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-stone-200 focus:outline-none resize-none leading-relaxed transition-all shadow-inner font-sans" />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="block font-mono text-[8px] tracking-[0.1em] text-stone-400 uppercase mb-1.5 font-bold">Foto/Avatar del Anfitrión</label>
                            <div className="space-y-3">
                              <div className="flex items-center gap-3">
                                <input type="text" value={editHostAvatar} onChange={e => { setEditHostAvatar(e.target.value); setIsHostModified(true); }} placeholder="URL del avatar" className="flex-grow bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none font-sans" />
                                {editHostAvatar && (
                                  <div className="w-12 h-12 rounded-full overflow-hidden border border-[#D2A454]/40 shrink-0">
                                    <img src={editHostAvatar} alt="Vista previa avatar" className="w-full h-full object-cover" />
                                  </div>
                                )}
                              </div>
                              <label className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#D2A454]/10 border border-[#D2A454]/40 hover:bg-[#D2A454]/20 text-[#D2A454] rounded-[1.25rem] font-sans font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer select-none">
                                {isUploadingAvatar ? (
                                  <span className="flex items-center gap-1.5">
                                    <span className="w-3.5 h-3.5 border-2 border-t-transparent border-[#D2A454] rounded-full animate-spin"></span>
                                    Subiendo...
                                  </span>
                                ) : (
                                  <span>📷 Subir Foto de Anfitrión</span>
                                )}
                                <input type="file" accept="image/*" onChange={handleAvatarUpload} disabled={isUploadingAvatar} className="hidden" />
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Formulario de Video */
                  <div className="space-y-5">
                    <div>
                      <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Nombre o Título del Vídeo</label>
                      <input type="text" value={editTitle} onChange={e => setEditTitle(e.target.value)} className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none transition-all shadow-inner font-serif placeholder-stone-500" placeholder="Ej: Viento y Mareas en los Fiordos" />
                    </div>
                    
                    <div>
                      <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Subtítulo del Clip</label>
                      <input type="text" value={editSubtitle} onChange={e => setEditSubtitle(e.target.value)} className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none transition-all shadow-inner font-sans placeholder-stone-500" placeholder="Ej: Conexión pasiva austral..." />
                    </div>

                    <div>
                      <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Descripción del Vídeo (Gancho Feed)</label>
                      <textarea value={editGancho} onChange={e => setEditGancho(e.target.value)} className="w-full h-24 bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-stone-200 focus:outline-none resize-none leading-relaxed transition-all shadow-inner font-sans placeholder-stone-500" placeholder="Escribe el gancho sensorial que se leerá sobre el vídeo en el feed..." />
                    </div>

                    <div>
                      <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Descripción Detallada del Templo/Video (Párrafos, presiona Enter para separar)</label>
                      <textarea 
                        value={editBodyNarrativeText} 
                        onChange={e => setEditBodyNarrativeText(e.target.value)} 
                        rows={6}
                        className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-stone-200 focus:outline-none resize-none leading-relaxed transition-all shadow-inner font-sans placeholder-stone-500" 
                        placeholder="Escribe la narrativa detallada del templo o del video..." 
                      />
                    </div>

                    {/* Subida de vídeo */}
                    <div>
                      <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Vídeo del Feed (Archivo local o URL)</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col justify-center border border-dashed border-[#112435] bg-black/10 rounded-[1.25rem] p-5 text-center space-y-2 relative cursor-pointer hover:bg-black/20 transition-all">
                          <input
                            type="file"
                            accept="video/*"
                            onChange={handleVideoUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            disabled={isUploadingVideo}
                          />
                          <span className="font-mono text-[9px] tracking-wider text-[#D2A454] font-bold">
                            {isUploadingVideo ? '⏳ SUBIENDO VÍDEO...' : '🎬 SELECCIONAR VÍDEO'}
                          </span>
                          <span className="font-sans text-[8px] text-stone-500 truncate">
                            {isUploadingVideo ? 'Subiendo a Storage...' : (videoUploadFile ? videoUploadFile.name : 'Formatos: MP4, WEBM')}
                          </span>
                        </div>
                        
                        <div className="flex flex-col justify-between space-y-3">
                          <input
                            type="text"
                            value={editVideoUrl}
                            onChange={e => setEditVideoUrl(e.target.value)}
                            placeholder="Ej: https://assets.mixkit.co/videos/..."
                            className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-stone-300 focus:outline-none placeholder-stone-500"
                          />
                          <span className="font-sans text-[8px] text-stone-500">Puedes subir un archivo o enlazar una dirección externa.</span>
                        </div>
                      </div>

                      {editVideoUrl && (
                        <div className="mt-4 bg-black/50 border border-white/5 rounded-2xl overflow-hidden aspect-video relative">
                          <video
                            key={editVideoUrl}
                            src={editVideoUrl}
                            controls
                            className="w-full h-full object-cover animate-none"
                          />
                          <div className="absolute top-3 right-3 bg-black/60 px-2.5 py-0.5 rounded text-[8px] font-mono text-[#D2A454] uppercase tracking-wider">Previsualización</div>
                        </div>
                      )}
                    </div>

                    {/* Galería de imágenes (para el carrusel en el feed) */}
                    <div>
                      <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Galería de Imágenes para Carrusel (URLs)</label>
                      <div className="space-y-2.5">
                        <div className="flex gap-2">
                          <input type="text" value={newImageUrl} onChange={e => setNewImageUrl(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (newImageUrl.trim()) { setEditImageUrls(img => [...img, newImageUrl.trim()]); setNewImageUrl(''); } } }} placeholder="Ej: https://images.unsplash.com/photo-..." className="flex-1 bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white placeholder-stone-500 focus:outline-none transition-all font-sans" />
                          <button type="button" onClick={() => { if (newImageUrl.trim()) { setEditImageUrls(img => [...img, newImageUrl.trim()]); setNewImageUrl(''); } }} className="px-5 bg-[#D2A454] hover:bg-[#c59846] text-[#081624] rounded-[1.25rem] font-sans font-bold text-xs uppercase tracking-wider transition-all cursor-pointer">＋</button>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <label className="flex items-center justify-center gap-2 px-5 py-3 bg-[#D2A454]/10 border border-[#D2A454]/40 hover:bg-[#D2A454]/20 text-[#D2A454] rounded-[1.25rem] font-sans font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer select-none">
                            {isUploadingImage ? (
                              <span className="flex items-center gap-1.5">
                                <span className="w-3.5 h-3.5 border-2 border-t-transparent border-[#D2A454] rounded-full animate-spin"></span>
                                Subiendo a Supabase Storage...
                              </span>
                            ) : (
                              <span>📷 Subir Imagen Local (Máx 8MB)</span>
                            )}
                            <input type="file" accept="image/*" onChange={handleImageUpload} disabled={isUploadingImage} className="hidden" />
                          </label>
                          {uploadError && (
                            <span className="font-mono text-[8px] text-red-400 italic">{uploadError}</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 mt-3">
                        {editImageUrls.map((url, idx) => (
                          <div key={idx} className="relative aspect-video rounded-xl overflow-hidden border border-white/10 bg-black group/img">
                            <img src={url} alt="Miniatura" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setEditImageUrls(prev => prev.filter((_, i) => i !== idx))}
                              className="absolute top-1 right-1 w-5 h-5 bg-black/70 hover:bg-red-600 rounded-full flex items-center justify-center text-xs font-bold text-white transition-colors cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Vincular Ficha Descriptiva */}
                    <div>
                      <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Ubicación / Ficha de la Experiencia Relacionada</label>
                      <div className="relative">
                        <select
                          value={editSelectedFichaId}
                          onChange={e => setEditSelectedFichaId(e.target.value)}
                          className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none appearance-none pr-10 cursor-pointer"
                        >
                          <option value="" className="bg-[#13304A]">-- Sin ubicación vinculada --</option>
                          {experiences.filter(exp => !exp.id.startsWith('vid-') && exp.genre !== 'general').map(exp => (
                            <option key={exp.id} value={exp.id} className="bg-[#13304A]">
                              {exp.title} ({exp.location} · {exp.genre})
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                      </div>
                      <span className="font-sans text-[8px] text-stone-500 mt-2 block">
                        Al asignar una experiencia, el vídeo heredará automáticamente su ubicación y coordenadas geográficas para posicionarse en el mapa interactivo.
                      </span>
                    </div>

                    {!editSelectedFichaId && (
                      <div className="border-t border-white/5 pt-4 mt-4 space-y-4">
                        <div className="flex items-center gap-3 py-2 border-b border-white/5 my-2">
                          <input
                            type="checkbox"
                            id="editHasMapLocationVideo"
                            checked={editHasMapLocation}
                            onChange={e => {
                              const val = e.target.checked;
                              setEditHasMapLocation(val);
                              if (!val) {
                                setEditLocation('Costa Lucero');
                                setEditLat(0);
                                setEditLng(0);
                              }
                            }}
                            className="w-4 h-4 rounded border-[#112435] bg-[#050c14] text-[#D2A454] focus:ring-0 focus:ring-offset-0 cursor-pointer"
                          />
                          <label htmlFor="editHasMapLocationVideo" className="font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase font-bold cursor-pointer select-none">
                            ¿Tiene Ubicación Específica / Mapa? (Vídeo Independiente)
                          </label>
                        </div>

                        {editHasMapLocation && (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="sm:col-span-3 bg-black/20 p-4 rounded-[1.25rem] border border-[#112435] space-y-3">
                              <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase font-bold">Buscador Geográfico Regional (OSM Nominatim)</label>
                              <div className="flex gap-2">
                                <input 
                                  type="text" 
                                  value={mapSearchQuery} 
                                  onChange={e => setMapSearchQuery(e.target.value)} 
                                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleMapSearch(); } }}
                                  placeholder="Escribe un lugar (Ej: Veracruz, México o Oaxaca...)" 
                                  className="flex-1 bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white placeholder-stone-500 focus:outline-none transition-all font-sans" 
                                />
                                <button 
                                  type="button" 
                                  onClick={handleMapSearch} 
                                  disabled={isSearchingMap}
                                  className="px-5 bg-[#D2A454] hover:bg-[#c59846] text-[#081624] rounded-[1.25rem] font-sans font-bold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50"
                                >
                                  {isSearchingMap ? 'Buscando...' : 'Buscar'}
                                </button>
                              </div>
                              
                              {mapSearchResults.length > 0 && (
                                <div className="max-h-36 overflow-y-auto bg-[#050c14] border border-[#112435] rounded-xl p-2.5 space-y-1 custom-scrollbar">
                                  {mapSearchResults.map((res: any, idx) => (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={() => handleSelectSearchResult(res)}
                                      className="w-full text-left text-[10px] text-stone-300 hover:text-[#D2A454] hover:bg-white/5 px-2.5 py-1.5 rounded transition-all truncate block"
                                    >
                                      📍 {res.display_name} ({parseFloat(res.lat).toFixed(4)}, {parseFloat(res.lon).toFixed(4)})
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div>
                              <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Ubicación Territorial</label>
                              <input type="text" value={editLocation} onChange={e => setEditLocation(e.target.value)} className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none transition-all shadow-inner font-sans placeholder-stone-500" placeholder="Ej: Patagonia, Chile" />
                            </div>
                            <div>
                              <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Latitud Geográfica</label>
                              <input type="number" step="any" value={editLat} onChange={e => setEditLat(parseFloat(e.target.value) || 0)} placeholder="Ej: -46.60" className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none transition-all shadow-inner font-mono placeholder-stone-500" />
                            </div>
                            <div>
                              <label className="block font-mono text-[9px] tracking-[0.15em] text-[#D2A454] uppercase mb-2 font-bold">Longitud Geográfica</label>
                              <input type="number" step="any" value={editLng} onChange={e => setEditLng(parseFloat(e.target.value) || 0)} placeholder="Ej: -74.15" className="w-full bg-[#050c14] border border-[#112435] focus:border-[#D2A454]/50 rounded-[1.25rem] px-5 py-3.5 text-xs text-white focus:outline-none transition-all shadow-inner font-mono placeholder-stone-500" />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Botones de Acción */}
              <div className="mt-8 pt-5 border-t border-[#D2A454]/10 flex gap-4">
                {configSubTab === 'fichas' ? (
                  isCreating ? (
                    <button 
                      onClick={handleSaveFicha}
                      className="flex-grow py-4 bg-[#D2A454] hover:bg-[#c59846] text-[#081624] rounded-[1.25rem] font-sans font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md shadow-[#D2A454]/10 cursor-pointer"
                    >
                      REGISTRAR TEMPLO ➔
                    </button>
                  ) : (
                    <button 
                      onClick={handleUpdateFicha}
                      className="flex-grow py-4 bg-[#D2A454] hover:bg-[#c59846] text-[#081624] rounded-[1.25rem] font-sans font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md shadow-[#D2A454]/10 cursor-pointer"
                    >
                      GUARDAR CAMBIOS ➔
                    </button>
                  )
                ) : (
                  <button 
                    onClick={handleSaveVideo}
                    disabled={isUploadingVideo}
                    className="flex-grow py-4 bg-[#D2A454] hover:bg-[#c59846] text-[#081624] rounded-[1.25rem] font-sans font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md shadow-[#D2A454]/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isUploadingVideo ? 'SUBIENDO VÍDEO...' : (isCreating ? 'REGISTRAR VÍDEO ➔' : 'GUARDAR CAMBIOS ➔')}
                  </button>
                )}
                <button 
                  type="button" 
                  onClick={() => setShowCreateFichaModal(false)} 
                  className="px-6 py-4 border border-[#1C4163]/50 hover:border-white/20 bg-transparent text-stone-200 rounded-[1.25rem] font-sans font-bold text-xs uppercase tracking-widest transition-all cursor-pointer"
                >
                  CANCELAR
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CRM Add Lead modal */}
      <AnimatePresence>
        {showAddLeadModal && (
          <div className="absolute inset-0 z-[1050] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
            <div className="absolute inset-0" onClick={() => setShowAddLeadModal(false)} />
            <motion.div 
              className="bg-[#13304A] border-2 border-[#D2A454]/50 max-w-lg w-full rounded-3xl p-6 relative z-10 shadow-2xl text-left" 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <button 
                onClick={() => setShowAddLeadModal(false)} 
                className="absolute top-4 right-4 p-1 rounded-full bg-black/20 text-[#D2A454] hover:bg-[#D2A454] hover:text-[#081624] transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/5">
                <Users className="w-5 h-5 text-[#D2A454]" />
                <h3 className="font-serif text-sm font-bold text-white uppercase tracking-wider">Agregar Nuevo Cliente</h3>
              </div>
              
              <form onSubmit={handleAddLeadSubmit} className="space-y-4">
                <div>
                  <label className="block font-mono text-[8px] text-[#D2A454] tracking-widest uppercase mb-1.5 font-bold">Nombre Completo</label>
                  <input 
                    type="text" 
                    required 
                    value={newLeadName} 
                    onChange={e => setNewLeadName(e.target.value)} 
                    placeholder="Ej: John Doe" 
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#D2A454]" 
                  />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[8px] text-[#D2A454] tracking-widest uppercase mb-1.5 font-bold">Origen (Ciudad, País)</label>
                    <input 
                      type="text" 
                      value={newLeadOrigin} 
                      onChange={e => setNewLeadOrigin(e.target.value)} 
                      placeholder="Ej: Madrid, España" 
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#D2A454]" 
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[8px] text-[#D2A454] tracking-widest uppercase mb-1.5 font-bold">Puntuación de Interés (1-10)</label>
                    <input 
                      type="number" 
                      min="1" 
                      max="10" 
                      step="0.1" 
                      value={newLeadScore} 
                      onChange={e => setNewLeadScore(parseFloat(e.target.value) || 8.5)} 
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#D2A454] font-mono" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[8px] text-[#D2A454] tracking-widest uppercase mb-1.5 font-bold">Templo de Interés</label>
                  <select 
                    value={newLeadTargetExp} 
                    onChange={e => setNewLeadTargetExp(e.target.value)} 
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#D2A454] cursor-pointer"
                  >
                    {experiences.map(exp => (
                      <option key={exp.id} value={exp.title} className="bg-[#13304A]">
                        {exp.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[8px] text-[#D2A454] tracking-widest uppercase mb-1.5 font-bold">Notas o Solicitudes Especiales</label>
                  <textarea 
                    value={newLeadNotes} 
                    onChange={e => setNewLeadNotes(e.target.value)} 
                    placeholder="Detalles sobre fechas, requerimientos de accesibilidad, servicios adicionales..." 
                    className="w-full h-24 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-stone-200 focus:outline-none focus:border-[#D2A454] resize-none leading-relaxed" 
                  />
                </div>

                <div className="mt-6 flex gap-3">
                  <button 
                    type="submit" 
                    className="flex-1 py-3 bg-[#D2A454] text-[#081624] rounded-xl font-bold text-[9px] tracking-widest uppercase cursor-pointer hover:bg-white hover:text-[#081624] transition-all"
                  >
                    AGREGAR CLIENTE ➔
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowAddLeadModal(false)} 
                    className="px-5 py-3 border border-white/10 bg-[#1C4163]/30 text-stone-200 rounded-xl font-mono text-[9px] tracking-wider cursor-pointer hover:border-white/30"
                  >
                    CANCELAR
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* WhatsApp modal */}
      <AnimatePresence>
        {selectedLeadForWa && (
          <div className="absolute inset-0 z-[1050] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
            <div className="absolute inset-0" onClick={() => setSelectedLeadForWa(null)} />
            <motion.div className="bg-[#13304A] border-2 border-[#D2A454]/50 max-w-lg w-full rounded-3xl p-5 relative z-10 shadow-2xl" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <button onClick={() => setSelectedLeadForWa(null)} className="absolute top-4 right-4 p-1 rounded-full bg-black/20 text-[#D2A454] hover:bg-[#D2A454] hover:text-[#081624] transition-all cursor-pointer">
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/5">
                <MessageCircle className="w-5 h-5 text-emerald-400" />
                <h3 className="font-serif text-sm font-bold text-white uppercase tracking-wider">Sintonizar Contacto WhatsApp</h3>
              </div>
              <div className="space-y-4">
                <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                  <div className="font-mono text-[8px] text-stone-500 uppercase">Destinatario</div>
                  <div className="font-sans text-[11.5px] font-semibold text-white mt-0.5">{selectedLeadForWa.name}</div>
                  <div className="font-mono text-[9px] text-[#D2A454] mt-0.5">{selectedLeadForWa.origin} · Score: {selectedLeadForWa.valueScore}</div>
                </div>
                <div>
                  <label className="block font-mono text-[8px] text-[#D2A454] tracking-widest uppercase mb-1.5 font-bold">Mensaje Pre-redactado</label>
                  <textarea readOnly value={getWaTemplate(selectedLeadForWa)} className="w-full h-40 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-[10.5px] text-stone-300 focus:outline-none resize-none font-sans leading-relaxed" />
                </div>
              </div>
              <div className="mt-4 flex gap-3">
                <button onClick={() => { window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(getWaTemplate(selectedLeadForWa))}`, '_blank'); setSelectedLeadForWa(null); }} className="flex-1 py-3 bg-[#D2A454] text-[#081624] rounded-xl font-bold text-[9px] tracking-widest uppercase cursor-pointer hover:bg-white transition-all">
                  DISPARAR WHATSAPP ➔
                </button>
                <button onClick={() => { navigator.clipboard.writeText(getWaTemplate(selectedLeadForWa)); setCopiedMessage(true); triggerNotification('Copiado'); setTimeout(() => setCopiedMessage(false), 2000); }} className="px-4 py-3 border border-white/10 bg-[#1C4163]/30 text-stone-200 rounded-xl font-mono text-[9px] tracking-wider cursor-pointer hover:border-white/30">
                  {copiedMessage ? 'COPIADO ✓' : 'COPIAR'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Gantt cell detail modal */}
      <AnimatePresence>
        {selectedCell && (
          <div className="absolute inset-0 z-[1050] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="absolute inset-0" onClick={() => setSelectedCell(null)} />
            <motion.div className="bg-[#13304A] border-2 border-[#D2A454]/40 max-w-sm w-full rounded-3xl p-6 relative z-10 shadow-2xl" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <button onClick={() => setSelectedCell(null)} className="absolute top-4 right-4 p-1 rounded-full bg-black/20 text-stone-400 hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
              <div className="text-center">
                <span className="font-mono text-[7px] tracking-widest text-[#D2A454] uppercase border border-[#D2A454]/30 px-3 py-1 rounded-full">Reserva Confirmada</span>
                <h3 className="font-serif text-xl text-white mt-3">{selectedCell.guestName}</h3>
                <div className="grid grid-cols-2 gap-3 mt-4 text-left">
                  {[['Noches', `${selectedCell.nights}`], ['Total', selectedCell.totalPrice || '—'], ['Canal', selectedCell.origin || '—']].map(([l, v]) => (
                    <div key={l} className="bg-black/30 p-2.5 rounded-xl">
                      <span className="font-mono text-[7px] text-stone-500 uppercase block">{l}</span>
                      <span className="font-serif text-sm font-bold text-[#D2A454]">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
