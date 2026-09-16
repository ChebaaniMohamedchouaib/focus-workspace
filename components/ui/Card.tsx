import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  hoverable?: boolean;
}

export function Card({ 
  children, 
  className = '', 
  elevated = false, 
  hoverable = false, 
  ...props 
}: CardProps) {
  const baseStyle = "rounded-2xl border border-border/70 p-4 transition-all duration-200";
  const bgStyle = elevated 
    ? "bg-surface-elevated/80 backdrop-blur-sm shadow-lg shadow-black/20" 
    : "bg-surface";
  const hoverStyle = hoverable ? "hover:border-primary/40 hover:bg-surface-elevated/90" : "";
  
  return (
    <div className={`${baseStyle} ${bgStyle} ${hoverStyle} ${className}`} {...props}>
      {children}
    </div>
  );
}
