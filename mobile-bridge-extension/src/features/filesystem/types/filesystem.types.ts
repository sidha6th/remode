import { FILE_NODE_TYPES } from '../constants/filesystem.constants';

export type FileNodeType = (typeof FILE_NODE_TYPES)[keyof typeof FILE_NODE_TYPES];

export interface FileNode {
  name: string;
  path: string;
  type: FileNodeType;
}

export interface FileTreePayload {
  dir: string;
  entries: FileNode[];
}

export interface TreePayload {
  root?: string;
}

export interface FileReadPayload {
  path: string;
  offset?: number;
  limit?: number;
}

export interface FileContentPayload {
  path: string;
  lines: string[];
  offset: number;
  total: number;
  eof: boolean;
  binary: boolean;
  tooLarge: boolean;
}

export interface FileChangePayload {
  path: string;
  kind: string;
}
