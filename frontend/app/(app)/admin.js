import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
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
import * as courseService from '../../services/courseService';
import * as enrollmentService from '../../services/enrollmentService';
import * as departmentService from '../../services/departmentService';
import * as facultyService from '../../services/facultyService';

export default function AdminManagementScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { notice, clearNotice } = useNotice();
  const isAdmin = user?.role === 'admin';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState('departments');
  const [departments, setDepartments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [courses, setCourses] = useState([]);

  const [departmentForm, setDepartmentForm] = useState({ name: '', description: '' });
  const [facultyForm, setFacultyForm] = useState({ name: '', email: '', department: '', designation: '', phone: '' });
  const [courseForm, setCourseForm] = useState({ name: '', code: '', department: '', faculty: '', credits: '3', semester: '1' });
  const [enrollmentForm, setEnrollmentForm] = useState({ student: '', course: '', status: 'enrolled' });
  const [enrollments, setEnrollments] = useState([]);
  const [submitting, setSubmitting] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [nextDepartments, nextFaculty, nextCourses, nextEnrollments] = await Promise.all([
        departmentService.listDepartments(),
        facultyService.listFaculty(),
        courseService.listCourses(),
        enrollmentService.listEnrollments({}),
      ]);

      setDepartments(nextDepartments);
      setFaculty(nextFaculty);
      setCourses(nextCourses);
      setEnrollments(nextEnrollments.enrollments);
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

  async function handleCreateDepartment() {
    setSubmitting('department');
    setError('');

    try {
      await departmentService.createDepartment(departmentForm);
      setDepartmentForm({ name: '', description: '' });
      await loadData();
    } catch (nextError) {
      setError(describeApiError(nextError));
    } finally {
      setSubmitting('');
    }
  }

  async function handleCreateFaculty() {
    if (!facultyForm.department) {
      setError('Select a department before creating faculty.');
      return;
    }

    setSubmitting('faculty');
    setError('');

    try {
      await facultyService.createFaculty(facultyForm);
      setFacultyForm({ name: '', email: '', department: '', designation: '', phone: '' });
      await loadData();
    } catch (nextError) {
      setError(describeApiError(nextError));
    } finally {
      setSubmitting('');
    }
  }

  function confirmDelete(label, action) {
    Alert.alert('Delete item?', `This permanently deletes ${label}.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: action },
    ]);
  }

  async function handleCreateCourse() {
    if (!courseForm.department) {
      setError('Select a department before creating a course.');
      return;
    }

    setSubmitting('course');
    setError('');

    try {
      await courseService.createCourse({
        ...courseForm,
        credits: Number(courseForm.credits),
        semester: Number(courseForm.semester),
      });
      setCourseForm({ name: '', code: '', department: '', faculty: '', credits: '3', semester: '1' });
      await loadData();
    } catch (nextError) {
      setError(describeApiError(nextError));
    } finally {
      setSubmitting('');
    }
  }

  async function handleCreateEnrollment() {
    setSubmitting('enrollment');
    setError('');

    try {
      await enrollmentService.createEnrollment(enrollmentForm);
      setEnrollmentForm({ student: '', course: '', status: 'enrolled' });
      await loadData();
    } catch (nextError) {
      setError(describeApiError(nextError));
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

        <Text style={styles.title}>Admin management</Text>
        <Text style={styles.subtitle}>Manage departments, faculty, courses, and enrollments.</Text>

        <View style={styles.sectionRow}>
          {['departments', 'faculty', 'courses', 'enrollments'].map((section) => (
            <Button
              key={section}
              label={section.charAt(0).toUpperCase() + section.slice(1)}
              onPress={() => setActiveSection(section)}
              variant={activeSection === section ? 'primary' : 'secondary'}
            />
          ))}
        </View>

        {loading ? <LoadingState message="Loading management data..." /> : null}

        {activeSection === 'departments' ? (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Departments</Text>
          <FormField label="Name" onChangeText={(value) => setDepartmentForm((current) => ({ ...current, name: value }))} value={departmentForm.name} />
          <FormField label="Description" onChangeText={(value) => setDepartmentForm((current) => ({ ...current, description: value }))} value={departmentForm.description} />
          <Button label="Add department" loading={submitting === 'department'} onPress={handleCreateDepartment} />
          {departments.length === 0 ? <EmptyState title="No departments" message="Create the first department." /> : null}
          {departments.map((item) => (
            <View key={item._id} style={styles.row}>
              <Text style={styles.rowTitle}>{item.name}</Text>
              <Button label="Delete" onPress={() => confirmDelete(item.name, () => departmentService.deleteDepartment(item._id).then(loadData))} variant="danger" />
            </View>
          ))}
          </Card>
        ) : null}

        {activeSection === 'faculty' ? (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Faculty</Text>
          <FormField label="Name" onChangeText={(value) => setFacultyForm((current) => ({ ...current, name: value }))} value={facultyForm.name} />
          <FormField label="Email" onChangeText={(value) => setFacultyForm((current) => ({ ...current, email: value }))} value={facultyForm.email} />
          <Text style={styles.fieldLabel}>Department</Text>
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
          <FormField label="Designation" onChangeText={(value) => setFacultyForm((current) => ({ ...current, designation: value }))} value={facultyForm.designation} />
          <FormField label="Phone" onChangeText={(value) => setFacultyForm((current) => ({ ...current, phone: value }))} value={facultyForm.phone} />
          <Button label="Add faculty" loading={submitting === 'faculty'} onPress={handleCreateFaculty} />
          {faculty.map((item) => (
            <View key={item._id} style={styles.row}>
              <Text style={styles.rowTitle}>{item.name} ({item.email})</Text>
              <Button label="Delete" onPress={() => confirmDelete(item.name, () => facultyService.deleteFaculty(item._id).then(loadData))} variant="danger" />
            </View>
          ))}
          </Card>
        ) : null}

        {activeSection === 'courses' ? (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Courses</Text>
          <FormField label="Name" onChangeText={(value) => setCourseForm((current) => ({ ...current, name: value }))} value={courseForm.name} />
          <FormField label="Code" onChangeText={(value) => setCourseForm((current) => ({ ...current, code: value }))} value={courseForm.code} />
          <Text style={styles.fieldLabel}>Department</Text>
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

          <Text style={styles.fieldLabel}>Faculty (optional)</Text>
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
          <FormField label="Credits" onChangeText={(value) => setCourseForm((current) => ({ ...current, credits: value }))} value={courseForm.credits} />
          <FormField label="Semester" onChangeText={(value) => setCourseForm((current) => ({ ...current, semester: value }))} value={courseForm.semester} />
          <Button label="Add course" loading={submitting === 'course'} onPress={handleCreateCourse} />
          {courses.map((item) => (
            <View key={item._id} style={styles.row}>
              <Text style={styles.rowTitle}>{item.code} - {item.name}</Text>
              <Button label="Delete" onPress={() => confirmDelete(item.name, () => courseService.deleteCourse(item._id).then(loadData))} variant="danger" />
            </View>
          ))}
          </Card>
        ) : null}

        {activeSection === 'enrollments' ? (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Enrollments</Text>
          <FormField label="Student ID" onChangeText={(value) => setEnrollmentForm((current) => ({ ...current, student: value }))} value={enrollmentForm.student} />
          <FormField label="Course ID" onChangeText={(value) => setEnrollmentForm((current) => ({ ...current, course: value }))} value={enrollmentForm.course} />
          <FormField label="Status" onChangeText={(value) => setEnrollmentForm((current) => ({ ...current, status: value }))} value={enrollmentForm.status} />
          <Button label="Create enrollment" loading={submitting === 'enrollment'} onPress={handleCreateEnrollment} />
          {enrollments.map((item) => (
            <View key={item._id} style={styles.row}>
              <Text style={styles.rowTitle}>
                {item.student?.name || 'Student'} - {item.course?.code || 'Course'} ({item.status})
              </Text>
              <Button label="Delete" onPress={() => confirmDelete('this enrollment', () => enrollmentService.deleteEnrollment(item._id).then(loadData))} variant="danger" />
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
    gap: SPACING.md,
  },
  title: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '900',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.body,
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
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
  },
  fieldLabel: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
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
  rowTitle: {
    flex: 1,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
  },
});
