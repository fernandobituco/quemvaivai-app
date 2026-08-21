import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { useLoading } from '@/contexts/LoadingContext';
import { useNotification } from '@/contexts/NotificationContext';
import { useThemeMode } from '@/contexts/ThemeContext';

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
                            onPress={
                                showInvite
                                    ? () => setShowInvite(false)
                                    : handleClose
                            }
                            style={({ pressed }) => [
                                styles.footerButton,
                                styles.outlinedButton,
                                {
                                    borderColor:
                                        showInvite
                                            ? theme.palette.primary.main
                                            : theme.palette.error.main,
                                },
                                pressed && styles.pressed,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.footerButtonText,
                                    {
                                        color: showInvite
                                            ? theme.palette.primary.main
                                            : theme.palette.error.main,
                                    },
                                ]}
                            >
                                {showInvite
                                    ? t('back.to.list')
                                    : t('close')}
                            </Text>
                        </Pressable>

                        {canEdit && !showInvite && (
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
                        )}
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,

        backgroundColor: 'rgba(0,0,0,0.55)',

        justifyContent: 'center',
        alignItems: 'center',

        padding: 20,
    },

    dialog: {
        width: '100%',
        maxWidth: 450,
        maxHeight: '80%',

        borderRadius: 16,

        overflow: 'hidden',

        elevation: 10,

        shadowOffset: {
            width: 0,
            height: 5,
        },

        shadowOpacity: 0.25,
        shadowRadius: 10,
    },

    header: {
        minHeight: 60,

        flexDirection: 'row',
        alignItems: 'center',

        justifyContent: 'space-between',

        paddingHorizontal: 20,

        borderBottomWidth: 1,
    },

    title: {
        flex: 1,

        fontSize: 20,
        fontWeight: '700',

        marginRight: 12,
    },

    content: {
        minHeight: 280,
        maxHeight: 450,
    },

    membersList: {
        paddingHorizontal: 16,
    },

    memberItem: {
        minHeight: 64,

        flexDirection: 'row',
        alignItems: 'center',

        justifyContent: 'space-between',

        borderBottomWidth: StyleSheet.hairlineWidth,
    },

    memberInfo: {
        flex: 1,

        flexDirection: 'row',
        alignItems: 'center',

        marginRight: 8,
    },

    avatar: {
        width: 40,
        height: 40,

        borderRadius: 20,

        alignItems: 'center',
        justifyContent: 'center',

        marginRight: 12,
    },

    avatarText: {
        color: '#fff',

        fontSize: 16,
        fontWeight: '700',
    },

    nameContainer: {
        flex: 1,
    },

    memberName: {
        fontSize: 15,
        fontWeight: '600',
    },

    roleText: {
        fontSize: 12,

        marginTop: 2,
    },

    actions: {
        flexDirection: 'row',

        alignItems: 'center',

        gap: 4,
    },

    iconButton: {
        width: 40,
        height: 40,

        alignItems: 'center',
        justifyContent: 'center',

        borderRadius: 20,
    },

    inviteContainer: {
        flex: 1,

        alignItems: 'center',
        justifyContent: 'center',

        padding: 20,

        gap: 16,
    },

    inviteTitle: {
        fontSize: 15,
        fontWeight: '600',

        textAlign: 'center',
    },

    linkContainer: {
        width: '100%',

        flexDirection: 'row',
        alignItems: 'center',

        gap: 8,
    },

    link: {
        flex: 1,

        fontSize: 13,
    },

    copyButton: {
        width: 42,
        height: 42,

        alignItems: 'center',
        justifyContent: 'center',

        borderRadius: 21,
    },

    qrContainer: {
        padding: 12,

        borderRadius: 8,
    },

    emptyText: {
        textAlign: 'center',

        fontSize: 15,

        paddingVertical: 40,
    },

    footer: {
        flexDirection: 'row',

        justifyContent: 'space-between',

        alignItems: 'center',

        gap: 10,

        padding: 16,

        borderTopWidth: 1,
    },

    footerButton: {
        minHeight: 44,

        flex: 1,

        borderRadius: 8,

        flexDirection: 'row',

        alignItems: 'center',
        justifyContent: 'center',

        gap: 6,

        paddingHorizontal: 12,
    },

    outlinedButton: {
        borderWidth: 1,
    },

    footerButtonText: {
        fontSize: 14,
        fontWeight: '600',

        textAlign: 'center',
    },

    pressed: {
        opacity: 0.65,
    },
});