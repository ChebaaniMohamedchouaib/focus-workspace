import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'inverted';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export function Button({ 
  children, 
  className = '', 
  variant = 'primary', 
  size = 'md', 
  fullWidth = false, 
  ...props 
}: ButtonProps) {
  const baseStyle = "inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]";
  
  const variants = {
    primary: "bg-primary text-primary-foreground shadow-[0_2px_10px_rgba(46,131,226,0.35)] hover:brightness-110",
    secondary: "bg-surface-elevated text-foreground border border-border/60 hover:bg-input hover:border-border",
    outline: "border border-border text-foreground hover:bg-surface-elevated hover:border-foreground-secondary/40",
    ghost: "text-foreground-secondary hover:text-foreground hover:bg-surface-elevated",
    danger: "bg-danger/10 text-danger border border-danger/25 hover:bg-danger/20",
    inverted: "bg-foreground text-background hover:opacity-90 shadow-md",
  };
  
  const sizes = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4 py-2.5 text-sm gap-2",
    lg: "px-6 py-3.5 text-base gap-2.5",
  };

  const width = fullWidth ? "w-full" : "";

  return (
    <button 
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${width} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
}
