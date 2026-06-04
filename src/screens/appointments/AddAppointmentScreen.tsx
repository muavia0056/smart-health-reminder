import React, { useState } from 'react';
import {
  View, Text, ScrollView, KeyboardAvoidingView,
  Platform, SafeAreaView, StyleSheet, StatusBar, TouchableOpacity,
} from 'react-native';
import DatePicker from 'react-native-date-picker';
import AppHeader from '../../components/AppHeader';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Shadow } from '../../theme/colors';
import { updateUserHealthData } from '../../services/userDataService';

const SPECIALTIES = ['General Physician', 'Cardiology', 'Dermatology', 'Neurology', 'Orthopedics', 'Gynecology', 'Pediatrics', 'ENT'];

const AddAppointmentScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [doctorName, setDoctorName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [appointmentDate, setAppointmentDate] = useState(new Date());
  const [datePicked, setDatePicked] = useState(false);
  const [timePicked, setTimePicked] = useState(false);
  const [pickerMode, setPickerMode] = useState<'date' | 'time'>('date');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!doctorName.trim()) e.doctorName = 'Doctor name is required';
    if (!specialty.trim()) e.specialty = 'Specialty is required';
    if (!datePicked) e.date = 'Date is required';
    if (!timePicked) e.time = 'Time is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await updateUserHealthData(current => ({
        ...current,
        appointments: [{
          id: String(Date.now()),
          doctor: doctorName.trim(),
          specialty: specialty.trim(),
          date: formatDate(appointmentDate),
          time: formatTime(appointmentDate),
          location: location.trim(),
          notes: notes.trim(),
          status: 'upcoming',
          avatar: specialty.slice(0, 1).toUpperCase(),
        }, ...current.appointments],
      }));
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const clearError = (k: string) => setErrors(p => { const n = { ...p }; delete n[k]; return n; });

  const formatDate = (value: Date) => value.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const formatTime = (value: Date) => value.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const openPicker = (mode: 'date' | 'time') => {
    setPickerMode(mode);
    setPickerOpen(true);
  };

  const handlePickerConfirm = (value: Date) => {
    setPickerOpen(false);
    setAppointmentDate(value);
    if (pickerMode === 'date') {
      setDatePicked(true);
      clearError('date');
    } else {
      setTimePicked(true);
      clearError('time');
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="Book Appointment" showBack onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>🩺 Doctor Info</Text>
            <InputField label="Doctor Name" placeholder="e.g. Dr. Ahmad Khan" value={doctorName}
              onChangeText={t => { setDoctorName(t); clearError('doctorName'); }}
              leftIcon="person-outline" error={errors.doctorName} style={styles.field} />

            <Text style={styles.subLabel}>Specialty</Text>
            <View style={styles.specGrid}>
              {SPECIALTIES.map(s => (
                <TouchableOpacity key={s}
                  style={[styles.specChip, specialty === s && styles.specChipActive]}
                  onPress={() => { setSpecialty(s); clearError('specialty'); }}>
                  <Text style={[styles.specChipText, specialty === s && styles.specChipTextActive]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {errors.specialty ? <Text style={styles.errorText}>{errors.specialty}</Text> : null}

            <InputField label="Hospital / Clinic Location" placeholder="e.g. City Hospital, Ward 4" value={location}
              onChangeText={setLocation} leftIcon="location-outline" style={styles.field} />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>📅 Schedule</Text>
            <View style={styles.dateRow}>
              <TouchableOpacity style={[styles.dateBox, errors.date && styles.dateBoxError]} onPress={() => openPicker('date')} activeOpacity={0.85}>
                <Text style={styles.dateBoxLabel}>Date</Text>
                <Text style={[styles.dateBoxValue, !datePicked && styles.dateBoxPlaceholder]}>
                  {datePicked ? formatDate(appointmentDate) : 'Select Date'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.dateBox, errors.time && styles.dateBoxError]} onPress={() => openPicker('time')} activeOpacity={0.85}>
                <Text style={styles.dateBoxLabel}>Time</Text>
                <Text style={[styles.dateBoxValue, !timePicked && styles.dateBoxPlaceholder]}>
                  {timePicked ? formatTime(appointmentDate) : 'Select Time'}
                </Text>
              </TouchableOpacity>
            </View>
            {errors.date ? <Text style={styles.errorText}>{errors.date}</Text> : null}
            {errors.time ? <Text style={styles.errorText}>{errors.time}</Text> : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>📝 Additional Notes</Text>
            <InputField label="" placeholder="Symptoms, questions to ask, or anything else..." value={notes}
              onChangeText={setNotes} multiline style={styles.field} />
          </View>

          <View style={styles.saveBtn}>
            <PrimaryButton label="Book Appointment" onPress={handleSave} loading={loading} icon="calendar" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <DatePicker
        modal
        open={pickerOpen}
        date={appointmentDate}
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
  card: { backgroundColor: Colors.cardSurface, borderRadius: 16, padding: 16, ...Shadow, marginTop: 16 },
  cardTitle: { fontSize: 14, fontWeight: '600', color: '#0369A1', marginBottom: 16 },
  field: { marginBottom: 12 },
  subLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8 },
  specGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  specChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.surfaceTertiary },
  specChipActive: { backgroundColor: Colors.primaryBlue },
  specChipText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  specChipTextActive: { color: '#FFFFFF' },
  errorText: { fontSize: 12, color: Colors.borderError, marginBottom: 8 },
  dateRow: { flexDirection: 'row', gap: 12 },
  dateBox: { flex: 1, backgroundColor: Colors.surfaceSecondary, borderRadius: 10, padding: 14, borderWidth: 1, borderColor: Colors.borderDefault },
  dateBoxError: { borderColor: Colors.borderError },
  dateBoxLabel: { fontSize: 12, color: Colors.textSecondary, marginBottom: 4 },
  dateBoxValue: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  dateBoxPlaceholder: { color: Colors.textTertiary },
  saveBtn: { marginTop: 24 },
});

export default AddAppointmentScreen;
