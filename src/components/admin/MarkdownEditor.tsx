'use client';

import { useState } from 'react';
import { Bold, Italic, Link, List, Heading, Quote, Code, Eye } from 'lucide-react';
import DOMPurify from 'isomorphic-dompurify';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  height?: string;
}

export function MarkdownEditor({ value, onChange, placeholder, height = '300px' }: MarkdownEditorProps) {
  const [showPreview, setShowPreview] = useState(false);

  const insertText = (before: string, after: string = '') => {
    const textarea = document.getElementById('markdown-textarea') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    const newText = value.substring(0, start) + before + selectedText + after + value.substring(end);
    
    onChange(newText);
    
    // Restore focus and selection
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, end + before.length);
    }, 0);
  };

  const toolbarButtons = [
    { icon: Bold, label: 'Kalın', action: () => insertText('**', '**') },
    { icon: Italic, label: 'İtalik', action: () => insertText('*', '*') },
    { icon: Heading, label: 'Başlık', action: () => insertText('## ', '') },
    { icon: List, label: 'Liste', action: () => insertText('- ', '') },
    { icon: Link, label: 'Link', action: () => insertText('[', '](url)') },
    { icon: Quote, label: 'Alıntı', action: () => insertText('> ', '') },
    { icon: Code, label: 'Kod', action: () => insertText('`', '`') },
  ];

  // Simple markdown to HTML converter
  const renderMarkdown = (text: string) => {
    return text
      .replace(/## (.*)/g, '<h2 class="text-xl font-bold mb-2">$1</h2>')
      .replace(/# (.*)/g, '<h1 class="text-2xl font-bold mb-3">$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-[#E31837] underline" target="_blank" rel="noopener">$1</a>')
      .replace(/- (.*)/g, '<li class="ml-4">$1</li>')
      .replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono">$1</code>')
      .replace(/> (.*)/g, '<blockquote class="border-l-4 border-[#E31837] pl-4 italic my-2 text-gray-600">$1</blockquote>')
      .replace(/\n\n/g, '</p><p class="mb-4">')
      .replace(/\n/g, '<br />');
  };

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-3 py-2 bg-gray-50 border-b border-gray-300">
        {toolbarButtons.map((button, index) => (
          <button
            key={index}
            type="button"
            onClick={button.action}
            className="p-1.5 rounded hover:bg-gray-200 transition-colors"
            title={button.label}
          >
            <button.icon className="w-4 h-4 text-gray-600" />
          </button>
        ))}
        
        <div className="flex-1"></div>
        
        <button
          type="button"
          onClick={() => setShowPreview(!showPreview)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-colors ${
            showPreview ? 'bg-[#E31837] text-white' : 'hover:bg-gray-200 text-gray-600'
          }`}
        >
          <Eye className="w-4 h-4" />
          Önizleme
        </button>
      </div>

      {/* Editor / Preview */}
      <div className="relative">
        {showPreview ? (
          <div
            className="p-4 prose prose-sm max-w-none bg-white"
            style={{ minHeight: height, maxHeight: height, overflowY: 'auto' }}
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(renderMarkdown(value) || '<p class="text-gray-400 italic">İçerik yok...</p>')
            }}
          />
        ) : (
          <textarea
            id="markdown-textarea"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full p-4 resize-none focus:outline-none focus:ring-2 focus:ring-[#E31837] focus:ring-inset"
            style={{ minHeight: height, maxHeight: height }}
          />
        )}
      </div>

      {/* Helper Text */}
      <div className="px-3 py-2 bg-gray-50 border-t border-gray-300 text-xs text-gray-500">
        Markdown desteklenir: **kalın**, *italik*, ## başlık, - liste, [link](url)
      </div>
    </div>
  );
}
