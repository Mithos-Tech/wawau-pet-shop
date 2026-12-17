# Luvox Pet

Sitio web de demostración para estudio de grooming y pet shop en Lima, Perú, construido con React, TypeScript, Tailwind CSS, Framer Motion, React Router, Zustand y Zod.

## Modo de ejecución

Configura la variable de entorno en `.env` (basado en `.env.example`):

```env
VITE_MODE=local
```

En modo `local`, el catálogo, el stock, el carrito y los pedidos funcionan íntegramente en el navegador mediante `localStorage`.

## Scripts

- `bun run dev`: inicia el servidor de desarrollo en el puerto 3000.
- `bun run build`: genera la compilación de producción en `dist/`.
- `bun run preview`: previsualiza el build de producción.
- `bun run lint` (`npx tsc --noEmit`): verifica tipos de TypeScript en modo estricto.
- `bun run clean`: elimina la carpeta `dist/`.
