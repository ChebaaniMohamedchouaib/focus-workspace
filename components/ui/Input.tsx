import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  fullWidth?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', fullWidth = false, ...props }, ref) => {
    const width = fullWidth ? 'w-full' : '';
    return (
      <input
        ref={ref}
        className={`bg-input border border-border text-foreground text-sm rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary block p-2.5 outline-none transition-colors placeholder:text-muted ${width} ${className}`}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';
