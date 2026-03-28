/**
 * File Loader Utility
 * Handles file upload, drag-and-drop, and content reading
 */
export interface LoadedFile {
  name: string;
  content: string;
  size: number;
  type: string;
  extension: string;
}

export class FileLoader {
  static async loadFromFile(file: File): Promise<LoadedFile> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (event) => {
        const content = event.target?.result as string;
        resolve({
          name: file.name,
          content,
          size: file.size,
          type: file.type,
          extension: this.getExtension(file.name),
        });
      };

      reader.onerror = () => {
        reject(new Error(`Failed to read file: ${file.name}`));
      };

      reader.readAsText(file);
    });
  }

  static async loadFromDrop(event: DragEvent): Promise<LoadedFile[]> {
    event.preventDefault();
    
    const files: LoadedFile[] = [];
    const dataTransfer = event.dataTransfer;
    
    if (!dataTransfer?.files) {
      return files;
    }

    for (let i = 0; i < dataTransfer.files.length; i++) {
      const file = dataTransfer.files[i];
      try {
        const loadedFile = await this.loadFromFile(file);
        files.push(loadedFile);
      } catch (error) {
        console.error(`Error loading file ${file.name}:`, error);
      }
    }

    return files;
  }

  static setupDragAndDrop(
    element: HTMLElement,
    onFilesLoaded: (files: LoadedFile[]) => void,
    onDragOver?: (event: DragEvent) => void,
    onDragLeave?: (event: DragEvent) => void
  ): void {
    element.addEventListener('dragover', (event) => {
      event.preventDefault();
      element.classList.add('drag-over');
      onDragOver?.(event);
    });

    element.addEventListener('dragleave', (event) => {
      event.preventDefault();
      element.classList.remove('drag-over');
      onDragLeave?.(event);
    });

    element.addEventListener('drop', async (event) => {
      event.preventDefault();
      element.classList.remove('drag-over');
      
      try {
        const files = await this.loadFromDrop(event);
        onFilesLoaded(files);
      } catch (error) {
        console.error('Error handling file drop:', error);
      }
    });
  }

  static isSupportedFile(fileName: string, supportedExtensions: string[]): boolean {
    const extension = this.getExtension(fileName);
    return supportedExtensions.includes(extension);
  }

  static getExtension(fileName: string): string {
    const lastDot = fileName.lastIndexOf('.');
    return lastDot >= 0 ? fileName.substring(lastDot) : '';
  }

  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  static validateFileSize(file: File, maxSizeMB: number = 10): boolean {
    const maxBytes = maxSizeMB * 1024 * 1024;
    return file.size <= maxBytes;
  }

  static getFileIcon(extension: string): string {
    const iconMap: Record<string, string> = {
      '.js': '🟨',
      '.ts': '🔷',
      '.jsx': '⚛️',
      '.tsx': '⚛️',
      '.py': '🐍',
      '.java': '☕',
      '.cpp': '⚙️',
      '.cc': '⚙️',
      '.cxx': '⚙️',
      '.h': '⚙️',
      '.hpp': '⚙️',
      '.c': '⚙️',
      '.go': '🐹',
    };
    
    return iconMap[extension] || '📄';
  }
}