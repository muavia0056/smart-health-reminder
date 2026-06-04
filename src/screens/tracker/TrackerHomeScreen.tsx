import React, { useCallback, useState } from 'react';
import { Text, SafeAreaView, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../components/AppHeader';
import { Colors, Shadow } from '../../theme/colors';
import { EMPTY_USER_HEALTH_DATA, UserHealthData, getUserHealthData } from '../../services/userDataService';

const TrackerHomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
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
  const latestSleep = data.sleepLogs[0];

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="Activity Tracker" subtitle="Track your daily habits" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.waterCard} onPress={() => navigation.navigate('WaterTracker')} activeOpacity={0.9}>
          <Icon name="water" size={32} color={Colors.primaryBlue} />
          <Text style={styles.cardTitle}>Water Tracker</Text>
          <Text style={styles.cardSubtitle}>No default water data is added.</Text>
          <Text style={[styles.cardValue, { color: Colors.primaryBlue }]}>{data.waterGlasses}</Text>
          <Text style={[styles.cardValueSub, { color: Colors.primaryBlue }]}>glasses logged today</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.exerciseCard} onPress={() => navigation.navigate('ExerciseTracker')} activeOpacity={0.9}>
          <Icon name="walk" size={32} color={Colors.accentOrange} />
          <Text style={styles.cardTitle}>Exercise Tracker</Text>
          <Text style={styles.cardSubtitle}>No default activities are added.</Text>
          <Text style={[styles.cardValue, { color: Colors.accentOrange }]}>{exerciseMinutes}m</Text>
          <Text style={[styles.cardValueSub, { color: Colors.accentOrange }]}>{data.exerciseLogs.length} activities logged</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.sleepCard} onPress={() => navigation.navigate('SleepTracker')} activeOpacity={0.9}>
          <Icon name="moon" size={32} color={Colors.accentPurple} />
          <Text style={styles.cardTitle}>Sleep Tracker</Text>
          <Text style={styles.cardSubtitle}>No default sleep history is added.</Text>
          <Text style={[styles.cardValue, { color: Colors.accentPurple }]}>{latestSleep ? `${latestSleep.hours}h` : '0h'}</Text>
          <Text style={[styles.cardValueSub, { color: Colors.accentPurple }]}>last sleep log</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40, gap: 16 },
  waterCard: { backgroundColor: '#EFF6FF', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#BFDBFE', ...Shadow },
  exerciseCard: { backgroundColor: '#FFF7ED', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#FED7AA', ...Shadow },
  sleepCard: { backgroundColor: '#F5F3FF', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#DDD6FE', ...Shadow },
  cardTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginTop: 12 },
  cardSubtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  cardValue: { fontSize: 24, fontWeight: '700', marginTop: 12 },
  cardValueSub: { fontSize: 13, marginTop: 2 },
});

export default TrackerHomeScreen;
