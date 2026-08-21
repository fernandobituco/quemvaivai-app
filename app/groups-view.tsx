import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useLoading } from '@/contexts/LoadingContext';
import { useNotification } from '@/contexts/NotificationContext';
import { useThemeMode } from '@/contexts/ThemeContext';

import GroupMembersDialog from '@/components/Dialogs/GroupMembersDialog';
import * as GroupService from '@/services/groups.service';

type Group = {
    Id: number;
    Name: string;
    Description?: string | null;
    MemberCount: number;
    EventCount?: number;
    CanEdit?: boolean;
    InviteCode?: string;
};

export default function GroupView() {
    const { t } = useTranslation();
    const { theme } = useThemeMode();
    const { showLoading, hideLoading } = useLoading();
    const { showNotification } = useNotification();

    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();

    const [group, setGroup] = useState<Group | null>(null);
    const [membersDialogOpen, setMembersDialogOpen] = useState(false);
    const [loadingGroup, setLoadingGroup] = useState(true);

    useEffect(() => {
        const loadGroup = async () => {
            if (!id) {
                return;
            }

            try {
                setLoadingGroup(true);
                showLoading();

                const response = await GroupService.getGroupById(id);

                if (response?.StatusCode === 200) {
                    setGroup(response.Data);
                } else {
                    showNotification(
                        response?.Error || t('server.comunication.error'),
                        'error'
                    );
                    router.back();
                }
            } catch (error) {
                console.error('Error loading group:', error);

                showNotification(
                    t('server.comunication.error'),
                    'error'
                );

                router.back();
            } finally {
                setLoadingGroup(false);
                hideLoading();
            }
        };

        loadGroup();
    }, [id]);

    if (loadingGroup || !group) {
        return (
            <View
                style={[
                    styles.center,
                    {
                        backgroundColor: theme.palette.background.default,
                    },
                ]}
            >
                <ActivityIndicator
                    size="large"
                    color={theme.palette.primary.main}
                />
            </View>
        );
    }

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: theme.palette.background.default,
                },
            ]}
        >
            <ScrollView
                contentContainerStyle={styles.content}
            >
                <View style={styles.header}>
                    <Pressable
                        onPress={() => router.back()}
                        style={styles.backButton}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={24}
                            color={theme.palette.text.primary}
                        />
                    </Pressable>

                    <Text
                        style={[
                            styles.title,
                            {
                                color: theme.palette.primary.main,
                            },
                        ]}
                    >
                        {group.Name}
                    </Text>

                    <View style={styles.headerSpacer} />
                </View>

                <View
                    style={[
                        styles.card,
                        {
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider,
                        },
                    ]}
                >
                    <Pressable
                        onPress={() => setMembersDialogOpen(true)}
                        style={[
                            styles.membersButton,
                            {
                                borderColor: theme.palette.divider,
                            },
                        ]}
                    >
                        <Ionicons
                            name="people-outline"
                            size={22}
                            color={theme.palette.primary.main}
                        />

                        <Text
                            style={[
                                styles.membersText,
                                {
                                    color: theme.palette.text.primary,
                                },
                            ]}
                        >
                            {group.MemberCount} {t('members')}
                        </Text>
                    </Pressable>

                    <View
                        style={[
                            styles.descriptionContainer,
                            {
                                borderColor: theme.palette.divider,
                            },
                        ]}
                    >
                        <Text
                            style={[
                                styles.descriptionLabel,
                                {
                                    color: theme.palette.text.secondary,
                                },
                            ]}
                        >
                            {t('description')}
                        </Text>

                        <Text
                            style={[
                                styles.description,
                                {
                                    color: theme.palette.text.primary,
                                },
                            ]}
                        >
                            {group.Description || '-'}
                        </Text>
                    </View>
                </View>
            </ScrollView>

            <GroupMembersDialog
                group={group}
                open={membersDialogOpen}
                onClose={() => setMembersDialogOpen(false)}
                canEdit={false}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },

    content: {
        padding: 16,
        paddingBottom: 32,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },

    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },

    headerSpacer: {
        width: 40,
    },

    title: {
        flex: 1,
        textAlign: 'center',
        fontSize: 22,
        fontWeight: '700',
    },

    card: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 20,
    },

    membersButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        borderWidth: 1,
        borderRadius: 10,
        padding: 14,
        marginBottom: 24,
    },

    membersText: {
        fontSize: 16,
        fontWeight: '600',
    },

    descriptionContainer: {
        borderWidth: 1,
        borderRadius: 10,
        padding: 16,
    },

    descriptionLabel: {
        fontSize: 13,
        marginBottom: 8,
    },

    description: {
        fontSize: 16,
        lineHeight: 24,
    },
});