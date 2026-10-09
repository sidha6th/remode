export interface SearchQuery {
  query: string;
  caseSensitive?: boolean;
  wholeWord?: boolean;
  regex?: boolean;
}

export interface SearchRange {
  start: number;
  end: number;
}

export interface SearchMatch {
  line: number;
  text: string;
  ranges: SearchRange[];
}

export interface SearchFileResult {
  path: string;
  matches: SearchMatch[];
}

export interface SearchResultsPayload {
  query: string;
  files: SearchFileResult[];
  total: number;
  fileCount: number;
  capped: boolean;
  error?: string;
}

export interface RgSubMatch {
  match: { text?: string };
  start: number;
  end: number;
}

export interface RgMatchData {
  path: { text?: string };
  lines: { text?: string };
  line_number: number;
  submatches: RgSubMatch[];
}

export interface RgEvent {
  type: string;
  data: RgMatchData;
}
