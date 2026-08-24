import { useLoading } from "@/contexts/LoadingContext";
import { useNotification } from "@/contexts/NotificationContext";
import { useThemeMode } from '@/contexts/ThemeContext';
import * as UserEventService from "@/services/userevent.service";
import { styles } from "@/styles/styles";
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Modal,
    Pressable,
    ScrollView,
    Text,
    View
} from "react-native";
import QRCode from "react-native-qrcode-svg";

type EventMembersDialogProps = {
    event: any;
    open: boolean;
    onClose: () => void;
    canEdit: boolean;
};

const EventMembersDialog = ({
    event,
    open,
    onClose,
    canEdit,
}: EventMembersDialogProps) => {
    const { t } = useTranslation();

    const { showLoading, hideLoading } = useLoading();
    const { showNotification } = useNotification();
    const [showInvite, setShowInvite] = useState(false);
    const [inviteLink, setInviteLink] = useState("");
    const [members, setMembers] = useState<any[]>([]);
    const { theme } = useThemeMode();

    const getMembers = async () => {
        if (!event?.Id) return;

        try {
            showLoading();

            const response =
                await UserEventService.getAllByEventId(
                    event.Id
                );

            if (response?.StatusCode === 200) {
                setMembers(response.Data || []);
            }
        } finally {
            hideLoading();
        }
    };

    useEffect(() => {
        if (open) {
            setShowInvite(false);
            getMembers();
        }
    }, [open, event?.Id]);

    const handleGenerateInvite = () => {
        const host =
            process.env.EXPO_PUBLIC_DEV_HOST;

        const port =
            process.env.EXPO_PUBLIC_DEV_PORT;

        const portString = port
            ? `:${port}`
            : "";

        setInviteLink(
            `https://${host}${portString}/events-invite/${event.InviteCode}`
        );

        setShowInvite(true);
    };

    const handleChangeRole = async (
        userId: number,
        currentRole: number
    ) => {
        const newRole =
            currentRole === 2 ? 3 : 2;

        try {
            showLoading();

            const response =
                await UserEventService.changeRole(
                    event.Id,
                    userId,
                    newRole
                );

            if (response?.StatusCode === 200) {
                showNotification(
                    t("role.altered.success"),
                    "success"
                );

                setMembers((current) =>
                    current.map((member) =>
                        member.Id === userId
                            ? {
                                ...member,
                                Role: newRole,
                            }
                            : member
                    )
                );
            }
        } finally {
            hideLoading();
        }
    };

    const removeFromEvent = async (
        userId: number
    ) => {
        try {
            showLoading();

            const response =
                await UserEventService.removeFromEvent(
                    event.Id,
                    userId
                );

            if (response?.StatusCode === 200) {
                showNotification(
                    t("remove.user.success"),
                    "success"
                );

                setMembers((current) =>
                    current.filter(
                        (member) =>
                            member.Id !== userId
                    )
                );
            }
        } finally {
            hideLoading();
        }
    };

    const handleCopyInvite = () => {
        if (!inviteLink) return;

        Clipboard.setString(inviteLink);

        showNotification(
            t("copied"),
            "success"
        );
    };

    const getStatusLabel = (
        status: number
    ) => {
        switch (status) {
            case 1:
                return t("user.going");

            case 2:
                return t("user.interested");

            case 3:
                return t("user.not.going");

            default:
                return "";
        }
    };

    const getStatusColor = (
        status: number
    ) => {
        switch (status) {
            case 1:
                return "#4caf50";

            case 2:
                return "#2196f3";

            case 3:
                return "#f44336";

            default:
                return "#777";
        }
    };

    const handleClose = () => {
        setShowInvite(false);
        onClose();
    };

    return (
        <Modal
            visible={open}
            transparent
            animationType="slide"
            onRequestClose={handleClose}
        >
            <View style={styles.overlay}>
                <View style={[
                    styles.dialog,
                    {
                        backgroundColor:
                            theme.palette.background.paper,
                    },
                ]}>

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
                            {event?.Title}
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
                    {!showInvite ? (
                        <View style={styles.content}>
                            <ScrollView
                                showsVerticalScrollIndicator={false}
                                contentContainerStyle={
                                    styles.membersList
                                }
                            >{members.length === 0 ? (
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
                                            <Text
                                                style={styles.memberName}
                                                numberOfLines={1}
                                            >
                                                {member.Name}
                                            </Text>

                                            <Text
                                                style={[
                                                    styles.status,
                                                    {
                                                        color:
                                                            getStatusColor(
                                                                member.Status
                                                            ),
                                                        borderColor:
                                                            getStatusColor(
                                                                member.Status
                                                            ),
                                                    },
                                                ]}
                                            >
                                                {getStatusLabel(
                                                    member.Status
                                                )}
                                            </Text>
                                        </View>

                                        {canEdit &&
                                            member.Role !== 1 && (
                                                <View
                                                    style={
                                                        styles.actions
                                                    }
                                                >
                                                    <Pressable
                                                        onPress={() =>
                                                            handleChangeRole(
                                                                member.Id,
                                                                member.Role
                                                            )
                                                        }
                                                        style={
                                                            styles.actionButton
                                                        }
                                                    >
                                                        <Text>
                                                            {member.Role ===
                                                                2
                                                                ? "↩"
                                                                : "★"}
                                                        </Text>
                                                    </Pressable>

                                                    <Pressable
                                                        onPress={() =>
                                                            removeFromEvent(
                                                                member.Id
                                                            )
                                                        }
                                                        style={
                                                            styles.actionButton
                                                        }
                                                    >
                                                        <Text>🗑</Text>
                                                    </Pressable>
                                                </View>
                                            )}
                                    </View>
                                )))}
                            </ScrollView>
                        </View>
                    ) : (
                        <View style={styles.inviteContainer}>
                            <Text style={[
                                styles.inviteTitle,
                                {
                                    color:
                                        theme.palette.text.primary,
                                },
                            ]}>
                                {t("share.this.link")}
                            </Text>

                            <View
                                style={styles.linkContainer}
                            >
                                <Text
                                    style={styles.link}
                                    numberOfLines={2}
                                >
                                    {inviteLink}
                                </Text>

                                <Pressable
                                    onPress={handleCopyInvite}
                                    style={styles.copyButton}
                                >
                                    <Text>📋</Text>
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
                                    value={inviteLink}
                                    size={180}
                                />
                            </View>
                        </View>
                    )}

                    {/* Footer */}
                    <View
                        style={[
                            styles.footer,
                            {
                                borderTopColor:
                                    theme.palette.divider,
                            },
                        ]}>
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
};

export default EventMembersDialog;