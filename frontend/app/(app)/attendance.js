import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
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
import FormField from '../../components/FormField';
import LoadingState from '../../components/LoadingState';
import Screen from '../../components/Screen';
import { COLORS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useNotice } from '../../contexts/NoticeContext';
import { describeApiError } from '../../services/api';
import { listStudents } from '../../services/studentService';
import {
  getAttendanceSummary,
  listAttendance,
  markAttendance,
} from '../../services/attendanceService';

const STATUSES = ['present', 'absent', 'late'];

export default function AttendanceScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { notice, clearNotice } = useNotice();
  const isAdminOrFaculty = user?.role === 'admin' || user?.role === 'faculty';

  const [course, setCourse] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [students, setStudents] = useState([]);
  const [statuses, setStatuses] = useState({});
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [markError, setMarkError] = useState('');

  const [historyCourse, setHistoryCourse] = useState('');
  const [historyDate, setHistoryDate] = useState('');
  const [historyStudent, setHistoryStudent] = useState('');
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [summary, setSummary] = useState(null);

  const loadStudents = async () => {
    setLoadingStudents(true);
    setMarkError('');

    try {
      const result = await listStudents({});
      setStudents(result.students);
      const nextStatuses = {};

      for (const student of result.students) {
        nextStatuses[student._id] = 'present';
      }

      setStatuses(nextStatuses);
    } catch (error) {
      setMarkError(describeApiError(error));
    } finally {
      setLoadingStudents(false);
    }
  };

  const refreshHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError('');

    try {
      const result = await listAttendance({
        course: historyCourse.trim() || undefined,
        date: historyDate.trim() || undefined,
        student: historyStudent.trim() || undefined,
      });

      setHistory(result.attendance);
    } catch (error) {
      setHistoryError(describeApiError(error));
    } finally {
      setHistoryLoading(false);
    }
  }, [historyCourse, historyDate, historyStudent]);

  useFocusEffect(
    useCallback(() => {
      refreshHistory();
    }, [refreshHistory]),
  );

  async function handleSubmit() {
    if (!course.trim() || !date.trim() || students.length === 0) {
      setMarkError('Course, date, and at least one student are required.');
      return;
    }

    setSubmitting(true);
    setMarkError('');

    try {
      await markAttendance({
        course: course.trim(),
        date: date.trim(),
        records: students.map((student) => ({
          student: student._id,
          status: statuses[student._id] || 'present',
        })),
      });

      await refreshHistory();
    } catch (error) {
      setMarkError(describeApiError(error));
    } finally {
      setSubmitting(false);
    }
  }

  async function loadSummary(studentId) {
    try {
      const nextSummary = await getAttendanceSummary(studentId);
      setSummary(nextSummary);
    } catch (error) {
      setHistoryError(describeApiError(error));
    }
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        {notice ? (
          <Banner message={notice.message} onDismiss={clearNotice} variant={notice.type} />
        ) : null}

        <Text style={styles.title}>Attendance</Text>

        {isAdminOrFaculty ? (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Mark attendance</Text>

            {markError ? (
              <Banner message={markError} onDismiss={() => setMarkError('')} variant="error" />
            ) : null}

            <FormField
              label="Course"
              onChangeText={setCourse}
              placeholder="Computer Science"
              value={course}
            />

            <FormField
              hint="Use YYYY-MM-DD format."
              label="Date"
              onChangeText={setDate}
              placeholder="2026-11-03"
              value={date}
            />

            <Button
              label={loadingStudents ? 'Loading students...' : 'Load students'}
              loading={loadingStudents}
              onPress={loadStudents}
              variant="secondary"
            />

            {students.length > 0 ? (
              <View style={styles.studentList}>
                {students.map((student) => (
                  <View key={student._id} style={styles.studentRow}>
                    <Text style={styles.studentName}>{student.name}</Text>
                    <View style={styles.statusRow}>
                      {STATUSES.map((status) => (
                        <Button
                          key={status}
                          label={status}
                          onPress={() =>
                            setStatuses((current) => ({
                              ...current,
                              [student._id]: status,
                            }))
                          }
                          variant={statuses[student._id] === status ? 'primary' : 'secondary'}
                        />
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            <Button
              disabled={students.length === 0}
              label="Save attendance"
              loading={submitting}
              onPress={handleSubmit}
            />
          </Card>
        ) : null}

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Attendance history</Text>

          {historyError ? (
            <Banner message={historyError} onDismiss={() => setHistoryError('')} variant="error" />
          ) : null}

          <FormField
            label="Course filter"
            onChangeText={setHistoryCourse}
            placeholder="Computer Science"
            value={historyCourse}
          />

          <FormField
            hint="Use YYYY-MM-DD format."
            label="Date filter"
            onChangeText={setHistoryDate}
            placeholder="2026-11-03"
            value={historyDate}
          />

          <FormField
            label="Student ID filter"
            onChangeText={setHistoryStudent}
            placeholder="MongoDB ObjectId"
            value={historyStudent}
          />

          <Button label="Apply filters" onPress={refreshHistory} variant="secondary" />

          {historyLoading ? <LoadingState message="Loading attendance..." /> : null}

          {!historyLoading && history.length === 0 ? (
            <EmptyState
              message="No attendance records match the selected filters."
              title="No attendance yet"
            />
          ) : null}

          {!historyLoading && history.length > 0 ? (
            <View style={styles.historyList}>
              {history.map((record) => (
                <View key={record._id} style={styles.historyRow}>
                  <Text style={styles.historyName}>
                    {record.student?.name || 'Student'}
                  </Text>
                  <Text style={styles.historyMeta}>
                    {record.course} · {new Date(record.date).toISOString().slice(0, 10)} · {record.status}
                  </Text>
                  <Button
                    label="Summary"
                    onPress={() => loadSummary(record.student?._id || record.student)}
                    variant="ghost"
                  />
                </View>
              ))}
            </View>
          ) : null}

          {summary ? (
            <View style={styles.summary}>
              <Text style={styles.summaryTitle}>Attendance summary</Text>
              <Text style={styles.summaryText}>
                {summary.student?.name || 'Student'}: {summary.present} present, {summary.absent} absent, {summary.late} late ({summary.total} total)
              </Text>
            </View>
          ) : null}
        </Card>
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
  studentList: {
    gap: SPACING.md,
  },
  studentRow: {
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  studentName: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '700',
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  historyList: {
    gap: SPACING.sm,
  },
  historyRow: {
    paddingVertical: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
    gap: 2,
  },
  historyName: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '700',
  },
  historyMeta: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
  summary: {
    marginTop: SPACING.sm,
    padding: SPACING.md,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceMuted,
    gap: SPACING.xs,
  },
  summaryTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
  },
  summaryText: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
});
