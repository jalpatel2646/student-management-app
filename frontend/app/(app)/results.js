import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Banner from '../../components/Banner';
import Button from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import FormField from '../../components/FormField';
import LoadingState from '../../components/LoadingState';
import Screen from '../../components/Screen';
import { COLORS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useNotice } from '../../contexts/NoticeContext';
import { describeApiError } from '../../services/api';
import { listCourses } from '../../services/courseService';
import { listStudents } from '../../services/studentService';
import * as resultService from '../../services/resultService';

export default function ResultsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { notice, clearNotice } = useNotice();
  const canRecord = user?.role === 'admin' || user?.role === 'faculty';

  const [enrollmentNumber, setEnrollmentNumber] = useState('');
  const [courseQuery, setCourseQuery] = useState('');
  const [studentId, setStudentId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [courseName, setCourseName] = useState('');
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [marks, setMarks] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [filterStudent, setFilterStudent] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [transcript, setTranscript] = useState(null);
  const [transcriptStudent, setTranscriptStudent] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [studentResult, courseResult] = await Promise.all([
        listStudents({}),
        listCourses(),
      ]);
      setStudents(studentResult.students);
      setCourses(courseResult);
    } catch {
      // Keep form usable even if lookup data fails.
    }
  }, []);

  const loadResults = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const result = await resultService.listResults({
        student: filterStudent.trim() || undefined,
        course: filterCourse.trim() || undefined,
      });
      setResults(result.results);
    } catch (nextError) {
      setError(describeApiError(nextError));
    } finally {
      setLoading(false);
    }
  }, [filterStudent, filterCourse]);

  useFocusEffect(
    useCallback(() => {
      loadData();
      loadResults();
    }, [loadData, loadResults]),
  );

  function resolveStudent(value) {
    setEnrollmentNumber(value);
    const normalized = value.trim().toUpperCase();
    const found = students.find((item) => item.enrollmentNumber.toUpperCase() === normalized);
    setStudentId(found?._id || '');
    setStudentName(found?.name || '');
  }

  function resolveCourse(value) {
    setCourseQuery(value);
    const normalized = value.trim().toLowerCase();
    const found = courses.find((item) =>
      item.name.toLowerCase() === normalized || item.code.toLowerCase() === normalized,
    );
    setCourseId(found?._id || '');
    setCourseName(found?.name || '');
  }

  async function handleRecord() {
    if (!studentId || !courseId) {
      setFormError('Select a valid student enrollment number and course name/code.');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await resultService.recordResult({
        student: studentId,
        course: courseId,
        marks: Number(marks),
        remarks: remarks.trim(),
      });

      setEnrollmentNumber('');
      setCourseQuery('');
      setStudentId('');
      setCourseId('');
      setStudentName('');
      setCourseName('');
      setMarks('');
      setRemarks('');
      await loadResults();
    } catch (nextError) {
      setFormError(describeApiError(nextError));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTranscript() {
    setError('');

    try {
      const nextTranscript = await resultService.getTranscript(transcriptStudent.trim());
      setTranscript(nextTranscript);
    } catch (nextError) {
      setError(describeApiError(nextError));
      setTranscript(null);
    }
  }

  return (
    <Screen scroll={false}>
      <ScrollView contentContainerStyle={styles.content}>
        {notice ? <Banner message={notice.message} onDismiss={clearNotice} variant={notice.type} /> : null}
        {error ? <Banner message={error} onDismiss={() => setError('')} variant="error" /> : null}

        <Text style={styles.title}>Results</Text>

        {canRecord ? (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Record marks</Text>
            {formError ? <Banner message={formError} onDismiss={() => setFormError('')} variant="error" /> : null}
            <FormField
              hint={studentName ? `Student: ${studentName}` : 'Enter enrollment number to load student.'}
              label="Student enrollment number"
              onChangeText={resolveStudent}
              value={enrollmentNumber}
            />
            <FormField
              hint={courseName ? `Course: ${courseName}` : 'Enter course name or code to load course.'}
              label="Course name or code"
              onChangeText={resolveCourse}
              value={courseQuery}
            />
            <FormField label="Marks" onChangeText={setMarks} value={marks} />
            <FormField label="Remarks" onChangeText={setRemarks} value={remarks} />
            <Button label="Save result" loading={submitting} onPress={handleRecord} />
          </Card>
        ) : null}

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Result history</Text>
          <FormField label="Student ID filter" onChangeText={setFilterStudent} value={filterStudent} />
          <FormField label="Course ID filter" onChangeText={setFilterCourse} value={filterCourse} />
          <Button label="Apply filters" onPress={loadResults} variant="secondary" />

          {loading ? <LoadingState message="Loading results..." /> : null}

          {!loading && results.length === 0 ? (
            <EmptyState title="No results" message="No results match the selected filters." />
          ) : null}

          {!loading && results.length > 0 ? (
            <View style={styles.list}>
              {results.map((result) => (
                <View key={result._id} style={styles.row}>
                  <Text style={styles.rowTitle}>
                    {result.student?.name || 'Student'} - {result.course?.code || 'Course'}
                  </Text>
                  <Text style={styles.rowMeta}>
                    Marks: {result.marks} | Grade: {result.grade}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Transcript</Text>
          <FormField label="Student ID" onChangeText={setTranscriptStudent} value={transcriptStudent} />
          <Button label="Load transcript" onPress={handleTranscript} variant="secondary" />

          {transcript ? (
            <View style={styles.transcript}>
              <Text style={styles.rowTitle}>{transcript.student?.name}</Text>
              <Text style={styles.rowMeta}>
                Courses: {transcript.summary.totalCourses} | Average: {transcript.summary.averageMarks}
              </Text>
              {transcript.results.map((result) => (
                <Text key={result._id} style={styles.rowMeta}>
                  {result.course?.code}: {result.marks} ({result.grade})
                </Text>
              ))}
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
  list: {
    gap: SPACING.sm,
  },
  row: {
    paddingVertical: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
    gap: 2,
  },
  rowTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '700',
  },
  rowMeta: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
  transcript: {
    gap: SPACING.xs,
    paddingTop: SPACING.sm,
  },
});
