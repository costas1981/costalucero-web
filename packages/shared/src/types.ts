/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Testimonial {
  id: string;
  name: string;
  author?: string; // Backwards compatibility for templates
  role: string;
  text: string;
  comment?: string; // Backwards compatibility for templates
  avatar: string;
  rating: number;
  date: string;
}

export interface CompactStats {
  capacity: string;
  rooms?: string;
  beds?: string;
  minNights?: string;
  hours?: string;
  averagePrice?: string;
}

export interface PremiumAmenity {
  iconName: string; // e.g. "Coffee", "Flame", "Wind", "Compass", "Sparkles", "Trees"
  title: string;
  description: string;
}

export interface HostSignature {
  name: string;
  yearsPreserving: string;
  philosophy: string;
  avatar: string;
  verifiedTitle: string;
  phone?: string;
  isHostModified?: boolean;
}

export interface MenuItem {
  name: string;
  price: string;
  description: string;
  ingredients: string[];
}

export interface AtractivoDetails {
  queContiene: string[];
  comoLlegarSteps: string[];
  sitiosCercanos: string[];
}

export interface LocalProductItem {
  name: string;
  price: string;
  material: string;
  description: string;
  dimensions: string;
}

export interface Experience {
  id: string;
  title: string;
  subtitle: string;
  categoryBadge: string; // e.g. "Bioconstrucción", "Kilómetro 0"
  bookingPrice: string; // elegant suffix, e.g. "$1,200 USD"
  location: string;
  lat: number;
  lng: number;
  imageUrls: string[];
  genre: 'hospedaje' | 'restaurante' | 'ruta' | 'atractivo' | 'producto' | 'general';
  videoUrl?: string;
  stats: CompactStats;
  paraGancho: string; // Párrafo gancho sensorial corto e impactante
  bodyNarrative: string[]; // 2-3 body paragraphs
  amenities: PremiumAmenity[]; // exactly 3 items
  host: HostSignature;
  testimonials: Testimonial[];
  ambientColor: string;
  // Fallbacks for legacy props
  description: string;
  highlights: string[];
  duration: string;
  capacity: string;
  // Custom structured fields for special fichas
  menu?: MenuItem[];
  atractivoDetails?: AtractivoDetails;
  localProducts?: LocalProductItem[];
  destacados?: DestacadoItem[];
  hospedajeSpecs?: string[];
  hospedajeRules?: string[];
  restauranteSpecs?: string;
}

export interface DestacadoItem {
  icon: string;
  label: string;
  desc: string;
}

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

export function mapDatabaseToExperience(db: any): Experience {
  return {
    id: db.id,
    title: db.title,
    subtitle: db.subtitle,
    categoryBadge: db.category_badge,
    bookingPrice: db.booking_price,
    location: db.location,
    lat: Number(db.lat),
    lng: Number(db.lng),
    imageUrls: db.image_urls || [],
    genre: db.genre,
    videoUrl: db.video_url || undefined,
    stats: db.stats || {},
    paraGancho: db.para_gancho,
    bodyNarrative: db.body_narrative || [],
    amenities: db.amenities || [],
    host: db.host || {},
    testimonials: db.testimonials || [],
    ambientColor: db.ambient_color,
    description: db.description,
    highlights: db.highlights || [],
    duration: db.duration || '',
    capacity: db.capacity || '',
    menu: db.menu || undefined,
    atractivoDetails: db.atractivo_details || undefined,
    localProducts: db.local_products || undefined,
    destacados: db.destacados || undefined,
    hospedajeSpecs: db.hospedaje_specs || undefined,
    hospedajeRules: db.hospedaje_rules || undefined,
    restauranteSpecs: db.restaurante_specs || undefined
  };
}

export function mapExperienceToDatabase(exp: Experience): any {
  return {
    id: exp.id,
    title: exp.title,
    subtitle: exp.subtitle,
    category_badge: exp.categoryBadge,
    booking_price: exp.bookingPrice,
    location: exp.location,
    lat: exp.lat,
    lng: exp.lng,
    image_urls: exp.imageUrls,
    genre: exp.genre,
    video_url: exp.videoUrl || null,
    stats: exp.stats,
    para_gancho: exp.paraGancho,
    body_narrative: exp.bodyNarrative,
    amenities: exp.amenities,
    host: exp.host,
    testimonials: exp.testimonials,
    ambient_color: exp.ambientColor,
    description: exp.description,
    highlights: exp.highlights,
    duration: exp.duration,
    capacity: exp.capacity,
    menu: exp.menu || null,
    atractivo_details: exp.atractivoDetails || null,
    local_products: exp.localProducts || null,
    destacados: exp.destacados || null,
    hospedaje_specs: exp.hospedajeSpecs || null,
    hospedaje_rules: exp.hospedajeRules || null,
    restaurante_specs: exp.restauranteSpecs || null
  };
}

export interface Lead {
  id: string;
  name: string;
  origin: string;
  targetExperience: string;
  valueScore: number;
  stage: 'explorer' | 'chat' | 'process' | 'confirmed';
  notes: string;
  createdAt?: string;
}

export interface Reserva {
  id: string;
  guestName: string;
  guestEmail: string;
  guestOrigin: string;
  experience: string;
  experienceId: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  total: string;
  canal: 'Directo' | 'iCal' | 'WhatsApp' | 'Referido';
  status: 'pendiente' | 'confirmada' | 'checkin-hoy' | 'checkout-hoy' | 'cancelada' | 'completada';
  createdAt?: string;
}

export function mapDatabaseToLead(db: any): Lead {
  return {
    id: db.id,
    name: db.name,
    origin: db.origin,
    targetExperience: db.target_experience,
    valueScore: Number(db.value_score),
    stage: db.stage,
    notes: db.notes || '',
    createdAt: db.created_at
  };
}

export function mapLeadToDatabase(lead: Lead): any {
  return {
    id: lead.id,
    name: lead.name,
    origin: lead.origin,
    target_experience: lead.targetExperience,
    value_score: lead.valueScore,
    stage: lead.stage,
    notes: lead.notes,
  };
}

export function mapDatabaseToReserva(db: any): Reserva {
  return {
    id: db.id,
    guestName: db.guest_name,
    guestEmail: db.guest_email,
    guestOrigin: db.guest_origin,
    experience: db.experience,
    experienceId: db.experience_id,
    checkIn: db.check_in,
    checkOut: db.check_out,
    nights: Number(db.nights),
    total: db.total,
    canal: db.canal,
    status: db.status,
    createdAt: db.created_at
  };
}

export function mapReservaToDatabase(res: Reserva): any {
  return {
    id: res.id,
    guest_name: res.guestName,
    guest_email: res.guestEmail,
    guest_origin: res.guestOrigin,
    experience: res.experience,
    experience_id: res.experienceId,
    check_in: res.checkIn,
    check_out: res.checkOut,
    nights: res.nights,
    total: res.total,
    canal: res.canal,
    status: res.status
  };
}


