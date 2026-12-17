import type { PastelTone } from '@/src/config/brand';

export type PetSize = 'S' | 'M' | 'L' | 'XL';
export type SpeciesCode = 'dog' | 'cat' | 'small';
export type LifeStageCode = 'puppy_kitten' | 'adult' | 'senior' | 'all';

export type OrderStatus =
  | 'pending_payment'
  | 'payment_review'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'yape' | 'plin';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  pastel: PastelTone;
  image: string;
  iconName: 'bone' | 'cookie' | 'sparkles' | 'collar' | 'bed' | 'toy';
  featuredSpan?: 'wide' | 'tall' | 'standard';
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  description: string;
  categoryId: string;
  species: SpeciesCode[];
  lifeStage: LifeStageCode;
  specialties: string[];
  images: string[];
  isActive: boolean;
  isFeatured: boolean;
  pastel: PastelTone;
  usageGuide?: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  label: string;
  priceCents: number;
  compareAtCents?: number;
  stock: number;
  restockDays?: number;
  isActive: boolean;
}

export interface ProductWithVariants {
  product: Product;
  variants: ProductVariant[];
}

export interface OrderItem {
  variantId: string;
  productName: string;
  variantLabel: string;
  unitPriceCents: number;
  qty: number;
}

export interface Order {
  id: string;
  code: string;
  ownerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  district: string;
  address: string;
  notes: string;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentProofName?: string;
  expiresAt: string;
  createdAt: string;
  items: OrderItem[];
}

export interface District {
  name: string;
  feeCents: number;
  isActive: boolean;
}

export interface GroomingTier {
  size: PetSize;
  label: string;
  weightHint: string;
  priceCents: number;
  durationMinutes: number;
}

export interface GroomingPrice {
  serviceId: string;
  size: PetSize;
  priceCents: number;
  durationMin: number;
}

export interface GroomingService {
  id: string;
  slug: string;
  name: string;
  description: string;
  summary: string;
  includes: string[];
  isActive: boolean;
  sortOrder: number;
  featuredOnHome: boolean;
  tiers: Record<PetSize, GroomingTier>;
}

export interface Groomer {
  id: string;
  name: string;
  bio: string;
  photoUrl: string;
  isActive: boolean;
  role: string;
  specialty: string;
  experienceYears: number;
  image: string;
  pastel: PastelTone;
}

export interface GroomerHours {
  groomerId: string;
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  startTime: string;
  endTime: string;
}

export interface GroomerTimeOff {
  groomerId: string;
  startsAt: string;
  endsAt: string;
  reason: string;
}

export type AppointmentStatus =
  | 'pending_payment'
  | 'payment_review'
  | 'confirmed'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export interface Appointment {
  id: string;
  code: string;
  ownerId?: string;
  customerName: string;
  contactPhone: string;
  petId?: string;
  petName: string;
  petSpecies: SpeciesCode;
  petBreed: string;
  size: PetSize;
  serviceId: string;
  groomerId: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  totalCents: number;
  depositCents: number;
  paymentMethod: PaymentMethod;
  paymentProofName?: string;
  expiresAt: string;
  notes: string;
  createdAt: string;
}

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  species: SpeciesCode;
  breed: string;
  size: PetSize;
  coat: string;
  birthdate: string;
  careNotes: string;
  photoUrl: string;
  groomEveryWeeks: number;
}

export type ComplaintDocType = 'DNI' | 'CE' | 'PASAPORTE' | 'RUC';
export type ComplaintKind = 'reclamo' | 'queja';
export type ComplaintItemType = 'producto' | 'servicio';
export type ComplaintStatus = 'received' | 'in_review' | 'answered';

export interface Complaint {
  id: string;
  code: string;
  consumerName: string;
  docType: ComplaintDocType;
  docNumber: string;
  address: string;
  phone?: string;
  email: string;
  guardianName?: string;
  kind: ComplaintKind;
  itemType: ComplaintItemType;
  claimedAmountCents?: number;
  itemDescription: string;
  detail: string;
  consumerRequest: string;
  status: ComplaintStatus;
  createdAt: string;
}

export interface Review {
  id: string;
  author: string;
  district: string;
  petName: string;
  petType: string;
  serviceOrProduct: string;
  rating: 5;
  quote: string;
}

export interface JournalSectionBlock {
  id: string;
  heading: string;
  paragraphs: string[];
}

export interface JournalArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  publishedAt: string;
  readMinutes: number;
  image: string;
  pastel: PastelTone;
  sections: JournalSectionBlock[];
  cta: {
    label: string;
    to: string;
  };
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface DemoPetProfile {
  name: string;
  species: string;
  breed: string;
  size: PetSize;
  sizeLabel: string;
  coatType: string;
  frequencyWeeks: number;
  favoriteNote: string;
  lastVisit: string;
}

export type AuthRole = 'customer' | 'admin';

export interface DemoUser {
  id: string;
  role: AuthRole;
  name: string;
  phone: string;
  label: string;
}
