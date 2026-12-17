export type PastelTone = 'lila' | 'durazno' | 'menta';

export const BRAND = {
  name: 'Wawau',
  wordmarkUpper: 'WAWAU',
  city: 'Lima, Perú',
  studioAddress: 'Lima Metropolitana · Perú (dirección referencial de demostración)',
  tagline: 'Pet shop y estudio de grooming para perros y gatos en Lima.',
  demoNotice: 'Wawau · Sitio de demostración · datos ficticios · sin pagos reales',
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
      holder: 'Wawau DEMO',
    },
    {
      method: 'Plin',
      number: '999 999 999',
      holder: 'Wawau DEMO',
    },
  ],
  hasHeroVideo: false,
} as const;
