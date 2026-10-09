import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { styles } from './GitErrorBanner.styles';
import { theme } from '../../../../../common/theme';
import { GIT_CHANGES_TEXT, GIT_ERROR_ICON } from '../../../constants/git-changes.constants';

export interface GitErrorBannerProps {
  message: string;
  onRetry(): void;
}

export const GitErrorBanner = memo(function GitErrorBanner({ message, onRetry }: GitErrorBannerProps) {
  return (
    <View style={styles.banner} accessibilityRole="alert">
      <MaterialCommunityIcons
        name={GIT_ERROR_ICON}
        size={theme.layout.iconSm}
        color={theme.color.danger}
      />
      <Text style={styles.message} numberOfLines={3}>
        {message}
      </Text>
      <Pressable onPress={onRetry} hitSlop={theme.spacing.sm} accessibilityRole="button">
        <Text style={styles.retry}>{GIT_CHANGES_TEXT.retry}</Text>
      </Pressable>
    </View>
  );
});
