import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  COLORS,
  LAYOUT,
  SPACING,
} from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

export default function Screen({
  children,
  scroll = true,
  refreshControl,
  contentContainerStyle,
  style,
  edges = ['left', 'right', 'bottom'],
}) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const horizontalPadding = width >= 720 ? SPACING.xl : 20;

  if (!scroll) {
    return (
      <SafeAreaView edges={edges} style={[styles.safe, { backgroundColor: colors.background }, style]}>
        <View style={[styles.frame, { paddingHorizontal: horizontalPadding }]}>
          <View style={[styles.column, styles.flex]}>{children}</View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={edges} style={[styles.safe, { backgroundColor: colors.background }, style]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: horizontalPadding },
            contentContainerStyle,
          ]}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.column}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  column: {
    width: '100%',
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: 'center',
  },
});
