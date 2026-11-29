import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className, id, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-xs sm:text-sm font-medium text-[#18231D]"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-[#18231D] placeholder:text-[#9AA49D] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#174C38]/20',
            error
              ? 'border-[#D65B58] focus:border-[#D65B58]'
              : 'border-[#E3E7DF] focus:border-[#174C38]',
            className
          )}
          {...props}
        />
        {error && <p className="mt-1.5 text-xs text-[#D65B58]">{error}</p>}
        {!error && helperText && (
          <p className="mt-1.5 text-xs text-[#718078]">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
