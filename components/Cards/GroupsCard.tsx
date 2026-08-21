import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useThemeMode } from '@/contexts/ThemeContext';

import GroupMembersDialog from '@/components/Dialogs/GroupMembersDialog';

type Group = {
    Id: number;
    Name: string;
    Description?: string;
    NextEventDate?: string;
    MemberCount: number;
    EventCount: number;
    CanEdit: boolean;
};

type GroupsCardProps = {
    group: Group;
    onPress: () => void;
    onEventsPress: () => void;
};

export default function GroupsCard({
    group,
    onPress,
    onEventsPress,
}: GroupsCardProps) {
    const { t } = useTranslation();
    const { theme } = useThemeMode();

    const [membersDialogOpen, setMembersDialogOpen] = useState(false);

    const {
        Name,
        Description,
        NextEventDate,
        MemberCount,
        EventCount,
        CanEdit,
    } = group;

    const eventInfo = useMemo(() => {
        if (!NextEventDate) {
            return {
                text: t('no.next.event') || 'Sem evento marcado',
                status: 'error' as const,
            };
        }

        const eventDate = new Date(NextEventDate);
        const today = new Date();

        if (Number.isNaN(eventDate.getTime()) || eventDate <= today) {
            return {
                text: t('no.next.event') || 'Sem evento marcado',
                status: 'error' as const,
            };
        }

        const diffMs = eventDate.getTime() - today.getTime();
        const diffDays = Math.ceil(
            diffMs / (1000 * 60 * 60 * 24),
        );

        return {
            text:
                `${t('next.event.in')} ${diffDays} dias`,
            status: diffDays > 7 ? ('info' as const) : ('success' as const),
        };
    }, [NextEventDate, t]);

    const eventColors = {
        success: {
            background: '#e8f5e9',
            text: '#2e7d32',
        },
        info: {
            background: '#e3f2fd',
            text: '#1565c0',
        },
        error: {
            background: '#ffebee',
            text: '#c62828',
        },
    };

    const currentEventColors = eventColors[eventInfo.status];

    return (
        <>
            <View
                style={[
                    styles.card,
                    {
                        backgroundColor: theme.palette.background.paper,
                        borderTopColor: theme.palette.primary.main,
                    },
                ]}
            >
                {/* Cabeçalho */}
                <View style={styles.header}>
                    <Text
                        numberOfLines={1}
                        style={[
                            styles.title,
                            {
                                color: theme.palette.text.primary,
                            },
                        ]}
                    >
                        {Name}
                    </Text>

                    <Pressable
                        onPress={onPress}
                        hitSlop={8}
                        style={({ pressed }) => [
                            styles.actionButton,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Ionicons
                            name={CanEdit ? 'settings-outline' : 'eye-outline'}
                            size={22}
                            color={theme.palette.primary.main}
                        />
                    </Pressable>
                </View>

                {/* Descrição */}
                <Text
                    numberOfLines={2}
                    style={[
                        styles.description,
                        {
                            color: theme.palette.text.secondary,
                        },
                    ]}
                >
                    {Description || ' '}
                </Text>

                {/* Informações */}
                <View style={styles.infoRow}>
                    <Pressable
                        onPress={() => setMembersDialogOpen(true)}
                        style={({ pressed }) => [
                            styles.infoButton,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Ionicons
                            name="people-outline"
                            size={19}
                            color={theme.palette.primary.main}
                        />

                        <Text
                            style={[
                                styles.infoValue,
                                {
                                    color: theme.palette.text.primary,
                                },
                            ]}
                        >
                            {MemberCount}
                        </Text>

                        <Text
                            style={[
                                styles.infoLabel,
                                {
                                    color: theme.palette.text.secondary,
                                },
                            ]}
                        >
                            {t('members')}
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={onEventsPress}
                        style={({ pressed }) => [
                            styles.infoButton,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Ionicons
                            name="calendar-outline"
                            size={19}
                            color={theme.palette.primary.main}
                        />

                        <Text
                            style={[
                                styles.infoValue,
                                {
                                    color: theme.palette.text.primary,
                                },
                            ]}
                        >
                            {EventCount}
                        </Text>

                        <Text
                            style={[
                                styles.infoLabel,
                                {
                                    color: theme.palette.text.secondary,
                                },
                            ]}
                        >
                            {t('events')}
                        </Text>
                    </Pressable>
                </View>

                {/* Próximo evento */}
                <View style={styles.eventContainer}>
                    <View
                        style={[
                            styles.eventChip,
                            {
                                backgroundColor: currentEventColors.background,
                            },
                        ]}
                    >
                        <Ionicons
                            name="time-outline"
                            size={16}
                            color={currentEventColors.text}
                        />

                        <Text
                            style={[
                                styles.eventText,
                                {
                                    color: currentEventColors.text,
                                },
                            ]}
                        >
                            {eventInfo.text}
                        </Text>
                    </View>
                </View>
            </View>

            <GroupMembersDialog
                group={group}
                open={membersDialogOpen}
                onClose={() => setMembersDialogOpen(false)}
                canEdit={CanEdit}
            />
        </>
    );
}

const styles = StyleSheet.create({
    card: {
        width: '100%',

        borderRadius: 14,

        borderTopWidth: 2,

        padding: 16,

        elevation: 3,

        shadowOffset: {
            width: 0,
            height: 2,
        },

        shadowOpacity: 0.12,
        shadowRadius: 4,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',

        minHeight: 36,
    },

    title: {
        flex: 1,

        fontSize: 20,
        fontWeight: '700',

        marginRight: 8,
    },

    actionButton: {
        width: 40,
        height: 40,

        alignItems: 'center',
        justifyContent: 'center',

        borderRadius: 20,
    },

    description: {
        fontSize: 14,

        marginTop: 8,

        minHeight: 20,
    },

    infoRow: {
        flexDirection: 'row',

        justifyContent: 'space-between',

        marginTop: 14,
    },

    infoButton: {
        flexDirection: 'row',
        alignItems: 'center',

        paddingVertical: 6,
        paddingHorizontal: 4,

        gap: 4,
    },

    infoValue: {
        fontSize: 14,
        fontWeight: '600',
    },

    infoLabel: {
        fontSize: 14,
    },

    eventContainer: {
        marginTop: 12,
    },

    eventChip: {
        alignSelf: 'flex-start',

        flexDirection: 'row',
        alignItems: 'center',

        paddingHorizontal: 10,
        paddingVertical: 6,

        borderRadius: 16,

        gap: 5,
    },

    eventText: {
        fontSize: 12,
        fontWeight: '600',
    },

    pressed: {
        opacity: 0.65,
    },
});