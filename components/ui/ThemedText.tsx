import { Text, TextProps } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface ThemedTextProps extends TextProps {
  variant?: 'default' | 'secondary' | 'tertiary' | 'primary';
}

export function ThemedText({ style, variant = 'default', ...props }: ThemedTextProps) {
  const theme = useTheme();
  
  const getColor = () => {
    switch (variant) {
      case 'secondary':
        return theme.textSecondary;
      case 'tertiary':
        return theme.textTertiary;
      case 'primary':
        return theme.primary;
      default:
        return theme.text;
    }
  };
  
  return <Text style={[{ color: getColor() }, style]} {...props} />;
}