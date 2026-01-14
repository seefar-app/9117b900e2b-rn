import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'primary';
  size?: 'sm' | 'md';
}

export function Badge({ label, variant = 'default', size = 'md' }: BadgeProps) {
  const theme = useTheme();
  
  const getVariantStyles = () => {
    switch (variant) {
      case 'success':
        return { bg: '#dcfce7', text: '#166534' };
      case 'warning':
        return { bg: '#fef3c7', text: '#92400e' };
      case 'error':
        return { bg: '#fee2e2', text: '#991b1b' };
      case 'info':
        return { bg: '#dbeafe', text: '#1e40af' };
      case 'primary':
        return { bg: '#fef3c7', text: '#b45309' };
      default:
        return { bg: theme.backgroundSecondary, text: theme.textSecondary };
    }
  };
  
  const variantStyles = getVariantStyles();
  
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: variantStyles.bg,
          paddingVertical: size === 'sm' ? 4 : 6,
          paddingHorizontal: size === 'sm' ? 8 : 12,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: variantStyles.text,
            fontSize: size === 'sm' ? 10 : 12,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});