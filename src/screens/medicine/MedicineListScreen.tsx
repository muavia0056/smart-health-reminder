import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Switch,
  SafeAreaView, StyleSheet, StatusBar, Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import AppHeader from '../../components/AppHeader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import InputField from '../../components/InputField';
import { Colors, Shadow } from '../../theme/colors';
import { hasActiveAuthSession } from '../../services/authService';
import { Medicine, getUserHealthData, updateUserHealthData } from '../../services/userDataService';

const CHIPS = ['All', 'Active', 'Morning', 'Afternoon', 'Evening', 'Night'];
const ACCENT_BY_TIME: Record<string, string> = { Morning: '#F59E0B', Afternoon: '#0EA5E9', Evening: '#8B5CF6', Night: '#64748B', Custom: '#10B981' };

const MedicineListScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [search, setSearch] = useState('');
  const [activeChip, setActiveChip] = useState('All');
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const handleDataError = useCallback((error: unknown) => {
    if (!hasActiveAuthSession()) {
      navigation.replace('Login');
      return;
    }

    setLoadError(error instanceof Error ? error.message : 'Unable to load medicines.');
  }, [navigation]);

  const loadMedicines = useCallback(async () => {
    try {
      setLoadError(null);
      const data = await getUserHealthData();
      setMedicines(data.medicines);
    } catch (error) {
      handleDataError(error);
    }
  }, [handleDataError]);

  useFocusEffect(
    useCallback(() => {
      loadMedicines();
    }, [loadMedicines]),
  );

  const filtered = medicines.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
    if (activeChip === 'All') return matchSearch;
    if (activeChip === 'Active') return matchSearch && m.active;
    return matchSearch && m.schedule === activeChip;
  });

  const toggleMedicine = async (id: string) => {
    try {
      const data = await updateUserHealthData(current => ({
        ...current,
        medicines: current.medicines.map(m => m.id === id ? { ...m, active: !m.active } : m),
      }));
      setMedicines(data.medicines);
      setLoadError(null);
    } catch (error) {
      handleDataError(error);
    }
  };

  const deleteMedicine = (id: string) => {
    Alert.alert('Delete Medicine', 'Are you sure you want to delete this medicine?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          const data = await updateUserHealthData(current => ({
            ...current,
            medicines: current.medicines.filter(m => m.id !== id),
          }));
          setMedicines(data.medicines);
          setLoadError(null);
        } catch (error) {
          handleDataError(error);
        }
      } },
    ]);
  };

  const renderMedicine = ({ item }: any) => (
    <TouchableOpacity style={styles.medicineCard} onPress={() => navigation.navigate('MedicineDetail', { medicine: item })} activeOpacity={0.9}>
      <View style={[styles.accentBar, { backgroundColor: ACCENT_BY_TIME[item.schedule] ?? '#10B981' }]} />
      <View style={styles.medicineContent}>
        <View style={styles.topRow}>
          <Text style={styles.medicineName} numberOfLines={1}>{item.name}</Text>
          <Switch value={item.active} onValueChange={() => toggleMedicine(item.id)}
            thumbColor={item.active ? Colors.primaryBlue : '#E2E8F0'}
            trackColor={{ true: '#BAE6FD', false: Colors.borderDefault }}
            style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
          />
        </View>
        <View style={styles.detailRow}>
          <Icon name="ellipse" size={8} color={ACCENT_BY_TIME[item.schedule] ?? '#10B981'} />
          <Text style={styles.dosageText}>{item.dosage}</Text>
        </View>
        <View style={styles.timeRow}>
          <Icon name="time-outline" size={13} color={Colors.textTertiary} />
          <Text style={styles.timeText}>{item.time}</Text>
        </View>
        <View style={styles.bottomRow}>
          <StatusBadge status={item.takenToday ? 'taken' : item.active ? 'active' : 'skipped'} />
          <Text style={styles.frequencyText}>{item.frequency}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteMedicine(item.id)}>
        <Icon name="trash-outline" size={16} color={Colors.accentRed} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="My Medicines" rightAction={
        <TouchableOpacity onPress={() => navigation.navigate('AddMedicine')}>
          <Icon name="add-circle" size={28} color={Colors.primaryBlue} />
        </TouchableOpacity>
      } />
      <View style={styles.searchWrapper}>
        <InputField label="" placeholder="Search medicines..." value={search} onChangeText={setSearch} leftIcon="search" />
      </View>
      <FlatList horizontal data={CHIPS} keyExtractor={c => c} contentContainerStyle={styles.chipsContent}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => setActiveChip(item)} style={[styles.chip, activeChip === item && styles.chipActive]}>
            <Text style={[styles.chipText, activeChip === item && styles.chipTextActive]}>{item}</Text>
          </TouchableOpacity>
        )}
        style={styles.chipsList}
      />
      <Text style={styles.countLabel}>{filtered.length} medicines</Text>
      {loadError ? (
        <EmptyState
          image={require('../../assets/images/empty_state_medicine.png')}
          title="Unable to Load Medicines"
          subtitle={loadError}
          actionLabel="Try Again"
          onAction={loadMedicines}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          image={require('../../assets/images/empty_state_medicine.png')}
          title="No Medicines Yet"
          subtitle="Add your first medicine reminder to stay on top of your health."
          actionLabel="+ Add Medicine"
          onAction={() => navigation.navigate('AddMedicine')}
        />
      ) : (
        <FlatList data={filtered} keyExtractor={item => item.id} renderItem={renderMedicine}
          contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false} />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  searchWrapper: { paddingHorizontal: 20, marginTop: 12 },
  chipsList: { marginTop: 12 },
  chipsContent: { paddingHorizontal: 20, gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.surfaceTertiary, marginRight: 8 },
  chipActive: { backgroundColor: Colors.primaryBlue },
  chipText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  countLabel: { fontSize: 13, color: Colors.textSecondary, paddingHorizontal: 20, marginTop: 16, marginBottom: 4 },
  listContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
  medicineCard: { backgroundColor: Colors.cardSurface, borderRadius: 16, borderWidth: 1, borderColor: Colors.borderDefault, flexDirection: 'row', overflow: 'hidden', marginBottom: 12, ...Shadow },
  accentBar: { width: 5 },
  medicineContent: { flex: 1, padding: 14 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  medicineName: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary, flex: 1 },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6 },
  dosageText: { fontSize: 13, color: Colors.textSecondary, marginLeft: 4 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  timeText: { fontSize: 13, color: Colors.textSecondary, marginLeft: 4 },
  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  frequencyText: { fontSize: 11, color: Colors.textTertiary },
  deleteBtn: { padding: 14, justifyContent: 'center' },
});

export default MedicineListScreen;
