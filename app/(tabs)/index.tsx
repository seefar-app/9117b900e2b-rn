import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  ImageBackground,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { format, addDays } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { useStore } from '@/store/useStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/hooks/useTheme';
import { Airport } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { FlightCard } from '@/components/shared/FlightCard';
import { FlightCardSkeleton } from '@/components/ui/Skeleton';
import { AirportSelector } from '@/components/shared/AirportSelector';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { user } = useAuthStore();
  const {
    searchParams,
    setSearchParams,
    searchFlights,
    searchResults,
    isSearching,
    selectFlight,
  } = useStore();
  
  const [refreshing, setRefreshing] = useState(false);
  const [showFromSelector, setShowFromSelector] = useState(false);
  const [showToSelector, setShowToSelector] = useState(false);
  const [activeTab, setActiveTab] = useState<'one_way' | 'round_trip'>('one_way');
  
  // Quick date options
  const dateOptions = [
    { label: 'Today', date: format(new Date(), 'yyyy-MM-dd') },
    { label: 'Tomorrow', date: format(addDays(new Date(), 1), 'yyyy-MM-dd') },
    { label: 'This Week', date: format(addDays(new Date(), 3), 'yyyy-MM-dd') },
    { label: 'Next Week', date: format(addDays(new Date(), 7), 'yyyy-MM-dd') },
  ];
  
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    if (searchParams.from && searchParams.to) {
      await searchFlights();
    }
    setRefreshing(false);
  }, [searchParams]);
  
  const handleSearch = async () => {
    if (!searchParams.from || !searchParams.to) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    
    if (!searchParams.departureDate) {
      setSearchParams({ departureDate: dateOptions[0].date });
    }
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await searchFlights();
  };
  
  const handleFlightSelect = (flightId: string) => {
    const flight = searchResults.find((f) => f.id === flightId);
    if (flight) {
      selectFlight(flight);
      router.push(`/flights/${flightId}`);
    }
  };
  
  const swapAirports = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSearchParams({
      from: searchParams.to,
      to: searchParams.from,
    });
  };
  
  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
          />
        }
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Hero Header */}
        <ImageBackground
          source={{ uri: 'https://source.unsplash.com/featured/1200x800/?airplane,golden,hour,sunset' }}
          style={styles.headerBackground}
        >
          <LinearGradient
            colors={['rgba(217, 119, 6, 0.9)', 'rgba(180, 83, 9, 0.95)', 'rgba(120, 53, 15, 1)']}
            style={[styles.headerGradient, { paddingTop: insets.top }]}
          >
            {/* Top Bar */}
            <Animated.View entering={FadeInDown.duration(600)} style={styles.topBar}>
              <View>
                <Text style={styles.greetingText}>{greeting()}</Text>
                <Text style={styles.userName}>
                  {user?.firstName || 'Traveler'} ✈️
                </Text>
              </View>
              <View style={styles.topBarRight}>
                <Pressable style={styles.notificationButton}>
                  <Ionicons name="notifications-outline" size={24} color="#fff" />
                  <View style={styles.notificationBadge} />
                </Pressable>
                <Avatar
                  source={user?.avatar}
                  name={user?.firstName}
                  size="md"
                />
              </View>
            </Animated.View>
            
            {/* Search Card */}
            <Animated.View
              entering={FadeInDown.delay(200).duration(600)}
              style={styles.searchCardWrapper}
            >
              <Card variant="default" padding="lg" style={styles.searchCard}>
                {/* Trip Type Tabs */}
                <View style={[styles.tripTabs, { backgroundColor: theme.backgroundSecondary }]}>
                  <Pressable
                    onPress={() => {
                      setActiveTab('one_way');
                      setSearchParams({ tripType: 'one_way' });
                    }}
                    style={[
                      styles.tripTab,
                      activeTab === 'one_way' && {
                        backgroundColor: theme.primary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tripTabText,
                        { color: activeTab === 'one_way' ? '#fff' : theme.textSecondary },
                      ]}
                    >
                      One Way
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setActiveTab('round_trip');
                      setSearchParams({ tripType: 'round_trip' });
                    }}
                    style={[
                      styles.tripTab,
                      activeTab === 'round_trip' && {
                        backgroundColor: theme.primary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tripTabText,
                        { color: activeTab === 'round_trip' ? '#fff' : theme.textSecondary },
                      ]}
                    >
                      Round Trip
                    </Text>
                  </Pressable>
                </View>
                
                {/* Airport Selectors */}
                <View style={styles.airportSelectors}>
                  <Pressable
                    onPress={() => setShowFromSelector(true)}
                    style={[styles.airportField, { backgroundColor: theme.backgroundSecondary }]}
                  >
                    <View style={[styles.airportIcon, { backgroundColor: `${theme.primary}20` }]}>
                      <Ionicons name="airplane-outline" size={20} color={theme.primary} style={{ transform: [{ rotate: '45deg' }] }} />
                    </View>
                    <View style={styles.airportInfo}>
                      <Text style={[styles.airportLabel, { color: theme.textTertiary }]}>From</Text>
                      {searchParams.from ? (
                        <>
                          <Text style={[styles.airportCode, { color: theme.text }]}>
                            {searchParams.from.code}
                          </Text>
                          <Text style={[styles.airportCity, { color: theme.textSecondary }]} numberOfLines={1}>
                            {searchParams.from.city}
                          </Text>
                        </>
                      ) : (
                        <Text style={[styles.airportPlaceholder, { color: theme.textTertiary }]}>
                          Select origin
                        </Text>
                      )}
                    </View>
                  </Pressable>
                  
                  <Pressable onPress={swapAirports} style={styles.swapButton}>
                    <LinearGradient
                      colors={theme.gradient.primary as [string, string, string]}
                      style={styles.swapGradient}
                    >
                      <Ionicons name="swap-vertical" size={20} color="#fff" />
                    </LinearGradient>
                  </Pressable>
                  
                  <Pressable
                    onPress={() => setShowToSelector(true)}
                    style={[styles.airportField, { backgroundColor: theme.backgroundSecondary }]}
                  >
                    <View style={[styles.airportIcon, { backgroundColor: `${theme.success}20` }]}>
                      <Ionicons name="airplane" size={20} color={theme.success} style={{ transform: [{ rotate: '45deg' }] }} />
                    </View>
                    <View style={styles.airportInfo}>
                      <Text style={[styles.airportLabel, { color: theme.textTertiary }]}>To</Text>
                      {searchParams.to ? (
                        <>
                          <Text style={[styles.airportCode, { color: theme.text }]}>
                            {searchParams.to.code}
                          </Text>
                          <Text style={[styles.airportCity, { color: theme.textSecondary }]} numberOfLines={1}>
                            {searchParams.to.city}
                          </Text>
                        </>
                      ) : (
                        <Text style={[styles.airportPlaceholder, { color: theme.textTertiary }]}>
                          Select destination
                        </Text>
                      )}
                    </View>
                  </Pressable>
                </View>
                
                {/* Date Selector */}
                <View style={styles.dateSection}>
                  <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                    <Ionicons name="calendar-outline" size={14} color={theme.textSecondary} /> Departure Date
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.dateOptions}
                  >
                    {dateOptions.map((option, index) => {
                      const isSelected = searchParams.departureDate === option.date;
                      return (
                        <Pressable
                          key={index}
                          onPress={() => {
                            Haptics.selectionAsync();
                            setSearchParams({ departureDate: option.date });
                          }}
                          style={[
                            styles.dateOption,
                            {
                              backgroundColor: isSelected
                                ? theme.primary
                                : theme.backgroundSecondary,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.dateOptionText,
                              { color: isSelected ? '#fff' : theme.textSecondary },
                            ]}
                          >
                            {option.label}
                          </Text>
                          <Text
                            style={[
                              styles.dateOptionDate,
                              { color: isSelected ? 'rgba(255,255,255,0.8)' : theme.textTertiary },
                            ]}
                          >
                            {format(new Date(option.date), 'MMM d')}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
                
                {/* Passengers */}
                <View style={styles.passengersSection}>
                  <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                    <Ionicons name="people-outline" size={14} color={theme.textSecondary} /> Passengers
                  </Text>
                  <View style={styles.passengerControls}>
                    {['Adults', 'Children', 'Infants'].map((type, index) => {
                      const key = type.toLowerCase() as 'adults' | 'children' | 'infants';
                      const count = searchParams.passengers[key];
                      
                      return (
                        <View
                          key={type}
                          style={[styles.passengerControl, { backgroundColor: theme.backgroundSecondary }]}
                        >
                          <Text style={[styles.passengerType, { color: theme.textSecondary }]}>
                            {type}
                          </Text>
                          <View style={styles.counterButtons}>
                            <Pressable
                              onPress={() => {
                                if (count > (key === 'adults' ? 1 : 0)) {
                                  Haptics.selectionAsync();
                                  setSearchParams({
                                    passengers: {
                                      ...searchParams.passengers,
                                      [key]: count - 1,
                                    },
                                  });
                                }
                              }}
                              style={[styles.counterButton, { backgroundColor: theme.card }]}
                            >
                              <Ionicons name="remove" size={16} color={theme.text} />
                            </Pressable>
                            <Text style={[styles.passengerCount, { color: theme.text }]}>
                              {count}
                            </Text>
                            <Pressable
                              onPress={() => {
                                Haptics.selectionAsync();
                                setSearchParams({
                                  passengers: {
                                    ...searchParams.passengers,
                                    [key]: count + 1,
                                  },
                                });
                              }}
                              style={[styles.counterButton, { backgroundColor: theme.primary }]}
                            >
                              <Ionicons name="add" size={16} color="#fff" />
                            </Pressable>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </View>
                
                {/* Search Button */}
                <Button
                  title="Search Flights"
                  onPress={handleSearch}
                  icon="search"
                  fullWidth
                  loading={isSearching}
                />
              </Card>
            </Animated.View>
          </LinearGradient>
        </ImageBackground>
        
        {/* Search Results */}
        {searchResults.length > 0 && (
          <View style={styles.resultsSection}>
            <View style={styles.resultHeader}>
              <Text style={[styles.resultTitle, { color: theme.text }]}>
                {searchResults.length} Flights Found
              </Text>
              <Text style={[styles.resultSubtitle, { color: theme.textSecondary }]}>
                {searchParams.from?.code} → {searchParams.to?.code}
              </Text>
            </View>
            
            {searchResults.map((flight, index) => (
              <FlightCard
                key={flight.id}
                flight={flight}
                onPress={() => handleFlightSelect(flight.id)}
                index={index}
              />
            ))}
          </View>
        )}
        
        {/* Loading Skeletons */}
        {isSearching && (
          <View style={styles.resultsSection}>
            <FlightCardSkeleton />
            <FlightCardSkeleton />
            <FlightCardSkeleton />
          </View>
        )}
        
        {/* Popular Routes */}
        {searchResults.length === 0 && !isSearching && (
          <Animated.View
            entering={FadeInDown.delay(400).duration(600)}
            style={styles.popularSection}
          >
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Popular Routes
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.popularRoutes}
            >
              {[
                { from: 'ALG', to: 'CDG', city: 'Paris', price: '28,500', image: 'paris,eiffel,tower' },
                { from: 'ALG', to: 'IST', city: 'Istanbul', price: '22,000', image: 'istanbul,mosque,blue' },
                { from: 'ALG', to: 'DXB', city: 'Dubai', price: '45,000', image: 'dubai,skyline,burj' },
                { from: 'ALG', to: 'BCN', city: 'Barcelona', price: '32,000', image: 'barcelona,sagrada,spain' },
              ].map((route, index) => (
                <Animated.View
                  key={index}
                  entering={FadeInRight.delay(index * 100).duration(400)}
                >
                  <Pressable style={styles.popularCard}>
                    <ImageBackground
                      source={{ uri: `https://source.unsplash.com/featured/400x300/?${route.image}` }}
                      style={styles.popularImage}
                      imageStyle={{ borderRadius: 16 }}
                    >
                      <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.8)']}
                        style={styles.popularGradient}
                      >
                        <Badge label={`${route.from} → ${route.to}`} variant="primary" size="sm" />
                        <Text style={styles.popularCity}>{route.city}</Text>
                        <Text style={styles.popularPrice}>from {route.price} DZD</Text>
                      </LinearGradient>
                    </ImageBackground>
                  </Pressable>
                </Animated.View>
              ))}
            </ScrollView>
          </Animated.View>
        )}
      </ScrollView>
      
      {/* Airport Selectors */}
      <AirportSelector
        visible={showFromSelector}
        onClose={() => setShowFromSelector(false)}
        onSelect={(airport) => setSearchParams({ from: airport })}
        selectedAirport={searchParams.from}
        title="Departure Airport"
      />
      
      <AirportSelector
        visible={showToSelector}
        onClose={() => setShowToSelector(false)}
        onSelect={(airport) => setSearchParams({ to: airport })}
        selectedAirport={searchParams.to}
        title="Arrival Airport"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBackground: {
    minHeight: 580,
  },
  headerGradient: {
    flex: 1,
    paddingHorizontal: 20,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  greetingText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginTop: 4,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  notificationButton: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ef4444',
    borderWidth: 2,
    borderColor: 'rgba(217, 119, 6, 0.9)',
  },
  searchCardWrapper: {
    marginTop: 20,
  },
  searchCard: {
    borderRadius: 24,
  },
  tripTabs: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },
  tripTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  tripTabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  airportSelectors: {
    marginBottom: 20,
    position: 'relative',
  },
  airportField: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  airportIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  airportInfo: {
    marginLeft: 14,
    flex: 1,
  },
  airportLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  airportCode: {
    fontSize: 20,
    fontWeight: '700',
  },
  airportCity: {
    fontSize: 13,
    marginTop: 2,
  },
  airportPlaceholder: {
    fontSize: 15,
    marginTop: 4,
  },
  swapButton: {
    position: 'absolute',
    right: 16,
    top: '50%',
    marginTop: -24,
    zIndex: 10,
  },
  swapGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  dateSection: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
  },
  dateOptions: {
    gap: 10,
  },
  dateOption: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 90,
  },
  dateOptionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  dateOptionDate: {
    fontSize: 11,
    marginTop: 2,
  },
  passengersSection: {
    marginBottom: 20,
  },
  passengerControls: {
    flexDirection: 'row',
    gap: 10,
  },
  passengerControl: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  passengerType: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 8,
  },
  counterButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  counterButton: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passengerCount: {
    fontSize: 16,
    fontWeight: '700',
    minWidth: 20,
    textAlign: 'center',
  },
  resultsSection: {
    padding: 20,
  },
  resultHeader: {
    marginBottom: 16,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  resultSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  popularSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  popularRoutes: {
    gap: 12,
    paddingRight: 20,
  },
  popularCard: {
    width: 180,
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
  },
  popularImage: {
    flex: 1,
  },
  popularGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 14,
  },
  popularCity: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginTop: 8,
  },
  popularPrice: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
});