import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Banner from '../../../../src/components/Banner';
import Card from '../../../../src/components/Card';
import ErrorState from '../../../../src/components/ErrorState';
import LoadingState from '../../../../src/components/LoadingState';
import Screen from '../../../../src/components/Screen';
import StudentForm from '../../../../src/components/StudentForm';
import { COLORS, SPACING, TYPOGRAPHY } from '../../../../src/constants/theme';
import { useNotice } from '../../../../src/contexts/NoticeContext';
import { useTheme } from '../../../../src/contexts/ThemeContext';
import { describeApiError } from '../../../../src/services/api';
import { getStudentById, updateStudent } from '../../../../src/services/studentService';

function normalizeParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

export default function EditStudentScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams();
  const id = normalizeParam(params.id);
  const { showNotice } = useNotice();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isActive = true;

    setLoading(true);
    setError('');

    getStudentById(id)
      .then((nextStudent) => {
        if (isActive) {
          setStudent(nextStudent);
        }
      })
      .catch((nextError) => {
        if (isActive) {
          setError(describeApiError(nextError));
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [id, reloadKey]);

  async function handleSubmit(values) {
    setSubmitting(true);
    setActionError('');

    try {
      await updateStudent(id, values);
      showNotice('Student updated successfully.');
      router.back();
    } catch (nextError) {
      setActionError(describeApiError(nextError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: student?.name || 'Edit student' }} />

      <View style={styles.stack}>
        {actionError ? (
          <Banner
            message={actionError}
            onDismiss={() => setActionError('')}
            variant="error"
          />
        ) : null}

        {loading ? <LoadingState message="Loading student..." /> : null}

        {!loading && error ? (
          <ErrorState
            message={error}
            onRetry={() => setReloadKey((current) => current + 1)}
            title="Student unavailable"
          />
        ) : null}

        {!loading && !error && student ? (
          <>
            <View style={styles.heading}>
              <Text style={[styles.title, { color: colors.text }]}>Update student details</Text>
              <Text style={[styles.subtitle, { color: colors.muted }]}>
                Changes are saved to the backend immediately after validation.
              </Text>
            </View>

            <Card>
              <StudentForm
                initialValues={student}
                onCancel={() => router.back()}
                onSubmit={handleSubmit}
                submitLabel="Save changes"
                submitting={submitting}
              />
            </Card>
          </>
        ) : null}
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
