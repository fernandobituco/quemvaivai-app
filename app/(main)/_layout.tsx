import { Stack } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import NavigationBar from '@/components/Navigation/NavigationBar';

export default function MainLayout() {
    return (
        <View style={styles.container}>
            <NavigationBar />

            <Stack
                screenOptions={{
                    headerShown: false,
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});