import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';

interface SeatMapProps {
  selectedSeat: string | null;
  onSelectSeat: (seat: string, type: 'window' | 'middle' | 'aisle', price: number) => void;
}

interface Seat {
  id: string;
  type: 'window' | 'middle' | 'aisle';
  available: boolean;
  price: number;
  isPremium: boolean;
}

const generateSeats = (): Seat[][] => {
  const rows: Seat[][] = [];
  const letters = ['A', 'B', 'C', '', 'D', 'E', 'F'];
  
  for (let row = 1; row <= 30; row++) {
    const rowSeats: Seat[] = letters.map((letter, index) => {
      if (letter === '') {
        return { id: '', type: 'aisle', available: false, price: 0, isPremium: false };
      }
      
      const isPremium = row <= 5;
      const isExitRow = row === 12 || row === 13;
      const type = index === 0 || index === 6 ? 'window' : index === 1 || index === 5 ? 'middle' : 'aisle';
      
      return {
        id: `${row}${letter}`,
        type,
        available: Math.random() > 0.3,
        price: isPremium ? 3500 : isExitRow ? 2500 : type === 'window' ? 1500 : type === 'aisle' ? 1000 : 500,
        isPremium,
      };
    });
    rows.push(rowSeats);
  }
  
  return rows;
};

const seats = generateSeats();

export function SeatMap({ selectedSeat, onSelectSeat }: SeatMapProps) {
  const theme = useTheme();
  
  const handleSeatPress = (seat: Seat) => {
    if (!seat.available || !seat.id) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelectSeat(seat.id, seat.type, seat.price);
  };
  
  const getSeatColor = (seat: Seat) => {
    if (!seat.id) return 'transparent';
    if (!seat.available) return theme.backgroundSecondary;
    if (selectedSeat === seat.id) return theme.primary;
    if (seat.isPremium) return '#fbbf24';
    return theme.success;
  };
  
  return (
    <View style={styles.container}>
      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { backgroundColor: theme.success }]} />
          <Text style={[styles.legendText, { color: theme.textSecondary }]}>Available</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { backgroundColor: '#fbbf24' }]} />
          <Text style={[styles.legendText, { color: theme.textSecondary }]}>Premium</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { backgroundColor: theme.primary }]} />
          <Text style={[styles.legendText, { color: theme.textSecondary }]}>Selected</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { backgroundColor: theme.backgroundSecondary }]} />
          <Text style={[styles.legendText, { color: theme.textSecondary }]}>Taken</Text>
        </View>
      </View>
      
      {/* Plane nose */}
      <View style={styles.planeNose}>
        <Ionicons name="airplane" size={32} color={theme.textTertiary} />
      </View>
      
      {/* Seat columns header */}
      <View style={styles.columnHeader}>
        {['A', 'B', 'C', '', 'D', 'E', 'F'].map((letter, index) => (
          <View key={index} style={styles.columnLabel}>
            <Text style={[styles.columnLabelText, { color: theme.textTertiary }]}>
              {letter}
            </Text>
          </View>
        ))}
      </View>
      
      {/* Seats grid */}
      <ScrollView
        style={styles.seatsContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.seatsContent}
      >
        {seats.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            <Text style={[styles.rowNumber, { color: theme.textTertiary }]}>
              {rowIndex + 1}
            </Text>
            <View style={styles.seats}>
              {row.map((seat, seatIndex) => (
                <Pressable
                  key={seatIndex}
                  onPress={() => handleSeatPress(seat)}
                  disabled={!seat.available || !seat.id}
                  style={[
                    styles.seat,
                    {
                      backgroundColor: getSeatColor(seat),
                      opacity: !seat.id ? 0 : 1,
                    },
                  ]}
                >
                  {selectedSeat === seat.id && (
                    <Ionicons name="checkmark" size={14} color="#fff" />
                  )}
                </Pressable>
              ))}
            </View>
            <Text style={[styles.rowNumber, { color: theme.textTertiary }]}>
              {rowIndex + 1}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendBox: {
    width: 16,
    height: 16,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '500',
  },
  planeNose: {
    alignItems: 'center',
    marginBottom: 16,
    transform: [{ rotate: '0deg' }],
  },
  columnHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 32,
    marginBottom: 8,
  },
  columnLabel: {
    width: 36,
    alignItems: 'center',
  },
  columnLabelText: {
    fontSize: 12,
    fontWeight: '600',
  },
  seatsContainer: {
    maxHeight: 400,
  },
  seatsContent: {
    paddingBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  rowNumber: {
    width: 24,
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
  },
  seats: {
    flexDirection: 'row',
    gap: 6,
  },
  seat: {
    width: 30,
    height: 30,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
});