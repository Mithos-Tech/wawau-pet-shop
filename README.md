# Wawau · Pet Shop & Grooming (Demo)

Prototipo web interactivo para tienda de mascotas y estudio de grooming en Lima, Perú. Construido con **React 19**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **React Router**, **Zustand** y **Zod**.

> **Nota de demostración y privacidad:** Esta aplicación funciona íntegramente en el navegador en modo local (`VITE_MODE=local`). No procesa pagos reales, no utiliza bases de datos externas y no contiene direcciones físicas reales, correos personales ni datos de contacto reales.

## Funcionalidades principales

- **Home editorial e interactiva:** Hero con comparador antes/después ligado al scroll, categorías curadas, productos destacados, calculadora de tarifas por talla, fichas de mascotas y reseñas.
- **Tienda y carrito (`/tienda`, `/producto/:slug`, `/carrito`, `/checkout`, `/pedido/:code`):** Filtros combinables por especie, categoría, etapa y especialidad; control de stock en `localStorage`; cálculo de delivery por distrito en Lima y flujo de pago demo con Yape/Plin.
- **Agenda de grooming (`/grooming`, `/cita/:code`):** Disponibilidad calculada en hora fija de Lima (`UTC-5`) sobre grilla de 30 minutos, retención temporal de 120 minutos y subida simulada de comprobante.
- **Cuenta demo y contenido (`/cuenta`, `/diario`, `/legal/*`, `/libro-de-reclamaciones`):** Sesión demo por roles sin contraseñas, CRUD de fichas de mascotas, diario con filtros por etiqueta y Libro de Reclamaciones con validación de documentos peruanos e impresión de constancia.

## Configuración local

1. Instala las dependencias:

```bash
bun install
# o: npm install
```

2. Crea `.env` a partir de `.env.example`:

```env
VITE_MODE=local
```

## Scripts disponibles

- `bun run dev` (`npm run dev`): inicia el servidor de desarrollo en el puerto `3000`.
- `bun run build` (`npm run build`): genera el bundle de producción en `dist/`.
- `bun run preview` (`npm run preview`): previsualiza la compilación de producción.
- `bun run lint` (`npm run lint`): ejecuta `tsc --noEmit` para verificación estricta de tipos.
- `bun run clean` (`npm run clean`): elimina la carpeta `dist/`.
