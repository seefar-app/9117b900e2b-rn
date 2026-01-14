import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  Easing,
  FadeIn,
  FadeInUp,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/hooks/useTheme';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { isAuthenticated } = useAuthStore();
  
  const logoScale = useSharedValue(0.3);
  const logoOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const planePosition = useSharedValue(-100);
  
  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));
  
  const textAnimatedStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }));
  
  const planeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: planePosition.value },
      { rotate: '25deg' },
    ],
  }));
  
  useEffect(() => {
    // Start animations
    logoScale.value = withSequence(
      withTiming(1.2, { duration: 600, easing: Easing.out(Easing.back) }),
      withTiming(1, { duration: 300 })
    );
    logoOpacity.value = withTiming(1, { duration: 600 });
    
    textOpacity.value = withDelay(400, withTiming(1, { duration: 500 }));
    
    planePosition.value = withDelay(
      600,
      withTiming(width + 100, { duration: 1500, easing: Easing.inOut(Easing.ease) })
    );
    
    // Navigate after animation
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        router.replace('/(tabs)');
      } else {
        router.replace('/(auth)/login');
      }
    }, 2500);
    
    return () => clearTimeout(timer);
  }, [isAuthenticated]);
  
  return (
    <View style={styles.container}>
      <Image
        source={{ uri: 'https://source.unsplash.com/featured/1200x800/?airplane,sunset,sky,golden' }}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />
      
      <LinearGradient
        colors={['rgba(217, 119, 6, 0.85)', 'rgba(180, 83, 9, 0.95)', 'rgba(120, 53, 15, 0.98)']}
        style={StyleSheet.absoluteFill}
      />
      
      {/* Animated plane trail */}
      <Animated.View style={[styles.planeTrail, planeAnimatedStyle]}>
        <Ionicons name="airplane" size={32} color="rgba(255,255,255,0.8)" />
      </Animated.View>
      
      <View style={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.logoContainer}>
          <Animated.View style={[styles.logoCircle, logoAnimatedStyle]}>
            <LinearGradient
              colors={['#fbbf24', '#f59e0b', '#d97706']}
              style={styles.logoGradient}
            >
              <Ionicons name="airplane" size={48} color="#fff" />
            </LinearGradient>
          </Animated.View>
          
          <Animated.View style={textAnimatedStyle}>
            <Text style={styles.logoText}>VOLZ</Text>
            <Text style={styles.tagline}>Fly Beyond Limits</Text>
          </Animated.View>
        </View>
        
        <Animated.View entering={FadeInUp.delay(1000).duration(600)} style={styles.features}>
          {['Best Prices', 'Instant Booking', '24/7 Support'].map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <View style={styles.featureDot} />
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </Animated.View>
        
        <Animated.View entering={FadeIn.delay(1500).duration(500)} style={styles.loader}>
          <View style={styles.loadingBar}>
            <Animated.View
              style={[
                styles.loadingProgress,
                {
                  width: '100%',
                },
              ]}
            />
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#d97706',
  },
  planeTrail: {
    position: 'absolute',
    top: height * 0.2,
    left: 0,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoCircle: {
    marginBottom: 24,
  },
  logoGradient: {
    width: 100,
    height: 100,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  logoText: {
    fontSize: 52,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 8,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
    letterSpacing: 2,
    textAlign: 'center',
  },
  features: {
    position: 'absolute',
    bottom: 140,
    flexDirection: 'row',
    gap: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fbbf24',
  },
  featureText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  loader: {
    position: 'absolute',
    bottom: 80,
    width: 180,
  },
  loadingBar: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  loadingProgress: {
    height: '100%',
    backgroundColor: '#fbbf24',
    borderRadius: 2,
  },
});