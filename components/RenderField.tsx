import DateTimePicker, {
    DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useState } from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';

import { useThemeMode } from '@/contexts/ThemeContext';

type FieldOption = {
    value: string | number;
    label: string;
};

type Field = {
    name: string;
    label: string;
    type?: string;
    required?: boolean;
    options?: FieldOption[];
};

type RenderFieldProps = {
    field: Field;
    value: any;
    onChange: (name: string, value: any) => void;
};

const RenderField = ({
    field,
    value,
    onChange,
}: RenderFieldProps) => {
    const { theme } = useThemeMode();

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

    const inputStyle = [
        styles.input,
        {
            color: theme.palette.text.primary,
            borderColor: theme.palette.divider,
            backgroundColor: theme.palette.background.default,
        },
    ];

    switch (field.type) {
        /*
         * SELECT
         */
        case 'select':
            return (
                <View style={styles.container}>
                    <Text
                        style={[
                            styles.label,
                            {
                                color: theme.palette.text.primary,
                            },
                        ]}
                    >
                        {field.label}
                        {field.required ? ' *' : ''}
                    </Text>

                    <View
                        style={[
                            styles.selectContainer,
                            {
                                borderColor:
                                    theme.palette.divider,
                                backgroundColor:
                                    theme.palette.background
                                        .default,
                            },
                        ]}
                    >
                        {field.options?.map((option) => {
                            const selected =
                                String(option.value) ===
                                String(value);

                            return (
                                <Pressable
                                    key={String(option.value)}
                                    onPress={() =>
                                        onChange(
                                            field.name,
                                            option.value
                                        )
                                    }
                                    style={[
                                        styles.selectOption,
                                        selected && {
                                            backgroundColor:
                                                theme.palette
                                                    .primary.main,
                                        },
                                    ]}
                                >
                                    <Text
                                        style={{
                                            color: selected
                                                ? '#fff'
                                                : theme.palette
                                                    .text.primary,
                                        }}
                                    >
                                        {option.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>
            );

        /*
         * RADIO
         */
        case 'radio':
            return (
                <View style={styles.container}>
                    <Text
                        style={[
                            styles.label,
                            {
                                color: theme.palette.text.primary,
                            },
                        ]}
                    >
                        {field.label}
                        {field.required ? ' *' : ''}
                    </Text>

                    <View style={styles.radioContainer}>
                        {field.options?.map((option) => {
                            const selected =
                                String(option.value) ===
                                String(value);

                            return (
                                <Pressable
                                    key={String(option.value)}
                                    onPress={() =>
                                        onChange(
                                            field.name,
                                            option.value
                                        )
                                    }
                                    style={styles.radioOption}
                                >
                                    <View
                                        style={[
                                            styles.radio,
                                            {
                                                borderColor:
                                                    selected
                                                        ? theme
                                                            .palette
                                                            .primary
                                                            .main
                                                        : theme
                                                            .palette
                                                            .divider,
                                            },
                                        ]}
                                    >
                                        {selected && (
                                            <View
                                                style={[
                                                    styles.radioSelected,
                                                    {
                                                        backgroundColor:
                                                            theme
                                                                .palette
                                                                .primary
                                                                .main,
                                                    },
                                                ]}
                                            />
                                        )}
                                    </View>

                                    <Text
                                        style={{
                                            color: theme.palette
                                                .text.primary,
                                        }}
                                    >
                                        {option.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>
            );

        /*
         * CHECKBOX
         */
        case 'checkbox':
            return (
                <Pressable
                    onPress={() =>
                        onChange(field.name, !value)
                    }
                    style={styles.checkboxContainer}
                >
                    <View
                        style={[
                            styles.checkbox,
                            {
                                borderColor:
                                    theme.palette.divider,
                                backgroundColor: value
                                    ? theme.palette.primary.main
                                    : 'transparent',
                            },
                        ]}
                    >
                        {value && (
                            <Text style={styles.checkmark}>
                                ✓
                            </Text>
                        )}
                    </View>

                    <Text
                        style={{
                            color: theme.palette.text.primary,
                        }}
                    >
                        {field.label}
                        {field.required ? ' *' : ''}
                    </Text>
                </Pressable>
            );

        /*
         * DATE
         *
         * Continua sendo UM valor.
         *
         * O usuário escolhe:
         * 1. data
         * 2. hora
         *
         * E o onChange recebe um único ISO string.
         */
        case 'date': {
            const currentDate = value
                ? new Date(value)
                : new Date();

            const formattedDate = value
                ? currentDate.toLocaleDateString('pt-BR')
                : 'Selecionar data';

            const formattedTime = value
                ? currentDate.toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                })
                : 'Selecionar hora';

            const handleDateChange = (
                event: DateTimePickerEvent,
                selectedDate?: Date
            ) => {
                setShowDatePicker(false);

                if (
                    event.type !== 'set' ||
                    !selectedDate
                ) {
                    return;
                }

                const newDate = new Date(currentDate);

                newDate.setFullYear(
                    selectedDate.getFullYear(),
                    selectedDate.getMonth(),
                    selectedDate.getDate()
                );

                onChange(
                    field.name,
                    newDate.toISOString()
                );
            };

            const handleTimeChange = (
                event: DateTimePickerEvent,
                selectedTime?: Date
            ) => {
                setShowTimePicker(false);

                if (
                    event.type !== 'set' ||
                    !selectedTime
                ) {
                    return;
                }

                const newDate = new Date(currentDate);

                newDate.setHours(
                    selectedTime.getHours(),
                    selectedTime.getMinutes(),
                    0,
                    0
                );

                onChange(
                    field.name,
                    newDate.toISOString()
                );
            };

            return (
                <View style={styles.container}>
                    <Text
                        style={[
                            styles.label,
                            {
                                color: theme.palette.text
                                    .primary,
                            },
                        ]}
                    >
                        {field.label}
                        {field.required ? ' *' : ''}
                    </Text>

                    <View style={styles.dateContainer}>
                        <Pressable
                            onPress={() =>
                                setShowDatePicker(true)
                            }
                            style={[
                                styles.dateButton,
                                {
                                    borderColor:
                                        theme.palette
                                            .divider,
                                    backgroundColor:
                                        theme.palette
                                            .background
                                            .default,
                                },
                            ]}
                        >
                            <Text
                                style={{
                                    color: value
                                        ? theme.palette.text
                                            .primary
                                        : theme.palette.text
                                            .secondary,
                                }}
                            >
                                {formattedDate}
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={() =>
                                setShowTimePicker(true)
                            }
                            style={[
                                styles.timeButton,
                                {
                                    borderColor:
                                        theme.palette
                                            .divider,
                                    backgroundColor:
                                        theme.palette
                                            .background
                                            .default,
                                },
                            ]}
                        >
                            <Text
                                style={{
                                    color: value
                                        ? theme.palette.text
                                            .primary
                                        : theme.palette.text
                                            .secondary,
                                }}
                            >
                                {formattedTime}
                            </Text>
                        </Pressable>
                    </View>

                    {showDatePicker && (
                        <DateTimePicker
                            value={currentDate}
                            mode="date"
                            display="default"
                            onChange={handleDateChange}
                        />
                    )}

                    {showTimePicker && (
                        <DateTimePicker
                            value={currentDate}
                            mode="time"
                            display="default"
                            onChange={handleTimeChange}
                        />
                    )}
                </View>
            );
        }

        /*
         * DEFAULT
         *
         * text, email, number etc.
         */
        default:
            return (
                <View style={styles.container}>
                    <Text
                        style={[
                            styles.label,
                            {
                                color: theme.palette.text.primary,
                            },
                        ]}
                    >
                        {field.label}
                        {field.required ? ' *' : ''}
                    </Text>

                    <TextInput
                        value={value ?? ''}
                        onChangeText={(text) =>
                            onChange(field.name, text)
                        }
                        placeholder={field.label}
                        placeholderTextColor={
                            theme.palette.text.secondary
                        }
                        keyboardType={
                            field.type === 'number'
                                ? 'numeric'
                                : field.type === 'email'
                                    ? 'email-address'
                                    : 'default'
                        }
                        autoCapitalize={
                            field.type === 'email'
                                ? 'none'
                                : 'sentences'
                        }
                        style={inputStyle}
                    />
                </View>
            );
    }
};

export default RenderField;

const styles = StyleSheet.create({
    container: {
        width: '100%',
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 7,
    },

    input: {
        width: '100%',
        minHeight: 48,
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 14,
        fontSize: 16,
    },

    /*
     * SELECT
     */
    selectContainer: {
        borderWidth: 1,
        borderRadius: 8,
        overflow: 'hidden',
    },

    selectOption: {
        minHeight: 48,
        justifyContent: 'center',
        paddingHorizontal: 14,
    },

    /*
     * RADIO
     */
    radioContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
    },

    radioOption: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    radio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },

    radioSelected: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },

    /*
     * CHECKBOX
     */
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },

    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 4,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },

    checkmark: {
        color: '#fff',
        fontSize: 15,
        fontWeight: 'bold',
    },

    /*
     * DATE
     */
    dateContainer: {
        flexDirection: 'row',
        gap: 10,
    },

    dateButton: {
        flex: 1,
        minHeight: 48,
        borderWidth: 1,
        borderRadius: 8,
        justifyContent: 'center',
        paddingHorizontal: 14,
    },

    timeButton: {
        width: 120,
        minHeight: 48,
        borderWidth: 1,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 10,
    },
});