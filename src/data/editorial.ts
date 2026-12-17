import type { FaqItem, JournalArticle, Review } from '@/src/types/domain';

export const REVIEWS: Review[] = [
  {
    id: 'rev-1',
    author: 'Andrea Mendoza',
    district: 'Miraflores',
    petName: 'Kiko',
    petType: 'Poodle toy',
    serviceOrProduct: 'Baño + corte',
    rating: 5,
    quote: 'Kiko antes temblaba al entrar a cualquier peluquería. Acá entra moviendo la cola y sale esponjoso, sin olor artificial.',
  },
  {
    id: 'rev-2',
    author: 'Sebastián Paredes',
    district: 'San Isidro',
    petName: 'Nala',
    petType: 'Golden retriever',
    serviceOrProduct: 'Deslanado y cepillado',
    rating: 5,
    quote: 'El deslanado con Diego nos salvó el sillón. Nos mandaron foto apenas terminó y el pelaje le quedó suavecito.',
  },
  {
    id: 'rev-3',
    author: 'Lucía Chávez',
    district: 'Barranco',
    petName: 'Mochi',
    petType: 'Gata doméstica',
    serviceOrProduct: 'Alimento gato salmón',
    rating: 5,
    quote: 'El recordatorio de reposición por WhatsApp llega justo cuando nos quedan dos días de bolsa. Súper práctico.',
  },
  {
    id: 'rev-4',
    author: 'Rodrigo Alarcón',
    district: 'Surco',
    petName: 'Toby',
    petType: 'Schnauzer',
    serviceOrProduct: 'Baño + corte',
    rating: 5,
    quote: 'Camila entendió al toque el largo de barba que queríamos. Además la entrega en el mismo día de las croquetas fue puntual.',
  },
  {
    id: 'rev-5',
    author: 'Mariana Torres',
    district: 'San Borja',
    petName: 'Bimba',
    petType: 'Beagle',
    serviceOrProduct: 'Cama nube',
    rating: 5,
    quote: 'La cama nube se lava rapidísimo y no pierde forma. Bimba no se despega de su rincón desde que llegó.',
  },
  {
    id: 'rev-6',
    author: 'Gonzalo Núñez',
    district: 'Jesús María',
    petName: 'Oreo',
    petType: 'Mestizo mediano',
    serviceOrProduct: 'Spa relajante',
    rating: 5,
    quote: 'Me encantó que en su ficha anotaran que no le gusta el secador fuerte. El trato fue paciente de inicio a fin.',
  },
  {
    id: 'rev-7',
    author: 'Paula Benavides',
    district: 'Magdalena',
    petName: 'Coco',
    petType: 'Shih Tzu',
    serviceOrProduct: 'Shampoo de avena',
    rating: 5,
    quote: 'Compramos el shampoo de avena para los baños en casa entre citas y le deja las orejitas impecables.',
  },
  {
    id: 'rev-8',
    author: 'Álvaro Huamán',
    district: 'Lince',
    petName: 'Simba',
    petType: 'Gato naranja',
    serviceOrProduct: 'Rascador torre',
    rating: 5,
    quote: 'Sólido de verdad. Simba se trepa corriendo y la base no se mueve ni un milímetro.',
  },
  {
    id: 'rev-9',
    author: 'Daniela Flores',
    district: 'Surquillo',
    petName: 'Lola',
    petType: 'Corgi',
    serviceOrProduct: 'Arnés confort',
    rating: 5,
    quote: 'El arnés le calza perfecto en el pecho sin rozarle las axilas en los paseos largos por el malecón.',
  },
];

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'art-cepillado-casa',
    slug: 'como-cepillar-en-casa-sin-estirar-el-pelo',
    title: 'Cómo cepillar en casa en 5 minutos sin formar nudos ocultos',
    excerpt: 'La técnica por capas con carda flexible para mantener el manto aireado entre citas de grooming.',
    category: 'Cuidado del pelaje',
    tags: ['Pelaje', 'Rutina en casa'],
    publishedAt: '14 de noviembre',
    readMinutes: 4,
    image: '/img/blog/cepillado-en-casa.jpg',
    pastel: 'lila',
    sections: [
      {
        id: 'por-capas',
        heading: 'Cepilla por capas desde la piel hacia afuera',
        paragraphs: [
          'El error más común en mantos rizados o largos es pasar el cepillo solo por la superficie. Eso alisa la capa superior pero deja nudos compactos pegados a la piel.',
          'Separa el pelaje con una mano en líneas horizontales y desliza una carda de púas suaves con movimientos cortos, sin raspar.',
        ],
      },
      {
        id: 'zonas-clave',
        heading: 'Tres zonas que siempre conviene revisar',
        paragraphs: [
          'Detrás de las orejas, las axilas donde roza el arnés y la parte interna de las patas son los primeros puntos en enredarse después de un paseo húmedo en Lima.',
          'Si encuentras un nudo firme, sujétalo entre tus dedos cerca de la raíz para no tirar de la piel y desármalo poco a poco con spray desenredante.',
        ],
      },
      {
        id: 'cierre-premio',
        heading: 'Sesiones breves y con premio al cerrar',
        paragraphs: [
          'Cinco minutos tres veces por semana funcionan mucho mejor que una hora el domingo. Termina siempre con una caricia o un snack ligero para que asocie el cepillo con calma.',
        ],
      },
    ],
    cta: {
      label: 'Ver productos de higiene y cepillado',
      to: '/tienda?categoria=cat-higiene',
    },
  },
  {
    id: 'art-transicion-alimento',
    slug: 'calcular-cada-cuanto-reponer-su-saco',
    title: 'Cómo calcular la fecha exacta en que se acaba el saco de croquetas',
    excerpt: 'Una guía práctica por peso y ración diaria para no quedarte sin comida un domingo por la noche.',
    category: 'Rutina diaria',
    tags: ['Alimentación', 'Rutina en casa'],
    publishedAt: '28 de noviembre',
    readMinutes: 3,
    image: '/img/blog/reposicion-alimento.jpg',
    pastel: 'durazno',
    sections: [
      {
        id: 'calculo-simple',
        heading: 'Divide los gramos del saco entre su porción diaria',
        paragraphs: [
          'Un saco de 3 kg equivale a 3000 gramos. Si tu perro o gato consume 150 gramos al día divididos en dos tomas, esa bolsa durará exactamente 20 días.',
          'Conviene anotar la fecha de apertura con plumón en una esquina del empaque o programar un recordatorio en tu teléfono para el día 16.',
        ],
      },
      {
        id: 'conservacion',
        heading: 'Cómo guardar las croquetas para que no pierdan aroma',
        paragraphs: [
          'La humedad limeña ablanda rápido las croquetas abiertas. Cierra siempre la bolsa original sacando el exceso de aire y guárdala dentro de un contenedor hermético limpio.',
          'Evita verter el alimento suelto directo en el plástico sin lavar el recipiente entre sacos, ya que los aceites naturales se oxidan con los días.',
        ],
      },
    ],
    cta: {
      label: 'Explorar alimentos en la tienda',
      to: '/tienda?categoria=cat-alimentos',
    },
  },
  {
    id: 'art-primer-bano',
    slug: 'preparar-a-tu-perro-para-su-primer-bano',
    title: 'Qué llevar y cómo preparar a un cachorro para su primer baño',
    excerpt: 'Consejos sencillos de paseo previo, premios favoritos y tiempos tranquilos para que disfrute la experiencia.',
    category: 'Grooming',
    tags: ['Grooming', 'Cachorros'],
    publishedAt: '09 de diciembre',
    readMinutes: 5,
    image: '/img/blog/primer-bano-tranquilo.jpg',
    pastel: 'menta',
    sections: [
      {
        id: 'antes-de-salir',
        heading: 'Un paseo corto antes de entrar al estudio',
        paragraphs: [
          'Llegar tras una caminata tranquila de 10 minutos ayuda a que haya descargado energía inicial y haya hecho sus necesidades antes de subir a la mesa.',
          'Evita darle comida muy abundante justo antes de la cita para que se sienta cómodo durante el baño tibio.',
        ],
      },
      {
        id: 'en-el-salon',
        heading: 'Su premio favorito marca la diferencia',
        paragraphs: [
          'Si tu cachorro tiene un snack blando que adora, tráelo en su bolsita. Nuestros groomers lo usarán entre el lavado de patitas y el secado suave para construir confianza.',
          'Para primeras visitas recomendamos comenzar con una Mini higiene o un Baño esencial antes de intentar cortes completos.',
        ],
      },
    ],
    cta: {
      label: 'Reservar cita de grooming',
      to: '/grooming',
    },
  },
  {
    id: 'art-bano-gatos',
    slug: 'turnos-silenciosos-para-gatos-sin-estres',
    title: 'Por qué los gatos necesitan horarios tranquilos y secado sin ruido fuerte',
    excerpt: 'Pequeños ajustes de sonido, temperatura y toallas tibias que transforman el cuidado del manto felino.',
    category: 'Grooming',
    tags: ['Grooming', 'Gatos'],
    publishedAt: '12 de diciembre',
    readMinutes: 4,
    image: '/img/blog/bano-gatos.jpg',
    pastel: 'lila',
    sections: [
      {
        id: 'ambiente-calmo',
        heading: 'El entorno cuenta más que la velocidad',
        paragraphs: [
          'Los gatos perciben vibraciones y ruidos agudos con mucha más intensidad. Por eso programamos sus turnos en momentos de menor movimiento en el salón.',
          'El uso de transportadora cubierta con una manta que huela a casa hace que el trayecto hasta el estudio sea mucho más predecible.',
        ],
      },
      {
        id: 'cepillado-regular',
        heading: 'Mantener el pelo suelto bajo control en casa',
        paragraphs: [
          'Un cepillado semanal con guante o peine metálico de puntas redondeadas retira el pelo muerto antes de que se enrede en el cuello o la base de la cola.',
        ],
      },
    ],
    cta: {
      label: 'Conocer horarios con Valeria Quispe',
      to: '/grooming',
    },
  },
  {
    id: 'art-paseos-lima',
    slug: 'limpiar-patitas-despues-del-parque',
    title: 'Rutina de dos minutos para limpiar patitas tras pasear por el malecón',
    excerpt: 'Cómo retirar arena, garúa y humedad entre los dedos sin resecar las almohadillas.',
    category: 'Rutina diaria',
    tags: ['Rutina en casa', 'Pelaje'],
    publishedAt: '15 de diciembre',
    readMinutes: 3,
    image: '/img/blog/limpieza-patitas.jpg',
    pastel: 'durazno',
    sections: [
      {
        id: 'toalla-puerta',
        heading: 'Prepara una estación simple junto a la puerta',
        paragraphs: [
          'Tener una toalla de microfibra exclusiva y un recipiente con agua tibia o espuma limpiadora suave ahorra manchas en los muebles y mantiene los pliegues entre dedos limpios.',
        ],
      },
      {
        id: 'secar-bien',
        heading: 'Secar entre almohadillas es clave',
        paragraphs: [
          'Después de limpiar, presiona suavemente la toalla entre los dedos para quitar la humedad retenida por el césped o la neblina de Lima.',
        ],
      },
    ],
    cta: {
      label: 'Ver arneses y accesorios de paseo',
      to: '/tienda?categoria=cat-paseo',
    },
  },
  {
    id: 'art-enriquecimiento-lluvia',
    slug: 'juegos-de-olfato-para-tardes-tranquilas',
    title: 'Tres juegos de olfato sencillos para entretener en casa durante 15 minutos',
    excerpt: 'Ideas con premios pequeños y alfombras olfativas para estimular la mente sin sobreexcitar.',
    category: 'Bienestar',
    tags: ['Bienestar', 'Rutina en casa'],
    publishedAt: '16 de diciembre',
    readMinutes: 4,
    image: '/img/blog/juegos-olfato.jpg',
    pastel: 'menta',
    sections: [
      {
        id: 'olfato-calma',
        heading: 'Olfatear cansa más que correr sin rumbo',
        paragraphs: [
          'Esconder cuatro o cinco bocados pequeños entre los pliegues de una alfombra de tela o debajo de vasos de plástico invita a tu mascota a resolver un reto tranquilo.',
        ],
      },
      {
        id: 'rotar-juguetes',
        heading: 'Rotar juguetes mantiene el interés vivo',
        paragraphs: [
          'En lugar de dejar todos los mordedores en el suelo, guarda la mitad y cámbialos cada lunes. Sentirán que estrenan juguete todas las semanas.',
        ],
      },
    ],
    cta: {
      label: 'Ver juguetes y snacks en tienda',
      to: '/tienda?categoria=cat-juguetes',
    },
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: '¿Cuánto dura una cita de baño o baño + corte?',
    answer: 'Según la talla y el estado del manto, un Baño esencial toma entre 60 y 150 minutos y un Baño + corte entre 90 y 210 minutos. Trabajamos sin apuros y te avisamos por WhatsApp apenas esté listo.',
  },
  {
    id: 'faq-2',
    question: '¿Usan jaulas para secar o esperar?',
    answer: 'No. En Luvox Pet tenemos política de cero jaulas de secado ni espera encerrada. Tu engreído descansa en corrales amplios o junto a su estilista.',
  },
  {
    id: 'faq-3',
    question: '¿A qué distritos de Lima hacen delivery y cuánto cuesta?',
    answer: 'Llegamos a 18 distritos de Lima Metropolitana con tarifas entre S/ 8.00 y S/ 13.00 según la zona. Si tu pedido supera los S/ 150.00, el envío es gratis.',
  },
  {
    id: 'faq-4',
    question: '¿Cómo funciona la reposición programada de alimento?',
    answer: 'Calculamos la duración aproximada de la bolsa según el peso de tu perro o gato y te escribimos un recordatorio unos días antes para confirmar si deseas repetir el pedido.',
  },
  {
    id: 'faq-5',
    question: '¿Atienden gatos en el servicio de grooming?',
    answer: 'Sí, contamos con horarios tranquilos dedicados a gatos y especialistas capacitadas en manejo felino suave.',
  },
  {
    id: 'faq-6',
    question: '¿Qué pasa si llego unos minutos tarde o necesito reprogramar?',
    answer: 'Tienes 15 minutos de tolerancia para conservar tu turno sin recargo. Si necesitas mover la cita, puedes avisarnos hasta 4 horas antes.',
  },
  {
    id: 'faq-7',
    question: '¿Ofrecen consultas veterinarias o diagnósticos médicos?',
    answer: 'No. Luvox Pet es exclusivamente un estudio de grooming estético y pet shop. Para cualquier consulta de salud siempre recomendamos acudir a tu veterinaria de confianza.',
  },
  {
    id: 'faq-8',
    question: '¿Qué medios de pago aceptan en este sitio de demostración?',
    answer: 'Este sitio es una demostración interactiva sin cobros reales. En la interfaz mostramos los métodos de referencia Yape y Plin (999 999 999 · Luvox Pet DEMO).',
  },
];
