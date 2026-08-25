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
            currentRoute === 'events-invite' ||
            currentRoute === 'groups-invite';

        if (!isAuthenticated) {
            if (!isPublicRoute) {
                router.replace('/login');
            }

            return;
        }

        // Usuário autenticado não deve permanecer no login
        if (isLogin) {
            router.replace('/groups-invite/9669edf5-29b3-4460-8822-cd896fe0efb4');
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