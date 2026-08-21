import { useRouter } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

export default function AppInfo() {
    const { t } = useTranslation();
    const router = useRouter();

    return (
        <Pressable
            style={styles.container}
            onPress={() => {
                router.push('/groups');
            }}
        >
            <View style={styles.container}>
                <View style={styles.logo}>
                    <Text style={styles.logoText}>Q</Text>
                </View>

                <View>
                    <Text style={styles.title}>
                        Quem Vai Vai
                    </Text>

                    <Text style={styles.subtitle}>
                        {t('logo')}
                    </Text>
                </View>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',

        gap: 10,

        flex: 1,
    },

    logo: {
        width: 40,
        height: 40,

        borderRadius: 12,

        backgroundColor: '#fff',

        alignItems: 'center',
        justifyContent: 'center',

        elevation: 4,
    },

    logoText: {
        color: '#7B1FA2',
        fontSize: 20,
        fontWeight: 'bold',
    },

    title: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '700',
    },

    subtitle: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 11,
        marginTop: 2,
    },
});