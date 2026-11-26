import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  Image,
  RefreshControl,
  ScrollView,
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
  FONTS,
  RADII,
  SPACING,
  TYPOGRAPHY,
} from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useNotice } from '../../contexts/NoticeContext';
import { describeApiError } from '../../services/api';
import { getAdminDashboardStats } from '../../services/adminDashboardService';
import { getAttendanceSummary, listAttendance } from '../../services/attendanceService';
import { listCourses } from '../../services/courseService';
import { getDashboardStats } from '../../services/dashboardService';
import { listEnrollments } from '../../services/enrollmentService';
import { getTranscript } from '../../services/resultService';
import DonutChart from '../../components/DonutChart';
import { listStudents } from '../../services/studentService';

function getInitials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function buildAttendanceTrend(records) {
  const byMonth = new Map();

  for (const record of records || []) {
    const date = new Date(record.date);
    if (Number.isNaN(date.getTime())) {
      continue;
    }

    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const entry = byMonth.get(key) || {
      key,
      label: `${date.toLocaleString('default', { month: 'short' })} ${String(date.getFullYear()).slice(2)}`,
      total: 0,
      present: 0,
    };

    entry.total += 1;
    if (record.status === 'present' || record.status === 'late') {
      entry.present += 1;
    }

    byMonth.set(key, entry);
  }

  return [...byMonth.values()]
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(-6)
    .map((entry) => ({
      ...entry,
      rate: entry.total > 0 ? Math.round((entry.present / entry.total) * 100) : 0,
    }));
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
  const [studentAttendanceTrend, setStudentAttendanceTrend] = useState([]);
  const [studentTranscript, setStudentTranscript] = useState(null);
  const [studentEnrollments, setStudentEnrollments] = useState([]);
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
        const userPrefix = (user?.email || '').split('@')[0].toLowerCase();
        tasks.push(
          listStudents({}).then((result) => {
            const list = result?.students || [];
            return (
              list.find((item) => item.email?.toLowerCase() === user?.email?.toLowerCase()) ||
              list.find((item) => item.enrollmentNumber?.toLowerCase() === userPrefix) ||
              list.find((item) => item.email?.toLowerCase().startsWith(userPrefix + '@')) ||
              null
            );
          }),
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
              const [attendance, transcript, attendanceList, enrollmentResult] = await Promise.all([
                getAttendanceSummary(extra._id),
                getTranscript(extra._id),
                listAttendance({ student: extra._id }),
                listEnrollments({ student: extra._id }),
              ]);
              if (isActive) {
                setStudentAttendance(attendance);
                setStudentTranscript(transcript);
                setStudentAttendanceTrend(buildAttendanceTrend(attendanceList.attendance));
                setStudentEnrollments(enrollmentResult.enrollments || []);
              }
            } catch {
              if (isActive) {
                setStudentAttendance(null);
                setStudentTranscript(null);
                setStudentAttendanceTrend([]);
                setStudentEnrollments([]);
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
    }, [refreshKey, user]),
  );

  function handleRefresh() {
    setRefreshing(true);
    setRefreshKey((current) => current + 1);
  }

  function handleRetry() {
    setLoading(true);
    setRefreshKey((current) => current + 1);
  }

  const attendanceTotal = studentAttendance?.total || 0;
  const attendancePresent = studentAttendance?.present || 0;
  const attendanceRate = attendanceTotal > 0 ? Math.round((attendancePresent / attendanceTotal) * 100) : 0;
  const resultsByCourse = new Map(
    (studentTranscript?.results || []).map((result) => [result.course?._id, result]),
  );
  const subjects = (studentEnrollments || [])
    .map((enrollment) => enrollment.course)
    .filter(Boolean)
    .map((course) => ({
      ...resultsByCourse.get(course._id),
      course,
      _id: course._id,
    }))
    .sort((a, b) => (a.course.code || '').localeCompare(b.course.code || ''));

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
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Image
              source={require('../../assets/nexora-logo.jpg')}
              style={styles.brandLogo}
              resizeMode="contain"
            />
            <View>
              <Text style={styles.brand}>Nexora</Text>
              <Text style={styles.headerSubtitle}>Attendance Portal</Text>
            </View>
          </View>
          {user?.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.headerAvatarImage} />
          ) : (
            <View style={styles.headerAvatar}>
              <Text style={styles.headerAvatarText}>{getInitials(user?.name)}</Text>
            </View>
          )}
        </View>

        <Card style={styles.heroCard}>
          <Text style={styles.welcome}>Welcome back</Text>
          <Text style={styles.heroName}>{user?.name || 'Student'}</Text>
          <Text style={styles.heroEmail}>{user?.email || ''}</Text>
          <View style={styles.heroMeta}>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>{user?.role || 'student'}</Text>
            </View>
            {updatedAt ? (
              <Text style={styles.updatedText}>Updated {updatedAt.toLocaleTimeString()}</Text>
            ) : null}
          </View>
        </Card>

        {error ? (
          <Banner message={error} onDismiss={() => setError('')} variant="error" />
        ) : null}

        {loading && !stats && user?.role !== 'student' ? <LoadingState message="Loading statistics..." /> : null}

        {!loading && !stats && error && user?.role !== 'student' ? (
          <ErrorState message={error} onRetry={handleRetry} title="Dashboard unavailable" />
        ) : null}

        {user?.role === 'student' ? (
          <View style={styles.infoGrid}>
            <Card style={styles.infoCard}>
              <Text style={styles.infoLabel}>Student UID</Text>
              <Text style={styles.infoValue}>{studentRecord?.enrollmentNumber || user?.email || '—'}</Text>
            </Card>
            <Card style={styles.infoCard}>
              <Text style={styles.infoLabel}>Subjects</Text>
              <Text style={styles.infoValue}>{subjects.length}</Text>
            </Card>
          </View>
        ) : null}

        {user?.role === 'student' && !studentRecord ? (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>No student record linked</Text>
            <Text style={styles.bodyText}>
              Your account is not connected to a student record yet. Please contact your administrator.
            </Text>
          </Card>
        ) : null}

        {user?.role === 'student' && studentRecord ? (
          <Card style={styles.attendanceCard}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.cardTitle}>Semester {studentRecord.semester || 3} Attendance</Text>
                <Text style={styles.bodyText}>Overall attendance performance</Text>
              </View>
            </View>

            <View style={styles.donutRow}>
              <DonutChart
                centerLabel="attendance"
                centerValue={`${attendanceRate}%`}
                data={[
                  { label: 'Present', value: attendancePresent, color: COLORS.success },
                  { label: 'Absent', value: studentAttendance?.absent || 0, color: COLORS.danger },
                  { label: 'Late', value: studentAttendance?.late || 0, color: COLORS.warning },
                ]}
                size={150}
                thickness={18}
              />
              <View style={styles.legend}>
                {[
                  { label: 'Present', value: attendancePresent, color: COLORS.success },
                  { label: 'Absent', value: studentAttendance?.absent || 0, color: COLORS.danger },
                  { label: 'Late', value: studentAttendance?.late || 0, color: COLORS.warning },
                ].map((item) => (
                  <View key={item.label} style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                    <Text style={styles.legendLabel}>{item.label}</Text>
                    <Text style={styles.legendValue}>{item.value}</Text>
                  </View>
                ))}
                <Text style={styles.legendTotal}>{attendanceTotal} sessions total</Text>
              </View>
            </View>

            <Button label="View Full Attendance" onPress={() => router.push('/attendance')} variant="secondary" />
          </Card>
        ) : null}

        <Card style={styles.card}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.cardTitle}>Today's Schedule</Text>
              <Text style={styles.bodyText}>Classes scheduled for today</Text>
            </View>
            <Button label="View Full Timetable" onPress={() => {}} variant="ghost" />
          </View>
          <EmptyState
            message="No classes scheduled for today."
            title="No schedule available"
          />
        </Card>



        {user?.role === 'student' ? (
          <Card style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.cardTitle}>My Subjects</Text>
            <Button label="View Attendance" onPress={() => router.push('/attendance')} variant="ghost" />
          </View>

          {subjects.length === 0 ? (
            <EmptyState message="No enrolled subjects found." title="No subjects" />
          ) : (
            <View style={styles.subjectGrid}>
              {subjects.map((result) => (
                <View key={result._id} style={styles.subjectCard}>
                  <Text style={styles.subjectCode}>{result.course?.code || 'Subject'}</Text>
                  <Text style={styles.subjectName}>{result.course?.name || 'Course'}</Text>
                  <Text style={styles.subjectMeta}>
                    {result.grade ? `Grade ${result.grade}` : ''}
                    {result.marks !== undefined ? ` · ${result.marks} marks` : ''}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </Card>
        ) : null}

        {user?.role === 'admin' ? (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Admin overview</Text>
            <Text style={styles.bodyText}>
              Users: {adminStats?.totalUsers ?? 0} (Admin {adminStats?.usersByRole?.admin ?? 0}, Faculty {adminStats?.usersByRole?.faculty ?? 0}, Student {adminStats?.usersByRole?.student ?? 0})
            </Text>
            <Button label="Manage records" onPress={() => router.push('/admin')} variant="secondary" />
          </Card>
        ) : null}

        {user?.role === 'faculty' ? (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>My courses</Text>
            {facultyCourses.length === 0 ? (
              <Text style={styles.bodyText}>No assigned courses found.</Text>
            ) : (
              facultyCourses.map((course) => (
                <Text key={course._id} style={styles.bodyText}>
                  {course.code} - {course.name}
                </Text>
              ))
            )}
          </Card>
        ) : null}

        {user?.role !== 'student' ? (
          <View style={styles.actions}>
            <Button label="View students" onPress={() => router.push('/students')} style={styles.action} variant="primary" />
            <Button label="Results" onPress={() => router.push('/results')} style={styles.action} variant="secondary" />
            <Button label="Attendance" onPress={() => router.push('/attendance')} style={styles.action} variant="secondary" />
            {user?.role === 'admin' ? (
              <Button label="Add student" onPress={() => router.push('/students/new')} style={styles.action} variant="secondary" />
            ) : null}
          </View>
        ) : null}

        {user?.role !== 'student' ? (
          <Card style={styles.profileCard}>
            <View style={styles.profileRow}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
                </View>
              )}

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
        ) : null}

        {user?.role !== 'student' ? (
          <Button label="Profile" onPress={() => router.push('/profile')} variant="secondary" />
        ) : null}
        <Button label="Sign out" onPress={async () => { await logout(); router.replace('/login'); }} variant="ghost" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: SPACING.md,
    paddingBottom: 88,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandLogo: {
    width: 44,
    height: 32,
    borderRadius: 8,
  },
  brand: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '900',
  },
  headerSubtitle: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    marginTop: 2,
  },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  headerAvatarText: {
    color: COLORS.primaryDark,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '900',
  },
  heroCard: {
    gap: SPACING.sm,
  },
  welcome: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.small,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  heroName: {
    fontFamily: FONTS.serif,
    color: COLORS.text,
    fontSize: 26,
    fontWeight: '700',
  },
  heroEmail: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  heroPill: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
  },
  heroPillText: {
    color: COLORS.primaryDark,
    fontSize: TYPOGRAPHY.small,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  updatedText: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.small,
    textAlign: 'right',
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  infoCard: {
    flex: 1,
    minWidth: 100,
    gap: SPACING.xs,
  },
  infoLabel: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.small,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  infoValue: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '900',
  },
  card: {
    gap: SPACING.md,
  },
  attendanceCard: {
    gap: SPACING.md,
  },
  cardTitle: {
    fontFamily: FONTS.serif,
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '700',
  },
  bodyText: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.body,
    lineHeight: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  donutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    flexWrap: 'wrap',
  },
  legend: {
    flex: 1,
    minWidth: 150,
    gap: SPACING.sm,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendLabel: {
    flex: 1,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '600',
  },
  legendValue: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '800',
  },
  legendTotal: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    marginTop: SPACING.xs,
  },
  trendChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    minHeight: 120,
  },
  trendColumn: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  trendValue: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.small,
    fontWeight: '700',
  },
  trendTrack: {
    width: '100%',
    height: 80,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.surfaceMuted,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  trendFill: {
    width: '100%',
    borderRadius: RADII.sm,
    backgroundColor: COLORS.primary,
  },
  trendLabel: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.small,
    fontWeight: '700',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
  },
  profileAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileAvatarImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  profileAvatarText: {
    color: COLORS.primaryDark,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '900',
  },
  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  detailItem: {
    minWidth: 120,
    flex: 1,
    gap: 2,
  },
  detailLabel: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.small,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  detailValue: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '700',
  },
  subjectGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  subjectCard: {
    width: '48%',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  subjectCode: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.small,
    fontWeight: '900',
  },
  subjectName: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '800',
  },
  subjectMeta: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.small,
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
  avatarImage: {
    width: 56,
    height: 56,
    borderRadius: RADII.md,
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
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  action: {
    flex: 1,
    minWidth: 120,
  },
});
