import React, { useCallback, useState } from 'react';
import {
  View, Text, SafeAreaView, ScrollView, TouchableOpacity,
  StyleSheet, StatusBar, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../components/AppHeader';
import PrimaryButton from '../../components/PrimaryButton';
import InputField from '../../components/InputField';
import { Colors, Shadow } from '../../theme/colors';
import { ExerciseLog, getUserHealthData, updateUserHealthData } from '../../services/userDataService';

const EXERCISE_TYPES = [
  { id: '1', label: 'Walking', icon: 'walk', color: '#F97316' },
  { id: '2', label: 'Running', icon: 'fitness', color: '#EF4444' },
  { id: '3', label: 'Cycling', icon: 'bicycle', color: '#0EA5E9' },
  { id: '4', label: 'Swimming', icon: 'water', color: '#8B5CF6' },
  { id: '5', label: 'Gym', icon: 'barbell', color: '#10B981' },
  { id: '6', label: 'Yoga', icon: 'body', color: '#F59E0B' },
];

const ExerciseTrackerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [selected, setSelected] = useState('Walking');
  const [duration, setDuration] = useState('');
  const [logs, setLogs] = useState<ExerciseLog[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const totalMins = logs.reduce((sum, l) => sum + parseInt(l.duration), 0);
  const totalCals = logs.reduce((sum, l) => sum + l.calories, 0);
  const goalMins = 60;
  const pct = Math.min((totalMins / goalMins) * 100, 100);

  useFocusEffect(
    useCallback(() => {
      getUserHealthData()
        .then(data => setLogs(data.exerciseLogs))
        .catch(() => navigation.replace('Login'));
    }, [navigation]),
  );

  const validate = () => {
    const e: Record<string, string> = {};
    if (!duration.trim()) e.duration = 'Duration is required';
    else if (isNaN(Number(duration)) || Number(duration) <= 0) e.duration = 'Enter a valid number of minutes';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAdd = async () => {
    if (!validate()) return;
    const newLog = {
      id: String(Date.now()),
      type: selected,
      duration: `${duration} min`,
      calories: Math.round(Number(duration) * 4),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
    const data = await updateUserHealthData(current => ({
      ...current,
      exerciseLogs: [newLog, ...current.exerciseLogs],
    }));
    setLogs(data.exerciseLogs);
    setDuration('');
    setErrors({});
  };

  const deleteLog = (id: string) => {
    Alert.alert('Delete Entry', 'Remove this exercise entry?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        const data = await updateUserHealthData(current => ({
          ...current,
          exerciseLogs: current.exerciseLogs.filter(l => l.id !== id),
        }));
        setLogs(data.exerciseLogs);
      } },
    ]);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="Exercise Tracker" subtitle="Stay active every day" showBack onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Summary Banner */}
        <View style={styles.summaryBanner}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{totalMins}</Text>
            <Text style={styles.summaryLabel}>Minutes</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{totalCals}</Text>
            <Text style={styles.summaryLabel}>Calories</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{logs.length}</Text>
            <Text style={styles.summaryLabel}>Sessions</Text>
          </View>
        </View>

        {/* Goal Progress Bar */}
        <View style={styles.goalCard}>
          <View style={styles.goalRow}>
            <Text style={styles.goalLabel}>Daily Goal: {goalMins} min</Text>
            <Text style={styles.goalPct}>{Math.round(pct)}%</Text>
          </View>
          <View style={styles.goalTrack}>
            <View style={[styles.goalFill, { width: `${pct}%` as any }]} />
          </View>
          <Text style={styles.goalSub}>{totalMins} of {goalMins} minutes completed</Text>
        </View>

        {/* Log New Activity */}
        <View style={styles.logCard}>
          <Text style={styles.logCardTitle}>📝 Log Activity</Text>
          <Text style={styles.subLabel}>Exercise Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.typeRow}>
            {EXERCISE_TYPES.map(et => (
              <TouchableOpacity
                key={et.id}
                onPress={() => setSelected(et.label)}
                style={[styles.typeChip, { borderColor: et.color, backgroundColor: selected === et.label ? et.color : '#FFF' }]}>
                <Icon name={et.icon} size={18} color={selected === et.label ? '#FFF' : et.color} />
                <Text style={[styles.typeChipText, { color: selected === et.label ? '#FFF' : et.color }]}>{et.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={styles.durationRow}>
            <InputField
              label="Duration (minutes)"
              placeholder="e.g. 30"
              value={duration}
              onChangeText={t => { setDuration(t); setErrors(e => ({ ...e, duration: undefined as any })); }}
              keyboardType="numeric"
              leftIcon="time-outline"
              error={errors.duration}
              style={{ flex: 1 }}
            />
          </View>
          <View style={styles.addBtnWrapper}>
            <PrimaryButton label="Add Activity" onPress={handleAdd} icon="add-circle" size="md" />
          </View>
        </View>

        {/* Activity Log */}
        <Text style={styles.sectionTitle}>Today's Activities</Text>
        {logs.length === 0 ? (
          <Text style={styles.emptyText}>No activities logged yet. Start moving!</Text>
        ) : (
          logs.map(log => {
            const et = EXERCISE_TYPES.find(e => e.label === log.type);
            return (
              <View key={log.id} style={styles.logItem}>
                <View style={[styles.logIcon, { backgroundColor: (et?.color ?? '#10B981') + '20' }]}>
                  <Icon name={et?.icon ?? 'fitness'} size={22} color={et?.color ?? '#10B981'} />
                </View>
                <View style={styles.logCenter}>
                  <Text style={styles.logType}>{log.type}</Text>
                  <Text style={styles.logDetail}>{log.time} · {log.duration} · {log.calories} kcal</Text>
                </View>
                <TouchableOpacity onPress={() => deleteLog(log.id)} style={styles.logDelete}>
                  <Icon name="trash-outline" size={18} color={Colors.accentRed} />
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scroll: { paddingBottom: 40 },
  summaryBanner: {
    flexDirection: 'row',
    backgroundColor: Colors.accentOrange,
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: 28, fontWeight: '700', color: '#FFFFFF' },
  summaryLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  summaryDivider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.3)' },
  goalCard: { backgroundColor: Colors.cardSurface, marginHorizontal: 20, marginTop: 16, borderRadius: 16, padding: 16, ...Shadow },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  goalLabel: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  goalPct: { fontSize: 14, fontWeight: '700', color: Colors.accentOrange },
  goalTrack: { height: 8, backgroundColor: Colors.surfaceTertiary, borderRadius: 4, overflow: 'hidden' },
  goalFill: { height: 8, backgroundColor: Colors.accentOrange, borderRadius: 4 },
  goalSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 6 },
  logCard: { backgroundColor: Colors.cardSurface, marginHorizontal: 20, marginTop: 16, borderRadius: 16, padding: 16, ...Shadow },
  logCardTitle: { fontSize: 14, fontWeight: '600', color: '#0369A1', marginBottom: 16 },
  subLabel: { fontSize: 13, fontWeight: '500', color: Colors.textSecondary, marginBottom: 10 },
  typeRow: { gap: 8, paddingBottom: 4, marginBottom: 16 },
  typeChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5, marginRight: 8 },
  typeChipText: { fontSize: 13, fontWeight: '600' },
  durationRow: { flexDirection: 'row', gap: 12 },
  addBtnWrapper: { marginTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary, paddingHorizontal: 20, marginTop: 24, marginBottom: 12 },
  emptyText: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginTop: 20 },
  logItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.cardSurface, marginHorizontal: 20, marginBottom: 10, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.borderDefault, ...Shadow },
  logIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  logCenter: { flex: 1, marginLeft: 12 },
  logType: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  logDetail: { fontSize: 12, color: Colors.textSecondary, marginTop: 3 },
  logDelete: { padding: 6 },
});

export default ExerciseTrackerScreen;
