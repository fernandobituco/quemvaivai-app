import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native";
import QRCode from "react-native-qrcode-svg";

import { useLoading } from "@/contexts/LoadingContext";
import { useNotification } from "@/contexts/NotificationContext";
import * as UserEventService from "@/services/userevent.service";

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

    const { showLoading, hideLoading } =
        useLoading();

    const { showNotification } =
        useNotification();

    const [showInvite, setShowInvite] =
        useState(false);

    const [inviteLink, setInviteLink] =
        useState("");

    const [members, setMembers] =
        useState<any[]>([]);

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
                <View style={styles.dialog}>
                    <Text style={styles.title}>
                        {event?.Title}
                    </Text>

                    {!showInvite ? (
                        <>
                            <ScrollView
                                style={styles.memberList}
                            >
                                {members.map((member) => (
                                    <View
                                        key={member.Id}
                                        style={styles.member}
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
                                                        styles.memberActions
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
                                ))}
                            </ScrollView>
                        </>
                    ) : (
                        <View style={styles.inviteContainer}>
                            <Text style={styles.inviteText}>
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

                            <QRCode
                                value={inviteLink}
                                size={180}
                            />
                        </View>
                    )}

                    <View style={styles.actions}>
                        <Pressable
                            onPress={handleClose}
                            style={[
                                styles.button,
                                styles.closeButton,
                            ]}
                        >
                            <Text
                                style={styles.closeText}
                            >
                                {t("close")}
                            </Text>
                        </Pressable>

                        {canEdit &&
                            (!showInvite ? (
                                <Pressable
                                    onPress={
                                        handleGenerateInvite
                                    }
                                    style={[
                                        styles.button,
                                        styles.inviteButton,
                                    ]}
                                >
                                    <Text
                                        style={
                                            styles.inviteTextButton
                                        }
                                    >
                                        {t("add.new")}{" "}
                                        {t("member")}
                                    </Text>
                                </Pressable>
                            ) : (
                                <Pressable
                                    onPress={() =>
                                        setShowInvite(false)
                                    }
                                    style={[
                                        styles.button,
                                        styles.inviteButton,
                                    ]}
                                >
                                    <Text
                                        style={
                                            styles.inviteTextButton
                                        }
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

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor:
            "rgba(0,0,0,0.5)",
        justifyContent: "center",
        padding: 16,
    },

    dialog: {
        backgroundColor: "#fff",
        borderRadius: 14,
        maxHeight: "80%",
        padding: 20,
    },

    title: {
        fontSize: 20,
        fontWeight: "700",
        marginBottom: 16,
    },

    memberList: {
        minHeight: 200,
    },

    member: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },

    memberInfo: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },

    memberName: {
        flex: 1,
        fontSize: 15,
    },

    status: {
        borderWidth: 1,
        borderRadius: 5,
        paddingHorizontal: 6,
        paddingVertical: 3,
        fontSize: 12,
    },

    memberActions: {
        flexDirection: "row",
        gap: 4,
    },

    actionButton: {
        padding: 8,
    },

    inviteContainer: {
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        minHeight: 300,
    },

    inviteText: {
        fontSize: 14,
        textAlign: "center",
    },

    linkContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },

    link: {
        flex: 1,
        color: "#1976d2",
        fontSize: 13,
    },

    copyButton: {
        padding: 8,
    },

    actions: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 12,
        marginTop: 16,
    },

    button: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: "center",
    },

    closeButton: {
        borderWidth: 1,
        borderColor: "#d32f2f",
    },

    closeText: {
        color: "#d32f2f",
        fontWeight: "600",
    },

    inviteButton: {
        borderWidth: 1,
        borderColor: "#1976d2",
    },

    inviteTextButton: {
        color: "#1976d2",
        fontWeight: "600",
    },
});

export default EventMembersDialog;