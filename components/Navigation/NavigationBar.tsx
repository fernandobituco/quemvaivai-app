import React from 'react';
import {
    StyleSheet,
    View
} from 'react-native';

import { useAuth } from '@/contexts/AuthContext';
import { useThemeMode } from '@/contexts/ThemeContext';

import AppInfo from './AppInfo';
import UserOptions from './UserOptions';

export default function NavigationBar() {
    const { theme } = useThemeMode();
    const { user } = useAuth();

    return (
        <>
            <View
                style={[
                    styles.container,
                    {
                        backgroundColor: theme.palette.primary.main,
                        borderBottomColor: theme.palette.divider,
                        paddingBottom: 16,
                    },
                ]}
            >
                <AppInfo />
                <UserOptions user={user} />
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        height: 128,

        flexDirection: 'row',
        alignItems: 'flex-end',

        paddingHorizontal: 12,

        borderBottomWidth: 1,

        elevation: 4,

        shadowOffset: {
            width: 0,
            height: 2,
        },

        shadowOpacity: 0.15,
        shadowRadius: 4,

        zIndex: 100,
    },

    modalContainer: {
        flex: 1,
        flexDirection: 'row',
    },

    backdrop: {
        flex: 1,
    },

    themeItem: {
        paddingHorizontal: 16,
        paddingVertical: 12,

        alignItems: 'flex-start',
    },

    divider: {
        height: 1,
        marginVertical: 12,
    },

    pressed: {
        opacity: 0.7,
    },
});