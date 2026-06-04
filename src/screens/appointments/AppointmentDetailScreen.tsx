import React, { useState } from 'react';
import { View, Text, ScrollView, SafeAreaView, StyleSheet, StatusBar, Linking } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../components/AppHeader';
import PrimaryButton from '../../components/PrimaryButton';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { Colors, Shadow } from '../../theme/colors';
import { Appointment, updateUserHealthData } from '../../services/userDataService';

const AppointmentDetailScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const [appt, setAppt] = useState<Appointment | undefined>(route?.params?.appointment);
  const [markingDone, setMarkingDone] = useState(false);

  const markAsDone = async () => {
    if (!appt || appt.status === 'completed') return;
    setMarkingDone(true);
    try {
      const updatedAppointment = { ...appt, status: 'completed' as const };
      await updateUserHealthData(current => ({
        ...current,
        appointments: current.appointments.map(item => (
          item.id === appt.id ? updatedAppointment : item
        )),
      }));
      setAppt(updatedAppointment);
      navigation.navigate('Main', {
        screen: 'Appointments',
        params: { initialTab: 'completed' },
      });
    } finally {
      setMarkingDone(false);
    }
  };

  const DetailRow = ({ icon, label, value }: { icon: string; label: string; value: string }) => (
    <View style={styles.detailRow}>
      <Icon name={icon} size={18} color={Colors.textTertiary} />
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );

  if (!appt) {
    return (
      <SafeAreaView style={styles.root}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
        <AppHeader title="Appointment Details" showBack onBack={() => navigation.goBack()} />
        <EmptyState
          image={require('../../assets/images/empty_state_appointment.png')}
          title="No appointment selected"
          subtitle="Book an appointment first to see details here."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="Appointment Details" showBack onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.banner}>
          <View style={styles.avatarLarge}><Text style={styles.avatarEmoji}>{appt.avatar ?? 'A'}</Text></View>
          <Text style={styles.doctorName}>{appt.doctor}</Text>
          <Text style={styles.specialty}>{appt.specialty}</Text>
          <StatusBadge status={appt.status} style={styles.centeredBadge} />
        </View>

        <View style={styles.detailCard}>
          <DetailRow icon="calendar-outline" label="Date" value={appt.date} />
          <DetailRow icon="time-outline" label="Time" value={appt.time} />
          <DetailRow icon="location-outline" label="Location" value={appt.location || 'No location added'} />
          <DetailRow icon="document-text-outline" label="Notes" value={appt.notes || 'No notes added'} />
        </View>

        {appt.location ? (
          <View style={styles.directionsBtn}>
            <PrimaryButton label="Get Directions" onPress={() => Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(appt.location)}`)} icon="navigate-outline" variant="outline" />
          </View>
        ) : null}

        {appt.status === 'upcoming' ? (
          <View style={styles.doneBtn}>
            <PrimaryButton label="Mark as Done" onPress={markAsDone} loading={markingDone} icon="checkmark-circle" />
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scroll: { paddingBottom: 40 },
  banner: { alignItems: 'center', paddingVertical: 28, backgroundColor: Colors.cardSurface, marginHorizontal: 20, marginTop: 16, borderRadius: 20, ...Shadow },
  avatarLarge: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.surfaceTertiary, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarEmoji: { fontSize: 28, fontWeight: '700', color: Colors.primaryBlue },
  doctorName: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  specialty: { fontSize: 14, color: Colors.primaryBlue, fontWeight: '500', marginTop: 4, marginBottom: 8 },
  centeredBadge: { alignSelf: 'center' },
  detailCard: { backgroundColor: Colors.cardSurface, marginHorizontal: 20, marginTop: 16, borderRadius: 16, paddingVertical: 4, ...Shadow },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.surfaceTertiary },
  detailContent: { flex: 1, marginLeft: 12 },
  detailLabel: { fontSize: 11, color: Colors.textTertiary, marginBottom: 2 },
  detailValue: { fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  directionsBtn: { marginHorizontal: 20, marginTop: 16 },
  doneBtn: { marginHorizontal: 20, marginTop: 12 },
});

export default AppointmentDetailScreen;
