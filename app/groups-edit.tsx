import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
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

export default function GroupEdit() {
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

    const handleChange = (
        field: 'Name' | 'Description',
        value: string
    ) => {
        setGroup((current) => {
            if (!current) {
                return current;
            }

            return {
                ...current,
                [field]: value,
            };
        });
    };

    const handleSubmit = async () => {
        if (!group) {
            return;
        }

        try {
            showLoading();

            const response = await GroupService.updateGroup(group);

            if (response?.StatusCode === 200) {
                showNotification(
                    t('group.altered.success'),
                    'success'
                );
            } else {
                showNotification(
                    response?.Error || t('server.comunication.error'),
                    'error'
                );
            }
        } catch (error) {
            console.error('Error updating group:', error);

            showNotification(
                t('server.comunication.error'),
                'error'
            );
        } finally {
            hideLoading();
        }
    };

    const handleDelete = () => {
        if (!group) {
            return;
        }

        Alert.alert(
            t('delete'),
            `${t('delete')} ${group.Name}?`,
            [
                {
                    text: t('cancel'),
                    style: 'cancel',
                },
                {
                    text: t('delete'),
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            showLoading();

                            const response =
                                await GroupService.deleteGroup(group.Id);

                            if (response?.StatusCode === 200) {
                                showNotification(
                                    t('delete.success'),
                                    'success'
                                );

                                router.replace('/groups');
                            } else {
                                showNotification(
                                    response?.Error ||
                                        t('server.comunication.error'),
                                    'error'
                                );
                            }
                        } catch (error) {
                            console.error(
                                'Error deleting group:',
                                error
                            );

                            showNotification(
                                t('server.comunication.error'),
                                'error'
                            );
                        } finally {
                            hideLoading();
                        }
                    },
                },
            ]
        );
    };

    if (loadingGroup || !group) {
        return (
            <View
                style={[
                    styles.center,
                    {
                        backgroundColor:
                            theme.palette.background.default,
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
                    backgroundColor:
                        theme.palette.background.default,
                },
            ]}
        >
            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.contentInner}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Pressable
                            onPress={() => router.back()}
                            style={styles.backButton}
                        >
                            <Ionicons
                                name="arrow-back"
                                size={24}
                                color={theme.palette.primary.main}
                            />
                        </Pressable>

                        <Text
                            style={[
                                styles.title,
                                {
                                    color:
                                        theme.palette.primary.main,
                                },
                            ]}
                        >
                            {t('group.edit')}
                        </Text>

                        <View style={styles.headerSpacer} />
                    </View>

                    {/* Card */}
                    <View
                        style={[
                            styles.card,
                            {
                                backgroundColor:
                                    theme.palette.background.paper,
                                borderColor:
                                    theme.palette.divider,
                            },
                        ]}
                    >
                        {/* Members */}
                        <Pressable
                            onPress={() =>
                                setMembersDialogOpen(true)
                            }
                            style={[
                                styles.membersButton,
                                {
                                    borderColor:
                                        theme.palette.divider,
                                },
                            ]}
                        >
                            <Ionicons
                                name="people-outline"
                                size={22}
                                color={
                                    theme.palette.primary.main
                                }
                            />

                            <Text
                                style={[
                                    styles.membersText,
                                    {
                                        color:
                                            theme.palette.text
                                                .primary,
                                    },
                                ]}
                            >
                                {group.MemberCount}{' '}
                                {t('members')}
                            </Text>
                        </Pressable>

                        {/* Name */}
                        <View style={styles.fieldContainer}>
                            <Text
                                style={[
                                    styles.label,
                                    {
                                        color:
                                            theme.palette.text
                                                .primary,
                                    },
                                ]}
                            >
                                {t('name')}
                            </Text>

                            <TextInput
                                value={group.Name}
                                onChangeText={(value) =>
                                    handleChange('Name', value)
                                }
                                placeholder={t('name')}
                                placeholderTextColor={
                                    theme.palette.text.secondary
                                }
                                style={[
                                    styles.input,
                                    {
                                        color:
                                            theme.palette.text
                                                .primary,
                                        borderColor:
                                            theme.palette.divider,
                                        backgroundColor:
                                            theme.palette.background
                                                .default,
                                    },
                                ]}
                            />
                        </View>

                        {/* Description */}
                        <View style={styles.fieldContainer}>
                            <Text
                                style={[
                                    styles.label,
                                    {
                                        color:
                                            theme.palette.text
                                                .primary,
                                    },
                                ]}
                            >
                                {t('description')}
                            </Text>

                            <TextInput
                                value={group.Description ?? ''}
                                onChangeText={(value) =>
                                    handleChange(
                                        'Description',
                                        value
                                    )
                                }
                                placeholder={t('description')}
                                placeholderTextColor={
                                    theme.palette.text.secondary
                                }
                                multiline
                                numberOfLines={5}
                                textAlignVertical="top"
                                style={[
                                    styles.input,
                                    styles.descriptionInput,
                                    {
                                        color:
                                            theme.palette.text
                                                .primary,
                                        borderColor:
                                            theme.palette.divider,
                                        backgroundColor:
                                            theme.palette.background
                                                .default,
                                    },
                                ]}
                            />
                        </View>

                        {/* Actions */}
                        <View style={styles.actions}>
                            <Pressable
                                onPress={handleDelete}
                                style={[
                                    styles.actionButton,
                                    styles.deleteButton,
                                    {
                                        borderColor:
                                            theme.palette.error.main,
                                    },
                                ]}
                            >
                                <Ionicons
                                    name="trash-outline"
                                    size={20}
                                    color={
                                        theme.palette.error.main
                                    }
                                />

                                <Text
                                    style={[
                                        styles.deleteButtonText,
                                        {
                                            color:
                                                theme.palette.error.main,
                                        },
                                    ]}
                                >
                                    {t('delete')}
                                </Text>
                            </Pressable>

                            <Pressable
                                onPress={handleSubmit}
                                style={[
                                    styles.actionButton,
                                    {
                                        backgroundColor:
                                            theme.palette.primary.main,
                                    },
                                ]}
                            >
                                <Ionicons
                                    name="save-outline"
                                    size={20}
                                    color="#fff"
                                />

                                <Text style={styles.saveButtonText}>
                                    {t('save.edit')}
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </ScrollView>

            <GroupMembersDialog
                group={group}
                open={membersDialogOpen}
                onClose={() =>
                    setMembersDialogOpen(false)
                }
                canEdit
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
        flexGrow: 1,
        width: '100%',
        padding: 16,
        paddingBottom: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },

    contentInner: {
        width: '100%',
        maxWidth: 700,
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
        width: '100%',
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

    fieldContainer: {
        marginBottom: 20,
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },

    input: {
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
    },

    descriptionInput: {
        minHeight: 120,
    },

    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
        marginTop: 8,
    },

    actionButton: {
        flex: 1,
        minHeight: 48,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
    },

    deleteButton: {
        borderWidth: 1,
    },

    deleteButtonText: {
        fontSize: 15,
        fontWeight: '700',
    },

    saveButtonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
    },
});