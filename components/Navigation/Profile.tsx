import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useAuth } from '@/contexts/AuthContext';
import { useThemeMode } from '@/contexts/ThemeContext';
import { useRouter } from 'expo-router';

type Props = {
    user: any;
};

export default function Profile({ user }: Props) {
    const { t } = useTranslation();
    const { theme } = useThemeMode();
    const router = useRouter();
    const { logout } = useAuth();

    const [visible, setVisible] = useState(false);

    const handleLogout = () => {
        setVisible(false);
        logout();
    };

    const navigateToProfile = () => {
        setVisible(false);
        router.push('/profile');
    }

    const initial =
        user?.name?.charAt(0)?.toUpperCase() ?? '?';

    return (
        <>
            <Pressable
                onPress={() => setVisible(true)}
                style={({ pressed }) => [
                    styles.profile,
                    pressed && styles.pressed,
                ]}
            >
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {initial}
                    </Text>
                </View>
            </Pressable>

            <Modal
                visible={visible}
                transparent
                animationType="fade"
                onRequestClose={() => setVisible(false)}
            >
                <Pressable
                    style={styles.overlay}
                    onPress={() => setVisible(false)}
                >
                    <View
                        style={[
                            styles.menu,
                            {
                                backgroundColor:
                                    theme.palette.background.paper,
                            },
                        ]}
                    >
                        <Pressable
                            style={styles.menuItem}
                            onPress={() => {
                                navigateToProfile();
                            }}
                        >
                            <Ionicons
                                name="person-outline"
                                size={20}
                                color={theme.palette.primary.main}
                            />

                            <Text
                                style={[
                                    styles.menuText,
                                    {
                                        color:
                                            theme.palette.text.primary,
                                    },
                                ]}
                            >
                                {t('profile')}
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.menuItem}
                            onPress={handleLogout}
                        >
                            <Ionicons
                                name="log-out-outline"
                                size={20}
                                color={theme.palette.error.main}
                            />

                            <Text
                                style={[
                                    styles.menuText,
                                    {
                                        color:
                                            theme.palette.text.primary,
                                    },
                                ]}
                            >
                                {t('logout')}
                            </Text>
                        </Pressable>
                    </View>
                </Pressable>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    profile: {
        width: 44,
        height: 44,

        borderRadius: 22,

        backgroundColor: 'rgba(255,255,255,0.15)',

        alignItems: 'center',
        justifyContent: 'center',

        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },

    avatar: {
        width: 36,
        height: 36,

        borderRadius: 18,

        backgroundColor: '#fff',

        alignItems: 'center',
        justifyContent: 'center',

        elevation: 3,
    },

    avatarText: {
        color: '#7B1FA2',
        fontSize: 16,
        fontWeight: 'bold',
    },

    overlay: {
        flex: 1,

        alignItems: 'flex-end',
        justifyContent: 'flex-start',

        paddingTop: 70,
        paddingRight: 12,
    },

    menu: {
        minWidth: 180,

        borderRadius: 12,

        paddingVertical: 8,

        elevation: 8,

        shadowOffset: {
            width: 0,
            height: 3,
        },

        shadowOpacity: 0.25,
        shadowRadius: 6,
    },

    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',

        gap: 12,

        paddingHorizontal: 18,
        paddingVertical: 14,
    },

    menuText: {
        fontSize: 16,
    },

    pressed: {
        opacity: 0.7,
    },
});