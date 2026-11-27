import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Banner from '../../../src/components/Banner';
import Button from '../../../src/components/Button';
import EmptyState from '../../../src/components/EmptyState';
import ErrorState from '../../../src/components/ErrorState';
import LoadingState from '../../../src/components/LoadingState';
import Screen from '../../../src/components/Screen';
import StudentCard from '../../../src/components/StudentCard';
import { COLORS, FONTS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../../../src/constants/theme';
import { useAuth } from '../../../src/contexts/AuthContext';
import { useNotice } from '../../../src/contexts/NoticeContext';
import { useTheme } from '../../../src/contexts/ThemeContext';
import useDebouncedValue from '../../../src/hooks/useDebouncedValue';
import { describeApiError } from '../../../src/services/api';
import { listStudents } from '../../../src/services/studentService';

function SearchIcon({ size = 16, color = COLORS.mutedText }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </Svg>
  );
}

export default function StudentsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const { notice, clearNotice } = useNotice();
  const isAdmin = user?.role === 'admin';

  const [search, setSearch] = useState('');
  const [semester, setSemester] = useState(null);
  const [students, setStudents] = useState([]);
  const [count, setCount] = useState(0);
  const [initialLoading, setInitialLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [loadVersion, setLoadVersion] = useState(0);
  const hasLoadedRef = useRef(false);
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const isFiltered = Boolean(search.trim() || semester !== null);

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
        semester,
      })
        .then((result) => {
          if (!isActive) return;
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
    }, [debouncedSearch, semester, loadVersion]),
  );

  function clearFilters() {
    setSearch('');
    setSemester(null);
  }

  function handleRefresh() {
    setRefreshing(true);
    setLoadVersion((current) => current + 1);
  }

  const listHeader = (
    <View style={styles.headerContent}>
      {/* Top Editorial Eyebrow & Headline */}
      <View style={styles.heroSection}>
        <View style={styles.eyebrowContainer}>
          <View style={[styles.eyebrowLine, { backgroundColor: colors.border }]} />
          <Text style={[styles.eyebrowText, { color: colors.primary }]}>ACADEMIC DIRECTORY</Text>
          <View style={[styles.eyebrowLine, { backgroundColor: colors.border }]} />
        </View>
        <Text style={[styles.headline, { color: colors.text }]}>
          Student <Text style={[styles.headlineAccent, { color: colors.primary }]}>Directory</Text>
        </Text>
        <Text style={[styles.subheadline, { color: colors.muted }]}>
          Explore enrolled students, enrollment records, and academic profiles.
        </Text>
      </View>

      {/* Top Controls Row (Total pill & Add Student button) */}
      <View style={styles.controlsRow}>
        <View style={[styles.countBadge, { backgroundColor: isDark ? 'rgba(245, 184, 46, 0.15)' : colors.primarySoft, borderColor: colors.borderGold }]}>
          <Text style={[styles.countBadgeText, { color: isDark ? colors.primary : colors.primaryDark }]}>
            • {count} {count === 1 ? 'STUDENT' : 'STUDENTS'} ENROLLED
          </Text>
        </View>

        {isAdmin ? (
          <Pressable
            onPress={() => router.push('/students/new')}
            style={({ pressed }) => [styles.addButton, { backgroundColor: colors.primary }, pressed && { opacity: 0.85 }]}
          >
            <Text style={[styles.addButtonText, { color: isDark ? '#0D0D12' : '#FFFFFF' }]}>+ New Student</Text>
          </Pressable>
        ) : null}
      </View>

      {notice ? (
        <Banner
          message={notice.message}
          onDismiss={clearNotice}
          variant={notice.type}
        />
      ) : null}

      {/* Warm Editorial Search Bar (Matches Reference Image 1) */}
      <View style={[styles.searchContainer, { backgroundColor: isDark ? '#131319' : colors.surface, borderColor: colors.border }]}>
        <SearchIcon size={16} color={colors.mutedText} />
        <TextInput
          placeholder="Search by name or enrollment number..."
          placeholderTextColor={colors.mutedText}
          style={[styles.searchInput, { color: colors.text }]}
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <Pressable onPress={() => setSearch('')}>
            <Text style={[styles.clearSearchText, { color: colors.mutedText }]}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Semester Filter Pills */}
      <View style={styles.filterPillsRow}>
        <Pressable
          onPress={() => setSemester(null)}
          style={[
            styles.filterPill,
            { backgroundColor: isDark ? '#1C1C24' : colors.surfaceMuted, borderColor: colors.border },
            semester === null && [styles.filterPillActive, { backgroundColor: colors.primary, borderColor: colors.primary }],
          ]}
        >
          <Text style={[
            styles.filterPillText,
            { color: colors.mutedText },
            semester === null && [styles.filterPillTextActive, { color: isDark ? '#0D0D12' : '#FFFFFF' }],
          ]}>
            All Semesters
          </Text>
        </Pressable>

        {[1, 2, 3, 4, 5, 6].map((sem) => (
          <Pressable
            key={sem}
            onPress={() => setSemester(semester === sem ? null : sem)}
            style={[
              styles.filterPill,
              { backgroundColor: isDark ? '#1C1C24' : colors.surfaceMuted, borderColor: colors.border },
              semester === sem && [styles.filterPillActive, { backgroundColor: colors.primary, borderColor: colors.primary }],
            ]}
          >
            <Text style={[
              styles.filterPillText,
              { color: colors.mutedText },
              semester === sem && [styles.filterPillTextActive, { color: isDark ? '#0D0D12' : '#FFFFFF' }],
            ]}>
              Sem {sem}
            </Text>
          </Pressable>
        ))}
      </View>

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
    <LoadingState message="Loading directory..." />
  ) : error ? (
    <ErrorState
      message={error}
      onRetry={() => setLoadVersion((v) => v + 1)}
      title="Students unavailable"
    />
  ) : (
    <EmptyState
      actionLabel={isFiltered ? 'Clear search' : (isAdmin ? 'Add student' : undefined)}
      message={isFiltered
        ? 'No students matched your search criteria.'
        : 'No students have been registered in this semester yet.'}
      onAction={isFiltered ? clearFilters : (isAdmin ? () => router.push('/students/new') : undefined)}
      title={isFiltered ? 'No matches found' : 'No students found'}
    />
  );

  const listFooter = fetching && students.length > 0 ? (
    <View style={styles.updating}>
      <ActivityIndicator color={COLORS.primary} size="small" />
      <Text style={styles.updatingText}>Searching directory...</Text>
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
    padding: SPACING.lg,
    paddingBottom: 110,
  },
  headerContent: {
    gap: SPACING.md,
    marginBottom: SPACING.md,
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
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  countBadge: {
    backgroundColor: 'rgba(245, 184, 46, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: 'rgba(245, 184, 46, 0.3)',
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#F5B82E',
    letterSpacing: 0.5,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.full,
  },
  addButtonText: {
    color: '#0D0D12',
    fontSize: 12,
    fontWeight: '800',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#131319',
    borderWidth: 1,
    borderColor: '#262632',
    borderRadius: RADII.full,
    paddingHorizontal: 14,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 0,
  },
  clearSearchText: {
    fontSize: 13,
    color: COLORS.mutedText,
    paddingHorizontal: 4,
  },
  filterPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterPill: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.full,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  filterPillTextActive: {
    color: '#0D0D12',
    fontWeight: '800',
  },
  separator: {
    height: 10,
  },
  updating: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
  },
  updatingText: {
    color: COLORS.mutedText,
    fontSize: 12,
  },
});
