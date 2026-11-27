import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

export default function DonutChart({
  data,
  size = 150,
  thickness = 20,
  centerValue,
  centerLabel,
}) {
  const { colors } = useTheme();
  const total = data.reduce((sum, segment) => sum + segment.value, 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      <Svg
        height={size}
        style={styles.svg}
        viewBox={`0 0 ${size} ${size}`}
        width={size}
      >
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill="none"
          r={radius}
          stroke={colors.surfaceMuted}
          strokeWidth={thickness}
        />
        {total > 0
          ? data
            .filter((segment) => segment.value > 0)
            .map((segment) => {
              const dash = (segment.value / total) * circumference;
              const rendered = (
                <Circle
                  cx={size / 2}
                  cy={size / 2}
                  fill="none"
                  key={segment.label}
                  r={radius}
                  stroke={segment.color}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-cumulative}
                  strokeWidth={thickness}
                />
              );
              cumulative += dash;
              return rendered;
            })
          : null}
      </Svg>
      <View pointerEvents="none" style={styles.center}>
        {centerValue ? (
          <Text style={[styles.centerValue, { color: colors.text }]}>{centerValue}</Text>
        ) : null}
        {centerLabel ? (
          <Text style={[styles.centerLabel, { color: colors.muted }]}>{centerLabel}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
    transform: [{ rotate: '-90deg' }],
  },
  center: {
    alignItems: 'center',
    gap: 2,
  },
  centerValue: {
    fontSize: TYPOGRAPHY.title,
    fontWeight: '900',
  },
  centerLabel: {
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
});
