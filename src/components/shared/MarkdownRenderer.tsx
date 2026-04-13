"use client";

import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";

interface MarkdownRendererProps {
  content: string;
}

/**
 * Markdown içeriği render eden bileşen
 * react-markdown + rehype-sanitize + remark-breaks + remark-gfm kullanır
 */
export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="markdown-content prose prose-lg max-w-none text-gray-700 leading-relaxed">
      <ReactMarkdown
        rehypePlugins={[rehypeSanitize]}
        remarkPlugins={[remarkBreaks, remarkGfm]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
