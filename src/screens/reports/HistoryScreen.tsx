import React, { useState } from 'react';
import { View, Text, SafeAreaView, FlatList, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../components/AppHeader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { Colors, Shadow } from '../../theme/colors';

type HistoryStatus = 'taken' | 'skipped' | 'pending' | 'upcoming' | 'missed' | 'completed' | 'active';

const HISTORY_DATA: {
  id: string;
  date: string;
  entries: { id: string; name: string; time: string; status: HistoryStatus; type: string }[];
}[] = [];

const TYPE_ICON: Record<string, { icon: string; color: string }> = {
  medicine: { icon: 'medkit', color: '#10B981' },
  exercise: { icon: 'walk', color: '#F97316' },
  water: { icon: 'water', color: '#0EA5E9' },
  sleep: { icon: 'moon', color: '#8B5CF6' },
};

const HistoryScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [filter, setFilter] = useState('All');
  const filters = ['All', 'Medicine', 'Exercise', 'Water'];

  const renderSection = ({ item }: any) => {
    const filtered = item.entries.filter((e: any) => {
      if (filter === 'All') return true;
      return e.type === filter.toLowerCase();
    });
    if (filtered.length === 0) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.dateLabel}>{item.date}</Text>
        {filtered.map((entry: any) => {
          const typeConfig = TYPE_ICON[entry.type] ?? TYPE_ICON.medicine;
          return (
            <View key={entry.id} style={styles.historyCard}>
              <View style={[styles.histIcon, { backgroundColor: typeConfig.color + '1A' }]}>
                <Icon name={typeConfig.icon} size={20} color={typeConfig.color} />
              </View>
              <View style={styles.histCenter}>
                <Text style={styles.histName}>{entry.name}</Text>
                <Text style={styles.histTime}>{entry.time}</Text>
              </View>
              <StatusBadge status={entry.status} />
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="History" showBack onBack={() => navigation.goBack()} />
      <View style={styles.filterRow}>
        {filters.map(f => (
          <TouchableOpacity key={f} style={[styles.filterChip, filter === f && styles.filterChipActive]} onPress={() => setFilter(f)}>
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList
        data={HISTORY_DATA}
        keyExtractor={item => item.id}
        renderItem={renderSection}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            image={require('../../assets/images/empty_state_history.png')}
            title="No History Yet"
            subtitle="Start logging your medicines and activities to see your history here."
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  filterRow: { flexDirection: 'row', paddingHorizontal: 20, marginVertical: 12, gap: 8 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.surfaceTertiary },
  filterChipActive: { backgroundColor: Colors.primaryBlue },
  filterText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  filterTextActive: { color: '#FFFFFF' },
  listContent: { paddingHorizontal: 20, paddingBottom: 24 },
  section: { marginBottom: 20 },
  dateLabel: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary, marginBottom: 10 },
  historyCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.cardSurface, borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: Colors.borderDefault, ...Shadow },
  histIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  histCenter: { flex: 1, marginLeft: 12 },
  histName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  histTime: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
});

export default HistoryScreen;
