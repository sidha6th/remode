import React from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { styles } from './SessionTerminalsScreen.styles';
import { useSessionTerminals } from './useSessionTerminals';
import { TerminalCard } from '../sub_components/TerminalCard/TerminalCard';
import { RootStackParamList, ROUTES } from '../../../../navigation/routes';

type Route = RouteProp<RootStackParamList, typeof ROUTES.SESSION_TERMINALS>;

export function SessionTerminalsScreen() {
  const { params } = useRoute<Route>();
  const { terminals, open, onNew } = useSessionTerminals(params.sessionId);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {params.sessionName}
        </Text>
        <Pressable onPress={onNew} hitSlop={12}>
          <Text style={styles.new}>+ New</Text>
        </Pressable>
      </View>
      <FlatList
        data={terminals}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <TerminalCard terminal={item} onPress={() => open(item.id)} />}
        ListEmptyComponent={<Text style={styles.empty}>No terminals. Tap “+ New”.</Text>}
      />
    </SafeAreaView>
  );
}
