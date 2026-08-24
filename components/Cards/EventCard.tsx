import EventMembersButton from "@/components/Buttons/EventMembersButton";
import UserEventButton from "@/components/Buttons/UserEventButton";
import EventMembersDialog from "@/components/Dialogs/EventMemberDialog";
import LocationDialog from "@/components/Dialogs/LocationDialog";
import UserEventStatusDialog from "@/components/Dialogs/UserEventStatusDialog";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { useThemeMode } from '@/contexts/ThemeContext';

type EventCardProps = {
    event: any;
    onUpdateStatus: (eventId: number, newStatus: number) => void;
    isMobile?: boolean;
};

const EventCard = ({
    event,
    onUpdateStatus,
    isMobile = false,
}: EventCardProps) => {
    const { t } = useTranslation();

    const {
        Id,
        Title,
        EventDate,
        Location,
        GroupName,
        Interested,
        Going,
        CanEdit,
        Status,
    } = event;

    const [membersDialog, setMembersDialog] = useState(false);
    const [statusDialog, setStatusDialog] = useState(false);
    const [locationDialog, setLocationDialog] = useState(false);
    const { theme } = useThemeMode();

    const eventDate = EventDate ? new Date(EventDate) : null;
    const today = new Date();

    const diffDays = eventDate
        ? Math.ceil(
            (eventDate.getTime() - today.getTime()) /
            (1000 * 60 * 60 * 24)
        )
        : null;

    const formatEventDate = (date: Date | null) => {
        if (!date) {
            return t("no.date");
        }

        const day = date.toLocaleDateString(undefined, {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        });

        const time = date.toLocaleTimeString(undefined, {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
        });

        return `${day} ${time}`;
    };

    const getStatusColor = () => {
        switch (Status) {
            case 1:
                return "#4caf50";
            case 2:
                return "#2196f3";
            case 3:
                return "#f44336";
            default:
                return "#1976d2";
        }
    };

    const handleEdit = () => {
        router.push({
            pathname: "/events-edit",
            params: {
                id: String(Id),
            },
        });
    };

    const handleView = () => {
        router.push({
            pathname: "/events-view",
            params: {
                id: String(Id),
            },
        });
    };

    return (
        <>
            <View
                style={[
                    styles.card,
                    {
                        borderTopColor: getStatusColor(),
                        minHeight: 200,
                        backgroundColor: theme.palette.background.paper,
                    },
                ]}
            >
                <View style={styles.header}>
                    <View style={styles.headerText}>
                        <Text style={[styles.title,
                        {
                            color: theme.palette.text.primary
                        }
                        ]} numberOfLines={1}>
                            {Title}
                        </Text>

                        {GroupName && (
                            <Text style={[styles.groupName, {
                                color: theme.palette.text.primary
                            }]} numberOfLines={1}>
                                {t("group")}: {GroupName}
                            </Text>
                        )}
                    </View>

                    <Pressable
                        onPress={CanEdit ? handleEdit : handleView}
                        style={styles.iconButton}
                    >
                        {
                            <Ionicons
                                name={CanEdit ? 'settings-outline' : 'eye-outline'}
                                size={22}
                                color={theme.palette.primary.main}
                            />
                        }
                    </Pressable>
                </View>

                <View style={styles.content}>
                    <View style={styles.infoRow}>
                        <View style={styles.infoItem}>
                            <Text style={styles.infoIcon}>📅</Text>
                            <Text
                                style={[styles.infoText, {
                                    color: theme.palette.text.primary
                                }]}
                                numberOfLines={1}
                            >
                                {formatEventDate(eventDate)}
                            </Text>
                        </View>

                        <Pressable
                            onPress={() => setLocationDialog(true)}
                            style={styles.locationButton}
                        >
                            <Text style={styles.infoIcon}>📍</Text>
                            <Text
                                style={[styles.infoText, {
                                    color: theme.palette.text.primary
                                }]}
                                numberOfLines={1}
                            >
                                {Location || t("no.location")}
                            </Text>
                        </Pressable>
                    </View>

                    {eventDate && (
                        <View style={styles.statusRow}>
                            <View
                                style={[
                                    styles.chip,
                                    {
                                        backgroundColor:
                                            diffDays !== null &&
                                                eventDate > today
                                                ? diffDays > 7
                                                    ? "#2196f3"
                                                    : "#4caf50"
                                                : "#f44336",
                                    },
                                ]}
                            >
                                <Text style={styles.chipText}>
                                    {diffDays !== null && eventDate > today
                                        ? `${diffDays} ${diffDays > 1
                                            ? t("days.to")
                                            : t("day.to")
                                        }`
                                        : t("event.passed")}
                                </Text>
                            </View>
                        </View>
                    )}

                    <View style={styles.membersRow}>
                        <EventMembersButton
                            onClick={() => setMembersDialog(true)}
                            Interested={Interested}
                            Going={Going}
                            isCard
                        />

                        <UserEventButton
                            onClick={() => setStatusDialog(true)}
                            status={Status}
                        />
                    </View>
                </View>
            </View>

            <EventMembersDialog
                event={event}
                open={membersDialog}
                onClose={() => setMembersDialog(false)}
                canEdit={CanEdit}
            />

            <UserEventStatusDialog
                open={statusDialog}
                onClose={() => setStatusDialog(false)}
                eventId={Id}
                onUpdateStatus={onUpdateStatus}
            />

            <LocationDialog
                eventTitle={Title}
                location={Location}
                open={locationDialog}
                onClose={() => setLocationDialog(false)}
            />
        </>
    );
};

const styles = StyleSheet.create({
    card: {
        width: "100%",
        borderWidth: 1,
        borderColor: "#ddd",
        borderTopWidth: 3,
        borderRadius: 12,
        overflow: "hidden",
        marginBottom: 12,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 8,
    },

    headerText: {
        flex: 1,
        marginRight: 8,
    },

    title: {
        fontSize: 20,
        fontWeight: "700",
    },

    groupName: {
        fontSize: 13,
        color: "#777",
        marginTop: 3,
    },

    iconButton: {
        padding: 8,
    },

    icon: {
        fontSize: 20,
    },

    content: {
        padding: 16,
        paddingTop: 8,
    },

    infoRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
    },

    infoItem: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },

    locationButton: {
        flexDirection: "row",
        alignItems: "center",
        maxWidth: "55%",
    },

    infoIcon: {
        marginRight: 5,
        fontSize: 15,
    },

    infoText: {
        fontSize: 14,
        fontWeight: "500",
        flexShrink: 1,
    },

    statusRow: {
        marginTop: 16,
    },

    chip: {
        alignSelf: "flex-start",
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },

    chipText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "600",
    },

    membersRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end",
        marginTop: 18,
    },
});

export default EventCard;