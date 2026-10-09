import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useRoute } from '@react-navigation/native';
import WebView from 'react-native-webview';
import { styles } from './DiffViewScreen.styles';
import { useDiffView } from './useDiffView';
import { DiffModeButton } from '../sub_components/DiffModeButton/DiffModeButton';
import { GitErrorBanner } from '../sub_components/GitErrorBanner/GitErrorBanner';
import { useWindow } from '../../../../common/context/window.context';
import { PATH_SEP } from '../../../../common/constants/protocol.constants';
import { DIFF_TEXT } from '../../constants/diff.constants';
import { SourceControlStackParamList, SOURCE_CONTROL_ROUTES } from '../../../../navigation/routes';
import { isOneSided, noticeFor } from '../../helpers/diff-notice';

type DiffRoute = RouteProp<SourceControlStackParamList, typeof SOURCE_CONTROL_ROUTES.DIFF>;

export function DiffViewScreen() {
  const { sessionId } = useWindow();
  const { root, path, staged } = useRoute<DiffRoute>().params;
  const view = useDiffView(sessionId, root, path, staged);
  const segments = path.split(PATH_SEP);
  const notice = noticeFor(view.content);
  const singleFile = isOneSided(view.content);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.titles}>
          <Text style={styles.name} numberOfLines={1}>
            {segments[segments.length - 1]}
          </Text>
          <Text style={styles.path} numberOfLines={1}>
            {segments.slice(0, -1).join(PATH_SEP)}
          </Text>
        </View>
        <Text style={styles.badge}>{staged ? DIFF_TEXT.staged : DIFF_TEXT.working}</Text>
        {singleFile ? null : <DiffModeButton mode={view.mode} onToggle={view.onToggle} />}
      </View>
      {view.error ? <GitErrorBanner message={view.error} onRetry={view.retry} /> : null}
      <View style={styles.viewport}>
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
        {!notice && view.html ? (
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
      </View>
    </SafeAreaView>
  );
}
