import { SearchFileResult, SearchMatch, SearchRange, SearchResultsPayload } from '../../../common/types';
import { isRecord } from './socket-event.guards';

function isRange(value: unknown): value is SearchRange {
  return isRecord(value) && typeof value.start === 'number' && typeof value.end === 'number';
}

function isMatch(value: unknown): value is SearchMatch {
  return (
    isRecord(value) &&
    typeof value.line === 'number' &&
    typeof value.text === 'string' &&
    Array.isArray(value.ranges) &&
    value.ranges.every(isRange)
  );
}

function isFileResult(value: unknown): value is SearchFileResult {
  return (
    isRecord(value) &&
    typeof value.path === 'string' &&
    Array.isArray(value.matches) &&
    value.matches.every(isMatch)
  );
}

export function isSearchResultsPayload(value: unknown): value is SearchResultsPayload {
  return (
    isRecord(value) &&
    typeof value.query === 'string' &&
    typeof value.total === 'number' &&
    typeof value.fileCount === 'number' &&
    typeof value.capped === 'boolean' &&
    Array.isArray(value.files) &&
    value.files.every(isFileResult) &&
    (value.error === undefined || typeof value.error === 'string')
  );
}
