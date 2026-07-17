export interface ResourceSegment {
  resource: string;
  id?: string;
}

export interface ParsedResource {
  segments: ResourceSegment[];
  query: URLSearchParams;
}
