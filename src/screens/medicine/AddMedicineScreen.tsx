import React, { useState } from 'react';
import {
  View, Text, ScrollView, KeyboardAvoidingView, TouchableOpacity,
  Platform, SafeAreaView, StyleSheet, StatusBar, Alert,
} from 'react-native';
import DatePicker from 'react-native-date-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../components/AppHeader';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Shadow } from '../../theme/colors';
import { saveMedicine } from '../../services/userDataService';

const FREQUENCY_OPTIONS = [
  { label: 'Daily', icon: 'calendar' }, { label: 'Weekly', icon: 'calendar-outline' },
  { label: 'Custom', icon: 'settings' }, { label: 'As Needed', icon: 'help-circle' },
];
const COLORS = ['#EF4444', '#F97316', '#F59E0B', '#10B981', '#0EA5E9', '#8B5CF6', '#EC4899', '#64748B'];

const parseTimeToDate = (time: string) => {
  const match = time.match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/i);
  const date = new Date();
  if (!match) return date;
  const [, hourText, minuteText, periodText] = match;
  const period = periodText.toUpperCase();
  let hour = Number(hourText) % 12;
  if (period === 'PM') hour += 12;
  date.setHours(hour, Number(minuteText), 0, 0);
  return date;
};

const formatTime = (value: Date) => value.toLocaleTimeString('en-US', {
  hour: '2-digit',
  minute: '2-digit',
});

const formatDate = (value: Date) => value.toLocaleDateString('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const parseDisplayDate = (value?: string) => {
  if (!value) return new Date();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
};

const getScheduleForTime = (time: string) => {
  const hour = parseTimeToDate(time).getHours();
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  if (hour < 21) return 'Evening';
  return 'Night';
};

const SectionCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={styles.sectionCard}>{children}</View>
);
const SectionLabel: React.FC<{ icon: string; label: string }> = ({ icon, label }) => (
  <Text style={styles.sectionLabel}>{icon} {label}</Text>
);
const ToggleRow: React.FC<{ icon: string; label: string; value: boolean; onToggle: () => void }> = ({ icon, label, value, onToggle }) => (
  <View style={styles.toggleRow}>
    <Icon name={icon} size={18} color={Colors.textSecondary} />
    <Text style={styles.toggleLabel}>{label}</Text>
    <TouchableOpacity style={[styles.toggleSwitch, value && styles.toggleSwitchOn]} onPress={onToggle}>
      <View style={[styles.toggleThumb, value && styles.toggleThumbOn]} />
    </TouchableOpacity>
  </View>
);

const AddMedicineScreen: React.FC<{ navigation: any; route?: any }> = ({ navigation, route }) => {
  const editing = route?.params?.medicine;
  const [name, setName] = useState(editing?.name ?? '');
  const [dosage, setDosage] = useState(editing?.dosage ?? '');
  const [notes, setNotes] = useState(editing?.notes ?? '');
  const [frequency, setFrequency] = useState(editing?.frequency ?? 'Daily');
  const [reminderTimes, setReminderTimes] = useState<string[]>(editing?.reminderTimes ?? [editing?.time ?? '08:00 AM']);
  const [startDate, setStartDate] = useState(parseDisplayDate(editing?.startDate));
  const [endDate, setEndDate] = useState(parseDisplayDate(editing?.endDate));
  const [startDatePicked, setStartDatePicked] = useState(Boolean(editing?.startDate));
  const [endDatePicked, setEndDatePicked] = useState(Boolean(editing?.endDate));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerMode, setPickerMode] = useState<'date' | 'time'>('time');
  const [pickerTarget, setPickerTarget] = useState<'startDate' | 'endDate' | 'newTime' | number>('newTime');
  const [reminderSound, setReminderSound] = useState(true);
  const [vibration, setVibration] = useState(true);
  const [snooze, setSnooze] = useState(false);
  const [selectedColor, setSelectedColor] = useState(editing?.color ?? '#10B981');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Medicine name is required';
    if (!dosage.trim()) e.dosage = 'Dosage is required';
    if (reminderTimes.length === 0) e.reminderTimes = 'At least one reminder time is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    const primaryTime = reminderTimes[0] ?? '08:00 AM';
    const medicine = {
      id: editing?.id ?? String(Date.now()),
      name: name.trim(),
      dosage: dosage.trim(),
      notes: notes.trim(),
      time: primaryTime,
      reminderTimes,
      startDate: startDatePicked ? formatDate(startDate) : undefined,
      endDate: endDatePicked ? formatDate(endDate) : undefined,
      schedule: getScheduleForTime(primaryTime),
      frequency,
      active: true,
      color: selectedColor,
    };

    try {
      await saveMedicine(medicine);
      navigation.goBack();
    } catch (error) {
      Alert.alert('Save Failed', error instanceof Error ? error.message : 'Unable to save medicine.');
    } finally {
      setLoading(false);
    }
  };

  const openTimePicker = (target: 'newTime' | number) => {
    setPickerMode('time');
    setPickerTarget(target);
    setPickerOpen(true);
  };

  const openDatePicker = (target: 'startDate' | 'endDate') => {
    setPickerMode('date');
    setPickerTarget(target);
    setPickerOpen(true);
  };

  const removeTime = (index: number) => {
    setReminderTimes(times => times.filter((_, i) => i !== index));
  };

  const handlePickerConfirm = (value: Date) => {
    setPickerOpen(false);
    if (pickerTarget === 'startDate') {
      setStartDate(value);
      setStartDatePicked(true);
      return;
    }
    if (pickerTarget === 'endDate') {
      setEndDate(value);
      setEndDatePicked(true);
      return;
    }
    const nextTime = formatTime(value);
    setReminderTimes(times => {
      if (typeof pickerTarget === 'number') {
        return times.map((time, index) => index === pickerTarget ? nextTime : time);
      }
      return [...times, nextTime];
    });
    setErrors(e => ({ ...e, reminderTimes: undefined as any }));
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title={editing ? 'Edit Medicine' : 'Add Medicine'} showBack onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          <SectionCard>
            <SectionLabel icon="💊" label="Medicine Info" />
            <InputField label="Medicine Name" placeholder="e.g. Panadol, Vitamin C, Metformin" value={name}
              onChangeText={t => { setName(t); setErrors(e => ({ ...e, name: undefined as any })); }}
              error={errors.name} style={styles.field} />
            <InputField label="Dosage" placeholder="e.g. 1 tablet, 500mg, 2 capsules" value={dosage}
              onChangeText={t => { setDosage(t); setErrors(e => ({ ...e, dosage: undefined as any })); }}
              error={errors.dosage} style={styles.field} />
            <InputField label="Notes (Optional)" placeholder="e.g. Take after meals, Do not crush"
              value={notes} onChangeText={setNotes} multiline style={styles.field} />
          </SectionCard>

          <SectionCard>
            <SectionLabel icon="🗓️" label="Schedule" />
            <Text style={styles.subLabel}>How often?</Text>
            <View style={styles.frequencyGrid}>
              {FREQUENCY_OPTIONS.map(opt => (
                <TouchableOpacity key={opt.label} onPress={() => setFrequency(opt.label)}
                  style={[styles.freqCard, frequency === opt.label && styles.freqCardActive]}>
                  <Icon name={opt.icon} size={20} color={frequency === opt.label ? Colors.primaryBlue : Colors.textSecondary} />
                  <Text style={[styles.freqLabel, frequency === opt.label && styles.freqLabelActive]}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.timeSlotRow}>
              <Text style={styles.subLabel}>Reminder Time(s)</Text>
              <TouchableOpacity style={styles.addTimeBtn} onPress={() => openTimePicker('newTime')}>
                <Text style={styles.addTimeBtnText}>+ Add Time</Text>
              </TouchableOpacity>
            </View>
            {reminderTimes.map((time, index) => (
              <TouchableOpacity key={`${time}-${index}`} style={styles.timeSlotItem} onPress={() => openTimePicker(index)} activeOpacity={0.85}>
                <Icon name="time-outline" size={16} color={Colors.textSecondary} />
                <Text style={styles.timeSlotText}>{time}</Text>
                <TouchableOpacity onPress={() => removeTime(index)} disabled={reminderTimes.length === 1}>
                  <Icon name="close-circle" size={18} color={reminderTimes.length === 1 ? Colors.textTertiary : Colors.accentRed} />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
            {errors.reminderTimes ? <Text style={styles.errorText}>{errors.reminderTimes}</Text> : null}
            <View style={styles.dateRow}>
              <TouchableOpacity style={styles.datePickerBox} onPress={() => openDatePicker('startDate')} activeOpacity={0.85}>
                <Icon name="calendar" size={16} color={Colors.textSecondary} />
                <Text style={[styles.datePickerText, startDatePicked && styles.datePickerTextSelected]}>
                  {startDatePicked ? formatDate(startDate) : 'Start Date'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.datePickerBox} onPress={() => openDatePicker('endDate')} activeOpacity={0.85}>
                <Icon name="calendar" size={16} color={Colors.textSecondary} />
                <Text style={[styles.datePickerText, endDatePicked && styles.datePickerTextSelected]}>
                  {endDatePicked ? formatDate(endDate) : 'End Date'}
                </Text>
              </TouchableOpacity>
            </View>
          </SectionCard>

          <SectionCard>
            <SectionLabel icon="🔔" label="Reminder Settings" />
            <ToggleRow icon="volume-high-outline" label="Reminder Sound" value={reminderSound} onToggle={() => setReminderSound(s => !s)} />
            <ToggleRow icon="phone-portrait-outline" label="Vibration" value={vibration} onToggle={() => setVibration(s => !s)} />
            <ToggleRow icon="alarm-outline" label="Allow Snooze" value={snooze} onToggle={() => setSnooze(s => !s)} />
            <Text style={styles.subLabel}>Medicine Color</Text>
            <View style={styles.colorRow}>
              {COLORS.map(c => (
                <TouchableOpacity key={c} style={[styles.colorCircle, { backgroundColor: c }]} onPress={() => setSelectedColor(c)}>
                  {selectedColor === c && <Icon name="checkmark" size={16} color="#FFFFFF" />}
                </TouchableOpacity>
              ))}
            </View>
          </SectionCard>

          <View style={styles.saveBtn}>
            <PrimaryButton label="Save Medicine" onPress={handleSave} loading={loading} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <DatePicker
        modal
        open={pickerOpen}
        date={
          pickerMode === 'time' && typeof pickerTarget === 'number'
            ? parseTimeToDate(reminderTimes[pickerTarget])
            : pickerTarget === 'endDate'
              ? endDate
              : startDate
        }
        mode={pickerMode}
        minimumDate={pickerMode === 'date' ? new Date() : undefined}
        onConfirm={handlePickerConfirm}
        onCancel={() => setPickerOpen(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  sectionCard: { backgroundColor: Colors.cardSurface, borderRadius: 16, padding: 16, ...Shadow, marginTop: 16 },
  sectionLabel: { fontSize: 14, fontWeight: '600', color: '#0369A1', marginBottom: 16 },
  field: { marginBottom: 16 },
  subLabel: { fontSize: 13, fontWeight: '500', color: Colors.textSecondary, marginBottom: 10 },
  frequencyGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  freqCard: { width: '47%', height: 72, borderRadius: 12, borderWidth: 1, borderColor: Colors.borderDefault, backgroundColor: Colors.surfaceSecondary, alignItems: 'center', justifyContent: 'center', gap: 6 },
  freqCardActive: { borderWidth: 2, borderColor: Colors.primaryBlue, backgroundColor: '#EFF6FF' },
  freqLabel: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  freqLabelActive: { color: Colors.primaryBlue },
  errorText: { fontSize: 12, color: Colors.borderError, marginBottom: 8 },
  timeSlotRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  addTimeBtn: { borderWidth: 1, borderColor: Colors.primaryBlue, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  addTimeBtnText: { fontSize: 13, color: Colors.primaryBlue, fontWeight: '600' },
  timeSlotItem: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: Colors.surfaceSecondary, borderRadius: 10, padding: 12, marginBottom: 12 },
  timeSlotText: { flex: 1, fontSize: 15, fontWeight: '500', color: Colors.textPrimary },
  dateRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  datePickerBox: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.surfaceSecondary, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: Colors.borderDefault },
  datePickerText: { fontSize: 13, color: Colors.textSecondary },
  datePickerTextSelected: { color: Colors.textPrimary, fontWeight: '600' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.surfaceTertiary, gap: 12 },
  toggleLabel: { flex: 1, fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  toggleSwitch: { width: 44, height: 24, borderRadius: 12, backgroundColor: Colors.borderDefault, padding: 2 },
  toggleSwitchOn: { backgroundColor: Colors.primaryBlue },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF' },
  toggleThumbOn: { marginLeft: 20 },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  colorCircle: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  saveBtn: { marginTop: 24 },
});

export default AddMedicineScreen;
