import React, { useCallback, useState } from 'react';
import { View, Text, SafeAreaView, FlatList, StyleSheet, StatusBar } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../components/AppHeader';
import EmptyState from '../../components/EmptyState';
import { Colors, Shadow } from '../../theme/colors';
import { getCurrentUser, isDefaultTestEmail } from '../../services/authService';

const DEMO_ACHIEVEMENTS = [
  { id: '1', icon: 'flame', title: '5-Day Streak', desc: 'Logged medicines 5 days in a row', unlocked: true, color: '#F97316' },
  { id: '2', icon: 'water', title: 'Hydration Hero', desc: 'Hit water goal 7 days in a row', unlocked: true, color: '#0EA5E9' },
  { id: '3', icon: 'walk', title: 'Active Mover', desc: 'Completed 30 min exercise for 5 days', unlocked: true, color: '#10B981' },
  { id: '4', icon: 'medkit', title: 'Perfect Adherence', desc: 'Took all medicines for 7 days straight', unlocked: false, color: '#8B5CF6' },
  { id: '5', icon: 'moon', title: 'Sleep Champion', desc: 'Slept 8+ hours for 5 consecutive nights', unlocked: false, color: '#6D28D9' },
  { id: '6', icon: 'star', title: 'Health Score 90+', desc: 'Achieve a health score above 90', unlocked: false, color: '#F59E0B' },
  { id: '7', icon: 'calendar', title: '30-Day Warrior', desc: 'Use the app for 30 consecutive days', unlocked: false, color: '#EF4444' },
  { id: '8', icon: 'trophy', title: 'Health Master', desc: 'Unlock all other achievements', unlocked: false, color: '#64748B' },
];

const AchievementsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [isDemoUser, setIsDemoUser] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadUser = async () => {
        const user = await getCurrentUser();

        if (!active) return;

        if (!user) {
          navigation.replace('Login');
          return;
        }

        setIsDemoUser(isDefaultTestEmail(user.email));
      };

      loadUser();

      return () => {
        active = false;
      };
    }, [navigation]),
  );

  const unlockedCount = DEMO_ACHIEVEMENTS.filter(item => item.unlocked).length;

  const renderItem = ({ item }: { item: typeof DEMO_ACHIEVEMENTS[number] }) => (
    <View style={[styles.achievementCard, !item.unlocked && styles.lockedCard]}>
      <View style={[styles.iconCircle, { backgroundColor: item.unlocked ? item.color + '20' : Colors.surfaceTertiary }]}>
        <Icon name={item.icon} size={24} color={item.unlocked ? item.color : Colors.textTertiary} />
      </View>
      <View style={styles.achievementCenter}>
        <Text style={[styles.achievementTitle, !item.unlocked && styles.lockedText]}>{item.title}</Text>
        <Text style={styles.achievementDesc}>{item.desc}</Text>
      </View>
      {item.unlocked ? (
        <Icon name="checkmark-circle" size={24} color={item.color} />
      ) : (
        <Icon name="lock-closed" size={20} color={Colors.textTertiary} />
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="Achievements" showBack onBack={() => navigation.goBack()} />
      {isDemoUser ? (
        <>
          <View style={styles.summaryBanner}>
            <Icon name="trophy" size={40} color="#F59E0B" />
            <Text style={styles.summaryText}>{unlockedCount} / {DEMO_ACHIEVEMENTS.length} Achievements Unlocked</Text>
            <View style={styles.summaryBar}>
              <View style={[styles.summaryFill, { width: `${(unlockedCount / DEMO_ACHIEVEMENTS.length) * 100}%` as any }]} />
            </View>
          </View>
          <FlatList
            data={DEMO_ACHIEVEMENTS}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        </>
      ) : (
        <EmptyState
          image={require('../../assets/images/empty_state_history.png')}
          title="No achievements yet"
          subtitle="Achievements will appear only after you complete your own health activity."
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  summaryBanner: { backgroundColor: Colors.cardSurface, marginHorizontal: 20, marginTop: 16, borderRadius: 16, padding: 20, alignItems: 'center', ...Shadow },
  summaryText: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginTop: 8 },
  summaryBar: { width: '100%', height: 8, backgroundColor: Colors.surfaceTertiary, borderRadius: 4, marginTop: 12, overflow: 'hidden' },
  summaryFill: { height: 8, backgroundColor: '#F59E0B', borderRadius: 4 },
  listContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 },
  achievementCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.cardSurface, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.borderDefault, ...Shadow },
  lockedCard: { opacity: 0.55 },
  iconCircle: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  achievementCenter: { flex: 1, marginLeft: 12 },
  achievementTitle: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  lockedText: { color: Colors.textSecondary },
  achievementDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 3 },
});

export default AchievementsScreen;
