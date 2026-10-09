import React, { ReactNode, memo } from 'react';
import { Pressable, StyleProp, Text, TextStyle, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { guideLeft, indentFor, styles } from './TreeRow.styles';
import { theme } from '../../theme';
import { TREE_ICONS, TREE_LAYOUT } from '../../constants/tree.constants';

export interface TreeRowProps {
  label: string;
  depth?: number;
  expandable?: boolean;
  expanded?: boolean;
  description?: string;
  labelStyle?: StyleProp<TextStyle>;
  icon?: ReactNode;
  trailing?: ReactNode;
  selected?: boolean;
  onPress?: () => void;
  onToggle?: () => void;
}

export const TreeRow = memo(function TreeRow({
  label,
  depth = 0,
  expandable = false,
  expanded = false,
  description,
  labelStyle,
  icon,
  trailing,
  selected = false,
  onPress,
  onToggle
}: TreeRowProps) {
  const guides = Math.min(depth, TREE_LAYOUT.MAX_GUIDES);

  return (
    <Pressable
      style={[styles.row, selected ? styles.selected : null, { paddingLeft: indentFor(depth) }]}
      onPress={expandable ? onToggle : onPress}
      accessibilityRole="button"
      accessibilityState={expandable ? { expanded } : undefined}
    >
      {Array.from({ length: guides }, (_, level) => (
        <View key={level} pointerEvents="none" style={[styles.guide, { left: guideLeft(level) }]} />
      ))}
      <View style={styles.twistie}>
        {expandable ? (
          <MaterialCommunityIcons
            name={expanded ? TREE_ICONS.EXPANDED : TREE_ICONS.COLLAPSED}
            size={theme.layout.iconSm}
            color={theme.color.textSecondary}
          />
        ) : null}
      </View>
      <View style={styles.content}>
        {icon}
        <Text style={[styles.label, labelStyle]} numberOfLines={1}>
          {label}
        </Text>
        {description ? (
          <Text style={styles.description} numberOfLines={1} ellipsizeMode="head">
            {description}
          </Text>
        ) : null}
        {trailing}
      </View>
    </Pressable>
  );
});
