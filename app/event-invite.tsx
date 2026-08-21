import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import * as EventService from '@/services/events.service';
import * as UserEventService from '@/services/userevent.service';

import { useLoading } from '@/contexts/LoadingContext';
import { useThemeMode } from '@/contexts/ThemeContext';

import EventMembersDialog from '@/components/Dialogs/EventMemberDialog';

type Event = {
    Id?: number;
    Title?: string;
    Description?: string;
    MemberCount?: number;
};

export default function EventInvite() {
    const { invitecode } = useLocalSearchParams<{ invitecode: string }>();
    const router = useRouter();

    const { t } = useTranslation();
    const { showLoading, hideLoading } = useLoading();
    const { theme } = useThemeMode();

    const [event, setEvent] = useState<Event>({});
    const [membersDialog, setMembersDialog] = useState(false);

    const getEvent = async () => {
        try {
            showLoading();

            const response = await EventService.getEventByCode(invitecode);

            setEvent(response.Data);
        } finally {
            hideLoading();
        }
    };

    useEffect(() => {
        if (invitecode) {
            getEvent();
        }
    }, [invitecode]);

    const handleJoin = async (status: number) => {
        try {
            showLoading();

            await UserEventService.joinEvent(invitecode, status);

            router.push('/events');
        } finally {
            hideLoading();
        }
    };

    const handleCancel = () => {
        router.push('/events');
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
            <View
                style={[
                    styles.card,
                    {
                        backgroundColor: theme.palette.background.paper,
                        borderColor: theme.palette.divider,
                    },
                ]}
            >
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text
                        style={[
                            styles.title,
                            {
                                color: theme.palette.primary.main,
                            },
                        ]}
                    >
                        Você foi convidado para este evento
                    </Text>

                    <View style={styles.body}>
                        <Text
                            style={[
                                styles.eventTitle,
                                {
                                    color: theme.palette.text.primary,
                                },
                            ]}
                        >
                            {event.Title}
                        </Text>

                        <Pressable
                            onPress={() => setMembersDialog(true)}
                            style={styles.membersButton}
                        >
                            <Ionicons
                                name="people-outline"
                                size={20}
                                color={theme.palette.primary.main}
                            />

                            <Text
                                style={[
                                    styles.memberCount,
                                    {
                                        color: theme.palette.text.primary,
                                    },
                                ]}
                            >
                                {event.MemberCount ?? 0}
                            </Text>

                            <Text
                                style={[
                                    styles.membersText,
                                    {
                                        color: theme.palette.text.secondary,
                                    },
                                ]}
                            >
                                {t('members')}
                            </Text>
                        </Pressable>

                        {event.Description && (
                            <Text
                                style={[
                                    styles.description,
                                    {
                                        color: theme.palette.text.primary,
                                    },
                                ]}
                            >
                                {event.Description}
                            </Text>
                        )}
                    </View>

                    <View style={styles.actions}>
                        <Pressable
                            onPress={() => handleJoin(3)}
                            style={({ pressed }) => [
                                styles.button,
                                {
                                    borderColor:
                                        theme.palette.error.main,
                                },
                                pressed && styles.pressed,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.buttonText,
                                    {
                                        color: theme.palette.error.main,
                                    },
                                ]}
                            >
                                {t('i.not.going')}
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={() => handleJoin(2)}
                            style={({ pressed }) => [
                                styles.button,
                                {
                                    borderColor:
                                        theme.palette.info.main,
                                },
                                pressed && styles.pressed,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.buttonText,
                                    {
                                        color: theme.palette.info.main,
                                    },
                                ]}
                            >
                                {t('i.interested')}
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={() => handleJoin(1)}
                            style={({ pressed }) => [
                                styles.button,
                                {
                                    borderColor:
                                        theme.palette.success.main,
                                },
                                pressed && styles.pressed,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.buttonText,
                                    {
                                        color: theme.palette.success.main,
                                    },
                                ]}
                            >
                                {t('i.going')}
                            </Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </View>

            <EventMembersDialog
                event={event}
                open={membersDialog}
                onClose={() => setMembersDialog(false)}
                canEdit={false}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        justifyContent: 'center',
    },

    card: {
        width: '100%',
        maxWidth: 800,
        maxHeight: '100%',
        alignSelf: 'center',
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
    },

    content: {
        padding: 24,
        gap: 24,
    },

    title: {
        fontSize: 22,
        fontWeight: '700',
        textAlign: 'center',
    },

    body: {
        gap: 20,
    },

    eventTitle: {
        fontSize: 32,
        fontWeight: '700',
    },

    membersButton: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 6,
        paddingVertical: 6,
    },

    memberCount: {
        fontSize: 15,
        fontWeight: '600',
    },

    membersText: {
        fontSize: 15,
    },

    description: {
        fontSize: 16,
        lineHeight: 24,
    },

    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
        marginTop: 20,
    },

    button: {
        flex: 1,
        minHeight: 48,
        borderRadius: 8,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
    },

    buttonText: {
        fontSize: 14,
        fontWeight: '700',
        textAlign: 'center',
    },

    pressed: {
        opacity: 0.65,
    },
});