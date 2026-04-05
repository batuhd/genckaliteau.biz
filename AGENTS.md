<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md — GKAU (Next.js 16 + React 19)

Guidelines for AI agents working in this codebase.

## Commands

```bash
npm run dev          # Start dev server (webpack)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Run ESLint
```

**No test runner configured.** To run a single test after installing Vitest:
```bash
npm install -D vitest @vitejs/plugin-react
# Add to package.json: "test": "vitest", "test:ui": "vitest --ui"
npx vitest run src/path/to/test.ts    # Run single test
npx vitest run --reporter=verbose     # Run all tests
```

## Project Structure

```
src/
├── app/              # Next.js App Router (Server Components default)
│   ├── (public)/     # Public pages (grouping - no URL segment)
│   ├── admin/        # Admin panel routes
│   └── api/          # API routes
├── components/
│   ├── ui/           # Reusable UI (Button, Card, Input)
│   ├── layout/       # Header, Footer, MobileMenu
│   ├── home/         # Homepage sections
│   ├── admin/        # Admin components
│   └── shared/       # Shared utilities
├── lib/
│   ├── supabase/     # Supabase clients (client.ts, server.ts)
│   ├── utils.ts      # cn(), formatDate, slugify
│   └── error-messages.ts
├── context/          # React contexts
├── types/            # TypeScript types
└── config/           # Configuration
```

## Code Style

### TypeScript
- **Strict mode enabled** — no implicit `any`
- Use `interface` for objects, `type` for unions
- Path alias `@/` maps to `src/`

### Import Order
```typescript
import { useState } from 'react';              // 1. React/Next
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/ssr'; // 2. Third-party
import { Button } from '@/components/ui/Button'; // 3. Internal (@/)
import { cn } from '@/lib/utils';
import type { Announcement } from '@/types';   // 4. Types
```

### Naming Conventions
- **Components:** PascalCase (`Button.tsx`, `Header.tsx`)
- **Hooks:** camelCase with `use` prefix (`useAuth.ts`)
- **Utils:** camelCase (`formatDate`, `slugify`)
- **Files:** kebab-case (`language-context.tsx`)
- **Types:** PascalCase (`Announcement`, `Language`)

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
- Custom colors in `globals.css` with `@theme`
- Use `cn()` for conditional classes
- Prefer Tailwind utilities over custom CSS

```typescript
// Good
className={cn('px-4 py-2', variant === 'primary' && 'bg-primary-dark')}

// Avoid
className={`px-4 py-2 ${variant === 'primary' ? 'bg-primary-dark' : ''}`}
```

### Error Handling
Return `null` for expected failures, use `getFriendlyErrorMessage()` for user errors:

```typescript
try {
  await saveData();
} catch (error) {
  const message = getFriendlyErrorMessage(error, 'save');
  toast.error(message);
}
```

## Supabase

```typescript
// Server Component
import { createClient } from '@/lib/supabase/server';
const supabase = await createClient();

// Client Component
import { createClient } from '@/lib/supabase/client';
const supabase = createClient();
```

**Query Optimization:** Use column selection instead of `select('*')`:
```typescript
// Bad
.select('*')

// Good
.select('id, title_tr, title_en, slug, excerpt_tr, excerpt_en')
```

## Internationalization (i18n)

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

## Dead Code Elimination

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

- `cn(...)` — Merge Tailwind classes
- `sanitizeUrl(url)` — Validate URLs (returns null if invalid)
- `slugify(text)` — Create URL-friendly slugs
- `formatDate(date, locale)` — Format dates (tr/en)
- `getFriendlyErrorMessage(error, context)` — User-friendly errors

## Important Notes

- **JSDoc comments in Turkish**
- Admin routes use `force-dynamic` (cookies/auth)
- ISR revalidate: dynamic pages 60s, static pages 3600s
- Middleware handles admin route protection
