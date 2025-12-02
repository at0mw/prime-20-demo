# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build Commands

- `npm start` - Start development server at http://localhost:4200
- `npm run build` - Production build (output to `dist/`)
- `npm test` - Run unit tests with Karma
- `ng generate component <name>` - Generate new component

## Architecture

This is an Angular 20 application using:
- **Zoneless change detection** (`provideZonelessChangeDetection()`)
- **PrimeNG 20** for UI components with Aura theme preset
- **Tailwind CSS 4** with `tailwindcss-primeui` plugin for styling
- **Lazy-loaded routes** for page components

### Key Configuration

- **Dark mode**: Toggle with `.proav-dark` CSS class (configured in `app.config.ts`)
- **Prettier**: Single quotes, 100 char width, Angular HTML parser

### Project Structure

```
src/app/
├── components/     # Reusable components (e.g., dock-menu)
├── pages/          # Route page components (home, settings, weather)
├── app.config.ts   # Application providers (router, PrimeNG theme)
├── app.routes.ts   # Route definitions with lazy loading
└── app.ts          # Root component
```

### Styling

Global styles in `src/styles.css` import:
- PrimeIcons (`primeicons/primeicons.css`)
- Tailwind CSS
- TailwindCSS PrimeUI plugin

Use Tailwind utility classes alongside PrimeNG's design token classes (e.g., `bg-surface-50`, `text-primary-500`).
