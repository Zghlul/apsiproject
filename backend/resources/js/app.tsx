import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

/**
 * Titik masuk Inertia.js (React) untuk Laravel — Kerangka Skeleton.
 * Halaman frontend saat ini berada pada root `src/pages/*.tsx`.
 */
createInertiaApp({
  title: (title) => (title ? `${title} — Warung Ucok Rambe` : 'Warung Ucok Rambe'),
  resolve: (name) => {
    const pages = import.meta.glob('./Pages/**/*.tsx', { eager: true });
    return pages[`./Pages/${name}.tsx`];
  },
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />);
  },
});
