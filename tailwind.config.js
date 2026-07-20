/**
 * Tailwind v4 discovers content automatically; this file exists because
 * `src/app/index.css` loads it explicitly via `@config`. Theme tokens
 * (--color-bg, --color-bg-elevated) are defined in that stylesheet's
 * `@theme` block, not here.
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
};
