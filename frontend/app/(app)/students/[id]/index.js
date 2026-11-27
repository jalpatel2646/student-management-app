import {
  Stack,
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Banner from '../../../../src/components/Banner';
import Button from '../../../../src/components/Button';
import Card from '../../../../src/components/Card';
import ErrorState from '../../../../src/components/ErrorState';
import LoadingState from '../../../../src/components/LoadingState';
import Screen from '../../../../src/components/Screen';
import {
  COLORS,
  RADII,
  SPACING,
  TYPOGRAPHY,
} from '../../../../src/constants/theme';
import { useAuth } from '../../../../src/contexts/AuthContext';
import { useNotice } from '../../../../src/contexts/NoticeContext';
import { useTheme } from '../../../../src/contexts/ThemeContext';
import { describeApiError } from '../../../../src/services/api';
import {
  deleteStudent,
  getStudentById,
} from '../../../../src/services/studentService';
import { getAttendanceSummary } from '../../../../src/services/attendanceService';

function normalizeParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

function getInitials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function formatDate(value) {
  if (!value) {
    return 'Unknown';
  }

  return new Date(value).toLocaleString();
}

function DetailRow({ label, value, colors }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[styles.detailRow, colors ? { borderBottomColor: colors.border } : null]}
    >
      <Text style={[styles.detailLabel, colors ? { color: colors.muted } : null]}>{label}</Text>
      <Text style={[styles.detailValue, colors ? { color: colors.text } : null]}>{value}</Text>
    </View>
  );
}

export default function StudentDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = normalizeParam(params.id);
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const { notice, clearNotice, showNotice } = useNotice();
  const isAdmin = user?.role === 'admin';
  const studentRef = useRef(null);
  const [student, setStudent] = useState(null);
  const [attendanceSummary, setAttendanceSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      if (studentRef.current === null) {
        setLoading(true);
      }

      setError('');

      getStudentById(id)
        .then((nextStudent) => {
          if (!isActive) {
            return;
          }

          studentRef.current = nextStudent;
          setStudent(nextStudent);

          getAttendanceSummary(id)
            .then((nextSummary) => {
              if (isActive) {
                setAttendanceSummary(nextSummary);
              }
            })
            .catch(() => {
              if (isActive) {
                setAttendanceSummary(null);
              }
            });
        })
        .catch((nextError) => {
          if (isActive) {
            if (nextError?.status === 404) {
              studentRef.current = null;
              setStudent(null);
            }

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
    }, [id, reloadKey]),
  );

  function confirmDelete() {
    if (!student) {
      return;
    }

    Alert.alert(
      'Delete student?',
      `This permanently deletes ${student.name} from the directory.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: handleDelete,
        },
      ],
    );
  }

  async function handleDelete() {
    setDeleting(true);
    setActionError('');

    try {
      await deleteStudent(id);
      showNotice('Student deleted successfully.');
      router.replace('/students');
    } catch (nextError) {
      setActionError(describeApiError(nextError));
      setDeleting(false);
    }
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: student?.name || 'Student details' }} />

      <View style={styles.stack}>
        {notice ? (
          <Banner
            message={notice.message}
            onDismiss={clearNotice}
            variant={notice.type}
          />
        ) : null}

        {actionError ? (
          <Banner
            message={actionError}
            onDismiss={() => setActionError('')}
            variant="error"
          />
        ) : null}

        {loading && !student ? <LoadingState message="Loading student..." /> : null}

        {!loading && !student && error ? (
          <ErrorState
            message={error}
            onRetry={() => setReloadKey((current) => current + 1)}
            title="Student unavailable"
          />
        ) : null}

        {student ? (
          <>
            {error ? (
              <Banner
                message={error}
                onDismiss={() => setError('')}
                variant="error"
              />
            ) : null}

            <Card style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.profileRow}>
                <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
                  <Text style={[styles.avatarText, { color: isDark ? colors.primary : colors.primaryDark }]}>{getInitials(student.name)}</Text>
                </View>

                <View style={styles.profileText}>
                  <Text style={[styles.name, { color: colors.text }]}>{student.name}</Text>
                  <Text style={[styles.enrollment, { color: colors.muted }]}>{student.enrollmentNumber}</Text>
                  <Text style={[styles.department, { color: colors.muted }]}>{student.department}</Text>
                </View>

                <View style={[styles.semesterBadge, { backgroundColor: isDark ? 'rgba(245, 184, 46, 0.15)' : colors.surfaceMuted }]}>
                  <Text style={[styles.semesterText, { color: isDark ? colors.primary : colors.primaryDark }]}>Semester {student.semester}</Text>
                </View>
              </View>
            </Card>

            <Card style={[styles.detailCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Contact information</Text>
              <DetailRow colors={colors} label="Email" value={student.email} />
              <DetailRow colors={colors} label="Phone" value={student.phone} />
              <DetailRow colors={colors} label="Department" value={student.department} />
              <DetailRow colors={colors} label="Semester" value={String(student.semester)} />
              <DetailRow colors={colors} label="Created" value={formatDate(student.createdAt)} />
              <DetailRow colors={colors} label="Last updated" value={formatDate(student.updatedAt)} />
            </Card>

            {attendanceSummary ? (
              <Card style={[styles.detailCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>Attendance summary</Text>
                <DetailRow colors={colors} label="Total" value={String(attendanceSummary.total)} />
                <DetailRow colors={colors} label="Present" value={String(attendanceSummary.present)} />
                <DetailRow colors={colors} label="Absent" value={String(attendanceSummary.absent)} />
                <DetailRow colors={colors} label="Late" value={String(attendanceSummary.late)} />
              </Card>
            ) : null}

            {isAdmin ? (
              <View style={styles.actions}>
                <Button
                  disabled={deleting}
                  label="Edit student"
                  onPress={() => router.push(`/students/${id}/edit`)}
                  style={styles.action}
                />
                <Button
                  disabled={deleting}
                  label="Delete student"
                  loading={deleting}
                  onPress={confirmDelete}
                  style={styles.action}
                  variant="danger"
                />
              </View>
            ) : null}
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
  profileCard: {
    gap: SPACING.md,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flexWrap: 'wrap',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.primaryDark,
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '900',
  },
  profileText: {
    flex: 1,
    minWidth: 160,
    gap: 2,
  },
  name: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '900',
  },
  enrollment: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  department: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
  semesterBadge: {
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  semesterText: {
    color: COLORS.primaryDark,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '800',
  },
  detailCard: {
    gap: SPACING.sm,
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
    marginBottom: SPACING.xs,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  detailLabel: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  detailValue: {
    flex: 1,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
    textAlign: 'right',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  action: {
    flex: 1,
    minWidth: 150,
  },
});
