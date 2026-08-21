import { useLoading } from "@/contexts/LoadingContext";
import { useNotification } from "@/contexts/NotificationContext";
import * as UserEventService from "@/services/userevent.service";
import React from "react";
import { useTranslation } from "react-i18next";
import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from "react-native";

interface UserEventStatusDialogProps {
    eventId: number;
    open: boolean;
    onClose: () => void;
    onUpdateStatus: (eventId: number, newStatus: number) => void;
}

const UserEventStatusDialog = ({
    eventId,
    open,
    onClose,
    onUpdateStatus,
}: UserEventStatusDialogProps) => {
    const { t } = useTranslation();
    const { showLoading, hideLoading } = useLoading();
    const { showNotification } = useNotification();
    const { width } = useWindowDimensions();

    const isMobile = width < 600;

    const handleChangeStatus = async (newStatus: number) => {
        try {
            showLoading();

            const response = await UserEventService.changeStatus(
                eventId,
                newStatus
            );

            if (response.StatusCode === 200) {
                showNotification(
                    t("status.altered.success"),
                    "success"
                );

                onUpdateStatus(eventId, newStatus);
                onClose();
            }
        } finally {
            hideLoading();
        }
    };

    return (
        <Modal
            visible={open}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.dialog}>
                    <Text style={styles.title}>
                        {t("confirm.attendance")}
                    </Text>

                    <View
                        style={[
                            styles.options,
                            isMobile && styles.optionsMobile,
                        ]}
                    >
                        <Pressable
                            style={[styles.optionButton, styles.errorButton]}
                            onPress={() => handleChangeStatus(3)}
                        >
                            <Text style={styles.buttonText}>
                                {t("i.not.going")}
                            </Text>
                        </Pressable>

                        <Pressable
                            style={[styles.optionButton, styles.infoButton]}
                            onPress={() => handleChangeStatus(2)}
                        >
                            <Text style={styles.buttonText}>
                                {t("i.interested")}
                            </Text>
                        </Pressable>

                        <Pressable
                            style={[styles.optionButton, styles.successButton]}
                            onPress={() => handleChangeStatus(1)}
                        >
                            <Text style={styles.buttonText}>
                                {t("i.going")}
                            </Text>
                        </Pressable>
                    </View>

                    <View style={styles.actions}>
                        <Pressable
                            onPress={onClose}
                            style={styles.closeButton}
                        >
                            <Text style={styles.closeText}>
                                {t("close")}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    dialog: {
        width: "100%",
        maxWidth: 500,
        backgroundColor: "white",
        borderRadius: 12,
        paddingTop: 20,
        overflow: "hidden",
    },
    title: {
        fontSize: 20,
        fontWeight: "700",
        textAlign: "center",
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    options: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
        padding: 20,
    },
    optionsMobile: {
        flexDirection: "column",
    },
    optionButton: {
        minWidth: 180,
        minHeight: 45,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 16,
    },
    errorButton: {
        backgroundColor: "#d32f2f",
    },
    infoButton: {
        backgroundColor: "#0288d1",
    },
    successButton: {
        backgroundColor: "#2e7d32",
    },
    buttonText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "700",
    },
    actions: {
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: "#ddd",
        padding: 16,
        alignItems: "flex-start",
    },
    closeButton: {
        borderWidth: 1,
        borderColor: "#d32f2f",
        borderRadius: 6,
        paddingHorizontal: 18,
        paddingVertical: 9,
    },
    closeText: {
        color: "#d32f2f",
        fontSize: 14,
    },
});

export default UserEventStatusDialog;