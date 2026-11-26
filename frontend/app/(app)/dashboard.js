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
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useNotice } from '../../contexts/NoticeContext';
import { useTheme } from '../../contexts/ThemeContext';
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
  const { colors, isDark } = useTheme();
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
          <View>
            <Text style={[styles.brand, { color: colors.text }]}>Nexora</Text>
            <Text style={[styles.headerSubtitle, { color: colors.muted }]}>Attendance Portal</Text>
          </View>
          {user?.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.headerAvatarImage} />
          ) : (
            <View style={[styles.headerAvatar, { backgroundColor: colors.primarySoft }]}>
              <Text style={[styles.headerAvatarText, { color: isDark ? colors.primary : colors.primaryDark }]}>
                {getInitials(user?.name)}
              </Text>
            </View>
          )}
        </View>

        <Card style={[styles.heroCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.welcome, { color: colors.muted }]}>Welcome back</Text>
          <Text style={[styles.heroName, { color: colors.text }]}>{user?.name || user?.email || 'Student'}</Text>
          <Text style={[styles.heroEmail, { color: colors.muted }]}>{user?.email || ''}</Text>
          <View style={styles.heroMeta}>
            <View style={[styles.heroPill, { backgroundColor: isDark ? 'rgba(245, 184, 46, 0.15)' : colors.primarySoft }]}>
              <Text style={[styles.heroPillText, { color: isDark ? colors.primary : colors.primaryDark }]}>
                {user?.role || 'student'}
              </Text>
            </View>
            {updatedAt ? (
              <Text style={[styles.updatedText, { color: colors.muted }]}>Updated {updatedAt.toLocaleTimeString()}</Text>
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
            <Card style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Student UID</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{studentRecord?.enrollmentNumber || user?.email || '—'}</Text>
            </Card>
            <Card style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Subjects</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{subjects.length}</Text>
            </Card>
          </View>
        ) : null}

        {user?.role === 'student' && !studentRecord ? (
          <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>No student record linked</Text>
            <Text style={[styles.bodyText, { color: colors.muted }]}>
              Your account is not connected to a student record yet. Please contact your administrator.
            </Text>
          </Card>
        ) : null}

        {user?.role === 'student' && studentRecord ? (
          <>
            {/* Overall Attendance Hero Card */}
            <Card style={[styles.attendanceHeroCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.attendanceHeroRow}>
                <View style={styles.attendanceHeroLeft}>
                  <Text style={[styles.overallLabel, { color: colors.muted }]}>Overall Attendance</Text>
                  <Text style={[styles.overallRateText, { color: colors.text }]}>{attendanceRate}%</Text>
                  <View style={[styles.trendBadge, { backgroundColor: colors.pillGreen, borderColor: isDark ? 'rgba(16, 185, 129, 0.3)' : '#A3E6B4' }]}>
                    <Text style={[styles.trendBadgeText, { color: colors.pillGreenText }]}>↑ +2.5% vs last week</Text>
                  </View>
                </View>

                <DonutChart
                  centerLabel="RATE"
                  centerValue={`${attendanceRate}%`}
                  data={[
                    { label: 'Present', value: attendancePresent, color: colors.primary },
                    { label: 'Absent', value: studentAttendance?.absent || 0, color: colors.danger },
                    { label: 'Late', value: studentAttendance?.late || 0, color: colors.warning },
                  ]}
                  size={120}
                  thickness={14}
                />
              </View>
            </Card>

            {/* 3 Stat Pill Cards in a Row */}
            <View style={styles.threeStatsRow}>
              <View
                style={[
                  styles.statPillBlock,
                  {
                    backgroundColor: colors.pillGreen,
                    borderColor: isDark ? 'rgba(16, 185, 129, 0.25)' : '#A3E6B4',
                  },
                ]}
              >
                <View style={[styles.statIconGreen, { backgroundColor: colors.success }]}>
                  <Text style={[styles.statIconGreenText, { color: isDark ? '#0D0D12' : '#FFFFFF' }]}>✓</Text>
                </View>
                <Text style={[styles.statPillTitle, { color: colors.muted }]}>Present</Text>
                <Text style={[styles.statPillNum, { color: colors.text }]}>{attendancePresent}</Text>
              </View>

              <View
                style={[
                  styles.statPillBlock,
                  {
                    backgroundColor: colors.pillRed,
                    borderColor: isDark ? 'rgba(239, 68, 68, 0.25)' : '#FCA5A5',
                  },
                ]}
              >
                <View style={[styles.statIconRed, { backgroundColor: colors.danger }]}>
                  <Text style={styles.statIconRedText}>✕</Text>
                </View>
                <Text style={[styles.statPillTitle, { color: colors.muted }]}>Absent</Text>
                <Text style={[styles.statPillNum, { color: colors.text }]}>{studentAttendance?.absent || 0}</Text>
              </View>

              <View
                style={[
                  styles.statPillBlock,
                  {
                    backgroundColor: colors.pillOrange,
                    borderColor: isDark ? 'rgba(245, 158, 11, 0.25)' : '#FDE68A',
                  },
                ]}
              >
                <View style={[styles.statIconAmber, { backgroundColor: colors.warning }]}>
                  <Text style={[styles.statIconAmberText, { color: isDark ? '#0D0D12' : '#FFFFFF' }]}>◷</Text>
                </View>
                <Text style={[styles.statPillTitle, { color: colors.muted }]}>Late</Text>
                <Text style={[styles.statPillNum, { color: colors.text }]}>{studentAttendance?.late || 0}</Text>
              </View>
            </View>

            {/* Streak Trophy Card */}
            <Card style={[styles.streakCard, { backgroundColor: colors.surface, borderColor: isDark ? 'rgba(245, 184, 46, 0.25)' : colors.border }]}>
              <Text style={styles.streakEmoji}>🏆</Text>
              <View style={styles.streakInfo}>
                <Text style={[styles.streakHeading, { color: colors.primary }]}>Keep up the great work!</Text>
                <Text style={[styles.streakSub, { color: colors.muted }]}>You're on a 7-day attendance streak 🔥</Text>
              </View>
            </Card>

            {/* Quick Action Gold / Primary Pill Button */}
            <Button
              label="Mark Attendance →"
              onPress={() => router.push('/attendance')}
              style={styles.goldActionButton}
              variant="primary"
            />
          </>
        ) : null}

        <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Today's Schedule</Text>
              <Text style={[styles.bodyText, { color: colors.muted }]}>Classes scheduled for today</Text>
            </View>
            <Button label="View Full Timetable" onPress={() => {}} variant="ghost" />
          </View>
          <EmptyState
            message="No classes scheduled for today."
            title="No schedule available"
          />
        </Card>

        {user?.role === 'student' ? (
          <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>My Subjects</Text>
              <Button label="View Attendance" onPress={() => router.push('/attendance')} variant="ghost" />
            </View>

            {subjects.length === 0 ? (
              <EmptyState message="No enrolled subjects found." title="No subjects" />
            ) : (
              <View style={styles.subjectGrid}>
                {subjects.map((result) => (
                  <View key={result._id} style={[styles.subjectCard, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
                    <Text style={[styles.subjectCode, { color: colors.primary }]}>{result.course?.code || 'Subject'}</Text>
                    <Text style={[styles.subjectName, { color: colors.text }]}>{result.course?.name || 'Course'}</Text>
                    <Text style={[styles.subjectMeta, { color: colors.muted }]}>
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
          <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Admin overview</Text>
            <Text style={[styles.bodyText, { color: colors.text }]}>
              Users: {adminStats?.totalUsers ?? 0} (Admin {adminStats?.usersByRole?.admin ?? 0}, Faculty {adminStats?.usersByRole?.faculty ?? 0}, Student {adminStats?.usersByRole?.student ?? 0})
            </Text>
            <Button label="Manage records" onPress={() => router.push('/admin')} variant="secondary" />
          </Card>
        ) : null}

        {user?.role === 'faculty' ? (
          <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>My courses</Text>
            {facultyCourses.length === 0 ? (
              <Text style={[styles.bodyText, { color: colors.muted }]}>No assigned courses found.</Text>
            ) : (
              facultyCourses.map((course) => (
                <Text key={course._id} style={[styles.bodyText, { color: colors.text }]}>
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
          <Card style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.profileRow}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
              ) : (
                <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
                  <Text style={[styles.avatarText, { color: isDark ? colors.primary : colors.primaryDark }]}>
                    {getInitials(user?.name)}
                  </Text>
                </View>
              )}

              <View style={styles.profileText}>
                <Text style={[styles.welcome, { color: colors.muted }]}>Signed in as</Text>
                <Text numberOfLines={1} style={[styles.profileName, { color: colors.text }]}>
                  {user?.name || 'Student user'}
                </Text>
                <Text numberOfLines={1} style={[styles.profileEmail, { color: colors.muted }]}>
                  {user?.email || ''}
                </Text>
              </View>

              <View style={[styles.roleBadge, { backgroundColor: isDark ? 'rgba(245, 184, 46, 0.15)' : colors.surfaceMuted }]}>
                <Text style={[styles.roleText, { color: isDark ? colors.primary : colors.primaryDark }]}>{user?.role || 'student'}</Text>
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
  attendanceHeroCard: {
    padding: SPACING.lg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2A2A38',
    backgroundColor: '#181820',
  },
  attendanceHeroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  attendanceHeroLeft: {
    gap: 4,
  },
  overallLabel: {
    color: '#9E9EA7',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  overallRateText: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  trendBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.full,
    alignSelf: 'flex-start',
    marginTop: 4,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  trendBadgeText: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '800',
  },
  threeStatsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statPillBlock: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
  },
  statPillGreen: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  statPillRed: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderColor: 'rgba(239, 68, 68, 0.25)',
  },
  statPillAmber: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderColor: 'rgba(245, 158, 11, 0.25)',
  },
  statIconGreen: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIconGreenText: {
    color: '#0D0D12',
    fontSize: 13,
    fontWeight: '900',
  },
  statIconRed: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIconRedText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  statIconAmber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIconAmberText: {
    color: '#0D0D12',
    fontSize: 14,
    fontWeight: '900',
  },
  statPillTitle: {
    color: '#9E9EA7',
    fontSize: 12,
    fontWeight: '600',
  },
  statPillNum: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },
  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#181820',
    borderWidth: 1,
    borderColor: 'rgba(245, 184, 46, 0.25)',
  },
  streakEmoji: {
    fontSize: 28,
  },
  streakInfo: {
    flex: 1,
    gap: 2,
  },
  streakHeading: {
    color: '#F5B82E',
    fontSize: 14,
    fontWeight: '800',
  },
  streakSub: {
    color: '#9E9EA7',
    fontSize: 12,
  },
  goldActionButton: {
    height: 50,
    ...SHADOWS.goldGlow,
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
