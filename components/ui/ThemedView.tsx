import { View, ViewProps } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface ThemedViewProps extends ViewProps {
  variant?: 'default' | 'secondary' | 'card';
}

export function ThemedView({ style, variant = 'default', ...props }: ThemedViewProps) {
  const theme = useTheme();
  
  const getBackgroundColor = () => {
    switch (variant) {
      case 'secondary':
        return theme.backgroundSecondary;
      case 'card':
        return theme.card;
      default:
        return theme.background;
    }
  };
  
  return (
    <View
      style={[{ backgroundColor: getBackgroundColor() }, style]}
      {...props}
    />
  );
}