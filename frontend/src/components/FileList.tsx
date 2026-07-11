import { useMemo, useState } from 'react';
import type { FileMetadata } from '../api';
import { FileItem } from './FileItem.tsx';
import { DeleteModal } from './DeleteModal.tsx';

interface FileListProps {
  files: FileMetadata[];
  onDownload: (filename: string) => void;
  onDelete: (filename: string) => void;
  onEditMetadata: ({ filename, title, author, type }: FileMetadata) => void;
}

export const FileList = ({
  files,
  onDownload,
  onDelete,
  onEditMetadata,
}: FileListProps) => {
  const [fileSelectedForDelete, setFileSelectedForDelete] = useState<
    string | null
  >(null);

  const isDeleteModalOpen = fileSelectedForDelete !== null;
  const openDeleteModal = (filename: string) => {
    setFileSelectedForDelete(filename);
  };

  const closeDeleteModal = () => {
    setFileSelectedForDelete(null);
  };

  const handleDeleteSubmit = (filename: string) => {
    onDelete(filename);
    closeDeleteModal();
  };

  const sortedFiles = useMemo(() => {
    return [...files].sort((a, b) => {
      const aSort = a.title || a.filename;
      const bSort = b.title || b.filename;
      return aSort.localeCompare(bSort);
    });
  }, [files]);

  if (files.length === 0) {
    return (
      <div style={{ padding: '15px', textAlign: 'center', opacity: 0.6 }}>
        No files available
      </div>
    );
  }

  return (
    <form>
      {sortedFiles.map((file) => {
        return (
          <FileItem
            fileMetadata={file}
            onDownload={onDownload}
            onEditMetadata={onEditMetadata}
            openDeleteModal={openDeleteModal}
            key={file.filename}
          />
        );
      })}
      <DeleteModal
        filename={fileSelectedForDelete || ''}
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleDeleteSubmit}
      />
    </form>
  );
}
