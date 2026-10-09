import React, { memo, useCallback, useMemo } from 'react';
import { Text, View } from 'react-native';
import { styles } from './ChangeRow.styles';
import { IconButton } from '../../../../../common/components/IconButton/IconButton';
import { TreeRow } from '../../../../../common/components/TreeRow/TreeRow';
import { theme } from '../../../../../common/theme';
import { GIT_ACTION_ICONS, GIT_CHANGES_TEXT } from '../../../constants/git-changes.constants';
import { directoryOf, GitFlatRow } from '../../../helpers/git-rows';
import { statusDecoration } from '../../../helpers/git-status';

export interface ChangeRowProps {
  row: GitFlatRow;
  root: string;
  staged: boolean;
  showPath?: boolean;
  selected?: boolean;
  onPress?: (root: string, path: string, staged: boolean) => void;
  onToggle?: (key: string) => void;
  onStage?: (root: string, path: string, staged: boolean) => void;
}

function ChangeRowBase({ row, root, staged, showPath = false, selected = false, onPress, onToggle, onStage }: ChangeRowProps) {
  const { key, label, depth, isBranch, expanded } = row;
  const path = row.node.path;
  const decoration = statusDecoration(row.node.status);

  const toggle = useCallback(() => onToggle?.(key), [onToggle, key]);
  const press = useCallback(() => onPress?.(root, path, staged), [onPress, root, path, staged]);
  const stage = useCallback(() => onStage?.(root, path, staged), [onStage, root, path, staged]);

  const labelStyle = useMemo(
    () => [{ color: theme.git[decoration.tone] }, decoration.strikeThrough ? styles.struck : null],
    [decoration]
  );

  const trailing = useMemo(
    () => (
      <View style={styles.trailing}>
        <Text style={[styles.letter, { color: theme.git[decoration.tone] }]}>{decoration.letter}</Text>
        {onStage ? (
          <IconButton
            name={staged ? GIT_ACTION_ICONS.UNSTAGE : GIT_ACTION_ICONS.STAGE}
            label={staged ? GIT_CHANGES_TEXT.unstage : GIT_CHANGES_TEXT.stage}
            size={theme.layout.iconSm}
            onPress={stage}
          />
        ) : null}
      </View>
    ),
    [decoration, staged, onStage, stage]
  );

  const description = useMemo(() => (showPath ? directoryOf(path) || undefined : undefined), [showPath, path]);

  if (isBranch) {
    return (
      <TreeRow
        label={label}
        depth={depth}
        expandable
        expanded={expanded}
        labelStyle={styles.dirName}
        onToggle={toggle}
      />
    );
  }

  return (
    <TreeRow
      label={label}
      depth={depth}
      description={description}
      labelStyle={labelStyle}
      trailing={trailing}
      selected={selected}
      onPress={onPress ? press : undefined}
    />
  );
}

function sameRow(prev: ChangeRowProps, next: ChangeRowProps): boolean {
  return (
    prev.root === next.root &&
    prev.staged === next.staged &&
    prev.showPath === next.showPath &&
    prev.selected === next.selected &&
    prev.onPress === next.onPress &&
    prev.onToggle === next.onToggle &&
    prev.onStage === next.onStage &&
    prev.row.key === next.row.key &&
    prev.row.label === next.row.label &&
    prev.row.depth === next.row.depth &&
    prev.row.expanded === next.row.expanded &&
    prev.row.isBranch === next.row.isBranch &&
    prev.row.node.path === next.row.node.path &&
    prev.row.node.status === next.row.node.status
  );
}

export const ChangeRow = memo(ChangeRowBase, sameRow);
