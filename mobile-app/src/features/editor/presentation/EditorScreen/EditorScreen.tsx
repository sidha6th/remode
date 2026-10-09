import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import WebView from 'react-native-webview';
import { styles } from './EditorScreen.styles';
import { useEditor } from './useEditor';
import { EditorTabStrip } from '../sub_components/EditorTabStrip/EditorTabStrip';
import { HoverSheet } from '../sub_components/HoverSheet/HoverSheet';
import { SignatureBar } from '../sub_components/SignatureBar/SignatureBar';
import { IconButton } from '../../../../common/components/IconButton/IconButton';
import { useWindow } from '../../../../common/context/window.context';
import { theme } from '../../../../common/theme';
import { EDITOR_ICONS, EDITOR_TEXT } from '../../constants/editor.constants';

export function EditorScreen() {
  const { sessionId } = useWindow();
  const view = useEditor(sessionId);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <EditorTabStrip
          tabs={view.tabs}
          active={view.active}
          onSelect={view.onSelect}
          onClose={view.onClose}
        />
        <View style={styles.save}>
          <IconButton
            name={EDITOR_ICONS.FORMAT}
            label={EDITOR_TEXT.format}
            onPress={view.onFormat}
            color={view.active ? theme.color.textSecondary : theme.color.textMuted}
          />
          <IconButton
            name={EDITOR_ICONS.SAVE}
            label={EDITOR_TEXT.save}
            onPress={view.onSave}
            color={view.activeDirty ? theme.color.accent : theme.color.textMuted}
          />
        </View>
      </View>
      <View style={styles.body}>
        {view.html ? (
          <WebView
            ref={view.webRef}
            source={{ html: view.html }}
            style={styles.webview}
            originWhitelist={['about:blank']}
            javaScriptEnabled
            scrollEnabled={false}
            onMessage={view.onMessage}
          />
        ) : null}
        {view.notice ? (
          <View style={styles.overlay} pointerEvents="none">
            <Text style={styles.notice}>{view.notice}</Text>
          </View>
        ) : null}
        <SignatureBar signature={view.signature} />
      </View>
      <HoverSheet contents={view.hover} onDismiss={view.dismissHover} />
    </SafeAreaView>
  );
}
