import { RG_FLAGS, RG_SEARCH_PATH } from '../constants/search.constants';
import { SearchQuery } from '../types/search.types';

export function buildRgArgs(query: SearchQuery): string[] {
  const args: string[] = [RG_FLAGS.JSON];
  args.push(query.caseSensitive ? RG_FLAGS.CASE_SENSITIVE : RG_FLAGS.SMART_CASE);
  if (query.wholeWord) {
    args.push(RG_FLAGS.WORD);
  }
  if (!query.regex) {
    args.push(RG_FLAGS.FIXED_STRINGS);
  }
  args.push(RG_FLAGS.PATTERN, query.query, RG_SEARCH_PATH);
  return args;
}
