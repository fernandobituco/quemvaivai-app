import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
    ViewStyle
} from 'react-native';

import i18n from '@/i18n';

import { useThemeMode } from '@/contexts/ThemeContext';

type Language = 'pt-BR' | 'en';

type LanguageSwitcherProps = {
    style?: ViewStyle;
};

const LanguageSwitcher = (props: LanguageSwitcherProps) => {
    const { theme } = useThemeMode();

    const [visible, setVisible] = useState(false);

    const handleLanguageChange = (language: Language) => {
        i18n.changeLanguage(language);
        setVisible(false);
    };

    return (
        <>
            <Pressable
                onPress={() => setVisible(true)}
                style={({ pressed }) => [
                    styles.button,
                    {
                        backgroundColor: theme.palette.background.paper,
                    },
                    props.style,
                    pressed && styles.pressed,
                ]}
            >
                <Ionicons
                    name="language"
                    size={22}
                    color={theme.palette.primary.main}
                />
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
                                backgroundColor: theme.palette.background.paper,
                            },
                        ]}
                    >
                        <Pressable
                            style={styles.menuItem}
                            onPress={() => handleLanguageChange('pt-BR')}
                        >
                            <Text
                                style={[
                                    styles.menuText,
                                    {
                                        color: theme.palette.text.primary,
                                    },
                                ]}
                            >
                                Português
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.menuItem}
                            onPress={() => handleLanguageChange('en')}
                        >
                            <Text
                                style={[
                                    styles.menuText,
                                    {
                                        color: theme.palette.text.primary,
                                    },
                                ]}
                            >
                                English
                            </Text>
                        </Pressable>
                    </View>
                </Pressable>
            </Modal>
        </>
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

    overlay: {
        flex: 1,

        alignItems: 'flex-end',
        justifyContent: 'flex-start',

        paddingTop: 70,
        paddingRight: 16,
    },

    menu: {
        minWidth: 160,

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
        paddingHorizontal: 20,
        paddingVertical: 14,
    },

    menuText: {
        fontSize: 16,
    },
});

export default LanguageSwitcher;