import React, { useCallback, useState } from 'react';
import {
  View, Text, ScrollView, SafeAreaView, TouchableOpacity,
  StyleSheet, StatusBar, ImageBackground,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import HealthCard from '../../components/HealthCard';
import EmptyState from '../../components/EmptyState';
import HealthScoreRing from '../../components/HealthScoreRing';
import StatusBadge from '../../components/StatusBadge';
import { Colors, Shadow } from '../../theme/colors';
import { getCurrentUser } from '../../services/authService';
import { EMPTY_USER_HEALTH_DATA, UserHealthData, getUserHealthData } from '../../services/userDataService';

type ReminderStatus = 'taken' | 'pending' | 'upcoming';

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 18) return 'Good Afternoon';
  return 'Good Evening';
};

const getHeroImage = () => {
  const h = new Date().getHours();
  if (h < 12) return require('../../assets/images/dashboard_hero_morning.png');
  if (h < 18) return require('../../assets/images/dashboard_hero_afternoon.png');
  return require('../../assets/images/dashboard_hero_evening.png');
};

const getDateString = () =>
  new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });

const hasHealthData = (data: UserHealthData) =>
  data.medicines.length > 0 ||
  data.appointments.length > 0 ||
  data.exerciseLogs.length > 0 ||
  data.waterGlasses > 0 ||
  data.sleepLogs.length > 0;

const clampScorePart = (value: number) => Math.max(0, Math.min(value, 1));

const getDailyHealthScore = (data: UserHealthData) => {
  const activeMedicines = data.medicines.filter(medicine => medicine.active);
  const takenMedicines = activeMedicines.filter(medicine => medicine.takenToday);
  const totalExerciseMinutes = data.exerciseLogs.reduce((sum, log) => {
    const minutes = Number.parseInt(log.duration, 10);
    return sum + (Number.isNaN(minutes) ? 0 : minutes);
  }, 0);
  const latestSleep = data.sleepLogs[0];

  const medicineScore = activeMedicines.length
    ? clampScorePart(takenMedicines.length / activeMedicines.length) * 25
    : 0;
  const waterScore = clampScorePart(data.waterGlasses / data.waterGoalGlasses) * 25;
  const exerciseScore = clampScorePart(totalExerciseMinutes / 30) * 25;
  const sleepScore = clampScorePart((latestSleep?.hours ?? 0) / 8) * 25;

  return Math.round(medicineScore + waterScore + exerciseScore + sleepScore);
};

const DEMO_REMINDERS: {
  id: string;
  name: string;
  time: string;
  detail: string;
  icon: string;
  accent: string;
  status: ReminderStatus;
}[] = [
  { id: '1', name: 'Panadol 500mg', time: '08:00 AM', detail: '1 tablet', icon: 'medkit', accent: '#10B981', status: 'taken' },
  { id: '2', name: 'Water Intake', time: '10:00 AM', detail: 'Drink a glass', icon: 'water', accent: '#0EA5E9', status: 'pending' },
  { id: '3', name: 'Morning Walk', time: '07:00 AM', detail: '30 minutes', icon: 'walk', accent: '#F97316', status: 'taken' },
  { id: '4', name: 'Sleep Reminder', time: '11:00 PM', detail: 'Bedtime soon', icon: 'moon', accent: '#8B5CF6', status: 'upcoming' },
  { id: '5', name: 'Dr. Ahmad', time: 'Tomorrow 10 AM', detail: 'Cardiology', icon: 'calendar', accent: '#8B5CF6', status: 'upcoming' },
];

const DEMO_STREAK_DAYS = [
  { day: 'Mon', done: true },
  { day: 'Tue', done: true },
  { day: 'Wed', done: true },
  { day: 'Thu', done: true },
  { day: 'Fri', done: true },
  { day: 'Sat', today: true },
  { day: 'Sun', future: true },
];

const DEMO_CHECKLIST = [
  { id: '1', label: 'Morning Medicine', done: true },
  { id: '2', label: 'Drink 8 Glasses of Water', done: false },
  { id: '3', label: '30 Minutes of Exercise', done: true },
  { id: '4', label: 'Sleep by 11 PM', done: false },
  { id: '5', label: 'Take Evening Medicine', done: false },
];

export const DemoDashboard = ({ navigation, firstName }: { navigation: any; firstName: string }) => {
  const completedCount = DEMO_CHECKLIST.filter(item => item.done).length;
  const completionPct = (completedCount / DEMO_CHECKLIST.length) * 100;

  return (
    <>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greetingText}>{getGreeting()}</Text>
          <Text style={styles.nameText}>{firstName ? `Welcome Back, ${firstName}!` : 'Welcome Back!'}</Text>
        </View>
        <TouchableOpacity style={styles.bellBtn}>
          <Icon name="notifications-outline" size={22} color={Colors.textPrimary} />
          <View style={styles.bellDot} />
        </TouchableOpacity>
      </View>

      <View style={styles.heroBanner}>
        <ImageBackground source={getHeroImage()} style={styles.heroImage} resizeMode="cover" imageStyle={styles.heroImageRadius}>
          <LinearGradient
            colors={['rgba(14,165,233,0.82)', 'rgba(14,165,233,0.15)']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.heroGradient}>
            <View style={styles.heroLeft}>
              <Text style={styles.heroDate}>{getDateString()}</Text>
              <Text style={styles.heroGreeting}>Health Dashboard</Text>
              <Text style={styles.heroSub}>Here is your health overview</Text>
              <TouchableOpacity style={styles.viewReportBtn} onPress={() => navigation.navigate('Reports')}>
                <Text style={styles.viewReportText}>View Full Report</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
          <View style={styles.heroRing}>
            <HealthScoreRing score={82} size={80} showLabel />
          </View>
        </ImageBackground>
      </View>

      <Text style={styles.sectionTitle}>Today's Summary</Text>
      <View style={styles.statsGrid}>
        <HealthCard title="Medicines" value="2/3" subtitle="taken today" icon="medkit" iconColor="#10B981" accentColor="#10B981" onPress={() => navigation.navigate('MedicineList')} />
        <HealthCard title="Water" value="5/8" subtitle="glasses today" icon="water" iconColor="#0EA5E9" accentColor="#0EA5E9" onPress={() => navigation.navigate('Tracker')} />
        <HealthCard title="Exercise" value="30min" subtitle="activity today" icon="walk" iconColor="#F97316" accentColor="#F97316" onPress={() => navigation.navigate('Tracker')} />
        <HealthCard title="Sleep" value="7h 30m" subtitle="last night" icon="moon" iconColor="#8B5CF6" accentColor="#8B5CF6" onPress={() => navigation.navigate('Tracker')} />
      </View>

      <Text style={styles.sectionTitle}>Today's Tasks</Text>
      {DEMO_REMINDERS.map(reminder => (
        <View key={reminder.id} style={styles.taskCard}>
          <View style={[styles.taskIconCircle, { backgroundColor: reminder.accent + '1A' }]}>
            <Icon name={reminder.icon} size={20} color={reminder.accent} />
          </View>
          <View style={styles.taskCenter}>
            <Text style={styles.taskName}>{reminder.name}</Text>
            <Text style={styles.taskDetail}>{reminder.time} - {reminder.detail}</Text>
          </View>
          <StatusBadge status={reminder.status} />
        </View>
      ))}

      <Text style={styles.sectionTitle}>Your Streak</Text>
      <View style={styles.streakRow}>
        {DEMO_STREAK_DAYS.map((day, index) => (
          <View key={day.day} style={styles.streakDayCol}>
            {day.done ? (
              <View style={[styles.streakCircle, { backgroundColor: Colors.primaryGreen }]}>
                <Icon name="checkmark" size={16} color="#FFF" />
              </View>
            ) : day.today ? (
              <View style={[styles.streakCircle, { backgroundColor: Colors.primaryBlue }]}>
                <Icon name="ellipse" size={10} color="#FFF" />
              </View>
            ) : (
              <View style={[styles.streakCircle, { backgroundColor: Colors.surfaceTertiary }]}>
                <Text style={styles.streakFutureNum}>{index + 1}</Text>
              </View>
            )}
            <Text style={styles.streakDayLabel}>{day.day}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.streakMotivation}>You're on a 5-day streak. Keep going!</Text>

      <TouchableOpacity style={styles.appointmentBanner} onPress={() => navigation.navigate('Appointments')}>
        <Icon name="calendar" size={28} color="#8B5CF6" />
        <View style={styles.appointmentCenter}>
          <Text style={styles.appointmentDoctor}>Dr. Ahmad Khan</Text>
          <Text style={styles.appointmentTime}>Tomorrow - 10:00 AM</Text>
        </View>
        <Text style={styles.appointmentView}>View</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Daily Checklist</Text>
      <View style={styles.checklistCard}>
        {DEMO_CHECKLIST.map((item, index) => (
          <View key={item.id} style={[styles.checklistRow, index === DEMO_CHECKLIST.length - 1 && styles.lastRow]}>
            <Icon name={item.done ? 'checkbox' : 'square-outline'} size={22} color={item.done ? Colors.primaryGreen : '#D1D5DB'} />
            <Text style={[styles.checklistLabel, item.done && styles.checklistLabelDone]}>{item.label}</Text>
            <Icon name="chevron-forward" size={14} color="#D1D5DB" />
          </View>
        ))}
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${completionPct}%` as any }]} />
        </View>
        <Text style={styles.progressText}>{completedCount}/{DEMO_CHECKLIST.length} completed</Text>
      </View>
    </>
  );
};

const UserDashboard = ({
  navigation,
  firstName,
  healthData,
}: {
  navigation: any;
  firstName: string;
  healthData: UserHealthData;
}) => {
  const activeMedicines = healthData.medicines.filter(medicine => medicine.active);
  const takenMedicines = healthData.medicines.filter(medicine => medicine.takenToday);
  const upcomingAppointments = healthData.appointments.filter(appointment => appointment.status === 'upcoming');
  const completedAppointments = healthData.appointments.filter(appointment => appointment.status === 'completed');
  const totalExerciseMinutes = healthData.exerciseLogs.reduce((sum, log) => {
    const minutes = Number.parseInt(log.duration, 10);
    return sum + (Number.isNaN(minutes) ? 0 : minutes);
  }, 0);

  const latestSleep = healthData.sleepLogs[0];
  const nextAppointment = upcomingAppointments[0];
  const healthScore = getDailyHealthScore(healthData);
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const todayIndex = (new Date().getDay() + 6) % 7;
  const streakComplete = healthScore >= 75;
  const streakCount = streakComplete ? 1 : 0;

  return (
    <>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greetingText}>{getGreeting()}</Text>
          <Text style={styles.nameText}>{firstName ? `Welcome, ${firstName}` : 'Welcome'}</Text>
        </View>
        <TouchableOpacity style={styles.bellBtn}>
          <Icon name="notifications-outline" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={styles.heroBanner}>
        <ImageBackground source={getHeroImage()} style={styles.heroImage} resizeMode="cover" imageStyle={styles.heroImageRadius}>
          <LinearGradient
            colors={['rgba(14,165,233,0.82)', 'rgba(14,165,233,0.15)']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.heroGradient}>
            <View style={styles.heroLeft}>
              <Text style={styles.heroDate}>{getDateString()}</Text>
              <Text style={styles.heroGreeting}>Health Dashboard</Text>
              <Text style={styles.heroSub}>Here is your health overview</Text>
              <TouchableOpacity style={styles.viewReportBtn} onPress={() => navigation.navigate('Reports')}>
                <Text style={styles.viewReportText}>View Full Report</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
          <View style={styles.heroRing}>
            <HealthScoreRing score={healthScore} size={80} showLabel />
          </View>
        </ImageBackground>
      </View>

      {!hasHealthData(healthData) ? (
        <EmptyState
          image={require('../../assets/images/empty_state_history.png')}
          title="No health data yet"
          subtitle="Your dashboard will stay empty until you add medicines, tracker logs, or appointments."
          actionLabel="+ Add Medicine"
          onAction={() => navigation.navigate('AddMedicine')}
        />
      ) : (
        <>
          <Text style={styles.sectionTitle}>Your Summary</Text>
          <View style={styles.statsGrid}>
            <HealthCard title="Medicines" value={`${takenMedicines.length}/${activeMedicines.length}`} subtitle="taken today" icon="medkit" iconColor="#10B981" accentColor="#10B981" onPress={() => navigation.navigate('MedicineList')} />
            <HealthCard title="Water" value={String(healthData.waterGlasses)} subtitle="glasses today" icon="water" iconColor="#0EA5E9" accentColor="#0EA5E9" onPress={() => navigation.navigate('Tracker')} />
            <HealthCard title="Exercise" value={`${totalExerciseMinutes}m`} subtitle="logged" icon="walk" iconColor="#F97316" accentColor="#F97316" onPress={() => navigation.navigate('Tracker')} />
            <HealthCard title="Sleep" value={latestSleep ? `${latestSleep.hours}h` : '0h'} subtitle="last log" icon="moon" iconColor="#8B5CF6" accentColor="#8B5CF6" onPress={() => navigation.navigate('Tracker')} />
          </View>

          <Text style={styles.sectionTitle}>Appointments</Text>
          <View style={styles.statsGrid}>
            <HealthCard title="Upcoming" value={String(upcomingAppointments.length)} subtitle="appointments" icon="calendar" iconColor="#8B5CF6" accentColor="#8B5CF6" onPress={() => navigation.navigate('Appointments')} />
            <HealthCard title="Completed" value={String(completedAppointments.length)} subtitle="appointments" icon="checkmark-circle" iconColor="#10B981" accentColor="#10B981" onPress={() => navigation.navigate('Appointments')} />
          </View>

          {nextAppointment ? (
            <TouchableOpacity style={styles.appointmentBanner} onPress={() => navigation.navigate('Appointments')}>
              <Icon name="calendar" size={28} color="#8B5CF6" />
              <View style={styles.appointmentCenter}>
                <Text style={styles.appointmentDoctor}>{nextAppointment.doctor}</Text>
                <Text style={styles.appointmentTime}>{nextAppointment.date} - {nextAppointment.time}</Text>
              </View>
              <Text style={styles.appointmentView}>View</Text>
            </TouchableOpacity>
          ) : null}

          <Text style={styles.sectionTitle}>Your Streak</Text>
          <View style={styles.streakRow}>
            {weekDays.map((day, index) => {
              const isToday = index === todayIndex;
              const isDone = isToday && streakComplete;
              return (
                <View key={day} style={styles.streakDayCol}>
                  {isDone ? (
                    <View style={[styles.streakCircle, { backgroundColor: Colors.primaryGreen }]}>
                      <Icon name="checkmark" size={16} color="#FFF" />
                    </View>
                  ) : isToday ? (
                    <View style={[styles.streakCircle, { backgroundColor: Colors.primaryBlue }]}>
                      <Icon name="ellipse" size={10} color="#FFF" />
                    </View>
                  ) : (
                    <View style={[styles.streakCircle, { backgroundColor: Colors.surfaceTertiary }]}>
                      <Text style={styles.streakFutureNum}>{index + 1}</Text>
                    </View>
                  )}
                  <Text style={styles.streakDayLabel}>{day}</Text>
                </View>
              );
            })}
          </View>
          <Text style={styles.streakMotivation}>
            {streakComplete ? `You're on a ${streakCount}-day streak. Keep going!` : 'Complete today\'s health goals to start your streak.'}
          </Text>
        </>
      )}
    </>
  );
};

const HomeDashboard: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [firstName, setFirstName] = useState('');
  const [healthData, setHealthData] = useState<UserHealthData>(EMPTY_USER_HEALTH_DATA);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadDashboard = async () => {
        const user = await getCurrentUser();
        if (!active) return;

        if (!user) {
          navigation.replace('Login');
          return;
        }

        const data = await getUserHealthData();
        if (!active) return;

        setFirstName(user.name.split(' ')[0]);
        setHealthData(data);
      };

      loadDashboard();

      return () => {
        active = false;
      };
    }, [navigation]),
  );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <UserDashboard navigation={navigation} firstName={firstName} healthData={healthData} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scrollContent: { paddingBottom: 100 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  greetingText: { fontSize: 14, color: Colors.textSecondary },
  nameText: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  bellBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: Colors.cardSurface, alignItems: 'center', justifyContent: 'center', ...Shadow },
  bellDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.accentRed, position: 'absolute', top: -1, right: -1 },
  heroBanner: { marginHorizontal: 20, borderRadius: 20, overflow: 'hidden', height: 176 },
  heroImage: { width: '100%', height: '100%' },
  heroImageRadius: { borderRadius: 20 },
  heroGradient: { ...StyleSheet.absoluteFillObject, flexDirection: 'row', padding: 20 },
  heroLeft: { flex: 1 },
  heroDate: { fontSize: 13, color: 'rgba(255,255,255,0.75)', fontWeight: '500' },
  heroGreeting: { fontSize: 22, fontWeight: '700', color: '#FFFFFF', marginTop: 4 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  viewReportBtn: { backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, alignSelf: 'flex-start', marginTop: 16 },
  viewReportText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  heroRing: { position: 'absolute', right: 16, top: 0, bottom: 0, justifyContent: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary, paddingHorizontal: 20, marginTop: 24, marginBottom: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 20 },
  taskCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.cardSurface, borderRadius: 16, padding: 14, marginHorizontal: 20, marginBottom: 10, borderWidth: 1, borderColor: Colors.borderDefault, ...Shadow },
  taskIconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  taskCenter: { flex: 1, marginLeft: 12 },
  taskName: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  taskDetail: { fontSize: 12, color: Colors.textSecondary, marginTop: 3 },
  streakRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 8 },
  streakDayCol: { alignItems: 'center', gap: 6 },
  streakCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  streakFutureNum: { fontSize: 13, color: Colors.textTertiary },
  streakDayLabel: { fontSize: 10, color: Colors.textSecondary },
  streakMotivation: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: 4, paddingHorizontal: 20 },
  appointmentBanner: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginTop: 16, backgroundColor: '#F5F3FF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#DDD6FE' },
  appointmentCenter: { flex: 1, marginLeft: 12 },
  appointmentDoctor: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  appointmentTime: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  appointmentView: { fontSize: 13, fontWeight: '600', color: '#8B5CF6' },
  checklistCard: { backgroundColor: Colors.cardSurface, marginHorizontal: 20, borderRadius: 16, borderWidth: 1, borderColor: Colors.borderDefault, ...Shadow, overflow: 'hidden' },
  checklistRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.surfaceTertiary },
  lastRow: { borderBottomWidth: 0 },
  checklistLabel: { flex: 1, fontSize: 14, fontWeight: '500', color: Colors.textPrimary, marginLeft: 12 },
  checklistLabelDone: { color: Colors.textTertiary, textDecorationLine: 'line-through' },
  progressBarBg: { height: 6, backgroundColor: Colors.surfaceTertiary, borderRadius: 3, margin: 12, overflow: 'hidden' },
  progressBarFill: { height: 6, backgroundColor: Colors.primaryGreen, borderRadius: 3 },
  progressText: { fontSize: 12, color: Colors.textSecondary, textAlign: 'center', paddingBottom: 12 },
});

export default HomeDashboard;
