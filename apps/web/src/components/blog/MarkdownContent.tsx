import React from 'react';
import { CodeBlock } from './CodeBlock';

export interface MarkdownContentProps {
  content: string;
}

// Generate URL-friendly anchor slug from heading text
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export const MarkdownContent: React.FC<MarkdownContentProps> = ({ content }) => {
  if (!content) return null;

  // Split by code blocks first
  // Format: ```lang ... ```
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let blockKey = 0;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    // Add text preceding the code block
    if (match.index > lastIndex) {
      const textSection = content.slice(lastIndex, match.index);
      parts.push(renderTextSection(textSection, `text-${blockKey++}`));
    }

    // Add CodeBlock
    const language = match[1] || 'text';
    const code = match[2]?.trimEnd() || '';
    parts.push(<CodeBlock key={`code-${blockKey++}`} language={language} code={code} />);

    lastIndex = match.index + match[0].length;
  }

  // Add trailing text
  if (lastIndex < content.length) {
    const remainingText = content.slice(lastIndex);
    parts.push(renderTextSection(remainingText, `text-${blockKey++}`));
  }

  return <div className="markdown-content space-y-4">{parts}</div>;
};

// Render standard text blocks (paragraphs, headings, lists, quotes)
function renderTextSection(text: string, keyPrefix: string): React.ReactNode {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let inList = false;
  let listItems: React.ReactNode[] = [];
  let listKey = 0;

  const flushList = () => {
    if (inList && listItems.length > 0) {
      elements.push(
        <ul key={`${keyPrefix}-list-${listKey++}`} className="list-disc list-inside space-y-1.5 my-4 text-text-base">
          {listItems}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      flushList();
      continue;
    }

    // Heading 1 (# ...)
    if (trimmed.startsWith('# ')) {
      flushList();
      const text = trimmed.slice(2);
      elements.push(
        <h1 key={`${keyPrefix}-h1-${i}`} id={slugify(text)} className="text-h1 font-display font-bold text-text-base mt-10 mb-4 scroll-mt-24">
          {renderInline(text)}
        </h1>
      );
      continue;
    }

    // Heading 2 (## ...)
    if (trimmed.startsWith('## ')) {
      flushList();
      const text = trimmed.slice(3);
      elements.push(
        <h2 key={`${keyPrefix}-h2-${i}`} id={slugify(text)} className="text-h2 font-display font-semibold text-text-base mt-8 mb-4 pb-2 border-b border-border scroll-mt-24">
          {renderInline(text)}
        </h2>
      );
      continue;
    }

    // Heading 3 (### ...)
    if (trimmed.startsWith('### ')) {
      flushList();
      const text = trimmed.slice(4);
      elements.push(
        <h3 key={`${keyPrefix}-h3-${i}`} id={slugify(text)} className="text-h3 font-display font-semibold text-text-base mt-6 mb-3 scroll-mt-24">
          {renderInline(text)}
        </h3>
      );
      continue;
    }

    // Blockquote (> ...)
    if (trimmed.startsWith('> ')) {
      flushList();
      const text = trimmed.slice(2);
      elements.push(
        <blockquote key={`${keyPrefix}-quote-${i}`} className="border-l-4 border-primary pl-4 py-1 my-4 italic text-text-muted bg-surface/50 rounded-r">
          {renderInline(text)}
        </blockquote>
      );
      continue;
    }

    // Unordered List item (- ... or * ...)
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      inList = true;
      const text = trimmed.slice(2);
      listItems.push(<li key={`li-${i}`}>{renderInline(text)}</li>);
      continue;
    }

    // Regular Paragraph
    flushList();
    elements.push(
      <p key={`${keyPrefix}-p-${i}`} className="text-body text-text-base leading-relaxed my-3">
        {renderInline(line)}
      </p>
    );
  }

  flushList();
  return <React.Fragment key={keyPrefix}>{elements}</React.Fragment>;
}

// Inline formatting: bold, italic, code, links
function renderInline(text: string): React.ReactNode {
  // Replace links [label](url)
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(renderInlineFormatting(text.slice(lastIdx, match.index)));
    }
    const label = match[1];
    const url = match[2];
    parts.push(
      <a
        key={`link-${match.index}`}
        href={url}
        target={url.startsWith('http') ? '_blank' : undefined}
        rel={url.startsWith('http') ? 'noreferrer noopener' : undefined}
        className="text-primary hover:underline font-medium"
      >
        {label}
      </a>
    );
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < text.length) {
    parts.push(renderInlineFormatting(text.slice(lastIdx)));
  }

  return parts.length === 1 ? parts[0] : <>{parts}</>;
}

function renderInlineFormatting(text: string): React.ReactNode {
  // Handle inline code `code`
  const codeRegex = /`([^`]+)`/g;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = codeRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(renderBoldItalic(text.slice(lastIdx, match.index)));
    }
    parts.push(
      <code
        key={`inline-code-${match.index}`}
        className="font-mono text-body-sm px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20"
      >
        {match[1]}
      </code>
    );
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < text.length) {
    parts.push(renderBoldItalic(text.slice(lastIdx)));
  }

  return parts.length === 1 ? parts[0] : <>{parts}</>;
}

function renderBoldItalic(text: string): React.ReactNode {
  // Bold **text**
  const boldRegex = /\*\*([^*]+)\*\*/g;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = boldRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    parts.push(<strong key={`bold-${match.index}`}>{match[1]}</strong>);
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }

  return parts.length === 1 ? parts[0] : <>{parts}</>;
}

