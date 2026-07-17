export type FileNodeType = 'file' | 'directory';

export interface FileNode {
  name: string;
  path: string;
  type: FileNodeType;
}

export interface TreePayload {
  root?: string;
}

export interface ReadPayload {
  path: string;
}
