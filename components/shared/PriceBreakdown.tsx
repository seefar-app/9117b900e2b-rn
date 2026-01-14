import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PriceBreakdown as PriceBreakdownType } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { Card } from '@/components/ui/Card';

interface PriceBreakdownProps {
  breakdown: PriceBreakdownType;
  currency?: string;
}

export function PriceBreakdown({ breakdown, currency = 'DZD' }: PriceBreakdownProps) {
  const theme = useTheme();
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-DZ').format(price);
  };
  
  const priceItems = [
    { label: 'Base Fare', value: breakdown.baseFare, icon: 'airplane-outline' },
    { label: 'Taxes & Fees', value: breakdown.taxes, icon: 'document-text-outline' },
    { label: 'Service Fee', value: breakdown.serviceFee, icon: 'shield-checkmark-outline' },
  ];
  
  if (breakdown.seatSelection > 0) {
    priceItems.push({ label: 'Seat Selection', value: breakdown.seatSelection, icon: 'grid-outline' });
  }
  
  if (breakdown.baggage > 0) {
    priceItems.push({ label: 'Extra Baggage', value: breakdown.baggage, icon: 'briefcase-outline' });
  }
  
  return (
    <Card variant="default" padding="lg">
      <View style={styles.header}>
        <Ionicons name="receipt-outline" size={20} color={theme.primary} />
        <Text style={[styles.title, { color: theme.text }]}>Price Breakdown</Text>
      </View>
      
      <View style={styles.items}>
        {priceItems.map((item, index) => (
          <View key={index} style={styles.item}>
            <View style={styles.itemLeft}>
              <Ionicons name={item.icon as any} size={18} color={theme.textTertiary} />
              <Text style={[styles.itemLabel, { color: theme.textSecondary }]}>
                {item.label}
              </Text>
            </View>
            <Text style={[styles.itemValue, { color: theme.text }]}>
              {formatPrice(item.value)} {currency}
            </Text>
          </View>
        ))}
        
        {breakdown.discount > 0 && (
          <View style={styles.item}>
            <View style={styles.itemLeft}>
              <Ionicons name="pricetag-outline" size={18} color={theme.success} />
              <Text style={[styles.itemLabel, { color: theme.success }]}>
                Discount
              </Text>
            </View>
            <Text style={[styles.itemValue, { color: theme.success }]}>
              -{formatPrice(breakdown.discount)} {currency}
            </Text>
          </View>
        )}
      </View>
      
      <View style={[styles.totalRow, { borderTopColor: theme.border }]}>
        <Text style={[styles.totalLabel, { color: theme.text }]}>Total</Text>
        <Text style={[styles.totalValue, { color: theme.primary }]}>
          {formatPrice(breakdown.total)} {currency}
        </Text>
      </View>
      
      <View style={[styles.secureNote, { backgroundColor: theme.backgroundSecondary }]}>
        <Ionicons name="lock-closed" size={14} color={theme.success} />
        <Text style={[styles.secureText, { color: theme.textSecondary }]}>
          Secure payment processing
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    marginLeft: 10,
  },
  items: {
    gap: 12,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  itemLabel: {
    fontSize: 15,
  },
  itemValue: {
    fontSize: 15,
    fontWeight: '500',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '700',
  },
  secureNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    padding: 10,
    borderRadius: 10,
    gap: 6,
  },
  secureText: {
    fontSize: 12,
    fontWeight: '500',
  },
});