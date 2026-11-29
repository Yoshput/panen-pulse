import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function BrandLogo({
  to = '/',
  compact = false,
  className,
}: {
  to?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn('inline-flex items-center gap-2.5 group', className)}
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#174C38] text-white shadow-[0_2px_6px_rgba(23,76,56,0.22)] transition-transform duration-200 group-hover:scale-[1.03]">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M19 4C11.5 4 6 9.2 6 16.5C6 18.2 6.4 19.6 7 20.5C8 19.2 10 17.5 13 17.5C17.5 17.5 20 14 20 8.5V4H19Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4 13H8.5L10.5 9.5L13 15L15 12H18.5"
            stroke="#B8E986"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-base font-bold tracking-tight text-[#18231D]">
            PANENPULSE
          </span>
          <span className="text-[10px] font-medium tracking-wide text-[#718078]">
            Grow Smarter. Harvest Better.
          </span>
        </div>
      )}
    </Link>
  );
}
