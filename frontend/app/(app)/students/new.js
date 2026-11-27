import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Banner from '../../../src/components/Banner';
import Card from '../../../src/components/Card';
import Screen from '../../../src/components/Screen';
import StudentForm from '../../../src/components/StudentForm';
import { COLORS, SPACING, TYPOGRAPHY } from '../../../src/constants/theme';
import { useNotice } from '../../../src/contexts/NoticeContext';
import { useTheme } from '../../../src/contexts/ThemeContext';
import { describeApiError } from '../../../src/services/api';
import { createStudent } from '../../../src/services/studentService';

export default function NewStudentScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { showNotice } = useNotice();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(values) {
    setSubmitting(true);
    setError('');

    try {
      const student = await createStudent(values);
      showNotice('Student created. They can log in with their email and enrollment number as password.');
      router.replace(`/students/${student._id}`);
    } catch (nextError) {
      setError(describeApiError(nextError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <View style={styles.stack}>
        <View style={styles.heading}>
          <Text style={[styles.title, { color: colors.text }]}>New student record</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Enter the student profile details below. The server validates and normalizes every field.
          </Text>
        </View>

        {error ? (
          <Banner
            message={error}
            onDismiss={() => setError('')}
            variant="error"
          />
        ) : null}

        <Card>
          <StudentForm
            onCancel={() => router.back()}
            onSubmit={handleSubmit}
            submitLabel="Create student"
            submitting={submitting}
          />
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: SPACING.md,
  },
  heading: {
    gap: SPACING.xs,
  },
  title: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '900',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    lineHeight: 20,
  },
});
