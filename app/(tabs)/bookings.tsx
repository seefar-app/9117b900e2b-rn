import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useStore } from '@/store/useStore';
import { useTheme } from '@/hooks/useTheme';
import { BookingCard } from '@/components/shared/BookingCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

type TabType = 'upcoming' | 'completed' | 'cancelled';

export default function BookingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { bookings } = useStore();
  
  const [activeTab, setActiveTab] = useState<TabType>('upcoming');
  const [refreshing, setRefreshing] = useState(false);
  
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    // Simulate refresh
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);
  
  const filteredBookings = bookings.filter((booking) => {
    switch (activeTab) {
      case 'upcoming':
        return ['pending_payment', 'confirmed', 'ticket_issued', 'checked_in'].includes(
          booking.status
        );
      case 'completed':
        return booking.status === 'completed';
      case 'cancelled':
        return ['cancelled', 'refunded'].includes(booking.status);
      default:
        return true;
    }
  });
  
  const tabs: { key: TabType; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'upcoming', label: 'Upcoming', icon: 'airplane-outline' },
    { key: 'completed', label: 'Completed', icon: 'checkmark-circle-outline' },
    { key: 'cancelled', label: 'Cancelled', icon: 'close-circle-outline' },
  ];
  
  const handleBookingPress = (bookingId: string) => {
    // Navigate to booking details
    console.log('View booking:', bookingId);
  };
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <LinearGradient
        colors={theme.gradient.primary as [string, string, string]}
        style={[styles.header, { paddingTop: insets.top + 16 }]}
      >
        <Text style={styles.headerTitle}>My Bookings</Text>
        <Text style={styles.headerSubtitle}>
          {bookings.length} total bookings
        </Text>
      </LinearGradient>
      
      {/* Tabs */}
      <View style={[styles.tabsContainer, { backgroundColor: theme.card }]}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[
                styles.tab,
                isActive && { backgroundColor: `${theme.primary}15` },
              ]}
            >
              <Ionicons
                name={tab.icon}
                size={20}
                color={isActive ? theme.primary : theme.textTertiary}
              />
              <Text
                style={[
                  styles.tabLabel,
                  { color: isActive ? theme.primary : theme.textSecondary },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
          />
        }
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 100 + insets.bottom },
        ]}
      >
        {filteredBookings.length > 0 ? (
          filteredBookings.map((booking, index) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onPress={() => handleBookingPress(booking.id)}
              index={index}
            />
          ))
        ) : (
          <Animated.View
            entering={FadeInDown.duration(600)}
            style={styles.emptyState}
          >
            <Card variant="default" padding="lg">
              <View style={styles.emptyContent}>
                <View
                  style={[
                    styles.emptyIconContainer,
                    { backgroundColor: `${theme.primary}15` },
                  ]}
                >
                  <Ionicons
                    name={
                      activeTab === 'upcoming'
                        ? 'airplane'
                        : activeTab === 'completed'
                        ? 'checkmark-done'
                        : 'close-circle'
                    }
                    size={48}
                    color={theme.primary}
                  />
                </View>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                  No {activeTab} bookings
                </Text>
                <Text style={[styles.emptyDescription, { color: theme.textSecondary }]}>
                  {activeTab === 'upcoming'
                    ? "You don't have any upcoming flights. Start planning your next adventure!"
                    : activeTab === 'completed'
                    ? "You haven't completed any trips yet."
                    : "You haven't cancelled any bookings."}
                </Text>
                {activeTab === 'upcoming' && (
                  <Button
                    title="Search Flights"
                    onPress={() => router.push('/(tabs)')}
                    icon="search"
                    variant="primary"
                  />
                )}
              </View>
            </Card>
          </Animated.View>
        )}
        
        {/* Quick Stats */}
        {bookings.length > 0 && (
          <Animated.View
            entering={FadeInDown.delay(300).duration(600)}
            style={styles.statsSection}
          >
            <Text style={[styles.statsTitle, { color: theme.text }]}>
              Your Travel Stats
            </Text>
            <View style={styles.statsGrid}>
              {[
                {
                  icon: 'airplane',
                  label: 'Flights Taken',
                  value: bookings.filter((b) => b.status === 'completed').length,
                  color: theme.primary,
                },
                {
                  icon: 'location',
                  label: 'Destinations',
                  value: new Set(bookings.map((b) => b.flight.arrivalAirport.code)).size,
                  color: theme.success,
                },
                {
                  icon: 'time',
                  label: 'Hours in Air',
                  value: Math.round(
                    bookings
                      .filter((b) => b.status === 'completed')
                      .reduce((sum, b) => sum + b.flight.duration, 0) / 60
                  ),
                  color: theme.info,
                },
              ].map((stat, index) => (
                <Card key={index} variant="default" padding="md" style={styles.statCard}>
                  <View style={[styles.statIcon, { backgroundColor: `${stat.color}15` }]}>
                    <Ionicons name={stat.icon as any} size={24} color={stat.color} />
                  </View>
                  <Text style={[styles.statValue, { color: theme.text }]}>{stat.value}</Text>
                  <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                    {stat.label}
                  </Text>
                </Card>
              ))}
            </View>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  tabsContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: -10,
    borderRadius: 16,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  scrollContent: {
    padding: 20,
  },
  emptyState: {
    marginTop: 20,
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  statsSection: {
    marginTop: 24,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
});