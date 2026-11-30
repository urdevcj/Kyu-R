import { useEffect, useRef } from 'react';

const ALLOWED_TAGS = new Set(['P', 'DIV', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'H2', 'H3', 'A']);

export function sanitizeAnnouncementHtml(value = '') {
  if (typeof window === 'undefined' || !value) return '';
  const parsed = new DOMParser().parseFromString(String(value), 'text/html');
  const cleanNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent || '');
    if (node.nodeType !== Node.ELEMENT_NODE) return document.createDocumentFragment();
    const tag = node.tagName;
    const fragment = document.createDocumentFragment();
    if (!ALLOWED_TAGS.has(tag)) {
      Array.from(node.childNodes).forEach((child) => fragment.appendChild(cleanNode(child)));
      return fragment;
    }
    const clean = document.createElement(tag.toLowerCase());
    if (tag === 'A') {
      const href = node.getAttribute('href') || '';
      if (/^(https?:|mailto:)/i.test(href)) {
        clean.setAttribute('href', href);
        clean.setAttribute('target', '_blank');
        clean.setAttribute('rel', 'noopener noreferrer');
      }
    }
    Array.from(node.childNodes).forEach((child) => clean.appendChild(cleanNode(child)));
    return clean;
  };
  const output = document.createElement('div');
  Array.from(parsed.body.childNodes).forEach((node) => output.appendChild(cleanNode(node)));
  return output.innerHTML;
}

const BLOCK_TEXT_TAGS = new Set(['P', 'DIV', 'LI', 'BLOCKQUOTE', 'H2', 'H3']);

export function getAnnouncementPlainText(value = '') {
  if (typeof window === 'undefined' || !value) return String(value || '').replace(/<[^>]*>/g, '');
  const parsed = new DOMParser().parseFromString(String(value), 'text/html');
  const collect = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent || '';
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const tag = node.tagName;
    if (tag === 'BR') return '\n';
    const content = Array.from(node.childNodes).map(collect).join('');
    return BLOCK_TEXT_TAGS.has(tag) ? `\n${content}\n` : content;
  };
  return Array.from(parsed.body.childNodes).map(collect).join('').replace(/^\n+|\n+$/g, '');
}

export function countAnnouncementCharacters(value = '') {
  const plainText = getAnnouncementPlainText(value);
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(plainText)).length;
  }
  return Array.from(plainText).length;
}

export function AnnouncementRichText({ html, className = '' }) {
  const contentRef = useRef(null);
  useEffect(() => {
    if (contentRef.current) contentRef.current.innerHTML = sanitizeAnnouncementHtml(html);
  }, [html]);
  return <div ref={contentRef} className={`announcement-rich-text whitespace-pre-wrap [&_h2]:mb-2 [&_h2]:mt-3 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mb-1 [&_h3]:mt-2 [&_h3]:font-bold [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:border-[var(--md-sys-color-primary)] [&_blockquote]:pl-3 [&_blockquote]:italic [&_a]:text-fuchsia-700 dark:[&_a]:text-fuchsia-300 [&_a]:underline ${className}`} />;
}

const TOOLS = [
  { label: 'B', command: 'bold', title: 'Bold', className: 'font-black' },
  { label: 'I', command: 'italic', title: 'Italic', className: 'italic' },
  { label: 'U', command: 'underline', title: 'Underline', className: 'underline' },
  { label: 'S', command: 'strikeThrough', title: 'Strikethrough', className: 'line-through' },
  { label: 'H2', command: 'formatBlock', value: 'h2', title: 'Heading' },
  { label: 'H3', command: 'formatBlock', value: 'h3', title: 'Subheading' },
  { label: '• List', command: 'insertUnorderedList', title: 'Bulleted list' },
  { label: '1. List', command: 'insertOrderedList', title: 'Numbered list' },
  { label: '❝', command: 'formatBlock', value: 'blockquote', title: 'Quote' },
];

export function AnnouncementRichTextEditor({ value, onChange, maxLength = 10000 }) {
  const editorRef = useRef(null);

  useEffect(() => {
    if (!editorRef.current || document.activeElement === editorRef.current) return;
    const clean = sanitizeAnnouncementHtml(value);
    if (editorRef.current.innerHTML !== clean) editorRef.current.innerHTML = clean;
  }, [value]);

  const emitChange = () => {
    if (!editorRef.current) return;
    const clean = sanitizeAnnouncementHtml(editorRef.current.innerHTML);
    onChange(clean);
  };

  const runCommand = (command, commandValue) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue || null);
    emitChange();
  };

  const insertLink = () => {
    const url = window.prompt('Enter a link (https://…)');
    if (!url) return;
    if (!/^(https?:|mailto:)/i.test(url.trim())) {
      window.alert('Please enter a valid https:// or mailto: link.');
      return;
    }
    runCommand('createLink', url.trim());
  };

  const handleInput = () => {
    if (!editorRef.current) return;
    const clean = sanitizeAnnouncementHtml(editorRef.current.innerHTML);
    const textLength = countAnnouncementCharacters(clean);
    if (textLength > maxLength) {
      editorRef.current.innerHTML = sanitizeAnnouncementHtml(value);
      return;
    }
    onChange(clean);
  };

  return (
    <div className="min-w-0 overflow-hidden rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] transition-colors focus-within:border-[var(--md-sys-color-primary)] focus-within:ring-1 focus-within:ring-[var(--md-sys-color-primary)]">
      <div className="flex flex-wrap items-center gap-1 border-b border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] p-2" role="toolbar" aria-label="Announcement formatting">
        {TOOLS.map((tool) => (
          <button key={tool.command + tool.label} type="button" title={tool.title} aria-label={tool.title}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => runCommand(tool.command, tool.value)}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08] hover:text-[var(--md-sys-color-primary)] ${tool.className || ''}`}>
            {tool.label}
          </button>
        ))}
        <span className="mx-1 h-5 w-px bg-[var(--md-sys-color-outline-variant)]" />
        <button type="button" title="Insert link" aria-label="Insert link" onMouseDown={(event) => event.preventDefault()} onClick={insertLink}
          className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-medium text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08] hover:text-[var(--md-sys-color-primary)]">
          <LinkIcon /> Link
        </button>
        <button type="button" title="Clear formatting" onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('removeFormat')}
          className="ml-auto min-h-11 rounded-full px-3 text-sm font-medium text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08]">Clear</button>
      </div>
      <div ref={editorRef} contentEditable suppressContentEditableWarning role="textbox" aria-label="Announcement message" aria-multiline="true"
        onInput={handleInput} onBlur={emitChange} data-placeholder="Write your announcement… Use the toolbar to format your message."
        className="announcement-rich-editor kyu-scroll-container min-h-44 max-h-[32.5rem] min-w-0 overflow-y-auto whitespace-pre-wrap break-words px-4 py-3 text-sm leading-7 text-[var(--md-sys-color-on-surface)] outline-none [&_h2]:my-2 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:my-2 [&_h3]:font-semibold [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:border-[var(--md-sys-color-primary)] [&_blockquote]:pl-3 [&_blockquote]:italic empty:before:pointer-events-none empty:before:text-[var(--md-sys-color-on-surface-variant)] empty:before:content-[attr(data-placeholder)]" />
      <div className="flex justify-end border-t border-[var(--md-sys-color-outline-variant)] px-3 py-2 text-xs text-[var(--md-sys-color-on-surface-variant)]">{countAnnouncementCharacters(value).toLocaleString()} / {maxLength}</div>
    </div>
  );
}

function LinkIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-3.5 w-3.5" aria-hidden="true"><path d="M8 12 12 8M6.5 13.5l-1 1a3 3 0 0 1-4.2-4.2l4-4a3 3 0 0 1 4.2 0M13.5 6.5l1-1a3 3 0 0 1 4.2 4.2l-4 4a3 3 0 0 1-4.2 0" /></svg>;
}
