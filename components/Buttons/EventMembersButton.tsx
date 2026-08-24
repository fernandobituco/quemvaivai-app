import { useThemeMode } from '@/contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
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
    const { theme } = useThemeMode();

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
                <Ionicons
                    name="people-outline"
                    size={19}
                    color={theme.palette.primary.main}
                />

                <Text style={[styles.value, {
                    color: theme.palette.text.primary
                }]}>
                    {Going}
                </Text>

                <Text style={[styles.secondary, {
                    color: theme.palette.text.primary
                }]}>
                    {t("users.going")}
                </Text>
            </View>

            <View style={styles.info}>
                <Ionicons
                    name="people-outline"
                    size={19}
                    color={theme.palette.primary.main}
                />

                <Text style={[styles.value, {
                    color: theme.palette.text.primary
                }]}>
                    {Interested}
                </Text>

                <Text style={[styles.secondary, {
                    color: theme.palette.text.primary
                }]}>
                    {t("users.interested")}
                </Text>
            </View>
        </View>
        </Pressable >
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