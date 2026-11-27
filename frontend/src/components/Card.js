import { StyleSheet, View } from 'react-native';
import { RADII, SPACING } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

export default function Card({ children, style }) {
  const { colors, shadows } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          ...shadows.card,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    padding: SPACING.md,
  },
});
