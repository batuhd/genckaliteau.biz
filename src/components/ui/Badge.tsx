import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'accent' | 'gold' | 'success' | 'warning' | 'error';
}

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  const variants = {
    default: 'bg-bg-alt text-text-secondary border border-border',
    primary: 'bg-primary-dark/10 text-primary-dark',
    secondary: 'bg-text-muted/10 text-text-muted',
    accent: 'bg-accent-bordo/10 text-accent-bordo',
    gold: 'bg-accent-gold/15 text-accent-gold',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    error: 'bg-error/10 text-error',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
