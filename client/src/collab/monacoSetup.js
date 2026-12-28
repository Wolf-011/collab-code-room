// Make @monaco-editor/react and y-monaco share ONE copy of Monaco.
import * as monaco from 'monaco-editor';
import { loader } from '@monaco-editor/react';
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import TsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';

self.MonacoEnvironment = {
  getWorker: (_id, label) =>
    label === 'javascript' || label === 'typescript' ? new TsWorker() : new EditorWorker(),
};

loader.config({ monaco });