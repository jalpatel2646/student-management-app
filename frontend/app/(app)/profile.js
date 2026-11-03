import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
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

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { showNotice } = useNotice();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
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
      const response = await apiRequest('/auth/profile', {
        method: 'PATCH',
        body: { name: name.trim(), email: email.trim() },
      });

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

  return (
    <Screen scroll={false}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Profile</Text>

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Account details</Text>
          {profileError ? <Banner message={profileError} onDismiss={() => setProfileError('')} variant="error" /> : null}

          <FormField label="Name" onChangeText={setName} value={name} />
          <FormField label="Email" onChangeText={setEmail} value={email} />

          <Button label="Save profile" loading={profileSubmitting} onPress={handleProfileSubmit} />
        </Card>

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Change password</Text>
          {passwordError ? <Banner message={passwordError} onDismiss={() => setPasswordError('')} variant="error" /> : null}

          <FormField label="Current password" onChangeText={setCurrentPassword} secureTextEntry value={currentPassword} />
          <FormField label="New password" onChangeText={setNewPassword} secureTextEntry value={newPassword} />

          <Button label="Change password" loading={passwordSubmitting} onPress={handlePasswordSubmit} />
        </Card>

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
