import EventMembersButton from '@/components/Buttons/EventMembersButton';
import ConfirmDeleteDialog from '@/components/Dialogs/ConfirmDeleteDialog';
import EventMembersDialog from '@/components/Dialogs/EventMemberDialog';
import RenderField from '@/components/RenderField';

import { useLoading } from '@/contexts/LoadingContext';
import { useNotification } from '@/contexts/NotificationContext';
import { useThemeMode } from '@/contexts/ThemeContext';

import * as EventService from '@/services/events.service';
import * as GroupService from '@/services/groups.service';

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

const EventEdit = () => {
    const { t } = useTranslation();
    const { theme } = useThemeMode();

    const { showLoading, hideLoading } = useLoading();
    const { showNotification } = useNotification();

    const { id } = useLocalSearchParams<{
        id: string;
    }>();

    const [event, setEvent] = useState<any>(null);
    const [groupOptions, setGroupOptions] = useState<any[]>([]);
    const [membersDialog, setMembersDialog] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] =
        useState(false);

    const getEvent = async () => {
        if (!id) return;

        try {
            showLoading();

            const response =
                await EventService.getEventById(id);

            if (response?.StatusCode === 200) {
                setEvent(response.Data);
            }
        } catch (error) {
            console.error(
                'Error loading event:',
                error
            );
        } finally {
            hideLoading();
        }
    };

    const getGroups = async () => {
        try {
            const response =
                await GroupService.getGroupsByUser();

            if (response?.StatusCode === 200) {
                setGroupOptions(
                    response.Data || []
                );
            }
        } catch (error) {
            console.error(
                'Error loading groups:',
                error
            );
        }
    };

    useEffect(() => {
        getEvent();
        getGroups();
    }, [id]);

    const handleChange = (
        name: string,
        value: any
    ) => {
        setEvent((current: any) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleSubmit = async () => {
        if (!event?.Title?.trim()) {
            showNotification(
                `${t('title')} ${t('required')}`,
                'error'
            );

            return;
        }

        try {
            showLoading();

            const response =
                await EventService.updateEvent(event);

            if (response?.StatusCode === 200) {
                showNotification(
                    t('event.altered.success'),
                    'success'
                );
            } else {
                showNotification(
                    response?.Error ||
                        t('server.comunication.error'),
                    'error'
                );
            }
        } catch (error) {
            console.error(
                'Error updating event:',
                error
            );

            showNotification(
                t('server.comunication.error'),
                'error'
            );
        } finally {
            hideLoading();
        }
    };

    const handleDelete = async () => {
        if (!event?.Id) return;

        try {
            setDeleteDialogOpen(false);
            showLoading();

            const response =
                await EventService.deleteEvent(
                    event.Id
                );

            if (response?.StatusCode === 200) {
                router.replace('/events');
            } else {
                showNotification(
                    response?.Error ||
                        t('server.comunication.error'),
                    'error'
                );
            }
        } catch (error) {
            console.error(
                'Error deleting event:',
                error
            );

            showNotification(
                t('server.comunication.error'),
                'error'
            );
        } finally {
            hideLoading();
        }
    };

    if (!event) {
        return (
            <View
                style={[
                    styles.loading,
                    {
                        backgroundColor:
                            theme.palette.background
                                .default,
                    },
                ]}
            >
                <ActivityIndicator
                    size="large"
                    color={
                        theme.palette.primary.main
                    }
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
                        theme.palette.background
                            .default,
                },
            ]}
        >
            <ScrollView
                contentContainerStyle={
                    styles.content
                }
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.contentInner}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Pressable
                            onPress={() =>
                                router.back()
                            }
                            style={
                                styles.backButton
                            }
                        >
                            <Text
                                style={[
                                    styles.backText,
                                    {
                                        color:
                                            theme
                                                .palette
                                                .primary
                                                .main,
                                    },
                                ]}
                            >
                                ‹
                            </Text>
                        </Pressable>

                        <Text
                            style={[
                                styles.title,
                                {
                                    color:
                                        theme
                                            .palette
                                            .primary
                                            .main,
                                },
                            ]}
                        >
                            {t('event.edit')}
                        </Text>

                        <View
                            style={
                                styles.headerSpacer
                            }
                        />
                    </View>

                    {/* Card */}
                    <View
                        style={[
                            styles.card,
                            {
                                backgroundColor:
                                    theme.palette
                                        .background
                                        .paper,
                                borderColor:
                                    theme.palette
                                        .divider,
                            },
                        ]}
                    >
                        {/* Members */}
                        <EventMembersButton
                            onClick={() =>
                                setMembersDialog(
                                    true
                                )
                            }
                            Interested={
                                event.Interested ||
                                0
                            }
                            Going={
                                event.Going || 0
                            }
                        />

                        {/* Title */}
                        <RenderField
                            field={{
                                name: 'Title',
                                label: t('title'),
                                type: 'text',
                                required: true,
                            }}
                            value={
                                event.Title || ''
                            }
                            onChange={
                                handleChange
                            }
                        />

                        {/* Location */}
                        <RenderField
                            field={{
                                name: 'Location',
                                label: t('location'),
                                type: 'text',
                            }}
                            value={
                                event.Location ||
                                ''
                            }
                            onChange={
                                handleChange
                            }
                        />

                        {/* Date */}
                        <RenderField
                            field={{
                                name: 'EventDate',
                                label: t('event.date'),
                                type: 'date',
                                required: true,
                            }}
                            value={
                                event.EventDate
                            }
                            onChange={
                                handleChange
                            }
                        />

                        {/* Description */}
                        <RenderField
                            field={{
                                name: 'Description',
                                label: t(
                                    'description'
                                ),
                                type: 'text',
                            }}
                            value={
                                event.Description ||
                                ''
                            }
                            onChange={
                                handleChange
                            }
                        />

                        {/* Actions */}
                        <View
                            style={styles.actions}
                        >
                            <Pressable
                                style={[
                                    styles.actionButton,
                                    styles.deleteButton,
                                    {
                                        borderColor:
                                            theme
                                                .palette
                                                .error
                                                .main,
                                    },
                                ]}
                                onPress={() =>
                                    setDeleteDialogOpen(
                                        true
                                    )
                                }
                            >
                                <Text
                                    style={[
                                        styles.deleteText,
                                        {
                                            color:
                                                theme
                                                    .palette
                                                    .error
                                                    .main,
                                        },
                                    ]}
                                >
                                    {t('delete')}
                                </Text>
                            </Pressable>

                            <Pressable
                                style={[
                                    styles.actionButton,
                                    {
                                        backgroundColor:
                                            theme
                                                .palette
                                                .primary
                                                .main,
                                    },
                                ]}
                                onPress={
                                    handleSubmit
                                }
                            >
                                <Text
                                    style={
                                        styles.saveText
                                    }
                                >
                                    {t('save.edit')}
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </ScrollView>

            <EventMembersDialog
                event={event}
                open={membersDialog}
                onClose={() =>
                    setMembersDialog(false)
                }
                canEdit
            />

            <ConfirmDeleteDialog
                open={deleteDialogOpen}
                onClose={() =>
                    setDeleteDialogOpen(false)
                }
                onConfirm={handleDelete}
                entity="event"
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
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

    backText: {
        fontSize: 36,
        lineHeight: 36,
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
        gap: 16,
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
    },

    deleteButton: {
        borderWidth: 1,
    },

    deleteText: {
        fontSize: 15,
        fontWeight: '700',
    },

    saveText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
    },

    loading: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default EventEdit;