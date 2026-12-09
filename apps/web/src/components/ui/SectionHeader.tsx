import React from 'react';

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  description,
  align = 'center',
  className = '',
}) => {
  const alignmentClass = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`max-w-2xl mb-12 md:mb-16 ${alignmentClass} ${className}`}>
      {eyebrow && (
        <span className="inline-block text-caption font-semibold tracking-wider uppercase text-primary mb-2">
          {eyebrow}
        </span>
      )}
      <h2 className="text-h2 md:text-h1 font-display tracking-tight text-text-base">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-body text-text-muted leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
};

