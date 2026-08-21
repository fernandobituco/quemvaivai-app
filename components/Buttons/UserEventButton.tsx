import React from "react";
import { useTranslation } from "react-i18next";
import {
    Pressable,
    StyleSheet,
    Text,
} from "react-native";

interface UserEventButtonProps {
    onClick: () => void;
    status?: number;
}

const UserEventButton = ({
    onClick,
    status,
}: UserEventButtonProps) => {
    const { t } = useTranslation();

    const getStatus = () => {
        switch (status) {
            case 1:
                return {
                    label: t("i.going"),
                    style: styles.success,
                };

            case 2:
                return {
                    label: t("i.interested"),
                    style: styles.info,
                };

            case 3:
                return {
                    label: t("i.not.going"),
                    style: styles.error,
                };

            default:
                return {
                    label: t("confirm.attendance"),
                    style: styles.primary,
                };
        }
    };

    const currentStatus = getStatus();

    return (
        <Pressable
            onPress={onClick}
            style={[
                styles.button,
                currentStatus.style,
            ]}
        >
            <Text style={styles.text}>
                {currentStatus.label}
            </Text>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    button: {
        marginTop: 8,
        width: 135,
        minHeight: 40,
        borderRadius: 6,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 12,
    },
    primary: {
        backgroundColor: "#1976d2",
    },
    success: {
        backgroundColor: "#2e7d32",
    },
    info: {
        backgroundColor: "#0288d1",
    },
    error: {
        backgroundColor: "#d32f2f",
    },
    text: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "500",
    },
});

export default UserEventButton;