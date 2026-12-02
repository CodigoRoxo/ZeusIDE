import React, { useEffect, useRef, useState } from 'react';
import Editor, { DiffEditor, OnMount } from '@monaco-editor/react';
import { AlertTriangle, GitCompare, Download, Check, X } from 'lucide-react';
import type { editor as monacoEditor } from 'monaco-editor';
import {
  ZEUS_THEME_NAME,
  ZEUS_LIGHT_THEME_NAME,
  zeusDarkNeonTheme,
  zeusLightTheme,
} from '../../theme/monacoTheme';
import '../../theme/monacoSetup';
import { OpenFile, CursorPosition } from '../../types/ide';

interface CodeEditorProps {
  file: OpenFile;
  theme?: 'dark' | 'light';
  onChangeContent: (newContent: string) => void;
  onCursorChange?: (pos: CursorPosition) => void;
  /** Called when this editor gets keyboard focus (used to track the focused group) */
  onFocus?: () => void;
  /** Focus the editor on mount and whenever its file changes */
  autoFocus?: boolean;
  fontSize?: number;
  showMinimap?: boolean;
  /** Ctrl+mouse wheel over the code: +1 to grow the font, -1 to shrink it */
  onZoomFont?: (delta: number) => void;
  /** Conflict with a change made outside the IDE: take the disk version */
  onAcceptExternal?: () => void;
  /** Conflict with a change made outside the IDE: keep the editor's text */
  onKeepMine?: () => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  file,
  theme = 'dark',
  onChangeContent,
  onCursorChange,
  onFocus,
  autoFocus = true,
  fontSize = 14,
  showMinimap = true,
  onZoomFont,
  onAcceptExternal,
  onKeepMine,
}) => {
  const hasConflict = file.diskContent !== undefined;
  const wasDeleted = file.diskContent === null;
  const [comparing, setComparing] = useState(false);
  // Leave the compare view once the conflict is resolved (or on another file)
  useEffect(() => {
    if (!hasConflict || wasDeleted) setComparing(false);
  }, [hasConflict, wasDeleted, file.path]);

  const containerRef = useRef<HTMLDivElement>(null);
  const monacoRef = useRef<typeof import('monaco-editor') | null>(null);
  const editorRef = useRef<monacoEditor.IStandaloneCodeEditor | null>(null);

  // Latest callbacks, since Monaco listeners are registered once on mount
  const onCursorChangeRef = useRef(onCursorChange);
  onCursorChangeRef.current = onCursorChange;
  const onFocusRef = useRef(onFocus);
  onFocusRef.current = onFocus;
  const onZoomFontRef = useRef(onZoomFont);
  onZoomFontRef.current = onZoomFont;

  // Ctrl+wheel zooms the font. A native, non-passive capture listener is needed to
  // stop Monaco from scrolling (React's wheel handlers are passive).
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const handleWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.deltaY === 0) return;
      e.preventDefault();
      e.stopPropagation();
      onZoomFontRef.current?.(e.deltaY < 0 ? 1 : -1);
    };
    container.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    return () => container.removeEventListener('wheel', handleWheel, { capture: true });
  }, []);

  const activeThemeName = theme === 'dark' ? ZEUS_THEME_NAME : ZEUS_LIGHT_THEME_NAME;

  const handleEditorMount: OnMount = (editorInstance, monaco) => {
    monacoRef.current = monaco;

    monaco.editor.defineTheme(ZEUS_THEME_NAME, zeusDarkNeonTheme);
    monaco.editor.defineTheme(ZEUS_LIGHT_THEME_NAME, zeusLightTheme);
    monaco.editor.setTheme(activeThemeName);

    editorRef.current = editorInstance;

    // Only the editor being typed in reports its cursor (edits from the other
    // side of a split also move this editor's cursor)
    editorInstance.onDidChangeCursorPosition((e: monacoEditor.ICursorPositionChangedEvent) => {
      if (!editorInstance.hasTextFocus()) return;
      onCursorChangeRef.current?.({
        line: e.position.lineNumber,
        column: e.position.column,
      });
    });

    editorInstance.onDidFocusEditorText(() => {
      onFocusRef.current?.();
      const position = editorInstance.getPosition();
      if (position) onCursorChangeRef.current?.({ line: position.lineNumber, column: position.column });
    });

    if (autoFocus) editorInstance.focus();
  };

  // Switching tabs keeps the same editor and swaps its model, so refocus it
  useEffect(() => {
    if (autoFocus) editorRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file.path]);

  useEffect(() => {
    if (monacoRef.current) {
      monacoRef.current.editor.setTheme(activeThemeName);
    }
  }, [activeThemeName]);

  const barButton =
    'flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-medium transition-colors whitespace-nowrap';

  return (
    <div className="w-full h-full flex flex-col bg-zeus-bg">
      {hasConflict && (
        <div className="shrink-0 flex flex-wrap items-center gap-2 px-3 py-1.5 border-b border-amber-500/30 bg-amber-500/10 text-xs text-zeus-text">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="flex-1 min-w-[200px]">
            {wasDeleted
              ? 'Este arquivo foi apagado fora do Zeus. Suas alterações continuam aqui; salve para criá-lo de novo.'
              : 'Este arquivo foi alterado fora do Zeus, e você tem alterações não salvas. Qual versão você quer manter?'}
          </span>
          {!wasDeleted && (
            <button
              onClick={onAcceptExternal}
              className={`${barButton} border-zeus-border hover:bg-zeus-hover`}
              title="Descarta suas alterações e carrega o arquivo como está no disco"
            >
              <Download className="w-3 h-3" /> Usar a versão externa
            </button>
          )}
          <button
            onClick={onKeepMine}
            className={`${barButton} border-purple-500/50 bg-purple-500/15 hover:bg-purple-500/25`}
            title="Mantém o que está no editor; ao salvar, sobrescreve o arquivo"
          >
            <Check className="w-3 h-3" /> Manter as minhas
          </button>
          {!wasDeleted && (
            <button
              onClick={() => setComparing((c) => !c)}
              className={`${barButton} border-zeus-border hover:bg-zeus-hover`}
              title="Mostra as duas versões lado a lado, com as diferenças destacadas"
            >
              {comparing ? <X className="w-3 h-3" /> : <GitCompare className="w-3 h-3" />}
              {comparing ? 'Fechar comparação' : 'Comparar'}
            </button>
          )}
        </div>
      )}

      {comparing && typeof file.diskContent === 'string' && (
        <div className="shrink-0 grid grid-cols-2 text-[11px] font-medium text-zeus-muted border-b border-zeus-border">
          <span className="px-3 py-1">Versão externa (no disco)</span>
          <span className="px-3 py-1 border-l border-zeus-border">Sua versão (não salva)</span>
        </div>
      )}

    <div ref={containerRef} className="flex-1 min-h-0 relative">
      {comparing && typeof file.diskContent === 'string' && (
        <div className="absolute inset-0 z-10 bg-zeus-bg">
          <DiffEditor
            height="100%"
            language={file.language}
            original={file.diskContent}
            modified={file.content}
            theme={activeThemeName}
            options={{
              readOnly: true,
              originalEditable: false,
              renderSideBySide: true,
              fontSize,
              fontFamily: "'Fira Code', 'JetBrains Mono', 'Consolas', monospace",
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              renderOverviewRuler: true,
            }}
          />
        </div>
      )}
      <Editor
        height="100%"
        path={file.path}
        // Models outlive tab switches so undo history and scroll position are kept;
        // EditorArea disposes them once the file is closed everywhere
        keepCurrentModel
        language={file.language}
        value={file.content}
        onChange={(value) => onChangeContent(value || '')}
        onMount={handleEditorMount}
        theme={activeThemeName}
        options={{
          fontSize,
          fontFamily: "'Fira Code', 'JetBrains Mono', 'Consolas', monospace",
          fontLigatures: true,
          minimap: {
            enabled: showMinimap,
            maxColumn: 80,
            renderCharacters: false,
          },
          scrollBeyondLastLine: false,
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          renderLineHighlight: 'line',
          lineNumbersMinChars: 5,
          glyphMargin: true,
          lineDecorationsWidth: 10,
          automaticLayout: true,
          padding: { top: 10, bottom: 10 },
          bracketPairColorization: { enabled: true },
          guides: {
            bracketPairs: true,
            indentation: true,
          },
          tabSize: 2,
          wordWrap: 'on',
        }}
      />
    </div>
    </div>
  );
};
