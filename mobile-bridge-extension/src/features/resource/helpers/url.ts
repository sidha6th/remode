import { ParsedResource, ResourceSegment } from '../types/resource.types';

export function parseResourceUrl(url: string): ParsedResource {
  const [pathPart, queryPart = ''] = url.split('?');
  const segments: ResourceSegment[] = pathPart
    .split('/')
    .filter((part) => part.length > 0)
    .map((part) => {
      const marker = part.indexOf(':');
      return marker === -1
        ? { resource: part }
        : { resource: part.slice(0, marker), id: part.slice(marker + 1) };
    });
  return { segments, query: new URLSearchParams(queryPart) };
}
