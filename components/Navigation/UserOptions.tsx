import React from 'react';
import {
    StyleSheet,
    View,
} from 'react-native';

import DarkModeSwitcher from '@/components/Switches/DarkModeSwitcher';
import LanguageSwitcher from '@/components/Switches/LanguageSwitcher';
import Profile from './Profile';

type Props = {
    user: any;
};

export default function UserOptions({
    user,
}: Props) {
    return (
        <View style={styles.container}>
            <LanguageSwitcher />
            <DarkModeSwitcher />

            <Profile user={user} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 6,
    },
});