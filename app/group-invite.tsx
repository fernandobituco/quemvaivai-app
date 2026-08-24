import * as GroupService from '@/services/groups.service';
import * as GroupUserService from '@/services/groupuser.service';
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

import GroupMembersDialog from '@/components/Dialogs/GroupMembersDialog';

type Group = {
    Id: number;
    Name: string;
    Description: string;
    MemberCount: number;
};

export default function GroupInvite() {
    const { invitecode } = useLocalSearchParams<{ invitecode: string }>();
    const router = useRouter();

    const { t } = useTranslation();
    const { showLoading, hideLoading } = useLoading();
    const { theme } = useThemeMode();

    const [group, setGroup] = useState<Group>({ Id: 0, Name: '', Description: '', MemberCount: 0 });
    const [membersDialog, setMembersDialog] = useState(false);

    const getGroup = async () => {
        try {
            showLoading();

            const response = await GroupService.getGroupByCode(invitecode);

            setGroup(response.Data);
        } finally {
            hideLoading();
        }
    };

    useEffect(() => {
        if (invitecode) {
            getGroup();
        }
    }, [invitecode]);

    const handleJoin = async () => {
        try {
            showLoading();

            await GroupUserService.joinGroup(invitecode);

            router.push('/groups');
        } finally {
            hideLoading();
        }
    };

    const handleCancel = () => {
        router.push('/groups');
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
                        Você foi convidado para este grupo
                    </Text>

                    <View style={styles.body}>
                        <Text
                            style={[
                                styles.groupName,
                                {
                                    color: theme.palette.text.primary,
                                },
                            ]}
                        >
                            {group?.Name}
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
                                {group?.MemberCount ?? 0}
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

                        {group?.Description && (
                            <Text
                                style={[
                                    styles.description,
                                    {
                                        color: theme.palette.text.primary,
                                    },
                                ]}
                            >
                                {group.Description}
                            </Text>
                        )}
                    </View>

                    <View style={styles.actions}>
                        <Pressable
                            onPress={handleCancel}
                            style={({ pressed }) => [
                                styles.button,
                                styles.cancelButton,
                                {
                                    borderColor: theme.palette.error.main,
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
                                {t('cancel')}
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={handleJoin}
                            style={({ pressed }) => [
                                styles.button,
                                {
                                    backgroundColor:
                                        theme.palette.primary.main,
                                },
                                pressed && styles.pressed,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.buttonText,
                                    {
                                        color: '#fff',
                                    },
                                ]}
                            >
                                {t('join')}
                            </Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </View>

            <GroupMembersDialog
                group={group}
                open={membersDialog}
                onClose={() => setMembersDialog(false)}
                canEdit={false}
            />
        </View>
    );
}