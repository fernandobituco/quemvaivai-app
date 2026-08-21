import EventMembersButton from "@/components/Buttons/EventMembersButton";
import UserEventButton from "@/components/Buttons/UserEventButton";
import EventMembersDialog from "@/components/Dialogs/EventMemberDialog";
import UserEventStatusDialog from "@/components/Dialogs/UserEventStatusDialog";
import { useLoading } from "@/contexts/LoadingContext";
import * as EventService from "@/services/events.service";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

const EventView = () => {
    const { t } = useTranslation();
    const { showLoading, hideLoading } = useLoading();

    const { id } = useLocalSearchParams<{
        id: string;
    }>();

    const [event, setEvent] = useState<any>(null);
    const [membersDialog, setMembersDialog] = useState(false);
    const [statusDialog, setStatusDialog] = useState(false);

    const getEvent = async () => {
        if (!id) return;

        try {
            showLoading();

            const response = await EventService.getEventById(id);

            if (response?.StatusCode === 200) {
                setEvent(response.Data);
            }
        } finally {
            hideLoading();
        }
    };

    useEffect(() => {
        getEvent();
    }, [id]);

    const onUpdateStatus = (
        eventId: number,
        newStatus: number
    ) => {
        setEvent((current: any) => ({
            ...current,
            Status: newStatus,
        }));
    };

    const formatEventDate = () => {
        if (!event?.EventDate) {
            return t("no.date");
        }

        const date = new Date(event.EventDate);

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

    if (!event) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <>
            <ScrollView
                contentContainerStyle={styles.container}
            >
                <View style={styles.card}>
                    <Text style={styles.title}>
                        {event.Title}
                    </Text>

                    {event.GroupName && (
                        <Text style={styles.group}>
                            {t("group")}: {event.GroupName}
                        </Text>
                    )}

                    <View style={styles.topRow}>
                        <EventMembersButton
                            onClick={() => setMembersDialog(true)}
                            Interested={event.Interested || 0}
                            Going={event.Going || 0}
                        />

                        <View style={styles.dateContainer}>
                            <Text style={styles.icon}>📅</Text>
                            <Text style={styles.date}>
                                {formatEventDate()}
                            </Text>
                        </View>

                        <UserEventButton
                            onClick={() => setStatusDialog(true)}
                            status={event.Status}
                        />
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.icon}>📍</Text>
                        <Text style={styles.secondaryText}>
                            {event.Location || t("no.location")}
                        </Text>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.secondaryText}>
                            {event.Description}
                        </Text>
                    </View>
                </View>
            </ScrollView>

            <EventMembersDialog
                event={event}
                open={membersDialog}
                onClose={() => setMembersDialog(false)}
                canEdit={false}
            />

            <UserEventStatusDialog
                open={statusDialog}
                onClose={() => setStatusDialog(false)}
                eventId={event.Id}
                onUpdateStatus={onUpdateStatus}
            />
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 16,
        justifyContent: "center",
    },

    card: {
        width: "100%",
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 20,
        gap: 18,
    },

    title: {
        fontSize: 24,
        fontWeight: "700",
        textAlign: "center",
    },

    group: {
        fontSize: 14,
        color: "#777",
    },

    topRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
    },

    dateContainer: {
        flexDirection: "row",
        alignItems: "center",
        flexShrink: 1,
    },

    date: {
        fontSize: 13,
        fontWeight: "500",
        flexShrink: 1,
    },

    icon: {
        marginRight: 5,
    },

    section: {
        flexDirection: "row",
        alignItems: "flex-start",
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        padding: 14,
    },

    secondaryText: {
        flex: 1,
        color: "#666",
        fontSize: 14,
        lineHeight: 21,
    },

    loading: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
});

export default EventView;