
import React from 'react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

const MarkdownRenderer = ({ content, className = '' }: MarkdownRendererProps) => {
  // Simple markdown parser for basic formatting
  const parseMarkdown = (text: string) => {
    // Split by double newlines to handle paragraphs
    const paragraphs = text.split('\n\n').filter(p => p.trim());
    
    return paragraphs.map((paragraph, index) => {
      const trimmed = paragraph.trim();
      
      // Handle headers (##)
      if (trimmed.startsWith('## ')) {
        const headerText = trimmed.substring(3);
        return (
          <h3 key={index} className="font-bold text-base mb-2 mt-3 first:mt-0">
            {parseInlineMarkdown(headerText)}
          </h3>
        );
      }
      
      // Handle lists (lines starting with -)
      if (trimmed.includes('\n-') || trimmed.startsWith('-')) {
        const listItems = trimmed.split('\n').filter(line => line.trim().startsWith('-'));
        if (listItems.length > 0) {
          return (
            <ul key={index} className="list-disc list-inside space-y-1 mb-3 mr-4">
              {listItems.map((item, itemIndex) => (
                <li key={itemIndex} className="text-sm">
                  {parseInlineMarkdown(item.substring(1).trim())}
                </li>
              ))}
            </ul>
          );
        }
      }
      
      // Regular paragraph
      return (
        <p key={index} className="mb-3 last:mb-0 leading-relaxed">
          {parseInlineMarkdown(trimmed)}
        </p>
      );
    });
  };
  
  // Parse inline markdown (bold, italic)
  const parseInlineMarkdown = (text: string) => {
    const parts = [];
    let currentIndex = 0;
    
    // Find bold text (**text**)
    const boldRegex = /\*\*(.*?)\*\*/g;
    let match;
    
    while ((match = boldRegex.exec(text)) !== null) {
      // Add text before the match
      if (match.index > currentIndex) {
        parts.push(text.substring(currentIndex, match.index));
      }
      
      // Add bold text
      parts.push(
        <strong key={`bold-${match.index}`} className="font-semibold">
          {match[1]}
        </strong>
      );
      
      currentIndex = match.index + match[0].length;
    }
    
    // Add remaining text
    if (currentIndex < text.length) {
      parts.push(text.substring(currentIndex));
    }
    
    return parts.length > 0 ? parts : text;
  };

  return (
    <div className={`text-sm leading-relaxed ${className}`} dir="rtl">
      {parseMarkdown(content)}
    </div>
  );
};

export default MarkdownRenderer;
