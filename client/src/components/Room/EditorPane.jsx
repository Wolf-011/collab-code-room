import Editor from "@monaco-editor/react";

export default function EditorPane() {
  return (
    <Editor
      height="100%"
      theme="vs-dark"
      defaultLanguage="javascript"
      defaultValue={"// Start typing...\nconsole.log('hello');\n"}
      options={{ minimap: { enabled: false }, fontSize: 14 }}
    />
  );
}