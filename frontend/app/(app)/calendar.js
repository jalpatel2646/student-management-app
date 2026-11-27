import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Banner from '../../src/components/Banner';
import Button from '../../src/components/Button';
import Card from '../../src/components/Card';
import FormField from '../../src/components/FormField';
import LoadingState from '../../src/components/LoadingState';
import Screen from '../../src/components/Screen';
import { COLORS, FONTS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../../src/constants/theme';
import {
  EVENT_CATEGORIES,
  LEAVE_REASONS,
  LEAVE_STATUS_COLORS,
  categoryColor,
  categoryLabel,
  leaveReasonLabel,
} from '../../src/constants/eventCategories';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { describeApiError } from '../../src/services/api';
import { listAttendance } from '../../src/services/attendanceService';
import { createEvent, deleteEvent, listEvents, updateEvent } from '../../src/services/eventService';
import { createLeave, listLeaves, reviewLeave } from '../../src/services/leaveService';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const WEEKDAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

const ATTENDANCE_STATUS_COLORS = {
  present: COLORS.success,
  absent: COLORS.danger,
  late: COLORS.warning,
};

function todayUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

function startOfMonth(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function addDays(date, amount) {
  return new Date(date.getTime() + amount * 86400000);
}

function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

function parseIsoDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function formatLongDate(iso) {
  const date = parseIsoDate(iso);
  return `${WEEKDAY_NAMES[date.getUTCDay()]}, ${MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

function overlapsDay(event, iso) {
  return event.startDate.slice(0, 10) <= iso && event.endDate.slice(0, 10) >= iso;
}

function buildGrid(monthCursor) {
  const first = startOfMonth(monthCursor);
  const gridStart = addDays(first, -first.getUTCDay());
  const cells = [];

  for (let index = 0; index < 42; index += 1) {
    const date = addDays(gridStart, index);
    cells.push({
      date,
      iso: toIsoDate(date),
      day: date.getUTCDate(),
      inMonth: date.getUTCMonth() === monthCursor.getUTCMonth(),
    });
  }

  return { gridStart, gridEnd: addDays(gridStart, 41), cells };
}

export default function CalendarScreen() {
  const { user } = useAuth();
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const isAdmin = user?.role === 'admin';
  const isWide = width >= 900;

  const [monthCursor, setMonthCursor] = useState(() => startOfMonth(todayUtc()));
  const [selectedDate, setSelectedDate] = useState(() => toIsoDate(todayUtc()));

  const [events, setEvents] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loadingMonth, setLoadingMonth] = useState(true);
  const [loadingAttendance, setLoadingAttendance] = useState(true);
  const [monthError, setMonthError] = useState('');
  const [detailsError, setDetailsError] = useState('');

  const [eventModalVisible, setEventModalVisible] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [eventError, setEventError] = useState('');
  const [savingEvent, setSavingEvent] = useState(false);
  const [eventForm, setEventForm] = useState({
    title: '',
    category: 'others',
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: '',
    description: '',
  });

  const [leaveModalVisible, setLeaveModalVisible] = useState(false);
  const [leaveError, setLeaveError] = useState('');
  const [savingLeave, setSavingLeave] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    reason: 'sick_leave',
    startDate: '',
    endDate: '',
    note: '',
  });

  const { gridStart, gridEnd, cells } = useMemo(
    () => buildGrid(monthCursor),
    [monthCursor],
  );

  const eventsByDay = useMemo(() => {
    const map = {};

    for (const event of events) {
      const from = event.startDate.slice(0, 10) < toIsoDate(gridStart)
        ? toIsoDate(gridStart)
        : event.startDate.slice(0, 10);
      const to = event.endDate.slice(0, 10) > toIsoDate(gridEnd)
        ? toIsoDate(gridEnd)
        : event.endDate.slice(0, 10);

      let cursor = parseIsoDate(from);
      const end = parseIsoDate(to);

      while (cursor.getTime() <= end.getTime()) {
        const iso = toIsoDate(cursor);
        if (!map[iso]) {
          map[iso] = [];
        }
        map[iso].push(event);
        cursor = addDays(cursor, 1);
      }
    }

    return map;
  }, [events, gridStart, gridEnd]);

  const selectedEvents = useMemo(
    () => events.filter((event) => overlapsDay(event, selectedDate)),
    [events, selectedDate],
  );

  const selectedLeaves = useMemo(
    () => leaves.filter((leave) => overlapsDay(leave, selectedDate)),
    [leaves, selectedDate],
  );

  const refreshMonth = useCallback(async () => {
    setLoadingMonth(true);
    setMonthError('');

    try {
      const [eventResult, leaveResult] = await Promise.all([
        listEvents({ from: toIsoDate(gridStart), to: toIsoDate(gridEnd) }),
        listLeaves({ from: toIsoDate(gridStart), to: toIsoDate(gridEnd) }),
      ]);

      setEvents(eventResult.events);
      setLeaves(leaveResult.leaves);
    } catch (error) {
      setMonthError(describeApiError(error));
    } finally {
      setLoadingMonth(false);
    }
  }, [gridStart, gridEnd]);

  const refreshAttendance = useCallback(async () => {
    setLoadingAttendance(true);

    try {
      const result = await listAttendance({ date: selectedDate });
      setAttendance(result.attendance);
    } catch (error) {
      setDetailsError(describeApiError(error));
    } finally {
      setLoadingAttendance(false);
    }
  }, [selectedDate]);

  useFocusEffect(
    useCallback(() => {
      refreshMonth();
      refreshAttendance();
    }, [refreshMonth, refreshAttendance]),
  );

  function navigateMonth(offset) {
    const next = new Date(
      Date.UTC(monthCursor.getUTCFullYear(), monthCursor.getUTCMonth() + offset, 1),
    );
    const day = parseIsoDate(selectedDate).getUTCDate();
    const daysInTarget = new Date(
      Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0),
    ).getUTCDate();

    setMonthCursor(next);
    setSelectedDate(toIsoDate(new Date(Date.UTC(
      next.getUTCFullYear(),
      next.getUTCMonth(),
      Math.min(day, daysInTarget),
    ))));
  }

  function goToday() {
    const today = todayUtc();
    setMonthCursor(startOfMonth(today));
    setSelectedDate(toIsoDate(today));
  }

  function openNewEvent() {
    setEditingEventId(null);
    setEventError('');
    setEventForm({
      title: '',
      category: 'others',
      startDate: selectedDate,
      endDate: selectedDate,
      startTime: '',
      endTime: '',
      description: '',
    });
    setEventModalVisible(true);
  }

  function openEditEvent(event) {
    setEditingEventId(event._id);
    setEventError('');
    setEventForm({
      title: event.title,
      category: event.category,
      startDate: event.startDate.slice(0, 10),
      endDate: event.endDate.slice(0, 10),
      startTime: event.startTime || '',
      endTime: event.endTime || '',
      description: event.description || '',
    });
    setEventModalVisible(true);
  }

  function closeEventModal() {
    setEventModalVisible(false);
    setEditingEventId(null);
    setEventError('');
  }

  async function saveEvent() {
    const title = eventForm.title.trim();
    const startDate = eventForm.startDate.trim();
    const endDate = eventForm.endDate.trim() || startDate;

    if (!title || !startDate) {
      setEventError('Title and start date are required.');
      return;
    }

    setSavingEvent(true);
    setEventError('');

    try {
      const payload = {
        title,
        category: eventForm.category,
        startDate,
        endDate,
        startTime: eventForm.startTime.trim() || null,
        endTime: eventForm.endTime.trim() || null,
        description: eventForm.description.trim(),
      };

      if (editingEventId) {
        await updateEvent(editingEventId, payload);
      } else {
        await createEvent(payload);
      }

      closeEventModal();
      await refreshMonth();
    } catch (error) {
      setEventError(describeApiError(error));
    } finally {
      setSavingEvent(false);
    }
  }

  function confirmDeleteEvent() {
    if (!editingEventId) {
      return;
    }

    Alert.alert('Delete event', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteEvent(editingEventId);
            closeEventModal();
            await refreshMonth();
          } catch (error) {
            setEventError(describeApiError(error));
          }
        },
      },
    ]);
  }

  function openLeaveModal() {
    if (selectedDate < toIsoDate(todayUtc())) {
      return;
    }

    setLeaveError('');
    setLeaveForm({
      reason: 'sick_leave',
      startDate: selectedDate,
      endDate: selectedDate,
      note: '',
    });
    setLeaveModalVisible(true);
  }

  function closeLeaveModal() {
    setLeaveModalVisible(false);
    setLeaveError('');
  }

  async function saveLeave() {
    const startDate = leaveForm.startDate.trim();
    const endDate = leaveForm.endDate.trim() || startDate;

    if (!startDate) {
      setLeaveError('Start date is required.');
      return;
    }

    setSavingLeave(true);
    setLeaveError('');

    try {
      await createLeave({
        reason: leaveForm.reason,
        startDate,
        endDate,
        note: leaveForm.note.trim(),
      });

      closeLeaveModal();
      await refreshMonth();
    } catch (error) {
      setLeaveError(describeApiError(error));
    } finally {
      setSavingLeave(false);
    }
  }

  async function handleReview(leaveId, status) {
    setDetailsError('');

    try {
      await reviewLeave(leaveId, status);
      await refreshMonth();
    } catch (error) {
      setDetailsError(describeApiError(error));
    }
  }

  const monthLabel = `${MONTH_NAMES[monthCursor.getUTCMonth()]} ${monthCursor.getUTCFullYear()}`;
  const todayIso = toIsoDate(todayUtc());
  const isPastDate = selectedDate < todayIso;

  return (
    <Screen contentContainerStyle={styles.content}>
      {monthError ? (
        <Banner message={monthError} onDismiss={() => setMonthError('')} variant="error" />
      ) : null}
      {detailsError ? (
        <Banner message={detailsError} onDismiss={() => setDetailsError('')} variant="error" />
      ) : null}

      {/* Editorial Eyebrow & Headline */}
      <View style={styles.heroSection}>
        <View style={styles.eyebrowContainer}>
          <View style={[styles.eyebrowLine, { backgroundColor: colors.border }]} />
          <Text style={[styles.eyebrowText, { color: colors.primary }]}>ACADEMIC SCHEDULE</Text>
          <View style={[styles.eyebrowLine, { backgroundColor: colors.border }]} />
        </View>
        <Text style={[styles.headline, { color: colors.text }]}>
          Academic <Text style={[styles.headlineAccent, { color: colors.primary }]}>Calendar</Text>
        </Text>
        <Text style={[styles.subheadline, { color: colors.muted }]}>
          View term schedules, holidays, lecture attendance, and leave requests.
        </Text>
      </View>

      <View style={[styles.layout, isWide ? styles.layoutWide : null]}>
        <View style={styles.calendarColumn}>
          <Card style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.monthRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous month"
                onPress={() => navigateMonth(-1)}
                style={[styles.navButton, { borderColor: colors.border }]}
              >
                <Text style={[styles.navButtonText, { color: colors.text }]}>‹</Text>
              </Pressable>

              <Text style={[styles.monthLabel, { color: colors.text }]}>{monthLabel}</Text>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next month"
                onPress={() => navigateMonth(1)}
                style={[styles.navButton, { borderColor: colors.border }]}
              >
                <Text style={[styles.navButtonText, { color: colors.text }]}>›</Text>
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go to today"
              onPress={goToday}
              style={[styles.todayButton, { backgroundColor: isDark ? 'rgba(245, 184, 46, 0.15)' : colors.primarySoft }]}
            >
              <Text style={[styles.todayButtonText, { color: isDark ? colors.primary : colors.primaryDark }]}>Today</Text>
            </Pressable>

            <View style={styles.weekdayRow}>
              {WEEKDAY_LABELS.map((label, index) => (
                <View key={`${label}-${index}`} style={styles.weekdayCell}>
                  <Text style={[styles.weekdayText, { color: colors.muted }]}>{label}</Text>
                </View>
              ))}
            </View>

            {loadingMonth ? (
              <LoadingState message="Loading calendar..." />
            ) : (
              <View style={styles.grid}>
                {cells.map((cell) => {
                  const isSelected = cell.iso === selectedDate;
                  const isToday = cell.iso === todayIso;
                  const isSunday = cell.date.getUTCDay() === 0;
                  const dayEvents = eventsByDay[cell.iso] || [];

                  return (
                    <Pressable
                      key={cell.iso}
                      accessibilityRole="button"
                      accessibilityLabel={formatLongDate(cell.iso)}
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => setSelectedDate(cell.iso)}
                      style={[
                        styles.dayCell,
                        !cell.inMonth ? styles.dayCellOutside : null,
                        isSunday ? styles.dayCellSunday : null,
                        isSelected ? styles.dayCellSelected : null,
                        isToday && !isSelected ? styles.dayCellToday : null,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayNumber,
                          { color: isSelected ? '#FFFFFF' : cell.inMonth ? colors.text : colors.mutedText },
                          isSunday && !isSelected && !isToday ? styles.dayNumberSunday : null,
                          isSelected ? styles.dayNumberSelected : null,
                          isToday && !isSelected ? styles.dayNumberToday : null,
                        ]}
                      >
                        {cell.day}
                      </Text>
                      <View style={styles.dotsRow}>
                        {dayEvents.slice(0, 3).map((event) => (
                          <View
                            key={event._id}
                            style={[styles.dot, { backgroundColor: categoryColor(event.category) }]}
                          />
                        ))}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </Card>
        </View>

        <View style={styles.detailsColumn}>
          <Card style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.selectedDateLabel, { color: colors.text }]}>{formatLongDate(selectedDate)}</Text>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Events</Text>
                {isAdmin ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Create event"
                    onPress={openNewEvent}
                    style={styles.sectionAction}
                  >
                    <Text style={styles.sectionActionText}>+ New</Text>
                  </Pressable>
                ) : null}
              </View>

              {selectedEvents.length === 0 ? (
                <Text style={[styles.empty, { color: colors.muted }]}>No events.</Text>
              ) : (
                selectedEvents.map((event) => (
                  <Pressable
                    key={event._id}
                    accessibilityRole={isAdmin ? 'button' : undefined}
                    onPress={isAdmin ? () => openEditEvent(event) : undefined}
                    style={[styles.itemRow, { borderBottomColor: colors.border }]}
                  >
                    <View style={[styles.eventBar, { backgroundColor: categoryColor(event.category) }]} />
                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemTitle, { color: colors.text }]}>{event.title}</Text>
                      <Text style={[styles.itemMeta, { color: colors.muted }]}>
                        {categoryLabel(event.category)}
                        {event.startTime
                          ? ` · ${event.startTime}${event.endTime ? `–${event.endTime}` : ''}`
                          : ''}
                      </Text>
                      {event.description ? (
                        <Text style={[styles.itemDescription, { color: colors.muted }]}>{event.description}</Text>
                      ) : null}
                    </View>
                  </Pressable>
                ))
              )}
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Leaves</Text>
                {!isAdmin && !isPastDate ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Apply for leave"
                    onPress={openLeaveModal}
                    style={styles.sectionAction}
                  >
                    <Text style={styles.sectionActionText}>+ Apply</Text>
                  </Pressable>
                ) : null}
              </View>

              {!isAdmin && isPastDate ? (
                <Text style={[styles.empty, { color: colors.muted }]}>Leave cannot be applied for past dates.</Text>
              ) : null}

              {selectedLeaves.length === 0 ? (
                <Text style={[styles.empty, { color: colors.muted }]}>No leaves.</Text>
              ) : (
                selectedLeaves.map((leave) => (
                  <View key={leave._id} style={[styles.leaveRow, { borderBottomColor: colors.border }]}>
                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemTitle, { color: colors.text }]}>{leaveReasonLabel(leave.reason)}</Text>
                      <Text style={[styles.itemMeta, { color: colors.muted }]}>
                        {leave.student?.name ? `${leave.student.name} · ` : ''}
                        {leave.startDate.slice(0, 10)}
                        {leave.endDate.slice(0, 10) !== leave.startDate.slice(0, 10)
                          ? ` → ${leave.endDate.slice(0, 10)}`
                          : ''}
                      </Text>
                      {leave.note ? <Text style={[styles.itemDescription, { color: colors.muted }]}>{leave.note}</Text> : null}
                    </View>

                    <View
                      style={[
                        styles.statusChip,
                        { borderColor: LEAVE_STATUS_COLORS[leave.status] || colors.muted },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: LEAVE_STATUS_COLORS[leave.status] || colors.muted },
                        ]}
                      >
                        {leave.status}
                      </Text>
                    </View>

                    {isAdmin && leave.status === 'pending' ? (
                      <View style={styles.reviewRow}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Approve leave"
                          onPress={() => handleReview(leave._id, 'approved')}
                          style={styles.approveButton}
                        >
                          <Text style={styles.approveText}>Approve</Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Reject leave"
                          onPress={() => handleReview(leave._id, 'rejected')}
                          style={styles.rejectButton}
                        >
                          <Text style={styles.rejectText}>Reject</Text>
                        </Pressable>
                      </View>
                    ) : null}
                  </View>
                ))
              )}
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Attendance</Text>
              </View>

              {loadingAttendance ? (
                <LoadingState message="Loading attendance..." />
              ) : attendance.length === 0 ? (
                <Text style={[styles.empty, { color: colors.muted }]}>No subject entries.</Text>
              ) : (
                attendance.map((record) => (
                  <View key={record._id} style={[styles.itemRow, { borderBottomColor: colors.border }]}>
                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemTitle, { color: colors.text }]}>
                        {record.student?.name || 'Student'}
                      </Text>
                      <Text style={[styles.itemMeta, { color: colors.muted }]}>{record.course}</Text>
                    </View>
                    <View
                      style={[
                        styles.statusChip,
                        { borderColor: ATTENDANCE_STATUS_COLORS[record.status] || colors.muted },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: ATTENDANCE_STATUS_COLORS[record.status] || colors.muted },
                        ]}
                      >
                        {record.status}
                      </Text>
                    </View>
                  </View>
                ))
              )}
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Assignments</Text>
              </View>
              <Text style={[styles.empty, { color: colors.muted }]}>None due.</Text>
            </View>
          </Card>
        </View>
      </View>

      <Modal
        visible={eventModalVisible}
        animationType="slide"
        transparent
        onRequestClose={closeEventModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView
              contentContainerStyle={styles.modalContent}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.modalTitle}>
                {editingEventId ? 'Edit event' : 'New event'}
              </Text>

              {eventError ? (
                <Banner message={eventError} onDismiss={() => setEventError('')} variant="error" />
              ) : null}

              <FormField
                label="Title"
                required
                onChangeText={(value) => setEventForm((form) => ({ ...form, title: value }))}
                placeholder="Midterm Exams"
                value={eventForm.title}
              />

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Category *</Text>
                <View style={styles.chipWrap}>
                  {EVENT_CATEGORIES.map((category) => {
                    const selected = eventForm.category === category.key;
                    return (
                      <Pressable
                        key={category.key}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        onPress={() =>
                          setEventForm((form) => ({ ...form, category: category.key }))
                        }
                        style={[
                          styles.chip,
                          selected
                            ? { backgroundColor: category.color, borderColor: category.color }
                            : null,
                        ]}
                      >
                        <Text style={[styles.chipText, selected ? styles.chipTextSelected : null]}>
                          {category.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <FormField
                hint="Use YYYY-MM-DD format."
                label="Start date"
                required
                onChangeText={(value) => setEventForm((form) => ({ ...form, startDate: value }))}
                placeholder="2026-11-10"
                value={eventForm.startDate}
              />

              <FormField
                hint="Leave blank to match the start date."
                label="End date"
                onChangeText={(value) => setEventForm((form) => ({ ...form, endDate: value }))}
                placeholder="2026-11-12"
                value={eventForm.endDate}
              />

              <FormField
                hint="Use HH:MM format."
                label="Start time"
                onChangeText={(value) => setEventForm((form) => ({ ...form, startTime: value }))}
                placeholder="09:00"
                value={eventForm.startTime}
              />

              <FormField
                hint="Use HH:MM format."
                label="End time"
                onChangeText={(value) => setEventForm((form) => ({ ...form, endTime: value }))}
                placeholder="12:00"
                value={eventForm.endTime}
              />

              <FormField
                label="Description"
                multiline
                onChangeText={(value) => setEventForm((form) => ({ ...form, description: value }))}
                placeholder="Optional details"
                value={eventForm.description}
              />

              <Button
                label="Save event"
                loading={savingEvent}
                onPress={saveEvent}
              />
              <Button label="Cancel" onPress={closeEventModal} variant="secondary" />

              {editingEventId ? (
                <Button label="Delete event" onPress={confirmDeleteEvent} variant="danger" />
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={leaveModalVisible}
        animationType="slide"
        transparent
        onRequestClose={closeLeaveModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView
              contentContainerStyle={styles.modalContent}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.modalTitle}>Apply for leave</Text>

              {leaveError ? (
                <Banner message={leaveError} onDismiss={() => setLeaveError('')} variant="error" />
              ) : null}

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Reason *</Text>
                <View style={styles.chipWrap}>
                  {LEAVE_REASONS.map((reason) => {
                    const selected = leaveForm.reason === reason.key;
                    return (
                      <Pressable
                        key={reason.key}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        onPress={() => setLeaveForm((form) => ({ ...form, reason: reason.key }))}
                        style={[styles.chip, selected ? styles.chipSelected : null]}
                      >
                        <Text style={[styles.chipText, selected ? styles.chipTextSelected : null]}>
                          {reason.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <FormField
                hint="Use YYYY-MM-DD format."
                label="Start date"
                required
                onChangeText={(value) => setLeaveForm((form) => ({ ...form, startDate: value }))}
                placeholder="2026-11-12"
                value={leaveForm.startDate}
              />

              <FormField
                hint="Leave blank to match the start date."
                label="End date"
                onChangeText={(value) => setLeaveForm((form) => ({ ...form, endDate: value }))}
                placeholder="2026-11-13"
                value={leaveForm.endDate}
              />

              <FormField
                label="Note"
                multiline
                onChangeText={(value) => setLeaveForm((form) => ({ ...form, note: value }))}
                placeholder="Optional note for the reviewer"
                value={leaveForm.note}
              />

              <Button
                label="Submit leave"
                loading={savingLeave}
                onPress={saveLeave}
              />
              <Button label="Cancel" onPress={closeLeaveModal} variant="secondary" />
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  layout: {
    gap: SPACING.md,
  },
  layoutWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  calendarColumn: {
    flex: 1.3,
    gap: SPACING.md,
  },
  detailsColumn: {
    flex: 1,
    gap: SPACING.md,
  },
  panel: {
    gap: SPACING.md,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navButtonText: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 28,
  },
  monthLabel: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
  },
  todayButton: {
    alignSelf: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  todayButtonText: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '800',
  },
  weekdayRow: {
    flexDirection: 'row',
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.xxs,
  },
  weekdayText: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.small,
    fontWeight: '800',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: `${100 / 7}%`,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADII.md,
    paddingVertical: SPACING.xxs,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  dayCellOutside: {
    opacity: 0.35,
  },
  dayCellSunday: {
    backgroundColor: COLORS.surfaceMuted,
  },
  dayCellSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayCellToday: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  dayNumber: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '700',
  },
  dayNumberOutside: {
    color: COLORS.muted,
  },
  dayNumberSunday: {
    color: COLORS.muted,
    fontWeight: '600',
  },
  dayNumberSelected: {
    color: COLORS.white,
    fontWeight: '900',
  },
  dayNumberToday: {
    color: COLORS.primary,
    fontWeight: '900',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 3,
    minHeight: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  selectedDateLabel: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '900',
  },
  section: {
    gap: SPACING.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
  },
  sectionAction: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs + 2,
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  sectionActionText: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.small,
    fontWeight: '800',
  },
  empty: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    fontStyle: 'italic',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.sm,
  },
  eventBar: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: 2,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '800',
  },
  itemMeta: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.small,
  },
  itemDescription: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.small,
    lineHeight: 17,
  },
  leaveRow: {
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.sm,
    gap: SPACING.xs,
  },
  reviewRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  approveButton: {
    flex: 1,
    minHeight: 40,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.success,
    backgroundColor: COLORS.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  approveText: {
    color: COLORS.success,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '800',
  },
  rejectButton: {
    flex: 1,
    minHeight: 40,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectText: {
    color: COLORS.danger,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '800',
  },
  statusChip: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
    backgroundColor: COLORS.surface,
  },
  statusText: {
    fontSize: TYPOGRAPHY.small,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  modalCard: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    maxHeight: '90%',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.floating,
  },
  modalContent: {
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '900',
  },
  fieldGroup: {
    gap: SPACING.xs,
  },
  fieldLabel: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.surfaceMuted,
  },
  chipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.small,
    fontWeight: '700',
  },
  chipTextSelected: {
    color: COLORS.darkText,
    fontWeight: '800',
  },
});
