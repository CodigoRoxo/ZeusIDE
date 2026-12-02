import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import {
  FolderOpen,
  Plus,
  FolderPlus,
  RotateCw,
  FolderTree,
  Shapes,
} from 'lucide-react';
import { FileNode } from '../../types/ide';
import { FileItem, ROW_HEIGHT, indentFor, CreateKind } from './FileItem';

type Row =
  | { type: 'node'; node: FileNode; level: number; isExpanded: boolean }
  | { type: 'create'; level: number };

interface SidebarProps {
  rootPath: string | null;
  fileTree: FileNode[];
  expandedFolders: Set<string>;
  activeFilePath: string | null;
  isLoading: boolean;
  onOpenFolder: () => void;
  onRefresh: () => void;
  /** `toSide` is true on Ctrl+click: open in the other editor group */
  onSelectFile: (node: FileNode, toSide?: boolean) => void;
  onToggleFolder: (path: string) => void;
  onCreateFile: (parentPath: string, name: string) => Promise<unknown>;
  onCreateFolder: (parentPath: string, name: string) => Promise<unknown>;
  onDeleteItem: (path: string) => Promise<unknown>;
  onRenameItem: (oldPath: string, newName: string) => Promise<unknown>;
  /** Label of the current file icon theme, shown in the toggle's tooltip */
  iconThemeLabel: string;
  onToggleIconTheme: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  rootPath,
  fileTree,
  expandedFolders,
  activeFilePath,
  isLoading,
  onOpenFolder,
  onRefresh,
  onSelectFile,
  onToggleFolder,
  onCreateFile,
  onCreateFolder,
  onDeleteItem,
  onRenameItem,
  iconThemeLabel,
  onToggleIconTheme,
}) => {
  const [sidebarWidth, setSidebarWidth] = useState<number>(250);
  const isResizingRef = useRef(false);

  // Inline "new file/folder" input: shown as the first row inside `parent`
  const [creating, setCreating] = useState<{ parent: string; kind: CreateKind } | null>(null);
  const [newItemName, setNewItemName] = useState('');

  // Stable handlers for the memoized rows, always calling the latest props
  const propsRef = useRef({ onSelectFile, onToggleFolder, onDeleteItem, onRenameItem, expandedFolders });
  propsRef.current = { onSelectFile, onToggleFolder, onDeleteItem, onRenameItem, expandedFolders };
  const handlers = useMemo(() => ({
    select: (node: FileNode, toSide?: boolean) => propsRef.current.onSelectFile(node, toSide),
    toggle: (path: string) => propsRef.current.onToggleFolder(path),
    remove: (path: string) => propsRef.current.onDeleteItem(path),
    rename: (oldPath: string, newName: string) => propsRef.current.onRenameItem(oldPath, newName),
    startCreate: (parent: string, kind: CreateKind) => {
      setNewItemName('');
      setCreating({ parent, kind });
      if (!propsRef.current.expandedFolders.has(parent)) propsRef.current.onToggleFolder(parent);
    },
  }), []);

  // Flattens the visible part of the tree into rows
  const rows = useMemo(() => {
    const out: Row[] = [];
    if (creating && creating.parent === rootPath) out.push({ type: 'create', level: 0 });
    const walk = (nodes: FileNode[], level: number) => {
      for (const node of nodes) {
        const isExpanded = node.isDirectory && expandedFolders.has(node.path);
        out.push({ type: 'node', node, level, isExpanded });
        if (isExpanded) {
          if (creating && creating.parent === node.path) out.push({ type: 'create', level: level + 1 });
          if (node.children) walk(node.children, level + 1);
        }
      }
    };
    walk(fileTree, 0);
    return out;
  }, [fileTree, expandedFolders, creating, rootPath]);

  // Virtualization: only the rows in (or near) the viewport are mounted
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(600);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setViewportHeight(el.clientHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootPath]);
  const OVERSCAN = 10;
  const first = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const last = Math.min(rows.length, Math.ceil((scrollTop + viewportHeight) / ROW_HEIGHT) + OVERSCAN);

  const rootFolderName = rootPath ? rootPath.replace(/\\/g, '/').split('/').pop() : null;

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    const startX = e.clientX;
    const startWidth = sidebarWidth;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isResizingRef.current) return;
      const deltaX = moveEvent.clientX - startX;
      // Allow slight resizing (between 190px and 380px)
      const newWidth = Math.min(Math.max(startWidth + deltaX, 190), 380);
      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      isResizingRef.current = false;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, [sidebarWidth]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = creating;
    const name = newItemName.trim();
    setCreating(null);
    setNewItemName('');
    if (!target || !name) return;
    if (target.kind === 'file') await onCreateFile(target.parent, name);
    else await onCreateFolder(target.parent, name);
  };

  const renderCreateRow = (level: number) => (
    <div style={{ paddingLeft: `${indentFor(level)}px`, height: ROW_HEIGHT }} className="pr-2 flex items-center">
      <form onSubmit={handleCreateSubmit} className="flex items-center space-x-1 w-full">
        <span className="text-zeus-muted">
          {creating?.kind === 'folder' ? (
            <FolderPlus className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
          ) : (
            <Plus className="w-3.5 h-3.5 text-purple-600 dark:text-fuchsia-400" />
          )}
        </span>
        <input
          autoFocus
          type="text"
          placeholder={creating?.kind === 'folder' ? 'Nome da pasta...' : 'Nome do arquivo...'}
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          onBlur={() => setCreating(null)}
          className="bg-zeus-panel border border-purple-500/50 text-zeus-text px-1.5 py-0.5 rounded text-xs w-full outline-none"
        />
      </form>
    </div>
  );

  return (
    <aside
      style={{ width: `${sidebarWidth}px` }}
      className="relative bg-zeus-surface border-r border-zeus-border flex flex-col h-full shrink-0 select-none"
    >
      {/* Right edge drag-to-resize handle */}
      <div
        onMouseDown={handleResizeStart}
        className="absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-purple-500/30 active:bg-purple-500/50 transition-colors z-30"
        title="Arrastar para redimensionar barra lateral"
      />

      {/* Sidebar Header */}
      <div className="h-9 px-3 border-b border-zeus-border/70 flex items-center justify-between text-xs font-semibold tracking-wider text-zeus-muted">
        <div className="flex items-center space-x-1.5 truncate">
          <FolderTree className="w-3.5 h-3.5 text-purple-600 dark:text-fuchsia-400" />
          <span className="truncate uppercase text-[11px] font-bold text-zeus-text">
            {rootFolderName || 'Explorador'}
          </span>
        </div>

        {rootPath && (
          <div className="flex items-center space-x-1">
            <button
              onClick={() => rootPath && handlers.startCreate(rootPath, 'file')}
              className="p-1 hover:text-zeus-text hover:bg-zeus-hover rounded transition-colors text-zeus-muted"
              title="Novo Arquivo na Raiz"
            >
              <Plus className="w-3.5 h-3.5 text-purple-600 dark:text-fuchsia-400" />
            </button>
            <button
              onClick={() => rootPath && handlers.startCreate(rootPath, 'folder')}
              className="p-1 hover:text-zeus-text hover:bg-zeus-hover rounded transition-colors text-zeus-muted"
              title="Nova Pasta na Raiz"
            >
              <FolderPlus className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            </button>
            <button
              onClick={onRefresh}
              className={`p-1 hover:text-zeus-text hover:bg-zeus-hover rounded transition-colors text-zeus-muted ${
                isLoading ? 'animate-spin text-purple-600 dark:text-fuchsia-400' : ''
              }`}
              title="Atualizar Pastas"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onToggleIconTheme}
              className="p-1 hover:text-zeus-text hover:bg-zeus-hover rounded transition-colors text-zeus-muted"
              title={`Ícones: ${iconThemeLabel} (clique para trocar)`}
            >
              <Shapes className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main File Tree Area */}
      <div
        ref={scrollRef}
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        className="flex-1 overflow-y-auto overflow-x-hidden p-1"
      >
        {/* Tree rows (virtualized) */}
        {rootPath ? (
          rows.length > 0 ? (
            <div style={{ height: rows.length * ROW_HEIGHT, position: 'relative' }}>
              <div style={{ transform: `translateY(${first * ROW_HEIGHT}px)` }}>
                {rows.slice(first, last).map((row) =>
                  row.type === 'create' ? (
                    <React.Fragment key="__create__">{renderCreateRow(row.level)}</React.Fragment>
                  ) : (
                    <FileItem
                      key={row.node.path}
                      node={row.node}
                      level={row.level}
                      isExpanded={row.isExpanded}
                      isActive={activeFilePath === row.node.path}
                      onSelectFile={handlers.select}
                      onToggleFolder={handlers.toggle}
                      onStartCreate={handlers.startCreate}
                      onDeleteItem={handlers.remove}
                      onRenameItem={handlers.rename}
                    />
                  )
                )}
              </div>
            </div>
          ) : (
            <div className="p-4 text-center text-xs text-zeus-muted">
              Pasta vazia. Crie um arquivo ou pasta acima.
            </div>
          )
        ) : (
          /* Empty State */
          <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-3 font-sans">
            <div className="w-10 h-10 rounded-lg bg-zeus-panel border border-zeus-border flex items-center justify-center text-zeus-muted">
              <FolderOpen className="w-5 h-5 text-purple-600 dark:text-purple-400/80" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-zeus-text">Nenhum projeto</p>
              <p className="text-[11px] text-zeus-muted">
                Selecione uma pasta para editar arquivos.
              </p>
            </div>
            <button
              onClick={onOpenFolder}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-md bg-zeus-panel hover:bg-zeus-hover border border-zeus-border hover:border-purple-500/40 text-zeus-text text-xs font-medium transition-all shadow-sm"
            >
              <FolderOpen className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>Abrir Pasta</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
