import { MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from "react-native";

import { useThemeMode } from '@/contexts/ThemeContext';

interface GroupOption {
    value: number | string;
    label: string;
}

interface EventFiltersProps {
    groupOptions?: GroupOption[];
    onFilter: (filters: {
        groupId: string | number;
        status: string | number;
        situation: string | number;
    }) => void;
}

const EventFilters = ({
    groupOptions = [],
    onFilter,
}: EventFiltersProps) => {
    const { t } = useTranslation();
    const { width } = useWindowDimensions();
    const { theme } = useThemeMode();

    const isMobile = width < 600;

    const [selectedGroup, setSelectedGroup] = useState<string | number>("");
    const [selectedStatus, setSelectedStatus] = useState<string | number>("");
    const [selectedSituation, setSelectedSituation] = useState<string | number>("");
    const [open, setOpen] = useState(false);

    const statusOptions = [
        {
            key: "upcoming",
            value: 0,
            label: t("upcoming"),
        },
        {
            key: "past",
            value: 1,
            label: t("past"),
        },
    ];

    const situationOptions = [
        {
            key: "going",
            value: "1",
            label: t("i.going"),
        },
        {
            key: "interested",
            value: "2",
            label: t("i.interested"),
        },
        {
            key: "not.going",
            value: "3",
            label: t("i.not.going"),
        },
    ];

    const groupFilterOptions = [
        {
            key: "all",
            value: "",
            label: t("all.groups"),
        },
        {
            key: "no.group",
            value: 0,
            label: t("no.group"),
        },
        ...groupOptions,
    ];

    const applyFilter = (
        groupId: string | number = selectedGroup,
        status: string | number = selectedStatus,
        situation: string | number = selectedSituation
    ) => {
        onFilter({
            groupId,
            status,
            situation,
        });
    };

    const handleGroupChange = (value: string | number) => {
        setSelectedGroup(value);
        applyFilter(value, selectedStatus, selectedSituation);
    };

    const handleStatusChange = (value: string | number) => {
        setSelectedStatus(value);
        applyFilter(selectedGroup, value, selectedSituation);
    };

    const handleSituationChange = (value: string | number) => {
        setSelectedSituation(value);
        applyFilter(selectedGroup, selectedStatus, value);
    };

    const renderSelect = (
        label: string,
        value: string | number,
        options: { value: string | number; label: string }[],
        onChange: (value: string | number) => void
    ) => {
        return (
            <View style={styles.filterContainer}>
                <Text style={styles.filterLabel}>{label}</Text>

                <View style={styles.optionsContainer}>
                    {options.map((option) => {
                        const selected = String(value) === String(option.value);

                        return (
                            <Pressable
                                key={String(option.value)}
                                onPress={() => onChange(option.value)}
                                style={[
                                    styles.option,
                                    selected && styles.optionSelected,
                                    {
                                        backgroundColor: selected
                                            ? theme.palette.primary.light
                                            : "transparent",
                                    }
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.optionText,
                                        selected && styles.optionTextSelected,
                                        {
                                            color: theme.palette.primary.main
                                        },
                                    ]}
                                >
                                    {option.label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>
        );
    };

    const filtersContent = (
        <>
            {renderSelect(
                t("group"),
                selectedGroup,
                groupFilterOptions,
                handleGroupChange
            )}

            {renderSelect(
                t("status"),
                selectedStatus,
                [
                    {
                        value: "",
                        label: t("all.status"),
                    },
                    ...statusOptions,
                ],
                handleStatusChange
            )}

            {renderSelect(
                t("situation"),
                selectedSituation,
                [
                    {
                        value: "",
                        label: t("all.situations"),
                    },
                    ...situationOptions,
                ],
                handleSituationChange
            )}
        </>
    );

    if (!isMobile) {
        return (
            <View style={styles.desktopContainer}>
                {filtersContent}
            </View>
        );
    }

    return (
        <>
            <Pressable
                onPress={() => setOpen(true)}
                style={styles.filterButton}
            >
                <MaterialIcons
                    name="filter-list"
                    size={24}
                    color="#1976d2"
                />

                <Text style={styles.filterButtonText}>
                    {t("filters")}
                </Text>
            </Pressable>

            <Modal
                visible={open}
                transparent
                animationType="slide"
                onRequestClose={() => setOpen(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {t("filters")}
                            </Text>

                            <Pressable
                                onPress={() => setOpen(false)}
                                hitSlop={10}
                            >
                                <MaterialIcons
                                    name="close"
                                    size={26}
                                    color="#666"
                                />
                            </Pressable>
                        </View>

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.modalFilters}
                        >
                            {filtersContent}
                        </ScrollView>

                        <Pressable
                            onPress={() => setOpen(false)}
                            style={{
                                backgroundColor: theme.palette.primary.main,
                                borderRadius: 8,
                                alignItems: "center",
                                paddingVertical: 13,
                            }}
                        >
                            <Text style={
                                {
                                    color: "#fff",
                                    fontSize: 15,
                                    fontWeight: "600",
                                }
                            }>
                                {t("close")}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </Modal >
        </>
    );
};

const styles = StyleSheet.create({
    desktopContainer: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "center",
        gap: 16,
        width: "100%",
    },

    filterContainer: {
        minWidth: 150,
    },

    filterLabel: {
        fontSize: 13,
        marginBottom: 6,
        color: "#666",
    },

    optionsContainer: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 6,
        overflow: "hidden",
    },

    option: {
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: "transparent",
    },

    optionSelected: {
        backgroundColor: "#e3f2fd",
    },

    optionText: {
        fontSize: 14,
        color: "#333",
    },

    optionTextSelected: {
        color: "#1976d2",
        fontWeight: "600",
    },

    filterButton: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-end",
        gap: 6,
        paddingVertical: 8,
        paddingHorizontal: 10,
    },

    filterButtonText: {
        color: "#1976d2",
        fontSize: 15,
        fontWeight: "600",
    },

    modalOverlay: {
        flex: 1,
        justifyContent: "flex-end",
        backgroundColor: "rgba(0, 0, 0, 0.4)",
    },

    modalContent: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: "85%",
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 30,
    },

    modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
    },

    modalTitle: {
        fontSize: 20,
        fontWeight: "700",
    },

    modalFilters: {
        gap: 20,
        paddingBottom: 20,
    },
});

export default EventFilters;