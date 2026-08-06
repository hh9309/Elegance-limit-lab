import React, { useMemo } from 'react';
import katex from 'katex';

interface MathViewProps {
  math: string;
  block?: boolean;
  className?: string;
}

export const MathView: React.FC<MathViewProps> = ({ math, block = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: block,
        throwOnError: false,
      });
    } catch (e) {
      console.error('KaTeX render error:', e);
      return `<span class="text-rose-600 font-mono">${math}</span>`;
    }
  }, [math, block]);

  return (
    <span
      className={`inline-block ${block ? 'my-1 text-center w-full overflow-x-auto py-1' : ''} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface MathTextProps {
  text: string;
  className?: string;
  blockClassName?: string;
}

/**
 * MathText parses strings containing inline LaTeX ($...$) and block LaTeX ($$...$$)
 * and renders KaTeX for mathematical notation while leaving standard text intact.
 * Excellent for titles, captions, step summaries, and markdown content.
 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '', blockClassName = '' }) => {
  const tokens = useMemo(() => {
    if (!text) return [];

    // Regex matching $$...$$ for block math and $...$ for inline math
    const parts = text.split(/(\$\$.*?\$\$|\$.*?\$)/g);
    return parts.map((part, index) => {
      if (part.startsWith('$$') && part.endsWith('$$') && part.length >= 4) {
        return { type: 'block' as const, content: part.slice(2, -2), key: index };
      }
      if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
        return { type: 'inline' as const, content: part.slice(1, -1), key: index };
      }
      return { type: 'text' as const, content: part, key: index };
    });
  }, [text]);

  return (
    <span className={className}>
      {tokens.map((token) => {
        if (token.type === 'block') {
          return <MathView key={token.key} math={token.content} block className={blockClassName} />;
        }
        if (token.type === 'inline') {
          return <MathView key={token.key} math={token.content} />;
        }
        return <span key={token.key}>{token.content}</span>;
      })}
    </span>
  );
};

