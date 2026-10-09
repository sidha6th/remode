import { theme } from '../../../common/theme';
import { DIFF_LANGUAGES } from '../constants/diff.constants';

export interface DiffHighlightRule {
  tags: string[];
  color: string;
}

export const DIFF_HIGHLIGHT: DiffHighlightRule[] = [
  { tags: ['keyword', 'bool', 'null', 'self', 'atom', 'modifier', 'operatorKeyword'], color: theme.syntax.keyword },
  { tags: ['comment', 'lineComment', 'blockComment', 'docComment'], color: theme.syntax.comment },
  { tags: ['string', 'special', 'character'], color: theme.syntax.string },
  { tags: ['number', 'integer', 'float'], color: theme.syntax.number },
  { tags: ['typeName', 'className', 'namespace', 'tagName'], color: theme.syntax.type },
  { tags: ['propertyName', 'attributeName', 'variableName', 'labelName'], color: theme.syntax.property },
  { tags: ['operator', 'punctuation', 'separator', 'bracket', 'meta'], color: theme.syntax.operator },
  { tags: ['regexp', 'escape'], color: theme.syntax.regexp },
  { tags: ['heading', 'strong'], color: theme.syntax.heading },
  { tags: ['link', 'url'], color: theme.syntax.link }
];

const BASE_THEME = {
  '&': { backgroundColor: theme.color.bg, color: theme.color.textPrimary },
  '.cm-content': { fontFamily: theme.font.mono, fontSize: `${theme.font.monoSize}px` },
  '.cm-gutters': {
    backgroundColor: theme.color.bg,
    color: theme.color.textMuted,
    border: 'none',
    fontFamily: theme.font.mono,
    fontSize: `${theme.font.monoSize}px`
  },
  '.cm-collapsedLines': {
    background: theme.diff.unchangedCode,
    color: theme.color.textSecondary,
    padding: `${theme.spacing.xs}px ${theme.spacing.sm}px`
  },
  '.cm-mergeSpacer': {
    backgroundImage: `repeating-linear-gradient(-45deg, ${theme.diff.diagonalFill}, ${theme.diff.diagonalFill} 1px, transparent 1px, transparent 7px)`
  },
  '.cm-scroller': { overflow: 'auto' }
};

const important = (value: string) => `${value} !important`;
const solidWord = (bg: string) => ({ background: important(bg), textDecoration: important('none') });

const addedLines = {
  '.cm-changedLine': { backgroundColor: important(theme.diff.insertedLine) },
  '.cm-changedText': solidWord(theme.diff.insertedText),
  '.cm-changedLineGutter': { backgroundColor: important(theme.diff.gutterInserted) }
};

const removedLines = {
  '.cm-changedLine': { backgroundColor: important(theme.diff.removedLine) },
  '.cm-changedText': solidWord(theme.diff.removedText),
  '.cm-changedLineGutter': { backgroundColor: important(theme.diff.gutterRemoved) }
};

export const DIFF_INLINE_THEME = {
  ...BASE_THEME,
  ...addedLines,
  '.cm-deletedChunk': { backgroundColor: important(theme.diff.removedLine) },
  '.cm-deletedChunk .cm-deletedText, .cm-deletedChunk del': solidWord(theme.diff.removedText),
  '.cm-deletedLineGutter': { backgroundColor: important(theme.diff.gutterRemoved) }
};

export const DIFF_ORIGINAL_THEME = { ...BASE_THEME, '&': { ...BASE_THEME['&'], height: '100%' }, ...removedLines };

export const DIFF_MODIFIED_THEME = { ...BASE_THEME, '&': { ...BASE_THEME['&'], height: '100%' }, ...addedLines };

export function languageByExtension(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const [language, extensions] of Object.entries(DIFF_LANGUAGES)) {
    for (const extension of extensions) {
      map[extension] = language;
    }
  }
  return map;
}
