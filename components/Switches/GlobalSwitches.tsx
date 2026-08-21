import React from 'react';
import { StyleSheet, View } from 'react-native';

import DarkModeSwitcher from './DarkModeSwitcher';
import LanguageSwitcher from './LanguageSwitcher';

type GlobalSwitchesProps = {
  top?: number;
};

const GlobalSwitches = ({
  top = 48,
}: GlobalSwitchesProps) => {
  return (
    <View
      style={[
        styles.container,
        {
          top,
        },
      ]}
    >
      <DarkModeSwitcher />
      <LanguageSwitcher />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',

    right: 16,

    flexDirection: 'row',
    alignItems: 'center',

    gap: 10,

    zIndex: 100,
  },
});

export default GlobalSwitches;