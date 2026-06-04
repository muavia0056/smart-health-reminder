import React, { useCallback, useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../components/AppHeader';
import CircularProgress from '../../components/CircularProgress';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Shadow } from '../../theme/colors';
import { getUserHealthData, updateUserHealthData } from '../../services/userDataService';

const REMINDER_CHIPS = ['30 min', '1 hr', '2 hrs', '3 hrs', 'Off'];
const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MIN_GOAL = 4;
const MAX_GOAL = 16;
const MIN_GLASS_ML = 100;
const MAX_GLASS_ML = 750;
const GOAL_OPTIONS = Array.from({ length: MAX_GOAL - MIN_GOAL + 1 }, (_, i) => MIN_GOAL + i);
const GLASS_ML_PRESETS = [200, 250, 300, 500];

const WaterTrackerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [glasses, setGlasses] = useState(0);
  const [goal, setGoal] = useState(8);
  const [glassMl, setGlassMl] = useState(250);
  const [reminderChip, setReminderChip] = useState('1 hr');
  const [saving, setSaving] = useState(false);
  const pct = Math.min((glasses / goal) * 100, 100);
  const isGoalDone = glasses >= goal;

  useFocusEffect(
    useCallback(() => {
      getUserHealthData()
        .then(data => {
          setGlasses(Math.min(data.waterGlasses, data.waterGoalGlasses));
          setGoal(data.waterGoalGlasses);
          setGlassMl(data.waterGlassMl);
        })
        .catch(() => navigation.replace('Login'));
    }, [navigation]),
  );

  const saveGlasses = async (nextGlasses: number) => {
    const safeGlasses = Math.max(0, Math.min(nextGlasses, goal));
    setGlasses(safeGlasses);
    setSaving(true);
    try {
      await updateUserHealthData(current => ({ ...current, waterGlasses: safeGlasses }));
    } catch {
      navigation.replace('Login');
    } finally {
      setSaving(false);
    }
  };

  const saveWaterSettings = async (nextGoal: number, nextGlassMl: number) => {
    const safeGoal = Math.max(MIN_GOAL, Math.min(nextGoal, MAX_GOAL));
    const safeGlassMl = Math.max(MIN_GLASS_ML, Math.min(nextGlassMl, MAX_GLASS_ML));
    const safeGlasses = Math.min(glasses, safeGoal);
    setGoal(safeGoal);
    setGlassMl(safeGlassMl);
    setGlasses(safeGlasses);
    setSaving(true);
    try {
      await updateUserHealthData(current => ({
        ...current,
        waterGlasses: safeGlasses,
        waterGoalGlasses: safeGoal,
        waterGlassMl: safeGlassMl,
      }));
    } catch {
      navigation.replace('Login');
    } finally {
      setSaving(false);
    }
  };

  const markDoneToday = () => saveGlasses(glasses + 1);
  const resetToday = () => saveGlasses(0);

  const weekValues = [0, 0, 0, 0, 0, 0, glasses];
  const chartMax = Math.max(goal, glasses, 1);
  const yAxisLabels = [chartMax, Math.round(chartMax * 0.75), Math.round(chartMax * 0.5), Math.round(chartMax * 0.25), 0];
  const weeklyAverage = Math.round(glasses / 7);
  const remainingGlasses = Math.max(goal - glasses, 0);
  const totalMl = glasses * glassMl;
  const goalMl = goal * glassMl;

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="Water Tracker" subtitle="Stay hydrated" showBack onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.progressSection}>
          <CircularProgress percentage={pct} size={200} strokeWidth={18} color={Colors.primaryBlue} label={`${glasses}/${goal}`} sublabel="glasses" />
          <Text style={styles.progressLabel}>
            {isGoalDone ? 'Daily goal completed' : `${remainingGlasses} glasses left today`} | {totalMl}/{goalMl} ml
          </Text>
        </View>

        <View style={styles.actionCard}>
          <View style={styles.actionHeader}>
            <View>
              <Text style={styles.actionTitle}>Today's Water</Text>
              <Text style={styles.actionSubtitle}>{Math.round(pct)}% of your daily goal</Text>
            </View>
            <View style={[styles.doneBadge, isGoalDone && styles.doneBadgeActive]}>
              <Icon name={isGoalDone ? 'checkmark-circle' : 'ellipse-outline'} size={16} color={isGoalDone ? '#FFFFFF' : Colors.primaryBlue} />
              <Text style={[styles.doneBadgeText, isGoalDone && styles.doneBadgeTextActive]}>
                {isGoalDone ? 'Done' : 'Pending'}
              </Text>
            </View>
          </View>
          <View style={styles.counterValueWrap}>
            <Text style={styles.counterValue}>{glasses}</Text>
            <Text style={styles.counterLabel}>glasses added</Text>
          </View>
          <View style={styles.primaryActions}>
            <PrimaryButton
              label={isGoalDone ? 'Done Today' : 'Mark as Done Today'}
              icon={isGoalDone ? 'checkmark-circle' : 'checkmark-done'}
              onPress={markDoneToday}
              disabled={isGoalDone || saving}
              variant={isGoalDone ? 'ghost' : 'outline'}
              style={styles.doneActionButton}
            />
          </View>
        </View>

        <View style={styles.glassGrid}>
          {Array.from({ length: goal }).map((_, i) => (
            <View key={i} style={[styles.glassItem, { backgroundColor: i < glasses ? Colors.primaryBlue : Colors.surfaceTertiary }]}
              accessibilityLabel={`Water glass ${i + 1}`}>
              <Icon name="water" size={26} color={i < glasses ? '#FFFFFF' : '#D1D5DB'} />
              <Text style={[styles.glassNumber, i < glasses && styles.glassNumberActive]}>{i + 1}</Text>
            </View>
          ))}
        </View>

        <View style={styles.quickAddRow}>
          <TouchableOpacity
            style={[styles.quickAddBtn, styles.quickResetBtn]}
            onPress={resetToday}
            disabled={saving || glasses === 0}
            activeOpacity={0.85}>
            <Text style={[styles.quickAddText, styles.quickResetText]}>Reset Today</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.settingsCard}>
          <View style={styles.settingBlock}>
            <View style={styles.settingRow}>
              <View>
                <Text style={styles.settingLabel}>Daily Goal</Text>
                <Text style={styles.settingHint}>{MIN_GOAL}-{MAX_GOAL} glasses per day</Text>
              </View>
              <View style={styles.goalBadge}><Text style={styles.goalBadgeText}>{goal} glasses</Text></View>
            </View>
            <View style={styles.goalOptionRow}>
              {GOAL_OPTIONS.map(option => (
                <TouchableOpacity
                  key={option}
                  style={[styles.goalOptionChip, goal === option && styles.goalOptionChipActive]}
                  onPress={() => saveWaterSettings(option, glassMl)}
                  disabled={saving}>
                  <Text style={[styles.goalOptionText, goal === option && styles.goalOptionTextActive]}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.sliderTrack}>
              <View style={[styles.sliderFill, { width: `${((goal - MIN_GOAL) / (MAX_GOAL - MIN_GOAL)) * 100}%` as any }]} />
            </View>
            <View style={styles.sliderEnds}>
              <Text style={styles.sliderEndText}>{MIN_GOAL}</Text>
              <Text style={styles.sliderEndText}>{MAX_GOAL}</Text>
            </View>
          </View>

          <View style={styles.settingBlock}>
            <View style={styles.settingRow}>
              <View>
                <Text style={styles.settingLabel}>Glass Size</Text>
                <Text style={styles.settingHint}>Water counted for each glass</Text>
              </View>
              <View style={styles.goalBadge}><Text style={styles.goalBadgeText}>{glassMl} ml</Text></View>
            </View>
            <View style={styles.mlPresetRow}>
              {GLASS_ML_PRESETS.map(ml => (
                <TouchableOpacity key={ml} style={[styles.mlPresetChip, glassMl === ml && styles.mlPresetChipActive]} onPress={() => saveWaterSettings(goal, ml)} disabled={saving}>
                  <Text style={[styles.mlPresetText, glassMl === ml && styles.mlPresetTextActive]}>{ml} ml</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.settingHint}>Daily target: {goalMl} ml</Text>
          </View>

          <Text style={styles.settingLabel}>Reminder Every</Text>
          <View style={styles.reminderChips}>
            {REMINDER_CHIPS.map(c => (
              <TouchableOpacity key={c} style={[styles.reminderChip, reminderChip === c && styles.reminderChipActive]} onPress={() => setReminderChip(c)}>
                <Text style={[styles.reminderChipText, reminderChip === c && styles.reminderChipTextActive]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Text style={styles.chartTitle}>This Week</Text>
        <View style={styles.chartCard}>
          <View style={styles.weekChart}>
            <View style={styles.yAxis}>
              {yAxisLabels.map((label, index) => (
                <Text key={`${label}-${index}`} style={styles.yAxisLabel}>{label}</Text>
              ))}
            </View>
            <View style={styles.plotArea}>
              <View style={styles.gridLines}>
                {yAxisLabels.map((_, index) => (
                  <View key={index} style={styles.gridLine} />
                ))}
              </View>
              <View style={styles.barRow}>
                {weekValues.map((value, index) => {
                  const barHeight = `${Math.max((value / chartMax) * 100, value > 0 ? 6 : 1)}%` as any;
                  const isToday = index === weekValues.length - 1;
                  return (
                    <View key={WEEK_DAYS[index]} style={styles.barColumn}>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { height: barHeight }, isToday && styles.todayBarFill]} />
                      </View>
                      <Text style={[styles.barLabel, isToday && styles.todayBarLabel]}>{WEEK_DAYS[index]}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
          <View style={styles.chartStats}>
            <View style={styles.statPill}><Text style={styles.statPillText}>Weekly Avg: {weeklyAverage} glasses</Text></View>
            <View style={styles.statPill}><Text style={styles.statPillText}>Best Day: Today {glasses}/{goal}</Text></View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scroll: { paddingBottom: 40 },
  progressSection: { alignItems: 'center', paddingVertical: 24 },
  progressLabel: { fontSize: 14, color: Colors.textSecondary, marginTop: 12 },
  actionCard: { backgroundColor: Colors.cardSurface, marginHorizontal: 20, borderRadius: 16, padding: 16, ...Shadow },
  actionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  actionTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  actionSubtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  doneBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#E0F2FE', borderRadius: 18, paddingHorizontal: 10, paddingVertical: 6 },
  doneBadgeActive: { backgroundColor: Colors.primaryGreen },
  doneBadgeText: { fontSize: 12, color: Colors.primaryBlue, fontWeight: '700' },
  doneBadgeTextActive: { color: '#FFFFFF' },
  counterValueWrap: { minWidth: 116, alignItems: 'center', marginTop: 18 },
  counterValue: { fontSize: 34, lineHeight: 38, fontWeight: '800', color: Colors.primaryBlue },
  counterLabel: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  primaryActions: { alignItems: 'center', marginTop: 18 },
  doneActionButton: { width: '100%', maxWidth: 320 },
  glassGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 20, paddingHorizontal: 20 },
  glassItem: { width: 62, height: 72, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  glassNumber: { fontSize: 11, fontWeight: '700', color: Colors.textTertiary, marginTop: 3 },
  glassNumberActive: { color: '#FFFFFF' },
  quickAddRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20, paddingHorizontal: 20 },
  quickAddBtn: { backgroundColor: '#E0F2FE', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10 },
  quickAddText: { fontSize: 13, fontWeight: '600', color: '#0369A1' },
  quickResetBtn: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: Colors.borderDefault },
  quickResetText: { color: Colors.textSecondary },
  settingsCard: { backgroundColor: Colors.cardSurface, margin: 20, borderRadius: 16, padding: 16, ...Shadow },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  settingLabel: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, marginBottom: 8, marginTop: 4 },
  settingHint: { fontSize: 12, color: Colors.textTertiary, marginTop: -4 },
  settingBlock: { marginBottom: 18 },
  goalOptionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  goalOptionChip: { minWidth: 38, alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 18, backgroundColor: Colors.surfaceTertiary },
  goalOptionChipActive: { backgroundColor: Colors.primaryBlue },
  goalOptionText: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary },
  goalOptionTextActive: { color: '#FFFFFF' },
  goalBadge: { backgroundColor: Colors.primaryBlue, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  goalBadgeText: { fontSize: 12, color: '#FFFFFF', fontWeight: '600' },
  sliderTrack: { height: 6, backgroundColor: Colors.surfaceTertiary, borderRadius: 3, overflow: 'hidden' },
  sliderFill: { height: 6, backgroundColor: Colors.primaryBlue, borderRadius: 3 },
  sliderEnds: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4, marginBottom: 16 },
  sliderEndText: { fontSize: 11, color: Colors.textTertiary },
  mlPresetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  mlPresetChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18, backgroundColor: Colors.surfaceTertiary },
  mlPresetChipActive: { backgroundColor: Colors.primaryBlue },
  mlPresetText: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },
  mlPresetTextActive: { color: '#FFFFFF' },
  reminderChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  reminderChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.surfaceTertiary },
  reminderChipActive: { backgroundColor: Colors.primaryBlue },
  reminderChipText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  reminderChipTextActive: { color: '#FFFFFF' },
  chartTitle: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary, paddingHorizontal: 20, marginBottom: 12 },
  chartCard: { backgroundColor: Colors.cardSurface, marginHorizontal: 20, borderRadius: 16, padding: 16, ...Shadow, overflow: 'hidden' },
  weekChart: { flexDirection: 'row', width: '100%', height: 176 },
  yAxis: { width: 28, justifyContent: 'space-between', paddingBottom: 30, alignItems: 'flex-end' },
  yAxisLabel: { fontSize: 11, color: Colors.textTertiary },
  plotArea: { flex: 1, marginLeft: 10, overflow: 'hidden' },
  gridLines: { ...StyleSheet.absoluteFillObject, justifyContent: 'space-between', paddingBottom: 30 },
  gridLine: { height: 1, borderTopWidth: 1, borderTopColor: '#BAE6FD', borderStyle: 'dashed', opacity: 0.75 },
  barRow: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingBottom: 0 },
  barColumn: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end', minWidth: 0 },
  barTrack: { flex: 1, width: 16, justifyContent: 'flex-end' },
  barFill: { width: '100%', minHeight: 2, borderRadius: 8, backgroundColor: '#BAE6FD' },
  todayBarFill: { backgroundColor: Colors.primaryBlue },
  barLabel: { width: '100%', textAlign: 'center', fontSize: 11, color: Colors.textSecondary, marginTop: 10 },
  todayBarLabel: { color: Colors.primaryBlue, fontWeight: '700' },
  chartStats: { flexDirection: 'row', gap: 8, marginTop: 12, justifyContent: 'center' },
  statPill: { backgroundColor: Colors.surfaceSecondary, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  statPillText: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
});

export default WaterTrackerScreen;
