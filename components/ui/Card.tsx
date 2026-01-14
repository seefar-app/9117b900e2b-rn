import React from 'react';
import { View, Pressable, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useColorScheme } from '@/hooks/useColorScheme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: 'default' | 'elevated' | 'gradient' | 'outline';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  style?: ViewStyle;
  gradientColors?: string[];
}

export function Card({
  children,
  onPress,
  variant = 'default',
  padding = 'md',
  style,
  gradientColors,
}: CardProps) {
  const theme = useTheme();
  const colorScheme = useColorScheme();
  const scale = useSharedValue(1);
  
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  
  const handlePressIn = () => {
    if (onPress) {
      scale.value = withSpring(0.98);
    }
  };
  
  const handlePressOut = () => {
    scale.value = withSpring(1);
  };
  
  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };
  
  const paddingStyles = {
    none: 0,
    sm: 12,
    md: 16,
    lg: 24,
  };
  
  const getVariantStyles = (): ViewStyle => {
    switch (variant) {
      case 'elevated':
        return {
          backgroundColor: theme.card,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: colorScheme === 'dark' ? 0.3 : 0.1,
          shadowRadius: 12,
          elevation: 8,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: theme.border,
        };
      case 'gradient':
        return {};
      default:
        return {
          backgroundColor: theme.card,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: colorScheme === 'dark' ? 0.2 : 0.05,
          shadowRadius: 8,
          elevation: 3,
        };
    }
  };
  
  const baseStyles: ViewStyle = {
    borderRadius: 20,
    padding: paddingStyles[padding],
    overflow: 'hidden',
  };
  
  if (variant === 'gradient') {
    const colors = gradientColors || (theme.gradient.primary as string[]);
    
    return (
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[animatedStyle]}
        disabled={!onPress}
      >
        <LinearGradient
          colors={colors as [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[baseStyles, style]}
        >
          {children}
        </LinearGradient>
      </AnimatedPressable>
    );
  }
  
  if (onPress) {
    return (
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[animatedStyle, baseStyles, getVariantStyles(), style]}
      >
        {children}
      </AnimatedPressable>
    );
  }
  
  return (
    <View style={[baseStyles, getVariantStyles(), style]}>
      {children}
    </View>
  );
}