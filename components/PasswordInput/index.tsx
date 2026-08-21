import React, { useState } from 'react';
import {
    Pressable,
    TextInput as RNTextInput,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useThemeMode } from '@/contexts/ThemeContext';

type PasswordInputProps = {
  label?: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  placeholder?: string;
};

export default function PasswordInput({
  label,
  value,
  onChangeText,
  error,
  placeholder,
}: PasswordInputProps) {
  const { theme } = useThemeMode();

  const [visible, setVisible] = useState(false);

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View
        style={[
          styles.inputContainer,
          error && styles.inputError,
        ]}
      >
        <RNTextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={
            theme.palette.text.secondary
          }
          secureTextEntry={!visible}
          value={value}
          onChangeText={onChangeText}
        />

        <Pressable
          style={styles.toggle}
          onPress={() => setVisible((previous) => !previous)}
        >
          <Text style={styles.icon}>
            {visible ? '◉' : '○'}
          </Text>
        </Pressable>
      </View>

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

    inputContainer: {
      width: '100%',
      height: 54,

      flexDirection: 'row',
      alignItems: 'center',

      borderWidth: 1,
      borderColor: theme.palette.divider,
      borderRadius: theme.shape.borderRadius,

      backgroundColor: theme.palette.background.paper,
    },

    inputError: {
      borderColor: theme.palette.error.main,
    },

    input: {
      flex: 1,
      height: '100%',
      paddingHorizontal: 16,

      fontSize: 16,
      color: theme.palette.text.primary,
    },

    toggle: {
      width: 50,
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },

    icon: {
      fontSize: 20,
      color: theme.palette.text.secondary,
    },

    error: {
      color: theme.palette.error.main,
      fontSize: 13,
      marginTop: 4,
    },
  });