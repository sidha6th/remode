import React, { memo, useCallback } from 'react';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { styles } from './FileRow.styles';
import { TreeRow } from '../../../../../common/components/TreeRow/TreeRow';
import { theme } from '../../../../../common/theme';
import { FILE_ICONS } from '../../../constants/files.constants';
import { FileFlatRow } from '../../../helpers/files-rows';

export interface FileRowProps {
  row: FileFlatRow;
  onToggle: (node: FileFlatRow['node']) => void;
  onOpen: (node: FileFlatRow['node']) => void;
}

function FileRowBase({ row, onToggle, onOpen }: FileRowProps) {
  const toggle = useCallback(() => onToggle(row.node), [onToggle, row.node]);
  const open = useCallback(() => onOpen(row.node), [onOpen, row.node]);
  const icon = (
    <MaterialCommunityIcons
      name={row.isBranch ? FILE_ICONS.DIRECTORY : FILE_ICONS.FILE}
      size={theme.layout.iconSm}
      color={row.isBranch ? theme.color.accent : theme.color.textMuted}
      style={styles.icon}
    />
  );

  return (
    <TreeRow
      label={row.label}
      depth={row.depth}
      expandable={row.isBranch}
      expanded={row.expanded}
      icon={icon}
      onToggle={toggle}
      onPress={open}
    />
  );
}

function sameRow(prev: FileRowProps, next: FileRowProps): boolean {
  return (
    prev.onToggle === next.onToggle &&
    prev.onOpen === next.onOpen &&
    prev.row.key === next.row.key &&
    prev.row.label === next.row.label &&
    prev.row.depth === next.row.depth &&
    prev.row.isBranch === next.row.isBranch &&
    prev.row.expanded === next.row.expanded
  );
}

export const FileRow = memo(FileRowBase, sameRow);
