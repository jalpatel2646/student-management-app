import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Banner from '../../../components/Banner';
import Button from '../../../components/Button';
import EmptyState from '../../../components/EmptyState';
import ErrorState from '../../../components/ErrorState';
import LoadingState from '../../../components/LoadingState';
import Screen from '../../../components/Screen';
import StudentCard from '../../../components/StudentCard';
import StudentFilters from '../../../components/StudentFilters';
import { COLORS, SPACING, TYPOGRAPHY } from '../../../constants/theme';
import { useAuth } from '../../../contexts/AuthContext';
import { useNotice } from '../../../contexts/NoticeContext';
import useDebouncedValue from '../../../hooks/useDebouncedValue';
import { describeApiError } from '../../../services/api';
import { listStudents } from '../../../services/studentService';

export default function StudentsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { notice, clearNotice } = useNotice();
  const isAdmin = user?.role === 'admin';
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState(null);
  const [students, setStudents] = useState([]);
  const [count, setCount] = useState(0);
  const [initialLoading, setInitialLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [loadVersion, setLoadVersion] = useState(0);
  const hasLoadedRef = useRef(false);
  const debouncedSearch = useDebouncedValue(search.trim(), 350);
  const debouncedDepartment = useDebouncedValue(department.trim(), 350);
  const isFiltered = Boolean(search.trim() || department.trim() || semester !== null);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      if (!hasLoadedRef.current) {
        setInitialLoading(true);
      } else {
        setFetching(true);
      }

      setError('');

      listStudents({
        search: debouncedSearch,
        department: debouncedDepartment,
        semester,
      })
        .then((result) => {
          if (!isActive) {
            return;
          }

          hasLoadedRef.current = true;
          setStudents(result.students);
          setCount(result.count);
        })
        .catch((nextError) => {
          if (isActive) {
            setError(describeApiError(nextError));
          }
        })
        .finally(() => {
          if (isActive) {
            setInitialLoading(false);
            setFetching(false);
            setRefreshing(false);
          }
        });

      return () => {
        isActive = false;
      };
    }, [debouncedSearch, debouncedDepartment, semester, loadVersion]),
  );

  function clearFilters() {
    setSearch('');
    setDepartment('');
    setSemester(null);
  }

  function handleRefresh() {
    setRefreshing(true);
    setLoadVersion((current) => current + 1);
  }

  function handleRetry() {
    setLoadVersion((current) => current + 1);
  }

  const countLabel = initialLoading
    ? 'Loading students...'
    : `${count} ${count === 1 ? 'student' : 'students'}`;

  const listHeader = (
    <View style={styles.headerContent}>
      <View style={styles.titleRow}>
        <View style={styles.titleText}>
          <Text style={styles.title}>Student directory</Text>
          <Text style={styles.subtitle}>{countLabel}</Text>
        </View>

        {isAdmin ? (
          <Button
            label="Add student"
            onPress={() => router.push('/students/new')}
            style={styles.addButton}
          />
        ) : null}
      </View>

      {notice ? (
        <Banner
          message={notice.message}
          onDismiss={clearNotice}
          variant={notice.type}
        />
      ) : null}

      <StudentFilters
        department={department}
        onClear={clearFilters}
        onDepartmentChange={setDepartment}
        onSearchChange={setSearch}
        onSemesterChange={setSemester}
        search={search}
        semester={semester}
      />

      {error && students.length > 0 ? (
        <Banner
          message={error}
          onDismiss={() => setError('')}
          variant="error"
        />
      ) : null}
    </View>
  );

  const emptyComponent = initialLoading ? (
    <LoadingState message="Loading students..." />
  ) : error ? (
    <ErrorState
      message={error}
      onRetry={handleRetry}
      title="Students unavailable"
    />
  ) : (
    <EmptyState
      actionLabel={isFiltered ? 'Clear filters' : (isAdmin ? 'Add student' : undefined)}
      message={isFiltered
        ? 'Try a different name, enrollment number, department, or semester.'
        : 'Create the first student record to start building the directory.'}
      onAction={isFiltered ? clearFilters : (isAdmin ? () => router.push('/students/new') : undefined)}
      title={isFiltered ? 'No matching students' : 'No students yet'}
    />
  );

  const listFooter = fetching && students.length > 0 ? (
    <View style={styles.updating}>
      <ActivityIndicator color={COLORS.primary} />
      <Text style={styles.updatingText}>Updating results...</Text>
    </View>
  ) : null;

  return (
    <Screen scroll={false}>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={students}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        keyExtractor={(item) => item._id}
        ListEmptyComponent={emptyComponent}
        ListFooterComponent={listFooter}
        ListHeaderComponent={listHeader}
        refreshControl={(
          <RefreshControl
            colors={[COLORS.primary]}
            onRefresh={handleRefresh}
            refreshing={refreshing}
            tintColor={COLORS.primary}
          />
        )}
        renderItem={({ item }) => (
          <StudentCard
            onPress={() => router.push(`/students/${item._id}`)}
            student={item}
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    flexGrow: 1,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  headerContent: {
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  titleText: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '900',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  addButton: {
    minWidth: 118,
  },
  separator: {
    height: SPACING.sm,
  },
  updating: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.lg,
  },
  updatingText: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
});
