export type FileMetadata = {
  filename: string;
  title?: string;
  author?: string;
  type?: string;
};

export const listFiles = async (): Promise<FileMetadata[]> => {
  const response = await fetch('/list');
  if (!response.ok) {
    throw new Error('Failed to load files');
  }
  return response.json();
}

export const deleteFile = async (filename: string): Promise<void> => {
  const response = await fetch(`/delete/${filename}`, { method: 'DELETE' });
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('File not found');
    }
    throw new Error('Delete failed');
  }
}

export const uploadFile = (
  file: File,
  onProgress?: (percent: number) => void
): Promise<void> => {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file);

    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        const percent = (e.loaded / e.total) * 100;
        onProgress(percent);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status === 200) {
        resolve();
      } else {
        reject(new Error('Upload failed'));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Upload failed'));
    });

    xhr.open('POST', '/upload');
    xhr.send(formData);
  });
}

export const downloadFile = (filename: string): void => {
  window.location.href = `/download/${filename}`;
};

export const editFileMetadata = async ({
  filename,
  title,
  author,
  type,
}: FileMetadata): Promise<void> => {
  const response = await fetch('/metadata', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ [filename]: { title, author, type } }),
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('File not found');
    }
    throw new Error('Failed to update file metadata');
  }
}
