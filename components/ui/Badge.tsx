import React from 'react';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
  size?: 'sm' | 'md';
}

export function Badge({ 
  children, 
  className = '', 
  variant = 'default', 
  size = 'sm',
  ...props 
}: BadgeProps) {
  const baseStyle = "inline-flex items-center rounded-lg font-medium whitespace-nowrap transition-colors";
  
  const variants = {
    default: "bg-surface-elevated text-foreground-secondary border border-border/70",
    primary: "bg-primary/15 text-primary border border-primary/25",
    success: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25",
    warning: "bg-amber-500/15 text-amber-400 border border-amber-500/25",
    danger: "bg-rose-500/15 text-rose-400 border border-rose-500/25",
    info: "bg-sky-500/15 text-sky-400 border border-sky-500/25",
    outline: "border border-border text-foreground-secondary",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-[11px] gap-1",
    md: "px-2.5 py-1 text-xs gap-1.5",
  };

  return (
    <span className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </span>
  );
}
