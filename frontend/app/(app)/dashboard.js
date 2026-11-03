import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  Alert,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Banner from '../../components/Banner';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import LoadingState from '../../components/LoadingState';
import Screen from '../../components/Screen';
import StatCard from '../../components/StatCard';
import {
  COLORS,
  RADII,
  SPACING,
  TYPOGRAPHY,
} from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useNotice } from '../../contexts/NoticeContext';
import { describeApiError } from '../../services/api';
import { getAdminDashboardStats } from '../../services/adminDashboardService';
import { getAttendanceSummary } from '../../services/attendanceService';
import { listCourses } from '../../services/courseService';
import { getDashboardStats } from '../../services/dashboardService';
import { getTranscript } from '../../services/resultService';
import { listStudents } from '../../services/studentService';

function getInitials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function DashboardScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { notice, clearNotice } = useNotice();
  const statsRef = useRef(null);
  const [stats, setStats] = useState(null);
  const [adminStats, setAdminStats] = useState(null);
  const [studentRecord, setStudentRecord] = useState(null);
  const [studentAttendance, setStudentAttendance] = useState(null);
  const [studentTranscript, setStudentTranscript] = useState(null);
  const [facultyCourses, setFacultyCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      if (statsRef.current === null) {
        setLoading(true);
      }

      setError('');

      const tasks = [
        getDashboardStats(),
        user?.role === 'admin' ? getAdminDashboardStats() : Promise.resolve(null),
      ];

      if (user?.role === 'student') {
        tasks.push(
          listStudents({}).then((result) => result.students.find((item) => item.email === user.email) || null),
        );
      } else if (user?.role === 'faculty') {
        tasks.push(listCourses());
      }

      Promise.all(tasks)
        .then(async (results) => {
          if (!isActive) {
            return;
          }

          const [nextStats, nextAdminStats, extra] = results;
          statsRef.current = nextStats;
          setStats(nextStats);
          setAdminStats(nextAdminStats);

          if (user?.role === 'student' && extra) {
            setStudentRecord(extra);
            try {
              const [attendance, transcript] = await Promise.all([
                getAttendanceSummary(extra._id),
                getTranscript(extra._id),
              ]);
              if (isActive) {
                setStudentAttendance(attendance);
                setStudentTranscript(transcript);
              }
            } catch {
              if (isActive) {
                setStudentAttendance(null);
                setStudentTranscript(null);
              }
            }
          } else if (user?.role === 'faculty' && Array.isArray(extra)) {
            setFacultyCourses(extra.filter((course) => course.faculty?.email === user.email));
          }

          setUpdatedAt(new Date());
        })
        .catch((nextError) => {
          if (isActive) {
            setError(describeApiError(nextError));
          }
        })
        .finally(() => {
          if (isActive) {
            setLoading(false);
            setRefreshing(false);
          }
        });

      return () => {
        isActive = false;
      };
    }, [refreshKey]),
  );

  function handleRefresh() {
    setRefreshing(true);
    setRefreshKey((current) => current + 1);
  }

  function handleRetry() {
    setLoading(true);
    setRefreshKey((current) => current + 1);
  }

  function confirmLogout() {
    Alert.alert(
      'Sign out?',
      'You will need to sign in again to access student records.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign out',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/login');
          },
        },
      ],
    );
  }

  const departments = stats?.studentsByDepartment || [];
  const semesters = stats?.studentsBySemester || [];
  const maxDepartmentCount = Math.max(
    1,
    ...departments.map((item) => item.count),
  );

  return (
    <Screen
      refreshControl={(
        <RefreshControl
          colors={[COLORS.primary]}
          onRefresh={handleRefresh}
          refreshing={refreshing}
          tintColor={COLORS.primary}
        />
      )}
    >
      <View style={styles.stack}>
        <Text style={styles.title}>Dashboard</Text>
        {notice ? (
          <Banner
            message={notice.message}
            onDismiss={clearNotice}
            variant={notice.type}
          />
        ) : null}

        <Card style={styles.profileCard}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
            </View>

            <View style={styles.profileText}>
              <Text style={styles.welcome}>Signed in as</Text>
              <Text numberOfLines={1} style={styles.profileName}>
                {user?.name || 'Student user'}
              </Text>
              <Text numberOfLines={1} style={styles.profileEmail}>
                {user?.email || ''}
              </Text>
            </View>

            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{user?.role || 'student'}</Text>
            </View>
          </View>
        </Card>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>Campus overview</Text>
            <Text style={styles.sectionSubtitle}>
              Calculated from live student records.
            </Text>
          </View>

          {updatedAt ? (
            <Text style={styles.updatedText}>
              Updated {updatedAt.toLocaleTimeString()}
            </Text>
          ) : null}
        </View>

        {error ? (
          <Banner
            message={error}
            onDismiss={() => setError('')}
            variant="error"
          />
        ) : null}

        {loading && !stats ? <LoadingState message="Loading statistics..." /> : null}

        {!loading && !stats && error ? (
          <ErrorState
            message={error}
            onRetry={handleRetry}
            title="Dashboard unavailable"
          />
        ) : null}

        {stats ? (
          <>
            <View style={styles.statRow}>
              <StatCard label="Total students" value={stats.totalStudents} />
              <StatCard
                accent={COLORS.success}
                label="Departments"
                value={stats.totalDepartments}
              />
            </View>

              {user?.role === 'admin' ? (
                <Button
                  label="Manage records"
                  onPress={() => router.push('/admin')}
                  style={styles.action}
                  variant="secondary"
                />
              ) : null}

              {user?.role === 'admin' && adminStats ? (
              <Card style={styles.breakdownCard}>
                <Text style={styles.cardTitle}>Admin overview</Text>
                <Text style={styles.breakdownLabel}>
                  Users: {adminStats.totalUsers} (Admin {adminStats.usersByRole.admin}, Faculty {adminStats.usersByRole.faculty}, Student {adminStats.usersByRole.student})
                </Text>
              </Card>
            ) : null}

            {user?.role === 'faculty' ? (
              <Card style={styles.breakdownCard}>
                <Text style={styles.cardTitle}>My courses</Text>
                {facultyCourses.length === 0 ? (
                  <Text style={styles.breakdownLabel}>No assigned courses found.</Text>
                ) : (
                  facultyCourses.map((course) => (
                    <Text key={course._id} style={styles.breakdownLabel}>
                      {course.code} - {course.name}
                    </Text>
                  ))
                )}
              </Card>
            ) : null}

            {user?.role === 'student' && studentRecord ? (
              <Card style={styles.breakdownCard}>
                <Text style={styles.cardTitle}>My attendance</Text>
                {studentAttendance ? (
                  <Text style={styles.breakdownLabel}>
                    Total {studentAttendance.total} | Present {studentAttendance.present} | Absent {studentAttendance.absent} | Late {studentAttendance.late}
                  </Text>
                ) : (
                  <Text style={styles.breakdownLabel}>No attendance records yet.</Text>
                )}
              </Card>
            ) : null}

            {user?.role === 'student' && studentTranscript ? (
              <Card style={styles.breakdownCard}>
                <Text style={styles.cardTitle}>My results</Text>
                <Text style={styles.breakdownLabel}>
                  Courses: {studentTranscript.summary.totalCourses} | Average: {studentTranscript.summary.averageMarks}
                </Text>
              </Card>
            ) : null}

            <View style={styles.actions}>
              <Button
                label="View students"
                onPress={() => router.push('/students')}
                style={styles.action}
                variant="primary"
              />
              <Button
                label="Results"
                onPress={() => router.push('/results')}
                style={styles.action}
                variant="secondary"
              />
              <Button
                label="Attendance"
                onPress={() => router.push('/attendance')}
                style={styles.action}
                variant="secondary"
              />
              {user?.role === 'admin' ? (
                <Button
                  label="Add student"
                  onPress={() => router.push('/students/new')}
                  style={styles.action}
                  variant="secondary"
                />
              ) : null}
            </View>

            {stats.totalStudents === 0 ? (
              <EmptyState
                actionLabel="Add the first student"
                message="Dashboard statistics will appear after the first student record is created."
                onAction={() => router.push('/students/new')}
                title="No student records yet"
              />
            ) : (
              <>
                <Card style={styles.breakdownCard}>
                  <Text style={styles.cardTitle}>Students by department</Text>
                  <View style={styles.breakdownList}>
                    {departments.map((item) => (
                      <View key={item.department} style={styles.breakdownRow}>
                        <View style={styles.breakdownHeader}>
                          <Text numberOfLines={1} style={styles.breakdownLabel}>
                            {item.department}
                          </Text>
                          <Text style={styles.breakdownCount}>{item.count}</Text>
                        </View>
                        <View style={styles.barTrack}>
                          <View
                            style={[
                              styles.barFill,
                              { width: `${(item.count / maxDepartmentCount) * 100}%` },
                            ]}
                          />
                        </View>
                      </View>
                    ))}
                  </View>
                </Card>

                <Card style={styles.breakdownCard}>
                  <Text style={styles.cardTitle}>Students by semester</Text>
                  <View style={styles.semesterList}>
                    {semesters.map((item) => (
                      <View key={item.semester} style={styles.semesterChip}>
                        <Text style={styles.semesterLabel}>Semester {item.semester}</Text>
                        <Text style={styles.semesterCount}>{item.count}</Text>
                      </View>
                    ))}
                  </View>
                </Card>
              </>
            )}
          </>
        ) : null}

        <Button
          label="Profile"
          onPress={() => router.push('/profile')}
          variant="secondary"
        />

        <Button
          label="Sign out"
          onPress={confirmLogout}
          variant="ghost"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: SPACING.md,
  },
  title: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '900',
  },
  profileCard: {
    gap: SPACING.md,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.primaryDark,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '900',
  },
  profileText: {
    flex: 1,
    gap: 2,
  },
  welcome: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.small,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  profileName: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
  },
  profileEmail: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
  roleBadge: {
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
  },
  roleText: {
    color: COLORS.primaryDark,
    fontSize: TYPOGRAPHY.small,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '900',
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    marginTop: 2,
  },
  updatedText: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.small,
    textAlign: 'right',
  },
  statRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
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
  breakdownCard: {
    gap: SPACING.md,
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
  },
  breakdownList: {
    gap: SPACING.md,
  },
  breakdownRow: {
    gap: SPACING.xs,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  breakdownLabel: {
    flex: 1,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  breakdownCount: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '800',
  },
  barTrack: {
    height: 8,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceMuted,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
  },
  semesterList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  semesterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  semesterLabel: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  semesterCount: {
    color: COLORS.primaryDark,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '900',
  },
});
