import { theme } from '../../../common/theme';

export interface EditorHighlightRule {
  tags: string[];
  color: string;
}

export const EDITOR_HIGHLIGHT: EditorHighlightRule[] = [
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

export const EDITOR_THEME = {
  '&': { backgroundColor: theme.color.bg, color: theme.color.textPrimary, height: '100%' },
  '.cm-content': { fontFamily: theme.font.mono, fontSize: `${theme.font.monoSize}px`, caretColor: theme.color.accent },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: theme.color.accent },
  '.cm-gutters': {
    backgroundColor: theme.color.bg,
    color: theme.color.textMuted,
    border: 'none',
    fontFamily: theme.font.mono,
    fontSize: `${theme.font.monoSize}px`
  },
  '.cm-activeLine': { backgroundColor: theme.color.surface },
  '.cm-activeLineGutter': { backgroundColor: theme.color.surface, color: theme.color.textSecondary },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
    backgroundColor: theme.terminal.selection
  },
  '.cm-scroller': { overflow: 'auto' }
};
