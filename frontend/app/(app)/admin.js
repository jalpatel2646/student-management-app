import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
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
import { COLORS, FONTS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../../src/constants/theme';
import { useAuth } from '../../src/contexts/AuthContext';
import { useNotice } from '../../src/contexts/NoticeContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { describeApiError } from '../../src/services/api';
import * as courseService from '../../src/services/courseService';
import * as enrollmentService from '../../src/services/enrollmentService';
import * as departmentService from '../../src/services/departmentService';
import * as facultyService from '../../src/services/facultyService';
import * as userService from '../../src/services/userService';
import * as studentService from '../../src/services/studentService';

const ENROLLMENT_STATUSES = ['enrolled', 'completed', 'dropped'];
const USER_ROLES = ['admin', 'faculty', 'student'];
const SECTIONS = ['departments', 'faculty', 'courses', 'enrollments', 'users'];

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function AdminManagementScreen() {
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const { notice, showNotice, clearNotice } = useNotice();
  const isAdmin = user?.role === 'admin';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState('departments');
  const [departments, setDepartments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [users, setUsers] = useState([]);

  const [departmentForm, setDepartmentForm] = useState({ name: '', description: '' });
  const [facultyForm, setFacultyForm] = useState({ name: '', email: '', department: '', designation: '', phone: '' });
  const [courseForm, setCourseForm] = useState({ name: '', code: '', department: '', faculty: '', credits: '3', semester: '1' });
  const [enrollmentForm, setEnrollmentForm] = useState({ student: '', course: '', status: 'enrolled' });
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [editing, setEditing] = useState({
    departments: '',
    faculty: '',
    courses: '',
    enrollments: '',
  });
  const [submitting, setSubmitting] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [nextDepartments, nextFaculty, nextCourses, nextEnrollments, nextStudents, nextUsers] = await Promise.all([
        departmentService.listDepartments(),
        facultyService.listFaculty(),
        courseService.listCourses(),
        enrollmentService.listEnrollments({}),
        studentService.listStudents(),
        userService.listUsers(),
      ]);

      setDepartments(nextDepartments);
      setFaculty(nextFaculty);
      setCourses(nextCourses);
      setEnrollments(nextEnrollments.enrollments);
      setStudents(nextStudents.students);
      setUsers(nextUsers);
    } catch (nextError) {
      setError(describeApiError(nextError));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (isAdmin) {
        loadData();
      } else {
        setLoading(false);
      }
    }, [isAdmin, loadData]),
  );

  async function runMutation(action, successMessage) {
    setError('');

    try {
      await action();
      await loadData();
      showNotice(successMessage);
      return true;
    } catch (nextError) {
      setError(describeApiError(nextError));
      return false;
    }
  }

  function confirmDelete(label, action, successMessage, section, itemId) {
    Alert.alert('Delete item?', `This permanently deletes ${label}.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const deleted = await runMutation(action, successMessage);

          if (deleted && section && editing[section] === itemId) {
            clearEditor(section);
          }
        },
      },
    ]);
  }

  function startEditDepartment(item) {
    setEditing((current) => ({ ...current, departments: item._id }));
    setDepartmentForm({
      name: item.name || '',
      description: item.description || '',
    });
    setError('');
  }

  function cancelEditDepartment() {
    setEditing((current) => ({ ...current, departments: '' }));
    setDepartmentForm({ name: '', description: '' });
  }

  function clearEditor(section) {
    if (section === 'departments') cancelEditDepartment();
    if (section === 'faculty') cancelEditFaculty();
    if (section === 'courses') cancelEditCourse();
    if (section === 'enrollments') cancelEditEnrollment();
  }

  async function handleSubmitDepartment() {
    if (!departmentForm.name.trim()) {
      setError('Enter a department name.');
      return;
    }

    const editingId = editing.departments;
    setSubmitting('department');

    try {
      const saved = await runMutation(
        () => (editingId
          ? departmentService.updateDepartment(editingId, departmentForm)
          : departmentService.createDepartment(departmentForm)),
        editingId ? 'Department updated.' : 'Department created.',
      );

      if (saved) {
        cancelEditDepartment();
      }
    } finally {
      setSubmitting('');
    }
  }

  function startEditFaculty(item) {
    setEditing((current) => ({ ...current, faculty: item._id }));
    setFacultyForm({
      name: item.name || '',
      email: item.email || '',
      department: item.department?._id || item.department || '',
      designation: item.designation || '',
      phone: item.phone || '',
    });
    setError('');
  }

  function cancelEditFaculty() {
    setEditing((current) => ({ ...current, faculty: '' }));
    setFacultyForm({ name: '', email: '', department: '', designation: '', phone: '' });
  }

  async function handleSubmitFaculty() {
    if (!facultyForm.department) {
      setError('Select a department before saving faculty.');
      return;
    }

    const editingId = editing.faculty;
    setSubmitting('faculty');

    try {
      const saved = await runMutation(
        () => (editingId
          ? facultyService.updateFaculty(editingId, facultyForm)
          : facultyService.createFaculty(facultyForm)),
        editingId ? 'Faculty member updated.' : 'Faculty member created.',
      );

      if (saved) {
        cancelEditFaculty();
      }
    } finally {
      setSubmitting('');
    }
  }

  function startEditCourse(item) {
    setEditing((current) => ({ ...current, courses: item._id }));
    setCourseForm({
      name: item.name || '',
      code: item.code || '',
      department: item.department?._id || item.department || '',
      faculty: item.faculty?._id || item.faculty || '',
      credits: String(item.credits ?? '3'),
      semester: String(item.semester ?? '1'),
    });
    setError('');
  }

  function cancelEditCourse() {
    setEditing((current) => ({ ...current, courses: '' }));
    setCourseForm({ name: '', code: '', department: '', faculty: '', credits: '3', semester: '1' });
  }

  async function handleSubmitCourse() {
    if (!courseForm.department) {
      setError('Select a department before saving a course.');
      return;
    }

    const editingId = editing.courses;
    setSubmitting('course');

    try {
      const payload = {
        ...courseForm,
        credits: Number(courseForm.credits),
        semester: Number(courseForm.semester),
      };
      const saved = await runMutation(
        () => (editingId
          ? courseService.updateCourse(editingId, payload)
          : courseService.createCourse(payload)),
        editingId ? 'Course updated.' : 'Course created.',
      );

      if (saved) {
        cancelEditCourse();
      }
    } finally {
      setSubmitting('');
    }
  }

  function startEditEnrollment(item) {
    setEditing((current) => ({ ...current, enrollments: item._id }));
    setEnrollmentForm({
      student: item.student?._id || item.student || '',
      course: item.course?._id || item.course || '',
      status: item.status || 'enrolled',
    });
    setError('');
  }

  function cancelEditEnrollment() {
    setEditing((current) => ({ ...current, enrollments: '' }));
    setEnrollmentForm({ student: '', course: '', status: 'enrolled' });
  }

  async function handleSubmitEnrollment() {
    const editingId = editing.enrollments;

    if (!editingId && !enrollmentForm.student) {
      setError('Select a student before creating an enrollment.');
      return;
    }

    if (!editingId && !enrollmentForm.course) {
      setError('Select a course before creating an enrollment.');
      return;
    }

    setSubmitting('enrollment');

    try {
      const saved = await runMutation(
        () => (editingId
          ? enrollmentService.updateEnrollment(editingId, { status: enrollmentForm.status })
          : enrollmentService.createEnrollment(enrollmentForm)),
        editingId ? 'Enrollment updated.' : 'Enrollment created.',
      );

      if (saved) {
        cancelEditEnrollment();
      }
    } finally {
      setSubmitting('');
    }
  }

  async function handleCreateUser() {
    const name = userForm.name.trim();
    const email = userForm.email.trim();

    if (name.length < 2) {
      setError('Enter a name with at least 2 characters.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }

    if (userForm.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting('user');

    try {
      const saved = await runMutation(
        () => userService.createUser({
          name,
          email,
          password: userForm.password,
          role: userForm.role,
        }),
        'User account created.',
      );

      if (saved) {
        setUserForm({ name: '', email: '', password: '', role: 'student' });
      }
    } finally {
      setSubmitting('');
    }
  }

  if (!isAdmin) {
    return (
      <Screen>
        <EmptyState title="Admin access required" message="This screen is available to administrators only." />
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <ScrollView contentContainerStyle={styles.content}>
        {notice ? <Banner message={notice.message} onDismiss={clearNotice} variant={notice.type} /> : null}
        {error ? <Banner message={error} onDismiss={() => setError('')} variant="error" /> : null}

        {/* Editorial Eyebrow & Headline */}
        <View style={styles.heroSection}>
          <View style={styles.eyebrowContainer}>
            <View style={[styles.eyebrowLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.eyebrowText, { color: colors.primary }]}>SYSTEM ADMINISTRATION</Text>
            <View style={[styles.eyebrowLine, { backgroundColor: colors.border }]} />
          </View>
          <Text style={[styles.headline, { color: colors.text }]}>
            Control <Text style={[styles.headlineAccent, { color: colors.primary }]}>Console</Text>
          </Text>
          <Text style={[styles.subheadline, { color: colors.muted }]}>
            Manage academic departments, faculty, courses, enrollments, and user roles.
          </Text>
        </View>

        <View style={styles.sectionRow}>
          {SECTIONS.map((section) => (
            <Button
              key={section}
              label={capitalize(section)}
              onPress={() => {
                setError('');
                setActiveSection(section);
              }}
              variant={activeSection === section ? 'primary' : 'secondary'}
            />
          ))}
        </View>

        {loading ? <LoadingState message="Loading management data..." /> : null}

        {activeSection === 'departments' ? (
          <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{editing.departments ? 'Edit department' : 'Add department'}</Text>
            <FormField
              label="Name"
              onChangeText={(value) => setDepartmentForm((current) => ({ ...current, name: value }))}
              value={departmentForm.name}
            />
            <FormField
              label="Description"
              onChangeText={(value) => setDepartmentForm((current) => ({ ...current, description: value }))}
              value={departmentForm.description}
            />
            <View style={styles.formActions}>
              <Button
                label={editing.departments ? 'Save changes' : 'Add department'}
                loading={submitting === 'department'}
                onPress={handleSubmitDepartment}
              />
              {editing.departments ? (
                <Button label="Cancel" onPress={cancelEditDepartment} variant="secondary" />
              ) : null}
            </View>
            {departments.length === 0 ? (
              <EmptyState title="No departments" message="Create the first department." />
            ) : null}
            {departments.map((item) => (
              <View key={item._id} style={[styles.row, { borderTopColor: colors.border }]}>
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>{item.name}</Text>
                  {item.description ? <Text style={[styles.rowMeta, { color: colors.muted }]}>{item.description}</Text> : null}
                </View>
                <View style={styles.rowActions}>
                  <Button label="Edit" onPress={() => startEditDepartment(item)} variant="secondary" />
                  <Button
                    label="Delete"
                    onPress={() => confirmDelete(
                      item.name,
                      () => departmentService.deleteDepartment(item._id),
                      'Department deleted.',
                      'departments',
                      item._id,
                    )}
                    variant="danger"
                  />
                </View>
              </View>
            ))}
          </Card>
        ) : null}

        {activeSection === 'faculty' ? (
          <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{editing.faculty ? 'Edit faculty member' : 'Add faculty member'}</Text>
            <FormField
              label="Name"
              onChangeText={(value) => setFacultyForm((current) => ({ ...current, name: value }))}
              value={facultyForm.name}
            />
            <FormField
              label="Email"
              onChangeText={(value) => setFacultyForm((current) => ({ ...current, email: value }))}
              value={facultyForm.email}
            />
            <Text style={[styles.fieldLabel, { color: colors.text }]}>Department</Text>
            {departments.length === 0 ? (
              <Text style={[styles.helperText, { color: colors.muted }]}>Create a department before adding faculty.</Text>
            ) : null}
            <View style={styles.chipRow}>
              {departments.map((department) => (
                <Button
                  key={department._id}
                  label={department.name}
                  onPress={() => setFacultyForm((current) => ({ ...current, department: department._id }))}
                  variant={facultyForm.department === department._id ? 'primary' : 'secondary'}
                />
              ))}
            </View>
            <FormField
              label="Designation"
              onChangeText={(value) => setFacultyForm((current) => ({ ...current, designation: value }))}
              value={facultyForm.designation}
            />
            <FormField
              label="Phone"
              onChangeText={(value) => setFacultyForm((current) => ({ ...current, phone: value }))}
              value={facultyForm.phone}
            />
            <View style={styles.formActions}>
              <Button
                label={editing.faculty ? 'Save changes' : 'Add faculty'}
                loading={submitting === 'faculty'}
                onPress={handleSubmitFaculty}
              />
              {editing.faculty ? (
                <Button label="Cancel" onPress={cancelEditFaculty} variant="secondary" />
              ) : null}
            </View>
            {faculty.length === 0 ? (
              <EmptyState title="No faculty" message="Create the first faculty member." />
            ) : null}
            {faculty.map((item) => (
              <View key={item._id} style={[styles.row, { borderTopColor: colors.border }]}>
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>{item.name}</Text>
                  <Text style={[styles.rowMeta, { color: colors.muted }]}>
                    {[item.designation, item.department?.name, item.email].filter(Boolean).join(' · ')}
                  </Text>
                </View>
                <View style={styles.rowActions}>
                  <Button label="Edit" onPress={() => startEditFaculty(item)} variant="secondary" />
                  <Button
                    label="Delete"
                    onPress={() => confirmDelete(
                      item.name,
                      () => facultyService.deleteFaculty(item._id),
                      'Faculty member deleted.',
                      'faculty',
                      item._id,
                    )}
                    variant="danger"
                  />
                </View>
              </View>
            ))}
          </Card>
        ) : null}

        {activeSection === 'courses' ? (
          <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{editing.courses ? 'Edit course' : 'Add course'}</Text>
            <FormField
              label="Name"
              onChangeText={(value) => setCourseForm((current) => ({ ...current, name: value }))}
              value={courseForm.name}
            />
            <FormField
              label="Code"
              onChangeText={(value) => setCourseForm((current) => ({ ...current, code: value }))}
              value={courseForm.code}
            />

            <Text style={[styles.fieldLabel, { color: colors.text }]}>Department</Text>
            {departments.length === 0 ? (
              <Text style={[styles.helperText, { color: colors.muted }]}>Create a department before adding a course.</Text>
            ) : null}
            <View style={styles.chipRow}>
              {departments.map((department) => (
                <Button
                  key={department._id}
                  label={department.name}
                  onPress={() => setCourseForm((current) => ({ ...current, department: department._id }))}
                  variant={courseForm.department === department._id ? 'primary' : 'secondary'}
                />
              ))}
            </View>

            <Text style={[styles.fieldLabel, { color: colors.text }]}>Faculty (optional)</Text>
            <View style={styles.chipRow}>
              {faculty.map((member) => (
                <Button
                  key={member._id}
                  label={member.name}
                  onPress={() => setCourseForm((current) => ({ ...current, faculty: member._id }))}
                  variant={courseForm.faculty === member._id ? 'primary' : 'secondary'}
                />
              ))}
              <Button
                label="None"
                onPress={() => setCourseForm((current) => ({ ...current, faculty: '' }))}
                variant={courseForm.faculty === '' ? 'primary' : 'secondary'}
              />
            </View>

            <FormField
              label="Credits"
              onChangeText={(value) => setCourseForm((current) => ({ ...current, credits: value }))}
              value={courseForm.credits}
            />
            <FormField
              label="Semester"
              onChangeText={(value) => setCourseForm((current) => ({ ...current, semester: value }))}
              value={courseForm.semester}
            />
            <View style={styles.formActions}>
              <Button
                label={editing.courses ? 'Save changes' : 'Add course'}
                loading={submitting === 'course'}
                onPress={handleSubmitCourse}
              />
              {editing.courses ? (
                <Button label="Cancel" onPress={cancelEditCourse} variant="secondary" />
              ) : null}
            </View>
            {courses.length === 0 ? (
              <EmptyState title="No courses" message="Create the first course." />
            ) : null}
            {courses.map((item) => (
              <View key={item._id} style={[styles.row, { borderTopColor: colors.border }]}>
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>{item.code} - {item.name}</Text>
                  <Text style={[styles.rowMeta, { color: colors.muted }]}>
                    Semester {item.semester} · {item.credits} credits
                    {item.department?.name ? ` · ${item.department.name}` : ''}
                  </Text>
                </View>
                <View style={styles.rowActions}>
                  <Button label="Edit" onPress={() => startEditCourse(item)} variant="secondary" />
                  <Button
                    label="Delete"
                    onPress={() => confirmDelete(
                      item.name,
                      () => courseService.deleteCourse(item._id),
                      'Course deleted.',
                      'courses',
                      item._id,
                    )}
                    variant="danger"
                  />
                </View>
              </View>
            ))}
          </Card>
        ) : null}

        {activeSection === 'enrollments' ? (
          <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{editing.enrollments ? 'Edit enrollment' : 'Create enrollment'}</Text>
            {editing.enrollments ? (
              <Text style={[styles.helperText, { color: colors.muted }]}>
                Student and course cannot be changed after creation. Update the status below.
              </Text>
            ) : null}

            <Text style={[styles.fieldLabel, { color: colors.text }]}>Student</Text>
            {students.length === 0 ? (
              <Text style={[styles.helperText, { color: colors.muted }]}>No student records yet. Add a student first.</Text>
            ) : null}
            <View style={styles.chipRow}>
              {students.map((item) => (
                <Button
                  key={item._id}
                  label={`${item.name} (${item.enrollmentNumber})`}
                  disabled={Boolean(editing.enrollments)}
                  onPress={() => setEnrollmentForm((current) => ({ ...current, student: item._id }))}
                  variant={enrollmentForm.student === item._id ? 'primary' : 'secondary'}
                />
              ))}
            </View>

            <Text style={[styles.fieldLabel, { color: colors.text }]}>Course</Text>
            {courses.length === 0 ? (
              <Text style={[styles.helperText, { color: colors.muted }]}>No courses yet. Create a course first.</Text>
            ) : null}
            <View style={styles.chipRow}>
              {courses.map((item) => (
                <Button
                  key={item._id}
                  label={`${item.code} - ${item.name}`}
                  disabled={Boolean(editing.enrollments)}
                  onPress={() => setEnrollmentForm((current) => ({ ...current, course: item._id }))}
                  variant={enrollmentForm.course === item._id ? 'primary' : 'secondary'}
                />
              ))}
            </View>

            <Text style={[styles.fieldLabel, { color: colors.text }]}>Status</Text>
            <View style={styles.chipRow}>
              {ENROLLMENT_STATUSES.map((status) => (
                <Button
                  key={status}
                  label={capitalize(status)}
                  onPress={() => setEnrollmentForm((current) => ({ ...current, status }))}
                  variant={enrollmentForm.status === status ? 'primary' : 'secondary'}
                />
              ))}
            </View>

            <View style={styles.formActions}>
              <Button
                label={editing.enrollments ? 'Save changes' : 'Create enrollment'}
                loading={submitting === 'enrollment'}
                onPress={handleSubmitEnrollment}
              />
              {editing.enrollments ? (
                <Button label="Cancel" onPress={cancelEditEnrollment} variant="secondary" />
              ) : null}
            </View>

            {enrollments.length === 0 ? (
              <EmptyState title="No enrollments" message="Enroll a student in a course to get started." />
            ) : null}
            {enrollments.map((item) => (
              <View key={item._id} style={[styles.row, { borderTopColor: colors.border }]}>
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>
                    {item.student?.name || 'Student'} - {item.course?.code || 'Course'}
                  </Text>
                  <Text style={[styles.rowMeta, { color: colors.muted }]}>
                    {item.course?.name || 'Course'} · {capitalize(item.status)}
                  </Text>
                </View>
                <View style={styles.rowActions}>
                  <Button label="Edit" onPress={() => startEditEnrollment(item)} variant="secondary" />
                  <Button
                    label="Delete"
                    onPress={() => confirmDelete(
                      'this enrollment',
                      () => enrollmentService.deleteEnrollment(item._id),
                      'Enrollment deleted.',
                      'enrollments',
                      item._id,
                    )}
                    variant="danger"
                  />
                </View>
              </View>
            ))}
          </Card>
        ) : null}
        {activeSection === 'users' ? (
          <Card style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>User accounts</Text>
            <Text style={[styles.helperText, { color: colors.muted }]}>
              Create sign-in accounts for administrators or faculty. Student sign-ins are created automatically with a student record; a manually created student account is linked to that record by email. Passwords are hashed on the server.
            </Text>
            <FormField
              label="Name"
              onChangeText={(value) => setUserForm((current) => ({ ...current, name: value }))}
              value={userForm.name}
            />
            <FormField
              autoCapitalize="none"
              keyboardType="email-address"
              label="Email"
              onChangeText={(value) => setUserForm((current) => ({ ...current, email: value }))}
              value={userForm.email}
            />
            <FormField
              label="Password"
              onChangeText={(value) => setUserForm((current) => ({ ...current, password: value }))}
              secureTextEntry
              value={userForm.password}
            />

            <Text style={[styles.fieldLabel, { color: colors.text }]}>Role</Text>
            <View style={styles.chipRow}>
              {USER_ROLES.map((role) => (
                <Button
                  key={role}
                  label={capitalize(role)}
                  onPress={() => setUserForm((current) => ({ ...current, role }))}
                  variant={userForm.role === role ? 'primary' : 'secondary'}
                />
              ))}
            </View>

            <Button
              label="Create user"
              loading={submitting === 'user'}
              onPress={handleCreateUser}
            />

            {users.length === 0 ? (
              <EmptyState title="No user accounts" message="Create the first account to get started." />
            ) : null}
            {users.map((item) => (
              <View key={item._id} style={[styles.row, { borderTopColor: colors.border }]}>
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>{item.name}</Text>
                  <Text style={[styles.rowMeta, { color: colors.muted }]}>{item.email} · {capitalize(item.role)}</Text>
                </View>
              </View>
            ))}
          </Card>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: SPACING.md,
    paddingBottom: 110,
    gap: SPACING.md,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  eyebrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  eyebrowLine: {
    width: 24,
    height: 1,
    backgroundColor: COLORS.mutedText,
    opacity: 0.5,
  },
  eyebrowText: {
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '700',
    color: COLORS.mutedText,
  },
  headline: {
    fontFamily: FONTS.serif,
    fontSize: 28,
    fontWeight: '400',
    color: COLORS.text,
    textAlign: 'center',
  },
  headlineAccent: {
    fontStyle: 'italic',
    color: COLORS.primary,
  },
  subheadline: {
    fontSize: 13,
    color: COLORS.mutedText,
    textAlign: 'center',
    marginTop: 4,
  },
  card: {
    gap: SPACING.md,
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  rowMeta: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
  rowActions: {
    flexDirection: 'row',
    gap: SPACING.xs,
    flexShrink: 0,
  },
  formActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  fieldLabel: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  helperText: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  sectionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
});
