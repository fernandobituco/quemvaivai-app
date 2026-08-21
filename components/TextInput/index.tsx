import React from 'react';
import {
    TextInput as RNTextInput,
    TextInputProps as RNTextInputProps,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useThemeMode } from '@/contexts/ThemeContext';

type TextInputProps = RNTextInputProps & {
  label?: string;
  error?: string;
};

export default function TextInput({
  label,
  error,
  ...props
}: TextInputProps) {
  const { theme } = useThemeMode();

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      <RNTextInput
        {...props}
        style={[
          styles.input,
          props.style,
          error && styles.inputError,
        ]}
        placeholderTextColor={
          theme.palette.text.secondary
        }
      />

      {error && (
        <Text style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      width: '100%',
      marginBottom: 16,
    },

    label: {
      fontSize: 14,
      color: theme.palette.text.primary,
      marginBottom: 6,
    },

    input: {
      width: '100%',
      height: 54,

      borderWidth: 1,
      borderColor: theme.palette.divider,
      borderRadius: theme.shape.borderRadius,

      paddingHorizontal: 16,

      fontSize: 16,
      color: theme.palette.text.primary,

      backgroundColor: theme.palette.background.paper,
    },

    inputError: {
      borderColor: theme.palette.error.main,
    },

    error: {
      color: theme.palette.error.main,
      fontSize: 13,
      marginTop: 4,
    },
  });