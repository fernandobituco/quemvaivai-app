import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

import { useThemeMode } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';

export default function TabsLayout() {
    const { theme } = useThemeMode();
    const { t } = useTranslation();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,

                tabBarActiveTintColor:
                    theme.palette.primary.main,

                tabBarInactiveTintColor:
                    theme.palette.text.secondary,

                tabBarStyle: {
                    backgroundColor:
                        theme.palette.background.paper,

                    borderTopColor:
                        theme.palette.divider,

                    height: 96,

                    paddingBottom: 8,
                    paddingTop: 6,
                },

                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                },
            }}
        >
            <Tabs.Screen
                name="groups"
                options={{
                    title: t('groups'),
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="people-outline"
                            size={size}
                            color={color}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="events"
                options={{
                    title: t('events'),
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="calendar-outline"
                            size={size}
                            color={color}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="tasks"
                options={{
                    title: t('tasks'),
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="checkmark-circle-outline"
                            size={size}
                            color={color}
                        />
                    ),
                    href: null,
                }}
            />
        </Tabs>
    );
}