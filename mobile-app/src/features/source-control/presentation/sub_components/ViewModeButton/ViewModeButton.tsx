import React, { memo } from 'react';
import { IconButton } from '../../../../../common/components/IconButton/IconButton';
import {
  GIT_CHANGES_TEXT,
  GIT_VIEW_MODES,
  GIT_VIEW_MODE_ICONS,
  GitViewMode
} from '../../../constants/git-changes.constants';

export interface ViewModeButtonProps {
  mode: GitViewMode;
  onToggle(): void;
}

export const ViewModeButton = memo(function ViewModeButton({ mode, onToggle }: ViewModeButtonProps) {
  const target = mode === GIT_VIEW_MODES.LIST ? GIT_VIEW_MODES.TREE : GIT_VIEW_MODES.LIST;
  const label = target === GIT_VIEW_MODES.TREE ? GIT_CHANGES_TEXT.viewAsTree : GIT_CHANGES_TEXT.viewAsList;

  return <IconButton name={GIT_VIEW_MODE_ICONS[target]} label={label} onPress={onToggle} />;
});
