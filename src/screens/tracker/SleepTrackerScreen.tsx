import React, { useCallback, useState } from 'react';
import {
  View, Text, SafeAreaView, ScrollView, TouchableOpacity,
  StyleSheet, StatusBar,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../components/AppHeader';
import PrimaryButton from '../../components/PrimaryButton';
import CircularProgress from '../../components/CircularProgress';
import { Colors, Shadow } from '../../theme/colors';
import { SleepLog, getUserHealthData, updateUserHealthData } from '../../services/userDataService';

const QUALITY_OPTIONS = ['Poor', 'Fair', 'Good', 'Excellent'];
const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MAX_HOURS = 10;

const SleepTrackerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [bedtime, setBedtime] = useState('11:00 PM');
  const [wakeTime, setWakeTime] = useState('07:00 AM');
  const [quality, setQuality] = useState('Good');
  const [logs, setLogs] = useState<SleepLog[]>([]);
  const [saved, setSaved] = useState(false);

  const latestSleep = logs[0];
  const sleepHours = latestSleep?.hours ?? 0;
  const goalHours = 8;
  const pct = Math.min((sleepHours / goalHours) * 100, 100);

  useFocusEffect(
    useCallback(() => {
      getUserHealthData()
        .then(data => setLogs(data.sleepLogs))
        .catch(() => navigation.replace('Login'));
    }, [navigation]),
  );

  const handleLog = async () => {
    const newLog = {
      id: String(Date.now()),
      bedtime,
      wakeTime,
      quality,
      hours: 8,
      date: new Date().toISOString(),
    };
    const data = await updateUserHealthData(current => ({
      ...current,
      sleepLogs: [newLog, ...current.sleepLogs],
    }));
    setLogs(data.sleepLogs);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="Sleep Tracker" subtitle="Rest well, live well" showBack onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Circular Progress */}
        <View style={styles.progressSection}>
          <CircularProgress percentage={pct} size={200} strokeWidth={18} color={Colors.accentPurple} label={`${sleepHours}h`} sublabel={latestSleep ? 'last log' : 'no logs'} />
          <View style={styles.sleepMeta}>
            <View style={styles.metaItem}>
              <Icon name="moon" size={16} color={Colors.accentPurple} />
              <Text style={styles.metaLabel}>Bedtime</Text>
              <Text style={styles.metaValue}>{latestSleep?.bedtime ?? '--'}</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Icon name="sunny" size={16} color={Colors.accentYellow} />
              <Text style={styles.metaLabel}>Wake Up</Text>
              <Text style={styles.metaValue}>{latestSleep?.wakeTime ?? '--'}</Text>
            </View>
          </View>
        </View>

        {/* Log Sleep Card */}
        <View style={styles.logCard}>
          <Text style={styles.logCardTitle}>🌙 Log Sleep</Text>

          <Text style={styles.fieldLabel}>Bedtime</Text>
          <View style={styles.timePickerRow}>
            {['09:00 PM', '10:00 PM', '11:00 PM', '12:00 AM'].map(t => (
              <TouchableOpacity key={t} style={[styles.timeChip, bedtime === t && styles.timeChipActive]} onPress={() => setBedtime(t)}>
                <Text style={[styles.timeChipText, bedtime === t && styles.timeChipTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>Wake Up Time</Text>
          <View style={styles.timePickerRow}>
            {['05:00 AM', '06:00 AM', '07:00 AM', '08:00 AM'].map(t => (
              <TouchableOpacity key={t} style={[styles.timeChip, wakeTime === t && styles.timeChipActive]} onPress={() => setWakeTime(t)}>
                <Text style={[styles.timeChipText, wakeTime === t && styles.timeChipTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>Sleep Quality</Text>
          <View style={styles.qualityRow}>
            {QUALITY_OPTIONS.map(q => (
              <TouchableOpacity key={q} style={[styles.qualityChip, quality === q && styles.qualityChipActive]} onPress={() => setQuality(q)}>
                <Text style={[styles.qualityChipText, quality === q && styles.qualityChipTextActive]}>{q}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.logBtnWrapper}>
            <PrimaryButton
              label={saved ? '✓ Saved!' : 'Log Sleep'}
              onPress={handleLog}
              icon={saved ? undefined : 'moon'}
              variant={saved ? 'ghost' : 'primary'}
            />
          </View>
        </View>

        {/* Weekly Bar Chart */}
        <Text style={styles.sectionTitle}>This Week</Text>
        <View style={styles.weekCard}>
          <View style={styles.barsRow}>
            {WEEK_DAYS.map((day, i) => {
              const log = logs[i];
              const hours = log?.hours ?? 0;
              const barPct = (hours / MAX_HOURS) * 100;
              const isToday = i === 6;
              return (
                <View key={day} style={styles.barCol}>
                  <Text style={styles.barHourText}>{hours}h</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { height: `${barPct}%` as any, backgroundColor: isToday ? Colors.accentPurple : '#DDD6FE' }]} />
                  </View>
                  <Text style={[styles.barDayLabel, isToday && styles.barDayLabelToday]}>{day}</Text>
                </View>
              );
            })}
          </View>
          <View style={styles.weekStats}>
            <View style={styles.weekStatItem}>
              <Text style={styles.weekStatValue}>{logs.length ? `${sleepHours}h` : '0h'}</Text>
              <Text style={styles.weekStatLabel}>Avg Sleep</Text>
            </View>
            <View style={styles.weekStatItem}>
              <Text style={styles.weekStatValue}>{logs.length}/7</Text>
              <Text style={styles.weekStatLabel}>Goal Days</Text>
            </View>
            <View style={styles.weekStatItem}>
              <Text style={styles.weekStatValue}>{logs.length ? `${Math.max(...logs.map(log => log.hours))}h` : '0h'}</Text>
              <Text style={styles.weekStatLabel}>Best Night</Text>
            </View>
          </View>
        </View>

        {/* Sleep Tips */}
        <View style={styles.tipCard}>
          <Icon name="bulb-outline" size={18} color={Colors.accentPurple} style={{ marginBottom: 8 }} />
          <Text style={styles.tipTitle}>Sleep Better Tonight</Text>
          <Text style={styles.tipBody}>Avoid screens 1 hour before bed and keep your room cool and dark to improve your sleep quality naturally.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scroll: { paddingBottom: 40 },
  progressSection: { alignItems: 'center', paddingTop: 24 },
  sleepMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 20, backgroundColor: Colors.cardSurface, borderRadius: 16, padding: 16, marginHorizontal: 20, ...Shadow, width: '85%' },
  metaItem: { flex: 1, alignItems: 'center', gap: 4 },
  metaLabel: { fontSize: 12, color: Colors.textSecondary },
  metaValue: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  metaDivider: { width: 1, height: 40, backgroundColor: Colors.borderDefault },
  logCard: { backgroundColor: Colors.cardSurface, marginHorizontal: 20, marginTop: 20, borderRadius: 16, padding: 16, ...Shadow },
  logCardTitle: { fontSize: 14, fontWeight: '600', color: '#6D28D9', marginBottom: 16 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, marginBottom: 8, marginTop: 4 },
  timePickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  timeChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.surfaceTertiary, borderWidth: 1, borderColor: Colors.borderDefault },
  timeChipActive: { backgroundColor: Colors.accentPurple, borderColor: Colors.accentPurple },
  timeChipText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  timeChipTextActive: { color: '#FFFFFF' },
  qualityRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  qualityChip: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: Colors.surfaceTertiary, alignItems: 'center' },
  qualityChipActive: { backgroundColor: Colors.accentPurple },
  qualityChipText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  qualityChipTextActive: { color: '#FFFFFF' },
  logBtnWrapper: { marginTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary, paddingHorizontal: 20, marginTop: 24, marginBottom: 12 },
  weekCard: { backgroundColor: Colors.cardSurface, marginHorizontal: 20, borderRadius: 16, padding: 16, ...Shadow },
  barsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 },
  barCol: { alignItems: 'center', flex: 1, gap: 4 },
  barHourText: { fontSize: 9, color: Colors.textTertiary },
  barTrack: { width: 28, flex: 1, backgroundColor: Colors.surfaceTertiary, borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', borderRadius: 6 },
  barDayLabel: { fontSize: 10, color: Colors.textSecondary },
  barDayLabelToday: { color: Colors.accentPurple, fontWeight: '700' },
  weekStats: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: Colors.borderDefault },
  weekStatItem: { alignItems: 'center' },
  weekStatValue: { fontSize: 18, fontWeight: '700', color: Colors.accentPurple },
  weekStatLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  tipCard: { backgroundColor: '#F5F3FF', marginHorizontal: 20, marginTop: 16, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#DDD6FE' },
  tipTitle: { fontSize: 14, fontWeight: '600', color: '#6D28D9', marginBottom: 6 },
  tipBody: { fontSize: 13, color: '#4C1D95', lineHeight: 20 },
});

export default SleepTrackerScreen;
