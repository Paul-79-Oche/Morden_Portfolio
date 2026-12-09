import React, { useEffect, useState } from 'react';
import { slugify } from './MarkdownContent';
import { List } from 'lucide-react';

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export interface TableOfContentsProps {
  content: string;
}

export const TableOfContents: React.FC<TableOfContentsProps> = ({ content }) => {
  const [activeId, setActiveId] = useState<string>('');

  // Extract H2 and H3 headings
  const headings: TocItem[] = React.useMemo(() => {
    if (!content) return [];
    const lines = content.split('\n');
    const items: TocItem[] = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('## ')) {
        const text = trimmed.slice(3).replace(/[#*`_]/g, '').trim();
        items.push({ id: slugify(text), text, level: 2 });
      } else if (trimmed.startsWith('### ')) {
        const text = trimmed.slice(4).replace(/[#*`_]/g, '').trim();
        items.push({ id: slugify(text), text, level: 3 });
      }
    }

    return items;
  }, [content]);

  // Track active heading on scroll
  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      {
        rootMargin: '-80px 0% -60% 0%',
        threshold: 0.1,
      }
    );

    for (const heading of headings) {
      const el = document.getElementById(heading.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) {
    return null;
  }

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setActiveId(id);
    }
  };

  return (
    <nav className="sticky top-24 p-5 rounded-lg bg-surface border border-border shadow-sm max-h-[calc(100vh-120px)] overflow-y-auto">
      <div className="flex items-center gap-2 text-caption font-semibold uppercase tracking-wider text-text-muted mb-4 pb-2 border-b border-border">
        <List className="w-4 h-4 text-primary" />
        Table of Contents
      </div>

      <ul className="space-y-2 text-body-sm">
        {headings.map((item) => (
          <li
            key={item.id}
            style={{ paddingLeft: item.level === 3 ? '1rem' : '0' }}
          >
            <button
              type="button"
              onClick={() => scrollToHeading(item.id)}
              className={`text-left transition-colors hover:text-primary ${
                activeId === item.id
                  ? 'text-primary font-medium border-l-2 border-primary pl-2 -ml-2'
                  : 'text-text-muted'
              }`}
            >
              {item.text}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

