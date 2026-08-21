import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { useTranslation } from "react-i18next";
import {
    Pressable,
    StyleSheet,
    Text,
} from "react-native";

interface GroupMembersButtonProps {
    onClick: () => void;
    memberCount: number;
}

const GroupMembersButton = ({
    onClick,
    memberCount,
}: GroupMembersButtonProps) => {
    const { t } = useTranslation();

    return (
        <Pressable
            onPress={onClick}
            style={styles.button}
        >
            <MaterialIcons
                name="people"
                size={18}
            />

            <Text style={styles.value}>
                {memberCount}
            </Text>

            <Text style={styles.secondary}>
                {t("members")}
            </Text>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    button: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    value: {
        fontSize: 14,
        fontWeight: "500",
    },
    secondary: {
        fontSize: 14,
        opacity: 0.65,
    },
});

export default GroupMembersButton;