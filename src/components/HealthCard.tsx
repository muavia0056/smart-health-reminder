import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors, Shadow } from '../theme/colors';

interface HealthCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: string;
  iconColor: string;
  accentColor: string;
  onPress?: () => void;
  fullWidth?: boolean;
}

const HealthCard: React.FC<HealthCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  iconColor,
  accentColor,
  onPress,
  fullWidth = false,
}) => {
  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      style={[styles.card, fullWidth ? styles.fullWidth : styles.halfWidth]}
      onPress={onPress}
      activeOpacity={0.8}>
      {onPress && (
        <Icon
          name="chevron-forward"
          size={14}
          color={Colors.textTertiary}
          style={styles.chevron}
        />
      )}
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: accentColor + '1A' },
        ]}>
        <Icon name={icon} size={22} color={iconColor} />
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </Container>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardSurface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.borderDefault,
    ...Shadow,
  },
  fullWidth: { width: '100%' },
  halfWidth: { width: '48%' },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  title: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  subtitle: {
    fontSize: 11,
    color: Colors.textTertiary,
    marginTop: 4,
  },
  chevron: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
});

export default HealthCard;
