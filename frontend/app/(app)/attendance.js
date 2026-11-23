import { useEffect, useState } from 'react';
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
import { COLORS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useNotice } from '../../contexts/NoticeContext';
import { describeApiError } from '../../services/api';
import { listStudents } from '../../services/studentService';
import { listCourses } from '../../services/courseService';
import { listEnrollments } from '../../services/enrollmentService';
import SelectField from '../../components/SelectField';
import { listAttendance, markAttendance } from '../../services/attendanceService';

const STATUSES = ['present', 'absent', 'late'];

const STATUS_STYLES = {
  present: { color: COLORS.success },
  absent: { color: COLORS.danger },
  late: { color: COLORS.warning },
};

const INDUSTRY_READINESS_SUBJECTS = [
  { code: 'SU0207', name: 'Industry Readiness 01', semester: 2 },
  { code: 'SU0208', name: 'Industry Readiness 02', semester: 2 },
  { code: 'SU0209', name: 'Industry Readiness 03', semester: 2 },
  { code: 'SU0210', name: 'Industry Readiness 04', semester: 2 },
  { code: 'SU0211', name: 'Industry Readiness 05', semester: 2 },
  { code: 'SU0307', name: 'Industry Readiness 07', semester: 3 },
  { code: 'SU0308', name: 'Industry Readiness 08', semester: 3 },
];

export default function AttendanceScreen() {
  const { user } = useAuth();
  const { notice, showNotice, clearNotice } = useNotice();
  const isAdminOrFaculty = user?.role === 'admin' || user?.role === 'faculty';

  const [semester, setSemester] = useState('');
  const [course, setCourse] = useState('');
  const [courseId, setCourseId] = useState('');
  const [dayType, setDayType] = useState('working');
  const [note, setNote] = useState('');
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [students, setStudents] = useState([]);
  const [statuses, setStatuses] = useState({});
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [markError, setMarkError] = useState('');

  const [myAttendance, setMyAttendance] = useState([]);
  const [loadingMine, setLoadingMine] = useState(false);
  const [myError, setMyError] = useState('');

  const courseNameByCode = {};
  for (const item of courses) {
    courseNameByCode[item.code] = item.name;
  }
  for (const item of INDUSTRY_READINESS_SUBJECTS) {
    courseNameByCode[item.code] = item.name;
  }

  useEffect(() => {
    let cancelled = false;
    setLoadingCourses(true);

    listCourses()
      .then((result) => {
        if (!cancelled) setCourses(result || []);
      })
      .catch(() => {
        if (!cancelled) setCourses([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingCourses(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (isAdminOrFaculty) return undefined;

    // Calculate today's date in local timezone (YYYY-MM-DD)
    // This ensures the date matches what faculty used when marking attendance
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    let cancelled = false;
    setLoadingMine(true);
    setMyError('');

    // Fetch only today's attendance for the logged-in student.
    // The backend filters attendance records by the authenticated user's email
    // (student role) and by the date query parameter, so no client-side student
    // lookup is needed.
    listAttendance({ date: todayStr })
      .then((result) => {
        if (!cancelled) {
          const records = result.attendance || [];
          // Client-side safety filter: ensure we only show records from today's date
          // to handle any timezone edge cases between client and server.
          const todayRecords = records.filter((record) => {
            const recordDate = new Date(record.date);
            const recordStr = `${recordDate.getFullYear()}-${String(recordDate.getMonth() + 1).padStart(2, '0')}-${String(recordDate.getDate()).padStart(2, '0')}`;
            return recordStr === todayStr;
          });
          setMyAttendance(todayRecords);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setMyError(describeApiError(error));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingMine(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdminOrFaculty, user?.email]);

  const loadStudents = async () => {
    setLoadingStudents(true);
    setMarkError('');
    setNote('');

    if (!courseId) {
      setMarkError('Select a subject first.');
      setLoadingStudents(false);
      return;
    }

    // Check if it's a hardcoded Industry Readiness subject
    const hardcodedSubject = INDUSTRY_READINESS_SUBJECTS.find(
      (s) => s.code === courseId,
    );

    try {
      if (hardcodedSubject) {
        // For Industry Readiness subjects, load students by semester only
        const result = await listStudents({
          semester: semester ? Number(semester) : undefined,
        });
        let roster = result.students || [];

        // Specific bus students who do not attend Industry Readiness 07 and 08 on holiday days
        const IR_BUS_STUDENT_ENROLLMENTS = [
          '108929', // DANGAR SHREYANSH DHARMESHBHAI
          '108799', // KSHITIJ PANDEY
          '108757', // RAJPUT DEVISINGH JAWANSINGH
          '108725', // PATEL JAY AMITBHAI
          '108695', // PRAJAPATI VINEET BHAVESHKUMAR
          '108691', // PATEL DHARMIBAHEN MAHESHKUMAR
          '108690', // SABASANA ARYAN NARENDRAKUMAR
          '109046', // vishwa patel
          '108539', // SUTHAR ANANDKUMAR VAJARAM
          '108541', // DEVASI TRIKAM MANGILAL
          '108545', // PARAKHIYA RUTVI SUNILBHAI
          '108547', // SAKARIYA HET MAHESHBHAI
          '108564', // PATEL MAHI AMITKUMAR
          '108568', // TAJAPARA DHRUVABEN SANJAYKUMAR
          '108615', // PATEL VISHWA JAYESHKUMAR
          '108617', // PATEL ANSH HIRENBHAI
          '108650', // SHAHU RAUNAK RAMKHELAVAN
          '108649', // JANI MANAN BHAVESHBHAI
          '108658', // PATEL PRIYANSH NAYANKUMAR
          '108654', // BACHHAV PRITESH VIKRAM
        ];

        const isIR07Or08 =
          hardcodedSubject.code === 'SU0307' || hardcodedSubject.code === 'SU0308';

        if (dayType === 'holiday' && isIR07Or08) {
          // On holiday days, exclude the listed bus students from IR-07 and IR-08 only
          roster = roster.filter(
            (student) => !IR_BUS_STUDENT_ENROLLMENTS.includes(student.enrollmentNumber),
          );
          setNote(
            `Showing ${roster.length} non-bus students from semester ${semester || 'all'} for ${hardcodedSubject.name} (Holiday Day).`,
          );
        } else if (dayType === 'holiday') {
          setNote(
            `Showing ${roster.length} students from semester ${semester || 'all'} for ${hardcodedSubject.name} (Holiday Day).`,
          );
        } else {
          setNote(
            `Showing ${roster.length} students from semester ${semester || 'all'} for ${hardcodedSubject.name}.`,
          );
        }

        setStudents(roster);
        const nextStatuses = {};
        for (const student of roster) {
          nextStatuses[student._id] = 'present';
        }
        setStatuses(nextStatuses);
      } else {
        const { enrollments } = await listEnrollments({
          course: courseId,
          status: 'enrolled',
        });
        let roster = (enrollments || [])
          .map((item) => item.student)
          .filter((student) => student && student._id);
        roster = Array.from(
          new Map(roster.map((student) => [student._id, student])).values(),
        );

        if (semester) {
          roster = roster.filter(
            (student) => Number(student.semester) === Number(semester),
          );
        }

        if (dayType === 'holiday') {
          roster = roster.filter((student) => student.transport === 'bus');
          setNote(
            `Showing ${roster.length} bus students from semester ${semester || 'all'} for this subject (Holiday Day).`,
          );
        } else if (roster.length > 0) {
          setNote(
            `Showing ${roster.length} students from semester ${semester || 'all'} for this subject.`,
          );
        } else {
          const result = await listStudents({
            semester: semester ? Number(semester) : undefined,
          });
          roster = result.students || [];
          if (dayType === 'holiday') {
            roster = roster.filter((student) => student.transport === 'bus');
          }
          setNote(
            `Showing ${roster.length} students from semester ${semester || 'all'} for this subject.`,
          );
        }

        setStudents(roster);
        const nextStatuses = {};
        for (const student of roster) {
          nextStatuses[student._id] = 'present';
        }
        setStatuses(nextStatuses);
      }
    } catch (error) {
      setMarkError(describeApiError(error));
    } finally {
      setLoadingStudents(false);
    }
  };

  async function handleSubmit() {
    if (!courseId || !date.trim() || students.length === 0) {
      setMarkError('Select a subject, a date, and load at least one student.');
      return;
    }

    setSubmitting(true);
    setMarkError('');

    try {
      await markAttendance({
        course,
        date: date.trim(),
        records: students.map((student) => ({
          student: student._id,
          status: statuses[student._id] || 'present',
        })),
      });

      showNotice('Attendance saved.');
      await loadStudents();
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

            <SelectField
              label="Semester"
              onChange={(value) => {
                setSemester(value);
                setCourse('');
                setCourseId('');
                setDayType('working');
                setStudents([]);
                setNote('');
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
              label="Day Type"
              disabled={!semester}
              onChange={(value) => {
                setDayType(value);
                setCourseId('');
                setCourse('');
                setStudents([]);
                setNote('');
              }}
              options={[
                { value: 'working', label: 'Working Day' },
                { value: 'holiday', label: 'Holiday Day' },
              ]}
              placeholder={!semester ? 'Select a semester first' : 'Select day type'}
              required
              value={dayType}
            />

            <SelectField
              disabled={!semester || !dayType}
              emptyMessage={`No subjects in semester ${semester} yet.`}
              label="Subject"
              onChange={(value) => {
                const hardcoded = INDUSTRY_READINESS_SUBJECTS.find(
                  (s) => s.code === value,
                );
                if (hardcoded) {
                  setCourseId(value);
                  setCourse(hardcoded.code);
                  setStudents([]);
                  setNote('');
                  return;
                }

                setCourseId(value);
                const selected = courses.find((item) => item._id === value);
                setCourse(selected?.code || '');
                setStudents([]);
                setNote('');
              }}
              options={[
                ...(dayType === 'working'
                  ? [
                      ...courses
                        .filter((item) => Number(item.semester) === Number(semester))
                        .map((item) => ({
                          value: item._id,
                          label: `${item.name} (${item.code})`,
                        })),
                    ]
                  : []),
                ...(dayType === 'holiday'
                  ? INDUSTRY_READINESS_SUBJECTS.filter(
                      (item) =>
                        (item.code === 'SU0307' || item.code === 'SU0308') &&
                        Number(item.semester) === Number(semester),
                    ).map((item) => ({
                      value: item.code,
                      label: `${item.name} (${item.code})`,
                    }))
                  : []),
              ]}
              placeholder={!semester || !dayType ? 'Select semester and day type first' : loadingCourses ? 'Loading subjects...' : 'Select a subject'}
              required
              value={courseId}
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

            {note ? <Text style={styles.noteText}>{note}</Text> : null}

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

        {!isAdminOrFaculty ? (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Today's Attendance</Text>

            {myError ? (
              <Banner message={myError} onDismiss={() => setMyError('')} variant="error" />
            ) : null}

            {loadingMine ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.bodyText}>Loading your attendance...</Text>
              </View>
            ) : myAttendance.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  No attendance has been marked for you today.
                </Text>
              </View>
            ) : (
              <>
                <Text style={styles.todayDate}>
                  {new Date().toLocaleDateString('en-US', {
                    weekday: 'short',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </Text>
                <Text style={styles.todayCount}>
                  {myAttendance.length} lecture{myAttendance.length !== 1 ? 's' : ''} marked today
                </Text>
                <View style={styles.todayList}>
                  {myAttendance.map((record) => (
                    <View key={record._id} style={styles.todayCard}>
                      <View style={styles.todayInfo}>
                        <Text style={styles.todaySubjectCode}>
                          {courseNameByCode[record.course] || record.course || 'Course'}
                        </Text>
                        {record.markedBy ? (
                          <Text style={styles.todayFaculty}>
                            Marked by: {record.markedBy.name || 'Faculty'}
                          </Text>
                        ) : null}
                      </View>
                      <Text style={[styles.statusBadge, STATUS_STYLES[record.status]]}>
                        {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                      </Text>
                    </View>
                  ))}
                </View>
              </>
            )}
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
  bodyText: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.body,
  },
  noteText: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    fontStyle: 'italic',
  },
  summaryLine: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
  },
  groupSection: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.sm,
  },
  groupTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
    marginBottom: SPACING.sm,
  },
  recordList: {
    gap: SPACING.sm,
  },
  recordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  recordText: {
    flex: 1,
    gap: 2,
  },
  recordTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '700',
  },
  recordMeta: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
  statusBadge: {
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '800',
    textTransform: 'uppercase',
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

  /* Today's attendance styles */
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.body,
    textAlign: 'center',
  },
  todayDate: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  todayCount: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  todayList: {
    gap: SPACING.sm,
  },
  todayCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...SHADOWS.card,
  },
  todayInfo: {
    gap: SPACING.xxs,
  },
  todaySubjectCode: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '800',
  },
  todayFaculty: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
});
