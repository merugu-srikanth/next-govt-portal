import React, { useEffect, useRef, useState } from 'react';
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Pilcrow, RemoveFormatting, Underline, Code2 } from 'lucide-react';
import { inputClass } from './form';
import { promptDialog } from './Dialogs';

/** Small HTML editor. The server sanitizes everything it saves. */
export const RichTextEditor: React.FC<{ value: string; onChange: (html: string) => void; label: string }> = ({
  value, onChange, label
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState(false);

  // Only write into the editable area when the value changed from outside, so the cursor stays put
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value;
  }, [value, source]);

  const emit = () => onChange(ref.current?.innerHTML || '');
  const run = (command: string, argument?: string) => {
    ref.current?.focus();
    document.execCommand(command, false, argument);
    emit();
  };
  const addLink = async () => {
    const sel = window.getSelection();
    const range = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    const url = await promptDialog({ title: 'Add link', message: 'Paste the full address, starting with https://', placeholder: 'https://...', inputType: 'url', confirmText: 'Add link' });
    if (range) {
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
    if (url && /^https?:\/\//i.test(url)) run('createLink', url);
  };

  const tools = [
    { title: 'Paragraph', icon: Pilcrow, action: () => run('formatBlock', 'p') },
    { title: 'Heading', icon: Heading2, action: () => run('formatBlock', 'h2') },
    { title: 'Sub heading', icon: Heading3, action: () => run('formatBlock', 'h3') },
    { title: 'Bold', icon: Bold, action: () => run('bold') },
    { title: 'Italic', icon: Italic, action: () => run('italic') },
    { title: 'Underline', icon: Underline, action: () => run('underline') },
    { title: 'Bullet list', icon: List, action: () => run('insertUnorderedList') },
    { title: 'Numbered list', icon: ListOrdered, action: () => run('insertOrderedList') },
    { title: 'Link', icon: Link2, action: addLink },
    { title: 'Clear formatting', icon: RemoveFormatting, action: () => run('removeFormat') }
  ];
  const words = value.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').split(/\s+/).filter(Boolean).length;

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
      <div className="flex flex-wrap items-center gap-1 p-1.5 border-b border-slate-100 bg-slate-50">
        {tools.map(({ title, icon: Icon, action }) => (
          <button
            key={title}
            type="button"
            title={title}
            aria-label={title}
            disabled={source}
            onMouseDown={(e) => e.preventDefault()}
            onClick={action}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-white hover:text-blue-700 disabled:opacity-30 cursor-pointer"
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        ))}
        <button
          type="button"
          onClick={() => setSource((s) => !s)}
          className={`ml-auto px-2 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${source ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
        >
          <Code2 className="w-3.5 h-3.5" /> HTML
        </button>
      </div>
      {source ? (
        <textarea aria-label={`${label} HTML`} className={`${inputClass} border-0 rounded-none font-mono`} rows={12} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <div
          ref={ref}
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          contentEditable
          suppressContentEditableWarning
          onInput={emit}
          onPaste={(e) => {
            // Paste as plain text so foreign styles and markup never enter the page
            e.preventDefault();
            document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
          }}
          className="rich-text min-h-[220px] max-h-[480px] overflow-y-auto p-3 text-sm focus:outline-hidden"
        />
      )}
      <div className="px-3 py-1 border-t border-slate-100 text-[10px] text-slate-400">{words} words</div>
    </div>
  );
};
