import React, { memo, useState } from 'react';
import { ChevronRight, ChevronDown, Plus, FolderPlus, Trash2, Edit3 } from 'lucide-react';
import { FileNode } from '../../types/ide';
import { FileIcon } from './FileIcon';

/** Fixed height of every explorer row, so the list can be virtualized */
export const ROW_HEIGHT = 24;
export const indentFor = (level: number) => level * 14 + 8;

export type CreateKind = 'file' | 'folder';

interface FileItemProps {
  node: FileNode;
  level: number;
  isExpanded: boolean;
  isActive: boolean;
  /** `toSide` is true on Ctrl+click: open in the other editor group */
  onSelectFile: (node: FileNode, toSide?: boolean) => void;
  onToggleFolder: (path: string) => void;
  /** Shows the inline "new file/folder" input inside this folder */
  onStartCreate: (parentPath: string, kind: CreateKind) => void;
  onDeleteItem: (path: string) => Promise<unknown>;
  onRenameItem: (oldPath: string, newName: string) => Promise<unknown>;
}

/**
 * One row of the explorer. Rows are rendered flat (not nested) by the Sidebar, which
 * only mounts the rows that are visible; memo keeps unchanged rows from re-rendering.
 */
export const FileItem = memo(function FileItem({
  node,
  level,
  isExpanded,
  isActive,
  onSelectFile,
  onToggleFolder,
  onStartCreate,
  onDeleteItem,
  onRenameItem,
}: FileItemProps) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(node.name);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (node.isDirectory) {
      onToggleFolder(node.path);
    } else {
      onSelectFile(node, e.ctrlKey || e.metaKey);
    }
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isRenaming) return;
    setIsRenaming(false);
    if (renameValue.trim() && renameValue.trim() !== node.name) {
      await onRenameItem(node.path, renameValue.trim());
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmDelete = window.confirm(
      `Mover "${node.name}"${node.isDirectory ? ' e todo seu conteúdo' : ''} para a Lixeira?`
    );
    if (confirmDelete) {
      await onDeleteItem(node.path);
    }
  };

  return (
    <div
      onClick={handleClick}
      style={{ paddingLeft: `${indentFor(level)}px`, height: ROW_HEIGHT }}
      className={`group select-none text-xs font-sans flex items-center justify-between pr-2 rounded cursor-pointer transition-colors ${
        isActive
          ? 'bg-zeus-active text-zeus-text border-l-2 border-purple-500 font-medium'
          : 'text-zeus-muted hover:bg-zeus-hover hover:text-zeus-text'
      }`}
    >
      <div className="flex items-center space-x-1.5 flex-1 min-w-0 mr-1">
        {node.isDirectory ? (
          <span className="w-3.5 h-3.5 shrink-0 flex items-center justify-center text-zeus-muted">
            {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </span>
        ) : (
          <span className="w-3.5 h-3.5 shrink-0" />
        )}

        <span className="shrink-0 flex items-center justify-center">
          <FileIcon isDirectory={node.isDirectory} isOpen={isExpanded} extension={node.extension} name={node.name} />
        </span>

        {isRenaming ? (
          <form onSubmit={handleRenameSubmit} className="flex-1 min-w-0">
            <input
              autoFocus
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onBlur={handleRenameSubmit}
              onClick={(e) => e.stopPropagation()}
              className="bg-zeus-panel border border-purple-500/50 text-zeus-text px-1 py-0.5 rounded text-xs w-full outline-none"
            />
          </form>
        ) : (
          <span className="truncate text-zeus-text min-w-0 flex-1">{node.name}</span>
        )}
      </div>

      {/* Action icons on hover */}
      <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-1 transition-opacity">
        {node.isDirectory && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onStartCreate(node.path, 'file');
              }}
              className="p-1 hover:text-purple-400 rounded hover:bg-zeus-panel"
              title="Novo Arquivo"
            >
              <Plus className="w-3 h-3" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onStartCreate(node.path, 'folder');
              }}
              className="p-1 hover:text-purple-400 rounded hover:bg-zeus-panel"
              title="Nova Pasta"
            >
              <FolderPlus className="w-3 h-3" />
            </button>
          </>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setRenameValue(node.name);
            setIsRenaming(true);
          }}
          className="p-1 hover:text-amber-400 rounded hover:bg-zeus-panel"
          title="Renomear"
        >
          <Edit3 className="w-3 h-3" />
        </button>
        <button onClick={handleDelete} className="p-1 hover:text-rose-400 rounded hover:bg-zeus-panel" title="Excluir">
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
});
