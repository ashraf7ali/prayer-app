import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface PermissionBannerProps {
  message: string;
  /** Override the default "open app settings" behavior */
  onPress?: () => void;
}

/**
 * A reusable amber warning banner for permission denials.
 * Displays the message with a "Click Here" button that opens device settings.
 */
export default function PermissionBanner({ message, onPress }: PermissionBannerProps) {
  const handlePress = onPress ?? (() => Linking.openSettings());

  return (
    <View style={styles.banner}>
      <Text style={styles.text}>
        {message}
      </Text>
      <TouchableOpacity style={styles.button} onPress={handlePress} activeOpacity={0.7}>
        <Ionicons name="settings-outline" size={16} color="#92400E" />
        <Text style={styles.buttonText}>Open Settings</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#FEF3C7',
    borderColor: '#D97706',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  text: {
    fontSize: 14,
    color: '#92400E',
    fontWeight: '500',
    lineHeight: 20,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: 6,
    backgroundColor: '#FDE68A',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D97706',
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
  },
});
