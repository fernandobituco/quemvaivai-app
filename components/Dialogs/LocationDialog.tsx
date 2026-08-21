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

interface LocationDialogProps {
    location?: string;
    eventTitle: string;
    open: boolean;
    onClose: () => void;
}

const LocationDialog = ({
    location,
    eventTitle,
    open,
    onClose,
}: LocationDialogProps) => {
    const { t } = useTranslation();

    const handleCopy = async () => {
        if (!location) return;

        // Expo/React Native
        const Clipboard = require("expo-clipboard");
        await Clipboard.setStringAsync(location);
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
                        {eventTitle}
                    </Text>

                    <View style={styles.content}>
                        <Text
                            style={[
                                styles.location,
                                !location && styles.noLocation,
                            ]}
                        >
                            {location || t("no.location")}
                        </Text>

                        {location && (
                            <Pressable
                                onPress={handleCopy}
                                style={styles.copyButton}
                            >
                                <MaterialIcons
                                    name="content-copy"
                                    size={20}
                                />
                            </Pressable>
                        )}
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
        overflow: "hidden",
    },
    title: {
        fontSize: 20,
        fontWeight: "700",
        padding: 20,
        textAlign: "center",
    },
    content: {
        borderTopWidth: StyleSheet.hairlineWidth,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderColor: "#ddd",
        padding: 20,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        gap: 12,
    },
    location: {
        flex: 1,
        fontSize: 16,
        textAlign: "center",
    },
    noLocation: {
        opacity: 0.6,
    },
    copyButton: {
        padding: 8,
    },
    actions: {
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

export default LocationDialog;