import { addDaysToLimaDateKey, getLimaParts } from '@/src/lib/limaTime';
import type {
  Appointment,
  DemoPetProfile,
  Groomer,
  GroomerHours,
  GroomerTimeOff,
  GroomingPrice,
  GroomingService,
  GroomingTier,
  Pet,
  PetSize,
} from '@/src/types/domain';

export const PET_SIZE_OPTIONS: { size: PetSize; label: string; range: string }[] = [
  { size: 'S', label: 'Chico', range: 'Hasta 7 kg' },
  { size: 'M', label: 'Mediano', range: '8 – 16 kg' },
  { size: 'L', label: 'Grande', range: '17 – 30 kg' },
  { size: 'XL', label: 'Gigante', range: 'Más de 30 kg' },
];

const SIZE_LABEL_MAP: Record<PetSize, { label: string; weightHint: string }> = {
  S: { label: 'Chico', weightHint: 'Hasta 7 kg' },
  M: { label: 'Mediano', weightHint: '8 – 16 kg' },
  L: { label: 'Grande', weightHint: '17 – 30 kg' },
  XL: { label: 'Gigante', weightHint: 'Más de 30 kg' },
};

export const GROOMING_PRICES: GroomingPrice[] = [
  // Baño esencial (S/ 45 - 90; 60 - 150 min)
  { serviceId: 'serv-bano-esencial', size: 'S', priceCents: 4500, durationMin: 60 },
  { serviceId: 'serv-bano-esencial', size: 'M', priceCents: 6000, durationMin: 90 },
  { serviceId: 'serv-bano-esencial', size: 'L', priceCents: 7500, durationMin: 120 },
  { serviceId: 'serv-bano-esencial', size: 'XL', priceCents: 9000, durationMin: 150 },

  // Baño + corte (S/ 65 - 130; 90 - 210 min)
  { serviceId: 'serv-bano-corte', size: 'S', priceCents: 6500, durationMin: 90 },
  { serviceId: 'serv-bano-corte', size: 'M', priceCents: 8500, durationMin: 120 },
  { serviceId: 'serv-bano-corte', size: 'L', priceCents: 10500, durationMin: 150 },
  { serviceId: 'serv-bano-corte', size: 'XL', priceCents: 13000, durationMin: 210 },

  // Spa relajante (S/ 80 - 150; 90 - 180 min)
  { serviceId: 'serv-spa-relajante', size: 'S', priceCents: 8000, durationMin: 90 },
  { serviceId: 'serv-spa-relajante', size: 'M', priceCents: 10000, durationMin: 120 },
  { serviceId: 'serv-spa-relajante', size: 'L', priceCents: 12500, durationMin: 150 },
  { serviceId: 'serv-spa-relajante', size: 'XL', priceCents: 15000, durationMin: 180 },

  // Deslanado y cepillado (S/ 55 - 115; 60 - 150 min)
  { serviceId: 'serv-deslanado', size: 'S', priceCents: 5500, durationMin: 60 },
  { serviceId: 'serv-deslanado', size: 'M', priceCents: 7500, durationMin: 90 },
  { serviceId: 'serv-deslanado', size: 'L', priceCents: 9500, durationMin: 120 },
  { serviceId: 'serv-deslanado', size: 'XL', priceCents: 11500, durationMin: 150 },

  // Mini higiene (S/ 25 - 40; 30 - 60 min)
  { serviceId: 'serv-mini-higiene', size: 'S', priceCents: 2500, durationMin: 30 },
  { serviceId: 'serv-mini-higiene', size: 'M', priceCents: 3000, durationMin: 30 },
  { serviceId: 'serv-mini-higiene', size: 'L', priceCents: 3500, durationMin: 45 },
  { serviceId: 'serv-mini-higiene', size: 'XL', priceCents: 4000, durationMin: 60 },
];

function buildTiers(serviceId: string): Record<PetSize, GroomingTier> {
  const sizes: PetSize[] = ['S', 'M', 'L', 'XL'];
  const result = {} as Record<PetSize, GroomingTier>;
  for (const size of sizes) {
    const entry = GROOMING_PRICES.find((p) => p.serviceId === serviceId && p.size === size);
    const meta = SIZE_LABEL_MAP[size];
    result[size] = {
      size,
      label: meta.label,
      weightHint: meta.weightHint,
      priceCents: entry?.priceCents ?? 0,
      durationMinutes: entry?.durationMin ?? 60,
    };
  }
  return result;
}

export const GROOMING_SERVICES: GroomingService[] = [
  {
    id: 'serv-bano-esencial',
    slug: 'bano-esencial',
    name: 'Baño esencial',
    description: 'Limpieza profunda con shampoo botánico tibio, secado silencioso sin jaulas, corte de uñas y limpieza externa de orejas.',
    summary: 'Limpieza profunda con shampoo botánico tibio, secado silencioso y perfume suave.',
    includes: [
      'Baño doble con agua temperada',
      'Secado sin jaulas',
      'Limpieza externa de orejas',
      'Corte de puntas de uñas',
    ],
    isActive: true,
    sortOrder: 1,
    featuredOnHome: true,
    tiers: buildTiers('serv-bano-esencial'),
  },
  {
    id: 'serv-bano-corte',
    slug: 'bano-mas-corte',
    name: 'Baño + corte',
    description: 'Baño completo más estilizado a tijera y máquina adaptado al tipo de manto y comodidad diaria de tu mascota.',
    summary: 'Baño completo más estilizado a tijera y máquina según la forma natural de su pelaje.',
    includes: [
      'Todo el Baño esencial',
      'Despeje de ojos y patitas',
      'Corte a tijera o rasurado parejo',
      'Cepillado de acabado',
    ],
    isActive: true,
    sortOrder: 2,
    featuredOnHome: true,
    tiers: buildTiers('serv-bano-corte'),
  },
  {
    id: 'serv-spa-relajante',
    slug: 'spa-relajante',
    name: 'Spa relajante',
    description: 'Mascarilla hidratante de avena y camomila, masaje lento en hombros y bálsamo nutritivo de nariz y almohadillas.',
    summary: 'Mascarilla hidratante de avena y camomila, masaje lento y bálsamo de almohadillas.',
    includes: [
      'Baño esencial con mascarilla',
      'Masaje de hombros y lomo',
      'Hidratación de nariz y patitas',
      'Brillo sedoso en puntas',
    ],
    isActive: true,
    sortOrder: 3,
    featuredOnHome: true,
    tiers: buildTiers('serv-spa-relajante'),
  },
  {
    id: 'serv-deslanado',
    slug: 'deslanado-y-cepillado',
    name: 'Deslanado y cepillado',
    description: 'Retiro cuidadoso de subpelo muerto por capas para mantos dobles, dejando la piel aireada y reduciendo el pelo suelto en casa.',
    summary: 'Retiro cuidadoso de subpelo muerto para razas de doble manto sin irritar la piel.',
    includes: [
      'Acondicionador desenredante',
      'Cepillado progresivo por capas',
      'Soplado de subpelo suelto',
      'Reducción de caída en casa',
    ],
    isActive: true,
    sortOrder: 4,
    featuredOnHome: true,
    tiers: buildTiers('serv-deslanado'),
  },
  {
    id: 'serv-mini-higiene',
    slug: 'mini-higiene',
    name: 'Mini higiene',
    description: 'Mantenimiento puntual entre baños completos: despeje de carita, zona sanitaria, limado de uñas y cepillado express.',
    summary: 'Mantenimiento rápido entre baños: carita despejada, uñas cortas y zona sanitaria limpia.',
    includes: [
      'Recorte de flequillo y contorno',
      'Zona sanitaria',
      'Limado suave de uñas',
      'Cepillado rápido',
    ],
    isActive: true,
    sortOrder: 5,
    featuredOnHome: false,
    tiers: buildTiers('serv-mini-higiene'),
  },
];

export const GROOMERS: Groomer[] = [
  {
    id: 'groomer-camila',
    name: 'Camila Rojas',
    bio: 'Estilista principal con 7 años de experiencia en cortes a tijera para mantos rizados y perros sensibles al ruido.',
    photoUrl: '/img/team/camila-rojas.jpg',
    isActive: true,
    role: 'Estilista principal',
    specialty: 'Cortes a tijera en mantos rizados y perros nerviosos',
    experienceYears: 7,
    image: '/img/team/camila-rojas.jpg',
    pastel: 'lila',
  },
  {
    id: 'groomer-diego',
    name: 'Diego Salazar',
    bio: 'Especialista en deslanado por capas y razas medianas o grandes, con enfoque en manejo tranquilo sin apuros.',
    photoUrl: '/img/team/diego-salazar.jpg',
    isActive: true,
    role: 'Especialista en deslanado',
    specialty: 'Doble manto, perros grandes y manejo tranquilo',
    experienceYears: 5,
    image: '/img/team/diego-salazar.jpg',
    pastel: 'durazno',
  },
  {
    id: 'groomer-valeria',
    name: 'Valeria Quispe',
    bio: 'Especialista en turnos silenciosos para gatos, baños hidratantes de spa y primeras visitas de cachorros.',
    photoUrl: '/img/team/valeria-quispe.jpg',
    isActive: true,
    role: 'Especialista felina y spa',
    specialty: 'Baños suaves para gatos y cachorros primerizos',
    experienceYears: 6,
    image: '/img/team/valeria-quispe.jpg',
    pastel: 'menta',
  },
];

// Horarios según contrato: Camila lun–sáb 09:00–18:00; Diego mar–sáb 10:00–19:00; Valeria lun, mié, vie, sáb 09:00–17:00
export const GROOMER_HOURS: GroomerHours[] = [
  ...([1, 2, 3, 4, 5, 6] as const).map((weekday) => ({
    groomerId: 'groomer-camila',
    weekday,
    startTime: '09:00',
    endTime: '18:00',
  })),
  ...([2, 3, 4, 5, 6] as const).map((weekday) => ({
    groomerId: 'groomer-diego',
    weekday,
    startTime: '10:00',
    endTime: '19:00',
  })),
  ...([1, 3, 5, 6] as const).map((weekday) => ({
    groomerId: 'groomer-valeria',
    weekday,
    startTime: '09:00',
    endTime: '17:00',
  })),
];

export function createSeedGroomerTimeOff(nowMs: number = Date.now()): GroomerTimeOff[] {
  const todayKey = getLimaParts(nowMs).dateKey;
  const day1 = addDaysToLimaDateKey(todayKey, 1);
  const day2 = addDaysToLimaDateKey(todayKey, 2);

  return [
    {
      groomerId: 'groomer-camila',
      startsAt: `${day1}T13:00:00-05:00`,
      endsAt: `${day1}T14:00:00-05:00`,
      reason: 'Pausa de almuerzo y desinfección de mesa',
    },
    {
      groomerId: 'groomer-diego',
      startsAt: `${day2}T14:00:00-05:00`,
      endsAt: `${day2}T15:00:00-05:00`,
      reason: 'Pausa de almuerzo',
    },
  ];
}

export function createSeedAppointments(nowMs: number = Date.now()): Appointment[] {
  const todayKey = getLimaParts(nowMs).dateKey;
  const day1 = addDaysToLimaDateKey(todayKey, 1);
  const day2 = addDaysToLimaDateKey(todayKey, 2);
  const day3 = addDaysToLimaDateKey(todayKey, 3);
  const createdAt = `${todayKey}T09:00:00-05:00`;

  return [
    {
      id: 'appt-seed-1',
      code: 'CT-1001',
      ownerId: 'usr-demo-customer',
      customerName: 'Lucía Fernández (Demo)',
      contactPhone: '+51999888777',
      petId: 'pet-demo-milo',
      petName: 'Milo',
      petSpecies: 'dog',
      petBreed: 'Cobberdog mediano',
      size: 'M',
      serviceId: 'serv-bano-corte',
      groomerId: 'groomer-camila',
      startsAt: `${day1}T10:00:00-05:00`,
      endsAt: `${day1}T12:00:00-05:00`,
      status: 'confirmed',
      totalCents: 8500,
      depositCents: 2550,
      paymentMethod: 'yape',
      paymentProofName: 'yape-milo-demo.png',
      expiresAt: `${day1}T10:00:00-05:00`,
      notes: 'Corte estilo osito parejo, orejas despejadas.',
      createdAt,
    },
    {
      id: 'appt-seed-2',
      code: 'CT-1002',
      customerName: 'Sebastián Paredes',
      contactPhone: '+51988111222',
      petName: 'Nala',
      petSpecies: 'dog',
      petBreed: 'Golden retriever',
      size: 'L',
      serviceId: 'serv-deslanado',
      groomerId: 'groomer-diego',
      startsAt: `${day1}T11:00:00-05:00`,
      endsAt: `${day1}T13:00:00-05:00`,
      status: 'confirmed',
      totalCents: 9500,
      depositCents: 2850,
      paymentMethod: 'plin',
      paymentProofName: 'plin-nala-demo.jpg',
      expiresAt: `${day1}T11:00:00-05:00`,
      notes: 'Doble manto, cepillado suave en cola.',
      createdAt,
    },
    {
      id: 'appt-seed-3',
      code: 'CT-1003',
      customerName: 'Andrea Mendoza',
      contactPhone: '+51977333444',
      petName: 'Kiko',
      petSpecies: 'dog',
      petBreed: 'Poodle toy',
      size: 'S',
      serviceId: 'serv-bano-esencial',
      groomerId: 'groomer-camila',
      startsAt: `${day2}T10:30:00-05:00`,
      endsAt: `${day2}T11:30:00-05:00`,
      status: 'confirmed',
      totalCents: 4500,
      depositCents: 1350,
      paymentMethod: 'yape',
      paymentProofName: 'yape-kiko-demo.png',
      expiresAt: `${day2}T10:30:00-05:00`,
      notes: 'Prefiere secado con difusor tibio.',
      createdAt,
    },
    {
      id: 'appt-seed-4',
      code: 'CT-1004',
      customerName: 'Rodrigo Alarcón',
      contactPhone: '+51966555444',
      petName: 'Toby',
      petSpecies: 'dog',
      petBreed: 'Schnauzer',
      size: 'M',
      serviceId: 'serv-spa-relajante',
      groomerId: 'groomer-valeria',
      startsAt: `${day3}T10:00:00-05:00`,
      endsAt: `${day3}T12:00:00-05:00`,
      status: 'confirmed',
      totalCents: 10000,
      depositCents: 3000,
      paymentMethod: 'yape',
      paymentProofName: 'yape-toby-demo.png',
      expiresAt: `${day3}T10:00:00-05:00`,
      notes: 'Barba natural y bálsamo en almohadillas.',
      createdAt,
    },
  ];
}

export const SEED_DEMO_PETS: Pet[] = [
  {
    id: 'pet-demo-milo',
    ownerId: 'usr-demo-customer',
    name: 'Milo',
    species: 'dog',
    breed: 'Cobberdog mediano',
    size: 'M',
    coat: 'Ondulado suave',
    birthdate: '2022-05-14',
    careNotes: 'Prefiere secado tibio con difusor y premio de camote al terminar.',
    photoUrl: '/img/pets/milo-demo.jpg',
    groomEveryWeeks: 4,
  },
  {
    id: 'pet-demo-mochi',
    ownerId: 'usr-demo-customer',
    name: 'Mochi',
    species: 'cat',
    breed: 'Doméstico pelo corto',
    size: 'S',
    coat: 'Corto denso',
    birthdate: '2021-10-03',
    careNotes: 'Turno felino tranquilo, secado con toalla tibia sin ruido.',
    photoUrl: '/img/pets/mochi-demo.jpg',
    groomEveryWeeks: 8,
  },
];

export const WORKFLOW_STEPS = [
  {
    step: '01',
    time: '09:30 a. m.',
    title: 'Llegada y chequeo tranquilo',
    description: 'Saludamos a tu engreído sin prisas, revisamos nudos y confirmamos cómo prefieres el corte.',
  },
  {
    step: '02',
    time: '09:50 a. m.',
    title: 'Baño tibio con fórmula botánica',
    description: 'Usamos agua temperada, shampoos sin sulfatos y pausas breves si necesita estirarse.',
  },
  {
    step: '03',
    time: '10:30 a. m.',
    title: 'Secado silencioso y cepillado',
    description: 'Cero jaulas de secado. Trabajamos con toallas tibias y difusor de bajo ruido.',
  },
  {
    step: '04',
    time: '11:15 a. m.',
    title: 'Entrega con foto por WhatsApp',
    description: 'Te avisamos apenas esté listo junto a una foto de su nuevo look para que pases a recogerlo.',
  },
] as const;

export const DEMO_PET_PROFILE: DemoPetProfile = {
  name: 'Milo',
  species: 'Perro',
  breed: 'Cobberdog mediano',
  size: 'M',
  sizeLabel: 'Mediano (12 kg)',
  coatType: 'Ondulado suave · tendencia a nudos en orejas',
  frequencyWeeks: 4,
  favoriteNote: 'Prefiere secado tibio con difusor y premio de camote al terminar.',
  lastVisit: 'Hace 3 semanas · Baño + corte con Camila Rojas',
};

export const DEMO_PET_PROFILES: DemoPetProfile[] = [
  DEMO_PET_PROFILE,
  {
    name: 'Kiko',
    species: 'Perro',
    breed: 'Poodle toy',
    size: 'S',
    sizeLabel: 'Chico (4.8 kg)',
    coatType: 'Rizado fino · corte osito a tijera',
    frequencyWeeks: 5,
    favoriteNote: 'Patitas redondeadas y shampoo de avena sin fragancia intensa.',
    lastVisit: 'Hace 2 semanas · Baño + corte con Camila Rojas',
  },
  {
    name: 'Mochi',
    species: 'Gato',
    breed: 'Doméstico pelo corto',
    size: 'S',
    coatType: 'Manto corto denso · turno felino tranquilo',
    sizeLabel: 'Chico (4.2 kg)',
    frequencyWeeks: 8,
    favoriteNote: 'Secado con toalla tibia sin ruido y pausa para premio de atún.',
    lastVisit: 'Hace 5 semanas · Spa relajante con Valeria Quispe',
  },
  {
    name: 'Nala',
    species: 'Perro',
    breed: 'Golden retriever',
    size: 'L',
    sizeLabel: 'Grande (27 kg)',
    coatType: 'Doble manto · deslanado por capas',
    frequencyWeeks: 6,
    favoriteNote: 'Acondicionador desenredante en cola y cepillado suave de pecho.',
    lastVisit: 'Hace 4 semanas · Deslanado con Diego Salazar',
  },
];

export const HOUSE_RULES = [
  {
    number: '01',
    title: 'Cero jaulas de espera',
    description: 'Tu mascota descansa en corrales amplios y ventilados o junto a su groomer hasta que llegues.',
  },
  {
    number: '02',
    title: 'Un turno, un especialista',
    description: 'No apuramos citas ni rotamos manos. Quien lo recibe al entrar es quien lo entrega al salir.',
  },
  {
    number: '03',
    title: 'Ventana abierta al taller',
    description: 'Puedes asomarte en cualquier momento desde la barra de café mientras preparamos su baño.',
  },
  {
    number: '04',
    title: 'Productos honestos y suaves',
    description: 'Fórmulas botánicas pensadas para cuidar el pelaje y el aroma natural, sin perfumes invasivos.',
  },
] as const;
