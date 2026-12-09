import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, hover = false, className = '', ...props }) => {
  return (
    <div
      className={`bg-surface border border-border rounded-lg p-6 shadow-sm ${
        hover ? 'transition-all duration-normal hover:shadow-md hover:border-primary/40' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

