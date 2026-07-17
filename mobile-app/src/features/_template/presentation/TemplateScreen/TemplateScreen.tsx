import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './TemplateScreen.styles';
import { TemplateItem } from '../sub_components/TemplateItem/TemplateItem';
import { useTemplateStore } from '../../controllers/template.store';

export interface TemplateScreenProps {
  emptyLabel?: string;
}

export function TemplateScreen({ emptyLabel = 'No items yet' }: TemplateScreenProps) {
  const items = useTemplateStore((state) => state.items);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.list}>
        {items.length === 0 ? (
          <TemplateItem label={emptyLabel} muted />
        ) : (
          items.map((item) => <TemplateItem key={item.id} label={item.label} />)
        )}
      </View>
    </SafeAreaView>
  );
}
