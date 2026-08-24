import { useLoading } from '@/contexts/LoadingContext';
import { useNotification } from '@/contexts/NotificationContext';
import { useThemeMode } from '@/contexts/ThemeContext';
import { styles } from '@/styles/styles';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';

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
                            styles.fieldContainer,
                            {
                                borderColor: theme.palette.divider,
                            },
                        ]}
                    >
                        <Text
                            style={[
                                styles.label,
                                {
                                    color: theme.palette.text.secondary,
                                },
                            ]}
                        >
                            {t('description')}
                        </Text>

                        <Text
                            style={[
                                styles.input,
                                styles.descriptionInput,
                                {
                                    color: theme.palette.text.primary,
                                    borderColor:
                                        theme.palette.divider,
                                    backgroundColor:
                                        theme.palette.background
                                            .default,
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