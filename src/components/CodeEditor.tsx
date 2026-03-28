import React, { useRef, useEffect, useState } from 'react';
import { cn } from '../utils/cn';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  className?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  placeholder = 'Paste your code here...',
  readOnly = false,
  className,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [lineNumbers, setLineNumbers] = useState<string[]>(['1']);

  useEffect(() => {
    const lines = value.split('\n').length;
    const numbers = Array.from({ length: lines }, (_, i) => (i + 1).toString());
    setLineNumbers(numbers);
  }, [value]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const handleScroll = () => {
      const lineNumbersDiv = textarea.parentElement?.querySelector('.line-numbers');
      if (lineNumbersDiv) {
        lineNumbersDiv.scrollTop = textarea.scrollTop;
      }
    };

    textarea.addEventListener('scroll', handleScroll);
    return () => textarea.removeEventListener('scroll', handleScroll);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = e.currentTarget;
    
    // Handle Tab key for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      onChange(newValue);
      
      // Restore cursor position after state update
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      });
    }
  };

  return (
    <div className={cn('relative h-full flex', className)}>
      <div className="line-numbers flex-shrink-0 bg-gray-50 text-gray-400 text-sm font-mono py-4 px-3 text-right select-none border-r border-gray-200 overflow-hidden">
        {lineNumbers.map((num, i) => (
          <div key={i} className="leading-6">
            {num}
          </div>
        ))}
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        readOnly={readOnly}
        spellCheck={false}
        className="flex-1 p-4 font-mono text-sm leading-6 resize-none focus:outline-none bg-white text-gray-800"
        style={{
          tabSize: 2,
          MozTabSize: 2,
          OTabSize: 2,
        }}
      />
    </div>
  );
};