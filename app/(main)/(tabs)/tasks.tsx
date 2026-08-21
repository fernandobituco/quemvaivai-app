import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { useThemeMode } from '@/contexts/ThemeContext';

export default function TasksScreen() {
  const { t } = useTranslation();
  const { theme } = useThemeMode();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.palette.background.default,
        },
      ]}
    >
      <Text
        style={[
          styles.title,
          {
            color: theme.palette.text.primary,
          },
        ]}
      >
        {t('tasks')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});