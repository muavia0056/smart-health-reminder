import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';

type StatusType =
  | 'taken'
  | 'skipped'
  | 'pending'
  | 'upcoming'
  | 'missed'
  | 'completed'
  | 'active';

interface StatusBadgeProps {
  status: StatusType;
  style?: StyleProp<ViewStyle>;
}

const STATUS_CONFIG: Record<
  StatusType,
  { bg: string; text: string; label: string }
> = {
  taken:     { bg: '#D1FAE5', text: '#065F46', label: 'Taken' },
  completed: { bg: '#D1FAE5', text: '#065F46', label: 'Completed' },
  skipped:   { bg: '#FEE2E2', text: '#991B1B', label: 'Skipped' },
  missed:    { bg: '#FEE2E2', text: '#991B1B', label: 'Missed' },
  pending:   { bg: '#FEF3C7', text: '#92400E', label: 'Pending' },
  upcoming:  { bg: '#EDE9FE', text: '#5B21B6', label: 'Upcoming' },
  active:    { bg: '#DBEAFE', text: '#1E40AF', label: 'Active' },
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, style }) => {
  const config = STATUS_CONFIG[status];
  return (
    <View style={[styles.badge, { backgroundColor: config.bg }, style]}>
      <Text style={[styles.label, { color: config.text }]}>{config.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
  },
});

export default StatusBadge;
