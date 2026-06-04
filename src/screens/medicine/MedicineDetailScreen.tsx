import React, { useState } from 'react';
import { View, Text, ScrollView, SafeAreaView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../components/AppHeader';
import PrimaryButton from '../../components/PrimaryButton';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { Colors, Shadow } from '../../theme/colors';
import { Medicine, updateUserHealthData } from '../../services/userDataService';

const HISTORY = [
  { day: 'Mon', status: 'taken' }, { day: 'Tue', status: 'taken' }, { day: 'Wed', status: 'skipped' },
  { day: 'Thu', status: 'taken' }, { day: 'Fri', status: 'missed' }, { day: 'Sat', status: 'taken' }, { day: 'Sun', status: 'pending' },
];
const PILL_CONFIG: Record<string, { bg: string; icon: string; iconColor: string }> = {
  taken: { bg: '#10B981', icon: 'checkmark', iconColor: '#FFF' },
  skipped: { bg: '#FEE2E2', icon: 'close', iconColor: '#EF4444' },
  missed: { bg: '#FEF3C7', icon: 'alert', iconColor: '#F59E0B' },
  pending: { bg: '#EFF6FF', icon: 'time', iconColor: '#0EA5E9' },
};
const DetailRow: React.FC<{ icon: string; label: string; value: string; last?: boolean }> = ({ icon, label, value, last }) => (
  <View style={[styles.detailRow, last && { borderBottomWidth: 0 }]}>
    <Icon name={icon} size={18} color={Colors.textTertiary} />
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

const MedicineDetailScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const [medicine, setMedicine] = useState<Medicine | undefined>(route?.params?.medicine);
  const [saving, setSaving] = useState(false);

  const handleMarkTaken = async () => {
    if (!medicine) return;

    setSaving(true);
    try {
      const updatedMedicine = { ...medicine, takenToday: true };
      await updateUserHealthData(current => ({
        ...current,
        medicines: current.medicines.map(item =>
          item.id === medicine.id ? { ...item, takenToday: true } : item,
        ),
      }));
      setMedicine(updatedMedicine);
    } finally {
      setSaving(false);
    }
  };

  if (!medicine) {
    return (
      <SafeAreaView style={styles.root}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
        <AppHeader title="Medicine Details" showBack onBack={() => navigation.goBack()} />
        <EmptyState
          image={require('../../assets/images/empty_state_medicine.png')}
          title="No medicine selected"
          subtitle="Add medicine first to see details here."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title={medicine.name} showBack onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity onPress={() => navigation.navigate('AddMedicine', { medicine })}>
            <Icon name="create-outline" size={22} color={Colors.primaryBlue} />
          </TouchableOpacity>
        }
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={[styles.banner, { backgroundColor: medicine.color ?? '#10B981' }]}>
          <Icon name="medkit" size={48} color="#FFFFFF" />
          <Text style={styles.bannerDosage}>{medicine.dosage ?? 'N/A'}</Text>
        </View>
        <View style={styles.detailCard}>
          <DetailRow icon="medkit-outline" label="Medicine" value={medicine.name} />
          <DetailRow icon="ellipse-outline" label="Dosage" value={medicine.dosage ?? 'N/A'} />
          <DetailRow icon="repeat-outline" label="Frequency" value={medicine.frequency ?? 'N/A'} />
          <DetailRow icon="time-outline" label="Time" value={medicine.time ?? 'N/A'} />
          <View style={styles.detailRow}>
            <Icon name="checkmark-circle-outline" size={18} color={Colors.textTertiary} />
            <Text style={styles.detailLabel}>Status</Text>
            <View style={styles.detailValue}>
              <StatusBadge status={medicine.takenToday ? 'taken' : medicine.active ? 'active' : 'skipped'} />
            </View>
          </View>
          <DetailRow icon="document-text-outline" label="Notes" value={medicine.notes || 'No notes added'} last />
        </View>
        <Text style={styles.historyTitle}>Last 7 Days</Text>
        <View style={styles.pillRow}>
          {HISTORY.map((h, i) => {
            const cfg = PILL_CONFIG[h.status] ?? PILL_CONFIG.pending;
            return (
              <View key={i} style={styles.pillCol}>
                <View style={[styles.pillCircle, { backgroundColor: cfg.bg }]}>
                  <Icon name={cfg.icon} size={14} color={cfg.iconColor} />
                </View>
                <Text style={styles.pillDay}>{h.day}</Text>
              </View>
            );
          })}
        </View>
        <View style={styles.ctaBtn}>
          <PrimaryButton
            label={medicine.takenToday ? 'Taken Today' : 'Mark as Taken for Today'}
            onPress={handleMarkTaken}
            icon="checkmark-circle"
            loading={saving}
            disabled={medicine.takenToday}
            variant={medicine.takenToday ? 'ghost' : 'primary'}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scroll: { paddingBottom: 40 },
  banner: { height: 120, alignItems: 'center', justifyContent: 'center', marginHorizontal: 20, borderRadius: 16, marginTop: 12, gap: 8 },
  bannerDosage: { fontSize: 16, color: 'rgba(255,255,255,0.85)', fontWeight: '500' },
  detailCard: { backgroundColor: Colors.cardSurface, marginHorizontal: 20, borderRadius: 16, marginTop: 16, ...Shadow },
  detailRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.surfaceTertiary, gap: 12 },
  detailLabel: { fontSize: 13, color: Colors.textSecondary, width: 90 },
  detailValue: { flex: 1, fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  historyTitle: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary, paddingHorizontal: 20, marginTop: 24, marginBottom: 12 },
  pillRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20 },
  pillCol: { alignItems: 'center', gap: 6 },
  pillCircle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  pillDay: { fontSize: 10, color: Colors.textSecondary },
  ctaBtn: { marginHorizontal: 20, marginTop: 24 },
});

export default MedicineDetailScreen;
