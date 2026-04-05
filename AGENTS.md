<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md — GKAU (Genç Kalite Kulübü)

Guidelines for AI agents working in this Next.js 16 + React 19 codebase.

## Build Commands

```bash
npm run dev       # Start dev server with webpack
npm run build     # Production build
npm run start     # Start production server
npm run lint      # Run ESLint
```

**No test runner configured.** To run a single test (after installing Vitest):
```bash
npm install -D vitest @vitejs/plugin-react
# Add to package.json: "test": "vitest", "test:ui": "vitest --ui"
npx vitest run src/path/to/test.ts    # Run single test file
npx vitest run --reporter=verbose     # Run all tests with details
```

## Project Structure

```
src/
├── app/                 # Next.js App Router (Server Components default)
│   ├── api/            # API routes
│   ├── admin/          # Admin panel routes
│   ├── (public)/       # Public pages (grouping - no URL segment)
│   └── globals.css     # Tailwind v4 config with @theme
├── components/         # React components
│   ├── ui/             # Reusable UI (Button, Card, Input)
│   ├── layout/         # Header, Footer, MobileMenu
│   ├── home/           # Homepage sections
│   ├── admin/          # Admin-specific components
│   ├── motion/         # Animation components
│   └── shared/         # Shared utilities
├── lib/                # Utility functions
│   ├── supabase/       # Supabase clients (client.ts, server.ts)
│   ├── utils.ts        # cn(), formatDate, slugify
│   └── error-messages.ts
├── context/            # React contexts
├── types/              # TypeScript types
└── config/             # Configuration
```

## Code Style

### TypeScript

- **Strict mode enabled** — no implicit any
- Use explicit return types for exported functions
- Use `interface` for object types, `type` for unions
- Path alias `@/` maps to `src/`

### Naming Conventions

- **Components:** PascalCase (`Button.tsx`, `Header.tsx`)
- **Hooks:** camelCase with `use` prefix (`useAuth.ts`)
- **Utils:** camelCase (`formatDate`, `slugify`)
- **Files:** kebab-case (`language-context.tsx`, `error-messages.ts`)
- **Types/Interfaces:** PascalCase (`Announcement`, `Language`)
- **Constants:** UPPER_SNAKE_CASE

### Import Order

```typescript
import { useState } from 'react';              // 1. React/Next
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/ssr'; // 2. Third-party
import { Button } from '@/components/ui/Button'; // 3. Internal (@/)
import { cn } from '@/lib/utils';
import type { Announcement } from '@/types';   // 4. Types
```

### Component Pattern

Use `forwardRef` for interactive elements, always set `displayName`:

```typescript
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  isLoading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', isLoading, children, ...props }, ref) => {
    return <button ref={ref} {...props}>{children}</button>;
  }
);

Button.displayName = 'Button';
```

### Styling (Tailwind CSS v4)

- Custom colors defined in `globals.css` with `@theme`
- Use `cn()` utility for conditional classes
- Prefer Tailwind utilities over custom CSS
- Colors: `--color-primary` (#1B2A4A), `--color-accent` (#E31837)

```typescript
// Good
className={cn('px-4 py-2', variant === 'primary' && 'bg-primary-dark')}

// Avoid
className={`px-4 py-2 ${variant === 'primary' ? 'bg-primary-dark' : ''}`}
```

### Error Handling

Return `null` for expected failures, use `getFriendlyErrorMessage()` for user errors:

```typescript
export function sanitizeUrl(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' 
      ? parsed.href 
      : null;
  } catch {
    return null;
  }
}

try {
  await saveData();
} catch (error) {
  const message = getFriendlyErrorMessage(error, 'save');
  toast.error(message);
}
```

### Documentation

- JSDoc comments in **Turkish**
- Document complex logic and utilities
- Keep comments concise

### Internationalization (i18n)

- Support Turkish (`tr`) and English (`en`)
- Database fields use suffixes: `_tr`, `_en`
- Use `LanguageProvider` and `useLanguage()` hook

```typescript
const translations = {
  tr: { title: 'Hakkımızda' },
  en: { title: 'About Us' }
};
const lang = searchParams.lang === 'en' ? 'en' : 'tr';
const t = translations[lang];
```

### Supabase

```typescript
// Server Component
import { createClient } from '@/lib/supabase/server';
const supabase = await createClient();

// Client Component
import { createClient } from '@/lib/supabase/client';
const supabase = createClient();
```

### Dead Code Elimination

**Remove immediately:**
- Unused imports
- Functions never called
- Variables never read
- Commented-out code (3+ lines)
- console.log/debugger statements

**Before removing:** Check for dynamic imports and side effects.

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY=
CLOUDFLARE_TURNSTILE_SECRET_KEY=
NEXT_PUBLIC_SITE_URL=
```

## Security

- CSP headers configured in `next.config.ts`
- URL sanitization required for external links (use `sanitizeUrl()`)
- Supabase RLS policies enforce access control
- Turnstile CAPTCHA on auth forms

## Git

- Never commit `.env.local` or secrets
- Never run `git push` unless explicitly asked
- Before committing: `npm run lint` to check for errors

## Key Utilities

- `cn(...)` — Merge Tailwind classes with conditional logic
- `sanitizeUrl(url)` — Validate URLs (returns null if invalid)
- `slugify(text)` — Create URL-friendly slugs
- `formatDate(date, locale)` — Format dates (tr/en)
- `getFriendlyErrorMessage(error, context)` — User-friendly errors
