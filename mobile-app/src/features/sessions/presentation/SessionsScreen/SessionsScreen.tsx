import React from 'react';
import { View, Text, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { styles } from './SessionsScreen.styles';
import { useSessionsScreen } from './useSessionsScreen';
import { SessionCard } from '../sub_components/SessionCard/SessionCard';
import { ConnectionControls } from '../../../connection/presentation/ConnectionControls/ConnectionControls';
import { RootStackParamList, ROUTES } from '../../../../navigation/routes';

type Navigation = NativeStackNavigationProp<RootStackParamList, typeof ROUTES.SESSIONS>;

export function SessionsScreen() {
  const { sessions, connected } = useSessionsScreen();
  const navigation = useNavigation<Navigation>();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.title}>Windows</Text>
        <Text style={styles.count}>{connected ? `${sessions.length} open` : ''}</Text>
      </View>
      <ConnectionControls />
      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            onPress={() =>
              navigation.navigate(ROUTES.WINDOW, {
                sessionId: item.id,
                sessionName: item.name,
                workspacePath: item.workspacePath
              })
            }
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>No active windows yet.</Text>}
      />
    </SafeAreaView>
  );
}
