import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import RenderField from '@/components/RenderField';
import { useNotification } from '@/contexts/NotificationContext';
import { useThemeMode } from '@/contexts/ThemeContext';

type Option = {
    value: string | number;
    label: string;
};

type Field = {
    name: string;
    label: string;
    type?: string;
    required?: boolean;
    options?: Option[];
};

type AddFormProps = {
    open: boolean;
    fields?: Field[];
    initialValues?: Record<string, any>;
    onSubmit: (values: Record<string, any>) => Promise<void> | void;
    onClose: () => void;
    entity?: string;
};

export default function AddForm({
    open,
    fields = [],
    initialValues = {},
    onSubmit,
    onClose,
    entity,
}: AddFormProps) {
    const { t } = useTranslation();
    const { theme } = useThemeMode();
    const { showNotification } = useNotification();

    const createInitialValues = () => {
        const values: Record<string, any> = {};

        fields.forEach((field) => {
            if (initialValues[field.name] !== undefined) {
                values[field.name] = initialValues[field.name];
                return;
            }

            switch (field.type) {
                case 'checkbox':
                    values[field.name] = false;
                    break;

                case 'select':
                case 'radio':
                case 'date':
                    values[field.name] = null;
                    break;

                default:
                    values[field.name] = '';
                    break;
            }
        });

        return values;
    };

    const [formValues, setFormValues] = useState<Record<string, any>>(
        createInitialValues
    );

    useEffect(() => {
        if (open) {
            setFormValues(createInitialValues());
        }
    }, [open, fields, initialValues]);

    const handleChange = (
        name: string,
        value: any
    ) => {
        setFormValues((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async () => {
        for (const field of fields) {
            if (!field.required) {
                continue;
            }

            const value = formValues[field.name];

            const isEmpty =
                value === null ||
                value === undefined ||
                value === false ||
                (typeof value === 'string' &&
                    !value.trim());

            if (isEmpty) {
                showNotification(
                    `${field.label} ${t('required.field')}`,
                    'error'
                );
                return;
            }
        }

        await onSubmit(formValues);

        setFormValues(createInitialValues());
    };

    const handleClose = () => {
        setFormValues(createInitialValues());
        onClose();
    };

    return (
        <Modal
            visible={open}
            transparent
            animationType="fade"
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                style={styles.overlay}
                behavior={
                    Platform.OS === 'ios'
                        ? 'padding'
                        : undefined
                }
            >
                <View
                    style={[
                        styles.dialog,
                        {
                            backgroundColor:
                                theme.palette.background.paper,
                        },
                    ]}
                >
                    <View
                        style={[
                            styles.header,
                            {
                                borderBottomColor:
                                    theme.palette.divider,
                            },
                        ]}
                    >
                        <Text
                            style={[
                                styles.title,
                                {
                                    color:
                                        theme.palette.text.primary,
                                },
                            ]}
                        >
                            {t('add.new')} {entity || ''}
                        </Text>

                        <Pressable
                            onPress={handleClose}
                            hitSlop={8}
                        >
                            <Ionicons
                                name="close"
                                size={25}
                                color={
                                    theme.palette.text.primary
                                }
                            />
                        </Pressable>
                    </View>

                    <ScrollView
                        style={styles.content}
                        contentContainerStyle={
                            styles.contentContainer
                        }
                        keyboardShouldPersistTaps="handled"
                    >
                        {fields.map((field) => (
                            <RenderField
                                key={field.name}
                                field={field}
                                value={formValues[field.name]}
                                onChange={handleChange}
                            />
                        ))}
                    </ScrollView>

                    <View
                        style={[
                            styles.actions,
                            {
                                borderTopColor:
                                    theme.palette.divider,
                            },
                        ]}
                    >
                        <Pressable
                            onPress={handleClose}
                            style={({ pressed }) => [
                                styles.button,
                                styles.cancelButton,
                                {
                                    borderColor:
                                        theme.palette.error.main,
                                },
                                pressed && styles.pressed,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.buttonText,
                                    {
                                        color:
                                            theme.palette.error.main,
                                    },
                                ]}
                            >
                                {t('cancel')}
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={handleSubmit}
                            style={({ pressed }) => [
                                styles.button,
                                {
                                    backgroundColor:
                                        theme.palette.primary.main,
                                },
                                pressed && styles.pressed,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.buttonText,
                                    {
                                        color: '#fff',
                                    },
                                ]}
                            >
                                {t('save')}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },

    dialog: {
        width: '100%',
        maxWidth: 500,
        maxHeight: '80%',
        borderRadius: 16,
        overflow: 'hidden',
        elevation: 10,
        shadowOffset: {
            width: 0,
            height: 5,
        },
        shadowOpacity: 0.25,
        shadowRadius: 10,
    },

    header: {
        minHeight: 60,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        borderBottomWidth: 1,
    },

    title: {
        flex: 1,
        fontSize: 20,
        fontWeight: '700',
        marginRight: 12,
    },

    content: {
        maxHeight: 400,
    },

    contentContainer: {
        padding: 20,
        gap: 18,
    },

    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
        padding: 16,
        borderTopWidth: 1,
    },

    button: {
        flex: 1,
        minHeight: 46,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
    },

    cancelButton: {
        borderWidth: 1,
    },

    buttonText: {
        fontSize: 15,
        fontWeight: '700',
    },

    pressed: {
        opacity: 0.65,
    },
});