import { useEffect, useMemo } from 'react';
import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';

export default function NoteEditor({ content, onChange, editable = true }) {
  const editor = useCreateBlockNote({
    initialContent: content && content.length > 0 ? content : undefined,
  });

  // Sync content from external changes (collaboration)
  useEffect(() => {
    if (!editor || !content) return;
    // Only replace if content comes from external source (collaboration)
  }, []);

  const handleChange = () => {
    if (onChange) {
      const blocks = editor.document;
      onChange(blocks);
    }
  };

  return (
    <div className="note-editor-container">
      <BlockNoteView
        editor={editor}
        editable={editable}
        onChange={handleChange}
        theme="light"
        data-theming-css-variables-demo
      />
      <style>{`
        .note-editor-container {
          max-width: 800px;
          margin: 0 auto;
          padding: 0 24px 100px;
          min-height: 60vh;
        }
        .note-editor-container .bn-editor {
          padding: 0 !important;
          font-family: var(--font-primary) !important;
        }
        .note-editor-container .bn-block-content {
          font-size: 1rem;
          line-height: 1.7;
          color: var(--text-primary);
        }
        .note-editor-container [class*="blockContent"] {
          padding: 3px 0;
        }
        [data-theme="dark"] .note-editor-container .bn-container {
          --bn-colors-editor-background: transparent;
          --bn-colors-editor-text: var(--text-primary);
          --bn-colors-menu-background: var(--bg-card);
          --bn-colors-menu-text: var(--text-primary);
          --bn-colors-tooltip-background: var(--bg-tooltip);
          --bn-colors-tooltip-text: var(--text-inverse);
          --bn-colors-hovered-background: var(--bg-hover);
          --bn-colors-selected-background: var(--bg-active);
          --bn-colors-disabled-background: var(--bg-tertiary);
          --bn-colors-disabled-text: var(--text-tertiary);
          --bn-colors-side-menu-background: var(--bg-card);
          --bn-colors-side-menu-text: var(--text-secondary);
        }
      `}</style>
    </div>
  );
}
