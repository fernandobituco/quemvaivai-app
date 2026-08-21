import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';

import { useRouter } from 'expo-router';

import { useLoading } from './LoadingContext';

import { ENV } from '@/config/env';
import Api from '@/services/api';
import authService from '@/services/auth.service';
import { attachInterceptors } from '@/services/interceptors';
import * as userService from '@/services/user.service';
import { useTranslation } from 'react-i18next';
import { useNotification } from './NotificationContext';

type User = {
    id: number | string;
    name: string;
    email: string;
};

type AuthState = {
    isInitialized: boolean;
    isAuthenticated: boolean;
    user: User | null;
    error: string | null;
};

type AuthLoadingState = {
    initializing: boolean;
    login: boolean;
    logout: boolean;
    updating: boolean;
    deleting: boolean;
};

type AuthResult = {
    success: boolean;
    error?: string;
    requiresLogin?: boolean;
};

type AuthContextValue = {
    isLoading: boolean;
    isAuthenticated: boolean;
    isInitialized: boolean;
    user: User | null;
    error: string | null;

    loadingStates: AuthLoadingState;

    login: (
        email: string,
        password: string
    ) => Promise<AuthResult>;

    logout: (
        navigateToLogin?: boolean
    ) => Promise<void>;

    refreshUserData: (
        showGlobalLoading?: boolean
    ) => Promise<AuthResult>;

    updateUserProfile: (
        userData: unknown
    ) => Promise<AuthResult>;

    deleteUser: (
        id: number | string
    ) => Promise<AuthResult>;

    clearError: () => void;

    authService: typeof authService;
};

const MOCK_USER = {
    id: 1,
    name: 'Usuário Teste',
    email: 'teste@teste.com',
};

const AuthContext =
    createContext<AuthContextValue | undefined>(
        undefined
    );

export function AuthProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const { showNotification } = useNotification();
    const { t } = useTranslation();

    const {
        showLoading,
        hideLoading,
    } = useLoading();

    useEffect(() => {
        const cleanup = attachInterceptors(
            Api,
            showNotification,
            t
        );

        return cleanup;
    }, [showNotification, t]);

    // ==========================================
    // AUTH STATE
    // ==========================================

    const [authState, setAuthState] =
        useState<AuthState>({
            isInitialized: false,
            isAuthenticated: false,
            user: null,
            error: null,
        });

    // ==========================================
    // AUTH LOADING
    // ==========================================

    const [authLoading, setAuthLoading] =
        useState<AuthLoadingState>({
            initializing: true,
            login: false,
            logout: false,
            updating: false,
            deleting: false,
        });

    const updateAuthLoading = useCallback(
        (
            key: keyof AuthLoadingState,
            value: boolean
        ) => {
            setAuthLoading((previous) => ({
                ...previous,
                [key]: value,
            }));
        },
        []
    );

    // ==========================================
    // INITIALIZE AUTH
    // ==========================================

    useEffect(() => {
        let isMounted = true;

        const initializeAuth = async () => {
            try {
                updateAuthLoading(
                    'initializing',
                    true
                );

                if (ENV.useMockAuth) {
                    console.log(
                        'Mock auth enabled. Simulating user login...'
                    );
                    setAuthState({
                        isInitialized: true,
                        isAuthenticated: true,
                        user: MOCK_USER,
                        error: null,
                    });

                    return;
                }

                // Verifica se existe refresh token
                // e tenta obter um novo Access Token
                const hasValidSession = await authService.initialize();

                if (!isMounted) return;

                if (!hasValidSession) {
                    setAuthState({
                        isInitialized: true,
                        isAuthenticated: false,
                        user: null,
                        error: null,
                    });

                    return;
                }

                // Sessão válida.
                // Agora buscamos os dados do usuário.
                try {
                    const response =
                        await userService.getProfile();

                    if (!isMounted) return;

                    if (
                        response.StatusCode === 200 &&
                        response.Data
                    ) {
                        setAuthState({
                            isInitialized: true,
                            isAuthenticated: true,
                            user: {
                                id: response.Data.Id,
                                name: response.Data.Name,
                                email: response.Data.Email,
                            },
                            error: null,
                        });
                    } else {
                        authService.clearTokens();

                        setAuthState({
                            isInitialized: true,
                            isAuthenticated: false,
                            user: null,
                            error: null,
                        });
                    }
                } catch (error) {
                    if (!isMounted) return;

                    authService.clearTokens();

                    setAuthState({
                        isInitialized: true,
                        isAuthenticated: false,
                        user: null,
                        error: 'Erro ao restaurar sessão',
                    });
                }
            } catch (error) {
                if (!isMounted) return;

                setAuthState({
                    isInitialized: true,
                    isAuthenticated: false,
                    user: null,
                    error: 'Erro na inicialização',
                });
            } finally {
                if (isMounted) {
                    updateAuthLoading(
                        'initializing',
                        false
                    );
                }
            }
        };

        initializeAuth();

        return () => {
            isMounted = false;
        };
    }, [updateAuthLoading]);

    // ==========================================
    // LOGIN
    // ==========================================

    const login = useCallback(async (email: string, password: string) => {
        try {
            updateAuthLoading('login', true);

            const response = await authService.Login(email, password);

            if (response.StatusCode === 200 && response.IsSuccess) {
                authService.setTokens(response.Data);

                const profileResponse = await userService.getProfile();

                if (
                    profileResponse.StatusCode === 200 &&
                    profileResponse.Data
                ) {
                    setAuthState({
                        isInitialized: true,
                        isAuthenticated: true,
                        user: {
                            id: profileResponse.Data.Id,
                            name: profileResponse.Data.Name,
                            email: profileResponse.Data.Email,
                        },
                        error: null,
                    });

                    return { success: true };
                }

                authService.clearTokens();

                const message = 'Erro ao buscar dados do usuário';

                showNotification(message, 'error');

                return {
                    success: false,
                    error: message,
                };
            }

            const message =
                response.Error || 'Credenciais inválidas';

            showNotification(message, 'error');

            return {
                success: false,
                error: message,
            };
        } catch (error: any) {
            const message =
                error?.response?.data?.Error ||
                error?.response?.data?.error ||
                'Login falhou';

            showNotification(message, 'error');

            return {
                success: false,
                error: message,
            };
        } finally {
            updateAuthLoading('login', false);
        }
    }, [updateAuthLoading, showNotification]);

    // ==========================================
    // LOGOUT
    // ==========================================

    const logout = useCallback(
        async (
            navigateToLogin = true
        ) => {
            try {
                updateAuthLoading(
                    'logout',
                    true
                );

                await authService.logout();

                setAuthState({
                    isInitialized: true,
                    isAuthenticated: false,
                    user: null,
                    error: null,
                });

                if (navigateToLogin) {
                    router.replace('/login');
                }
            } finally {
                updateAuthLoading(
                    'logout',
                    false
                );
            }
        },
        [router, updateAuthLoading]
    );

    // ==========================================
    // REFRESH USER DATA
    // ==========================================

    const refreshUserData = useCallback(
        async (
            showGlobalLoading = false
        ): Promise<AuthResult> => {
            try {
                if (showGlobalLoading) {
                    showLoading();
                }

                // Verifica se o Access Token está
                // próximo de expirar
                if (
                    authService.isTokenExpiringSoon()
                ) {
                    const refreshSuccess =
                        await authService.refreshTokenSilently();

                    if (!refreshSuccess) {
                        await logout(false);

                        return {
                            success: false,
                            error: 'Sessão expirada',
                            requiresLogin: true,
                        };
                    }
                }

                const response =
                    await userService.getProfile();

                if (
                    response.StatusCode === 200 &&
                    response.Data
                ) {
                    setAuthState((previous) => ({
                        ...previous,

                        user: {
                            id: response.Data.Id,
                            name: response.Data.Name,
                            email: response.Data.Email,
                        },

                        error: null,
                    }));

                    return {
                        success: true,
                    };
                }

                return {
                    success: false,
                    error:
                        'Erro ao buscar dados do usuário',
                };
            } catch (error) {
                console.error(
                    'Erro ao atualizar dados do usuário:',
                    error
                );

                return {
                    success: false,
                    error:
                        'Erro ao atualizar dados',
                };
            } finally {
                if (showGlobalLoading) {
                    hideLoading();
                }
            }
        },
        [
            showLoading,
            hideLoading,
            logout,
        ]
    );

    // ==========================================
    // UPDATE PROFILE
    // ==========================================

    const updateUserProfile =
        useCallback(
            async (
                userData: unknown
            ): Promise<AuthResult> => {
                try {
                    updateAuthLoading(
                        'updating',
                        true
                    );

                    const response =
                        await userService.updateUser(
                            userData
                        );

                    if (
                        response.StatusCode === 200
                    ) {
                        if (response.Data) {
                            setAuthState((previous) => ({
                                ...previous,

                                user: {
                                    id: response.Data.Id,
                                    name: response.Data.Name,
                                    email: response.Data.Email,
                                },
                            }));

                            return {
                                success: true,
                            };
                        }

                        return await refreshUserData(
                            false
                        );
                    }

                    return {
                        success: false,
                        error:
                            'Erro ao atualizar perfil',
                    };
                } catch (error: any) {
                    const message =
                        error?.response?.data?.Error ||
                        'Erro ao atualizar perfil';

                    return {
                        success: false,
                        error: message,
                    };
                } finally {
                    updateAuthLoading(
                        'updating',
                        false
                    );
                }
            },
            [
                refreshUserData,
                updateAuthLoading,
            ]
        );

    // ==========================================
    // DELETE USER
    // ==========================================

    const deleteUser = useCallback(
        async (
            id: number | string
        ): Promise<AuthResult> => {
            try {
                updateAuthLoading(
                    'deleting',
                    true
                );

                const response =
                    await userService.deleteUser(
                        id
                    );

                if (
                    response.StatusCode === 200
                ) {
                    await authService.logout();

                    setAuthState({
                        isInitialized: true,
                        isAuthenticated: false,
                        user: null,
                        error: null,
                    });

                    router.replace('/login');

                    return {
                        success: true,
                    };
                }

                return {
                    success: false,
                    error:
                        'Erro ao excluir usuário',
                };
            } catch (error: any) {
                const message =
                    error?.response?.data?.Error ||
                    'Erro ao excluir usuário';

                return {
                    success: false,
                    error: message,
                };
            } finally {
                updateAuthLoading(
                    'deleting',
                    false
                );
            }
        },
        [router, updateAuthLoading]
    );

    // ==========================================
    // CONTEXT VALUE
    // ==========================================

    const contextValue =
        useMemo<AuthContextValue>(
            () => ({
                isLoading:
                    authLoading.initializing,

                isAuthenticated:
                    authState.isAuthenticated,

                isInitialized:
                    authState.isInitialized,

                user: authState.user,

                error: authState.error,

                loadingStates:
                    authLoading,

                login,
                logout,
                refreshUserData,
                updateUserProfile,
                deleteUser,

                clearError: () =>
                    setAuthState((previous) => ({
                        ...previous,
                        error: null,
                    })),

                authService,
            }),
            [
                authState,
                authLoading,
                login,
                logout,
                refreshUserData,
                updateUserProfile,
                deleteUser,
            ]
        );

    return (
        <AuthContext.Provider
            value={contextValue}
        >
            {children}
        </AuthContext.Provider>
    );
}

// ==========================================
// HOOK
// ==========================================

export const useAuth = () => {
    const context =
        useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth must be used within AuthProvider'
        );
    }

    return context;
};