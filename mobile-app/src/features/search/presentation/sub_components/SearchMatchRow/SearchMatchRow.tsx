import React, { memo, useCallback } from 'react';
import { Pressable, Text } from 'react-native';
import { styles } from './SearchMatchRow.styles';
import { SearchMatch } from '../../../../../common/types';
import { highlightLine } from '../../../helpers/highlight-line';

export interface SearchMatchRowProps {
  match: SearchMatch;
  path: string;
  onOpen: (path: string, line: number, from?: number, to?: number) => void;
}

export const SearchMatchRow = memo(function SearchMatchRow({ match, path, onOpen }: SearchMatchRowProps) {
  const segments = highlightLine(match.text, match.ranges);
  const range = match.ranges[0];
  const open = useCallback(
    () => onOpen(path, match.line, range?.start, range?.end),
    [onOpen, path, match.line, range]
  );
  return (
    <Pressable style={styles.row} onPress={open}>
      <Text style={styles.line}>{match.line}</Text>
      <Text style={styles.text} numberOfLines={1}>
        {segments.map((segment, index) => (
          <Text key={index} style={segment.match ? styles.match : undefined}>
            {segment.text}
          </Text>
        ))}
      </Text>
    </Pressable>
  );
});
