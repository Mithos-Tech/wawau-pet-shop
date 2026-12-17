export type PastelTone = 'lila' | 'durazno' | 'menta';

export const BRAND = {
  name: 'Luvox Pet',
  wordmarkUpper: 'LUVOX PET',
  city: 'Lima, Perú',
  studioAddress: 'Calle Los Pinos 248, Miraflores · Lima (dirección ficticia)',
  tagline: 'Grooming sin apuros y pet shop curado para perros y gatos en Lima.',
  demoNotice: 'Sitio de demostración · datos ficticios · sin pagos reales',
  demoContactToast: 'Demo: este contacto está deshabilitado',
  currencySymbol: 'S/',
  freeShippingThresholdCents: 15000,
  hours: [
    { label: 'Lunes a sábado', value: '9:00 a. m. – 7:00 p. m.' },
    { label: 'Domingos', value: '10:00 a. m. – 3:00 p. m.' },
  ],
  demoPayments: [
    {
      method: 'Yape',
      number: '999 999 999',
      holder: 'Luvox Pet DEMO',
    },
    {
      method: 'Plin',
      number: '999 999 999',
      holder: 'Luvox Pet DEMO',
    },
  ],
  hasHeroVideo: false,
} as const;
