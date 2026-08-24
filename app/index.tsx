import { Redirect } from 'expo-router';
import React from 'react';

import { useAuth } from '@/contexts/AuthContext';

export default function Index() {
    const {
        isInitialized,
        isAuthenticated,
    } = useAuth();

    if (!isInitialized) {
        return null;
    }

    return (
        <Redirect
            href={isAuthenticated ? '/groups' : '/login'}
        />
    );
}