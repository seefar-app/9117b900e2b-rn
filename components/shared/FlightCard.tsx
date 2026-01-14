import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Flight } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { Badge } from '@/components/ui/Badge';

interface FlightCardProps {
  flight: Flight;
  onPress: () => void;
  index?: number;
}

export function FlightCard({ flight, onPress, index = 0 }: FlightCardProps) {
  const theme = useTheme();
  
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-DZ', {
      style: 'decimal',
      minimumFractionDigits: 0,
    }).format(price);
  };
  
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };
  
  return (
    <Animated.View entering={FadeInDown.delay(index * 100).duration(400)}>
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          styles.card,
          { backgroundColor: theme.card },
          pressed && styles.cardPressed,
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.airlineInfo}>
            <View style={[styles.airlineLogo, { backgroundColor: theme.backgroundSecondary }]}>
              <Ionicons name="airplane" size={20} color={theme.primary} />
            </View>
            <View style={styles.airlineDetails}>
              <Text style={[styles.airlineName, { color: theme.text }]}>
                {flight.airline}
              </Text>
              <Text style={[styles.flightNumber, { color: theme.textTertiary }]}>
                {flight.flightNumber}
              </Text>
            </View>
          </View>
          <Badge
            label={flight.stops === 0 ? 'Direct' : `${flight.stops} Stop`}
            variant={flight.stops === 0 ? 'success' : 'warning'}
            size="sm"
          />
        </View>
        
        {/* Flight Times */}
        <View style={styles.timesContainer}>
          <View style={styles.timeBlock}>
            <Text style={[styles.time, { color: theme.text }]}>
              {flight.departureTime}
            </Text>
            <Text style={[styles.airport, { color: theme.textSecondary }]}>
              {flight.departureAirport.code}
            </Text>
          </View>
          
          <View style={styles.durationBlock}>
            <Text style={[styles.duration, { color: theme.textTertiary }]}>
              {formatDuration(flight.duration)}
            </Text>
            <View style={styles.flightLine}>
              <View style={[styles.dot, { backgroundColor: theme.primary }]} />
              <View style={[styles.line, { backgroundColor: theme.border }]}>
                <Ionicons
                  name="airplane"
                  size={14}
                  color={theme.primary}
                  style={styles.planeIcon}
                />
              </View>
              <View style={[styles.dot, { backgroundColor: theme.primary }]} />
            </View>
            {flight.stops > 0 && (
              <Text style={[styles.stopInfo, { color: theme.warning }]}>
                {flight.stopLocations?.[0]}
              </Text>
            )}
          </View>
          
          <View style={styles.timeBlock}>
            <Text style={[styles.time, { color: theme.text }]}>
              {flight.arrivalTime}
            </Text>
            <Text style={[styles.airport, { color: theme.textSecondary }]}>
              {flight.arrivalAirport.code}
            </Text>
          </View>
        </View>
        
        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: theme.borderLight }]}>
          <View style={styles.amenities}>
            {flight.amenities.slice(0, 3).map((amenity, i) => (
              <View
                key={i}
                style={[styles.amenityBadge, { backgroundColor: theme.backgroundSecondary }]}
              >
                <Ionicons
                  name={
                    amenity === 'WiFi' ? 'wifi' :
                    amenity === 'Meals' ? 'restaurant' :
                    amenity === 'Entertainment' ? 'tv' :
                    'flash'
                  }
                  size={12}
                  color={theme.textTertiary}
                />
              </View>
            ))}
          </View>
          
          <View style={styles.priceBlock}>
            <Text style={[styles.priceLabel, { color: theme.textTertiary }]}>
              from
            </Text>
            <Text style={[styles.price, { color: theme.primary }]}>
              {formatPrice(flight.totalPrice)} DZD
            </Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardPressed: {
    opacity: 0.95,
    transform: [{ scale: 0.99 }],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  airlineInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  airlineLogo: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  airlineDetails: {
    marginLeft: 12,
  },
  airlineName: {
    fontSize: 15,
    fontWeight: '600',
  },
  flightNumber: {
    fontSize: 12,
    marginTop: 2,
  },
  timesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f3f4f6',
  },
  timeBlock: {
    alignItems: 'center',
  },
  time: {
    fontSize: 22,
    fontWeight: '700',
  },
  airport: {
    fontSize: 13,
    marginTop: 4,
    fontWeight: '500',
  },
  durationBlock: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  duration: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 6,
  },
  flightLine: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  line: {
    flex: 1,
    height: 2,
    marginHorizontal: 4,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  planeIcon: {
    position: 'absolute',
    transform: [{ rotate: '90deg' }],
  },
  stopInfo: {
    fontSize: 10,
    marginTop: 4,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  amenities: {
    flexDirection: 'row',
    gap: 6,
  },
  amenityBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceBlock: {
    alignItems: 'flex-end',
  },
  priceLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
  },
});