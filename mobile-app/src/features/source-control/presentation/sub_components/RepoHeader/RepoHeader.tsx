import React, { memo, useCallback } from 'react';
import { Text, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { styles } from './RepoHeader.styles';
import { TreeRow } from '../../../../../common/components/TreeRow/TreeRow';
import { theme } from '../../../../../common/theme';
import { GitRepoKind } from '../../../../../common/types';
import { GIT_REPO_ICONS } from '../../../constants/git-changes.constants';

export interface RepoHeaderProps {
  name: string;
  description: string;
  branch: string;
  kind: GitRepoKind;
  sectionKey: string;
  collapsed?: boolean;
  onToggle(key: string): void;
}

export const RepoHeader = memo(function RepoHeader({
  name,
  description,
  branch,
  kind,
  sectionKey,
  collapsed = false,
  onToggle
}: RepoHeaderProps) {
  const toggle = useCallback(() => onToggle(sectionKey), [onToggle, sectionKey]);
  const icon = (
    <MaterialCommunityIcons
      name={GIT_REPO_ICONS[kind]}
      size={theme.layout.iconSm}
      color={theme.color.textSecondary}
      style={styles.icon}
    />
  );
  const trailing = branch ? (
    <View style={styles.trailing}>
      <MaterialCommunityIcons name="source-branch" size={theme.layout.iconSm} color={theme.color.textMuted} />
      <Text style={styles.branch} numberOfLines={1}>
        {branch}
      </Text>
    </View>
  ) : undefined;

  return (
    <View style={styles.header}>
      <TreeRow
        label={name}
        description={description || undefined}
        expandable
        expanded={!collapsed}
        icon={icon}
        labelStyle={styles.name}
        trailing={trailing}
        onToggle={toggle}
      />
    </View>
  );
});
