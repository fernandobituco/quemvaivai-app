import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { useTranslation } from "react-i18next";
import {
    Pressable,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from "react-native";

interface EventMembersButtonProps {
    onClick: () => void;
    Interested: number;
    Going: number;
    isCard?: boolean;
}

const EventMembersButton = ({
    onClick,
    Interested,
    Going,
    isCard = false,
}: EventMembersButtonProps) => {
    const { t } = useTranslation();
    const { width } = useWindowDimensions();

    const isMobile = width < 600;

    return (
        <Pressable onPress={onClick} style={styles.button}>
            <View
                style={[
                    styles.container,
                    isMobile && isCard
                        ? styles.mobileCardContainer
                        : styles.desktopContainer,
                ]}
            >
                <View style={styles.info}>
                    <MaterialIcons name="people" size={18} />

                    <Text style={styles.value}>
                        {Going}
                    </Text>

                    <Text style={styles.secondary}>
                        {t("users.going")}
                    </Text>
                </View>

                <View style={styles.info}>
                    <MaterialIcons name="people" size={18} />

                    <Text style={styles.value}>
                        {Interested}
                    </Text>

                    <Text style={styles.secondary}>
                        {t("users.interested")}
                    </Text>
                </View>
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    button: {
        marginTop: 8,
    },
    container: {
        alignItems: "flex-start",
        justifyContent: "flex-start",
    },
    desktopContainer: {
        flexDirection: "row",
        gap: 20,
    },
    mobileCardContainer: {
        flexDirection: "column",
        gap: 8,
    },
    info: {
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

export default EventMembersButton;