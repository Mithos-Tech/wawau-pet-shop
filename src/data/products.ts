import type { Product, ProductVariant } from '@/src/types/domain';

export const PRODUCTS: Product[] = [
  {
    id: 'prod-croquetas-pollo',
    slug: 'croquetas-pollo-arroz',
    name: 'Croquetas pollo y arroz',
    brand: 'Huella Natural',
    description:
      'Alimento seco horneado lentamente con pollo deshuesado y arroz integral. Fórmula suave de fácil digestión pensada para el día a día.',
    categoryId: 'cat-alimento',
    species: ['dog'],
    lifeStage: 'adult',
    specialties: ['piel sensible', 'ligero'],
    images: ['/img/products/croquetas-pollo-arroz.jpg', '/img/products/croquetas-pollo-arroz-2.jpg'],
    isActive: true,
    isFeatured: true,
    pastel: 'durazno',
    usageGuide: 'Servir en dos tomas diarias según el peso de tu perro. Mantener el saco bien cerrado en un lugar fresco y seco.',
  },
  {
    id: 'prod-gato-salmon',
    slug: 'alimento-gato-salmon',
    name: 'Alimento gato salmón',
    brand: 'Bigotes',
    description:
      'Croquetas pequeñas con salmón del Pacífico y aceite de linaza para mantener un pelaje brillante y suave.',
    categoryId: 'cat-alimento',
    species: ['cat'],
    lifeStage: 'adult',
    specialties: ['sin cereales', 'piel sensible'],
    images: ['/img/products/alimento-gato-salmon.jpg', '/img/products/alimento-gato-salmon-2.jpg'],
    isActive: true,
    isFeatured: true,
    pastel: 'lila',
    usageGuide: 'Dejar disponible en porciones medidas durante el día junto a agua fresca renovada.',
  },
  {
    id: 'prod-shampoo-avena',
    slug: 'shampoo-de-avena',
    name: 'Shampoo de avena',
    brand: 'Pelo Sedoso',
    description:
      'Fórmula botánica sin sulfatos ni colorantes artificiales que limpia con suavidad y deja el manto fácil de peinar.',
    categoryId: 'cat-higiene',
    species: ['dog', 'cat'],
    lifeStage: 'all',
    specialties: ['piel sensible'],
    images: ['/img/products/shampoo-de-avena.jpg'],
    isActive: true,
    isFeatured: true,
    pastel: 'menta',
    usageGuide: 'Mojar con agua tibia, masajear desde el cuello hasta la cola durante 3 minutos y enjuagar por completo.',
  },
  {
    id: 'prod-arnes-confort',
    slug: 'arnes-confort',
    name: 'Arnés confort',
    brand: 'Paso Firme',
    description:
      'Arnés acolchado respirable con hebilla rápida y doble argolla en pecho y lomo para paseos cómodos sin tirones en el cuello.',
    categoryId: 'cat-accesorios',
    species: ['dog'],
    lifeStage: 'all',
    specialties: ['ligero'],
    images: ['/img/products/arnes-confort.jpg', '/img/products/arnes-confort-2.jpg'],
    isActive: true,
    isFeatured: true,
    pastel: 'lila',
    usageGuide: 'Ajustar dejando espacio para dos dedos entre la cinta y el pecho antes de salir a pasear.',
  },
  {
    id: 'prod-cama-nube',
    slug: 'cama-nube',
    name: 'Cama nube',
    brand: 'Siesta',
    description:
      'Borde envolvente acolchado y funda con cierre desmontable apta para lavadora en ciclo suave.',
    categoryId: 'cat-camas',
    species: ['dog', 'cat', 'small'],
    lifeStage: 'all',
    specialties: ['piel sensible'],
    images: ['/img/products/cama-nube.jpg'],
    isActive: true,
    isFeatured: true,
    pastel: 'durazno',
    usageGuide: 'Retirar el relleno interno antes de lavar la funda en agua fría y secar a la sombra.',
  },
  {
    id: 'prod-rascador-torre',
    slug: 'rascador-torre',
    name: 'Rascador torre',
    brand: 'Bigotes',
    description:
      'Poste estable de sisal natural de 75 cm con plataforma superior tapizada en felpa lavable.',
    categoryId: 'cat-juguetes',
    species: ['cat'],
    lifeStage: 'all',
    specialties: [],
    images: ['/img/products/rascador-torre.jpg'],
    isActive: true,
    isFeatured: true,
    pastel: 'menta',
    usageGuide: 'Ubicar cerca de una ventana o zona de paso frecuente para invitarlo a estirar las uñas allí.',
  },
  {
    id: 'prod-bocaditos-camote',
    slug: 'bocaditos-camote-pato',
    name: 'Bocaditos camote y pato',
    brand: 'Huella Natural',
    description:
      'Láminas deshidratadas a baja temperatura sin harinas ni preservantes, ideales para premiar tras el cepillado.',
    categoryId: 'cat-snacks',
    species: ['dog'],
    lifeStage: 'all',
    specialties: ['sin cereales', 'ligero'],
    images: ['/img/products/bocaditos-camote-pato.jpg'],
    isActive: true,
    isFeatured: true,
    pastel: 'durazno',
    usageGuide: 'Partir en trozos pequeños durante sesiones de paseo o entrenamiento; no superar el 10 % de la ración diaria.',
  },
  {
    id: 'prod-churu-atun',
    slug: 'crema-atun-bonito',
    name: 'Cremitas de atún y bonito',
    brand: 'Bigotes',
    description:
      'Pack de sobres cremosos de textura suave para consentir a tu gato después del corte de uñas.',
    categoryId: 'cat-snacks',
    species: ['cat'],
    lifeStage: 'all',
    specialties: ['sin cereales', 'ligero'],
    images: ['/img/products/crema-atun-bonito.jpg'],
    isActive: true,
    isFeatured: false,
    pastel: 'lila',
    usageGuide: 'Servir directamente del sobre o sobre su plato habitual a temperatura ambiente.',
  },
  {
    id: 'prod-cepillo-deslanador',
    slug: 'cepillo-carda-suave',
    name: 'Carda doble flexible',
    brand: 'Pelo Sedoso',
    description:
      'Púas con punta protegida y cabezal articulado para desenredar nudos sin jalar la piel.',
    categoryId: 'cat-higiene',
    species: ['dog', 'cat', 'small'],
    lifeStage: 'all',
    specialties: ['piel sensible'],
    images: ['/img/products/cepillo-carda-suave.jpg'],
    isActive: true,
    isFeatured: true,
    pastel: 'menta',
    usageGuide: 'Cepillar en capas por secciones cortas siguiendo la dirección de crecimiento del manto.',
  },
  {
    id: 'prod-balsamo-almohadillas',
    slug: 'balsamo-almohadillas-karite',
    name: 'Bálsamo de patitas karité',
    brand: 'Pelo Sedoso',
    description:
      'Barra humectante de manteca de karité y caléndula para proteger almohadillas tras caminatas en asfalto.',
    categoryId: 'cat-higiene',
    species: ['dog'],
    lifeStage: 'adult',
    specialties: ['piel sensible'],
    images: ['/img/products/balsamo-almohadillas-karite.jpg'],
    isActive: true,
    isFeatured: false,
    pastel: 'menta',
    usageGuide: 'Aplicar una capa ligera en las almohadillas limpias antes de dormir.',
  },
  {
    id: 'prod-correa-manos-libres',
    slug: 'correa-paseo-biothane',
    name: 'Correa paseo impermeable',
    brand: 'Paso Firme',
    description:
      'Cinta lavable que no absorbe olores ni humedad, equipada con mosquetón giratorio ligero.',
    categoryId: 'cat-accesorios',
    species: ['dog'],
    lifeStage: 'all',
    specialties: ['ligero'],
    images: ['/img/products/correa-paseo-biothane.jpg'],
    isActive: true,
    isFeatured: false,
    pastel: 'lila',
    usageGuide: 'Enjuagar con agua y jabón neutro tras paseos en parque húmedo o playa.',
  },
  {
    id: 'prod-manta-sofa',
    slug: 'manta-protectora-lino',
    name: 'Manta suave de algodón',
    brand: 'Siesta',
    description:
      'Cobertor reversible en tejido fresco para sillón, asiento del auto o transportadora.',
    categoryId: 'cat-camas',
    species: ['dog', 'cat', 'small'],
    lifeStage: 'senior',
    specialties: ['piel sensible'],
    images: ['/img/products/manta-protectora-lino.jpg'],
    isActive: true,
    isFeatured: false,
    pastel: 'durazno',
    usageGuide: 'Lavable a máquina en programa delicado.',
  },
  {
    id: 'prod-alfombra-olfato',
    slug: 'alfombra-olfato-bosque',
    name: 'Alfombra de olfato',
    brand: 'Paso Firme',
    description:
      'Base antideslizante con tiras de polar suave para esconder bocaditos y estimular el olfato en casa.',
    categoryId: 'cat-juguetes',
    species: ['dog', 'small'],
    lifeStage: 'all',
    specialties: ['ligero'],
    images: ['/img/products/alfombra-olfato-bosque.jpg'],
    isActive: true,
    isFeatured: false,
    pastel: 'menta',
    usageGuide: 'Esconder premios secos entre los pliegues y supervisar los primeros usos.',
  },
  {
    id: 'prod-alimento-cachorro',
    slug: 'croquetas-cachorro-cordero',
    name: 'Croquetas cordero y avena',
    brand: 'Huella Natural',
    description:
      'Receta equilibrada de bocado pequeño con cordero y avena molida para etapas de crecimiento.',
    categoryId: 'cat-alimento',
    species: ['dog'],
    lifeStage: 'puppy_kitten',
    specialties: ['sin cereales', 'piel sensible'],
    images: ['/img/products/croquetas-cachorro-cordero.jpg'],
    isActive: true,
    isFeatured: false,
    pastel: 'durazno',
    usageGuide: 'Humedecer ligeramente con agua tibia durante los primeros meses si prefiere textura blanda.',
  },
];

export const PRODUCT_VARIANTS: ProductVariant[] = [
  // Croquetas pollo y arroz
  { id: 'pres-pollo-3kg', productId: 'prod-croquetas-pollo', sku: 'HN-POL-3K', label: '3 kg', priceCents: 5900, compareAtCents: 6800, stock: 14, restockDays: 18, isActive: true },
  { id: 'pres-pollo-7kg', productId: 'prod-croquetas-pollo', sku: 'HN-POL-7K', label: '7.5 kg', priceCents: 11900, stock: 4, restockDays: 32, isActive: true },
  { id: 'pres-pollo-15kg', productId: 'prod-croquetas-pollo', sku: 'HN-POL-15K', label: '15 kg', priceCents: 21900, compareAtCents: 23900, stock: 6, restockDays: 55, isActive: true },

  // Alimento gato salmón
  { id: 'pres-salmon-15kg', productId: 'prod-gato-salmon', sku: 'BG-SAL-15', label: '1.5 kg', priceCents: 4900, stock: 11, restockDays: 24, isActive: true },
  { id: 'pres-salmon-4kg', productId: 'prod-gato-salmon', sku: 'BG-SAL-4K', label: '4 kg', priceCents: 10900, compareAtCents: 12200, stock: 3, restockDays: 50, isActive: true },

  // Shampoo de avena
  { id: 'pres-shampoo-250', productId: 'prod-shampoo-avena', sku: 'PS-AV-250', label: '250 ml', priceCents: 3200, stock: 18, isActive: true },
  { id: 'pres-shampoo-500', productId: 'prod-shampoo-avena', sku: 'PS-AV-500', label: '500 ml', priceCents: 5500, compareAtCents: 6200, stock: 5, isActive: true },

  // Arnés confort
  { id: 'pres-arnes-s', productId: 'prod-arnes-confort', sku: 'PF-ARN-S', label: 'Talla S', priceCents: 4900, stock: 9, isActive: true },
  { id: 'pres-arnes-m', productId: 'prod-arnes-confort', sku: 'PF-ARN-M', label: 'Talla M', priceCents: 5500, stock: 3, isActive: true },
  { id: 'pres-arnes-l', productId: 'prod-arnes-confort', sku: 'PF-ARN-L', label: 'Talla L', priceCents: 6200, stock: 0, isActive: true },

  // Cama nube
  { id: 'pres-cama-s', productId: 'prod-cama-nube', sku: 'SS-CN-60', label: '60 cm', priceCents: 8900, stock: 8, isActive: true },
  { id: 'pres-cama-m', productId: 'prod-cama-nube', sku: 'SS-CN-80', label: '80 cm', priceCents: 10900, compareAtCents: 12500, stock: 4, isActive: true },
  { id: 'pres-cama-l', productId: 'prod-cama-nube', sku: 'SS-CN-100', label: '100 cm', priceCents: 12900, stock: 2, isActive: true },

  // Rascador torre
  { id: 'pres-rascador-uni', productId: 'prod-rascador-torre', sku: 'BG-RT-75', label: '75 cm', priceCents: 14900, compareAtCents: 16900, stock: 5, isActive: true },

  // Bocaditos camote y pato
  { id: 'pres-camote-120', productId: 'prod-bocaditos-camote', sku: 'HN-CP-120', label: '120 g', priceCents: 2400, stock: 16, restockDays: 20, isActive: true },
  { id: 'pres-camote-250', productId: 'prod-bocaditos-camote', sku: 'HN-CP-250', label: '250 g', priceCents: 4200, stock: 6, restockDays: 35, isActive: true },

  // Cremitas de atún y bonito
  { id: 'pres-atun-4', productId: 'prod-churu-atun', sku: 'BG-AT-4', label: '4 sobres', priceCents: 1800, stock: 20, isActive: true },
  { id: 'pres-atun-12', productId: 'prod-churu-atun', sku: 'BG-AT-12', label: '12 sobres', priceCents: 4900, compareAtCents: 5400, stock: 9, restockDays: 30, isActive: true },

  // Carda doble flexible
  { id: 'pres-carda-s', productId: 'prod-cepillo-deslanador', sku: 'PS-CR-S', label: 'Cabezal S', priceCents: 3800, stock: 10, isActive: true },
  { id: 'pres-carda-m', productId: 'prod-cepillo-deslanador', sku: 'PS-CR-M', label: 'Cabezal M', priceCents: 4600, stock: 3, isActive: true },

  // Bálsamo de patitas
  { id: 'pres-balsamo-50', productId: 'prod-balsamo-almohadillas', sku: 'PS-BL-50', label: '50 g', priceCents: 2900, stock: 0, isActive: true },

  // Correa paseo impermeable
  { id: 'pres-correa-15', productId: 'prod-correa-manos-libres', sku: 'PF-COR-15', label: '1.5 m', priceCents: 4500, stock: 8, isActive: true },
  { id: 'pres-correa-30', productId: 'prod-correa-manos-libres', sku: 'PF-COR-30', label: '3.0 m', priceCents: 5800, stock: 4, isActive: true },

  // Manta suave de algodón
  { id: 'pres-manta-m', productId: 'prod-manta-sofa', sku: 'SS-MN-90', label: '90 × 120 cm', priceCents: 6400, stock: 7, isActive: true },

  // Alfombra de olfato
  { id: 'pres-alfombra-uni', productId: 'prod-alfombra-olfato', sku: 'PF-ALF-55', label: '55 × 55 cm', priceCents: 6800, compareAtCents: 7900, stock: 6, isActive: true },

  // Croquetas cordero y avena
  { id: 'pres-cordero-3kg', productId: 'prod-alimento-cachorro', sku: 'HN-CC-3K', label: '3 kg', priceCents: 6500, stock: 10, restockDays: 21, isActive: true },
  { id: 'pres-cordero-7kg', productId: 'prod-alimento-cachorro', sku: 'HN-CC-7K', label: '7.5 kg', priceCents: 12900, stock: 5, restockDays: 40, isActive: true },
];
