import React, { useCallback, useState } from 'react';
import {
  View, Text, SafeAreaView, ScrollView, TouchableOpacity,
  Image, StyleSheet, StatusBar, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../components/AppHeader';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Shadow } from '../../theme/colors';
import { getCurrentUser, isDefaultTestEmail, logoutUser, updateCurrentUser } from '../../services/authService';
import { EMPTY_USER_HEALTH_DATA, UserHealthData, getUserHealthData } from '../../services/userDataService';
import { uploadProfilePhoto } from '../../services/cloudinary';

const MENU_ITEMS = [
  { id: '1', label: 'Notification Settings', icon: 'notifications-outline', screen: null },
  { id: '2', label: 'Language', icon: 'language-outline', screen: null, value: 'English' },
  { id: '3', label: 'BMI Calculator', icon: 'calculator-outline', screen: 'BMICalculator' },
  { id: '4', label: 'Achievements', icon: 'trophy-outline', screen: 'Achievements' },
  { id: '5', label: 'Export Report', icon: 'download-outline', screen: 'Export' },
  { id: '6', label: 'Privacy Policy', icon: 'shield-outline', screen: null },
  { id: '7', label: 'Help & Support', icon: 'help-circle-outline', screen: null },
];

const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [healthData, setHealthData] = useState<UserHealthData>(EMPTY_USER_HEALTH_DATA);
  const [isDemoUser, setIsDemoUser] = useState(false);
  const [nameError, setNameError] = useState('');
  const [photoURL, setPhotoURL] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadProfile = async () => {
        const user = await getCurrentUser();

        if (!active) return;

        if (!user) {
          navigation.replace('Login');
          return;
        }

        const data = await getUserHealthData();

        setName(user.name);
        setEmail(user.email);
        setAge(user.age ?? '');
        setPhotoURL(user.photoURL ?? null);
        setHealthData(data);
        setIsDemoUser(isDefaultTestEmail(user.email));
      };

      loadProfile();

      return () => {
        active = false;
      };
    }, [navigation]),
  );

  const handleSave = async () => {
    if (!name.trim()) { setNameError('Name is required'); return; }
    try {
      const user = await updateCurrentUser({ name, age });
      setName(user.name);
      setAge(user.age ?? '');
      setNameError('');
      setEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      Alert.alert('Profile Error', error instanceof Error ? error.message : 'Unable to update profile.');
    }
  };

  const handlePickPhoto = async () => {
    try {
      const user = await getCurrentUser();
      if (!user) {
        navigation.replace('Login');
        return;
      }

      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 1,
      });

      const uri = result.assets?.[0]?.uri;
      if (!uri) return;

      const url = await uploadProfilePhoto(uri, user.id);
      const updated = await updateCurrentUser({ photoURL: url });
      setPhotoURL(updated.photoURL ?? url);
      Alert.alert('Success', 'Profile photo updated successfully!');
    } catch (error) {
      Alert.alert('Photo Upload Failed', error instanceof Error ? error.message : 'Unable to upload photo.');
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => {
        await logoutUser();
        navigation.replace('Login');
      } },
    ]);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader
        title="My Profile"
        rightAction={
          <TouchableOpacity onPress={() => setEditing(e => !e)}>
            <Icon name={editing ? 'close' : 'create-outline'} size={22} color={Colors.primaryBlue} />
          </TouchableOpacity>
        }
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Avatar Card */}
        <View style={styles.avatarCard}>
          <View style={styles.avatarWrapper}>
            <Image
              source={photoURL ? { uri: photoURL } : require('../../assets/images/profile_avatar_placeholder.png')}
              style={styles.avatar}
            />
            {editing && (
              <TouchableOpacity style={styles.cameraBtn} onPress={handlePickPhoto}>
                <Icon name="camera" size={16} color="#FFF" />
              </TouchableOpacity>
            )}
          </View>
          {!editing ? (
            <>
              <Text style={styles.profileName}>{name}</Text>
              <Text style={styles.profileEmail}>{email}</Text>
              <View style={styles.statsRow}>
                <View style={styles.profileStat}>
                  <Text style={styles.profileStatVal}>{isDemoUser ? 12 : healthData.medicines.length}</Text>
                  <Text style={styles.profileStatLabel}>Medicines</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.profileStat}>
                  <Text style={styles.profileStatVal}>{isDemoUser ? 5 : healthData.appointments.length}</Text>
                  <Text style={styles.profileStatLabel}>{isDemoUser ? 'Streak' : 'Appointments'}</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.profileStat}>
                  <Text style={styles.profileStatVal}>{isDemoUser ? 82 : healthData.exerciseLogs.length}</Text>
                  <Text style={styles.profileStatLabel}>{isDemoUser ? 'Health Score' : 'Activities'}</Text>
                </View>
              </View>
            </>
          ) : (
            <Text style={styles.editingHint}>Tap the camera icon to change photo</Text>
          )}
        </View>

        {/* Edit Form */}
        {editing && (
          <View style={styles.editCard}>
            <Text style={styles.editCardTitle}>Edit Profile</Text>
            <InputField
              label="Full Name" placeholder="Your name" value={name}
              onChangeText={t => { setName(t); setNameError(''); }}
              leftIcon="person-outline" error={nameError} style={styles.field}
            />
            <InputField
              label="Email" placeholder="Email" value={email}
              onChangeText={() => {}} leftIcon="mail-outline" editable={false} style={styles.field}
            />
            <InputField
              label="Age" placeholder="Age" value={age}
              onChangeText={setAge} leftIcon="calendar-outline" keyboardType="numeric" style={styles.field}
            />
            <PrimaryButton label="Save Changes" onPress={handleSave} icon="checkmark" />
          </View>
        )}

        {/* Menu Items */}
        {!editing && (
          <View style={styles.menuCard}>
            {MENU_ITEMS.map((item, idx) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.menuRow, idx === MENU_ITEMS.length - 1 && { borderBottomWidth: 0 }]}
                onPress={() => item.screen ? navigation.navigate(item.screen) : null}>
                <View style={styles.menuIconCircle}>
                  <Icon name={item.icon} size={18} color={Colors.primaryBlue} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                {item.value && <Text style={styles.menuValue}>{item.value}</Text>}
                <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Logout */}
        {!editing && (
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Icon name="log-out-outline" size={20} color={Colors.accentRed} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.version}>Smart Health Reminder v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scroll: { paddingBottom: 40 },
  avatarCard: {
    backgroundColor: Colors.cardSurface, marginHorizontal: 20, marginTop: 16,
    borderRadius: 20, padding: 24, alignItems: 'center', ...Shadow,
  },
  avatarWrapper: { position: 'relative', marginBottom: 12 },
  avatar: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, borderColor: Colors.primaryBlue },
  cameraBtn: {
    position: 'absolute', bottom: 0, right: 0, width: 28, height: 28,
    borderRadius: 14, backgroundColor: Colors.primaryBlue, alignItems: 'center', justifyContent: 'center',
  },
  profileName: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  profileEmail: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  profileStat: { flex: 1, alignItems: 'center' },
  profileStatVal: { fontSize: 20, fontWeight: '700', color: Colors.primaryBlue },
  profileStatLabel: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  statDivider: { width: 1, height: 36, backgroundColor: Colors.borderDefault },
  editingHint: { fontSize: 13, color: Colors.textSecondary, marginTop: 8 },
  editCard: {
    backgroundColor: Colors.cardSurface, marginHorizontal: 20,
    marginTop: 16, borderRadius: 16, padding: 16, ...Shadow,
  },
  editCardTitle: { fontSize: 14, fontWeight: '600', color: '#0369A1', marginBottom: 16 },
  field: { marginBottom: 14 },
  menuCard: {
    backgroundColor: Colors.cardSurface, marginHorizontal: 20,
    marginTop: 16, borderRadius: 16, ...Shadow, overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
    paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: Colors.surfaceTertiary, gap: 12,
  },
  menuIconCircle: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center',
  },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  menuValue: { fontSize: 13, color: Colors.textSecondary, marginRight: 4 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginHorizontal: 20, marginTop: 16, backgroundColor: '#FEF2F2',
    borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#FECACA',
  },
  logoutText: { fontSize: 15, fontWeight: '600', color: Colors.accentRed },
  version: { textAlign: 'center', fontSize: 12, color: Colors.textTertiary, marginTop: 20 },
});

export default ProfileScreen;
