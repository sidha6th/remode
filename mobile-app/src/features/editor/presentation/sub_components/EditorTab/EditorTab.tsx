import React, { memo, useCallback } from 'react';
import { Pressable, Text } from 'react-native';
import { styles } from './EditorTab.styles';
import { IconButton } from '../../../../../common/components/IconButton/IconButton';
import { theme } from '../../../../../common/theme';
import { EDITOR_TAB_ICONS } from '../../../constants/editor.constants';

export interface EditorTabProps {
  path: string;
  name: string;
  active: boolean;
  dirty: boolean;
  onSelect: (path: string) => void;
  onClose: (path: string) => void;
}

function EditorTabBase({ path, name, active, dirty, onSelect, onClose }: EditorTabProps) {
  const select = useCallback(() => onSelect(path), [onSelect, path]);
  const close = useCallback(() => onClose(path), [onClose, path]);

  return (
    <Pressable style={[styles.tab, active ? styles.active : null]} onPress={select}>
      <Text style={[styles.name, active ? styles.nameActive : null]} numberOfLines={1}>
        {name}
      </Text>
      <IconButton
        name={dirty ? EDITOR_TAB_ICONS.DIRTY : EDITOR_TAB_ICONS.CLOSE}
        label={dirty ? EDITOR_TAB_ICONS.DIRTY_LABEL : EDITOR_TAB_ICONS.CLOSE_LABEL}
        onPress={close}
        size={theme.layout.iconSm}
        color={active ? theme.color.textPrimary : theme.color.textMuted}
      />
    </Pressable>
  );
}

function sameTab(prev: EditorTabProps, next: EditorTabProps): boolean {
  return (
    prev.path === next.path &&
    prev.name === next.name &&
    prev.active === next.active &&
    prev.dirty === next.dirty &&
    prev.onSelect === next.onSelect &&
    prev.onClose === next.onClose
  );
}

export const EditorTab = memo(EditorTabBase, sameTab);
