import Button from '@/components/Buttons';
import PasswordInput from '@/components/PasswordInput';
import SlidingPanel from '@/components/SlidingPanel';
import TextInput from '@/components/TextInput';
import { styles } from '@/styles/styles';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    View
} from 'react-native';

import GlobalSwitches from '@/components/Switches/GlobalSwitches';
import { useAuth } from "@/contexts/AuthContext";
import { useLoading } from '@/contexts/LoadingContext';
import { useNotification } from '@/contexts/NotificationContext';
import { useThemeMode } from '@/contexts/ThemeContext';

import * as UserService from "@/services/user.service";

export default function LoginScreen() {
    const router = useRouter();
    const { theme } = useThemeMode();
    const { t } = useTranslation();
    const { showNotification } = useNotification();
    const { showLoading, hideLoading } = useLoading();
    const { login } = useAuth();

    // Define qual formulário está sendo exibido
    const [isLogin, setIsLogin] = useState(true);

    // Usado apenas para disparar a animação do SlidingPanel
    const [animationTrigger, setAnimationTrigger] = useState(0);

    const [loginForm, setLoginForm] = useState({
        email: '',
        password: '',
    });

    const [createUserForm, setCreateUserForm] = useState({
        name: '',
        email: '',
        password: '',
        passwordconfirmation: '',
    });

    /*
     * Inicia a transição entre Login e Cadastro.
     *
     * IMPORTANTE:
     * Não alteramos isLogin aqui.
     *
     * O SlidingPanel primeiro cobre a tela inteira.
     * Somente quando chegar aos 100% ele chama onCoverComplete,
     * que então altera isLogin.
     */
    const handleToggleForm = () => {
        setAnimationTrigger((previous) => previous + 1);
    };

    /*
     * Executado pelo SlidingPanel quando ele termina
     * de cobrir completamente a tela.
     */
    const handlePanelCoverComplete = () => {
        setIsLogin((previous) => !previous);
    };

    const handleLogin = async () => {
        showLoading();

        try {
            const loginResponse = await login(loginForm.email, loginForm.password);

            if (loginResponse.success) {
                router.replace('/groups-invite/9669edf5-29b3-4460-8822-cd896fe0efb4');
            } else {
                showNotification(loginResponse.error ?? t('login.error'), 'error');
            }
        } catch (e) {
            console.log('Login error:', e);
        } finally {
            hideLoading();
        }
    };

    const handleRegister = async () => {
        showLoading();

        try {
            const registerResponse = await UserService.createUser({
                name: createUserForm.name,
                email: createUserForm.email,
                password: createUserForm.password,
                passwordConfirmation: createUserForm.passwordconfirmation
            });

            if (registerResponse.StatusCode == 200) {
                showNotification(t('will.receive.confimation.email'), 'success');
                setCreateUserForm({
                    name: '',
                    email: '',
                    password: '',
                    passwordconfirmation: '',
                });
                handleToggleForm();
            }
        } catch (err: any) {
            showNotification(err?.response?.data?.Error || t('error.occurred'), "error");
        } finally {
            hideLoading();
        }
    };

    const passwordMatch =
        createUserForm.passwordconfirmation.length === 0 ||
        createUserForm.password ===
        createUserForm.passwordconfirmation;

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
            <View style={styles.container}>
                <GlobalSwitches />

                {/* 
                    Painel que cobre a tela durante a troca
                    entre Login e Cadastro.
                */}
                <SlidingPanel
                    isLogin={isLogin}
                    animationTrigger={animationTrigger}
                    onCoverComplete={handlePanelCoverComplete}
                />

                {/* Área dos formulários */}
                <View
                    style={[
                        styles.formContainer,
                        {
                            backgroundColor:
                                theme.palette.background.paper,
                        },
                    ]}
                >
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        keyboardShouldPersistTaps="handled"
                    >
                        {isLogin ? (
                            <>
                                {/* ================= LOGIN ================= */}

                                <Text
                                    style={[
                                        styles.title,
                                        {
                                            color:
                                                theme.palette.text.primary,
                                        },
                                    ]}
                                >
                                    {t('login')}
                                </Text>

                                <TextInput
                                    label={t('email')}
                                    placeholder={t('email')}
                                    value={loginForm.email}
                                    onChangeText={(value) =>
                                        setLoginForm((previous) => ({
                                            ...previous,
                                            email: value,
                                        }))
                                    }
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />

                                <PasswordInput
                                    label={t('password')}
                                    placeholder={t('password')}
                                    value={loginForm.password}
                                    onChangeText={(value) =>
                                        setLoginForm((previous) => ({
                                            ...previous,
                                            password: value,
                                        }))
                                    }
                                />

                                <Pressable
                                    onPress={() => {
                                        router.push('/forgotpassword');
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.forgotPassword,
                                            {
                                                color:
                                                    theme.palette.primary.main,
                                            },
                                        ]}
                                    >
                                        {t('forgot.password')}
                                    </Text>
                                </Pressable>

                                <Button
                                    title={t('login')}
                                    onPress={handleLogin}
                                />

                                <View style={styles.registerRow}>
                                    <Text
                                        style={[
                                            styles.registerText,
                                            {
                                                color:
                                                    theme.palette.text.primary,
                                            },
                                        ]}
                                    >
                                        {t('not.registered')}
                                    </Text>

                                    <Button
                                        title={t('register')}
                                        variant="outlined"
                                        onPress={handleToggleForm}
                                    />
                                </View>
                            </>
                        ) : (
                            <>
                                {/* ================= CADASTRO ================= */}

                                <Text
                                    style={[
                                        styles.title,
                                        {
                                            color:
                                                theme.palette.text.primary,
                                        },
                                    ]}
                                >
                                    {t('register')}
                                </Text>

                                <TextInput
                                    label={t('name')}
                                    placeholder={t('name')}
                                    value={createUserForm.name}
                                    onChangeText={(value) =>
                                        setCreateUserForm((previous) => ({
                                            ...previous,
                                            name: value,
                                        }))
                                    }
                                />

                                <TextInput
                                    label={t('email')}
                                    placeholder={t('email')}
                                    value={createUserForm.email}
                                    onChangeText={(value) =>
                                        setCreateUserForm((previous) => ({
                                            ...previous,
                                            email: value,
                                        }))
                                    }
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />

                                <PasswordInput
                                    label={t('password')}
                                    placeholder={t('password')}
                                    value={createUserForm.password}
                                    onChangeText={(value) =>
                                        setCreateUserForm((previous) => ({
                                            ...previous,
                                            password: value,
                                        }))
                                    }
                                />

                                <PasswordInput
                                    label={t('password.confirm')}
                                    placeholder={t('password.confirm')}
                                    value={
                                        createUserForm.passwordconfirmation
                                    }
                                    onChangeText={(value) =>
                                        setCreateUserForm((previous) => ({
                                            ...previous,
                                            passwordconfirmation: value,
                                        }))
                                    }
                                    error={
                                        !passwordMatch
                                            ? t('password.confirm.error')
                                            : undefined
                                    }
                                />

                                <Button
                                    title={t('to.register')}
                                    onPress={() => {
                                        // Futuramente:
                                        // criar usuário
                                        handleRegister();
                                    }}
                                />

                                <View style={styles.registerRow}>
                                    <Text
                                        style={[
                                            styles.registerText,
                                            {
                                                color:
                                                    theme.palette.text.primary,
                                            },
                                        ]}
                                    >
                                        {t('already.registered')}
                                    </Text>

                                    <Button
                                        title={t('login')}
                                        variant="outlined"
                                        onPress={handleToggleForm}
                                    />
                                </View>
                            </>
                        )}
                    </ScrollView>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}