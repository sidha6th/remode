import React, { ComponentProps, memo } from 'react';
import { Pressable } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { styles } from './IconButton.styles';
import { theme } from '../../theme';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export interface IconButtonProps {
  name: IconName;
  label: string;
  onPress(): void;
  size?: number;
  color?: string;
}

export const IconButton = memo(function IconButton({
  name,
  label,
  onPress,
  size = theme.layout.iconMd,
  color = theme.color.textSecondary
}: IconButtonProps) {
  return (
    <Pressable
      style={[styles.button, { width: size + theme.spacing.md, height: size + theme.spacing.md }]}
      onPress={onPress}
      hitSlop={theme.spacing.sm}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <MaterialCommunityIcons name={name} size={size} color={color} />
    </Pressable>
  );
});
