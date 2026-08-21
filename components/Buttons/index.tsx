import React from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
} from 'react-native';

import { useThemeMode } from '@/contexts/ThemeContext';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'contained' | 'outlined';
  loading?: boolean;
  disabled?: boolean;
};

export default function Button({
  title,
  onPress,
  variant = 'contained',
  loading = false,
  disabled = false,
}: ButtonProps) {
  const { theme } = useThemeMode();

  const styles = createStyles(theme);

  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        variant === 'outlined'
          ? styles.outlined
          : styles.contained,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === 'contained'
              ? theme.palette.primary.contrastText
              : theme.palette.primary.main
          }
        />
      ) : (
        <Text
          style={[
            styles.text,
            variant === 'outlined'
              ? styles.outlinedText
              : styles.containedText,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    button: {
      minHeight: 52,
      borderRadius: theme.shape.borderRadius,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
    },

    contained: {
      backgroundColor: theme.palette.primary.main,
    },

    outlined: {
      borderWidth: 1,
      borderColor: theme.palette.primary.main,
      backgroundColor: 'transparent',
    },

    text: {
      fontSize: 16,
      fontWeight: 'bold',
    },

    containedText: {
      color: theme.palette.primary.contrastText,
    },

    outlinedText: {
      color: theme.palette.primary.main,
    },

    pressed: {
      opacity: 0.8,
    },

    disabled: {
      opacity: 0.5,
    },
  });