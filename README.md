# luisterra.dev — Luis Sinisterra

Bilingual (EN / ES) publication on software engineering, AI systems, and deliberate learning, built with **Astro 5**, **React 19 Islands Architecture**, **MDX**, and **native CSS custom properties**.

## Architecture

- **Zero-JS Static Core (SSG):** Pages and prose compile to semantic HTML (`<header>`, `<nav>`, `<main>`, `<article>`, `<figure>`) with zero client JavaScript by default.
- **Selective Hydration (`client:visible`):** React 19 + MDX islands are configured for interactive components that hydrate only when scrolled into view.
- **Native CSS Design System:** Tokenized surfaces, fluid typography (`clamp()`), `color-mix()`, dark/light themes, and `prefers-reduced-motion` support in [`src/styles/tokens.css`](src/styles/tokens.css).
- **Accessibility & i18n:** Keyboard skip links, explicit `:focus-visible` rings, ARIA pressed states on controls, and paired `hreflang` routes (`/` and `/es/`).
- **Automated Verification:** Static type checking (`astro check`) plus Playwright E2E coverage ([`tests/site.spec.ts`](tests/site.spec.ts)) executed in GitHub Actions.

## Commands

```bash
pnpm install
pnpm dev        # local dev server at http://localhost:4321
pnpm build      # typecheck (astro check) + production static build
pnpm test:e2e   # Playwright E2E suite against astro preview
```
