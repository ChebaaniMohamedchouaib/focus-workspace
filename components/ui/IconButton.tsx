import React from 'react';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export function IconButton({ 
  children, 
  className = '', 
  variant = 'ghost', 
  size = 'md', 
  ...props 
}: IconButtonProps) {
  const baseStyle = "inline-flex items-center justify-center rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 active:scale-95";
  
  const variants = {
    primary: "bg-primary text-primary-foreground shadow-[0_2px_8px_rgba(46,131,226,0.35)] hover:brightness-110",
    secondary: "bg-surface-elevated text-foreground border border-border/60 hover:bg-input",
    ghost: "text-foreground-secondary hover:text-foreground hover:bg-surface-elevated/70",
    danger: "text-danger hover:bg-danger/15",
    outline: "border border-border/70 text-foreground hover:bg-surface-elevated",
  };
  
  const sizes = {
    xs: "w-7 h-7 p-1",
    sm: "w-8 h-8 p-1.5",
    md: "w-10 h-10 p-2",
    lg: "w-12 h-12 p-2.5",
  };

  return (
    <button 
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
}
