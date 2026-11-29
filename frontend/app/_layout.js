import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FONTS } from '../src/constants/theme';
import { AuthProvider } from '../src/contexts/AuthContext';
import { NoticeProvider } from '../src/contexts/NoticeContext';
import { ThemeProvider, useTheme } from '../src/contexts/ThemeContext';

function SplashOverlay({ onFinish }) {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.94)).current;
  const useNativeDriver = Platform.OS !== 'web';

  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 7,
      useNativeDriver,
    }).start();

    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 350,
        useNativeDriver,
      }).start(() => onFinish());
    }, 1400);

    return () => clearTimeout(timer);
  }, [opacity, scale, useNativeDriver, onFinish]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.splashContainer,
        { backgroundColor: colors.background, opacity },
      ]}
    >
      <Animated.View style={[styles.splashContent, { transform: [{ scale }] }]}>
        <View style={styles.splashLogoWrap}>
          <Image
            source={require('../src/assets/nexora-logo.jpg')}
            style={styles.splashLogo}
            resizeMode="contain"
          />
        </View>
        <Text style={[styles.splashTitle, { color: colors.text }]}>Nexora</Text>
        <Text style={[styles.splashSubtitle, { color: colors.primary }]}>
          Attendance Portal
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

function RootContent() {
  const { isDark } = useTheme();
  const [showSplash, setShowSplash] = useState(true);

  return (
    <View style={styles.root}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }} />
      {showSplash ? <SplashOverlay onFinish={() => setShowSplash(false)} /> : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <NoticeProvider>
            <RootContent />
          </NoticeProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  splashContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashContent: {
    alignItems: 'center',
    gap: 12,
  },
  splashLogoWrap: {
    backgroundColor: '#FAF7F2',
    borderRadius: 24,
    padding: 12,
    borderWidth: 1,
    borderColor: '#EFE9DE',
  },
  splashLogo: {
    width: 180,
    height: 110,
    borderRadius: 14,
  },
  splashTitle: {
    fontFamily: FONTS.serif,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  splashSubtitle: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});
