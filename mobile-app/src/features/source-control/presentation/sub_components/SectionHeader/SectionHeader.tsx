import React, { memo, useCallback, useMemo } from 'react';
import { Text, View } from 'react-native';
import { styles } from './SectionHeader.styles';
import { IconButton } from '../../../../../common/components/IconButton/IconButton';
import { TreeRow } from '../../../../../common/components/TreeRow/TreeRow';
import { theme } from '../../../../../common/theme';
import { GIT_ACTION_ICONS, GIT_CHANGES_TEXT, GitSectionId } from '../../../constants/git-changes.constants';

export interface SectionHeaderProps {
  title: string;
  count: number;
  sectionKey: string;
  root: string;
  staged: boolean;
  groupId: GitSectionId;
  depth?: number;
  collapsed?: boolean;
  onToggle(key: string): void;
  onStageAll?(root: string, group: GitSectionId): void;
}

export const SectionHeader = memo(function SectionHeader({
  title,
  count,
  sectionKey,
  root,
  staged,
  groupId,
  depth = 0,
  collapsed = false,
  onToggle,
  onStageAll
}: SectionHeaderProps) {
  const toggle = useCallback(() => onToggle(sectionKey), [onToggle, sectionKey]);
  const stageAll = useCallback(() => onStageAll?.(root, groupId), [onStageAll, root, groupId]);

  const trailing = useMemo(
    () => (
      <View style={styles.trailing}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
        {onStageAll ? (
          <IconButton
            name={staged ? GIT_ACTION_ICONS.UNSTAGE : GIT_ACTION_ICONS.STAGE}
            label={staged ? GIT_CHANGES_TEXT.unstageAll : GIT_CHANGES_TEXT.stageAll}
            size={theme.layout.iconSm}
            onPress={stageAll}
          />
        ) : null}
      </View>
    ),
    [count, staged, onStageAll, stageAll]
  );

  return (
    <View style={styles.header}>
      <TreeRow
        label={title}
        depth={depth}
        expandable
        expanded={!collapsed}
        labelStyle={styles.title}
        trailing={trailing}
        onToggle={toggle}
      />
    </View>
  );
});
