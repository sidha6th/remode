import React, { memo, useCallback, useMemo } from 'react';
import { Text, View } from 'react-native';
import { styles } from './SearchFileRow.styles';
import { TreeRow } from '../../../../../common/components/TreeRow/TreeRow';
import { PATH_SEP } from '../../../../../common/constants/protocol.constants';

export interface SearchFileRowProps {
  path: string;
  count: number;
  collapsed: boolean;
  sectionKey: string;
  onToggle(key: string): void;
}

export const SearchFileRow = memo(function SearchFileRow({
  path,
  count,
  collapsed,
  sectionKey,
  onToggle
}: SearchFileRowProps) {
  const cut = path.lastIndexOf(PATH_SEP);
  const name = cut === -1 ? path : path.slice(cut + 1);
  const dir = cut === -1 ? undefined : path.slice(0, cut);
  const toggle = useCallback(() => onToggle(sectionKey), [onToggle, sectionKey]);
  const trailing = useMemo(
    () => (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{count}</Text>
      </View>
    ),
    [count]
  );

  return (
    <View style={styles.header}>
      <TreeRow
        label={name}
        description={dir}
        expandable
        expanded={!collapsed}
        labelStyle={styles.name}
        trailing={trailing}
        onToggle={toggle}
      />
    </View>
  );
});
