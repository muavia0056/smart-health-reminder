import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import { Platform } from 'react-native';

import { Colors } from '../theme/colors';

import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import HomeDashboard from '../screens/dashboard/HomeDashboard';
import MedicineListScreen from '../screens/medicine/MedicineListScreen';
import AddMedicineScreen from '../screens/medicine/AddMedicineScreen';
import MedicineDetailScreen from '../screens/medicine/MedicineDetailScreen';
import TrackerHomeScreen from '../screens/tracker/TrackerHomeScreen';
import WaterTrackerScreen from '../screens/tracker/WaterTrackerScreen';
import ExerciseTrackerScreen from '../screens/tracker/ExerciseTrackerScreen';
import SleepTrackerScreen from '../screens/tracker/SleepTrackerScreen';
import AppointmentListScreen from '../screens/appointments/AppointmentListScreen';
import AddAppointmentScreen from '../screens/appointments/AddAppointmentScreen';
import AppointmentDetailScreen from '../screens/appointments/AppointmentDetailScreen';
import ReportsScreen from '../screens/reports/ReportsScreen';
import HistoryScreen from '../screens/reports/HistoryScreen';
import ExportScreen from '../screens/reports/ExportScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import BMICalculatorScreen from '../screens/tools/BMICalculatorScreen';
import AchievementsScreen from '../screens/achievements/AchievementsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICONS: Record<string, { active: string; inactive: string }> = {
  Home:         { active: 'home',          inactive: 'home-outline' },
  MedicineList: { active: 'medkit',        inactive: 'medkit-outline' },
  Tracker:      { active: 'fitness',       inactive: 'fitness-outline' },
  Appointments: { active: 'calendar',      inactive: 'calendar-outline' },
  Reports:      { active: 'bar-chart',     inactive: 'bar-chart-outline' },
  Profile:      { active: 'person-circle', inactive: 'person-circle-outline' },
};

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarIcon: ({ focused, color, size }) => {
        const icons = TAB_ICONS[route.name];
        return <Icon name={focused ? icons?.active : icons?.inactive} size={size} color={color} />;
      },
      tabBarActiveTintColor: Colors.primaryBlue,
      tabBarInactiveTintColor: Colors.textTertiary,
      tabBarStyle: {
        backgroundColor: Colors.cardSurface,
        borderTopWidth: 1,
        borderTopColor: Colors.borderDefault,
        height: Platform.OS === 'ios' ? 82 : 64,
        paddingBottom: Platform.OS === 'ios' ? 20 : 8,
        paddingTop: 8,
      },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
    })}>
    <Tab.Screen name="Home" component={HomeDashboard} options={{ tabBarLabel: 'Home' }} />
    <Tab.Screen name="MedicineList" component={MedicineListScreen} options={{ tabBarLabel: 'Medicines' }} />
    <Tab.Screen name="Tracker" component={TrackerHomeScreen} options={{ tabBarLabel: 'Tracker' }} />
    <Tab.Screen name="Appointments" component={AppointmentListScreen} options={{ tabBarLabel: 'Appointments' }} />
    <Tab.Screen name="Reports" component={ReportsScreen} options={{ tabBarLabel: 'Reports' }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
  </Tab.Navigator>
);

const AppNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator screenOptions={{ headerShown: false, cardStyle: { backgroundColor: Colors.appBackground } }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="Main" component={MainTabs} />
      <Stack.Screen name="AddMedicine" component={AddMedicineScreen} />
      <Stack.Screen name="MedicineDetail" component={MedicineDetailScreen} />
      <Stack.Screen name="WaterTracker" component={WaterTrackerScreen} />
      <Stack.Screen name="ExerciseTracker" component={ExerciseTrackerScreen} />
      <Stack.Screen name="SleepTracker" component={SleepTrackerScreen} />
      <Stack.Screen name="AddAppointment" component={AddAppointmentScreen} />
      <Stack.Screen name="AppointmentDetail" component={AppointmentDetailScreen} />
      <Stack.Screen name="History" component={HistoryScreen} />
      <Stack.Screen name="Export" component={ExportScreen} />
      <Stack.Screen name="BMICalculator" component={BMICalculatorScreen} />
      <Stack.Screen name="Achievements" component={AchievementsScreen} />
    </Stack.Navigator>
  </NavigationContainer>
);

export default AppNavigator;
