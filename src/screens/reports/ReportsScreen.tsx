import React, { useCallback, useState } from 'react';
import {
  View, Text, SafeAreaView, ScrollView, TouchableOpacity,
  StyleSheet, StatusBar,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../components/AppHeader';
import EmptyState from '../../components/EmptyState';
import { Colors, Shadow } from '../../theme/colors';
import { EMPTY_USER_HEALTH_DATA, UserHealthData, getUserHealthData } from '../../services/userDataService';

const hasReportData = (data: UserHealthData) =>
  data.medicines.length > 0 ||
  data.appointments.length > 0 ||
  data.exerciseLogs.length > 0 ||
  data.waterGlasses > 0 ||
  data.sleepLogs.length > 0;

const ReportsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [data, setData] = useState<UserHealthData>(EMPTY_USER_HEALTH_DATA);

  useFocusEffect(
    useCallback(() => {
      getUserHealthData()
        .then(setData)
        .catch(() => navigation.replace('Login'));
    }, [navigation]),
  );

  const exerciseMinutes = data.exerciseLogs.reduce((sum, log) => {
    const minutes = Number.parseInt(log.duration, 10);
    return sum + (Number.isNaN(minutes) ? 0 : minutes);
  }, 0);

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="Health Reports" subtitle="Your health at a glance"
        rightAction={
          <TouchableOpacity onPress={() => navigation.navigate('History')}>
            <Icon name="time-outline" size={22} color={Colors.primaryBlue} />
          </TouchableOpacity>
        }
      />
      {!hasReportData(data) ? (
        <EmptyState
          image={require('../../assets/images/empty_state_history.png')}
          title="No reports yet"
          subtitle="Reports will appear after you add your own health records."
          actionLabel="+ Add Medicine"
          onAction={() => navigation.navigate('AddMedicine')}
        />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <Text style={styles.sectionTitle}>Your Metrics</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Icon name="medkit" size={20} color="#10B981" />
              <Text style={styles.statValue}>{data.medicines.length}</Text>
              <Text style={styles.statLabel}>Medicines Added</Text>
            </View>
            <View style={styles.statCard}>
              <Icon name="water" size={20} color="#0EA5E9" />
              <Text style={styles.statValue}>{data.waterGlasses}</Text>
              <Text style={styles.statLabel}>Water Glasses</Text>
            </View>
            <View style={styles.statCard}>
              <Icon name="walk" size={20} color="#F97316" />
              <Text style={styles.statValue}>{exerciseMinutes}m</Text>
              <Text style={styles.statLabel}>Exercise Logged</Text>
            </View>
            <View style={styles.statCard}>
              <Icon name="calendar" size={20} color="#8B5CF6" />
              <Text style={styles.statValue}>{data.appointments.length}</Text>
              <Text style={styles.statLabel}>Appointments</Text>
            </View>
          </View>

          <View style={styles.exportBtn}>
            <TouchableOpacity style={styles.exportCard} onPress={() => navigation.navigate('Export')}>
              <Icon name="download-outline" size={22} color={Colors.primaryBlue} />
              <Text style={styles.exportText}>Export Health Report (PDF)</Text>
              <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scroll: { paddingBottom: 40 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary, paddingHorizontal: 20, marginTop: 24, marginBottom: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 20 },
  statCard: { width: '47%', backgroundColor: Colors.cardSurface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.borderDefault, ...Shadow },
  statValue: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginTop: 8 },
  statLabel: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  exportBtn: { marginHorizontal: 20, marginTop: 16 },
  exportCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.cardSurface, borderRadius: 16, padding: 16, gap: 12, borderWidth: 1, borderColor: Colors.borderDefault, ...Shadow },
  exportText: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
});

export default ReportsScreen;
