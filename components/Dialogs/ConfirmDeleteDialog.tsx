import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { useTranslation } from "react-i18next";
import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

interface ConfirmDeleteDialogProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void | Promise<void>;
    entity: string;
}

const ConfirmDeleteDialog = ({
    open,
    onClose,
    onConfirm,
    entity,
}: ConfirmDeleteDialogProps) => {
    const { t } = useTranslation();

    const handleConfirm = async () => {
        await onConfirm();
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
                        {t("delete")} {entity}
                    </Text>

                    <View style={styles.content}>
                        <Text style={styles.message}>
                            {t("delete.confirm")} {entity}
                            {t("delete.irreversible")}
                        </Text>
                    </View>

                    <View style={styles.actions}>
                        <Pressable
                            onPress={onClose}
                            style={styles.cancelButton}
                        >
                            <Text style={styles.cancelText}>
                                {t("cancel")}
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={handleConfirm}
                            style={styles.deleteButton}
                        >
                            <MaterialIcons
                                name="delete"
                                size={20}
                                color="#fff"
                            />

                            <Text style={styles.deleteText}>
                                {t("delete")}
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
        maxWidth: 420,
        backgroundColor: "white",
        borderRadius: 12,
        overflow: "hidden",
    },
    title: {
        fontSize: 20,
        fontWeight: "700",
        padding: 20,
    },
    content: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    message: {
        fontSize: 15,
        lineHeight: 22,
    },
    actions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 10,
        padding: 16,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: "#ddd",
    },
    cancelButton: {
        borderWidth: 1,
        borderColor: "#999",
        borderRadius: 6,
        paddingHorizontal: 18,
        paddingVertical: 9,
    },
    cancelText: {
        fontSize: 14,
    },
    deleteButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#d32f2f",
        borderRadius: 6,
        paddingHorizontal: 18,
        paddingVertical: 10,
    },
    deleteText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
    },
});

export default ConfirmDeleteDialog;