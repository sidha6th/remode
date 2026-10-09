import React from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { styles } from './TerminalListScreen.styles';
import { useSessionTerminals } from './useSessionTerminals';
import { TerminalCard } from '../sub_components/TerminalCard/TerminalCard';
import { useWindow } from '../../../../common/context/window.context';
import { TerminalStackParamList, TERMINAL_ROUTES } from '../../../../navigation/routes';

type Navigation = NativeStackNavigationProp<TerminalStackParamList, typeof TERMINAL_ROUTES.LIST>;

export function TerminalListScreen() {
  const { sessionId, sessionName } = useWindow();
  const { terminals, open, onNew } = useSessionTerminals(sessionId);
  const navigation = useNavigation<Navigation>();

  const onOpen = (terminalId: string) => {
    open(terminalId);
    navigation.navigate(TERMINAL_ROUTES.VIEW);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {sessionName}
        </Text>
        <Pressable onPress={onNew} hitSlop={12}>
          <Text style={styles.new}>+ New</Text>
        </Pressable>
      </View>
      <FlatList
        data={terminals}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <TerminalCard terminal={item} onPress={() => onOpen(item.id)} />}
        ListEmptyComponent={<Text style={styles.empty}>No terminals. Tap “+ New”.</Text>}
      />
    </SafeAreaView>
  );
}
