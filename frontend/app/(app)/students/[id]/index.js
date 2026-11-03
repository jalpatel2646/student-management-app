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
import Banner from '../../../../components/Banner';
import Button from '../../../../components/Button';
import Card from '../../../../components/Card';
import ErrorState from '../../../../components/ErrorState';
import LoadingState from '../../../../components/LoadingState';
import Screen from '../../../../components/Screen';
import {
  COLORS,
  RADII,
  SPACING,
  TYPOGRAPHY,
} from '../../../../constants/theme';
import { useAuth } from '../../../../contexts/AuthContext';
import { useNotice } from '../../../../contexts/NoticeContext';
import { describeApiError } from '../../../../services/api';
import {
  deleteStudent,
  getStudentById,
} from '../../../../services/studentService';
import { getAttendanceSummary } from '../../../../services/attendanceService';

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

function DetailRow({ label, value }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={styles.detailRow}
    >
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

export default function StudentDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = normalizeParam(params.id);
  const { user } = useAuth();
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

            <Card style={styles.profileCard}>
              <View style={styles.profileRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{getInitials(student.name)}</Text>
                </View>

                <View style={styles.profileText}>
                  <Text style={styles.name}>{student.name}</Text>
                  <Text style={styles.enrollment}>{student.enrollmentNumber}</Text>
                  <Text style={styles.department}>{student.department}</Text>
                </View>

                <View style={styles.semesterBadge}>
                  <Text style={styles.semesterText}>Semester {student.semester}</Text>
                </View>
              </View>
            </Card>

            <Card style={styles.detailCard}>
              <Text style={styles.cardTitle}>Contact information</Text>
              <DetailRow label="Email" value={student.email} />
              <DetailRow label="Phone" value={student.phone} />
              <DetailRow label="Department" value={student.department} />
              <DetailRow label="Semester" value={String(student.semester)} />
              <DetailRow label="Created" value={formatDate(student.createdAt)} />
              <DetailRow label="Last updated" value={formatDate(student.updatedAt)} />
            </Card>

            {attendanceSummary ? (
              <Card style={styles.detailCard}>
                <Text style={styles.cardTitle}>Attendance summary</Text>
                <DetailRow label="Total" value={String(attendanceSummary.total)} />
                <DetailRow label="Present" value={String(attendanceSummary.present)} />
                <DetailRow label="Absent" value={String(attendanceSummary.absent)} />
                <DetailRow label="Late" value={String(attendanceSummary.late)} />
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
