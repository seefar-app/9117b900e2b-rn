import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { PaymentMethod } from '@/types';
import { useTheme } from '@/hooks/useTheme';

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethod | null;
  onSelect: (method: PaymentMethod) => void;
}

interface PaymentOption {
  id: PaymentMethod;
  label: string;
  description: string;
  icon: string;
  iconFamily: 'ionicons' | 'material';
}

const paymentOptions: PaymentOption[] = [
  {
    id: 'cib_card',
    label: 'CIB Card',
    description: 'Pay with your CIB debit card',
    icon: 'card',
    iconFamily: 'ionicons',
  },
  {
    id: 'edahabia_card',
    label: 'Edahabia Card',
    description: 'Pay with Algérie Poste Edahabia',
    icon: 'credit-card',
    iconFamily: 'material',
  },
  {
    id: 'credit_card',
    label: 'Credit/Debit Card',
    description: 'Visa, Mastercard, or American Express',
    icon: 'card-outline',
    iconFamily: 'ionicons',
  },
  {
    id: 'cash_on_delivery',
    label: 'Cash Payment',
    description: 'Pay at any partner agency',
    icon: 'cash',
    iconFamily: 'ionicons',
  },
];

export function PaymentMethodSelector({
  selectedMethod,
  onSelect,
}: PaymentMethodSelectorProps) {
  const theme = useTheme();
  
  const handleSelect = (method: PaymentMethod) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect(method);
  };
  
  const renderIcon = (option: PaymentOption, isSelected: boolean) => {
    const color = isSelected ? theme.primary : theme.textTertiary;
    
    if (option.iconFamily === 'material') {
      return <MaterialCommunityIcons name={option.icon as any} size={24} color={color} />;
    }
    return <Ionicons name={option.icon as any} size={24} color={color} />;
  };
  
  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.text }]}>Payment Method</Text>
      
      <View style={styles.options}>
        {paymentOptions.map((option, index) => {
          const isSelected = selectedMethod === option.id;
          
          return (
            <Animated.View
              key={option.id}
              entering={FadeInDown.delay(index * 100).duration(300)}
            >
              <Pressable
                onPress={() => handleSelect(option.id)}
                style={[
                  styles.option,
                  {
                    backgroundColor: isSelected ? theme.backgroundSecondary : theme.card,
                    borderColor: isSelected ? theme.primary : theme.border,
                    borderWidth: isSelected ? 2 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor: isSelected
                        ? `${theme.primary}15`
                        : theme.backgroundSecondary,
                    },
                  ]}
                >
                  {renderIcon(option, isSelected)}
                </View>
                
                <View style={styles.optionInfo}>
                  <Text
                    style={[
                      styles.optionLabel,
                      { color: isSelected ? theme.primary : theme.text },
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Text style={[styles.optionDescription, { color: theme.textTertiary }]}>
                    {option.description}
                  </Text>
                </View>
                
                <View
                  style={[
                    styles.radio,
                    {
                      borderColor: isSelected ? theme.primary : theme.border,
                      backgroundColor: isSelected ? theme.primary : 'transparent',
                    },
                  ]}
                >
                  {isSelected && (
                    <Ionicons name="checkmark" size={14} color="#fff" />
                  )}
                </View>
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 16,
  },
  options: {
    gap: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionInfo: {
    flex: 1,
    marginLeft: 14,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  optionDescription: {
    fontSize: 13,
    marginTop: 2,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});