import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Banner from '../../components/Banner';
import Button from '../../components/Button';
import Card from '../../components/Card';
import FormField from '../../components/FormField';
import Screen from '../../components/Screen';
import { COLORS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useNotice } from '../../contexts/NoticeContext';
import { describeApiError } from '../../services/api';
import { listStudents } from '../../services/studentService';
import { markAttendance } from '../../services/attendanceService';

const STATUSES = ['present', 'absent', 'late'];

export default function AttendanceScreen() {
  const { user } = useAuth();
  const { notice, showNotice, clearNotice } = useNotice();
  const isAdminOrFaculty = user?.role === 'admin' || user?.role === 'faculty';

  const [course, setCourse] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [students, setStudents] = useState([]);
  const [statuses, setStatuses] = useState({});
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [markError, setMarkError] = useState('');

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

      showNotice('Attendance saved.');
    } catch (error) {
      setMarkError(describeApiError(error));
    } finally {
      setSubmitting(false);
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
});
