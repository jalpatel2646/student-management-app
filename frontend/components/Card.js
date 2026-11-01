import { StyleSheet, View } from 'react-native';
import { COLORS, RADII, SHADOWS, SPACING } from '../constants/theme';

export default function Card({ children, style }) {
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    ...SHADOWS.card,
  },
});
