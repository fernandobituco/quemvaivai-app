import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useThemeMode } from '@/contexts/ThemeContext';

export type NotificationSeverity =
  | 'success'
  | 'error'
  | 'warning'
  | 'info';

type NotificationSnackbarProps = {
  message?: string;
  open: boolean;
  onClose: () => void;
  duration?: number;
  severity?: NotificationSeverity;
};

const NotificationSnackbar = ({
  message,
  open,
  onClose,
  duration = 5000,
  severity = 'error',
}: NotificationSnackbarProps) => {
  const { theme } = useThemeMode();

  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (open) {
      // Entrada
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Fecha automaticamente
      const timeout = setTimeout(() => {
        handleClose();
      }, duration);

      return () => clearTimeout(timeout);
    }

    // Saída
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  }, [open]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const getBackgroundColor = () => {
    switch (severity) {
      case 'success':
        return theme.palette.success.main;

      case 'warning':
        return theme.palette.warning.main;

      case 'info':
        return theme.palette.info.main;

      case 'error':
      default:
        return theme.palette.error.main;
    }
  };

  if (!message) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents={open ? 'auto' : 'none'}
      style={[
        styles.container,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <View
        style={[
          styles.notification,
          {
            backgroundColor: getBackgroundColor(),
            borderRadius: theme.shape.borderRadius,
          },
        ]}
      >
        <Text style={styles.message}>
          {message}
        </Text>

        <Pressable
          onPress={handleClose}
          style={styles.closeButton}
        >
          <Text style={styles.closeText}>
            ×
          </Text>
        </Pressable>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',

    top: 50,
    left: 16,
    right: 16,

    zIndex: 1000,
  },

  notification: {
    minHeight: 52,

    flexDirection: 'row',
    alignItems: 'center',

    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 12,

    elevation: 8,

    shadowOffset: {
      width: 0,
      height: 4,
    },

    shadowOpacity: 0.25,
    shadowRadius: 6,
  },

  message: {
    flex: 1,

    color: '#FFFFFF',

    fontSize: 15,
    fontWeight: '500',
  },

  closeButton: {
    width: 36,
    height: 36,

    alignItems: 'center',
    justifyContent: 'center',

    marginLeft: 8,
  },

  closeText: {
    color: '#FFFFFF',

    fontSize: 26,
    fontWeight: '300',

    lineHeight: 28,
  },
});

export default NotificationSnackbar;