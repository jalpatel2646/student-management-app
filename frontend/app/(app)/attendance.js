import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Banner from '../../components/Banner';
import Button from '../../components/Button';
import Card from '../../components/Card';
import FormField from '../../components/FormField';
import Screen from '../../components/Screen';
import SelectField from '../../components/SelectField';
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
import { describeApiError } from '../../services/api';
import { listAttendance, markAttendance } from '../../services/attendanceService';
import { listCourses } from '../../services/courseService';
import { listEnrollments } from '../../services/enrollmentService';
import { listStudents } from '../../services/studentService';

const STATUSES = ['present', 'absent', 'late'];

const INDUSTRY_READINESS_SUBJECTS = [
  { code: 'SU0207', name: 'Industry Readiness 01', semester: 2 },
  { code: 'SU0208', name: 'Industry Readiness 02', semester: 2 },
  { code: 'SU0209', name: 'Industry Readiness 03', semester: 2 },
  { code: 'SU0210', name: 'Industry Readiness 04', semester: 2 },
  { code: 'SU0211', name: 'Industry Readiness 05', semester: 2 },
  { code: 'SU0307', name: 'Industry Readiness 07', semester: 3 },
  { code: 'SU0308', name: 'Industry Readiness 08', semester: 3 },
];

function SearchIcon({ size = 16, color = COLORS.mutedText }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </Svg>
  );
}

function SparklesIcon({ size = 16, color = COLORS.primary }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13" />
    </Svg>
  );
}

export default function AttendanceScreen() {
  const { user } = useAuth();
  const { notice, showNotice, clearNotice } = useNotice();
  const isAdminOrFaculty = user?.role === 'admin' || user?.role === 'faculty';

  const [semester, setSemester] = useState('3');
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
  const [searchQuery, setSearchQuery] = useState('');
  const [quickAiText, setQuickAiText] = useState('');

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

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    let cancelled = false;
    setLoadingMine(true);
    setMyError('');

    listAttendance({ date: todayStr })
      .then((result) => {
        if (!cancelled) {
          const records = result.attendance || [];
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

    const hardcodedSubject = INDUSTRY_READINESS_SUBJECTS.find(
      (s) => s.code === courseId,
    );

    try {
      if (hardcodedSubject) {
        const result = await listStudents({
          semester: semester ? Number(semester) : undefined,
        });
        let roster = result.students || [];

        const IR_BUS_STUDENT_ENROLLMENTS = [
          '108929', '108799', '108757', '108725', '108695', '108691',
          '108690', '109046', '108539', '108541', '108545', '108547',
          '108564', '108568', '108615', '108617', '108650', '108649',
          '108658', '108654',
        ];

        const isIR07Or08 =
          hardcodedSubject.code === 'SU0307' || hardcodedSubject.code === 'SU0308';

        if (dayType === 'holiday' && isIR07Or08) {
          roster = roster.filter(
            (student) => !IR_BUS_STUDENT_ENROLLMENTS.includes(student.enrollmentNumber),
          );
        }

        setStudents(roster);
        const nextStatuses = {};
        for (const student of roster) {
          nextStatuses[student._id] = 'present';
        }
        setStatuses(nextStatuses);
        setNote(`Showing ${roster.length} students for ${hardcodedSubject.name}.`);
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

        if (roster.length === 0) {
          const result = await listStudents({
            semester: semester ? Number(semester) : undefined,
          });
          roster = result.students || [];
        }

        setStudents(roster);
        const nextStatuses = {};
        for (const student of roster) {
          nextStatuses[student._id] = 'present';
        }
        setStatuses(nextStatuses);
        setNote(`Showing ${roster.length} students enrolled in this subject.`);
      }
    } catch (error) {
      setMarkError(describeApiError(error));
    } finally {
      setLoadingStudents(false);
    }
  };

  // Flip status between present and absent upon tapping student row (Reference Image 1)
  function handleToggleStatus(studentId) {
    setStatuses((current) => {
      const prev = current[studentId] || 'present';
      const next = prev === 'present' ? 'absent' : prev === 'absent' ? 'late' : 'present';
      return { ...current, [studentId]: next };
    });
  }

  // Quick NLP parser for "Tell the AI who's absent..."
  function handleProcessAiAbsent() {
    if (!quickAiText.trim()) return;
    const query = quickAiText.toLowerCase();
    const next = { ...statuses };
    let markedCount = 0;

    for (const student of students) {
      const nameMatch = student.name && query.includes(student.name.toLowerCase());
      const rollMatch = student.enrollmentNumber && query.includes(student.enrollmentNumber.toLowerCase());
      if (nameMatch || rollMatch) {
        next[student._id] = 'absent';
        markedCount++;
      }
    }

    setStatuses(next);
    setQuickAiText('');
    showNotice(`Marked ${markedCount} student(s) absent.`);
  }

  // Calculate counts for Reference Image 1 pills
  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;

    for (const student of students) {
      const status = statuses[student._id] || 'present';
      if (status === 'present') present++;
      else if (status === 'absent') absent++;
      else if (status === 'late') late++;
    }

    return { present, absent, late, total: students.length };
  }, [students, statuses]);

  // Filter students based on search input
  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const q = searchQuery.toLowerCase().trim();
    return students.filter(
      (s) =>
        s.name?.toLowerCase().includes(q) ||
        s.enrollmentNumber?.toLowerCase().includes(q),
    );
  }, [students, searchQuery]);

  async function handleSubmit() {
    if (!courseId || !date.trim() || students.length === 0) {
      setMarkError('Select a subject, a date, and load at least one student.');
      return;
    }

    setSubmitting(true);
    setMarkError('');

    try {
      const result = await markAttendance({
        course,
        date: date.trim(),
        records: students.map((student) => ({
          student: student._id,
          status: statuses[student._id] || 'present',
        })),
      });

      if (result?.absentAlertsSent > 0) {
        showNotice(`Attendance saved. 📱 ${result.absentAlertsSent} absence SMS alert(s) sent to parents.`);
      } else {
        showNotice('Attendance saved successfully.');
      }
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

        {/* Top Editorial Eyebrow & Headline (Exact Reference Image 1 Style) */}
        {isAdminOrFaculty ? (
          <View style={styles.heroSection}>
            <View style={styles.eyebrowContainer}>
              <View style={styles.eyebrowLine} />
              <Text style={styles.eyebrowText}>EFFORTLESS ATTENDANCE</Text>
              <View style={styles.eyebrowLine} />
            </View>
            <Text style={styles.headline}>
              Mark a whole class <Text style={styles.headlineAccent}>in seconds</Text>
            </Text>
            <Text style={styles.subheadline}>
              Tap a name to flip present or absent. That's it.
            </Text>
          </View>
        ) : (
          <View style={styles.heroSection}>
            <View style={styles.eyebrowContainer}>
              <View style={styles.eyebrowLine} />
              <Text style={styles.eyebrowText}>TODAY'S ATTENDANCE</Text>
              <View style={styles.eyebrowLine} />
            </View>
            <Text style={styles.headline}>
              My Daily <Text style={styles.headlineAccent}>Record</Text>
            </Text>
          </View>
        )}

        {/* Main Card (Matching Image 1 Container) */}
        {isAdminOrFaculty ? (
          <View style={styles.classyCard}>
            {/* Card Header with Class Chip */}
            <View style={styles.cardHeaderRow}>
              <View>
                <Text style={styles.cardHeaderTitle}>
                  {course ? `${courseNameByCode[course] || course} (${course})` : 'Classroom Attendance'}
                </Text>
                <View style={styles.tagChip}>
                  <Text style={styles.tagChipText}>• Semester {semester || '3'}</Text>
                </View>
              </View>
            </View>

            {markError ? (
              <Banner message={markError} onDismiss={() => setMarkError('')} variant="error" />
            ) : null}

            {/* Subject & Semester Selection Filters */}
            <View style={styles.filtersContainer}>
              <SelectField
                label="Semester"
                onChange={(value) => {
                  setSemester(value);
                  setCourse('');
                  setCourseId('');
                  setStudents([]);
                  setNote('');
                }}
                options={[
                  { value: '1', label: 'Semester 1' },
                  { value: '2', label: 'Semester 2' },
                  { value: '3', label: 'Semester 3' },
                ]}
                placeholder="Select semester"
                required
                value={semester}
              />

              {/* Day Type Toggle (Working Day vs. Holiday Day) */}
              <View style={styles.dayTypeContainer}>
                <Text style={styles.dayTypeLabel}>Day Type</Text>
                <View style={styles.dayTypePillsRow}>
                  <Pressable
                    onPress={() => {
                      setDayType('working');
                      setCourseId('');
                      setCourse('');
                      setStudents([]);
                      setNote('');
                    }}
                    style={[
                      styles.dayTypePill,
                      dayType === 'working' && styles.dayTypePillActiveWorking,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayTypePillText,
                        dayType === 'working' && styles.dayTypePillTextActive,
                      ]}
                    >
                      💼 Working Day
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      setDayType('holiday');
                      setCourseId('');
                      setCourse('');
                      setStudents([]);
                      setNote('');
                    }}
                    style={[
                      styles.dayTypePill,
                      dayType === 'holiday' && styles.dayTypePillActiveHoliday,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayTypePillText,
                        dayType === 'holiday' && styles.dayTypePillTextActive,
                      ]}
                    >
                      🎉 Holiday Day
                    </Text>
                  </Pressable>
                </View>
                {dayType === 'holiday' ? (
                  <Text style={styles.dayTypeHint}>
                    Holiday Mode: Industry Readiness subjects enabled. 20 bus students are automatically excluded from IR-07 & IR-08.
                  </Text>
                ) : null}
              </View>

              <SelectField
                disabled={!semester}
                label="Subject"
                onChange={(value) => {
                  setCourseId(value);
                  const selectedCourse = courses.find((item) => item._id === value);
                  const selectedIR = INDUSTRY_READINESS_SUBJECTS.find((item) => item.code === value);
                  setCourse(selectedCourse?.code || selectedIR?.code || value);
                  setStudents([]);
                  setNote('');
                }}
                options={[
                  ...courses
                    .filter((item) => Number(item.semester) === Number(semester))
                    .map((item) => ({
                      value: item._id,
                      label: `${item.name} (${item.code})`,
                    })),
                  ...(dayType === 'holiday'
                    ? INDUSTRY_READINESS_SUBJECTS
                        .filter((item) => Number(item.semester) === Number(semester))
                        .map((item) => ({
                          value: item.code,
                          label: `${item.name} (${item.code})`,
                        }))
                    : []),
                ]}
                placeholder="Select subject"
                required
                value={courseId}
              />

              <FormField
                hint="YYYY-MM-DD"
                label="Date"
                onChangeText={setDate}
                placeholder="2026-11-21"
                value={date}
              />

              <Button
                label={loadingStudents ? 'Loading roster...' : 'Load class roster'}
                loading={loadingStudents}
                onPress={loadStudents}
                variant="secondary"
              />
            </View>

            {note ? <Text style={styles.noteText}>{note}</Text> : null}

            {/* When students are loaded: Show Image 1 Counter Pills & Table */}
            {students.length > 0 ? (
              <View style={styles.rosterSection}>
                {/* Status Counters Row (Soft Green & Coral Pills from Reference Image 1) */}
                <View style={styles.countersRow}>
                  <View style={styles.counterPillsGroup}>
                    <View style={styles.presentPill}>
                      <Text style={styles.presentPillText}>• {counts.present} PRESENT</Text>
                    </View>
                    <View style={styles.absentPill}>
                      <Text style={styles.absentPillText}>• {counts.absent} ABSENT</Text>
                    </View>
                    {counts.late > 0 ? (
                      <View style={styles.latePill}>
                        <Text style={styles.latePillText}>• {counts.late} LATE</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.totalCounterText}>{counts.total} total</Text>
                </View>

                {counts.absent > 0 ? (
                  <View style={styles.smsAlertNotice}>
                    <Text style={styles.smsAlertNoticeText}>
                      📱 SMS alerts will be sent to {counts.absent} parent{counts.absent > 1 ? 's' : ''} upon saving
                    </Text>
                  </View>
                ) : null}

                {/* AI Absent Assistant Box (Matching Reference Image 1) */}
                <View style={styles.aiBox}>
                  <SparklesIcon size={16} color={COLORS.primary} />
                  <TextInput
                    placeholder="Tell the AI who's absent..."
                    placeholderTextColor={COLORS.mutedText}
                    style={styles.aiInput}
                    value={quickAiText}
                    onChangeText={setQuickAiText}
                    onSubmitEditing={handleProcessAiAbsent}
                  />
                  <Pressable
                    style={styles.processButton}
                    onPress={handleProcessAiAbsent}
                  >
                    <Text style={styles.processButtonText}>Process</Text>
                  </Pressable>
                </View>

                {/* Search Bar Input (Matching Reference Image 1) */}
                <View style={styles.searchBar}>
                  <SearchIcon size={16} color={COLORS.mutedText} />
                  <TextInput
                    placeholder="Search by name or roll"
                    placeholderTextColor={COLORS.mutedText}
                    style={styles.searchInput}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                  />
                  {searchQuery ? (
                    <Pressable onPress={() => setSearchQuery('')}>
                      <Text style={styles.clearSearchText}>✕</Text>
                    </Pressable>
                  ) : null}
                </View>

                {/* Student Table Header (# | NAME | ROLL) */}
                <View style={styles.tableHeaderRow}>
                  <Text style={styles.thIndex}>#</Text>
                  <Text style={styles.thName}>NAME</Text>
                  <Text style={styles.thRoll}>ROLL</Text>
                </View>

                {/* Student List Rows (Interactive Soft Mint Green when Present!) */}
                <View style={styles.tableBody}>
                  {filteredStudents.map((student, index) => {
                    const status = statuses[student._id] || 'present';
                    const isPresent = status === 'present';
                    const isAbsent = status === 'absent';
                    const isLate = status === 'late';

                    return (
                      <Pressable
                        key={student._id}
                        onPress={() => handleToggleStatus(student._id)}
                        style={({ pressed }) => [
                          styles.studentTableRow,
                          isPresent && styles.rowPresent,
                          isAbsent && styles.rowAbsent,
                          isLate && styles.rowLate,
                          pressed && { opacity: 0.8 },
                        ]}
                      >
                        <Text
                          style={[
                            styles.tdIndex,
                            isPresent && styles.textPresentIndex,
                            isAbsent && styles.textAbsent,
                          ]}
                        >
                          {index + 1}
                        </Text>
                        <View style={styles.nameColumn}>
                          <Text
                            style={[
                              styles.tdName,
                              isAbsent && styles.textAbsentName,
                            ]}
                            numberOfLines={1}
                          >
                            {student.name}
                          </Text>
                        </View>
                        <View style={styles.rollBadge}>
                          <Text
                            style={[
                              styles.tdRoll,
                              isPresent && styles.textPresentRoll,
                              isAbsent && styles.textAbsentRoll,
                            ]}
                          >
                            {student.enrollmentNumber}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Warm Terracotta Save Button */}
                <Button
                  disabled={students.length === 0}
                  label="Save attendance"
                  loading={submitting}
                  onPress={handleSubmit}
                  style={styles.saveButton}
                />
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Student View (Daily Record) */}
        {!isAdminOrFaculty ? (
          <View style={styles.classyCard}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardHeaderTitle}>Today's Lectures</Text>
              <View style={styles.tagChip}>
                <Text style={styles.tagChipText}>• {date}</Text>
              </View>
            </View>

            {myError ? (
              <Banner message={myError} onDismiss={() => setMyError('')} variant="error" />
            ) : null}

            {loadingMine ? (
              <Text style={styles.noteText}>Loading today's attendance...</Text>
            ) : myAttendance.length === 0 ? (
              <Text style={styles.emptyNote}>
                No attendance marked for you today yet.
              </Text>
            ) : (
              <View style={styles.myAttendanceList}>
                {myAttendance.map((record) => {
                  const isPresent = record.status === 'present';
                  const isAbsent = record.status === 'absent';
                  return (
                    <View
                      key={record._id}
                      style={[
                        styles.studentTableRow,
                        isPresent && styles.rowPresent,
                        isAbsent && styles.rowAbsent,
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.tdName}>
                          {courseNameByCode[record.course] || record.course}
                        </Text>
                        <Text style={styles.noteText}>Code: {record.course}</Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          isPresent && styles.presentPill,
                          isAbsent && styles.absentPill,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            isPresent && styles.presentPillText,
                            isAbsent && styles.absentPillText,
                          ]}
                        >
                          {record.status?.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: SPACING.md,
    gap: SPACING.lg,
    paddingBottom: 80, // Clearance for floating pill nav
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
  classyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
    ...SHADOWS.card,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: SPACING.xs,
  },
  cardHeaderTitle: {
    fontFamily: FONTS.serif,
    fontSize: 20,
    color: COLORS.text,
    fontWeight: '600',
  },
  tagChip: {
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADII.full,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  tagChipText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  filtersContainer: {
    gap: SPACING.sm,
  },
  rosterSection: {
    gap: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  countersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counterPillsGroup: {
    flexDirection: 'row',
    gap: SPACING.xs,
    flexWrap: 'wrap',
  },
  presentPill: {
    backgroundColor: '#E6F5EA', // Soft Mint from Reference Image 1
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADII.full,
  },
  presentPillText: {
    color: '#2D7D46',
    fontSize: 11,
    fontWeight: '800',
  },
  absentPill: {
    backgroundColor: '#FCECE9', // Soft Blush from Reference Image 1
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADII.full,
  },
  absentPillText: {
    color: '#C2412D',
    fontSize: 11,
    fontWeight: '800',
  },
  latePill: {
    backgroundColor: '#FEF6E4',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADII.full,
  },
  latePillText: {
    color: '#C27803',
    fontSize: 11,
    fontWeight: '800',
  },
  totalCounterText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  aiBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.button,
    paddingHorizontal: SPACING.sm,
    height: 44,
    gap: SPACING.xs,
  },
  aiInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
  },
  processButton: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADII.button,
  },
  processButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.button,
    paddingHorizontal: SPACING.sm,
    height: 44,
    gap: SPACING.xs,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
  },
  clearSearchText: {
    color: COLORS.muted,
    paddingHorizontal: 4,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  thIndex: {
    width: 32,
    color: COLORS.mutedText,
    fontSize: 11,
    fontWeight: '800',
  },
  thName: {
    flex: 1,
    color: COLORS.mutedText,
    fontSize: 11,
    fontWeight: '800',
  },
  thRoll: {
    width: 60,
    color: COLORS.mutedText,
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'right',
  },
  tableBody: {
    gap: 4,
  },
  studentTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.sm,
  },
  rowPresent: {
    backgroundColor: '#E6F5EA', // Soft Mint row from Reference Image 1
  },
  rowAbsent: {
    backgroundColor: '#FCECE9', // Soft Blush coral row
  },
  rowLate: {
    backgroundColor: '#FEF6E4', // Soft Amber row
  },
  tdIndex: {
    width: 32,
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: '600',
  },
  textPresentIndex: {
    color: '#2D7D46',
  },
  textAbsent: {
    color: '#C2412D',
  },
  nameColumn: {
    flex: 1,
  },
  tdName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  textAbsentName: {
    color: '#9C3A2C',
  },
  rollBadge: {
    width: 60,
    alignItems: 'flex-end',
  },
  tdRoll: {
    fontSize: 13,
    color: COLORS.muted,
    fontVariant: ['tabular-nums'],
    fontWeight: '500',
  },
  textPresentRoll: {
    color: '#2D7D46',
  },
  textAbsentRoll: {
    color: '#C2412D',
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    height: 48,
    marginTop: SPACING.sm,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADII.full,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  noteText: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    fontStyle: 'italic',
  },
  emptyNote: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.body,
    textAlign: 'center',
    paddingVertical: SPACING.md,
  },
  myAttendanceList: {
    gap: SPACING.sm,
  },
  smsAlertNotice: {
    backgroundColor: '#FFF4EE',
    borderWidth: 1,
    borderColor: '#F3D5C5',
    borderRadius: RADII.sm,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginVertical: 4,
    alignItems: 'center',
  },
  smsAlertNoticeText: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: '600',
  },
  dayTypeContainer: {
    gap: 6,
    marginVertical: 4,
  },
  dayTypeLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  dayTypePillsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dayTypePill: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayTypePillActiveWorking: {
    backgroundColor: '#E6F5EA',
    borderColor: '#2D7D46',
  },
  dayTypePillActiveHoliday: {
    backgroundColor: '#FEF6E4',
    borderColor: '#B85D36',
  },
  dayTypePillText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.mutedText,
  },
  dayTypePillTextActive: {
    fontWeight: '800',
    color: COLORS.text,
  },
  dayTypeHint: {
    fontSize: 11,
    color: COLORS.primary,
    fontStyle: 'italic',
    marginTop: 2,
  },
});
