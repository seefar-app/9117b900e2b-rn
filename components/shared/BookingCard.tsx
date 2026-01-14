import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInRight } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { format } from 'date-fns';
import { Booking } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { Badge } from '@/components/ui/Badge';

interface BookingCardProps {
  booking: Booking;
  onPress: () => void;
  index?: number;
}

export function BookingCard({ booking, onPress, index = 0 }: BookingCardProps) {
  const theme = useTheme();
  
  const getStatusVariant = () => {
    switch (booking.status) {
      case 'ticket_issued':
      case 'confirmed':
        return 'success';
      case 'pending_payment':
        return 'warning';
      case 'cancelled':
      case 'refunded':
        return 'error';
      case 'completed':
        return 'info';
      default:
        return 'default';
    }
  };
  
  const getStatusLabel = () => {
    return booking.status.replace(/_/g, ' ').toUpperCase();
  };
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-DZ').format(price);
  };
  
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };
  
  return (
    <Animated.View entering={FadeInRight.delay(index * 100).duration(400)}>
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          styles.card,
          { backgroundColor: theme.card },
          pressed && styles.cardPressed,
        ]}
      >
        {/* Header with gradient accent */}
        <LinearGradient
          colors={theme.gradient.golden as [string, string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientAccent}
        />
        
        <View style={styles.content}>
          {/* Top Row */}
          <View style={styles.topRow}>
            <View style={styles.routeInfo}>
              <Text style={[styles.route, { color: theme.text }]}>
                {booking.flight.departureAirport.code} → {booking.flight.arrivalAirport.code}
              </Text>
              <Text style={[styles.cities, { color: theme.textSecondary }]}>
                {booking.flight.departureAirport.city} to {booking.flight.arrivalAirport.city}
              </Text>
            </View>
            <Badge label={getStatusLabel()} variant={getStatusVariant()} size="sm" />
          </View>
          
          {/* Flight Details */}
          <View style={[styles.detailsRow, { borderColor: theme.borderLight }]}>
            <View style={styles.detailItem}>
              <Ionicons name="calendar-outline" size={16} color={theme.textTertiary} />
              <Text style={[styles.detailText, { color: theme.textSecondary }]}>
                {booking.departureDate}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="time-outline" size={16} color={theme.textTertiary} />
              <Text style={[styles.detailText, { color: theme.textSecondary }]}>
                {booking.flight.departureTime}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="airplane-outline" size={16} color={theme.textTertiary} />
              <Text style={[styles.detailText, { color: theme.textSecondary }]}>
                {booking.flight.airline}
              </Text>
            </View>
          </View>
          
          {/* Bottom Row */}
          <View style={styles.bottomRow}>
            <View>
              <Text style={[styles.refLabel, { color: theme.textTertiary }]}>
                Booking Reference
              </Text>
              <Text style={[styles.refValue, { color: theme.primary }]}>
                {booking.bookingReference}
              </Text>
            </View>
            <View style={styles.priceContainer}>
              <Text style={[styles.priceLabel, { color: theme.textTertiary }]}>
                Total
              </Text>
              <Text style={[styles.price, { color: theme.text }]}>
                {formatPrice(booking.totalAmount)} DZD
              </Text>
            </View>
          </View>
        </View>
        
        <View style={[styles.arrow, { backgroundColor: theme.backgroundSecondary }]}>
          <Ionicons name="chevron-forward" size={20} color={theme.textTertiary} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardPressed: {
    opacity: 0.95,
  },
  gradientAccent: {
    height: 4,
  },
  content: {
    padding: 16,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  routeInfo: {
    flex: 1,
  },
  route: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 1,
  },
  cities: {
    fontSize: 13,
    marginTop: 4,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 13,
    fontWeight: '500',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 12,
  },
  refLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  refValue: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
    letterSpacing: 1,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  priceLabel: {
    fontSize: 11,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
  },
  arrow: {
    position: 'absolute',
    right: 16,
    top: '50%',
    marginTop: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});