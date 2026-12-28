import { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { MonacoBinding } from 'y-monaco';
import '../../collab/monacoSetup.js';
import '../../collab/collab.css';
import { createYjsProvider } from '../../collab/yjsProvider.js';
import { bindCursorStyles } from '../../collab/cursorStyles.js';
import { socket } from '../../services/socket.js';

export default function EditorPane({ roomId, username }) {
  const [editor, setEditor] = useState(null);
  const [status, setStatus] = useState('syncing');

  useEffect(() => {
    if (!editor) return;
    setStatus('syncing');

    const provider = createYjsProvider({ socket, roomId, username, onStatus: setStatus });
    const model = editor.getModel();
    const binding = new MonacoBinding(
      provider.doc.getText('code'),
      model,
      new Set([editor]),
      provider.awareness,
    );
    model.setEOL(0); // 0 = LF. Windows defaults to CRLF, which skews offsets
    const removeStyles = bindCursorStyles(provider.awareness);

    return () => {
      removeStyles();
      binding.destroy();
      provider.destroy();
    };
  }, [editor, roomId, username]);

  return (
    <div className="editor-pane">
      <div className="editor-status">{status}</div>
      <div className="editor-body">
        {/* No value/defaultValue: the Y.Text is the only source of truth */}
        <Editor
          height="100%"
          defaultLanguage="javascript"
          theme="vs-dark"
          onMount={setEditor}
          options={{
            readOnly: status !== 'synced',
            automaticLayout: true,
            minimap: { enabled: false },
            padding: { top: 20 },
          }}
        />
      </div>
    </div>
  );
}