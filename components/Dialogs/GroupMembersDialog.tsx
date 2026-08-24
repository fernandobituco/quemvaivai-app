import { useLoading } from '@/contexts/LoadingContext';
import { useNotification } from '@/contexts/NotificationContext';
import { useThemeMode } from '@/contexts/ThemeContext';
import { styles } from '@/styles/styles';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Modal,
    Pressable,
    ScrollView,
    Text,
    View
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import * as GroupUserService from '@/services/groupuser.service';

type Group = {
    Id: number;
    Name: string;
    InviteCode?: string;
};

type Member = {
    Id: number;
    Name: string;
    Role: number;
};

type GroupMembersDialogProps = {
    group: Group;
    open: boolean;
    onClose: () => void;
    canEdit: boolean;
};

export default function GroupMembersDialog({
    group,
    open,
    onClose,
    canEdit,
}: GroupMembersDialogProps) {
    const { t } = useTranslation();
    const { theme } = useThemeMode();
    const { showLoading, hideLoading } = useLoading();
    const { showNotification } = useNotification();

    const [showInvite, setShowInvite] = useState(false);
    const [inviteLink, setInviteLink] = useState('');
    const [members, setMembers] = useState<Member[]>([]);

    const getMembers = async () => {
        try {
            showLoading();

            const response =
                await GroupUserService.getAllByGroupId(group.Id);

            if (response.StatusCode === 200) {
                setMembers(response.Data ?? []);
            } else {
                showNotification(
                    response.Error || t('server.comunication.error'),
                    'error',
                );
            }
        } catch (error) {
            console.error('Erro ao buscar membros:', error);

            showNotification(
                t('server.comunication.error'),
                'error',
            );
        } finally {
            hideLoading();
        }
    };

    useEffect(() => {
        if (open) {
            setShowInvite(false);
            getMembers();
        }
    }, [open, group.Id]);

    const handleGenerateInvite = () => {
        const host = process.env.EXPO_PUBLIC_DEV_HOST;
        const port = process.env.EXPO_PUBLIC_DEV_PORT;

        if (!host) {
            showNotification(
                t('server.comunication.error'),
                'error',
            );
            return;
        }

        const portString = port ? `:${port}` : '';

        const link =
            `https://${host}${portString}` +
            `/groups-invite/${group.InviteCode}`;

        setInviteLink(link);
        setShowInvite(true);
    };

    const handleCopyInvite = async () => {
        if (!inviteLink) {
            return;
        }

        await Clipboard.setStringAsync(inviteLink);

        showNotification(
            t('copy.success') || 'Link copiado!',
            'success',
        );
    };

    const handleClose = () => {
        setShowInvite(false);
        setInviteLink('');
        onClose();
    };

    const handleChangeRole = async (
        userId: number,
        currentRole: number,
    ) => {
        const newRole = currentRole === 2 ? 3 : 2;

        try {
            showLoading();

            const response =
                await GroupUserService.changeRole(
                    group.Id,
                    userId,
                    newRole,
                );

            if (response.StatusCode === 200) {
                showNotification(
                    t('role.altered.success'),
                    'success',
                );

                setMembers((currentMembers) =>
                    currentMembers.map((member) =>
                        member.Id !== userId
                            ? member
                            : {
                                ...member,
                                Role: newRole,
                            },
                    ),
                );
            } else {
                showNotification(
                    response.Error || t('server.comunication.error'),
                    'error',
                );
            }
        } catch (error) {
            console.error(
                'Erro ao alterar função do membro:',
                error,
            );

            showNotification(
                t('server.comunication.error'),
                'error',
            );
        } finally {
            hideLoading();
        }
    };

    const removeFromGroup = async (userId: number) => {
        try {
            showLoading();

            const response =
                await GroupUserService.removeFromGroup(
                    group.Id,
                    userId,
                );

            if (response.StatusCode === 200) {
                showNotification(
                    t('remove.user.success'),
                    'success',
                );

                setMembers((currentMembers) =>
                    currentMembers.filter(
                        (member) => member.Id !== userId,
                    ),
                );
            } else {
                showNotification(
                    response.Error || t('server.comunication.error'),
                    'error',
                );
            }
        } catch (error) {
            console.error(
                'Erro ao remover membro:',
                error,
            );

            showNotification(
                t('server.comunication.error'),
                'error',
            );
        } finally {
            hideLoading();
        }
    };

    return (
        <Modal
            visible={open}
            transparent
            animationType="fade"
            onRequestClose={handleClose}
        >
            <View style={styles.overlay}>
                <View
                    style={[
                        styles.dialog,
                        {
                            backgroundColor:
                                theme.palette.background.paper,
                        },
                    ]}
                >
                    {/* Header */}
                    <View
                        style={[
                            styles.header,
                            {
                                borderBottomColor:
                                    theme.palette.divider,
                            },
                        ]}
                    >
                        <Text
                            style={[
                                styles.title,
                                {
                                    color:
                                        theme.palette.text.primary,
                                },
                            ]}
                            numberOfLines={1}
                        >
                            {group.Name}
                        </Text>

                        <Pressable
                            onPress={handleClose}
                            hitSlop={8}
                        >
                            <Ionicons
                                name="close"
                                size={26}
                                color={theme.palette.text.primary}
                            />
                        </Pressable>
                    </View>

                    {/* Conteúdo */}
                    <View style={styles.content}>
                        {!showInvite ? (
                            <ScrollView
                                showsVerticalScrollIndicator={false}
                                contentContainerStyle={
                                    styles.membersList
                                }
                            >
                                {members.length === 0 ? (
                                    <Text
                                        style={[
                                            styles.emptyText,
                                            {
                                                color:
                                                    theme.palette.text.secondary,
                                            },
                                        ]}
                                    >
                                        {t('no.members') ||
                                            'Nenhum membro encontrado'}
                                    </Text>
                                ) : (
                                    members.map((member) => (
                                        <View
                                            key={member.Id}
                                            style={[
                                                styles.memberItem,
                                                {
                                                    borderBottomColor:
                                                        theme.palette.divider,
                                                },
                                            ]}
                                        >
                                            <View style={styles.memberInfo}>
                                                <View
                                                    style={[
                                                        styles.avatar,
                                                        {
                                                            backgroundColor:
                                                                theme.palette.primary.main,
                                                        },
                                                    ]}
                                                >
                                                    <Text style={styles.avatarText}>
                                                        {member.Name
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </Text>
                                                </View>

                                                <View style={styles.nameContainer}>
                                                    <Text
                                                        numberOfLines={1}
                                                        style={[
                                                            styles.memberName,
                                                            {
                                                                color:
                                                                    theme.palette.text
                                                                        .primary,
                                                            },
                                                        ]}
                                                    >
                                                        {member.Name}
                                                    </Text>

                                                    {member.Role === 1 && (
                                                        <Text
                                                            style={[
                                                                styles.roleText,
                                                                {
                                                                    color:
                                                                        theme.palette.primary
                                                                            .main,
                                                                },
                                                            ]}
                                                        >
                                                            {t('owner') || 'Proprietário'}
                                                        </Text>
                                                    )}

                                                    {member.Role === 2 && (
                                                        <Text
                                                            style={[
                                                                styles.roleText,
                                                                {
                                                                    color:
                                                                        theme.palette.primary
                                                                            .main,
                                                                },
                                                            ]}
                                                        >
                                                            {t('moderator') ||
                                                                'Moderador'}
                                                        </Text>
                                                    )}
                                                </View>
                                            </View>

                                            {canEdit && member.Role !== 1 && (
                                                <View style={styles.actions}>
                                                    <Pressable
                                                        onPress={() =>
                                                            handleChangeRole(
                                                                member.Id,
                                                                member.Role,
                                                            )
                                                        }
                                                        style={({ pressed }) => [
                                                            styles.iconButton,
                                                            pressed &&
                                                            styles.pressed,
                                                        ]}
                                                    >
                                                        <Ionicons
                                                            name={
                                                                member.Role === 2
                                                                    ? 'shield-outline'
                                                                    : 'shield-checkmark-outline'
                                                            }
                                                            size={21}
                                                            color={
                                                                theme.palette.primary
                                                                    .main
                                                            }
                                                        />
                                                    </Pressable>

                                                    <Pressable
                                                        onPress={() =>
                                                            removeFromGroup(
                                                                member.Id,
                                                            )
                                                        }
                                                        style={({ pressed }) => [
                                                            styles.iconButton,
                                                            pressed &&
                                                            styles.pressed,
                                                        ]}
                                                    >
                                                        <Ionicons
                                                            name="trash-outline"
                                                            size={21}
                                                            color={
                                                                theme.palette.error
                                                                    .main
                                                            }
                                                        />
                                                    </Pressable>
                                                </View>
                                            )}
                                        </View>
                                    ))
                                )}
                            </ScrollView>
                        ) : (
                            <View style={styles.inviteContainer}>
                                <Text
                                    style={[
                                        styles.inviteTitle,
                                        {
                                            color:
                                                theme.palette.text.primary,
                                        },
                                    ]}
                                >
                                    {t('share.this.link')}
                                </Text>

                                <View style={styles.linkContainer}>
                                    <Text
                                        numberOfLines={1}
                                        style={[
                                            styles.link,
                                            {
                                                color:
                                                    theme.palette.primary.main,
                                            },
                                        ]}
                                    >
                                        {inviteLink}
                                    </Text>

                                    <Pressable
                                        onPress={handleCopyInvite}
                                        style={({ pressed }) => [
                                            styles.copyButton,
                                            pressed && styles.pressed,
                                        ]}
                                    >
                                        <Ionicons
                                            name="copy-outline"
                                            size={22}
                                            color={
                                                theme.palette.primary.main
                                            }
                                        />
                                    </Pressable>
                                </View>

                                <View
                                    style={[
                                        styles.qrContainer,
                                        {
                                            backgroundColor: '#fff',
                                        },
                                    ]}
                                >
                                    <QRCode
                                        value={inviteLink || ' '}
                                        size={180}
                                    />
                                </View>
                            </View>
                        )}
                    </View>

                    {/* Footer */}
                    <View
                        style={[
                            styles.footer,
                            {
                                borderTopColor:
                                    theme.palette.divider,
                            },
                        ]}
                    >
                        <Pressable
                            onPress={handleClose}
                            style={({ pressed }) => [
                                styles.footerButton,
                                styles.outlinedButton,
                                {
                                    borderColor: theme.palette.error.main,
                                },
                                pressed && styles.pressed,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.footerButtonText,
                                    {
                                        color: theme.palette.error.main,
                                    },
                                ]}
                            >
                                {t('close')}
                            </Text>
                        </Pressable>

                        {canEdit &&
                            (!showInvite ? (
                                <Pressable
                                    onPress={handleGenerateInvite}
                                    style={({ pressed }) => [
                                        styles.footerButton,
                                        {
                                            backgroundColor:
                                                theme.palette.primary.main,
                                        },
                                        pressed && styles.pressed,
                                    ]}
                                >
                                    <Ionicons
                                        name="person-add-outline"
                                        size={18}
                                        color="#fff"
                                    />

                                    <Text
                                        style={[
                                            styles.footerButtonText,
                                            {
                                                color: '#fff',
                                            },
                                        ]}
                                    >
                                        {t('add.new')} {t('member')}
                                    </Text>
                                </Pressable>
                            ) : (
                                <Pressable
                                    onPress={() =>
                                        setShowInvite(false)
                                    }
                                    style={({ pressed }) => [
                                        styles.footerButton,
                                        {
                                            backgroundColor:
                                                theme.palette.primary.main,
                                        },
                                        pressed && styles.pressed,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.footerButtonText,
                                            {
                                                color: '#fff',
                                            },
                                        ]}
                                    >
                                        {t("back.to.list")}
                                    </Text>
                                </Pressable>
                            ))}
                    </View>
                </View>
            </View>
        </Modal>
    );
}