import '@/i18n';

import { Stack, useRouter, useSegments } from 'expo-router';
import React, { useEffect } from 'react';

import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { LoadingProvider } from '@/contexts/LoadingContext';
import { NotificationProvider } from '@/contexts/NotificationContext';
import { ThemeContextProvider } from '@/contexts/ThemeContext';

function RouteGuard() {
    const {
        isInitialized,
        isAuthenticated,
    } = useAuth();

    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        if (!isInitialized) {
            return;
        }

        const currentRoute = segments[0];

        const isLogin = currentRoute === 'login';

        const isPublicRoute =
            isLogin ||
            currentRoute === 'forgotpassword' ||
            currentRoute === 'event-invite' ||
            currentRoute === 'group-invite';

        if (!isAuthenticated) {
            if (!isPublicRoute) {
                router.replace('/login');
            }

            return;
        }

        // Usuário autenticado não deve permanecer no login
        if (isLogin) {
            router.replace('/groups');
        }
    }, [
        isInitialized,
        isAuthenticated,
        segments,
    ]);

    if (!isInitialized) {
        return null;
    }

    return (
        <Stack
            screenOptions={{
                headerShown: false,
            }}
        />
    );
}

export default function RootLayout() {
    return (
        <ThemeContextProvider>
            <LoadingProvider>
                <NotificationProvider>
                    <AuthProvider>
                        <RouteGuard />
                    </AuthProvider>
                </NotificationProvider>
            </LoadingProvider>
        </ThemeContextProvider>
    );
}