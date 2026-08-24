import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from "react-native";

import EventCard from "@/components/Cards/EventCard";
import AddForm from "@/components/Dialogs/AddDialog";
import EventFilters from "@/components/Filters/EventFilters";

import { useLoading } from "@/contexts/LoadingContext";
import { useNotification } from "@/contexts/NotificationContext";
import { useThemeMode } from '@/contexts/ThemeContext';

import * as EventService from "@/services/events.service";
import * as GroupService from "@/services/groups.service";

interface GroupOption {
    key: string | number;
    value: number | string;
    label: string;
}

interface EventItem {
    Id: number;
    Title: string;
    Description?: string;
    Location?: string;
    EventDate?: string;
    GroupId?: number;
    Status?: number;
    [key: string]: any;
}

const Events = () => {
    const { t } = useTranslation();
    const { showLoading, hideLoading } = useLoading();
    const { showNotification } = useNotification();
    const { theme } = useThemeMode();

    const { width } = useWindowDimensions();
    const isMobile = width < 600;

    const params = useLocalSearchParams<{
        groupId?: string;
    }>();

    const [groupOptions, setGroupOptions] = useState<GroupOption[]>([]);
    const [events, setEvents] = useState<EventItem[]>([]);
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = async () => {
        try {
            setRefreshing(true);

            await getEvents();
        } finally {
            setRefreshing(false);
        }
    };

    const getEvents = useCallback(
        async (filters?: any) => {
            try {
                showLoading();

                const appliedFilters = {
                    ...(filters || {}),
                };

                if (params.groupId && !filters?.groupId) {
                    appliedFilters.groupId = Number(params.groupId);
                }

                const response = await EventService.getEventsByUser(
                    appliedFilters
                );

                if (response.StatusCode === 200) {
                    setEvents(response.Data || []);
                } else {
                    showNotification(response.Error);
                }
            } catch (err: any) {
                showNotification(err?.response?.data?.Error || t('error.occurred'), "error");
            } finally {
                hideLoading();
            }
        },
        [params.groupId]
    );

    const getGroups = useCallback(async () => {
        try {
            showLoading();

            const response = await GroupService.getGroupsByUser();

            if (response.StatusCode === 200) {
                const mappedResponse: GroupOption[] = (
                    response.Data || []
                ).map((group: any) => ({
                    key: group.Id,
                    value: group.Id,
                    label: group.Name,
                }));

                setGroupOptions(mappedResponse);
            }
        } catch (error) {
            showNotification(t("error.fetching.groups"));
        } finally {
            hideLoading();
        }
    }, [t]);

    useEffect(() => {
        getEvents();
        getGroups();
    }, [getEvents, getGroups]);

    const addFields = [
        {
            name: "title",
            label: t("title"),
            type: "text",
            required: true,
        },
        {
            name: "description",
            label: t("description"),
            type: "text",
            required: false,
        },
        {
            name: "location",
            label: t("location"),
            type: "text",
            required: false,
        },
        {
            name: "eventDate",
            label: t("date"),
            type: "date",
            required: false,
        },
        {
            name: "groupId",
            label: t("group"),
            type: "select",
            required: false,
            options: groupOptions,
        },
    ];

    const handleSubmit = async (event: Record<string, any>) => {
        try {
            showLoading();

            const response = await EventService.createEvent(event);

            if (response.StatusCode === 200) {
                setAddDialogOpen(false);

                setEvents((currentEvents) => [
                    ...currentEvents,
                    response.Data,
                ]);
            } else {
                showNotification(response.Error);
            }
        } finally {
            hideLoading();
        }
    };

    const updateStatusOnEvent = (
        eventId: number,
        newStatus: number
    ) => {
        setEvents((currentEvents) =>
            currentEvents.map((event) =>
                event.Id !== eventId
                    ? event
                    : {
                        ...event,
                        Status: newStatus,
                    }
            )
        );
    };

    const renderEvent = ({
        item,
    }: {
        item: EventItem;
    }) => (
        <EventCard
            event={item}
            onUpdateStatus={updateStatusOnEvent}
            isMobile={isMobile}
        />
    );

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: theme.palette.background.default,
                },
            ]}
        >
            <Text
                style={[
                    styles.title,
                    {
                        color: theme.palette.primary.main,
                    },
                ]}
            >
                {t('events')}
            </Text>
            <View style={styles.filters}>
                <EventFilters
                    groupOptions={groupOptions}
                    onFilter={(filters: any) => getEvents(filters)}
                />
            </View>

            <FlatList
                data={events}
                keyExtractor={(item) => String(item.Id)}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                renderItem={renderEvent}
                contentContainerStyle={[
                    styles.list,
                    isMobile
                        ? styles.mobileList
                        : styles.desktopList,
                ]}
                showsVerticalScrollIndicator
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <Text
                            style={[
                                styles.emptyText,
                                {
                                    color: theme.palette.text.secondary,
                                },
                            ]}
                        >
                            {t("no.events")}
                        </Text>
                    </View>
                }
            />

            <Pressable
                onPress={() => setAddDialogOpen(true)}
                style={({ pressed }) => [
                    styles.addButton,
                    {
                        backgroundColor: theme.palette.primary.main,
                    },
                    pressed && styles.pressed,
                ]}
            >
                <Ionicons name="add" size={28} color="#fff" />
            </Pressable>

            <AddForm
                fields={addFields}
                onSubmit={handleSubmit}
                open={addDialogOpen}
                onClose={() => setAddDialogOpen(false)}
                entity={t("event")}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 20,
        paddingHorizontal: 16,
    },

    title: {
        fontSize: 30,
        fontWeight: "700",
        textAlign: "center",
        marginBottom: 16,
    },

    filters: {
        width: "100%",
        marginBottom: 12,
    },

    list: {
        paddingBottom: 90,
    },

    mobileList: {
        gap: 12,
    },

    desktopList: {
        paddingHorizontal: 40,
        gap: 16,
    },

    empty: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingTop: 40,
    },

    emptyText: {
        fontSize: 16,
        opacity: 0.6,
    },

    addButton: {
        position: "absolute",
        right: 20,
        bottom: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: "#1976d2",
        alignItems: "center",
        justifyContent: "center",
        elevation: 5,
    },

    pressed: {
        opacity: 0.75,
    },
});

export default Events;