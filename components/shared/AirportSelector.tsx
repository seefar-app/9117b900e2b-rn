import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  FlatList,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Airport } from '@/types';
import { popularAirports } from '@/constants/Airports';
import { useTheme } from '@/hooks/useTheme';

interface AirportSelectorProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (airport: Airport) => void;
  selectedAirport?: Airport | null;
  title?: string;
}

export function AirportSelector({
  visible,
  onClose,
  onSelect,
  selectedAirport,
  title = 'Select Airport',
}: AirportSelectorProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredAirports = useMemo(() => {
    if (!searchQuery.trim()) return popularAirports;
    
    const query = searchQuery.toLowerCase();
    return popularAirports.filter(
      (airport) =>
        airport.city.toLowerCase().includes(query) ||
        airport.code.toLowerCase().includes(query) ||
        airport.country.toLowerCase().includes(query) ||
        airport.name.toLowerCase().includes(query)
    );
  }, [searchQuery]);
  
  const handleSelect = (airport: Airport) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect(airport);
    setSearchQuery('');
    onClose();
  };
  
  const renderAirport = ({ item, index }: { item: Airport; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(300)}>
      <Pressable
        onPress={() => handleSelect(item)}
        style={({ pressed }) => [
          styles.airportItem,
          {
            backgroundColor: pressed ? theme.backgroundSecondary : theme.card,
            borderColor: selectedAirport?.code === item.code ? theme.primary : theme.border,
            borderWidth: selectedAirport?.code === item.code ? 2 : 1,
          },
        ]}
      >
        <View style={[styles.airportCode, { backgroundColor: theme.backgroundSecondary }]}>
          <Text style={[styles.codeText, { color: theme.primary }]}>{item.code}</Text>
        </View>
        <View style={styles.airportInfo}>
          <Text style={[styles.cityText, { color: theme.text }]}>{item.city}</Text>
          <Text style={[styles.nameText, { color: theme.textSecondary }]} numberOfLines={1}>
            {item.name}
          </Text>
        </View>
        <Text style={[styles.countryText, { color: theme.textTertiary }]}>{item.country}</Text>
      </Pressable>
    </Animated.View>
  );
  
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
          <Pressable
            onPress={onClose}
            style={[styles.closeButton, { backgroundColor: theme.backgroundSecondary }]}
          >
            <Ionicons name="close" size={24} color={theme.text} />
          </Pressable>
        </View>
        
        {/* Search */}
        <View style={[styles.searchContainer, { backgroundColor: theme.backgroundSecondary }]}>
          <Ionicons name="search" size={20} color={theme.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search city, airport, or code..."
            placeholderTextColor={theme.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={theme.textTertiary} />
            </Pressable>
          )}
        </View>
        
        {/* Airport List */}
        <FlatList
          data={filteredAirports}
          keyExtractor={(item) => item.code}
          renderItem={renderAirport}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="search-outline" size={48} color={theme.textTertiary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                No airports found
              </Text>
            </View>
          }
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    paddingHorizontal: 16,
    height: 52,
    borderRadius: 16,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  airportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
  },
  airportCode: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeText: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
  airportInfo: {
    flex: 1,
    marginLeft: 14,
  },
  cityText: {
    fontSize: 16,
    fontWeight: '600',
  },
  nameText: {
    fontSize: 13,
    marginTop: 2,
  },
  countryText: {
    fontSize: 12,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 12,
  },
});