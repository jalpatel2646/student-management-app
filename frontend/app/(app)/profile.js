import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Banner from '../../src/components/Banner';
import Button from '../../src/components/Button';
import FormField from '../../src/components/FormField';
import Screen from '../../src/components/Screen';
import { COLORS, FONTS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../../src/constants/theme';
import { useAuth } from '../../src/contexts/AuthContext';
import { useNotice } from '../../src/contexts/NoticeContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { describeApiError, apiRequest } from '../../src/services/api';
import { updateProfile } from '../../src/services/authService';

function getInitials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateUser } = useAuth();
  const { theme, isDark, colors, setTheme } = useTheme();
  const { notice, showNotice, clearNotice } = useNotice();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [profileSubmitting, setProfileSubmitting] = useState(false);
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  async function handleProfileSubmit() {
    setProfileSubmitting(true);
    setProfileError('');

    try {
      const updatedUser = await updateProfile({
        name: name.trim(),
        email: email.trim(),
        avatar,
      });
      await updateUser(updatedUser);
      showNotice('Profile updated successfully.');
    } catch (error) {
      setProfileError(describeApiError(error));
    } finally {
      setProfileSubmitting(false);
    }
  }

  async function handlePasswordSubmit() {
    setPasswordSubmitting(true);
    setPasswordError('');

    try {
      await apiRequest('/auth/password', {
        method: 'PATCH',
        body: { currentPassword, newPassword },
      });

      setCurrentPassword('');
      setNewPassword('');
      showNotice('Password changed successfully.');
    } catch (error) {
      setPasswordError(describeApiError(error));
    } finally {
      setPasswordSubmitting(false);
    }
  }

  async function handlePickAvatar() {
    setProfileError('');

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setProfileError('Photo library permission is required to choose an image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.4,
      base64: true,
    });

    if (result.canceled) {
      return;
    }

    const asset = result.assets?.[0];
    if (asset?.base64) {
      setAvatar(`data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`);
    }
  }

  return (
    <Screen scroll={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {notice ? (
          <Banner message={notice.message} onDismiss={clearNotice} variant={notice.type} />
        ) : null}

        {/* Editorial Eyebrow & Headline */}
        <View style={styles.heroSection}>
          <View style={styles.eyebrowContainer}>
            <View style={[styles.eyebrowLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.eyebrowText, { color: colors.primary }]}>ACCOUNT & PREFERENCES</Text>
            <View style={[styles.eyebrowLine, { backgroundColor: colors.border }]} />
          </View>
          <Text style={[styles.headline, { color: colors.text }]}>
            Personal <Text style={[styles.headlineAccent, { color: colors.primary }]}>Profile</Text>
          </Text>
          <Text style={[styles.subheadline, { color: colors.muted }]}>
            Manage your personal credentials, identity, and security settings.
          </Text>
        </View>

        {/* Profile Card */}
        <View style={[styles.editorialCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.cardHeaderRow}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Identity & Details</Text>
            <View style={[styles.roleChip, { backgroundColor: isDark ? 'rgba(245, 184, 46, 0.15)' : colors.primarySoft }]}>
              <Text style={[styles.roleChipText, { color: isDark ? colors.primary : colors.primaryDark }]}>
                • {user?.role?.toUpperCase() || 'USER'}
              </Text>
            </View>
          </View>

          {profileError ? (
            <Banner message={profileError} onDismiss={() => setProfileError('')} variant="error" />
          ) : null}

          {/* Avatar Section */}
          <View style={styles.avatarRow}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatarImage} />
            ) : (
              <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.avatarPlaceholderText, { color: isDark ? colors.primary : colors.primaryDark }]}>
                  {getInitials(name || user?.name)}
                </Text>
              </View>
            )}

            <View style={styles.avatarActions}>
              <Pressable
                onPress={handlePickAvatar}
                style={({ pressed }) => [styles.avatarButton, pressed && { opacity: 0.8 }]}
              >
                <Text style={[styles.avatarButtonText, { color: colors.primary }]}>Change Photo</Text>
              </Pressable>

              {avatar ? (
                <Pressable
                  onPress={() => setAvatar('')}
                  style={({ pressed }) => [styles.removePhotoButton, pressed && { opacity: 0.8 }]}
                >
                  <Text style={[styles.removePhotoText, { color: colors.danger }]}>Remove</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <FormField
            label="Full name"
            onChangeText={setName}
            placeholder="Your full name"
            value={name}
          />

          <FormField
            autoCapitalize="none"
            keyboardType="email-address"
            label="Email address"
            onChangeText={setEmail}
            placeholder="you@example.com"
            value={email}
          />

          <Button
            label="Save Changes"
            loading={profileSubmitting}
            onPress={handleProfileSubmit}
            style={styles.saveButton}
          />
        </View>

        {/* Change Password Card (Faculty & Admin) */}
        {user?.role !== 'student' ? (
          <View style={[styles.editorialCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.cardHeaderRow}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Security & Password</Text>
            </View>

            {passwordError ? (
              <Banner message={passwordError} onDismiss={() => setPasswordError('')} variant="error" />
            ) : null}

            <FormField
              label="Current password"
              onChangeText={setCurrentPassword}
              placeholder="••••••••"
              secureTextEntry
              value={currentPassword}
            />

            <FormField
              label="New password"
              onChangeText={setNewPassword}
              placeholder="••••••••"
              secureTextEntry
              value={newPassword}
            />

            <Button
              label="Update Password"
              loading={passwordSubmitting}
              onPress={handlePasswordSubmit}
              style={styles.saveButton}
            />
          </View>
        ) : null}

        {/* Appearance & Theme Selector Card */}
        <View style={[styles.editorialCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Appearance & Theme</Text>
          <Text style={[styles.themeDescription, { color: colors.muted }]}>Choose your preferred visual theme for the portal.</Text>

          <View style={styles.themeSelectorRow}>
            <Pressable
              onPress={() => setTheme('light')}
              style={[
                styles.themeCardButton,
                { backgroundColor: !isDark ? (isDark ? '#22222E' : '#F7F3EB') : (isDark ? '#16161D' : '#FAF8F4') },
                !isDark && { borderColor: colors.primary, borderWidth: 2 },
              ]}
            >
              <Text style={styles.themeCardEmoji}>☀️</Text>
              <Text style={[styles.themeCardTitle, { color: colors.text }, !isDark && { color: colors.primary, fontWeight: '800' }]}>
                Warm Editorial
              </Text>
              <Text style={[styles.themeCardSub, { color: colors.muted }]}>Parchment & Terracotta</Text>
            </Pressable>

            <Pressable
              onPress={() => setTheme('dark')}
              style={[
                styles.themeCardButton,
                { backgroundColor: isDark ? '#1C1C26' : (isDark ? '#16161D' : '#FAF8F4') },
                isDark && { borderColor: colors.primary, borderWidth: 2 },
              ]}
            >
              <Text style={styles.themeCardEmoji}>🌙</Text>
              <Text style={[styles.themeCardTitle, { color: colors.text }, isDark && { color: colors.primary, fontWeight: '800' }]}>
                Obsidian & Gold
              </Text>
              <Text style={[styles.themeCardSub, { color: colors.muted }]}>Luxury Dark Mode</Text>
            </Pressable>
          </View>
        </View>

        {/* Sign Out Card */}
        <View style={styles.signOutSection}>
          <Pressable
            onPress={async () => {
              await logout();
              router.replace('/login');
            }}
            style={({ pressed }) => [
              styles.signOutButton,
              pressed && { opacity: 0.8, backgroundColor: 'rgba(239, 68, 68, 0.2)' },
            ]}
          >
            <Text style={styles.signOutText}>Sign out of account</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: SPACING.lg,
    paddingBottom: 110,
    gap: SPACING.md,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  eyebrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  eyebrowLine: {
    width: 24,
    height: 1,
    backgroundColor: COLORS.mutedText,
    opacity: 0.5,
  },
  eyebrowText: {
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '700',
    color: COLORS.mutedText,
  },
  headline: {
    fontFamily: FONTS.serif,
    fontSize: 28,
    fontWeight: '400',
    color: COLORS.text,
    textAlign: 'center',
  },
  headlineAccent: {
    fontStyle: 'italic',
    color: COLORS.primary,
  },
  subheadline: {
    fontSize: 13,
    color: COLORS.mutedText,
    textAlign: 'center',
    marginTop: 4,
  },
  editorialCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    gap: SPACING.md,
    ...SHADOWS.card,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  cardTitle: {
    fontFamily: FONTS.serif,
    fontSize: 19,
    fontWeight: '600',
    color: COLORS.text,
  },
  themeDescription: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: -4,
  },
  themeSelectorRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  themeCardButton: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2E2E3A',
    alignItems: 'center',
    gap: 4,
  },
  themeCardEmoji: {
    fontSize: 24,
    marginBottom: 2,
  },
  themeCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  themeCardSub: {
    fontSize: 11,
    textAlign: 'center',
  },
  roleChip: {
    backgroundColor: 'rgba(245, 184, 46, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: 'rgba(245, 184, 46, 0.3)',
  },
  roleChipText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#F5B82E',
    letterSpacing: 0.5,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  avatarImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: '#F5B82E',
  },
  avatarPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(245, 184, 46, 0.15)',
    borderWidth: 2,
    borderColor: '#F5B82E',
  },
  avatarPlaceholderText: {
    color: '#F5B82E',
    fontSize: 22,
    fontWeight: '800',
  },
  avatarActions: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'center',
  },
  avatarButton: {
    backgroundColor: '#20202A',
    borderWidth: 1,
    borderColor: '#2E2E3A',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.button,
  },
  avatarButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  removePhotoButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  removePhotoText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.error,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    marginTop: SPACING.xs,
    ...SHADOWS.goldGlow,
  },
  signOutSection: {
    marginTop: SPACING.xs,
    alignItems: 'center',
  },
  signOutButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#EF4444',
  },
});
