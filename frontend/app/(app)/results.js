import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Banner from '../../src/components/Banner';
import Button from '../../src/components/Button';
import Card from '../../src/components/Card';
import EmptyState from '../../src/components/EmptyState';
import FormField from '../../src/components/FormField';
import LoadingState from '../../src/components/LoadingState';
import Screen from '../../src/components/Screen';
import SelectField from '../../src/components/SelectField';
import { COLORS, FONTS, SPACING, TYPOGRAPHY } from '../../src/constants/theme';
import { useAuth } from '../../src/contexts/AuthContext';
import { useNotice } from '../../src/contexts/NoticeContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { describeApiError } from '../../src/services/api';
import { listCourses } from '../../src/services/courseService';
import { listEnrollments } from '../../src/services/enrollmentService';
import { listStudents } from '../../src/services/studentService';
import * as resultService from '../../src/services/resultService';

const REMARK_OPTIONS = ['Excellent', 'Good', 'Average', 'Below average', 'Poor', 'Needs improvement'];

export default function ResultsScreen() {
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const { notice, clearNotice } = useNotice();
  const canRecord = user?.role === 'admin' || user?.role === 'faculty';

  const [semester, setSemester] = useState('');
  const [courseId, setCourseId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [courses, setCourses] = useState([]);
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [recordedIds, setRecordedIds] = useState([]);
  const [refreshTick, setRefreshTick] = useState(0);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);
  const [enrollmentError, setEnrollmentError] = useState('');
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
  const [allStudents, setAllStudents] = useState([]);

  const loadData = useCallback(async () => {
    try {
      const [courseResult, studentResult] = await Promise.all([
        listCourses(),
        listStudents({}),
      ]);
      setCourses(courseResult);
      const roster = studentResult.students || [];
      const userPrefix = (user?.email || '').split('@')[0].toLowerCase();
      const myStudents =
        user?.role === 'student'
          ? roster.filter(
              (student) =>
                student.email?.toLowerCase() === user?.email?.toLowerCase() ||
                student.enrollmentNumber?.toLowerCase() === userPrefix ||
                student.email?.toLowerCase().startsWith(userPrefix + '@'),
            )
          : roster;
      setAllStudents(myStudents);

      if (user?.role === 'student' && myStudents.length > 0) {
        const studentId = myStudents[0]._id;
        setTranscriptStudent(studentId);
        resultService
          .getTranscript(studentId)
          .then((nextTranscript) => setTranscript(nextTranscript))
          .catch(() => {});
      }
    } catch {
      // Keep form usable even if lookup data fails.
    }
  }, [user?.role, user?.email]);

  useEffect(() => {
    if (!courseId) {
      setEnrolledStudents([]);
      setRecordedIds([]);
      setStudentId('');
      setEnrollmentError('');
      return undefined;
    }

    let cancelled = false;
    setLoadingEnrollments(true);
    setEnrollmentError('');

    Promise.all([
      listEnrollments({ course: courseId, status: 'enrolled' }),
      resultService.listResults({ course: courseId }),
    ])
      .then(async ([{ enrollments }, recordedResponse]) => {
        if (cancelled) return;
        const students = (enrollments || [])
          .map((item) => item.student)
          .filter((student) => student && student._id);
        let uniqueStudents = Array.from(
          new Map(students.map((student) => [student._id, student])).values(),
        );

        if (semester) {
          uniqueStudents = uniqueStudents.filter(
            (student) => Number(student.semester) === Number(semester),
          );
        }

        if (uniqueStudents.length === 0 && semester) {
          try {
            const studentRes = await listStudents({ semester: Number(semester) });
            uniqueStudents = studentRes.students || [];
          } catch {
            // Keep existing uniqueStudents
          }
        }

        const alreadyRecorded = ((recordedResponse && recordedResponse.results) || [])
          .map((result) => result.student && result.student._id)
          .filter(Boolean);
        setEnrolledStudents(uniqueStudents);
        setRecordedIds(alreadyRecorded);
        setStudentId((current) =>
          uniqueStudents.some(
            (student) => student._id === current && !alreadyRecorded.includes(student._id),
          )
            ? current
            : '',
        );
      })
      .catch((nextError) => {
        if (cancelled) return;
        setEnrolledStudents([]);
        setRecordedIds([]);
        setEnrollmentError(describeApiError(nextError));
      })
      .finally(() => {
        if (!cancelled) setLoadingEnrollments(false);
      });

    return () => {
      cancelled = true;
    };
  }, [courseId, refreshTick]);

  const availableStudents = enrolledStudents.filter(
    (student) => !recordedIds.includes(student._id),
  );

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

  async function handleRecord() {
    if (!courseId || !studentId) {
      setFormError('Select a semester, subject and one of the enrolled students.');
      return;
    }

    const parsedMarks = Number(marks);
    if (marks.trim() === '' || Number.isNaN(parsedMarks) || parsedMarks < 0 || parsedMarks > 100) {
      setFormError('Marks must be a number between 0 and 100.');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await resultService.recordResult({
        student: studentId,
        course: courseId,
        marks: parsedMarks,
        remarks: remarks.trim(),
      });

      setStudentId('');
      setMarks('');
      setRemarks('');
      setRefreshTick((current) => current + 1);
      await loadResults();
    } catch (nextError) {
      setFormError(describeApiError(nextError));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTranscript() {
    setError('');

    let targetStudentId = transcriptStudent;
    if (!targetStudentId && user?.role === 'student') {
      const userPrefix = (user?.email || '').split('@')[0].toLowerCase();
      const own = allStudents.find(
        (s) =>
          s.email?.toLowerCase() === user?.email?.toLowerCase() ||
          s.enrollmentNumber?.toLowerCase() === userPrefix ||
          s.email?.toLowerCase().startsWith(userPrefix + '@'),
      );
      if (own) {
        targetStudentId = own._id;
        setTranscriptStudent(own._id);
      }
    }

    if (!targetStudentId) {
      setError('Select a student to load their transcript.');
      setTranscript(null);
      return;
    }

    try {
      const nextTranscript = await resultService.getTranscript(targetStudentId);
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

        <View style={styles.heroSection}>
          <View style={styles.eyebrowContainer}>
            <View style={[styles.eyebrowLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.eyebrowText, { color: colors.primary }]}>ACADEMIC PERFORMANCE</Text>
            <View style={[styles.eyebrowLine, { backgroundColor: colors.border }]} />
          </View>
          <Text style={[styles.headline, { color: colors.text }]}>
            Semester <Text style={[styles.headlineAccent, { color: colors.primary }]}>Results</Text>
          </Text>
          <Text style={[styles.subheadline, { color: colors.muted }]}>
            Grades, marks, and official academic transcript
          </Text>
        </View>

        {canRecord ? (
          <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Record marks</Text>
            {formError ? <Banner message={formError} onDismiss={() => setFormError('')} variant="error" /> : null}
            <SelectField
              label="Semester"
              onChange={(value) => {
                setSemester(value);
                setCourseId('');
                setStudentId('');
              }}
              options={[
                { value: '1', label: 'Semester 1' },
                { value: '2', label: 'Semester 2' },
                { value: '3', label: 'Semester 3' },
              ]}
              placeholder="Select a semester"
              required
              value={semester}
            />

            <SelectField
              disabled={!semester}
              emptyMessage={`No courses in semester ${semester} yet. Create one first.`}
              label="Subject"
              onChange={(value) => setCourseId(value)}
              options={courses
                .filter((course) => course.hasMarks !== false)
                .filter((course) => Number(course.semester) === Number(semester))
                .map((course) => ({
                  value: course._id,
                  label: `${course.name} (${course.code})`,
                }))}
              placeholder={!semester ? 'Select a semester first' : 'Select a subject'}
              required
              value={courseId}
            />

            <SelectField
              disabled={!courseId}
              emptyMessage={
                enrolledStudents.length > 0
                  ? 'All enrolled students already have marks recorded for this subject.'
                  : 'No students enrolled in this course yet.'
              }
              hint={
                courseId && !loadingEnrollments && enrolledStudents.length > 0 && availableStudents.length === 0
                  ? 'All enrolled students already have marks recorded for this subject.'
                  : undefined
              }
              label="Student"
              onChange={(value) => setStudentId(value)}
              options={availableStudents.map((student) => ({
                value: student._id,
                label: `${student.name} (${student.enrollmentNumber})`,
              }))}
              placeholder={
                !courseId
                  ? 'Select a subject first'
                  : loadingEnrollments
                    ? 'Loading enrolled students...'
                    : 'Select a student'
              }
              required
              value={studentId}
            />
            {enrollmentError ? (
              <Text style={styles.errorText}>Failed to load enrolled students: {enrollmentError}</Text>
            ) : null}

            <FormField
              keyboardType="numeric"
              label="Marks"
              onChangeText={setMarks}
              value={marks}
            />

            <Text style={[styles.fieldLabel, { color: colors.text }]}>Remarks</Text>
            <View style={styles.chipRow}>
              {REMARK_OPTIONS.map((option) => (
                <Button
                  key={option}
                  label={option}
                  onPress={() => setRemarks((current) => (current === option ? '' : option))}
                  variant={remarks === option ? 'primary' : 'secondary'}
                />
              ))}
            </View>
            <Button label="Save result" loading={submitting} onPress={handleRecord} />
          </Card>
        ) : null}

        <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>{user?.role === 'student' ? 'My results' : 'Result history'}</Text>
          {user?.role !== 'student' ? (
            <>
              <SelectField
                emptyMessage="No students yet."
                label="Student filter"
                onChange={setFilterStudent}
                options={[
                  { value: '', label: 'All students' },
                  ...allStudents.map((student) => ({
                    value: student._id,
                    label: `${student.name} (${student.enrollmentNumber})`,
                  })),
                ]}
                placeholder="All students"
                value={filterStudent}
              />
              <SelectField
                emptyMessage="No courses yet."
                label="Course filter"
                onChange={setFilterCourse}
                options={[
                  { value: '', label: 'All courses' },
                  ...courses.map((course) => ({
                    value: course._id,
                    label: `${course.name} (${course.code})`,
                  })),
                ]}
                placeholder="All courses"
                value={filterCourse}
              />
              <Button label="Apply filters" onPress={loadResults} variant="secondary" />
            </>
          ) : null}

          {loading ? <LoadingState message="Loading results..." /> : null}

          {!loading && results.length === 0 ? (
            <EmptyState
              title="No results"
              message={user?.role === 'student'
                ? 'Your marks will appear here once your teacher records them.'
                : 'No results match the selected filters.'}
            />
          ) : null}

          {!loading && results.length > 0 ? (
            <View style={styles.list}>
              {results.map((result) => (
                <View key={result._id} style={[styles.row, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>
                    {result.student?.name || 'Student'} - {result.course?.code || 'Course'}
                  </Text>
                  <Text style={[styles.rowMeta, { color: colors.muted }]}>
                    Marks: {result.marks} | Grade: {result.grade}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </Card>

        <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>{user?.role === 'student' ? 'My Transcript' : 'Transcript'}</Text>
          {user?.role !== 'student' ? (
            <SelectField
              emptyMessage="No students yet."
              label="Student"
              onChange={setTranscriptStudent}
              options={allStudents.map((student) => ({
                value: student._id,
                label: `${student.name} (${student.enrollmentNumber})`,
              }))}
              placeholder="Select a student"
              value={transcriptStudent}
            />
          ) : null}
          <Button
            label={user?.role === 'student' ? 'Reload transcript' : 'Load transcript'}
            onPress={handleTranscript}
            variant="secondary"
          />

          {transcript ? (
            <View style={styles.transcript}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>{transcript.student?.name}</Text>
              <Text style={[styles.rowMeta, { color: colors.muted }]}>
                Courses: {transcript.summary.totalCourses} | Average: {transcript.summary.averageMarks}
              </Text>
              {transcript.results.map((result) => (
                <Text key={result._id} style={[styles.rowMeta, { color: colors.muted }]}>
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
    paddingBottom: 88,
  },
  heroSection: {
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.xs,
  },
  eyebrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  eyebrowLine: {
    width: 24,
    height: 1,
    backgroundColor: COLORS.mutedText,
  },
  eyebrowText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  headline: {
    fontFamily: FONTS.serif,
    fontSize: 32,
    color: COLORS.text,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  headlineAccent: {
    fontFamily: FONTS.serif,
    fontStyle: 'italic',
    color: COLORS.primary,
  },
  subheadline: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.body,
    textAlign: 'center',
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
  fieldLabel: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: TYPOGRAPHY.caption,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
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
