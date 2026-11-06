export const EVENT_CATEGORIES = [
  { key: 'assignment', label: 'Assignment', color: '#F59E0B' },
  { key: 'holiday', label: 'Holiday', color: '#10B981' },
  { key: 'exam', label: 'Exam', color: '#EF4444' },
  { key: 'class_test', label: 'Class test', color: '#F97316' },
  { key: 'result_announcement', label: 'Result announcement', color: '#8B5CF6' },
  { key: 'orientation', label: 'Orientation', color: '#0EA5E9' },
  { key: 'convocation', label: 'Convocation', color: '#6366F1' },
  { key: 'personal_reasons', label: 'Personal reasons', color: '#94A3B8' },
  { key: 'festival_celebration', label: 'Festival celebration', color: '#EC4899' },
  { key: 'hackathon', label: 'Hackathon', color: '#14B8A6' },
  { key: 'college_events', label: 'College events', color: '#3B82F6' },
  { key: 'sick_leave', label: 'Sick leave', color: '#F43F5E' },
  { key: 'placement_drives', label: 'Placement drives', color: '#22C55E' },
  { key: 'company_work', label: 'Company work', color: '#78716C' },
  { key: 'interviews', label: 'Interviews', color: '#A855F7' },
  { key: 'family_functions', label: 'Family functions', color: '#EAB308' },
  { key: 'emergency', label: 'Emergency', color: '#B91C1C' },
  { key: 'travel', label: 'Travel', color: '#06B6D4' },
  { key: 'duty_leave', label: 'Duty leave', color: '#84CC16' },
  { key: 'others', label: 'Others', color: '#6B7280' },
];

export const CATEGORY_MAP = EVENT_CATEGORIES.reduce((map, category) => {
  map[category.key] = category;
  return map;
}, {});

export function categoryLabel(key) {
  return CATEGORY_MAP[key]?.label || key;
}

export function categoryColor(key) {
  return CATEGORY_MAP[key]?.color || '#6B7280';
}

export const LEAVE_REASONS = [
  { key: 'sick_leave', label: 'Sick leave' },
  { key: 'personal_reasons', label: 'Personal reasons' },
  { key: 'family_functions', label: 'Family functions' },
  { key: 'emergency', label: 'Emergency' },
  { key: 'travel', label: 'Travel' },
  { key: 'duty_leave', label: 'Duty leave' },
  { key: 'others', label: 'Others' },
];

export function leaveReasonLabel(key) {
  return LEAVE_REASONS.find((reason) => reason.key === key)?.label || key;
}

export const LEAVE_STATUS_COLORS = {
  pending: '#F59E0B',
  approved: '#16A34A',
  rejected: '#DC2626',
};
