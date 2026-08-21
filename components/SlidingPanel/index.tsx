import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Easing,
    StyleSheet,
    Text,
} from 'react-native';

import { useThemeMode } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';

type SlidingPanelProps = {
  isLogin: boolean;
  animationTrigger: number;
  onCoverComplete?: () => void;
};

export default function SlidingPanel({
  isLogin,
  animationTrigger,
  onCoverComplete,
}: SlidingPanelProps) {
  const { theme } = useThemeMode();
  const { t } = useTranslation();
  const panelHeight = useRef(
    new Animated.Value(25)
  ).current;

  const styles = createStyles(theme);

  useEffect(() => {
  Animated.timing(panelHeight, {
    toValue: 100,
    duration: 1000,
    easing: Easing.inOut(Easing.ease),
    useNativeDriver: false,
  }).start(({ finished }) => {
    if (!finished) return;

    onCoverComplete?.();

    Animated.timing(panelHeight, {
      toValue: 25,
      duration: 1000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start();
  });
}, [animationTrigger]);

  return (
    <Animated.View
      style={[
        styles.panel,
        {
          height: panelHeight.interpolate({
            inputRange: [0, 100],
            outputRange: ['0%', '100%'],
          }),
        },
      ]}
    >
      <Text style={styles.logo}>
        Quem Vai Vai
      </Text>

      <Text style={styles.welcome}>
        {isLogin
          ? t('welcome.back')
          : t('welcome')}
      </Text>
    </Animated.View>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    panel: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,

      zIndex: 10,

      backgroundColor:
        theme.palette.primary.main,

      alignItems: 'center',
      justifyContent: 'center',

      paddingBottom: 32,
    },

    logo: {
      color:
        theme.palette.primary.contrastText,

      fontSize: 34,
      fontWeight: 'bold',

      marginBottom: 24,
    },

    welcome: {
      color:
        theme.palette.primary.contrastText,

      fontSize: 24,
      fontWeight: 'bold',
    },
  });