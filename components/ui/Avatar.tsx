import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '@/hooks/useTheme';

interface AvatarProps {
  source?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showStatus?: boolean;
  status?: 'online' | 'offline' | 'away';
  style?: ViewStyle;
}

export function Avatar({
  source,
  name,
  size = 'md',
  showStatus = false,
  status = 'online',
  style,
}: AvatarProps) {
  const theme = useTheme();
  
  const sizeStyles = {
    sm: { size: 32, fontSize: 12, statusSize: 10 },
    md: { size: 48, fontSize: 16, statusSize: 12 },
    lg: { size: 64, fontSize: 20, statusSize: 14 },
    xl: { size: 96, fontSize: 28, statusSize: 18 },
  };
  
  const statusColors = {
    online: '#22c55e',
    offline: '#9ca3af',
    away: '#eab308',
  };
  
  const currentSize = sizeStyles[size];
  
  const getInitials = (name?: string) => {
    if (!name) return '?';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };
  
  return (
    <View style={[styles.container, style]}>
      {source ? (
        <Image
          source={{ uri: source }}
          style={[
            styles.image,
            {
              width: currentSize.size,
              height: currentSize.size,
              borderRadius: currentSize.size / 2,
            },
          ]}
          contentFit="cover"
        />
      ) : (
        <View
          style={[
            styles.fallback,
            {
              width: currentSize.size,
              height: currentSize.size,
              borderRadius: currentSize.size / 2,
              backgroundColor: theme.primary,
            },
          ]}
        >
          <Text
            style={[
              styles.initials,
              { fontSize: currentSize.fontSize, color: '#ffffff' },
            ]}
          >
            {getInitials(name)}
          </Text>
        </View>
      )}
      {showStatus && (
        <View
          style={[
            styles.status,
            {
              width: currentSize.statusSize,
              height: currentSize.statusSize,
              borderRadius: currentSize.statusSize / 2,
              backgroundColor: statusColors[status],
              borderColor: theme.card,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    backgroundColor: '#e5e5e5',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontWeight: '600',
  },
  status: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
  },
});