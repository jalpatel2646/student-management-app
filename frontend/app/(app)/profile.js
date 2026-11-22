import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Banner from '../../components/Banner';
import Button from '../../components/Button';
import Card from '../../components/Card';
import FormField from '../../components/FormField';
import Screen from '../../components/Screen';
import { COLORS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useNotice } from '../../contexts/NoticeContext';
import { describeApiError } from '../../services/api';
import { apiRequest } from '../../services/api';
import { updateProfile } from '../../services/authService';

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
      <ScrollView contentContainerStyle={styles.content}>
        {notice ? (
          <Banner message={notice.message} onDismiss={clearNotice} variant={notice.type} />
        ) : null}

        <Text style={styles.title}>Profile</Text>

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Account details</Text>
          {profileError ? <Banner message={profileError} onDismiss={() => setProfileError('')} variant="error" /> : null}

          <View style={styles.avatarRow}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarPlaceholderText}>
                  {getInitials(name || user?.name)}
                </Text>
              </View>
            )}

            <View style={styles.avatarActions}>
              <Button label="Choose photo" onPress={handlePickAvatar} variant="secondary" />
              {avatar ? (
                <Button label="Remove photo" onPress={() => setAvatar('')} variant="ghost" />
              ) : null}
            </View>
          </View>

          <FormField label="Name" onChangeText={setName} value={name} />
          <FormField label="Email" onChangeText={setEmail} value={email} />

          <Button label="Save profile" loading={profileSubmitting} onPress={handleProfileSubmit} />
        </Card>

        {user?.role !== 'student' ? (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Change password</Text>
            {passwordError ? <Banner message={passwordError} onDismiss={() => setPasswordError('')} variant="error" /> : null}

            <FormField label="Current password" onChangeText={setCurrentPassword} secureTextEntry value={currentPassword} />
            <FormField label="New password" onChangeText={setNewPassword} secureTextEntry value={newPassword} />

            <Button label="Change password" loading={passwordSubmitting} onPress={handlePasswordSubmit} />
          </Card>
        ) : null}

        <Button
          label="Sign out"
          onPress={async () => {
            await logout();
            router.replace('/login');
          }}
          variant="ghost"
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatarRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: SPACING.md,
  },
  avatarImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  avatarPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primarySoft,
  },
  avatarPlaceholderText: {
    color: COLORS.primaryDark,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '900',
  },
  avatarActions: {
    flex: 1,
    gap: SPACING.sm,
  },
  content: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  title: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '900',
  },
  card: {
    gap: SPACING.md,
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
  },
});
