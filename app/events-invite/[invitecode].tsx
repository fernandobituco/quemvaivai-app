import * as EventService from '@/services/events.service';
import * as UserEventService from '@/services/userevent.service';
import { styles } from '@/styles/styles';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';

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
                styles.overlay,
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
                                styles.title,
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