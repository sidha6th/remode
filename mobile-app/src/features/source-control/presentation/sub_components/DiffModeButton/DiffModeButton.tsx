import React, { memo } from 'react';
import { IconButton } from '../../../../../common/components/IconButton/IconButton';
import { DIFF_TEXT, DIFF_VIEW_MODES, DIFF_VIEW_MODE_ICONS, DiffViewMode } from '../../../constants/diff.constants';

export interface DiffModeButtonProps {
  mode: DiffViewMode;
  onToggle(): void;
}

export const DiffModeButton = memo(function DiffModeButton({ mode, onToggle }: DiffModeButtonProps) {
  const target = mode === DIFF_VIEW_MODES.INLINE ? DIFF_VIEW_MODES.STACKED : DIFF_VIEW_MODES.INLINE;
  const label = target === DIFF_VIEW_MODES.STACKED ? DIFF_TEXT.viewStacked : DIFF_TEXT.viewInline;

  return <IconButton name={DIFF_VIEW_MODE_ICONS[target]} label={label} onPress={onToggle} />;
});
