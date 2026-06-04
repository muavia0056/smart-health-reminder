import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, SafeAreaView,
  StyleSheet, StatusBar, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../components/AppHeader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { Colors, Shadow } from '../../theme/colors';
import { Appointment, getUserHealthData, updateUserHealthData } from '../../services/userDataService';

const AppointmentListScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed'>('upcoming');

  useFocusEffect(
    useCallback(() => {
      if (route?.params?.initialTab === 'completed') {
        setActiveTab('completed');
      }
      getUserHealthData()
        .then(data => setAppointments(data.appointments))
        .catch(() => navigation.replace('Login'));
    }, [navigation, route?.params?.initialTab]),
  );

  const filtered = appointments.filter(a => a.status === activeTab);

  const deleteAppt = (id: string) => {
    Alert.alert('Cancel Appointment', 'Are you sure you want to cancel this appointment?', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Cancel Appointment', style: 'destructive', onPress: async () => {
        const data = await updateUserHealthData(current => ({
          ...current,
          appointments: current.appointments.filter(a => a.id !== id),
        }));
        setAppointments(data.appointments);
      } },
    ]);
  };

  const renderItem = ({ item }: { item: Appointment }) => (
    <TouchableOpacity
      style={styles.apptCard}
      onPress={() => navigation.navigate('AppointmentDetail', { appointment: item })}
      activeOpacity={0.9}>
      <View style={styles.avatarCircle}>
        <Text style={styles.avatarEmoji}>{item.avatar}</Text>
      </View>
      <View style={styles.apptCenter}>
        <Text style={styles.doctorName}>{item.doctor}</Text>
        <Text style={styles.specialty}>{item.specialty}</Text>
        <View style={styles.dateRow}>
          <Icon name="calendar-outline" size={13} color={Colors.textTertiary} />
          <Text style={styles.dateText}>{item.date} · {item.time}</Text>
        </View>
        <View style={styles.locationRow}>
          <Icon name="location-outline" size={13} color={Colors.textTertiary} />
          <Text style={styles.locationText} numberOfLines={1}>{item.location || 'No location added'}</Text>
        </View>
        <StatusBadge status={item.status} />
      </View>
      {item.status === 'upcoming' && (
        <TouchableOpacity onPress={() => deleteAppt(item.id)} style={styles.deleteBtn}>
          <Icon name="trash-outline" size={18} color={Colors.accentRed} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="Appointments" rightAction={
        <TouchableOpacity onPress={() => navigation.navigate('AddAppointment')}>
          <Icon name="add-circle" size={28} color={Colors.primaryBlue} />
        </TouchableOpacity>
      } />

      <View style={styles.tabs}>
        {(['upcoming', 'completed'] as const).map(tab => (
          <TouchableOpacity key={tab} style={[styles.tab, activeTab === tab && styles.tabActive]} onPress={() => setActiveTab(tab)}>
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filtered.length === 0 ? (
        <EmptyState
          image={require('../../assets/images/empty_state_appointment.png')}
          title={`No ${activeTab} appointments`}
          subtitle="Book an appointment with your doctor to stay on top of your health."
          actionLabel="+ Book Appointment"
          onAction={() => navigation.navigate('AddAppointment')}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  tabs: { flexDirection: 'row', marginHorizontal: 20, marginTop: 12, backgroundColor: Colors.surfaceTertiary, borderRadius: 12, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  tabActive: { backgroundColor: Colors.primaryBlue },
  tabText: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: '#FFFFFF' },
  listContent: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
  apptCard: { flexDirection: 'row', backgroundColor: Colors.cardSurface, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: Colors.borderDefault, ...Shadow },
  avatarCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: Colors.surfaceTertiary, alignItems: 'center', justifyContent: 'center' },
  avatarEmoji: { fontSize: 24 },
  apptCenter: { flex: 1, marginLeft: 12, gap: 4 },
  doctorName: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary },
  specialty: { fontSize: 13, color: Colors.primaryBlue, fontWeight: '500' },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  dateText: { fontSize: 12, color: Colors.textSecondary },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  locationText: { fontSize: 12, color: Colors.textSecondary, flex: 1 },
  deleteBtn: { padding: 6 },
});

export default AppointmentListScreen;
