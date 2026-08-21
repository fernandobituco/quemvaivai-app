import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useLoading } from '@/contexts/LoadingContext';
import { useNotification } from '@/contexts/NotificationContext';
import { useThemeMode } from '@/contexts/ThemeContext';

import GroupsCard from '@/components/Cards/GroupsCard';
import AddDialog from '@/components/Dialogs/AddDialog';
import * as GroupService from '@/services/groups.service';

type Group = {
    Id: number;
    Name: string;
    Description?: string;
    NextEventDate?: string;
    MemberCount: number;
    EventCount: number;
    CanEdit: boolean;
};

export default function Groups() {
    const { t } = useTranslation();
    const { theme } = useThemeMode();
    const { showNotification } = useNotification();
    const { showLoading, hideLoading } = useLoading();

    const router = useRouter();

    const [groups, setGroups] = useState<Group[]>([]);
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = async () => {
        try {
            setRefreshing(true);

            await getGroups();
        } finally {
            setRefreshing(false);
        }
    };

    useEffect(() => {
        getGroups();
    }, []);

    const getGroups = async () => {
        try {
            showLoading();

            const response = await GroupService.getGroupsByUser();

            if (response.StatusCode === 200) {
                setGroups(response.Data ?? []);
            } else {
                showNotification(
                    response.Error || t('server.comunication.error'),
                    'error',
                );
            }
        } catch (error) {
            console.error('Erro ao buscar grupos:', error);

            showNotification(
                t('server.comunication.error'),
                'error',
            );
        } finally {
            hideLoading();
        }
    };

    const handleSubmit = async (values: Record<string, any>) => {
        const group = {
            name: values.name,
            description: values.description || '',
        };

        try {
            showLoading();

            const response = await GroupService.createGroup(group);

            if (response.StatusCode === 200) {
                setAddDialogOpen(false);

                setGroups((currentGroups) => [
                    ...currentGroups,
                    {
                        ...response.Data,
                        CanEdit: true,
                        MemberCount: 1,
                    },
                ]);
            } else {
                showNotification(
                    response.Error || t('server.comunication.error'),
                    'error'
                );
            }
        } finally {
            hideLoading();
        }
    };

    const handleGroupPress = (group: Group) => {
        if (group.CanEdit) {
            router.push({
                pathname: '/groups-edit',
                params: { id: String(group.Id) },
            });
        } else {
            router.push({
                pathname: '/groups-view',
                params: { id: String(group.Id) },
            });
        }
    };

    const handleEventsPress = (group: Group) => {
        router.push({
            pathname: '/events',
            params: {
                groupId: String(group.Id),
            },
        });
    };

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: theme.palette.background.default,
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
                {t('groups')}
            </Text>

            <FlatList
                data={groups}
                keyExtractor={(item) => String(item.Id)}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                renderItem={({ item }) => (
                    <GroupsCard
                        group={item}
                        onPress={() => handleGroupPress(item)}
                        onEventsPress={() => handleEventsPress(item)}
                    />
                )}
                contentContainerStyle={[
                    styles.listContent,
                    groups.length === 0 && styles.emptyList,
                ]}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <Text
                        style={[
                            styles.emptyText,
                            {
                                color: theme.palette.text.secondary,
                            },
                        ]}
                    >
                        {t('no.groups') || 'Nenhum grupo encontrado'}
                    </Text>
                }
            />

            <Pressable
                onPress={() => setAddDialogOpen(true)}
                style={({ pressed }) => [
                    styles.addButton,
                    {
                        backgroundColor: theme.palette.primary.main,
                    },
                    pressed && styles.pressed,
                ]}
            >
                <Ionicons name="add" size={28} color="#fff" />
            </Pressable>

            <AddDialog
                fields={[
                    {
                        name: 'name',
                        label: t('name'),
                        type: 'text',
                        required: true,
                    },
                    {
                        name: 'description',
                        label: t('description'),
                        type: 'text',
                        required: false,
                    },
                ]}
                onSubmit={handleSubmit}
                open={addDialogOpen}
                onClose={() => setAddDialogOpen(false)}
                entity={t('group')}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    title: {
        fontSize: 28,
        fontWeight: '700',
        textAlign: 'center',
        marginTop: 20,
        marginBottom: 12,
    },

    listContent: {
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 100,
        gap: 12,
    },

    emptyList: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    emptyText: {
        fontSize: 16,
        textAlign: 'center',
    },

    addButton: {
        position: 'absolute',
        right: 20,
        bottom: 20,

        width: 56,
        height: 56,

        borderRadius: 28,

        alignItems: 'center',
        justifyContent: 'center',

        elevation: 6,

        shadowOffset: {
            width: 0,
            height: 3,
        },

        shadowOpacity: 0.25,
        shadowRadius: 5,
    },

    pressed: {
        opacity: 0.75,
    },
});