import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import Button from '@/components/Buttons';
import TextInput from '@/components/TextInput';

import { useLoading } from '@/contexts/LoadingContext';
import { useNotification } from '@/contexts/NotificationContext';
import { useThemeMode } from '@/contexts/ThemeContext';

import * as PasswordResetToken from '@/services/passwordresettoken.service';

export default function ForgotPassword() {
    const router = useRouter();

    const { t } = useTranslation();
    const { theme } = useThemeMode();

    const { showLoading, hideLoading } = useLoading();
    const { showNotification } = useNotification();

    const [email, setEmail] = useState('');

    const handleSubmit = async () => {
        showLoading();

        try {
            const success = await PasswordResetToken.getToken(email);

            if (success) {
                showNotification(
                    t('password.revocery.request.success'),
                    'success'
                );

                router.replace('/login');
            } else {
                showNotification(
                    t('password.revocery.request.error'),
                    'error'
                );
            }
        } catch (error) {
            console.error('Error requesting password reset:', error);

            showNotification(
                t('password.revocery.request.error'),
                'error'
            );
        } finally {
            hideLoading();
        }
    };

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
                                color: theme.palette.text.primary,
                            },
                        ]}
                    >
                        {t('password.recovery')}
                    </Text>

                    <TextInput
                        label={t('email')}
                        placeholder={t('email')}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <Button
                        title={t('save')}
                        onPress={handleSubmit}
                    />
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
        justifyContent: 'center',
        padding: 24,
    },

    container: {
        width: '100%',
        padding: 24,
        borderRadius: 16,
        gap: 20,
    },

    title: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 8,
    },
});