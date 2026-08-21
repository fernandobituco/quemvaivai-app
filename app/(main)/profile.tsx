import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import Button from '@/components/Buttons';
import TextInput from '@/components/TextInput';
import { useAuth } from '@/contexts/AuthContext';
import { useLoading } from '@/contexts/LoadingContext';
import { useThemeMode } from '@/contexts/ThemeContext';

export default function Profile() {
    const { t } = useTranslation();
    const { theme } = useThemeMode();
    const {
        user,
        updateUserProfile,
        deleteUser,
    } = useAuth();

    const { showLoading, hideLoading } = useLoading();

    const [userValues, setUserValues] = useState({
        id: user?.id ?? '',
        name: user?.name ?? '',
        email: user?.email ?? '',
    });

    /*
     * Mantém o formulário sincronizado caso os dados
     * do usuário sejam atualizados no AuthContext.
     */
    useEffect(() => {
        if (!user) return;

        setUserValues({
            id: user.id,
            name: user.name,
            email: user.email,
        });
    }, [user]);

    const handleChange = (
        field: 'name' | 'email',
        value: string
    ) => {
        setUserValues((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSubmit = async () => {
        showLoading();

        try {
            await updateUserProfile(userValues);
        } finally {
            hideLoading();
        }
    };

    const handleDelete = () => {
        if (!user?.id) return;

        Alert.alert(
            t('delete'),
            t('delete.confirm') || 'Tem certeza que deseja excluir sua conta?',
            [
                {
                    text: t('cancel') || 'Cancelar',
                    style: 'cancel',
                },
                {
                    text: t('delete'),
                    style: 'destructive',
                    onPress: async () => {
                        showLoading();

                        try {
                            await deleteUser(user.id);
                        } finally {
                            hideLoading();
                        }
                    },
                },
            ]
        );
    };

    if (!user) {
        return null;
    }

    return (
        <KeyboardAvoidingView
            style={[
                styles.screen,
                {
                    backgroundColor:
                        theme.palette.background.default,
                },
            ]}
            behavior={
                Platform.OS === 'ios'
                    ? 'padding'
                    : undefined
            }
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View
                    style={[
                        styles.container,
                        {
                            backgroundColor:
                                theme.palette.background.paper,
                        },
                    ]}
                >
                    <Text
                        style={[
                            styles.title,
                            {
                                color: theme.palette.primary.main,
                            },
                        ]}
                    >
                        {t('profile')}
                    </Text>

                    <View style={styles.form}>
                        <TextInput
                            label={t('name')}
                            placeholder={t('name')}
                            value={userValues.name}
                            onChangeText={(value) =>
                                handleChange('name', value)
                            }
                        />

                        <TextInput
                            label={t('email')}
                            placeholder={t('email')}
                            value={userValues.email}
                            onChangeText={(value) =>
                                handleChange('email', value)
                            }
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />

                        <View style={styles.actions}>
                            <Button
                                title={t('delete')}
                                variant="outlined"
                                onPress={handleDelete}
                            />

                            <Button
                                title={t('save.edit')}
                                onPress={handleSubmit}
                            />
                        </View>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },

    scrollContent: {
        flexGrow: 1,
    },

    container: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 32,
        paddingBottom: 32,
    },

    title: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 32,
    },

    form: {
        flex: 1,
        gap: 20,
    },

    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 16,
        marginTop: 16,
    },
});