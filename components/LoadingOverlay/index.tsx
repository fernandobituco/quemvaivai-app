import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    View,
} from 'react-native';

import { useThemeMode } from '@/contexts/ThemeContext';

type LoadingOverlayProps = {
    open: boolean;
};

const LoadingOverlay = ({
    open,
}: LoadingOverlayProps) => {
    const { theme } = useThemeMode();

    if (!open) {
        return null;
    }

    return (
        <View
            style={[
                styles.overlay,
                {
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                },
            ]}
        >
            <ActivityIndicator
                size="large"
                color={theme.palette.primary.main}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    overlay: {
        position: 'absolute',

        top: 0,
        left: 0,
        right: 0,
        bottom: 0,

        justifyContent: 'center',
        alignItems: 'center',

        zIndex: 9999,
        elevation: 9999,
    },
});

export default LoadingOverlay;