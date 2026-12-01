import React from 'react';
import { sanitizeHref } from '../utils/formatters.ts';

function renderInlineNodes(text: string, keyPrefix: string): React.ReactNode[] {
  const tokens = text.split(/(<strong>.*?<\/strong>|<b>.*?<\/b>|<em>.*?<\/em>|<i>.*?<\/i>|<a\s+href="[^"]*">.*?<\/a>|\*\*.*?\*\*)/gi);
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    const strongMatch = token.match(/^<(?:strong|b)>(.*?)<\/(?:strong|b)>$/is) || token.match(/^\*\*(.*?)\*\*$/s);
    if (strongMatch) {
      return <strong key={key} className="font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">{strongMatch[1]}</strong>;
    }
    const emMatch = token.match(/^<(?:em|i)>(.*?)<\/(?:em|i)>$/is);
    if (emMatch) {
      return <em key={key} className="italic">{emMatch[1]}</em>;
    }
    const linkMatch = token.match(/^<a\s+href="([^"]*)">(.*?)<\/a>$/is);
    if (linkMatch) {
      const safeUrl = sanitizeHref(linkMatch[1]);
      if (safeUrl) {
        return (
          <a key={key} href={safeUrl} target="_blank" rel="noopener noreferrer">
            {linkMatch[2]}
          </a>
        );
      }
      return <span key={key}>{linkMatch[2]}</span>;
    }
    return <React.Fragment key={key}>{token.replace(/<[^>]+>/g, '')}</React.Fragment>;
  });
}

export const EditorialProse: React.FC<{ content: string }> = ({ content }) => {
  const normalized = content.replace(/\r\n/g, '\n').trim();
  const blockMatches = normalized.match(/<(p|h2|h3|blockquote|ul)[^>]*>[\s\S]*?<\/\1>/gi);

  if (blockMatches && blockMatches.length > 0) {
    return (
      <div className="editorial-prose text-[#232321] dark:text-[#D9D7D0]">
        {blockMatches.map((block, index) => {
          if (/^<h2/i.test(block)) {
            const inner = block.replace(/^<h2[^>]*>|<\/h2>$/gi, '');
            return (
              <h2 key={index} className="text-[#0E0E0E] dark:text-[#F3F2EE]">
                {renderInlineNodes(inner, `h2-${index}`)}
              </h2>
            );
          }
          if (/^<h3/i.test(block)) {
            const inner = block.replace(/^<h3[^>]*>|<\/h3>$/gi, '');
            return (
              <h3 key={index} className="text-[#0E0E0E] dark:text-[#F3F2EE]">
                {renderInlineNodes(inner, `h3-${index}`)}
              </h3>
            );
          }
          if (/^<blockquote/i.test(block)) {
            const inner = block.replace(/^<blockquote[^>]*>|<\/blockquote>$/gi, '');
            return (
              <blockquote key={index} className="text-[#0E0E0E] dark:text-[#F3F2EE]">
                {renderInlineNodes(inner, `bq-${index}`)}
              </blockquote>
            );
          }
          if (/^<ul/i.test(block)) {
            const items = block.match(/<li[^>]*>[\s\S]*?<\/li>/gi) || [];
            return (
              <ul key={index}>
                {items.map((li, liIdx) => (
                  <li key={liIdx}>
                    {renderInlineNodes(li.replace(/^<li[^>]*>|<\/li>$/gi, ''), `li-${index}-${liIdx}`)}
                  </li>
                ))}
              </ul>
            );
          }
          const inner = block.replace(/^<p[^>]*>|<\/p>$/gi, '');
          return <p key={index}>{renderInlineNodes(inner, `p-${index}`)}</p>;
        })}
      </div>
    );
  }

  // Fallback for plain text / markdown paragraphs
  const lines = normalized.split(/\n{2,}/).filter(Boolean);
  return (
    <div className="editorial-prose text-[#232321] dark:text-[#D9D7D0]">
      {lines.map((para, index) => {
        const trimmed = para.trim();
        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={index} className="text-[#0E0E0E] dark:text-[#F3F2EE]">
              {trimmed.slice(3)}
            </h2>
          );
        }
        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={index} className="text-[#0E0E0E] dark:text-[#F3F2EE]">
              {trimmed.slice(4)}
            </h3>
          );
        }
        if (trimmed.startsWith('> ')) {
          return (
            <blockquote key={index} className="text-[#0E0E0E] dark:text-[#F3F2EE]">
              {trimmed.slice(2)}
            </blockquote>
          );
        }
        return <p key={index}>{renderInlineNodes(trimmed, `plain-${index}`)}</p>;
      })}
    </div>
  );
};
