<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md — GKAU (Genç Kalite Kulübü)

Guidelines for AI agents working in this Next.js 16 + React 19 codebase.

## Build Commands

```bash
npm run dev       # Start dev server (with webpack)
npm run build     # Production build
npm run start     # Start production server
npm run lint      # Run ESLint
```

**No test runner configured.** If adding tests, install Vitest or Jest and update these commands.

## Project Structure

```
src/
├── app/           # Next.js App Router
│   ├── api/       # API routes
│   ├── admin/     # Admin panel routes
│   └── (pages)/   # Public pages (grouping)
├── components/    # React components
│   ├── ui/        # Reusable UI components
│   ├── layout/    # Layout components
│   ├── home/      # Page-specific components
│   ├── admin/     # Admin components
│   ├── motion/    # Animation components
│   └── shared/    # Shared components
├── lib/           # Utility functions
│   ├── supabase/  # Supabase clients
│   └── utils.ts   # Helper functions
├── context/       # React context providers
├── types/         # TypeScript types
└── config/        # Configuration (translations, etc.)
```

## Code Style

### TypeScript

- **Strict mode enabled** — no implicit any
- Use explicit return types for exported functions
- Use `interface` for object types, `type` for unions/complex types
- Path alias: `@/` maps to `src/`

### Naming Conventions

- Components: PascalCase (e.g., `Button.tsx`, `Header.tsx`)
- Hooks: camelCase with `use` prefix (e.g., `useAuth.ts`)
- Utils: camelCase (e.g., `formatDate`, `slugify`)
- Types/Interfaces: PascalCase (e.g., `Announcement`, `Language`)
- Constants: UPPER_SNAKE_CASE

### Imports (Priority Order)

1. React/Next.js imports
2. Third-party libraries
3. Internal aliases (`@/components`, `@/lib`, etc.)
4. Relative imports (avoid when possible)
5. Types

```typescript
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/ssr';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Announcement } from '@/types';
```

### Components

- Use `forwardRef` for interactive elements
- Always set `displayName`
- Use interface for props
- Destructure props in function parameters

```typescript
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  isLoading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', isLoading, children, ...props }, ref) => {
    // ...
  }
);

Button.displayName = 'Button';
```

### Styling (Tailwind CSS v4)

- Use CSS-based configuration in `globals.css` with `@theme`
- Custom colors: `--color-primary`, `--color-accent`, etc.
- Custom animations defined in CSS
- Use `cn()` utility for conditional classes
- Prefer Tailwind utilities over custom CSS

### Error Handling

- Use try/catch with specific error types
- Return `null` for failed operations (URLs, parsing)
- Don't throw for expected failures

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
```

### Documentation

- JSDoc comments in **Turkish**
- Document complex logic and utilities
- Keep comments concise and relevant

### Internationalization (i18n)

- Support Turkish (`tr`) and English (`en`)
- Database fields use suffixes: `_tr`, `_en`
- Use `LanguageProvider` and `useLanguage()` hook
- Utility: `getLocalized(obj, field)` for accessing translated fields

### Supabase

- Client-side: `createClient()` from `@/lib/supabase/client`
- Server-side: `createClient()` from `@/lib/supabase/server`
- Always use typed queries with database types

### Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY=
CLOUDFLARE_TURNSTILE_SECRET_KEY=
```

## Security

- CSP headers configured in `next.config.ts`
- URL sanitization required for external links
- Supabase RLS policies in place
- Turnstile CAPTCHA on auth forms

## Git

- Never commit `.env.local` or secrets
- Don't run `git push` unless explicitly asked
- Follow existing commit message style if committing
