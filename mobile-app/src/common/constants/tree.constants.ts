export const TREE_ICONS = {
  EXPANDED: 'chevron-down',
  COLLAPSED: 'chevron-right'
} as const;

export const TREE_LAYOUT = {
  MAX_GUIDES: 12
} as const;

export const TREE_LIST = {
  INITIAL_ROWS: 20,
  BATCH_ROWS: 20,
  WINDOW_SIZE: 11,
  MAINTAIN_POSITION: { minIndexForVisible: 0 }
} as const;
