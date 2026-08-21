import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Pressable,
    StyleProp,
    StyleSheet,
    ViewStyle,
} from 'react-native';

import { useThemeMode } from '@/contexts/ThemeContext';

type DarkModeSwitcherProps = {
  style?: StyleProp<ViewStyle>;
};

const DarkModeSwitcher = ({
  style,
}: DarkModeSwitcherProps) => {
  const { theme, toggleTheme, mode } = useThemeMode();

  return (
    <Pressable
      onPress={toggleTheme}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: theme.palette.background.paper,
        },
        style,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons
        name={mode === 'light' ? 'moon' : 'sunny'}
        size={22}
        color={theme.palette.primary.main}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,

    justifyContent: 'center',
    alignItems: 'center',

    elevation: 4,

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.2,
    shadowRadius: 4,
  },

  pressed: {
    opacity: 0.7,
  },
});

export default DarkModeSwitcher;