import type { HTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padded?: boolean;
  interactive?: boolean;
  tone?: 'default' | 'green' | 'soft';
}

export function Card({
  children,
  className,
  padded = true,
  interactive = false,
  tone = 'default',
  ...props
}: CardProps) {
  const toneClasses =
    tone === 'green'
      ? 'border-[#16844E] bg-[#1D9A5C] text-white shadow-[0_2px_10px_rgba(23,76,56,0.14)]'
      : tone === 'soft'
        ? 'border-[#E6E8E3] bg-[#F6F7F4]'
        : 'border-[#E6E8E3] bg-white shadow-[0_1px_2px_rgba(24,35,29,0.03)]';

  return (
    <div
      className={cn(
        'rounded-[22px] border',
        toneClasses,
        padded && 'p-5',
        interactive &&
          'transition-all duration-200 ease-out hover:border-[#CFD5CB] hover:shadow-[0_4px_14px_rgba(24,35,29,0.05)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  description,
  action,
  to,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  to?: string;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start justify-between gap-3 mb-4', className)}>
      <div className="min-w-0">
        <h3 className="text-[15px] sm:text-base font-semibold tracking-tight">
          {title}
        </h3>
        {description && (
          <p className="mt-0.5 text-xs text-[#718078] leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action ? (
        <div className="shrink-0">{action}</div>
      ) : to ? (
        <Link
          to={to}
          aria-label={`Buka ${title}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#718078] transition-colors hover:bg-[#F3F4F1] hover:text-[#18231D]"
        >
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}
